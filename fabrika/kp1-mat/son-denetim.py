#!/usr/bin/env python3
"""kp1 SON DENETİM (bitmiş soru dosyası üzerinde, bagimsiz.py sonuçlarıyla): her soru için
1) işaretli cevap = bağımsız (tarama/kesin kesir) sonuç  2) 5 şık farklı (metin ve değer)  3) yalnız bir şık bağımsız sonuca eşit
4) şıklar artan sıralı  5) açıklama: işaretli harfi ve her yanlış şığı (harf+değer) içerir, doğru şıkkı yanlış diye anmaz
6) d ∈ {2,3}, 'hepsi/hiçbiri' yok.  Çıkış 1 = en az bir hata. --mutasyon: kasıtlı bozuk kopyalarda denetimin hatayı YAKALADIĞINI sınar."""
import json, sys, re, copy
from fractions import Fraction as F
HERE = __file__.rsplit("/", 1)[0]
def sayi(s): s = s.replace("−", "-").replace(" ", ""); return F(s.split("/")[0]) / F(s.split("/")[1]) if "/" in s else F(s)
def denetle(sorular, meta, bag):
    hatalar = []; H = "ABCDE"
    mid = {m["id"]: m for m in meta}
    for q in sorular:
        m = mid[q["id"]]; bs = F(bag[m["taslak"]]["bagimsiz"]); o = q["o"]; a = q["a"]; e = []
        if len(o) != 5 or len(set(o)) != 5: e.append("5 farklı şık yok")
        v = [sayi(x) for x in o]
        if len(set(v)) != 5: e.append("şık değerleri tekrar")
        if v != sorted(v): e.append("şıklar artan değil")
        if v[a] != bs: e.append(f"işaretli {o[a]} ≠ bağımsız {bs}")
        if sum(1 for x in v if x == bs) != 1: e.append("bağımsız sonuca eşit şık sayısı 1 değil")
        if q["d"] not in (1, 2, 3): e.append("d geçersiz")
        if any(re.search(r"hepsi|hiçbiri|yukarıdakilerin", x, re.I) for x in o): e.append("yasak şık")
        x = q["x"]
        if f"Doğru cevap {H[a]}) {o[a]}" not in x: e.append("açıklama işaretli şıkkı belirtmiyor")
        for j in range(5):
            if j != a and f"{H[j]}) {o[j]}:" not in x: e.append(f"açıklamada yanlış şık {H[j]} yok")
        if f"{H[a]}) {o[a]}:" in x: e.append("doğru şık yanlış şık gibi açıklanmış")
        if e: hatalar.append((q["id"], e))
    return hatalar
if __name__ == "__main__":
    S = json.load(open(HERE + "/cikti/kp1-mat-25.json")); M = json.load(open(HERE + "/cikti/kp1-mat-meta.json")); B = json.load(open(HERE + "/cikti/bagimsiz-sonuc.json"))["sonuc"]
    if "--mutasyon" in sys.argv:
        yakalanan = 0; toplam = 0
        def dogru_yanlis_anlat(s):
            s[4]["x"] = s[4]["x"] + " " + "ABCDE"[s[4]["a"]] + ") " + s[4]["o"][s[4]["a"]] + ": yanlış."
        mutasyonlar = [("işaret kaydır", lambda s: s[0].__setitem__("a", (s[0]["a"] + 1) % 5)),
                       ("şık kopyala", lambda s: s[1]["o"].__setitem__(0, s[1]["o"][1])),
                       ("şık sırasını boz", lambda s: s[2]["o"].reverse()),
                       ("açıklamadan yanlış şık sil", lambda s: s[3].__setitem__("x", s[3]["x"].replace("A) ", "A "))),
                       ("doğru şıkkı yanlış diye anlat", dogru_yanlis_anlat),
                       ("yasak şık", lambda s: s[5]["o"].__setitem__(0, "Hiçbiri"))]
        for ad, f in mutasyonlar:
            c = copy.deepcopy(S); toplam += 1
            try: f(c); h = denetle(c, M, B)
            except Exception: h = [("istisna", ["biçim bozuldu"])]
            print(("YAKALANDI " if h else "KAÇTI     ") + ad); yakalanan += bool(h)
        print(f"mutasyon: {yakalanan}/{toplam} yakalandı"); sys.exit(0 if yakalanan == toplam else 1)
    h = denetle(S, M, B)
    for id_, e in h: print("HATA", id_, "; ".join(e))
    print(f"son denetim: {len(S)} soru, {len(h)} hatalı"); sys.exit(1 if h else 0)
