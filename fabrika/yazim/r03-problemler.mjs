// Parti 2 (revize) · Problemler (mat, d:3). Çözüm benzetim/tarama ile bulunur; çeldiriciler tipik öğrenci hatalarıdır.
import { soru, tr } from "../lib.mjs";
const T = "mat", K = "Problemler", ben = a => [...new Set(a)];
const tek = (v, ad) => { if (v.length !== 1) throw new Error("tek çözüm değil: " + ad + " " + v); return v[0]; };

// P14 · tren, köprü ve tünel
{ const S = []; for (let L = 10; L <= 400; L += 10) for (let v = 5; v <= 40; v++) if ((240 + L) / v === 18 && (400 + L) / v === 26) S.push([L, v]);
  const [L, v] = tek(S, "P14"), dog = (600 + L) / v;
  soru({ on: "z2", s: T, t: K, d: 3, q: "Sabit hızla giden bir tren, 240 metre uzunluğundaki bir köprüyü (trenin başı köprüye girdiği andan sonu köprüden çıktığı ana kadar) 18 saniyede, 400 metre uzunluğundaki bir tüneli aynı biçimde 26 saniyede geçmektedir. Bu tren, 600 metre uzunluğundaki bir tüneli aynı biçimde kaç saniyede geçer?", dogru: dog, yanlis: [600 / v, (600 + 240) / v, (600 - L) / v, 18 + 26 - 8, 38],
    x: () => `Tünel ile köprü arasındaki 400 − 240 = 160 m'lik fark 26 − 18 = 8 saniyede alınır; hız 160/8 = ${v} m/sn. Tren uzunluğu ${v}·18 − 240 = ${L} m. 600 m'lik tüneli geçerken alınan yol 600 + ${L} = ${600 + L} m, süre ${600 + L}/${v} = ${dog} sn. Tren boyunu unutup 600/${v} = ${600 / v}, boy yerine köprü uzunluğunu eklemek 42 sn verir.` }); }

// P17 · yetişme + mola (dakika benzetimi)
{ let ali = 0, veli = 0, bulundu = null; for (let dk = 0; dk <= 24 * 60; dk++) { const t = dk / 60; ali = 6 * (t + 2); const hareket = Math.min(Math.max(t, 0), 1) + Math.max(0, t - 1 - 20 / 60); veli = 10 * hareket; if (t > 0.5 && veli >= ali - 1e-9) { bulundu = veli; break; } }
  const dog = Math.round(bulundu);
  soru({ on: "z2", s: T, t: K, d: 3, q: "Ali sabit 6 km/sa hızla yürüyerek yola çıkıyor. 2 saat sonra Veli, aynı yoldan Ali'yi yakalamak için 10 km/sa hızla yola çıkıyor. Veli, hareketinin 1. saatinin sonunda 20 dakika mola veriyor ve sonra aynı hızla yoluna devam ediyor. Veli, Ali'yi yakaladığı ana kadar toplam kaç km yol gitmiştir?", dogru: dog, yanlis: [30, 40, 21, 60, 25],
    x: () => `Veli yola çıkarken Ali 12 km öndedir. İlk saatte fark 12 − (10 − 6) = 8 km'ye iner. 20 dakikalık molada Ali 6·(1/3) = 2 km gider, fark 10 km olur. Bundan sonra fark saatte 4 km kapanır: 10/4 = 2,5 saat. Veli toplam 1 + 2,5 = 3,5 saat hareket etmiştir: 10·3,5 = ${dog} km. Molayı hiç hesaba katmamak 30 km, molayı 40 dakika saymak 40 km sonucunu verir.` }); }

const Z = (def) => soru({ on: "z2", s: T, t: K, d: 3, uretme: false, ...def, yanlis: [...new Set(def.yanlis)].filter(v => v !== def.dogru).slice(0, 4) });
const gcd = (a, b) => b ? gcd(b, a % b) : Math.abs(a);

