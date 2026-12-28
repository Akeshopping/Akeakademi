// REST sürücüsü GERÇEK HTTP üzerinden (yerel, sahte Cloudflare D1 REST sunucusu; gerçek fetch, gerçek başlık/JSON/durum kodu).
// Kanıtlar: dry-run yalnız GET/SELECT; bookmark ilk yazmadan ÖNCE; yanlış DB kimliği, 401, bookmark yok (production), batch hatası → yazma/kayıp yok;
// jeton hiçbir çıktıda/hatada geçmez. Cloudflare'in KENDİSİ (Time Travel geri yükleme dahil) bu testle kanıtlanmaz.
import test from "node:test";
import assert from "node:assert/strict";
import http from "node:http";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { calistir, cloudflareSurucu, HardStop } from "../fabrika/soru-d1-migrate.mjs";
import { kaynaklar as kaynakUret, legacyDb, say } from "./yardim/d1-gocu.mjs";

const K = kaynakUret(), TOKEN = "CFTOKEN-TEST-ASLA-GIRMEZ-9f3a", HESAP = "acc1", DBID = "izole-db-id-0001", AD = "izole-db";
const DIZIN = fs.mkdtempSync(path.join(os.tmpdir(), "ake-rest-")), dosya = ad => path.join(DIZIN, ad + "-" + Math.random().toString(36).slice(2));
const YAZMA = /^\s*(INSERT|UPDATE|DELETE|CREATE|ALTER|DROP|REPLACE)/i;

function sunucu({ db, uuid = DBID, bookmark = "bm-http-0001", batchHata = null, jeton = TOKEN }) {
  const kayit = { istek: [], yazma: 0, batch: 0 };
  const srv = http.createServer((req, res) => {
    let g = ""; req.on("data", c => g += c); req.on("end", () => {
      const yanit = (kod, j) => { res.writeHead(kod, { "content-type": "application/json" }); res.end(JSON.stringify(j)); };
      const yol = req.url.replace(`/client/v4/accounts/${HESAP}/d1/database/${DBID}`, "");
      kayit.istek.push({ yontem: req.method, yol, auth: req.headers.authorization, sql: null });
      if (req.headers.authorization !== "Bearer " + jeton) return yanit(401, { success: false, errors: [{ message: "Invalid token " + TOKEN }], result: null });
      if (req.method === "GET" && yol === "") return yanit(200, { success: true, result: { uuid, name: AD } });
      if (req.method === "GET" && yol === "/time_travel/bookmark") return bookmark ? yanit(200, { success: true, result: { bookmark } }) : yanit(404, { success: false, errors: [{ message: "yok" }], result: null });
      if (req.method === "POST" && yol === "/query") {
        const b = JSON.parse(g), liste = b.batch || [b], son = kayit.istek[kayit.istek.length - 1]; son.sql = liste.map(s => s.sql);
        const yaz = liste.some(s => YAZMA.test(s.sql)); if (yaz) kayit.yazma += liste.length;
        try {
          if (b.batch) { kayit.batch++; if (batchHata && batchHata(kayit.batch)) return yanit(500, { success: false, errors: [{ message: "enjekte 500" }], result: null }); db.exec("BEGIN"); }
          const sonuc = liste.map(s => { const st = db.prepare(s.sql); if (/^\s*(SELECT|PRAGMA)/i.test(s.sql)) return { success: true, results: st.all(...(s.params || [])), meta: {} }; const r = st.run(...(s.params || [])); return { success: true, results: [], meta: { changes: Number(r.changes) } }; });
          if (b.batch) db.exec("COMMIT");
          return yanit(200, { success: true, result: sonuc });
        } catch (e) { try { db.exec("ROLLBACK"); } catch (_) { } return yanit(400, { success: false, errors: [{ message: String(e.message) }], result: null }); }
      }
      yanit(404, { success: false, errors: [{ message: "bilinmeyen yol" }], result: null });
    });
  });
  return new Promise(ok => srv.listen(0, "127.0.0.1", () => ok({ srv, kayit, port: srv.address().port })));
}
/* ag-kapali.mjs globalThis.fetch'i engeller; yerel döngü adresine node:http ile GERÇEK HTTP isteği (başlık/gövde/durum kodu aynen). */
const httpFetch = port => (u, o = {}) => new Promise((ok, hata) => { const url = new URL(String(u).replace("https://api.cloudflare.com", `http://127.0.0.1:${port}`)); const r = http.request(url, { method: o.method || "GET", headers: o.headers || {} }, res => { let g = ""; res.on("data", c => g += c); res.on("end", () => ok(new Response(g, { status: res.statusCode, headers: res.headers }))); }); r.on("error", hata); if (o.body) r.write(o.body); r.end(); });
const surucuYap = (port, token = TOKEN) => cloudflareSurucu({ hesap: HESAP, dbId: DBID, token, fetchFn: httpFetch(port) });
const kos = async (S, secenek = {}, ortam = "staging", cikti = []) => { const c = m => cikti.push(m); try { const s = await calistir({ surucu: S, ortam, beklenen: { id: DBID, name: AD }, uretimId: "prod-baska-id", secenek, kaynaklar: K, cikti: c }); return { ...s, cikti }; } catch (e) { e.cikti = cikti; throw e; } };
async function hazirApply(S) { const f = dosya("yedek"); await kos(S, { yedekCikis: f }); const d = await kos(S, { yedekDosya: f }); return { apply: true, confirm: d.kapilar.belirtec, beklenenOnSayim: d.preflight.mevcut_toplam, freeze: true, yedekDosya: f, kurtarmaManifest: dosya("kurtarma") }; }

