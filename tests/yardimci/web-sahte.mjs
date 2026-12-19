// Tarayıcı testleri için ortak yardımcı: gerçek sunucu havuzunu taklit eder.
//  - /api/sorular → fabrika (statik) soruları CEVAPSIZ (gerçek uç da böyle verir; sayfa paketinde ve /sorular/*.json'da artık web'den sunulan cevap yoktur)
//  - test.anahtarEnjekte(page): YALNIZ cevap anahtarı konusunda olmayan testler için (kuyruk, karantina, mizanpaj vb.) soru nesnelerine doğru cevabı ekler;
//    böylece sayfa eski doğrudan yolu kullanır. Sunucu anahtarı akışının kendisi tests/web-anahtar-tarayici.mjs ile (enjeksiyon OLMADAN) sınanır.
import fs from "node:fs"; import path from "node:path"; import { fileURLToPath } from "node:url";
import { bankaCikar } from "../../fabrika/web-banka-uret.mjs";
const KOK = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
export const gomulu = bankaCikar();                     // cevaplı kaynak (yalnız depoda)
export function fabrikaSorulari() {                      // sorular/*.json (cevaplı; depoda)
  const dizin = path.join(KOK, "sorular"), kimlik = new Set(gomulu.map(q => q.id)), cikti = [];
  for (const f of fs.readdirSync(dizin).filter(x => x.endsWith(".json")).sort()) {
    let d; try { d = JSON.parse(fs.readFileSync(path.join(dizin, f), "utf8")); } catch (e) { continue; }
    for (const q of Array.isArray(d) ? d : []) if (q && typeof q.id === "string" && Number.isInteger(q.a) && !kimlik.has(q.id)) { kimlik.add(q.id); cikti.push(q); }
  }
  return cikti;
}
export const tumSorular = () => gomulu.concat(fabrikaSorulari());
export const anahtarHaritasi = () => Object.fromEntries(tumSorular().map(q => [q.id, { a: q.a, x: q.x }]));
const cevapsiz = q => { const o = {}; for (const k of Object.keys(q)) if (k !== "a" && k !== "x") o[k] = q[k]; return o; };
export async function sahteSorular(page, { ek = [] } = {}) {
  const liste = fabrikaSorulari().map(cevapsiz).concat(ek.map(cevapsiz));
  await page.route("**/api/sorular", r => r.fulfill({ status: 200, contentType: "application/json", body: JSON.stringify({ sorular: liste }) }));
}
export async function anahtarEnjekte(page, { fabrika = true } = {}) {
  const K = anahtarHaritasi(), F = fabrika ? fabrikaSorulari() : [];
  await page.addInitScript(([K, F]) => {
    window.__TESTKEY = K; window.__FAB = F;
    setInterval(() => {
      try {
        if (window.__FAB.length && typeof KONU_ESLE !== "undefined" && typeof BANK !== "undefined" && !window.__FABOK) {   /* sunucu havuzunun fabrika bölümü (hesapsız testlerde /api/sorular çağrılmaz) */
          window.__FABOK = true; const id = new Set(BANK.map(q => q.id));
          window.__FAB.forEach(q => { if (!id.has(q.id)) { const c = Object.assign({}, q); delete c.a; delete c.x; try { c.t = KONU_ESLE(c.s, c.t); } catch (e) { } BANK.push(c); } });
          if (typeof render === "function") render();
        }
        [].concat(BANK, typeof EKQ !== "undefined" ? EKQ : []).forEach(q => { const k = window.__TESTKEY[q.id]; if (k && q.a === undefined) { q.a = k.a; q.x = k.x; } });
      } catch (e) { }
    }, 50);
  }, [K, F]);
}
