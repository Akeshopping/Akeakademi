// Yalıtılmış ortam: Cloudflare'in yerel çalışma zamanı (workerd) + yerel D1. İnternete çıkmaz, canlı siteye ve gerçek veriye dokunmaz; bütün kayıtlar sentetiktir.
// Gerekli paketler depoya eklenmez: YUK_PAKET=/yol/node_modules (miniflare, esbuild)
import { createRequire } from "node:module";
import { createHash } from "node:crypto";
import { belgeSql } from "../yardim/soru-v2.mjs";
const gerek = createRequire((process.env.YUK_PAKET || process.cwd() + "/node_modules") + "/x.js"), { Miniflare } = gerek("miniflare"), esbuild = gerek("esbuild");
export const belirtec = i => createHash("sha256").update("yuk" + i).digest("hex"), sha = s => createHash("sha256").update(s).digest("hex");
export async function kur({ port = 0, ek = {} } = {}) {
  const b = await esbuild.build({ entryPoints: ["tests/yuk/isci.mjs"], bundle: true, format: "esm", write: false, platform: "neutral", target: "es2022", logLevel: "error" });
  const mf = new Miniflare({ modules: true, script: b.outputFiles[0].text, compatibilityDate: "2026-08-01", d1Databases: ["DB"], port, bindings: { AKE_GIZLI: "ab".repeat(32), AKE_SORU_V2: "1", ANTHROPIC_API_KEY: "", ...ek } });
  const url = await mf.ready, D = await mf.getD1Database("DB");
  const iste = async (yol, { m = "GET", kim, govde, ip } = {}) => { const t = performance.now(), r = await mf.dispatchFetch(new URL(yol, "https://yuk.test"), { method: m, headers: { ...(kim != null ? { authorization: "Bearer " + belirtec(kim) } : {}), "cf-connecting-ip": ip || "10.0.0.1", ...(govde ? { "content-type": "application/json" } : {}) }, body: govde ? JSON.stringify(govde) : undefined }), g = await r.text(), ms = performance.now() - t; const [q, oku, yaz, dms] = (r.headers.get("x-d1") || "0,0,0,0").split(",").map(Number); let j = null; try { j = JSON.parse(g); } catch (e) { } return { s: r.status, ms, q, oku, yaz, dms, boy: g.length, j }; };
  return { mf, url, D, iste };
}
/* Büyük tohum SQLite'ın kendi içinde üretilir (recursive CTE): milyon satır saniyeler sürer. */
export async function tohumla(D, { ogrenci = 1000, soru = 10000, ders = ["mat", "fizik", "turkce", "kimya", "biyoloji"], konu = 40, onayli = 1 }) {
  const seri = (n, bas = 0) => `WITH RECURSIVE s(i) AS (SELECT ${bas} UNION ALL SELECT i + 1 FROM s WHERE i + 1 < ${n})`, P = 100000;
  for (let b = 0; b < ogrenci; b += P) await D.exec(`${seri(Math.min(ogrenci, b + P), b)} INSERT INTO kullanici (id, eposta, ad, olusturma, son) SELECT 'y' || i, 'y' || i || '@ornek.test', 'Sentetik', 0, 0 FROM s`);
  for (let b = 0; b < ogrenci; b += P) await D.exec(`${seri(Math.min(ogrenci, b + P), b)} INSERT INTO veri (kid, alan, json, u) SELECT 'y' || i, 'stats', '{"_u":1,"gun":{}}', 1 FROM s`);
  for (let b = 0; b < soru; b += P) await D.exec(`${seri(Math.min(soru, b + P), b)} INSERT INTO soru (id, s, t, d, durum, tarih, karar, kaynak, rk, h, govde, a, x) SELECT 'q' || i, CASE i % ${ders.length} ${ders.map((d, k) => `WHEN ${k} THEN '${d}'`).join(" ")} END, 'K' || (i / ${ders.length} % ${konu}), i % 3 + 1, CASE WHEN i % 1000 < ${onayli * 1000} THEN 'onayli' ELSE 'banka' END, 0, 1, 'havuz', abs(random()) % 2147483647, 'h' || i, '{"q":"Sentetik soru metni ' || i || ' için ortalama uzunlukta bir gövde. Aşağıdakilerden hangisi doğrudur?","o":["birinci secenek ' || i || '","ikinci secenek ' || i || '","ucuncu secenek ' || i || '","dorduncu secenek ' || i || '","besinci secenek ' || i || '"]}', i % 5, 'Sentetik cozum ' || i FROM s`);
}
export const yukBelgele = D => D.prepare(belgeSql("durum = 'onayli'")).run();
export async function oturumAc(D, n, premium = 0.2) {   // tek komutta binlerce satır (json_each); satır satır eklemek yerel D1'de dakikalar sürüyordu
  const bitis = Date.now() + 864e5;
  for (let i = 0; i < n; i += 2000) { const l = Array.from({ length: Math.min(2000, n - i) }, (_, k) => i + k), P = l.filter(x => x % 100 < premium * 100);
    await D.batch([D.prepare("INSERT OR REPLACE INTO oturum (hash, kid, bitis) SELECT json_extract(value, '$[0]'), json_extract(value, '$[1]'), ? FROM json_each(?)").bind(bitis, JSON.stringify(l.map(x => [sha(belirtec(x)), "y" + x]))), D.prepare("INSERT OR REPLACE INTO kod (anahtar, kid, plan, bitis, tarih) SELECT 'P' || value, 'y' || value, 'premium', '2999-01-01', 0 FROM json_each(?)").bind(JSON.stringify(P))]); }
}
