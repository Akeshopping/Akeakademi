import 'package:flutter/material.dart';

import '../durum/uygulama.dart';
import '../veri/hesap_verisi.dart';
import '../veri/katalog.dart';
import 'ortak.dart';
import 'tema.dart';

/// "Bu haftanın hata analizi" (site `hataKarti` ile aynı hesap): son 7 günün soru ve doğruluğu, bu hafta en çok yanlış yapılan üç konu.
/// Geçen haftayla karşılaştırma yalnız iki haftada da en az 10 soru varsa yapılır (az veriyle sahte yükseliş yok).
class HaftalikHata {
  final int soru;
  final int? dogruluk; // soru yoksa null
  final int? fark; // puan; karşılaştırılamıyorsa null
  final List<(String ders, String konu, int yanlis)> konular;
  final int acikYanlis; // defterde tekrar bekleyen toplam
  const HaftalikHata({required this.soru, required this.dogruluk, required this.fark, required this.konular, required this.acikYanlis});

  /// Gösterecek anlamlı veri yoksa null: kart hiç çizilmez.
  static HaftalikHata? hesapla(HesapVerisi v, DateTime simdi) {
    final g = v.sonGunler(simdi, 14);
    int topla(Iterable<GunSayisi> l, int Function(GunSayisi) f) => l.fold(0, (a, e) => a + f(e));
    final onceki = g.take(7), son = g.skip(7);
    final q7 = topla(son, (e) => e.soru), c7 = topla(son, (e) => e.dogru), q14 = topla(onceki, (e) => e.soru), c14 = topla(onceki, (e) => e.dogru);
    final sinir = simdi.millisecondsSinceEpoch - 7 * 86400000;
    final sayac = <(String, String), int>{};
    for (final y in v.defter) {
      if (y.tarihMs < sinir || !Katalog.dersler.containsKey(y.ders)) continue;
      sayac[(y.ders, y.konu)] = (sayac[(y.ders, y.konu)] ?? 0) + 1;
    }
    if (q7 < 5 && sayac.isEmpty) return null;
    final sirali = sayac.entries.toList()..sort((a, b) => b.value != a.value ? b.value.compareTo(a.value) : a.key.$2.compareTo(b.key.$2));
    int oran(int c, int q) => (c * 100 / q).round();
    return HaftalikHata(
      soru: q7,
      dogruluk: q7 == 0 ? null : oran(c7, q7),
      fark: q7 >= 10 && q14 >= 10 ? oran(c7, q7) - oran(c14, q14) : null,
      konular: [for (final e in sirali.take(3)) (e.key.$1, e.key.$2, e.value)],
      acikYanlis: v.defter.where((y) => !y.ogrenildi).length,
    );
  }

  String get ozet {
    final b = StringBuffer(soru == 0 ? 'Bu hafta soru çözmedin' : '$soru soru çözdün');
    if (dogruluk != null) b.write(', doğruluğun %$dogruluk');
    final f = fark;
    if (f != null) b.write(f == 0 ? ', geçen haftayla aynı' : (f > 0 ? ', geçen haftadan $f puan yüksek' : ', geçen haftadan ${-f} puan düşük'));
    return '$b.';
  }
}

class HataAnaliziKarti extends StatelessWidget {
  final UygulamaModeli model;
  final HaftalikHata hafta;
  const HataAnaliziKarti({super.key, required this.model, required this.hafta});

  @override
  Widget build(BuildContext context) {
    final t = context.ake;
    final enCok = hafta.konular.isEmpty ? 1 : hafta.konular.first.$3;
    return KartKutu(
      child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
        const Text('Bu haftanın hata analizi', style: TextStyle(fontSize: 18, fontWeight: FontWeight.w700)),
        const SizedBox(height: 2),
        Text('Son 7 gün', style: TextStyle(color: t.murekkep3, fontSize: 12.5)),
        const SizedBox(height: 10),
        Text(hafta.ozet, key: const ValueKey('hata-ozet'), style: const TextStyle(height: 1.45)),
        if (hafta.konular.isEmpty)
          Padding(padding: const EdgeInsets.only(top: 8), child: Text('Bu hafta defterine giren yanlış yok. Böyle devam.', style: TextStyle(color: t.murekkep2, fontSize: 13.5, height: 1.4)))
        else ...[
          const SizedBox(height: 12),
          Text('En çok yanlış yaptığın konular', style: TextStyle(color: t.murekkep2, fontSize: 13, fontWeight: FontWeight.w600)),
          for (final (ders, konu, n) in hafta.konular)
            Padding(
              padding: const EdgeInsets.only(top: 10),
              child: MergeSemantics(
                child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
                  Row(crossAxisAlignment: CrossAxisAlignment.start, children: [
                    Expanded(child: Text(konu.isEmpty ? Katalog.dersAdi(ders) : konu, style: const TextStyle(fontWeight: FontWeight.w700, height: 1.25))),
                    const SizedBox(width: 10),
                    Text('$n yanlış', style: TextStyle(fontWeight: FontWeight.w700, color: t.yanlis)),
                  ]),
                  const SizedBox(height: 6),
                  ExcludeSemantics(child: ClipRRect(borderRadius: BorderRadius.circular(4), child: LinearProgressIndicator(value: n / enCok, minHeight: 6, color: dersRengi(context, ders).metin, backgroundColor: t.girinti))),
                  const SizedBox(height: 4),
                  Text(Katalog.dersAdi(ders), style: TextStyle(color: t.murekkep2, fontSize: 12.5)),
                ]),
              ),
            ),
        ],
        if (hafta.acikYanlis > 0) ...[
          const SizedBox(height: 14),
          AkeDugme('Yanlışlarımı aç (${hafta.acikYanlis})', key: const ValueKey('hata-defter'), tur: DugmeTuru.cizgili, genis: false, basinca: () => model.menuyeGit(MenuSayfasi.yanlis)),
        ],
      ]),
    );
  }
}
