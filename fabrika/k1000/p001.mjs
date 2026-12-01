// K1000 · Parti 001 · Temel Matematik (TYT) · 25 soru. Çalıştır: node fabrika/k1000/p001.mjs
// Zorluk etiketleri ADAY'dır (tek adımlı = 1, 2-3 adım/yanılgı = 2, vaka analizi + birden çok kavram = 3).
import { yaz, tr } from "./yap.mjs";
const S = "mat";
const gcd = (a, b) => b ? gcd(b, a % b) : a;
const T = [];

// 1 — basamak değeri (denklem sistemi ↔ tarama)
T.push({ s: S, t: "Sayılar ve basamaklar", d: 2, dg: "iki bilinmeyenli kurulum + yer değiştirme", beceri: "basamak değeri modelleme", yontem: "10-99 taraması",
  q: "İki basamaklı bir doğal sayının rakamları yer değiştirdiğinde sayı 27 artmaktadır. Bu sayının rakamları toplamı 11 olduğuna göre, sayı kaçtır?",
  hesap: () => { const b = (11 + 3) / 2, a = 11 - b; return 10 * a + b; },
  bagimsiz: () => { for (let n = 10; n < 100; n++) { const a = Math.floor(n / 10), b = n % 10; if (10 * b + a - n === 27 && a + b === 11) return n; } },
  yanlis: [[29, null, "rakamları toplamı 11'dir ama yer değiştirince 92 − 29 = 63 artar, 27 değil."], [56, null, "rakamlar toplamı 11'dir ama yer değiştirince 65 − 56 = 9 artar."], [65, null, "yer değiştirince 56 olur ve sayı azalır."], [74, null, "yer değiştirince 47 olur; sayı 27 azalır, artmaz."]],
  cozum: n => `Sayı 10a + b olsun. Yer değiştirmiş hâli 10b + a olduğundan (10b + a) − (10a + b) = 9(b − a) = 27 ve b − a = 3 bulunur. a + b = 11 ile birlikte b = 7, a = 4 olur; sayı ${n}'dir.` });

// 2 — 45'e bölünebilme, vaka analizi
T.push({ s: S, t: "Bölme-bölünebilme, EBOB-EKOK", d: 3, dg: "5 ve 9 kuralları birlikte, iki vaka, farklı a değerlerinin toplamı", beceri: "bölünebilme kurallarını birleştirme", yontem: "0000-9999 taraması",
  q: "Dört basamaklı 7a2b sayısı 45 ile tam bölünebilmektedir. Bu koşulu sağlayan a rakamlarının (farklı değerlerinin) toplamı kaçtır?",
  hesap: () => { const as = new Set(); for (const b of [0, 5]) for (let a = 0; a < 10; a++) if ((7 + a + 2 + b) % 9 === 0) as.add(a); return [...as].reduce((x, y) => x + y, 0); },
  bagimsiz: () => { const as = new Set(); for (let n = 7020; n < 7930; n++) { const s = String(n); if (s[0] === "7" && s[2] === "2" && n % 45 === 0) as.add(+s[1]); } return [...as].reduce((x, y) => x + y, 0); },
  yanlis: [[4, null, "yalnız b = 5 durumundaki a = 4 alınmış; b = 0 vakası unutulmuş."], [5, null, "b rakamının alabileceği değerler (0 ve 5) toplanmış; sorulan a değerleridir."], [9, null, "yalnız b = 0 vakası alınmış (a = 0 ve a = 9); b = 5 için a = 4 unutulmuş."], [18, null, "a ve b'nin birlikte toplamı alınmış: (0+0) + (9+0) + (4+5)."]],
  cozum: n => `45 = 5·9 olduğundan sayı hem 5 hem 9 ile bölünmelidir. 5 için b = 0 veya 5. 9 için rakam toplamı 9'un katı olmalıdır. b = 0 ise 9 + a katı olmalı, a = 0 veya 9; b = 5 ise 14 + a katı olmalı, a = 4. Farklı a değerleri 0, 9, 4 ve toplam ${n}'tür.` });

