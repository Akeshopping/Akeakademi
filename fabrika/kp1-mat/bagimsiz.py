#!/usr/bin/env python3
"""kp1 BAĞIMSIZ doğrulama: soru METNİNİN koşullarından tam tarama / kesin kesir aritmetiği ile cevabı yeniden bulur.
yazim.mjs içindeki formüller kullanılmaz; yalnız taslaklar.json'daki cevap ve çeldirici DEĞERLERİ karşılaştırılır.
Çıkış kodu: 0 = tüm taslakların bağımsız sonucu işaretli cevapla aynı; 1 = en az bir uyuşmazlık."""
import json, sys, itertools, math
from fractions import Fraction as F
from decimal import Decimal, getcontext
getcontext().prec = 60
HERE = __file__.rsplit("/", 1)[0]
taslak = {t["k"]: t for t in json.load(open(HERE + "/cikti/taslaklar.json"))}

def f(s):  # "a/b" -> Fraction
    return F(s.split("/")[0]) / F(s.split("/")[1])

sonuc = {}
def kayit(k, deger, yontem, ek=""):
    sonuc[k] = {"bagimsiz": str(deger), "yontem": yontem, "ek": ek}

# ---- O1: 1–9 numaralı kartlar, geri koymadan sıralı iki kart: ilk 3'ün katı, ikinci < ilk
n = 0; top = 0
for i in range(1, 10):
    for j in range(1, 10):
        if i == j: continue
        top += 1
        if i % 3 == 0 and j < i: n += 1
kayit("O1", F(n, top), "1–9 arası tüm sıralı (i≠j) çiftlerin taraması", f"{n}/{top}")

# ---- O2: üç bağımsız cihaz; en az ikisi çalışır (8 sonuç)
p = [F(1, 2), F(2, 3), F(3, 4)]
t = F(0)
for durum in itertools.product([0, 1], repeat=3):
    pr = F(1)
    for d, pi in zip(durum, p): pr *= pi if d else (1 - pi)
    if sum(durum) >= 2: t += pr
kayit("O2", t, "2³ = 8 sonucun kesin kesir taraması")

# ---- O3: 1–40, 4'ün katı değil ve 9'un katı değil
kayit("O3", F(sum(1 for x in range(1, 41) if x % 4 and x % 9), 40), "1–40 sayılarının tek tek taranması")

# ---- P1: rakamları farklı, rakamlar 1–6, 3 basamaklı, 4'e bölünür
c = 0
for x in range(100, 1000):
    r = list(str(x))
    if len(set(r)) == 3 and all(ch in "123456" for ch in r) and x % 4 == 0: c += 1
kayit("P1", F(c), "100–999 sayılarının taranması")

# ---- P2: 8 kişi, A–B arasında tam iki kişi
c = 0
for perm in itertools.permutations(range(8)):
    if abs(perm.index(0) - perm.index(1)) == 3: c += 1
kayit("P2", F(c), "8! = 40320 permütasyonun tamamı")

# ---- P3: koordinatlı 9 nokta (4'ü doğrusal, başka üç nokta doğrusal değil) → üçgen sayısı
doğrusal = [(0, 0), (1, 0), (2, 0), (3, 0)]
dis = [(-3, 1), (-3, 2), (-2, 1), (-2, 2), (-1, 4)]  # taramayla bulundu: tabanla birlikte yalnız 4 doğrusal üçlü (ilk kurulum (−1,2),(0,1),(1,0) doğrusal olduğu için hatalıydı)
noktalar = doğrusal + dis
def alan2(a, b, c): return (b[0]-a[0])*(c[1]-a[1]) - (b[1]-a[1])*(c[0]-a[0])
dogrusal_uclu = [tr for tr in itertools.combinations(noktalar, 3) if alan2(*tr) == 0]
ucgen = sum(1 for tr in itertools.combinations(noktalar, 3) if alan2(*tr) != 0)
# varlık denetimi: doğrusal üçlüler yalnız ilk dört noktadan oluşmalı
ok = all(set(tr) <= set(doğrusal) for tr in dogrusal_uclu)
kayit("P3", F(ucgen), "koordinatlı 9 nokta, 84 üçlünün alanı", f"doğrusal üçlü sayısı={len(dogrusal_uclu)}, yalnız ilk 4 noktadan={ok}")
if not ok: sonuc["P3"]["bagimsiz"] = "KURULUM HATALI"

