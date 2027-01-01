// Yeni cihazda günün konuları: hesabın kaydı gelmeden seçilen konular kalıcı olmaz; kayıt gelince öğrencinin alanına ve çalışmasına göre seçilir, sonra gün boyu değişmez.
// Sahte sunucu, sentetik hesap; dış bağlantı açılmaz.
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { chromium } from "playwright";
const html = readFileSync(process.env.INDEX_YOLU || "index.html", "utf8"), b = await chromium.launch(process.env.CHROME_YOLU ? { executablePath: process.env.CHROME_YOLU } : {}), hata = [];
/* Hizmet işçisi kapalı ve yakalama bağlam düzeyinde: yoksa GitHub'da tarayıcı akeakademi.com'un kendi sw.js dosyasını indirip sonraki sayfayı canlı siteden açıyordu (koşu 163562664826) */
const yeni = () => b.newContext({ serviceWorkers: "block" });
const profil = alan => ({ _u: 1, profile: { name: "Örnek", alan, gunluk: 40, ok: true } });
const ekSoru = ["Aaa", "Bbb", "Ccc"].map((t, i) => ({ id: "ok-tst-" + i, s: "turkce", t, d: 1, q: "Sentetik soru " + i + "?", o: ["a", "b", "c", "d", "e"] }));
async function ac(c, alan, id = "k1", gec = false) {
  const p = await c.newPage(), kapi = {}; p.on("pageerror", e => hata.push(String(e))); kapi.veri = new Promise(o => { kapi.ac = o; }); kapi.soru = new Promise(o => { kapi.soruAc = o; }); if (!gec) kapi.soruAc();
  await p.addInitScript(() => { for (const k of ["ake.intro", "ake.intro3d"]) try { localStorage.setItem(k, "1"); } catch (e) { } });
  if (c.yakalayan) await c.unroute("**/*", c.yakalayan); await c.route("**/*", c.yakalayan = async r => { const y = new URL(r.request().url()).pathname; if (y === "/") return r.fulfill({ contentType: "text/html; charset=utf-8", body: html }); if (y === "/ayar.js") return r.fulfill({ contentType: "text/javascript", body: readFileSync("ayar.js", "utf8") });
    if (y === "/api/hesap/ben") return alan !== null ? r.fulfill({ json: { kullanici: { id, eposta: "y@ornek.test", ad: "Y" }, paket: null } }) : r.fulfill({ status: 401, json: {} });
    if (y === "/api/hesap/veri") { await kapi.veri; return r.fulfill({ json: { alanlar: { profile: profil(alan) } } }); }
    if (y.startsWith("/api/hesap/veri/")) return r.fulfill({ json: { ok: true } });
    if (y === "/api/sorular") { await kapi.soru; return r.fulfill({ json: { sorular: gec ? ekSoru : [], kapali: ["canli", "lig"] } }); }
    return y.startsWith("/api/") ? r.fulfill({ status: 404, json: {} }) : r.abort(); });
  await p.goto("https://akeakademi.com/#ana"); await p.waitForSelector(".view"); await p.waitForTimeout(500); return { p, kapi };
}
const oku = p => p.evaluate(() => JSON.parse(localStorage.getItem("ake.gp") || "null")), cizilen = p => p.evaluate(() => gunlukProgram().filter(x => x.a === "topicStart" || x.t).map(x => x.t + "|" + (x.s || "")).join("\n"));
const beklenen = p => p.evaluate(() => { const eski = localStorage.getItem("ake.gp"); localStorage.removeItem("ake.gp"); gunlukProgram(); const y = JSON.parse(localStorage.getItem("ake.gp")).w; localStorage.setItem("ake.gp", eski); return y; });
const hesapSecimi = (p, id) => p.waitForFunction(h => (JSON.parse(localStorage.getItem("ake.gp") || "{}")).h === h, id, { timeout: 15000 }).catch(() => {});   // süre dolarsa aşağıdaki karşılaştırma kalır
/* 1. DIL öğrencisi yeni cihazda: kayıt geç gelir */
{ const c = await yeni(), { p, kapi } = await ac(c, "DIL"), once = await oku(p); kapi.ac(); await p.waitForFunction(() => S.profile.alan === "DIL" && cloud.state === "cloud"); await hesapSecimi(p, "k1");
  const sonra = await oku(p), dogru = await beklenen(p); assert.deepEqual(sonra.w, dogru, "kayıt gelince konular öğrencinin alanına göre: " + JSON.stringify([once && once.w, sonra.w, dogru]));
  /* 2. Aynı gün yeniden açılış: konular değişmez, kayıt gelmeden de aynısı görünür */
  await p.close(); const { p: q, kapi: k } = await ac(c, "DIL"); assert.deepEqual((await oku(q)).w, sonra.w); k.ac(); await q.waitForFunction(() => cloud.state === "cloud"); await q.waitForTimeout(400); assert.deepEqual((await oku(q)).w, sonra.w, "gün içinde konular sabit"); await c.close(); }
