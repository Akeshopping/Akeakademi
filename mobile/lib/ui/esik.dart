import 'package:flutter/material.dart';

import 'tema.dart';

/// Eşik kapısı sahnesi: sitedeki ana hedef kartının aynısı. Kapı, günlük hedefin GERÇEK oranına göre beş basamakta açılır.
/// Görseller sitedeki sahnenin düz kareleridir (`mobile/assets/esik/kapi-{acik|koyu}-{0|12|30|60|100}[-palet].webp`).
const List<int> kKapiBasamaklari = [0, 12, 30, 60, 100];

/// [oran] 0–1 → en yakın basamak. Yalnız 0 iken tam kapalı, yalnız 1 iken tam açık görünür.
int kapiBasamagi(double oran) {
  if (oran <= 0) return 0;
  if (oran >= 1) return 100;
  final ara = kKapiBasamaklari.sublist(1, 4);
  return ara.reduce((a, b) => (oran * 100 - a).abs() <= (oran * 100 - b).abs() ? a : b);
}

String kapiGorseli({required bool koyu, required String palet, required double oran}) =>
    'assets/esik/kapi-${koyu ? 'koyu' : 'acik'}-${kapiBasamagi(oran)}${palet == 'mercan' ? '' : '-$palet'}.webp';

/// Kapı sahneli kart. [altAlta]: uzun metinde sahne üstte şerit olur, metin düz zeminde kalır.
/// Yüksek karşıtlıkta ve büyük yazıda (≥1,3×) sahne çizilmez; içerik düz kartta gösterilir.
class EsikKart extends StatelessWidget {
  final double oran;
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
    if (!sahneVar(context)) return KartKutu(padding: padding, child: icerik(context, false));
    final resim = AssetImage(kapiGorseli(koyu: t.koyu, palet: palet, oran: oran));
    const hiza = Alignment(1, -0.36);
    return Container(
      width: double.infinity,
      clipBehavior: Clip.antiAlias,
      decoration: BoxDecoration(
        color: t.kart,
        borderRadius: BorderRadius.circular(12),
        border: altAlta ? Border.all(color: t.cizgi) : null,
        image: altAlta ? null : DecorationImage(image: resim, fit: BoxFit.cover, alignment: hiza),
      ),
      child: altAlta
          ? Column(crossAxisAlignment: CrossAxisAlignment.stretch, children: [
              Container(height: 112, decoration: BoxDecoration(image: DecorationImage(image: resim, fit: BoxFit.cover, alignment: hiza))),
              Padding(padding: padding, child: icerik(context, false)),
            ])
          : Padding(padding: padding, child: icerik(context, true)),
    );
  }
}
