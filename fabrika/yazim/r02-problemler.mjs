// Parti 2 · Problemler (mat, d:3). Çözüm benzetim/tarama ile bulunur; çeldiriciler tipik öğrenci hatalarıdır.
import { soru, tr } from "../lib.mjs";
const T = "mat", K = "Problemler", ben = a => [...new Set(a)];
const tek = (v, ad) => { if (v.length !== 1) throw new Error("tek çözüm değil: " + ad + " " + v); return v[0]; };

// P1 · iş problemi (iş birimi: 24 birim)
{ const A = 24 / 12, B = 24 / 24, C = 24 / 8; let is = 0, gun = 0; while (is < 24) { gun++; is += gun <= 4 ? A + B : B + C; }
  const dog = gun, yan = [3, Math.ceil(4 + (24 - 4 * (A + B)) / (A + B + C)), Math.ceil(4 + (24 - 4 * (A + B)) / C), 4 + Math.ceil((24 - 4 * (A + B)) / B), Math.ceil((24 - 4 * (A + B)) / (B + C))];
  soru({ on: "z1", s: T, t: K, d: 3, q: "A bir işi tek başına 12 günde, B 24 günde, C ise 8 günde bitirebilmektedir. A ile B birlikte 4 gün çalıştıktan sonra A işi bırakıyor; kalan işi B ile C birlikte bitiriyor. İşin tamamı başlangıçtan itibaren toplam kaç günde bitmiştir?", dogru: dog, yanlis: yan,
    x: () => `İş 24 birim alınırsa günlük işler A = 2, B = 1, C = 3 birimdir. A ile B 4 günde 4·3 = 12 birim yapar; kalan 12 birimi B ile C günde 4 birimle ${12 / 4} günde bitirir. Toplam 4 + 3 = ${dog} gün. Yalnızca ikinci aşamayı söylemek (${yan[4]}), kalan işi üç kişiyle (${yan[1]}) ya da yalnız C ile (${yan[2]}) bitirmek ya da yalnız B ile (${yan[3]}) bitirmek hatalıdır.` }); }

// P2 · gecikmeli karşılaşma
{ const S = []; for (let d = 100; d <= 600; d += 5) { let t = 0, ok = false; for (let k = 0; k <= 60 * 12; k++) { t = k / 60; const a = 60 * t, b = t > 2 / 3 ? 90 * (t - 2 / 3) : 0; if (Math.abs(a - 150) < 1e-9 && Math.abs(a + b - d) < 1e-6) ok = true; } if (ok) S.push(d); }
  const dog = tek(S, "P2"), h = e => Math.round(150 + 90 * e);
  soru({ on: "z1", s: T, t: K, d: 3, q: "A ve B kentlerinden, A'dan hızı 60 km/sa olan bir araç, B'den ise hızı 90 km/sa olan başka bir araç birbirine doğru yola çıkıyor. B'deki araç, A'dakinden 40 dakika geç hareket ediyor ve iki araç A'dan 150 km uzaklıktaki bir noktada karşılaşıyor. A ile B arasındaki uzaklık kaç km'dir?", dogru: dog, yanlis: [h(2.5), h(2.5 - 0.4), h(2.5 + 2 / 3), h(2.5 - 1), 150 + 150 * 90 / 60 - 90 * 2 / 3 + 90],
    x: () => `A'daki araç 150 km'yi 150/60 = 2,5 saatte alır. B'deki araç 40 dk = 2/3 saat geç çıktığından karşılaşana kadar 2,5 − 2/3 = 11/6 saat yol yapar ve 90·11/6 = 165 km gider. Uzaklık 150 + 165 = ${dog} km. Gecikmeyi hiç hesaba katmamak 375, 40 dakikayı 0,4 saat almak 339, gecikmeyi süreye eklemek 435 km sonucunu verir.` }); }

