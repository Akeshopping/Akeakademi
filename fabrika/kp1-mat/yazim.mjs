// kp1 · 25 (+ eleme payı) TYT Matematik kalite pilotu · YAZIM dosyası (taslak, öğrenciye yayımlanmadı)
// Doğru şık ve çeldiriciler burada FORMÜLLE hesaplanır; her çeldirici bir öğrenci hatasının kodla hesaplanmış sonucudur.
// Bağımsız doğrulama bu dosyadan AYRIDIR: kp1-mat/bagimsiz.py (tam tarama / kesin kesir aritmetiği; formül tekrar çalıştırılmaz).
import { tr } from "../lib.mjs";
const gcd = (a, b) => (b ? gcd(b, a % b) : Math.abs(a));
export const Fr = (n, d = 1) => { if (d < 0) { n = -n; d = -d; } const g = gcd(n, d) || 1; return { n: n / g, d: d / g }; };
const T = (a, b) => Fr(a.n * b.d + b.n * a.d, a.d * b.d), Cx = (a, b) => Fr(a.n * b.d - b.n * a.d, a.d * b.d), Cp = (a, b) => Fr(a.n * b.n, a.d * b.d), Bl = (a, b) => Fr(a.n * b.d, a.d * b.n);
const I = n => Fr(n);
export const deger = f => f.n / f.d;
export const goster = f => (f.d === 1 ? tr(f.n) : (f.n < 0 ? "−" : "") + Math.abs(f.n) + "/" + f.d);
const C = (n, k) => { if (k < 0 || k > n) return 0; let r = 1; for (let i = 1; i <= k; i++) r = (r * (n - k + i)) / i; return Math.round(r); };
const fak = n => (n <= 1 ? 1 : n * fak(n - 1));

