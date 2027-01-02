// Açık kalmış ESKİ sekme (canlıdaki f390054b index.html'inin tamamı) + GÜNCEL site + mobil uygulama (gerçek soru oturumu) · iki ayrı gerçek tarayıcı, GERÇEK hesap sunucusu kodu (bellekte).
// Çalıştırma: CHROME_YOLU=... node --import ./tests/yardim/izinli-onyukle.mjs tests/eski-sekme-web.mjs
import { createRequire } from "module"; import http from "node:http"; import { readFileSync, existsSync, statSync } from "node:fs"; import path from "node:path"; import { execFileSync } from "node:child_process";
import { bankaCikar } from "../fabrika/web-banka-uret.mjs"; import { kur, tohumla } from "./yardim/soru-v2.mjs"; import { onRequest as hesap } from "../functions/api/hesap/[[yol]].js";
const pw = createRequire(process.cwd() + "/")("playwright"), KOK = process.cwd(), T = await kur(); await T.hazirla(); tohumla(T.DB, 12, { onek: "ek", s: "mat", konular: ["Sayılar"], zorluklar: [2] });
/* Canlıdaki sayfanın KENDİSİ (git geçmişinden, değiştirilmeden). CI'daki sığ kopyada yoksa yalnız o commit indirilir; bulunamazsa test KALIR (atlanmaz). */
const ESKI_SURUM = "f390054bb3906aedc6faeb73b0e662fa2bfa3d0c"; const git = (...a) => execFileSync("git", a, { cwd: KOK, maxBuffer: 1 << 26, stdio: ["ignore", "pipe", "ignore"] });
let ESKI; try { ESKI = git("show", ESKI_SURUM + ":index.html"); } catch (e) { git("fetch", "--depth=1", "--no-tags", "origin", ESKI_SURUM); ESKI = git("show", ESKI_SURUM + ":index.html"); }
let gecen = 0, kalan = 0; const t = (ad, ok, ek = "") => { ok ? gecen++ : kalan++; console.log((ok ? "GEÇTİ " : "KALDI ") + ad + (ok ? "" : " · " + JSON.stringify(ek))); };
const IZINLI = JSON.stringify({ sorular: [], izinli: bankaCikar().map(q => q.id) });
const yazma = []; let kopar = 0;   // bu kadar PUT mistakes yanıtı sunucuda işlendikten sonra kaybolur
const srv = http.createServer((q, r) => { const g = []; q.on("data", x => g.push(x)); q.on("end", async () => {
  const u = new URL(q.url, "http://127.0.0.1:" + srv.address().port);
  if (u.pathname.startsWith("/api/hesap/")) {
    const y = await hesap({ request: new Request(u, { method: q.method, headers: q.headers, body: ["GET", "HEAD"].includes(q.method) ? undefined : Buffer.concat(g) }), env: T.env, params: { yol: u.pathname.slice(11).split("/") } });
    if (q.method === "PUT") yazma.push(u.pathname.split("/").pop() + ":" + y.status);
    if (kopar > 0 && q.method === "PUT" && u.pathname.endsWith("/mistakes") && (y.status === 200 || y.status === 409)) { kopar--; return q.socket.destroy(); }
    r.writeHead(y.status, { "content-type": "application/json" }); return r.end(await y.text());
  }
  if (u.pathname.startsWith("/api/")) { r.writeHead(200, { "content-type": "application/json" }); return r.end(IZINLI); }
  const f = path.join(KOK, u.pathname === "/" ? "index.html" : decodeURIComponent(u.pathname)); if (!f.startsWith(KOK) || !existsSync(f) || statSync(f).isDirectory()) { r.writeHead(404); return r.end(); }
  if (u.pathname === "/" && /eski=1/.test(q.headers.cookie || "")) { r.writeHead(200, { "content-type": "text/html; charset=utf-8" }); return r.end(ESKI); }
  r.writeHead(200, { "content-type": f.endsWith(".html") ? "text/html; charset=utf-8" : f.endsWith(".js") ? "text/javascript" : "application/octet-stream" }); r.end(readFileSync(f));
}); }); await new Promise(o => srv.listen(0, "127.0.0.1", o));
const URL0 = `http://127.0.0.1:${srv.address().port}/`, br = await pw.chromium.launch({ executablePath: process.env.CHROME_YOLU || undefined, args: ["--no-sandbox"] }), k = await T.giris("eski-sekme@ornek.com"), hata = []; T.premiumYap(k.kid);
const cihaz = async eski => { const c = await br.newContext({ serviceWorkers: "block", locale: "tr-TR", timezoneId: "Europe/Istanbul", reducedMotion: "reduce" });
  const [ad, ...d] = k.cookie.split(";")[0].split("="); await c.addCookies([{ name: ad, value: d.join("="), url: URL0 }]); if (eski) await c.addCookies([{ name: "eski", value: "1", url: URL0 }]); await c.route(/https?:\/\/(?!127)/, r => r.abort());
  await c.addInitScript(() => { for (const x of ["ake.intro", "ake.intro3d", "ake.acilis.goruldu"]) localStorage.setItem(x, "1"); });
  const p = await c.newPage(); p.on("pageerror", e => hata.push(e.message)); await p.goto(URL0); await p.waitForFunction(() => typeof HESAP !== "undefined" && HESAP.hazir && HESAP.user && cloud.state === "cloud", null, { timeout: 20000 }).catch(() => { }); return p; };
