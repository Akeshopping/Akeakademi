#!/usr/bin/env python3
"""kp1 benzerlik taraması: (1) 3-gram Jaccard metin; (2) sayı-maskeli iskelet 3-gram Jaccard (sayı değiştirilmiş kopyaları yakalar);
(3) anahtar sözcük (içerik kelimesi) kümesi Jaccard. Karşılaştırma: mevcut matematik bankası (267) + PR #47 cikti (tüm sorular, tüm dersler).
Çıkış kodu 1: herhangi bir taslak için eşik üstü benzerlik (metin≥0,6 ya da iskelet≥0,6)."""
import json, re, glob, sys
HERE = __file__.rsplit("/", 1)[0]
def norm(s): return re.sub(r"\s+", " ", s.lower()).strip()
def mask(s): return re.sub(r"\d+([.,]\d+)?", "#", norm(s))
def g3(s): s = re.sub(r"[^\w#]+", " ", s).strip(); return {s[i:i+3] for i in range(max(1, len(s)-2))}
def jac(a, b): return len(a & b) / len(a | b) if a | b else 0
STOP = set("bir ve ile için olan olduğuna göre kaçtır kaç da de ise ki bu şu en ya veya her tane kadar sayı sayısı değeri".split())
def kelime(s): return {w for w in re.findall(r"[a-zçğıöşü]{4,}", norm(s)) if w not in STOP}
korpus = []
for r in json.load(open("/tmp/mevcut-mat.json")): korpus.append(("banka:" + str(r.get("src")) + ":" + str(r["id"]), r["q"]))
n_pr = 0
for f in glob.glob("/tmp/pr47-cikti/*.json"):
    try: d = json.load(open(f))
    except Exception: continue
    if isinstance(d, dict): d = d.get("sorular") or d.get("items") or []
    for r in d:
        if isinstance(r, dict) and "q" in r: korpus.append(("pr47:" + f.split("/")[-1] + ":" + str(r.get("id")), r["q"])); n_pr += 1
# yinelenenleri ele
gorulen = set(); K = []
for k, q in korpus:
    key = norm(q)
    if key in gorulen: continue
    gorulen.add(key); K.append((k, q, g3(norm(q)), g3(mask(q)), kelime(q)))
sorular = json.load(open(HERE + "/cikti/taslaklar.json"))
sonuc = {}; sorun = 0
for t in sorular:
    q = t["q"]; a, b, c = g3(norm(q)), g3(mask(q)), kelime(q)
    sk = sorted(((jac(a, x[2]), jac(b, x[3]), jac(c, x[4]), x[0], x[1]) for x in K), key=lambda z: -max(z[0], z[1]))[:3]
    sonuc[t["k"]] = [{"metin": round(m, 3), "iskelet": round(i, 3), "kelime": round(w, 3), "kaynak": k, "soru": s} for m, i, w, k, s in sk]
    if sk[0][0] >= 0.6 or sk[0][1] >= 0.6: sorun += 1
json.dump({"korpus_boyutu": len(K), "pr47_sayisi": n_pr, "sonuc": sonuc}, open(HERE + "/cikti/benzerlik-sonuc.json", "w"), ensure_ascii=False, indent=1)
print("korpus (tekil):", len(K), "| pr47 soru:", n_pr)
for k, v in sonuc.items():
    e = v[0]; print(f"{k}: en yakın metin={e['metin']} iskelet={e['iskelet']} kelime={e['kelime']}  {e['kaynak']}")
kabul = {m["taslak"] for m in json.load(open(HERE + "/cikti/kp1-mat-meta.json"))}
ust = sorted(k for k, v in sonuc.items() if v[0]["metin"] >= 0.6 or v[0]["iskelet"] >= 0.6)
print("eşik üstü (tüm taslaklar):", ust); print("eşik üstü (KABUL EDİLEN 25):", sorted(set(ust) & kabul))
sys.exit(1 if set(ust) & kabul else 0)
