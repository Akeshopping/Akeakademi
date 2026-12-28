import 'package:flutter/material.dart';

import 'acilis_olcum.dart';
import 'acilis_sahneleri.dart' show AcilisGecDugmesi;
import 'ake_tasarim.dart';
import 'marka.dart';
import 'tema.dart';

/// "AKE açılışı": en kısa giriş. Kâğıt zeminde kemerli A yerden yükselir, KE yanına gelir, ardından uygulama görünür.
/// Süre [sure] + 0,22 sn solma = 1,4 sn. "Geç" ilk kareden itibaren görünür; ekranın herhangi bir yerine dokunmak da geçer.
/// "Hareketi azalt" açıksa hiç oynamaz. Eski kullanıcının kayıtlı 'ake' seçimi bununla oynar.
class AcilisKatmani extends StatefulWidget {
  final VoidCallback bitti;
  final Duration sure;
  const AcilisKatmani({super.key, required this.bitti, this.sure = const Duration(milliseconds: 1180)});
  @override
  State<AcilisKatmani> createState() => _AcilisKatmaniState();
}

class _AcilisKatmaniState extends State<AcilisKatmani> with SingleTickerProviderStateMixin {
  static const _solma = Duration(milliseconds: 220);
  late final AnimationController _c = AnimationController(vsync: this, duration: widget.sure + _solma);
  bool _bitirildi = false;
  bool _basladi = false;

  @override
  void initState() {
    super.initState();
    _c.addStatusListener((s) {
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
    } else {
      acilisOlcumBasla();
      _c.forward();
    }
  }

  void _bitir(String neden) {
    if (_bitirildi) return;
    _bitirildi = true;
    _c.stop();
    acilisOlcumBitir(neden);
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
    final t = context.ake;
    return AnimatedBuilder(
      animation: _c,
      builder: (context, _) {
        final ms = _c.value * _c.duration!.inMilliseconds;
        return Opacity(
          opacity: 1 - Curves.easeIn.transform(((ms - widget.sure.inMilliseconds) / _solma.inMilliseconds).clamp(0.0, 1.0).toDouble()),
          child: Material(
            color: t.kagit,
            child: GestureDetector(
              behavior: HitTestBehavior.opaque,
              excludeFromSemantics: true,
              onTap: () => _bitir('gecildi'),
              child: Stack(children: [
                Positioned.fill(child: Semantics(container: true, label: 'AKE Akademi açılış animasyonu', child: CustomPaint(painter: IsaretBelirir(ms, kemer: t.mercan, harf: t.murekkep)))),
                AcilisGecDugmesi(gec: () => _bitir('gecildi')),
              ]),
            ),
          ),
        );
      },
    );
  }
}

/// A yerden yükselerek açılır (kemerin alttan kırpılması), KE kısa bir kaymayla belirir.
class IsaretBelirir extends CustomPainter {
  final double ms;
  final Color kemer, harf;
  const IsaretBelirir(this.ms, {required this.kemer, required this.harf});

  static final Path _a = AkeAmblemYolu.olustur(), _ke = AkeAmblemYolu.harfler();
  static double _u(double ms, double bas, double son) => ((ms - bas) / (son - bas)).clamp(0.0, 1.0).toDouble();

  @override
  void paint(Canvas c, Size s) {
    final boy = (s.shortestSide * 0.17).clamp(52.0, 104.0).toDouble(), o = boy / AkeAmblemYolu.yukseklik;
    c.save();
    c.translate(s.width / 2 - AkeAmblemYolu.tamGenislik * o / 2, s.height * 0.46 - boy / 2);
    c.scale(o);
    final a = Curves.easeOutCubic.transform(_u(ms, 80, 620));
    c.save();
    c.clipRect(Rect.fromLTRB(-2, 100 - 104 * a, 84, 102));
    c.drawPath(_a, Paint()..color = kemer);
    c.restore();
    final k = Curves.easeOutCubic.transform(_u(ms, 420, 880));
    if (k > 0) {
      c.translate(-10 * (1 - k), 0);
      c.drawPath(_ke, Paint()..color = harf.withValues(alpha: k));
    }
    c.restore();
  }

  @override
  bool shouldRepaint(IsaretBelirir e) => e.ms != ms || e.kemer != kemer || e.harf != harf;
}
