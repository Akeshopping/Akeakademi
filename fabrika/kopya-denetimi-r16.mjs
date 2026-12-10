import fs from "node:fs";
import { S1, S2, S3, S4, S5 } from "./yazim/r12-sozel-sik.mjs";
import * as K from "../lib/soru-kanonik.js";
import { DERSLER } from "./lib.mjs";
const oku = n => JSON.parse(fs.readFileSync(new URL(`./cikti/${n}.json`, import.meta.url), "utf8"));
const zor = oku("r16-zor"), orta = oku("r16-orta-banka"), r02 = oku("r02-zor60"), r03 = oku("r03-zor60"), duz = new Map(oku("r05-duzeltmeler").map(q => [q.id, q]));
let hata = 0;
const SIK8 = new Set([...oku("r11-sozel-sik-8"), ...Object.keys(S1).map(id => ({ id })), ...Object.keys(S2).map(id => ({ id })), ...Object.keys(S3).map(id => ({ id })), ...Object.keys(S4).map(id => ({ id })), ...Object.keys(S5).map(id => ({ id }))].map(q => q.id));
for (const q of [...zor, ...orta]) { const r = K.dogrulaSoru(q, DERSLER); if (r && r.ok === false) { hata++; console.log("kanonik hata", q.id, JSON.stringify(r).slice(0, 200)); } }
const hs = new Map(); const tum0 = [...zor, ...orta, ...oku("r16-disarida")];
for (const q of [...zor, ...orta]) { const h = await K.kanonikHash(q); if (hs.has(h)) { hata++; console.log("AYNI HASH (zor∪orta)", q.id, hs.get(h)); } hs.set(h, q.id); }
const ids = [...zor, ...orta].map(q => q.id); if (new Set(ids).size !== ids.length) { hata++; console.log("id tekrarı"); }
// z2 soruları r03'ün özgün hâliyle aynı olmalı (r05'te düzeltilen 3 id hariç, onlar r05-duzeltmeler.json ile aynı olmalı)
const r03Id = new Map(r03.map(q => [q.id, q])); const disari = oku("r16-disarida");
for (const q of [...zor, ...orta, ...disari].filter(q => q.id.startsWith("z2-"))) { const o = duz.get(q.id) || r03Id.get(q.id); if (SIK8.has(q.id)) { /* r11'de şıkları bilerek yeniden yazılan sorular: parça, soru kökü, tür ve etiket r03/düzeltme ile aynı kalmalı; şıklar farklı olmalı */ if (!o || (!((S2[q.id] && S2[q.id].parca) || (S3[q.id] && S3[q.id].parca)) && o.p !== q.p) || o.q !== q.q || o.t !== q.t || o.s !== q.s || JSON.stringify(o.o) === JSON.stringify(q.o)) { hata++; console.log("r11 şık düzeltmesi tutarsız", q.id); } continue; } if (!o || (await K.kanonikHash(o)) !== (await K.kanonikHash(q)) || (duz.has(q.id) && o.x !== q.x)) { hata++; console.log("r03/düzeltme ile uyuşmuyor", q.id); } }
for (const id of duz.keys()) if (!r03Id.has(id)) { hata++; console.log("düzeltme id yok", id); }
// yeni z3 soruları eski r02/r03 sorularının kopyası olmasın
const eskiH = new Set(await Promise.all([...r02, ...r03].map(q => K.kanonikHash(q)))); for (const q of [...zor, ...orta].filter(q => /^z[34567]-/.test(q.id))) if (eskiH.has(await K.kanonikHash(q))) { hata++; console.log("z3 eskinin kopyası", q.id); }
const tum = [...zor, ...orta, ...disari]; if (new Set(tum.map(q => q.id)).size !== 127) { hata++; console.log("toplam 127 değil"); }
console.log("zor", zor.length, "orta", orta.length, "benzersiz hash", hs.size, "d(zor)", [...new Set(zor.map(q => q.d))], "d(orta)", [...new Set(orta.map(q => q.d))], "HATA", hata);

// z7 (yeni Sayılar) kurgu tekrarı: 1) kanonik hash r02/r03/r05 sorularından farklı (yukarıda), 2) sözcük benzerliği: tüm bankaya (sorular/*.json, mevcut_ozet, r02-r06) karşı en yüksek Jaccard
const tok = t => new Set(String(t).toLocaleLowerCase("tr").replace(/[^a-zçğıöşü0-9 ]/g, " ").split(/\s+/).filter(w => w.length > 3));
const jac = (a, b) => { let k = 0; for (const w of a) if (b.has(w)) k++; return k / (a.size + b.size - k || 1); };
const banka = [];
for (const f of fs.readdirSync(new URL("../sorular/", import.meta.url))) { if (!f.endsWith(".json")) continue; try { const j = JSON.parse(fs.readFileSync(new URL("../sorular/" + f, import.meta.url), "utf8")); const L = Array.isArray(j) ? j : (j.sorular || j.questions || []); for (const q of L) if (q && q.q) banka.push({ k: f, id: q.id || "", q: (q.p || "") + " " + q.q }); } catch {} }
for (const q of JSON.parse(fs.readFileSync(new URL("./mevcut_ozet.json", import.meta.url), "utf8"))) banka.push({ k: "mevcut_ozet", id: "", q: q.q });
for (const n of ["r02-zor60", "r03-zor60", "r04-zor", "r04-orta-banka", "r16-tum-sorular"]) for (const q of oku(n)) banka.push({ k: n, id: q.id, q: (q.p || "") + " " + q.q });
const yeni = oku("r08-yeni-z7"); let enYuksek = 0;
for (const q of yeni) { const t = tok(q.q); let en = { j: 0 }; for (const b of banka) { if (b.id === q.id) continue; const j = jac(t, tok(b.q)); if (j > en.j) en = { j, k: b.k, id: b.id }; } enYuksek = Math.max(enYuksek, en.j); console.log(q.id, "en benzer soru:", en.k, en.id || "-", "Jaccard", en.j.toFixed(2)); if (en.j >= 0.5) { hata++; console.log("  KURGU TEKRARI ŞÜPHESİ", q.id); } }
console.log("z7 banka karşılaştırması: karşılaştırılan", banka.length, "soru · en yüksek benzerlik", enYuksek.toFixed(2), "· HATA", hata);