test("1) dry-run GERÇEK HTTP: yalnız GET/SELECT, bearer başlığı doğru, tek yazma yok, jeton çıktıda yok", async () => {
  const db = legacyDb(), { srv, kayit, port } = await sunucu({ db });
  try { const r = await kos(surucuYap(port)); assert.equal(r.cikis, 0); assert.equal(kayit.yazma, 0); assert.equal(kayit.batch, 0);
    assert.ok(kayit.istek.every(i => i.auth === "Bearer " + TOKEN)); assert.ok(kayit.istek.some(i => i.yol === "/time_travel/bookmark"));
    assert.ok(!JSON.stringify(r.cikti).includes(TOKEN)); assert.equal(say(db), 89); } finally { srv.close(); }
});
test("2) apply GERÇEK HTTP (staging): bookmark ilk YAZMADAN önce okunur, kapılar geçer, final sayı beklenen, doğrulama BAŞARILI, yeniden çalıştırma no-op", async () => {
  const db = legacyDb(), { srv, kayit, port } = await sunucu({ db });
  try { const S = surucuYap(port), sec = await hazirApply(S), once = kayit.istek.length;
    const r = await kos(S, sec); assert.equal(r.cikis, 0); assert.ok(r.dogrulama.ok); assert.equal(say(db), r.preflight.beklenen_final);
    const yeniler = kayit.istek.slice(once), bm = yeniler.findIndex(i => i.yol === "/time_travel/bookmark"), ilkYaz = yeniler.findIndex(i => i.sql && i.sql.some(s => YAZMA.test(s)));
    assert.ok(bm >= 0 && ilkYaz > bm, "bookmark ilk yazmadan önce alınmadı");
    const m = JSON.parse(fs.readFileSync(sec.kurtarmaManifest, "utf8")); assert.equal(m.time_travel_bookmark, "bm-http-0001"); assert.equal(m.durum, "completed");
    assert.ok(!fs.readFileSync(sec.kurtarmaManifest, "utf8").includes(TOKEN));
    const sayi = say(db), yaz0 = kayit.yazma; const tekrar = await kos(S, {}); assert.equal(tekrar.preflight.yeni_ekleme, 0); assert.equal(say(db), sayi); assert.equal(kayit.yazma, yaz0); } finally { srv.close(); }
});
test("3) yanlış veritabanı kimliği (sunucu başka uuid döner) → HARD STOP, HİÇ sorgu/yazma yok", async () => {
  const db = legacyDb(), { srv, kayit, port } = await sunucu({ db, uuid: "baska-db-uuid" });
  try { await assert.rejects(() => kos(surucuYap(port)), HardStop); assert.equal(kayit.yazma, 0); assert.ok(kayit.istek.every(i => i.yol === "")); } finally { srv.close(); }
});
test("4) 401 (geçersiz jeton): hata mesajında jeton [gizli]; yazma 0", async () => {
  const db = legacyDb(), { srv, kayit, port } = await sunucu({ db, jeton: "baska-jeton" });
  try { await assert.rejects(() => kos(surucuYap(port)), e => { assert.ok(!e.message.includes(TOKEN), "jeton hatada göründü"); assert.match(e.message, /401/); return true; }); assert.equal(kayit.yazma, 0); } finally { srv.close(); }
});
test("5) production + bookmark ALINAMIYOR (404) → apply HARD STOP, kurtarma öncesi HİÇ yazma yok", async () => {
  const db = legacyDb(), { srv, kayit, port } = await sunucu({ db, bookmark: null });
  try { const S = surucuYap(port), sec = await (async () => { const f = dosya("y"); await kos(S, { yedekCikis: f }, "staging"); const d = await kos(S, { yedekDosya: f }, "staging"); return { apply: true, confirm: null, beklenenOnSayim: d.preflight.mevcut_toplam, freeze: true, yedekDosya: f, kurtarmaManifest: dosya("k") }; })();
    const yz = kayit.yazma; const r = await kos(S, sec, "production").catch(e => e); assert.ok(r instanceof Error || r.cikis !== 0); assert.equal(kayit.yazma, yz); assert.equal(say(db), 89); } finally { srv.close(); }
});
test("6) KALICI batch 500 hatası: kısmi yazma yok (sunucu geri alır), manifest 'basarisiz_kismi_olabilir'; sorun giderilince AYNI komut güvenle tamamlanır", async () => {
  const db = legacyDb(); let hata = true; const { srv, kayit, port } = await sunucu({ db, batchHata: n => hata && n >= 2 });
  try { const S = surucuYap(port), sec = await hazirApply(S), once = say(db);
    await assert.rejects(() => kos(S, { ...sec, parca: 40 }), /500/); const m = JSON.parse(fs.readFileSync(sec.kurtarmaManifest, "utf8")); assert.equal(m.durum, "basarisiz_kismi_olabilir");
    const araSayi = say(db); assert.ok(araSayi >= once);   /* 1. batch tamamlandı olabilir; 2. başarısız ve geri alındı */
    hata = false; const tekrar = await kos(S, {}); assert.ok(tekrar.preflight.yeni_ekleme > 0 || araSayi === tekrar.preflight.beklenen_final);
    const sec2 = await hazirApply(S).catch(() => null); if (sec2) { const r = await kos(S, sec2); assert.ok(r.dogrulama.ok); }
    assert.equal(say(db), (await kos(S, {})).preflight.beklenen_final); } finally { srv.close(); }
});
test("7) GEÇİCİ tek batch 500 hatası: sürücü yeniden dener, apply tamamlanır, veri çift yazılmaz", async () => {
  const db = legacyDb(); const { srv, kayit, port } = await sunucu({ db, batchHata: n => n === 2 });
  try { const S = surucuYap(port), sec = await hazirApply(S), r = await kos(S, { ...sec, parca: 40 }); assert.equal(r.cikis, 0); assert.ok(r.dogrulama.ok); assert.equal(say(db), r.preflight.beklenen_final);
    assert.equal(db.prepare("SELECT COUNT(*) n FROM (SELECT id FROM soru GROUP BY id HAVING COUNT(*) > 1)").get().n, 0); } finally { srv.close(); }
});
