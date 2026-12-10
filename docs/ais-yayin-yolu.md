# AI Studio soruları · yayın yolu ve geri alma (soru metni YOK)

## 1. #72'nin #71'den ayrılması
#71 (`entegrasyon/gecici-67-68-69-70`) yalnız geçici birleşik CI içindir; **birleştirilmez ve kapatılır**. Kanıt (bu oturumda üretildi):
`main` + #67 + #68 + #69 + #70 sırayla birleştirildi (çatışma yok) ve ağacı #71 ile **birebir aynı** çıktı (`git diff` boş) → #71'e özgü, kalıcı PR'larda bulunmayan değişiklik yok; entegrasyonda eklenen testler (`mat-gosterim-web` uyumu, `karantina-ayrisma-engeli`, `web-karantina-tarayici`, `mat200-kaynak-listesi`, iOS/emülatör düzeltmeleri) #67–#70 içinde duruyor.
#72'nin commit'leri bu zincirin üstüne cherry-pick edildi; sonuç ağaç #72 HEAD'iyle aynı. Prova dalı: `prova/kalici-sira-67-70-72` (PR değil, yalnız CI kanıtı).

## 2. Önerilen birleştirme sırası (karar sizin; hiçbiri otomatik yapılmaz)
1. #67 → `main` (soru sayısı seçici; tabandır: `mobil.yml` ve `emulator_kanit.sh` satırları #72'ye komşu).
2. #68 → `main` (mat-200 karantinası, D1 kaynak listesi).
3. #69 → `main` (5 çözüm düzeltmesi).
4. #70 tabanını `main`e çevir (şu an #68 dalına bağlı) → `main`.
5. #72'yi `main` üzerine al: `git rebase --onto origin/main entegrasyon/gecici-67-68-69-70 hazirlik/ais-500-aday` → taban `main` → birleştir. **Squash değil, "merge commit" ile** birleştirin (squash olursa #70/#72 dalları aynı değişikliği ikinci kez taşır ve çatışır).
6. #71'i birleştirmeden kapat, dalını sil.
Her adımdan sonra `Testler` ve `Mobil` HEAD bazında yeşil olmalı.

## 3. Production adımları (bu hazırlıktan AYRI)
| Adım | D1'e yazar mı | Web'i değiştirir mi | Mobil sürüm ister mi |
|---|---|---|---|
| PR'ları `main`e birleştirme + Pages dağıtımı | hayır | **evet** (statik havuz 37 soru artar; seçici/karantina de canlıya çıkar) | hayır |
| Migrasyon 0004 + `soru-migrate uygula` (`ake-ais-01`) | **evet** (yalnız `kaynak='ake-ais-01'` yeni satırlar) | hayır | hayır |
| `AKE_SORU_V2` bayrağı | hayır | mobil API'yi açar | mağaza sürümü ayrı |
| Mağaza (Play/TestFlight) sürümü | hayır | hayır | **evet** |

## 4. Geri alma
* Web: `sorular/liste.json`'dan `ake-ais-01.json` (ve varsa `ake-ais-02.json`) satırı + `BEKLENEN` girdisi çıkar, dağıt. Açık sekme/çevrimdışı önbellek yenilenene kadar eski listeyi gösterebilir; başlamış testler korunur.
* D1: göçten önce `soru` tablosu yedeklenir; geri alma = `kaynak IN ('ake-ais-01','ake-ais-02')` satırlarını silmek (V2 açılmadan önce bu satırlara bağlı oturum yoktur). V2 açıldıktan sonra silme yerine karantina listesine alınır.
* Eğitmen kabulü (`ake-ais-02`) yalnız `karar-uygula.mjs` ile, açık imzalı karar paketiyle eklenir; hata varsa paket hiçbir dosyayı değiştirmez.
