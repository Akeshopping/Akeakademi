// Yazarken arka planda yeniden çizim (eşitleme bitti, tema değişti, bildirim çıktı) yapılınca yazılan metin, odak ve imleç kaybolmaz. (24 Aralık'ta tablet cihaz testi buldu: tanışmada ad siliniyordu.)
// Çalıştırma: CHROME_YOLU=... node --import ./tests/yardim/izinli-onyukle.mjs tests/yazi-kaybi-web.mjs
import { sayfaAc, sonuc, t } from "./yardimci/sayfa.mjs";
const yaz = async (p, sec, metin, ciz = "render()") => { await p.locator(sec).locator("visible=true").first().click(); await p.keyboard.type(metin.slice(0, 3)); await p.evaluate(ciz); await p.keyboard.type(metin.slice(3)); await p.evaluate(ciz); return p.evaluate(s => { const e = [...document.querySelectorAll(s)].find(x => x.offsetParent); return [e.value, document.activeElement === e]; }, sec); };
const ayni = (ad, r, metin) => t(ad, r[0] === metin && r[1] === true, r);
let hepsi = [];
{ const { p, c, hata } = await sayfaAc({ kim: "ucretsiz", w: 820, h: 1000 });
  ayni("tanışma: ad", await yaz(p, "#obAd", "Ece Şağlı"), "Ece Şağlı"); await p.locator('[data-a="obAdim"][data-v="1"]').click(); await p.locator('[data-a="obAdim"][data-v="1"]').click(); await p.locator('[data-a="obAdim"][data-v="1"]').click();
  t("tanışma: ad kaydedilir", await p.evaluate(() => S.profile.name) === "Ece Şağlı");
  await p.evaluate(() => { location.hash = "#plan"; }); await p.waitForTimeout(300); await p.locator('#main [data-a="planEkle"], #main [data-a="planIlkGorev"]').locator("visible=true").first().click(); await p.waitForTimeout(400);
  ayni("yeni görev: metin", await yaz(p, 'form[data-s="addTask"] input[name="text"]', "Köklü sayılar √2"), "Köklü sayılar √2"); ayni("yeni görev: süre", await yaz(p, 'form[data-s="addTask"] input[name="min"]', "1450".slice(0, 3) + "", "render()"), "145");
  await p.locator('form[data-s="addTask"] select[name="s"]').selectOption("mat"); await p.locator('form[data-s="addTask"] select[name="day"]').selectOption("5"); await p.evaluate(() => render());
  await p.locator('form[data-s="addTask"] button').last().click(); await p.waitForTimeout(200); const g = await p.evaluate(() => S.plan.tasks); t("yeni görev: bütün alanlar kaydedilir, form boşalır", g.length === 1 && g[0].text === "Köklü sayılar √2" && g[0].min === 145 && g[0].s === "mat" && g[0].day === 5 && await p.evaluate(() => { const e = document.querySelector('form[data-s="addTask"] input[name="text"]'); return !e || e.value === ""; }), g);
  await p.evaluate(() => { location.hash = "#kartlar"; }); await p.waitForTimeout(300); if (await p.locator("#kartOn").count()) { ayni("kart: ön yüz", await yaz(p, "#kartOn", "Sinüs teoremi"), "Sinüs teoremi"); ayni("kart: arka yüz", await yaz(p, "#kartArka", "a/sinA = 2R"), "a/sinA = 2R"); await p.locator('form[data-s="addCard"] button').click(); await p.waitForTimeout(150); t("kart kaydedilir, form boşalır", await p.evaluate(() => S.myCards.length === 1 && S.myCards[0].f === "Sinüs teoremi" && document.getElementById("kartOn").value === "")); } else t("kart formu var", false);
  hepsi.push(...hata); await c.close(); }
{ const { p, c, hata } = await sayfaAc({ yol: "#hesap" });
  ayni("giriş: e-posta", await yaz(p, "#girisEpostaAlan", "ogrenci@ornek.com"), "ogrenci@ornek.com"); await p.evaluate(() => { HESAP.adim = "kod"; render(); });
  ayni("giriş: kod", await yaz(p, "#girisKodAlan", "12345678"), "12345678"); await p.locator('[data-a="girisGeri"]').click(); await p.evaluate(() => { HESAP.adim = "kod"; render(); }); t("giriş: e-posta değişince eski kod kalmaz", await p.inputValue("#girisKodAlan") === "");
  hepsi.push(...hata); await c.close(); }
t("sayfa hatası yok", !hepsi.length, hepsi); sonuc();
