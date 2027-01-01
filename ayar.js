/* AKE Akademi site ayarları
   Tırnak işaretlerinin arasını doldur, kaydet ve GitHub'a yükle (site birkaç dakikada otomatik güncellenir).
   Bu bilgiler Premium sayfasında ve yasal metinlerde (KVKK, mesafeli satış, iade) görünür.
   Boş bırakılan alanlar yasal metinlerde [KÖŞELİ PARANTEZ] olarak görünür.
   Bir paketin "Bu paketi seç" düğmesi; ad soyad, e-posta ve o paketin ödeme linki dolunca açılır.
   Ödeme linkleri Shopier ürün linkleridir. Fiyat değiştirirsen Shopier'deki ürün fiyatını da aynı yap. */
window.AKE_AYAR = {
  satis: "kapali",    // Web'de yeni paket satışı: "acik" ya da "kapali". Kapalıyken var olan üyelikler, erişim kodları ve gelen siparişler çalışmaya devam eder.
  adSoyad: "Ali Kaan Eren",   // Ad soyad ya da şirket unvanı (satıcı / veri sorumlusu)
  adres: "Güneşler Yeni Mahalle 5203. Sokak No:4 Kat:1 Adapazarı/Sakarya",   // Açık adres
  eposta: "info@akeakademi.com",   // İletişim e-postası
  telefon: "",        // Telefon (isteğe bağlı)
  odemeAracisi: "Shopier",   // Ödeme kuruluşu
  fiyatOrta: "199",       // Atılım paketi aylık fiyat (TL, sadece sayı)
  yillikOrta: "2189",     // Atılım paketi yıllık fiyat
  fiyatPremium: "399",    // Premium paket aylık fiyat
  yillikPremium: "4389",  // Premium paket yıllık fiyat
  aiOrta: "200",          // Atılım paketi aylık AI mesaj hakkı
  aiPremium: "500",       // Premium paket aylık AI mesaj hakkı
  cozumOrta: "20",        // Atılım paketi: bu mesajların kaçı gelişmiş modelle soru çözümü olsun
  cozumPremium: "60",     // Premium paket: bu mesajların kaçı gelişmiş modelle soru çözümü olsun
  linkOrtaAy: "https://www.shopier.com/AKESHOPPING/52547800",   // Ödeme linkleri (https:// ile başlar). Boş olan paket "Çok yakında" görünür.
  linkOrtaYil: "https://www.shopier.com/AKESHOPPING/52547904",
  linkPremiumAy: "https://www.shopier.com/AKESHOPPING/52547968",
  linkPremiumYil: "https://www.shopier.com/AKESHOPPING/52547986",
  yapayZeka: "",      // AI sağlayıcısı (boşsa "Anthropic (Claude)" yazar)
  barindirma: "Cloudflare",
  guncelleme: "5 Kasım 2026",  // Ön bilgilendirme, mesafeli satış ve iade metinlerinin son güncelleme tarihi
  guncellemeKisisel: "1 Ocak 2027"  // KVKK, çerez ve kullanım koşulları ile /gizlilik/ ve /hesap-silme/ sayfalarının tarihi (YAYIN GÜNÜ; node fabrika/yasal-tarih.mjs "2 Ocak 2027" hepsini birlikte yazar)
};
