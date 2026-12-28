// Canlıdaki 166 sorunun gerçek dağılımıyla: hangi deneme tam kurulur, eksik deneme "deneme" diye başlatılmaz, havuz notu, ertelenen canlı deneme, korunan ilerleme.
// Gerçek index.html + sentetik arka uç; soru metinleri sentetik. TABLO=1 bütün oturum/uzunluk tablosunu yazar.
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { chromium } from "playwright";
const html = readFileSync("index.html", "utf8"), ayar = readFileSync("ayar.js", "utf8"), D = JSON.parse(readFileSync("tests/yayin/canli-dagilim.json", "utf8"));
const SORU = D.satirlar.flatMap(([s, t, d, n], k) => Array.from({ length: n }, (_, i) => ({ id: `c-${k}-${i}`, s, t, d, q: `Sentetik soru ${k}-${i}?`, o: ["a", "b", "c", "d", "e"] })));
assert.equal(SORU.length, D.toplam); assert.equal(D.toplam, 166);
const b = await chromium.launch(process.env.CHROME_YOLU ? { executablePath: process.env.CHROME_YOLU } : {}), hata = [], z = Date.now(), GUN = 864e5;
const HAK = { kalanSoru: 20, kalanDeneme: 1, sinirsiz: false }, eskiQ = { id: "eski-1", s: "mat", t: "Problemler", d: 2, q: "Eski matematik sorusu?", o: ["1", "2", "3", "4", "5"], a: 2, x: "Eski çözüm" };
const ESKI = { profile: { name: "Deneme", alan: "SAY", gunluk: 20, ok: true }, exams: [{ id: "e1", kind: "exam", type: "TYT", title: "TYT denemesi", date: z - 9 * GUN, secs: 900, sections: [], d: 60, y: 20, b: 40, net: 55 }], mistakes: { "eski-1": { q: eskiQ, n: 1, ts: z - 9 * GUN, ok: 0, learned: false, last: 1, dk: "2026-12-01" } }, ans: { "eski-1": [0, 1, 0, z - 9 * GUN, 0] } };
async function ac({ premium, rota = "deneme", sorular = SORU, en = 390, eski = true, canli = [], giris = true }) {
  const c = await b.newContext({ viewport: { width: en, height: 844 } }), p = await c.newPage(), giden = []; p.on("pageerror", e => hata.push(String(e)));
  await p.addInitScript(() => { try { localStorage.setItem("ake.intro", "1"); } catch (e) { } });
  await c.route("**/*", r => { const y = new URL(r.request().url()).pathname, m = r.request().method(); if (y === "/") return r.fulfill({ contentType: "text/html; charset=utf-8", body: html }); if (y === "/ayar.js") return r.fulfill({ contentType: "text/javascript", body: ayar });
    if (y === "/api/hesap/ben") return giris ? r.fulfill({ json: { kullanici: { id: "k1", eposta: "y@ornek.test", ad: "Y" }, paket: premium ? { plan: "premium", bitis: "2030-05-01" } : null, ucretsiz: premium ? null : HAK } }) : r.fulfill({ status: 401, json: {} });
    if (y === "/api/sorular") return r.fulfill({ json: { izinli: sorular.map(q => q.id), sorular } });
    if (y === "/api/sosyal/canli") return r.fulfill({ json: { simdi: z, denemeler: canli } });
    if (y.startsWith("/api/")) { if (m === "POST") giden.push(y); return r.fulfill({ status: 404, json: {} }); } return r.abort(); });
  await p.goto("https://akeakademi.com/#" + rota); await p.waitForFunction(n => HESAP.hazir && EKQ.length === n, sorular.length); await p.waitForTimeout(400);
  if (eski) { await p.evaluate(e => { Object.assign(S, JSON.parse(JSON.stringify(e))); normalize(); UI.exam.type = null; render(); }, ESKI); await p.waitForTimeout(150); }
  return { p, c, giden };
}
/* 1. Oturum × uzunluk × paket: canlı dağılımla hiçbir deneme tam kurulmaz; ücretsiz ve Premium aynıdır */
const tablo = {};
for (const premium of [false, true]) {
  const { p, c, giden } = await ac({ premium }), t = await p.evaluate(() => Object.fromEntries(Object.keys(EXAMS).map(k => [k, Object.fromEntries(["full", "half", "quarter"].map(b => { const s = denemeStok(denemeSatir(k, b)); return [b, [s.var, s.gerek, s.tam, s.eksik.map(x => `${SUBJ[x.s].n} ${x.var}/${x.n}`)]]; }))])));
  tablo[premium ? "Premium" : "Ücretsiz"] = t; for (const k in t) for (const u in t[k]) assert.equal(t[k][u][2], false, `${k} ${u} tam sanılmamalı`);
  for (const k of ["TYT", "SAY", "EA", "SOZ", "YDT"]) for (const u of ["full", "half", "quarter"]) { await p.click(`[data-a="exType"][data-k="${k}"]`); await p.click(`[data-a="exSize"][data-k="${u}"]`); assert.equal(await p.locator('[data-a="startExam"]').count(), 0, "başlat düğmesi yok"); assert.match(await p.innerText("#denemeEksik"), /şu an kurulamıyor[\s\S]*Eksik deneme başlatılmaz, hakkın düşmez/); assert.ok(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1), "taşma yok " + k); }
  /* doğrudan çağrı ve hızlı mini de başlatmaz; hak istenmez, geçmişe yazılmaz */
  await p.evaluate(() => { UI.exam.type = "TYT"; UI.exam.size = "full"; ACT.startExam(); ACT.quick({ k: "mini" }); }); await p.waitForTimeout(200); assert.equal(await p.evaluate(() => RUN), null); assert.equal(await p.locator(".modal").count(), 0); assert.deepEqual(giden, []); assert.equal(await p.evaluate(() => S.exams.length), 1);
  /* sorusu tam olan bölüm ayrı test olarak çözülür: deneme sayılmaz */
  await p.click('[data-a="exType"][data-k="TYT"]'); assert.deepEqual(await p.locator('[data-a="bolumTesti"]').allInnerTexts(), ["Türkçe bölüm testi · 40 soru", "Din Kültürü bölüm testi · 5 soru"]); await p.click('[data-a="bolumTesti"][data-s="turkce"]'); await p.waitForTimeout(250);
  if (premium) { const r = await p.evaluate(() => ({ kind: RUN.kind, type: RUN.type, n: RUN.qs.length, title: RUN.title })); assert.deepEqual([r.kind, r.type, r.n, r.title], ["practice", null, 40, "TYT · Türkçe bölüm testi"]); } else assert.match(await p.innerText(".modal"), /20 soru[\s\S]*istediğin 40 soruydu/, "ücretsizde günlük hak söylenir");
  await c.close();
}
assert.deepEqual(tablo["Ücretsiz"], tablo.Premium);
/* 2. Yeterli soru olunca deneme yine tam kurulur */
{ const cok = ["turkce", "tarih", "cografya", "felsefe", "din", "mat", "geo", "fizik", "kimya", "biyoloji"].flatMap(s => Array.from({ length: 41 }, (_, i) => ({ id: `z-${s}-${i}`, s, t: "K", d: 1, q: s + i, o: ["a", "b", "c", "d", "e"] })));
  const { p, c } = await ac({ premium: true, sorular: cok }); await p.click('[data-a="exType"][data-k="TYT"]'); await p.click('[data-a="exSize"][data-k="full"]'); assert.equal(await p.locator("#denemeEksik,#havuzNotu").count(), 0); assert.match(await p.innerText('[data-a="startExam"]'), /120 soruluk TYT denemesini başlat/); await p.click('[data-a="startExam"]'); await p.waitForTimeout(250); assert.deepEqual(await p.evaluate(() => [RUN.kind, RUN.type, RUN.qs.length]), ["exam", "TYT", 120]);
  /* "Kendi dağılımım"da ders sıfırlanırsa deneme adı ve net tahmini almaz */
  await p.evaluate(() => { RUN = null; saveRun(); UI.inRun = false; UI.exam.size = "custom"; UI.exam.custom = {}; examRows("TYT").forEach(r => UI.exam.custom[r.key] = r.s === "turkce" ? 10 : 0); UI.exam.type = "TYT"; startExamFromUI(); }); await p.waitForTimeout(200); assert.deepEqual(await p.evaluate(() => [RUN.type, RUN.title]), [null, "TYT dersleri · özel test"]); await c.close(); }