// P3 · maliyet, etiket, indirim, kâr
{ const S = []; for (let C = 10; C <= 1000; C++) { const E = C * 1.5, SF = E * 0.8; if (Math.abs(SF - C - 45) < 1e-9) S.push(C); }
  const dog = tek(S, "P3");
  soru({ on: "z1", s: T, t: K, d: 3, q: "Bir mağaza, bir malın etiket fiyatını maliyetin %50 fazlası olarak belirliyor. Etiket fiyatı üzerinden %20 indirim yapılarak satılan bu maldan mağaza 45 TL kâr elde ediyor. Buna göre bu malın maliyeti kaç TL'dir?", dogru: dog, yanlis: [45 / 0.3, 45 / 0.5, 45 / 0.7, 45 / 0.15, 45 / 0.1].map(Math.round),
    x: () => `Maliyet C ise etiket 1,5C, indirimli satış fiyatı 1,5C·0,8 = 1,2C olur. Kâr 1,2C − C = 0,2C = 45 ⇒ C = ${dog} TL. İndirimi kâr yüzdesinden çıkarıp %30 kâr almak 45/0,30 = 150; indirimi hiç uygulamayıp %50 kâr almak 45/0,50 = 90; %70'i kâr saymak 64 gibi sonuçlar verir. Doğru işlem, indirimli fiyatın 1,2C olduğunu bulmaktır.` }); }

// P4 · karışım + buharlaştırma
{ const S = []; for (let x = 1; x <= 49; x++) { const tuz = 0.2 * 30 + 0.5 * 20; if (Math.abs(tuz / (50 - x) - 0.4) < 1e-9) S.push(x); }
  const dog = tek(S, "P4");
  soru({ on: "z1", s: T, t: K, d: 3, q: "%20'lik 30 litre tuzlu su ile %50'lik 20 litre tuzlu su karıştırılıyor. Karışımdan bir miktar su buharlaştırılınca tuz oranı %40 oluyor. Buharlaşan su kaç litredir?", dogru: dog, yanlis: [40, 20, 30, 25, 15],
    x: () => `Tuz miktarı 0,2·30 + 0,5·20 = 6 + 10 = 16 litredir ve buharlaşmayla değişmez. Son karışım 16/0,4 = 40 litre olmalıdır. Başlangıçta 50 litre vardı; buharlaşan 50 − 40 = ${dog} litredir. Son karışımın hacmini (40) buharlaşan miktar sanmak en sık yapılan hatadır.` }); }

// P5 · yaş problemi (iki zaman, iki oran)
{ const S = []; for (let m = 15; m <= 90; m++) for (let k = 1; k <= 60; k++) if (m - 6 === 7 * (k - 6) && m + 8 === 3 * (k + 8)) S.push([m, k]);
  const [m, k] = tek(S, "P5");
  soru({ on: "z1", s: T, t: K, d: 3, q: "Bir annenin 6 yıl önceki yaşı, kızının o zamanki yaşının 7 katıydı. 8 yıl sonra annenin yaşı kızının o zamanki yaşının 3 katı olacaktır. Buna göre annenin bugünkü yaşı kaçtır?", dogru: m, yanlis: [m - k, m + k, m + 6, m - 6, k],
    x: () => `Anne m, kız k yaşında olsun. m − 6 = 7(k − 6) ⇒ m = 7k − 36. m + 8 = 3(k + 8) ⇒ m = 3k + 16. Eşitlenirse 7k − 36 = 3k + 16 ⇒ k = ${k}, m = ${m}. Kontrol: ${m - 6} = 7·${k - 6} ve ${m + 8} = 3·${k + 8}. Kızın yaşını (${k}), yaş farkını (${m - k}) ya da annenin 6 yıl önceki/sonraki yaşını (${m - 6}, ${m + 6}) vermek yanlıştır.` }); }

