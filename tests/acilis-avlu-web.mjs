// Eşik 2.2 açılışları: dördü de oynar, geçilir, kendiliğinden biter; yavaş ağda sayfayı bekletmez; eski kayıtlı tercihler ve önceki 3B kapı durur.
import { sayfaAc, sonuc, t } from "./yardimci/sayfa.mjs";
const var_ = p => p.evaluate(() => !!document.getElementById("atlIntro")), GORULDU = { "ake.acilis.goruldu": "1", "ake.intro": "1", "ake.intro3d": "1" };
const s = await sayfaAc({ hareket: "no-preference", lsTam: { ...GORULDU, "ake.acilis": "yogunlas", "ake.pal": "lavanta" } }), p = s.p;
t("kayıtlı açılış ve palet tercihi kendiliğinden değişmez", await p.evaluate(() => ERISIM.acilis === "yogunlas" && ERISIM.pal === "lavanta" && LS.get("ake.acilis") === "yogunlas" && LS.get("ake.pal") === "lavanta"));
for (const tur of ["esik", "iz", "yogunlas", "sayfa"]) {
  await p.evaluate(x => { erisimSet("acilis", x); window.__acilisOlcum = null; }, tur); await p.waitForTimeout(150); if (await var_(p)) { await p.keyboard.press("Escape"); await p.waitForTimeout(700); }
  await p.evaluate(() => atlIntro(true)); await p.waitForTimeout(250); t(`${tur}: açılır, geçme düğmesi görünür ve en az 44 px`, await p.evaluate(() => { const b = document.querySelector("#atlIntro button"); if (!b) return false; const r = b.getBoundingClientRect(); return r.height >= 44 && r.right <= innerWidth && r.bottom <= innerHeight; }));
  await p.waitForFunction(() => !document.getElementById("atlIntro"), null, { timeout: 7500 }).catch(() => { }); const o = await p.evaluate(() => window.__acilisOlcum);
  t(`${tur}: sonuna kadar oynar ve kendiliğinden kapanır`, !(await var_(p)) && !!o && o.n > 5, o);
  await p.evaluate(() => atlIntro(true)); await p.waitForTimeout(500); await p.click("#atlIntro button"); await p.waitForTimeout(600); t(`${tur}: "Animasyonu geç" kapatır`, !(await var_(p)));
  await p.evaluate(() => atlIntro(true)); await p.waitForTimeout(300); await p.keyboard.press("Escape"); await p.waitForTimeout(600); t(`${tur}: Escape kapatır`, !(await var_(p)));
}
await p.evaluate(() => { location.hash = "#ayarlar"; }); await p.waitForTimeout(400);
t("Ayarlar: beş açılış, önceki kapı dahil", JSON.stringify(await p.locator('#main [data-k="acilis"]').evaluateAll(e => e.map(x => x.dataset.v))) === '["esik","iz","yogunlas","sayfa","klasik"]');
t("sayfa hatası yok", !s.hata.length, s.hata); await s.c.close();
{ /* yavaş ağ: görseller 6 sn gelmezse açılış 1,8 sn sonra kendini kapatır */
  const y = await sayfaAc({ hareket: "no-preference", lsTam: GORULDU }); await y.c.route(/icons\/avlu\/esik-/, async r => { await new Promise(z => setTimeout(z, 6000)); r.abort().catch(() => { }); });
  await y.p.evaluate(() => { erisimSet("acilis", "esik"); }); await y.p.waitForTimeout(100); await y.p.evaluate(() => { ["ake.acilis.goruldu", "ake.intro", "ake.intro3d"].forEach(k => localStorage.removeItem(k)); window.__atl3d = 0; window.__acilisBas = performance.now(); atlIntro(false); }); t("yavaş ağ: kendiliğinden oynayan açılış denendi", await var_(y.p)); const t0 = Date.now(); await y.p.waitForFunction(() => !document.getElementById("atlIntro"), null, { timeout: 5000 }).catch(() => { }); const g = Date.now() - t0; t("yavaş ağ: sayfa 3 sn'den uzun bekletilmez", !(await var_(y.p)) && g < 3000, g); await y.c.close(); }
{ const r = await sayfaAc({ hareket: "reduce", lsTam: { ...GORULDU, "ake.acilis": "iz" } }); await r.p.evaluate(() => atlIntro(false)); await r.p.waitForTimeout(300); t("hareketi azalt: kendiliğinden oynamaz", !(await var_(r.p))); await r.c.close(); }
sonuc();
