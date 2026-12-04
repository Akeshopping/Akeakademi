# r17 · test koşuları kaydı (1 Aralık 2026)

**Komut (repo kökünden):** `node --test tests/*.test.mjs tests/panel/*.test.mjs`; çıktı dosyaya kaydedildi: `r17-test-gunlukleri/kosu-1.log`, `kosu-2.log`, `kosu-3.log`.

| Koşu | Sonuç | Başarısız test |
|---|---|---|
| 1 | 334 test · 333 geçti · 0 başarısız · 1 todo · çıkış kodu 0 | yok |
| 2 | 334 test · 333 geçti · 0 başarısız · 1 todo · çıkış kodu 0 | yok |
| 3 | 334 test · 333 geçti · 0 başarısız · 1 todo · çıkış kodu 0 | yok |

**Önceki, 1 başarısız bildiren koşu (21:10 civarı):** günlüğü **kaydedilmemişti** (çıktı yalnız özet satırlarını süzen bir komuta yönlendirilmişti). Bu nedenle başarısız testin adı, hata iletisi ve nedeni **bilinmiyor**. Bu koşu için "aralıklı (flaky) test" sınıflaması kanıtsızdır ve yapılmadı. Sonraki üç koşuda başarısızlık görülmedi; bu, nedeni açıklamaz. Daha önce bilinen `tests/soru-api-concurrency.test.mjs` aralıklılığı ayrı bir (önceki) gözlemdir; bu başarısızlığın o test olduğu **kanıtlanmadı**.

Başarısızlık yeniden görülürse günlükten test adı ve hata, ardından yeniden koşu sonucu bu dosyaya eklenmelidir.
