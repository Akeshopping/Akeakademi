# Cevap anahtarının gizlenmesi 2027-01 · kapsam, sıra ve geri dönüş

Hiçbir adım bu belgeyle başlamaz. Canlı D1 geçişi, Cloudflare ayarı ve yayın ayrı ayrı onay ister. `main`'e birleştirmek canlı yayını kendiliğinden başlatır.

Tabanı #143'tür (`e6906253`); onun yönetici, ödeme ve AI korumalarını içerir. #142'nin yerine geçmez: eğitmen onayı kuralı orada geçerlidir. Bu adayda bugünkü soru havuzu aynen yayında kalır, hiçbir soru "eğitmen onaylı" diye işaretlenmez ya da gösterilmez.

## Değişen

| Yer | Bugün | Bu aday |
|---|---|---|
| Alıştırma | Doğru şık ve çözüm sayfayla birlikte gelir | Şık seçilince cevap sunucuya kaydedilir, yalnız o sorunun çözümü gelir |
| Deneme | Bitişte açılır, ama cevaplar baştan sayfadadır | Bitişte sunucudan gelir; inceleme kuralı aynı |
| Çözüm harfi | Alıştırmada şıklar karışır, "B'de…" başka şıkkı gösterebilir | Alıştırmada özgün sıra; denemede karıştırma sürer |
| Bağlantı | Test çevrimdışı çözülebilir | Cevabı görmek ve denemeyi bitirmek için bağlantı gerekir; seçimler cihazda kalır |
| Başlarken bağlantı kopması | Yanıt yolda kaybolursa ücretsiz hak iki kez düşebilir | Aynı test yeniden denenir, hak bir kez düşer |
| Üretilmiş sorular | Cevabı tarayıcıda hesaplanır | Kapalı. 392 konunun 81'inde soru kalmaz; beş sınavın tam denemesi kurulur |
| Giriş sayfası örneği, Koç'un çözümlü örnekleri | Cevabı baştan gösterir | Soru çözmeye yönlendirir |

## D1 (yalnız ayrı onayla)

`akeakademi-db`. Önce #143'ün geçişi (`migrations/guvenlik-2027-01`), sonra bu geçiş. Canlı veritabanının yapısı 30 Aralık 2026'da salt okunur denetlendi: başlangıç **C**'dir (aşağıda). `1b-sutunlar.sql` gerekmez. Geçişten hemen önce `1-on-kontrol.sql` yine çalıştırılır.

| # | İşlem | Durma koşulu |
|---|---|---|
| 1 | Yer imi, yedek, `node docs/guvenlik/yedek-dogrula.mjs onceki.sql` | "YEDEK SAĞLAM" yazmıyorsa |
| 2 | `migrations/anahtar-2027-01/1-on-kontrol.sql` | `DUR`. `ÖNCE 1b` derse yalnız eksik sütunlar `1b-sutunlar.sql`'den eklenir |
| 3 | `2-gecis.sql` | Hata |
| 4 | `node migrations/anahtar-2027-01/uret.mjs /depo-disi/sorular.sql`, dosya uygulanır, sonra **silinir** (doğru cevapları taşır) | Hata |
| 5 | `3-dogrula.sql` | `DUR`, ya da kullanıcı, veri, kod, sipariş azaldıysa |
| 6 | Cloudflare Pages › Production: `AKE_SORU_V2=1` | Eklenmeden 7'ye geçilmez: site cevap gösteremez |
| 7 | Yayın onayı, sonra birleştirme | — |
| 8 | Duman testi: giriş, 1 yanlış cevap, 1 deneme, `/sorular/r01.json` → 404, `/api/sorular` içinde `"a":` yok | Biri kalırsa geri dönüş |

## Geri dönüş

Cloudflare Pages › önceki yayın › Rollback. Veritabanına dokunulmaz: bugünkü sürüm eklenen satırları okumaz, aynı 166 soruyu ve kendi sayfasındaki soruları gösterir. Cevaplar yeniden açık hâle gelir.