const E = await cihaz(true), Y = await cihaz(false), id = await Y.evaluate(() => BANK[0].id), id2 = await Y.evaluate(() => BANK[1].id);
t("eski sekme gerçekten eski sürüm (birleştirme kodu yok), öbürü güncel", await E.evaluate(() => typeof alanBirlestir === "undefined" && typeof hesapEsitle === "function") && await Y.evaluate(() => typeof yanlisBirles === "function"));
const yanlis = (p, sec, i = id) => p.evaluate(([id, sec]) => { const q = Object.assign({}, BANK.find(x => x.id === id), { a: 1, x: "ç" }); record(q, 0, sec, "t"); }, [i, sec]);
const defter = () => { const r = T.DB.db.prepare("SELECT json FROM veri WHERE kid = ? AND alan = 'mistakes'").get(k.kid); return r ? JSON.parse(r.json).mistakes : {}; }, n = i => (defter()[i] || {}).n || 0;
const bekle = async (f, ms = 20000) => { for (let i = 0; i < ms / 100; i++) { if (await f()) break; await E.waitForTimeout(100); } await E.waitForTimeout(2500); };
const ekran = (p, i = id) => p.evaluate(i => (S.mistakes[i] || {}).n || 0, i);
/* mobil uygulama: gerçek /api/soru oturumu; yanlışı deftere sunucu yazar */
const mobil = async () => { const o = (await T.api("oturum", { cookie: k.cookie, govde: { istek: T.yeniIstek(), mod: "practice", adet: 12, ders: "mat" } })).j, q = o.sorular[0].id, a = T.DB.db.prepare("SELECT a FROM soru WHERE id = ?").get(q).a;
  await T.api("cevap", { cookie: k.cookie, govde: { oturum: o.oturum, soru: q, secim: (a + 1) % 5 } }); await T.api("ilerleme", { cookie: k.cookie, govde: { oturum: o.oturum, tz: 180 } }); await T.api("ilerleme", { cookie: k.cookie, govde: { oturum: o.oturum, tz: 180 } }); return q; };
await yanlis(Y, 0); await bekle(() => n(id) === 1); const m1 = await mobil(); await yanlis(E, 2);
await bekle(() => n(id) === 2); t("eski sekme görmediği kayıtların üstüne yazmaz: sayaç 2, telefondaki yanlış duruyor", n(id) === 2 && n(m1) === 1, defter()); t("eski sekme birleşmiş defteri aldı", (await ekran(E)) === 2 && (await ekran(E, m1)) === 1, [await ekran(E), await ekran(E, m1)]);
await Promise.all([yanlis(E, 3), yanlis(Y, 4)]); await bekle(() => n(id) >= 4); t("eski ve güncel sekme aynı anda yanlış: 4", n(id) === 4, defter()[id]);
kopar = 1; await yanlis(E, 0); await bekle(() => kopar === 0); await yanlis(Y, 0); await bekle(() => n(id) >= 6); await E.evaluate(() => touch("mistakes")); await E.waitForTimeout(9000);
t("eski sekmenin yanıtı kopar, aynı belgeyi yeniden gönderir: tek yanlış bir kez sayılır, 6", n(id) === 6, defter()[id]); t("kopan yanıt gerçekten yaşandı", kopar === 0);
/* Eski sürümün kendi sınırı: bağlantı tam da yeniden okuma sırasında koparsa o sekme eşitlemeyi bırakır ve sonraki değişikliği hiç GÖNDERMEZ (sunucuya ulaşmayan yazma korunamaz; PR #99'da yazılı).
   Burada sınanan, gönderilen yazmanın korunmasıdır: eski sekmenin bekleyen işi bitince bağlantı kesilir. */