// P6 · ortalama
{ const S = []; for (let mn = 1; mn <= 40; mn++) for (let mx = mn; mx <= 60; mx++) if (5 * 18 - mn === 4 * 20 && 5 * 18 - mx === 4 * 16) S.push([mn, mx]);
  const [mn, mx] = tek(S, "P6"), dog = mx - mn;
  soru({ on: "z1", s: T, t: K, d: 3, q: "Beş sayının aritmetik ortalaması 18'dir. En küçük sayı çıkarılınca kalan dört sayının ortalaması 20, en büyük sayı çıkarılınca kalan dört sayının ortalaması 16 oluyor. Buna göre en büyük sayı ile en küçük sayının farkı kaçtır?", dogru: dog, yanlis: [20 - 16, mn, mx, mn + mx, 5 * 18 - 4 * 20 - 4 * 16 + 90],
    x: () => `Beş sayının toplamı 5·18 = 90'dır. En küçük çıkarılınca toplam 4·20 = 80 olur, yani en küçük sayı 90 − 80 = ${mn}. En büyük çıkarılınca toplam 4·16 = 64 olur, yani en büyük sayı 90 − 64 = ${mx}. Fark ${mx} − ${mn} = ${dog}. Ortalamaların farkını (4) almak, ya da sayılardan yalnız birini vermek (${mn}, ${mx}) yanlıştır.` }); }

// P7 · kesirle depo
{ const S = []; for (let x = 5; x <= 400; x += 5) { const kal = x - 2 / 5 * x - (x - 2 / 5 * x) / 3; if (Math.abs(kal + 18 - 3 / 5 * x) < 1e-9) S.push(x); }
  const dog = tek(S, "P7");
  soru({ on: "z1", s: T, t: K, d: 3, q: "Bir su deposunun önce 2/5'i, sonra geriye kalan suyun 1/3'ü kullanılıyor. Depoya 18 litre su eklenince depo tam kapasitesinin 3/5'i kadar doluyor. Başlangıçta depo tamamen dolu olduğuna göre deponun kapasitesi kaç litredir?", dogru: dog, yanlis: [30, 45, 54, 135, 120].filter(v => v !== dog),
    x: () => `Kapasite x olsun. İlk kullanımdan sonra 3x/5 kalır; bunun 1/3'ü x/5 olduğundan ikinci kullanımdan sonra 2x/5 kalır. 18 litre eklenince 2x/5 + 18 = 3x/5 ⇒ x/5 = 18 ⇒ x = ${dog} litre. İkinci kullanımı toplamın 1/3'ü saymak 54, 18 litreyi 3/5 sanmak 30, kalan sanmak 45 sonucunu verir.` }); }

// P8 · akıntı
{ const S = []; for (let v = 1; v <= 40; v++) for (let c = 1; c < v; c++) if (36 / (v - c) === 3 && 36 / (v + c) === 2) S.push([v, c]);
  const [v, c] = tek(S, "P8"), dog = 60 / v;
  soru({ on: "z1", s: T, t: K, d: 3, q: "Bir tekne akıntıya karşı 36 km'lik yolu 3 saatte, aynı yolu akıntı yönünde 2 saatte almaktadır. Bu teknenin durgun suda 60 km'lik yolu kaç saatte alır?", dogru: dog, yanlis: [60 / (v - c), 60 / c, 36 / (v - c), v - c, v],
    x: () => `Akıntıya karşı hız 36/3 = 12 km/sa, akıntı yönünde 36/2 = 18 km/sa. Tekne hızı v, akıntı c ise v − c = 12 ve v + c = 18 ⇒ v = ${v}, c = ${c}. Durgun suda 60/${v} = ${dog} saat. Akıntıya karşı hızla hesap yapmak 60/12 = 5, akıntı hızını tekne hızı sanmak 60/3 = 20, 36 km'nin süresini (3) ya da hız değerlerini (12, 15) süre diye vermek hatalıdır.` }); }