/* 3. Havuz notu: çalışmış öğrenciye kısa, bir kez; ana sayfada, soru çözde ve denemede; yeni ziyaretçiye yok */
{ const { p, c } = await ac({ premium: true, rota: "bugun" }); for (const h of ["bugun", "studyo", "deneme"]) { await p.evaluate(x => { location.hash = "#" + x; }, h); await p.waitForTimeout(250); const m = await p.innerText("#havuzNotu"); assert.match(m, /Artık yalnız onaylı sorular açık: şu an 166 soru[\s\S]*yanlış defterin ve üyelik süren aynen duruyor/, h); assert.ok(m.length < 320, "kısa"); }
  /* program kurulamayacak denemeyi önermez */
  await p.evaluate(() => { location.hash = "#bugun"; }); await p.waitForTimeout(250); assert.doesNotMatch(await p.innerText("main"), /Mini .* denemesi/);
  /* program, konunun havuzdaki soru sayısından fazlasını istemez; sorusu kalmayan konuyu göstermez */
  const pr = await p.evaluate(() => { const g = JSON.parse(LS.get("ake.gp")); g.w = [{ s: "amat", t: "Eşitsizlikler" }, { s: "mat", t: "Problemler" }, { s: "turkce", t: topicsOf("turkce").find(x => poolOf("turkce", { topic: x.t }).length >= 10).t }]; LS.set("ake.gp", JSON.stringify(g)); return gunlukProgram().map(x => x.t + " · " + x.s); }); assert.ok(pr.includes("AYT Matematik: Eşitsizlikler · 5 soru, bugün 0/5"), pr.join(" | ")); assert.ok(pr.some(x => /^Türkçe: .* · 10 soru, bugün 0\/10/.test(x))); assert.ok(!pr.some(x => /Problemler/.test(x)));
  await p.click('[data-a="havuzNotKapat"]'); assert.equal(await p.locator("#havuzNotu").count(), 0); await p.evaluate(() => { location.hash = "#deneme"; }); await p.waitForTimeout(200); assert.equal(await p.locator("#havuzNotu").count(), 0); assert.equal(await p.locator("#denemeEksik").count(), 1, "deneme açıklaması kalır"); await c.close();
  const y = await ac({ giris: false, eski: false, rota: "bugun" }); assert.equal(await y.p.locator("#havuzNotu").count(), 0); await y.c.close(); }
