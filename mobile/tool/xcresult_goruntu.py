#!/usr/bin/env python3
"""xcresult içindeki PNG görüntüleri xcresulttool olmadan (Linux'ta) çıkarır. Kullanım: xcresult_goruntu.py <aranacak klasör> <çıktı klasörü>
Veri dosyaları zstd ile sıkıştırılmıştır. Test paketi her görüntünün sonuna adını yazar: "AKE_AD|<ad>" (PNG okuyucuları son baytları yok sayar)."""
import pathlib, re, subprocess, sys


def cikar(kaynak, hedef):
    hedef, n = pathlib.Path(hedef), 0
    for f in sorted(pathlib.Path(kaynak).rglob('*.xcresult/Data/data.0~*')):
        b = f.read_bytes()
        if b[:4] == b'\x28\xb5\x2f\xfd':
            r = subprocess.run(['zstd', '-dcq'], input=b, capture_output=True)
            if r.returncode: continue
            b = r.stdout
        if b[:8] != b'\x89PNG\r\n\x1a\n': continue
        n += 1; m = re.search(rb'AKE_AD\|([\w.-]{1,80})$', b); hedef.mkdir(parents=True, exist_ok=True)
        (hedef / ((m[1].decode() if m else f'goruntu-{n:02d}') + '.png')).write_bytes(b)
    return n


if __name__ == '__main__': n = cikar(sys.argv[1], sys.argv[2]); print(f'{n} görüntü çıkarıldı'); sys.exit(0 if n else 1)
