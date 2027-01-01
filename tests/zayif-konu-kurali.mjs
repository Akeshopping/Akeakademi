// Zayıf konu kuralı: en az 5 soru VE %70 altı (web). Sınır değerleri gerçek sayfada, gerçek fonksiyonla.
import { sayfaAc, sonuc, t } from "./yardimci/sayfa.mjs";
const { p, kapat } = await sayfaAc();
const w = await p.evaluate(() => { S.topic = { "mat|Problemler": [2, 2, 0], "mat|Üslü sayılar": [3, 2, 0], "turkce|Paragraf": [7, 3, 0], "turkce|Noktalama": [69, 31, 0], "fizik|Elektrik": [0, 3, 2], "yok|X": [0, 9, 0] }; return weakTopics(9).map(x => x.t + ":" + x.n + ":" + x.acc); });
t("4 soruluk konu zayıf sayılmaz", !w.some(x => x.startsWith("Problemler")));
t("5 soru %60 zayıf sayılır", w.includes("Üslü sayılar:5:60"), w);
t("tam %70 zayıf sayılmaz", !w.some(x => x.startsWith("Paragraf")), w);
t("%69 zayıf sayılır", w.includes("Noktalama:100:69"), w);
t("boş bırakılanlar soru sayısına girer; en düşük doğruluk başta", w[0] === "Elektrik:5:0", w);
await p.evaluate(() => { S.topic = { "turkce|Paragraf": [9, 1, 0] }; S.profile.ok = true; location.hash = "#gelisim"; render(); }); await p.waitForTimeout(150); await p.evaluate(() => { location.hash = "#bugun"; }); await p.waitForTimeout(250);
t("zayıf konu yoksa bunu söyler, uydurmaz", /Zayıf görünen konun yok/.test(await p.locator("#main").innerText()) && /en az 5 soru/.test(await p.locator("#main").textContent()));
await kapat(); sonuc();
