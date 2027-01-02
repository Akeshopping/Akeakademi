import 'dart:math' as math;
import 'dart:ui' show ImageFilter;

import 'package:flutter/material.dart';

import 'ake_tasarim.dart';
import 'marka.dart';
import 'tema.dart';

/// Sitedeki açılış sahneleri (acilis/alternatifler.css): Işık İzi, Ders Yörüngesi, Sayfa Akışı. Süreler, eğriler ve ölçüler sitedekiyle aynıdır.
/// 'esik' = Eşik Kapısı, hazır karelerle (esik_kapisi.dart) · 'ake' = uygulamanın eski girişi (acilis.dart).
const List<(String, String)> kAcilisTurleri = [('esik', 'Eşik Kapısı'), ('ake', 'AKE açılışı'), ('iz', 'Işık İzi'), ('yogunlas', 'Ders Yörüngesi'), ('sayfa', 'Sayfa Akışı')];

const double _sureMs = 3400, _sonmeMs = 420;
const Cubic _egri = Cubic(.2, .7, .2, 1);
const List<Color> _dersRenkleri = [Color(0xFF7B4A9B), Color(0xFF2F5FA7), Color(0xFF17717A), Color(0xFF7C5A0B), Color(0xFFA33C73)];

double _u(double ms, double gecikme, double sure) => ((ms - gecikme) / sure).clamp(0.0, 1.0).toDouble();

/// CSS @keyframes gibi: eğri her aralığa ayrı uygulanır.
double _kare(double u, List<(double, double)> k, Curve egri) {
  for (var i = 1; i < k.length; i++) {
    if (u <= k[i].$1) {
      final o = ((u - k[i - 1].$1) / (k[i].$1 - k[i - 1].$1)).clamp(0.0, 1.0).toDouble();
      return k[i - 1].$2 + (k[i].$2 - k[i - 1].$2) * egri.transform(o);
    }
  }
  return k.last.$2;
}

/// Uygulamanın üstünde duran küçük kart; altındaki ekran bu sırada kullanılabilir. "Animasyonu geç" her an bitirir.
class AcilisSahnesi extends StatefulWidget {
  final String tur;
  final VoidCallback bitti;
  const AcilisSahnesi({super.key, required this.tur, required this.bitti});
  @override
  State<AcilisSahnesi> createState() => _AcilisSahnesiState();
}

class _AcilisSahnesiState extends State<AcilisSahnesi> with SingleTickerProviderStateMixin {
  late final AnimationController _c = AnimationController(vsync: this, duration: Duration(milliseconds: (_sureMs + _sonmeMs).round()));
  bool _bitirildi = false, _basladi = false;

  @override
  void initState() {
    super.initState();
    _c.addStatusListener((s) {
      if (s == AnimationStatus.completed) _bitir();
    });
  }

  @override
  void didChangeDependencies() {
    super.didChangeDependencies();
    if (_basladi) return;
    _basladi = true;
    if (hareketAz(context)) {
      WidgetsBinding.instance.addPostFrameCallback((_) => _bitir());
    } else {
      _c.forward();
    }
  }

  void _bitir() {
    if (_bitirildi) return;
    _bitirildi = true;
    widget.bitti();
  }

  @override
  void dispose() {
    _c.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    if (hareketAz(context)) return const SizedBox.shrink();
    final t = context.ake, mq = MediaQuery.of(context);
    final koyu = t.koyu, w = math.min(300.0, mq.size.width - 36);
    return Material(
      type: MaterialType.transparency,
      child: AnimatedBuilder(
        animation: _c,
        builder: (context, _) {
          final ms = _c.value * (_sureMs + _sonmeMs);
          return Opacity(
            opacity: 1 - Curves.ease.transform(_u(ms, _sureMs, _sonmeMs)),
            child: Stack(children: [
              IgnorePointer(
                child: Center(
                  child: Semantics(
                    label: 'AKE Akademi açılış animasyonu',
                    child: DecoratedBox(
                      decoration: BoxDecoration(borderRadius: BorderRadius.circular(28), boxShadow: [BoxShadow(color: koyu ? const Color(0x33000000) : const Color(0x1F28232C), blurRadius: 46, offset: const Offset(0, 18))]),
                      child: ClipRRect(
                        borderRadius: BorderRadius.circular(28),
                        child: BackdropFilter(
                          filter: ImageFilter.blur(sigmaX: 7, sigmaY: 7),
                          child: Container(
                            width: w,
                            height: 270,
                            decoration: BoxDecoration(color: t.kagit.withValues(alpha: koyu ? .55 : .64), borderRadius: BorderRadius.circular(28), border: Border.all(color: t.murekkep.withValues(alpha: .17))),
                            child: CustomPaint(key: ValueKey('acilis-sahne-${widget.tur}'), painter: AcilisSahneBoyaci(widget.tur, ms, t)),
                          ),
                        ),
                      ),
                    ),
                  ),
                ),
              ),
              Positioned(
                left: 0,
                right: 0,
                bottom: 28 + mq.padding.bottom,
                child: Center(
                  child: Semantics(
                    button: true,
                    label: 'Animasyonu geç',
                    child: ExcludeSemantics(
                      child: GestureDetector(
                        behavior: HitTestBehavior.opaque,
                        onTap: _bitir,
                        child: Container(
                          key: const ValueKey('acilis-gec'),
                          constraints: const BoxConstraints(minHeight: 48),
                          padding: const EdgeInsets.symmetric(horizontal: 16, vertical: 12),
                          decoration: BoxDecoration(color: t.kart, borderRadius: BorderRadius.circular(99), border: Border.all(color: t.cizgi), boxShadow: const [BoxShadow(color: Color(0x1F28232C), blurRadius: 15, offset: Offset(0, 4))]),
                          child: Text('Animasyonu geç', style: TextStyle(color: t.murekkep, fontWeight: FontWeight.w600, fontSize: 13)),
                        ),
                      ),
                    ),
                  ),
                ),
              ),
            ]),
          );
        },
      ),
    );
  }
}

