// r05: eski r03 dosyaları DEĞİŞTİRİLMEZ. Girdi = r03-zor60.json (özgün) + r05-duzeltmeler.json (3 düzeltilmiş soru, aynı id) + r04'te yazılan 43 soru (z3) + bu partide yazılan z4 soruları.
import fs from "node:fs";
import { sifirla, tumu } from "./lib.mjs";
const yol = n => new URL(`./cikti/${n}.json`, import.meta.url);
const oku = n => JSON.parse(fs.readFileSync(yol(n), "utf8"));
const duz = new Map(oku("r05-duzeltmeler").map(q => [q.id, q]));
const z2 = oku("r03-zor60").map(q => duz.get(q.id) || q);
const z3 = oku("r04-zor").filter(q => q.id.startsWith("z3-"));
sifirla();
await import("./yazim/r05-yeni-mat.mjs"); const par = await import("./yazim/r05-yeni-par.mjs"); par.yaz();
const z4 = tumu().map(e => e.soru);
const ZOR = new Set(["z2-mat-001", "z2-mat-003", "z2-mat-005", "z2-mat-009", "z2-mat-010", "z2-mat-011", "z2-mat-012", "z2-mat-013", "z2-mat-020",
  "z2-mat-023", "z2-mat-025", "z2-mat-030", "z2-mat-032", "z2-turkce-010", "z2-turkce-012", "z2-turkce-020",
  "z3-mat-001", "z3-mat-002", "z3-mat-004", "z3-mat-009", "z3-mat-012", "z3-mat-014", "z3-mat-017", "z3-mat-020",
  "z3-turkce-009",
  ...z4.map(q => q.id)]);
// Paragraf olmayanlar / tür tekrarı: iki bankaya da girmez
const DISARI = new Set(["z2-turkce-019", "z3-turkce-014", "z3-turkce-012", "z3-turkce-002"]);
const hepsi = [...z2, ...z3, ...z4];
const sira = q => (q.s === "mat" ? (q.t === "Sayılar" ? 0 : 1) : 2);
const sirala = L => L.sort((a, b) => sira(a) - sira(b) || a.id.localeCompare(b.id));
const zor = sirala(hepsi.filter(q => ZOR.has(q.id)).map(q => ({ ...q, d: 3 })));
const orta = sirala(hepsi.filter(q => !ZOR.has(q.id) && !DISARI.has(q.id)).map(q => ({ ...q, d: 2 })));
const disari = hepsi.filter(q => DISARI.has(q.id));
const yaz = (n, L) => fs.writeFileSync(yol(n), JSON.stringify(L, null, 1));
yaz("r05-zor", zor); yaz("r05-orta-banka", orta); yaz("r05-disarida", disari); yaz("r05-tum-sorular", hepsi);
const say = (L, f) => JSON.stringify(L.reduce((m, q) => (m[f(q)] = (m[f(q)] || 0) + 1, m), {}));
console.log("ZOR", zor.length, say(zor, q => q.t), "\nORTA", orta.length, say(orta, q => q.t), "\nDIŞARIDA", disari.length, disari.map(q => q.id).join(","), "\nKONUM(zor)", say(zor, q => "ABCDE"[q.a]));
