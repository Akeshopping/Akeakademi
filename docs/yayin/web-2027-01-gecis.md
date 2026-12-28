# Web yayını 2027-01 · uygulama sırası ve geri dönüş

Hiçbir adım bu belgeyle başlamaz. D1 işlemleri, birleştirme ve canlıya yayın ayrı ayrı onay ister.

## Sıra (değiştirilmez)

| # | İşlem | Durma koşulu |
|---|---|---|
| 1 | `wrangler d1 export <db> --remote --output yedek.sql`; dosya depo dışında saklanır | Yedek alınamazsa dur |
| 2 | `node docs/guvenlik/yedek-dogrula.mjs yedek.sql` | "YEDEK SAĞLAM" yazmazsa dur |
| 3 | `migrations/yayin-2027-01/1-on-kontrol.sql` (yalnız okur); sayılar not edilir | Sütun eksikse yalnız eksik satırlar için `1b-sutunlar.sql` |
| 4 | `2-gecis.sql` | Hata olursa dur; ikinci kez çalıştırmak güvenlidir |
| 5 | `3-dogrula.sql` | `sunulabilir` = `onayli` ve `eksik_tablo` = 0 değilse dur |
| 6 | Cloudflare Pages › Production değişkeni `AKE_SORU_V2=1` | Eklenmeden 7'ye geçilmez: yeni site cevap gösteremez |
| 7 | Aday `main`'e birleştirilir; bu, canlıya yayındır | — |
| 8 | 15 dakika içinde yönetici hesabına yeniden girilir, ikinci adım kurulur, 10 kurtarma kodu saklanır | Kurulmadan yönetim paneli açılmaz |
| 9 | Duman testi: giriş, 1 soru, 1 kısa deneme, plan, Premium hesabı, `/sorular/r01.json` → 404 | Biri kalırsa geri dönüş |

2. ile 6. adımlar sırasında bugünkü site çalışmaya devam eder (provada denendi).

## Geri dönüş

1. Cloudflare Pages › Deployments › önceki yayın › Rollback. Veritabanına dokunulmaz: bugünkü sürüm yeni şemayla çalışır (provada denendi).
2. Veri bozulduysa D1 Time Travel ya da 1. adımdaki yedek. Yedeğe dönmek, yedekten sonra yazılan kayıtları kaybettirir; bu yüzden son çaredir.

Geri dönüşte cevap anahtarı, lig ve yönetici korumaları da eski hâline döner.

## Satış

`ayar.js` › `satis: "kapali"` ile gelir. Açmak için `"acik"` yazılır ve yayınlanır. Kapalıyken var olan üyelikler, kodlar ve gelen sipariş bildirimleri çalışır. Shopier'deki ürün sayfaları ayrıca Shopier panelinden kapatılmalıdır; yoksa doğrudan bağlantıyı bilen biri satın alabilir (bu durumda kodu yine gider).

### Elle iade

1. Shopier panelinde siparişi bul, parayı oradan iade et.
2. Yönetim › Siparişler › o siparişte "İade" › uygulamadaki 6 haneli kodu gir.
3. Öğrencinin yalnız o siparişten gelen üyeliği kapanır; başka siparişi ya da mağaza üyeliği sürer. İşlem tekrarlanabilir.

Sitedeki düğme para iadesi yapmaz. Shopier'in iade bildirimi biçimi resmî belgeden doğrulanamadığı için üyelik kendiliğinden kapanmaz.

## Prova

`tests/yayin/d1-prova.mjs`: Cloudflare'in yerel çalışma zamanı ve gerçek `wrangler d1` komutlarıyla, sentetik verilerle. Canlı D1'e bağlanmaz. Doğrulanmayan: canlıdaki gerçek satırların biçimi (5. adım bunu ölçer), Time Travel, canlı gecikme.