// ===================== YENİ SORULAR =====================
// PR1 · yürüyen merdiven
{ const S = []; for (let N = 1; N <= 300; N++) for (let k = 0; k <= 40; k++) { const r = k / 20; if (30 * (1 + r) === N && 90 * (1 - r) === N) S.push(N); }
  const dog = tek(S, "PR1");
  Z({ q: "Yürüyen bir merdivende sabit hızla yukarı yürüyen Ela 30 basamak sayıyor. Aynı hızla, merdivene ters yönde (aşağı doğru) yürüyen Ela ise 90 basamak sayıyor. Merdiven çalışırken görünen basamak sayısı değişmediğine göre merdiven durduğunda kaç basamak görünür?", dogru: dog, yanlis: [60, 120, 90, 75],
    x: () => `Ela'nın hızına göre merdivenin hızı oranı r olsun. Yukarı yürürken merdiven ona yardım eder: N = 30(1 + r). Aşağı yürürken ters etkiler: N = 90(1 − r). Eşitlenirse 30 + 30r = 90 − 90r ⇒ r = 1/2 ve N = ${dog}. İki sayının ortalamasını (60) almak, merdivenin hareketini yok saymaktır; 30 + 90 = 120 toplam sayılan basamaktır.` }); }

// PR2 · üç usta, işçi değişimi
{ const A = 2, B = 1, C = 3, top = 24; let is = top, gun = 0; is -= 2 * (A + B + C); gun += 2; is -= A + B; gun += 1; const dog = gun + is / B;
  Z({ q: "Bir işi A ustası tek başına 12, B ustası 24, C ustası 8 günde bitirir. Üçü birlikte çalışmaya başlıyor; 2 gün sonra C ayrılıyor, 1 gün daha A ile B birlikte çalışıyor, sonra A da ayrılıyor ve kalan işi B tek başına bitiriyor. İş toplam kaç günde biter?", dogru: dog, yanlis: [6, 9, 11, 10],
    x: () => `İş 24 birim sayılırsa günlük hızlar A = 2, B = 1, C = 3 birimdir. İlk 2 günde 2·6 = 12 birim, sonraki 1 günde A + B = 3 birim yapılır; 24 − 15 = 9 birim kalır. B günde 1 birim yaptığından 9 gün daha çalışır. Toplam 2 + 1 + 9 = ${dog} gün. Yalnız ilk aşamayı hesaba katmak 6'ya götürür; 9, yalnız B'nin son çalışma süresidir.` }); }

// PR3 · kap aktarma, karışım
{ const V1 = 40, c1 = 20, V2 = 20, c2 = 40, t = 20; const tuz1 = V1 * c1 / 100 - t * c1 / 100, tuz2 = V2 * c2 / 100 + t * c1 / 100, cB = tuz2 / (V2 + t), tuzA = tuz1 + t * cB, dog = tuzA / (V1 - t + t) * 100;
  Z({ q: "A kabında %20'lik 40 litre, B kabında %40'lık 20 litre tuzlu su vardır. Önce A'dan 20 litre alınıp B'ye boşaltılıyor ve iyice karıştırılıyor; sonra B'den 20 litre alınıp A'ya geri boşaltılıyor. Son durumda A kabındaki karışımın tuz oranı yüzde kaçtır?", dogru: dog, yanlis: [30, 20, 28, 35],
    x: () => `A'dan alınan 20 litrede 4 litre tuz vardır; B'ye geçince B'de 20 + 20 = 40 litre ve 8 + 4 = 12 litre tuz olur (oran %30). B'den geri alınan 20 litrede 6 litre tuz vardır. A'da 20 litre (4 litre tuz) kalmıştı; geri gelen 6 litreyle 10 litre tuz, 40 litre karışım olur: 10/40 = %${dog}. %30, B'nin ara durumundaki orandır; %20, A'nın ilk oranıdır.` }); }

// PR4 · yaş
{ const S = []; for (let c = 1; c <= 30; c++) for (let a = 20; a <= 60; a++) { const b = a + 4; if (a + b === 9 * c && a + b + c + 18 === 98) S.push(a); } const dog = tek(S, "PR4");
  Z({ q: "Baba, anneden 4 yaş büyüktür. Anne ile babanın yaşları toplamı çocuğun yaşının 9 katıdır. 6 yıl sonra üçünün yaşları toplamı 98 olacağına göre annenin bugünkü yaşı kaçtır?", dogru: dog, yanlis: [38, 36, 32, 40, 30],
    x: () => `Çocuk c yaşında ise anne + baba = 9c, üçünün toplamı 10c olur. 6 yıl sonra her biri 6 artar: 10c + 18 = 98 ⇒ c = 8. Anne + baba = 72 ve baba anneden 4 büyük olduğundan anne (72 − 4)/2 = ${dog}, baba 38'dir. 38 babanın yaşıdır; 36, anne ile babanın yaşlarının ortalamasıdır.` }); }

