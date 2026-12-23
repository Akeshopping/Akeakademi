// Tablet emülatör betiğinin çıkış kodu sözleşmesi (gerçek emülatör gerekmez: sahte adb/flutter, tests/emulator-tablet/).
// Geçmişteki hata: flutter sürüşü düşse de betik son komutun 0'ını döndürüyor, CI işi yeşil görünüyordu;
// ayrıca 213 dpi ile genişlik 821,03/1181,60 dp çıkıp ±1 dp denetimine takılıyordu.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdtempSync, mkdirSync, copyFileSync, readFileSync, existsSync, readdirSync, writeFileSync, chmodSync } from 'node:fs';
import { spawn } from 'node:child_process';
import { tmpdir } from 'node:os';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const KOK = join(dirname(fileURLToPath(import.meta.url)), '..');
const SAHTE = join(KOK, 'tests', 'emulator-tablet');
const BETIK = join(KOK, 'mobile', 'tool', 'emulator_tablet.sh');
const TANI = join(KOK, 'mobile', 'tool', 'emulator_tani_tablet.sh');
const TEST_DART = readFileSync(join(KOK, 'mobile', 'integration_test', 'ekranlar_test.dart'), 'utf8');
const WORKFLOW = readFileSync(join(KOK, '.github', 'workflows', 'mobil.yml'), 'utf8');

function calistir(genislik, olcekler, env = {}) {
  const d = mkdtempSync(join(tmpdir(), 'tablet-'));
  mkdirSync(join(d, 'mobile', 'tool'), { recursive: true });
  copyFileSync(BETIK, join(d, 'mobile', 'tool', 'emulator_tablet.sh'));
  copyFileSync(TANI, join(d, 'mobile', 'tool', 'emulator_tani_tablet.sh'));
  copyFileSync(join(KOK, 'mobile', 'tool', 'emulator_surus.sh'), join(d, 'mobile', 'tool', 'emulator_surus.sh'));
  // İZOLASYON: gerçek pgrep CI makinesindeki ilgisiz 'qemu-system' süreçlerini görüp sahte "emülatör kayboldu" üretebiliyordu
  // (run 50525701759, test 49). Bu testler sahte adb/flutter ile çalışır; qemu yok => sahte pgrep hiçbir şey bulmaz.
  const izole = join(d, 'izole-bin'); mkdirSync(izole, { recursive: true });
  writeFileSync(join(izole, 'pgrep'), '#!/usr/bin/env bash\nexit 1\n'); chmodSync(join(izole, 'pgrep'), 0o755);
  const r = spawnSync('bash', [join(d, 'mobile', 'tool', 'emulator_tablet.sh'), String(genislik), olcekler], {
    cwd: d, encoding: 'utf8',
    env: { ...process.env, PATH: `${izole}:${process.env.PATH}`, ADB: join(SAHTE, 'adb'), FLUTTER: join(SAHTE, 'flutter'), STUB_DIR: join(d, 'stub'), EMU_BEKLE: '0', EMU_SAKIN_SN: '0', ...env },
  });
  const oku = (...y) => { const f = join(d, ...y); return existsSync(f) ? readFileSync(f, 'utf8') : ''; };
  return { kod: r.status, cikti: r.stdout + r.stderr, cihaz: oku('mobile', 'kanit', 'cihaz.txt'), adb: oku('stub', 'adb.log'), flutter: oku('stub', 'flutter.log'), d };
}
const temizlendi = (r) => /wm size reset/.test(r.adb) && /wm density reset/.test(r.adb) && /font_scale 1\.0/.test(r.adb);

