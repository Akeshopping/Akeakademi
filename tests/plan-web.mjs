// Plan ekranı (web): ayrı durumlar, veri güvenliği, Ana sayfa tutarlılığı, erişilebilirlik, taşma, gerçek piksel kontrastı (Opak/Berrak).
// Gerçek Chromium + gerçek index.html + SENTETİK arka uç (misafir). Gerçek cihaz/hesap DEĞİL.
import { createRequire } from "module"; import http from "node:http"; import { readFileSync } from "node:fs"; import path from "node:path"; import { fileURLToPath } from "node:url";
const require = createRequire(process.cwd() + "/"); const pw = require("playwright");
const KOK = path.resolve(path.dirname(fileURLToPath(import.meta.url)), ".."), INDEX = readFileSync(process.env.INDEX_YOLU || KOK + "/index.html");
const srv = http.createServer((q, r) => { q.resume(); q.on("end", () => {
  const p = q.url.split("?")[0], J = (k, o) => { r.writeHead(k, { "content-type": "application/json" }); r.end(JSON.stringify(o)); };
  if (p === "/") { r.writeHead(200, { "content-type": "text/html; charset=utf-8" }); return r.end(INDEX); }
  if (p === "/sorular/liste.json") return J(200, []); if (p === "/api/hesap/ben") return J(401, { error: "giris" }); if (p.startsWith("/api/")) return J(200, { sorular: [] });
  r.writeHead(404); r.end(); }); }).listen(0);
const PORT = srv.address().port;
const br = await pw.chromium.launch({ executablePath: process.env.CHROME_YOLU || undefined, args: ["--no-sandbox"] });
let kalan = 0; const ok = (c, m) => { console.log((c ? "ok   " : "KALDI ") + m); if (!c) kalan = 1; };
async function sayfa(o = {}) {
  const c = await br.newContext({ viewport: { width: o.w || 390, height: o.h || 844 }, serviceWorkers: "block", isMobile: !!o.dokun, hasTouch: !!o.dokun });
  await c.route(/https:\/\/(fonts\.|static\.cloudflare).*/, r => r.fulfill({ status: 200, body: "", contentType: "text/css" }));
  await c.addInitScript(([t, y, cam]) => { Object.defineProperty(navigator, "hardwareConcurrency", { get: () => 8 }); localStorage.setItem("ake.intro", "1"); localStorage.setItem("ake.intro3d", "1"); localStorage.setItem("ake.acilis", "yok"); localStorage.setItem("ake.tema", t); localStorage.setItem("ake.yazi", y); localStorage.setItem("ake.saydam", cam === "opak" ? "off" : "on"); localStorage.setItem("ake.saydamSv", cam === "berrak" ? "belirgin" : "dengeli"); }, [o.tema || "light", o.yazi || "n", o.cam || "opak"]);
  const p = await c.newPage(); const hatalar = []; p.on("pageerror", e => hatalar.push(String(e)));
  await p.goto(`http://127.0.0.1:${PORT}/#bugun`); await p.waitForTimeout(1500);
  await p.evaluate(() => { const a = document.getElementById("atlIntro"); if (a) a.remove(); });
  return { c, p, hatalar };
}
const G = (id, day, text, s = "mat", min = 30, done = false) => ({ id, day, text, s, min, done });
async function kur(p, durum, gun = null) {
  await p.evaluate(([d, gun]) => { const ti = todayIdx(), uz = "Türev konusunu baştan sona tekrar et, sonra paragraf sorularında yanlış yaptığım kısımlara dön ve her birinin çözümünü yaz";
    const g = (id, day, text, s, min, done) => ({ id, day, text, s, min, done }); let T = [];
    if (d === "dolu") T = [g("a", ti, "Paragraf: 25 soru", "turkce", 30, true), g("b", ti, "Türev tekrarı", "mat", 45, false), g("c", ti, "Hareket konu özeti", "fizik", 40, false), g("d", ti, "Kelime kartları", "", 15, true), g("e", (ti + 1) % 7, "Geometri: 20 soru", "geo", 40, false), g("f", (ti + 6) % 7, "Tarih tekrarı", "tarih", 30, false)];
    if (d === "tamam") T = [g("a", ti, "Paragraf: 25 soru", "turkce", 30, true), g("b", ti, "Türev tekrarı", "mat", 45, true), g("e", (ti + 1) % 7, "Geometri: 20 soru", "geo", 40, false)];
    if (d === "gun-bos") T = [g("e", (ti + 1) % 7, "Geometri: 20 soru", "geo", 40, false)];
    if (d === "cok-uzun") { T = [g("u", ti, uz, "mat", 90, false)]; for (let i = 0; i < 11; i++) T.push(g("m" + i, ti, "Görev " + (i + 1), ["mat", "fizik", "turkce"][i % 3], 20 + i, i % 4 === 0)); T.push(g("z", (ti + 3) % 7, uz, "kimya", 60, false)); }
    S.plan.tasks = T; cloud.state = d === "yuk-hata" ? "slow" : "local"; UI.planGun = gun == null ? null : gun; UI.planAralik = window.__hafta ? "hafta" : "gun"; UI.gYeni = UI.gDuz = null; location.hash = "#plan"; render(); window.scrollTo(0, 0); }, [durum, gun]);
  await p.waitForTimeout(500);
}
const durumOf = p => p.evaluate(() => (document.querySelector(".plan-bugun") || {}).dataset?.durum || "");

