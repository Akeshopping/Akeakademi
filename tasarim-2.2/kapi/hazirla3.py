# esik3.py ve saat3.py çıktılarını sitenin ve uygulamanın ortak webp dosyalarına çevirir → icons/avlu/
#   python3 hazirla3.py <kaynak klasör> [hedef]      kaynakta gun/ ve gece/ bulunur
import sys, os
import numpy as np
from PIL import Image
A = sys.argv[1]; C = sys.argv[2] if len(sys.argv) > 2 else os.path.join(os.path.dirname(os.path.abspath(__file__)), "../../icons/avlu"); top = {}
def gren(i, g=1.0):   # webp düz sıvada renk basamağı yapar; ince ve sabit gren bunu dağıtır
    r = np.random.default_rng(3); a = np.asarray(i).astype("float32").copy(); h, w = a.shape[:2]; a += g * (r.normal(0, 1.1, (h, w, 1)) + r.normal(0, .9, (h // 4 + 1, w // 4 + 1, 3)).repeat(4, 0).repeat(4, 1)[:h, :w]); return Image.fromarray(np.clip(a, 0, 255).round().astype("uint8"))
def kose(i, renk, X0, X1, ZT):   # eşiğin iki ucunda, kanadın altında kalan küçük aralık: gök rengi yerine gölgedeki taş
    a = np.asarray(i).copy(); m = a.shape[1] / (X1 - X0); y0 = max(0, round((ZT - .30) * m)); x0, x1 = round((-.88 - X0) * m), round((.88 - X0) * m); p = a[y0:, x0:x1].astype(int); M = p[..., 2] > p[..., 0] + 6
    from PIL import ImageFilter; M = np.asarray(Image.fromarray((M * 255).astype("uint8")).filter(ImageFilter.MaxFilter(5))) > 0; a[y0:, x0:x1][M] = renk; return Image.fromarray(a)
def yaz(i, ad, q, g=1.0): i = gren(i, g) if g else i; y = f"{C}/{ad}.webp"; i.save(y, quality=q, method=6); top[ad] = os.path.getsize(y)
def kes(i, x0, x1, X0, X1, pm):   # metre penceresi → istenen çözünürlük (piksel/metre)
    m = i.width / (X1 - X0); j = i.crop((round((x0 - X0) * m), 0, round((x1 - X0) * m), i.height)); return j.resize((round((x1 - x0) * pm), round(i.height / m * pm)), Image.LANCZOS)
for e, t in (("gun", "acik"), ("gece", "koyu")):
    ac = lambda ad: Image.open(f"{A}/{e}/{ad}.png").convert("RGB")
    if os.path.exists(f"{A}/{e}/duvar.png"):
        tas = (118, 108, 94) if e == "gun" else (64, 36, 20); d = kose(ac("duvar"), tas, -8.1, 3.3, 2.93); yaz(kes(d, -1.1, 1.1, -8.1, 3.3, 420), f"esik-duvar-dar-{t}", 80); yaz(kes(d, -8.1, 3.3, -8.1, 3.3, 250), f"esik-duvar-genis-{t}", 82)
        v = ac("avlu"); yaz(kes(v, -1, 1, -1.8, 1.8, 440), f"esik-avlu-dar-{t}", 78, .6); yaz(kes(v, -1.8, 1.8, -1.8, 1.8, 400), f"esik-avlu-genis-{t}", 78, .6)
        yaz(kes(kose(ac("zemin"), tas, -3.2, 1.5, .17), -3.2, 1.5, -3.2, 1.5, 300), f"esik-zemin-{t}", 78)
        k = [ac(f"kanat-{h}-{y}") for h in ("k", "a") for y in ("sol", "sag")]; w, h = k[0].size; w2, h2 = round(.83 * 400), round(2.56 * 400); S = Image.new("RGB", (4 * w2, h2)); [S.paste(i.resize((w2, h2), Image.LANCZOS), (n * w2, 0)) for n, i in enumerate(k)]; yaz(S, f"esik-kanat-{t}", 80, .6)
    for s in ("isik", "golge"):
        if os.path.exists(f"{A}/{e}/saat-{s}-{e}.png"): i = ac(f"saat-{s}-{e}"); i = Image.blend(i, ac(f"saat-isik-{e}"), .30) if (e, s) == ("gece", "golge") else i; yaz(i.resize((1600, 1000), Image.LANCZOS), f"saat-{s}-{t}", 82)
print({k: round(v / 1000) for k, v in top.items()}, "toplam", round(sum(top.values()) / 1000), "KB")
