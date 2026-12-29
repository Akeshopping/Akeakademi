// Günün konu önerisi, web tarafı (oneri-akisi.json): gerçek index.html, sahte sunucu, uydurma hesaplar. Ağ ve gerçek veri yok. Uygulama tarafı: mobile/test/oneri_test.dart
// node tasarim-2.2/onizleme/oneri-web.mjs        karşılaştırır (CHROME_YOLU gerekebilir)
// node tasarim-2.2/onizleme/oneri-web.mjs --yaz  "gunler"i siteden yeniden okur (site kuralı bilerek değiştiyse); ardından ornek-json.mjs çalıştırılır
import { createRequire } from "module"; import http from "node:http"; import { readFileSync, writeFileSync } from "node:fs";
const require = createRequire(process.cwd() + "/"), pw = require("playwright"), KOK = process.cwd(), YOL = new URL("./oneri-akisi.json", import.meta.url), L = JSON.parse(readFileSync(YOL, "utf8")), YAZ = process.argv.includes("--yaz");
const TUR = { webp: "image/webp", svg: "image/svg+xml", woff2: "font/woff2", js: "text/javascript", json: "application/json" };
const SORULAR = Object.entries(L.havuz).flatMap(([s, k]) => k.map((t, i) => ({ id: `o-${s}-${i}`, s, t, d: 2, q: `Örnek soru ${s} ${i}`, o: ["1", "2", "3", "4", "5"] })));
const konular = h => ({ ...(h.hepsi ? Object.fromEntries(SORULAR.map(q => [q.s + "|" + q.t, h.hepsi])) : {}), ...h.konular });
let H = L.hesaplar[0], GECIK = 0;
const srv = http.createServer((q, r) => {
  const p = q.url.split("?")[0], J = (k, o, g = 0) => setTimeout(() => { r.writeHead(k, { "content-type": "application/json" }); r.end(JSON.stringify(o)); }, g);
  if (p === "/") { r.writeHead(200, { "content-type": "text/html; charset=utf-8" }); return r.end(readFileSync("index.html")); }
  if (p === "/api/hesap/ben") return J(200, { kullanici: { id: "ornek-" + L.hesaplar.indexOf(H), ad: "Örnek", eposta: "o@ornek.test" }, paket: H.paket ? { plan: "premium", bitis: "2027-06-30" } : null, kullanim: { mesaj: 0, guclu: 0 }, limit: { mesaj: 0, guclu: 0 }, ucretsiz: H.paket ? { sinirsiz: true } : { kalanSoru: 20, kalanDeneme: 1 }, ayar: {} }, GECIK);
  if (p.startsWith("/api/hesap/veri")) return q.method === "GET" ? J(200, { alanlar: { profile: { _u: 1, profile: { name: "Örnek", ok: true, alan: H.alan, gunluk: H.gunluk } }, stats: { _u: 1, _g: 1, _ev: [], daily: {}, topic: konular(H), tr: {} }, exams: { _u: 1, exams: [] }, mistakes: { _u: 1, mistakes: {} }, plan: { _u: 1, plan: { tasks: [] } } }, u: { profile: 1, stats: 1, exams: 1, mistakes: 1, plan: 1 } }, GECIK) : J(200, { ok: true, u: Date.now() });
  if (p === "/api/sorular") return J(200, { sorular: SORULAR, izinli: SORULAR.map(x => x.id), s: 1 }, GECIK);
  if (p.startsWith("/api/")) return J(404, { error: "yok" });
  try { const b = readFileSync(KOK + p); r.writeHead(200, { "content-type": TUR[p.split(".").pop()] || "text/plain" }); r.end(b); } catch (e) { r.writeHead(404); r.end(); }
}).listen(0); await new Promise(o => srv.on("listening", o));
const br = await pw.chromium.launch({ executablePath: process.env.CHROME_YOLU, args: ["--no-sandbox"] });
let kotu = 0, say = 0; const bak = (ad, b, g) => { const ok = JSON.stringify(b) === JSON.stringify(g); say++; if (!ok) { kotu++; console.log("KALDI |", ad, "|", JSON.stringify(g), "beklenen", JSON.stringify(b)); } return ok; };
const oku = p => p.evaluate(() => ({ gp: JSON.parse(LS.get("ake.gp") || "{}").w, hedef: +document.querySelector(".hedef-say").innerText.split("/")[1], alt: document.querySelector(".rota-odak .hedef-alt").innerText.trim(),
  satir: [...document.querySelectorAll(".today .gtask")].map(x => [x.querySelector(".t").innerText, (x.querySelector(".g-durum") || x.querySelector("button")).innerText]).filter(x => !/^Mini .* denemesi$/.test(x[0])) }));