// Her taslak: k (taslak kimliği), t (konu), d, beceri, kurgu, zor (zorluk gerekçesi), ikinciYontem, q, hesap() -> {dogru, yanlis:[[Fr, hata]...], cozum:[adımlar]}
export const TASLAKLAR = [
// ---------------- OLASILIK
{ k: "O1", t: "Olasılık", d: 2, beceri: "sıralı çiftlerde koşullu sayma (geri koymadan çekiliş)", kurgu: "numaralı kartlar; ilk kart 3'ün katı, ikinci kart ilkinden küçük",
  zor: "İki koşulun birlikte izlenmesi ve 'ikinci kart küçük' olma sayısının ilk karta göre değişmesi gerekir; ama tek aşamalı sayma olduğundan orta.",
  ikinciYontem: "Python: 1–9 arası tüm sıralı (i, j), i≠j çiftlerinin tam taraması.",
  q: "Bir torbada 1'den 9'a kadar numaralandırılmış 9 özdeş kart vardır. Torbadan rastgele ve geri koymadan ard arda iki kart çekiliyor. Birinci kartın numarasının 3'ün katı olması ve ikinci kartın numarasının birinci kartın numarasından küçük olması olasılığı kaçtır?",
  hesap() { let ok = 0, ilkOlas = 0; for (const k of [3, 6, 9]) ok += k - 1; const top = 9 * 8; const dogru = Fr(ok, top);
    const yarim = Cp(Fr(3, 9), Fr(1, 2)), geri = Fr(ok, 81), sirasiz = Fr(ok, C(9, 2)), yalniz = Fr(3, 9), buyuk = Fr([3, 6, 9].reduce((s, k) => s + (9 - k), 0), top);
    return { dogru, yanlis: [[yarim, "İkinci kartın küçük olma olasılığını her zaman 1/2 sanmak (kartın sayısı değiştikçe seçenek sayısı da değişir)"], [geri, "Kartları geri koyarak çekilmiş gibi 9·9 = 81 sıralı çift almak"], [sirasiz, "Paydada sıralı çift yerine sırasız çift sayısı C(9,2) = 36 almak"], [yalniz, "İkinci koşulu unutup yalnız birinci kartın 3'ün katı olma olasılığını vermek"], [buyuk, "'Küçük' yerine 'büyük' koşulunu saymak"]],
      cozum: [`Sıralı çiftlerin sayısı 9·8 = ${top}.`, `Birinci kart 3 ise ikinci kart 1 ya da 2 olabilir: 2 durum; 6 ise 5 durum; 9 ise 8 durum.`, `İstenen durum sayısı 2 + 5 + 8 = ${ok}.`, `Olasılık = ${ok}/${top} = ${goster(dogru)}.`] }; } },
{ k: "O2", t: "Olasılık", d: 2, beceri: "bağımsız olaylarda 'en az iki' için durum ayırma", kurgu: "üç cihaz farklı çalışma olasılıkları; en az ikisi çalışıyor",
  zor: "Üç bağımsız olayda dört durumun (tam iki için üç kol + üçü birden) çarpım toplamı; bilinen kalıp, içgörü gerekmez, yalnız dikkatli sayım. Orta. (İlk etiket zor adayıydı; ölçüte uymadığı için düşürüldü.)",
  ikinciYontem: "Python: 2³ = 8 çalışma/çalışmama sonucunun kesin kesirlerle tam taraması.",
  q: "Birbirinden bağımsız çalışan üç cihazdan birincisi 1/2, ikincisi 2/3, üçüncüsü 3/4 olasılıkla çalışmaktadır. Bu cihazlardan en az ikisinin çalışma olasılığı kaçtır?",
  hesap() { const p = [Fr(1, 2), Fr(2, 3), Fr(3, 4)], q = p.map(x => Cx(I(1), x));
    const hepsi = Cp(Cp(p[0], p[1]), p[2]); const tamIki = T(T(Cp(Cp(p[0], p[1]), q[2]), Cp(Cp(p[0], q[1]), p[2])), Cp(Cp(q[0], p[1]), p[2]));
    const hic = Cp(Cp(q[0], q[1]), q[2]); const tamBir = T(T(Cp(Cp(p[0], q[1]), q[2]), Cp(Cp(q[0], p[1]), q[2])), Cp(Cp(q[0], q[1]), p[2]));
    const dogru = T(hepsi, tamIki); const enAzBir = Cx(I(1), hic), tumleyenHatali = Cx(I(1), tamBir), ort = Bl(T(T(p[0], p[1]), p[2]), I(3));
    return { dogru, yanlis: [[tamIki, "'En az iki' yerine yalnız 'tam iki cihaz çalışır' durumunu hesaplamak (üçünün de çalıştığı durumu unutmak)"], [hepsi, "Yalnız üç cihazın birden çalışma olasılığını vermek"], [enAzBir, "'En az bir cihaz çalışır' olasılığını hesaplamak (1 − hiçbiri)"], [tumleyenHatali, "Tümleyen alırken 'hiçbiri çalışmaz' durumunu da çıkarmayı unutmak: 1 − P(tam bir)"], [ort, "Olasılıkların aritmetik ortalamasını almak"], [Cp(p[0], p[1]), "Yalnız birinci ve ikinci cihazın birlikte çalışma olasılığını (1/2·2/3) vermek"]],
      cozum: [`Üç cihaz için çalışma olasılıkları 1/2, 2/3, 3/4; çalışmama olasılıkları 1/2, 1/3, 1/4.`, `Üçü de çalışır: ${goster(hepsi)}.`, `Tam ikisi çalışır: (1/2·2/3·1/4) + (1/2·1/3·3/4) + (1/2·2/3·3/4) = 1/12 + 1/8 + 1/4 = ${goster(tamIki)}.`, `En az iki: ${goster(hepsi)} + ${goster(tamIki)} = ${goster(dogru)}.`] }; } },
{ k: "O3", t: "Olasılık", d: 2, beceri: "kapsama-dışlama ile tümleyen olasılığı", kurgu: "1–40 kartlar; 4'ün katı ya da 9'un katı olmama",
  zor: "Ortak elemanın (36) iki kez sayılmaması gerekir; ancak tek adımlı kapsama-dışlama olduğundan orta.",
  ikinciYontem: "Python: 1–40 sayılarının tek tek taranması.",
  q: "1'den 40'a kadar (40 dahil) numaralandırılmış 40 özdeş karttan rastgele biri çekiliyor. Çekilen kartın numarasının 4'ün katı da 9'un katı da olmaması (ne 4'ün ne de 9'un katı olması) olasılığı kaçtır?",
  hesap() { const a = Math.floor(40 / 4), b = Math.floor(40 / 9), ab = Math.floor(40 / 36); const dogru = Fr(40 - (a + b - ab), 40);
    return { dogru, yanlis: [[Fr(40 - (a + b), 40), "Ortak eleman 36'yı iki kez çıkarmak (kesişimi eklememek)"], [Fr(a + b - ab, 40), "Olasılık yerine 'en az birinin katı olma' olasılığını vermek"], [Fr(40 - a, 40), "Yalnız 4'ün katı olmama koşulunu dikkate almak"], [Fr(40 - b, 40), "Yalnız 9'un katı olmama koşulunu dikkate almak"], [Fr(a + b, 40), "Birleşimi sayarken kesişimi çıkarmamak"], [Fr(ab, 40), "Yalnız hem 4'ün hem 9'un katı olan kartın (36) olasılığını vermek"]],
      cozum: [`4'ün katları: ${a} tane; 9'un katları: ${b} tane; her ikisinin de katı (36'nın katı): ${ab} tane.`, `4'ün ya da 9'un katı olan: ${a} + ${b} − ${ab} = ${a + b - ab} tane.`, `İstenen: ${40 - (a + b - ab)} tane; olasılık ${goster(dogru)}.`] }; } },
// ---------------- PERMÜTASYON VE KOMBİNASYON
{ k: "P1", t: "Permütasyon ve Kombinasyon", d: 2, beceri: "bölünebilme koşuluyla rakam sayma", kurgu: "1–6 rakamlarıyla, rakamları farklı üç basamaklı sayılar; 4'e bölünebilme",
  zor: "4'e bölünebilme için son iki basamak çiftleri bulunup ilk basamak seçilir; bilinen tek kalıp, koşullar ardışık uygulanır. Kalıp bilindiğinde rutin olduğundan orta. (İlk yazımda zor adayı etiketliydi; ‘şablon dışı içgörü veya birbirini etkileyen koşul’ ölçütüne uymadığı için düşürüldü.)",
  ikinciYontem: "Python: 100–999 arası her sayının rakam kümesi, farklılık ve 4'e bölünebilme açısından taranması.",
  q: "Rakamları birbirinden farklı olan ve yalnızca 1, 2, 3, 4, 5, 6 rakamları kullanılarak yazılabilen üç basamaklı doğal sayılardan kaç tanesi 4 ile tam bölünebilir?",
  hesap() { const sonlar = []; for (const a of [1, 2, 3, 4, 5, 6]) for (const b of [1, 2, 3, 4, 5, 6]) if (a !== b && (10 * a + b) % 4 === 0) sonlar.push(10 * a + b);
    const dogru = I(sonlar.length * 4); const tekrarli = []; for (const a of [1, 2, 3, 4, 5, 6]) for (const b of [1, 2, 3, 4, 5, 6]) if ((10 * a + b) % 4 === 0) tekrarli.push(10 * a + b);
    return { dogru, yanlis: [[I(3 * 5 * 4), "4'e bölünmeyi 'çift sayı olma' ile karıştırmak: son rakam çift ise 3·5·4"], [I(sonlar.length * 5), "İlk basamağı seçerken yalnızca son basamaktaki rakamı dışlayıp ikinci basamaktakini unutmak (8·5)"], [I(sonlar.length * 6), "Rakamların farklı olması koşulunu ilk basamak için uygulamamak (8·6)"], [I(tekrarli.length * 4), "Son iki basamak olarak 44 gibi rakamı tekrarlı çifti de saymak"]],
      cozum: [`Bir sayı, son iki basamağından oluşan sayı 4'ün katıysa 4'e bölünür.`, `Rakamları farklı ve 1–6 rakamlarından oluşan 4'ün katı çiftler: ${sonlar.join(", ")} → ${sonlar.length} çift.`, `Her çift için yüzler basamağına kalan 4 rakamdan biri gelir: ${sonlar.length}·4 = ${deger(dogru)}.`] }; } },
{ k: "P2", t: "Permütasyon ve Kombinasyon", d: 2, beceri: "aralarında sabit sayıda kişi bulunan sıralama", kurgu: "8 kişi bir sıra; Ayşe ile Burak arasında tam iki kişi",
  zor: "Aradaki kişi sayısı sabit sıralama için bilinen kalıp: konum çifti × yer değiştirme × kalanların sıralanışı. Orta. (İlk etiket zor adayıydı; düşürüldü.)",
  ikinciYontem: "Python: 8 kişinin 40.320 permütasyonunun tamamının taranması.",
  q: "Ayşe ve Burak'ın da aralarında bulunduğu 8 kişi bir sıraya diziliyor. Ayşe ile Burak'ın arasında tam olarak iki kişi bulunduğuna göre bu 8 kişi kaç farklı biçimde sıralanabilir?",
  hesap() { const konum = 8 - 3, dogru = I(konum * 2 * fak(6));
    return { dogru, yanlis: [[I(konum * fak(6)), "Ayşe ile Burak'ın kendi aralarındaki sırayı (2!) unutmak"], [I((8 - 2) * 2 * fak(6)), "'Arada iki kişi' yerine 'arada bir kişi' gibi konum çifti saymak (6 konum çifti)"], [I(2 * fak(7)), "Ayşe ile Burak'ı yan yana sayıp 2·7! almak"], [I(2 * konum * 2 * fak(6)), "Ayşe–Burak sırasını iki kez saymak"], [I(konum * 2 * fak(4)), "Kalan altı kişiyi 6! yerine 4! ile sıralamak"], [I(konum * 2), "Yalnız konum çiftini ve yer değiştirmeyi sayıp kalan altı kişinin sıralanışını unutmak"]],
      cozum: [`Ayşe ve Burak arasında 2 kişi varsa konumları arasındaki fark 3'tür: (1,4), (2,5), (3,6), (4,7), (5,8) → ${konum} konum çifti.`, `Her konum çiftinde Ayşe ile Burak 2 biçimde yer değiştirir.`, `Kalan 6 kişi kalan 6 yere 6! = ${fak(6)} biçimde sıralanır.`, `Toplam ${konum}·2·${fak(6)} = ${deger(dogru)}.`] }; } },
{ k: "P3", t: "Permütasyon ve Kombinasyon", d: 1, beceri: "koşullu seçimde doğrusal noktaları dışlama", kurgu: "9 nokta, 4'ü doğrusal; oluşan üçgen sayısı",
  zor: "Tek fikir: doğrusal üçlüler üçgen vermez, C(9,3) − C(4,3). Kolay. (İlk etiket orta; ölçüte göre kolay adayı.)",
  ikinciYontem: "Python: koordinatlı 9 nokta kurulup 84 üçlünün alanının tek tek hesaplanması (varlık denetimi dahil).",
  q: "Bir düzlemde 9 nokta verilmiştir. Bu noktalardan 4'ü aynı bir doğru üzerindedir ve bunun dışında hiçbir üç nokta doğrusal değildir. Köşeleri bu 9 noktadan seçilen kaç farklı üçgen çizilebilir?",
  hesap() { const dogru = I(C(9, 3) - C(4, 3)); const dis = 5;
    return { dogru, yanlis: [[I(C(9, 3)), "Doğrusal noktaları hiç dışlamadan C(9,3) almak"], [I(C(9, 3) - 1), "Doğrusal dörtlüyü tek bir 'bozuk' durum sayıp 1 çıkarmak"], [I(C(9, 3) - C(4, 2)), "Doğrusal dörtlüden C(4,3) yerine C(4,2) = 6 çıkarmak"], [I(C(dis, 3) + 4 * C(dis, 2)), "Üçgenleri durumlara ayırırken iki köşesi doğrusal noktalardan olanları unutmak: C(5,3) + 4·C(5,2)"], [I(C(dis, 2) * 4), "Yalnız iki köşesi doğrusal dışı, biri doğrusal noktalardan olan üçgenleri saymak: C(5,2)·4"], [I(C(dis, 2) * 4 + C(4, 2) * dis), "Üç köşesi de doğrusal dışı olan üçgenleri (C(5,3)) saymayı unutmak"]],
      cozum: [`9 noktadan 3 nokta seçmenin yolu C(9,3) = ${C(9, 3)}.`, `Aynı doğru üzerindeki 4 noktadan seçilen üçlüler üçgen oluşturmaz: C(4,3) = ${C(4, 3)}.`, `Üçgen sayısı ${C(9, 3)} − ${C(4, 3)} = ${deger(dogru)}.`, `(Doğrulama: C(5,3) + 4·C(5,2) + C(4,2)·5 = ${C(5, 3)} + ${4 * C(5, 2)} + ${C(4, 2) * 5} = ${C(5, 3) + 4 * C(5, 2) + C(4, 2) * 5}.)`] }; } },
// ---------------- FONKSİYONLAR
{ k: "F1", t: "Fonksiyonlar", d: 1, beceri: "özyinelemeli tanımı adım adım uygulamak", kurgu: "f(x+1)=2f(x)−3, f(1)=5; f(4)",
  zor: "Üç ardışık mekanik adım; kavramsal içgörü ve tuzak yok, yalnızca adım sayısı hatası olası. Kolay. (İlk etiket orta; ölçüte göre kolay adayı.)",
  ikinciYontem: "Python: özyinelemeyi döngüyle çalıştırma ve kapalı biçim f(n)=2^n+3 ile ayrı denetleme.",
  q: "Bir f fonksiyonu için f(x + 1) = 2·f(x) − 3 bağıntısı veriliyor. f(1) = 5 olduğuna göre f(4) kaçtır?",
  hesap() { const f = [null, 5]; for (let n = 1; n < 5; n++) f[n + 1] = 2 * f[n] - 3; const dogru = I(f[4]);
    return { dogru, yanlis: [[I(f[3]), "Bir adım eksik uygulamak (f(3) değerini vermek); fonksiyonu doğrusal sanıp aynı farkla (+2) ilerlemek de aynı sonucu verir"], [I(2 * f[3]), "Son adımda 3'ü çıkarmayı unutmak"], [I(f[5]), "Bir adım fazla uygulamak (f(5) değerini vermek)"], [I(8 * 5 - 3), "−3'ü yalnız bir kez çıkarmak: 2³·5 − 3"]],
      cozum: [`f(2) = 2·5 − 3 = ${f[2]}.`, `f(3) = 2·${f[2]} − 3 = ${f[3]}.`, `f(4) = 2·${f[3]} − 3 = ${f[4]}.`] }; } },
{ k: "F2", t: "Fonksiyonlar", d: 3, beceri: "parçalı fonksiyonun bileşkesi ve dal koşulu denetimi", kurgu: "iki kollu f; f(f(x))=7 köklerinin toplamı",
  zor: "İç ve dış fonksiyonda hangi kolun geçerli olduğu iki aşamada denetlenmeli; ara değerin (3) hangi kola düştüğü ve her iki iç değerin kendi koşulunu sağlaması gerekir.",
  ikinciYontem: "Python: x değerlerinin ince ızgarada (1/6 adım) kesin kesirle taranması.",
  q: "f(x) = x + 4, x < 1 ise ve f(x) = 3x − 2, x ≥ 1 ise biçiminde tanımlanan f fonksiyonu için f(f(x)) = 7 denklemini sağlayan x gerçek sayılarının toplamı kaçtır?",
  hesap() { const f = x => (deger(x) < 1 ? T(x, I(4)) : Cx(Cp(I(3), x), I(2)));
    // f(y)=7: y<1 -> y=3 (geçersiz); y>=1 -> y=3. Sonra f(x)=3: x<1 -> x=-1; x>=1 -> 3x-2=3 -> x=5/3
    const x1 = I(-1), x2 = Fr(5, 3); if (!esit(f(f(x1)), I(7)) || !esit(f(f(x2)), I(7))) throw new Error("F2 doğrulama");
    const dogru = T(x1, x2);
    return { dogru, yanlis: [[x1, "Yalnız alt kolu (x < 1) kullanmak: x + 8 = 7"], [x2, "Yalnız üst kolu (x ≥ 1) kullanmak: 9x − 8 = 7"], [Cp(x1, x2), "Toplam yerine çarpımı vermek"], [T(dogru, I(3)), "Ara değer y = 3'ü de x çözümlerine eklemek"]],
      cozum: [`f(y) = 7 için: y < 1 ise y + 4 = 7 → y = 3 (koşula uymaz); y ≥ 1 ise 3y − 2 = 7 → y = 3 (uyar). Yani f(x) = 3 olmalı.`, `f(x) = 3: x < 1 ise x + 4 = 3 → x = −1 (uyar); x ≥ 1 ise 3x − 2 = 3 → x = 5/3 (uyar).`, `Toplam: −1 + 5/3 = ${goster(dogru)}.`] }; } },
{ k: "F3", t: "Fonksiyonlar", d: 2, beceri: "fonksiyonel denklemden denklem sistemi kurmak", kurgu: "f(x)+2f(1−x)=3x+1; f(0)",
  zor: "x yerine 1−x yazma hilesi tek bilinen kalıptır; iki denklemli sistem kurulur. Orta. (İlk etiket zor adayıydı; tek hile olduğu için düşürüldü.)",
  ikinciYontem: "Python: f(x) = 7/3 − 3x kapalı biçiminin birçok x değerinde denklemi sağladığının kesin kesirle denetlenmesi ve (f(0), f(1)) ikilisinin ızgara taraması.",
  q: "f: R → R fonksiyonu her x gerçek sayısı için f(x) + 2·f(1 − x) = 3x + 1 eşitliğini sağladığına göre f(0) kaçtır?",
  hesap() { // x=0: f0 + 2 f1 = 1 ; x=1: f1 + 2 f0 = 4
    const f0 = Fr(7, 3), f1 = Cx(I(4), Cp(I(2), f0)); if (!esit(T(f0, Cp(I(2), f1)), I(1))) throw new Error("F3");
    return { dogru: f0, yanlis: [[Fr(1, 3), "f(0) = f(1) sanıp x = 0 denkleminden 3·f(0) = 1 bulmak"], [Fr(4, 3), "f(0) = f(1) sanıp x = 1 denkleminden 3·f(0) = 4 bulmak"], [Fr(-7, 3), "Denklem sistemini çözerken işaret hatası yapmak"], [f1, "Sorulan f(0) yerine f(1) değerini vermek"], [Fr(5, 3), "İki denklemi yan yana toplayıp 3(f(0) + f(1)) = 5 sonucunu f(0) sanmak"]],
      cozum: [`x = 0 için f(0) + 2f(1) = 1; x = 1 için f(1) + 2f(0) = 4.`, `İkinci denklemden f(1) = 4 − 2f(0); birincide yerine yazılırsa f(0) + 8 − 4f(0) = 1 → f(0) = ${goster(f0)}.`, `(Doğrulama: f(1) = ${goster(f1)}.)`] }; } },
// ---------------- MUTLAK DEĞER
{ k: "M1", t: "Mutlak değer", d: 2, beceri: "parçalı mutlak değer denkleminde kök–aralık denetimi", kurgu: "|x−4|+|2x+2|=13; çözüm toplamı",
  zor: "Üç aralığın ayrı çözülmesi ve ortadaki aralıkta bulunan kökün aralık dışı çıkması izlenmeli; yine de tek tip bir yöntem olduğundan orta.",
  ikinciYontem: "Python: x ekseninin ince ızgarada (1/6 adım) kesirlerle taranması ve her aralık için doğrusal denklemin ayrı çözümü.",
  q: "|x − 4| + |2x + 2| = 13 denkleminin çözüm kümesindeki elemanların toplamı kaçtır?",
  hesap() { const k1 = I(5), k2 = Fr(-11, 3), gecersiz = I(7); const dogru = T(k1, k2);
    return { dogru, yanlis: [[k2, "Yalnız bir kökü (x < −1 aralığındaki) vermek"], [k1, "Yalnız x ≥ 4 aralığındaki kökü vermek"], [T(gecersiz, k2), "Ortadaki aralıktan çıkan x = 7 değerini aralık dışı olduğu hâlde çözüm saymak (7 ile −11/3 toplamı)"], [T(T(k1, k2), gecersiz), "Aralık koşulunu denetlemeden üç kökü de toplamak"], [T(k1, gecersiz), "Aralık dışı kalan x = 7'yi 5 ile toplamak"]],
      cozum: [`Kritik noktalar x = −1 ve x = 4.`, `x ≥ 4: (x − 4) + (2x + 2) = 3x − 2 = 13 → x = 5 (uyar).`, `−1 ≤ x < 4: (4 − x) + (2x + 2) = x + 6 = 13 → x = 7 (aralık dışı, çözüm değil).`, `x < −1: (4 − x) − (2x + 2) = 2 − 3x = 13 → x = −11/3 (uyar).`, `Toplam: 5 − 11/3 = ${goster(dogru)}.`] }; } },
{ k: "M2", t: "Mutlak değer", d: 3, beceri: "parametreli eşitsizlikte tam sayı çözüm sayısı ve uç noktaların tam sayı olması", kurgu: "|2x−m|<7 ve tam 7 tam sayı çözüm; m çift değerleri",
  zor: "Açık aralığın uç noktalarının tam sayı olup olmamasına göre çözüm sayısının değiştiği fark edilmeli (m tek ise 6, m çift ise 7 tam sayı); koşulu sağlayan m değerleri sayılmalı.",
  ikinciYontem: "Python: −7 < m < 12 aralığındaki her tam sayı m için tam sayı çözümlerin tek tek sayılması.",
  q: "m bir tam sayı ve −7 < m < 12 olmak üzere |2x − m| < 7 eşitsizliğinin çözüm kümesinde tam olarak 7 tam sayı bulunduğuna göre m'nin alabileceği değerlerin toplamı kaçtır?",
  hesap() { const sayi = m => { let n = 0; for (let x = -40; x <= 40; x++) if (Math.abs(2 * x - m) < 7) n++; return n; };
    const degerler = []; for (let m = -6; m <= 11; m++) if (sayi(m) === 7) degerler.push(m); const dogru = I(degerler.reduce((s, v) => s + v, 0));
    const tek = []; for (let m = -6; m <= 11; m++) if (sayi(m) === 6) tek.push(m); const hepsi = I([...Array(18).keys()].reduce((s, i) => s + i - 6, 0));
    return { dogru, yanlis: [[I(tek.reduce((s, v) => s + v, 0)), "Uç noktalar tam sayıyken (m tek) 7 çözüm bulunduğunu sanmak: tek m değerlerini toplamak"], [hepsi, "Çözüm sayısı koşulunu hiç kullanmayıp aralıktaki tüm m değerlerini toplamak"], [I(degerler.slice(0, -1).reduce((s, v) => s + v, 0)), "Üst sınıra yakın m = 10 değerini dışarıda bırakmak"], [I(degerler.reduce((s, v) => s + v, 0) + 12), "m < 12 koşulunu gözden kaçırıp m = 12'yi de eklemek"], [I(degerler.slice(1).reduce((s, v) => s + v, 0)), "Alt sınıra yakın m = −6 değerini dışarıda bırakmak"]],
      cozum: [`|2x − m| < 7 ⇔ (m − 7)/2 < x < (m + 7)/2; aralığın uzunluğu 7.`, `m tek ise uç noktalar tam sayıdır ve açık aralıkta 6 tam sayı bulunur; m çift ise uç noktalar yarım tam sayıdır ve 7 tam sayı bulunur.`, `Bu yüzden m çift olmalı: ${degerler.join(", ")}.`, `Toplam ${deger(dogru)}.`] }; } },
{ k: "M3", t: "Mutlak değer", d: 2, beceri: "iki mutlak değer koşulundan tüm değer çiftlerini sayma", kurgu: "|x−3|=5, |y+2|=4; x·y değerlerinin toplamı",
  zor: "Her değişkenin iki değerinin dört çarpımı da bulunmalı; işlem sayısı çok ama kavram tek, bu yüzden orta.",
  ikinciYontem: "Python: x ve y için −50…50 tam sayı taraması; tüm geçerli çiftlerin çarpımlarının toplanması.",
  q: "x ve y gerçek sayıları için |x − 3| = 5 ve |y + 2| = 4 olduğuna göre x·y çarpımının alabileceği farklı değerlerin toplamı kaçtır?",
  hesap() { const xs = [8, -2], ys = [2, -6]; const carp = []; for (const x of xs) for (const y of ys) carp.push(x * y); const dogru = I(carp.reduce((s, v) => s + v, 0));
    const farkliToplam = new Set(carp); if (farkliToplam.size !== 4) throw new Error("M3 çarpımlar farklı değil");
    return { dogru, yanlis: [[I(8 * 2 + -2 * 2), "y için yalnız y = 2 değerini almak"], [I(8 * 2 + 8 * -6), "x için yalnız x = 8 değerini almak"], [I(carp.filter(v => v > 0).reduce((s, v) => s + v, 0)), "Negatif çarpımları unutup yalnız pozitif olanları toplamak"], [I(carp.filter(v => v < 0).reduce((s, v) => s + v, 0)), "Pozitif çarpımları unutup yalnız negatif olanları toplamak"], [I(((8 - 2)) * ((6) + (-2))), "|y + 2| = 4 için y = −2 ± 4 yerine y = 2 ± 4 almak (işaret hatası): (8 − 2)(6 − 2)"]],
      cozum: [`|x − 3| = 5 → x = 8 ya da x = −2; |y + 2| = 4 → y = 2 ya da y = −6.`, `Çarpımlar: 8·2 = 16, 8·(−6) = −48, (−2)·2 = −4, (−2)·(−6) = 12 (dördü de farklı).`, `Toplam: 16 − 48 − 4 + 12 = ${deger(dogru)}.`] }; } },
// ---------------- HAREKET
{ k: "H1", t: "Hareket Problemleri", d: 2, beceri: "zıt ve aynı yönde geçiş süresi ve boy toplamı", kurgu: "iki tren; zıt yönde 12 s, aynı yönde 60 s; yavaş trenin hızı (km/sa)",
  zor: "Her iki durumda yol olarak boyların toplamı alınmalı, iki denklem birlikte çözülmeli ve m/s ↔ km/sa dönüşümü yapılmalı; yine de standart iki denklemli kurgu olduğundan orta.",
  ikinciYontem: "Python: tam sayı m/s hız çiftlerinin taranması (0–200).",
  q: "Boyları 120 m ve 180 m olan iki tren, paralel raylarda zıt yönde birbirine doğru giderken karşılaşmalarından tamamen geçmelerine kadar 12 saniye geçiyor. Aynı yönde giderken ise hızlı olan tren yavaş olan treni tamamen 60 saniyede geçiyor. Buna göre yavaş trenin hızı saatte kaç kilometredir?",
  hesap() { const L = 120 + 180, topl = L / 12, fark = L / 60, hizli = (topl + fark) / 2, yavas = (topl - fark) / 2; const dogru = I(yavas * 3.6);
    return { dogru, yanlis: [[I(hizli * 3.6), "Yavaş yerine hızlı trenin hızını vermek"], [I(topl * 3.6), "İki trenin hızları toplamını (zıt yön hızını) vermek"], [I(fark * 3.6), "Hızlar farkını vermek"], [I(yavas), "Hızı m/s olarak bırakıp km/sa'ye çevirmemek"]],
      cozum: [`Her iki durumda alınan yol, iki trenin boyları toplamı olan ${L} m'dir.`, `Zıt yönde: v₁ + v₂ = ${L}/12 = ${topl} m/s. Aynı yönde: v₁ − v₂ = ${L}/60 = ${fark} m/s.`, `v₁ = ${hizli} m/s, v₂ = ${yavas} m/s. Yavaş trenin hızı ${yavas}·3,6 = ${deger(dogru)} km/sa.`] }; } },
{ k: "H2", t: "Hareket Problemleri", d: 3, beceri: "iki yön süresinden akıntı hızını bulmak", kurgu: "akıntı yönünde 4 sa, ters yönde 6 sa; akıntıyla sürüklenen cismin süresi",
  zor: "Hız bilinmeden yalnız sürelerden akıntı hızının yola oranı bulunmalı; bilinmeyen sayısı (yol, tekne hızı, akıntı) denklem sayısından fazladır ve sonuç yola bağlı olmamalıdır.",
  ikinciYontem: "Python: farklı yol uzunlukları için (tam sayı tekne/akıntı hızı taraması) süre değişmezliğinin denetlenmesi.",
  q: "Bir motorlu tekne, kendi hızı sabit olmak üzere A limanından B limanına akıntı yönünde 4 saatte, B limanından A limanına akıntıya karşı 6 saatte gidiyor. Akıntı hızı sabit olduğuna göre akıntı hızıyla sürüklenen bir tahta parçası A'dan B'ye kaç saatte gider?",
  hesap() { const yol = Fr(1), vc = Fr(1, 4), vk = Fr(1, 6); const akinti = Bl(Cx(vc, vk), I(2)); const dogru = Bl(yol, akinti);
    return { dogru, yanlis: [[Bl(T(I(4), I(6)), I(2)), "İki sürenin aritmetik ortalamasını (5 saat) almak"], [T(I(4), I(6)), "İki süreyi toplamak"], [Bl(yol, Cx(vc, vk)), "Hızlar farkını 2'ye bölmeyi unutup (v₁ − v₂ = 2c) akıntı hızı sanmak"], [Cx(I(6), I(4)), "Süreler farkını (2 saat) cevap sanmak"]],
      cozum: [`Yol 1 birim, tekne hızı v, akıntı c olsun: v + c = 1/4, v − c = 1/6.`, `Taraflar çıkarılırsa 2c = 1/4 − 1/6 = 1/12 → c = 1/24 birim/saat.`, `Tahta parçası c hızıyla gider: 1 ÷ (1/24) = ${deger(dogru)} saat.`] }; } },
// ---------------- İŞ
{ k: "I1", t: "İş problemleri", d: 2, beceri: "kısmi çalışma süresi ve kalan işi ayrı hesaplama", kurgu: "A 20 gün, B 30 gün; birlikte başlayıp A ayrılıyor, B kalan işi 10 günde bitiriyor",
  zor: "İşin iki aşamaya ayrılması ve ortak çalışma hızının kullanılması gerekir; orta.",
  ikinciYontem: "Python: A'nın çalıştığı gün sayısının 1/10 adımla kesin kesir taraması.",
  q: "Bir işi A işçisi tek başına 20 günde, B işçisi tek başına 30 günde bitirebiliyor. İkisi birlikte çalışmaya başlıyor; bir süre sonra A işten ayrılıyor ve işin geri kalanını B tek başına 10 günde bitiriyor. Buna göre A işçisi kaç gün çalışmıştır?",
  hesap() { const a = Fr(1, 20), b = Fr(1, 30), kalan = Cp(I(10), b), ortak = Cx(I(1), kalan), dogru = Bl(ortak, T(a, b));
    return { dogru, yanlis: [[Bl(ortak, a), "Birlikte yapılan işi yalnız A'nın hızına bölmek"], [Bl(ortak, b), "Birlikte yapılan işi yalnız B'nin hızına bölmek"], [Bl(kalan, T(a, b)), "Kalan işi (B'nin 10 günde yaptığı kısmı) ortak hıza bölmek"], [I(10), "A'nın da B'nin kalan çalıştığı kadar (10 gün) çalıştığını sanmak"], [Bl(I(1), T(a, b)), "A ve B'nin işi birlikte bitirme süresini (12 gün) vermek"]],
      cozum: [`A'nın hızı 1/20, B'nin hızı 1/30; birlikte 1/12 iş/gün.`, `B'nin son 10 günde yaptığı iş 10/30 = 1/3; birlikte yapılan iş 1 − 1/3 = 2/3.`, `A'nın çalıştığı süre: (2/3) ÷ (1/12) = ${goster(dogru)} gün.`] }; } },
{ k: "I2", t: "İş problemleri", d: 3, beceri: "doldurma-boşaltma hızlarında araya giren değişikliği izlemek", kurgu: "A 6 sa, B 9 sa doldurur; C 18 sa boşaltır; 3 saat sonra B kapanıyor",
  zor: "Üç hız birlikte, sonra B kapandıktan sonra iki hız (doldurma A, boşaltma C) kullanılmalı; boşaltan musluğun işareti ve iki aşamalı toplam süre birlikte izlenmeli.",
  ikinciYontem: "Python: havuz doluluk düzeyinin yarım saatlik adımlarla kesin kesir simülasyonu.",
  q: "Boş bir havuzu A musluğu tek başına 6 saatte, B musluğu tek başına 9 saatte doldurabilmektedir. C musluğu ise dolu havuzu tek başına 18 saatte boşaltabilmektedir. Havuz boşken üç musluk birlikte açılıyor, 3 saat sonra B musluğu kapatılıyor. Buna göre havuz, ilk açılıştan itibaren toplam kaç saatte dolar?",
  hesap() { const A = Fr(1, 6), B = Fr(1, 9), Cc = Fr(1, 18); const hep = Cx(T(A, B), Cc), ilk = Cp(I(3), hep), kalan = Cx(I(1), ilk), sonra = Cx(A, Cc); const dogru = T(I(3), Bl(kalan, sonra));
    return { dogru, yanlis: [[Bl(I(1), hep), "B'yi hiç kapatmadan üç musluğun birlikte havuzu doldurma süresini vermek (4,5 saat)"], [Bl(kalan, sonra), "Yalnız B kapandıktan sonra geçen süreyi (3 saat) vermek, ilk 3 saati eklememek"], [T(I(3), Bl(kalan, A)), "B kapandıktan sonra C'nin boşalttığını unutup yalnız A ile doldurmak"], [T(I(3), Bl(I(1), B)), "İlk 3 saatte hiç dolum olmadığını sanıp kalan işi tam havuz almak"]],
      cozum: [`Hızlar (havuz/saat): A = 1/6, B = 1/9, C = −1/18.`, `İlk 3 saatte üçü açık: (1/6 + 1/9 − 1/18)·3 = (2/9)·3 = ${goster(ilk)} havuz dolar.`, `Kalan ${goster(kalan)} havuzu A ve C birlikte doldurur: 1/6 − 1/18 = ${goster(sonra)} havuz/saat → ${goster(Bl(kalan, sonra))} saat.`, `Toplam 3 + ${goster(Bl(kalan, sonra))} = ${goster(dogru)} saat.`] }; } },
// ---------------- ORTALAMA / VERİ
{ k: "A1", t: "Ortalama", d: 2, beceri: "ortalamadan toplam bulup uç değerleri ayırmak", kurgu: "8 puan, ortalama 62; uçlar çıkınca ortalama 60; fark 24; en düşük puan",
  zor: "Toplamlardan iki ucun toplamı bulunup farkla birleştirilmeli; iki adım, orta.",
  ikinciYontem: "Python: en düşük puanın 0–100 taranması; ortadaki altı puanın tümü 60 alınarak ortalama koşullarının denetlenmesi.",
  q: "Sekiz öğrencinin bir sınavdan aldığı puanların aritmetik ortalaması 62'dir. En yüksek ve en düşük puanlar çıkarıldığında kalan altı puanın aritmetik ortalaması 60 olmaktadır. En yüksek puan, en düşük puandan 24 fazla olduğuna göre en düşük puan kaçtır?",
  hesap() { const topl = 8 * 62, orta = 6 * 60, uc = topl - orta, dogru = I((uc - 24) / 2), enYuksek = (uc + 24) / 2;
    return { dogru, yanlis: [[I(enYuksek), "En düşük yerine en yüksek puanı vermek"], [I(uc / 2), "İki ucun ortalamasını (en düşük puan sanmak)"], [I(uc - 24), "(Toplam − fark) değerini ikiye bölmeyi unutmak"], [I(62), "Genel ortalamayı en düşük puan sanmak"], [I(8 * 62 - 7 * 60 - 24), "Yedi puanlık ortalama varmış gibi hesaplamak"]],
      cozum: [`Tüm puanların toplamı 8·62 = ${topl}; ortadaki altı puanın toplamı 6·60 = ${orta}.`, `İki ucun toplamı ${topl} − ${orta} = ${uc}.`, `En düşük x ise en yüksek x + 24: 2x + 24 = ${uc} → x = ${deger(dogru)}.`] }; } },
{ k: "A2", t: "Ortalama", d: 3, beceri: "ortalama, medyan ve sıralama kısıtlarını birlikte kullanarak uç değer bulmak", kurgu: "farklı 5 pozitif tam sayı; ortalama 12, medyan 11, en büyük 20; en küçük sayı en çok",
  zor: "Ortalama toplam kısıtı, medyan ve farklı pozitif tam sayı koşulları ile sıra kısıtları (b<11<d<20) birlikte yönetilmeli; en büyük a'yı bulmak için diğerlerinin sınırları ayarlanmalı.",
  ikinciYontem: "Python: a<b<c<d<e sıralı tüm tam sayı beşlilerinin (e=20, c=11, toplam 60) taranması.",
  q: "Küçükten büyüğe a < b < c < d < e biçiminde sıralanan beş farklı pozitif tam sayının aritmetik ortalaması 12, medyanı 11 ve en büyüğü 20'dir. Buna göre en küçük sayı olan a en çok kaç olabilir?",
  hesap() { let en = 0; const cozumler = []; for (let a = 1; a < 11; a++) for (let b = a + 1; b < 11; b++) { const d = 60 - 11 - 20 - a - b; if (d > 11 && d < 20) { cozumler.push([a, b, d]); en = Math.max(en, a); } }
    const dogru = I(en);
    return { dogru, yanlis: [[I(9), "d > 11 koşulunu unutup a = 9, b = 10 almak (d = 10 çıkar, medyandan küçük)"], [I(10), "a'yı yalnız c = 11'den küçük olacak şekilde 10 sanmak"], [I(7), "Ayrık ve geçerli bir çözümü (a = 7) en büyük sanmak"], [I(11), "a < c koşulunu a ≤ c gibi okuyup a = 11 almak"], [I(5), "Toplamı 5·12 yerine medyanla 5·11 = 55 almak (ortalama–medyan karışıklığı)"]],
      cozum: [`Toplam 5·12 = 60; c = 11, e = 20 → a + b + d = 29.`, `Kısıtlar: a < b < 11, 11 < d < 20 (tam sayı), hepsi pozitif.`, `a'yı büyütmek için b = a + 1 alınır: 2a + 1 + d = 29 → d = 28 − 2a ve d ≥ 12 → a ≤ 8. a = 8, b = 9, d = 12 sağlar (8 < 9 < 11 < 12 < 20).`, `a = 9 ise b = 10 olur, d = 10 çıkar ve d > 11 koşulu bozulur. En büyük a = ${deger(dogru)}.`] }; } },
{ k: "V1", t: "Veri analizi", d: 1, beceri: "daire grafiğinin merkez açılarından sayıya geçmek", kurgu: "720 öğrenci; 9. sınıf 120°, 10. sınıf 90°; 11. sınıf 12. sınıfın 2 katı; 12. sınıf sayısı",
  zor: "Açıdan öğrenci sayısına geçiş ve oranla paylaştırma; üç basit adım. Kolay. (İlk etiket orta; ölçüte göre kolay adayı.)",
  ikinciYontem: "Python: 12. sınıfın merkez açısının 0–150 tam sayı taraması.",
  q: "Bir okulda yalnız 9, 10, 11 ve 12. sınıflar bulunmaktadır ve okulda toplam 720 öğrenci vardır. Öğrencilerin sınıflara göre dağılımı gösteren daire grafiğinde 9. sınıfın merkez açısı 120°, 10. sınıfın merkez açısı 90°'dir. 11. sınıfta bulunan öğrenci sayısı 12. sınıftakinin 2 katı olduğuna göre 12. sınıftaki öğrenci sayısı kaçtır?",
  hesap() { const kalan = 360 - 120 - 90, a12 = kalan / 3, dogru = I(720 * a12 / 360);
    return { dogru, yanlis: [[I(a12), "Merkez açıyı (50°) doğrudan öğrenci sayısı sanmak"], [I(720 * (kalan / 2) / 360), "Kalan açıyı iki sınıfa eşit (75°) bölmek"], [I(720 * (2 * a12) / 360), "12. sınıf yerine 11. sınıfın öğrenci sayısını vermek"], [I(720 * kalan / 360), "11. ve 12. sınıfın toplamını (150°'ye karşılık gelen sayıyı) vermek"], [I(720 * 90 / 360), "10. sınıfın öğrenci sayısını vermek"]],
      cozum: [`Okulda yalnız bu dört sınıf var; tam daire 360°: 11. ve 12. sınıfa kalan açı 360 − 120 − 90 = ${kalan}°.`, `12. sınıfın açısı x ise 11. sınıfınki 2x: 3x = ${kalan} → x = ${a12}°.`, `720 öğrenci 360°'ye karşılık gelir: 1° = 2 öğrenci. 12. sınıf ${a12}·2 = ${deger(dogru)} öğrenci.`] }; } },
// ---------------- ÜSLÜ
{ k: "U1", t: "Üslü sayılar", d: 2, beceri: "üslü denklemi ortak çarpanla sadeleştirip istenen üsse taşımak", kurgu: "2^(x+2)+2^(x−1)=72; 4^x",
  zor: "Ortak çarpan parantezine alma ve istenen niceliğe (4^x) geçiş gerekir; tek adımlı çözüm kalıbı olduğundan orta.",
  ikinciYontem: "Python: x değerlerinin −10…20 aralığında (kesirli üsler dahil) kesin kesirle taranması.",
  q: "2^(x+2) + 2^(x−1) = 72 olduğuna göre 4^x kaçtır?",
  hesap() { const t = Fr(8); /* 2^(x-1)=72/9 */ const ikiX1 = Bl(I(72), I(9)), ikiX = Cp(ikiX1, I(2)), dogru = Cp(ikiX, ikiX);
    return { dogru, yanlis: [[Cp(ikiX1, ikiX1), "2^(x−1) = 8 değerinin karesini 4^x sanmak"], [ikiX, "4^x yerine 2^x değerini vermek"], [Cp(ikiX, ikiX1), "4^x'i 2^x·2^(x−1) olarak hesaplamak"], [Cp(dogru, I(4)), "4^x yerine 4^(x+1) değerini vermek"], [Cp(ikiX, I(2)), "4^x yerine 2^(x+1) değerini vermek"]],
      cozum: [`2^(x−1) ortak çarpan: 2^(x−1)·(2³ + 1) = 72 → 9·2^(x−1) = 72 → 2^(x−1) = ${goster(ikiX1)}.`, `2^x = 2·2^(x−1) = ${goster(ikiX)}.`, `4^x = (2^x)² = ${goster(dogru)}.`] }; } },
{ k: "U2", t: "Üslü sayılar", d: 2, beceri: "çarpanlara ayırıp iki üs koşulunu birlikte sağlamak (yukarı yuvarlama)", kurgu: "20^n sayısı 2^15·5^9 ile bölünebilir; en küçük n",
  zor: "İki ayrı üs koşulundan birinin tam sayı olmayan alt sınır vermesi (7,5) ve diğerinin baskın çıkması izlenmeli; orta.",
  ikinciYontem: "Python: n = 1…40 için 20^n sayısının 2^15·5^9'a bölünebilirliğinin büyük tam sayıyla denetlenmesi.",
  q: "n bir pozitif tam sayıdır. 20^n sayısının 2^15 · 5^9 sayısına tam bölünebilmesi için n en az kaç olmalıdır?",
  hesap() { const n2 = Math.ceil(15 / 2), n5 = 9, dogru = I(Math.max(n2, n5));
    return { dogru, yanlis: [[I(n2), "Yalnız 2'nin üssünü dikkate almak (7,5 yukarı yuvarlanır → 8)"], [I(Math.floor(15 / 2)), "Yalnız 2'nin üssünü dikkate alıp 7,5'i aşağı yuvarlamak"], [I(15), "Üslerden en büyüğünü (15) doğrudan n sanmak"], [I(15 + 9), "İki üssü toplamak"]],
      cozum: [`20^n = (2²·5)^n = 2^(2n)·5^n.`, `2'nin üssü için 2n ≥ 15 → n ≥ 7,5 → n ≥ 8; 5'in üssü için n ≥ 9.`, `İki koşul birlikte sağlanmalı: n ≥ 9; en küçük n = ${deger(dogru)}.`] }; } },
// ---------------- KÜMELER
{ k: "K1", t: "Kümeler", d: 2, beceri: "üç kümede kapsama-dışlama ve yalnız-bir-kümede sayısı", kurgu: "s(A)=20, s(B)=18, s(C)=15; ikili ve üçlü kesişimler; yalnız bir kümede olanlar",
  zor: "Üç kümede yedi bölgenin standart Venn çözümü; bilinen kalıp, işlem sayısı çok ama içgörü yok. Orta. (İlk etiket zor adayıydı; düşürüldü.)",
  ikinciYontem: "Python: yedi bölge büyüklüklerinin tam taraması (yalnız A, yalnız B, yalnız C, AB, BC, AC, ABC) ve verilen yedi sayıyla tutarlılık denetimi.",
  q: "A, B ve C kümeleri için s(A) = 20, s(B) = 18, s(C) = 15, s(A ∩ B) = 6, s(B ∩ C) = 5, s(A ∩ C) = 4 ve s(A ∩ B ∩ C) = 2'dir. Buna göre bu kümelerden yalnız birine ait olan eleman sayısı kaçtır?",
  hesap() { const aS = 20 - 6 - 4 + 2, bS = 18 - 6 - 5 + 2, cS = 15 - 5 - 4 + 2, dogru = I(aS + bS + cS); const birlesim = aS + bS + cS + (6 - 2) + (5 - 2) + (4 - 2) + 2;
    return { dogru, yanlis: [[I(birlesim), "Yalnız bir kümedekiler yerine A ∪ B ∪ C'nin eleman sayısını vermek"], [I(53 - 15), "Birleşim formülünde üçlü kesişimi eklemeyi unutup (53 − 15) bu sonucu 'yalnız bir kümede' sanmak"], [I(53 - 30), "İkili kesişimleri iki kez çıkarıp üçlü kesişimi eklememek"], [I((6 - 2) + (5 - 2) + (4 - 2)), "'Tam iki kümede olanları' sayıp yalnız birde olanlarla karıştırmak"], [I(aS + bS + cS + 2), "Üçlü kesişimi de yalnız bir kümedekilere eklemek"], [I(6 + 5 + 4), "İkili kesişimlerin toplamını (6 + 5 + 4) vermek"]],
      cozum: [`Yalnız A: 20 − 6 − 4 + 2 = ${aS}; yalnız B: 18 − 6 − 5 + 2 = ${bS}; yalnız C: 15 − 5 − 4 + 2 = ${cS}.`, `Toplam: ${aS} + ${bS} + ${cS} = ${deger(dogru)}.`, `(Doğrulama: tam iki kümede 4 + 3 + 2 = 9, üçünde 2; birleşim ${birlesim}.)`] }; } },
{ k: "K2", t: "Kümeler", d: 1, beceri: "belirli elemanı içeren ve içermeyen alt kümeleri saymak", kurgu: "A={1,…,8}; 4 elemanlı alt kümelerden 1'i içeren, 8'i içermeyenler",
  zor: "Bir eleman içeride, biri dışarıda; kalan elemanlardan seçim tek adım. Kolay. (İlk etiket orta; ölçüte göre kolay adayı.)",
  ikinciYontem: "Python: 8 elemanlı kümenin 70 tane 4 elemanlı alt kümesinin tek tek incelenmesi.",
  q: "A = {1, 2, 3, 4, 5, 6, 7, 8} kümesinin 4 elemanlı alt kümelerinden kaç tanesi 1 elemanını içerir, 8 elemanını içermez?",
  hesap() { const dogru = I(C(6, 3)); return { dogru, yanlis: [[I(C(6, 4)), "Kalan 6 elemandan 3 yerine 4 eleman seçmek"], [I(C(7, 3)), "8'i dışlama koşulunu dikkate almadan kalan 7 elemandan 3 seçmek"], [I(C(8, 3)), "1'in içerilmesini sayıp kalan 8 elemandan 3 seçmek"], [I(C(8, 4)), "Koşulları hiç dikkate almadan tüm 4 elemanlı alt kümeleri saymak"], [I(C(5, 3)), "Kalan eleman sayısını 5 sanmak (2 eleman daha dışlamak)"]],
      cozum: [`1 mutlaka içeride, 8 mutlaka dışarıda; geriye {2, 3, 4, 5, 6, 7} kalan 6 eleman var.`, `Alt kümede 3 eleman daha gerekir: C(6,3) = ${deger(dogru)}.`] }; } },
// ---------------- KÖKLÜ
{ k: "R1", t: "Köklü sayılar", d: 2, beceri: "iç içe köklü ifadeyi tam kareye tamamlayarak açmak", kurgu: "√(17+12√2)=a+b√2; a·b",
  zor: "İç ifadenin (a + b√2)² biçiminde yazılabildiğinin görülmesi gerekir; bilinen tek kalıp, orta.",
  ikinciYontem: "Python: a, b ∈ [1, 20] için a² + 2b² = 17 ve 2ab = 12 koşulunun taranması.",
  q: "a ve b pozitif tam sayılar olmak üzere √(17 + 12√2) = a + b√2 olduğuna göre a·b kaçtır?",
  hesap() { const a = 3, b = 2; if (a * a + 2 * b * b !== 17 || 2 * a * b !== 12) throw new Error("R1"); const dogru = I(a * b);
    return { dogru, yanlis: [[I(a + b), "a·b yerine a + b değerini vermek"], [I(b), "Yalnız b'yi (√2'nin katsayısını) vermek"], [I(a * a + b * b), "a·b yerine a² + b² değerini vermek"], [I(12), "√2'li terimin katsayısını (2ab = 12) a·b sanmak"], [I(17), "Kök içindeki sabiti cevap sanmak"]],
      cozum: [`(a + b√2)² = a² + 2b² + 2ab√2 = 17 + 12√2 olmalı.`, `2ab = 12 → ab = 6; a² + 2b² = 17 sağlayan (a, b) = (3, 2): 9 + 8 = 17.`, `a·b = ${deger(dogru)}.`] }; } },
{ k: "R2", t: "Köklü sayılar", d: 2, beceri: "eşlenikle sadeleştirilen terimlerin teleskopik toplamı", kurgu: "1/(√1+√2)+…+1/(√15+√16)",
  zor: "Eşlenikle sadeleştirip teleskopik toplama bağlama tek bilinen hile; hile görüldüğünde bir adımda çözülür. Orta. (İlk etiket zor adayıydı; tek şablon-hile olduğu için düşürüldü.)",
  ikinciYontem: "Python: 50 basamaklı ondalık aritmetikle 15 terimin sayısal toplamı ve kesin değerle karşılaştırma.",
  q: "1/(√1 + √2) + 1/(√2 + √3) + 1/(√3 + √4) + … + 1/(√15 + √16) toplamının değeri kaçtır?",
  hesap() { const dogru = I(Math.sqrt(16) - Math.sqrt(1));
    return { dogru, yanlis: [[I(4), "İlk terimin katkısı olan −√1'i unutup yalnız √16'yı almak"], [I(5), "Eşlenik farkı yerine toplam alıp √16 + √1 bulmak"], [Fr(15, 2), "Her terimi 1/2 sanıp 15 terimi toplamak"], [I(15), "Her terimi 1 sanıp terim sayısını vermek"], [I(2), "Yalnız √16 − √4 farkını almak"]],
      cozum: [`1/(√k + √(k+1)) = √(k+1) − √k (eşlenikle).`, `Terimler ardışık sadeleşir: (√2 − √1) + (√3 − √2) + … + (√16 − √15) = √16 − √1.`, `Toplam 4 − 1 = ${deger(dogru)}.`] }; } },
// ---------------- YENİ KURGULAR (benzerlik taramasında elenen M1, U1, R1, I2 yerine; elenme nedenleri ELENEN'de)
{ k: "M4", t: "Mutlak değer", d: 2, beceri: "mutlak değerlerin toplamının en küçük değerini kritik noktaların konumuyla bulmak", kurgu: "|x−3|+|x+5|+|x−9| en küçük değeri; ortadaki kritik noktada minimum",
  zor: "Üç terimli toplamda minimumun üç kritik noktanın ortancasında olduğu görülmeli; aralık aralık açmadan da, açarak da çözülebildiği için orta.",
  ikinciYontem: "Python: x'in [−20, 20] aralığında 1/6 adımlı kesin kesir taraması ve her aralıkta doğrusal parçaların uç değerlerinin ayrı hesabı.",
  q: "x bir gerçek sayı olmak üzere |x − 3| + |x + 5| + |x − 9| ifadesinin alabileceği en küçük değer kaçtır?",
  hesap() { const e = x => Math.abs(x - 3) + Math.abs(x + 5) + Math.abs(x - 9); const dogru = I(e(3));
    return { dogru, yanlis: [[I(e(-5)), "En soldaki kritik nokta x = −5'te en küçük değerin oluştuğunu sanmak"], [I(e(9)), "En sağdaki kritik nokta x = 9'da en küçük değerin oluştuğunu sanmak"], [I(Math.abs(3 + 5)), "Yalnız ilk iki terimin en küçük değerini (8) almak, üçüncü terimi unutmak"], [Fr(50, 3), "x'i üç kritik noktanın aritmetik ortalaması (1/3) alıp değeri hesaplamak"]],
      cozum: [`Kritik noktalar −5, 3, 9. Toplam her aralıkta doğrusaldır; eğim x < −5'te −3, −5 < x < 3'te −1, 3 < x < 9'da +1, x > 9'da +3.`, `Eğim işaret değiştirdiği nokta x = 3'tür (ortadaki kritik nokta): |3 − 3| + |3 + 5| + |3 − 9| = 0 + 8 + 6 = ${deger(dogru)}.`, `Karşılaştırma: x = −5'te ${e(-5)}, x = 9'da ${e(9)}; en küçük değer ${deger(dogru)}.`] }; } },
{ k: "R3", t: "Köklü sayılar", d: 2, beceri: "kök içini tam kare yapan çarpan yapısını bulup sınır içinde saymak", kurgu: "√(12n) tam sayı olan 100'den küçük n sayısı; n = 3k²",
  zor: "12n'nin tam kare olması için n'nin 3·(tam kare) olması gerektiği çıkarılmalı ve sınır değer sayılmalı; tek ilişki, orta.",
  ikinciYontem: "Python: n = 1…99 için 12n'nin tam kare olup olmadığının tek tek denetimi.",
  q: "n pozitif tam sayı ve n < 100 olmak üzere √(12n) ifadesinin değeri bir tam sayı olacak şekilde kaç farklı n değeri vardır?",
  hesap() { let k = 0; while (3 * (k + 1) * (k + 1) < 100) k++; const dogru = I(k);
    return { dogru, yanlis: [[I(Math.floor(Math.sqrt(99))), "√n'nin tam sayı olması gerektiğini sanıp n = k² (k = 1…9) saymak"], [I(Math.floor(Math.sqrt(99 / 12))), "n = 12k² alıp yalnız 12 ve 48'i bulmak"], [I(Math.floor(99 / 3)), "n'nin 3'ün katı olmasının yeterli olduğunu sanmak"], [I(k + 1), "Sınırı aşan n = 108 değerini de saymak (n < 100 koşulunu denetlememek)"]],
      cozum: [`12n = 4·3·n; tam kare olması için n = 3k² olmalıdır (k pozitif tam sayı).`, `3k² < 100 → k² < 33,3 → k = 1, 2, 3, 4, 5 (n = 3, 12, 27, 48, 75).`, `k = 6 için n = 108 ≥ 100 olduğundan sayılmaz. Toplam ${deger(dogru)} değer.`] }; } },
{ k: "U3", t: "Üslü sayılar", d: 2, beceri: "üslü denklemi 2^x cinsinden ikinci dereceye indirip kök toplamını bulmak", kurgu: "4^x − 5·2^(x+1) + 16 = 0; köklerin toplamı",
  zor: "2^(x+1) = 2·2^x yazımı, değişken değiştirme, ikinci derece çözümü ve t değerlerinden x'e dönüş gerekir; bilinen tek kalıp olduğundan orta.",
  ikinciYontem: "Python: x tam sayı taraması + t² − 10t + 16 ayırtacı (kesin) ile kök sayısının üst sınırı denetimi; Vieta ile 2^(x₁+x₂) = 16.",
  q: "4^x − 5·2^(x+1) + 16 = 0 denkleminin gerçek kökleri x₁ ve x₂ olduğuna göre x₁ + x₂ toplamı kaçtır?",
  hesap() { const t1 = 2, t2 = 8, x1 = Math.log2(t1), x2 = Math.log2(t2); const dogru = I(x1 + x2);
    return { dogru, yanlis: [[I(t1 + t2), "2^x değerlerinin toplamını (10) x kökleri toplamı sanmak"], [I(t1 * t2), "2^x değerlerinin çarpımını (16) x kökleri toplamı sanmak"], [I(t2), "Yalnız büyük 2^x değerini (8) almak"], [I(x1 * x2), "Kökler toplamı yerine çarpımını vermek"]],
      cozum: [`2^(x+1) = 2·2^x; t = 2^x > 0 alınırsa t² − 10t + 16 = 0 → (t − 2)(t − 8) = 0 → t = 2 ya da t = 8.`, `2^x = 2 → x = 1; 2^x = 8 → x = 3.`, `x₁ + x₂ = ${deger(dogru)}. (Doğrulama: 2^(x₁+x₂) = t₁·t₂ = 16 → x₁ + x₂ = 4.)`] }; } },
{ k: "I3", t: "İş problemleri", d: 3, beceri: "dönüşümlü çalışmada tam turları ve son günün kısmi katkısını ayırmak", kurgu: "A 6 gün, B 20 gün; günlük dönüşümlü (A, B, A, …); işin biteceği gün",
  zor: "Günlük iki günlük tur hızı, kalan işin hangi işçiye düştüğü ve son günde işin yalnız bir kısmının yapılması birlikte izlenmeli; sıra değişince sonuç değişir (A önce 9, B önce 10).",
  ikinciYontem: "Python: gün gün kesin kesir simülasyonu; A önce ve B önce sonuçlarının ayrı hesaplanması.",
  q: "Bir işi A işçisi tek başına 6 günde, B işçisi tek başına 20 günde bitirebiliyor. İşe A başlıyor ve iki işçi, her gün yalnız biri çalışmak üzere sırayla çalışıyor: birinci gün A, ikinci gün B, üçüncü gün yine A ve bu böyle sürüyor. Buna göre iş kaçıncı gün biter?",
  hesap() { const a = Fr(1, 6), b = Fr(1, 20); let s = Fr(0), gun = 0; while (deger(s) < 1) { gun++; s = T(s, gun % 2 === 1 ? a : b); } const dogru = I(gun);
    const n = 1 / deger(T(a, b)); const bOnce = (() => { let s2 = Fr(0), g = 0; while (deger(s2) < 1) { g++; s2 = T(s2, g % 2 === 1 ? b : a); } return g; })();
    return { dogru, yanlis: [[I(bOnce), "Dönüşümlü çalışmayı B ile başlatmak ya da ortak süreyi (4,6 gün) yukarı yuvarlayıp 2 ile çarpmak"], [I(2 * Math.floor(n)), "Yalnız tam turları (iki günlük) sayıp kalan işi unutmak"], [I(Math.ceil(n)), "Ortak çalışma süresi 60/13 ≈ 4,6 günü yukarı yuvarlayıp gün sayısı sanmak"], [I(6), "Yalnız A'nın tek başına bitirme süresini (6 gün) vermek"], [I(Math.floor(n)), "Ortak çalışma süresi 60/13 ≈ 4,6 günü aşağı yuvarlayıp 4 gün sanmak"]],
      cozum: [`A'nın günlük işi 1/6, B'nin 1/20. İki günlük tur: 1/6 + 1/20 = 13/60.`, `4 tur (8 gün) sonunda 4·13/60 = 13/15 yapılır; kalan 2/15.`, `9. gün A çalışır ve 1/6 ≥ 2/15 olduğundan iş 9. günde biter. (B ile başlansaydı 9. günde yalnız 1/20 yapılır ve iş 10. günde biterdi.)`] }; } },
{ k: "H3", t: "Hareket Problemleri", d: 3, beceri: "periyodik kalkışlarda karşılaşma sayısını uç durumları dışlayarak saymak", kurgu: "A–B hattında her 20 dakikada kalkan otobüsler; 3 saatlik yolculukta karşıdan gelenlerle karşılaşma sayısı (terminaller hariç)",
  zor: "Karşılaşılan otobüslerin kalkış zamanı aralığı (−180, +180) dakika olarak kurulmalı, uç noktalar (terminalde buluşma) dışlanmalı ve aralıktaki 20'nin katları doğru sayılmalıdır; formül yok, uç durum denetimi gerekir.",
  ikinciYontem: "Python: kalkış zamanı 20k dakika olan otobüsler için karşılaşma anının kesin kesirle bulunup 0 < an < 180 ve otobüsün yolda olma koşulunun denetlenmesi (k = −100…100).",
  q: "A ve B kentleri arasındaki yolu aynı sabit hızla giden otobüsler her iki kentten de 20 dakikada bir kalkıyor; bir otobüs bu yolu 3 saatte alıyor; seferler gün boyu kesintisiz sürüyor. İki kentten kalkışlar eş zamanlıdır: A'dan her otobüs kalktığında B'den de bir otobüs kalkıyor. A'dan hareket eden bir yolcu, yolculuğu boyunca B'den A'ya doğru gelen kaç otobüsle karşılaşır? (Kalkış ve varış kentlerindeki buluşmalar karşılaşma sayılmaz.)",
  hesap() { let say = 0; for (let k = -100; k <= 100; k++) { const an = 90 + 10 * k; if (an > 0 && an < 180 && 20 * k < an && an < 20 * k + 180) say++; } const dogru = I(say);
    return { dogru, yanlis: [[I(180 / 20), "Yalnız yolculuk süresince kalkan otobüsleri sayıp (180 ÷ 20) yolda zaten bulunanları unutmak"], [I(2 * (180 / 20 - 1)), "İki yandaki 8'er otobüsü sayıp tam karşılaşma anında kalkan otobüsü unutmak"], [I(180 / 20 + 1), "Yolculuk süresince kalkan 9 otobüse kalkış anındakini ekleyip (10) yolda zaten bulunanları yine unutmak"], [I(say + 1), "Bir kentteki buluşmayı (terminalde) da karşılaşma saymak"], [I(say + 2), "Kalkış ve varış kentlerindeki iki buluşmayı da karşılaşma saymak"]],
      cozum: [`Yolculuk 180 dakika sürer. B'den kalkış anı 20k dakika (yolcunun kalkışı t = 0) olan otobüs, yolcuyla t = 90 + 10k dakikada karşılaşır (iki araç birlikte 180 dakikalık yolu kat eder).`, `Karşılaşma yolculuk sırasında (0 < t < 180) olmalı: −9 < k < 9 → k = −8, −7, …, 8. Bu aralıkta otobüs de yoldadır.`, `k = ±9 değerlerinde karşılaşma terminalde (kalkış veya varış kentinde) olur ve sayılmaz. Toplam 17 otobüs.`] }; } },
// ---------------- EKSTRA TASLAKLAR (eleme payı; kusurlu ya da benzer çıkanlar elenir)
{ k: "X1", t: "Hareket Problemleri", d: 2, beceri: "ortalama hızın yol yarılarında hesaplanması", kurgu: "yolun yarısı 60 km/sa, yarısı 40 km/sa; ortalama hız",
  zor: "Ortalama hızın hızların aritmetik ortalaması olmadığı görülmeli; tek kavram, orta.",
  ikinciYontem: "Python: 240 km yol için süre toplamı hesabı.",
  q: "Bir araç, gideceği yolun ilk yarısını saatte 60 km, ikinci yarısını saatte 40 km hızla alıyor. Aracın bütün yol boyunca ortalama hızı saatte kaç kilometredir?",
  hesap() { const dogru = Fr(240, 5); return { dogru, yanlis: [[I(50), "Hızların aritmetik ortalamasını almak"], [I(100), "Hızları toplamak"], [I(20), "Hızlar farkını ortalama sanmak"], [I(24), "Süreler toplamına bölmeyi yanlış yapmak"], [I(4800 / 50), "Toplam yolu 480 km ve süreyi 5 saat alıp 96 bulmak"]], cozum: [`Yol 240 km olsun: ilk 120 km 2 saat, son 120 km 3 saat → 5 saat.`, `Ortalama hız 240/5 = ${goster(dogru)} km/sa.`] }; } },
{ k: "X2", t: "Fonksiyonlar", d: 2, beceri: "doğrusal fonksiyonu iki noktadan bulup bileşke almak", kurgu: "f doğrusal, f(2)=7, f(5)=−2; f(f(1))",
  zor: "İki adımlı hesap; orta.",
  ikinciYontem: "Python: tam sayı katsayılı doğrusal fonksiyonların taranması.",
  q: "f doğrusal bir fonksiyondur. f(2) = 7 ve f(5) = −2 olduğuna göre f(f(1)) kaçtır?",
  hesap() { const m = -3, c = 13, f = x => m * x + c, dogru = I(f(f(1))); return { dogru, yanlis: [[I(f(1)), "Yalnız f(1) değerini vermek"], [I(f(f(0))), "f(f(1)) yerine f(f(0)) hesaplamak"], [I(-m * 1 + c), "Eğimin işaretini yanlış almak"], [I(f(2) + f(5)), "f(2) + f(5) toplamını vermek"], [I(f(f(f(1)))), "Bir bileşke fazla almak"]], cozum: [`Eğim (−2 − 7)/(5 − 2) = −3; f(x) = −3x + 13.`, `f(1) = 10; f(10) = ${deger(dogru)}.`] }; } },
{ k: "X3", t: "Olasılık", d: 2, beceri: "iki zarın toplamının asal olma olasılığı", kurgu: "iki zar toplamı asal",
  zor: "Örnek uzayı sayma; orta.",
  ikinciYontem: "Python: 36 sonucun taranması.",
  q: "İki hilesiz zar aynı anda atılıyor. Üste gelen sayıların toplamının asal sayı olma olasılığı kaçtır?",
  hesap() { const as = new Set([2, 3, 5, 7, 11]); let n = 0; for (let a = 1; a <= 6; a++) for (let b = 1; b <= 6; b++) if (as.has(a + b)) n++; const dogru = Fr(n, 36);
    return { dogru, yanlis: [[Fr(5, 36), "Asal toplamları (2, 3, 5, 7, 11) her biri için tek sonuç saymak"], [Fr(5, 11), "Toplam değerlerinin eşit olasılıklı olduğunu sanmak"], [Fr(1, 2), "Toplamın asal olma olasılığını 1/2 sanmak"], [Fr(7, 36), "7 toplamının sonuç sayısını (6) dışarıda bırakıp 7'yi eklemek"], [Fr(n + 1, 36), "Bir sonucu fazla saymak"]], cozum: [`Toplam 2: 1, 3: 2, 5: 4, 7: 6, 11: 2 sonuç → ${n} sonuç.`, `Olasılık ${goster(dogru)}.`] }; } },
];
const esit = (a, b) => a.n === b.n && a.d === b.d;