class AcilisSahneBoyaci extends CustomPainter {
  final String tur;
  final double ms;
  final AkeTok t;
  AcilisSahneBoyaci(this.tur, this.ms, this.t);

  static final Path _k = AkeAmblemYolu.olustur();
  static const double _logo = 96, _logoUst = 67.5;

  @override
  void paint(Canvas c, Size s) {
    final x = s.width / 2;
    switch (tur) {
      case 'iz':
        _iz(c, x);
      case 'yogunlas':
        _yorunge(c, Offset(x, _logoUst + _logo / 2));
      case 'sayfa':
        _sayfalar(c, x);
    }
    _logoCiz(c, x);
    _yazi(c, x);
  }

  /// Amblem 64×64 birimlik kutuda çizilir (site SVG'siyle aynı).
  void _amblemde(Canvas c, double x, VoidCallback ciz) {
    c.save();
    c.translate(x - _logo / 2, _logoUst);
    c.scale(_logo / 64);
    ciz();
    c.restore();
  }

  void _iz(Canvas c, double x) {
    if (ms < 250) return;
    final gor = _kare(_u(ms, 250, 1400), const [(0, 1), (.72, 1), (1, 0)], Curves.linear);
    if (gor <= 0) return;
    final cizim = const Cubic(.25, .7, .15, 1).transform(_u(ms, 250, 1450));
    final olcum = _k.computeMetrics().toList(), toplam = olcum.fold(0.0, (a, m) => a + m.length);
    _amblemde(c, x, () {
      var kalan = toplam * cizim;
      final p = Path();
      for (final m in olcum) {
        if (kalan <= 0) break;
        p.addPath(m.extractPath(0, math.min(kalan, m.length)), Offset.zero);
        kalan -= m.length;
      }
      Paint f(double g, double a, [MaskFilter? b]) => Paint()
        ..style = PaintingStyle.stroke
        ..strokeWidth = g
        ..strokeJoin = StrokeJoin.round
        ..color = t.mercan.withValues(alpha: gor * a)
        ..maskFilter = b;
      c.drawPath(p, f(2.4, .7, const MaskFilter.blur(BlurStyle.normal, 2.6)));
      c.drawPath(p, f(1.3, 1));
    });
  }

  void _yorunge(Canvas c, Offset m) {
    for (final (yaricap, gecikme) in const [(76.0, 120.0), (56.0, 270.0)]) {
      final u = _u(ms, gecikme, 1500);
      final a = _kare(u, const [(0, 0), (.2, .8), (.75, .6), (1, 0)], Curves.ease), o = _kare(u, const [(0, 1), (.2, .8), (1, 1.35)], Curves.ease);
      if (a > 0) {
        c.drawCircle(
            m,
            yaricap * o,
            Paint()
              ..style = PaintingStyle.stroke
              ..color = t.mercan.withValues(alpha: .25 * a));
      }
    }
    for (var i = 0; i < 5; i++) {
      final u = _u(ms, i * 90.0, 1650);
      final a = _kare(u, const [(0, 0), (.25, 1), (.72, 1), (1, 0)], _egri);
      if (a <= 0) continue;
      final aci = (i * 72 + _kare(u, const [(0, -90), (.72, 54), (1, 110)], _egri)) * math.pi / 180;
      final r = _kare(u, const [(0, 104), (.72, 75), (1, 10)], _egri), o = _kare(u, const [(0, .5), (.72, 1), (1, .35)], _egri);
      final p = m + Offset(math.cos(aci) * r, math.sin(aci) * r), renk = t.koyu ? Color.lerp(_dersRenkleri[i], const Color(0xFFFFFFFF), .28)! : _dersRenkleri[i];
      c.drawCircle(
          p,
          9 * o,
          Paint()
            ..color = renk.withValues(alpha: .55 * a)
            ..maskFilter = const MaskFilter.blur(BlurStyle.normal, 6));
      c.drawCircle(p, 6 * o, Paint()..color = renk.withValues(alpha: a));
    }
  }

