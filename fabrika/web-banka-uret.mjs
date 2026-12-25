// AKE Akademi · web sayfa paketindeki GÖMÜLÜ SORU BANKASINI (cevapsız) üretir.
// Kaynak (cevaplı, yalnız depoda; web'den sunulmaz): fabrika/kaynak/gomulu-banka.js  → BANK = 728 soru {id,s,t,d,p?,q,o,a,x,fix?,os?}
// Çıktı: index.html içindeki WEB_BANKA işaretleri arasına `const BANK = [...]` (CEVAPSIZ: a ve x YOK). Doğru cevap ve çözüm sayfa paketinde bulunmaz;
// web bunları sunucudan alır (pratikte cevaptan sonra, denemede bitişten sonra).
// Çalıştırma:  node fabrika/web-banka-uret.mjs           → index.html'i günceller
//              node fabrika/web-banka-uret.mjs --denetle → index.html güncel ve cevapsız mı (CI/test; değişiklik yapmaz, uyuşmazlıkta çıkış 1)
import fs from "node:fs";
import path from "node:path";
import vm from "node:vm";
import { fileURLToPath } from "node:url";

const KOK = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const KAYNAK = path.join(KOK, "fabrika/kaynak/gomulu-banka.js"), HTML = path.join(KOK, "index.html");
import { karisabilir } from "../lib/sik-sira.js";
export const BASLA = "/* WEB_BANKA_BASLA (fabrika/web-banka-uret.mjs üretir; elle düzenleme) */", BITIS = "/* WEB_BANKA_BITIS */";
const CEVAP_ANAHTARLARI = ["a", "x"];

/* kaynak betik, tarayıcıya bağımlı olmayan saf kodtur (Math.random yalnız belirli sıralamalar için ve çıktı belirleyicidir; 3 koşuda aynı özet doğrulandı) */
export function bankaCikar(kaynakYolu = KAYNAK) {
  const baglam = { Math, JSON, console: { log() { }, warn() { }, error() { } } };
  vm.createContext(baglam);
  vm.runInContext(fs.readFileSync(kaynakYolu, "utf8") + "\n;globalThis.__BANK = BANK;", baglam, { timeout: 60000 });
  return baglam.__BANK.map(q => JSON.parse(JSON.stringify(q)));
}
export function cevapsizYap(liste) {
  return liste.map(q => { const o = {}; for (const k of Object.keys(q)) if (!CEVAP_ANAHTARLARI.includes(k)) o[k] = q[k]; if (karisabilir(q)) o.ks = 1; return o; });   // ks: şıkları karışabilir (lib/sik-sira.js); cevap hakkında bilgi vermez
}
export function blokUret(liste) {
  const govde = JSON.stringify(cevapsizYap(liste)).replace(/<\/(script)/gi, "<\\/$1").replace(/\u2028/g, "\\u2028").replace(/\u2029/g, "\\u2029");
  return `${BASLA}\nconst BANK = ${govde};\n${BITIS}`;
}
export function htmlGuncelle(html, blok) {
  const i = html.indexOf(BASLA), j = html.indexOf(BITIS);
  if (i < 0 || j < i) throw new Error("index.html içinde WEB_BANKA işaretleri yok");
  return html.slice(0, i) + blok + html.slice(j + BITIS.length);
}
if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const liste = bankaCikar(), blok = blokUret(liste), html = fs.readFileSync(HTML, "utf8"), yeni = htmlGuncelle(html, blok);
  if (process.argv.includes("--denetle")) {
    if (yeni !== html) { console.error("index.html gömülü bankası güncel değil: node fabrika/web-banka-uret.mjs"); process.exit(1); }
    const ham = html.slice(html.indexOf(BASLA), html.indexOf(BITIS));
    if (/"(a|x)"\s*:/.test(ham)) { console.error("gömülü bankada cevap anahtarı (a/x) var"); process.exit(1); }
    console.log(`TAMAM: ${liste.length} soru, cevapsız, index.html güncel`);
  } else { fs.writeFileSync(HTML, yeni); console.log(`index.html güncellendi: ${liste.length} soru (cevapsız), blok ${blok.length} bayt`); }
}