test('BAŞARILI: iki genişlik × iki yazı ölçeği, çıkış 0, mantıksal genişlik tam 820/1180, temizlik çalıştı', () => {
  for (const [g, px] of [[820, '1066x1534'], [1180, '1534x1066']]) {
    const r = calistir(g, '1.0 1.5');
    assert.equal(r.kod, 0, r.cikti);
    assert.match(r.cihaz, new RegExp(`TABLET_TAMAM_${g}`));
    assert.doesNotMatch(r.cihaz, /TABLET_(DRIVE_HATA|EKRAN_EKSIK|EKRAN_AYARI)/);
    assert.match(r.adb, new RegExp(`wm size ${px}`));
    assert.match(r.adb, /wm density 208/);
    assert.match(r.cikti, new RegExp(`CIHAZ_MANTIKSAL_GENISLIK=${g}\\.0000`)); // 213 dpi'de 821,03/1181,60 idi
    assert.equal((r.flutter.match(/flutter drive/g) || []).length, 2); // 1.0 ve 1.5
    assert.ok(temizlendi(r));
  }
});

test('BAŞARISIZ: flutter sürüşü düşerse betik 1 ile çıkar (eskiden 0), kanıt kaydı yazılır, temizlik ve sonraki ölçek çalışır', () => {
  const r = calistir(820, '1.0 1.5', { STUB_ZORLA_HATA: '1' });
  assert.equal(r.kod, 1, r.cikti);
  assert.match(r.cihaz, /TABLET_DRIVE_HATA_820_x1\.0 kod=1/);
  assert.match(r.cihaz, /TABLET_DRIVE_HATA_820_x1\.5 kod=1/); // ilk hata sonrakini atlatmaz
  assert.ok(temizlendi(r), 'hata durumunda da temizlik çalışmalı');
});

test('BAĞLANTI: sürücü uygulamaya hiç bağlanamazsa sürüş yalnız BİR kez yinelenir ve kanıta yazılır; başlamış testin hatası yinelenmez', () => {
  const surus = (r) => (r.flutter.match(/flutter drive/g) || []).length;
  const bir = calistir(820, '1.0', { STUB_BAGLANTI: '1' });
  assert.equal(bir.kod, 0, bir.cikti); assert.equal(surus(bir), 2);
  assert.match(bir.cihaz, /TABLET_BAGLANTI_TEKRAR_820_x1\.0/); assert.match(bir.cihaz, /TABLET_TAMAM_820/);
  const iki = calistir(820, '1.0', { STUB_BAGLANTI: '2' });
  assert.equal(iki.kod, 1); assert.equal(surus(iki), 2, 'üçüncü deneme yok');
  assert.match(iki.cihaz, /TABLET_DRIVE_HATA_820_x1\.0 kod=1/);
  const test = calistir(820, '1.0', { STUB_ZORLA_HATA: '1' });
  assert.equal(test.kod, 1); assert.equal(surus(test), 1, 'başlamış testin hatası yinelenmez');
  const asili = calistir(820, '1.0', { STUB_BAGLANTI: '1', STUB_ASILI: '1', EMU_BAGLANTI_SN: '2' });
  assert.equal(asili.kod, 0, asili.cikti); assert.equal(surus(asili), 2); // asılı kalan sürüş iş süresi dolana dek beklenmez
  assert.match(asili.cikti, /TABLET_BAGLANTI_SURESI_DOLDU/);
  const donan = calistir(820, '1.0', { STUB_DONMA: '1', EMU_DONMA_SN: '3' });
  assert.equal(donan.kod, 1); assert.equal(surus(donan), 1, 'donan test yinelenmez');
  assert.match(donan.cihaz, /TABLET_DRIVE_HATA_820_x1\.0 kod=124/);
});

test('EKSİK KANIT: sürüş geçse de zorunlu ekran görüntüsü yoksa iş başarısız', () => {
  const bir = calistir(1180, '1.0', { STUB_EKSIK: '10-ana-koyu' });
  assert.equal(bir.kod, 1, bir.cikti);
  assert.match(bir.cihaz, /TABLET_EKRAN_EKSIK_1180_x1\.0: 10-ana-koyu/);
  assert.ok(temizlendi(bir));
  const hic = calistir(820, '1.0', { STUB_PNG_YOK: '1' });
  assert.equal(hic.kod, 1, hic.cikti);
  assert.match(hic.cihaz, /TABLET_EKRAN_EKSIK_820_x1\.0/);
});

