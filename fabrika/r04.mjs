// r04: r03'ün 60 sorusunu zor/orta ayırır (orta olanlar d:2 ile genel banka dosyasına), eksik zor sayısı için yazılan yeni sorularla zor partiyi kurar.
import fs from "node:fs";
import { sifirla, tumu } from "./lib.mjs";
const eski = JSON.parse(fs.readFileSync("cikti/r03-zor60.json", "utf8"));
const ZOR_ESKI = new Set(["z2-mat-001", "z2-mat-003", "z2-mat-005", "z2-mat-009", "z2-mat-010", "z2-mat-011", "z2-mat-012", "z2-mat-013", "z2-mat-020", "z2-mat-023", "z2-mat-025", "z2-mat-030", "z2-mat-032", "z2-turkce-010", "z2-turkce-012", "z2-turkce-015", "z2-turkce-020"]);
sifirla();
await import("./yazim/r04-yeni-mat.mjs"); await import("./yazim/r04-yeni-par.mjs");
const yeni = tumu().map(e => e.soru);
// Yeni paragraf sorularında doğru şık konumunu dengele (matematik sıralı şıklı olduğundan konumu başka türlü ayarlanamaz); açıklamadaki şık harfleri yeni konuma göre yeniden yazılır.
const HEDEF = { 1: 4, 2: 0, 3: 4, 4: 0, 5: 4, 6: 0, 7: 4, 8: 0, 9: 2, 10: 0, 11: 4, 12: 0, 13: 4, 14: 4, 15: 0, 16: 4 };
const harf = "ABCDE";
for (const q of yeni) {
  if (!q.id.startsWith("z3-turkce-")) continue;
  const yeniK = HEDEF[Number(q.id.slice(-3))], eskiK = q.a;
  if (yeniK === eskiK) continue;
  const yan = q.o.filter((_, i) => i !== eskiK), dog = q.o[eskiK];
  const o2 = yan.slice(); o2.splice(yeniK, 0, dog);
  const map = { [eskiK]: yeniK }; const W = [0, 1, 2, 3, 4].filter(i => i !== eskiK), Nn = [0, 1, 2, 3, 4].filter(i => i !== yeniK);
  W.forEach((w, k) => { map[w] = Nn[k]; });
  q.x = q.x.replace(/(?<![\p{L}\d])([A-E])(?![\p{L}\d])/gu, (_, h) => harf[map[harf.indexOf(h)]]);
  q.x = q.x.replace(/([A-E])'(d[ae]n?|n[ıi]n|y[ae]|y[ıi])(?![\p{L}])/gu, (_, h, ek) => { const art = h === "A"; return h + "'" + ek.replace(/[aeıi]/g, m => (/[aı]/.test(m) ? (art ? m : (m === "a" ? "e" : "i")) : (art ? (m === "e" ? "a" : "ı") : m))); });
  q.o = o2; q.a = yeniK;
}
const zor = [...eski.filter(q => ZOR_ESKI.has(q.id)), ...yeni];
const sira = q => (q.s === "mat" ? (q.t === "Sayılar" ? 0 : 1) : 2);
zor.sort((a, b) => sira(a) - sira(b));
const orta = eski.filter(q => !ZOR_ESKI.has(q.id)).map(q => ({ ...q, d: 2 }));
fs.writeFileSync("cikti/r04-zor.json", JSON.stringify(zor, null, 1));
fs.writeFileSync("cikti/r04-orta-banka.json", JSON.stringify(orta, null, 1));
const say = (L, f) => L.reduce((m, q) => (m[f(q)] = (m[f(q)] || 0) + 1, m), {});
console.log("ZOR", zor.length, JSON.stringify(say(zor, q => q.t + "/d" + q.d)), "konum", JSON.stringify(say(zor, q => "ABCDE"[q.a])));
console.log("ORTA", orta.length, JSON.stringify(say(orta, q => q.t + "/d" + q.d)), "konum", JSON.stringify(say(orta, q => "ABCDE"[q.a])));