// P9 · basit faiz
{ const S = []; for (let P = 1000; P <= 100000; P += 500) if (Math.abs(0.6 * P * 0.1 * 2 + 0.4 * P * 0.15 * 2 - 4200) < 1e-6) S.push(P);
  const dog = tek(S, "P9");
  soru({ on: "z1", s: T, t: K, d: 3, q: "Bir kişi parasının 3/5'ini yıllık %10 basit faizle, kalanını yıllık %15 basit faizle 2 yıl süreyle bankaya yatırıyor. 2 yıl sonunda toplam 4200 TL faiz geliri elde ettiğine göre bu kişinin parası kaç TL'dir?", dogru: dog, yanlis: [4200 / 0.25, 4200 / 0.2, 4200 / 0.3, 4200 / 0.12, 4200 / 0.24 * 2],
    x: () => `Para P olsun. 3P/5'in 2 yıllık faizi (3P/5)·0,10·2 = 0,12P; 2P/5'in faizi (2P/5)·0,15·2 = 0,12P. Toplam 0,24P = 4200 ⇒ P = ${dog} TL. İki oranın ortalamasını (%12,5) almak 16 800, yalnız %10 almak 21 000, süreyi 1 yıl almak 35 000 gibi hatalı sonuçlar verir.` }); }

// P10 · iki basamaklı sayı
{ const S = []; for (let n = 10; n <= 99; n++) { const a = n / 10 | 0, b = n % 10, r = b * 10 + a; if (n === 4 * (a + b) + 3 && r === n + 27) S.push(n); }
  const dog = tek(S, "P10"), yalnizA = [], yalnizB = []; for (let n = 10; n <= 99; n++) { const a = n / 10 | 0, b = n % 10; if (n === 4 * (a + b) + 3) yalnizA.push(n); if (b * 10 + a === n + 27) yalnizB.push(n); }
  soru({ on: "z1", s: T, t: K, d: 3, q: "İki basamaklı bir doğal sayı, rakamları toplamının 4 katının 3 fazlasına eşittir. Bu sayının rakamlarının yeri değiştirilince elde edilen sayı, ilk sayıdan 27 fazladır. Buna göre bu sayı kaçtır?", dogru: dog, yanlis: [74, yalnizA.find(n => n !== dog), yalnizB.find(n => n !== dog), yalnizB.filter(n => n !== dog).pop(), 11 * 4 + 3 + 12],
    x: () => `Sayı 10a + b olsun. 10a + b = 4(a + b) + 3 ⇒ 2a − b = 1. Yer değiştirince 10b + a = 10a + b + 27 ⇒ b − a = 3. İkisi birlikte çözülünce a = 4, b = 7 ve sayı ${dog}. Kontrol: 4·11 + 3 = 47 ve 74 − 47 = 27. Yalnız ilk koşulu sağlayan sayılar ${yalnizA.join(", ")}, yalnız ikinciyi sağlayanlar ${yalnizB.join(", ")} değerleridir. İki koşuldan yalnızca birini kullanan öğrenci bu listelerden birini seçer.` }); }

// P11 · havuz (doldurma + boşaltma)
{ const hiz = { A: 1 / 6, B: 1 / 12, C: -1 / 12 }; const bit = (acik) => { let dol = 0, t = 0; while (dol < 1 - 1e-12) { t += 0.5; const r = t <= 3 && acik ? hiz.A + hiz.B + hiz.C : hiz.A + hiz.B; dol += 0.5 * r; if (t > 100) throw 0; } return t; };
  const dog = bit(true), yan = [Math.ceil(1 / (hiz.A + hiz.B + hiz.C) / 1), 1 / (hiz.A + hiz.B), 1 / (hiz.A + hiz.B + hiz.C), (1 - 3 * (hiz.A + hiz.B + hiz.C)) / (hiz.A + hiz.B), 7];
  soru({ on: "z1", s: T, t: K, d: 3, q: "Boş bir havuzu A borusu tek başına 6 saatte, B borusu tek başına 12 saatte doldurur. C borusu ise dolu havuzu tek başına 12 saatte boşaltır. Üç boru birlikte açılıyor; 3 saat sonra C borusu kapatılıyor ve A ile B havuzu doldurmaya devam ediyor. Havuz, başlangıçtan itibaren toplam kaç saatte dolar?", dogru: dog, yanlis: [yan[1], yan[2], yan[3], 6, 3],
    x: () => `Havuz 12 birim alınırsa A 2, B 1 birim doldurur, C 1 birim boşaltır. Üçü birlikte net 2 + 1 − 1 = 2 birim/saat; 3 saatte 6 birim dolar. Kalan 6 birimi A + B = 3 birim/saat ile ${6 / 3} saatte doldurur. Toplam 3 + 2 = ${dog} saat. C'yi hiç hesaba katmamak ${yan[1]}, C'yi sürekli açık saymak 6, yalnız kalan süreyi (2) vermek ya da 3 saati cevap sanmak hatalıdır.` }); }