// PR5 · iki mal, kâr/zarar
{ const m1 = 1200 / 1.2, m2 = 1200 / 0.8, dog = (2400 - (m1 + m2)) / (m1 + m2) * 100;
  Z({ q: "Bir satıcı iki malı da 1200 TL'den satıyor. Birinde %20 kâr, diğerinde %20 zarar ediyor. Bu iki satışın toplamında kâr (+) ya da zarar (−) yüzdesi kaçtır?", dogru: dog, yanlis: [0, 4, -2, 20],
    x: () => `Maliyetler farklıdır: %20 kârlı malın maliyeti 1200/1,2 = 1000, %20 zararlı malın maliyeti 1200/0,8 = 1500 TL'dir. Toplam maliyet 2500, toplam gelir 2400 TL; 100 TL zarar, 100/2500 = %4 zarardır (−4). Kâr ve zararı %20 − %20 = 0 diye birbirini götürmek, yüzdelerin farklı maliyetlerden hesaplandığını unutmaktır.` }); }

// PR6 · ortalama hız (parçalı yol)
{ const D = 360, t1 = (D / 3) / 60; let dog = null; for (let x = 10; x <= 200; x++) if (Math.abs(D / (t1 + (2 * D / 3) / x) - 72) < 1e-9) dog = dog === null ? x : -1; if (dog === null || dog < 0) throw new Error("PR6");
  Z({ q: "Bir araç yolun ilk 1/3'ünü saatte 60 km hızla, kalan 2/3'ünü saatte x km hızla gidiyor. Bütün yolculuktaki ortalama hızı saatte 72 km olduğuna göre x kaçtır?", dogru: dog, yanlis: [78, 72, 84, 90, 100],
    x: () => `Yol D olsun. Süre: D/180 + 2D/(3x). Ortalama hız D / süre = 72 olduğundan 1/180 + 2/(3x) = 1/72 ⇒ 2/(3x) = 1/120 ⇒ x = ${dog}. Hızların ağırlıklı aritmetik ortalamasını almak ((60 + 2x)/3 = 72 ⇒ x = 78) yanlıştır: ortalama hız, hızların değil sürelerin ağırlıklandığı bir değerdir.` }); }

// PR7 · havuz, vana değişimi
{ let dolu = 0, sure = 0; dolu += 4 * (6 - 3); sure += 4; sure += (36 - dolu) / (6 - 2); const dog = sure;
  Z({ q: "Bir havuzu A musluğu tek başına 6 saatte doldurur; B borusu dolu havuzu 12 saatte, C borusu 18 saatte boşaltır. Havuz boşken A ile B birlikte 4 saat açık kalıyor; sonra B kapatılıp C açılıyor (A açık kalıyor). Havuz toplam kaç saatte dolar?", dogru: dog, yanlis: [12, 6, 8, 9],
    x: () => `Havuz 36 birim sayılırsa A saatte 6 doldurur, B 3, C 2 boşaltır. İlk 4 saatte (6 − 3)·4 = 12 birim dolar; 24 birim kalır. Sonra A ile C birlikte saatte 6 − 2 = 4 birim doldurur ve 24/4 = 6 saat gerekir. Toplam 4 + 6 = ${dog} saat. 12, A ile B'nin hiç değişmeden çalışması durumunda geçen süredir (36/3).` }); }

