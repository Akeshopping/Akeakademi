// fabrika/konu/taslak/*.json → lib/konu-icerik/index.js (SUNUCU-İÇİ modül; lib/ Pages'te herkese açık DEĞİL: lib/yol-koruma.js). Ücretli tam metin statik/herkese açık JSON'a KONMAZ.
// Doğrulayıcıdan geçmeyen içerik modüle girmez. Çalıştırma: node fabrika/konu/modul-uret.mjs --yaz | --kontrol
import { writeFileSync, readFileSync } from "node:fs";
import { hepsiniOku, dogrulaKonu } from "./dogrula.mjs";
const HEDEF = new URL("../../lib/konu-icerik/index.js", import.meta.url);
const ids = new Set(), liste = [];
for (const { dosya, konu } of hepsiniOku()) { const r = dogrulaKonu(konu); if (r.hata.length) { console.error(dosya, r.hata); process.exit(1); } if (ids.has(konu.id)) { console.error("yinelenen", konu.id); process.exit(1); } ids.add(konu.id); liste.push(konu); }
liste.sort((a, b) => a.ders.localeCompare(b.ders) || a.sira - b.sira || a.id.localeCompare(b.id));
const env = JSON.parse(readFileSync(new URL("../konu/envanter.json", import.meta.url), "utf8"));
const katalog = Object.fromEntries(Object.entries(env.dersler).map(([k, d]) => [k, { ad: d.ad, sinav: d.sinav, aday: Math.max(d.v2KonuTekil, d.webKonuTekil) }]));
const kod = `// ÜRETİLDİ: node fabrika/konu/modul-uret.mjs --yaz  (elle düzenleme; kaynak fabrika/konu/taslak/*.json). SUNUNUCU-İÇİ: bu dosya Pages'te herkese açık değildir.\n// Tam metin, yoklama doğru cevapları ve kontrol blokları yalnız sunucuda kalır; API yalnız izin verilen kısmı döndürür.\nexport const KONULAR = ${JSON.stringify(liste, null, 1)};\n// Katalog: ders başına aday konu sayısı (envanter; soru bankası adlarından, resmî kazanım listesi DEĞİL).\nexport const KATALOG = ${JSON.stringify(katalog)};\n`.replace("SUNUNUCU", "SUNUCU");
if (process.argv.includes("--yaz")) writeFileSync(HEDEF, kod);
else if (process.argv.includes("--kontrol")) { let m = ""; try { m = readFileSync(HEDEF, "utf8"); } catch (e) { } if (m !== kod) { console.error("lib/konu-icerik/index.js güncel değil: node fabrika/konu/modul-uret.mjs --yaz"); process.exit(1); } console.log("güncel", liste.length); }
