// Soru havuzu çatışma raporu: aynı kimlik farklı içerikle iki kaynakta var mı? (YEREL dosya okur; ağ YOK, hiçbir şey yazmaz.)
// Kullanım: node fabrika/havuz-cakisma.mjs [liste.json | dosya.json ...] [--sunucu sunucu-dokumu.json]
//   Varsayılan: sorular/liste.json içindeki tüm dosyalar. --sunucu: /api/sorular çıktısının kaydedilmiş hâli ({sorular:[...]} ya da [...]).
// Çıkış kodu: çatışma varsa 3, yoksa 0. Çatışmada kaynaklardan biri SEÇİLMEZ; karar insana kalır.
import { readFileSync } from "node:fs"; import path from "node:path";
import { havuzRaporu } from "../lib/havuz-ozet.js";
const a = process.argv.slice(2), kok = path.resolve(import.meta.dirname, ".."), kaynaklar = [];
const oku = f => { const j = JSON.parse(readFileSync(f, "utf8")); return Array.isArray(j) ? j : (j.sorular || []); };
const si = a.indexOf("--sunucu"); let dosyalar = a.slice(); if (si >= 0) { kaynaklar.push({ ad: "sunucu:" + path.basename(a[si + 1]), sorular: oku(a[si + 1]) }); dosyalar.splice(si, 2); }
if (!dosyalar.length) dosyalar = ["sorular/liste.json"];
for (const f of dosyalar) {
  if (path.basename(f) === "liste.json") for (const d of JSON.parse(readFileSync(path.resolve(kok, f), "utf8"))) kaynaklar.push({ ad: "statik:" + d, sorular: oku(path.resolve(kok, path.dirname(f), d)) });
  else kaynaklar.push({ ad: "dosya:" + path.basename(f), sorular: oku(path.resolve(f)) });
}
const r = havuzRaporu(kaynaklar);
console.log(JSON.stringify({ ...r, birlesen: r.birlesen.slice(0, 20), birlesenToplam: r.birlesen.length }, null, 1));
process.exit(r.cakisma.length ? 3 : 0);