# ---- F1: f(x+1)=2f(x)−3, f(1)=5 → f(4); kapalı biçim denetimi f(n)=2^n+3
v = 5
for _ in range(3): v = 2 * v - 3
kayit("F1", F(v), "özyinelemeyi döngüyle çalıştırma", f"kapalı biçim 2^4+3={2**4+3}")

# ---- F2: parçalı f; f(f(x)) = 7 kökleri (1/6 adımlı ızgara, [-20,20])
def ff(x): return x + 4 if x < 1 else 3 * x - 2
kokler = []
for k in range(-20 * 6, 20 * 6 + 1):
    x = F(k, 6)
    if ff(ff(x)) == 7: kokler.append(x)
# ızgara dışı kök olabilir mi? aralık-aralık doğrusal çözüm (ikinci yöntem)
aday = []
for (a0, b0) in [(1, 4), (3, -2)]:       # iç kol: a0*x+b0
    for (a1, b1) in [(1, 4), (3, -2)]:   # dış kol
        # b1 + a1*(a0 x + b0) = 7  → x = (7 - b1 - a1*b0)/(a1*a0)
        x = F(7 - b1 - a1 * b0, a1 * a0)
        iç = a0 * x + b0
        iç_kol_ok = (x < 1) if a0 == 1 else (x >= 1)
        dış_kol_ok = (iç < 1) if a1 == 1 else (iç >= 1)
        if iç_kol_ok and dış_kol_ok: aday.append(x)
kayit("F2", sum(kokler), "ızgara taraması (1/6) + dört kol birleşimi için doğrusal çözüm", f"ızgara kökleri={[str(x) for x in kokler]}, dört kol={[str(x) for x in aday]}, eşit={sorted(kokler)==sorted(aday)}")
if sorted(kokler) != sorted(aday): sonuc["F2"]["bagimsiz"] = "İKİ YÖNTEM FARKLI"

# ---- F3: f(x)+2f(1−x)=3x+1; f(0). Kapalı biçim f(x)=7/3−3x'in sağlandığını denetle; (f0,f1) ızgarası
def g(x): return F(7, 3) - 3 * x
tum = all(g(x) + 2 * g(1 - x) == 3 * x + 1 for x in [F(k, 7) for k in range(-50, 51)])
adaylar = [(a, b) for a in (F(k, 3) for k in range(-30, 31)) for b in (F(k, 3) for k in range(-30, 31)) if a + 2 * b == 1 and b + 2 * a == 4]
kayit("F3", g(F(0)), "kapalı biçimin 101 noktada denetimi + (f(0), f(1)) ızgara taraması", f"fonksiyon her x için sağlıyor={tum}; ızgara çözümleri={[(str(a),str(b)) for a,b in adaylar]}")
if not tum or len(adaylar) != 1: sonuc["F3"]["bagimsiz"] = "TUTARSIZ"

# ---- M1: |x−4|+|2x+2| = 13 (ızgara 1/6) ve aralık-aralık
kokM = [F(k, 6) for k in range(-40 * 6, 40 * 6 + 1) if abs(F(k, 6) - 4) + abs(2 * F(k, 6) + 2) == 13]
aralik = []
for (lo, hi, a, b) in [(None, F(-1), -3, 2), (F(-1), F(4), 1, 6), (F(4), None, 3, -2)]:  # (x<−1: 2−3x), (−1≤x<4: x+6), (x≥4: 3x−2)
    x = F(13 - b, a)
    if (lo is None or x >= lo) and (hi is None or x < hi) if lo is not None else (x < hi): aralik.append(x)
kayit("M1", sum(kokM), "ızgara taraması (1/6) + aralık aralık doğrusal çözüm", f"ızgara={[str(x) for x in kokM]}, aralık={[str(x) for x in aralik]}")
if sorted(kokM) != sorted(aralik): sonuc["M1"]["bagimsiz"] = "İKİ YÖNTEM FARKLI"

# ---- M2: m tam sayı, −7<m<12; |2x−m|<7'nin tam sayı çözüm sayısı tam 7 olan m'lerin toplamı
def say(m): return sum(1 for x in range(-60, 61) if abs(2 * x - m) < 7)
Ms = [m for m in range(-6, 12) if say(m) == 7]
kayit("M2", F(sum(Ms)), "her m için çözümlerin tek tek sayımı", f"m={Ms}; tek m için sayılar={sorted(set(say(m) for m in range(-6,12) if m%2))}")

