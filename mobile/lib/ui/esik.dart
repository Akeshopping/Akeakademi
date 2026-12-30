import 'dart:math' as math;

import 'package:flutter/material.dart';

import 'ake_tasarim.dart';
import 'tema.dart';

/// Eşik kapısı sahnesi: web ana sayfasındaki Avlu kapısının aynısı. Kapı, bugünkü soru / günlük hedef oranını %5 adımla gösterir.
/// Üç katman üst üste durur: avlu (arkada), duvar ve kapının 24 karesi (`assets/avlu`, web `icons/avlu` ile aynı dosyalar). Sahne doğal taş,
/// ahşap ve gün ışığıdır; paletten bağımsızdır, yalnız temaya göre gündüz ya da akşamdır. Dekoratiftir; sayı her zaman yazıyla da verilir.
///
/// Oran → kare (0–100, 5'in katı). Hiç başlanmadıysa kapalı; başlandıysa en az aralık; hedef DOLMADAN tam açık görünmez.
int kapiKaresi(double oran) {
  if (!(oran > 0)) return 0; // 0, negatif ve NaN
  if (oran >= 1) return 100;
  return ((oran * 20).round() * 5).clamp(5, 95).toInt();
}

const int kKapiKareSayisi = 24;
String avluGorseli(String ad, {required bool koyu, int? no}) => 'assets/avlu/$ad-${koyu ? 'koyu' : 'acik'}${no == null ? '' : '-${'$no'.padLeft(2, '0')}'}.webp';

/// Odak Odası sahnesi: 0 tur başı (loş), 1 tur sonu (aydınlık).
String odakGorseli({required bool yatay, required bool koyu, required int isik}) => 'assets/avlu/odak-${yatay ? 'yatay' : 'dikey'}-${koyu ? 'koyu' : 'acik'}-$isik.webp';

/// [kare] 0–100 → 00…23 (web `kapiNo` ile aynı yuvarlama).
String kapiGorseli({required bool koyu, required int kare}) => avluGorseli('kapi', koyu: koyu, no: (kare / 100 * (kKapiKareSayisi - 1)).round());

/// Sahnenin kutu içindeki yeri (web `.kapi`): kapı her genişlikte bütün görünür, metin solda düz duvarın üstünde kalır.
({double sol, double ust, double en, double boy}) kapiYeri(double w, double h) {
  final boy = math.max(1.14 * h, 0.33 * w), en = boy * 3.0811;
  return (sol: math.min(0.0, (w <= 300 ? 0.78 : 0.71) * w - en * 0.7105), ust: (h - boy) * 0.62, en: en, boy: boy);
}

class KapiSahnesi extends StatefulWidget {
  final double oran;
  const KapiSahnesi({super.key, required this.oran});

  /// Son gösterilen kare: ekrana dönünce kapı baştan açılmaz, yalnız ilerleme değişince hareket eder (site ile aynı).
  static int sonKare = 0;
  @override
  State<KapiSahnesi> createState() => _KapiSahnesiState();
}

class _KapiSahnesiState extends State<KapiSahnesi> with SingleTickerProviderStateMixin {
  late final AnimationController _c = AnimationController(vsync: this, duration: const Duration(milliseconds: 1100), value: 1);
  int _bas = 0, _son = 0;

  @override
  void didChangeDependencies() {
    super.didChangeDependencies();
    _git();
  }

  @override
  void didUpdateWidget(KapiSahnesi eski) {
    super.didUpdateWidget(eski);
    _git();
  }

  void _git() {
    final hedef = kapiKaresi(widget.oran);
    if (hedef == _son && _c.isAnimating) return;
    _bas = KapiSahnesi.sonKare;
    _son = hedef;
    KapiSahnesi.sonKare = hedef;
    if (_bas == _son) return;
    if (hareketAz(context)) {
      _bas = _son;
      _c.value = 1;
      return;
    }
    for (final k in _yol()) {
      precacheImage(_resim(k), context);
    }
    _c.forward(from: 0);
  }

