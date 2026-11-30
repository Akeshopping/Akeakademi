// r06 · yeni ZOR adayı Problemler soruları (z5-mat-001…004). Her çeldirici, kodda hesaplanan gerçek bir hata modelinden gelir.
// Ölçüt: ≥3 bağımlı adım + tek bir bilinen hileyle çözülmeyen bağlantı. Bu dosyadaki sınırda olanlar r06 karar tablosunda ayrıca işaretlenir.
import { soru } from "../lib.mjs";
const T = "mat", K = "Problemler";
const Z = def => soru({ on: "z5", s: T, t: K, d: 3, uretme: false, ...def, yanlis: [...new Set(def.yanlis)].filter(v => v !== def.dogru).slice(0, 4) });
// Not: ilk taslakta yazılan "40 soruluk sınav, +4/−1" sorusu eski z1-mat-039 ile aynı kurgu olduğu için ATILDI (kurgu tekrarı denetimi).

// 1 · Üç zil: tam olarak iki zilin birlikte çaldığı anlar (ikili EKOK'lar + üçlü EKOK + dışlama)
{ const ebob = (a, b) => b ? ebob(b, a % b) : a, ekok = (a, b) => a / ebob(a, b) * b, e3 = ekok(ekok(12, 18), 30);
  const e12 = ekok(12, 18), e13 = ekok(12, 30), e23 = ekok(18, 30), N = 3600;
  const s12 = Math.floor(N / e12), s13 = Math.floor(N / e13), s23 = Math.floor(N / e23), s3 = Math.floor(N / e3);
  const dog = s12 + s13 + s23 - 3 * s3, enAz2 = s12 + s13 + s23 - 2 * s3, bir = s12 + s13 + s23 - s3, ikiKat = s12 + s13 + s23 - 4 * s3, topl = s12 + s13 + s23;
  if (JSON.stringify([e12, e13, e23, e3, s12, s13, s23, s3, dog, enAz2, bir, ikiKat, topl]) !== "[36,60,90,180,100,60,40,20,140,160,180,120,200]") throw new Error("Z1 " + JSON.stringify([e12, e13, e23, e3, dog]));
  Z({ q: "Birinci zil 12 saniyede bir, ikinci zil 18 saniyede bir, üçüncü zil 30 saniyede bir çalmaktadır. Üç zil t = 0 anında birlikte çalıyor ve bundan sonra aynı düzende çalmaya devam ediyor. t = 0 anı hariç, sonraki 3600 saniye içinde (3600. saniye dahil) tam olarak iki zilin aynı anda çaldığı kaç an vardır?",
    dogru: dog, yanlis: [topl, bir, enAz2, ikiKat],
    x: () => `İkili ortak çalma anları: 12 ile 18 için EKOK 36, 12 ile 30 için 60, 18 ile 30 için 90 saniyedir; üçü birlikte için EKOK(12, 18, 30) = 180 saniyedir. 3600 saniyede bu anların sayıları sırasıyla 100, 60, 40 ve 20'dir. Üçlü ortak anlar her ikili sayıma da girdiğinden (180'in katı 36, 60 ve 90'ın da katıdır) her ikili sayımdan 20 çıkarılmalıdır: (100 − 20) + (60 − 20) + (40 − 20) = ${dog}. ` +
      `Çeldiriciler: ${topl} — üçlü anlar çıkarılmadan ikili sayımlar toplanmıştır; ${bir} — üçlü anlar yalnız bir kez çıkarılmıştır; ${enAz2} — "en az iki zil" sayılmıştır (üçlü anlar iki kez çıkarılmıştır, o anlar da içeride kalır); ${ikiKat} — üçlü anlar fazladan bir kez daha çıkarılmıştır.` });
}

