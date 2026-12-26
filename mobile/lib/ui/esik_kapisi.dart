import 'dart:async';
import 'dart:io' show ProcessInfo;
import 'dart:math' as math;
import 'dart:ui' as ui;

import 'package:flutter/foundation.dart';
import 'package:flutter/material.dart';
import 'package:flutter/services.dart';

import 'acilis.dart' show acilisOlcumBasla, acilisOlcumBitir;
import 'ake_tasarim.dart';
import 'marka.dart';
import 'palet.dart';
import 'tema.dart';

/// Eşik Kapısı açılışı: sitedeki 3B sahneden saniyede 30 kare alınmış hazır görüntüler (97 kare, 3,2 sn), ardından sitedeki marka finali (1,9 sn).
/// Dosya biçimi: u32 kare sayısı · her karenin u32 boyu · art arda WebP kareleri (küçük uçlu).
class KarePaketi {
  final Uint8List _v;
  final List<int> _bas;
  KarePaketi._(this._v, this._bas);
  int get adet => _bas.length - 1;

  static KarePaketi coz(ByteData d) {
    final n = d.lengthInBytes < 4 ? 0 : d.getUint32(0, Endian.little);
    if (n < 2 || n > 600 || d.lengthInBytes < 4 + 4 * n) throw const FormatException('kare paketi bozuk');
    final bas = <int>[4 + 4 * n];
    for (var i = 0; i < n; i++) {
      bas.add(bas.last + d.getUint32(4 + 4 * i, Endian.little));
    }
    if (bas.last != d.lengthInBytes) throw const FormatException('kare paketi eksik');
    return KarePaketi._(d.buffer.asUint8List(d.offsetInBytes, d.lengthInBytes), bas);
  }

  Future<ui.Image> kare(int i) async {
    final t = await ui.ImmutableBuffer.fromUint8List(Uint8List.sublistView(_v, _bas[i], _bas[i + 1]));
    final a = await ui.ImageDescriptor.encoded(t);
    final c = await a.instantiateCodec();
    try {
      return (await c.getNextFrame()).image;
    } finally {
      c.dispose();
      a.dispose();
      t.dispose();
    }
  }
}

/// Özel renk seçiliyse kareler dört hazır paletin en yakın tonundan oynar.
String kapiPaleti(String palet, Color vurgu) {
  if (akePaletleri.any((p) => p.kod == palet)) return palet;
  final h = HSVColor.fromColor(vurgu).hue;
  double uzak(AkePalet p) {
    final f = (HSVColor.fromColor(p.koyuVurgu).hue - h).abs();
    return math.min(f, 360 - f);
  }

  return (akePaletleri.toList()..sort((a, b) => uzak(a).compareTo(uzak(b)))).first.kod;
}

String kapiPaketYolu({required bool yatay, required String palet}) => 'assets/acilis/${yatay ? 'yatay' : 'dikey'}-$palet.bin';

/// Son oynatmanın ölçümü (cihaz testleri ve ölçüm derlemesi okur).
class KapiOlcumu {
  int cizilen = 0, atlanan = 0, enCokBellekteKare = 0, enCokBellekBayt = 0, hazirMs = 0, toplamMs = 0, rssOnce = 0, rssEnCok = 0;
  double cozmeOrtMs = 0, cozmeEnCokMs = 0;
  String paket = '', bitis = '';
  Map<String, Object> toJson() => {
        'paket': paket, 'bitis': bitis, 'hazir_ms': hazirMs, 'toplam_ms': toplamMs, 'cizilen': cizilen, 'atlanan': atlanan,
        'cozme_ort_ms': double.parse(cozmeOrtMs.toStringAsFixed(1)), 'cozme_en_cok_ms': double.parse(cozmeEnCokMs.toStringAsFixed(1)),
        'bellekte_en_cok_kare': enCokBellekteKare, 'kare_bellek_mb': double.parse((enCokBellekBayt / 1048576).toStringAsFixed(1)),
        'rss_artis_mb': double.parse((math.max(0, rssEnCok - rssOnce) / 1048576).toStringAsFixed(1)),
      };
}

class EsikKapisi extends StatefulWidget {
  final VoidCallback bitti;
  final String palet; // hazır palet kodu ya da 'ozel'
  /// Test için: varlık yerine verilen paket.
  final Future<ByteData> Function(String yol)? oku;
  const EsikKapisi({super.key, required this.bitti, this.palet = 'mercan', this.oku});

  static const sahneMs = 3200, finalMs = 1900, sonmeMs = 420;
  /// Kareler bu sürede hazır olmazsa uygulama bekletilmez: doğrudan marka finaline geçilir.
  static const hazirlikSiniri = Duration(milliseconds: 1500);
  static const _ilerde = 4; // bellekte en çok bu kadar çözülmüş kare bekler
  static KapiOlcumu? sonOlcum;
  @override
  State<EsikKapisi> createState() => EsikKapisiState();
}

