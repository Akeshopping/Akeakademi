// kp1: kabul edilen 25 taslaktan şema uyumlu soru dosyasını + üst veri dosyasını üretir.
// Her şık adlandırılmış bir hatadan gelir (lib'in otomatik çeldirici üretimi kullanılmaz: sirala:"sabit").
import fs from "node:fs";
import { soru, yaz, sifirla } from "../lib.mjs";
import { TASLAKLAR, ELENEN, deger, goster } from "./yazim.mjs";
const SIRA = ["O1","P1","F1","M3","H1","I1","A1","K2","O2","U2","P3","F2","M4","H3","A2","V1","K1","R2","O3","P2","F3","M2","I3","U3","R3"]; // konu/zorluk karışık sıra
const kabul = TASLAKLAR.filter(t => !(t.k in ELENEN));
if (kabul.length !== 25) throw new Error("kabul sayısı 25 değil: " + kabul.length);
if (SIRA.length !== 25 || new Set(SIRA).size !== 25 || SIRA.some(k => !kabul.find(t => t.k === k))) throw new Error("SIRA kabul listesiyle uyuşmuyor");
const veri = SIRA.map(k => { const t = kabul.find(z => z.k === k); const h = t.hesap(); const dv = deger(h.dogru);
  const alt = h.yanlis.filter(([f]) => deger(f) < dv), ust = h.yanlis.filter(([f]) => deger(f) > dv);
  if (alt.length + ust.length !== h.yanlis.length) throw new Error(k + ": bir çeldirici doğruya eşit");
  return { t, h, dv, alt, ust, mumkun: [0, 1, 2, 3, 4].filter(p => p <= alt.length && 4 - p <= ust.length) }; });
// geriye dönük arama: her doğru konum (0–4) tam 5 kez
const atama = new Array(25).fill(-1);
// dinamik programlama: ulaşılabilir (A,B,C,D,E) sayım vektörleri; sapması (Σ|c−5|) en az olanı seç
const durum = [new Map([["0,0,0,0,0", null]])];
for (let i = 0; i < 25; i++) { const yeniMap = new Map(); for (const [anahtar] of durum[i]) { const c = anahtar.split(",").map(Number); for (const p of veri[i].mumkun) { const d = c.slice(); d[p]++; const k = d.join(","); if (!yeniMap.has(k)) yeniMap.set(k, [anahtar, p]); } } durum.push(yeniMap); }
let enIyi = null, enIyiSapma = 1e9; for (const [k] of durum[25]) { const sp = k.split(",").map(Number).reduce((s, c) => s + Math.abs(c - 5), 0); if (sp < enIyiSapma) { enIyiSapma = sp; enIyi = k; } }
let kk = enIyi; for (let i = 25; i > 0; i--) { const [onceki, p] = durum[i].get(kk); atama[i - 1] = p; kk = onceki; }
const kurulan = "en az sapmalı (Σ|c−5| = " + enIyiSapma + ")";
console.log("konum dağılımı kuruldu:", kurulan);
sifirla();
const harf = "ABCDE", meta = [];
veri.forEach((v, i) => { const p = atama[i], t = v.t;
  const sec = [...v.alt.slice(0, p), ...v.ust.slice(0, 4 - p)].map(([f, hata]) => ({ f, hata, v: deger(f) }));
  const hepsi = [{ f: v.h.dogru, v: v.dv, dogru: true }, ...sec].sort((a, b) => a.v - b.v);
  const o = hepsi.map(e => goster(e.f)), a = hepsi.findIndex(e => e.dogru);
  if (a !== p) throw new Error(t.k + ": konum tutarsız");
  const yanlisAciklama = hepsi.map((e, j) => e.dogru ? null : `${harf[j]}) ${goster(e.f)}: ${e.hata}.`).filter(Boolean).join(" ");
  const x = `${v.h.cozum.join(" ")} Doğru cevap ${harf[a]}) ${goster(v.h.dogru)}. Yanlış şıklar: ${yanlisAciklama}`;
  const q = soru({ on: "kp1", s: "mat", t: t.t, d: t.d, q: t.q, sirala: "sabit", secenekler: o, dogru: a, x, incele: true });
  meta.push({ id: q.id, taslak: t.k, konu: t.t, d: t.d, beceri: t.beceri, kurgu: t.kurgu, zor: t.zor, ikinciYontem: t.ikinciYontem, dogruHarf: harf[a], dogru: goster(v.h.dogru), siklar: hepsi.map((e, j) => ({ harf: harf[j], deger: goster(e.f), dogru: !!e.dogru, hata: e.dogru ? null : e.hata })), cozum: v.h.cozum });
});
yaz(new URL("./cikti/kp1-mat-25.json", import.meta.url).pathname);
// yaz() tek satır yazar; okunur biçimde yeniden yaz
const dosya = new URL("./cikti/kp1-mat-25.json", import.meta.url).pathname; fs.writeFileSync(dosya, JSON.stringify(JSON.parse(fs.readFileSync(dosya, "utf8")), null, 1));
fs.writeFileSync(new URL("./cikti/kp1-mat-meta.json", import.meta.url).pathname, JSON.stringify(meta, null, 1));
const dag = [0, 0, 0, 0, 0]; meta.forEach(m => dag["ABCDE".indexOf(m.dogruHarf)]++);
console.log("soru:", meta.length, "| doğru konum A–E:", dag.join(","), "| d2:", meta.filter(m => m.d === 2).length, "d3:", meta.filter(m => m.d === 3).length);
