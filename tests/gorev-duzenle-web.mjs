// Plan · görev düzenleme (web): aynı görev yerinde güncellenir; kimlik, sıra ve tamam durumu korunur; vazgeç/sil/geri al/taslak güvenli.
import { sayfaAc, sonuc, t } from "./yardimci/sayfa.mjs";
const { p, kapat, hata } = await sayfaAc({ yol: "#plan" });
await p.evaluate(() => { S.profile.ok = true; const ti = todayIdx(); S.plan.tasks = [["a", "Problemler", "mat", 25, true, ti], ["b", "Paragraf okuma", "turkce", 25, false, ti], ["c", "Asitler", "kimya", 40, false, (ti + 1) % 7]].map(([id, text, s, min, done, day]) => ({ id, text, s, min, done, day })); render(); });
const G = id => p.evaluate(id => S.plan.tasks.find(x => x.id === id), id), ac = id => p.locator(`[data-a="taskEdit"][data-id="${id}"]`).locator("visible=true").first().click(), f = p.locator('form[data-s="editTask"]');
await ac("b"); t("form dolu açılır, odak görev adında", (await f.locator('[name="text"]').inputValue()) === "Paragraf okuma" && (await f.locator('[name="s"]').inputValue()) === "turkce" && (await f.locator('[name="min"]').inputValue()) === "25" && await p.evaluate(() => document.activeElement.name === "text"));
await f.locator('[name="text"]').fill("Yarım yazı"); await p.evaluate(() => render());
t("arka plan çizimi yazılanı silmez", (await f.locator('[name="text"]').inputValue()) === "Yarım yazı");
await f.locator('[data-a="taskEditIptal"]').click(); t("Vazgeç hiçbir şey değiştirmez", (await G("b")).text === "Paragraf okuma" && !(await f.count()));
const yeniGun = await p.evaluate(() => (todayIdx() + 2) % 7);
await ac("a"); await f.locator('[name="text"]').fill("  <b>Limit</b> 15 soru  "); await f.locator('[name="min"]').fill("50"); await f.locator('[name="s"]').selectOption("amat"); await f.locator('[name="day"]').selectOption(String(yeniGun)); await f.locator("button[type=submit]").click(); await p.waitForTimeout(150);
const a = await G("a"); t("dört alan güncellendi; tamam durumu ve sıra korundu", a.text === "<b>Limit</b> 15 soru" && a.min === 50 && a.s === "amat" && a.day === yeniGun && a.done === true && await p.evaluate(() => S.plan.tasks.map(x => x.id).join("") === "abc"), a);
t("metin HTML olarak çalışmaz", !(await p.locator(".week .tt b").count()));
t("yerel kayda yazıldı", await p.waitForFunction(() => (localStorage.getItem("ake.state") || "").includes("Limit</b> 15 soru"), null, { timeout: 12000 }).then(() => true, () => false));
await ac("c"); await f.locator('[name="text"]').fill("   "); await f.locator("button[type=submit]").click(); await p.waitForTimeout(100); t("boş ad kaydedilmez", (await G("c")).text === "Asitler");
await f.locator('[name="min"]').fill("9999"); await f.locator('[name="text"]').fill("Asitler"); await p.evaluate(() => document.querySelector("#gorevForm").requestSubmit && (document.querySelector('#gorevForm [name="min"]').max = "99999")); await f.locator("button[type=submit]").click(); await p.waitForTimeout(100); t("süre 600 dakikayla sınırlı", (await G("c")).min === 600);
await ac("c"); await f.locator('[data-a="taskEditSil"]').click(); await p.waitForTimeout(150); t("Sil siler", !(await G("c"))); await p.locator('[data-a="taskUndo"]').first().click(); await p.waitForTimeout(150); t("Geri al aynı göreve döner", (await G("c")).min === 600);
await ac("b"); await p.evaluate(() => { S.plan.tasks = S.plan.tasks.filter(x => x.id !== "b"); }); await f.locator("button[type=submit]").click(); await p.waitForTimeout(150); t("başka cihazda silinen görev geri yazılmaz", (await p.evaluate(() => S.plan.tasks.length)) === 2);
await p.keyboard.press("Escape"); t("sayfa hatası yok", !hata.length, hata); await kapat(); sonuc();
