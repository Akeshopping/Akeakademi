// Ortak arama sözleşmesi (web tarafı): sunucu sayısı satırı. Önceki: durumlar (ilk açılış, sonuç, sonuç yok, az soru, uzun konu adı, hak 0), çiplerin birincil eylemi itmemesi (320 px, 2× yazı),
// klavye (kısa görünüm), palet × açık/koyu × Opak/Dengeli/Berrak matrisinde kontrast. Web yerel soru bankasında arar: ağ/yükleme/bağlantı hatası durumu YOKTUR (Flutter'da var).
// Gerçek Chromium + gerçek index.html + SENTETİK arka uç (misafir). Gerçek cihaz/hesap DEĞİL; Android tablet/iPad kanıtı yerine geçmez.
// Gerçek Chromium + gerçek index.html + SENTETİK arka uç (misafir). Gerçek cihaz/hesap DEĞİL.
import { createRequire } from "module"; import http from "node:http"; import { readFileSync } from "node:fs"; import path from "node:path"; import { fileURLToPath } from "node:url";
const require = createRequire(process.cwd() + "/"); const pw = require("playwright");
const KOK = path.resolve(path.dirname(fileURLToPath(import.meta.url)), ".."), INDEX = readFileSync(process.env.INDEX_YOLU || KOK + "/index.html");
const srv = http.createServer((q, r) => { q.resume(); q.on("end", () => {
  const p = q.url.split("?")[0], J = (k, o) => { r.writeHead(k, { "content-type": "application/json" }); r.end(JSON.stringify(o)); };
  if (p === "/") { r.writeHead(200, { "content-type": "text/html; charset=utf-8" }); return r.end(INDEX); }
  if (p === "/sorular/liste.json") return J(200, []);
  if (p === "/api/hesap/ben") return J(401, { error: "giris", ayar: { google: false, eposta: true } });
  if (p.startsWith("/api/")) return J(200, { sorular: [] });
  r.writeHead(404); r.end(); }); }).listen(0);
const PORT = srv.address().port;
const br = await pw.chromium.launch({ executablePath: process.env.CHROME_YOLU || undefined, args: ["--no-sandbox"] });
let kalan = 0; const ok = (c, m) => { console.log((c ? "ok   " : "KALDI ") + m); if (!c) kalan = 1; };
async function sayfa(opts = {}, kur) {
  const c = await br.newContext({ viewport: { width: opts.w || 390, height: opts.h || 844 }, serviceWorkers: "block", reducedMotion: opts.hareket || "no-preference" });
  await c.route(/https:\/\/(fonts\.|static\.cloudflare).*/, r => r.fulfill({ status: 200, body: "", contentType: "text/css" }));
  const p = await c.newPage(); const hatalar = []; p.on("pageerror", e => hatalar.push(String(e)));
  await p.addInitScript((guc) => { if (guc) Object.defineProperty(navigator, "hardwareConcurrency", { get: () => 8 }); localStorage.setItem("ake.intro", "1"); localStorage.setItem("ake.intro3d", "1"); localStorage.setItem("ake.acilis", "yok"); }, !!opts.guc);
  await p.goto(`http://127.0.0.1:${PORT}/#banka`); await p.waitForTimeout(1500);
  if (kur) await kur(p);
  return { c, p, hatalar };
}

async function girisli(p) { await p.evaluate(() => { HESAP.user = { id: 1 }; HESAP.hazir = true; HESAP.hata = false; HESAP.ucr = { kalanSoru: 20, kalanDeneme: 1 }; render(); }); await p.waitForTimeout(150); }
async function istekler(c) { const L = { sayim: [], diger: [] }; await c.route(/\/api\/soru\/(?!ara-ozet)/, r => { L.diger.push(r.request().url()); r.fulfill({ status: 200, contentType: "application/json", body: "{}" }); }); return L; }
const srv_ = p => p.evaluate(() => document.getElementById("bankSrv").textContent.trim());
const yerel = p => p.evaluate(() => bankFiltered().length);

