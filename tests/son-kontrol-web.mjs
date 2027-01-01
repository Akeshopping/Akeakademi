// Eşik 2.1 son kontrol: başlık/soru eşleşmesi, oturumun yenilemede sürmesi, plan kaydı, odak sayacı, alt menü örtmesi, boş hesapta yanıltıcı sayı.
import { sayfaAc, sonuc, t } from "./yardimci/sayfa.mjs";
const bekle = (p, ms = 250) => p.waitForTimeout(ms), git = async (p, h, ms) => { await p.evaluate(h => { location.hash = "#" + h; }, h); await bekle(p, ms); };
const kaydir = p => p.evaluate(() => { scrollTo(0, document.documentElement.scrollHeight); });

/* 1 · Test başlığındaki konu ile gelen soruların dersi ve konusu aynı mı (tüm konular ve karışık ders testleri) */
{ const { p, c } = await sayfaAc({ kim: "premium" });
  const r = await p.evaluate(() => { const kotu = []; let n = 0; const ders = q => (findQ(q.id) || q).s || q.s, konu = q => q.t || (findQ(q.id) || q).t;
    for (const s of Object.keys(SUBJ)) { for (const k of topicsOf(s)) { RUN = null; ACT.topicStart({ s, t: k.t }); if (!RUN) continue; n++; if (!RUN.title.includes(k.t) || RUN.qs.some(q => ders(q) !== s || konu(q) !== k.t)) kotu.push(s + "|" + k.t + " → " + RUN.title); }
      RUN = null; OZ_ACT.dersKarisik({ s }); if (RUN) { n++; if (!RUN.title.includes(SUBJ[s].n) || RUN.qs.some(q => ders(q) !== s)) kotu.push(s + " karışık → " + RUN.title); } }
    RUN = null; saveRun(); return { n, kotu }; });
  t(`başlık ile soru konusu eşleşir (${r.n} test)`, r.n > 320 /* canlı havuzda sorusu olan konular; üretilmiş sorular kapalı */ && !r.kotu.length, r.kotu.slice(0, 5)); await c.close(); }

/* 2 · Oturum: yenilemede aynı sorular, cevaplar ve yer; denemede süre gerçek saatle azalır */
for (const mod of ["study", "exam"]) {
  const { p, c, hata } = await sayfaAc({ kim: "premium" });
  await p.evaluate(mod => { const qs = allQ().filter(q => q.a !== undefined).slice(0, 6); startRun({ kind: mod === "exam" ? "exam" : "practice", type: mod === "exam" ? "TYT" : undefined, title: "Kontrol", mode: mod, qs, dur: mod === "exam" ? 10 : 0, force: true }); }, mod); await bekle(p);
  if (await p.evaluate(() => !RUN)) { t(`${mod}: oturum açıldı`, false, "RUN yok"); await c.close(); continue; }
  for (let i = 0; i < 2; i++) { await p.locator('.run [data-a="pick"]').nth(i).click(); await bekle(p, 80); if (mod === "study") { await p.locator('.run [data-a="answer"]').locator("visible=true").first().click(); await bekle(p, 80); } await p.locator('.run [data-a="next"]').locator("visible=true").first().click(); await bekle(p, 80); }
  const al = () => p.evaluate(() => ({ id: RUN.id, qs: RUN.qs.map(q => q.id).join(), ans: JSON.stringify(RUN.ans), cur: RUN.cur, start: RUN.start, perm: JSON.stringify(RUN.perm) })), a = await al();
  const sure = async () => { const m = (await p.locator("#timer").innerText()).match(/(\d+):(\d\d)/); return m ? +m[1] * 60 + +m[2] : null; }, s1 = await sure();
  await p.reload(); await bekle(p, 1600); if (!(await p.locator(".run").count())) { await git(p, "bugun"); await p.locator('[data-a="resume"]').locator("visible=true").first().click(); await bekle(p); }
  const b = await al(), s2 = await sure();
  t(`${mod}: yenilemeden sonra aynı oturum, cevap, yer ve şık sırası`, JSON.stringify(a) === JSON.stringify(b) && b.cur === 2, [a, b]);
  t(`${mod}: süre sıfırlanmaz, gerçek saatle ilerler`, mod === "exam" ? s2 < s1 && s1 - s2 < 12 : s2 > s1 && s2 - s1 < 12, [s1, s2]);
  t(`${mod}: sayfa hatası yok`, !hata.length, hata); await c.close(); }

