// r10: r09 dosyaları DEĞİŞTİRİLMEZ. Girdi = r09-tum-sorular.json (127) + r09-zor.json. Yeni soru yok; yalnız sözel (Paragraf) zor etiketlerinin yeniden değerlendirilmesi.
// z2-turkce-012 ve z4-turkce-001 kullanıcı kararıyla ORTA yapıldı; z4-turkce-004 öğretmen kararı bekleyen zor adayı olarak kaldı. Hiçbir soru yükseltilmedi.
import fs from "node:fs";
const yol = n => new URL(`./cikti/${n}.json`, import.meta.url);
const oku = n => JSON.parse(fs.readFileSync(yol(n), "utf8"));
const r09hepsi = oku("r09-tum-sorular"), r09zor = new Set(oku("r09-zor").map(q => q.id)), r09dis = new Set(oku("r09-disarida").map(q => q.id));
const INDIRILEN = new Set(["z2-turkce-012", "z4-turkce-001"]);
for (const id of INDIRILEN) if (!r09zor.has(id)) throw new Error("indirilecek soru r09'da zor değil: " + id);
const ZOR = new Set([...r09zor].filter(id => !INDIRILEN.has(id)));
// Ham ve son dosyadaki d etiketi tutarlı: zor=3, orta=2 (dışarıdakiler değişmez)
const hamHepsi = [...r09hepsi];
const hepsi = hamHepsi.map(q => r09dis.has(q.id) ? q : { ...q, d: ZOR.has(q.id) ? 3 : 2 });
const sira = q => (q.s === "mat" ? (q.t === "Sayılar" ? 0 : 1) : 2);
const sirala = L => L.sort((a, b) => sira(a) - sira(b) || a.id.localeCompare(b.id));
const zor = sirala(hepsi.filter(q => ZOR.has(q.id)));
const orta = sirala(hepsi.filter(q => !ZOR.has(q.id) && !r09dis.has(q.id)));
const disari = hepsi.filter(q => r09dis.has(q.id));
const yaz = (n, L) => fs.writeFileSync(yol(n), JSON.stringify(L, null, 1));
yaz("r10-zor", zor); yaz("r10-orta-banka", orta); yaz("r10-disarida", disari); yaz("r10-tum-sorular", hepsi);
const say = (L, f) => JSON.stringify(L.reduce((m, q) => (m[f(q)] = (m[f(q)] || 0) + 1, m), {}));
console.log("ZOR", zor.length, say(zor, q => q.s === "mat" ? q.t : "Paragraf"), "\nORTA", orta.length, say(orta, q => q.s === "mat" ? q.t : "Paragraf"), "\nDIŞARIDA", disari.length, "\nTOPLAM", hepsi.length, "\nKONUM(zor)", say(zor, q => "ABCDE"[q.a]));