// 4 — iç içe kesir
T.push({ s: S, t: "Rasyonel sayılar", d: 2, dg: "çok adımlı, işaret ve ters çevirme dikkati", beceri: "iç içe rasyonel ifade", yontem: "kayan nokta ile doğrudan değerlendirme",
  q: "1 / (1 − 1 / (1 − 1/3)) işleminin sonucu kaçtır?",
  hesap: () => { const ic = 1 - 1 / 3 * 1; const orta = 1 / ic; const dis = 1 - orta; return 1 / dis; },
  bagimsiz: () => 1 / (1 - 1 / (1 - 1 / 3)),
  yanlis: [[-0.5, "−1/2", "son adımdaki ters çevirme (1 bölü −1/2) yapılmamış."], [0.5, "1/2", "1 − 3/2 işlemi 1/2 bulunmuş (işaret hatası)."], [1.5, "3/2", "iç adımdan sonra durulmuş: 1/(2/3) = 3/2 ara sonuçtur."], [2, "2", "işaret kaybedilmiş: −2 yerine 2 yazılmış."]],
  etiket: v => "−2",
  cozum: n => `En içten başlanır: 1 − 1/3 = 2/3. Sonra 1/(2/3) = 3/2. Sonra 1 − 3/2 = −1/2. Son olarak 1/(−1/2) = ${tr(n)}.` });

// 6 — üs eşitleme
T.push({ s: S, t: "Üslü ve köklü sayılar", d: 1, dg: "tabanı 2'ye çevirip üs eşitleme", beceri: "tabanları eşitleme", yontem: "x tamsayı taraması",
  q: "4^(x+1) · 8^(x−1) = 2^14 olduğuna göre x kaçtır?",
  hesap: () => (14 + 1) / 5,
  bagimsiz: () => { for (let x = -20; x <= 20; x++) if (2 ** (2 * (x + 1)) * 2 ** (3 * (x - 1)) === 2 ** 14) return x; },
  yanlis: [[4, null, "denklemi sağlamaz: x = 4 için 4⁵·8³ = 2¹⁹ olur, 2¹⁴ değil."], [5, null, "denklemi sağlamaz: x = 5 için 4⁶·8⁴ = 2²⁴ olur; 5x = 15 işleminde 5'e bölünmemiş olabilir."], [6, null, "denklemi sağlamaz: x = 6 için 4⁷·8⁵ = 2²⁹ olur, 2¹⁴ değil."], [7, null, "denklemi sağlamaz: x = 7 için 4⁸·8⁶ = 2³⁴ olur, 2¹⁴ değil."]],
  cozum: n => `4 = 2² ve 8 = 2³ olduğundan 2^(2x+2) · 2^(3x−3) = 2^(5x−1) olur. 5x − 1 = 14 ve x = ${n} bulunur.` });

// 7 — eşlenik toplamı
T.push({ s: S, t: "Üslü ve köklü sayılar", d: 2, dg: "iki kesri rasyonelleştirme ve toplama", beceri: "eşlenikle paydayı rasyonelleştirme", yontem: "sayısal değerlendirme",
  q: "1/(√5 − √3) + 1/(√5 + √3) toplamı kaçtır?",
  hesap: () => ((Math.sqrt(5) + Math.sqrt(3)) + (Math.sqrt(5) - Math.sqrt(3))) / 2,
  bagimsiz: () => 1 / (Math.sqrt(5) - Math.sqrt(3)) + 1 / (Math.sqrt(5) + Math.sqrt(3)),
  etiket: () => "√5",
  yanlis: [[Math.sqrt(5) / 2, "√5/2", "payların toplamı 2√5 bulunduktan sonra ortak payda 2 ile bir kez daha bölünmüş."], [(Math.sqrt(5) + Math.sqrt(3)) / 2, "(√5+√3)/2", "yalnız birinci kesir rasyonelleştirilmiş; ikinci kesir unutulmuş."], [2, "2", "paydaların çarpımı 5 − 3 = 2 cevap sanılmış."], [2 * Math.sqrt(5), "2√5", "payların toplamı 2√5 alınmış ama ortak payda 2'ye bölünmemiş."]],
  cozum: n => `1/(√5 − √3) = (√5 + √3)/2 ve 1/(√5 + √3) = (√5 − √3)/2 olur. Toplam (√5 + √3 + √5 − √3)/2 = 2√5/2 = √5'tir (yaklaşık ${tr(n)}).` });

// 8 — özdeşlik
T.push({ s: S, t: "Çarpanlara ayırma, özdeşlikler", d: 2, dg: "tam kare özdeşliği ve işaret", beceri: "özdeşlik kullanma", yontem: "köklerin sayısal çözümü",
  q: "x − 1/x = 3 olduğuna göre x² + 1/x² ifadesinin değeri kaçtır?",
  hesap: () => 3 * 3 + 2,
  bagimsiz: () => { const x = (3 + Math.sqrt(13)) / 2; return Math.round((x * x + 1 / (x * x)) * 1e9) / 1e9; },
  yanlis: [[6, null, "3·2 işlemi yapılmış; özdeşlik kullanılmamış."], [7, null, "x² + 1/x² = 9 + 2 yerine 9 − 2 işlemi yapılmış."], [9, null, "(x − 1/x)² = 9 değeri doğrudan sonuç sanılmış; −2 terimi hesaba katılmamış."], [5, null, "x − 1/x = 3 değerine 2 eklenmiş (3 + 2); karesi alınmamış."]],
  cozum: n => `(x − 1/x)² = x² − 2 + 1/x² olduğundan 9 = x² + 1/x² − 2 yazılır. Buradan x² + 1/x² = 9 + 2 = ${n} bulunur.` });

