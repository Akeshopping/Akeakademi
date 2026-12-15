# Banka/arama: web ve mobil aynı sonucu göstermesi için veri/API tasarımı (TASLAK, uygulanmadı)

Ölçüm tarihi 2026-12-15. D1'e yalnız SELECT atıldı (kimlik ve sayı; soru metni, cevap ve çözüm alınmadı veya yazılmadı).

## Bugünkü fark (kimlik düzeyi)

| Küme | Web (cihaz paketi) | Mobil (sunucu bankası, Preview test D1) |
|---|---|---|
| Uygun soru | 728 | 1331 |
| Ortak | 728 | 728 (ders, konu ve zorluk toplamları da eşit: 271 konu, aynı kimlik/uzunluk/zorluk toplamları) |
| Yalnız bir tarafta | 0 | 603: 99 `f1-*` (amat 30, mat 45, geo 24), 204 `AKE-AIS1-*`, 300 `AKE-YKS-*` |
| Karantina (20 `AKE-MAT-200-YKS-*`) | web'de gizli | sunucuda hiç yok → iki tarafta da görünmez |

Production D1 (`akeakademi-db`): 166 `onayli` satır, hepsi yerel biçimli kimlik; yalnız 77'sinde `govde/a/x` dolu. V2 açılırsa sunucu havuzu en çok 77 soru olur (web 728). Production'da V2 kapalı (`/api/soru/*` 404); bu belge hiçbir bayrağı açmaz.

Sorular yalnız sunucuda: yeni üretim hattı (f1, AIS1, YKS) web paketine hiç eklenmedi. Bu bir VERİ farkıdır; arama kuralı değiştirilerek kapanmaz.

## Kuraldan gelen fark (kapatıldı)

Aynı 728 satırda 409 sorguda web ve sunucu 69 kez farklı kimlik döndürüyordu (162 yalnız-web, 3273 yalnız-sunucu eşleşme). Sebep: sunucu SQLite `LOWER` yalnız ASCII'yi küçültüyor, web `toLocaleLowerCase("tr")` kullanıyordu. Örnekler: `ilk`→web 66, sunucu 46; `ILK`→web 0, sunucu 46; `istanbul`→web 3, sunucu 0; `ışık`→4/3; `çember`→2/1. Ortak katlama kuralıyla aynı 409 sorguda fark 0.

## Eşitlik için gereken veri/API değişikliği (öneri, ayrı onay ister)

1. Seçenek A (önerilen): girişli ve V2 açık hesapta web de aramayı sunucuda yapar. Yeni salt-okur uç `POST /api/soru/ara-liste` yalnız `{id, ders, konu, zorluk}` döndürür (metin, cevap, çözüm YOK). Web listede metin yerine konu/zorluk satırı gösterir, soruyu açmak mevcut oturum yoluyla (hak ayrılarak) olur. Böylece ücretsiz hesapta içerik sızmaz. Aynı hesap ve aynı süzgeç için iki platform aynı kimlikleri görür.
2. Seçenek B: 603 yalnız-sunucu soruyu web paketine eklemek. Önerilmez: ücretsiz hak ve cevap anahtarı korumasını (sunucu oturumu) atlatır, ayrıca eğitmen onayı olmayan soruları herkese açar.
3. Veri önkoşulu: Production'da `govde/a/x` ve `kopya_of` göçü tamamlanmadan sunucu havuzu 77 soru kalır; göç ve V2 açılışı ayrı onay gerektirir.
4. O zamana kadar arayüz iki ayrı etiketli sayı gösterir ve "aynı" iddiasında bulunmaz.

Platform eşliği TAMAM DEĞİLDİR.
