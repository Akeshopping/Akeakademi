// SQL üreticisi güvenliği: ücretli metin ekrana/günlüğe basılmaz, izlenen/ignore edilmeyen yola yazılmaz, izlenen ücretli girdi reddedilir,
// üretilen SQL yerel D1'e yüklenince sunucu aynı içeriği (bütünlük doğrulamalı) okur. SENTETİK içerik. Çalıştırma: node --test tests/konu-depo-sql.test.mjs
import test from "node:test"; import assert from "node:assert/strict"; import fs from "node:fs"; import os from "node:os"; import path from "node:path"; import { spawnSync, execFileSync } from "node:child_process"; import { fileURLToPath } from "node:url";
import { kur } from "./yardim/soru-v2.mjs"; import { konuSemaKur } from "./yardim/konu-sema.mjs"; import { depoMetaTek, depoIcerik } from "../lib/konu-depo.js";
const KOK = path.resolve(path.dirname(fileURLToPath(import.meta.url)), ".."), URET = path.join(KOK, "fabrika/konu/depo-sql-uret.mjs");
const GIZLI = ["SENTETIK", "UCRETLI", "METIN", "Z9"].join("-");
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "konu-depo-"));
const ORNEK = JSON.parse(fs.readFileSync(path.join(KOK, "fabrika/konu/taslak/tyt-mat-uslu-sayilar.json"), "utf8"));
const girdiYaz = (ad, durum) => { const k = JSON.parse(JSON.stringify(ORNEK)); k.id = "tyt-mat-sql-sentetik"; k.durum = durum; k.tam.bolumler[0].govde = GIZLI + " 'tırnaklı' metin"; const p = path.join(tmp, ad); fs.writeFileSync(p, JSON.stringify(k)); return p; };
const calistir = (...a) => spawnSync("node", [URET, ...a], { cwd: KOK, encoding: "utf8" });
const izlenenSql = () => execFileSync("git", ["ls-files", "*.sql"], { cwd: KOK, encoding: "utf8" }).split("\n").filter(Boolean);

