import 'dart:async';
import 'dart:io' show ProcessInfo;
import 'dart:math' as math;
import 'dart:ui' as ui;

import 'package:flutter/foundation.dart';
import 'package:flutter/material.dart';
import 'package:flutter/services.dart';

import 'acilis_olcum.dart';
import 'ake_tasarim.dart';
import 'esik.dart';
import 'marka.dart';
import 'tema.dart';

/// Avlu açılışları (web `acilis/avlu/acilis.js` ile aynı koreografi ve aynı görüntüler). Doğal ışık, gölge ve malzeme: taş, ahşap, kâğıt.
/// 'esik' kapı açılır ve avluya yürünür · 'iz' duvara düşen ışık işarete döner · 'yogunlas' (Ders Yörüngesi) güneş saatinin gölgesi derslerin
/// üstünden geçer · 'sayfa' masadaki kitapçığın yaprakları döner · 'ake' kısa işaret (acilis.dart).
const List<(String, String)> kAcilisTurleri = [('esik', 'Eşik Kapısı'), ('ake', 'AKE açılışı'), ('iz', 'Işık İzi'), ('yogunlas', 'Ders Yörüngesi'), ('sayfa', 'Sayfa Akışı')];

/// Sahnenin web süresi ve uygulamadaki süresi (ms). Uygulamada aynı hareket daha kısadır: öğrenci çalışmaya geç başlamaz.
const Map<String, (double, int)> kAcilisSureleri = {'esik': (3100, 2600), 'iz': (2700, 2300), 'yogunlas': (2900, 2200), 'sayfa': (3000, 2600)};

/// Son oynatmanın ölçümü (cihaz testleri ve ölçüm derlemesi okur).
class AcilisOlcumu {
  /// [cizilenKare]: hazır kapı ya da saat görüntülerinden kaçı gösterildi (en çok 24). [ekranKaresi]: animasyonun kaç kez ilerletildiği; ekranın gerçekten
  /// kaç kare çizdiği bu değildir, onu FrameTiming söyler ([ilkKareNo]–[sonKareNo] arası).
  int cizilenKare = 0, ekranKaresi = 0, enCokBellekteKare = 0, enCokBellekBayt = 0, hazirMs = 0, toplamMs = 0, rssOnce = 0, rssEnCok = 0;
  /// Hazırlığın parçaları (ms, sahne başından): bütün görüntüler çözüldü, kitapçık çizildi, kitapçığın çizimi tek başına ne kadar sürdü.
  int goruntuMs = 0, kitapMs = 0, kitapSureMs = 0;
  /// Sahne sınırı aşıp kapandıysa hazırlığın gerçekte bittiği an (ms).
  int gecHazirMs = 0;
  int? ilkKareNo, sonKareNo;
  double cozmeOrtMs = 0, cozmeEnCokMs = 0;
  String sahne = '', bitis = '';
  Map<String, Object> toJson() => {
        'sahne': sahne, 'bitis': bitis, 'hazir_ms': hazirMs, if (gecHazirMs > 0) 'gec_hazir_ms': gecHazirMs, 'goruntu_ms': goruntuMs, if (kitapMs > 0) 'kitap_ms': kitapMs, if (kitapMs > 0) 'kitap_sure_ms': kitapSureMs, 'toplam_ms': toplamMs, 'cizilen_kare': cizilenKare, 'ekran_karesi': ekranKaresi,
        'cozme_ort_ms': double.parse(cozmeOrtMs.toStringAsFixed(1)), 'cozme_en_cok_ms': double.parse(cozmeEnCokMs.toStringAsFixed(1)),
        'bellekte_en_cok_kare': enCokBellekteKare, 'kare_bellek_mb': double.parse((enCokBellekBayt / 1048576).toStringAsFixed(1)),
        'rss_artis_mb': double.parse((math.max(0, rssEnCok - rssOnce) / 1048576).toStringAsFixed(1)),
      };
}

typedef GoruntuOku = Future<ui.Image> Function(String yol);

Future<ui.Image> _varliktanOku(String yol) async {
  final t = await ui.ImmutableBuffer.fromAsset(yol);
  final c = await ui.instantiateImageCodecFromBuffer(t);
  try {
    return (await c.getNextFrame()).image;
  } finally {
    c.dispose();
  }
}

double _s(double a, double b, double t) => ((t - a) / (b - a)).clamp(0.0, 1.0).toDouble();
double _yum(double t) => t * t * (3 - 2 * t);
double _gc(double t) => t < .5 ? 4 * t * t * t : 1 - math.pow(-2 * t + 2, 3) / 2;

/// Art arda kareler, bellekte en çok [enCok] tanesi: oynatmanın önünde çözülür, geçilen kare bırakılır. Cihaz yetişemezse sahne durmaz,
/// elde olan en yakın kare gösterilir.
class _KareAkisi {
  final List<String> yollar;
  final GoruntuOku oku;
  final AcilisOlcumu olcum;
  static const enCok = 5;
  _KareAkisi(this.yollar, this.oku, this.olcum);