// 2 · Kopan yaprak: kalan sayfa numaraları toplamından kitabın sayfa sayısını ve yaprağı bulma
{ const S = 2970, adaylar = [];
  for (let n = 2; n <= 400; n += 2) for (let k = 1; k <= n / 2; k++) if (n * (n + 1) / 2 - (4 * k - 1) === S) adaylar.push([n, k]);
  if (adaylar.length !== 1 || adaylar[0][0] !== 78 || adaylar[0][1] !== 28) throw new Error("Z2 " + JSON.stringify(adaylar));
  const [n, k] = adaylar[0], dog = 2 * k - 1, cift = 2 * k, toplam = 4 * k - 1, kyaprak = k;
  const hataTek = (77 * 78 / 2 - S - 1) / 2;                   // sayfa sayısı 77 (tek) alınıp sökülen iki sayfa "ardışık x, x+1" sayılır
  if (hataTek !== 16 || toplam !== 111 || cift !== 56) throw new Error("Z2 hata modeli");
  Z({ q: "Bir kitabın sayfaları 1'den başlayarak ardışık olarak numaralanmıştır. Her yaprağın ön yüzü tek, arka yüzü çift numaralıdır ve kitabın son yaprağının iki yüzü de numaralıdır. Bu kitaptan bir yaprak tamamen sökülüyor ve kitapta kalan sayfa numaralarının toplamı 2970 oluyor. Sökülen yaprağın ön yüzündeki (tek) numara kaçtır?",
    dogru: dog, yanlis: [hataTek, kyaprak, cift, toplam],
    x: () => `Sayfa sayısı n ise tüm numaraların toplamı n(n + 1)/2'dir; sökülen yaprağın numaraları 2k − 1 ve 2k olduğundan toplamları 4k − 1'dir. Her yüz numaralı olduğundan n çifttir. n(n + 1)/2 ≥ 2970 + 3 olması için n ≥ 77 gerekir (76·77/2 = 2926 yetmez). Sökülen yaprağın numara toplamı en çok (n − 1) + n = 2n − 1 olabilir; n = 80 için 3240 − 2970 = 270 > 159 olduğundan n ≥ 80 olamaz. Çift n yalnız 78 kalır: 78·79/2 = 3081 ve 3081 − 2970 = 111 = 4k − 1 ⇒ k = 28. Sökülen yaprağın numaraları ${dog} ve ${cift}'dır. ` +
      `Çeldiriciler: ${hataTek} — sayfa sayısı 77 (tek) alınıp 33 toplamlı iki ardışık sayfa (16 + 17) sökülmüş sayılmıştır, oysa yaprağın iki yüzü tek-çift sırasındadır ve sayfa sayısı çifttir; ${kyaprak} — yaprağın numarası yerine yaprağın sırası (k) verilmiştir; ${cift} — ön yüz yerine arka yüzün (çift) numarası verilmiştir; ${toplam} — yaprağın iki yüzünün numara toplamı verilmiştir.` });
}

// 3 · İki kurye, aritmetik dizi toplamları, 4 gün gecikmeli başlangıç → eşitlendikleri andaki toplam
{ const SA = n => n * (24 + 3 * (n - 1)) / 2, SB = m => m * (40 + 5 * (m - 1)) / 2, gunA = n => 12 + 3 * (n - 1), gunB = m => 20 + 5 * (m - 1);
  const esit = []; for (let n = 5; n <= 200; n++) if (SA(n) === SB(n - 4)) esit.push(n);
  if (esit.length !== 1 || esit[0] !== 15) throw new Error("Z3 " + JSON.stringify(esit));
  const dog = SA(15), gunluk = []; for (let n = 5; n <= 200; n++) if (gunA(n) === gunB(n - 4)) gunluk.push(n);
  if (dog !== 495 || SB(11) !== 495 || gunluk.join() !== "7" || SA(7) !== 147 || SA(11) !== 297 || SA(16) !== 552 || SB(15) !== 825) throw new Error("Z3 hata modelleri");
  Z({ d: 2, q: "Bir kargo şirketinin kuryesi Alp, işe başladığı ilk gün 12 paket dağıtıyor ve sonraki her gün bir önceki günden 3 paket fazla dağıtıyor. Kurye Bora, Alp'ten 4 gün sonra işe başlıyor (Alp'in 5. günü Bora'nın 1. günüdür); Bora ilk gün 20 paket dağıtıyor ve sonraki her gün bir önceki günden 5 paket fazla dağıtıyor. İkisinin de işe başladıkları günden itibaren dağıttıkları toplam paket sayıları ilk kez eşit olduğunda, her birinin dağıttığı toplam paket sayısı kaçtır?",
    dogru: dog, yanlis: [SA(7), SA(11), SA(16), SB(15)],
    x: () => `Alp'in n günde dağıttığı toplam n(24 + 3(n − 1))/2 = n(3n + 21)/2, Bora'nın m = n − 4 günde dağıttığı toplam m(5m + 35)/2'dir. Eşitlik: n(3n + 21) = (n − 4)(5(n − 4) + 35) = (n − 4)(5n + 15) ⇒ 2n² − 26n − 60 = 0 ⇒ n² − 13n − 30 = (n − 15)(n + 2) = 0 ⇒ n = 15 (Alp'in 15., Bora'nın 11. günü). Toplam: 15·66/2 = 11·90/2 = ${dog}. ` +
      `Çeldiriciler: 147 — günlük dağıtımların eşit olduğu gün (Alp'in 7. günü, ikisi de 30 paket) bulunup Alp'in o güne kadarki toplamı alınmıştır; 297 — Bora'nın gün sayısı (11) Alp'in gün sayısı sanılıp Alp'in 11 günlük toplamı alınmıştır; 552 — eşitlik anı yerine Bora'nın toplamının Alp'i ilk geçtiği gün (16) alınmıştır; 825 — gecikme unutulup Bora'ya da 15 gün verilmiştir.` });
}

