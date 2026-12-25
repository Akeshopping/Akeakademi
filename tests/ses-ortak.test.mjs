// Sesli okuma metni · site tarafı (ortak örnekler). Uygulama tarafı: mobile/test/sesli_okuma_test.dart. AKE_ORNEK_YAZ=1 sonuçları sitenin bugünkü çıktısından yazar.
import test from "node:test"; import assert from "node:assert/strict"; import fs from "node:fs"; import { siteIslev } from "./yardim/site-islev.mjs";
const Y = new URL("./ortak/ses.json", import.meta.url), O = JSON.parse(fs.readFileSync(Y, "utf8")), f = siteIslev(["LET", "plainQ", "sesMetin", "soruMetni"]);
const metin = O.metin.map(f.sesMetin), soru = O.soru.map(q => f.sesMetin(f.soruMetni(q, q.sira)));
if (process.env.AKE_ORNEK_YAZ === "1") fs.writeFileSync(Y, JSON.stringify({ ...O, metinSonuc: metin, soruSonuc: soru }, null, 2) + "\n");
else test("site, ortak örneklerle aynı metni üretir", () => { assert.deepEqual(metin, O.metinSonuc); assert.deepEqual(soru, O.soruSonuc); });