class EsikKapisiState extends State<EsikKapisi> with SingleTickerProviderStateMixin {
  late final AnimationController _c = AnimationController(vsync: this, duration: const Duration(milliseconds: EsikKapisi.sahneMs + EsikKapisi.finalMs + EsikKapisi.sonmeMs));
  final ValueNotifier<ui.Image?> _kare = ValueNotifier(null);
  final List<(int, ui.Image)> _sirada = [];
  final KapiOlcumu _o = KapiOlcumu();
  final Stopwatch _saat = Stopwatch();
  KarePaketi? _paket;
  Completer<void>? _yer; // çözücü, sırada yer açılmasını bekler
  bool _basladi = false, _bitirildi = false, _oynuyor = false;
  Timer? _sinir;
  int _gorunen = -1, _cozulen = 0, _cozmeUs = 0;

  @visibleForTesting
  int get gorunenKare => _gorunen;

  @override
  void initState() {
    super.initState();
    _c
      ..addListener(_ilerle)
      ..addStatusListener((s) {
        if (s == AnimationStatus.completed) _bitir('tamam');
      });
  }

  @override
  void didChangeDependencies() {
    super.didChangeDependencies();
    if (_basladi) return;
    _basladi = true;
    if (hareketAz(context)) {
      WidgetsBinding.instance.addPostFrameCallback((_) => _bitir('hareket_azalt'));
      return;
    }
    acilisOlcumBasla();
    _saat.start();
    _o.rssOnce = _rss();
    final b = MediaQuery.sizeOf(context);
    unawaited(_hazirla(kapiPaketYolu(yatay: b.width > b.height, palet: kapiPaleti(widget.palet, context.ake.mercanAcik))));
  }

  int _rss() {
    try {
      return kIsWeb ? 0 : ProcessInfo.currentRss;
    } catch (_) {
      return 0;
    }
  }

  Future<void> _hazirla(String yol) async {
    _o.paket = yol.split('/').last.replaceAll('.bin', '');
    _sinir = Timer(EsikKapisi.hazirlikSiniri, () => _oynat(sahne: false));
    try {
      final d = await (widget.oku ?? rootBundle.load)(yol);
      if (_bitirildi || _oynuyor) return;
      _paket = KarePaketi.coz(d);
      unawaited(_cozucu());
    } catch (_) {
      _oynat(sahne: false); // görüntü okunamadı: uygulama yine açılır
    }
  }

  void _oynat({bool sahne = true}) {
    if (_oynuyor || _bitirildi || !mounted) return;
    _oynuyor = true;
    _sinir?.cancel();
    _o.hazirMs = _saat.elapsedMilliseconds;
    if (!sahne) _paket = null;
    _c.forward(from: sahne ? 0 : EsikKapisi.sahneMs / _c.duration!.inMilliseconds);
  }

  double get _ms => _c.value * _c.duration!.inMilliseconds;
  int get _hedef => _paket == null ? 0 : (_ms / EsikKapisi.sahneMs * (_paket!.adet - 1)).round().clamp(0, _paket!.adet - 1);

  /// Kareleri sırayla, oynatmanın en çok [_ilerde] kare önünde çözer. Cihaz yetişemezse geç kalan kare atlanır; hız düşmez.
  Future<void> _cozucu() async {
    final p = _paket!;
    var i = 0;
    while (!_bitirildi && identical(_paket, p) && i < p.adet) {
      if (_sirada.length >= EsikKapisi._ilerde) {
        await (_yer = Completer<void>()).future;
        continue;
      }
      final son = p.adet - 1, h = _oynuyor ? _hedef : 0;
      if (i < h) i = math.min(h + 1, son);
      final s = Stopwatch()..start();
      final ui.Image g;
      try {
        g = await p.kare(i);
      } catch (_) {
        i++;
        continue;
      }
      _cozulen++;
      _cozmeUs += s.elapsedMicroseconds;
      _o.cozmeEnCokMs = math.max(_o.cozmeEnCokMs, s.elapsedMicroseconds / 1000);
      if (_bitirildi || !identical(_paket, p)) {
        g.dispose();
        return;
      }
      _sirada.add((i, g));
      final n = _sirada.length + (_kare.value == null ? 0 : 1);
      if (n > _o.enCokBellekteKare) _o.enCokBellekteKare = n;
      _o.enCokBellekBayt = math.max(_o.enCokBellekBayt, n * g.width * g.height * 4);
      if (i % 12 == 0) _o.rssEnCok = math.max(_o.rssEnCok, _rss());
      if (_kare.value == null) _ilerle();
      if (!_oynuyor && _sirada.isNotEmpty) _oynat(); // ilk kare ekranda, ikincisi hazır
      i++;
    }
  }

