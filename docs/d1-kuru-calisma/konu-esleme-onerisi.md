# Konu adı eşleme ÖNERİSİ (7 Aralık 2026) — UYGULANMADI, onay bekliyor

Kural: toplu yeniden adlandırma YOK. Yalnız **yazım farkı** (büyük/küçük harf, tire boşluğu) olan 3 çift aşağıda; gerçekten farklı konular otomatik birleştirilmez. Dönüşüm yalnız dosyadaki 200 sorunun `t` alanına uygulanır (Preview'daki mevcut satırlara dokunulmaz). Onay yoksa hiçbiri uygulanmaz.

| # | Dosyadaki ad (200 soru) | Preview'daki ad (satır sayısı, salt okunur SELECT) | Öneri | Durum |
|---|---|---|---|---|
| 1 | `EBOB - EKOK` | `EBOB-EKOK` (6) | dosyadaki `t` → `EBOB-EKOK` | onay bekliyor |
| 2 | `Hareket problemleri` | `Hareket Problemleri` (5) | → `Hareket Problemleri` | onay bekliyor |
| 3 | `Yüzde problemleri` | `Yüzde Problemleri` (6) | → `Yüzde Problemleri` | onay bekliyor |
| 4 | (dosyada yok) | `İş Problemleri` (2) ve `İş problemleri` (2) — Preview içinde zaten ikiye bölünmüş | Karar: hangisi kalsın; mevcut satırlar bu işte değiştirilmez | **ayrı karar** |

Notlar
- Yönü Preview'daki yazıma çevirdim (hedef orası); istersen tersi de olur. Büyük harfli yazım (başlık biçimi) Preview'da çoğunlukta.
- Bu 3 eşleme dışında kalan **186 sorunun konu adı Preview'da yok**: bunlar yeni konu olarak eklenir, birleştirilmez. Yazım benzerliği görünenler tek tek sana sorulur.
- **Kararsız 12 etiket** (5 TYT/AYT + 7 konu uyuşmazlığı, `docs/mat-200-egitmen-onay-listesi.md`) onaylanmış sayılmaz; karar gelene kadar içe alımda `onaysız` olarak bekletilir.

## Preview içe alımı öncesi `DB` bağlaması doğrulaması (zorunlu adım)
1. Hedef dağıtım adresini yaz (ör. `yayin-entegrasyon.akeakademi.pages.dev`).
2. Cloudflare Pages ayarlarında o dağıtımın (Preview ortamı) `DB` bağlamasının veritabanı kimliği **`2b62c1d6-63a1-4abe-8d5a-4313af30e789` (akeakademi-preview-test)** olmalı. Production kimliği `a91fc553-…` görünüyorsa DUR.
3. Çalışma zamanı kanıtı: o adresin sağlık/durum uç noktasından dönen soru sayısı Preview D1'deki `SELECT COUNT(*) FROM soru` (şu an 1225) ile aynı olmalı; Production 166.
4. İkisi de tutmadan içe alım komutu çalıştırılmaz. Bu kontrol içe alımdan hemen önce, aynı gün yapılır.
