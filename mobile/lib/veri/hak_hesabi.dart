/// Ücretsiz hesapta bir testin gerçekte ayıracağı soru/hak sayısı.
///
/// Sunucu kuralı (lib/soru-api.js › oturumOlustur, pratik mod): istenen adet önce kalan hakla sınırlanır
/// (`n = min(adet, kalan)`), sonra filtreye uyan sorular seçilir ve hak, GERÇEKTEN seçilen soru sayısı kadar düşer
/// (`hak = secilen.length`). Yani ayrılan hak = min(istenen, kalan, stok). Stok 0 ise oturum açılmaz, hak düşmez.
/// Bu dosya aynı kuralı istemcide uygular; `tests/veri/hak-rezervasyon-vakalari.json` hem sunucu testinde (gerçek kod)
/// hem Dart testinde aynı sonuçları vermek zorundadır.
enum HakKisaltma { yok, stok, hak }

class HakHesabi {
  /// Başlamadan gösterilecek, sunucunun ayıracağı soru/hak sayısı.
  final int ayrilacak;
  final int istenen;
  final int kalan;
  /// Kısaltmanın nedeni: [HakKisaltma.stok] (seçimde yeterli soru yok) ya da [HakKisaltma.hak] (kalan hak yetmiyor).
  final HakKisaltma neden;
  const HakHesabi({required this.ayrilacak, required this.istenen, required this.kalan, required this.neden});

  /// Testten sonra kalacak günlük hak.
  int get sonrakiKalan => kalan - ayrilacak;
}

/// [stok] bilinmiyorsa (null) yalnız kalan hak sınırlar; bilinen stok 0 ise ayrılacak 0'dır.
HakHesabi hakHesabi({required int istenen, required int kalan, int? stok}) {
  final istek = istenen < 0 ? 0 : istenen;
  final hakSiniri = kalan < 0 ? 0 : kalan;
  final haktan = istek < hakSiniri ? istek : hakSiniri; // sunucu: n = min(adet, kalan)
  final ayrilacak = stok == null ? haktan : (stok < haktan ? (stok < 0 ? 0 : stok) : haktan);
  var neden = HakKisaltma.yok;
  if (ayrilacak < istek) {
    // stok daha küçükse neden stoktur; aksi hâlde kalan hak
    neden = (stok != null && stok < haktan) ? HakKisaltma.stok : HakKisaltma.hak;
  }
  return HakHesabi(ayrilacak: ayrilacak, istenen: istek, kalan: hakSiniri, neden: neden);
}

/// Konu ekranındaki 3 · 5 · 10 soru seçenekleri.
const List<int> testUzunluklari = [3, 5, 10];

/// Stok bilinen bir seçimde [istenen] adedi stoka sığdırır (en az 1; stok 0 ise 0).
int stoklaSinirla(int istenen, int? stok) {
  if (stok == null) return istenen;
  if (stok <= 0) return 0;
  return istenen < stok ? istenen : stok;
}
