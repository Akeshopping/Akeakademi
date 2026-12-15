# Banka/arama: web ve mobil aynı sonucu göstermesi için veri/API tasarımı (TASLAK, uygulanmadı)

Ölçüm tarihi 2026-12-15. D1'e yalnız SELECT atıldı (kimlik ve sayı; soru metni, cevap ve çözüm alınmadı veya yazılmadı).

## Bugünkü fark (kimlik düzeyi, DÜZELTİLDİ)

Önceki sürümdeki "web 728, sunucuda 603 fazla soru" tablosu YANLIŞTI: ölçüm `/sorular/liste.json` boş verilerek yapılmış, yalnız ilk yüklemedeki 728 soru sayılmıştı. Gerçek web havuzu `fabrikaYukle()` tamamlandıktan sonra ölçüldü (Chromium, depodaki gerçek `index.html` ve `sorular/*.json`).

Web havuzu aşamaları: ilk yükleme `BANK` 728 → `fabrikaYukle()` sonrası `BANK` 1531 (r01 99, pilot-100 100, ake-yks-02-200 200, ake-mat-200 200, ake-ais-01 37, ake-ais-03 167 eklendi; hiçbiri reddedilmedi) → karantina 20 (hepsi `AKE-MAT-200-YKS-*`, ake-mat-200.json içinde) düşünce `allQ()` = 1511. Ek soru (`EKQ`) 0 (taze tarayıcı; `/api/sorular` yanıtına bağlı), yapay zekâ sorusu 0, yinelenen kimlik 0, içerik çatışması 0.

Preview test D1 (`akeakademi-preview-test`) uygun küme (`durum IN (banka, onayli)`, `kopya_of` boş, `govde/a/x` dolu) 1331 soru. Kimlik kimlik karşılaştırma (D1 içinde küme farkı, sayı/uzunluk özeti DEĞİL):
- Yalnız webde: 180 kimlik, `AKE-MAT-200-TYT-001` … `-180`. Preview D1'de bu önekli hiç satır yok (hiçbir durumda).
- Yalnız sunucuda: 0.
- Sunucu kümesi web kümesinin alt kümesidir (1331 ⊂ 1511).

Bu karşılaştırma hesaba bağlı süzgeçleri (bildirilen sorular, günlük hak) içermez; "uygun küme"yi ölçer. Production D1 ölçüme KARIŞTIRILMADI; orada V2 kapalı ve ayrı bir durum var (aşağıda).

## Kuraldan gelen fark (kapatıldı)

Aynı 728 satırda (ilk yükleme havuzu; fabrika dosyaları dahil değil) 409 sorguda web ve sunucu 69 kez farklı kimlik döndürüyordu (162 yalnız-web, 3273 yalnız-sunucu eşleşme). Sebep: sunucu SQLite `LOWER` yalnız ASCII'yi küçültüyor, web `toLocaleLowerCase("tr")` kullanıyordu. Örnekler: `ilk`→web 66, sunucu 46; `ILK`→web 0, sunucu 46; `istanbul`→web 3, sunucu 0; `ışık`→4/3; `çember`→2/1. Ortak katlama kuralıyla aynı 409 sorguda fark 0.

## Eşitlik için gereken veri/API değişikliği (öneri, ayrı onay ister)

0. Not: web ile sunucu arasındaki tek veri farkı bugün 180 `AKE-MAT-200-TYT-*` sorusudur (webde var, Preview sunucuda yok). Bu, sunucu bankasına alınmaları veya webden çıkarılmaları ve eğitmen kararı gerektirir; arama tasarımıyla çözülmez.
1. Seçenek A (önerilen): girişli ve V2 açık hesapta web de aramayı sunucuda yapar. Yeni salt-okur uç `POST /api/soru/ara-liste` yalnız `{id, ders, konu, zorluk}` döndürür (metin, cevap, çözüm YOK). Web listede metin yerine konu/zorluk satırı gösterir, soruyu açmak mevcut oturum yoluyla (hak ayrılarak) olur. Böylece ücretsiz hesapta içerik sızmaz. Aynı hesap ve aynı süzgeç için iki platform aynı kimlikleri görür.
2. Seçenek B: sunucuya yalnız-web 180 soruyu eklemek ya da webden çıkarmak veri kararıdır; arama için değil içerik için ayrı onay ister. (Önceki "603 soruyu web paketine ekle" seçeneği geçersizdir.) Önerilmeyen yol: web paketine sunucu içeriği eklemek: ücretsiz hak ve cevap anahtarı korumasını (sunucu oturumu) atlatır, ayrıca eğitmen onayı olmayan soruları herkese açar.
3. Veri önkoşulu: Production'da `govde/a/x` ve `kopya_of` göçü tamamlanmadan sunucu havuzu 77 soru kalır; göç ve V2 açılışı ayrı onay gerektirir.
4. O zamana kadar arayüz iki ayrı etiketli sayı gösterir ve "aynı" iddiasında bulunmaz.

