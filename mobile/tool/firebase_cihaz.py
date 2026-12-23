#!/usr/bin/env python3
"""Firebase Test Lab'da yalnız FİZİKSEL cihaz seçer ve cihaz listesini çalıştırır. Önce: gcloud girişi ve projesi (cihaz-lab.yml yapar).
Kullanım: firebase_cihaz.py android|ios [--yalniz-liste]
Ücretsiz Spark planı: günde en çok 5 fiziksel koşu. Bu betik Android'de 3 (telefon, tablet, katlanabilir), iOS'ta 2 (iPhone, iPad) koşu açar; başarısız koşuyu KENDİLİĞİNDEN yinelemez.
Projede faturalandırma açıksa durur (0 TL kuralı)."""
import json, os, pathlib, re, subprocess, sys

tur = sys.argv[1]
K = pathlib.Path('kanit-cihaz')


def gc(*a, js=True):
    r = subprocess.run(['gcloud', *a, *(['--format=json'] if js else [])], capture_output=True, text=True)
    if r.returncode: sys.exit(f'gcloud {" ".join(a[:5])} başarısız: {r.stderr[-1200:]}')
    return json.loads(r.stdout) if js else r.stdout


proje = os.environ['FIREBASE_PROJE']
f = subprocess.run(['gcloud', 'billing', 'projects', 'describe', proje, '--format=value(billingEnabled)'], capture_output=True, text=True)
if f.stdout.strip().lower() == 'true': sys.exit('DURDU: projede faturalandırma açık. Ücret oluşmaması için hiçbir koşu başlatılmadı.')
print('faturalandırma:', f.stdout.strip() or 'okunamadı (yetki yok); Spark planında ödeme yöntemi bulunmaz')

modeller = [m for m in gc('firebase', 'test', tur, 'models', 'list') if (m.get('form') == 'PHYSICAL' or tur == 'ios') and m.get('supportedVersionIds')]
kap = lambda m: {'HIGH': 0, 'MEDIUM': 1, 'LOW': 2}.get(max((v.get('deviceCapacity', '').replace('DEVICE_CAPACITY_', '') for v in m.get('perVersionInfo', [])), key=lambda x: {'HIGH': 3, 'MEDIUM': 2, 'LOW': 1}.get(x, 0), default=''), 3)
surum = lambda m: max(m['supportedVersionIds'], key=lambda v: [int(x) for x in re.findall(r'\d+', v)] or [0])


def en(m):
    x, y, d = int(m.get('screenX', 0)), int(m.get('screenY', 0)), int(m.get('screenDensity') or 1)
    return min(x, y) * 160 / d


if tur == 'android':
    katla = re.compile(r'fold|flip', re.I)
    grup = {'telefon': [m for m in modeller if m.get('formFactor') == 'PHONE' and not katla.search(m.get('name', ''))], 'tablet': [m for m in modeller if m.get('formFactor') == 'TABLET' or (en(m) >= 600 and not katla.search(m.get('name', '')))], 'katlanabilir': [m for m in modeller if katla.search(m.get('name', ''))]}
    uygun = lambda m: int(surum(m)) >= 26
else:
    grup = {'iphone': [m for m in modeller if 'iphone' in m['id'].lower()], 'ipad': [m for m in modeller if 'ipad' in m['id'].lower()]}
    uygun = lambda m: int(surum(m).split('.')[0]) >= 16
sec = {a: next(iter(sorted(filter(uygun, l), key=lambda m: (kap(m), -int(re.findall(r'\d+', surum(m))[0])))), None) for a, l in grup.items()}
K.mkdir(exist_ok=True)
(K / f'firebase-{tur}-modeller.json').write_text(json.dumps([{x: m.get(x) for x in ('id', 'name', 'form', 'formFactor', 'supportedVersionIds')} for m in modeller], ensure_ascii=False, indent=1))
for a, m in sec.items(): print(f'{a}: ' + (f"{m['id']} ({m.get('name')}) {surum(m)}" if m else 'YOK (listede uygun fiziksel cihaz bulunamadı)'))
if '--yalniz-liste' in sys.argv: sys.exit(0)

kod = 0
for a, m in sec.items():
    if not m: kod = 1; continue
    d = K / f'firebase-{a}'; d.mkdir(exist_ok=True)
    ortak = ['--project', proje, '--device', f"model={m['id']},version={surum(m)},locale=tr,orientation=portrait", '--timeout', '30m', '--results-dir', f"ake-{os.environ.get('GITHUB_RUN_ID', 'yerel')}-{a}", '--num-flaky-test-attempts', '0']
    cihaz = (['android', 'run', '--type', 'instrumentation', '--app', 'cihaz-apk/app-debug.apk', '--test', 'cihaz-apk/app-debug-androidTest.apk', '--directories-to-pull', '/sdcard/Download/ake', '--no-auto-google-login'] if tur == 'android' else ['ios', 'run', '--test', 'cihaz-ios/paket.zip'])
    r = subprocess.run(['gcloud', 'firebase', 'test', *cihaz, *ortak], capture_output=True, text=True)
    (d / 'gcloud.log').write_text(r.stdout + r.stderr); print(r.stderr[-1500:])
    yer = re.search(r'storage/browser/([^\]\s]+)', r.stderr)
    if yer: subprocess.run(['gcloud', 'storage', 'cp', '-r', f'gs://{yer[1].rstrip("/")}/*', str(d)], capture_output=True)
    for g in d.rglob('logcat'): (d / 'logcat.txt').write_bytes(g.read_bytes())
    for g in d.rglob('*syslog*'): (d / 'syslog.txt').write_bytes(g.read_bytes())
    with open(d / 'cihaz.txt', 'w') as g: g.write(f"AKE_ORTAM|FIZIKSEL (Firebase Test Lab) {m.get('name')} [{m['id']}] {surum(m)}\n")
    kod |= r.returncode != 0
    kod |= subprocess.run([sys.executable, 'tool/cihaz_ozet.py', str(d)]).returncode
sys.exit(1 if kod else 0)
