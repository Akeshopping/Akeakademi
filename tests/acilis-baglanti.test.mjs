// Açılış sayfalarındaki göreli/kök bağlantılar var olan bir dosyaya gider (kırık logo ve "Çık" bağlantısı regresyonu).
import test from "node:test"; import assert from "node:assert/strict"; import fs from "node:fs"; import path from "node:path"; import { fileURLToPath } from "node:url";
const KOK = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const gez = d => fs.readdirSync(d, { withFileTypes: true }).flatMap(e => e.isDirectory() ? gez(path.join(d, e.name)) : e.name.endsWith(".html") ? [path.join(d, e.name)] : []);
test("açılış sayfalarında kırık bağlantı yok", () => { const kirik = [];
  for (const f of gez(KOK + "/acilis")) for (const m of fs.readFileSync(f, "utf8").matchAll(/<a\b[^>]*\bhref="([^"#?]+)/g)) { const h = m[1]; if (/^(https?:|mailto:|data:|javascript:)/.test(h) || h.includes("$")) continue;
    let y = h.startsWith("/") ? path.join(KOK, h) : path.resolve(path.dirname(f), h); if (fs.existsSync(y) && fs.statSync(y).isDirectory()) y = path.join(y, "index.html"); if (!fs.existsSync(y)) kirik.push(path.relative(KOK, f) + " → " + h); }
  assert.deepEqual(kirik, []); });
