# AI Studio soruları · yayın yolu, geri alma ve runbook (soru metni YOK)

## 0. Durum özeti (2026-12-11)
* 460 aday = **204 teknik kabul** (37 `ake-ais-01` + 167 `ake-ais-03`; Preview D1'de 204'ünün tamamı var: ilk 37 + 167 (11 Aralık, yalnız bu 167 kimlik yazıldı); Production D1'de 0) + **256 aday** (255 eğitmen/inceleme bekliyor + 1 reddedilen tekrar).
* "Teknik kabul" = anahtar görülmeden yapılan bağımsız çözümün anahtarla aynı çıkması. **Eğitmen onayı DEĞİLDİR.** Eğitmen onayı sayısı: 0 (`kabul-egitmen.json` boş).
* Hiçbir PR `main`e birleştirilmedi; Production D1 değişmedi; V2 bayrağı ve mağaza değişmedi.

## 1. Yerel prova ile GitHub'daki gerçek durum
* **#67–#70 `main` üzerinde yalnız YEREL PROVA olarak birleştirildi** (`/tmp/w-prova`, dal `prova/kalici-sira-67-70-72`). Bu birleştirme GitHub'da yoktur; `origin/main` hâlâ `f390054`. Dört PR da GitHub'da **açık taslak (draft)** durumdadır.
* #71 (`entegrasyon/gecici-67-68-69-70`) yalnız geçici birleşik CI içindir. **Yayın zincirinde YOKTUR**; birleştirilmez, kapatılır. Kanıt: `main`+#67+#68+#69+#70 sırayla birleştirilince ağaç #71 ile birebir aynı (`git diff` boş) → #71'e özgü kalıcı olmayan değişiklik yok.
* #72 (`hazirlik/ais-500-aday`) şu an #71 dalının üstünde taslak; yayın için #67–#70 `main`e girdikten sonra `main`e taşınacak (bkz. 3).

## 2. GitHub'ın izin verdiği birleştirme yöntemi (kontrol edildi)
`gh api repos/Akeshopping/Akeakademi` → `allow_merge_commit=true, allow_squash_merge=true, allow_rebase_merge=true`. **Ancak** `main-koruma` ruleset'inde `required_linear_history` aktiftir; bu yüzden **merge commit (iki ebeveynli) reddedilir** (önceki #66'daki ret bunun sonucudur). Geçerli yollar: **squash** veya **rebase**. Bu belge squash'ı varsayar (en kötü durum; rebase-merge'de commit kimlikleri değişir ama aynı adımlar uygulanır).

