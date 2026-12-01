#!/usr/bin/env python3
"""kp1 KÖR DOSYA DENETİMİ: kör inceleme dosyası (1) yalnız soru + şık içerir ve soru dosyasıyla birebir aynıdır,
(2) açıklama (x), çözüm adımı, doğru cevap harfi/ifadesi, konu veya zorluk içermez, (3) anahtar dosyasıyla aynı dosya değildir.
--mutasyon: kör dosyaya bilerek sızıntı koyup denetimin yakaladığını sınar. Çıkış 1 = hata."""
import json, re, sys
HERE = __file__.rsplit("/", 1)[0]
S = json.load(open(HERE + "/cikti/kp1-mat-25.json")); M = json.load(open(HERE + "/cikti/kp1-mat-meta.json"))
def denetle(metin):
    h = []; H = "ABCDE"
    govde = metin.split("## Yanıt tablosu")[0]
    bloklar = re.split(r"\n## Soru (\d+)\n\n", govde)
    if (len(bloklar) - 1) // 2 != 25: h.append(f"soru bloğu sayısı 25 değil: {(len(bloklar)-1)//2}")
    for k in range(1, len(bloklar), 2):
        n = int(bloklar[k]); b = re.sub(r"\n*---\s*$", "", bloklar[k + 1].strip()); q = S[n - 1]  # son bloktaki ayırıcı çizgi içerik değildir
        beklenen = q["q"] + "\n\n" + "  \n".join(f"{H[j]}) {o}" for j, o in enumerate(q["o"]))
        if b != beklenen: h.append(f"soru {n}: metin/şıklar soru dosyasından farklı veya fazladan içerik var")
    for n, q in enumerate(S, 1):
        for adim in M[n - 1]["cozum"]:
            if adim[:40] in metin: h.append(f"soru {n}: çözüm adımı sızmış")
        if q["x"][:50] in metin: h.append(f"soru {n}: açıklama sızmış")
        if re.search(r"Doğru cevap", govde): h.append("‘Doğru cevap’ ifadesi var"); break
    if re.search(r"zor adayı|orta düzey|Kaynak hata|\| Kimlik \|", metin): h.append("zorluk/anahtar tablo ifadesi var")
    for m in M:
        if m["konu"] + " ·" in metin or "Ölçülen beceri" in metin: h.append("konu/beceri bilgisi var"); break
    return h
if __name__ == "__main__":
    t = open(HERE + "/rapor/kp1-mat-kor-inceleme.md", encoding="utf-8").read()
    if "--mutasyon" in sys.argv:
        a = open(HERE + "/rapor/kp1-mat-anahtar.md", encoding="utf-8").read()
        muts = [("çözüm adımı ekle", t.replace("## Soru 3\n\n", "## Soru 3\n\n" + M[2]["cozum"][0] + "\n\n", 1)),
                ("‘Doğru cevap’ ekle", t.replace("A) 1/8  \n", "A) 1/8  \nDoğru cevap D  \n", 1)),
                ("şık değiştir", t.replace("A) 1/8", "A) 1/9", 1)),
                ("zorluk etiketi ekle", t.replace("## Soru 5\n\n", "## Soru 5\n\n(zor adayı)\n\n", 1)),
                ("anahtar tablosu karıştır", t + "\n| Soru | Kimlik | Doğru şık | Değer |\n"),
                ("soru sil", t.replace("## Soru 25\n", "## Soru X\n", 1)),
                ("anahtar dosyası kör yerine", a)]
        y = 0
        for ad, m in muts:
            h = denetle(m); print(("YAKALANDI " if h else "KAÇTI     ") + ad); y += bool(h)
        print(f"mutasyon: {y}/{len(muts)} yakalandı"); sys.exit(0 if y == len(muts) else 1)
    h = denetle(t)
    for x in h: print("HATA", x)
    print(f"kör denetim: {'temiz' if not h else str(len(h)) + ' hata'}"); sys.exit(1 if h else 0)