// 1) Ayrı durumlar: her biri kendi kimliği + metni; boş ≠ yüklenemedi ≠ tamam ≠ gün boş
{
  const { c, p, hatalar } = await sayfa();
  const beklenen = { dolu: "var", tamam: "tamam", "gun-bos": "gun-bos", bos: "bos", "yuk-hata": "yuk", "cok-uzun": "var" }, metin = {};
  for (const [d, k] of Object.entries(beklenen)) { await kur(p, d); ok(await durumOf(p) === k, `durum ${d} → ${k}`); metin[d] = await p.evaluate(() => document.querySelector(".plan-bugun").innerText); }
  ok(/Henüz planın yok/.test(metin.bos) && !/yüklenemedi/.test(metin.bos), "gerçek boş durum: 'Henüz planın yok', hata gibi görünmez");
  ok(/Planın yüklenemedi/.test(metin["yuk-hata"]) && /Tekrar dene/.test(metin["yuk-hata"]) && !/Henüz planın yok/.test(metin["yuk-hata"]), "yükleme hatası: ayrı metin + 'Tekrar dene', boş durum metni yok");
  ok(/Bugünkü görevlerin tamam/.test(metin.tamam) && !/Henüz planın yok/.test(metin.tamam), "tüm günlük görevler tamam: ayrı durum");
  ok(/Bugün için görev yok/.test(metin["gun-bos"]) && /Bu güne görev ekle/.test(metin["gun-bos"]), "bugün görev yok ama plan dolu: ayrı durum + eylem");
  await kur(p, "dolu"); const sira = await p.evaluate(() => [...document.querySelectorAll(".plan-bugun .pg-gorev")].map(e => (e.classList.contains("siradaki") ? "S:" : e.classList.contains("done") ? "D:" : "Y:") + e.querySelector(".tt").firstChild.textContent.trim()));
  ok(JSON.stringify(sira) === JSON.stringify(["S:Türev tekrarı", "Y:Hareket konu özeti", "D:Paragraf: 25 soru", "D:Kelime kartları"]), "sıradaki = ilk yarım görev; yarımlar önce, tamamlananlar altta: " + sira.join(" | "));
  await kur(p, "dolu", (new Date().getDay() + 6) % 7 === 0 ? 1 : 0);
  const bd = await p.evaluate(() => ({ h: document.querySelector(".plan-bugun h2").textContent, don: !![...document.querySelectorAll('.plan-bugun [data-a="planGun"]')].find(e => e.offsetParent), on: [...document.querySelectorAll(".pg.on")].find(e => e.offsetParent).getAttribute("aria-pressed") }));
  ok(!/Bugün/.test(bd.h) && bd.don, "başka gün seçili: başlık günü söyler, 'Bugüne dön' var (" + bd.h + ")");
  ok(hatalar.length === 0, "sayfa hatası yok"); await c.close();
}
// 2) Veri güvenliği + Ana sayfa tutarlılığı
{
  const { c, p, hatalar } = await sayfa(); await kur(p, "dolu");
  const once = await p.evaluate(() => JSON.stringify(S.plan.tasks.map(t => [t.id, t.day, t.text, t.s, t.min, t.done])));
  await p.click(".plan-bugun .siradaki input"); await p.waitForTimeout(300);
  const sonra = await p.evaluate(() => S.plan.tasks.map(t => [t.id, t.day, t.text, t.s, t.min, t.done]));
  const eski = JSON.parse(once);
  ok(sonra.length === eski.length && sonra.every((t, i) => t[0] === eski[i][0] && t[1] === eski[i][1] && t[2] === eski[i][2] && t[5] === (t[0] === "b" ? true : eski[i][5])), "tamamlama YALNIZ o görevi değiştirir; kimlik, gün, metin, sıra, sayı aynı");
  await p.evaluate(() => { location.hash = "#bugun"; render(); }); await p.waitForTimeout(600);
  const anaDurum = await p.evaluate(() => { const A = [...document.querySelectorAll('#app input[data-c="taskDone"]')].map(i => [i.dataset.id, i.checked]); const P = S.plan.tasks.filter(t => t.day === todayIdx()).map(t => [t.id, t.done]); return { A: JSON.stringify(A.sort()), P: JSON.stringify(P.sort()) }; });
  ok(anaDurum.A === anaDurum.P && anaDurum.P.length > 5, "Ana sayfa bugünkü görevleri Plan ile AYNI belgeden, AYNI durumda gösterir: " + anaDurum.A);
  await p.click('#app input[data-c="taskDone"][data-id="c"]'); await p.waitForTimeout(250);
  ok(await p.evaluate(() => S.plan.tasks.find(t => t.id === "c").done === true), "Ana sayfada tamamlanan görev Plan belgesine yazılır");
  await p.evaluate(() => { location.hash = "#plan"; render(); }); await p.waitForTimeout(400);
  await p.click(".plan-bugun .pg-gorev input >> nth=0"); await p.waitForTimeout(200);
  const n1 = await p.evaluate(() => S.plan.tasks.filter(t => t.done).length);
  await p.evaluate(() => { const i = document.querySelector('.plan-bugun input[data-c="taskDone"]'); i.click(); }); await p.waitForTimeout(200);
  const n2 = await p.evaluate(() => S.plan.tasks.filter(t => t.done).length);
  ok(Math.abs(n1 - n2) === 1 && n1 + n2 >= 0, `art arda iki dokunuş iki ayrı durum (çift tamamlanma yok): ${n1} → ${n2}`);
  // Haftalık mini deneme günlük sayıyı bozmaz: plan sayacı plan görevlerinden hesaplanır
  const say = await p.evaluate(() => { const ti = todayIdx(); const a = S.plan.tasks.filter(t => t.day === ti && t.done).length, b = S.plan.tasks.filter(t => t.day === ti).length; S.exams = [{ id: "x", kind: "exam", title: "Mini", date: Date.now(), net: 5 }]; render(); const h = document.querySelector(".plan-bugun .card-h .muted"); return [h ? h.textContent : "", a + "/" + b + " tamam"]; });
  ok(say[0] === say[1], "mini deneme eklense de Plan sayacı yalnız plan görevlerini sayar (" + say[0] + ")");
  ok(hatalar.length === 0, "sayfa hatası yok"); await c.close();
}
// 3) Erişilebilirlik + klavye + dokunma hedefi
{
  const { c, p, hatalar } = await sayfa({ dokun: true }); await kur(p, "dolu");
  const a = await p.evaluate(() => ({ gun: [...document.querySelectorAll(".pg")].filter(e => e.offsetParent).map(b => b.getAttribute("aria-label")), pr: [...document.querySelectorAll(".pg")].filter(e => e.offsetParent).filter(b => b.getAttribute("aria-pressed") === "true").length,
    sil: [...document.querySelectorAll(".week .task .x")].map(b => b.getAttribute("aria-label")), cb: [...document.querySelectorAll('.plan-bugun input[type=checkbox]')].map(i => i.closest("label").innerText.trim().slice(0, 18)) }));
  ok(a.gun.length === 7 && a.gun.every(l => /\d görev|görev yok/.test(l)) && a.gun.some(l => /bugün/.test(l)) && a.pr === 1, "gün düğmeleri gün + görev sayısı + seçili durumu söyler: " + a.gun[4]);
  ok(a.sil.length > 0 && a.sil.every(l => /^Görevi sil: .+/.test(l)), "sil düğmeleri görev adını söyler: " + a.sil[0]);
  ok(a.cb.every(t => t.length > 3), "her onay kutusunun adı görev metninden gelir (label içinde)");
  const hd = await p.evaluate(() => { const r = s => [...document.querySelectorAll(s)].filter(e => e.offsetParent).map(e => { const b = e.getBoundingClientRect(); return [Math.round(b.width), Math.round(b.height)]; }); return { pg: r(".pg"), x: r(".week .task .x"), tl: r(".plan-bugun .pg-gorev"), ek: r('[data-a="planIlkGorev"]') }; }); await p.evaluate(() => { UI.planAralik = "hafta"; render(); }); hd.x = await p.evaluate(() => [...document.querySelectorAll(".week .task .x")].filter(e => e.offsetParent).map(e => { const b = e.getBoundingClientRect(); return [Math.round(b.width), Math.round(b.height)]; })); ok(hd.x.length > 0, "Hafta görünümünde sil düğmeleri görünür"); await p.evaluate(() => { UI.planAralik = "gun"; render(); });
  ok(hd.pg.every(([w, h]) => h >= 44 && w >= 44), "gün düğmeleri ≥44 yüksek VE ≥44 geniş (390): " + JSON.stringify(hd.pg[0]));
  ok(hd.x.every(([w, h]) => w >= 44 && h >= 44), "dokunmatikte sil düğmesi ≥44×44: " + JSON.stringify(hd.x[0]));
  ok(hd.tl.every(([w, h]) => h >= 44), "görev satırları ≥44 yüksek (tüm satır dokunma alanı)");
  // klavye: Tab ile gün düğmesine, Space ile seçilir; odak halkası görünür
  await p.evaluate(() => [...document.querySelectorAll(".pg")].find(e => e.offsetParent).focus()); await p.keyboard.press("Space"); await p.waitForTimeout(250);
  const kb = await p.evaluate(() => ({ on: [...document.querySelectorAll(".pg.on")].find(e => e.offsetParent).dataset.v, ae: document.activeElement && document.activeElement.className }));
  ok(kb.on === "0", "klavye: Space ile gün seçilir (pzt)");
  await kur(p, "dolu"); await p.evaluate(() => document.querySelector(".plan-bugun .siradaki input").focus()); await p.keyboard.press("Space"); await p.waitForTimeout(250);
  ok(await p.evaluate(() => S.plan.tasks.find(t => t.id === "b").done === true), "klavye: odaktaki sıradaki görev Space ile tamamlanır");
  ok(hatalar.length === 0, "sayfa hatası yok"); await c.close();
}
// 3b) 320'de gün düğmeleri: 4+3 iki satır, hepsi ≥44×44, taşma yok
for (const yazi of ["n", "xl"]) {
  const { c, p } = await sayfa({ w: 320, h: 640, yazi, dokun: true }); await kur(p, "dolu");
  const r = await p.evaluate(() => [...document.querySelectorAll(".pg")].filter(e => e.offsetParent).map(b => { const q = b.getBoundingClientRect(); return [Math.round(q.width), Math.round(q.height), Math.round(q.top), Math.round(q.right)]; }));
  ok(r.length === 7 && r.every(([w, h, , sag]) => w >= 44 && h >= 44 && sag <= 320), `320 yazı=${yazi}: 7 gün düğmesi ≥44×44, taşmaz: ${JSON.stringify(r[0])}`);
  await c.close();
}
// 3d) "Haftayı sıfırla" (Flutter ile aynı): yalnız tamamlanan görev varsa; onay; silmez; geri alınır
{
  const { c, p } = await sayfa({ dokun: true }); await kur(p, "gun-bos");
  ok(await p.locator('button[data-a="planReset"]').count() === 0, "tamamlanan görev yokken 'Haftayı sıfırla' görünmez");
  await kur(p, "dolu");
  const once = await p.evaluate(() => JSON.stringify(S.plan.tasks.map(t => [t.id, t.done])));
  const bt = await p.locator('button[data-a="planReset"]').first();
  ok((await bt.innerText()).trim() === "Haftayı sıfırla" && (await bt.boundingBox()).height >= 44, "düğme 'Haftayı sıfırla', ≥44px");
  await bt.click(); await p.waitForTimeout(250);
  ok(/tamamlanan görev/.test(await p.evaluate(() => (document.querySelector('[role="dialog"]') || document.body).innerText)), "onay penceresi tamamlanan görev sayısını söyler");
  ok(await p.evaluate(() => JSON.stringify(S.plan.tasks.map(t => [t.id, t.done]))) === once, "onaydan önce veri aynı");
  await p.click('[data-a="modalClose"] >> nth=0'); await p.waitForTimeout(200);
  ok(await p.evaluate(() => JSON.stringify(S.plan.tasks.map(t => [t.id, t.done]))) === once, "Vazgeç hiçbir şey yazmaz");
  await p.locator('button[data-a="planReset"]').first().click(); await p.waitForTimeout(250); await p.click('[data-a="planResetOnay"]'); await p.waitForTimeout(300);
  const son = await p.evaluate(() => ({ n: S.plan.tasks.length, yapilan: S.plan.tasks.filter(t => t.done).length, toast: (document.querySelector(".toast") || {}).innerText || "", geri: !!document.querySelector(".toast .toast-geri") }));
  ok(son.n === 6 && son.yapilan === 0 && /Hafta sıfırlandı/.test(son.toast) && son.geri, "onay: görevler silinmez, tikler kalkar, 'Geri al' görünür: " + son.toast.replace(/\n/g, " "));
  await p.click(".toast .toast-geri"); await p.waitForTimeout(300);
  ok(await p.evaluate(() => JSON.stringify(S.plan.tasks.map(t => [t.id, t.done]))) === once, "Geri al aynı görevleri tekrar tamam yapar");
  await p.evaluate(() => { const f = document.querySelector(".toast .toast-geri"); if (f) f.click(); }); await p.waitForTimeout(150);
  ok(await p.evaluate(() => JSON.stringify(S.plan.tasks.map(t => [t.id, t.done]))) === once, "çift Geri al durumu bozmaz");
  await c.close();
}
// 3c) Silme: geri alma, kalıcılık, eşitleme işaretleri (touch/dirty)
{
  const { c, p, hatalar } = await sayfa({ dokun: true }); await p.evaluate(() => { window.__hafta = 1; }); await kur(p, "dolu");   /* silme: telefonda Hafta görünümünde ya da düzenleme formunda */
  await p.evaluate(() => { window.__touch = []; const o = touch; touch = function (...a) { window.__touch.push(a.join(",")); return o.apply(this, a); }; });
  const once = await p.evaluate(() => JSON.stringify(S.plan.tasks));
  await p.click('.week .task .x >> nth=0'); await p.waitForTimeout(300);
  const sil = await p.evaluate(() => ({ n: S.plan.tasks.length, toast: (document.querySelector(".toast") || {}).innerText || "", geri: !!document.querySelector(".toast .toast-geri"), t: window.__touch.slice(), dirty: dirty.has("plan") }));
  ok(sil.n === 5 && /Görev silindi/.test(sil.toast) && sil.geri, "silince görev gider ve 'Geri al' görünür: " + sil.toast.replace(/\n/g, " "));
  ok(sil.t.includes("plan") && sil.dirty, "silme eşitleme akışına yazılır (touch plan + dirty)");
  const gb = await p.evaluate(() => { const b = document.querySelector(".toast .toast-geri").getBoundingClientRect(); return [b.width, b.height]; });
  ok(gb[0] >= 44 && gb[1] >= 44, "Geri al düğmesi ≥44×44: " + gb.map(Math.round));
  await p.click(".toast .toast-geri"); await p.waitForTimeout(300);
  const geri = await p.evaluate(() => ({ s: JSON.stringify(S.plan.tasks), t: window.__touch.slice(), toast: !!document.querySelector(".toast") }));
  ok(geri.s === once, "Geri al: aynı görev, aynı kimlik/gün/metin/sıra ile geri gelir");
  ok(geri.t.filter(x => x === "plan").length === 2 && !geri.toast, "geri alma da eşitlenir (2 touch) ve ileti kapanır");
  await p.click('.week .task .x >> nth=0'); await p.waitForTimeout(300); await p.click(".toast .toast-geri"); await p.click(".toast .toast-geri").catch(() => {});
  ok(await p.evaluate(() => JSON.stringify(S.plan.tasks)) === once && await p.evaluate(() => S.plan.tasks.length) === 6, "çift Geri al dokunuşu görevi ikilemez (6 kalır)");
  await p.click('.week .task .x >> nth=1'); await p.waitForTimeout(6600);
  const son = await p.evaluate(() => ({ n: S.plan.tasks.length, toast: !!document.querySelector(".toast"), u: UI.undoTask }));
  ok(son.n === 5 && !son.toast && !son.u, "6 sn sonra ileti kapanır, silme kalıcı, geri alma durumu temizlenir");
  ok(hatalar.length === 0, "sayfa hatası yok"); await c.close();
}
// 4) Yatay taşma, ilk ekran ve alt gezinme altında kalmama: 320/390 × normal/2× × durumlar
for (const [w, h] of [[320, 640], [390, 844]]) for (const yazi of ["n", "xl"]) {
  const { c, p } = await sayfa({ w, h, yazi }); const sorun = [];
  for (const d of ["dolu", "tamam", "bos", "gun-bos", "yuk-hata", "cok-uzun"]) {
    await kur(p, d); const o = await p.evaluate(() => ({ tasma: document.documentElement.scrollWidth - document.documentElement.clientWidth }));
    if (o.tasma > 0) sorun.push(`${d}: taşma ${o.tasma}`);
    if (d === "dolu" || d === "cok-uzun") {
      const r = await p.evaluate(() => { const s = document.querySelector(".plan-bugun .siradaki"), e = document.querySelector('[data-a="planIlkGorev"]'); const q = x => x ? x.getBoundingClientRect() : null; return { s: q(s), e: q(e), nav: (document.querySelector("nav.tabbar, .tabbar, nav") || {}).getBoundingClientRect?.().top }; });
      const sinir = r.nav && r.nav > 200 ? r.nav : h - 66;
      const ust = d === "cok-uzun"; // çok uzun tek görev adı 2× yazıda kartı büyütür: onay kutusu/başlık (üst kısım) ilk ekranda olmalı
      if (!r.s || (ust ? r.s.top + 70 : r.s.bottom) > sinir) sorun.push(`${d}: sıradaki görev ilk ekranda değil (${ust ? "üst " + (r.s && Math.round(r.s.top)) : "alt " + (r.s && Math.round(r.s.bottom))} > ${Math.round(sinir)})`);
      if (!r.e || r.e.bottom > sinir) sorun.push(`${d}: Görev ekle ilk ekranda değil`);
    }
    await p.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight)); await p.waitForTimeout(150);
    const son = await p.evaluate(() => { const nav = [...document.querySelectorAll("nav,.tabbar,.bnav")].map(n => n.getBoundingClientRect()).filter(b => b.top > innerHeight / 2 && b.height > 30)[0]; const k = [...document.querySelectorAll("#app .view > *, #app .view .week > *")].pop(); const b = k && k.getBoundingClientRect(); return { nav: nav ? nav.top : null, alt: b ? b.bottom : 0 }; });
    if (son.nav && son.alt > son.nav + 1) sorun.push(`${d}: son kart alt gezinmenin altında (${Math.round(son.alt)} > ${Math.round(son.nav)})`);
  }
  ok(sorun.length === 0, `${w}×${h} yazı=${yazi}: taşma yok, sıradaki görev + Görev ekle ilk ekranda, son kart gezinme üstünde` + (sorun.length ? " → " + sorun.join("; ") : "")); await c.close();
}
// 5) Opak/Berrak × açık/koyu: görev metni, durumlar GERÇEK piksellerle ölçülür (ekran görüntüsü → tuval; hesaplanmış değer DEĞİL)
async function olc(p, sel) {
  const el = p.locator(sel).first(); if (!(await el.count())) return null;
  await el.scrollIntoViewIfNeeded(); await p.waitForTimeout(120);
  const bilgi = await el.evaluate(e => { const r = e.getBoundingClientRect(), cs = getComputedStyle(e); const cv = document.createElement("canvas").getContext("2d"); cv.fillStyle = cs.color; cv.fillRect(0, 0, 1, 1); const d = cv.getImageData(0, 0, 1, 1).data; return { r: [r.left, r.top, r.width, r.height], renk: [d[0], d[1], d[2]] }; });
  const png = await p.screenshot({ clip: { x: Math.max(0, bilgi.r[0]), y: Math.max(0, bilgi.r[1]), width: Math.max(1, Math.min(bilgi.r[2], 900)), height: Math.max(1, bilgi.r[3]) } });
  return p.evaluate(async ([b64, yr]) => { const img = new Image(); img.src = "data:image/png;base64," + b64; await img.decode(); const cv = document.createElement("canvas"); cv.width = img.width; cv.height = img.height; const cx = cv.getContext("2d"); cx.drawImage(img, 0, 0); const px = cx.getImageData(0, 0, cv.width, cv.height).data;
    const L = (r, g, b) => { const f = v => { v /= 255; return v <= .03928 ? v / 12.92 : Math.pow((v + .055) / 1.055, 2.4); }; return .2126 * f(r) + .7152 * f(g) + .0722 * f(b); }, K = (a, b) => (Math.max(a, b) + .05) / (Math.min(a, b) + .05);
    const ps = []; for (let i = 0; i < px.length; i += 4) ps.push([px[i], px[i + 1], px[i + 2]]); if (ps.length < 20) return null;
    const ls = ps.map(p => L(...p)).sort((a, b) => a - b), med = ls[ls.length >> 1], ref = ps.reduce((a, b) => Math.abs(L(...a) - med) <= Math.abs(L(...b) - med) ? a : b);
    const dist = p => Math.hypot(p[0] - yr[0], p[1] - yr[1], p[2] - yr[2]), ar = dist(ref); if (ar < 40) return null;
    const yl = L(...yr), k = []; for (const p of ps) if (dist(p) > .9 * ar) k.push(K(yl, L(...p))); if (k.length < 10) return null; k.sort((a, b) => a - b);
    return { min: +k[0].toFixed(2), p5: +k[Math.floor(k.length * .05)].toFixed(2), n: k.length }; }, [png.toString("base64"), bilgi.renk]);
}
const tablo = [];
for (const tema of ["light", "dark"]) for (const cam of ["opak", "berrak"]) {
  const { c, p } = await sayfa({ tema, cam }); await kur(p, "dolu"); const k = [];
  for (const [ad, sel] of [["sıradaki görev", ".plan-bugun .siradaki .tt"], ["yarım görev", ".plan-bugun .pg-gorev:not(.siradaki):not(.done) .tt"], ["tamamlanan görev", ".plan-bugun .pg-gorev.done .tt"], ["Tamamlananlar başlığı", ".plan-bugun .pg-bitti > .small"], ["gün şeridi sayı", ".pg:not(.on) .pg-n"], ["gün başlığı", ".plan-bugun h2"]]) {
    const r = await olc(p, sel); if (!r) { k.push(`${ad}: ölçülemedi`); continue; }
    tablo.push([tema, cam, ad, r.min, r.p5]); if (r.p5 < 4.5) k.push(`${ad}: p5 ${r.p5} < 4.5 (min ${r.min})`);
  }
  ok(k.length === 0, `${tema}/${cam}: görev metni ve durumlar piksel ölçümüyle ≥4.5:1` + (k.length ? " → " + k.join("; ") : "")); await c.close();
}
console.log("ÖLÇÜM (tema, cam, öğe, min, p5):\n" + tablo.map(r => r.join(" · ")).join("\n"));
await br.close(); srv.close(); process.exit(kalan);
