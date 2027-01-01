// Yasal metinlerin tarihini tek komutla yayın gününe alır: node fabrika/yasal-tarih.mjs "2 Ocak 2027"
// ayar.js (KVKK, çerez, kullanım koşulları), /gizlilik/, /hesap-silme/ ve sitemap.xml birlikte değişir; tests/yasal-sayfalar.test.mjs hepsinin aynı olduğunu denetler.
import { readFileSync, writeFileSync } from "node:fs";
const AY = ["Ocak", "Şubat", "Mart", "Nisan", "Mayıs", "Haziran", "Temmuz", "Ağustos", "Eylül", "Ekim", "Kasım", "Aralık"];
const t = process.argv[2] || "", m = /^([1-9]|[12]\d|3[01]) (\S+) (20\d\d)$/.exec(t), ay = m ? AY.indexOf(m[2]) + 1 : 0;
if (!ay) { console.error('Kullanım: node fabrika/yasal-tarih.mjs "2 Ocak 2027"'); process.exit(1); }
const iso = `${m[3]}-${String(ay).padStart(2, "0")}-${m[1].padStart(2, "0")}`, K = new URL("../", import.meta.url);
const yaz = (y, f) => { const u = new URL(y, K), e = readFileSync(u, "utf8"), n = f(e); if (!n) throw new Error(y + ": tarih yeri bulunamadı"); writeFileSync(u, n); console.log(y, t); };
const koy = (re, yeni) => s => re.test(s) ? s.replace(re, yeni) : null;
yaz("ayar.js", koy(/(guncellemeKisisel: ")[^"]*(")/, `$1${t}$2`));
for (const y of ["gizlilik/index.html", "hesap-silme/index.html"]) yaz(y, koy(/(<span data-yasal-tarih>)[^<]*(<\/span>)/, `$1${t}$2`));
yaz("sitemap.xml", s => s.replace(/(\/(?:gizlilik|hesap-silme)\/<\/loc><lastmod>)[^<]*/g, `$1${iso}`));