test('ESKİ AYAR yakalanır: 213 dpi tam piksele denk gelmez, sürüş hiç başlamaz', () => {
  const r = calistir(820, '1.0', { EMU_YOGUNLUK: '213' });
  assert.equal(r.kod, 1);
  assert.match(r.cihaz + r.cikti, /YOGUNLUK_UYUMSUZ/);
  assert.equal(r.flutter, '');
  assert.ok(temizlendi(r) || r.adb.includes('wm size reset'));
});

test('AYAR OTURMAZSA: emülatör boyutu/yoğunluğu uygulamazsa yanlış ölçüde kanıt alınmaz, iş başarısız', () => {
  const r = calistir(1180, '1.0', { STUB_WM_YOK: '1' });
  assert.equal(r.kod, 1, r.cikti);
  assert.match(r.cihaz, /TABLET_EKRAN_AYARI_OTURMADI_1180_x1\.0/);
  assert.equal(r.flutter, '', 'ayar oturmadan sürüş çalıştırılmamalı');
  assert.ok(temizlendi(r));
});

test('DESTEKLENMEYEN genişlik açık hatayla düşer', () => {
  const r = calistir(390, '1.0');
  assert.equal(r.kod, 1);
  assert.match(r.cikti, /DESTEKLENMEYEN_GENISLIK_390/);
});

test('SÖZLEŞME: ±1 dp genişlik toleransı gevşetilmedi; zorunlu ekran adları testte gerçekten var', () => {
  const tol = [...TEST_DART.matchAll(/closeTo\(_beklenenGenislik\.toDouble\(\), ([0-9.]+)\)/g)].map((m) => m[1]);
  assert.deepEqual(tol, ['1.0', '1.0']);
  const betik = readFileSync(BETIK, 'utf8');
  const adlar = ['01-giris-acik', '02-giris-eposta-acik'];
  const temaAdlari = betik.match(/for AD in ([^;]+); do/)[1].trim().split(/\s+/);
  for (const a of adlar) assert.ok(TEST_DART.includes(`'${a}'`), `${a} testte yok`);
  for (const a of temaAdlari) assert.ok(TEST_DART.includes(`${a}-$tema`), `${a}-$tema testte yok`);
});

test('İŞ AKIŞI: tablet işi kanıt denetimi adımı içerir (betik atlansa bile TABLET_ işareti işi kırmızı yapar)', () => {
  const blok = WORKFLOW.slice(WORKFLOW.indexOf('  emulator-tablet:'), WORKFLOW.indexOf('  gorsel:'));
  assert.match(blok, /Kanıt denetimi/);
  assert.ok(blok.includes('TABLET_(DRIVE_HATA|EKRAN_EKSIK|EKRAN_AYARI_OTURMADI)'));
  assert.match(blok, /TABLET_TAMAM_/);
});

test('TANI: qemu görülüp kaybolunca ilk kayıp ve kanıt yazılır, özet basılır, çıkış kodu 0 kalır; tabletin kırmızı/yeşil kararı değişmez', async () => {
  const d = mkdtempSync(join(tmpdir(), 'tani-'));
  mkdirSync(join(d, 'bin'), { recursive: true }); mkdirSync(join(d, 'kanit'), { recursive: true });
  // Sahte pgrep: pid dosyasındaki süreç yaşıyorsa onu, yoksa hiçbir şey basmaz (qemu "kayboldu").
  writeFileSync(join(d, 'bin', 'pgrep'), `#!/usr/bin/env bash\n[ -f "${d}/qemu.pid" ] && kill -0 "$(cat "${d}/qemu.pid")" 2>/dev/null && cat "${d}/qemu.pid"\nexit 0\n`);
  chmodSync(join(d, 'bin', 'pgrep'), 0o755);
  const sahteQemu = spawn('sleep', ['60'], { stdio: 'ignore' });
  writeFileSync(join(d, 'qemu.pid'), String(sahteQemu.pid));
  const env = { ...process.env, PATH: `${join(d, 'bin')}:${process.env.PATH}`, ADB: join(SAHTE, 'adb'), STUB_DIR: join(d, 'stub'), KANIT_DIZIN: join(d, 'kanit'), TANI_ARALIK: '1' };
  const calis = (...a) => spawnSync('bash', [TANI, ...a], { cwd: d, encoding: 'utf8', env });
  assert.equal(calis('basla', '1180', '1.5').status, 0);
  await new Promise((r) => setTimeout(r, 2500)); // qemu yaşarken örnekler alınır
  sahteQemu.kill('SIGKILL');
  await new Promise((r) => setTimeout(r, 3000)); // kayıp görülür
  const r = calis('bitir', '1180', '1.5');
  assert.equal(r.status, 0);
  assert.match(r.stdout, /TABLET TANI ÖZETİ 1180-x1\.5/);
  assert.match(r.stdout, /YAKALANAMADI/, 'sarmal yokken çıkış kodu "kesin" yazılmamalı, eksik veri belirtilmeli');
  const kayip = readFileSync(join(d, 'kanit', 'tani-kayip-1180-x1.5.txt'), 'utf8');
  assert.match(kayip, /ILK_KAYIP/);
  assert.match(kayip, /YOK: sarmal kurulmadı/);
  assert.match(readFileSync(join(d, 'kanit', 'tani-ornek-1180-x1.5.txt'), 'utf8'), /qemu_pid=YOK/);
});

