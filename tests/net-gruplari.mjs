// Net grafikleri sınav türü VE deneme uzunluğuna göre ayrılır (web): farklı türler/uzunluklar aynı çizgide birleşmez.
import { sayfaAc, sonuc, t } from "./yardimci/sayfa.mjs";
const { p, kapat, hata } = await sayfaAc({ yol: "#bugun" });
const kur = L => p.evaluate(L => { const top = (t, o) => Math.round(EXAMS[t].sec.reduce((a, x) => a + x.p.reduce((b, y) => b + y[1], 0), 0) * o); S.profile.ok = true; S.topic = {}; S.daily = { [dayKey()]: { q: 40, c: 20 } };
  S.exams = L.map(([type, oran, gun, net], i) => { const n = top(type, oran); return { id: "e" + i, kind: "exam", type, title: type, date: Date.now() - gun * 864e5, net, d: Math.ceil(net), y: 4, b: n - Math.ceil(net) - 4, sections: [], qs: [] }; }); render(); }, L);
await kur([["TYT", .25, 21, 17.5], ["TYT", .25, 12, 19.75], ["SAY", .25, 8, 6.75], ["TYT", 1, 5, 71], ["TYT", .25, 3, 22.25]]); await p.waitForTimeout(150);
const g = await p.evaluate(() => netGruplari().map(x => [x.ad, x.L.length]));
t("üç ayrı grup: Mini TYT 3, tam TYT 1, Mini AYT 1", JSON.stringify(g) === JSON.stringify([["Mini TYT", 3], ["TYT", 1], ["Mini AYT Sayısal", 1]]), g);
const m = await p.locator("#main").innerText(), svg = await p.locator("#main .net-cizgi").getAttribute("aria-label");
t("ana sayfa grafiği yalnız Mini TYT", /Mini TYT neti/.test(m) && !/6,75|71/.test(svg) && /17,5.*19,75.*22,25/.test(svg), svg);
t("fark aynı grup içinde: +4,75", /\+4,75 net/.test(m));
await p.evaluate(() => { location.hash = "#gelisim"; }); await p.waitForTimeout(250);
t("Gelişim: varsayılan Mini TYT, üç seçenek", (await p.locator('#gel-net [data-a="netGrup"]').count()) === 3 && /Mini TYT/.test(await p.locator('#gel-net [aria-pressed="true"]').innerText()));
await p.locator('#gel-net [data-a="netGrup"]', { hasText: /^TYT$/ }).click(); await p.waitForTimeout(150);
t("tek denemeli grup: çizgi yok, nedeni yazılı", !(await p.locator("#gel-net .net-cizgi").count()) && /1 deneme, 71 net/.test(await p.locator("#gel-net").innerText()));
t("dönem karşılaştırması aynı uzunlukta: 22,25 ile 19,75", (await p.locator("#main .gel-donem summary").click(), /Son net 22,25 · bir önceki 19,75/.test(await p.locator("#main").innerText())));
await kur([["TYT", .25, 9, 18], ["TYT", 1, 2, 70]]); await p.evaluate(() => { location.hash = "#bugun"; }); await p.waitForTimeout(250);
t("mini ile tam karıştırılmaz: grafik yok", !(await p.locator("#main .net-cizgi").count()));
t("sayfa hatası yok", !hata.length, hata); await kapat(); sonuc();