// P12 · eşit satış fiyatı, kâr-zarar
{ const f = (sat, oran) => sat / (1 + oran), dogZ = (f(480, .2) + f(480, -.2)) - 960, dog = Math.round(dogZ);
  soru({ on: "z1", s: T, t: K, d: 3, q: "Bir satıcı iki malı da 480 TL'ye satıyor. Bunlardan birini maliyetinin %20 fazlasına (kârla), diğerini maliyetinin %20 eksiğine (zararla) satmıştır. Bu iki satışın sonunda satıcının toplam zararı kaç TL'dir?", dogru: dog, yanlis: [0, 96, 80, 160, 20],
    x: () => `Kârla satılan malın maliyeti 480/1,2 = 400 TL, zararla satılanın maliyeti 480/0,8 = 600 TL. Toplam maliyet 1000 TL, toplam satış 960 TL. Zarar 1000 − 960 = ${dog} TL. Yüzdeler eşit olduğu için kâr ve zararın birbirini götüreceğini (0) düşünmek ya da %20'yi satış fiyatına uygulamak (96) en sık yapılan hatalardır.` }); }

// P13 · işçi-gün
{ const top = 10 * 18, dog = (() => { let is = 0, g = 0; while (is < top) { g++; is += g <= 6 ? 10 : 6; } return g; })();
  soru({ on: "z1", s: T, t: K, d: 3, q: "10 işçi, belli bir işi 18 günde bitirebilmektedir. Hepsi aynı verimle çalışmak üzere, işe başlandıktan 6 gün sonra işçilerden 4'ü işi bırakıyor ve kalan işçiler işi bitiriyor. İş, başlangıçtan itibaren toplam kaç günde bitmiştir?", dogru: dog, yanlis: [18, 20, 24, 30, 36],
    x: () => `Toplam iş 10·18 = 180 işçi-gündür. 6 günde 10·6 = 60 işçi-gün yapılır; kalan 120 işçi-günü 6 işçi 120/6 = 20 günde bitirir. Toplam 6 + 20 = ${dog} gün. Ayrılmayı hesaba katmamak 18, yalnız ikinci aşamayı vermek 20, kalan işi 4 işçiye yüklemek 6 + 30 = 36 gün sonucunu verir.` }); }

// P14 · tren, köprü ve tünel
{ const S = []; for (let L = 10; L <= 400; L += 10) for (let v = 5; v <= 40; v++) if ((240 + L) / v === 18 && (400 + L) / v === 26) S.push([L, v]);
  const [L, v] = tek(S, "P14"), dog = (600 + L) / v;
  soru({ on: "z1", s: T, t: K, d: 3, q: "Sabit hızla giden bir tren, 240 metre uzunluğundaki bir köprüyü (trenin başı köprüye girdiği andan sonu köprüden çıktığı ana kadar) 18 saniyede, 400 metre uzunluğundaki bir tüneli aynı biçimde 26 saniyede geçmektedir. Bu tren, 600 metre uzunluğundaki bir tüneli aynı biçimde kaç saniyede geçer?", dogru: dog, yanlis: [600 / v, (600 + 240) / v, (600 - L) / v, 18 + 26 - 8, 38],
    x: () => `Tünel ile köprü arasındaki 400 − 240 = 160 m'lik fark 26 − 18 = 8 saniyede alınır; hız 160/8 = ${v} m/sn. Tren uzunluğu ${v}·18 − 240 = ${L} m. 600 m'lik tüneli geçerken alınan yol 600 + ${L} = ${600 + L} m, süre ${600 + L}/${v} = ${dog} sn. Tren boyunu unutup 600/${v} = ${600 / v}, boy yerine köprü uzunluğunu eklemek 42 sn verir.` }); }