**Bu düğmenin süresi var.** Cloudflare 30 günden eski yayınları siler; son 100 yayın ve o an etkin olan hariç. Bugünkü canlı yayın 8 Aralık 2026 tarihli ve sonrasında 100'den çok önizleme yayınlandı. Yeni sürüm etkin olunca eski yayın 7 Ocak 2027'den sonra silinebilir. O tarihten sonra geri dönüş: birleştirme commit'ini geri alan PR (`git revert`), zorunlu kontroller, birleştirme. Bu yolun PR'ı yayın günü hazır tutulur.

D1 için geri dönüş noktası Time Travel'dır (Cloudflare'in kendi yedeği, hesap dışına çıkmaz; ücretsiz planda 7, ücretli planda 30 gün). Geçiş yalnız ekleme yaptığı için geri sarmak gerekmez; geri sarmak arada gelen öğrenci kaydını da siler, bu yüzden son çaredir.

## Kalan yayın riski

Bu değişiklik cevapların bundan sonra gönderilmesini durdurur; daha önce yayımlanmış cevapları geri almaz. Depo geçmişi, eski yayınlar ve üçüncü taraf kopyaları erişilebilir kalabilir. Deponun görünürlüğü ve eski yayınların silinmesi sahibin kararıdır. Kalıcı çözüm, zamanla daha önce yayımlanmamış sorulara geçmektir; o zamana kadar bu havuzla yarışma ya da sıralama yapılmaz (canlı deneme ve arkadaş ligi kapalı gelir).

## Prova

- `tests/yayin/cevap-gizli.mjs`: gerçek sayfa, gerçek sunucu kodu, yerel D1.
- `tests/yayin/baglanti.mjs`: internet kesilmesi, yavaş hesap sunucusu, yanıtın yolda kaybolması; gerçek alan adı gibi bir adreste.
- `tests/yayin/anahtar-d1-prova.mjs`: yerel Cloudflare D1 ve gerçek `wrangler`, sentetik öğrenci kayıtları, üç başlangıç. C, canlıdan okunan yapıyla kurulur (`tests/yayin/canli-sema.sql`: yalnız tablo tanımı, satır yok). Sonuç `docs/yayin/anahtar-2027-01-prova.json` (26/26).

| Canlıdaki başlangıç | #143 geçişi | Bu geçiş |
|---|---|---|
| A · Soru API'si hiç açılmamış | 5 tablo, 2 dizin (`canli_acilis` yoksa 6 tablo) | `soru` tablosuna 8 boş sütun, 5 tablo, 5 dizin, 1.327 soru satırı |
| B · Daha önce açılmış | Aynı | 1 tablo (`web_bitis`), 1.327 soru satırı |
| **C · Canlıdaki gerçek durum:** sütunlar ve soru fabrikası var, soru oturumu tabloları yok | 4 tablo, 1 dizin | 5 tablo, 4 dizin, 1.327 soru satırı; 166 eski sorudan 89'unun boş alanları kendi kaydından dolar |

## Birleştirme

1. PR'ın hedefi `main` yapılır (bugün #143'ün dalı; #143'ün bütün commit'leri bu dalda).
2. `main-koruma` kuralı açık ama zorunlu test içermiyor. "Require status checks to pass" açılır: `node-testleri`, `tarayici-regresyonlari` (kaynak GitHub Actions), "Require branches to be up to date".
3. Kural doğrusal geçmiş istediği için "Squash and merge". `main` bu dalın atası olduğundan birleşik commit'in dosya ağacı, sınanan son commit'in ağacıyla aynıdır.

## Öğrencinin göreceği iki sınır

- 392 konunun 81'inde soru yok. Bu konular konu listelerinde görünmez. Öğrencinin eski kaydından açılırsa "Bu seçimde soru bulunamadı" iletisi çıkar, test başlamaz.
- Cevabı görmek ve denemeyi bitirmek için internet gerekir. Bağlantı kesilirse seçimler cihazda kalır, hak ikinci kez düşmez.
