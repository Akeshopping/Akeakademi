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
- **AI kartı**: web sonuç ekranında var (`aiOn()` paket denetimi); Flutter Deneme sonucunda YOK. Eşdeğer erişim SAĞLANMADI; envanterde açık fark olarak durur. Bu yüzden 'tam platform eşliği' denmez.
- **Kayıt zamanı farkı**: web yazmayı bitirmeye bırakır (`web-cevap` kuyruğu, ilk cevap kazanır); Flutter her seçimde yazar (son cevap kazanır). Bu PR değiştirmez.
