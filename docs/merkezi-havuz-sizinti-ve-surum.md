# Merkezi havuz: anahtar sızıntısı ölçümü ve içerik sürüm defteri (TASLAK — uygulanmadı)

Soru metni, şık, anahtar veya çözüm bu belgede YOK. Ölçüm tarihi: 2026-12-17, `main` = f390054.

## 1. Ölçülen durum (kendi okumam; eski rapor sayısı kullanılmadı)
| Kaynak | Soru | Cevap + çözüm istemciye cevap verilmeden gidiyor mu |
|---|---|---|
| `sorular/*.json` (statik, herkese açık dosya) | 599 | Evet: 599/599 `a` ve `x` taşıyor (`node fabrika/sizinti-olcum.mjs`) |
| `index.html` gömülü banka | 728 (Preview D1 `gomulu`) | Evet: web yerel puanlıyor (`q.a`) |
| `GET /api/sorular` (Production D1, `durum='onayli'`) | 166 | Evet: uç `SELECT json` ile döndürüyor; 166/166 `json` içinde `a` ve `x` var |
| Mobil `/api/soru/oturum` | Preview D1: 1331 uygun | Hayır: oturum yanıtında `a/x` yok, cevaptan sonra dönüyor (kodda `a/x okunmaz`) |

Production D1 eski şemada (yalnız `soru`, 166 satır `onayli`); `soru_oturum` ve `fabrika_*` tabloları yok. Preview D1: 1429 satır, `fabrika_uzman` 0, `fabrika_sahip_kabul` 1.

## 2. Engel
Web istemci tarafı puanlıyor ve çevrimdışı çalışıyor; `a/x` kaldırılırsa web cevap veremez. Güvenli kapatma sırası: (1) web için "cevapla → sunucu `a/x` döndürür" ucu (mobil `cevap` ucunun web eşi; `web-cevap` zaten kaydı yazıyor ama anahtarı döndürmüyor), (2) web'in statik/gömülü bankayı soru kökü + şık olarak yüklemesi, (3) en son `/api/sorular` ve statik dosyalardan `a/x` çıkarılması. Çevrimdışı web, anahtarı ancak yeniden bağlanınca alır. Bu üç adım bu PR'da YOK.

## 3. Bu PR'ın kapsamı
- `fabrika/surum-defteri.mjs`: aday kimliği + kaynak no + içerik özeti (h: kök+şıklar, c: cevap+çözüm). Karar yalnız kendi (h,c)'sine bağlıdır; içerik düzelirse eski karar yeni sürüme otomatik taşınmaz (`kararTasi`). Defter metin/anahtar yazmaz.
- `fabrika/sizinti-olcum.mjs`: yukarıdaki tabloyu yerelde yeniden üretir.
- `tests/surum-defteri.test.mjs`: yalnız sentetik sorular.

## 4. Değişmeyenler
Production D1, V2/mağaza bayrakları, `main` ve öğrenciye açık soru kümesi bu PR'da değişmez. Eğitmen onaylı soru sayısı: 0 (Preview `fabrika_uzman` 0; Production'da tablo yok).