  void _sayfalar(Canvas c, double x) {
    for (var i = 0; i < 3; i++) {
      final u = _u(ms, i * 100.0, 1750), y = i - 1;
      final a = _kare(u, const [(0, 0), (.25, 1), (.72, 1), (1, 0)], _egri);
      if (a <= 0) continue;
      final dx = y * _kare(u, const [(0, 130), (.72, 80), (1, 0)], _egri), dy = _kare(u, const [(0, 28), (.72, 0), (1, 12)], _egri), o = _kare(u, const [(0, 1), (.72, 1), (1, .6)], _egri);
      final aci = y * _kare(u, const [(0, -18), (.72, -11), (1, 0)], _egri) * math.pi / 180;
      c.save();
      c.translate(x + dx, 42 + 48 + dy);
      c.scale(o);
      c.rotate(aci);
      c.translate(-37, -48);
      final r = RRect.fromRectAndRadius(const Rect.fromLTWH(0, 0, 74, 96), const Radius.circular(7));
      c.drawRRect(
          r.shift(const Offset(0, 7)),
          Paint()
            ..color = const Color(0xFF28232C).withValues(alpha: .1 * a)
            ..maskFilter = const MaskFilter.blur(BlurStyle.normal, 9));
      c.drawRRect(r, Paint()..color = t.kart.withValues(alpha: .92 * a));
      c.drawRRect(
          r,
          Paint()
            ..style = PaintingStyle.stroke
            ..color = t.cizgiGuclu.withValues(alpha: .5 * a));
      void cizgi(double ust, double en, double kalin, Color renk) => c.drawRRect(RRect.fromRectAndRadius(Rect.fromLTWH(12, ust, en, kalin), const Radius.circular(3)), Paint()..color = renk);
      cizgi(15, 50, 4, t.mercan.withValues(alpha: .7 * a));
      for (var k = 0; k < 3; k++) {
        cizgi(29 + k * 10.0, k == 2 ? 34 : 50, 3, t.cizgiGuclu.withValues(alpha: .45 * a));
      }
      c.restore();
    }
  }

  static const Map<String, double> _logoGecikme = {'iz': 1450, 'yogunlas': 1600, 'sayfa': 1700};

  void _logoCiz(Canvas c, double x) {
    final u = _egri.transform(_u(ms, _logoGecikme[tur] ?? 1300, 900));
    if (u <= 0) return;
    final o = .84 + .16 * u;
    c.save();
    c.translate(x, _logoUst + _logo / 2 + 10 * (1 - u));
    c.scale(o);
    c.translate(-x, -(_logoUst + _logo / 2));
    _amblemde(c, x, () {
      final renk = [t.koyu ? t.mercanAcik : t.mercanDeko, t.koyu ? Color.lerp(t.mercanAcik, const Color(0xFFFFFFFF), .6)! : t.mercanAcik];
      c.drawPath(
          _k.shift(const Offset(0, 4)),
          Paint()
            ..color = t.mercan.withValues(alpha: .2 * u)
            ..maskFilter = const MaskFilter.blur(BlurStyle.normal, 5));
      c.drawPath(_k, Paint()..shader = LinearGradient(begin: Alignment.topLeft, end: Alignment.bottomRight, colors: [for (final r in renk) r.withValues(alpha: u)]).createShader(const Rect.fromLTRB(6, 6, 58, 60)));
    });
    c.restore();
  }

  void _yazi(Canvas c, double x) {
    final u = Curves.ease.transform(_u(ms, 1750, 550));
    if (u <= 0) return;
    final tp = TextPainter(
      text: TextSpan(children: [
        TextSpan(text: 'AKE', style: TextStyle(color: t.murekkep.withValues(alpha: u), fontWeight: FontWeight.w700)),
        TextSpan(text: ' Akademi', style: TextStyle(color: t.mercan.withValues(alpha: u), fontWeight: FontWeight.w600)),
      ], style: const TextStyle(fontFamily: AkeYazi.govde, fontFamilyFallback: AkeYazi.yedek, fontSize: 23, height: 1.1, letterSpacing: -.5)),
      textDirection: TextDirection.ltr,
    )..layout();
    tp.paint(c, Offset(x - tp.width / 2, _logoUst + _logo + 14 + 7 * (1 - u)));
    tp.dispose();
  }

  @override
  bool shouldRepaint(AcilisSahneBoyaci e) => e.ms != ms || e.tur != tur || e.t != t;
}