// 9 — ters orantı
T.push({ s: S, t: "Oran-orantı", d: 2, dg: "ters orantıyı kurma", beceri: "ters orantı", yontem: "tamsayı üçlüsü araması",
  q: "Toplamları 36 olan üç sayı, 2, 3 ve 6 ile ters orantılıdır. Bu sayıların en büyüğü kaçtır?",
  hesap: () => { const k = 36 / (3 + 2 + 1); return 3 * k; },
  bagimsiz: () => { for (let a = 1; a < 36; a++) for (let b = 1; a + b < 36; b++) { const c = 36 - a - b; if (a * 2 === b * 3 && b * 3 === c * 6) return Math.max(a, b, c); } },
  yanlis: [[6, null, "en küçük sayı (6 ile ilişkili) bulunmuş."], [12, null, "ortanca sayı bulunmuş."], [24, null, "toplamdan ortanca sayı çıkarılmış (36 − 12)."], [30, null, "toplamdan en küçük sayı çıkarılmış (36 − 6)."]],
  cozum: n => `Ters orantıda a·2 = b·3 = c·6 = m olur; a = m/2, b = m/3, c = m/6. Oranlar 3 : 2 : 1 çıkar. 3k + 2k + k = 36 ve k = 6 olur. En büyük sayı 3k = ${n}'dir.` });

// 10 — kâr / indirim
T.push({ s: S, t: "Yüzde-kâr-zarar", d: 2, dg: "iki yüzde, farklı taban", beceri: "kâr-indirim zinciri", yontem: "adım adım fiyat hesabı",
  q: "Maliyeti 400 TL olan bir ürünün etiketi, maliyetinin %25 fazlası olarak yazılıyor. Ürün etiket fiyatı üzerinden %10 indirimle satılırsa kâr kaç TL olur?",
  hesap: () => 400 * 1.25 * 0.9 - 400,
  bagimsiz: () => { let et = 400 + 400 * 25 / 100; let sat = et - et * 10 / 100; return sat - 400; },
  yanlis: [[40, null, "indirim tutarı maliyetin %10'u (400·0,10) olarak alınmış."], [60, null, "%25 − %10 = %15 kâr varsayılıp 400·0,15 hesaplanmış."], [100, null, "indirim hiç uygulanmamış; etiket fiyatındaki kâr bulunmuş."], [450, null, "satış fiyatı bulunmuş; kâr için maliyetin çıkarılması unutulmuş."]],
  cozum: n => `Etiket fiyatı 400·1,25 = 500 TL'dir. %10 indirimle satış fiyatı 500·0,90 = 450 TL olur. Kâr 450 − 400 = ${n} TL'dir.` });

// 12 — tünel
T.push({ s: S, t: "Hareket problemleri", d: 2, dg: "birim dönüşümü ve toplam yol", beceri: "hareket + birim dönüşümü", yontem: "konum simülasyonu",
  q: "Boyu 120 m olan bir tren, saatte 54 km sabit hızla gitmektedir. Bu tren boyu 480 m olan bir tünele girdiği andan tamamen çıktığı ana kadar kaç saniye geçer?",
  hesap: () => (120 + 480) / (54 * 1000 / 3600),
  bagimsiz: () => { let t = 0, on = 0; const v = 15; while (true) { on += v; t++; if (on - 120 >= 480) return t; } },
  yanlis: [[8, null, "yalnız tren boyu (120 m) dikkate alınmış: 120/15."], [24, null, "tünel boyundan tren boyu çıkarılmış: (480 − 120)/15."], [32, null, "yalnız tünel boyu dikkate alınmış: 480/15."], [48, null, "tren boyu iki kez toplanmış: (480 + 2·120)/15."]],
  cozum: n => `54 km/sa = 54·1000/3600 = 15 m/s'dir. Tren, tünele girişten tamamen çıkışa kadar 120 + 480 = 600 m yol alır. Süre 600/15 = ${n} saniyedir.` });

