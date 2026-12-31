# Soru API'si ve karışık test 2027-01 · D1 geçişi, sıra ve geri dönüş

Hiçbir adım bu belgeyle başlamaz. Canlı D1 geçişi ve canlı yayın ayrı ayrı onay ister. #143'ün geçişinden (`migrations/guvenlik-2027-01`) bağımsızdır; ikisi ayrı kaydedilir, ayrı onaylanır, sıraları fark etmez.

## Ne ekler

Yeni sunucu ilk istekte eksik tablo ve dizinleri kendisi kurar. Canlıda bunun kendiliğinden olmaması için aynı tanımlar önceden, onayla uygulanır: `migrations/karisik-2027-01/2-gecis.sql`. Uygulandıktan sonra yeni sunucu şemaya hiçbir şey eklemez (provada ölçüldü).

| Canlıdaki başlangıç | Eklenen |
|---|---|
| Soru API'si daha önce açılmış | `web_bitis` tablosu; `soru_sec_onayli_rk`, `soru_sec_onayli_s_rk`, `soru_sec_onayli_st_rk` dizinleri (Net Kurtarma hiç kullanılmadıysa onun iki tablosu ve bir dizini de) |
| Hiç açılmamış (`AKE_SORU_V2` boş) | 7 tablo: `soru_oturum`, `soru_oturum_soru`, `ilerleme_olay`, `soru_rapor`, `net_kurtarma_neden`, `net_kurtarma_gorev`, `web_bitis`; 6 dizin: yukarıdaki üçü, `soru_oturum_kid`, `net_kurtarma_gorev_kid`, `soru_h` |

Canlının hangi durumda olduğu bilinmiyor (canlı D1 okunmadı); `1-on-kontrol.sql` bunu yalnız okuyarak söyler. Var olan hiçbir tablo, sütun ya da satır değişmez.

## Sıra

1. Yedek ve `1-on-kontrol.sql`; bir satır `DUR` derse başlanmaz.
2. `2-gecis.sql`, sonra `3-dogrula.sql`.
3. Ayrı onayla sunucu (site) yayını.
4. En son uygulama. Eski uygulama yeni sunucuyla çalışır; yeni uygulama eski sunucuda karışık testi açamaz.

## Geri dönüş

Önceki yayına dönülür, veritabanına dokunulmaz: bugünkü canlı sürüm ve #143 sürümü yeni tablolarla çalışır, sonradan açılan testler durur. Veritabanı geri sarılacaksa yedek boş veritabanına birebir geri yüklenir.

## Prova

`tests/yayin/karisik-prova.mjs`: yerel Cloudflare D1, gerçek `wrangler d1`, sentetik kayıtlar, iki başlangıç. Sonuç: `docs/yayin/karisik-2027-01-prova.json` (19/19).