const anahtar = w => (w || []).map(x => x.s + "|" + x.t);
for (const h of L.hesaplar) {
  H = h; const once = kotu, gunler = {};
  const c = await br.newContext({ viewport: { width: 390, height: 844 }, serviceWorkers: "block", timezoneId: "Europe/Istanbul", locale: "tr-TR" });
  await c.addInitScript(() => { localStorage.setItem("ake.intro", "1"); localStorage.setItem("ake.acilis", "yok"); });
  await c.route(/^https:\/\//, r => r.fulfill({ status: 200, body: "", contentType: "text/css" }));
  const p = await c.newPage(); p.on("pageerror", e => { kotu++; console.log("SAYFA HATASI", e.message); });
  // 1) yeni cihaz: hesap ve soru havuzu gecikmeli gelir; ilk çizimdeki boş seçim günü kilitlememeli
  GECIK = 300; await p.clock.setFixedTime(new Date("2027-01-15T12:00:00+03:00")); await p.goto(`http://localhost:${srv.address().port}/#bugun`);
  await p.waitForFunction(() => HESAP.hazir && cloud.state === "cloud" && allQ().length > 0 && LS.get("ake.gp"), null, { timeout: 15000 }).catch(() => {}); await p.waitForTimeout(400);
  const ilk = await oku(p); if (!YAZ) bak(h.ad + " · yeni cihazda ilk açılış", h.gunler["15"], anahtar(ilk.gp)); bak(h.ad + " · günlük hedef", h.hedef, ilk.hedef);
  await p.reload(); await p.waitForTimeout(1200); bak(h.ad + " · yeniden açınca aynı konular", anahtar(ilk.gp), anahtar((await oku(p)).gp));
  // 2) ayın bütün günleri ve günün adımları
  for (let g = 1; g <= 31; g++) {
    await p.clock.setFixedTime(new Date(`2027-01-${String(g).padStart(2, "0")}T12:00:00+03:00`));
    for (const [i, a] of h.adimlar.entries()) {
      await p.evaluate(([k, a, hedef, ilk]) => {
        if (ilk) { S.topic = JSON.parse(JSON.stringify(k)); LS.del("ake.gp"); gunlukProgram(); }
        const w = JSON.parse(LS.get("ake.gp")).w, d = S.daily[dayKey()] = { q: a.hedefTamam ? hedef : Math.min(hedef - 1, a.biten.length * 10), c: 0, tp: {} };
        a.biten.forEach(n => { const x = w[n].s + "|" + w[n].t; d.tp[x] = 10; S.topic[x] = [9, 1, 0]; });   // konu çözülünce hem "yeni" olmaktan hem zayıf olmaktan çıkar: günün konuları yine de değişmemeli
        render();
      }, [konular(h), a, h.hedef, i === 0]);
      const o = await oku(p), w = anahtar(o.gp); if (i === 0) gunler[g] = w;
      const ad = await p.evaluate(l => l.map(x => { const [s, t] = x.split("|"); return [SUBJ[s].n, t]; }), w), yer = `${h.ad} · ${g}. gün · ${i + 1}. adım`;
      bak(yer + " · konular", YAZ ? gunler[g] : h.gunler[g], w);
      bak(yer + " · kart", a.sirada === null ? "Haftalık mini deneme hazır" : a.sirada === "hedef" ? "Sırada karışık test" : `Sırada ${ad[a.sirada].join(", ")}`, o.alt);
      bak(yer + " · liste", ad.map((x, n) => [x.join(": "), a.biten.includes(n) ? "Tamam" : n === a.sirada ? "Sırada" : "Çöz"]), o.satir);
    }
  }
  if (YAZ) h.gunler = gunler; await c.close(); console.log(kotu === once ? "GEÇTİ" : "KALDI", "|", h.ad);
}
await br.close(); srv.close();
if (YAZ && !kotu) writeFileSync(YOL, JSON.stringify(L, null, 1).replace(/\[\n\s+([^\[\]{}]*?)\n\s+\]/g, (_, x) => "[" + x.replace(/\n\s+/g, " ") + "]") + "\n");
console.log(kotu ? `${kotu} fark / ${say} denetim` : `Web: ${say} denetim geçti${YAZ ? ", liste yazıldı" : ""}`); process.exit(kotu ? 1 : 0);
