# ake-mat-200 ↔ Preview / Production D1 salt okunur karşılaştırma (7 Aralık 2026 ~20:30)

Yalnız SELECT çalıştırıldı (`changes:0, rows_written:0`). Hiçbir veritabanına yazılmadı. Kanıt sınıfı: **salt okunur D1 sorgusu** (gerçek veritabanı, gerçek satırlar); mobil görünüm ayrıca **görülmedi**.

## Sonuç tablosu
| Karşılaştırma | Preview `akeakademi-preview-test` (1225 soru) | Production `akeakademi-db` (166 soru) |
|---|---|---|
| Kimlik (`AKE-MAT-200-%`) | **0 / 200** | **0 / 200** |
| Kanonik içerik hash (`h`) eşleşmesi | **0** (198 farklı hash arandı) | **Yapılamaz:** 166 satırın hepsinde `h` boş (eski biçim; `govde` da boş, içerik `json` sütununda) |
| Soru metni eşleşmesi (38 ayırt edici metin parçası, `govde`/`json` içinde) | **0** | **0** |
| `mat`/`amat` satırları | 170 `statik` + 14 taslak + 61 gömülü; kimlikler `f1-*`, `AKE-YKS-02-*`, `AKE-YKS-PILOT-01-*` | yalnız 5 `amat` "Eşitsizlikler" (`ok-*`), hepsi `onayli` |
| Çakışma / kopya | **0 / 0** | **0 / 0** |

Sınır: metin eşleşmesi 200 sorunun tamamında değil, 38 ayırt edici parçada yapıldı (diğerleri "her zaman doğru" gibi şablon cümleleriydi); tam "yalnız soru kökü" kontrolü `mat200-kuru-calisma.mjs` + `planla()` ile satır dökümü üzerinde yapılmalı. Production'da hash kontrolü eski satırların hash'i olmadığı için mümkün değil; yazım yapılmayacağı için engel değil.

## Konu adı karşılaştırması (mobilde konu listesini etkiler)
25 konu adının yalnız **12'si (12 soru)** Preview'daki konu adlarıyla birebir aynı. **186 soru** Preview'da hiç olmayan konu adı taşıyor:
- 36'şar soru: `Ardışık sayılar`, `Pozitif-negatif sayılar`, `Sayı kümeleri`, `Tek-çift sayılar`, `İşlem önceliği` (yeni konu olarak görünür).
- Yazım ayrışması (aynı konu iki ayrı satır olur): `EBOB - EKOK` ↔ Preview `EBOB-EKOK`; `Hareket problemleri` ↔ `Hareket Problemleri`; `Yüzde problemleri` ↔ `Yüzde Problemleri`. Preview'da bile `İş Problemleri` / `İş problemleri` ayrı satır.
- Tek soruluk yeni konular: `Limit ve süreklilik`, `Çember (analitik geometri)`, `Üstel fonksiyon`, `Mantık`, `Özdeşlikler`.
**Karar gerekir:** içe alımdan önce bu 3 yazım ayrışması eğitmen/sen kararıyla birleştirilsin (yalnız `t` alanı değişir). Eğitmen karar dosyası: `docs/mat-200-egitmen-onay-listesi.md` (5 orta güvenli etiket + 7 konu uyuşmazlığı, soru metinleri ve şıklarıyla; **hiçbir karar verilmedi**, hepsi imzasız).

