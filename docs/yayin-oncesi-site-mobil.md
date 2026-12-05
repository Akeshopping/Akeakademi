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

## Yapılmayanlar
Production dağıtımı, main birleştirmesi, canlı D1 yazımı, mağaza satışını açma YAPILMADI. Gerçek cihaz (Android/iPhone) ve mağaza (Play/App Store) testleri bu dalda yapılmadı.
