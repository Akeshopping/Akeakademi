#!/usr/bin/env python3
"""Tek bir CI komutunu süre sınırı + ayrı günlük + tanı ile çalıştırır (iOS simülatör yürüyüşü için).

Kullanım: komut-tani.py AD SINIR_DK GUNLUK TSV [--butce-bitis EPOCH] -- komut ...
- Başlama/bitiş zamanı, çıkış kodu, süre ve durum (basarili|basarisiz|zaman_asimi) TSV'ye eklenir.
- Çıktı hem ayrı GUNLUK dosyasına hem standart çıktıya gider.
- 5 dk çıktı gelmezse (sessizlik) ve zaman aşımında süreç/simülatör durumu yazılır; zaman aşımında süreç grubu öldürülür.
- Çıkış kodu: komutun kodu; zaman aşımında 124. Hata gizlenmez.
- Günlüğe yalnız süreç ADLARI (komut satırı argümanı yok) ve simülatör durumu yazılır; ortam değişkeni/sır yazılmaz.
"""
import os, signal, subprocess, sys, threading, time
from datetime import datetime, timezone

SESSIZLIK_SN = int(os.environ.get("KOMUT_TANI_SESSIZLIK_SN", "300"))

def simdi():
    return datetime.now(timezone.utc).strftime('%Y-%m-%dT%H:%M:%SZ')

def kisa(komut, sn=15):
    try:
        r = subprocess.run(komut, capture_output=True, text=True, timeout=sn)
        return (r.stdout or '') + (r.stderr or '')
    except Exception as e:  # tanı başarısızlığı da kayda geçer, işi bozmaz
        return f'(tanı komutu çalışmadı: {type(e).__name__})\n'

def durum_yaz(yaz, neden):
    yaz(f'[TANI {simdi()}] {neden}')
    yaz('[TANI] simülatörler (Booted):')
    for s in kisa(['xcrun', 'simctl', 'list', 'devices']).splitlines():
        if 'Booted' in s or 'Booting' in s or 'Shutting' in s:
            yaz('[TANI]   ' + s.strip())
    yaz('[TANI] ilgili süreçler (pid, süre, durum, %cpu, ad):')
    for s in kisa(['ps', '-axo', 'pid,etime,stat,pcpu,comm']).splitlines():
        ad = s.lower()
        if any(k in ad for k in ('flutter', 'dart', 'runner', 'xcodebuild', 'simulator', 'coresimulator', 'launchd_sim')):
            yaz('[TANI]   ' + s.strip()[:160])
    yaz('[TANI] simülatörde Runner uygulaması (launchctl):')
    for s in kisa(['xcrun', 'simctl', 'spawn', 'booted', 'launchctl', 'list']).splitlines():
        if 'Runner' in s:
            yaz('[TANI]   ' + s.strip()[:160])

def main():
    a = sys.argv[1:]
    if '--' not in a or len(a) < 6:
        print(__doc__); return 2
    i = a.index('--')
    ad, sinir_dk, gunluk, tsv = a[0], float(a[1]), a[2], a[3]
    butce = None
    if len(a) > 4 and a[4] == '--butce-bitis':
        butce = float(a[5])
    komut = a[i + 1:]
    sinir = sinir_dk * 60
    if butce is not None:
        sinir = min(sinir, butce - time.time())
    os.makedirs(os.path.dirname(gunluk) or '.', exist_ok=True)
    f = open(gunluk, 'a', encoding='utf-8')
    kilit = threading.Lock()
    son_cikti = [time.time()]
    def yaz(s):
        with kilit:
            f.write(s + '\n'); f.flush()
            print(s, flush=True)
    bas = time.time(); bas_iso = simdi()
    if sinir <= 30:
        yaz(f'[{ad}] {bas_iso} BAŞLAMADI: toplam süre bütçesi kalmadı ({int(sinir)} sn)')
        bit = simdi()
        open(tsv, 'a').write(f'{ad}\t{bas_iso}\t{bit}\t0\t125\t{sinir_dk}\tbutce_yok\n')
        return 125
    yaz(f'[{ad}] BAŞLA {bas_iso} sınır={int(sinir // 60)} dk günlük={os.path.basename(gunluk)}')
    p = subprocess.Popen(komut, stdout=subprocess.PIPE, stderr=subprocess.STDOUT, text=True, bufsize=1, start_new_session=True)
    bitti = threading.Event()
    zaman_asimi = [False]
    def okuyucu():
        for satir in p.stdout:
            son_cikti[0] = time.time()
            yaz(satir.rstrip('\n'))
    t = threading.Thread(target=okuyucu, daemon=True); t.start()
    son_tani = 0.0
    while p.poll() is None:
        time.sleep(2)
        simdi_t = time.time()
        if simdi_t - bas > sinir:
            zaman_asimi[0] = True
            durum_yaz(yaz, f'[{ad}] ZAMAN AŞIMI ({int(sinir // 60)} dk); son çıktıdan beri {int(simdi_t - son_cikti[0])} sn')
            for sg in (signal.SIGTERM, signal.SIGKILL):
                try: os.killpg(p.pid, sg)
                except ProcessLookupError: pass
                try: p.wait(timeout=20); break
                except subprocess.TimeoutExpired: continue
            break
        if simdi_t - son_cikti[0] > SESSIZLIK_SN and simdi_t - son_tani > SESSIZLIK_SN:
            son_tani = simdi_t
            durum_yaz(yaz, f'[{ad}] SESSİZLİK: {int(simdi_t - son_cikti[0])} sn çıktı yok (geçen {int(simdi_t - bas)} sn)')
    t.join(timeout=10)
    kod = 124 if zaman_asimi[0] else (p.returncode if p.returncode is not None else 1)
    durum = 'zaman_asimi' if zaman_asimi[0] else ('basarili' if kod == 0 else 'basarisiz')
    sure = int(time.time() - bas)
    yaz(f'[{ad}] BİTTİ {simdi()} süre={sure} sn çıkış={kod} durum={durum}')
    open(tsv, 'a').write(f'{ad}\t{bas_iso}\t{simdi()}\t{sure}\t{kod}\t{sinir_dk}\t{durum}\n')
    return kod

if __name__ == '__main__':
    sys.exit(main())
