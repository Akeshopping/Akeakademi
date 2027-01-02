// Sitedeki hazır kart desteleri (index.html DECKS) → mobile/lib/veri/kart_desteleri.dart. Kullanım: node mobile/tool/kart_uret.mjs
// Kart metni burada YAZILMAZ; tek kaynak sitedir. Eşitliği ve kimlik sırasını tests/kart-ortak.test.mjs denetler.
import fs from "node:fs"; import { siteIslev } from "../../tests/yardim/site-islev.mjs";
export const siteDesteleri = () => JSON.parse(JSON.stringify(siteIslev(["ESERLER", "OLAYLAR_TYT", "OLAYLAR_AYT", "KELIMELER", "DECKS"]).DECKS.map(d => ({ id: d.id, ad: d.n, kartlar: d.cards }))));
const m = s => "'" + s.replace(/[\\'$]/g, "\\$&") + "'";
export const dartYaz = d => `// ÜRETİLMİŞ DOSYA: elle değiştirme. node mobile/tool/kart_uret.mjs (kaynak: sitedeki DECKS)
const List<(String id, String ad, List<(String, String)> kartlar)> kHamDesteler = [
${d.map(x => `  (${m(x.id)}, ${m(x.ad)}, [\n${x.kartlar.map(k => `    (${m(k[0])}, ${m(k[1])}),`).join("\n")}\n  ]),`).join("\n")}
];
`;
if (process.argv[1] && import.meta.url.endsWith("/" + process.argv[1].split("/").pop())) fs.writeFileSync(new URL("../lib/veri/kart_desteleri.dart", import.meta.url), dartYaz(siteDesteleri()));
