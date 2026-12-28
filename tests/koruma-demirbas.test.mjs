// DEMİRBAŞ KORUMASI · PR #85/#86'dan alınan güvenlik araçları, Security 2.0 ve ödeme kapıları ile testleri bundan sonraki hiçbir değişiklikte sessizce kaybolamaz, atlanamaz ya da içi boşaltılamaz.
// 1) dosyalar ve işlevler yerinde  2) testler atlanmamış, azalmamış  3) CI hepsini koşuyor  4) her koruma geçici kopyada tek tek BOZULUR; testler yakalamazsa bu test kalır.
// Bu dosyanın kendisi silinirse .github/workflows/test.yml içindeki ayrı adım kalır. Bir korumayı bilerek değiştirmek isteyen kişi aşağıdaki listeyi de açıkça değiştirmek zorundadır.
import test from "node:test"; import assert from "node:assert/strict"; import { spawnSync } from "node:child_process"; import { existsSync, readFileSync, writeFileSync, mkdtempSync, cpSync, rmSync, readdirSync } from "node:fs"; import { tmpdir } from "node:os"; import path from "node:path"; import { fileURLToPath } from "node:url";
const KOK = path.resolve(path.dirname(fileURLToPath(import.meta.url)), ".."), oku = f => readFileSync(path.join(KOK, f), "utf8");
/* dosya → en az test sayısı */
const TESTLER = { "tests/surum-defteri.test.mjs": 6, "tests/pr86-koruma-esligi.test.mjs": 10, "tests/web-anahtar.test.mjs": 9, "tests/web-cevap-guvenlik.test.mjs": 11, "tests/web-toplu-koruma.test.mjs": 7, "tests/yol-koruma.test.mjs": 10, "tests/web-cevap.test.mjs": 8,
  "tests/guvenlik-2.test.mjs": 16, "tests/odeme-butunluk.test.mjs": 9, "tests/lig-puan.test.mjs": 14, "tests/canli-onayli-soru.test.mjs": 11, "tests/ai-gider-siniri.test.mjs": 16, "tests/egitmen-onay-defteri.test.mjs": 8 };
const ARACLAR = { "fabrika/surum-defteri.mjs": ["defterUret", "farkla", "kararTasi"], "fabrika/sizinti-olcum.mjs": ["olcDavranis"], "lib/yol-koruma.js": ["korunanMi"] };
/* [korumanın adı, dosya, bugünkü kod, bozuk hâli] */
const BOZ = [
  ["soru listesi cevabı taşımaz", "functions/api/sorular.js", "o.q = k.q; o.o = k.o.map(String);", "o.q = k.q; o.o = k.o.map(String); o.a = k.a; o.x = k.x;"],
  ["cevaplı soru dosyaları kapalı", "functions/_middleware.js", "if (korunanMi(y)) return", "if (false) return"],
  ["service worker eski soruları saklamaz", "sw.js", '"ake-s3"', '"ake-s2"'],
  ["biten denemeye cevap yazılmaz", "lib/soru-api.js", "AND NOT EXISTS (SELECT 1 FROM web_bitis WHERE oturum = ?)`).bind(x.secim, zaman(x), o.id, x.soru", "AND ? != ''`).bind(x.secim, zaman(x), o.id, x.soru"],
  ["verilmiş alıştırma cevabı değişmez", "lib/soru-api.js", "WHERE oturum = ? AND soru_id = ? AND secim IS NULL`).bind(x.secim, zaman(x), x.secim, x.soru, o.id, x.soru)", "WHERE oturum = ? AND soru_id = ?`).bind(x.secim, zaman(x), x.secim, x.soru, o.id, x.soru)"],
  ["hak kaydı olmayan çalışma reddedilir", "lib/soru-api.js", 'if (!webKayitMi(o)) return hata(404, "calisma_yok", "Bu çalışma için kayıt yok.");', ""],
  ["içerik değişince eğitmen kararı taşınmaz", "fabrika/surum-defteri.mjs", "if (y && y.h === k.h && y.c === k.c) tasinan[id] = k;", "if (y) tasinan[id] = k;"],
  /* Security 2.0, ödeme ve #132–#134 kapıları */
  ["başka siteden gelen yazma isteği reddedilir", "functions/_middleware.js", "if (kaynakRed(request, y))", "if (false)"],
  ["yönetim ikinci adım ister", "functions/api/yonetim/[[yol]].js", "if (!onay.gecti)", "if (false)"],
  ["kritik işlem taze kod ister", "functions/api/yonetim/[[yol]].js", "if (KRITIK.has(ad) && !onay.taze)", "if (false)"],
  ["tek kalem iadesi bütün siparişi kapatmaz", "lib/iade.js", 'const tum = m[2] !== undefined && m[2] !== "!iade" ? null : m[1];', "const tum = m[1];"],
  ["onaysız soru canlı denemeye girmez", "lib/canli-soru.js", "return idler.every(id => m.has(id));", "return true;"],
  /* belgelenmiş eğitmen onayı (28 Aralık 2026 kararı) */
  ["belgesiz soru sunulmaz", "lib/soru-onay-sema.js", "AND x IS NOT NULL AND onay IS NOT NULL", "AND x IS NOT NULL"],
  ["incelenen içerik bankadakiyle aynı olmalı", "lib/soru-onay.js", 'h("icerik_degismis"); continue;', ""],
  ["içerik değişince onay düşer", "lib/soru-onay-sema.js", "BEGIN UPDATE soru SET onay = NULL WHERE id = NEW.id; END", "BEGIN SELECT 1; END"]];
