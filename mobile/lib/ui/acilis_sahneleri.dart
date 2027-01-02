import 'dart:async';
import 'dart:io' show ProcessInfo;
import 'dart:math' as math;
import 'dart:ui' as ui;

import 'package:flutter/foundation.dart';
import 'package:flutter/material.dart';
import 'package:flutter/services.dart';

import 'acilis_olcum.dart';
import 'ake_tasarim.dart';
import 'esik.dart' show avluGorseli;
import 'marka.dart';
import 'tema.dart';

/// Avlu açılışları (web `acilis/avlu/acilis.js` ile aynı koreografi ve aynı görüntüler). Doğal ışık, gölge ve malzeme: taş, ahşap, kâğıt.
/// 'esik' duvar sabit dururken kanatlar gerçek perspektifle döner, kapı açılınca avluya yürünür · 'iz' duvara düşen ışık işarete döner · 'yogunlas' (Ders Yörüngesi) güneş saatinin gölgesi derslerin
/// üstünden geçer · 'sayfa' masadaki kitapçığın yaprakları döner · 'ake' kısa işaret (acilis.dart).
const List<(String, String)> kAcilisTurleri = [('esik', 'Eşik Kapısı'), ('ake', 'AKE açılışı'), ('iz', 'Işık İzi'), ('yogunlas', 'Ders Yörüngesi'), ('sayfa', 'Sayfa Akışı')];

/// Sahnenin web süresi ve uygulamadaki süresi (ms). Uygulamada aynı hareket daha kısadır: öğrenci çalışmaya geç başlamaz.
const Map<String, (double, int)> kAcilisSureleri = {'esik': (3100, 2600), 'iz': (2700, 2300), 'yogunlas': (2900, 2200), 'sayfa': (3000, 2600)};

/// Son oynatmanın ölçümü (cihaz testleri ve ölçüm derlemesi okur).
class AcilisOlcumu {
  /// [cizilenKare]: sahnenin kaç ayrı ânı çizildi (aynı an iki kez çizilirse bir sayılır). [ekranKaresi]: animasyonun kaç kez ilerletildiği. Ekrana gerçekten
  /// verilen kareyi FrameTiming söyler ([ilkKareNo]–[sonKareNo] arası). [goruntuBayt]: açılmış sahne görüntülerinin bellekteki boyu.
  int cizilenKare = 0, ekranKaresi = 0, goruntuBayt = 0, hazirMs = 0, toplamMs = 0, rssOnce = 0, rssEnCok = 0;
  double _sonAn = -1;
  void cizildi(double ms) {
    if (ms == _sonAn) return;
    _sonAn = ms;
    cizilenKare++;
  }