test("1) ekrana/hataya ÜCRETLİ METİN basılmaz (stdout+stderr); çıktı dosyası depo DIŞINDA yazılır, 0600", () => {
  const g = girdiYaz("uc.json", "yayinda"), c = path.join(tmp, "cikti.sql");
  const r = calistir("--girdi", g, "--cikti", c, "--kim", "test"); assert.equal(r.status, 0, r.stderr);
  assert.equal((r.stdout + r.stderr).includes(GIZLI), false, "günlüğe içerik girdi"); assert.match(r.stdout, /içerik ekrana basılmadı/);
  assert.equal(fs.readFileSync(c, "utf8").includes(GIZLI), true); assert.equal((fs.statSync(c).mode & 0o777), 0o600);
});
test("2) --cikti verilmezse REDDEDİLİR (stdout'a SQL basma yolu yok)", () => {
  const r = calistir("--girdi", girdiYaz("b.json", "yayinda"), "--kim", "t"); assert.equal(r.status, 1); assert.equal((r.stdout + r.stderr).includes(GIZLI), false);
});
test("3) depo İÇİNDE ve git'in YOK SAYMADIĞI çıktı yolu reddedilir ve DOSYA OLUŞMAZ; izlenen dosya üzerine yazma reddedilir", () => {
  const g = girdiYaz("c.json", "yayinda"), hedef = path.join(KOK, "docs/konu-depo-test-cikti.sql");
  const r = calistir("--girdi", g, "--cikti", hedef, "--kim", "t"); assert.equal(r.status, 1); assert.match(r.stderr, /YOK SAYILMIYOR/); assert.equal(fs.existsSync(hedef), false);
  const r2 = calistir("--girdi", g, "--cikti", path.join(KOK, "README.md"), "--kim", "t"); assert.equal(r2.status, 1);
});
test("4) git'in yok saydığı yol (fabrika/konu/depo-cikti/) kabul edilir; git bunu görmez (add edilemez)", () => {
  const g = girdiYaz("d.json", "yayinda"), hedef = path.join(KOK, "fabrika/konu/depo-cikti/sentetik-test.sql");
  try {
    const r = calistir("--girdi", g, "--cikti", hedef, "--kim", "t"); assert.equal(r.status, 0, r.stderr);
    assert.equal(spawnSync("git", ["check-ignore", "-q", "fabrika/konu/depo-cikti/sentetik-test.sql"], { cwd: KOK }).status, 0);
    assert.equal(execFileSync("git", ["status", "--porcelain", "--", "fabrika/konu/depo-cikti"], { cwd: KOK, encoding: "utf8" }).trim(), "", "git status dosyayı göstermemeli");
    const add = spawnSync("git", ["add", "fabrika/konu/depo-cikti/sentetik-test.sql"], { cwd: KOK, encoding: "utf8" }); assert.notEqual(add.status, 0, "git add ignore edilen dosyayı eklememeli (zorlama -f olmadan)");
  } finally { fs.rmSync(hedef, { force: true }); }
});
test("5) ücretli (yayında/onaylı) girdi depoda İZLENİYORSA reddedilir", () => {
  const izl = path.join(KOK, "fabrika/konu/taslak/tyt-mat-uslu-sayilar.json"), eski = fs.readFileSync(izl, "utf8");
  try {
    const k = JSON.parse(eski); k.durum = "yayinda"; fs.writeFileSync(izl, JSON.stringify(k));
    const r = calistir("--girdi", izl, "--cikti", path.join(tmp, "x.sql"), "--kim", "t"); assert.equal(r.status, 1); assert.match(r.stderr, /İZLENİYOR/); assert.equal(fs.existsSync(path.join(tmp, "x.sql")), false);
  } finally { fs.writeFileSync(izl, eski); }
});
test("6) üretilen SQL yerel D1'e yüklenir; sunucu bütünlük doğrulamalı okur; tırnaklı metin bozulmaz", async () => {
  const g = girdiYaz("e.json", "yayinda"), c = path.join(tmp, "e.sql"); assert.equal(calistir("--girdi", g, "--cikti", c, "--kim", "t").status, 0);
  const T = await kur({ bayrak: null }); await T.hazirla(); konuSemaKur(T.DB); T.DB.db.exec(fs.readFileSync(c, "utf8"));
  const { meta } = await depoMetaTek(T.env, "tyt-mat-sql-sentetik"); const k = await depoIcerik(T.env, meta);
  assert.equal(k.tam.bolumler[0].govde, GIZLI + " 'tırnaklı' metin");
  /* ikinci yükleme = sürüm 2 */ T.DB.db.exec(fs.readFileSync(c, "utf8")); assert.equal((await depoMetaTek(T.env, "tyt-mat-sql-sentetik")).meta.depoSurum, 2);
});
test("7) izlenen dosyalarda depo SQL'i/ücretli girdi yok: *.sql içinde 'INSERT INTO konu_icerik' yok, depo-girdi/depo-cikti izlenmiyor (NOT: git ls-files/grep yalnız İZLENEN dosyaları kapsar)", () => {
  for (const f of izlenenSql()) assert.equal(/INSERT INTO konu_icerik/.test(fs.readFileSync(path.join(KOK, f), "utf8")), false, f);
  assert.equal(execFileSync("git", ["ls-files", "fabrika/konu/depo-girdi", "fabrika/konu/depo-cikti"], { cwd: KOK, encoding: "utf8" }).trim(), "");
  assert.ok(fs.readFileSync(path.join(KOK, ".gitignore"), "utf8").includes("fabrika/konu/depo-cikti/")); assert.ok(fs.readFileSync(path.join(KOK, ".gitignore"), "utf8").includes("fabrika/konu/depo-girdi/"));
});
test.after(() => fs.rmSync(tmp, { recursive: true, force: true }));