await bekle(() => E.evaluate(() => cloud.state === "cloud" && !!cloud.col && !cloud.busy && !dirty.size)); t("eski sekme bağlantı kesilmeden önce sakin", await E.evaluate(() => cloud.state === "cloud" && !dirty.size));
await E.context().setOffline(true); await yanlis(E, 1, id2); await yanlis(E, 2); await yanlis(Y, 3); await mobil(); await E.waitForTimeout(8000); await E.context().setOffline(false); await bekle(() => n(id) >= 8 && n(id2) === 1);
t("eski sekme çevrimdışıyken yapılan yanlışlar bağlantı gelince sayılır: 8 ve 1", n(id) === 8 && n(id2) === 1, [n(id2), defter()[id]]);
/* Aynı milisaniye: iki cihazda aynı soru aynı anda yanlış yapılırsa ikisi de sayılır (yukarıdaki maddenin #113'te bir kez kalma nedeni buydu) */
const id3 = await Y.evaluate(() => BANK[2].id), anlik = await Y.evaluate(() => Date.now()), sabit = (p, sec) => p.evaluate(([id, sec, an]) => { const D = Date.now; Date.now = () => an; try { record(Object.assign({}, BANK.find(x => x.id === id), { a: 1, x: "ç" }), 0, sec, "t"); } finally { Date.now = D; } }, [id3, sec, anlik]);
await sabit(Y, 3); await bekle(() => n(id3) === 1); await sabit(E, 2); await bekle(() => n(id3) === 2, 12000); t("aynı milisaniyede iki cihazda yapılan yanlışların ikisi de sayılır", n(id3) === 2, defter()[id3]);
await E.evaluate(() => touch("mistakes")); await E.waitForTimeout(6000); t("aynı milisaniyelik kayıt yeniden gönderilince fazladan sayılmaz", n(id3) === 2, defter()[id3]);
/* plan, profil, kart: eski sekme görmediği değişiklikleri ezemez (ilk eşitlemeden sonra güncel sekme değiştirir, sonra eski sekme yazar) */
const oku = a => { const r = T.DB.db.prepare("SELECT json FROM veri WHERE kid = ? AND alan = ?").get(k.kid, a); return r ? JSON.parse(r.json) : {}; };
await Y.evaluate(() => { S.plan.tasks.push({ id: "ortak", day: 0, text: "ortak", s: "mat", min: 30, done: false }); S.profile.name = "Ali"; S.profile.ok = true; touch("plan", "profile"); }); await bekle(() => (oku("profile").profile || {}).name === "Ali" && (oku("plan").plan || { tasks: [] }).tasks.length === 1); await E.evaluate(() => hesapEsitle());
await Y.evaluate(() => { S.plan.tasks.push({ id: "yeni", day: 1, text: "yeni", s: "mat", min: 30, done: false }); S.plan.tasks[0].done = true; S.profile.hedefPuan = 450; S.cards.k1 = { b: 2, due: Date.now() + 2 * 86400000 }; touch("plan", "profile", "cards"); }); await bekle(() => oku("profile").profile.hedefPuan === 450 && oku("cards").cards);
await E.evaluate(() => { S.plan.tasks.push({ id: "eskiden", day: 2, text: "eskiden", s: "mat", min: 30, done: false }); S.profile.gunluk = 75; S.cards.k2 = { b: 1, due: Date.now() + 86400000 }; touch("plan", "profile", "cards"); }); await bekle(() => oku("profile").profile.gunluk === 75 && oku("cards").cards.k2);
t("plan: üç görev de duruyor, bitti işareti geri alınmadı", oku("plan").plan.tasks.map(g => g.id + g.done).sort().join() === "eskidenfalse,ortaktrue,yenifalse", oku("plan").plan); t("profil: hedef puan ve günlük hedef birlikte kaldı", oku("profile").profile.hedefPuan === 450 && oku("profile").profile.gunluk === 75, oku("profile").profile);
t("kartlar: iki sekmenin kartı da duruyor", ["k1", "k2"].every(x => oku("cards").cards[x]), oku("cards")); t("eski sekme birleşmiş planı ve profili aldı", await E.evaluate(() => S.plan.tasks.length === 3 && S.profile.hedefPuan === 450));
/* Bağlantı TAM yeniden okuma sırasında koparsa: eski sekme eşitlemeyi bırakır, sonraki değişiklikler yalnız o cihazda kalır. Sekme yenilenince (güncel site açılınca) hiçbiri kaybolmamalı,
   araya başka cihazdan DAHA YENİ plan, profil ve yanlış yazılmış olsa bile. Ayrı hesapta sınanır. */
{ const k2 = await T.giris("kopan-okuma@ornek.com"); T.premiumYap(k2.kid); const oku2 = a => { const r = T.DB.db.prepare("SELECT json FROM veri WHERE kid = ? AND alan = ?").get(k2.kid, a); return r ? JSON.parse(r.json) : {}; };
  const kEski = k.cookie; k.cookie = k2.cookie; const A = await cihaz(false), B = await cihaz(true); k.cookie = kEski;
  const gor = async (f, ms = 25000) => { for (let i = 0; i < ms / 100; i++) { if (await f()) return true; await A.waitForTimeout(100); } return false; };
  const gorev = (p, id, day) => p.evaluate(([id, day]) => { S.plan.tasks.push({ id, day, text: id, s: "mat", min: 30, done: false }); touch("plan"); }, [id, day]), idler = () => ((oku2("plan").plan || {}).tasks || []).map(g => g.id).sort().join();
  await A.evaluate(() => { S.profile.name = "Ece"; S.profile.ok = true; S.profile.gunluk = 40; touch("profile"); }); await gorev(A, "g1", 0); await gor(() => idler() === "g1" && oku2("profile").profile.name === "Ece"); await B.evaluate(() => hesapEsitle());
  await gorev(A, "g2", 1); await A.evaluate(() => { S.plan.tasks = S.plan.tasks.filter(g => g.id !== "g1"); touch("plan"); }); await gor(() => idler() === "g2");
  let kesik = 0; await B.route(/\/api\/hesap\/veri$/, r => { kesik++; return r.abort(); }); await gorev(B, "g3", 2); await gor(() => kesik > 0); await B.waitForTimeout(500);
  t("bağlantı yeniden okuma sırasında gerçekten koptu, eski sekme eşitlemeyi bıraktı", kesik > 0 && await B.evaluate(() => cloud.col === null), kesik);
  await B.unroute(/\/api\/hesap\/veri$/); await gorev(B, "g4", 3); await B.evaluate(() => { S.profile.hedef = "Tıp"; touch("profile"); }); await yanlis(B, 2, id2); await B.waitForTimeout(8000);
  t("(eski sürüm) kopmadan sonraki değişiklik gönderilmiyor", !idler().includes("g4"), idler());
  await gorev(A, "g5", 4); await A.evaluate(() => { S.profile.gunluk = 60; touch("profile"); }); await yanlis(A, 3, id); await gor(() => idler().includes("g5") && oku2("profile").profile.gunluk === 60 && (oku2("mistakes").mistakes || {})[id]);
  await B.context().clearCookies({ name: "eski" }); await B.reload(); await gor(() => idler() === "g2,g3,g4,g5"); await gor(() => oku2("profile").profile.hedef === "Tıp" && (oku2("mistakes").mistakes || {})[id2]);
  t("yenileyince kopmadan sonra eklenen görev hesapta, silinen görev geri gelmedi", idler() === "g2,g3,g4,g5", idler());
  t("profil: iki cihazın değişikliği birlikte", oku2("profile").profile.hedef === "Tıp" && oku2("profile").profile.gunluk === 60, oku2("profile").profile); t("yanlış defteri: iki cihazın yanlışı da duruyor", !!(oku2("mistakes").mistakes[id] && oku2("mistakes").mistakes[id2]));
  t("yenilenen sekme birleşmiş planı gösteriyor", await gor(() => B.evaluate(() => S.plan.tasks.map(g => g.id).sort().join() === "g2,g3,g4,g5" && S.profile.gunluk === 60 && S.profile.hedef === "Tıp"), 8000), await B.evaluate(() => S.plan.tasks.map(g => g.id)));
  /* GÜNCEL site: açılışta hesap okunamazsa sekme yenilenmeden kendiliğinden yeniden bağlanmalı */
  let kes2 = 0; await A.route(/\/api\/hesap\/veri$/, r => { if (kes2 < 1) { kes2++; return r.abort(); } return r.continue(); }); await A.reload(); await gor(() => kes2 > 0); await A.waitForFunction(() => HESAP.hazir); await gorev(A, "g6", 5);
  t("güncel site: okuma kopsa da yenilemeden yeniden eşitler", await gor(() => idler().includes("g6"), 30000), [kes2, idler(), await A.evaluate(() => cloud.state)]); await A.context().close(); await B.context().close(); }
await Promise.all([E.reload(), Y.reload()]); await E.waitForTimeout(5000); t("yenileyince iki sekmede de 8", (await ekran(E)) === 8 && (await ekran(Y)) === 8, [await ekran(E), await ekran(Y)]);
t("eski sekmenin yazması 409 (yeniden oku) ile karşılandı", yazma.includes("mistakes:409"), yazma); t("sayfa hatası yok", !hata.length, hata);
await br.close(); srv.close(); console.log(`\n${gecen} geçti, ${kalan} kaldı`); process.exit(kalan ? 1 : 0);
