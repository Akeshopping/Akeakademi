# PR A: soru havuzu tekilliği ve matematik gösterimi

## 1) Aynı kimlik iki kez çözülmez (web)
Sorun: `allQ()` = `BANK.concat(EKQ, S.aiQs)` idi; aynı kimlik hem statik dosyadan (`/sorular/*.json` → BANK) hem sunucudan (`/api/sorular` → EKQ) gelirse listede iki kez bulunuyordu: konu/ders sayımı ve çözülecek havuz iki kat, sayaç (`soruSayisi()`) ise kimliğe göre tekildi. Ana sürümde kanıtlandı (`INDEX_YOLU=<main index.html> node tests/havuz-tekil.mjs`: sayaç 729, liste 731; aynı kimlik havuzda 2 kez).

Şimdi (`index.html`, `havuzKur()`): kimliğe göre gruplanır, içerik özeti (soru+şıklar+cevap+çözüm, FNV-1a) karşılaştırılır.
- Aynı kimlik, **aynı** içerik: bir kez sayılır ve çözülür.
- Aynı kimlik, **farklı** içerik: kaynaklardan biri SEÇİLMEZ; kimliğin iki sürümü de havuzdan çıkar (çözülmez, sayılmaz), `havuzRaporu()` ve `localStorage["ake.havuz.cakisma"]` içine kaynak+özet yazılır, konsola uyarı düşer.
- Sayaç = `allQ()` içindeki yapay zekâ dışı tekil soru sayısı (aynı yerden hesaplanır; ayrışamaz).

Çevrimdışı rapor: `node fabrika/havuz-cakisma.mjs [--sunucu /api/sorular-dokumu.json]` (yerel dosya okur, hiçbir şey yazmaz; çatışma varsa çıkış kodu 3). Depodaki 4 statik dosyada (r01, pilot-100, ake-yks-02-200, ake-mat-200): 599 satır, 599 tekil kimlik, 0 yineleme, **0 çatışma**.
**Yapılamadı:** gerçek sunucu/D1 havuzuyla karşılaştırma (Preview/Production sorgusu yok); çatışma raporu yalnız statik dosyalar ve sentetik sunucu verisiyle çalıştırıldı.

## 2) Matematik gösterimi
Web (`fq`): `^{}`, `_{}`, `√{}`, `**kalın**` zaten çiziliyordu; eksik olan satır başı `* ` maddeydi (ham yıldız görünüyordu, satırlar yapışıyordu). Düzeltildi (`•`). 1400 metin (200 soru × soru + 5 şık + çözüm) için: ham işaret kalmadı ve görünen metin = işaretlemesi çıkarılmış özgün metin (`tests/mat-gosterim-web.mjs`).

Flutter: **hiç gösterim yoktu** (`x^{2}`, `√{3}`, `**` ham metin görünüyordu). `lib/ui/mat_metin.dart` (`MatMetin`): kayıpsız ayrıştırma (iç içe süslü parantez dengeli; kapanmamış işaret düz metin kalır), üst/alt simge küçük ve kaydırılmış gerçek metin (yazı ölçeğiyle birlikte), kök radikandın üstü çizili, `* ` → `•`. Kör Unicode dönüşümü YOK. Ekran okuyucuya "x üzeri 2", "karekök 3". Soru, şık, açıklama ve deneme sonuç ekranı buna bağlandı.

Bilinçli olarak yapılmayanlar: kesirler `(a)/(b)` olduğu gibi kalır (çok satırlı kesir çizimi yok); `∫` sınırları alt+üst simge olarak yan yana görünür (web ile aynı); parçalı fonksiyon `{ ... }` çok satırlı düz metindir.