// 14 — mantık: doğruluk değeri
T.push({ s: S, t: "Mantık (önermeler)", d: 3, dg: "koşullu önermenin yanlış olma koşundan değer çıkarma, beş bileşiği değerlendirme", beceri: "doğruluk tablosu çıkarımı", yontem: "8 olası atamanın taranması",
  q: "p, q, r önermeleri için (p ⇒ q) önermesi yanlış, (q ∨ r) önermesi doğrudur. Buna göre aşağıdaki bileşik önermelerden hangisinin doğruluk değeri 1'dir?",
  sirali: false, konum: 3, tur: "mantik",
  hesap: () => "(p ∧ r) ∧ q'",
  bagimsiz: () => { const sonuc = []; for (const p of [0, 1]) for (const q of [0, 1]) for (const r of [0, 1]) { if (!(p && !q) === false) continue; } const gecerli = []; for (const p of [0, 1]) for (const q of [0, 1]) for (const r of [0, 1]) if (((!p || q) ? 1 : 0) === 0 && (q || r)) gecerli.push({ p, q, r }); if (gecerli.length !== 1) return "belirsiz"; const { p, q, r } = gecerli[0]; const o = { "p ∧ q": p && q, "q ⇔ r": q === r, "p' ∨ q": !p || q, "(p ∧ r) ∧ q'": p && r && !q, "r' ∨ q": !r || q }; const dogru = Object.keys(o).filter(k => o[k]); return dogru.length === 1 ? dogru[0] : "birden çok"; },
  yanlis: [["p ∧ q", null, "p = 1, q = 0 olduğundan p ∧ q = 0 olur."], ["q ⇔ r", null, "q = 0, r = 1 farklı değerli olduğundan q ⇔ r yanlıştır."], ["p' ∨ q", null, "p' = 0 ve q = 0 olduğundan p' ∨ q = 0 olur (bu ifade p ⇒ q ile aynıdır, o da yanlış verilmiştir)."], ["r' ∨ q", null, "r' = 0 ve q = 0 olduğundan r' ∨ q = 0 olur."]],
  cozum: n => `p ⇒ q yalnız p = 1 ve q = 0 iken yanlıştır; yani p = 1, q = 0. (q ∨ r) doğru ve q = 0 olduğundan r = 1 olur. Seçenekler değerlendirilir: (p ∧ r) ∧ q' = 1 ∧ 1 ∧ 1 = 1, diğer dördü 0 çıkar.` });

// 15 — bileşke fonksiyon
T.push({ s: S, t: "Fonksiyonlar", d: 2, dg: "bileşkeden iç fonksiyonu bulma", beceri: "bileşke fonksiyon", yontem: "değer arayarak g(4) bulma",
  q: "f(x) = 2x + 3 ve (f∘g)(x) = 6x − 1 olduğuna göre g(4) kaçtır?",
  hesap: () => { const gx = x => (6 * x - 1 - 3) / 2; return gx(4); },
  bagimsiz: () => { for (let y = -200; y <= 200; y++) if (2 * y + 3 === 6 * 4 - 1) return y; },
  yanlis: [[11, null, "g(x) = 3x − 1 bulunmuş (−1 doğrudan alınmış, 3 çıkarılmamış)."], [13, null, "(6x − 1 + 3)/2 yazılmış: 3 çıkarılacakken eklenmiş."], [23, null, "(f∘g)(4) = 23 değeri g(4) sanılmış."], [31, null, "g(f(4)) hesaplanmış; bileşke sırası ters çevrilmiş."]],
  cozum: n => `f(g(x)) = 2g(x) + 3 = 6x − 1 olduğundan g(x) = (6x − 4)/2 = 3x − 2 olur. g(4) = 12 − 2 = ${n} bulunur.` });

// 18 — yan yana olmama
T.push({ s: S, t: "Permütasyon-kombinasyon-olasılık", d: 2, dg: "tümleyen sayma", beceri: "tümleyen yöntemi ile sayma", yontem: "tüm 120 sıralamayı üretme",
  q: "Ali ve Veli'nin de aralarında bulunduğu 5 kişi bir sıraya diziliyor. Ali ile Veli'nin yan yana olmadığı kaç farklı dizilişi vardır?",
  hesap: () => 120 - 2 * 24,
  bagimsiz: () => { const kisi = [0, 1, 2, 3, 4]; let say = 0; const uret = (a, k) => { if (k === a.length) { if (Math.abs(a.indexOf(0) - a.indexOf(1)) !== 1) say++; return; } for (let i = k; i < a.length; i++) { [a[k], a[i]] = [a[i], a[k]]; uret(a, k + 1); [a[k], a[i]] = [a[i], a[k]]; } }; uret(kisi, 0); return say; },
  yanlis: [[24, null, "iki kişiyi bir blok sayıp 4! hesaplanmış; blok içi sıra (2!) ve tümleyen alınmamış."], [48, null, "yan yana olanların sayısı (2·4!) bulunmuş; toplamdan çıkarılmamış."], [96, null, "120 − 24 hesaplanmış; blok içi sıralama 2! ile çarpılmamış."], [120, null, "kısıtlama hiç dikkate alınmamış; 5! alınmış."]],
  cozum: n => `Toplam dizilişler 5! = 120'dir. Ali ile Veli yan yana ise bir blok gibi düşünülür: 4! · 2! = 48 diziliş. Yan yana olmayanlar 120 − 48 = ${n}'dir.` });