test("1) araçlar ve belgeler yerinde, işlevleri dışa açık", async () => {
  for (const [f, L] of Object.entries(ARACLAR)) { assert.ok(existsSync(path.join(KOK, f)), "eksik: " + f); const m = await import(path.join(KOK, f)); for (const x of L) assert.equal(typeof m[x], "function", f + " · " + x); }
  for (const f of ["docs/pr86-karsilastirma.md", "docs/merkezi-havuz-sizinti-ve-surum.md", "tests/web-anahtar-tarayici.mjs"]) assert.ok(existsSync(path.join(KOK, f)), "eksik: " + f);
});
test("2) koruma testleri duruyor, sayısı azalmamış, hiçbiri atlanmamış", () => {
  for (const [f, n] of Object.entries(TESTLER)) { const s = oku(f); assert.ok((s.match(/^\s*test\(/gm) || []).length >= n, f + ": test azalmış"); assert.ok(!/\b(?:test|t)\.(?:skip|todo|only)\b|\b(?:skip|todo|only)\s*:\s*(?:true|["'`])/.test(s), f + ": atlanan test var"); }
});
test("3) CI bütün Node testlerini ve bu denetimi koşar; tarayıcı testi listede", () => {
  const y = oku(".github/workflows/test.yml"); assert.match(y, /^on:\n  pull_request:\n/m, "her PR'da koşmalı"); assert.match(y, /--test tests\/\*\.test\.mjs tests\/panel\/\*\.test\.mjs/); assert.match(y, /--test tests\/koruma-demirbas\.test\.mjs/); assert.ok(!/continue-on-error|\|\| true/.test(y));
  assert.match(oku("tests/tarayici-calistir.sh"), /\bweb-anahtar-tarayici\b/);
});
test("4) her koruma geçici kopyada bozulunca testler bunu yakalar", { timeout: 240000 }, t => {
  const D = mkdtempSync(path.join(tmpdir(), "koruma-")); t.after(() => rmSync(D, { recursive: true, force: true }));
  for (const f of readdirSync(KOK)) if (![".git", "node_modules"].includes(f)) cpSync(path.join(KOK, f), path.join(D, f), { recursive: true });
  for (const a of [["init", "-q"], ["add", "-A"]]) assert.equal(spawnSync("git", a, { cwd: D }).status, 0);   // yol-koruma izlenen dosyaları git'ten okur
  const env = { ...process.env }; delete env.NODE_TEST_CONTEXT; const kos = () => spawnSync(process.execPath, ["--import", "./tests/yardim/ag-kapali.mjs", "--test", ...Object.keys(TESTLER)], { cwd: D, env, encoding: "utf8" });
  const temel = kos(); assert.equal(temel.status, 0, "bozulmamış kopya geçmeli:\n" + temel.stdout.slice(-1500));
  for (const [ad, f, a, b] of BOZ) { const y = path.join(D, f), s = readFileSync(y, "utf8"); assert.equal(s.split(a).length, 2, `korumanın kodu değişmiş ya da kalkmış: ${ad} (${f}). Değişiklik bilerek yapıldıysa bu listeyi güncelle.`); writeFileSync(y, s.replace(a, () => b)); const r = kos(); writeFileSync(y, s); assert.notEqual(r.status, 0, "koruma bozuldu ama hiçbir test yakalamadı: " + ad); }
});
