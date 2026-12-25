// index.html içindeki GERÇEK site işlevlerini tarayıcısız çalıştırır (kopya değil: her koşuda dosyadan okunur). Kullanım: siteIslev(["streakInfo", ...], {S: {...}}, simdiMs) → {streakInfo, ...}
import fs from "node:fs"; import vm from "node:vm";
const L = fs.readFileSync(new URL("../../index.html", import.meta.url), "utf8").split("\n");
/* Satır başındaki "function ad(" ya da "const ad =" bildirimi; tek satırda bitmiyorsa satır başındaki ilk kapanışa kadar. */
export function siteKaynak(ad) {
  const i = L.findIndex(x => x.startsWith(`function ${ad}(`) || x.startsWith(`const ${ad} = `) || new RegExp(`^const .*[, ]${ad} = `).test(x)); if (i < 0) throw Error("sitede bulunamadı: " + ad);
  const dene = m => { try { new vm.Script(m); return true; } catch (e) { return false; } };
  for (let j = i, m = ""; j < Math.min(L.length, i + 400); j++) { m += L[j] + "\n"; if (dene(m)) return m; } throw Error("bildirim sonu bulunamadı: " + ad);
}
export function siteIslev(adlar, ortam = {}, simdiMs = Date.now()) {
  class D extends Date { constructor(...a) { if (a.length) super(...a); else super(simdiMs); } static now() { return simdiMs; } }
  const kay = [...new Set(adlar.map(siteKaynak))].join(""), acik = adlar.map(a => `${JSON.stringify(a)}: ${a}`).join(",");
  return vm.runInNewContext(`${kay}\n;({${acik}})`, { console, Math, JSON, Object, Array, String, Number, RegExp, Map, Set, ...ortam, Date: D });
}