  /// Hazırlığın parçaları (ms, sahne başından): bütün görüntüler çözüldü, kitapçık çizildi, kitapçığın çizimi tek başına ne kadar sürdü.
  int goruntuMs = 0, kitapMs = 0, kitapSureMs = 0;
  /// Sahne sınırı aşıp kapandıysa hazırlığın gerçekte bittiği an (ms).
  int gecHazirMs = 0;
  int? ilkKareNo, sonKareNo;
  String sahne = '', bitis = '';
  Map<String, Object> toJson() => {
        'sahne': sahne, 'bitis': bitis, 'hazir_ms': hazirMs, if (gecHazirMs > 0) 'gec_hazir_ms': gecHazirMs, 'goruntu_ms': goruntuMs, if (kitapMs > 0) 'kitap_ms': kitapMs, if (kitapMs > 0) 'kitap_sure_ms': kitapSureMs, 'toplam_ms': toplamMs, 'cizilen_kare': cizilenKare, 'ekran_karesi': ekranKaresi,
        'goruntu_bellek_mb': double.parse((goruntuBayt / 1048576).toStringAsFixed(1)),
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

/// Ağır bir kapının hareketi: yavaş kalkar, hızlanır, uzun bir süzülüşle durur (web `ivme`).
double _ivme(double t) => t < .4 ? .5 * math.pow(t / .4, 2.2) : 1 - .5 * math.pow((1 - t) / .6, 3.3);

/// Sahnenin görüntüleri. Telefon kadrajında duvarın ve avlunun yalnız görünen dar parçası okunur (web `esikAd`).
List<String> acilisGorselleri(String tur, {required bool koyu, required Size ekran}) {
  final g = KapiSahne.darMi(ekran) ? 'dar' : 'genis';
  return [
    for (final ad in switch (tur) { 'esik' => ['esik-duvar-$g', 'esik-avlu-$g', 'esik-zemin', 'esik-kanat'], 'iz' => ['siva-golge', 'siva-isik'], 'yogunlas' => ['saat-isik', 'saat-golge'], _ => ['masa'] })
      avluGorseli(ad, koyu: koyu),
  ];
}

/// Uygulamanın üstünde tek geçiş. Alttaki ekran bu sırada yüklenir; sonda sahne solar ve uygulama görünür.
/// Görüntüler [hazirlikSiniri] içinde gelmezse hiç oynamaz: açılış uygulamayı bekletmez. Ekrana dokunmak ya da düğme her an bitirir.
class AcilisSahnesi extends StatefulWidget {
  final String tur;
  final VoidCallback bitti;
  /// Sahne oynamadan kapandı (görüntüler sınırda hazır değildi ya da okunamadı): ilk gösterim tamamlanmış sayılmaz. Verilmezse [bitti] çağrılır.
  final VoidCallback? atlandi;
  /// Hazırlığın sınırı; verilmezse [hazirlikSiniri]. Ayarlar'daki «Açılışı izle» daha uzun bekler.
  final Duration? sinir;
  /// Test için: varlık yerine verilen okuyucu.
  final GoruntuOku? oku;
  const AcilisSahnesi({super.key, required this.tur, required this.bitti, this.atlandi, this.sinir, this.oku});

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
  late final Duration _enCok = widget.sinir ?? AcilisSahnesi.hazirlikSiniri;
  late final AnimationController _c = AnimationController(vsync: this, duration: Duration(milliseconds: _sure.$2));
  final AcilisOlcumu _o = AcilisOlcumu();
  final Stopwatch _saat = Stopwatch();
  final List<ui.Image> _sabit = [];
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
    _sinir = Timer(_enCok, () => _bitir('hazir_degil'));
    unawaited(_hazirla(context.ake, MediaQuery.sizeOf(context)));
  }

  static int _rss() {
    try {
      return kIsWeb ? 0 : ProcessInfo.currentRss;
    } catch (_) {
      return 0;
    }
  }

  Future<void> _hazirla(AkeTok t, Size ekran) async {
    final oku = widget.oku ?? AcilisSahnesi.testOku ?? _varliktanOku;
    try {
      Future<T> olc<T>(Future<T> f) => f.whenComplete(() => _o.goruntuMs = _saat.elapsedMilliseconds);
      Future<Kitapcik> kitapcik() async {
        final bas = _saat.elapsedMilliseconds, k = await Kitapcik.hazirla(t, oku);
        _o
          ..kitapMs = _saat.elapsedMilliseconds
          ..kitapSureMs = _o.kitapMs - bas;
        return k;
      }

      final hazir = await Future.wait<Object?>([for (final y in acilisGorselleri(widget.tur, koyu: t.koyu, ekran: ekran)) olc(oku(y)), if (widget.tur == 'sayfa') kitapcik()]);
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
      _o.goruntuBayt = [for (final g in gorseller) g.width * g.height * 4].fold(0, (a, b) => a + b);
      _sinir?.cancel();
      if (_saat.elapsed > _enCok) {
        // Ana iş parçacığı meşgulken sınırın saati geç çalabilir (iPhone simülatörü: 771 ms'de başlamıştı). Süreyi aşan açılış yine oynamaz.
        _o.gecHazirMs = _saat.elapsedMilliseconds;
        kitap?.birak();
        return _bitir('hazir_degil');
      }
      _o.hazirMs = _saat.elapsedMilliseconds;
      setState(() => _sahne = switch (widget.tur) {
            'iz' => IsikIzi(_sabit[0], _sabit[1], t.murekkep),
            'yogunlas' => DersYorungesi(_sabit[0], _sabit[1], t.murekkep),
            'sayfa' => SayfaAkisi(_sabit[0], kitap!),
            _ => KapiSahne(_sabit[0], _sabit[1], _sabit[2], _sabit[3], koyu: t.koyu),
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
    (neden == 'hazir_degil' || neden == 'okunamadi' ? widget.atlandi ?? widget.bitti : widget.bitti)();
  }

  @override
  void dispose() {
    _bitirildi = true;
    _sinir?.cancel();
    _c.dispose();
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
                    child: s == null ? const SizedBox.expand() : CustomPaint(key: ValueKey('acilis-sahne-${widget.tur}'), painter: AvluBoyaci(s, ms, _o), size: Size.infinite),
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
  final AcilisOlcumu? olcum;
  const AvluBoyaci(this.sahne, this.ms, [this.olcum]);
  @override
  void paint(Canvas c, Size s) {
    olcum?.cizildi(ms);
    c.save();
    c.clipRect(Offset.zero & s);
    sahne.ciz(c, s, ms);
    c.restore();
  }

  @override
  bool shouldRepaint(AvluBoyaci e) => e.ms != ms || e.sahne != sahne;
}

/// Eşik Kapısı: duvar yerinde durur, iki kanat gerçek perspektifle döner, gün ışığı eşikten içeri yayılır; kapı açılınca avluya yürünür.
/// Görüntüler yalnız yüzeylerdir (tasarim-2.2/kapi/esik3.py). Kanadın dönüşü, kemerin kenarı ve yerdeki ışığın sınırı her karede ölçüyle hesaplanır
/// (web `acilis.js` ile aynı sayılar). Ölçüler metre; göz duvardan 5,4 m uzakta, 1,45 m yüksekte.
class KapiSahne extends AvluSahne {
  final ui.Image duvar, avlu, zemin, kanat;
  final bool koyu;
  KapiSahne(this.duvar, this.avlu, this.zemin, this.kanat, {required this.koyu});
  static const _uz = 5.4, _hz = 1.45, _z0 = 1.08, _yuk = 3.7, _sol = -8.1, _sag = 3.3, _ka = .8, _kz = 1.56, _kd = .13, _ko = .25, _pay = .03, _kw = .8275, _ky = .254, _kpen = .83, _kboy = 2.56, _avluY = 7.4;

  static double _metre(Size s) => math.max(s.width / (_sag - _sol), s.height / _yuk);
  static bool darMi(Size s) => s.width < 2.2 * _metre(s);

  /// Sivri kemerin üst sınırı: orta eksenden [x] uzakta yükseklik; [ek] dışa kayma.
  static double _kem(double x, double ek) {
    const taban = _ka + _kd;
    final r = taban + ek, y = x.abs() + _kd;
    return _kz + math.sqrt(math.max(0, r * r - y * y));
  }

  @override
  double solma(double ms) => _yum(_s(2260, 3060, ms));

  @override
  void ciz(Canvas c, Size s, double ms) {
    final w = s.width, h = s.height, tam = Offset.zero & s, m = _metre(s), dar = duvar.width < duvar.height;
    final dx0 = dar ? -1.1 : _sol, dx1 = dar ? 1.1 : _sag, ax = avlu.width < avlu.height ? 1.0 : 1.8;
    final cx0 = w < m * 5.6 ? 0.0 : math.max(_sol + w / 2 / m, math.min(-.45, _sag - w / 2 / m));
    final ac = _ivme(_s(200, 1640, ms)), a = (1.2 + 84 * ac) * math.pi / 180, co = math.cos(a), sn = math.sin(a);
    final yuru = _yum(_s(1600, 3060, ms)), yol = 4.5 * yuru, cx = cx0 * (1 - yuru), f0 = _uz / (_uz - yol), fa = (_uz + _avluY) / (_uz + _avluY - yol);
    final ox = w / 2 - cx * m, oy = h / 2 - (_hz - _z0) * m;
    double kx(double v) => ox + v * f0 * m;
    double ky(double z) => oy - (z - _hz) * f0 * m;
    void koy(ui.Image g, double x0, double x1, double z0, double z1, double f, {double alfa = 1}) =>
        AvluSahne.resim(c, g, Rect.fromLTRB(ox + x0 * f * m, oy - (z1 - _hz) * f * m, ox + x1 * f * m, oy - (z0 - _hz) * f * m), alfa: alfa);

    // 1 · duvar ve döşeme. Kapı kapalıyken içerisi bir parça loştur, kanatlar açıldıkça aydınlanır.
    koy(duvar, dx0, dx1, _z0 - _yuk / 2, _z0 + _yuk / 2, f0);
    Path kemer(double kat, double alt) {
      final y = Path()..moveTo(kx(-_ka * kat), ky(alt));
      for (var i = 0; i <= 44; i++) {
        var u = -_ka + _ka * i / 22;
        u = u.sign * (_ka - _ka * math.pow(1 - u.abs() / _ka, 2));
        y.lineTo(kx(u * kat), ky(_hz + (_kem(u, 0) - _hz) * kat));
      }
      return y
        ..lineTo(kx(_ka * kat), ky(alt))
        ..close();
    }

    final los = 1 - _yum(_s(.02, .8, ac));
    if (los > 0) {
      c.drawRect(tam, Paint()..color = koyu ? Color.fromRGBO(6, 7, 9, .34 * los) : Color.fromRGBO(52, 38, 22, .13 * los));
      c.drawPath(kemer(1, 0), Paint()..color = koyu ? Color.fromRGBO(8, 7, 7, .78 * los) : Color.fromRGBO(46, 30, 16, .42 * los));
    }

    // 2 · yerdeki ışık: iki kanadın ucundan geçen ışınlar arasında kalan döşeme. Gündüz güneşin yönü, gece avludaki lambanın yeri; kenar ışığın büyüklüğü kadar yumuşar.
    final yumusak = koyu ? .03 : .016, uy = _ky + _kw * sn;
    Offset yer(double x, double y) {
      final f = _uz / (_uz + y);
      return Offset(kx(x * f), ky(_hz - _hz * f));
    }

    (Offset, Offset) isin(double ux, double sapma) {
      final qx = koyu ? ux - 1.1 : -.24, qy = koyu ? uy - 4.3 : -1.0, b = math.sqrt(qx * qx + qy * qy), ca = math.cos(sapma), sa = math.sin(sapma);
      final vx = (qx * ca - qy * sa) / b, vy = (qx * sa + qy * ca) / b, k = (-3.1 - uy) / vy;
      return (yer(ux, uy), yer(ux + vx * k, uy + vy * k));
    }

    if (ac > .002) {
      final n = koyu ? 14 : 8;
      final uc = _kpen - _kw * co;
      c.save();
      c.clipPath(Path()
        ..addRect(Rect.fromLTRB(0, ky(0), w, h * 9))
        ..addPolygon([Offset(kx(-.762), ky(.17)), Offset(kx(.762), ky(.17)), Offset(kx(.832), ky(-.02)), Offset(kx(-.832), ky(-.02))], true)); // yalnız döşeme ve eşik: söveye taşmaz
      List<Offset>? leke(double e) {
        final (a0, a1) = isin(-uc, -e);
        final (b0, b1) = isin(uc, e);
        return a1.dx < b1.dx ? [a0, a1, b1, b0] : null;
      }

      // Işığın tam düştüğü iç bölüm bir kez çizilir; yarı gölge katları yalnız kenar şeritlerini boyar (yavaş tablette aynı döşeme on kez çizilmesin).
      final ic = leke(-1.4 * yumusak);
      for (var i = 1; i <= n; i++) {
        final l = leke(yumusak * (1 - 2 * (i - .5) / n));
        if (l == null) continue;
        final yol = Path()
          ..fillType = PathFillType.evenOdd
          ..addPolygon(l, true);
        if (i < n && ic != null) yol.addPolygon(ic, true);
        c.save();
        c.clipPath(yol);
        koy(zemin, -3.2, 1.5, -.77, .17, f0, alfa: 1 / (n - i + 1));
        c.restore();
      }
      c.restore();
    }

    // 3 · kemerin içi: avlu. Yürürken kemerin iç yüzü gerçek derinliğiyle kalınlaşır.
    const arka = _uz / (_uz + _ko), esik = _hz - 1.422 * _uz / 5.91;
    final ark = _uz / (_uz + _ko - yol) / f0, ic = math.min(arka, ark);
    if (ark < arka * .999) c.drawPath(kemer(arka, esik), Paint()..color = koyu ? const Color(0xFF8A5A33) : const Color(0xFFB5A187));
    c.save();
    c.clipPath(kemer(ic, esik));
    koy(avlu, -ax, ax, -.5, 2.45, fa);
    final gok = oy - (2.45 - _hz) * fa * m; // gökyüzü yukarı doğru sürer
    if (gok > 0) AvluSahne.resim(c, avlu, Rect.fromLTRB(ox - ax * fa * m, 0, ox + ax * fa * m, gok + 1), kaynak: Rect.fromLTWH(0, 0, avlu.width.toDouble(), 2));
    final goz = koyu ? 0.0 : .30 * (1 - _yum(_s(.25, 1, ac))); // göz dışarının parlaklığına alışır
    if (goz > .004) c.drawRect(tam, Paint()..color = Color.fromRGBO(255, 250, 240, goz));
    c.restore();

    // 4 · kanatlar: menteşe çevresinde dönen düzlem. Ekrana izdüşümü tek bir dönüşümdür; kenarı o dönüşümden geçen kemer eğrisidir.
    final ton = _yum(_s(.06, .78, ac)), b0 = _uz + _ky - yol, kg = kanat.width / 4, pm = kanat.height / _kboy;
    c.save();
    c.clipPath(kemer(ic, -.4));
    for (final y in const [-1.0, 1.0]) {
      double d(double u) => b0 + u * sn;
      Offset p(double u, double z) => Offset(ox + y * (_kpen - u * co) * _uz / d(u) * m, oy - (z - _hz) * _uz / d(u) * m);
      final kenar = Path()..moveTo(p(0, .046).dx, p(0, .046).dy);
      for (var i = 0; i <= 30; i++) {
        final t = i / 30, u = _kw * .5 * (t * t + 1 - (1 - t) * (1 - t)), q = p(u, _kem(_kpen - u, _pay) - .014);
        kenar.lineTo(q.dx, q.dy);
      }
      final son = p(_kw, .046);
      kenar
        ..lineTo(son.dx, son.dy)
        ..close();
      // Tunç kol: kanadın 5 cm önünde dikey çubuk, iki ayak, kanada düşen gölge. Çubuk silindirdir; ışığı kanatla birlikte değişir.
      (Offset, double) kol(double u, double z, double one) {
        final f = _uz / (b0 + u * sn - one * co) * m;
        return (Offset(ox + y * (_kpen - u * co - one * sn) * f, oy - (z - _hz) * f), f);
      }

      c.save();
      c.clipPath(kenar);
      // (u, aşağı doğru v, 1) → ekran; payda: gözden uzaklık
      final mat = Matrix4.zero()
        ..setEntry(0, 0, (ox * sn - y * co * _uz * m) / b0)
        ..setEntry(0, 3, (ox * b0 + y * _kpen * _uz * m) / b0)
        ..setEntry(1, 0, oy * sn / b0)
        ..setEntry(1, 1, _uz * m / b0)
        ..setEntry(1, 3, (oy * b0 - (_kboy - _hz) * _uz * m) / b0)
        ..setEntry(2, 2, 1)
        ..setEntry(3, 0, sn / b0)
        ..setEntry(3, 3, 1);
      c.transform(mat.storage);
      // Sağ kanadın görüntüsünde menteşe sağdadır: u yönü ters okunur.
      if (y > 0) {
        c.translate(_kpen, 0);
        c.scale(-1, 1);
      }
      final hedef = Rect.fromLTWH(0, 0, kg / pm, _kboy), sut = y < 0 ? 0 : 1;
      Rect kaynak(int n) => Rect.fromLTWH(n * kg + .5, 0, kg - 1, kanat.height.toDouble());
      if (ton < 1) AvluSahne.resim(c, kanat, hedef, kaynak: kaynak(sut));
      if (ton > 0) AvluSahne.resim(c, kanat, hedef, kaynak: kaynak(2 + sut), alfa: ton);
      c.restore();
      const ku = _kw - .075;
      final (g0, gf) = kol(ku - y * .022, 1.39, 0);
      final (g1, _) = kol(ku - y * .022, .77, 0);
      final ge = .03 * gf * math.max(.25, co);
      c.save();
      c.clipPath(kenar);
      c.drawRect(Rect.fromLTRB(g0.dx - ge / 2, g0.dy, g0.dx + ge / 2, g1.dy), Paint()..color = Color.fromRGBO(20, 10, 4, koyu ? .5 * ton : .34));
      c.restore();
      Color tunc(int a, int b) => Color.lerp(Color(0xFF000000 | a), Color(0xFF000000 | b), ton)!;
      final koyuTon = koyu ? tunc(0x0A0705, 0x5C3414) : tunc(0x3A2615, 0x4A3019), parlak = koyu ? tunc(0x18110C, 0xCE883E) : tunc(0x86623C, 0xA67846);
      for (final z in const [.87, 1.33]) {
        final (p0, pf) = kol(ku, z, 0);
        final (p1, _) = kol(ku, z, .052);
        c.drawLine(
            p0,
            p1,
            Paint()
              ..color = koyuTon
              ..strokeWidth = math.max(1, .016 * pf));
      }
      final (c0, cf) = kol(ku, 1.41, .052);
      final (c1, _) = kol(ku, .79, .052);
      final kw = math.max(1.6, .025 * cf), cubuk = Rect.fromLTRB(c0.dx - kw / 2, c0.dy, c0.dx + kw / 2, c1.dy);
      c.drawRRect(
          RRect.fromRectAndRadius(cubuk, Radius.circular(kw * .4)),
          Paint()..shader = ui.Gradient.linear(cubuk.centerLeft, cubuk.centerRight, [koyuTon, parlak, Color.lerp(koyuTon, const Color(0xFF000000), .3)!], [0, y < 0 ? .62 : .38, 1]));
    }
    c.restore();

    // 5 · aralıktan sızan ışığın hâlesi: aralık darken belirgin, kapı açılınca söner
    final hale = _s(0, .05, ac) * (1 - _yum(_s(.12, .75, ac)));
    if (hale > .01) {
      final r = .34 * m, renk = koyu ? const Color(0xFFFFB068) : const Color(0xFFFFF0D4);
      c.save();
      c.translate(ox, oy - (1.22 - _hz) * m);
      c.scale(1, 3.7);
      c.drawCircle(
          Offset.zero,
          r,
          Paint()
            ..blendMode = BlendMode.plus
            ..shader = ui.Gradient.radial(Offset.zero, r, [for (final x in const [.17, .10, .035, 0.0]) renk.withValues(alpha: x * hale)], const [0, .18, .45, 1]));
      c.restore();
    }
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
  final ui.Image isik, golge;
  final Color murekkep;
  DersYorungesi(this.isik, this.golge, this.murekkep);
  static const _kEn = 2.6, _bz = .36, _boy = .80; // metre: kadraj, çubuğun dibi, gölgenin boyu (tasarim-2.2/kapi/saat3.py)

  /// Noktaların dışbükey zarfı: gölgenin sınırı.
  static List<Offset> _zarf(List<Offset> p) {
    p.sort((a, b) => a.dx != b.dx ? a.dx.compareTo(b.dx) : a.dy.compareTo(b.dy));
    List<Offset> yari(Iterable<Offset> l) {
      final h = <Offset>[];
      for (final q in l) {
        while (h.length > 1) {
          final a = h[h.length - 2], b = h.last;
          if ((b.dx - a.dx) * (q.dy - a.dy) - (b.dy - a.dy) * (q.dx - a.dx) > 0) break;
          h.removeLast();
        }
        h.add(q);
      }
      return h..removeLast();
    }

    return [...yari(p), ...yari(p.reversed)];
  }

  @override
  double solma(double ms) => _yum(_s(2440, 2900, ms));

  @override
  void ciz(Canvas c, Size s, double ms) {
    final w = s.width, h = s.height;
    final ac = (-80 + 160 * _gc(_s(120, 2050, ms))) * math.pi / 180; // güneş önce ağır, öğlen hızlı, sonra ağır
    final buyu = 1 + .05 * (1 - math.pow(1 - _s(0, 2600, ms), 3));
    // Kadranın yazıları görüntünün ortasından %0,8 sağdadır; dar telefonda (360 dp) "Edebiyat" kenara 4 dp kalıyordu.
    final u = math.min(h * 1.04, w * .88) * buyu, en = u * isik.width / isik.height, ox = (w - en) / 2 - .008 * en, oy = h * (w < h ? .47 : .5) - u / 2;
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

    ciz1(isik, 1);
    final lo = .18 * math.pow(math.sin(ac), 2).toDouble(); // alçak güneşte duvar bir parça loşlaşır
    if (lo > .004) ciz1(golge, lo);
    // Çubuğun gölgesi: dibi çubuğun kalınlığı kadar, ucu güneşin büyüklüğü kadar yumuşak. Her karede hesaplanır; iki saat arasında çift gölge görünmez.
    final px = en / _kEn, gx = ox + en / 2, gy = oy + u / 2 - _bz * px, ux = gx + math.sin(ac) * _boy * px, uy = gy + math.cos(ac) * _boy * px;
    const n = 8;
    for (var i = 1; i <= n; i++) {
      final q = 1 - 2 * (i - .5) / n, w0 = (.010 + .0015 * q) * px, w1 = (.0065 + .0065 * q) * px;
      c.save();
      c.clipPath(Path()
        ..addPolygon(
            _zarf([for (final x in [-w0, w0]) ...[Offset(gx + x, gy - w0 * .3), Offset(gx + x, gy + .085 * px)], for (final x in [-w1, w1]) ...[Offset(ux + x, uy - w1), Offset(ux + x, uy + w1)]]), true));
      AvluSahne.resim(c, golge, Rect.fromLTWH(ox, oy, en, u), alfa: 1 / (n - i + 1));
      c.restore();
    }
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

/// Masadaki deneme kitapçığı. Sayfaların yazısı hazır görüntüdür (saydam zeminde mürekkep; kaynağı test/gorsel/kitapcik_uret_test.dart). Uygulama
/// açılırken yazı dizmek ana iş parçacığını ilk açılışta 170–485 ms durduruyor, 0,7 sn sınırı aşılınca Sayfa Akışı oynamıyordu (iPhone simülatörü, 6367de41).
class Kitapcik {
  static const en = 420.0, boy = 594.0, olcek = 1.5;
  static String gorsel(String yan, int i) => 'assets/kitap/$yan-$i.webp';
  /// Sağ sayfalar 1–3 ve işaretli kapanış; sol sayfalar 1–3 ve boş arka. Henüz okunmayan ya da boş sayfa: null (altındaki kâğıt görünür).
  final List<ui.Image?> sag = List.filled(4, null), sol = List.filled(4, null);
  final Color kagit;
  bool _birakildi = false;
  Kitapcik._(this.kagit);

  /// Açılışta görünen iki sayfa okununca tamamlanır; ötekiler oynarken gelir (ilk yaprak 160 ms sonra kalkar).
  static Future<Kitapcik> hazirla(AkeTok t, GoruntuOku oku) async {
    // Kâğıt, web sahnesindeki kitapçığın kendi rengidir (arayüz paleti değil).
    final k = Kitapcik._(t.koyu ? const Color(0xFFD9D2C4) : const Color(0xFFFBFAF6));
    Future<void> al(List<ui.Image?> hedef, String yan, int i) async {
      final g = await oku(gorsel(yan, i));
      k._birakildi ? g.dispose() : hedef[i] = g;
    }

    await Future.wait([al(k.sag, 'sag', 0), al(k.sol, 'sol', 0)]);
    unawaited(() async {
      try {
        for (var i = 1; i < 3 && !k._birakildi; i++) {
          await Future.wait([al(k.sag, 'sag', i), al(k.sol, 'sol', i)]);
        }
        if (!k._birakildi) k.sag[3] = _kapanis(t.koyu ? const Color(0xFF1F1E1B) : t.murekkep);
      } catch (_) {} // okunamayan sayfa boş kâğıt görünür
    }());
    return k;
  }

  /// Son sayfa: ortada işaret (yazı yok, tek yol çizimi).
  static ui.Image _kapanis(Color renk) {
    final r = ui.PictureRecorder(), c = Canvas(r)..scale(olcek);
    const o = 150 / AkeAmblemYolu.yukseklik;
    c.translate(en / 2 - AkeAmblemYolu.tamGenislik * o / 2, 205);
    c.scale(o);
    c.drawPath(AvluSahne.isaret, Paint()..color = renk);
    final resim = r.endRecording(), g = resim.toImageSync((en * olcek).round(), (boy * olcek).round());
    resim.dispose();
    return g;
  }

  void birak() {
    _birakildi = true;
    for (final g in [...sag, ...sol]) {
      g?.dispose();
    }
  }
}

class SayfaAkisi extends AvluSahne {
  final ui.Image masa;
  final Kitapcik kitap;
  SayfaAkisi(this.masa, this.kitap);
  static const _sw = Kitapcik.en, _sh = Kitapcik.boy;

  @override
  double solma(double ms) => _yum(_s(2560, 3000, ms));
  @override
  void birak() => kitap.birak();

  /// Yaprak: sırttan dışa, ekranda yaklaşık 3 birimlik şeritler; kök açısı önde, uç geriden gelir (kâğıt bükülür).
  void _yaprak(Canvas c, ui.Image? on, ui.Image? arka, double sx, double sy, double k, double p) {
    final dil = (_sw * k / 3).ceil().clamp(30, 120), kok = math.pi * _yum(_s(0, .86, p)), uc = math.pi * _yum(_s(.14, 1, p)), d = _sw / dil, w = d * k, ortaY = sy + _sh * k / 2;
    const ko = Kitapcik.olcek;
    var x = 0.0, z = 0.0;
    for (var i = 0; i < dil; i++) {
      final a = kok + (uc - kok) * (i + .5) / dil, dx = math.cos(a) * w, z0 = z, z1 = z + math.sin(a) * w;
      final yakin = 1 + (z0 + z1) / 2 / (_sw * k * 4.2), xa = x, xb = x + dx;
      x = xb;
      z = z1;
      final yuz = math.cos(a) > 0, sol = sx + math.min(xa, xb), en = (xb - xa).abs(), h = _sh * k * yakin;
      if (en < .3) continue;
      final hedef = Rect.fromLTWH(sol, ortaY - h / 2, en + .5, h);
      final g = yuz ? on : arka;
      c.drawRect(
          hedef,
          Paint()
            ..color = kitap.kagit
            ..isAntiAlias = false); // şeritlerin arasında ince çizgi kalmasın
      if (g != null) AvluSahne.resim(c, g, hedef, kaynak: Rect.fromLTWH((yuz ? i * d : _sw - (i + 1) * d) * ko, 0, d * ko, _sh * ko));
      c.drawRect(
          hedef,
          Paint()
            ..color = Color.fromRGBO(31, 24, 16, .28 * (1 - math.cos(a).abs())) // ışık üstten: sayfa düzleşince gölgesi kaybolur, yerine oturunca ton atlamaz
            ..isAntiAlias = false);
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
      final ko = math.sin(math.pi * x), e = math.cos(math.pi * x) * _sw * k, gz = cx + math.max(0, e) + 46 * k * ko, gb = math.max(cx, gz - 60 * k);
      if (gz - cx < 1) continue;
      c.drawRect(Rect.fromLTWH(cx, sy, math.min(gz - cx, _sw * k), _sh * k), Paint()..shader = ui.Gradient.linear(Offset(gb, 0), Offset(gz, 0), [Color.fromRGBO(24, 16, 8, .15 * ko), const Color.fromRGBO(24, 16, 8, 0)]));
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