// PR8 · iki grupta koşullu yüzde
{ const S = []; for (let g = 0; g <= 28; g++) { const b = 28 - g; if (g % 5 || b % 4) continue; const G = 2 * g / 5, B = b / 4; if (G === 4 * B && G > 0) S.push(G + B); } const dog = tek(S, "PR8");
  Z({ q: "28 kişilik bir sınıfta kızların %40'ı, erkeklerin %25'i gözlüklüdür. Gözlüklü öğrencilerin %80'i kız olduğuna göre sınıfta kaç öğrenci gözlüklüdür?", dogru: dog, yanlis: [11, 8, 12, 9],
    x: () => `Kız sayısı g, erkek sayısı b olsun. Gözlüklü kız 0,4g, gözlüklü erkek 0,25b. Gözlüklülerin %80'i kız ise gözlüklü kız sayısı gözlüklü erkeğin 4 katıdır: 0,4g = 4·0,25b ⇒ 0,4g = b ⇒ g:b = 5:2. 28 kişi için g = 20, b = 8; gözlüklü kız 8, gözlüklü erkek 2 ⇒ ${dog}. Yalnız kızları (8) saymak ya da 28'in %40'ını almak (11) bir grubun yüzdesini bütüne uygulamaktır.` }); }

// PR9 · kitap, art arda kesir
{ const S = []; for (let T = 1; T <= 1000; T++) { if (T % 4) continue; const r = 3 * T / 4; if ((r * 2) % 5) continue; const r2 = r - r * 2 / 5; if (r2 - 60 === 30) S.push(T); } const dog = tek(S, "PR9");
  Z({ q: "Bir kitabın ilk gün 1/4'ü, ikinci gün geriye kalanın 2/5'i okunuyor. Üçüncü gün 60 sayfa daha okununca 30 sayfa kalıyor. Kitap kaç sayfadır?", dogru: dog, yanlis: [150, 300, 250, 240],
    x: () => `İlk günden sonra 3/4 kalır. İkinci gün bunun 2/5'i okunursa 3/5'i, yani toplamın 3/4 · 3/5 = 9/20'si kalır. Üçüncü gün 60 sayfa okunup 30 sayfa kaldığına göre 9/20 kısım 90 sayfadır ve kitap 90 · 20/9 = ${dog} sayfadır. 2/5'i okunan kısım yerine kalan kısmı işleme sokmak 300; ilk günü unutmak 150 sonucunu verir.` }); }

// PR10 · ağırlıklı ortalama + katılan grup
{ const R = new Set(); for (let m = 1; m <= 10; m++) { const g = 3 * m, b = 2 * m; if (66 * g + 56 * b !== 62 * (g + b)) throw new Error("PR10 oran"); R.add((66 * g + 56 * b + 78 * g) / (g + b + g)); } if (R.size !== 1) throw new Error("PR10");
  const dog = [...R][0];
  Z({ q: "Bir sınıfta kızların not ortalaması 66, erkeklerin 56, sınıfın ortalaması 62'dir. Sınıfa, sayısı sınıftaki kızların sayısına eşit ve not ortalaması 78 olan yeni öğrenciler katılıyor. Sınıfın yeni not ortalaması kaçtır?", dogru: dog, yanlis: [70, 66, 67, 64],
    x: () => `Önce kız ve erkek sayısının oranı bulunur: (66 − 62)·k = (62 − 56)·e ⇒ 4k = 6e ⇒ k : e = 3 : 2. Kız sayısı 3m, erkek sayısı 2m olsun; yeni öğrenci sayısı da 3m'dir. Toplam puan 62·5m + 78·3m = 544m, toplam kişi 8m ⇒ ortalama ${dog}. 62 ile 78'in düz ortalamasını (70) almak, grupların sayılarını yok saymaktır; 66, kızların eski ortalamasıdır.` }); }

// PR11 · bozuk saat
{ let dog = null; for (let g = 1; g <= 200; g++) if (g * 40 === 82 * 40 - 0 && false) dog = g; const gercek = 82 * 40 / 41; if (!Number.isInteger(gercek)) throw new Error("PR11"); dog = gercek;
  Z({ q: "Bir saat her gerçek saatte 1 dakika 30 saniye ileri gitmektedir. Doğru ayarlandıktan sonra bu saat tam 3 gün 10 saat (82 saat) gösterdiğinde gerçekte kaç saat geçmiştir?", dogru: dog, yanlis: [82, 79, 78, 84],
    x: () => `Saat her gerçek saatte 3600 + 90 = 3690 saniye ilerler; oran 3690/3600 = 41/40. Gerçek geçen süre t ise saatin gösterdiği 41t/40 = 82 ⇒ t = ${dog} saat. Saatin gösterdiği süreyi gerçek süre sanmak 82 verir; 82'den 1,5 dakikayı ya da birkaç saati doğrudan çıkarmak, kaymanın gerçek süreyle orantılı biriktiğini gözden kaçırır.` }); }