/* 4. İlerleme ve üyelik korunur: havuzdan çıkan sorunun yanlış defteri kaydı ve eski deneme görünür */
{ const { p, c } = await ac({ premium: true, rota: "yanlislar" }), m = await p.innerText("main"); assert.match(m, /Eski matematik sorusu\?[\s\S]*onaylı havuzda değil, kaydın duruyor[\s\S]*Doğru cevap: 3/); await p.evaluate(() => { location.hash = "#deneme"; }); await p.waitForTimeout(200); assert.match(await p.innerText("main"), /TYT denemesi[\s\S]*60D 20Y 40B/); await p.evaluate(() => { location.hash = "#premium"; }); await p.waitForTimeout(250); assert.match(await p.innerText(".uy-ozet"), /Premium paket[\s\S]*1 Mayıs 2030/); assert.notEqual(await p.evaluate(() => getComputedStyle(document.querySelector(".uy-ozet .btn")).backgroundColor), "rgb(255, 255, 255)", "koyu kartta açık yazılı düğme beyaz zeminde kalmaz"); await c.close(); }
/* 5. Soruları onaylı olmayan planlı canlı deneme "Ertelendi" görünür; takvime eklenmez, katılınmaz */
{ const satir = { id: "c1", baslik: "Pazar Türkiye Denemesi", tur: "TYT", baslangic: z + 2 * GUN, bitis: z + 2 * GUN + 99e5, sure: 165, adet: 120, katilan: 0, benim: null };
  let { p, c } = await ac({ premium: true, canli: [{ ...satir, onayBekler: true }] }); await p.waitForSelector(".canli-kart"); assert.match(await p.innerText(".canli-kart"), /Ertelendi[\s\S]*Soruları onay bekliyor/); assert.equal(await p.locator('[data-a="canliTakvim"],[data-a="canliKatil"]').count(), 0); await c.close();
  ({ p, c } = await ac({ premium: true, canli: [satir] })); await p.waitForSelector('[data-a="canliTakvim"]'); await c.close(); }
/* 6. Sınıf ve veli raporu kapalı gelir */
{ const { p, c } = await ac({ premium: true, rota: "sinif", en: 1280 }); assert.match(await p.innerText("#sinifKapali"), /Sınıflar şu an kapalı[\s\S]*kaydın duruyor/); assert.equal(await p.locator('a[href="#sinif"]').count(), 0); await p.evaluate(() => { location.hash = "#gelisim"; }); await p.waitForTimeout(250); assert.doesNotMatch(await p.innerText("main"), /Veli raporu/); await c.close(); }
assert.deepEqual(hata, []); await b.close();
if (process.env.TABLO) for (const k in tablo.Premium) for (const u in tablo.Premium[k]) { const x = tablo.Premium[k][u]; console.log(k, u, x[0] + "/" + x[1], x[3].join(", ")); }
console.log("deneme-stok-web: GEÇTİ");