# ---- M3: |x−3|=5, |y+2|=4 → x·y farklı değerlerinin toplamı
xs = [x for x in range(-100, 101) if abs(x - 3) == 5]; ys = [y for y in range(-100, 101) if abs(y + 2) == 4]
carp = sorted(set(x * y for x in xs for y in ys))
kayit("M3", F(sum(carp)), "tam sayı taraması −100…100", f"x={xs}, y={ys}, çarpımlar={carp}")

# ---- H1: boylar 120, 180; zıt yönde 12 s, aynı yönde 60 s; yavaş hız km/sa
cozum = [(v1, v2) for v1 in range(1, 201) for v2 in range(1, v1) if F(300, v1 + v2) == 12 and F(300, v1 - v2) == 60]
kayit("H1", F(cozum[0][1] * 36, 10) if len(cozum) == 1 else "TEK ÇÖZÜM DEĞİL", "tam sayı m/s hız çiftlerinin taraması", f"çözümler={cozum}")

# ---- H2: akıntı: yol d için süre değişmezliği
sureler = set()
for d in (120, 240, 480):
    for v in range(1, 200):
        for c in range(1, v):
            if F(d, v + c) == 4 and F(d, v - c) == 6: sureler.add(F(d, c))
kayit("H2", list(sureler)[0] if len(sureler) == 1 else "SÜRE DEĞİŞKEN", "yol 120/240/480 için (tekne, akıntı) hız taraması", f"süreler={sorted(map(str,sureler))}")

# ---- I1: A 20 gün, B 30 gün; x gün birlikte, sonra B 10 gün; x
xc = [F(k, 10) for k in range(0, 600) if F(k, 10) * (F(1, 20) + F(1, 30)) + 10 * F(1, 30) == 1]
kayit("I1", xc[0] if len(xc) == 1 else "TEK ÇÖZÜM DEĞİL", "x'in 1/10 adımla kesin kesir taraması")

# ---- I2: havuz simülasyonu (yarım saatlik adım, kesin kesir)
seviye = F(0); t = F(0); adim = F(1, 2)
rate_ilk = F(1, 6) + F(1, 9) - F(1, 18); rate_son = F(1, 6) - F(1, 18)
while seviye < 1:
    seviye += adim * (rate_ilk if t < 3 else rate_son); t += adim
kayit("I2", t if seviye == 1 else "ADIMA UYMUYOR", "yarım saatlik kesin kesir simülasyonu", f"son seviye={seviye}")

# ---- A1: 8 puan ort. 62; uçlar çıkınca altı puan ort. 60; max−min=24; min
sol = []
for m in range(0, 101):
    M = m + 24
    if M > 100: continue
    # ortadaki altı puan 60 civarı: toplamları tutarlı mı? orta altı toplam = 8*62 − m − M gerek, ortalaması 60 olmalı
    if F(8 * 62 - m - M, 6) == 60 and m <= 60 <= M: sol.append(m)
kayit("A1", F(sol[0]) if len(sol) == 1 else "TEK ÇÖZÜM DEĞİL", "en düşük puanın 0–100 taraması", f"çözümler={sol}")

# ---- A2: a<b<c<d<e pozitif tam sayı; ort 12, medyan 11 (c=11), e=20 → max a
cz = [(a, b, 11, d, 20) for a in range(1, 11) for b in range(a + 1, 11) for d in range(12, 20) if a + b + 11 + d + 20 == 60]
kayit("A2", F(max(x[0] for x in cz)), "tüm sıralı beşlilerin taraması", f"çözüm sayısı={len(cz)}; max a={max(x[0] for x in cz)}")

# ---- V1: 720 öğrenci; 120°,90°; 11. = 2×12.; 12. sınıf öğrenci sayısı
cz = [x for x in range(0, 151) if 120 + 90 + 2 * x + x == 360]
kayit("V1", F(720 * cz[0], 360) if len(cz) == 1 else "TEK ÇÖZÜM DEĞİL", "12. sınıf açısının 0–150 taraması", f"açı={cz}")

