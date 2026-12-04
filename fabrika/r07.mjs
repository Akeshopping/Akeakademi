// r07: r06 dosyaları DEĞİŞTİRİLMEZ. Girdi = r06-tum-sorular.json (120) + r06-zor.json (önceki zor kimlikleri) + bu partide yazılan z6 Sayılar soruları.
// z6-mat-004 (karekökün tam kısımlarının toplamı) kendi ölçütüme göre ORTA: gruplama + (2k+1) sayma, tanıdık kalıp.
import fs from "node:fs";
import { sifirla, tumu } from "./lib.mjs";
const yol = n => new URL(`./cikti/${n}.json`, import.meta.url);
const oku = n => JSON.parse(fs.readFileSync(yol(n), "utf8"));
const r06hepsi = oku("r06-tum-sorular"), r06zor = new Set(oku("r06-zor").map(q => q.id)), r06dis = new Set(oku("r06-disarida").map(q => q.id));
sifirla();
await import("./yazim/r07-yeni-sayilar.mjs");
const z6 = tumu().map(e => e.soru);
const YENI_ORTA = new Set(["z6-mat-004"]);
const ZOR = new Set([...r06zor, ...z6.map(q => q.id).filter(id => !YENI_ORTA.has(id))]);
// Ham ve son dosyadaki d etiketi tutarlı: zor=3, orta=2 (dışarıdakiler değişmez)
const hamHepsi = [...r06hepsi, ...z6];
const hepsi = hamHepsi.map(q => r06dis.has(q.id) ? q : { ...q, d: ZOR.has(q.id) ? 3 : 2 });
const sira = q => (q.s === "mat" ? (q.t === "Sayılar" ? 0 : 1) : 2);
const sirala = L => L.sort((a, b) => sira(a) - sira(b) || a.id.localeCompare(b.id));
const zor = sirala(hepsi.filter(q => ZOR.has(q.id)));
const orta = sirala(hepsi.filter(q => !ZOR.has(q.id) && !r06dis.has(q.id)));
const disari = hepsi.filter(q => r06dis.has(q.id));
const yaz = (n, L) => fs.writeFileSync(yol(n), JSON.stringify(L, null, 1));
yaz("r07-zor", zor); yaz("r07-orta-banka", orta); yaz("r07-disarida", disari); yaz("r07-tum-sorular", hepsi); yaz("r07-yeni-z6", hepsi.filter(q => z6.some(y => y.id === q.id)));
const say = (L, f) => JSON.stringify(L.reduce((m, q) => (m[f(q)] = (m[f(q)] || 0) + 1, m), {}));
console.log("ZOR", zor.length, say(zor, q => q.s === "mat" ? q.t : "Paragraf"), "\nORTA", orta.length, say(orta, q => q.s === "mat" ? q.t : "Paragraf"), "\nDIŞARIDA", disari.length, "\nTOPLAM", hepsi.length, "\nKONUM(zor)", say(zor, q => "ABCDE"[q.a]), "\nZ6", z6.map(q => q.id + ":" + q.o.join("|") + "→" + q.o[q.a]).join("\n   "));