// 21 — özyinelemeli dizi
T.push({ s: S, t: "Sayısal mantık / akıl yürütme", d: 2, dg: "kural çıkarma ve ardışık uygulama", beceri: "özyinelemeli örüntü", yontem: "kapalı form 3·2^(n−1) − 1",
  q: "İlk terimi 2 olan bir dizide her terim, kendisinden önceki terimin 2 katının 1 fazlasıdır. Bu dizinin 6. terimi kaçtır?",
  hesap: () => { let a = 2; for (let i = 2; i <= 6; i++) a = 2 * a + 1; return a; },
  bagimsiz: () => 3 * 2 ** 5 - 1,
  yanlis: [[47, null, "5. terim bulunmuş; bir terim eksik sayılmış."], [65, null, "kuralda +1 yerine −1 uygulanmış: 2, 3, 5, 9, 17, 33, ..."], [94, null, "son adımda +1 unutulmuş (2·47)."], [96, null, "kapalı formdaki −1 unutulmuş: 3·2^5."]],
  cozum: n => `Terimler 2, 5, 11, 23, 47 olarak ilerler; 6. terim 2·47 + 1 = ${n} olur. Kapalı form a(n) = 3·2^(n−1) − 1 ile de a(6) = 96 − 1 = ${n} çıkar.` });

// 22 — özdeşlik ile işlem
T.push({ s: S, t: "Çarpanlara ayırma, özdeşlikler", d: 1, dg: "iki kare farkı özdeşliğini fark etme", beceri: "özdeşlikle kolay hesaplama", yontem: "doğrudan çarpma ve karekök",
  q: "√(998 · 1002 + 4) işleminin sonucu kaçtır?",
  hesap: () => Math.sqrt(1000 * 1000 - 4 + 4),
  bagimsiz: () => Math.sqrt(998 * 1002 + 4),
  yanlis: [[1004, null, "1000 sonucuna 4 eklenmiş (kök dışına taşınmış)."], [998, null, "çarpanlardan küçüğü alınmış."], [1002, null, "çarpanlardan büyüğü alınmış."], [2000, null, "998 + 1002 toplamı alınmış."]],
  cozum: n => `998·1002 = (1000 − 2)(1000 + 2) = 1000² − 4 olur. 4 eklenince 1000² kalır ve kök ${n} bulunur.` });

// 23 — kesirli denklem
T.push({ s: S, t: "Denklem çözme", d: 1, dg: "payda eşitleme, işaret dikkati", beceri: "kesirli denklem", yontem: "x taraması",
  q: "(x + 3)/2 − (2x − 1)/3 = 1 denkleminin çözümü olan x kaçtır?",
  hesap: () => { const x = 11 - 6; return x; },
  bagimsiz: () => { for (let x = -100; x <= 100; x += 0.5) if (Math.abs((x + 3) / 2 - (2 * x - 1) / 3 - 1) < 1e-9) return x; },
  yanlis: [[6, null, "6 ile genişletilmiş sağ taraf cevap sanılmış."], [10, null, "6 ile genişletirken sağ taraftaki 1, 6 ile çarpılmamış: −x + 11 = 1."], [11, null, "−x + 11 = 6 denklemindeki sabit 11 cevap sanılmış."], [17, null, "−x + 11 = 6 yerine x = 11 + 6 yazılmış."]],
  cozum: n => `Her iki taraf 6 ile çarpılır: 3(x + 3) − 2(2x − 1) = 6. Açılırsa 3x + 9 − 4x + 2 = 6 olur ve −x + 11 = 6'dan x = ${n} bulunur.` });

// 24 — karışım
T.push({ s: S, t: "Karışım problemleri", d: 2, dg: "iki bilinen derişimden denklem", beceri: "karışım denklemi", yontem: "x taraması",
  q: "%20'lik 30 litre tuzlu su ile %50'lik x litre tuzlu su karıştırılınca %40'lık tuzlu su elde ediliyor. x kaçtır?",
  hesap: () => 30 * (40 - 20) / (50 - 40),
  bagimsiz: () => { for (let x = 1; x < 500; x++) if (Math.abs((30 * 0.2 + x * 0.5) / (30 + x) - 0.4) < 1e-9) return x; },
  yanlis: [[15, null, "uzaklıklar ters kullanılmış: 30·10/20."], [30, null, "iki karışımın eşit miktarda olduğu varsayılmış."], [40, null, "karışımın yüzdesi (%40) litre olarak alınmış."], [20, null, "derişim farkı %40 − %20 = 20 cevap sanılmış."]],
  cozum: n => `Tuz miktarı korunur: 0,20·30 + 0,50·x = 0,40·(30 + x). Buradan 6 + 0,5x = 12 + 0,4x ve 0,1x = 6, x = ${n} bulunur.` });

