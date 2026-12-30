# Uygulama açılışının saydam görselleri, saydamsız dosyada: üst yarı renk, alt yarı saydamlık (gri). Uygulama açarken birleştirir (acilis_sahneleri.dart).
# Neden: Lenovo Tab P12 saydam WebP'yi saydamsızdan on kat yavaş açıyor (kapı karesi 108 ms, daha büyük saat karesi 11 ms; duvar 330, avlu 21 ms).
# Kaynak: mobile/assets/avlu (site ile aynı dosyalar; onlar değişmez). Her yarı 16'nın katına tamamlanır: sıkıştırma blokları iki yarıyı karıştırmaz.
#   python3 cift.py            tek_kapi.py'den sonra, görseller mobile/assets/avlu'ya kopyalanınca koşar.
import os, glob
import numpy as np
from PIL import Image
from scipy.ndimage import gaussian_filter
K = os.path.join(os.path.dirname(os.path.abspath(__file__)), "../../mobile/assets/avlu")
def cift(yol, q):
    g = np.asarray(Image.open(yol).convert("RGBA")).astype(np.float32); h, w = g.shape[:2]; a = g[..., 3:] / 255; H = (h + 15) // 16 * 16
    # Tam saydam yerin rengi görünmez ama sıkıştırınca kenara sızar: komşu renk yayılarak doldurulur (dardan genişe).
    r, bos = g[..., :3].copy(), a[..., 0] < .02
    for s in (3, 9, 27, 81):
        agirlik = gaussian_filter(a[..., 0], s); yeni = bos & (agirlik > .002)
        for k in range(3): r[..., k][yeni] = (gaussian_filter(g[..., k] * a[..., 0], s) / np.maximum(agirlik, 1e-6))[yeni]
        bos &= ~yeni
    ust = np.pad(np.clip(r, 0, 255), ((0, H - h), (0, 0), (0, 0)), "edge"); alt = np.pad(np.repeat(g[..., 3:], 3, 2), ((0, H - h), (0, 0), (0, 0)), "edge")
    Image.fromarray(np.concatenate([ust, alt]).round().astype("uint8"), "RGB").save(f"{K}/cift/{os.path.basename(yol)}", "WEBP", quality=q, method=6)
if __name__ == "__main__":
    os.makedirs(K + "/cift", exist_ok=True)
    for y in sorted(glob.glob(K + "/kapi-*.webp")): cift(y, 88)
    for y in sorted(glob.glob(K + "/duvar-*.webp")): cift(y, 88)
