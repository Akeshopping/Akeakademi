# Deneme — kayıt zamanı olay tablosu ve veri sözleşmesi değişikliği

Durum: taslak (PR #75, base `tasarim/ake-rotasi-deneme`). Hiçbir şey Production'a, D1'e veya mağazaya uygulanmadı; D1 migration GEREKMİYOR.

## 1. Olay tablosu: hangi eylem sunucuya ne zaman yazar?

| Olay | Web (çalışma kaydı + cevap kuyruğu) | Flutter (sunucu oturumu) |
|---|---|---|
| Deneme başlatma | `POST /api/soru/web-calisma` (ücretsizde hak AYNI işlemde ayrılır; Premium'da kayıt ilk cevapta tembel açılır) | `POST /api/soru/oturum` (hak ayrılır; aynı `istek` kimliği = aynı oturum, çift hak yok) |
| Şık seçme | Yalnız cihazda (`RUN.ans`, localStorage). Sunucuya YAZILMAZ | Hemen `POST /api/soru/cevap {oturum, soru, secim}`; başarılıysa arayüzde "cevaplandı" |
| Şık değiştirme | Yalnız cihazda | Hemen `POST /cevap` (sınavda sunucu üzerine yazar) |
| Cevabı silme | Yalnız cihazda (`clearAns`) | Bu dilimden ÖNCE yoktu. Bu dilimle: `POST /cevap {secim:null}` (sözleşme değişikliği, §2) |
| Sonra bak (işaret) | Yalnız cihazda (`RUN.flag`); sunucuda alan YOK | Bu dilimle: yalnız cihazda (hesap + oturum anahtarlı); sunucuya gönderilmez |
| Manuel bitirme | `finishRun`: her cevaplanan soru için yerel kuyruğa; ~1,2 sn sonra `POST /api/soru/web-cevap` (50'şer parti, çevrimdışıysa bekler) | `POST /api/soru/bitir`; sunucu puanlar |
| Süre dolması | `finishRun(auto)` — manuel bitirmeyle aynı yol | `_bitir(sureDoldu: true)` — manuel bitirmeyle aynı `POST /bitir` |
| Boş soru | Sunucuya gönderilmez | Sunucuda `secim` NULL |
| Tekrar gönderim | `web-cevap`: yalnız `secim IS NULL` satırı yazılır; tekrar çift saymaz (`tekrar` sayacı) | `cevap` aynı değeri tekrar yazar (idempotent); `bitir` ikinci kez aynı sonucu döner |

Önemli fark: web cevapları bitirmede toplu yazar (ilk cevap kazanır), Flutter her seçimde yazar (son seçim kazanır). Bu dilim bu farkı DEĞİŞTİRMEZ; puanlama, kota ve süre kuralları aynı.

**Sonuçları (çevrimdışı kalma ve yarım oturum):**
| Durum | Web | Flutter |
|---|---|---|
| Deneme sırasında bağlantı kesilir | Hiçbir şey kaybolmaz: cevaplar cihazdadır (`ake.run`); bitirmede kuyruk bağlantı gelince gönderilir. Sunucu bitişe kadar hiçbir cevabı görmez. | Her seçim ayrı istektir: bağlantı yokken seçim sunucuya YAZILMAZ ve arayüz "cevaplandı" göstermez (başarısızsa bildirim); kullanıcı yeniden seçmek zorundadır. Önceki başarılı seçimler sunucuda durur. |
| Uygulama/sekme kapanır, oturum yarım kalır | Aynı cihazda "Devam et": cevaplar ve işaretler yerelden gelir. Başka cihazda devam EDİLEMEZ (sunucuda cevap yok). | `/devam` ile sunucudaki cevaplar ve kalan süre gelir; başka cihazda da devam edilir, ama "Sonra bak" işaretleri gelmez (yalnız bu cihazda). |
| Cihaz çalınır/bozulur, yerel veri gider | Bitirilmemiş denemenin cevapları KAYBOLUR. | Sunucudaki cevaplar korunur. |
| Süre cihaz kapalıyken dolar | Yerel başlangıç/süre kaydından hesaplanır; açılışta davranış kodda doğrulanmadı (bu PR'da test edilmedi). | Sunucu süreyi tutar (`sure_dk` yoksa varsayılan); süre dolmuş oturumda `/cevap` 410 döner. `/devam`'ın süresi dolmuş oturumu otomatik bitirip bitirmediği bu PR'da test edilmedi. |
| İki cihazdan aynı hesap | Sunucu yalnız bitişte görür; ilk gönderilen cevap kazanır. | Son yazılan seçim kazanır; iki cihaz aynı oturumu aynı anda değiştirirse sonuç yazma sırasına bağlıdır. |

## 2. Sözleşme değişikliği (tasarım düzeltmesinden ayrı commit)

`POST /api/soru/cevap` — `secim` alanı SINAV (`mod:"exam"`) oturumunda `null` olabilir: cevabı siler (soru boş sayılır).
- Ek ve geriye uyumludur: eski istemciler `secim: 0..4` göndermeye devam eder; yanıt aynı (`{kaydedildi:true}`).
- Pratik oturumda `null` → `400 secim_silinemez` (pratikte cevap kilitli kalır; kural değişmedi).
- Bitmiş/süresi dolmuş oturumda → mevcut `409 oturum_bitti` / `410` yolları.
- Tekrar silme idempotent (200). Silinen soru yeniden cevaplanabilir. `devam` yanıtında silinen cevap dönmez.
- Şema değişmez: `soru_oturum_soru.secim` zaten NULL'a izin verir. D1'e yazma/migration yok.
- Dağıtım sırası: önce sunucu (Pages), sonra istemci. Eski sunucuya `null` giden yeni istemci `400` alır; arayüz "Cevap silinemedi" gösterir ve cevabı olduğu gibi bırakır.

## 3. Net Kurtarma / AI kartı (eşdeğerlik durumu)
- **Net Kurtarma**: web sonuç ekranında var; Flutter'da ayrı ekranın yanında artık Deneme sonucunda da `NetKurtarmaKarti` gösterilir (aynı `/api/soru/net-kurtarma?oturum=`; paket denetimini sunucu uygular, istemci yalnız yanıtı gösterir). Eşdeğer erişim: SAĞLANDI (widget testi ve CI; gerçek cihaz yok).
- **AI kartı ("AI değerlendirmesi")**: web sonuç ekranında var (`aiOn()`: web'de hesap paketi/kodu açıksa); Flutter Deneme sonucunda YOK. İNCELEME: Flutter'ın zaten bir AI yolu var (`Api.aiSor` → `POST /api/ai`, sunucu hesabı, paketi ve aylık mesaj kotasını denetler; JSON modu, akış yok), yani çalışır bir karşılık TEKNİK OLARAK mümkün: sonuçtan ders netleri + yanlış konular promptu kurulur, yalnız kullanıcı düğmeye basınca gönderilir, paket yoksa `ai.dart`'taki kapı gösterilir. Bu dilimde YAPILMADI (mesaj kotası harcar; ayrı karar ve ayrı test ister). Bu yüzden 'tam platform eşliği' DENMEZ; envanterde açık fark.
- **Kayıt zamanı farkı**: yukarıdaki §1 sonuç tablosu. Bu PR değiştirmez.
- **"Sonra bak" işaretleri**: web ve Flutter'da YALNIZ bu cihazda (hesap + oturum anahtarlı). Arayüzde açık yazılıdır ("bu cihazda"). Başka cihazla eşitlenmez; uygulama böyle bir izlenim vermez.

## 4. Çapraz cihaz işaret eşitleme (ayrı veri tasarımı; YAPILMADI)
İstenirse: `soru_oturum_soru`'ya `isaret INTEGER` sütunu (migration, boş/0 varsayılan) + `POST /api/soru/isaret {oturum, soru, isaret}` + `/devam` yanıtında `isaretler`; web için bitiş öncesi de sunucu oturumu gerekir (şu an web çalışmayı bitişte yazar, yani önce web'in yazma zamanı kararı verilmeli). Etki: yeni D1 migration, yeni uç, web+Flutter istemci değişikliği, gizlilik/silme kuralları. Bu PR'ın kapsamı dışında.

## 5. Sıralı yayın ve geri dönüş planı (YALNIZ plan; hiçbir adım uygulanmadı)
Bağımlılık zinciri (GitHub taban dalları): `main` ← #67, #68, #69; #68 ← #70; #71 yalnız geçici entegrasyon (birleştirilmeyecek); #71 ← #72; #72 ← #73; #73 ← #74; #74 ← #75. Yani #73–#75'i birleştirmek tek başına YETMEZ: #72'nin AI Studio soru kümesi, #67–#70'in soru sayısı/karantina/göç kaynakları ve #69'un yama aracı zincirin altındadır.
1. Eğitmen kararları (255 aday soru; onay şu an 0) ve içerik incelemesi — kod yayınından bağımsız ama V2 açılışının önkoşulu.
2. Alt zincir: #67 #68 #69 → #70 → #72 (her biri kendi CI'ı yeşil + sırayla açık onay). `main`'e her birleşmede Pages Production dağıtımı olur; bunlardan hiçbiri D1'e yazmaz.
3. #73 → #74 → #75 (tasarım + Deneme + Flutter eşliği). #75 sunucu kodu (`secim:null`) eski istemciyle uyumludur (geri uyumlu).
4. Preview doğrulaması (tamamlandı: `akeakademi-preview-test`, sentetik hesap, temizlendi). Production dağıtımı sonrası aynı akışın Production'da salt-okunur/sentetik olmayan bir kısa kontrolü ayrıca onay ister.
5. D1: oturum tabloları `lib/soru-api.js` içinde `CREATE TABLE IF NOT EXISTS` ile tembel oluşur (Production'da bugün yok; ilk kullanımda oluşur). `migrations/0004_soru_oturum_sure.sql` (sure_dk) kod sütunsuz da çalıştığı için sıra serbest; Production'a uygulanması açık onay ister. Göç (soru havuzu) ayrı onaylı adım.
6. `AKE_SORU_V2` bayrağı: yalnız 1–5 tamam, eğitmen onayı alınmış ve mobil sürüm hazırken; mobil bugün V2 kapalıyken 0 soru görür.
7. Mobil: Android/iOS sürümleri mağazaya ANCAK sunucu (adım 3) Production'dayken ve iOS aralıklı taşma riski (§6) kapanınca; mağaza yüklemesi ayrı onay.
Geri dönüş: (a) web/sunucu: Cloudflare Pages önceki dağıtıma geri al — `secim:null` geri uyumlu olduğundan veri uyumsuzluğu yok; eski sunucuda yeni istemci "Cevap silinemedi" gösterir, cevap korunur (Preview'da gerçek sunucuda doğrulandı). (b) V2: bayrağı kapat, mobil 0 soruya döner, web etkilenmez. (c) D1: `0004` yalnız boş sütun ekler, geri alınmasına gerek yok (kod sütunsuz da çalışır). (d) Mağaza: yayını durdur / önceki sürüme dön.

## 6. Açık risk: aralıklı iOS simülatörü taşması
Görülen: 142 px (9d1a772, hesap-sil onayı; gerçek hata, düzeltildi), 182 px (622cd77, aynı ekran, yeni düzenle), 134 px (5c307a3, AI sohbet "51-ai-sohbet-acik"). Sonraki yeşil koşular kök nedeni açıklamaz. Widget düzeyindeki yeniden üretim testleri (`hesap_sil_tasma_test`, `hesap_sil_gecis_test`, `ai_klavye_tasma_test`; klavye 0→336 aşamalı, 402×874, yazı ×1/×1.3/×2, açık/koyu) KAYNAĞI ÜRETEMEDİ. Entegrasyon testine tam hata metni + ekran/yazı ölçeği/klavye/güvenli alan tanı çıktısı (`TASMA_TANI`) eklendi; bir sonraki kırmızı koşu kaynağı gösterecek. Üç olayın ortak noktası metin kutusu odağı (ekran klavyesi); bu bir HİPOTEZDİR, kanıtlanmadı. "Dalgalanma çözüldü" denmez; yayın öncesi AÇIK RİSK.
