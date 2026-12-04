// kp1: yazım dosyasından taslak verisini (doğru + çeldiriciler, kesin kesir olarak) JSON'a yazar. Bağımsız doğrulama bu dosyayı okur.
import fs from "node:fs";
import { TASLAKLAR, goster, deger } from "./yazim.mjs";
const cik = TASLAKLAR.map(t => { const h = t.hesap(); const ys = h.yanlis.map(([f, hata]) => ({ kesir: `${f.n}/${f.d}`, goster: goster(f), hata }));
  const hepsi = new Set([goster(h.dogru), ...ys.map(y => y.goster)]);
  if (hepsi.size !== ys.length + 1) throw new Error(t.k + ": çeldirici değerleri tekrar ediyor");
  return { k: t.k, t: t.t, d: t.d, q: t.q, dogru: { kesir: `${h.dogru.n}/${h.dogru.d}`, goster: goster(h.dogru) }, yanlis: ys, cozum: h.cozum, beceri: t.beceri, kurgu: t.kurgu, zor: t.zor, ikinciYontem: t.ikinciYontem }; });
fs.writeFileSync(new URL("./cikti/taslaklar.json", import.meta.url), JSON.stringify(cik, null, 1));
console.log("taslak sayısı:", cik.length);