  /// Hareket sırasında en çok 8 ara kare gösterilir (bellek ve çözme yükü sınırlı kalır).
  List<int> _yol() {
    final n = ((_son - _bas).abs() ~/ 5).clamp(1, 8).toInt();
    return [for (var i = 0; i <= n; i++) ((_bas + (_son - _bas) * i / n) / 5).round() * 5];
  }

  AssetImage _resim(int kare) => AssetImage(kapiGorseli(koyu: context.ake.koyu, kare: kare));

  @override
  void dispose() {
    _c.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    return KapiKatmanlari(
      kapi: AnimatedBuilder(
        animation: _c,
        builder: (context, _) {
          final yol = _yol();
          final kare = _bas == _son ? _son : yol[(Curves.easeOutCubic.transform(_c.value) * (yol.length - 1)).round()];
          return Image(key: const ValueKey('kapi-resmi'), image: _resim(kare), fit: BoxFit.fill, gaplessPlayback: true, excludeFromSemantics: true);
        },
      ),
    );
  }
}

/// Avlu, duvar ve kapı katmanlarını [kapiYeri] ölçüsünde üst üste koyar. Dekoratiftir.
class KapiKatmanlari extends StatelessWidget {
  final Widget kapi;
  const KapiKatmanlari({super.key, required this.kapi});

  /// Hareketsiz sahne (giriş ekranı).
  static Widget duragan(BuildContext context, int kare) => KapiKatmanlari(kapi: Image.asset(kapiGorseli(koyu: context.ake.koyu, kare: kare), fit: BoxFit.fill, gaplessPlayback: true, excludeFromSemantics: true));

  @override
  Widget build(BuildContext context) {
    final koyu = context.ake.koyu;
    Widget katman(String ad) => Image.asset(avluGorseli(ad, koyu: koyu), fit: BoxFit.fill, gaplessPlayback: true, excludeFromSemantics: true);
    return ExcludeSemantics(
      child: LayoutBuilder(builder: (context, k) {
        final y = kapiYeri(k.maxWidth, k.maxHeight);
        Widget yer(double sol, double en, Widget w) => Positioned(left: y.sol + y.en * sol, top: y.ust, width: y.en * en, height: y.boy, child: w);
        return ClipRect(
          child: Stack(children: [
            yer(0.3509, 0.6491, katman('avlu')),
            yer(0, 1, katman('duvar')),
            yer(0.4912, 0.3333, kapi),
          ]),
        );
      }),
    );
  }
}

/// Kapı sahneli kart. [oran] null ise ilerleme BİLİNMİYOR demektir (yükleniyor/hata): kapı çizilmez, yanlış ilerleme gösterilmez.
/// Yüksek karşıtlıkta ve büyük yazıda (≥1,3×) sahne çizilmez; içerik düz sayfada gösterilir.
class EsikKart extends StatelessWidget {
  final double? oran;
  final EdgeInsets padding;
  final double enAzBoy;
  /// `sahnede`: metin görselin üzerinde mi (renk ve genişlik buna göre seçilir).
  final Widget Function(BuildContext context, bool sahnede) icerik;
  const EsikKart({super.key, required this.oran, required this.icerik, this.padding = const EdgeInsets.all(20), this.enAzBoy = 212});

  static bool sahneVar(BuildContext context) => !MediaQuery.highContrastOf(context) && MediaQuery.textScalerOf(context).scale(1.0) < 1.3;

  @override
  Widget build(BuildContext context) {
    final t = context.ake;
    final o = oran;
    if (o == null || !sahneVar(context)) return KartKutu(kutu: true, renk: t.girinti, padding: padding, child: icerik(context, false));
    return ClipRRect(
      borderRadius: BorderRadius.circular(AkeKose.md),
      child: ColoredBox(
        color: t.girinti,
        child: Stack(children: [
          Positioned.fill(child: KapiSahnesi(oran: o)),
          ConstrainedBox(constraints: BoxConstraints(minHeight: enAzBoy), child: Padding(padding: padding, child: SizedBox(width: double.infinity, child: icerik(context, true)))),
        ]),
      ),
    );
  }
}