// P15 · küme problemi
{ const S = []; for (let ikisi = 0; ikisi <= 28; ikisi++) if (36 + 28 - ikisi === 60 - 12) S.push(ikisi);
  const ik = tek(S, "P15"), dog = 36 + 28 - 2 * ik;
  soru({ on: "z1", s: T, t: K, d: 3, q: "60 kişilik bir sınıfta öğrencilerden 36'sı Fizik, 28'i Kimya kulübüne üyedir. Sınıfta bu iki kulübün hiçbirine üye olmayan 12 öğrenci vardır. Buna göre bu iki kulüpten yalnızca birine üye olan kaç öğrenci vardır?", dogru: dog, yanlis: [ik, 36 - ik, 28 - ik, 48, 64],
    x: () => `En az bir kulübe üye olanlar 60 − 12 = 48 kişidir. 36 + 28 − (ikisine de üye) = 48 ⇒ ikisine de üye olan ${ik} kişi. Yalnız birine üye olanlar 48 − ${ik} = ${dog} kişidir. İkisine de üye olanları (${ik}), yalnız Fizik'e (${36 - ik}) ya da yalnız Kimya'ya (${28 - ik}) üye olanları vermek eksik sonuçtur; 48 ise en az bir kulübe üye olanların toplamıdır.` }); }

// P16 · koşullu yüzde (Bayes türü, tam sayı sonuçlu)
{ const kiz = 0.60, erk = 0.40, gk = kiz * 0.20, ge = erk * 0.45, dog = Math.round(100 * gk / (gk + ge));
  soru({ on: "z1", s: T, t: K, d: 3, q: "Bir sınıftaki öğrencilerin %60'ı kızdır. Kızların %20'si, erkeklerin %45'i gözlüklüdür. Sınıftan rastgele seçilen gözlüklü bir öğrencinin kız olma yüzdesi kaçtır?", dogru: dog, yanlis: [12, 20, 30, 18, 60],
    x: () => `Sınıf 100 kişi alınırsa 60 kız, 40 erkek vardır. Gözlüklü kız 60·0,20 = 12, gözlüklü erkek 40·0,45 = 18; gözlüklü toplam 30. Gözlüklülerin içinde kız oranı 12/30 = %${dog}. Gözlüklü kız sayısını (12), kızlar içindeki gözlük oranını (%20), toplam gözlüklü oranını (%30) ya da sınıftaki kız oranını (%60) cevap sanmak yanlıştır.` }); }

// P17 · yetişme + mola (dakika benzetimi)
{ let ali = 0, veli = 0, bulundu = null; for (let dk = 0; dk <= 24 * 60; dk++) { const t = dk / 60; ali = 6 * (t + 2); const hareket = Math.min(Math.max(t, 0), 1) + Math.max(0, t - 1 - 20 / 60); veli = 10 * hareket; if (t > 0.5 && veli >= ali - 1e-9) { bulundu = veli; break; } }
  const dog = Math.round(bulundu);
  soru({ on: "z1", s: T, t: K, d: 3, q: "Ali sabit 6 km/sa hızla yürüyerek yola çıkıyor. 2 saat sonra Veli, aynı yoldan Ali'yi yakalamak için 10 km/sa hızla yola çıkıyor. Veli, hareketinin 1. saatinin sonunda 20 dakika mola veriyor ve sonra aynı hızla yoluna devam ediyor. Veli, Ali'yi yakaladığı ana kadar toplam kaç km yol gitmiştir?", dogru: dog, yanlis: [30, 40, 21, 60, 25],
    x: () => `Veli yola çıkarken Ali 12 km öndedir. İlk saatte fark 12 − (10 − 6) = 8 km'ye iner. 20 dakikalık molada Ali 6·(1/3) = 2 km gider, fark 10 km olur. Bundan sonra fark saatte 4 km kapanır: 10/4 = 2,5 saat. Veli toplam 1 + 2,5 = 3,5 saat hareket etmiştir: 10·3,5 = ${dog} km. Molayı hiç hesaba katmamak 30 km, molayı 40 dakika saymak 40 km sonucunu verir.` }); }

