// Gizli anahtar, tedarik zinciri, paket ve yedek denetimleri. Ağ yok; bütün "anahtarlar" bu dosyada parçalardan üretilmiş sahte metindir.
import test from "node:test";
import assert from "node:assert/strict";
import { execFileSync, spawnSync } from "node:child_process";
import { readFileSync, writeFileSync, mkdtempSync, mkdirSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { dogrula, ozet } from "../docs/guvenlik/yedek-dogrula.mjs";

const DESEN = [/sk-ant-[A-Za-z0-9_-]{20,}/, /AIza[0-9A-Za-z_-]{35}/, /GOCSPX-[A-Za-z0-9_-]{20,}/, /\bre_[A-Za-z0-9]{8,}_[A-Za-z0-9]{16,}/, /\bgh[pousr]_[A-Za-z0-9]{30,}/, /github_pat_[A-Za-z0-9_]{40,}/, /\bAKIA[0-9A-Z]{16}\b/, /-----BEGIN (?:[A-Z]+ )*PRIVATE KEY-----\s*[A-Za-z0-9+/=]{40,}/];
const dosyalar = execFileSync("git", ["ls-files", "-z"], { maxBuffer: 1 << 26 }).toString().split("\0").filter(Boolean);
test("depoda gizli anahtar ya da anahtar dosyası yok", () => {
  const b = []; for (const f of dosyalar) { if (/(^|\/)(\.env[^/]*|\.dev\.vars|key\.properties|[^/]+\.(jks|keystore|p12|p8|pfx))$/i.test(f)) b.push(f); if (/\.(png|jpe?g|webp|woff2|ico|mp4|gz|zip|pdf)$/i.test(f)) continue; let s; try { s = readFileSync(f, "utf8"); } catch (e) { continue; } if (DESEN.some(d => d.test(s))) b.push(f); }
  assert.deepEqual(b, []);
});
test("dış GitHub eylemleri değişmez commit kimliğine sabit; hiçbir iş akışı dış PR'a gizli bilgi açmaz", () => {
  for (const f of dosyalar.filter(x => /^\.github\/workflows\/.+\.ya?ml$/.test(x))) { const s = readFileSync(f, "utf8"); assert.doesNotMatch(s, /pull_request_target/, f); assert.match(s, /^permissions:/m, f + ": yetki açıkça yazılmalı"); for (const m of s.matchAll(/uses:\s*([^\s#]+)/g)) if (!/^(actions\/|\.\/)/.test(m[1])) assert.match(m[1], /@[0-9a-f]{40}$/, f + " " + m[1]); }
});
const tara = (y, ...a) => { const r = spawnSync("python3", ["mobile/tool/paket_sir_tara.py", y, ...a], { encoding: "utf8" }); return { k: r.status, c: r.stdout + r.stderr }; };
test("uygulama paketi taraması: sızıntıyı bulur, değeri yazdırmaz, temiz paketi geçirir", () => {
  const d = mkdtempSync(path.join(tmpdir(), "paket-")), yap = (ad, l) => { const k = path.join(d, ad); for (const [f, v] of l) { mkdirSync(path.dirname(path.join(k, f)), { recursive: true }); writeFileSync(path.join(k, f), v); } return k; };
  const temiz = yap("temiz", [["lib/libapp.so", Buffer.from("\0\0https://akeakademi.com/api\0merhaba")]]); assert.equal(tara(temiz, "--surum").k, 0);
  const sahte = "sk-" + "ant-" + "a1".repeat(20), r = tara(yap("a", [["assets/x.bin", Buffer.from("\0" + sahte)]])); assert.equal(r.k, 1); assert.ok(!r.c.includes(sahte), "değer günlüğe düşmemeli");
  assert.equal(tara(yap("b", [["x.so", Buffer.from("AKE_" + "GIZLI", "utf16le")]])).k, 1); assert.equal(tara(yap("c", [["a/key.properties", "x"]])).k, 1); assert.equal(tara(yap("e", [["assets/sorular/mat.json", "[]"]])).k, 1);
  const t = yap("f", [["libapp.so", "https://dal.akeakademi-test.pages.dev"]]); assert.equal(tara(t).k, 0); assert.equal(tara(t, "--surum").k, 1, "mağaza paketinde test adresi olamaz"); assert.notEqual(tara(yap("bos", [])).k, 0);
});
/* D1 dışa aktarımının biçimi: CREATE + satır satır INSERT */
const disaAktar = db => "PRAGMA defer_foreign_keys=TRUE;\n" + db.prepare("SELECT name, sql FROM sqlite_master WHERE type = 'table' AND name NOT LIKE 'sqlite_%'").all().map(t => t.sql + ";\n" + db.prepare(`SELECT * FROM "${t.name}"`).all().map(r => `INSERT INTO "${t.name}" (${Object.keys(r).map(k => `"${k}"`)}) VALUES(${Object.values(r).map(v => v === null ? "NULL" : typeof v === "number" ? v : "'" + String(v).replace(/'/g, "''") + "'")});\n`).join("")).join("");
test("yedek → geri yükleme: sentetik veritabanı birebir geri gelir; bozuk ya da eksik yedek reddedilir", async () => {
  const { kur, tohumla } = await import("./yardim/soru-v2.mjs"), T = await kur(); await T.hazirla(); tohumla(T.DB, 200); for (let i = 0; i < 20; i++) { const u = await T.giris(`yedek${i}@ornek.test`); T.premiumYap(u.kid); T.DB.db.prepare("INSERT INTO veri (kid, alan, json, u) VALUES (?, 'plan', ?, ?)").run(u.kid, JSON.stringify({ not: "Çağrı'nın \"planı\"; ğüşiöç\n" + i }), i); }
  const sql = disaAktar(T.DB.db), r = dogrula(sql); assert.equal(r.ok, true, r.neden); assert.deepEqual(r.tablolar, ozet(T.DB.db)); assert.equal(r.tablolar.kullanici.satir, 20); assert.equal(r.tablolar.soru.satir, 200);
  assert.equal(dogrula(sql.slice(0, sql.length * 0.6 | 0) + "INSERT INTO").ok, false); assert.match(dogrula("CREATE TABLE kullanici (id TEXT);").neden, /eksik tablo/); assert.notDeepEqual(ozet(dogrula(sql.replace("ğüşiöç", "gusioc")).db), ozet(T.DB.db), "tek harflik fark görülür");
});
