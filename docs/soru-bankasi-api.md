# Korumalı soru bankası · PR 2/6 · sunucu taraflı soru oturumu API'si ("karanlık API")

**Durum:** `AKE_SORU_V2=1` ortam değişkeni yoksa tüm uçlar `404` döner ve D1'e hiç dokunulmaz. Frontend bu API'yi çağırmaz; `/api/sorular`, `sorular/*.json`, `index.html` BANK/EKQ, `sw.js` değişmedi. Production'da `AKE_SORU_V2` AYARLANMAZ; production D1'e 1.216 soruluk canonical göç (1.127 embedded/statik [728 + 99 + 100 + 200] + mevcut 89 D1 `ok-*`; PR 1 aracı) henüz uygulanmadı.

## Uçlar (`functions/api/soru/[[yol]].js` → `lib/soru-api.js`)

| Uç | İş |
|---|---|
| `POST /api/soru/oturum` | `{istek, mod: practice\|exam, adet, ders?, konu?, zorluk?}` → `{oturum, mod, adet, sonaErme, sorular:[{id,s,t,d,p?,q,o}], kota}`. **a/x/h/rk/json/kopya_of/kaynak yok.** |
| `POST /api/soru/cevap` | `{oturum, soru, secim 0-4}` → pratik: `{dogru, a, x}` (ilk cevapta; sonra kilitli, farklı seçim `409 cevap_kilitli`); sınav: `{kaydedildi:true}` (bitene kadar değiştirilebilir, anahtar yok). |
| `POST /api/soru/bitir` | Sahibi atomik bitirir; idempotent. Sınav: tüm sorular + `secim, a, x, dogru`; pratik: yalnız cevaplananların anahtarı. |
| `GET /api/soru/acik` | Çağıranın açık (bitmemiş, süresi dolmamış) oturumları, en yeni önce, en çok 10: `{oturumlar:[{oturum, mod, adet, cevaplanan, olusturma, sonaErme}]}`. Salt okuma. |
| `POST /api/soru/devam` | `{oturum}` → `/oturum` yanıtı (`sorular` aynı sıra, anahtarsız) + `cevaplar:[{soru, secim}]`, `simdi` (sunucu saati, ms), `olusturma` (oturum açılışı, ms; süre cihaz saatine bağlanmasın diye); **pratikte** cevaplanmış sorular için ayrıca `dogru, a, x` (öğrenci o cevabı zaten görmüştü), cevaplanmamışta anahtar YOK; sınavda yalnız seçim. Kota/oturum DEĞİŞMEZ (hak oturum açılırken ayrılmıştı; ikinci kez düşmez). Başkasının/var olmayan 404; bitti 409 `oturum_bitti`; süre doldu 410 `sure_doldu`. |
| `GET /api/soru/ozet` | Yalnız sayılar (ders/konu/zorluk); metin, şık, a/x yok. `bildirilen`: bu hesabın bildirdiği, artık kendisine gelmeyen uygun soruların ders başına sayısı. |

Sıra: **bayrak → yöntem/yol → aynı-origin (CSRF) → oturum (çerezden kid) → şema → iş.** Tüm yanıtlar `Cache-Control: private, no-store`. Bilinmeyen alan (örn. `idler`, `kid`, `oturum`/`id` ile kendi kimliğini seçme) `400`.

Hata kodları: 400 geçersiz girdi · 401 oturum yok · 402 ücretsiz hak bitti · 403 origin · 404 yok (başkasının oturumu/sorusu da 404) · 405 yöntem · 409 `cevap_kilitli`/`oturum_bitti`/`istek_cakisma` · 410 `sure_doldu` · 429 `cok_acik_oturum` · 503 `banka_yok`/`gecici`/`mesgul`.

## D1 şeması (yalnız bayrak AÇIKKEN, oturumlu ilk istekte kurulur)

