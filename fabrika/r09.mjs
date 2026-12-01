// r09: r08 dosyaları DEĞİŞTİRİLMEZ. Girdi = r08-tum-sorular.json (127) + r08-zor.json. Yeni soru yok; yalnız sözel (Paragraf) zor etiketlerinin yeniden değerlendirilmesi.
// Altı Paragraf sorusu zordan ORTA'ya indirildi (r09-sozel-inceleme-paketi.md içinde gerekçeleri var): doğru şık metinden doğrudan ya da tek adımla alınabiliyor, ek çıkarım somut olarak adlandırılamıyor.
// Hiçbir soru yükseltilmedi.
import fs from "node:fs";
const yol = n => new URL(`./cikti/${n}.json`, import.meta.url);
const oku = n => JSON.parse(fs.readFileSync(yol(n), "utf8"));
const r08hepsi = oku("r08-tum-sorular"), r08zor = new Set(oku("r08-zor").map(q => q.id)), r08dis = new Set(oku("r08-disarida").map(q => q.id));
const INDIRILEN = new Set(["z2-turkce-010", "z2-turkce-020", "z3-turkce-009", "z4-turkce-002", "z4-turkce-003", "z4-turkce-005"]);
for (const id of INDIRILEN) if (!r08zor.has(id)) throw new Error("indirilecek soru r08'de zor değil: " + id);
const ZOR = new Set([...r08zor].filter(id => !INDIRILEN.has(id)));
// Ham ve son dosyadaki d etiketi tutarlı: zor=3, orta=2 (dışarıdakiler değişmez)
const hamHepsi = [...r08hepsi];
const hepsi = hamHepsi.map(q => r08dis.has(q.id) ? q : { ...q, d: ZOR.has(q.id) ? 3 : 2 });
const sira = q => (q.s === "mat" ? (q.t === "Sayılar" ? 0 : 1) : 2);
const sirala = L => L.sort((a, b) => sira(a) - sira(b) || a.id.localeCompare(b.id));
const zor = sirala(hepsi.filter(q => ZOR.has(q.id)));
const orta = sirala(hepsi.filter(q => !ZOR.has(q.id) && !r08dis.has(q.id)));
const disari = hepsi.filter(q => r08dis.has(q.id));
const yaz = (n, L) => fs.writeFileSync(yol(n), JSON.stringify(L, null, 1));
yaz("r09-zor", zor); yaz("r09-orta-banka", orta); yaz("r09-disarida", disari); yaz("r09-tum-sorular", hepsi);
const say = (L, f) => JSON.stringify(L.reduce((m, q) => (m[f(q)] = (m[f(q)] || 0) + 1, m), {}));
console.log("ZOR", zor.length, say(zor, q => q.s === "mat" ? q.t : "Paragraf"), "\nORTA", orta.length, say(orta, q => q.s === "mat" ? q.t : "Paragraf"), "\nDIŞARIDA", disari.length, "\nTOPLAM", hepsi.length, "\nKONUM(zor)", say(zor, q => "ABCDE"[q.a]));