// 25 — işçi problemi
T.push({ s: S, t: "İşçi-havuz problemleri", d: 2, dg: "kısmi iş ve kalan iş", beceri: "iş problemi", yontem: "gün gün birikimli iş",
  q: "Bir işi A tek başına 10 günde, B tek başına 15 günde bitirebilmektedir. İkisi birlikte 3 gün çalıştıktan sonra B işi bırakıyor. Kalan işi A tek başına kaç günde bitirir?",
  hesap: () => { const bir = 1 / 10 + 1 / 15, kalan = 1 - 3 * bir; return kalan / (1 / 10); },
  bagimsiz: () => { let is = 0; for (let g = 0; g < 3; g++) is += 0.1 + 1 / 15; let gun = 0; while (is < 1 - 1e-9) { is += 0.1; gun++; } return gun; },
  yanlis: [[3, null, "birlikte çalışılan gün sayısı cevap sanılmış."], [6, null, "A ve B'nin birlikte bitirme süresi (6 gün) cevap sanılmış."], [7.5, null, "kalan iş B'nin hızıyla hesaplanmış: (1/2)/(1/15)."], [10, null, "A'nın tüm işi bitirme süresi alınmış; yapılan iş düşülmemiş."]],
  cozum: n => `Birlikte günlük iş 1/10 + 1/15 = 1/6'dır. 3 günde işin 3/6 = 1/2'si biter, 1/2'si kalır. A günde 1/10 yaptığından kalan iş (1/2)/(1/10) = ${n} günde biter.` });


// Y1 — veri: ortalama ile medyan farkı
T.push({ s: S, t: "Veri, tablo ve grafik yorumu", d: 2, dg: "sıralama, çift sayıda veride medyan, ortalama", beceri: "merkezi eğilim ölçüleri", yontem: "sıralayıp ortalama/medyan hesabı (ikinci kod yolu)",
  q: "Bir veri grubu 14, 9, 21, 9, 17, 12, 9, 25 sayılarından oluşmaktadır. Bu veri grubunun aritmetik ortalaması ile medyanı arasındaki fark kaçtır?",
  hesap: () => (116 / 8) - ((12 + 14) / 2),
  bagimsiz: () => { const v = [14, 9, 21, 9, 17, 12, 9, 25].sort((a, b) => a - b); const ort = v.reduce((a, b) => a + b, 0) / v.length; const med = (v[v.length / 2 - 1] + v[v.length / 2]) / 2; return Math.abs(ort - med); },
  yanlis: [[2.5, null, "medyan olarak 12 (sıralı dizinin 4. terimi) alınmış: 14,5 − 12."], [4, null, "medyan ile modun farkı bulunmuş: 13 − 9."], [5.5, null, "ortalama ile modun farkı bulunmuş: 14,5 − 9."], [13, null, "medyanın değeri cevap sanılmış."]],
  cozum: n => `Sayılar sıralanınca 9, 9, 9, 12, 14, 17, 21, 25 olur. Toplam 116 ve ortalama 116/8 = 14,5'tir. Terim sayısı çift olduğundan medyan 4. ve 5. terimin ortalamasıdır: (12 + 14)/2 = 13. Fark 14,5 − 13 = ${tr(n)} bulunur.` });

// Y2 — çevre ve köşegenden alan (özdeşlik)
T.push({ s: S, t: "Çarpanlara ayırma, özdeşlikler", d: 2, dg: "(a+b)² özdeşliğini iki bağıntıdan ab'ye taşıma", beceri: "özdeşlikle çarpım bulma", yontem: "tamsayı kenar çiftlerini tarama",
  q: "Çevresi 34 cm ve köşegen uzunluğu 13 cm olan bir dikdörtgenin alanı kaç cm²'dir?",
  hesap: () => ((17 * 17) - 169) / 2,
  bagimsiz: () => { for (let a = 1; a <= 17; a++) for (let b = a; b <= 17; b++) if (2 * (a + b) === 34 && a * a + b * b === 169) return a * b; },
  yanlis: [[17, null, "yarı çevre (a + b = 17) cevap sanılmış."], [30, null, "dik üçgenin alanı (ab/2) bulunmuş; dikdörtgenin alanı ab'dir."], [120, null, "(a + b)² − köşegen² = 2ab değeri cevap sanılmış; 2'ye bölünmemiş."], [169, null, "köşegenin karesi (a² + b²) cevap sanılmış."]],
  cozum: n => `Kenarlar a ve b olsun. Çevreden a + b = 17, köşegenden a² + b² = 169 olur. (a + b)² = a² + b² + 2ab olduğundan 289 = 169 + 2ab ve ab = 60 bulunur. Alan ${n} cm²'dir (kenarlar 5 ve 12).` });