- `soru_oturum (id PK, kid, mod, durum, olusturma, sona_erme, bitis, adet, kota_tur, kota_verilen, istek NOT NULL, filtre, UNIQUE(kid, istek))` + indeks `soru_oturum_kid (kid, durum, sona_erme)`.
- `soru_oturum_soru (oturum, sira, soru_id, secim, cevap_zamani, dogru, PK(oturum, sira), UNIQUE(oturum, soru_id))`.
- Seçim indeksleri (partial, `WHERE durum IN ('banka','onayli') AND kopya_of IS NULL AND govde IS NOT NULL AND a IS NOT NULL AND x IS NOT NULL`): `soru_sec_rk (rk)`, `soru_sec_s_rk (s, rk)`, `soru_sec_st_rk (s, t, rk)`. `d` için ayrı indeks eklenmedi (ölçüm gerektirmedi: ders+rk indeksi sırayı verir, `d` satırda süzülür).
- Durumlar: `acik`, `bitti`, `iptal`. `hazirlaniyor` yalnız tek işlemin (batch) içinde vardır; commit sonrası hiçbir satırda kalmaz.
- `soru_gecmis` eklenmedi (yanlış tekrar/geçmiş önceliği PR 4).

## Kota + oturum atomikliği

`kotaAl` + sonra INSERT **yoktur**. Tek `env.DB.batch()` (D1: *"Batched statements are SQL transactions … each statement … execute and commit, sequentially, non-concurrently"*; hata → tümü geri alınır). D1 batch'te sonuca göre dallanma olmadığından tüm karar SQL şartlarındadır:

1. sayaç satırı yoksa 0 ile oluştur (yalnız ücretsiz)
2. oturumu `hazirlaniyor` ekle — şartlar: `(kid,istek)` yok · açık oturum < 3 · `sayaç + hak <= limit`
3. soruları `json_each` ile ekle — şart: oturum satırı var ve soru hâlâ uygun
4. sayacı artır — şart: oturum satırı var ve `sayaç + hak <= limit`
5. doğrula+etkinleştir: soru sayısı tamam **ve** `changes() = 1` ise `acik`; değilse `durum = NULL` → NOT NULL ihlali → **tüm batch (kota dahil) geri alınır**.

Sonuç: "kota düştü, oturum yok" ya da "oturum var, kota düşmedi" kalıcı olamaz. Şart sağlanmazsa 3-5 sessiz no-op olur; çağıran nedeni okur (aynı istek → mevcut oturum; açık ≥ 3 → 429; kota yarışı → yeniden oku, sonunda 402). Aynı `kid+istek` tekrarı yeni kota harcamaz. Ücretsiz sayaç `ucretsiz_kimlik` (eski `ucretsiz` yedeği) — `lib/kota.js`'e yardımcı `kotaRezervasyonKonumu` eklendi: mevcut `kotaAl/kotaDurum` tüketim davranışını değiştirmez ve yeni kullanım ayırmaz/artırmaz; ancak mevcut `hazirla()` yolunu çağırdığı için saf okuma DEĞİLDİR (kota tablolarını `CREATE IF NOT EXISTS` ile hazırlayabilir, eski dönem kayıtlarını tembel temizleyebilir, eski kid tabanlı sayacı `ucretsiz_kimlik`'e taşıyabilir). Asıl soru oturumu kota artışı tek atomik batch içinde yapılır; `kotaAl/kotaDurum` değişmedi. Eski `/api/hesap/kota` aynı sayacı kullanır.

Doğrulama: yerel SQLite kabuğunda (iç içe geçen istekler, her noktada hata enjeksiyonu) ve **gerçek D1 uygulaması (miniflare/workerd)** üzerinde: paralel 20+20, 7 hak 10+10, paralel sınav, aynı istek 5×, NOT NULL → geri alma, `changes()` semantiği, EXPLAIN. Üretim D1 hizmetinde AYNI testin staging'de koşulması bayrağı açmadan önce önerilir.

