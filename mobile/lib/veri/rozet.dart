/// Rozet listesi sitedekiyle aynıdır (tests/ortak/rozet.json). Kazanma kuralı burada YOKTUR: rozeti yalnız sunucu verir (lib/rozet.js).
class Rozet {
  final String id;
  final String ad;
  final String simge;
  final String metin;
  const Rozet(this.id, this.ad, this.simge, this.metin);
}

const List<Rozet> kRozetler = [
  Rozet('ilk', 'İlk adım', '1', 'İlk sorunu çöz'),
  Rozet('q100', 'Yüzlük', '100', '100 soru çöz'),
  Rozet('q500', 'Beş yüz', '500', '500 soru çöz'),
  Rozet('q1000', 'Bin soru', '1K', '1.000 soru çöz'),
  Rozet('q5000', 'Soru makinesi', '5K', '5.000 soru çöz'),
  Rozet('s3', 'Isınma', '3g', '3 gün üst üste çalış'),
  Rozet('s7', 'Haftalık seri', '7g', '7 gün üst üste çalış'),
  Rozet('s14', 'İki hafta', '14g', '14 gün üst üste çalış'),
  Rozet('s30', 'Demir irade', '30g', '30 gün üst üste çalış'),
  Rozet('dn1', 'İlk deneme', 'D1', 'İlk denemeni çöz'),
  Rozet('dn5', 'Deneme avcısı', 'D5', '5 deneme çöz'),
  Rozet('cl1', 'İlk canlı deneme', 'CL', 'Bir canlı denemeye katıl'),
  Rozet('dk', 'Odak ustası', '10s', 'Toplam 10 saat odaklı çalış'),
  Rozet('kes', 'Keskin nişancı', '%80', 'En az 200 soruda %80 doğruluk'),
  Rozet('yn', 'Hata avcısı', '20', '20 yanlışını öğrenildi say'),
  Rozet('pdm', 'Podyum', '3.', 'Bir canlı denemede ilk 3\'e gir'),
  Rozet('tr10', 'Türkiye ilk 10', '10', 'Pazar Türkiye Denemesi\'nde ilk 10\'a gir'),
];

/// Kart kapalıyken görünen üç rozet: son kazanılan, sonra sıradaki kazanılmamışlar (site ile aynı).
List<Rozet> ozetRozetler(Set<String> k) {
  final on = [for (final r in kRozetler) if (k.contains(r.id)) r];
  return [if (on.isNotEmpty) on.last, for (final r in kRozetler) if (!k.contains(r.id)) r].take(3).toList();
}