  final Map<int, ui.Image> _el = {};
  int _istenen = 0, _cozulen = 0, _cozmeUs = 0, _sonGosterilen = -1;
  bool _birakildi = false;
  Completer<void>? _yer;

  /// İlk iki kare hazır olunca tamamlanır; gerisi arkada sürer.
  Future<void> baslat() async {
    final ilk = Completer<void>();
    unawaited(() async {
      var i = 0;
      while (i < yollar.length && !_birakildi) {
        if (_el.length >= enCok) {
          await (_yer = Completer<void>()).future;
          continue;
        }
        if (i < _istenen) i = _istenen;
        final w = Stopwatch()..start();
        try {
          final g = await oku(yollar[i]);
          if (_birakildi) {
            g.dispose();
            return;
          }
          _el[i] = g;
          _cozulen++;
          _cozmeUs += w.elapsedMicroseconds;
          olcum
            ..cozmeEnCokMs = math.max(olcum.cozmeEnCokMs, w.elapsedMicroseconds / 1000)
            ..cozmeOrtMs = _cozmeUs / 1000 / _cozulen
            ..enCokBellekteKare = math.max(olcum.enCokBellekteKare, _el.length)
            ..enCokBellekBayt = math.max(olcum.enCokBellekBayt, _el.length * g.width * g.height * 4);
        } catch (e) {
          if (!ilk.isCompleted) {
            ilk.completeError(e);
            return;
          }
        }
        if (i >= 1 && !ilk.isCompleted) ilk.complete();
        i++;
      }
    }());
    return ilk.future;
  }

  /// [f]: kesirli kare. Görünen kare, sonraki kare (varsa) ve aralarındaki geçiş oranı.
  (ui.Image?, ui.Image?, double) al(double f) {
    final i = math.min(yollar.length - 1, f.floor());
    var j = i;
    while (j >= 0 && !_el.containsKey(j)) {
      j--;
    }
    if (j < 0) j = _el.keys.fold(yollar.length, math.min);
    final simdi = _el[j];
    _istenen = i;
    if (simdi != null && j != _sonGosterilen) {
      _sonGosterilen = j;
      olcum.cizilenKare++;
    }
    final gecen = [for (final k in _el.keys) if (k < j) k];
    for (final k in gecen) {
      final g = _el.remove(k)!;
      WidgetsBinding.instance.addPostFrameCallback((_) => g.dispose());
    }
    if (gecen.isNotEmpty) {
      final y = _yer;
      _yer = null;
      if (y != null && !y.isCompleted) y.complete();
    }
    return (simdi, j == i ? _el[i + 1] : null, f - i);
  }

  void birak() {
    _birakildi = true;
    final y = _yer;
    if (y != null && !y.isCompleted) y.complete();
    for (final g in _el.values) {
      g.dispose();
    }
    _el.clear();
  }
}

/// Uygulamanın üstünde tek geçiş. Alttaki ekran bu sırada yüklenir; sonda sahne solar ve uygulama görünür.
/// Görüntüler [hazirlikSiniri] içinde gelmezse hiç oynamaz: açılış uygulamayı bekletmez. Ekrana dokunmak ya da düğme her an bitirir.
class AcilisSahnesi extends StatefulWidget {
  final String tur;
  final VoidCallback bitti;
  /// Test için: varlık yerine verilen okuyucu.
  final GoruntuOku? oku;
  const AcilisSahnesi({super.key, required this.tur, required this.bitti, this.oku});

  /// Kullanıcının uygulamasında 0,7 sn. Ölçüm derlemesi (AKE_OLCUM) ve emülatör testi daha uzun bekler: hazırlık süresi böylece ölçülür, sahne de
  /// yazılımla çizen sanal cihazda görülür.
  static const urunSiniri = Duration(milliseconds: 700);
  static Duration hazirlikSiniri = const bool.fromEnvironment('AKE_OLCUM') ? const Duration(seconds: 15) : urunSiniri;
  static AcilisOlcumu? sonOlcum;
  /// Yalnız test: uygulamanın içindeki sahneye yavaş ya da bozuk okuyucu verir.
  @visibleForTesting
  static GoruntuOku? testOku;
  @override
  State<AcilisSahnesi> createState() => AcilisSahnesiState();
}

class AcilisSahnesiState extends State<AcilisSahnesi> with SingleTickerProviderStateMixin {
  late final (double, int) _sure = kAcilisSureleri[widget.tur] ?? kAcilisSureleri['esik']!;
  late final AnimationController _c = AnimationController(vsync: this, duration: Duration(milliseconds: _sure.$2));
  final AcilisOlcumu _o = AcilisOlcumu();
  final Stopwatch _saat = Stopwatch();
  final List<ui.Image> _sabit = [];
  _KareAkisi? _akis;
  AvluSahne? _sahne;
  Timer? _sinir;
  bool _basladi = false, _bitirildi = false;

