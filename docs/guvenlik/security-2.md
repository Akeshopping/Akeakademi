# AKE Security 2.0

Kapsam: web, sunucu uçları, D1, mobil paketler. Kaynak olarak OWASP ASVS 5, MASVS 2 ve API Security Top 10 (2023) kullanıldı. Bu belge bir sertifika değildir; yalnız kodda ve testlerde görülen durumu yazar.

| Alan | Var olan koruma | Bu dalda eklenen | Test |
|---|---|---|---|
| Giriş ve hesap ele geçirme | 8 haneli tek kullanımlık kod, 5 deneme, IP ve e-posta sınırı | Google girişinde PKCE ve nonce; öbür cihazlardan çıkış | guvenlik-2 |
| Yönetici | Yalnız sunucuda tanımlı e-posta | İkinci adım (RFC 6238), kurtarma kodları, kritik işlemde yeniden kod | guvenlik-2, yonetim-iki-adim-web |
| Yetki ve hesaplar arası sızıntı | Her sorgu oturumdaki hesaba bağlı | Yönetici yetkisi `hata`, `sosyal`, `fabrika` uçlarında da ikinci adım ister | guvenlik-2, birlesik-guvenlik |
| CSRF | Yönetim ve soru uçlarında aynı kaynak | Bütün `/api` yazmalarında ortak kapı (`_middleware`) | guvenlik-2 |
| XSS ve veri kaçırma | Metin kaçışı, `object-src`, `frame-ancestors` | Bağlantı, betik, görsel ve form yalnız kendi adresimize | icerik-ilkesi-web |
| SQL ekleme | Bütün değerler `bind` ile | – | var olan testler |
| Dosya yükleme | Yalnız AI görseli; tür, boyut ve imza denetimi | – | var olan testler |
| Bot ve kötüye kullanım | D1 üzerinde ortak sınırlar | Ayrı ayrı kapanan bölümler | guvenlik-2 |
| Oturum anahtarı | 256 bit, D1'de özet; HttpOnly, Secure, SameSite; mobilde güvenli depo, yedek kapalı | – | var olan testler |
| Gizli anahtarlar | Yalnız Cloudflare ayarında | Depo ve paket taraması; değer yazdırılmaz | guvenlik-tedarik |
| Tedarik zinciri | – | Dış GitHub eylemleri commit kimliğine sabit | guvenlik-tedarik |
| Yedek | D1 Time Travel (Cloudflare) | Geri yükleme provası aracı | guvenlik-tedarik |
| Olay kaydı ve uyarı | Hata listesi | Güvenlik olayları, 180 gün saklama, sınırlı e-posta uyarısı | guvenlik-2 |

## Yayından önce

1. Yayından hemen önce yönetici hesabından çıkıp yeniden gir. Kurulum yalnız son 15 dakikada açılmış oturumla yapılır.
2. `migrations/0008_guvenlik.sql` yalnız yeni tablolar kurar. Uygulama da ilk kullanımda kurar; elle çalıştırmak şart değildir.
3. Doğrulama uygulaması ve kurtarma kodları birlikte kaybolursa Cloudflare ayarına `AKE_YON_IKI_ADIM=kapali` yazılır, giriş yapılıp ikinci adım yeniden kurulur, ayar silinir.
4. `AKE_GIZLI` değişirse ikinci adım da yeniden kurulmalıdır, çünkü şifreleme anahtarı ondan türetilir.

## Acil durdurma

Yönetim > Güvenlik ya da `AKE_KAPALI=ai,canli`. Bölümler: ai, canli, odeme, kayit, lig, sinif, bildirim. `odeme` uygulama içi satışı kapatır, ödenmiş siparişleri işlemeye devam eder. Shopier mağazası Shopier panelinden kapatılır.

## Yedek

Haftada bir `wrangler d1 export` dosyası bilgisayara alınır ve `node docs/guvenlik/yedek-dogrula.mjs yedek.sql` ile denenir. Dosya öğrenci verisi içerir: GitHub'a, sohbete ya da test ortamına konmaz.

## Açık kalanlar

- Hesap silmede yeniden doğrulama yok (oturum yeterli). Web ve mobilde birlikte değişmelidir.
- Mobil paket bütünlüğü (Play Integrity, App Attest) yok. Sunucu, istemciye güvenmediği için ödeme ve puan bundan etkilenmez; toplu bot kullanımına karşı ek katman olur.
- `pubspec.lock` depoda değil; Dart paketleri her derlemede yeniden çözülür.
- `script-src` hâlâ satır içi betiğe izin verir; site tek dosya olduğu için kaldırmak ayrı bir iştir.
- Bağımsız sızma testi yapılmadı.
- Güvenlik kaydı hesap kimliği ve tuzlu IP özeti saklar; KVKK metnine eklenmesi hukuki karar ister.