# ---- U1: 2^(x+2)+2^(x−1)=72 → 4^x (kesirli x dahil kesin kesir; x tamsayı değilse atla)
cz = [x for x in range(-10, 21) if F(2) ** (x + 2) + F(2) ** (x - 1) == 72]
kayit("U1", F(4) ** cz[0] if len(cz) == 1 else "TEK ÇÖZÜM DEĞİL", "x ∈ [−10, 20] tam sayı taraması", f"x={cz}; (2^x artan olduğundan tek çözüm)")

# ---- U2: 20^n | 2^15·5^9 (yani 2^15·5^9, 20^n'i bölmez; 20^n sayısı 2^15·5^9'a tam bölünür)
n0 = next(n for n in range(1, 60) if 20 ** n % (2 ** 15 * 5 ** 9) == 0)
kayit("U2", F(n0), "n = 1…59 için büyük tam sayı bölünebilirlik denetimi", f"n≥{n0} hepsi bölünür={all(20**n % (2**15*5**9)==0 for n in range(n0,60))}")

# ---- K1: yedi bölge büyüklüğü tam taraması
sol = []
for abc in [2]:
    for ab in range(0, 7):
        for bc in range(0, 6):
            for ac in range(0, 5):
                for a in range(0, 21):
                    for b in range(0, 19):
                        for c in range(0, 16):
                            if a+ab+ac+abc==20 and b+ab+bc+abc==18 and c+bc+ac+abc==15 and ab+abc==6 and bc+abc==5 and ac+abc==4:
                                sol.append((a, b, c, ab, bc, ac, abc))
kayit("K1", F(sol[0][0] + sol[0][1] + sol[0][2]) if len(sol) == 1 else "TEK ÇÖZÜM DEĞİL", "yedi bölge büyüklüğünün tam taraması", f"çözüm sayısı={len(sol)}: {sol}")

# ---- K2: A={1..8}; 4 elemanlı alt kümeler; 1 içerir, 8 içermez
kayit("K2", F(sum(1 for s in itertools.combinations(range(1, 9), 4) if 1 in s and 8 not in s)), "70 alt kümenin tek tek incelenmesi")

# ---- R1: a,b pozitif tam sayı, (a+b√2)² = 17+12√2 ⇔ a²+2b²=17 ve 2ab=12
cz = [(a, b) for a in range(1, 21) for b in range(1, 21) if a * a + 2 * b * b == 17 and 2 * a * b == 12]
kayit("R1", F(cz[0][0] * cz[0][1]) if len(cz) == 1 else "TEK ÇÖZÜM DEĞİL", "a, b ∈ [1, 20] taraması", f"çift={cz}")

# ---- R2: Σ_{k=1}^{15} 1/(√k+√(k+1)) 60 basamaklı ondalık
toplam = sum(1 / (Decimal(k).sqrt() + Decimal(k + 1).sqrt()) for k in range(1, 16))
kayit("R2", F(3) if abs(toplam - 3) < Decimal("1e-40") else f"FARKLI {toplam}", "60 basamaklı ondalık toplam", f"toplam={toplam}")


# ---- M4: |x−3|+|x+5|+|x−9| en küçük değeri (1/6 adımlı ızgara + kritik nokta uçları)
ee = lambda x: abs(x - 3) + abs(x + 5) + abs(x - 9)
izgara = min(ee(F(k, 6)) for k in range(-20 * 6, 20 * 6 + 1))
kritik = min(ee(F(x)) for x in (-5, 3, 9))
kayit("M4", izgara, "1/6 adımlı ızgara taraması [−20,20]", f"kritik nokta uçları min={kritik}, eşit={izgara==kritik}")
if izgara != kritik: sonuc["M4"]["bagimsiz"] = "İKİ YÖNTEM FARKLI"

# ---- R3: n<100 pozitif tam sayı, √(12n) tam sayı
kayit("R3", F(sum(1 for n in range(1, 100) if math.isqrt(12 * n) ** 2 == 12 * n)), "n = 1…99 için tam kare denetimi", f"n={[n for n in range(1,100) if math.isqrt(12*n)**2==12*n]}")

