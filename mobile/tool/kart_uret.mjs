// Sitedeki hazır kart desteleri (index.html DECKS) → mobile/assets/kartlar/desteler.json. Kullanım: node mobile/tool/kart_uret.mjs
// Kart metni burada YAZILMAZ; tek kaynak sitedir. Eşitliği ve kimlik sırasını tests/kart-ortak.test.mjs denetler.
import fs from "node:fs"; import { siteIslev } from "../../tests/yardim/site-islev.mjs";
export const siteDesteleri = () => JSON.parse(JSON.stringify(siteIslev(["ESERLER", "OLAYLAR_TYT", "OLAYLAR_AYT", "KELIMELER", "DECKS"]).DECKS.map(d => ({ id: d.id, ad: d.n, ders: d.s, kartlar: d.cards }))));
export const yaz = d => "[\n" + d.map(x => ` {"id": ${JSON.stringify(x.id)}, "ad": ${JSON.stringify(x.ad)}, "ders": ${JSON.stringify(x.ders)}, "kartlar": [\n` + x.kartlar.map(k => "  " + JSON.stringify(k)).join(",\n") + "\n ]}").join(",\n") + "\n]\n";
if (process.argv[1] && import.meta.url.endsWith(process.argv[1].split("/").pop())) fs.writeFileSync(new URL("../assets/kartlar/desteler.json", import.meta.url), yaz(siteDesteleri()));