  @override
  void initState() {
    super.initState();
    _c
      ..addListener(() {
        _o.ekranKaresi++;
        final no = ui.PlatformDispatcher.instance.frameData.frameNumber;
        _o.ilkKareNo ??= no;
        _o.sonKareNo = no;
      })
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
    _o
      ..sahne = '${widget.tur}-${context.ake.koyu ? 'koyu' : 'acik'}'
      ..rssOnce = _rss();
    _sinir = Timer(AcilisSahnesi.hazirlikSiniri, () => _bitir('hazir_degil'));
    unawaited(_hazirla(context.ake));
  }

  static int _rss() {
    try {
      return kIsWeb ? 0 : ProcessInfo.currentRss;
    } catch (_) {
      return 0;
    }
  }

  Future<void> _hazirla(AkeTok t) async {
    final oku = widget.oku ?? AcilisSahnesi.testOku ?? _varliktanOku, koyu = t.koyu;
    String ad(String a, [int? no]) => avluGorseli(a, koyu: koyu, no: no);
    try {
      final sabitYol = switch (widget.tur) {
        'esik' => [ad('avlu'), ad('duvar')],
        'iz' => [ad('siva-golge'), ad('siva-isik')],
        'sayfa' => [ad('masa')],
        _ => <String>[],
      };
      final kareAdi = switch (widget.tur) { 'esik' => 'kapi', 'yogunlas' => 'saat', _ => null };
      if (kareAdi != null) _akis = _KareAkisi([for (var i = 0; i < kKapiKareSayisi; i++) ad(kareAdi, i)], oku, _o);
      Future<T> olc<T>(Future<T> f) => f.whenComplete(() => _o.goruntuMs = _saat.elapsedMilliseconds);
      Future<Kitapcik> kitapcik() async {
        final bas = _saat.elapsedMilliseconds, k = await Kitapcik.hazirla(t);
        _o
          ..kitapMs = _saat.elapsedMilliseconds
          ..kitapSureMs = _o.kitapMs - bas;
        return k;
      }

      final hazir = await Future.wait<Object?>([for (final y in sabitYol) olc(oku(y)), if (_akis != null) olc(_akis!.baslat()), if (widget.tur == 'sayfa') kitapcik()]);
      final gorseller = hazir.whereType<ui.Image>().toList(), kitap = hazir.whereType<Kitapcik>().firstOrNull;
      if (_bitirildi || !mounted) {
        _o.gecHazirMs = _saat.elapsedMilliseconds;
        for (final g in gorseller) {
          g.dispose();
        }
        kitap?.birak();
        return;
      }
      _sabit.addAll(gorseller);
      _sinir?.cancel();
      if (_saat.elapsed > AcilisSahnesi.hazirlikSiniri) {
        // Ana iş parçacığı meşgulken sınırın saati geç çalabilir (iPhone simülatörü: 771 ms'de başlamıştı). Süreyi aşan açılış yine oynamaz.
        _o.gecHazirMs = _saat.elapsedMilliseconds;
        kitap?.birak();
        return _bitir('hazir_degil');
      }
      _o.hazirMs = _saat.elapsedMilliseconds;
      setState(() => _sahne = switch (widget.tur) {
            'iz' => IsikIzi(_sabit[0], _sabit[1], t.murekkep),
            'yogunlas' => DersYorungesi(_akis!.al, t.murekkep),
            'sayfa' => SayfaAkisi(_sabit[0], kitap!),
            _ => KapiSahne(_sabit[0], _sabit[1], _akis!.al),
          });
      unawaited(_c.forward());
    } catch (_) {
      _bitir('okunamadi'); // görüntü okunamadı: uygulama yine açılır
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
      ..rssEnCok = _rss();
    AcilisSahnesi.sonOlcum = _o;
    acilisOlcumBitir(neden, ek: 'sahne ${_o.toJson()}');
    widget.bitti();
  }

  @override
  void dispose() {
    _bitirildi = true;
    _sinir?.cancel();
    _c.dispose();
    _akis?.birak();
    _sahne?.birak();
    for (final g in _sabit) {
      g.dispose();
    }
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    if (hareketAz(context)) return const SizedBox.shrink();
    final t = context.ake, s = _sahne;
    return AnimatedBuilder(
      animation: _c,
      builder: (context, _) {
        final ms = _c.value * _sure.$1;
        return Opacity(
          opacity: s == null ? 1 : 1 - s.solma(ms),
          child: Material(
            color: t.kagit,
            child: GestureDetector(
              behavior: HitTestBehavior.opaque,
              excludeFromSemantics: true,
              onTap: () => _bitir('gecildi'),
              child: Stack(children: [
                Positioned.fill(
                  child: Semantics(
                    container: true,
                    label: 'AKE Akademi açılış animasyonu',
                    child: s == null ? const SizedBox.expand() : CustomPaint(key: ValueKey('acilis-sahne-${widget.tur}'), painter: AvluBoyaci(s, ms), size: Size.infinite),
                  ),
                ),
                AcilisGecDugmesi(gec: () => _bitir('gecildi')),
              ]),
            ),
          ),
        );
      },
    );
  }
}

/// "Animasyonu geç": her açılışta aynı yerde, düz zeminde.
class AcilisGecDugmesi extends StatelessWidget {
  final VoidCallback gec;
  const AcilisGecDugmesi({super.key, required this.gec});
  @override
  Widget build(BuildContext context) {
    final t = context.ake;
    return Positioned(
      left: 0,
      right: 0,
      bottom: 24 + MediaQuery.paddingOf(context).bottom,
      child: Center(
        child: Semantics(
          container: true,
          button: true,
          label: 'Animasyonu geç',
          onTap: gec,
          child: ExcludeSemantics(
            child: GestureDetector(
              behavior: HitTestBehavior.opaque,
              onTap: gec,
              child: Container(
                key: const ValueKey('acilis-gec'),
                constraints: const BoxConstraints(minHeight: 48),
                padding: const EdgeInsets.symmetric(horizontal: 18, vertical: 12),
                decoration: BoxDecoration(color: t.kart, borderRadius: BorderRadius.circular(AkeKose.md)),
                child: Text('Animasyonu geç', style: TextStyle(color: t.murekkep, fontWeight: FontWeight.w600, fontSize: 15)),
              ),
            ),
          ),
        ),
      ),
    );
  }
}

/// Bir sahnenin [ms] anındaki resmi. Süreler web dosyasındaki değerlerdir.
abstract class AvluSahne {
  void ciz(Canvas c, Size s, double ms);
  /// 0 sahne tam görünür, 1 uygulama görünür.
  double solma(double ms);
  void birak() {}

