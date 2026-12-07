import test from "node:test"; import assert from "node:assert/strict";
import fs from "node:fs";
import { execFileSync, spawnSync } from "node:child_process";
const KOK = new URL("..", import.meta.url).pathname, ARAC = KOK + "fabrika/mat200-kuru-calisma.mjs", GIRDI = "/tmp/mat200-bos-" + process.pid + ".json";
const kos = (satir, ...ek) => { fs.writeFileSync(GIRDI, JSON.stringify(satir)); return spawnSync("node", [ARAC, "rapor", GIRDI, "--cikti", "/tmp/mat200-cikti-" + process.pid, ...ek], { encoding: "utf8" }); };
test("hedef boşken: 200 geçerli, 200 eklenecek, çatışma yok", () => { const r = kos([]); assert.equal(r.status, 0, r.stderr); assert.match(r.stdout, /"eklenecek": 200/); assert.match(r.stdout, /BAŞARILI/); });
test("aynı kimlik, farklı içerik → ÇATIŞMA, çıkış kodu 1 (sessiz seçim yok)", () => {
  const q = JSON.parse(fs.readFileSync(KOK + "sorular/ake-mat-200.json", "utf8"))[0];
  const satir = { id: q.id, s: q.s, t: q.t, d: q.d, json: JSON.stringify({ ...q, q: q.q + " (farklı)" }), kaynak: "statik", durum: "banka" };
  const r = kos([satir]); assert.equal(r.status, 1); assert.match(r.stdout, /BAŞARISIZ/);
});
test("sorgu kipi yalnız SELECT üretir", () => { const s = execFileSync("node", [ARAC, "sorgu"], { encoding: "utf8" }); assert.ok(!/\b(INSERT|UPDATE|DELETE|DROP|ALTER)\b/i.test(s)); assert.match(s, /SELECT/); });
test("araç D1/ağ/token kullanmaz", () => { const k = fs.readFileSync(ARAC, "utf8"); assert.ok(!/CLOUDFLARE|fetch\(|api\.cloudflare/i.test(k.replace(/^\/\/.*$/gm, ""))); });
