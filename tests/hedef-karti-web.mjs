// Ana hedef kartı → sıradaki çalışma: yarım oturum önce ve kayıpsız sürer; yoksa sıradaki konu; kota/yetki yolu atlanmaz.
import { sayfaAc, sonuc, t } from "./yardimci/sayfa.mjs";
const tohum = p => p.evaluate(() => { S.profile.ok = true; S.profile.gunluk = 20; S.topic = { "fizik|Elektrik": [2, 8, 0], "mat|Problemler": [5, 5, 0] }; S.daily = { [dayKey()]: { q: 12, c: 7, tp: {} } }; S.exams = [{ id: "e", kind: "exam", type: "TYT", title: "TYT", date: Date.now(), net: 5, d: 6, y: 4, b: 21 }]; localStorage.removeItem("ake.gp"); render(); });
const ana = p => p.locator('.rota-odak .btn.pri'); let son;
{ const { p, istek, hata, kapat } = await sayfaAc({ kim: "premium" }); son = kapat; await tohum(p);
  t("kart sıradaki konuya götürür (genel karışık test değil)", (await ana(p).getAttribute("data-a")) === "topicStart" && (await ana(p).getAttribute("data-t")) === "Elektrik");
  await ana(p).click(); await p.waitForTimeout(600); const r = await p.evaluate(() => RUN && { t: RUN.title, d: [...new Set(RUN.qs.map(q => q.s + "|" + q.t))] }); t("yalnız o konunun soruları başlar", r && r.d.length === 1 && r.d[0] === "fizik|Elektrik", r);
  await p.locator('[data-a="pick"]').nth(1).click(); const o = await p.evaluate(() => ({ id: RUN.qs.map(q => q.id), ans: RUN.ans.slice() }));
  await p.evaluate(() => { UI.inRun = false; location.hash = "#plan"; }); await p.waitForTimeout(150); await p.reload(); await p.waitForTimeout(1200); await p.evaluate(() => { UI.inRun = false; location.hash = "#bugun"; render(); }); await p.waitForTimeout(200);
  t("yarım oturum önceliklidir", (await ana(p).getAttribute("data-a")) === "resume"); await ana(p).click(); await p.waitForTimeout(200);
  t("aynı sorular ve cevapla sürer", JSON.stringify(await p.evaluate(() => ({ id: RUN.qs.map(q => q.id), ans: RUN.ans.slice() }))) === JSON.stringify(o));
  await p.evaluate(() => { UI.inRun = false; render(); }); await p.locator('.rota-odak [data-a="discardAsk"]').click(); t("silme onay ister", await p.locator('[role="dialog"]').isVisible() && await p.evaluate(() => !!RUN)); await p.locator('[role="dialog"] [data-a="modalClose"]').click();
  await p.evaluate(() => { RUN = null; saveRun(); S.daily[dayKey()].tp = { "fizik|Elektrik": 10, "mat|Problemler": 10 }; S.mistakes = {}; S.cards = {}; localStorage.removeItem("ake.gp"); localStorage.setItem("ake.gp", JSON.stringify({ d: dayKey(), w: [{ s: "fizik", t: "Elektrik" }, { s: "mat", t: "Problemler" }], m0: 0, k0: 0, den: false })); render(); });
  t("konular bitince hedef için karışık test", (await ana(p).getAttribute("data-a")) === "quick");
  await p.evaluate(() => { localStorage.setItem("ake.gp", JSON.stringify({ d: dayKey(), w: [{ s: "fizik", t: "Olmayan konu" }], m0: 0, k0: 0, den: false })); render(); }); t("sorusu olmayan konuya götürmez", (await ana(p).getAttribute("data-a")) === "quick"); t("sayfa hatası yok", !hata.length, hata); }
{ const { p, istek } = await sayfaAc({ kim: "ucretsiz" }); await tohum(p); await ana(p).click(); await p.waitForTimeout(300); t("ücretsiz hesapta kota onayı atlanmaz", /hakkı/.test(await p.locator('[role="dialog"]').innerText()) && !istek.includes("hesap/kota") && await p.evaluate(() => !RUN)); }
{ const { p } = await sayfaAc(); await tohum(p); await ana(p).click(); await p.waitForTimeout(300); t("misafir giriş yapmadan başlatamaz", /giriş yap/i.test(await p.locator('[role="dialog"]').innerText()) && await p.evaluate(() => !RUN)); }
await son(); sonuc();