  static void resim(Canvas c, ui.Image g, Rect hedef, {Rect? kaynak, double alfa = 1}) => c.drawImageRect(
        g,
        kaynak ?? Rect.fromLTWH(0, 0, g.width.toDouble(), g.height.toDouble()),
        hedef,
        Paint()
          ..filterQuality = FilterQuality.medium
          ..isAntiAlias = false // yan yana parçaların arasında ince çizgi kalmasın
          ..color = Color.fromRGBO(0, 0, 0, alfa),
      );

  static final Path isaret = Path()
    ..fillType = PathFillType.evenOdd
    ..addPath(AkeAmblemYolu.olustur(), Offset.zero)
    ..addPath(AkeAmblemYolu.harfler(), Offset.zero);
}

class AvluBoyaci extends CustomPainter {
  final AvluSahne sahne;
  final double ms;
  const AvluBoyaci(this.sahne, this.ms);
  @override
  void paint(Canvas c, Size s) {
    c.save();
    c.clipRect(Offset.zero & s);
    sahne.ciz(c, s, ms);
    c.restore();
  }

  @override
  bool shouldRepaint(AvluBoyaci e) => e.ms != ms || e.sahne != sahne;
}

typedef KareAl = (ui.Image?, ui.Image?, double) Function(double f);

/// Eşik Kapısı: kanatlar açılır, gün ışığı eşikten içeri düşer, avluya yürünür.
class KapiSahne extends AvluSahne {
  final ui.Image avlu, duvar;
  final KareAl kare;
  KapiSahne(this.avlu, this.duvar, this.kare);
  static const _en = 7.4, _yuk = 3.7, _x0 = -.4, _sol = -8.1, _sag = 3.3, _z0 = 1.08, _kx0 = -2.5, _kx1 = 1.3, _oy = 1.16;

  @override
  double solma(double ms) => _yum(_s(2450, 3100, ms));

  @override
  void ciz(Canvas c, Size s, double ms) {
    final w = s.width, h = s.height;
    // m0: 1 metre kaç piksel. Dar ekranda kapı ortada, geniş ekranda sahnenin tamamı görünür.
    final m0 = math.max(w / (_sag - _sol), h / _yuk), dar = w < m0 * 5.6;
    final cx0 = dar ? 0.0 : math.max(_sol + w / 2 / m0, math.min(-.45, _sag - w / 2 / m0));
    final ac = _gc(_s(260, 1500, ms)), yuru = _gc(_s(780, 2750, ms)), b = 1 + 5.2 * yuru * yuru * yuru + .3 * yuru, ba = 1 + .34 * yuru;
    final cx = cx0 * (1 - yuru);
    void yerles(ui.Image g, double x0, double x1, double k, {bool arka = false, double alfa = 1}) {
      final m = m0 * k, sx = w / 2 + (x0 - cx * (arka ? .5 : 1)) * m, sy = h / 2 - (_z0 + _yuk / 2 - _oy) * m + (_z0 - _oy) * m0 * (1 - yuru);
      AvluSahne.resim(c, g, Rect.fromLTWH(sx, sy, (x1 - x0) * m, _yuk * m), alfa: alfa);
    }

    yerles(avlu, _x0 - _en / 2, _x0 + _en / 2, ba, arka: true);
    final on = 1 - _yum(_s(.74, .98, yuru)); // geçerken kapı gözün yanından akıp gider
    final (k0, k1, gec) = kare(ac * (kKapiKareSayisi - 1));
    if (on <= .01) return;
    yerles(duvar, _sol, _sag, b, alfa: on);
    if (k0 != null) yerles(k0, _kx0, _kx1, b, alfa: on);
    if (k1 != null && gec > .02) yerles(k1, _kx0, _kx1, b, alfa: gec * on);
  }
}

/// Işık İzi: gölgedeki sıvaya alçak güneşin ince ışığı vurur, güneş yükseldikçe işaretin kendisi olur.
class IsikIzi extends AvluSahne {
  final ui.Image golge, isik;
  final Color murekkep;
  IsikIzi(this.golge, this.isik, this.murekkep);
  static const _boylar = [10.0, 18.0, 34.0, 70.0, 170.0, 420.0];