## Seçim

`rk >= r ORDER BY rk LIMIT n` sonra gerekirse `rk < r` (sarma); `r` = kriptografik rastgele. SQL rastgele sıralama yok, banka JS'ye çekilmez, seçim sorgusu `a/x` okumaz, `SELECT json` yok. Bilinen sınırlama: aynı `r`'den başlayan iki oturum örtüşür (rk rastgele olduğundan içerik açısından yanlılık yok); tekrar önceliği PR 4.

## Süre ve sınırlar

- Oturum ömrü: practice 24 sa (bir günlük çalışma + gece), exam 6 sa (gerçek TYT/AYT ≤ 3 sa 15 dk + pay). Dolan oturum cevap kabul etmez, anahtar vermez (`410`); tembel olarak `iptal` olur.
- Tek istekte en çok practice 50 / exam 120 (kazıma/payload sınırı; ürün kotası değil). Ücretli de aynı.
- Kullanıcı başına en çok 3 açık oturum (`429`). **Risk:** arayüz oturumu `/bitir` ile kapatmazsa terk edilen oturumlar 24 sa sayılır; frontend bağlanırken oturumu bitirmeli ya da eski oturum otomatik iptal edilmeli (PR 3+).
- **TODO (ayrı PR):** kalıcı (D1) saatlik oturum-oluşturma hız sınırı; test planı `tests/soru-api-guvenlik.test.mjs` içinde `test.todo`.

## CUTOVER BLOCKER / SONRAKİ PR: yönetim soru üretim write-path'i

> **PR 3 ile giderildi (yalnız `AKE_SORU_V2=1` iken).** Ayrıntı ve cutover sırası: [`soru-bankasi-yazim.md`](soru-bankasi-yazim.md). Aşağıdaki metin PR 2 zamanındaki durumu anlatır.

`functions/api/yonetim/[[yol]].js` → `soru-uret` (KALDIRILDI — doğrudan AI üretimi yok; denetimli içe aktarma + `soru-karar` sürer). Eskiden yeni `onayli` soruları **legacy biçimde** yazar (`id, s, t, d, json, durum, tarih, karar`); `govde, a, x, h, rk, kaynak` kanonik kolonlarını **doldurmaz**. V2 uygun-soru koşulu (`durum IN ('banka','onayli') AND kopya_of IS NULL AND govde IS NOT NULL AND a IS NOT NULL AND x IS NOT NULL`) olduğundan, production göçünden SONRA üretilen yeni legacy `ok-*` soruları kanonik backfill/write-path yapılmazsa V2 havuzuna GİRMEZ. Bu PR'da yönetim kodu değiştirilmedi.

**V2 frontend cutover'ı ve `/api/sorular`'ın kapatılması öncesinde, yönetim soru üretim write-path'i kanonik kolonları (`govde, a, x, h, rk, kaynak`) atomik olarak dolduracak şekilde güncellenmek ZORUNDADIR.** Bu iş sonraki uygun PR'a blocker olarak taşınmıştır.

