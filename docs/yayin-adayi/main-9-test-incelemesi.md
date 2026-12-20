# Main'in 9 eski testi: tek tek inceleme (aday head üzerinde yeniden üretildi, 21 Aralık)

Yöntem: `origin/main`'deki `soru-api`, `soru-yaz`, `soru-yaz-kapali`, `yol-koruma` testleri DEĞİŞTİRİLMEDEN aday koda karşı koşuldu → 42 test, 33 geçti, **9 kaldı**. Aşağıda her biri; sonra adaydaki karşılığı ve gerilemenin olmadığının kanıtı.

| # | Main testi (aday kodda neden kalıyor) | Neden bilinçli | Aday testi (beklenti NE değişti) | Güvenlik yönü |
|---|---|---|---|---|
| 7 | `filtreler doğru…`: tohumlanan satır `banka`, beklenen sunulabilir | Karar: yalnız eğitmen onaylı soru öğrenciye açılır | Aynı test, tohum `onayli`; filtre/kopya_of/uygunsuz satır iddiaları AYNEN korundu | Sıkılaştı |
| 8 | `onayli (D1 ok-*) satırları da havuza girer`: `banka` (bk-*) satırlarının da sunulmasını bekler | Aynı karar | "YALNIZ onaylı sunulur": 30 onaylı + 30 banka + 10 bekliyor tohumu; yalnız 30 `ok-*` dönmeli, özet 30; onay sonrası 60, geri çekince tekrar kapanır | Sıkılaştı (yeni durum `bekliyor` da kapalı) |
| 15 | `33) service worker…`: `/ake-s2/` bekler | SW önbellek sürümü s2→s3: eski önbellekteki cevaplı soru dosyaları silinsin | `/ake-s3/`; `/api/` ağdan geçer ve soru payload'ı Cache Storage'a girmez iddiaları AYNEN | Sıkılaştı (eski cevaplı önbellek temizlenir) |
| 17 | `38) özet…`: sayı 600 bekler, 570 döner | Özet yalnız sunulabilir (onaylı) soruyu sayar; 30 satır karantina/banka | SQL sayımı `durum='onayli'`; auth ister, soru metni/şık/a/x yok iddiaları AYNEN | Sıkılaştı |
| 18 | `kapsam…`: index.html yalnız web-calisma + web-cevap | Web deneme bitişi için `web-bitir` uç noktası eklendi (mobil ile tutarlılık) | Üçlü liste (sıralı), diğer kapsam iddiaları (legacy uçlar/sw.js yeni API'ye bağlanmaz) AYNEN | Nötr; yeni uç oturum ister (aday testleri geçiyor) |
| 23 | `19-24) bayrak yokken…`: legacy listede `q.a !== undefined` bekler | Cevap anahtarı artık web yanıtında HİÇ yok (istemci cevabı sunucudan alır) | `q.a === undefined && q.x === undefined`; V2 API 404 ve şema dokunulmaz iddiaları AYNEN | Sıkılaştı (anahtar sızıntısı kapandı) |
| 33 | `legacy /api/sorular yeni dual-write satırı okur`: `q.a` eşit bekler | Aynı: cevap anahtarı yanıtta olamaz | `a`/`x` undefined + JSON'da `"a":`/`"x":` anahtarı regex ile yok | Sıkılaştı |
| 35 | `2) herkese açık yollar…`: `/sorular/liste.json` korunmaz bekler | `sorular/` klasörü cevap anahtarlı kaynak soru dosyaları içerir (6 dosya `a` anahtarlı); main bunları statik sunuyor (functions/sorular yok) | Yol listesinden çıkarıldı; yeni test 9: 7 yazım biçimi (kodlu, çift eğik, `..`, büyük harf…) korunur, `/api/sorular` açık, `/sorular/*` 404+no-store, `_routes.json` dışlaması yok | **Ciddi sıkılaştı** |
| 38 | `5) _middleware…`: `/sorular/liste.json` next()'e geçmeli | Aynı | `next` listesi 3 yol; `gecti` 3; korunan yol kesilir iddiası AYNEN | **Ciddi sıkılaştı** |

## Gerilemenin olmadığının kanıtı
1. **Hiçbir güvenlik iddiası silinmedi/zayıflatılmadı**: değişen her satır ya durumu `banka→onayli`, ya sayı, ya sürüm adı; ya da iddia daha sıkı (`!== undefined` → `=== undefined`). Satır satır fark: `diff main/test aday/test` (yukarıdaki tablo tam listesi; 4 dosyada toplam ~14 satır).
2. **Yeni testler kapıyı gerçekten tutuyor (mutasyon):** kapı `durum IN ('banka','onayli')` yapılınca `onaysiz-soru-kapisi` + güncellenmiş testlerden **7 test kırmızı**; `sorular/` koruması kaldırılınca `yol-koruma`'dan **3 test kırmızı**. Geri alınınca 50/50 yeşil.
3. **Tam aday paketi:** 810 test, 809 geçti, 0 kaldı, 1 todo (21 Aralık).
4. **Önemli bulgu (main):** main'de `sorular/` (cevap anahtarlı 6 JSON) yol korumasız ve `functions/sorular` rotası yok → repo ağacına göre **main'e dağıtılan site bu dosyaları herkese açık sunar**. Aday bunu kapatıyor. (Canlı siteyi bu turda çağırmadım; kesin doğrulama için canlı `/sorular/liste.json` GET'i ayrı, salt okunur bir adımdır.)