// ---------------- ELENEN TASLAKLAR (benzerlik/kurgu taraması sonrası; ayrıntı: 04-elenenler.md)
export const ELENEN = {
  X1: "Mevcut banka f1-mat-024 ile aynı kurgu ve aynı sayılar (60/40 km/sa, yolun yarıları); metin Jaccard 0,629. Doğrudan kopya sayıldı.",
  X3: "Mevcut f1-mat-034 (iki zarda toplam 7) ile aynı örnek uzay fikri (36 sonuç, toplam sayımı); yalnız hedef toplam değişmiş. Metin Jaccard 0,626.",
  U1: "Mevcut f1-mat-001 ve f1-mat-004 ile aynı kalıp (3^(x+1)−3^x=54, 5^(x+2)−5^x=600: üslü terimleri ortak çarpana alma); iskelet benzerliği 0,926. Sorulan nicelik farklı olsa da aynı fikrin sayı değişmiş hâli.",
  M1: "Mevcut f1-mat-008 (|x−3|+|x+2|=9, çarpım) ile aynı teknik ailesi: iki mutlak değerli toplam denklemi, aralık aralık açma. Fark yalnız katsayı 2 ve aralık dışı kök tuzağıdır. İskelet benzerliği (f1-mat-007) 0,983.",
  R1: "Mevcut f1-mat-006 (√(6+2√5)) ve z2-mat-019 (√(11+6√2)+√(11−6√2)) ile aynı iç içe kök açma fikri; √(17+12√2)=3+2√2 yalnızca sayı değişikliği.",
  I2: "Mevcut z1-mat-031 ile aynı kurgu: iki doldurucu, bir boşaltıcı boru, 3 saat sonra bir borunun kapanması. Fark yalnız hangi borunun kapandığı ve sayılar. Metin 0,536, iskelet 0,552; z2-mat-029 da aynı ailede.",
  H2: "Mevcut z2-mat-036 ile aynı senaryo ve aynı sayılar (akıntı yönünde 4 saat, karşı yönde 6 saat); yalnız sorulan nicelik (uzaklık yerine sürüklenen cismin süresi) değişmiş. Gizli ilişki (yol = 24 × akıntı hızı) aynı olduğundan kopya sayıldı. Metin benzerliği 0,409 ile eşik altında kaldı; kavram taramasında fark edildi.",
  X2: "Kusurlu değil; plan dağılımını (Fonksiyonlar 3) aştığı ve sıradan iki adımlı doğrusal fonksiyon alıştırması olduğu için yedek bırakıldı. Bağımsız doğrulama uyumlu.",
};