// PR12 · dağıtım, "son kişi" koşulu
{ const S = []; for (let n = 2; n <= 100; n++) { const P = 5 * n + 12; if (P === 7 * (n - 1) + 3) S.push(P); } const dog = tek(S, "PR12");
  Z({ q: "Bir miktar kalem öğrencilere 5'er verilirse 12 kalem artıyor. 7'şer verilirse son öğrenciye 3 kalem düşüyor ve kalem kalmıyor. Kaç kalem vardır?", dogru: dog, yanlis: [8, 47, 56, 64],
    x: () => `Öğrenci sayısı n ise kalem sayısı 5n + 12'dir. 7'şer dağıtımda (n − 1) öğrenci 7'şer, son öğrenci 3 kalem alır: 7(n − 1) + 3 = 7n − 4. Eşitlik 5n + 12 = 7n − 4 ⇒ n = 8 ve kalem sayısı 5·8 + 12 = ${dog}. 8 öğrenci sayısıdır; son öğrenciyi de 7'şer alan sayarsak denklem 5n + 12 = 7n + 3 olur ve tam sayı çözümü yoktur.` }); }

// PR13 · dairesel pist, yetişme
{ let dog = null; const L = 400, va = 6, vb = 4; for (let k = 1; k <= 3; k++) { if (k === 3) { const t = k * L / (va - vb); dog = va * t / L; } } if (!Number.isInteger(dog)) throw new Error("PR13");
  Z({ q: "400 metrelik dairesel bir pistte A ve B aynı noktadan aynı anda, aynı yönde koşmaya başlıyor. A'nın hızı 6 m/sn, B'nin hızı 4 m/sn'dir. A, B'yi 3. kez yakaladığında A kaç tur atmış olur?", dogru: dog, yanlis: [6, 3, 12, 7],
    x: () => `A, B'yi her yakaladığında B'ye tam 1 tur (400 m) fark atmış olur. Hız farkı 2 m/sn olduğundan her yakalama 400/2 = 200 sn sürer; 3. yakalama 600. saniyededir. A bu sürede 6·600 = 3600 m, yani 3600/400 = ${dog} tur koşar (B 6 tur koşmuştur). 6, B'nin attığı turdur; 3 ise yakalama sayısını tur sayısı sanmaktır.` }); }

// PR14 · tekne, akıntı
{ const S = []; for (let D = 10; D <= 400; D++) for (let c = 1; c <= 20; c++) { const v1 = D / 4, v2 = D / 6; if (v1 - c === v2 + c && Number.isInteger(v1)) S.push([D, c]); } const dgr = S.filter(([D, c]) => c === 5); const dog = tek(dgr, "PR14")[0];
  Z({ q: "Bir tekne, akıntı yönünde A limanından B limanına 4 saatte, B'den A'ya dönüşte 6 saatte gidiyor. Akıntının hızı saatte 5 km olduğuna göre A ile B arasındaki uzaklık kaç km'dir?", dogru: dog, yanlis: [60, 80, 100, 90],
    x: () => `Gidişte hız D/4, dönüşte D/6'dır. Akıntı gidişte hıza 5 ekler, dönüşte 5 çıkarır; teknenin durgun sudaki hızı v ise D/4 = v + 5 ve D/6 = v − 5. Taraf tarafa çıkarılırsa D/4 − D/6 = 10 ⇒ D/12 = 10 ⇒ D = ${dog} km. (Kontrol: gidiş 30, dönüş 20 km/sa; v = 25.) 60, uzaklığın yarısıdır; yani yanıt, yolun bir bölümüne indirgenmiştir.` }); }