## 3. Squash'a göre birleştirme ve #72 rebase adımları (hiçbiri otomatik yapılmaz; açık "birleştir" emri gerekir)
Squash sonrası `main`deki commit, PR dalındaki commit'lerle **aynı kimliğe sahip olmaz**; bu yüzden bir sonraki PR'ı ve #72'yi eski tabana göre rebase etmek gerekir.
1. #67 → `main` (squash). 
2. #68 → `main` (squash). #68 yalnız tabanı `main` olan hâliyle girer.
3. #69 → `main` (squash).
4. #70'in tabanı şu an #68 dalıdır: `gh pr edit 70 --base main`; sonra `git rebase --onto origin/main hazirlik/mat200-kaynak-listesi hazirlik/mat200-web-karantina` ve `git push --force-with-lease`; CI yeşilse squash.
5. #72'yi `main`e taşı: `git fetch origin && git rebase --onto origin/main entegrasyon/gecici-67-68-69-70 hazirlik/ais-500-aday` (yalnız #72'nin kendi commit'leri kalır), `git push --force-with-lease`, `gh pr edit 72 --base main`.
6. **Ağaç eşitliği (zorunlu kapı):** rebase edilmiş #72 HEAD'inin ağacı, yerel provadaki beklenen ağaçla aynı olmalı: `git diff --stat prova/kalici-sira-67-70-72 hazirlik/ais-500-aday` **boş** çıkmalı (içerik aynı, commit kimliği farklı olabilir). Boş değilse durulur, birleştirilmez.
7. #72 `Testler` ve `Mobil` HEAD bazında yeşil → squash. 
8. #71'i **birleştirmeden kapat**, dalını sil.
Rollback: squash'lar `main`de ayrı tek commit'tir; `git revert <squash-sha>` (ters sırada: #72, #70, #69, #68, #67) ile geri alınır; revert da doğrusal geçmişle uyumludur.

## 4. Production adımları (bu hazırlıktan AYRI; her biri ayrı açık onay ister)
| Adım | D1'e yazar mı | Web'i değiştirir mi | Mobil sürüm ister mi |
|---|---|---|---|
| PR'ları `main`e squash + Pages dağıtımı | hayır | **evet** (statik havuz 204 soru artar; seçici/karantina da canlıya çıkar) | hayır |
| Migrasyon 0004 (`soru_oturum.sure_dk` sütunu) — AYRI adım | **evet** (şema; veri değişmez) | hayır | hayır |
| `soru-migrate uygula` (`ake-ais-01` + `ake-ais-03` kimlikleri) | **evet** (yalnız bu 204 kimliğin yeni `soru` satırları) | hayır | hayır |
| `AKE_SORU_V2` bayrağı | hayır | mobil API'yi açar | mağaza sürümü ayrı |
| Mağaza (Play/TestFlight) sürümü | hayır | hayır | **evet** |

### Production runbook (D1)
1. **ÖN KOŞUL — V2 tablosu önce oluşmalı:** Migrasyon `0004_soru_oturum_sure.sql` yalnız `ALTER TABLE soru_oturum ADD COLUMN sure_dk INTEGER` çalıştırır. `soru_oturum` ile `soru` tabloları kodda `CREATE TABLE IF NOT EXISTS` ile ilk V2 çağrısında/göçte oluşur (`lib/soru-api.js`, `lib/ortak.js`). **V2 tabloları oluşmadan 0004 ÇALIŞTIRILMAZ** (tablo yoksa ALTER hata verir). Kontrol (yalnız SELECT): `SELECT name FROM sqlite_master WHERE type='table' AND name IN ('soru','soru_oturum')` → 2 satır dönmedikçe 0004'e geçilmez. 0004 önce Preview test D1'de, sonra (ayrı onayla) Production'da; tekrar çalışırsa "duplicate column name" verir (zararsız).
2. Yedek: `wrangler d1 export` + `soru` satır sayısı (taban) not edilir.
3. `soru-migrate` önce **kuru çalışma**: `sapma=0, conflicts=0, invalid=0, new_insert=204` (37 + 167) beklenir.
4. Onaydan sonra `uygula`; ardından `SELECT COUNT(*) FROM soru WHERE id IN (<204 kimlik>)` = 204 ve toplam = taban + 204 doğrulanır. (`soru` satırlarında `kaynak` sütunu dosya adını değil türü tutar: bu satırlarda `statik`; geri alma/ayırma YALNIZ kimlik listesiyle yapılır.)
5. Web–D1 eşitliği: `tests/ais-kabul-esitligi.test.mjs` (CI'da).
6. V2 bayrağı en son, ayrı onayla.

## 5. Geri alma
* **Web:** `sorular/liste.json`'dan `ake-ais-01.json`, `ake-ais-03.json` (ve varsa `ake-ais-02.json`) satırları + `BEKLENEN` girdileri çıkarılıp dağıtılır. Açık sekme/çevrimdışı önbellek yenilenene kadar eski listeyi gösterebilir.
* **Production D1:** göçten önce yedek; geri alma, göçle eklenen kimliklerin (`kabul.json` + `kabul-teknik.json` + varsa `kabul-egitmen.json` `idler` listeleri) `DELETE ... WHERE id IN (...)` ile silinmesidir; önce `COUNT` = beklenen, sonra `changes` = beklenen doğrulanır. V2 açılmadan önce bu satırlara bağlı oturum yoktur; açıldıktan sonra silme yerine `durum` pasife çekilir.
* **Preview D1 (`akeakademi-preview-test`) — YALNIZ daha önce yazılan 37 satır, tam kimlik listesiyle:**
  0. Taban: yazımdan önce `soru` = 1225, yazımdan sonra 1262 (kayıt: `claude/ais-preview-baslangic-2026-12-10.md`); geri alma sonrası 1225 olmalı (araya başka yazma girmediyse).
  1. Önce doğrula (beklenen 37): `SELECT COUNT(*) FROM soru WHERE id IN ('AKE-AIS1-TYT-MAT-001', 'AKE-AIS1-TYT-MAT-010', 'AKE-AIS1-TYT-MAT-019', 'AKE-AIS1-TYT-MAT-022', 'AKE-AIS1-TYT-MAT-038', 'AKE-AIS1-TYT-MAT-043', 'AKE-AIS1-TYT-MAT-049', 'AKE-AIS1-TYT-MAT-056', 'AKE-AIS1-TYT-MAT-062', 'AKE-AIS1-TYT-MAT-069', 'AKE-AIS1-TYT-MAT-082', 'AKE-AIS1-TYT-MAT-089', 'AKE-AIS1-TYT-MAT-096', 'AKE-AIS1-TYT-MAT-102', 'AKE-AIS1-TYT-MAT-108', 'AKE-AIS1-TYT-MAT-115', 'AKE-AIS1-TYT-MAT-124', 'AKE-AIS1-TYT-MAT-131', 'AKE-AIS1-TYT-MAT-136', 'AKE-AIS1-TYT-MAT-143', 'AKE-AIS1-TYT-MAT-149', 'AKE-AIS1-TYT-MAT-156', 'AKE-AIS1-TYT-MAT-163', 'AKE-AIS1-TYT-MAT-169', 'AKE-AIS1-TYT-MAT-176', 'AKE-AIS1-TYT-MAT-183', 'AKE-AIS1-TYT-MAT-191', 'AKE-AIS1-TYT-MAT-196', 'AKE-AIS1-TYT-MAT-203', 'AKE-AIS1-TYT-MAT-211', 'AKE-AIS1-TYT-MAT-216', 'AKE-AIS1-TYT-MAT-223', 'AKE-AIS1-TYT-MAT-229', 'AKE-AIS1-TYT-MAT-236', 'AKE-AIS1-TYT-MAT-243', 'AKE-AIS1-TYT-MAT-249', 'AKE-AIS1-TYT-MAT-256');`
  2. Satır biçimi kontrolü (beklenen 37; yazımda kaynak=`statik`, durum=`banka`): `SELECT COUNT(*) FROM soru WHERE kaynak='statik' AND durum='banka' AND id IN ('AKE-AIS1-TYT-MAT-001', 'AKE-AIS1-TYT-MAT-010', 'AKE-AIS1-TYT-MAT-019', 'AKE-AIS1-TYT-MAT-022', 'AKE-AIS1-TYT-MAT-038', 'AKE-AIS1-TYT-MAT-043', 'AKE-AIS1-TYT-MAT-049', 'AKE-AIS1-TYT-MAT-056', 'AKE-AIS1-TYT-MAT-062', 'AKE-AIS1-TYT-MAT-069', 'AKE-AIS1-TYT-MAT-082', 'AKE-AIS1-TYT-MAT-089', 'AKE-AIS1-TYT-MAT-096', 'AKE-AIS1-TYT-MAT-102', 'AKE-AIS1-TYT-MAT-108', 'AKE-AIS1-TYT-MAT-115', 'AKE-AIS1-TYT-MAT-124', 'AKE-AIS1-TYT-MAT-131', 'AKE-AIS1-TYT-MAT-136', 'AKE-AIS1-TYT-MAT-143', 'AKE-AIS1-TYT-MAT-149', 'AKE-AIS1-TYT-MAT-156', 'AKE-AIS1-TYT-MAT-163', 'AKE-AIS1-TYT-MAT-169', 'AKE-AIS1-TYT-MAT-176', 'AKE-AIS1-TYT-MAT-183', 'AKE-AIS1-TYT-MAT-191', 'AKE-AIS1-TYT-MAT-196', 'AKE-AIS1-TYT-MAT-203', 'AKE-AIS1-TYT-MAT-211', 'AKE-AIS1-TYT-MAT-216', 'AKE-AIS1-TYT-MAT-223', 'AKE-AIS1-TYT-MAT-229', 'AKE-AIS1-TYT-MAT-236', 'AKE-AIS1-TYT-MAT-243', 'AKE-AIS1-TYT-MAT-249', 'AKE-AIS1-TYT-MAT-256') AND kaynak='ake-ais-01';`
  3. Sil: `DELETE FROM soru WHERE id IN ('AKE-AIS1-TYT-MAT-001', 'AKE-AIS1-TYT-MAT-010', 'AKE-AIS1-TYT-MAT-019', 'AKE-AIS1-TYT-MAT-022', 'AKE-AIS1-TYT-MAT-038', 'AKE-AIS1-TYT-MAT-043', 'AKE-AIS1-TYT-MAT-049', 'AKE-AIS1-TYT-MAT-056', 'AKE-AIS1-TYT-MAT-062', 'AKE-AIS1-TYT-MAT-069', 'AKE-AIS1-TYT-MAT-082', 'AKE-AIS1-TYT-MAT-089', 'AKE-AIS1-TYT-MAT-096', 'AKE-AIS1-TYT-MAT-102', 'AKE-AIS1-TYT-MAT-108', 'AKE-AIS1-TYT-MAT-115', 'AKE-AIS1-TYT-MAT-124', 'AKE-AIS1-TYT-MAT-131', 'AKE-AIS1-TYT-MAT-136', 'AKE-AIS1-TYT-MAT-143', 'AKE-AIS1-TYT-MAT-149', 'AKE-AIS1-TYT-MAT-156', 'AKE-AIS1-TYT-MAT-163', 'AKE-AIS1-TYT-MAT-169', 'AKE-AIS1-TYT-MAT-176', 'AKE-AIS1-TYT-MAT-183', 'AKE-AIS1-TYT-MAT-191', 'AKE-AIS1-TYT-MAT-196', 'AKE-AIS1-TYT-MAT-203', 'AKE-AIS1-TYT-MAT-211', 'AKE-AIS1-TYT-MAT-216', 'AKE-AIS1-TYT-MAT-223', 'AKE-AIS1-TYT-MAT-229', 'AKE-AIS1-TYT-MAT-236', 'AKE-AIS1-TYT-MAT-243', 'AKE-AIS1-TYT-MAT-249', 'AKE-AIS1-TYT-MAT-256');` → **değişen satır = 37** olmalı; başka sayı çıkarsa dur.
  4. Sonra doğrula: aynı SELECT **0** dönmeli ve tablo toplamı, yazımdan önce kaydedilen taban sayıya (bkz. `claude/ais-preview-baslangic-2026-12-10.md`) eşit olmalı.
  3b. Bağlı satır kontrolü (beklenen 0): `SELECT COUNT(*) FROM soru_oturum_soru WHERE soru_id IN (<aynı 37 kimlik>);` — 0 değilse silme durdurulur.
  `LIKE 'AKE-AIS%'`, `kaynak=` veya başka toplu ölçütle **silme yapılmaz**.
* Eğitmen kabulü (`ake-ais-02`) yalnız `karar-uygula.mjs` ile açık imzalı paketle; teknik kabul (`ake-ais-03`) yalnız `tur:"teknik"` paketiyle, çözümcü harfi anahtarla aynıysa. Hata varsa paket hiçbir dosyayı değiştirmez.

## 6. Neden 37 teknik kabul, 38 bağımsız çözümden az? (kimlik bazlı)
İlk teknik kabul yalnız dosya 1 · TYT Matematik (39 soru) içindi:
* `TYT-MAT-035`: o gün **çözülmedi** → kabul edilmedi (38 çözümün içinde değil).
* `TYT-MAT-078`: **çözüldü ve anahtarla aynı çıktı** (38 çözümün içinde), ama soru metni **tablo** içerdiği için site/mobilde çizilemediğinden dışarıda kaldı.
* 39 − 1 (035) = 38 çözülen; 38 − 1 (078, tablo) = **37 kabul**.
Bugünkü durum: 035 `T-M01` partisinde çözüldü (anahtarla aynı) ve **kabul**; 078 tablosu anlam değişmeden madde listesine çevrilip `T-K01` partisinde (düzeltme notuyla) **kabul**. İkisi de artık `ake-ais-03`'te; `ake-ais-01` 37 olarak kaldı.

## 7. Preview uçtan uca kanıtı ve kimlik listeli geri alma (11 Aralık)
Preview D1 `akeakademi-preview-test`: yazmadan önce `soru` 1262 (AIS 37), sonra 1429 (AIS 204); yalnız 167 yeni kimlik eklendi, mevcut satırlar değişmedi. Diğer tablolar aynı kaldı (kullanıcı 9, oturum 37, soru_oturum 29, soru_oturum_soru 163, ücretsiz_kimlik 1, kod 2). Yinelenen `rk` ve `h` yok.
* Web (Preview sitesi): 6 statik dosya, 803 benzersiz kimlik; 204'ü AIS; her AIS sorusunun metin+şık özeti repodaki dosyayla aynı.
* Mobil V2 API (Bearer, geçici hesap; sonra silindi): `/ozet` toplam 1331 = D1'deki UYGUN satır sayısı; 3/5/10 soruluk 6 pratik oturum doğru sayıda ve yalnız istenen konudan geldi; oturum yanıtında cevap/çözüm yok; AIS soruları web ile aynı metin/şıkla geldi; cevap gönderince `dogru`, `a`, `x` döndü ve anahtarla uyuştu.
* Geri alma yalnız tam kimlik listesiyle: `fabrika/ais/kabul-teknik.json › idler` (167). Önce `SELECT COUNT(*) ... WHERE id IN (167 kimlik) AND kaynak='statik' AND durum='banka'` = 167 ve bu kimliklere bağlı `soru_oturum_soru` = 0 olmalı; sonra `DELETE FROM soru WHERE id IN (167 kimlik)` → changes 167, toplam 1262'ye döner. `LIKE 'AKE-AIS1-%'` ile SİLİNMEZ (ilk 37'yi de siler).
* Production D1 bu işlemde yalnız SELECT edildi: 166 soru, AIS 0. Migration 0004 Production'da hiç çalıştırılmadı.

## 8. Birleştirme öncesi kontrol listesi (#71 yok)
Sıra: #67 → #68 → #69 → #70 → #72. Her adım ayrı açık "birleştir" emri ister; yöntem squash (veya rebase), merge commit değil.
1. #67, #68, #69 tabanı `main`; her biri HEAD'inde `Testler` ve `Mobil` yeşil.
2. #70: tabanı `main` yap, rebase et (`--onto`), CI yeşil.
3. #72: tabanı şu an geçici dal (#71); önce `gh pr edit 72 --base main`, sonra rebase. Ağaç eşitliği `git diff --stat prova/kalici-sira-67-70-72 hazirlik/ais-500-aday` boş olmalı.
4. #72 içindeki 204 AIS sorusu, `BEKLENEN` ve web/D1 eşitlik testi yeşil; teknik kabul eğitmen onayı olarak yazılmaz.
5. #71 birleştirilmeden kapatılır.
6. Production D1, V2 bayrağı, mağaza yüklemesi bu listenin DIŞINDA ve ayrı onaylıdır.