/* 3 · Plan görevi ve odak sayacı: sayfa değişimi ve yenileme */
{ const { p, c, hata } = await sayfaAc({ yol: "#plan" });
  await p.evaluate(() => { S.profile.ok = true; S.plan.tasks = []; render(); }); await p.locator('#main [data-a="planEkle"], #main [data-a="planIlkGorev"]').locator("visible=true").first().click(); await bekle(p);
  const f = p.locator('form[data-s="addTask"]'); await f.locator('input[name="text"]').fill("Üslü sayılar √ x²"); await f.locator('input[name="min"]').fill("45"); await f.locator("button[type=submit], button:not([type])").first().click(); await bekle(p, 300);
  const g = await p.evaluate(() => JSON.stringify(S.plan.tasks)); await bekle(p, 6500); await p.reload(); await bekle(p, 1500);
  t("plan görevi yenilemeden sonra aynı", await p.evaluate(() => JSON.stringify(S.plan.tasks)) === g && /Üslü sayılar √ x²/.test(await p.locator("#main").innerText()), g);
  await p.locator('[data-a="pomoBasla"]').locator("visible=true").first().click(); await bekle(p, 1200); const son = await p.evaluate(() => POMO.end), kalan = () => p.evaluate(() => pomoKalan());
  for (const h of ["bugun", "gelisim", "studyo", "odak", "plan", "odak"]) await git(p, h, 200);
  const k1 = await kalan(), yazi = await p.locator("#pomoClock").innerText(); t("odak sayacı altı sayfa değişiminde bozulmaz", await p.evaluate(s => POMO.run && POMO.end === s, son) && Math.abs(k1 - (+yazi.split(":")[0] * 60 + +yazi.split(":")[1])) <= 1, [k1, yazi]);
  await p.reload(); await bekle(p, 1500); const k2 = await kalan(); t("odak sayacı yenilemede sürer", await p.evaluate(s => POMO.run && POMO.end === s, son) && k2 < k1, [k1, k2]); t("plan ve odak: sayfa hatası yok", !hata.length, hata); await c.close(); }

/* 4 · Alt menü ve yapışık çubuklar son öğeyi örtmez */
for (const [w, h] of [[320, 640], [390, 844], [820, 1180]]) { const { p, c } = await sayfaAc({ kim: "premium", w, h, dokunma: true }); const kotu = [];
  for (const r of ["bugun", "studyo", "deneme", "ogretmen", "plan", "gelisim", "ayarlar", "yanlislar", "kartlar", "premium", "hesap", "lig", "sss"]) { await git(p, r, 260); await kaydir(p); await bekle(p, 120);
    const x = await p.evaluate(() => { const e = [...document.querySelectorAll("#main a, #main button, #main input, footer a")].filter(e => e.offsetParent && !e.closest(".tabbar") && getComputedStyle(e).position !== "fixed" && !e.closest(".composer,.sc3-yap")).pop(), b = document.querySelector(".tabbar"); if (!e || !b || !b.offsetParent && getComputedStyle(b).display === "none") return null; const r = e.getBoundingClientRect(), q = b.getBoundingClientRect(); return r.bottom > q.top + 1 ? [e.textContent.trim().slice(0, 30), Math.round(r.bottom - q.top)] : null; });
    if (x) kotu.push([r, ...x]); }
  t(`alt menü son öğeyi örtmez (${w}×${h})`, !kotu.length, kotu); await c.close(); }

/* 5 · Boş hesap: hiçbir ekranda uydurma ya da bozuk sayı yok */
{ const { p, c, hata } = await sayfaAc({ kim: "ucretsiz" }); const kotu = [];
  await p.evaluate(() => { S.profile.ok = true; S.topic = {}; S.daily = {}; S.exams = []; S.mistakes = {}; S.plan.tasks = []; render(); });
  for (const r of ["bugun", "gelisim", "plan", "deneme", "studyo", "yanlislar", "kartlar", "lig", "hesap", "tanitim"]) { await git(p, r, 300); const m = await p.locator("#app").innerText(); const x = m.match(/NaN|undefined|Infinity|null|%0(?!\d)|\b0 net|doğruluk\s*%0/); if (x) kotu.push([r, x[0], m.slice(Math.max(0, x.index - 40), x.index + 40).replace(/\n/g, " ")]); }
  t("boş hesapta NaN, %0 doğruluk ya da 0 net yok", !kotu.length, kotu); t("boş hesap: sayfa hatası yok", !hata.length, hata); await c.close(); }
sonuc();