# ---- U3: 4^x − 5·2^(x+1) + 16 = 0, kökler toplamı (tam sayı taraması + ayırtaç)
fx = lambda x: F(4) ** x - 5 * F(2) ** (x + 1) + 16
kok = [x for x in range(-10, 21) if fx(x) == 0]
ayirtac = 10 * 10 - 4 * 1 * 16  # t² − 10t + 16
kayit("U3", F(sum(kok)), "x tam sayı taraması [−10,20] + t²−10t+16 ayırtacı", f"kökler={kok}, ayırtaç={ayirtac}>0 ve iki kök bulundu → en fazla iki kök, eksik yok")
if len(kok) != 2: sonuc["U3"]["bagimsiz"] = "KÖK SAYISI TUTARSIZ"

# ---- I3: A 6 gün, B 20 gün; A başlayıp günlük dönüşümlü; gün gün kesin kesir simülasyonu
def donus(ilk):
    s = F(0); g = 0
    while s < 1:
        g += 1; s += F(1, 6) if ((g % 2 == 1) == (ilk == "A")) else F(1, 20)
    return g
kayit("I3", F(donus("A")), "gün gün kesin kesir simülasyonu", f"A önce={donus('A')}, B önce={donus('B')}")

# ---- H3: periyodik otobüsler; yolcu A'dan t=0'da çıkar; B'den 20k dk'da kalkan otobüsle karşılaşma
sayi = 0
for k in range(-100, 101):
    t_k = F(20 * k)
    # yolcu konumu t/180 (A=0, B=1); otobüs konumu 1 − (t − t_k)/180; eşitlik → t
    an = (180 + t_k) / 2
    yolda = t_k < an < t_k + 180
    yolculukta = 0 < an < 180
    if yolda and yolculukta: sayi += 1
kayit("H3", F(sayi), "kesin kesirle karşılaşma anı: k = −100…100", f"karşılaşma sayısı={sayi}")

# ---- X1: yolun yarısı 60, yarısı 40 km/sa; ortalama hız
d = F(240); kayit("X1", d / (d / 2 / 60 + d / 2 / 40), "yol 240 km için süre toplamı")
# ---- X2: f doğrusal, f(2)=7, f(5)=−2; f(f(1))
cz = [(m, c) for m in range(-20, 21) for c in range(-50, 51) if 2*m+c == 7 and 5*m+c == -2]
kayit("X2", F(cz[0][0] * (cz[0][0] * 1 + cz[0][1]) + cz[0][1]) if len(cz) == 1 else "TEK ÇÖZÜM DEĞİL", "(eğim, kesişim) tam sayı taraması", f"{cz}")
# ---- X3: iki zar toplamı asal
asal = {2, 3, 5, 7, 11}
kayit("X3", F(sum(1 for a in range(1, 7) for b in range(1, 7) if a + b in asal), 36), "36 sonucun taranması")

# ---- karşılaştırma
bas, sorun = 0, 0; satir = []
for k, t in taslak.items():
    b = sonuc.get(k)
    if b is None: satir.append((k, "BAĞIMSIZ ÇÖZÜM YOK")); sorun += 1; continue
    try: bag = F(b["bagimsiz"])
    except Exception: satir.append((k, "bağımsız sonuç sayı değil: " + b["bagimsiz"])); sorun += 1; continue
    dogru = f(t["dogru"]["kesir"])
    yanlisdeg = [f(y["kesir"]) for y in t["yanlis"]]
    notlar = []
    if bag != dogru: notlar.append(f"UYUŞMAZLIK: bağımsız {bag} ≠ işaretli {dogru}")
    if any(y == bag for y in yanlisdeg): notlar.append("bir çeldirici bağımsız cevaba eşit")
    if len(set(yanlisdeg)) != len(yanlisdeg): notlar.append("çeldiriciler tekrar ediyor")
    if notlar: sorun += 1; satir.append((k, "; ".join(notlar)))
    else: bas += 1; satir.append((k, f"UYUMLU (bağımsız {bag}; {b['yontem']})"))
json.dump({"sonuc": sonuc, "ozet": {"uyumlu": bas, "sorunlu": sorun}}, open(HERE + "/cikti/bagimsiz-sonuc.json", "w"), ensure_ascii=False, indent=1)
for k, s in satir: print(k, s)
print(f"\nBağımsız doğrulama: {bas} uyumlu, {sorun} sorunlu, toplam {len(taslak)}")
sys.exit(1 if sorun else 0)