{ // 1) misafir: istek yok, satır boş
  const { c, p } = await sayfa({ w: 390 }); const L = await istekler(c); let n = 0; await c.route(/ara-ozet/, r => { n++; r.fulfill({ status: 200, contentType: "application/json", body: JSON.stringify({ eslesen: 3, dersler: {}, havuz: "sunucu" }) }); });
  await p.fill("#bankQin", "asal"); await p.waitForTimeout(700);
  ok(n === 0 && (await srv_(p)) === "", "misafir: sunucu sayımı istenmez, satır boş");
  await c.close(); }
{ // 2) girişli: art arda yazma TEK istek, yalnız {ara}; oturum/kota/çalışma isteği YOK; sayı farklıysa fark açıkça yazılır
  const { c, p } = await sayfa({ w: 390 }); const L = await istekler(c); const govdeler = [];
  await c.route(/ara-ozet/, r => { govdeler.push(JSON.parse(r.request().postData())); r.fulfill({ status: 200, contentType: "application/json", body: JSON.stringify({ eslesen: 5, dersler: {}, havuz: "sunucu" }) }); });
  await girisli(p); await p.click("#bankQin");
  for (const k of ["a", "as", "asa", "asal"]) { await p.keyboard.type(k.slice(-1)); await p.waitForTimeout(80); }
  await p.waitForTimeout(800);
  ok(govdeler.length === 1 && govdeler[0].ara === "asal" && Object.keys(govdeler[0]).join() === "ara", `art arda yazma tek sayım isteği (${govdeler.length}) ve gövde yalnız {ara}`);
  ok(L.diger.length === 0, `yazarken oturum/hak/çalışma isteği YOK (${L.diger.length})`);
  const y = await yerel(p), t = await srv_(p);
  ok(new RegExp(`Bu cihazdaki liste: ${y} soru · Hesap bankası \\(mobil uygulama\\): 5 soru`).test(t) && !/aynı sayı/.test(t), `iki ayrı etiketli sayı: "${t}" (yerel ${y})`);
  await c.close(); }
{ // 3) sayı yerelle EŞİTSE bile "aynı liste/aynı sayı" denmez (kimlik kümesi bilinmiyor): yine iki ayrı etiketli sayı + uyarı
  const { c, p } = await sayfa({ w: 390 }); const L = await istekler(c);
  await girisli(p); const y = await p.evaluate(() => { UI.bank.q = "asal"; return bankFiltered().length; });
  await c.route(/ara-ozet/, r => r.fulfill({ status: 200, contentType: "application/json", body: JSON.stringify({ eslesen: y, dersler: {}, havuz: "sunucu" }) }));
  await p.fill("#bankQin", "asal"); await p.waitForTimeout(800);
  const t3 = await srv_(p); ok(t3.includes(`Bu cihazdaki liste: ${y} soru · Hesap bankası (mobil uygulama): ${y} soru`) && /aynı olduğu anlamına gelmez/.test(t3) && !/aynı sayı:/.test(t3), `eşit sayıda da aynılık iddia edilmez: "${t3}"`);
  await c.close(); }
{ // 4) sunucu 404 (V2 kapalı) / ağ hatası: satır boş, liste yerelden çalışmaya devam eder, sunucuda olmayan soru "varmış gibi" yazılmaz
  for (const mod of ["404", "ag"]) {
    const { c, p, hatalar } = await sayfa({ w: 390 }); const L = await istekler(c);
    await c.route(/ara-ozet/, r => mod === "404" ? r.fulfill({ status: 404, contentType: "application/json", body: "{\"error\":\"yok\"}" }) : r.abort());
    await girisli(p); await p.fill("#bankQin", "asal"); await p.waitForTimeout(800);
    ok((await srv_(p)) === "" && (await yerel(p)) > 0 && hatalar.length === 0, `${mod}: sunucu satırı boş, yerel liste çalışır, sayfa hatası yok`);
    await c.close(); }
}
{ // 5) temizleyince satır silinir; yalnız metin dışı süzgeç (kaynak/durum) varsa sunucu sayısı sorulmaz
  const { c, p } = await sayfa({ w: 390 }); const L = await istekler(c); let n = 0;
  await c.route(/ara-ozet/, r => { n++; r.fulfill({ status: 200, contentType: "application/json", body: JSON.stringify({ eslesen: 2, dersler: {}, havuz: "sunucu" }) }); });
  await girisli(p); await p.fill("#bankQin", "asal"); await p.waitForTimeout(700); ok((await srv_(p)) !== "", "yazınca satır dolar");
  await p.click("#bankQx"); await p.waitForTimeout(300); ok((await srv_(p)) === "", "temizleyince satır silinir");
  const once = n; await p.evaluate(() => { UI.bank.st = "wrong"; }); await p.fill("#bankQin", "mol"); await p.waitForTimeout(700);
  ok(n === once && (await srv_(p)) === "", "kapsamı sunucuda temsil edilemeyen süzgeçte (durum) sayı istenmez");
  await c.close(); }
{ // 9) yavaş eski yanıt yeni aramayı EZMEZ: "asal" yanıtı tutulur, "asal sayı" hızlı döner, sonra eskisi bırakılır
  const { c, p } = await sayfa({ w: 390 }); await istekler(c); let birak; const tut = new Promise(r => birak = r);
  await c.route(/ara-ozet/, async r => { const g = JSON.parse(r.request().postData()); if (g.ara === "asal") { await tut; return r.fulfill({ status: 200, contentType: "application/json", body: JSON.stringify({ eslesen: 111, dersler: {}, havuz: "sunucu" }) }); }
    r.fulfill({ status: 200, contentType: "application/json", body: JSON.stringify({ eslesen: 7, dersler: {}, havuz: "sunucu" }) }); });
  await girisli(p); await p.fill("#bankQin", "asal"); await p.waitForTimeout(600); await p.fill("#bankQin", "asal sayı"); await p.waitForTimeout(700);
  birak(); await p.waitForTimeout(500); const t9 = await srv_(p);
  ok(/Hesap bankası \(mobil uygulama\): 7 soru/.test(t9) && !/111/.test(t9), `yavaş eski yanıt yenisini ezmedi: "${t9}"`);
  await c.close(); }
{ // 10) boş arama (1 karakter / boşluk): sayım istenmez, satır boş
  const { c, p } = await sayfa({ w: 390 }); await istekler(c); let n = 0; await c.route(/ara-ozet/, r => { n++; r.fulfill({ status: 200, contentType: "application/json", body: "{\"eslesen\":3}" }); });
  await girisli(p); await p.fill("#bankQin", "a"); await p.waitForTimeout(700); await p.fill("#bankQin", "   "); await p.waitForTimeout(700);
  ok(n === 0 && (await srv_(p)) === "", `boş/1 karakter: istek yok (${n}), satır boş`);
  await c.close(); }
{ // 11) ortak kural: Türkçe harf/büyük-küçük farkı yok sayılır (sunucu aynı tabloyu kullanır; tests/ortak-arama-kurali.test.mjs eşitliği denetler)
  const { c, p } = await sayfa({ w: 390 });
  const say = (k, genis) => p.evaluate(([k, genis]) => { UI.bank.q = k; UI.bank.genis = !!genis; const n = bankFiltered().length; UI.bank.genis = false; return n; }, [k, genis]);
  const a = await say("çember"), b = await say("ÇEMBER"), d = await say("cember"), e = await say("ilk"), f = await say("İLK"), g = await say("ILK"), h = await say("ısı"), i = await say("ISI"), j = await say("isi");
  ok(a > 0 && a === b, `çember/ÇEMBER aynı (${a}/${b}); büyük-küçük farkı yok sayılır`); ok(e > 0 && e === f, `ilk/İLK aynı (${e}/${f})`); ok(h > 0 && h === i, `ısı/ISI aynı (${h}/${i})`);
  ok(d !== a && g !== e && j !== h, `ANA kural katı Türkçe: cember(${d})≠çember(${a}), ILK(${g})≠ilk(${e}), isi(${j})≠ısı(${h})`);
  const gc = await say("cember", true), gi = await say("ISI", true), gj = await say("isi", true);
  ok(gc === (await say("çember", true)) && gc >= a && gi === gj && gi >= h + j, `GENİŞ eşleşme ayrı: cember=çember (${gc}), ısı≈isi (${gi}/${gj})`);
  const metin = await p.evaluate(() => { UI.bank.q = "ısı"; return bankGenisMetni(); }); ok(/Geniş eşleşmeyi göster/.test(metin) && /Tam harfle \d+ soru/.test(metin), "geniş eşleşme önerisi ana sonuçtan AYRI satır: " + metin.replace(/<[^>]+>/g, "").slice(0, 90));
  await c.close(); }
await br.close(); srv.close(); process.exit(kalan);
