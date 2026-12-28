# Web yayını 2027-01 · uygulama sırası ve geri dönüş

Hiçbir adım bu belgeyle başlamaz. D1 işlemleri, birleştirme ve canlıya yayın ayrı ayrı onay ister.

## Doğru veritabanı

| | Değer |
|---|---|
| Ad | `akeakademi-db` |
| Kimlik | `a91fc553…` |
| Oluşturulma | 4 Kasım 2026 |
| Pages projesi ve bağlama | `akeakademi` › Settings › Bindings › Production › `DB` |

Aynı hesapta üç test veritabanı daha var; bunlara bu geçiş uygulanmaz: `akeakademi-preview-test` (2b62c1d6…), `akeakademi-preview-izole-1219` (17060134…), `ake-goc-prova-1221` (8e30c5fa…). Pages bağlaması koddan okunamaz: panelde `DB` satırının `akeakademi-db` gösterdiği gözle doğrulanır, ekran görüntüsü alınır.

## Beklenen sayılar

- Onaylı soru: 166 = Türkçe 77, Din Kültürü 25, AYT Fizik 20, AYT Coğrafya 19, AYT Biyoloji 10, AYT Kimya 10, AYT Matematik 5 (canlı sitenin herkese açık listesi, 28 Aralık 2026 16.03).
- Biçimi bozuk onaylı soru: 0 (aynı listede 166'nın 166'sı sağlam).
- Geçiş 11 tablo ekler; var olan tablolardan yalnız `soru`nun boş yeni sütunları dolar. Kullanıcı, veri, kod ve sipariş sayıları önceden bilinmez, 3. adımda not edilir.

## Sıra (değiştirilmez)

| # | İşlem | Durma koşulu |
|---|---|---|
| 1 | Panelde `DB` bağlamasını doğrula; `wrangler d1 time-travel info akeakademi-db` ile yer imini not et | Bağlama başka veritabanını gösteriyorsa dur |
| 2 | `wrangler d1 export akeakademi-db --remote --output onceki.sql`; dosya depo dışında, şifreli diskte saklanır | Yedek alınamazsa dur |
| 3 | `node docs/guvenlik/yedek-dogrula.mjs onceki.sql` ve `1-on-kontrol.sql` (yalnız okur) | "YEDEK SAĞLAM" yazmazsa ya da herhangi bir satır `DUR` derse dur. `ÖNCE 1b` derse yalnız eksik sütunlar `1b-sutunlar.sql`'den eklenir, ön kontrol yinelenir |
| 4 | `2-gecis.sql` | Hata olursa dur; ikinci kez çalıştırmak güvenlidir |
| 5 | `3-dogrula.sql` | Herhangi bir satır `DUR` derse, `soru` sayısı değiştiyse ya da kullanıcı, veri, kod, sipariş azaldıysa dur |
| 6 | Sonuç raporlanır; yayın onayı ayrıca istenir | Onay yoksa burada kalınır: bugünkü site çalışmaya devam eder |
| 7 | Cloudflare Pages › Production değişkeni `AKE_SORU_V2=1` | Eklenmeden 8'e geçilmez: yeni site cevap gösteremez |
| 8 | Aday `main`'e "Squash and merge" ile birleştirilir; **birleştirme canlı yayını kendiliğinden başlatır** | — |
| 9 | 15 dakika içinde yönetici hesabına yeniden girilir, ikinci adım kurulur, 10 kurtarma kodu saklanır | Kurulmadan yönetim paneli açılmaz |
| 10 | Duman testi: giriş, 1 soru, bölüm testi, plan, Premium hesabı, `/sorular/r01.json` → 404, `/api/sorular` yanıtında `"a":` ve `"x":` yok | Biri kalırsa geri dönüş |

## Geri dönüş

1. **Site bozuksa:** Cloudflare Pages › Deployments › önceki yayın › Rollback. Veritabanına dokunulmaz: bugünkü sürüm yeni şemayla çalışır (provada denendi). Öğrenci ve sipariş kaydı kaybolmaz. Cevap anahtarı, lig ve yönetici korumaları da eski hâline döner.
2. **Yalnız sorular bozulduysa:** `node migrations/yayin-2027-01/geri.mjs soru onceki.sql soru-geri.sql` → `wrangler d1 execute akeakademi-db --remote --file soru-geri.sql` → `2-gecis.sql` → `3-dogrula.sql`. Yalnız `soru` tablosu değişir; geçişten sonraki öğrenci, üyelik ve sipariş kayıtlarına dokunulmaz.
3. **Veritabanı tümden geri sarılacaksa (son çare):**
   1. Production'a `AKE_BAKIM=1` eklenir ve son yayın yeniden dağıtılır. Bütün kayıt uçları 503 verir; hiçbir şey yazılmaz. Öğrencinin cihazındaki ilerleme durur ve bakım bitince kendiliğinden gönderilir.
   2. `wrangler d1 export … --output sonraki.sql` ve `yedek-dogrula.mjs sonraki.sql`: geçişten sonraki her kayıt bu dosyadadır.
   3. `wrangler d1 time-travel restore akeakademi-db --bookmark <1. adımdaki yer imi>`. Komutun döndürdüğü yeni yer imi de not edilir: geri sarma onunla geri alınabilir.
   4. `node migrations/yayin-2027-01/geri.mjs ogrenci sonraki.sql ogrenci-geri.sql` üretilir ve uygulanır: `soru` dışındaki bütün tablolar geçişten sonraki son hâline döner. Geri sarılan aralıkta hesabını silen öğrenci silinmiş kalır.
   5. `2-gecis.sql`, `3-dogrula.sql`; tablo sayıları `sonraki.sql` ile karşılaştırılır. `AKE_BAKIM` kaldırılır.
   6. Bakım sırasındaki siparişler: Shopier panelindeki sipariş listesi, Yönetim › Siparişler ile karşılaştırılır. Eksik sipariş varsa erişim kodu yönetim panelinden üretilip elle gönderilir. Shopier'in 503 alan bildirimi yeniden gönderip göndermediği resmî belgeden doğrulanamadı; bu yüzden elle karşılaştırma şarttır.

