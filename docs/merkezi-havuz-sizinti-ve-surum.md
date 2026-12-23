# Cevap sızıntısı ölçümü ve içerik sürüm defteri

PR #85'ten alındı, yayın adayının bugünkü durumuna göre güncellendi (23 Aralık 2026). Soru metni, şık, cevap ya da çözüm içermez.

## Ölçüm

`node fabrika/sizinti-olcum.mjs` hiçbir şey yazmaz ve ağa çıkmaz. Soru dosyalarını sayar; ara katmana ve `/api/sorular` ucuna yapay istek göndererek cevabın gerçekten çıkıp çıkmadığına bakar.

| Ağaç | Cevaplı soru dosyası (depoda) | Bu dosyalar web'den açık mı | `/api/sorular` |
|---|---:|---|---|
| main (canlıdaki kod) | 599 | açık | cevap veriyor |
| PR #86, V2 kapalı | 599 | açık | cevap veriyor |
| Yayın adayı | 803 | kapalı (404) | cevapsız |

Dosyalar depoda cevaplıdır; depo herkese açık olduğu sürece GitHub'dan okunabilir. Bu ayrı bir karardır (`docs/yayin-adayi/ozel-depoya-gecis-plani.md`).

## Sürüm defteri

`fabrika/surum-defteri.mjs` her soru için yalnız kimlik, kaynak no ve iki içerik özeti tutar: `h` (kök ve şıklar), `c` (cevap ve çözüm).

- `uret`: soru dosyasından defter üretir.
- `fark`: iki defteri karşılaştırır; değişen ya da yinelenen kayıt varsa çıkış kodu 3'tür.
- `kararTasi`: bir karar yalnız verildiği içeriğe bağlıdır. İçerik değişirse karar taşınmaz.

Araç karar üretmez, soru yayınlamaz ve veritabanına bağlanmaz.