  @override
  double solma(double ms) => _yum(_s(2300, 2700, ms));

  @override
  void ciz(Canvas c, Size s, double ms) {
    final w = s.width, h = s.height, kare = math.max(w, h), tam = Rect.fromLTWH((w - kare) / 2, (h - kare) / 2, kare, kare);
    AvluSahne.resim(c, golge, tam);
    final y = math.min(math.min(h * .30, w * .33), 300.0), a = _s(180, 1500, ms), ac = _gc(a), net = a * (_boylar.length - 1.001), i = net.floor();
    final boy = _boylar[i] + (_boylar[math.min(_boylar.length - 1, i + 1)] - _boylar[i]) * (net - i);
    final gx = .035 + .965 * ac, gy = 1 + 1.5 * (1 - ac), eg = -.62 * (1 - ac), mx = w / 2 + w * .20 * (1 - ac), my = h * .47, olcek = y / AkeAmblemYolu.yukseklik;
    final gen = _yum(_s(1640, 2240, ms));
    if (gen < 1) {
      c.saveLayer(Offset.zero & s, Paint());
      c.save();
      c.transform((Matrix4.identity()
            ..setEntry(0, 0, gx)
            ..setEntry(0, 1, eg)
            ..setEntry(1, 1, gy)
            ..setEntry(0, 3, mx)
            ..setEntry(1, 3, my))
          .storage);
      c.scale(olcek);
      c.translate(-AkeAmblemYolu.tamGenislik / 2, -AkeAmblemYolu.yukseklik / 2);
      // Yarı gölge: güneş alçakken kenar yumuşak, yükseldikçe keskinleşir.
      c.drawPath(
          AvluSahne.isaret,
          Paint()
            ..color = Color.fromRGBO(0, 0, 0, _s(120, 420, ms))
            ..maskFilter = boy > 300 ? null : MaskFilter.blur(BlurStyle.normal, 62 / boy));
      c.restore();
      c.drawImageRect(isik, Rect.fromLTWH(0, 0, isik.width.toDouble(), isik.height.toDouble()), tam, Paint()..blendMode = BlendMode.srcIn);
      c.restore();
    }
    if (gen > 0) {
      AvluSahne.resim(c, isik, tam, alfa: gen);
      c.save();
      c.translate(w / 2 - AkeAmblemYolu.tamGenislik * olcek / 2, my - y / 2);
      c.scale(olcek);
      c.drawPath(AvluSahne.isaret, Paint()..color = murekkep.withValues(alpha: gen));
      c.restore();
    }
  }
}

/// Ders Yörüngesi: güneş saati. Yörünge güneşinkidir; çubuğun gölgesi günün derslerini sırayla gösterir. Yazılar yerinde durur, yalnız gölge gezer.
class DersYorungesi extends AvluSahne {
  final KareAl kare;
  final Color murekkep;
  DersYorungesi(this.kare, this.murekkep);

  @override
  double solma(double ms) => _yum(_s(2440, 2900, ms));

