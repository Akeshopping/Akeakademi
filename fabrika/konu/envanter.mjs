// Konu Anlatımı · KAPSAM ENVANTERİ. Girdi: web statik sorular (sorular/liste.json), fabrika/mevcut_konular.json, mobil Katalog, Preview V2 özeti (anlık görüntü).
// Çıktı: konu/envanter.json (+ özet satırları). Çalıştırma: node fabrika/konu/envanter.mjs [--yaz]
// KAZANIM: resmî MEB/TTKB belgesi (2026 YKS konu ve kazanımları) bu ortamdan okunamadı → kazanım sayısı 0 (UYDURULMAZ); alt konu da resmî belgeden gelecek.
import { readFileSync, writeFileSync } from "node:fs";
const oku = y => JSON.parse(readFileSync(new URL("../../" + y, import.meta.url), "utf8"));
const norm = s => String(s).toLocaleLowerCase("tr").replace(/[\s\-–—'’`.,]/g, "").replace(/i̇/g, "i");
const html = readFileSync(new URL("../../index.html", import.meta.url), "utf8");
const SUBJ = {}; for (const m of html.matchAll(/^\s{2}(\w+):\s+\{ n: "([^"]+)", e: "(TYT|AYT|YDT)" \}/gm)) SUBJ[m[1]] = { ad: m[2], sinav: m[3] };
const kat = readFileSync(new URL("../../mobile/lib/veri/katalog.dart", import.meta.url), "utf8");
const mobilDers = [...kat.matchAll(/^\s+'(\w+)': Ders\('(\w+)', '([^']+)'\)/gm)].map(m => m[1]);
const stat = {}; for (const f of oku("sorular/liste.json")) for (const q of oku("sorular/" + f)) { (stat[q.s] ??= {}); stat[q.s][q.t] = (stat[q.s][q.t] || 0) + 1; }
const fab = oku("fabrika/mevcut_konular.json"), v2 = oku("fabrika/konu/kaynak/v2-ozet-preview-2026-12-16.json");
const cikti = { uretim: "fabrika/konu/envanter.mjs", resmiKaynak: { ad: "MEB TTKB · ÖSYM tarafından 2026 yılında gerçekleştirilecek YKS (TYT, AYT, YDT) sınavlarına esas konu ve kazanımlar", url: "https://ttkb.meb.gov.tr/meb_iys_dosyalar/2025_11/26164023_2026_yks.pdf", okundu: false, neden: "oturum izin listesinde değil; kazanım listesi aktarılmadı", guncelleme2027: "2027 YKS kılavuzu ve 2027 kazanım belgesi yayımlanmadı (Ekim 2026 itibarıyla); 2027 değişikliği olabilir → her konu 'kaynakSurumu: 2026' ve 'guncelle2027: true' işaretlenir" }, dersler: {}, toplam: {} };
let T = { ders: 0, webAd: 0, webTekil: 0, yinelenenAd: 0, fabrikaTekil: 0, yalnizWeb: 0, yalnizFabrika: 0, ortak: 0, webSoru: 0, v2Ad: 0, v2Tekil: 0, v2Soru: 0, kazanim: 0, altKonu: 0, sinavsizAd: 0, soruYokDers: 0 };
for (const [k, d] of Object.entries(SUBJ)) {
  const w = stat[k] || {}, f = fab[k] || {}, v = v2.dersler[k] || { konuAdi: 0, kucukHarfTekil: 0, soru: 0 };
  const wT = new Map(); for (const [t, n] of Object.entries(w)) wT.set(norm(t), [...(wT.get(norm(t)) || []), t]);
  const fT = new Set(Object.keys(f).map(norm));
  const yaln = [...wT.keys()].filter(x => !fT.has(x)), ortak = [...wT.keys()].filter(x => fT.has(x));
  const yf = [...fT].filter(x => !wT.has(x));
  const yin = [...wT.values()].filter(a => a.length > 1);
  cikti.dersler[k] = { ad: d.ad, sinav: d.sinav, mobilKatalogda: mobilDers.includes(k), webKonuAdi: Object.keys(w).length, webKonuTekil: wT.size, webYinelenen: yin, webSoru: Object.values(w).reduce((a, b) => a + b, 0),
    fabrikaKonuTekil: fT.size, yalnizWeb: yaln.map(x => wT.get(x)[0]), yalnizFabrika: yf, v2KonuAdi: v.konuAdi, v2KonuTekil: v.kucukHarfTekil, v2Soru: v.soru, altKonu: 0, kazanim: 0 };
  T.ders++; T.webAd += Object.keys(w).length; T.webTekil += wT.size; T.yinelenenAd += Object.keys(w).length - wT.size; T.fabrikaTekil += fT.size; T.yalnizWeb += yaln.length; T.yalnizFabrika += yf.length; T.ortak += ortak.length;
  T.webSoru += cikti.dersler[k].webSoru; T.v2Ad += v.konuAdi; T.v2Tekil += v.kucukHarfTekil; T.v2Soru += v.soru; if (!wT.size) T.soruYokDers++;
}
cikti.mobilDersSayisi = mobilDers.length; cikti.webDersSayisi = Object.keys(SUBJ).length; cikti.webDersiMobildeOlmayan = Object.keys(SUBJ).filter(k => !mobilDers.includes(k)); cikti.mobilDersiWebdeOlmayan = mobilDers.filter(k => !SUBJ[k]);
cikti.toplam = T;
const sinavSay = {}; for (const d of Object.values(cikti.dersler)) { (sinavSay[d.sinav] ??= { ders: 0, konuTekil: 0 }); sinavSay[d.sinav].ders++; sinavSay[d.sinav].konuTekil += d.webKonuTekil; } cikti.sinavaGore = sinavSay;
if (process.argv.includes("--yaz")) writeFileSync(new URL("./envanter.json", import.meta.url), JSON.stringify(cikti, null, 1) + "\n");
console.log(JSON.stringify({ toplam: T, sinav: sinavSay, mobilFark: [cikti.webDersiMobildeOlmayan, cikti.mobilDersiWebdeOlmayan] }));