// P18 · ortalama hız (üç eşit yol parçası)
{ const v = [36, 45, 60], dog = Math.round(3 / v.reduce((s, x) => s + 1 / x, 0));
  soru({ on: "z1", s: T, t: K, d: 3, q: "Bir araç, yolun ilk 1/3'ünü 36 km/sa, ikinci 1/3'ünü 45 km/sa, son 1/3'ünü 60 km/sa hızla alıyor. Aracın bu yoldaki ortalama hızı kaç km/sa'tir?", dogru: dog, yanlis: [36, 47, 48, 60, 41],
    x: () => `Yol 180 km alınırsa her 60 km'lik parça sırasıyla 60/36, 60/45 ve 60/60 saat sürer: 5/3 + 4/3 + 1 = 4 saat. Ortalama hız = 180/4 = ${dog} km/sa. Hızların aritmetik ortalamasını almak (36 + 45 + 60)/3 = 47 verir; ortalama hız, hızların değil sürelerin toplamıyla bulunur.` }); }

// P19 · sınav puanı (doğru/yanlış/boş)
{ const S = []; for (let d = 0; d <= 32; d++) { const y = 32 - d; if (4 * d - y === 88) S.push(d); }
  const dog = tek(S, "P19");
  soru({ on: "z1", s: T, t: K, d: 3, q: "40 soruluk bir sınavda her doğru cevap 4 puan getirmekte, her yanlış cevap 1 puan götürmekte, boş bırakılan soru için puan verilmemektedir. 8 soruyu boş bırakan bir öğrenci sınavdan toplam 88 puan almıştır. Bu öğrenci kaç soruyu doğru cevaplamıştır?", dogru: dog, yanlis: [22, 8, 32, 28, 26],
    x: () => `Cevaplanan soru sayısı 40 − 8 = 32; doğru d, yanlış y olsun: d + y = 32 ve 4d − y = 88. Taraf tarafa toplanırsa 5d = 120 ⇒ d = ${dog}, y = ${32 - dog}. Yanlışların puan götürdüğünü unutup 88/4 = 22 bulmak, yanlış sayısını (8) ya da cevaplanan soru sayısını (32) vermek hatalıdır.` }); }

// P20 · ağırlıklı ortalama
{ const S = []; for (let k = 1; k <= 35; k++) { const e = 35 - k; if (Math.abs((72 * k + 58 * e) / 35 - 64) < 1e-9) S.push(k); }
  const dog = tek(S, "P20");
  soru({ on: "z1", s: T, t: K, d: 3, q: "35 kişilik bir sınıfta kızların sınav not ortalaması 72, erkeklerin not ortalaması 58 ve bütün sınıfın not ortalaması 64'tür. Bu sınıfta kaç kız öğrenci vardır?", dogru: dog, yanlis: [20, 17, 18, 21, 12],
    x: () => `Kız sayısı k, erkek sayısı 35 − k olsun: 72k + 58(35 − k) = 64·35 ⇒ 14k = 210 ⇒ k = ${dog}. Kontrol: 72·${dog} + 58·${35 - dog} = ${72 * dog + 58 * (35 - dog)} = 64·35. Oranı ters kurmak (kız : erkek = 4 : 3) 20, ortalamaların ortası olan 65'i kullanıp sayıları eşit saymak 17 ya da 18 verir.` }); }
export {};