  @override
  void ciz(Canvas c, Size s, double ms) {
    final w = s.width, h = s.height;
    final (k0, k1, gec) = kare(_gc(_s(120, 2050, ms)) * (kKapiKareSayisi - 1));
    if (k0 == null) return;
    final buyu = 1 + .05 * (1 - math.pow(1 - _s(0, 2600, ms), 3));
    final u = math.min(h * 1.04, w * .92) * buyu, en = u * k0.width / k0.height, ox = (w - en) / 2, oy = h * (w < h ? .47 : .5) - u / 2;
    void ciz1(ui.Image g, double alfa) {
      final gw = g.width.toDouble(), gh = g.height.toDouble();
      // Kadran her ekrana sığar; kalan yer görüntünün boş sıva şeritleri aynalanarak doldurulur.
      void serit(Rect kaynak, Rect hedef, {bool dikey = false, bool ters = false}) {
        c.save();
        c.translate(hedef.left + (!dikey && ters ? hedef.width : 0), hedef.top + (dikey && ters ? hedef.height : 0));
        c.scale(!dikey && ters ? -1 : 1, dikey && ters ? -1 : 1);
        AvluSahne.resim(c, g, Offset.zero & hedef.size, kaynak: kaynak, alfa: alfa);
        c.restore();
      }

      AvluSahne.resim(c, g, Rect.fromLTWH(ox, oy, en, u), alfa: alfa);
      final ustPay = .14 * u, altPay = .20 * u;
      var y = oy;
      for (var n = 0; y > 0; n++, y -= ustPay) {
        serit(Rect.fromLTWH(0, 0, gw, .14 * gh), Rect.fromLTWH(ox, y - ustPay, en, ustPay + .6), dikey: true, ters: n.isEven);
      }
      y = oy + u;
      for (var n = 0; y < h; n++, y += altPay) {
        serit(Rect.fromLTWH(0, .8 * gh, gw, .2 * gh), Rect.fromLTWH(ox, y, en, altPay + .6), dikey: true, ters: n.isEven);
      }
      if (ox > 0) {
        final pw = .08 * gw, sw = pw * en / gw;
        for (final sol in [true, false]) {
          var q = sol ? ox : ox + en;
          for (var n = 0; sol ? q > 0 : q < w; n++) {
            serit(Rect.fromLTWH(sol ? 0 : gw - pw, 0, pw, gh), Rect.fromLTWH(sol ? q - sw : q, oy, sw + .6, u), ters: n.isEven);
            q += sol ? -sw : sw;
          }
        }
      }
    }

    ciz1(k0, 1);
    if (k1 != null && gec > .02) ciz1(k1, gec);
    final lg = _yum(_s(1750, 2250, ms));
    if (lg > 0) {
      final y = math.min(u * .15, 130.0), o = y / AkeAmblemYolu.yukseklik;
      c.save();
      c.translate(w / 2 - AkeAmblemYolu.tamGenislik * o / 2, math.min(oy + u * .83 - y / 2, h - 96 - y)); // "Animasyonu geç" düğmesinin üstünde kalır
      c.scale(o);
      c.drawPath(AvluSahne.isaret, Paint()..color = murekkep.withValues(alpha: lg));
      c.restore();
    }
  }
}

/// Kitapçığın önceden çizilmiş sayfaları (Sayfa Akışı).
class Kitapcik {
  static const en = 420.0, boy = 594.0, olcek = 1.5;
  final List<ui.Image?> sag = List.filled(4, null), sol = List.filled(4, null); // sağ sayfalar 1–3 ve kapanış; sol sayfalar ve boş. Henüz çizilmeyen: null
  final Color kagit;
  bool _birakildi = false;
  Kitapcik._(this.kagit);

