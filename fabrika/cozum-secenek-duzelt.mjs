// AKE Akademi · çözüm metnindeki 0 tabanlı "N. seçenek" atfını A–E harfine çevirir (SALT HESAP; hiçbir yere bağlanmaz, hiçbir şey yazmaz).
// Neden: bazı eski çözümler "doğru cevap 3. seçenektir" der; N, cevap anahtarındaki 0 tabanlı sıradır, öğrenci ise A–E görür.
// Kural: yalnız TEK atıf varsa ve N === q.a ise düzeltir; aksi hâlde DOKUNMAZ ve "belirsiz" olarak ayrı listeler (sessizce atlamaz).
// Düzeltme yalnız `x` (çözüm) alanındaki o ifadeyi değiştirir: harf, cevap anahtarı ve çözümün anlamı aynı kalır.
// Kullanım:
//   node fabrika/cozum-secenek-duzelt.mjs <satirlar.json> --cikti /repo/disi/yama.sql [--rapor /repo/disi/rapor.json]
//   satirlar.json: D1'den SELECT ile alınan [{id,json}] ya da D1 sonuç dizisi ya da göç aracının yedek dosyası ({meta,rows}).
// Çıktı SQL'i yalnız İNCELEME/onaylı uygulama içindir; bu araç uygulamaz. Soru metni içerdiği için çıktı repo DIŞINDA olmalıdır.
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const HARF = "ABCDE";
const ATIF = /doğru\s+(cevap|yanıt)\s+(\d+)\.\s*(?:seçenek|şık)(?:tir|tır)?/gi;

/* q: {a, x, ...}. Döner: { durum: "duzeltildi"|"gerekmiyor"|"belirsiz", x, neden? } */
export function cozumDuzelt(q) {
  const x = String(q && q.x != null ? q.x : "");
  const es = [...x.matchAll(ATIF)];
  if (!es.length) return { durum: "gerekmiyor", x };
  if (es.length > 1) return { durum: "belirsiz", x, neden: "birden fazla seçenek atfı" };
  const n = Number(es[0][2]);
  if (!Number.isInteger(q.a) || q.a < 0 || q.a > 4) return { durum: "belirsiz", x, neden: "cevap anahtarı geçersiz" };
  if (n !== q.a) return { durum: "belirsiz", x, neden: `atıf ${n} ≠ cevap anahtarı ${q.a}` };
  const yeni = x.slice(0, es[0].index) + `doğru ${es[0][1]} ${HARF[q.a]} şıkkıdır` + x.slice(es[0].index + es[0][0].length);
  return { durum: "duzeltildi", x: yeni };
}

/* satirlar: [{id, json}]. json birebir JSON.stringify(nesne) biçiminde olmalı (yeniden serileştirme aynı dizgiyi üretmeli); değilse belirsiz. */
export function yamaUret(satirlar) {
  const yama = { duzeltilen: [], gerekmeyen: [], belirsiz: [] };
  for (const r of satirlar) {
    let q; try { q = JSON.parse(r.json); } catch (e) { yama.belirsiz.push({ id: r.id, neden: "json çözülemedi" }); continue; }
    if (JSON.stringify(q) !== r.json) { yama.belirsiz.push({ id: r.id, neden: "json biçimi yeniden serileştirmede değişir" }); continue; }
    const c = cozumDuzelt(q);
    if (c.durum === "gerekmiyor") yama.gerekmeyen.push({ id: r.id });
    else if (c.durum === "belirsiz") yama.belirsiz.push({ id: r.id, neden: c.neden });
    else yama.duzeltilen.push({ id: r.id, eskiJson: r.json, yeniJson: JSON.stringify({ ...q, x: c.x }), eskiX: q.x, yeniX: c.x });
  }
  return yama;
}

const sq = v => "'" + String(v).replace(/'/g, "''") + "'";
/* Tek ifade/satır: koruma koşulu = id + eski json birebir. x kolonu (göç sonrası) yalnız eski değeriyle aynıysa değişir; NULL ise NULL kalır. Yeniden çalıştırmak güvenlidir. */
export function yamaSql(yama) {
  return ["-- ÇÖZÜM SEÇENEK ATFI YAMASI — yalnız inceleme/onaylı uygulama. Koşullu (id + eski json) olduğu için tekrar çalıştırmak etkisizdir.",
    ...yama.duzeltilen.map(r => `UPDATE soru SET json = ${sq(r.yeniJson)}, x = CASE WHEN x = ${sq(r.eskiX)} THEN ${sq(r.yeniX)} ELSE x END WHERE id = ${sq(r.id)} AND json = ${sq(r.eskiJson)};`)].join("\n") + "\n";
}

/* ---------------- CLI ---------------- */
const KOK = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const a = process.argv.slice(2), deger = k => { const i = a.indexOf(k); return i >= 0 ? a[i + 1] : null; };
  const girdiYol = a[0], cikti = deger("--cikti"), rapor = deger("--rapor");
  if (!girdiYol || !cikti) { console.error("kullanım: node fabrika/cozum-secenek-duzelt.mjs <satirlar.json> --cikti <yama.sql> [--rapor <rapor.json>]"); process.exit(2); }
  for (const y of [cikti, rapor].filter(Boolean)) { const p = path.resolve(y); if (p === KOK || p.startsWith(KOK + path.sep)) { console.error("çıktı repo DIŞINDA olmalı (soru metni içerir): " + y); process.exit(2); } if (fs.existsSync(p)) { console.error("zaten var, üzerine yazılmaz: " + y); process.exit(2); } }
  let g = JSON.parse(fs.readFileSync(girdiYol, "utf8"));
  if (g && Array.isArray(g.rows)) g = g.rows;
  if (Array.isArray(g) && g[0] && Array.isArray(g[0].results)) g = g.flatMap(x => x.results);
  const yama = yamaUret(g.filter(r => r && typeof r.json === "string"));
  fs.writeFileSync(path.resolve(cikti), yamaSql(yama), { mode: 0o600, flag: "wx" });
  const ozet = { duzeltilen: yama.duzeltilen.map(r => r.id), gerekmeyen: yama.gerekmeyen.length, belirsiz: yama.belirsiz };
  if (rapor) fs.writeFileSync(path.resolve(rapor), JSON.stringify(ozet, null, 1), { mode: 0o600, flag: "wx" });
  console.log(JSON.stringify({ duzeltilen: ozet.duzeltilen.length, gerekmeyen: ozet.gerekmeyen, belirsiz: ozet.belirsiz.length }));
  process.exit(ozet.belirsiz.length ? 1 : 0);
}