test('TANI: qemu hiç görülmezse sahte kayıp yazılmaz', () => {
  const d = mkdtempSync(join(tmpdir(), 'tani-'));
  mkdirSync(join(d, 'bin'), { recursive: true });
  writeFileSync(join(d, 'bin', 'pgrep'), '#!/usr/bin/env bash\nexit 1\n'); chmodSync(join(d, 'bin', 'pgrep'), 0o755);
  const env = { ...process.env, PATH: `${join(d, 'bin')}:${process.env.PATH}`, ADB: join(SAHTE, 'adb'), STUB_DIR: join(d, 'stub'), KANIT_DIZIN: join(d, 'kanit'), TANI_ARALIK: '1' };
  spawnSync('bash', [TANI, 'basla', '820', '1.0'], { cwd: d, env });
  spawnSync('sleep', ['2.5']);
  const r = spawnSync('bash', [TANI, 'bitir', '820', '1.0'], { cwd: d, encoding: 'utf8', env });
  assert.equal(r.status, 0);
  assert.equal(readFileSync(join(d, 'kanit', 'tani-kayip-820-x1.0.txt'), 'utf8'), '');
});

test('İŞ AKIŞI: sarmal yalnız tablet işinde pre-emulator-launch-script ile kurulur; 208 dpi, AVD ve emülatör seçenekleri değişmez', () => {
  const tablet = WORKFLOW.slice(WORKFLOW.indexOf('  emulator-tablet:'));
  assert.match(tablet, /pre-emulator-launch-script: bash .*emulator_sarmal_kur\.sh/);
  assert.match(tablet, /api-level: 34\n\s+arch: x86_64\n\s+target: google_apis\n\s+profile: pixel_6\n(\s+#.*\n)*\s+emulator-build: 13823996 .*\n\s+ram-size: 6144M/, 'emülatör sürümü sabit: docs/tablet-emulator-kararliligi.md');
  assert.match(tablet, /emulator-options: -no-window -gpu swangle_indirect -noaudio -no-boot-anim -camera-back none -camera-front none -cores 4/);
  assert.ok(tablet.indexOf('flutter build apk --debug') > 0 && tablet.indexOf('flutter build apk --debug') < tablet.indexOf('android-emulator-runner'), 'APK emülatör açılmadan derlenir');
  assert.match(tablet, /AKE_APK_DIZIN: /);
  assert.match(tablet, /genislik: pencere/, 'döndürme ve bölünmüş ekran işi korunur');
  assert.match(tablet, /format\('\.\/tool\/emulator_tablet\.sh \{0\} \{1\}', matrix\.genislik, matrix\.olcek\)/);
  assert.match(readFileSync(BETIK, 'utf8'), /YOGUNLUK=\$\{EMU_YOGUNLUK:-208\}/);
});