  /// Açılışta görünen iki sayfa hazır olunca tamamlanır; kalan altı sayfa, kareler arasında birer birer çizilir. Hepsi birden çizilince ana iş parçacığı
  /// ilk açılışta 263–485 ms duruyor, masa görüntüsü 0,7 sn sınırını aşıp açılış oynamıyordu (iPhone simülatörü, 6367de41).
  static Future<Kitapcik> hazirla(AkeTok t) async {
    // Kâğıt ve mürekkep, web sahnesindeki kitapçığın kendi renkleridir (arayüz paleti değil).
    final kagit = t.koyu ? const Color(0xFFD9D2C4) : const Color(0xFFFBFAF6);
    const murekkep = Color(0xFF1F1E1B);
    ui.Image yap(int no, String ders, List<(String, List<String>, bool)> sorular) {
      final r = ui.PictureRecorder(), c = Canvas(r)..scale(olcek);
      c.drawRect(const Rect.fromLTWH(0, 0, en, boy), Paint()..color = kagit);
      double yaz(String m, double x, double y, {double boyut = 15.5, bool serif = true, bool kalin = false, double gen = 320, bool saga = false}) {
        final p = TextPainter(
          text: TextSpan(text: m, style: TextStyle(fontFamily: serif ? AkeYazi.serif : AkeYazi.govde, fontFamilyFallback: serif ? AkeYazi.serifYedek : AkeYazi.yedek, fontSize: boyut, fontWeight: kalin ? FontWeight.w600 : FontWeight.w400, color: murekkep, height: 1.42)),
          textDirection: TextDirection.ltr,
        )..layout(maxWidth: gen);
        p.paint(c, Offset(saga ? x - p.width : x, y));
        final b = p.height;
        p.dispose();
        return b;
      }

      if (ders.isNotEmpty) {
        yaz(ders, 36, 32, boyut: 17, serif: false, kalin: true);
        yaz('$no', en - 36, 32, boyut: 17, serif: false, kalin: true, saga: true);
        c.drawRect(const Rect.fromLTWH(36, 62, en - 72, 1.2), Paint()..color = murekkep);
        var q = 80.0;
        for (final (i, (soru, siklar, sekil)) in sorular.indexed) {
          yaz('${(no - 1) * 2 + i + 1}.', 36, q, boyut: 15, serif: false, kalin: true);
          q += yaz(soru, 62, q) + 6;
          if (sekil) {
            final f = Paint()
              ..color = murekkep
              ..style = PaintingStyle.stroke
              ..strokeWidth = 1.5;
            c.drawPath(Path()..addPolygon([Offset(62, q + 84), Offset(62, q + 12), Offset(180, q + 84)], true), f);
            c.drawRect(Rect.fromLTWH(62, q + 74, 10, 10), f);
            yaz('9', 49, q + 38, boyut: 13);
            yaz('12', 112, q + 86, boyut: 13);
            q += 108;
          }
          for (final (j, z) in siklar.indexed) {
            yaz('${'ABCDE'[j]}) $z', 62 + (j % 3) * 104, q + (j ~/ 3) * 24, gen: 110);
          }
          q += 78;
        }
      } else if (no > 0) {
        const o = 150 / AkeAmblemYolu.yukseklik;
        c.translate(en / 2 - AkeAmblemYolu.tamGenislik * o / 2, 205);
        c.scale(o);
        c.drawPath(AvluSahne.isaret, Paint()..color = t.koyu ? murekkep : t.murekkep);
      }
      final resim = r.endRecording();
      final g = resim.toImageSync((en * olcek).round(), (boy * olcek).round());
      resim.dispose();
      return g;
    }

    const roma = ['I', 'II', 'III', 'IV', 'V'];
    final sag = <ui.Image Function()>[
      () => yap(1, 'Türkçe', [('Aşağıdaki cümlelerin hangisinde neden-sonuç ilişkisi vardır?', roma, false), ('Bu parçada asıl anlatılmak istenen aşağıdakilerden hangisidir?', roma, false)]),
      () => yap(2, 'Matematik', [('Dik kenarları 9 ve 12 olan üçgende hipotenüse ait yükseklik kaçtır?', const ['6', '6,8', '7,2', '7,5', '8'], true), ('log₂8 + log₃9 işleminin sonucu kaçtır?', const ['3', '4', '5', '6', '8'], false)]),
      () => yap(3, 'Fen Bilimleri', [('72 km/sa sabit hızla giden bir araç 10 saniyede kaç metre yol alır?', const ['72', '100', '200', '360', '720'], false), ('36 gram su kaç moldür?', const ['0,5', '1', '1,5', '2', '3'], false)]),
      () => yap(4, '', const []),
    ];
    final sol = <ui.Image Function()>[
      () => yap(6, 'Sosyal Bilimler', [('Akdeniz ikliminin doğal bitki örtüsü aşağıdakilerden hangisidir?', const ['Bozkır', 'Maki', 'Çayır', 'Tundra', 'Savan'], false), ('“Düşünüyorum, öyleyse varım.” sözü hangi filozofa aittir?', const ['Platon', 'Descartes', 'Kant', 'Hume', 'Nietzsche'], false)]),
      () => yap(7, 'Türkçe', [('Aşağıdaki sözcüklerden hangisinin yazımı yanlıştır?', const ['herkes', 'yalnız', 'birçok', 'hiçbir', 'birşey'], false), ('Aşağıdaki cümlelerin hangisinde amaç-sonuç ilişkisi vardır?', roma, false)]),
      () => yap(8, 'Matematik', [('%20 indirimle 240 liraya satılan çantanın ilk fiyatı kaç liradır?', const ['260', '280', '288', '300', '320'], false), ('f(x) = x³ − 3x² + 2 için f′(2) kaçtır?', const ['−2', '0', '2', '4', '6'], false)]),
      () => yap(0, '', const []),
    ];
    final k = Kitapcik._(kagit);
    k.sag[0] = sag[0]();
    k.sol[0] = sol[0]();
    unawaited(k._kalani(sag, sol));
    return k;
  }

  Future<void> _kalani(List<ui.Image Function()> sagYap, List<ui.Image Function()> solYap) async {
    for (var i = 1; i < 4; i++) {
      for (final (hedef, yap) in [(sag, sagYap), (sol, solYap)]) {
        await Future<void>.delayed(const Duration(milliseconds: 8));
        if (_birakildi) return;
        hedef[i] = yap[i]();
      }
    }
  }

  void birak() {
    _birakildi = true;
    for (final g in [...sag, ...sol]) {
      g?.dispose();
    }
  }
}

/// Sayfa Akışı: masadaki kitapçığın üç yaprağı döner, son boş sayfa ekranı kaplar.
class SayfaAkisi extends AvluSahne {
  final ui.Image masa;
  final Kitapcik kitap;
  SayfaAkisi(this.masa, this.kitap);
  static const _sw = Kitapcik.en, _sh = Kitapcik.boy, _dil = 26;

  @override
  double solma(double ms) => _yum(_s(2560, 3000, ms));
  @override
  void birak() => kitap.birak();

