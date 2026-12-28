// İstek başına D1 yükü: sorgu, okunan ve yazılan satır. Süre bu bilgisayara aittir; SATIR SAYISI Cloudflare'de de aynıdır (faturanın ve tek iş parçacıklı D1 sınırının ölçüsü).
// Çalıştırma: YUK_PAKET=... node tests/yuk/satir.mjs [soru sayısı] [öğrenci sayısı]
import { readFileSync, readdirSync } from "node:fs";
import { kur, tohumla, yukBelgele, oturumAc } from "./ortam.mjs";
const SORU = +process.argv[2] || 10000, OGR = +process.argv[3] || 10000, { mf, D, iste } = await kur();
await iste("/api/hesap/ben"); await iste("/api/sosyal/oda");
export const goc = async D => { for (const f of readdirSync("migrations").filter(x => /\.sql$/.test(x)).sort()) for (const s of readFileSync("migrations/" + f, "utf8").replace(/--.*$/gm, "").split(";").map(x => x.trim()).filter(Boolean)) try { await D.prepare(s).run(); } catch (e) { if (!/duplicate column|already exists|no such table/i.test(e.message)) console.error(f, e.message.slice(0, 120)); } };
await iste("/api/sorular"); { const { soruKanonikSema } = await import("../../lib/soru-kanonik.js"); await soruKanonikSema(D); } await goc(D);
let t = performance.now(); await tohumla(D, { ogrenci: OGR, soru: SORU }); await yukBelgele(D); await oturumAc(D, 300); console.error("tohum", Math.round((performance.now() - t) / 1000), "sn");
let k = 0; const no = () => `istek-yuk-${++k}-0123456789abcdef`, sonuc = {};
const yaz = (ad, l) => { const o = x => l.reduce((a, r) => a + r[x], 0) / l.length, s = l.map(r => r.ms).sort((a, b) => a - b); sonuc[ad] = { durum: [...new Set(l.map(r => r.s))].join("/"), sorgu: +o("q").toFixed(1), okunan: Math.round(o("oku")), yazilan: +o("yaz").toFixed(1), d1_ms: +o("dms").toFixed(2), p95_ms: +s[Math.floor(s.length * .95)].toFixed(1), kb: +(o("boy") / 1024).toFixed(1) }; };
const coklu = async (ad, n, f) => { const l = []; for (let i = 0; i < n; i++) l.push(await f(i)); yaz(ad, l); return l; };
await iste("/api/soru/oturum", { m: "POST", kim: 299, govde: { istek: no(), mod: "practice", adet: 1 } }); await iste("/api/soru/ozet", { kim: 299 }); await iste("/api/sosyal/ben", { kim: 299 });   // tablo ve indeks kurulumu ölçüme karışmasın
await coklu("hesap/ben", 20, i => iste("/api/hesap/ben", { kim: i }));
await coklu("hesap/veri oku", 20, i => iste("/api/hesap/veri", { kim: i }));
await coklu("hesap/veri yaz", 20, i => iste("/api/hesap/veri/plan", { m: "PUT", kim: i, govde: { _b: 0, gorev: ["a"] } }));
await coklu("sorular (havuz)", 3, () => iste("/api/sorular"));
const ot = await coklu("soru/oturum pratik 10", 20, i => iste("/api/soru/oturum", { m: "POST", kim: i * 100 % 300 + i % 20, govde: { istek: no(), mod: "practice", adet: 10, ders: "mat", konu: "K3" } }));
await coklu("soru/oturum derssiz", 20, i => iste("/api/soru/oturum", { m: "POST", kim: i % 20, govde: { istek: no(), mod: "practice", adet: 10 } }));
await coklu("soru/oturum aramalı", 5, i => iste("/api/soru/oturum", { m: "POST", kim: i, govde: { istek: no(), mod: "practice", adet: 10, ders: "mat", ara: "bulunmayan kelime" } }));
const ok = ot.map((r, i) => [r, i * 100 % 300 + i % 20]).filter(([r]) => r.s === 200 && r.j.sorular);
if (ok.length) { await coklu("soru/cevap", ok.length, i => { const [r, kim] = ok[i]; return iste("/api/soru/cevap", { m: "POST", kim, govde: { oturum: r.j.oturum && r.j.oturum.id || r.j.oturum || r.j.id, soru: r.j.sorular[0].id, secim: 1 } }); }); }
await coklu("soru/ozet", 3, i => iste("/api/soru/ozet", { kim: i }));
const lig = await iste("/api/sosyal/lig/kur", { m: "POST", kim: 0, govde: { ad: "Yük ligi" } }); for (let i = 1; i < 50; i++) await iste("/api/sosyal/lig/katil", { m: "POST", kim: i, govde: { kod: lig.j.kod }, ip: "10.1.0." + i });
await coklu("sosyal/lig (50 kişi)", 5, i => iste("/api/sosyal/lig", { kim: i })); await coklu("sosyal/xp", 10, i => iste("/api/sosyal/xp", { m: "POST", kim: i, govde: {} }));
const now = Date.now(), qs = JSON.stringify(Array.from({ length: 120 }, (_, i) => ({ id: "q" + i * 5, s: "mat", t: "K1", d: 1, q: "s " + "x".repeat(300), o: ["a", "b", "c", "d", "e"], a: i % 5, x: "c" })));
await D.prepare("INSERT INTO canli (id, baslik, tur, baslangic, sure, adet, sorular, secs, tarih) VALUES ('c1', 'Yük', 'tyt', ?, 60, 120, ?, '[]', 0)").bind(now - 60000, qs).run();
await coklu("canli liste", 10, i => iste("/api/sosyal/canli", { kim: i })); await coklu("canli sorular", 30, i => iste("/api/sosyal/canli/c1/sorular", { kim: i })); await coklu("canli gonder", 30, i => iste("/api/sosyal/canli/c1/gonder", { m: "POST", kim: i, govde: { cevap: Array(120).fill(1) } }));
await D.exec("WITH RECURSIVE s(i) AS (SELECT 1000 UNION ALL SELECT i+1 FROM s WHERE i < 10999) INSERT INTO canli_sonuc (canli, kid, cevap, d, y, b, net, sure, tarih) SELECT 'c1', 'y' || i, '[]', 10, 5, 0, abs(random()) % 120, 100, 0 FROM s"); await D.prepare("UPDATE canli SET baslangic = ?").bind(now - 2 * 3600000).run();
await coklu("canli sonuc (10.000 kişi)", 10, i => iste("/api/sosyal/canli/c1/sonuc", { kim: i })); await coklu("canli liste (10.000 katılım)", 5, i => iste("/api/sosyal/canli", { kim: i }));
console.log(`\n${SORU.toLocaleString("tr")} soru · ${OGR.toLocaleString("tr")} öğrenci`); console.table(sonuc); if (process.env.JSON_YOLU) (await import("node:fs")).writeFileSync(process.env.JSON_YOLU, JSON.stringify(sonuc, null, 1)); await mf.dispose();