## `ara` filtresi (mobil Soru ara)
`POST /api/soru/oturum` gövdesine isteğe bağlı `ara` (2–60 karakter metin) eklendi: soru metni/paragraf/seçeneklerde geçen kelime. Parametreli `LIKE` (`%`, `_`, `\` etkisizleştirilir); sonuç yoksa `503 banka_yok`. Aynı `istek` kimliği + farklı filtre `409`. SQLite küçük/büyük harf eşlemesi yalnız ASCII'dir: Türkçe büyük harf (Ç, İ…) için yazıldığı gibi eşleşme yedektir.

## Deneme sonucunun Gelişim geçmişine kaydı (`POST /api/soru/ilerleme {oturum, tz}`, sınav oturumu)
- Yalnız **bitmiş** (`bitir` çağrılmış) sınav oturumu işlenir; açıksa `409 oturum_acik`. Başkasının oturumu `404`.
- Web `finishRun()` ile aynı iki sonuç: (1) her soru `stats`'a (doğru/yanlış; **boş** yalnız `topic[2]`, günlük sayaca girmez); (2) `exams` belgesine tek özet kaydı `{id:"m:<oturum>", kind:"exam", mode:"exam", src:"mobil", d, y, b, net, sections, ...}` (`qs` yok; en çok 60 kayıt).
- **Çift sayım koruması:** özet kaydı kimliği oturuma bağlıdır; stats ile `ilerleme_olay` (boşlar dahil tüm sorular) tek batch'te "stats gerçekten değişti" şartıyla yazılır; özet yazılamazsa stats'a dokunulmaz. Kısmi hata sonrası yeniden denemede özet çiftlenmez, stats bir kez işlenir. Oturumsuz çağrı (süpürme) bitmiş ama işlenmemiş denemeleri toparlar.
- Testler: `tests/mobil-deneme-gelisim.test.mjs` (gerçek sunucu kodu, node:sqlite).

## Yanlış defteri, yeniden çözme ve benzer soru

- `POST ilerleme`: uygulamada cevaplanan sorular istatistikle **aynı işlemde** hesabın `mistakes` belgesine de işlenir (`lib/yanlis-defteri.js`). Kural sitedekiyle aynıdır: yanlış ya da boş soru girer, 1/3/7 gün arayla üç doğru tekrar "öğrenildi" yapar. Deneme yalnız bitişten sonra işlenir.
- `POST oturum` → `tekrar: ["id", …]` (1–30): yalnız hesabın kendi defterindeki sorular; tek başına ve pratik modunda. Günlük hak ve "anahtar cevaptan sonra" kuralı değişmez.
- `POST oturum` → `karisik: "SAY" | "EA" | "SOZ" | "DIL" | "TYT"` (yalnız pratik, başka seçim alanıyla birlikte verilemez): karışık test. Dersleri sunucu, sitenin `mixParts` tablosuna göre dağıtır (toplam 20): önce hiç çözülmemiş, yetmezse en uzun süredir görülmeyen sorular; stok azsa başka dersle doldurulmaz. Hak kuralı öbür pratik testlerle aynıdır. **Yayın sırası: önce sunucu, sonra uygulama.** Eski sunucu bu alanı `400 bilinmeyen_alan` ile reddeder (oturum açılmaz, hak düşmez, uygulama "Sorular açılamadı" der); eski uygulama yeni sunucuyla aynen çalışır.
- `POST oturum` → `haric: ["id", …]` (1–30), `ders` ve `konu` ile: aynı konudan başka sorular. Kalmadıysa `banka_yok`.
- Defterdeki "öğrendim" işareti `PUT /api/hesap/veri/mistakes` ile koşullu (`_b`, `_h`) yazılır.
- Site yanlış defteri, deneme, profil ve plan belgelerini koşullu yazar ve çakışmada üç yönlü birleştirir (`index.html`, ALAN-SENKRON bloğu).

## Rozetler

- `POST rozet` `{tz}`: hesaptaki `stats`, `exams` ve `mistakes` belgelerinden kazanılan rozetleri hesaplar, `stats.badges` alanına ekler; dönen `{rozetler, yeni}`. Kural sitedekiyle aynıdır (`lib/rozet.js`, `tests/ortak/rozet.json`).
- İstemci rozet adı gönderemez (`400 bilinmeyen_alan`). Rozet silinmez, ilk kazanma zamanı değişmez. "Podyum" ve "Türkiye ilk 10" burada verilmez.
- Yazma okunan sürüm şartıyladır; `ilerleme` işleminden ayrıdır, hata olursa çalışma kaydı etkilenmez. Yeni tablo yoktur.
- Testler: `tests/rozet.test.mjs` (gerçek sunucu kodu, node:sqlite).
