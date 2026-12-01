# K1000 · Toplam envanter ve ilerleme

> Durum: **TASLAK**. Hiçbir soru "yayına hazır" değildir. Yayın/içe aktarma kararı öğretmen ve ekibindir.
> Bu çalışma D1'e, öğrenci bankasına, main'e ve Production'a dokunmaz; PR #47 dosyaları değiştirilmemiştir.

## Sayılar (1000 hedefine karşı)
| Ölçü | Sayı |
|---|---:|
| Hedef | 1000 |
| Yazılan taslak (tüm partiler) | 60 |
| Elenen (kapılarda kalan, sayıya katılmadı) | 10 |
| Düzeltilen (yanlış şık gerekçesi / konum dengesi) | birden çok soruda düzeltme (ayrıntı aşağıda) |
| **Tüm kapıları geçen** | **50** |
| Öğretmen incelemesi bekleyen | 50 |
| Yayına hazır | 0 |
| **Kalan (1000'e)** | **950** |

Ulaşılan gerçek sayı: **50 / 1000** (p001 + p002). Sayı doldurmak için kusurlu soru eklenmedi.

## Partiler
| Parti | Ders | Yazılan | Elenen | Geçen | Durum |
|---|---|---:|---:|---:|---|
| p001 | mat (TYT) | 34 | 9 | 25 | kapılar geçti; kör inceleme bekliyor |
| p002 | amat (AYT Matematik) | 26 | 1 | 25 | kapılar geçti; kör inceleme bekliyor |

## Parti 001'de elenenler (gerekçeli)
Kapı 3 (kopya/benzerlik) ve elle yapılan kavram taramasıyla, mevcut bankadaki sorunun **sayıları değişmiş hâli** olduğu görülen taslaklar elenmiş ve yerlerine bankada karşılığı bulunmayan sorular yazılmıştır.

| Elenen taslak | Bankada eşleştiği soru | Neden |
|---|---|---|
| EBOB 12 / EKOK 360, biri 72 | gömülü banka: EBOB 6 / EKOK 180, biri 36 | aynı şablon, sayılar değişmiş |
| 5 sayının ortalaması 14, biri çıkarılınca 12 | `f1-mat-039` (6 sayı, 15 → 14) | aynı şablon, sayılar değişmiş |
| Anne yaşı kızın 3 katı, 6 yıl sonra toplam 76 | gömülü banka: Ali/Veli 2 kat, 5 yıl sonra toplam 40 | aynı şablon |
| x² − 5x + k = 0, kök farkı 3 | `f1-mat-038` (x² − 6x + k = 0, fark 2) | aynı şablon |
| 40 kişilik sınıf İngilizce/Almanca (yalnız Almanca) | gömülü banka: 40 kişi, 25/18/5 | aynı kurgu |
| P(x) kalanları 5 ve −1, R(3) | `AKE-YKS-02-AMAT-POL-004` (P(1), P(−2), R(2)) | aynı şablon |
| Torba 4 kırmızı/6 mavi, aynı renk | `f1-mat-035` (aynı torba, iki kırmızı) | aynı senaryo ve sayılar |
| \|2x − 5\| ≤ 7 tam sayı sayısı | gömülü banka: \|2x − 6\| < 4 tam sayı toplamı | aynı aile, yalnız sayı/işlem farkı |
| 3x + 2y = 18, 4x − y = 13, x·y (ikinci tur) | `f1-mat-020` (2x + 3y = 13, x − y = −1, x·y) | aynı şablon |

## Parti 002'de elenen
| Elenen taslak | Bankada eşleştiği soru | Neden |
|---|---|---|
| lim (x→1) (x² − 1)/(√x − 1) | `f1-amat-001` (lim (x→3) (x² − 9)/(x − 3)) | kapı 3 iskelet benzerliği 0,75; kavram (eşlenik) farklı olsa da kuralımız gereği sayıya katılmadı, yerine üstel/trigonometrik limit yazıldı |

Parti 002'de kapıların yakaladığı bir hesap hatası: Q11'de (parabol, m tam sayıları) yazım yöntemi 3, bağımsız tarama 4 verdi; formül (açık aralıktaki tam sayı sayısı = üst − alt − 1) düzeltildi. Bağımsız yöntemin gerçekten işe yaradığının örneğidir.

Not: "ANKARA harfleri" ve "iki mal aynı fiyatla satılıyor" fikirleri, bankada karşılıkları (`f1-mat-032`, `z1-mat-032`, `z2-mat-027`) bulunduğu için yazılmadan bırakıldı.

## Kapı sürecinde bulunan ve düzeltilen hatalar (dürüst kayıt)
1. İlk taslakta bağımsız hesap hepsinde uyuşuyordu ama **yanlış şık gerekçelerinin bir kısmı o değeri üretmiyordu** (ör. "+1 yerine −1" gerekçesi 93 değil 65 verir). Tümü elle yeniden denetlenip düzeltildi veya "denklemi sağlamaz: x = 4 için 2¹⁹" gibi doğrulanabilir gerekçeyle değiştirildi.
2. İlk taslakta doğru şık konumu A3/B5/C8/D9/E0 idi; yanlış şıklar savunulabilir gerekçelerle değiştirilerek A–E 5'er soruya dengelendi.
3. Benzerlik ölçüsü ilk sürümde `²`, `⁵`, `+`, `−` işaretlerini siliyordu (farklı sorular aynı metne dönüşüyordu) ve çok kısa sorularda iskelet ölçüsü şişiyordu. Her ikisi düzeltildi (`kapilar.mjs`).

## Şüpheli / dikkat edilecek sorular (öğretmen önceliği)
Otomatik kapılardan geçti ama bankadaki sorularla **aile benzerliği** taşıyor; öğretmen "yeterince özgün mü" kararını vermeli:

| ID | Yakın soru | Not |
|---|---|---|
| `k1000-p001-mat-006` | `z3-mat-005` (PR #47: x + 1/x = 3 → x⁵ + 1/x⁵) | aynı özdeşlik ailesi; hedef ifade ve işaret farklı |
| `k1000-p001-mat-024` | `f1-mat-034` (iki zar, toplam 7) | iki zar ailesi; koşul (>8) farklı |
| `k1000-p001-mat-009` | `z1-mat-034` (tren-köprü-tünel) | tren-tünel ailesi; veri/istenen farklı |
| `k1000-p001-mat-012` | gömülü banka (Ayşe-Burak yan yana) | yan yana ailesi; burada "olmayan" (tümleyen) |
| `k1000-p001-mat-019` | gömülü banka (köşegen 10, kısa kenar 6 → alan) | dikdörtgen alanı ailesi; burada çevre + köşegen |
| `k1000-p001-mat-008` | `f1-mat-028` (maliyet 240, %25 kâr) | kâr ailesi; burada etiket + indirim zinciri |
| `k1000-p001-mat-017` | gömülü banka (A ve B birlikte çalışıyor) | iş ailesi; burada B yarıda ayrılıyor |
| `k1000-p002-amat-022` | `f1-amat-016` (tan x = 3/4 → sin x) | aynı "tan x verilmiş" ailesi; burada sin 2x isteniyor |
| `k1000-p002-amat-012` | gömülü banka (f(x) = 2x + 3, f⁻¹(7)) | ters fonksiyon ailesi; burada rasyonel fonksiyon |
| `k1000-p002-amat-001`, `-018` | birbirleri (parti içi 0,35) | ikisi de "f(x) = çarpım, f′(a)" kalıbında; öğretmen tek kalıba indirmek isteyebilir |
| `k1000-p001-mat-010` | — | mantık sorusu; zorluk aday 3 |
| `k1000-p001-mat-002`, `-020`, `-021` | — | zorluk aday 3; öğretmen "gerçekten zor mu" diye değerlendirmeli |

## Zorluk adayı (hedef %30/45/25'ten sapma açıkça belirtilir)
Parti 001: kolay 5, orta 16, zor 4 (%20 / %64 / %16). Parti 002: kolay 4, orta 19, zor 2 (%16 / %76 / %8). Hedefe uydurmak için etiket yükseltilmedi; AYT sorularının çoğu iki-üç adımlı olduğundan "orta" yığılıyor. Zor sorular ancak sonraki partilerde gerçekten zor kurgularla eklenebilir. Çok adımlı ya da çok işlem gerektiren sorular "zor" sayılmadı.

## Doğrulama komutları ve gerçek sonuçlar
```powershell
node fabrika/k1000/referans.mjs            # referans korpus: 1316 soru (728 gömülü özet + 399 statik + 189 PR #47)
node fabrika/k1000/dagilim.mjs             # toplam 1000 doğrulaması: "tamam, toplam 1000"
node fabrika/k1000/p001.mjs                # "p001: 25 soru yazıldı; bağımsız hesap hepsinde uyuştu."
node fabrika/k1000/p002.mjs                # "p002: 25 soru yazıldı; bağımsız hesap hepsinde uyuştu."
node fabrika/k1000/kapilar.mjs 2           # "Parti 002: üretilen 25, geçen 25, elenen 0"
node fabrika/k1000/kapilar.mjs 1           # "Parti 001: üretilen 25, geçen 25, elenen 0"
node fabrika/dogrula.mjs fabrika/k1000/partiler/p001.json   # "HATA: 0 · UYARI: 24" (24 uyarı yalnız 'yeni konu adı')
```
`referans.mjs` PR #47 verisini `git fetch origin refs/pull/47/head:refs/remotes/origin/pr47` ile alınan ref'ten okur; PR #47 dosyaları değiştirilmez.

## Devam komutu (sonraki oturum)
Sıradaki: Parti 003 (hedef: `fabrika/rapor/k1000-dagilim.md` içindeki en çok açık veren dersler; sözel ders için öğretmen kör incelemesi gerekir).
1. `git fetch origin refs/pull/47/head:refs/remotes/origin/pr47` ve `node fabrika/k1000/referans.mjs`
2. `fabrika/k1000/p001.mjs` kalıbıyla `p003.mjs` yaz (en fazla 25 soru), `node fabrika/k1000/p003.mjs`
3. `node fabrika/k1000/kapilar.mjs 3`
4. Bu dosyadaki sayıları ve `ilerleme.json` kaydını güncelle.

## Bu çalışmanın sınırları
- Bağımsız hesap **kodla** yapılmıştır; öğretmen incelemesi **değildir**. Yapay zekâ ikinci okuması inceleme sayılmamıştır.
- Konu başlıkları ve güncel müfredat güvenilir kaynakla **doğrulanmadı**.
- Şimdiye kadar yalnız sayısal sorular yazıldı (p001 Temel Matematik, p002 AYT Matematik). Sözel dersler için "kör inceleme" yolu hazırdır ama sözel soru üretilmedi.
- Sayısal-yaklaşık bağımsız yöntemlerde (türev, limit, integral) tolerans soru bazında yazılıdır (`tol`); tam sayılarda eşitlik zorunludur.
- AGENTS.md repo'da (main, PR #47, pilot dalı) bulunamadı; yalnız `fabrika/KURALLAR.md`, `docs/soru-bankasi-sema.md` ve `lib/soru-kanonik.js` esas alındı.