  void _ilerle() {
    final p = _paket;
    if (p == null) return;
    final h = _hedef;
    ui.Image? yeni;
    while (_sirada.isNotEmpty && (_sirada.first.$1 <= h || _kare.value == null)) {
      yeni?.dispose();
      final (i, g) = _sirada.removeAt(0);
      yeni = g;
      _gorunen = i;
    }
    if (yeni != null) {
      final eski = _kare.value;
      _kare.value = yeni;
      _o.cizilen++;
      if (eski != null) WidgetsBinding.instance.addPostFrameCallback((_) => eski.dispose());
      final y = _yer;
      _yer = null;
      if (y != null && !y.isCompleted) y.complete();
    }
  }

  void _bitir(String neden) {
    if (_bitirildi) return;
    _bitirildi = true;
    _sinir?.cancel();
    _c.stop();
    _o
      ..bitis = neden
      ..toplamMs = _saat.elapsedMilliseconds
      ..atlanan = _paket == null || neden != 'tamam' ? 0 : math.max(0, _paket!.adet - _o.cizilen)
      ..cozmeOrtMs = _cozulen == 0 ? 0 : _cozmeUs / 1000 / _cozulen
      ..rssEnCok = math.max(_o.rssEnCok, _rss());
    EsikKapisi.sonOlcum = _o;
    acilisOlcumBitir(neden, ek: 'kapi ${_o.toJson()}');
    widget.bitti();
  }

  @override
  void dispose() {
    _bitirildi = true;
    _sinir?.cancel();
    final y = _yer;
    if (y != null && !y.isCompleted) y.complete();
    _c.dispose();
    for (final (_, g) in _sirada) {
      g.dispose();
    }
    final son = _kare.value;
    _kare.dispose();
    son?.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    if (hareketAz(context)) return const SizedBox.shrink();
    final t = context.ake, alt = MediaQuery.paddingOf(context).bottom, vurgu = akePaletleri.any((p) => p.kod == widget.palet) ? akePaletiBul(widget.palet).koyuVurgu : t.mercanAcik;
    return Material(
      type: MaterialType.transparency,
      child: AnimatedBuilder(
        animation: _c,
        builder: (context, _) {
          final f = _ms - EsikKapisi.sahneMs;
          return Opacity(
            opacity: 1 - Curves.ease.transform(((f - EsikKapisi.finalMs) / EsikKapisi.sonmeMs).clamp(0.0, 1.0).toDouble()),
            child: GestureDetector(
              behavior: HitTestBehavior.opaque,
              excludeFromSemantics: true,
              onTap: () => _bitir('gecildi'),
              child: ColoredBox(
                color: const Color(0xFF0B090C),
                child: Stack(children: [
                  Positioned.fill(
                    child: Semantics(
                      container: true,
                      label: 'AKE Akademi açılış animasyonu',
                      child: RepaintBoundary(child: CustomPaint(key: const ValueKey('kapi-kare'), painter: _KareBoyaci(_kare))),
                    ),
                  ),
                  if (f > 0) Positioned.fill(child: CustomPaint(key: const ValueKey('kapi-final'), painter: MarkaFinaliBoyaci(f, vurgu))),
                  Positioned(
                    left: 0,
                    right: 0,
                    bottom: 24 + alt,
                    child: Center(
                      child: Semantics(
                        container: true,
                        button: true,
                        label: 'Animasyonu geç',
                        onTap: () => _bitir('gecildi'),
                        child: ExcludeSemantics(
                          child: Container(
                            key: const ValueKey('acilis-gec'),
                            constraints: const BoxConstraints(minHeight: 48),
                            padding: const EdgeInsets.symmetric(horizontal: 18, vertical: 12),
                            decoration: BoxDecoration(color: AkeTok.murekkepSabit.withValues(alpha: .72), borderRadius: BorderRadius.circular(99), border: Border.all(color: AkeTok.porselen.withValues(alpha: .28))),
                            child: const Text('Animasyonu geç', style: TextStyle(color: AkeTok.porselen, fontWeight: FontWeight.w600, fontSize: 14)),
                          ),
                        ),
                      ),
                    ),
                  ),
                ]),
              ),
            ),
          );
        },
      ),
    );
  }
}