// 4 · Gidip dönen iki araç: ikinci karşılaşma (3 kat yol), mutlak değerden iki durum, hız koşuluyla eleme
{ const d = 140;
  // üç toplam yol: ikinci karşılıklı karşılaşmada A, 3·60 = 180 km yol almıştır
  const konum = D => { const y = 180; return y <= D ? y : y <= 2 * D ? 2 * D - y : y - 2 * D; };   // A'nın konumu (A kentinden)
  const adayD = []; for (let D = 61; D <= 400; D++) if (Math.abs(konum(D) - 60) === 40) adayD.push(D);
  const hizli = adayD.filter(D => D - 60 > 60);                 // B'nin ilk karşılaşmaya kadar aldığı yol (D − 60) A'nınkinden (60) büyük
  for (let D = 180; D <= 400; D++) if (Math.abs(konum(D) - 60) !== 120) throw new Error("Z4 d≥180 durumu" + D);   // d ≥ 180: A dönmemiştir, uzaklık hep 120 km
  if (adayD.join() !== "80,100,140" || hizli.join() !== "140") throw new Error("Z4 " + JSON.stringify([adayD, hizli]));
  const hata160 = []; for (let D = 61; D <= 400; D++) if (Math.abs((180 - D) - 60) === 40) hata160.push(D);
  if (hata160.join() !== "80,160") throw new Error("Z4 hata160 " + hata160);
  Z({ q: "A ve B kentleri arasındaki yolda iki araç, aynı anda biri A'dan biri B'den olmak üzere birbirine doğru sabit hızlarla yola çıkıyor. Her araç karşı kente varır varmaz beklemeden geri dönüyor ve aynı hızla yoluna devam ediyor. Araçlar ilk kez A'dan 60 km uzakta karşılaşıyor. Araçların karşılıklı gelerek ikinci kez karşılaştıkları nokta ile ilk karşılaştıkları nokta arasındaki uzaklık 40 km'dir (bir aracın ötekini arkadan yakalaması karşılaşma sayılmıyor). B'den çıkan aracın hızı, A'dan çıkan aracın hızından büyük olduğuna göre A ile B kentleri arası kaç km'dir?",
    dogru: d, yanlis: [80, 100, 160, 180],
    x: () => `İlk karşılaşmaya kadar iki araç birlikte AB = d yolunu tamamlar ve A'dan çıkan 60 km gider. Karşılıklı gelerek ikinci karşılaşmaya kadar iki araç birlikte toplam 3d yol alır, dolayısıyla A'dan çıkan 3·60 = 180 km gitmiştir. B'den çıkan hızlı olduğundan ilk karşılaşmada B'nin yolu d − 60 > 60 ⇒ d > 120 olmalıdır. A'nın 180 km'si iki durumda değerlendirilir. (i) d ≥ 180: A henüz B'ye varmamıştır (d = 180 ise tam B'dedir), ikinci karşılaşma A'dan 180 km uzaktadır ve ilk karşılaşma noktasına uzaklığı 180 − 60 = 120 km olur; bu 40 km olamayacağından durum elenir. (ii) 120 < d < 180: A, B'ye varıp geri dönmüştür ve ikinci karşılaşma noktasının A'ya uzaklığı 2d − 180'dir. |(2d − 180) − 60| = 40 ⇒ 2d − 240 = ±40 ⇒ d = 140 veya d = 100. d = 100 hem 120 < d koşuluna hem hız koşuluna uymaz (B'nin ilk yolu 40 < 60'tır). d = ${d}: A 60, B 80 km gider (hız oranı 3 : 4), ikinci karşılaşma A'dan 100 km uzaktadır, 100 − 60 = 40 ✓. ` +
      `Çeldiriciler: 100 — hız koşulu kullanılmadan |2d − 240| = 40'ın ikinci kökü alınmıştır (B yavaş); 80 — A'nın 180 km'sinin iki dönüş yaptığı durum (konum 180 − 2d = 20, B hızlı değil) alınmıştır, bu da hız koşuluna uymaz (B'nin ilk yolu 20 km); 160 — A'nın dönüşü hesaba katılmadan konum 180 − d alınıp |(180 − d) − 60| = 40 çözülmüştür; 180 — ikinci karşılaşmaya kadar A'nın aldığı toplam yol (3·60) mesafe sanılmıştır.` });
}