// Y3 — mutlak değerli ifadenin en küçük değeri
T.push({ s: S, t: "Eşitsizlik ve mutlak değer", d: 3, dg: "ifadenin minimum aralığını bulup tam sayıları sayma (iki aşama, yanılgı çeşitli)", beceri: "sayı doğrusunda uzaklık yorumu", yontem: "−50..50 taraması",
  q: "x bir tam sayı olmak üzere |x − 2| + |x − 6| ifadesi en küçük değerini kaç farklı x değeri için alır?",
  hesap: () => 6 - 2 + 1,
  bagimsiz: () => { let min = Infinity, say = 0; for (let x = -50; x <= 50; x++) { const v = Math.abs(x - 2) + Math.abs(x - 6); if (v < min) { min = v; say = 1; } else if (v === min) say++; } return say; },
  yanlis: [[1, null, "yalnız orta nokta x = 4 düşünülmüş."], [2, null, "yalnız uç değerler x = 2 ve x = 6 sayılmış."], [3, null, "uçlar dışarıda bırakılmış: yalnız 3, 4, 5 sayılmış."], [4, null, "ifadenin en küçük değeri (4) cevap sanılmış."]],
  cozum: n => `|x − 2| + |x − 6| ifadesi, x'in sayı doğrusunda 2 ve 6 noktalarına uzaklıkları toplamıdır. x, 2 ile 6 arasında (uçlar dahil) olduğunda toplam 6 − 2 = 4 olur ve bu en küçük değerdir. Bu aralıktaki tam sayılar 2, 3, 4, 5, 6'dır; sayısı ${n}'tir.` });

// Y4 — sıralı üçlü sayma
T.push({ s: S, t: "Sayılar ve basamaklar", d: 3, dg: "vaka ayırma (a=1,2,3) ve sıralı üçlü sayma; vaka unutma yanılgıları", beceri: "sistematik sayma", yontem: "1-12 üçlü taraması",
  q: "a < b < c olacak biçimde a, b, c pozitif tam sayıları için a + b + c = 12 olduğuna göre, kaç farklı (a, b, c) üçlüsü yazılabilir?",
  hesap: () => { let s = 0; for (let a = 1; a <= 3; a++) for (let b = a + 1; b <= 12; b++) { const c = 12 - a - b; if (c > b) s++; } return s; },
  bagimsiz: () => { let s = 0; for (let a = 1; a <= 12; a++) for (let b = 1; b <= 12; b++) for (let c = 1; c <= 12; c++) if (a < b && b < c && a + b + c === 12) s++; return s; },
  yanlis: [[3, null, "a = 1 vakası unutulmuş: yalnız (2,3,7), (2,4,6), (3,4,5) sayılmış."], [4, null, "yalnız a = 1 vakası sayılmış: (1,2,9), (1,3,8), (1,4,7), (1,5,6)."], [5, null, "a = 1 vakasındaki 4 üçlüye a = 2 vakasından yalnız (2,3,7) eklenmiş."], [6, null, "a = 3 vakası unutulmuş: a = 1'den 4, a = 2'den 2 üçlü sayılmış."]],
  cozum: n => `a en fazla 3 olabilir (a ≥ 4 için a + b + c ≥ 4 + 5 + 6 = 15 > 12). a = 1 ise b + c = 11 için (2,9), (3,8), (4,7), (5,6) vardır: 4 üçlü. a = 2 ise b + c = 10 için (3,7), (4,6): 2 üçlü. a = 3 ise b + c = 9 için (4,5): 1 üçlü. Toplam 4 + 2 + 1 = ${n} üçlü bulunur.` });

