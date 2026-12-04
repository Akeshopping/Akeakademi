// r08: r07 dosyaları DEĞİŞTİRİLMEZ. Girdi = r07-tum-sorular.json (124) + r07-zor.json (önceki zor kimlikleri) + bu partide yazılan z7 Problemler soruları.
// z7-mat-002 (eşit olmayan kollu terazi) ve z7-mat-003 (iki kapla ölçme) kendi ölçütüme göre ORTA: tanıdık kalıp / tarama ile çözülebilir. z7-mat-001 (lig) ZOR adayı.
import fs from "node:fs";
import { sifirla, tumu } from "./lib.mjs";
const yol = n => new URL(`./cikti/${n}.json`, import.meta.url);
const oku = n => JSON.parse(fs.readFileSync(yol(n), "utf8"));
const r07hepsi = oku("r07-tum-sorular"), r07zor = new Set(oku("r07-zor").map(q => q.id)), r07dis = new Set(oku("r07-disarida").map(q => q.id));
sifirla();
await import("./yazim/r08-yeni-prob.mjs");
const z7 = tumu().map(e => e.soru);
const YENI_ORTA = new Set(["z7-mat-002", "z7-mat-003"]);
const ZOR = new Set([...r07zor, ...z7.map(q => q.id).filter(id => !YENI_ORTA.has(id))]);
// Ham ve son dosyadaki d etiketi tutarlı: zor=3, orta=2 (dışarıdakiler değişmez)
const hamHepsi = [...r07hepsi, ...z7];
const hepsi = hamHepsi.map(q => r07dis.has(q.id) ? q : { ...q, d: ZOR.has(q.id) ? 3 : 2 });
const sira = q => (q.s === "mat" ? (q.t === "Sayılar" ? 0 : 1) : 2);
const sirala = L => L.sort((a, b) => sira(a) - sira(b) || a.id.localeCompare(b.id));
const zor = sirala(hepsi.filter(q => ZOR.has(q.id)));
const orta = sirala(hepsi.filter(q => !ZOR.has(q.id) && !r07dis.has(q.id)));
const disari = hepsi.filter(q => r07dis.has(q.id));
const yaz = (n, L) => fs.writeFileSync(yol(n), JSON.stringify(L, null, 1));
yaz("r08-zor", zor); yaz("r08-orta-banka", orta); yaz("r08-disarida", disari); yaz("r08-tum-sorular", hepsi); yaz("r08-yeni-z7", hepsi.filter(q => z7.some(y => y.id === q.id)));
const say = (L, f) => JSON.stringify(L.reduce((m, q) => (m[f(q)] = (m[f(q)] || 0) + 1, m), {}));
console.log("ZOR", zor.length, say(zor, q => q.s === "mat" ? q.t : "Paragraf"), "\nORTA", orta.length, say(orta, q => q.s === "mat" ? q.t : "Paragraf"), "\nDIŞARIDA", disari.length, "\nTOPLAM", hepsi.length, "\nKONUM(zor)", say(zor, q => "ABCDE"[q.a]), "\nZ6", z7.map(q => q.id + ":" + q.o.join("|") + "→" + q.o[q.a]).join("\n   "));
