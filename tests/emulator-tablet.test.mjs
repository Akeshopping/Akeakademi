// Tablet emülatör betiğinin çıkış kodu sözleşmesi (gerçek emülatör gerekmez: sahte adb/flutter, tests/emulator-tablet/).
// Geçmişteki hata: flutter sürüşü düşse de betik son komutun 0'ını döndürüyor, CI işi yeşil görünüyordu;
// ayrıca 213 dpi ile genişlik 821,03/1181,60 dp çıkıp ±1 dp denetimine takılıyordu.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdtempSync, mkdirSync, copyFileSync, readFileSync, existsSync, readdirSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const KOK = join(dirname(fileURLToPath(import.meta.url)), '..');
const SAHTE = join(KOK, 'tests', 'emulator-tablet');
const BETIK = join(KOK, 'mobile', 'tool', 'emulator_tablet.sh');
const TEST_DART = readFileSync(join(KOK, 'mobile', 'integration_test', 'ekranlar_test.dart'), 'utf8');
const WORKFLOW = readFileSync(join(KOK, '.github', 'workflows', 'mobil.yml'), 'utf8');

function calistir(genislik, olcekler, env = {}) {
  const d = mkdtempSync(join(tmpdir(), 'tablet-'));
  mkdirSync(join(d, 'mobile', 'tool'), { recursive: true });
  copyFileSync(BETIK, join(d, 'mobile', 'tool', 'emulator_tablet.sh'));
  const r = spawnSync('bash', [join(d, 'mobile', 'tool', 'emulator_tablet.sh'), String(genislik), olcekler], {
    cwd: d, encoding: 'utf8',
    env: { ...process.env, ADB: join(SAHTE, 'adb'), FLUTTER: join(SAHTE, 'flutter'), STUB_DIR: join(d, 'stub'), EMU_BEKLE: '0', ...env },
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
