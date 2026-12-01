# kp1 · DOĞRULAMA VE TEST KAYDI

**Taslak · öğrenciye yayımlanmadı · D1'e aktarılmadı.** Aşağıdaki çıkış kodları ve günlükler gerçek koşulardandır; günlük dosyaları `test-gunlukleri/` altındadır.

## 1. Kalite pilotu kontrolleri (`kontrol-hepsi.sh`)

| Çıkış | Kontrol | Komut | Son satır |
|---|---|---|---|
| 0 | 01-yazim-taslak-uret | `node fabrika/kp1-mat/taslak-uret.mjs` | taslak sayısı: 33 |
| 0 | 02-bagimsiz-dogrulama | `python3 -I fabrika/kp1-mat/bagimsiz.py` | Bağımsız doğrulama: 33 uyumlu, 0 sorunlu, toplam 33 |
| 0 | 03-benzerlik | `python3 -I fabrika/kp1-mat/benzerlik.py` | eşik üstü (KABUL EDİLEN 25): [] |
| 0 | 04-soru-dosyasi-uret | `node fabrika/kp1-mat/uret.mjs` | soru: 25 \| doğru konum A–E: 6,5,5,5,4 \| d2: 14 d3: 11 |
| 0 | 05-fabrika-dogrula | `node fabrika/dogrula.mjs fabrika/kp1-mat/cikti/kp1-mat-25.json` | HATA: 0 · UYARI: 0 |
| 0 | 06-son-denetim | `python3 -I fabrika/kp1-mat/son-denetim.py` | son denetim: 25 soru, 0 hatalı |
| 0 | 07-son-denetim-mutasyon | `python3 -I fabrika/kp1-mat/son-denetim.py --mutasyon` | mutasyon: 6/6 yakalandı |
| 0 | 08-rapor-uret | `node fabrika/kp1-mat/rapor-uret.mjs` | üretildi: kp1-mat-anahtar.md, kp1-mat-cozumler.md, kp1-mat-dagilim-sonuc.md, kp1-mat-elenenler.md, kp1-mat-kor-inceleme.md, kp1-mat-rapor.md, kp1-mat-test-kaydi.md |
| 0 | 09-kor-denetim | `python3 -I fabrika/kp1-mat/kor-denetim.py` | kör denetim: temiz |
| 0 | 10-kor-denetim-mutasyon | `python3 -I fabrika/kp1-mat/kor-denetim.py --mutasyon` | mutasyon: 7/7 yakalandı |

Mutasyon testleri (denetimin bozuk veriyi gerçekten yakaladığını gösterir): son denetimde 6/6, kör dosya denetiminde 7/7 bozuk kopya yakalandı (`07-…` ve `10-…` günlükleri).

## 2. Proje test paketi

Komut (depo kökünden): `node --test tests/*.test.mjs tests/panel/*.test.mjs`

| Koşu | Çıkış kodu | Sonuç | Günlük |
|---|---|---|---|
| 1 | 0 | tests 334 · pass 333 · fail 0 · cancelled 0 · skipped 0 · todo 1 | test-gunlukleri/kosu-1.log |
| 2 | 0 | tests 334 · pass 333 · fail 0 · cancelled 0 · skipped 0 · todo 1 | test-gunlukleri/kosu-2.log |

- **Başarısız test:** yok (iki koşuda da `fail 0`, `cancelled 0`).
- **Atlanan değil, TODO işaretli tek test** (iki koşuda aynı, bu PR'dan bağımsız plan notu): “PLAN (ayrı PR): kalıcı saatlik oturum-oluşturma hız sınırı (D1 tabanlı, 429) — bu PR'da yalnız 3 açık oturum sınırı var”
- Bu çalışma yalnız `fabrika/` altında dosya ekler; `tests/` ve uygulama kodu değişmemiştir. Test paketi bu nedenle yalnız “önceden yeşil olan paket bu dalda da yeşil” kanıtıdır, kp1 içeriğini sınamaz; içeriği sınayan kontroller 1. bölümdeki komutlardır.

## 3. Kapsam kontrolü

- Değişen dosyalar yalnız `fabrika/kp1-mat/` altındadır. Gerçek komut çıktısı (`test-gunlukleri/kapsam.txt`):

```
komut: git diff --cached --name-only origin/main | grep -vc '^fabrika/'
fabrika dışı dosya sayısı: 0
eklenen dosya sayısı: 41 (ilk ölçüm 40; kapsam.txt kendisi eklenince 41; commit sonrası ölçüm: git diff --name-only origin/main...HEAD → 41 dosya, fabrika dışı 0)
PR #47 dalı (soru/parti-2-r05-inceleme, yerel ref, 202 değişen dosya) ile ortak değişen dosya: 0
```

- D1'e aktarma yok, öğrenciye yayım yok, main'e birleştirme yok, Production'a dokunulmadı. PR #47 (`soru/parti-2-r05-inceleme`) dosyalarına dokunulmadı.

## 4. Dosya özetleri (SHA-256)

| Dosya | SHA-256 |
|---|---|
| cikti/kp1-mat-25.json | f7f051c8716b46b83be8e03fe6023b6025bbca9cdaa35b28a45d5310e68d4f30 |
| rapor/kp1-mat-kor-inceleme.md | 005b6218f5d138c6b9e245686f6c9caced810bfa44f69e10f12a7338181eba9c |
| rapor/kp1-mat-anahtar.md | ef4576a4eb40e1d6f68e47d5d2f0dfd0687534d91e63c5a941c0d116f8286b04 |
| rapor/kp1-mat-cozumler.md | e7f96ab4b9bbf57ccbf660091f5c210560e3ab3463e8f4dc728956f309222e28 |
