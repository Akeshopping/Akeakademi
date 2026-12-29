import 'modeller.dart';

/// Karışık testte ders başına soru (site `mixParts`, sunucu lib/soru-api.js `KARISIK`; test/karisik_test_test.dart karşılaştırır).
/// Soruları sunucu seçer; bu tablo yalnız başlamadan önce gösterilecek hak sayısı içindir.
const Map<String, Map<String, int>> kKarisik = {
  'SAY': {'turkce': 4, 'mat': 4, 'geo': 2, 'fizik': 2, 'kimya': 2, 'biyoloji': 2, 'amat': 4},
  'EA': {'turkce': 5, 'mat': 4, 'amat': 3, 'edebiyat': 4, 'tarih2': 2, 'cografya2': 2},
  'SOZ': {'turkce': 5, 'edebiyat': 5, 'tarih': 2, 'tarih2': 3, 'cografya2': 2, 'felsefe': 1, 'psikoloji': 1, 'sosyoloji': 1},
  'DIL': {'ingilizce': 14, 'turkce': 4, 'mat': 2},
  'TYT': {'turkce': 6, 'mat': 6, 'tarih': 2, 'cografya': 2, 'fizik': 2, 'biyoloji': 2},
};

String karisikAlan(String alan) => kKarisik.containsKey(alan) ? alan : 'TYT';

/// Havuzda bu test için bulunan soru sayısı (ders başına en çok tablodaki kadar; öğrencinin bildirdiği sorular sayılmaz).
/// Havuz okunmadıysa ya da hiç soru yoksa null (sayıyı sunucu belirler).
int? karisikStok(String alan, Ozet? havuz) {
  if (havuz == null) return null;
  var n = 0;
  for (final e in kKarisik[karisikAlan(alan)]!.entries) {
    n += (havuz.dersToplami(e.key) - (havuz.bildirilen[e.key] ?? 0)).clamp(0, e.value);
  }
  return n == 0 ? null : n;
}
