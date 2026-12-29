# Duvarın kemer içini boşaltır: duvar görseline işlenmiş sabit yarı açık kapı kalkar, geriye yalnız hareketli kapı (24 kare) ve arkasındaki avlu kalır.
# Tanıtım görsellerinde de aynı açıklık avlu + tam açık kareyle yeniden birleştirilir. Kemer dışındaki pikseller (sıva, ışık, zemin) değişmez.
#   python3 tek_kapi.py     hazirla2.py'den SONRA koşar; kaynak: icons/avlu. Yinelenince sonuç aynı kalır.
import os
import numpy as np
from PIL import Image, ImageFilter
C = os.path.join(os.path.dirname(os.path.abspath(__file__)), "../../icons/avlu")
SOL, SAG, X0, EN, KX0, KX1 = -8.1, 3.3, -.4, 7.4, -2.5, 1.3   # metre; acilis/avlu/acilis.js ile aynı ölçüler
ac = lambda ad: Image.open(f"{C}/{ad}.webp")
def bos_duvar(bos, x, w, h):
    B = np.zeros((h, w), bool); B[:, x:x + bos.shape[1]] = bos; return B
def aciklik(t, w, h):
    """Karelerin herhangi birinde saydam olan kemer içi, duvar ölçüsünde (True: boş olmalı)."""
    m = w / (SAG - SOL); en, x = round((KX1 - KX0) * m), round((KX0 - SOL) * m); bos = np.zeros((h, en), bool)
    for i in range(24):
        a = np.asarray(ac(f"kapi-{t}-{i:02d}").convert("RGBA").resize((en, h), Image.BILINEAR))[..., 3]; bos |= a < 250
    pay = round(.75 * m); bos[:, :pay] = False; bos[:, -round(.62 * m):] = False   # kare kenarındaki yumuşak geçiş açıklık değildir
    M = np.zeros((h, w), bool); M[:, x:x + en] = bos
    # duvarda kalan kanat parçaları: gündüz görselinde ahşap, taş ve sıvadan doygunluğuyla ayrılır (iki temada geometri aynıdır)
    r = np.asarray(ac("duvar-acik").convert("RGBA").resize((w, h))).astype(int); ys, xs = np.where(M); pay = round(.16 * m)
    if len(ys):
        kutu = np.zeros((h, w), bool); kutu[ys.min():ys.max() + round(.05 * m), xs.min() - pay:xs.max() + pay] = True; M |= kutu & (r[..., 3] > 8) & (r[..., 0] - r[..., 2] > 38)
    M = np.asarray(Image.fromarray((M * 255).astype("uint8")).filter(ImageFilter.MaxFilter(7)).filter(ImageFilter.MinFilter(7)).filter(ImageFilter.GaussianBlur(5))) > 110   # ahşap damarı boşluk bırakmasın, kenar düzgün olsun
    M |= bos_duvar(bos, x, w, h)
    b = Image.fromarray((M * 255).astype("uint8")).filter(ImageFilter.MaxFilter(5))   # 2 piksel pay: kare bu kenarda opaktır, ölçekleme artığı görünmez
    return np.asarray(b) > 0
def sahne(t, duvar):
    w, h = duvar.size; m = w / (SAG - SOL); S = Image.new("RGBA", (w, h))
    S.paste(ac(f"avlu-{t}").convert("RGBA").resize((round(EN * m), h), Image.LANCZOS), (round((X0 - EN / 2 - SOL) * m), 0)); S.alpha_composite(duvar)
    S.alpha_composite(ac(f"kapi-{t}-23").convert("RGBA").resize((round((KX1 - KX0) * m), h), Image.LANCZOS), (round((KX0 - SOL) * m), 0)); return S.convert("RGB")
if __name__ == "__main__":
    maske = {t: aciklik(t, *ac(f"duvar-{t}").size) for t in ("acik", "koyu")}   # duvar yazılmadan önce
    for t in ("acik", "koyu"):
        d = ac(f"duvar-{t}").convert("RGBA"); w, h = d.size; M = maske[t]; a = np.asarray(d).copy(); a[M] = 0; yeni = Image.fromarray(a, "RGBA")
        S = sahne(t, yeni); yum = Image.fromarray((M * 255).astype("uint8")).filter(ImageFilter.MaxFilter(5)).filter(ImageFilter.GaussianBlur(1.2))
        for ad, kes in ((f"tanitim-{t}", (0, w)), (f"tanitim-dikey-{t}", (round((8.1 - 1.45) * w / 11.4), round((8.1 + 1.35) * w / 11.4)))):
            e = ac(ad).convert("RGB"); k = lambda i: i.crop((kes[0], 0, kes[1], h)).resize(e.size, Image.LANCZOS)
            e.paste(k(S), (0, 0), k(yum)); e.save(f"{C}/{ad}.webp", quality=88, method=6)
        yeni.save(f"{C}/duvar-{t}.webp", quality=88, method=6, alpha_quality=100); print(t, "açıklık", round(M.mean() * 100, 2), "%")