D1 tek komutta 100.000 bayttan uzun ifade kabul etmez; 120 soruluk canlı deneme satırı bunu aşabilir. `geri.mjs` uzun metinleri parçalar; ham `.sql` yedeğini doğrudan yüklemek yerine Time Travel ve bu araç kullanılır.

## İlk sürümde kapalı gelenler

| Bölüm | Neden | Açan ayar |
|---|---|---|
| Yeni web satışı | Gerçek ödeme ve iade doğrulaması bekliyor | `ayar.js` › `satis: "acik"` |
| Sınıfım ve veli raporu | KVKK 7. soru: öğretmen ve veli hangi bilgiyi görebilir | Cloudflare `AKE_ACIK=sinif` ve `ayar.js` › `sinif: "acik"` |
| Güvenlik kaydında hesap kimliği ve IP özeti | KVKK 5. ve 6. soru: saklama süresi, aydınlatma metni | Cloudflare `AKE_OLAY_KIMLIK=1` |

Sınıf kayıtları silinmez. Öğrenci kapalıyken de sınıftan ayrılabilir (`/api/sosyal/sinif/ayril`).

## Satışın kapalı olduğunu doğrulama

Var olan üyelikler, erişim kodları ve gelen sipariş bildirimleri bu adımların hepsinde çalışmaya devam eder.

1. **Site, çıkış yapılmış ve ücretsiz hesapla:** Paketler sayfasında "Yeni paket satışı şu an kapalı" görünür, "Satış kapalı" düğmeleri basılamaz, sayfada `shopier.com` bağlantısı yoktur.
2. **Shopier paneli:** Ürünler › dört paket ürünü (Atılım aylık 52547800, Atılım yıllık 52547904, Premium aylık 52547968, Premium yıllık 52547986) yayından kaldırılır ya da stok 0 yapılır. Ürün **silinmez**: gelen siparişler ürün numarasıyla eşlenir.
3. **Doğrudan bağlantı:** gizli pencerede dört adres (`https://www.shopier.com/AKESHOPPING/` + ürün numarası) açılır. Hiçbirinde satın alma ya da sepete ekleme çalışmamalıdır. Ödeme adımına ilerlenmez. Telefonda bir kez yinelenir.
4. **Mağaza ana sayfası:** `https://www.shopier.com/AKESHOPPING` listesinde dört ürün görünmez.
5. **Bildirim hâlâ kurulu:** Yönetim › Siparişler'de Shopier bağlantısı "kurulu" görünür; webhook kaldırılmaz. Önceden ödenmiş bir sipariş gecikse de üyeliği açılır.
6. **Mevcut üye:** Premium bir hesapta bitiş tarihi ve AI hakkı değişmemiştir.

Dört bağlantıdan biri satın alma ekranı açarsa satış kapalı sayılmaz.

### Elle iade

1. Shopier panelinde siparişi bul, parayı oradan iade et.
2. Yönetim › Siparişler › o siparişte "İade" › uygulamadaki 6 haneli kodu gir.
3. Öğrencinin yalnız o siparişten gelen üyeliği kapanır; başka siparişi ya da mağaza üyeliği sürer. İşlem tekrarlanabilir.

Sitedeki düğme para iadesi yapmaz. Shopier'in iade bildirimi biçimi resmî belgeden doğrulanamadığı için üyelik kendiliğinden kapanmaz.

## Prova

`tests/yayin/d1-prova.mjs`: Cloudflare'in yerel çalışma zamanı ve gerçek `wrangler d1` komutlarıyla, sentetik verilerle; 31 adım. Sonuç: `docs/yayin/web-2027-01-prova.json`. Canlı D1'e bağlanmaz. Provada görülemeyenler: canlıdaki öğrenci ve sipariş satırları, gerçek Time Travel komutu, canlı gecikme.