Platform eşliği TAMAM DEĞİLDİR.

## Production (Preview'dan AYRI; karıştırılmadı)

Production D1 yalnız SELECT ile okundu: 166 `onayli` satır, hepsi yerel biçimli kimlik; yalnız 77'sinde `govde/a/x` dolu (uygun küme 77). V2 kapalı: `/api/soru/*` 404 döner. Bu sayı yukarıdaki Preview ölçümüyle (1331) kıyaslanmaz ve kimlik kimlik web ile karşılaştırılmadı. V2 kapalıyken web yerel davranışını aynen korur; bu taslak Production'da web soru erişimini daraltmaz.

## `ara-liste` yalnız metadata döndürmek yeterli mi?

Bugün evet, çünkü sunucu ⊂ web: sunucunun döndürdüğü her kimlik webin yerel havuzunda vardır, web kimliği yerel metne eşler. Açık kalan durumlar:
- Webde yerel metni olmayan kimlik (gelecekte sunucuya eklenen soru): web yalnız `ders · konu · zorluk` satırı gösterir. Metin ancak oturum yoluyla (cevap anahtarı olmadan) gelir.
- Güvenli test başlatma: seçilen kimlikler `web-calisma` ile gönderilir. Mevcut risk: sunucu UYGUN dışı kimlikleri listeden düşürür ama hakkı yine ayırır. `ara-liste` kimlikleri zaten UYGUN kümeden geldiği için bu riski doğurmaz; yine de `web-calisma`daki hak ayırma sırası ayrıca ele alınmalıdır (bu dilimde DEĞİŞTİRİLMEDİ).
- Kota: `ara-liste` hak ayırmaz, giriş ister, sayfa boyutu sınırlı ve hız sınırlı olmalıdır. Hak yalnız test başlarken ayrılır.
- Karantina: sunucu UYGUN kümesi karantinayı dışlar; webde karantina istemci süzgeci olarak kalır (20 kimlik).
- V2 kapalıysa (404) web yerel aramaya döner.

## Ürün kararı: `ısı` ile `isi` aynı sayılsın mı?

Ortak kural İ/I/ı→i, Ç→c, Ğ→g, Ö→o, Ş→s, Ü→u katlar. Böylece web ve sunucu aynı kimlikleri verir (403 sorguda fark 0; eski kuralda 94 sorguda fark vardı). Ödünleşim, 1511'lik web havuzunda (katlamadan önce katı Türkçe sayım → katlanmış sayım):

| Arama | Katı Türkçe | Katlanmış |
|---|---|---|
| ısı | 179 | 839 |
| ılık | 29 | 48 |
| çok | 37 | 45 |
| için | 160 | 161 |
| şu | 79 | 364 |
| üç | 157 | 286 |
| öz | 159 | 290 |

Katlama: hatalı klavyeyle (ı/i, ç/c yazamayan telefon) bulmayı kolaylaştırır; ama farklı sözcükleri birleştirir (ısı/isi/hangisi) ve kesinliği düşürür. Katı Türkçe alternatifi iki tarafta da önceden küçültülmüş bir sütun ister (göç, ayrı onay). Karar sizindir; bu dilim katlamayı uygular.

## Girişli Preview doğrulaması (yalnız Preview, sentetik hesap)

`POST /api/soru/ara-ozet`, sentetik Bearer ile: anonim 401; boş ve 1 karakter 400 (`ara 2-60 karakter olmalı`); bozuk JSON 400; `ısı`, `isi`, `ISI` hepsi eşleşen 748 (sunucu havuzu 1331); olmayan sözcük ve `%%%` 0; yanıtta kimlik, metin, cevap yok (`havuz: "sunucu"`). D1 sayımı başlangıç = son (kullanıcı 9, oturum 37, soru_oturum 31, soru_oturum_soru 195, ucretsiz 0, ucretsiz_kimlik 1); sentetik kullanıcı ve oturum satırı hedefli silindi. V2-kapalı 404 Preview'da denenemez (Preview'da V2 açık). Gerçek hesap e-posta kodu gerekmedi/istenmedi. Not: `ders` alanıyla `çember` 0 döndü (ders kodu biçimi `mat`, filtre ayrıca incelenmeli; bu ölçüm filtreyi kanıtlamaz).
