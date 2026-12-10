// r06: r05 dosyaları DEĞİŞTİRİLMEZ. Girdi = r05-tum-sorular.json (116) + r05-zor.json (önceki zor kimlikleri) + bu partide yazılan z5 soruları.
// Değişiklik 1: z4-turkce-006…010 ve z4-mat-003 zordan ORTA'ya indirildi (gerekçe rapor/r06-karar-tablosu.md).
// Değişiklik 2: 4 yeni Problemler sorusu (z5-mat-001…005) eklendi.
import fs from "node:fs";
import { sifirla, tumu } from "./lib.mjs";
const yol = n => new URL(`./cikti/${n}.json`, import.meta.url);
const oku = n => JSON.parse(fs.readFileSync(yol(n), "utf8"));
const r05hepsi = oku("r05-tum-sorular"), r05zor = new Set(oku("r05-zor").map(q => q.id)), r05dis = new Set(oku("r05-disarida").map(q => q.id));
sifirla();
await import("./yazim/r06-yeni-prob.mjs");
const z5 = tumu().map(e => e.soru);
const INDIRILEN = new Set(["z4-turkce-006", "z4-turkce-007", "z4-turkce-008", "z4-turkce-009", "z4-turkce-010", "z4-mat-003"]);
for (const id of INDIRILEN) if (!r05zor.has(id)) throw new Error("indirilecek soru r05'te zor değil: " + id);
// 2. tur: z5-mat-003 (iki kurye) kullanıcı kararıyla orta bankaya taşındı (standart dizi toplamı + ikinci dereceden denklem).
const YENI_ORTA = new Set(["z5-mat-003"]);
const ZOR = new Set([...[...r05zor].filter(id => !INDIRILEN.has(id)), ...z5.map(q => q.id).filter(id => !YENI_ORTA.has(id))]);
// Ham ve son dosyadaki d etiketi tutarlı: zor=3, orta=2 (dışarıdakiler değişmez)
const hamHepsi = [...r05hepsi, ...z5];
const hepsi = hamHepsi.map(q => r05dis.has(q.id) ? q : { ...q, d: ZOR.has(q.id) ? 3 : 2 });
const sira = q => (q.s === "mat" ? (q.t === "Sayılar" ? 0 : 1) : 2);
const sirala = L => L.sort((a, b) => sira(a) - sira(b) || a.id.localeCompare(b.id));
const zor = sirala(hepsi.filter(q => ZOR.has(q.id)));
const orta = sirala(hepsi.filter(q => !ZOR.has(q.id) && !r05dis.has(q.id)));
const disari = hepsi.filter(q => r05dis.has(q.id));
const yaz = (n, L) => fs.writeFileSync(yol(n), JSON.stringify(L, null, 1));
yaz("r06-zor", zor); yaz("r06-orta-banka", orta); yaz("r06-disarida", disari); yaz("r06-tum-sorular", hepsi); yaz("r06-yeni-z5", hepsi.filter(q => z5.some(y => y.id === q.id)));
const say = (L, f) => JSON.stringify(L.reduce((m, q) => (m[f(q)] = (m[f(q)] || 0) + 1, m), {}));
console.log("ZOR", zor.length, say(zor, q => q.s === "mat" ? q.t : "Paragraf"), "\nORTA", orta.length, say(orta, q => q.s === "mat" ? q.t : "Paragraf"), "\nDIŞARIDA", disari.length, "\nTOPLAM", hepsi.length, "\nKONUM(zor)", say(zor, q => "ABCDE"[q.a]), "\nZ5 konum", say(z5, q => "ABCDE"[q.a]));
