import 'package:flutter/material.dart';

import 'ake_tasarim.dart';
import 'tema.dart';

/// Eşik kapısı sahnesi: sitedeki ana hedef kartının aynısı. Kapı, bugünkü soru / günlük hedef oranını %5 adımla gösterir.
/// Kareler sitedeki sahneden alınmıştır: `assets/esik/kapi-{acik|koyu}-{0,5,…,100}[-palet].webp`. Dekoratiftir; sayı her zaman yazıyla da verilir.
///
/// Oran → kare (0–100, 5'in katı). Hiç başlanmadıysa kapalı; başlandıysa en az aralık; hedef DOLMADAN tam açık görünmez.
int kapiKaresi(double oran) {
  if (!(oran > 0)) return 0; // 0, negatif ve NaN
  if (oran >= 1) return 100;
  return ((oran * 20).round() * 5).clamp(5, 95).toInt();
}

String kapiGorseli({required bool koyu, required String palet, required int kare}) => 'assets/esik/kapi-${koyu ? 'koyu' : 'acik'}-$kare${palet == 'mercan' ? '' : '-$palet'}.webp';

class KapiSahnesi extends StatefulWidget {
  final double oran;
  final String palet;
  const KapiSahnesi({super.key, required this.oran, required this.palet});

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

  AssetImage _resim(int kare) => AssetImage(kapiGorseli(koyu: context.ake.koyu, palet: widget.palet, kare: kare));

  @override
  void dispose() {
    _c.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    return ExcludeSemantics(
      child: LayoutBuilder(builder: (context, k) {
        final w = k.maxWidth, h = k.maxHeight, g = 2 * h; // kareler 2:1; kapı her zaman bütünüyle görünür (dikeyde kesilmez)
        return AnimatedBuilder(
          animation: _c,
          builder: (context, _) {
            final yol = _yol();
            final kare = _bas == _son ? _son : yol[(Curves.easeOutCubic.transform(_c.value) * (yol.length - 1)).round()];
            Widget resim() => Image(key: const ValueKey('kapi-resmi'), image: _resim(kare), fit: BoxFit.fill, gaplessPlayback: true, excludeFromSemantics: true);
            return ClipRect(
              child: Stack(children: [
                if (w > g) ...[
                  // Geniş kart: duvar ve zemin aynı yükseklikte sola uzar (karenin kapısız sol %60'ı), kapı sağda doğal oranında durur.
                  Positioned(left: 0, top: 0, width: w / 0.6, height: h, child: Image(image: _resim(kare), fit: BoxFit.fill, gaplessPlayback: true, excludeFromSemantics: true)),
                  Positioned(
                    right: 0,
                    top: 0,
                    width: g,
                    height: h,
                    child: ShaderMask(
                      blendMode: BlendMode.dstIn,
                      shaderCallback: (r) => const LinearGradient(colors: [Color(0x00000000), Color(0xFF000000)], stops: [0, 0.4]).createShader(r),
                      child: resim(),
                    ),
                  ),
                ] else
                  Positioned(right: 0, top: 0, width: g, height: h, child: resim()),
              ]),
            );
          },
        );
      }),
    );
  }
}

/// Kapı sahneli kart. [oran] null ise ilerleme BİLİNMİYOR demektir (yükleniyor/hata): kapı çizilmez, yanlış ilerleme gösterilmez.
/// [altAlta]: uzun metinde sahne üstte şerit olur, metin düz zeminde kalır.
/// Yüksek karşıtlıkta ve büyük yazıda (≥1,3×) sahne çizilmez; içerik düz kartta gösterilir.
class EsikKart extends StatelessWidget {
  final double? oran;
  final String palet;
  final bool altAlta;
  final EdgeInsets padding;
  /// `sahnede`: metin görselin üzerinde mi (renk ve genişlik buna göre seçilir).
  final Widget Function(BuildContext context, bool sahnede) icerik;
  const EsikKart({super.key, required this.oran, required this.palet, required this.icerik, this.altAlta = false, this.padding = const EdgeInsets.all(18)});

  static bool sahneVar(BuildContext context) => !MediaQuery.highContrastOf(context) && MediaQuery.textScalerOf(context).scale(1.0) < 1.3;

  @override
  Widget build(BuildContext context) {
    final t = context.ake;
    final o = oran;
    if (o == null || !sahneVar(context)) return KartKutu(padding: padding, child: icerik(context, false));
    final sahne = KapiSahnesi(oran: o, palet: palet);
    return Container(
      width: double.infinity,
      clipBehavior: Clip.antiAlias,
      decoration: BoxDecoration(color: t.kart, borderRadius: BorderRadius.circular(12), border: Border.all(color: t.cizgi)),
      child: altAlta
          ? Column(crossAxisAlignment: CrossAxisAlignment.stretch, children: [
              SizedBox(height: 128, child: sahne),
              Padding(padding: padding, child: icerik(context, false)),
            ])
          : Stack(children: [
              Positioned.fill(child: sahne),
              ConstrainedBox(constraints: const BoxConstraints(minHeight: 172), child: Padding(padding: padding, child: SizedBox(width: double.infinity, child: icerik(context, true)))),
            ]),
    );
  }
}