  /// Yaprak: sırttan dışa şeritler; kök açısı önde, uç geriden gelir (kâğıt bükülür).
  void _yaprak(Canvas c, ui.Image? on, ui.Image? arka, double sx, double sy, double k, double p) {
    final kok = math.pi * _yum(_s(0, .86, p)), uc = math.pi * _yum(_s(.14, 1, p)), d = _sw / _dil, w = d * k, ortaY = sy + _sh * k / 2;
    const ko = Kitapcik.olcek;
    var x = 0.0, z = 0.0;
    for (var i = 0; i < _dil; i++) {
      final a = kok + (uc - kok) * (i + .5) / _dil, dx = math.cos(a) * w, z0 = z, z1 = z + math.sin(a) * w;
      final yakin = 1 + (z0 + z1) / 2 / (_sw * k * 4.2), xa = x, xb = x + dx;
      x = xb;
      z = z1;
      final yuz = math.cos(a) > 0, sol = sx + math.min(xa, xb), en = (xb - xa).abs(), h = _sh * k * yakin;
      if (en < .3) continue;
      final hedef = Rect.fromLTWH(sol, ortaY - h / 2, en + .5, h);
      final g = yuz ? on : arka;
      g == null ? c.drawRect(hedef, Paint()..color = kitap.kagit) : AvluSahne.resim(c, g, hedef, kaynak: Rect.fromLTWH((yuz ? i * d : _sw - (i + 1) * d) * ko, 0, d * ko, _sh * ko));
      c.drawRect(hedef, Paint()..color = Color.fromRGBO(31, 24, 16, yuz ? .30 * (1 - math.cos(a)) : .10 + .16 * (1 + math.cos(a))));
    }
  }

  @override
  void ciz(Canvas c, Size s, double ms) {
    final w = s.width, h = s.height, dar = w < 700;
    final kare = math.max(w, h) * 1.12, k = math.min(h * .66 / _sh, w * .80 / (_sw * (dar ? 1.15 : 2))), zt = _s(1980, 2820, ms), z = zt * zt * zt;
    final b = 1 + z * (math.max(w / (_sw * k), h / (_sh * k)) * 1.25 - 1), sag = _sw * k / 2, cx = w / 2 + (dar ? -sag : -sag * z), sy = h * .47 - _sh * k / 2;
    c.save();
    c.translate(w / 2, h * .47);
    c.scale(b);
    c.translate(-w / 2, -h * .47);
    AvluSahne.resim(c, masa, Rect.fromLTWH((w - kare) / 2, (h - kare) / 2, kare, kare));
    final defter = Rect.fromLTWH(cx - _sw * k, sy, 2 * _sw * k, _sh * k);
    c.drawRect(
        defter.shift(Offset(10 * k, 14 * k)),
        Paint()
          ..color = const Color.fromRGBO(24, 16, 8, .42)
          ..maskFilter = MaskFilter.blur(BlurStyle.normal, 24 * k));
    c.drawRect(defter, Paint()..color = kitap.kagit);
    final p = [_s(240, 980, ms), _s(640, 1400, ms), _s(1080, 1880, ms)];
    final alt = p[2] > 0 ? 3 : (p[1] > 0 ? 2 : (p[0] > 0 ? 1 : 0)), solNo = p[2] >= 1 ? 3 : (p[1] >= 1 ? 2 : (p[0] >= 1 ? 1 : 0));
    // Çizilmesi yetişmeyen sayfa boş kâğıt görünür (altında kâğıt rengi var).
    if (kitap.sag[alt] case final g?) AvluSahne.resim(c, g, Rect.fromLTWH(cx, sy, _sw * k, _sh * k));
    if (kitap.sol[solNo] case final g?) AvluSahne.resim(c, g, Rect.fromLTWH(cx - _sw * k, sy, _sw * k, _sh * k));
    final sirt = Rect.fromLTWH(cx - 26 * k, sy, 56 * k, _sh * k);
    c.drawRect(sirt, Paint()..shader = ui.Gradient.linear(sirt.centerLeft, sirt.centerRight, const [Color.fromRGBO(31, 24, 16, 0), Color.fromRGBO(31, 24, 16, .26), Color.fromRGBO(31, 24, 16, 0)], const [0, .46, 1]));
    for (final x in p) {
      if (x <= 0 || x >= 1) continue;
      final ko = math.sin(math.pi * x), e = math.cos(math.pi * x) * _sw * k;
      c.drawRect(Rect.fromLTWH(cx, sy, math.max(0, e) + 24 * k * ko, _sh * k), Paint()..color = Color.fromRGBO(24, 16, 8, .13 * ko));
    }
    for (var i = 2; i >= 0; i--) {
      if (p[i] > 0 && p[i] < .5) _yaprak(c, kitap.sag[i], kitap.sol[i + 1], cx, sy, k, p[i]);
    }
    for (var i = 0; i < 3; i++) {
      if (p[i] >= .5 && p[i] < 1) _yaprak(c, kitap.sag[i], kitap.sol[i + 1], cx, sy, k, p[i]);
    }
    c.restore();
  }
}