class _KareBoyaci extends CustomPainter {
  final ValueNotifier<ui.Image?> kare;
  _KareBoyaci(this.kare) : super(repaint: kare);
  @override
  void paint(Canvas c, Size s) {
    final g = kare.value;
    if (g == null) return;
    final o = math.max(s.width / g.width, s.height / g.height), w = s.width / o, h = s.height / o;
    c.drawImageRect(g, Rect.fromLTWH((g.width - w) / 2, (g.height - h) / 2, w, h), Offset.zero & s, Paint()..filterQuality = FilterQuality.medium);
  }

  @override
  bool shouldRepaint(_KareBoyaci e) => e.kare != kare;
}

/// Sitedeki marka finali (acilis/sinema/index.html): koyu zemin belirir, amblem büyüyerek gelir, ad ve ince çizgi eklenir.
class MarkaFinaliBoyaci extends CustomPainter {
  final double ms;
  final Color vurgu;
  MarkaFinaliBoyaci(this.ms, this.vurgu);
  static final Path _k = AkeAmblemYolu.olustur();
  static const _egri = Cubic(.2, .7, .2, 1);
  static double _u(double ms, double gecikme, double sure) => ((ms - gecikme) / sure).clamp(0.0, 1.0).toDouble();

  @override
  void paint(Canvas c, Size s) {
    final zemin = Curves.ease.transform(_u(ms, 0, 450));
    if (zemin <= 0) return;
    final vmin = s.shortestSide / 100, tam = Offset.zero & s;
    c.saveLayer(tam, Paint()..color = Color.fromRGBO(0, 0, 0, zemin));
    c.drawRect(tam, Paint()..shader = ui.Gradient.radial(Offset.zero, 1, const [Color(0xFF3A3340), Color(0xFF28232C)], const [0, .76], TileMode.clamp, (Matrix4.diagonal3Values(s.width * .7, s.height * .62, 1)..setTranslationRaw(s.width / 2, s.height * .46, 0)).storage));
    final ic = Curves.ease.transform(_u(ms, 250, 1000)), olcek = .94 + .06 * _egri.transform(_u(ms, 0, 1600));
    final logo = (42 * vmin).clamp(128.0, 300.0).toDouble(), yaziBoy = (8 * vmin).clamp(30.0, 64.0).toDouble(), ara = (3.6 * vmin).clamp(20.0, 40.0).toDouble(), cizgi = (28 * vmin).clamp(96.0, 240.0).toDouble();
    final ust = (s.height - (logo + ara + yaziBoy + ara + 2)) / 2, x = s.width / 2;
    c.translate(x, s.height / 2);
    c.scale(olcek);
    c.translate(-x, -s.height / 2);
    final soluk = Color.lerp(vurgu, const Color(0xFFFFFFFF), .7)!;
    c.save();
    c.translate(x - logo / 2, ust);
    c.scale(logo / 64);
    c.drawPath(_k, Paint()..color = vurgu.withValues(alpha: .14 * ic)..maskFilter = const MaskFilter.blur(BlurStyle.normal, 5));
    final kay = -40.0 + 104 * _u(ms, 300, 1500);
    c.drawPath(_k, Paint()..shader = ui.Gradient.linear(Offset(kay, 0), Offset(kay + 40, 40), [for (final r in [vurgu, soluk, vurgu]) r.withValues(alpha: ic)], const [0, .5, 1]));
    c.restore();
    final ya = ic * Curves.ease.transform(_u(ms, 900, 900));
    if (ya > 0) {
      final tp = TextPainter(
        text: TextSpan(children: [
          TextSpan(text: 'AKE', style: TextStyle(color: AkeTok.porselen.withValues(alpha: ya), fontWeight: FontWeight.w700)),
          TextSpan(text: ' Akademi', style: TextStyle(color: vurgu.withValues(alpha: ya), fontWeight: FontWeight.w600)),
        ], style: TextStyle(fontFamily: AkeYazi.govde, fontFamilyFallback: AkeYazi.yedek, fontSize: yaziBoy, height: 1)),
        textDirection: TextDirection.ltr,
      )..layout(maxWidth: s.width);
      tp.paint(c, Offset(x - tp.width / 2, ust + logo + ara));
      tp.dispose();
    }
    final ca = Curves.ease.transform(_u(ms, 1400, 900));
    if (ca > 0) {
      final w = cizgi * (.2 + .8 * ca), y = ust + logo + ara + yaziBoy + ara;
      c.drawRect(Rect.fromLTWH(x - w / 2, y, w, 2), Paint()..shader = ui.Gradient.linear(Offset(x - w / 2, 0), Offset(x + w / 2, 0), [vurgu.withValues(alpha: 0), vurgu.withValues(alpha: .9 * ca), vurgu.withValues(alpha: 0)], const [0, .5, 1]));
    }
    c.restore();
  }

  @override
  bool shouldRepaint(MarkaFinaliBoyaci e) => e.ms != ms || e.vurgu != vurgu;
}