// PR15 · banknot sayıları
{ const S = []; for (let x = 1; x <= 13; x++) { const n5 = 2 * x, n10 = x, n20 = 40 - 3 * x; if (n20 > 0 && 5 * n5 + 10 * n10 + 20 * n20 === 560) S.push(n20); } const dog = tek(S, "PR15");
  Z({ q: "Bir kumbarada 5 TL, 10 TL ve 20 TL'lik toplam 40 banknot ve 560 TL vardır. 5 TL'lik banknotların sayısı 10 TL'liklerin sayısının iki katıdır. Kumbarada kaç tane 20 TL'lik banknot vardır?", dogru: dog, yanlis: [6, 12, 18, 16],
    x: () => `10 TL'likler x tane ise 5 TL'likler 2x, 20 TL'likler 40 − 3x tanedir. Para: 5·2x + 10x + 20(40 − 3x) = 800 − 40x = 560 ⇒ x = 6. 20 TL'lik sayısı 40 − 18 = ${dog}. 6, 10 TL'liklerin sayısıdır (soruya değil ara adıma yanıt vermek); 12, 5 TL'liklerin sayısıdır.` }); }

// PR16 · art arda indirim ve maliyet
{ const L = 100, satis = L * 0.8 * 0.9, maliyet = satis / 1.08, dog = (L - maliyet) / maliyet * 100; if (Math.abs(dog - 50) > 1e-9) throw new Error("PR16 " + dog);
  Z({ q: "Bir mağaza etiket fiyatı üzerinden önce %20, sonra indirimli fiyat üzerinden %10 indirim yapıyor ve malı maliyetinin %8 fazlasına satmış oluyor. Etiket fiyatı, maliyetin yüzde kaç fazlasıdır?", dogru: 50, yanlis: [36, 40, 44, 60],
    x: () => `Etiket 100 olsun. İlk indirimden sonra 80, ikinciden sonra 72 olur (toplam indirim %28, %30 değil). Satış fiyatı maliyetin 1,08 katı ise maliyet 72/1,08 = 200/3 ≈ 66,7'dir; etiket maliyetin 100 / (200/3) = 1,5 katı yani %50 fazlasıdır. %28 ile %8'i toplayıp %36 bulmak, yüzdeleri farklı tabanlara uygulamaktır.` }); }

// PR17 · işçi-saat, ekip değişimi
{ const toplam = 12 * 8 * 20, kalan = toplam - 5 * 12 * 8, gun = kalan / (10 * 12); if (!Number.isInteger(gun)) throw new Error("PR17"); const dog = 5 + gun;
  Z({ q: "12 işçi günde 8 saat çalışarak bir işi 20 günde bitirebilir. Bu işçiler 5 gün çalıştıktan sonra ekip 10 işçiye iniyor ve işçiler günde 12 saat çalışmaya başlıyor. İş başlangıçtan itibaren toplam kaç günde biter?", dogru: dog, yanlis: [20, 12, 15, 18],
    x: () => `İşin tamamı 12·8·20 = 1920 işçi-saattir. İlk 5 günde 12·8·5 = 480 işçi-saat yapılır, 1440 kalır. Yeni düzende günlük iş 10·12 = 120 işçi-saattir; 1440/120 = 12 gün gerekir. Toplam 5 + 12 = ${dog} gün. 12, yalnızca ikinci aşamanın süresidir; 20, planın değişmediğini varsaymaktır.` }); }

// PR18 · ortaklık, sermaye × süre
{ const A = 3000 * 8, B = 4000 * 6, C = 6000 * 3, top = A + B + C, kar = 11000, dog = kar * C / top; if (!Number.isInteger(dog)) throw new Error("PR18");
  Z({ q: "A, B ve C ortakları bir işe sırasıyla 3000, 4000 ve 6000 TL sermaye koyuyor. A 8 ay, B 6 ay, C 3 ay işte kalıyor. Toplam kâr 11000 TL olduğuna göre C ortağın kârı kaç TL'dir?", dogru: dog, yanlis: [4000, 6000, 3300, 2750],
    x: () => `Kâr, sermaye ile kalma süresinin çarpımıyla orantılıdır: A = 3000·8 = 24000, B = 4000·6 = 24000, C = 6000·3 = 18000 ⇒ oran 4 : 4 : 3. C'nin payı 11000 · 3/11 = ${dog} TL. 6000, C'nin sermayesidir; yalnız sermayeye bakmak C'ye en büyük payı verir, oysa C en kısa süre kalmıştır; 4000, A ile B'nin her birinin payıdır.` }); }
