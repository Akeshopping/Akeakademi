// Tarayıcı testleri için: sunucunun "tüm gömülü sorular eğitmen onaylı" dediği durumu taklit eder (ake.izinli önbelleği).
// Üretim kuralı (index.html "Eğitmen onayı kapısı"): izinli liste yoksa HİÇBİR gömülü soru gösterilmez; bu kapıyı özellikle sınayan test
// (tests/web-onay-kapisi.mjs) bu dosyayı KULLANMAZ. Kullanım: node --import ./tests/yardim/izinli-onyukle.mjs tests/<test>.mjs
import { createRequire } from "node:module";
import { bankaCikar } from "../../fabrika/web-banka-uret.mjs";
const pw = createRequire(process.cwd() + "/")("playwright");
import { readFileSync, readdirSync } from "node:fs";
const statik = readdirSync("sorular").filter(f => f.endsWith(".json") && f !== "liste.json").flatMap(f => { try { const j = JSON.parse(readFileSync("sorular/" + f, "utf8")); return (Array.isArray(j) ? j : j.sorular || []).map(q => q.id); } catch (e) { return []; } });
const kimlikler = JSON.stringify([...new Set([...bankaCikar().map(q => q.id), ...statik])]);   /* gömülü + statik fabrika dosyaları: "hepsi onaylı" varsayımı (yalnız test) */
const betik = k => { try { if (!localStorage.getItem("ake.izinli")) localStorage.setItem("ake.izinli", k); } catch (e) { } };
const ek = async c => { await c.addInitScript(betik, kimlikler); return c; };
const launch = pw.chromium.launch.bind(pw.chromium);
pw.chromium.launch = async (...a) => {
  const b = await launch(...a), nc = b.newContext.bind(b), np = b.newPage.bind(b);
  b.newContext = async (...x) => ek(await nc(...x));
  b.newPage = async (...x) => { const p = await np(...x); await ek(p.context()); return p; };
  return b;
};
