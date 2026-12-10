import fs from "node:fs";
import * as K from "../lib/soru-kanonik.js";
import { DERSLER } from "./lib.mjs";
const oku = n => JSON.parse(fs.readFileSync(new URL(`./cikti/${n}.json`, import.meta.url), "utf8"));
const zor = oku("r05-zor"), orta = oku("r05-orta-banka"), r02 = oku("r02-zor60"), r03 = oku("r03-zor60"), duz = new Map(oku("r05-duzeltmeler").map(q => [q.id, q]));
let hata = 0;
for (const q of [...zor, ...orta]) { const r = K.dogrulaSoru(q, DERSLER); if (r && r.ok === false) { hata++; console.log("kanonik hata", q.id, JSON.stringify(r).slice(0, 200)); } }
const hs = new Map(); const tum0 = [...zor, ...orta, ...oku("r05-disarida")];
for (const q of [...zor, ...orta]) { const h = await K.kanonikHash(q); if (hs.has(h)) { hata++; console.log("AYNI HASH (zor∪orta)", q.id, hs.get(h)); } hs.set(h, q.id); }
const ids = [...zor, ...orta].map(q => q.id); if (new Set(ids).size !== ids.length) { hata++; console.log("id tekrarı"); }
// z2 soruları r03'ün özgün hâliyle aynı olmalı (r05'te düzeltilen 3 id hariç, onlar r05-duzeltmeler.json ile aynı olmalı)
const r03Id = new Map(r03.map(q => [q.id, q])); const disari = oku("r05-disarida");
for (const q of [...zor, ...orta, ...disari].filter(q => q.id.startsWith("z2-"))) { const o = duz.get(q.id) || r03Id.get(q.id); if (!o || (await K.kanonikHash(o)) !== (await K.kanonikHash(q)) || (duz.has(q.id) && o.x !== q.x)) { hata++; console.log("r03/düzeltme ile uyuşmuyor", q.id); } }
for (const id of duz.keys()) if (!r03Id.has(id)) { hata++; console.log("düzeltme id yok", id); }
// yeni z3 soruları eski r02/r03 sorularının kopyası olmasın
const eskiH = new Set(await Promise.all([...r02, ...r03].map(q => K.kanonikHash(q)))); for (const q of [...zor, ...orta].filter(q => /^z[34]-/.test(q.id))) if (eskiH.has(await K.kanonikHash(q))) { hata++; console.log("z3 eskinin kopyası", q.id); }
const tum = [...zor, ...orta, ...disari]; if (new Set(tum.map(q => q.id)).size !== 116) { hata++; console.log("toplam 103 değil"); }
console.log("zor", zor.length, "orta", orta.length, "benzersiz hash", hs.size, "d(zor)", [...new Set(zor.map(q => q.d))], "d(orta)", [...new Set(orta.map(q => q.d))], "HATA", hata);