## Yalnız Preview için içe alım planı (UYGULANMADI)
Önkoşullar (hepsi sağlanmadan `--apply` yok):
1. Preview bağlamasının Pages ayarında `akeakademi-preview-test` olduğu doğrulanmış olmalı (şu an yalnız D1 kimliğiyle teyit; Pages ayarına buradan erişimim yok → senin doğrulaman gerek).
2. Yukarıdaki 3 konu adı ayrışması karara bağlanmış olmalı.
3. `fabrika/soru-d1-migrate.mjs` salt okunur çalışma: preflight + yedek dosyası + beklenen sayım (Preview 1225 → 1425, çakışma 0).
Adımlar: (a) `node fabrika/soru-d1-migrate.mjs` (varsayılan salt okunur) → çıktıyı doğrula; (b) onay belirteciyle Preview'a `--apply`; (c) doğrulama sorguları: `SELECT COUNT(*) FROM soru WHERE id LIKE 'AKE-MAT-200-%' AND durum='banka' AND kaynak='statik'` = 200; toplam = 1425; `SELECT COUNT(*) ... GROUP BY h HAVING COUNT(*)>1` = 0; aynı id'ler ikinci çalıştırmada `idempotent_noop` = 200; (d) mobil Preview'da konu listesi ve matematik gösterimi (`^{2}`, kesir) ekran görüntüsüyle kontrol edilir (**yapılmadı**).
Geri alma: `DELETE FROM soru WHERE id LIKE 'AKE-MAT-200-%' AND kaynak='statik' AND durum='banka'` (oturum geçmişi yoksa; yedek önce alınır).
**Production'a soru yazma: planlanmadı, yapılmayacak.**

## 8 Aralık 2026 · 200/200 alan bazlı salt okunur karşılaştırma (yalnız SELECT, `rows_written:0`)
Yöntem: 200 sorunun her biri için soru kökünün **başı (30 karakter) VE sonu (~26 karakter)** birlikte, `soru.json` içinde aranır (hash'e bağlı değildir; Production'da `h` boş olsa da çalışır). Sonuç:

| Veritabanı | Satır | Eşleşen soru (200 üzerinden) | Not |
|---|---|---|---|
| Preview `akeakademi-preview-test` | 1225 | **0 / 200** | `h` yöntemi (0) ile aynı sonuç |
| Production `akeakademi-db` | 166 | **0 / 200** | `h` boş olan satır **89** (önceki notta "166'nın hepsi" yazıyordu; doğrusu 89, kalanında `h` dolu); alan bazlı sorgu `h`'ye bakmadığı için 166 satırın hepsini kapsar |

Sınır: bu, "başı + sonu" eşleşmesidir; 200 sorunun şık/cevap/çözüm alanlarının tam metin benzerliği hesaplanmadı (eşleşme 0 olduğu için benzerlik hesaplanacak aday yok). Orta/uzun gövdede başı ve sonu farklı ama ortası aynı bir kopya bu yöntemle kaçabilir; 0 sonuç "kopya yok" kanıtı değil, "aynı soru kökü yok" kanıtıdır.

## Konu başına kullanılabilir soru dağılımı (Preview, `durum='banka'`)
Ortalama (1127 soru / 303 konu ≈ 3,7) dağılımı gizler:
- **303 konu**; en çok **28**, en az **1** soru. 40 ve üzeri soruya sahip konu **yok**.
- **149 konu ≤ 2 soru**, **243 konu ≤ 5 soru**, 290 konu ≤ 10 soru.
- Örnek 1 soruluk konular: Boşaltım sistemi, Endokrin sistem, Evrim, Fotosentez (AYT biyoloji), Bir Boyutta Hareket, Dalgalar, Elektrik (AYT fizik), Redoks, Bağışıklık, Ekoloji, Göç, Kıyı tipleri.
- 200 matematik sorusu içe alınırsa: 5 yeni konu **36'şar** soru (İşlem önceliği, Sayı kümeleri, Tek-çift sayılar, Ardışık sayılar, Pozitif-negatif sayılar), 20 konu **1'er** soru. Yani 200'ün 180'i tek bir kümede toplanır; çoğu konuda "farklı soru" sayısı yine azdır.
- Anlamı: "Bu konuyu çöz" dediğinde birçok konuda öğrenci birkaç soruyla biter. Metinde "sınırsız soru" yerine "günlük sınır kalkar" denmesinin nedeni budur (#65).
