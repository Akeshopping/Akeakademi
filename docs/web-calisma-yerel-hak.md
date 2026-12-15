# web-calisma: uygunsuz kimlik ve yalnız-web (yerel) sorular — hak sözleşmesi

Durum: TASLAK (PR #83, taban #80). `main`, Production D1, V2 ve mağazaya dokunulmadı. `AKE_SORU_V2` kapalıyken bu uçlar 404 verir ve web eski `/api/hesap/kota` yoluna düşer;
bu belge V2 AÇIKKEN geçerli olan davranışı anlatır.

## Sorun
1. `main`: `web-calisma` hakkı istemcinin gönderdiği ham kimlik sayısı üzerinden ayırıyordu (uygunsuz kimlik de hak yiyordu). #80 bunu düzeltti: uygunluk hak ayrılmadan önce denetlenir.
2. #80'in yan etkisi: sunucu bankasında satırı OLMAYAN ama web'de yayımlanan 180 soru (`AKE-MAT-200-TYT-001…180`) "uygunsuz" sayılıp çözülemez oldu (yalnız bunlardan oluşan seçim 422).

## Karar A (ürün sahibi)
#80'in düzeltmesi korunur; 180 yalnız-web sorunun erişimi geri gelir; günlük hak `web-calisma` içinde, aynı çalışma kimliğiyle, atomik ve tekrarda tek kez ayrılır.
`/api/hesap/kota` ayrıca ÇAĞRILMAZ (ikinci ücretlendirme yok).

## Sunucu sınıflaması (istemciye güvenilmez)
İstemci yalnız kimlik gönderir. `yerel` sayısı ya da listesi gönderemez (bilinmeyen alan → 400). Her kimlik sunucuda üç sınıftan birine girer:

| Sınıf | Koşul | Hak | Cevap sunucuya |
|---|---|---|---|
| sunucu | bankada UYGUN satırı var | ayrılır | yazılır (`web-cevap`) |
| yerel | bankada HİÇ satırı yok + yayımlanan kaynaklarda var (`lib/yerel-idler.js`) | ayrılır | YAZILMAZ |
| reddedilen | bankada taslak/karantina/geri çekilmiş/kopya/göçsüz satırı olan, web karantinasındaki 20 kimlik, bilinmeyen/geçersiz | ayrılmaz | — |

`lib/yerel-idler.js`: `sorular/liste.json` içindeki dosyaların KİMLİKLERİ − `fabrika/karantina.json`. Yalnız kimlik içerir (soru metni, şık, cevap anahtarı, çözüm yok).
Üretici: `node fabrika/yerel-idler-uret.mjs --yaz`; eşitlik `tests/web-calisma-yerel.test.mjs` (Y17) ile denetlenir. Karantina kimlikleri listeye hiç girmez; ikinci bir karantina listesi tutulmaz (ENGEL testi korunur).
Kapsam notu: sayfanın kendi içindeki gömülü banka (BANK) kimlikleri sunucu bankasında bulunduğu için ayrıca listelenmez (Preview ölçümü: yalnız-web = 180, hepsi bu dosyalardan).

## Hak ve kayıt
- Hak = min(sunucu + yerel, kalan) tek `DB.batch`'te; deneme (exam) 1 deneme hakkı. Sayaç artışı, çalışma kaydı ve sunucu soru satırları birlikte; biri başarısızsa hepsi geri alınır.
- Kayıt: `kota_verilen` = hak; `adet` = sunucu satırı + yerel sayı; yerel için satır YAZILMAZ.
- Hiç izinli kimlik yoksa: 422 `uygun_soru_yok`, hak ve kayıt yok.
- Premium: hak düşmez. Yalnız yerel kimlik varsa kayıt AÇILMAZ (hesaplanacak hak ve yazılacak satır yok); karışıkta kayıt yalnız sunucu satırlarıyla açılır.

## Yanıt (hesap bilgisi alanlarına ek)
`verildi`, `izinli` (= sunucu satırı sayısı), `yerel` (sayı), `sunucuIdler`, `yerelIdler`, `izinliIdler` (= `sunucuIdler`; eski istemci uyumu), `elenen`, `tekrar`. Soru metni/cevap yok.

## Tekrar ve eşzamanlılık
- Aynı çalışma kimliği: yeni hak yok, kayıt değişmez (`tekrar: true`). Sunucu listesi kayıttan gelir; yerel liste gövdeden gelir ama sayısı kayıttaki (`adet − satır`) sayıyı AŞAMAZ.
- Değişmiş gövdeyle tekrar: hak artmaz, sunucu listesi değişmez, yerel sayısı genişlemez; yalnız hangi yerel kimliklerin seçileceği değişebilir (sayı sabit). Gövde parmak izi saklanmaz (yeni sütun gerekmez); ürün etkisi yok: aynı sayıda yerel soru, aynı hak.
- Farklı hesap: kayıt ve hak hesap başınadır; başkasının çalışma kimliğiyle cevap yazılamaz.
- Eşzamanlı aynı çalışma: tek ücretlendirme. Eşzamanlı farklı çalışmalar: günlük sınır aşılmaz, yarım kayıt kalmaz.

## İstemci
- Yanıt `sunucuIdler`/`yerelIdler` ile ayrılır; test yalnız izinli kimliklerle açılır. Yerel kimlikler `ake.wcal` defterinde (`y`) ve `RUN.yerel` içinde tutulur.
- Yerel soruların cevabı `ake.wq` kuyruğuna ALINMAZ, `web-cevap`a gönderilmez, "izinsiz" diye arşive düşmez. Premium'da kayıt tembel açıldığında yanıttaki `yerelIdler` ile aynı süzgeç uygulanır.
- Yanıt kaybı: sunucu hakkı ayırmış ama yanıt istemciye ulaşmamış olabilir. Aynı soru kimlikleriyle yeniden başlatma AYNI çalışma kimliğini kullanır (`ake.wcbek`, hesaba bağlı, 20 dk); sunucu ikinci hak ayırmaz.
- Metinler: başlangıçta "N soru yalnız bu cihazda çözülür: cevabı hesabındaki soru kaydına yazılmaz; Premium analiz ve mobil uygulamada soru bazında görünmez. Günlük hakkından düştü." Sonuç ekranında aynı gerçek, "kaydedildi/eşitlendi" denmez.

## Eşitleme hakkında dürüst not
Yerel soruların SORU BAZINDA cevap kaydı hesaba yazılmaz (Premium analiz ve mobil bunları görmez). Toplam sayaçlar ve yanlış defteri ise web'in mevcut hesap-veri yolundan
(`stats` olayları, `mistakes`) gider; bu yol bu PR'da değişmedi ve iki cihazla uçtan uca denenmedi (yalnız kod okuması).

## Testler
`tests/web-calisma-yerel.test.mjs` (Y0–Y17, gerçek sunucu kodu + node:sqlite) · `tests/web-yerel-hak-tarayici.mjs` (gerçek Chromium + gerçek `index.html` + gerçek sunucu işleyicilerine köprü) ·
`tests/web-calisma-hak.test.mjs` (#80, korunur) · `tests/web-cevap-kuyruk.mjs` (#80, korunur).

## Çalışma kimliğinin anlamı sabit (Tur G)

**Sözleşme:** aynı hesap + aynı çalışma kimliği = TEK, değişmez istek. İlk isteğin özeti (`mod` + SIRALI `sorular` + `basla`) kayıtta saklanır.

| İkinci istek | Sonuç |
|---|---|
| ilkiyle birebir aynı | `200`, `tekrar:true`, kayıttaki sunucu ve yerel kimlikler AYNEN (aynı sıra) |
| farklı sıra / eksik / fazla / farklı kimlik / farklı mod / farklı `basla` | `409 calisma_degisti`; hak, çalışma kaydı, sunucu satırları, açılan soru kümesi DEĞİŞMEZ |
| eşzamanlı, aynı gövde | tek ücret, hepsi aynı küme |
| eşzamanlı, farklı gövdeler | tek kazanan; kazananla aynı olanlar `200`, diğerleri `409` |
| başka hesap, aynı kimlik | ayrı kayıt (karışmaz) |
| Premium, yalnız-yerel | kayıt/hak yok, kimlik anlamı taşımaz (belgelenmiş istisna) |

**Şema (TASLAK, uygulanmadı):** `migrations/0005_web_calisma_imza.sql` → `soru_oturum.govde_imza` (SHA-256 özeti) ve `soru_oturum.yerel_idler` (onaylanan yerel kimlikler, JSON). Mevcut tabloda ilk isteği güvenle karşılaştıracak bilgi yoktu (yerel kimlikler için satır yazılmıyor; `adet` yalnız sayı). Gövde değişimi sessizce kabul edilmez.

**Sütunlar yokken güvenli kapalı:** yerel kimlikler onaylanmaz (#80 davranışı; hak ayrılmaz, yerel soru açılmaz); sunucu soruları çalışır. Sütun varlığı her istekte denetlenir (önbellek yok), yani migration geri alınırsa bir sonraki istek hemen güvenli kapalıya döner. Migration öncesi oluşmuş kayıtlar (imza `NULL`) tekrarda yalnız kayıttaki sunucu satırlarını döndürür; yerel genişlemez.

**Preview planı (onay bekliyor, UYGULANMADI):**
1. Önce yedek: `wrangler d1 export akeakademi-preview-test --remote --output yedek-preview.sql`.
2. Taban sayımlar (`soru_oturum`, `soru_oturum_soru`, `ucretsiz_kimlik`, `kullanici`, `oturum`) kaydedilir.
3. `wrangler d1 execute akeakademi-preview-test --remote --file migrations/0005_web_calisma_imza.sql`.
4. Yalnız sentetik hesapla doğrulama: 20 yerel; 10+10; aynı gövde tekrarı; değişmiş gövde → 409; eşzamanlı; yanıt kaybı. Hedefli temizlik, son sayımlar tabanla karşılaştırılır.
5. Geri dönüş: dosyadaki `DROP COLUMN` satırları (kod sütunsuz da güvenli çalışır).
**Production D1'e uygulanmaz.** Production'da `AKE_SORU_V2` kapalı olduğundan web, eski `/api/hesap/kota` yoluna düşer; bu migration V2 açılışıyla birlikte ayrı onaya bağlıdır.

## Cihazlar arası gerçek akış (ölçüldü)
`tests/web-yerel-cihazlar-arasi.mjs`: iki ayrı Chromium bağlamı = iki cihaz, aynı hesap, `/api/hesap/veri` DAHİL gerçek sunucu koduna köprülü. A'da 20 yalnız-web soru çözüldü (6 yanlış). Sonuç:
- **Eşitlenir (hesap verisi yolu):** bugünkü toplam sayaç (20 çözülen / 14 doğru) ve yanlış defteri (6 kimlik) B cihazında da görünür.
- **Eşitlenmez (soru bazında kayıt):** `soru_oturum_soru` satırı yok, `web-cevap` isteği yok; Premium analiz/mobil soru bazında göremez. Sonuç notu ikisini de söyler.
- Bu bir iki-Chromium kanıtıdır; gerçek telefon/tablet ya da mobil uygulamanın bu veriyi nasıl okuduğu bu testle KANITLANMADI.

## CI süre nedeni (Tur G)
Koşu 49630538195 (iptal): `playwright install --with-deps` **11 dk 23 sn** + testler ~14 dk → 25 dk sınırı aşıldı. Diğer koşularda kurulum 20–235 sn, testler 774–863 sn. Kök neden: kurulumun yüksek değişkenliği + tek işte seri ~14 dk test. Çözüm: 3 parça (matris), tarayıcı önbelleği, kurulum adımına 15 dk sınır, iş sınırı 25 dk; `tests/tarayici-parca.test.mjs` parçaların tüm dosyaları tam bir kez kapsadığını kanıtlar. (40 dk sınırı tek başına çözüm sayılmadı.)

## Preview uygulama planı — somut (UYGULANMADI; onay bekliyor)
**Bağlama (önceki turlarda doğrulandı):** #83 Preview alias `https://duzeltme-web-calisma-yerel-h.akeakademi.pages.dev` → D1 `akeakademi-preview-test` (`2b62c1d6-63a1-4abe-8d5a-4313af30e789`). Production D1 `a91fc553-…` bu planda YOK.
**Önceki Preview denemesi ≠ son davranışın kanıtı:** 15 Aralık'taki Preview doğrulaması 0005'siz D1 ile, eski (0005 öncesi) kodla yapıldı; son davranış (409, kayıttan aynen dönüş) Preview'da HENÜZ kanıtlanmadı. Yerel kanıt: `tests/migration-0005-yerel.test.mjs` (5 test: önce / uygulama / geri dönüş), `tests/web-calisma-kimlik-sabit.test.mjs` (12 test).
**Başlangıç görüntüsü (16 Aralık 01:35, yalnız SELECT):** kullanici 9 · oturum 37 · soru_oturum 31 · soru_oturum_soru 195 · ucretsiz_kimlik 1 · soru 1429 · `soru_oturum` sütunları `id,kid,mod,durum,olusturma,sona_erme,bitis,adet,kota_tur,kota_verilen,istek,filtre,sure_dk` (govde_imza/yerel_idler YOK).
**Adımlar (her biri ayrı; hata → dur):**
1. Yedek: `wrangler d1 export akeakademi-preview-test --remote --output yedek-preview-0005.sql`; satır sayıları yukarıdaki tabloyla eşleşmeli.
2. Uygulama: `wrangler d1 execute akeakademi-preview-test --remote --file migrations/0005_web_calisma_imza.sql`. Beklenen: 2 ALTER, `rows_written` ≈ 0 veri satırı.
3. Doğrulama sorguları: `SELECT group_concat(name) FROM pragma_table_info('soru_oturum')` (iki yeni sütun); `SELECT COUNT(*), SUM(govde_imza IS NOT NULL), SUM(yerel_idler IS NOT NULL) FROM soru_oturum` → 31 / 0 / 0.
4. Sentetik hesaplarla (`uzz-1216-yerel-a/b/c`, `google` = NULL, oturum = sha256(token)): 20 yerel → 200; aynı gövde → `tekrar:true` ve AYNI listeler; sırası değişmiş / farklı mod / farklı `basla` → 409, hak sayacı değişmez; 10+10; eşzamanlı 6 aynı gövde (tek ücret); eşzamanlı farklı gövdeler (tek kazanan); yanıt kaybı = aynı gövde tekrarı. Her adımdan sonra: `SELECT adet FROM ucretsiz_kimlik …`, `SELECT COUNT(*) FROM soru_oturum WHERE kid IN (…)`, `soru_oturum_soru` yerel satır sayısı = 0, `govde_imza` 64 hane, `yerel_idler` JSON.
5. Temizlik (hedefli): `soru_oturum_soru` → `soru_oturum` → `oturum` → `kullanici` (`uzz-1216-yerel-%`) ve bu hesapların `ucretsiz_kimlik` satırı (korunan: `7dae26af…ab888`). Son sayım = başlangıç görüntüsü (kullanici 9 / oturum 37 / soru_oturum 31 / soru_oturum_soru 195 / ucretsiz_kimlik 1 / soru 1429).
6. Geri dönüş (gerekirse): `ALTER TABLE soru_oturum DROP COLUMN yerel_idler; ALTER TABLE soru_oturum DROP COLUMN govde_imza;` ardından 3. adımın sütun sorgusu.
**Production:** hiçbir adım yok; V2 açılışıyla birlikte ayrı onay.
