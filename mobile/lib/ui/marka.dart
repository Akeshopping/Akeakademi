import 'package:flutter/material.dart';

import 'tema.dart';

/// "Taş ve Işık" işareti (Eşik 2.2). Şekil, `tasarim-2.2/logo-2/tas-ve-isik.svg` içindeki yolun birebir aynısıdır (viewBox 227×100, evenodd).
/// Küçük işaret yalnız kemerli A'dır (0,0)–(82,100). Mağaza ve başlatıcı simgeleri bundan etkilenmez (`kur_ikon.py`, ayrı onay bekliyor).
class AkeAmblemYolu {
  static const double sol = 0, ust = 0, sag = 82, alt = 100;
  static const double genislik = sag - sol;
  static const double yukseklik = alt - ust;
  static const double tamGenislik = 227;

  static void _cokgen(Path p, List<double> n) {
    p.moveTo(n[0], n[1]);
    for (var i = 2; i < n.length; i += 2) {
      p.lineTo(n[i], n[i + 1]);
    }
    p.close();
  }

  /// Kemerli A.
  static Path olustur() {
    final p = Path()..fillType = PathFillType.evenOdd;
    p.moveTo(0, 100);
    p.lineTo(0, 59.03);
    p.arcToPoint(const Offset(41, 0), radius: const Radius.circular(63), clockwise: true);
    p.arcToPoint(const Offset(82, 59.03), radius: const Radius.circular(63), clockwise: true);
    p.lineTo(82, 100);
    p.close();
    _cokgen(p, const [38.5, 29, 43.5, 29, 50.6, 57, 31.4, 57]);
    _cokgen(p, const [28.36, 69, 53.64, 69, 61.5, 100, 20.5, 100]);
    return p;
  }

  /// "KE" harfleri.
  static Path harfler() {
    final p = Path()..fillType = PathFillType.evenOdd;
    _cokgen(p, const [89.5, 0, 162.5, 0, 162.5, 100, 89.5, 100]);
    _cokgen(p, const [113.5, 0, 133.5, 0, 120.5, 39, 113.5, 39]);
    _cokgen(p, const [113.5, 100, 135.5, 100, 120.5, 62, 113.5, 62]);
    _cokgen(p, const [162.5, 11, 162.5, 89, 137.5, 54, 137.5, 46]);
    _cokgen(p, const [170, 0, 227, 0, 227, 100, 170, 100]);
    _cokgen(p, const [227, 21, 227, 39, 194, 36, 194, 25]);
    _cokgen(p, const [227, 61, 227, 79, 194, 75, 194, 64]);
    return p;
  }
}

class _IsaretBoyaci extends CustomPainter {
  final Color kemer;
  final Color? harf; // null: yalnız A
  const _IsaretBoyaci(this.kemer, this.harf);

  static final Path _a = AkeAmblemYolu.olustur(), _ke = AkeAmblemYolu.harfler();

  @override
  void paint(Canvas canvas, Size size) {
    canvas.save();
    canvas.scale(size.height / AkeAmblemYolu.yukseklik);
    canvas.drawPath(_a, Paint()..color = kemer);
    if (harf != null) canvas.drawPath(_ke, Paint()..color = harf!);
    canvas.restore();
  }

  @override
  bool shouldRepaint(_IsaretBoyaci eski) => eski.kemer != kemer || eski.harf != harf;
}

/// Kemerli A işareti, seçili paletin vurgusuyla. Yükseklik 82:100 oranından hesaplanır.
class AkeAmblem extends StatelessWidget {
  final double genislik;
  final Color? renk;
  const AkeAmblem({super.key, required this.genislik, this.renk});

  @override
  Widget build(BuildContext context) => Semantics(
        label: 'AKE Akademi amblemi',
        image: true,
        child: ExcludeSemantics(
          child: CustomPaint(
            size: Size(genislik, genislik * AkeAmblemYolu.yukseklik / AkeAmblemYolu.genislik),
            painter: _IsaretBoyaci(renk ?? context.ake.mercan, null),
          ),
        ),
      );
}

/// "AKE" yazı işareti: A vurguda, KE mürekkepte; istenirse yanında "Akademi" (web `.wm`).
class AkeYaziMarka extends StatelessWidget {
  /// Harflerin yüksekliği.
  final double boyut;
  final Color? renk;
  final Color? kemer;
  final bool akademiGoster;
  const AkeYaziMarka({super.key, this.boyut = 22, this.renk, this.kemer, this.akademiGoster = true});

  @override
  Widget build(BuildContext context) {
    final t = context.ake, r = renk ?? t.murekkep;
    return Semantics(
      label: 'AKE Akademi',
      child: ExcludeSemantics(
        child: Row(mainAxisSize: MainAxisSize.min, children: [
          CustomPaint(size: Size(boyut * AkeAmblemYolu.tamGenislik / AkeAmblemYolu.yukseklik, boyut), painter: _IsaretBoyaci(kemer ?? t.mercan, r)),
          if (akademiGoster) ...[
            SizedBox(width: boyut * 0.41),
            Text('Akademi', maxLines: 1, softWrap: false, textScaler: TextScaler.noScaling, style: TextStyle(fontFamily: AkeYazi.govde, fontSize: boyut * 0.92, fontWeight: FontWeight.w600, letterSpacing: -0.012 * boyut, color: r, height: 1)),
          ],
        ]),
      ),
    );
  }
}
