# Yayın adayı 2027-01 · entegrasyon kanıtı (2026-12-21)

Dal: `yayin-adayi/2027-01` (taslak PR #87, taban `main` = f390054). Tek commit; ağaç, #84 ucu `2ba02a3` ile **birebir aynı** (`git rev-parse HEAD^{tree}` eşit). Main birleştirmesi onay bekler.

## Kayıpsızlık kanıtı
- Main'e göre 222 dosya: 168 eklenen, 54 değişen, **0 silinen**. Main'deki hiçbir dosya kaybolmadı.
- 54 değişen dosyanın sunucu/güvenlik olanları tek tek okundu; hepsi sıkılaştırma ya da ek: `sorular/` klasörü web'den kapatıldı (cevap anahtarı), sw.js `ake-s3` (eski cevaplı önbellekler silinir), istemci saati sürüm sınırı (hesap verisi 409'a kilitlenmesin), karantina listeleri, CI `concurrency` + karantina engeli işi, göç aracı playwright'sız.
- Main'in kendi test dosyalarından değişmiş olanlar (soru-api, soru-yaz, soru-yaz-kapali, yol-koruma; 42 test) aday ağacına karşı koşuldu: 33 geçti, 9 kırmızı. Kırmızıların hepsi bilinçli davranış değişikliği: eğitmen onay kapısı (`banka` satırı artık sunulmaz), `/sorular/` artık korunur, yeni `web-bitir` ucu, sayı beklentileri. Hiçbiri güvenlik gerilemesi değil.
- Aday ağacında tam Node paketi: 805 test, 804 geçti, 0 hata, 1 todo.

## Açık PR sınıflandırması (44 açık; aday üstünde `git merge-tree` + dosya karşılaştırması)
- **Yığın zinciri (rotasi tabanlı), aday içinde:** #74, #77, #84 (+ #73, #75 üst/yan dallar). Birleştirilmez; içerikleri adaydadır. Kapatma kararı sende.
- **Aday içeriği zaten var (eklenen dosyaların tamamı adayda):** #71, #68, #67, #69 (temiz), #59, #53, #49, #43, #41 (düzeltme farklı biçimde var), #40 (yalnız test). Kapatılabilir/arşivlenebilir; kapatma = senin kararın.
- **Aday dışı içerik, yeni özellik/içerik (Ocak'a alınmaz):** #86 (web anahtarsız merkezi akış), #85 (merkezi havuz sürüm defteri) — yeni mimari; #47, #48, #45 (soru fabrikası inceleme içeriği/pilot; temiz birleşir ama onaysız içerik), #33 (fabrika robotu), #10, #1 (eski dosya yüklemesi).
- **Eski yığın zincirleri (tabanı main dışı):** #56–#58, #60–#65, #62, #44, #46, #70, #72, #76, #78–#83: ara dallara bağlı; içerikleri #59/#66 ve rotasi zincirinde. Tek tek birleştirilmez.
- Not: #59'un tek eksik dosyası `docs/mat-200-sinav-etiket.md` (belge).
