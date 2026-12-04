// d etiketi tutarlılığı: *-zor.json hepsi d=3, *-orta-banka.json hepsi d=2, tum-sorular ve yeni-z* dosyalarında aynı kimliğin d'si bu sınıfla uyumlu.
import fs from "node:fs"; import path from "node:path"; import { fileURLToPath } from "node:url";
const dir = path.join(path.dirname(fileURLToPath(import.meta.url)), "cikti"), oku = n => JSON.parse(fs.readFileSync(path.join(dir, n + ".json"), "utf8"));
const R = process.argv[2] || "r07"; let hata = 0;
const zor = oku(R + "-zor"), orta = oku(R + "-orta-banka"), dis = oku(R + "-disarida"), tum = oku(R + "-tum-sorular");
const bekle = new Map([...zor.map(q => [q.id, 3]), ...orta.map(q => [q.id, 2])]);
for (const q of zor) if (q.d !== 3) { console.log("zor dosyasında d≠3:", q.id, q.d); hata++; }
for (const q of orta) if (q.d !== 2) { console.log("orta dosyasında d≠2:", q.id, q.d); hata++; }
for (const q of tum) if (bekle.has(q.id) && q.d !== bekle.get(q.id)) { console.log("tum-sorular ham d tutarsız:", q.id, q.d, "beklenen", bekle.get(q.id)); hata++; }
const yeni = fs.readdirSync(dir).filter(f => f.startsWith(R + "-yeni-z"));
for (const f of yeni) for (const q of oku(f.replace(".json", ""))) if (bekle.has(q.id) && q.d !== bekle.get(q.id)) { console.log(f, "d tutarsız:", q.id, q.d); hata++; }

// karar tablosu: her satırın durumu (ZOR/ORTA/DIŞARIDA) ve doğru şık metni dosyalarla aynı mı
{ const tp = new URL(`./rapor/${R}-karar-tablosu.md`, import.meta.url); if (fs.existsSync(tp)) { const satirlar = fs.readFileSync(tp, "utf8").split("\n").filter(l => /^\| [a-z]\d-/.test(l)); let th = 0;
  const disIds = new Set(dis.map(q => q.id)); const mp = new Map(satirlar.map(l => { const c = l.split(" | "); return [c[0].replace("| ", ""), { durum: c[1], dogru: c[4] }]; }));
  for (const q of tum) { const r = mp.get(q.id); if (!r) { console.log("tabloda satır yok:", q.id); th++; continue; } const bek = disIds.has(q.id) ? "DIŞARIDA" : bekle.get(q.id) === 3 ? "ZOR" : "ORTA"; if (!r.durum.startsWith(bek)) { console.log("tablo durumu tutarsız:", q.id, r.durum, "beklenen", bek); th++; } const dogruMetin = String(q.o[q.a]).replace(/\s+/g, " ").replace(/\|/g, "/"); if (!dogruMetin.startsWith(r.dogru.replace(/…$/, ""))) { console.log("tablo doğru şık tutarsız:", q.id); th++; } }
  if (satirlar.length !== tum.length) { console.log("tablo satır sayısı", satirlar.length, "≠", tum.length); th++; }
  console.log(`${R} karar tablosu: ${satirlar.length} satır · tutarsızlık: ${th}`); hata += th; } }
console.log(`${R}: zor ${zor.length}, orta ${orta.length}, dışarıda ${dis.length}, tum ${tum.length} · d tutarsızlığı: ${hata}`);
process.exit(hata ? 1 : 0);