/* 3. Aynı bilgisayarda başka hesap: öncekinin konuları kalmaz */
{ const c = await yeni(), { p, kapi } = await ac(c, "SAY", "k1"); kapi.ac(); await p.waitForFunction(() => cloud.state === "cloud"); await hesapSecimi(p, "k1"); const h1 = (await oku(p)).h; await p.evaluate(() => { const g = localStorage.getItem("ake.gp"); localStorage.clear(); localStorage.setItem("ake.gp", g); }); await p.close();
  const { p: q, kapi: k } = await ac(c, "DIL", "k2"); k.ac(); await q.waitForFunction(() => S.profile.alan === "DIL" && cloud.state === "cloud"); await hesapSecimi(q, "k2"); const g = await oku(q); assert.notEqual(g.h, h1); assert.deepEqual(g.w, await beklenen(q)); await c.close(); }
/* 5. Soru listesi hesaptan sonra gelir: seçim konu listesi tamamlanınca kesinleşir (uygulama bütün havuzla seçer, ikisi aynı olmalı) */
{ const c = await yeni(), { p, kapi } = await ac(c, "", "k3", true); kapi.ac(); await p.waitForFunction(() => cloud.state === "cloud"); await p.waitForTimeout(400); assert.equal(await oku(p), null, "liste gelmeden kesinleşmez (geçici seçim saklanmaz)");
  kapi.soruAc(); await p.waitForFunction(() => EKQ.length === 3); await hesapSecimi(p, "k3"); const g = await oku(p); assert.equal(g.h, "k3"); assert.deepEqual(g.w, await beklenen(p)); await c.close(); }
/* 6. Liste hesaptan sonra gelir ve cihazdakiyle aynıdır (değişen soru yok): seçim yine kesinleşir. CI'da görüldü: o durumda sayfa yeniden çizilmiyordu */
{ const c = await yeni(); let { p, kapi } = await ac(c, "SAY", "k1", true); kapi.ac(); kapi.soruAc(); await hesapSecimi(p, "k1"); await p.waitForFunction(() => EKQ.length === 3); await p.evaluate(() => { const g = JSON.parse(localStorage.getItem("ake.gp")); g.h = null; localStorage.setItem("ake.gp", JSON.stringify(g)); }); await p.close();
  ({ p, kapi } = await ac(c, "SAY", "k1", true)); kapi.ac(); await p.waitForFunction(() => cloud.state === "cloud"); await p.waitForTimeout(400); kapi.soruAc(); await hesapSecimi(p, "k1"); assert.equal((await oku(p)).h, "k1", "liste aynı olsa da kesinleşir"); await c.close(); }
/* 4. Girişsiz öğrenci: seçim eskisi gibi hemen yapılır ve sabittir */
{ const c = await yeni(), { p } = await ac(c, null), g = await oku(p); assert.equal(g.w.length, 2); await p.evaluate(() => gunlukProgram()); assert.deepEqual((await oku(p)).w, g.w); await c.close(); }
assert.deepEqual(hata, []); await b.close(); console.log("gunluk-konu-web: GEÇTİ");
