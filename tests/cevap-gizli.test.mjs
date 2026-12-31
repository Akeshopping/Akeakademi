// Doğru cevap ve çözüm depodaki HİÇBİR herkese açık dosyada yok: sayfa, tasarım çalışmaları ve arama motoru sayfaları dahil. (Uçtan uca hâli: tests/yayin/cevap-gizli.mjs)
import test from "node:test"; import assert from "node:assert/strict"; import { readFileSync } from "node:fs"; import { execFileSync } from "node:child_process";
import { bankaCikar, blokUret, htmlGuncelle } from "../fabrika/web-banka-uret.mjs"; import { depoSorulari, sqlUret } from "../migrations/anahtar-2027-01/uret.mjs"; import { korunanMi } from "../lib/yol-koruma.js"; import { SEMA_SQL } from "../lib/soru-api.js";
const oku = f => readFileSync(f, "utf8"), html = oku("index.html"), M = depoSorulari(), iz = q => q.x.trim().slice(0, 60), kac = s => JSON.stringify(s).slice(1, -1);
test("sayfadaki soru bloğu üreticiyle birebir aynı ve cevapsız", () => { const l = bankaCikar(); assert.equal(l.length, 728); assert.equal(htmlGuncelle(html, blokUret(l)), html); assert.doesNotMatch(html.slice(html.indexOf("WEB_BANKA_BASLA"), html.indexOf("WEB_BANKA_BITIS")), /"(a|x)":/); });
test("herkese açık metin dosyalarının hiçbirinde havuz sorusunun çözümü yok", () => {
  const d = execFileSync("git", ["ls-files", "-z", "--cached", "--others", "--exclude-standard"], { encoding: "utf8", maxBuffer: 1 << 26 }).split("\0").filter(f => f && !korunanMi("/" + f) && !/^node_modules/.test(f) && /\.(html|js|json|txt|xml|webmanifest|css|md)$/.test(f)), A = M.map(iz).filter(x => x.length > 25); assert.ok(d.length > 15 && A.length > 1200);
  for (const f of d) { const t = oku(f); assert.deepEqual(A.filter(x => t.includes(x) || t.includes(kac(x))), [], f); }
});
test("üretilmiş sorular kapalı: cevabı tarayıcıda hesaplanan soru öğrenciye verilmez", () => { assert.match(html, /const GEN_ACIK = false;/); assert.match(html, /function genQ\(g, subj, used\) \{\n  if \(!GEN_ACIK \|\| !g\) return null;/); });
test("soru dosyaları statik yayın listesinde değil; service worker onları saklamaz", () => { assert.deepEqual(JSON.parse(oku("_routes.json")).exclude.filter(x => x.startsWith("/sorular")), []); assert.match(oku("sw.js"), /startsWith\("\/sorular\/"\)\) return;/); });
test("aktarma SQL'i: depodaki bütün sorular (bu dalda 1.531; canlıya 1.327'si işlendi), hepsi 'banka' (eğitmen onaylı değil), var olan satıra dokunmaz; depoya cevaplı kopya konmaz", async () => {
  const l = await sqlUret(1); assert.equal(l.length, 1531); assert.equal(l.length, M.length); assert.ok(l.every(s => s.includes(", NULL, 'banka', 1, NULL, ") && s.endsWith("ON CONFLICT(id) DO NOTHING;") && Buffer.byteLength(s) < 100000)); assert.ok(!l.some(s => s.includes("'onayli'")));
  assert.deepEqual(execFileSync("git", ["ls-files", "migrations/anahtar-2027-01"], { encoding: "utf8" }).trim().split("\n").filter(f => A60(oku(f))), []);
});
const A60 = t => M.some(q => t.includes(iz(q)));
test("geçişteki tablo ve dizin tanımları koddakiyle aynı", () => { const d = s => s.replace(/\s+/g, " ").replace(/;$/, "").trim(), g = d(oku("migrations/yayin-2027-01/2-gecis.sql")); for (const s of SEMA_SQL) assert.ok(g.includes(d(s)), d(s).slice(0, 80)); });
