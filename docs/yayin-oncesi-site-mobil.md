# Yayın öncesi birleşik dal: `yayin-oncesi-site-mobil` (taslak PR, main hedefli)

Bu dal `main` (`effbb7c`) üzerine şunları tek seferde alır; hiçbir değişiklik iki kez alınmaz.

| Kaynak | Baş | Not |
|---|---|---|
| PR #43 `mobil/ake-ilk-surum` | `92bd662` | #44'ün tabanı; main'de YOK. #46 dalı içerdiği için ayrıca alınmadı |
| PR #44 `mobil/magaza-sandbox` | `ff6ff60` | #43 üstüne; #46 dalı içerir |
| PR #46 `ozellik/net-kurtarma` | `ecd7c24` | tek birleştirme (#43+#44+#46 = 128 commit) |
| PR #49 `duzelt/site-denetim-1` | `5226dba` | ikinci birleştirme |

## Çakışma kararları
- `functions/api/yonetim/[[yol]].js`: main'in **fabrika yayım yolu** (fabrika-*, #50/#52) aynen korundu; PR #46'nın `soru-uret` kaldırması uygulandı. **Karar gerektirir:** main'de `soru-uret` hâlâ vardı (yalnız 'taslak' yazıyordu); #46 doğrudan AI üretimini kodla kaldırıyor. Kaldırma tercih edildi (#46'nın bilinçli kararı); taslak kaynağı artık kanonik yazıcı + denetim kuyruğu. İstenirse `soru-uret` main sürümüyle geri alınabilir.
- `tests/soru-yaz*.test.mjs`, `tests/fabrika-yayim-kapisi*.test.mjs`: `soru-uret` yerine `soruYazKanonik` (varsayılan 'taslak') + `taslagiKuyrugaAl`; V2 kapalıyken `soru-uret` 404.
- `functions/api/hesap/[[yol]].js` `sil`: bkz. aşağıdaki bölüm.
- `index.html`: eşitleme durumları `dolu` (#44/#46) ve `kilit` (#49) birleştirildi.

## Hesap silme (tek D1 batch)
push, mobil soru oturumları (`soru_oturum_soru`, `soru_oturum`), `ilerleme_olay`, `premium_rota`, `net_kurtarma_neden/gorev`, `soru_rapor`, `magaza_islem` (kid='silindi'; abonelik mağazadan iptal edilmelidir), sosyal veriler ve ana hesap kayıtları **aynı** `env.DB.batch` içindedir. Tablo yoksa (`sqlite_master`) atlanır; var olan tablonun silmesi başarısız olursa 500 döner ve hesap/oturum/veriler kalır. Eski "tek tek sil, hatayı yut" davranışı kaldırıldı. `kotaTemizle(env, true)` batch'ten sonra, yalnız GEÇMİŞ dönem takma adlı kota satırlarını siler (bu sürümde de böyle; başka hesabın güncel kotasına dokunmaz).

## Birleşme sırasında bulunan ve düzeltilen kusur
Web stats senkronu (olay tabanlı, `S.sb=1`) ile #49'un eski sürüm ilerlemesini içe alma akışı birleşince, içe alınan eski sayaçlar (`ans`, `topic`, `daily`…) ilk senkronda **kayboluyordu** (yalnız uzak belge + bekleyen olaylar birleşiyordu). `eskiVeriOnayla` artık `stats` alanı içe alındığında `sb=0` yapar; ilk senkron `statsMaks` ile uzak ve yerel sayaçları büyüğünün altına düşmeden birleştirir. Kanıt: `tests/hesap-eski-surum-gecis.mjs` 7 ve `tests/hesap-ice-alma-hatasi.mjs` 7 birleşimde kırmızıydı, düzeltmeden sonra yeşil.

## Mobil CI Preview adresi
`.github/workflows/mobil.yml` artık eski `ozellik-net-kurtarma` adresini değil, bu dalın Preview adresini (`https://yayin-oncesi-site-mobil.akeakademi.pages.dev`) APK/AAB/iOS derlemelerine gömer. Derleme kaydı gömülü adresi listeler; eski adres APK'de bulunursa iş başarısız olur. Android işi, Preview'ın gerçekten dağıtıldığını (oturumsuz `/api/hesap/ben` → 401) doğrulamadan derlemez. Preview'ın `DB` bağlaması Cloudflare Pages ayarında `akeakademi-preview-test`'tir (Production: `akeakademi-db`).

## Web cevabı → sunucu kaydı (Premium rota/analiz tutarlılığı)
**Bulgu (Preview, sentetik hesap):** web'de çözülen soru yalnız `veri/stats` olayı olarak kaydoluyordu; Premium rota/analiz ise `soru_oturum`/`soru_oturum_soru` okur. Sonuç: webde bir soru çözüldü, Premium analiz `cevap: 0` gördü.
**Çözüm:** `POST /api/soru/web-cevap` (`lib/soru-api.js`). İstemci yalnız `{soru, secim, ts}` gönderir; doğruluğu sunucu kendi bankasından hesaplar (doğruluk/sayaç alanı reddedilir). Bankada olmayan kimlik (istemcide üretilen soru) hata değil, `atlanan` sayılır. Aynı çalışmada aynı soru bir kez yazılır (UNIQUE), tekrar gönderim ve farklı şık sayıyı değiştirmez. Kotaya ve hesap stats'ına dokunmaz (web kendi olayını yazdı; `ilerleme_olay` işlendi diye bırakılır, mobil `/ilerleme` çift saymaz). `AKE_SORU_V2` kapalıyken 404.
**İstemci (`index.html`):** `ake.wq` kuyruğu (stats olay listesinden ayrı). Her kayıt hesaba bağlıdır; başka hesabın oturumunda gönderilmez, hesap silinince silinir. Çevrimdışıyken kalır, `online`/görünür olma/hesap doğrulama sonrası gider. 404, 400/409 yanıtında kuyruk boşalır; 401/5xx'te cevap korunur.
**Sınır:** web "deneme" modundaki cevaplar da `practice` türünde yazılır; deneme analizi (bölümlü) yalnız sunucu oturumlu denemelerden gelir. Web'in kendi canlı deneme soruları bankada yoksa atlanır. Testler: `tests/web-cevap.test.mjs` (Node, gerçek SQLite), `tests/web-cevap-kuyruk.mjs` (Chromium).

## Ücretsiz test hakkı: rezervasyon
Hak, test BAŞLARKEN soru sayısı kadar ayrılır (web `/api/hesap/kota`, mobil sunucu oturumu); çözülmeyen kısım geri verilmez. Preview'da 10 soruluk testten bir soru çözülüp bırakılınca kalan 20 → 10, aynı testi yeniden açınca 0 olur (`tests/web-cevap.test.mjs` test 8 bunu belgeler). Bu kasıtlı rezervasyondur; kural değişmedi. Düzeltilen: web artık başlamadan "Bu test N soru hakkı ayırır, bugün kalan M, geri verilmez, 'Kaydet ve çık' ile yeni hak düşmeden devam edebilirsin" bildirimini gösterir; hak yalnız "Başla" ile düşer (`tests/kota-rezervasyon-bildirim.mjs`). **Mobil uygulamada bu bildirim henüz YOK** (Flutter başlatma ekranı; yerelde derlenemedi, ayrı değişiklik).

## Preview doğrulamasının kanıt sınırı (2026-12-05)
Doğrulanan, test D1 (`akeakademi-preview-test`) üzerinde, sentetik kimlik `ude65dfe0092716733b77` (`alikaaneren13+zz-p49-3@gmail.com`): bu kimliğe/hesaba bağlı satırlar (`kullanici`, `giris`, `oturum`, `veri`, `xp`, `net_kurtarma_gorev`) silindi; testin eklediği `kod` satırı (`zz-p49-sentetik-3`) hedefli silindi; kullanıcı/oturum/giriş/veri/xp/kod/push sayımları başlangıca döndü.
**"Kalıntısız" denemez:** `ucretsiz_kimlik` genel kota tablosudur, anahtarı e-postadan HMAC ile türetilir. Başlangıçta satırın kimliği bilinmediğinden bu testin ürettiği satır ile önceden var olan satır AYIRT EDİLEMEDİ. Test sonunda tabloda dönemi bugün olan 1 satır (adet 10) kaldı; başlangıçta da 1 satır vardı. Bu satıra dokunulmadı ve genel kota satırları toplu silinmedi. Ayrıca hesap silme `kotaTemizle` ile geçmiş dönem satırlarını siler; bugünkü satır silinmez. Bu nedenle kanıtlı olan yalnız "hesapla ilişkili satırlar silindi"dir.
Başlangıç sayımları 12-02'deki kayıtlardan yüksekti (oturum 31→33, xp 1→2, soru_oturum 18→20); fark açıklanamadı. Test D1'inde `magaza_islem` tablosu yok: mağaza doğrulama ucu ve silmedeki `magaza_islem` adımı gerçek ortamda denenmedi (yalnız Node testleri).

## Yapılmayanlar
Production dağıtımı, main birleştirmesi, canlı D1 yazımı, mağaza satışını açma YAPILMADI. Gerçek cihaz (Android/iPhone) ve mağaza (Play/App Store) testleri bu dalda yapılmadı.