// Y5 — 6'nın katlarının toplamı
T.push({ s: S, t: "Bölme-bölünebilme, EBOB-EKOK", d: 1, dg: "aritmetik toplama formülü, son terimi doğru belirleme", beceri: "katların toplamı", yontem: "1-50 taraması",
  q: "1'den 50'ye kadar (1 ve 50 dahil) 6 ile tam bölünebilen doğal sayıların toplamı kaçtır?",
  hesap: () => 6 * (8 * 9 / 2),
  bagimsiz: () => { let t = 0; for (let n = 1; n <= 50; n++) if (n % 6 === 0) t += n; return t; },
  yanlis: [[8, null, "6'nın katlarının adedi (8) cevap sanılmış."], [48, null, "son terim (48) cevap sanılmış."], [270, null, "50'den büyük olan 54 de toplama katılmış (6·(1+…+9))."], [1275, null, "1'den 50'ye kadar tüm doğal sayıların toplamı alınmış."]],
  cozum: n => `6'nın katları 6, 12, 18, …, 48'dir ve 6·k (k = 1, …, 8) biçimindedir. Toplam 6·(1 + 2 + … + 8) = 6·36 = ${n} olur.` });

// Y6 — devirli ondalık sayı
T.push({ s: S, t: "Rasyonel sayılar", d: 1, dg: "devirli ondalık kuralı, tek adım", beceri: "devirli ondalığı kesre çevirme", yontem: "ondalık değerin sayısal karşılaştırması",
  q: "0,363636... şeklinde devam eden devirli ondalık sayı aşağıdakilerden hangisine eşittir?",
  hesap: () => 36 / 99,
  bagimsiz: () => { let s = 0; for (let k = 1; k <= 40; k++) s += 36 / 100 ** k; return s; },
  etiket: () => "4/11",
  yanlis: [[4 / 111, "4/111", "paydada 999 kullanılmış (üç hane devri gibi): 36/999."], [9 / 25, "9/25", "devirli olduğu unutulup 0,36 = 36/100 alınmış."], [2 / 5, "2/5", "payda 90 alınmış (devirsiz kısmı varmış gibi): 36/90."], [4, "4", "payda 9 alınmış: 36/9."]],
  cozum: n => `Devri iki haneli (36) ve devirsiz kısım yoktur. Sayı 36/99 = 4/11 olur. Kontrol: 4/11 = 0,363636...` });

// Y7 — zar toplamı
T.push({ s: S, t: "Permütasyon-kombinasyon-olasılık", d: 2, dg: "36 durumdan koşula uyanları sayma", beceri: "örnek uzay ve olasılık", yontem: "36 durumun taranması",
  q: "Hilesiz bir zar art arda iki kez atılıyor. Gelen sayıların toplamının 8'den büyük olma olasılığı kaçtır?",
  hesap: () => (4 + 3 + 2 + 1) / 36,
  bagimsiz: () => { let s = 0; for (let a = 1; a <= 6; a++) for (let b = 1; b <= 6; b++) if (a + b > 8) s++; return s / 36; },
  etiket: () => "5/18",
  yanlis: [[4 / 36, "1/9", "yalnız toplamın 9 olduğu durumlar (4 durum) sayılmış."], [6 / 36, "1/6", "toplamı 10 ve üstü olanlar (3 + 2 + 1 = 6 durum) sayılmış."], [7 / 36, "7/36", "yalnız toplamı 9 ve 10 olanlar (4 + 3 = 7 durum) sayılmış."], [9 / 36, "1/4", "toplamı 12 olan durum unutulmuş: 4 + 3 + 2 = 9 durum."]],
  cozum: n => `Toplam 6·6 = 36 durum vardır. Toplamı 9 olan 4, 10 olan 3, 11 olan 2, 12 olan 1 durum vardır; 4 + 3 + 2 + 1 = 10 durum. Olasılık 10/36 = 5/18 olur.` });

// Y8 — çoklu kalan
T.push({ s: S, t: "Bölme-bölünebilme, EBOB-EKOK", d: 2, dg: "EKOK'tan türetme ve en küçük üç basamaklı koşulu", beceri: "ortak kalan koşulu", yontem: "100-999 taraması",
  q: "3, 4 ve 6 ile bölündüğünde her seferinde 1 kalanını veren en küçük üç basamaklı doğal sayı kaçtır?",
  hesap: () => 12 * 9 + 1,
  bagimsiz: () => { for (let n = 100; n < 1000; n++) if (n % 3 === 1 && n % 4 === 1 && n % 6 === 1) return n; },
  yanlis: [[97, null, "12·8 + 1 = 97 üç basamaklı değildir; iki basamaklı."], [120, null, "12'nin katı (kalan 0) alınmış; kalan 1 değil."], [121, null, "bir sonraki sayı alınmış: 12·10 + 1."], [133, null, "iki sonraki sayı alınmış: 12·11 + 1."]],
  cozum: n => `Sayıdan 1 çıkarılırsa 3, 4 ve 6'nın hepsine bölünür; yani n − 1, EKOK(3, 4, 6) = 12'nin katıdır: n = 12k + 1. En küçük üç basamaklı için 12k + 1 ≥ 100 ve k = 9'dur. n = ${n} bulunur.` });

yaz(1, T);
