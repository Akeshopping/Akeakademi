// Web'in anahtarsız merkezi soru akışı · GERÇEK sunucu kodu + node:sqlite · YALNIZ SENTETİK sorular (gerçek soru metni/anahtarı yok).
// Çalıştırma: node --import ./tests/yardim/ag-kapali.mjs --test tests/web-anahtarsiz.test.mjs
import test from "node:test";
import assert from "node:assert/strict";
import { pathToFileURL } from "node:url";
import { resolve } from "node:path";
import { readFileSync } from "node:fs";
import { kur, tohumla, sizintiBul } from "./yardim/soru-v2.mjs";

const KOK = "https://akeakademi.com";
const T = await kur();
const { giris, api, DB } = T;
await T.hazirla();
tohumla(DB, 30, { onek: "wa", s: "mat", konular: ["Sayılar"], zorluklar: [1, 2, 3] });
DB.db.prepare("UPDATE soru SET kaynak='statik' WHERE id LIKE 'wa%' AND CAST(substr(id, -2) AS INTEGER) % 2 = 0").run();   // yarısı sunucu havuzu (statik), yarısı istemci içi (gomulu)
const dogru = id => DB.db.prepare("SELECT a FROM soru WHERE id = ?").get(id).a;
const sunucuIdleri = () => DB.db.prepare("SELECT id FROM soru WHERE kaynak != 'gomulu' ORDER BY id").all().map(r => r.id);
const cev = (soru, secim) => ({ soru, secim, ts: Date.now() });
const kayit = (c, calisma, sorular, mod = "practice") => api("web-calisma", { cookie: c.cookie, govde: { calisma, sorular, mod } });
const gonder = (c, calisma, cevaplar) => api("web-cevap", { cookie: c.cookie, govde: { calisma, cevaplar } });
const bitir = (c, calisma) => api("web-bitir", { cookie: c.cookie, govde: { calisma } });
const kalanSoru = async c => { const m = await import(pathToFileURL(resolve("functions/api/hesap/[[yol]].js")).href); return (await (await m.onRequest({ request: new Request(KOK + "/api/hesap/kota", { headers: { cookie: c.cookie } }), env: T.env, params: { yol: ["kota"] } })).json()).kalanSoru; };

test("1) web-banka: yalnız kimlik/ders/konu/zorluk/kök/şıklar; a, x, h, json, govde YOK; gömülü satırlar dışarıda; oturumsuz 401", async () => {
  const c = await giris("wa1@ornek.com");
  const r = await api("web-banka", { m: "GET", cookie: c.cookie });
  assert.equal(r.s, 200, JSON.stringify(r.j));
  assert.ok(r.j.sorular.length > 0);
  assert.deepEqual(r.j.sorular.map(q => q.id).sort(), sunucuIdleri(), "yalnız gömülü olmayan satırlar");
  assert.deepEqual(sizintiBul(r.j), [], "yasaklı anahtar yok");
  for (const q of r.j.sorular) { assert.ok(!("a" in q) && !("x" in q)); assert.equal(q.o.length, 5); }
  assert.equal((await api("web-banka", { m: "GET" })).s, 401, "oturumsuz");
});

test("2) pratik: cevap sunucuda KAYDEDİLMEDEN anahtar yok; kayıttan sonra yalnız o sorunun a/x'i döner; cevapsız soru asla", async () => {
  const c = await giris("wa2@ornek.com");
  const ids = sunucuIdleri().slice(0, 5);
  assert.equal((await kayit(c, "calisma-wa2-0123456789", ids)).s, 200);
  const bos = await gonder(c, "calisma-wa2-0123456789", []);
  assert.deepEqual(bos.j.sonuc || [], [], "cevap yokken anahtar yok");
  const r = await gonder(c, "calisma-wa2-0123456789", [cev(ids[0], (dogru(ids[0]) + 1) % 5)]);
  assert.equal(r.s, 200);
  assert.equal(r.j.sonuc.length, 1);
  assert.equal(r.j.sonuc[0].soru, ids[0]);
  assert.equal(r.j.sonuc[0].a, dogru(ids[0]));
  assert.equal(r.j.sonuc[0].dogru, false);
  assert.ok(!JSON.stringify(r.j).includes(ids[1]), "cevaplanmamış sorunun hiçbir izi yok");
});

test("3) aynı istek tekrarı ikinci hak harcamaz ve aynı anahtarı verir", async () => {
  const c = await giris("wa3@ornek.com");
  const ids = sunucuIdleri().slice(0, 4);
  const k0 = await kalanSoru(c);
  assert.equal((await kayit(c, "calisma-wa3-0123456789", ids)).s, 200);
  const k1 = await kalanSoru(c);
  assert.equal(k0 - k1, 4, "hak bir kez ayrıldı");
  assert.equal((await kayit(c, "calisma-wa3-0123456789", ids)).s, 200, "çalışma kaydı tekrarı");
  const g = [cev(ids[0], dogru(ids[0]))];
  const a = await gonder(c, "calisma-wa3-0123456789", g), b = await gonder(c, "calisma-wa3-0123456789", g);
  assert.deepEqual([a.j.kaydedilen, b.j.kaydedilen, b.j.tekrar], [1, 0, 1]);
  assert.equal(b.j.sonuc[0].a, a.j.sonuc[0].a, "tekrarda aynı anahtar");
  assert.equal(await kalanSoru(c), k1, "tekrar hiçbir hak düşürmez");
});

test("4) sınav: bitişten ÖNCE hiçbir anahtar yok; web-bitir anahtarı verir, tekrar bitirme aynı yanıt/hak yok; bitişten sonra cevap 409", async () => {
  const c = await giris("wa4@ornek.com");
  const ids = sunucuIdleri().slice(0, 6);
  assert.equal((await kayit(c, "calisma-wa4-0123456789", ids, "exam")).s, 200);
  const r = await gonder(c, "calisma-wa4-0123456789", ids.slice(0, 3).map(id => cev(id, dogru(id))));
  assert.equal(r.s, 200);
  assert.equal(r.j.sonuc, undefined, "sınavda cevap yanıtı anahtar taşımaz");
  assert.ok(!/"a":|"x":/.test(JSON.stringify(r.j)));
  const b = await bitir(c, "calisma-wa4-0123456789");
  assert.equal(b.s, 200);
  assert.deepEqual(b.j.sonuc.map(z => z.soru).sort(), ids.slice(0, 3).sort(), "yalnız cevaplananlar");
  assert.ok(b.j.sonuc.every(z => z.dogru === true && Number.isInteger(z.a)));
  const k = await kalanSoru(c);
  const b2 = await bitir(c, "calisma-wa4-0123456789");
  assert.deepEqual(b2.j, b.j, "tekrar bitirme aynı yanıt");
  assert.equal(await kalanSoru(c), k);
  assert.equal((await gonder(c, "calisma-wa4-0123456789", [cev(ids[4], 0)])).s, 409, "anahtar görüldükten sonra yeni cevap kabul edilmez");
});

test("5) başkasının çalışması / olmayan çalışma / kötü girdi: web-bitir 404-400, çapraz hesap yok", async () => {
  const c = await giris("wa5@ornek.com"), d = await giris("wa5b@ornek.com");
  const ids = sunucuIdleri().slice(0, 2);
  await kayit(c, "calisma-wa5-0123456789", ids);
  assert.equal((await bitir(d, "calisma-wa5-0123456789")).s, 404);
  assert.equal((await bitir(c, "kısa")).s, 400);
  assert.equal((await api("web-bitir", { cookie: c.cookie, govde: { calisma: "calisma-wa5-0123456789", fazla: 1 } })).s, 400);
  assert.equal((await api("web-bitir", { govde: { calisma: "calisma-wa5-0123456789" } })).s, 401);
});

test("6) /api/sorular: V2 açıkken a/x ASLA dönmez; AKE_ESKI_ANAHTARLI_UC=1 geri dönüşü; V2 kapalıyken eski davranış", async () => {
  const mod = await import(pathToFileURL(resolve("functions/api/sorular.js")).href);
  const q = { id: "SENT-ESKI-1", s: "mat", t: "Sayılar", d: 1, q: "SENTETIK-KOK", o: ["a", "b", "c", "d", "e"], a: 2, x: "SENTETIK-COZUM" };
  DB.db.prepare("INSERT INTO soru (id, s, t, d, json, durum, tarih, karar) VALUES (?, 'mat', 'Sayılar', 1, ?, 'onayli', 1, 1)").run(q.id, JSON.stringify(q));
  const cagir = env => mod.onRequest({ request: new Request(KOK + "/api/sorular"), env }).then(r => r.json());
  const acik = JSON.stringify(await cagir(T.env));
  assert.ok(!/"a":|"x":/.test(acik) && acik.includes("SENT-ESKI-1"), "V2 açık: soru var, anahtar yok");
  assert.ok(!acik.includes("SENTETIK-COZUM"));
  const geri = JSON.stringify(await cagir({ ...T.env, AKE_ESKI_ANAHTARLI_UC: "1" }));
  assert.ok(geri.includes("SENTETIK-COZUM"), "geri dönüş anahtarı yalnız bilinçli açılırsa eski davranış");
  const kapali = JSON.stringify(await cagir({ ...T.env, AKE_SORU_V2: "0" }));
  assert.ok(kapali.includes("SENTETIK-COZUM"), "V2 kapalı: eski davranış değişmedi");
});

test("7) /sorular/*.json: V2 açıkken 404 + no-store (kodlu/çift eğik çizgi biçimleri dahil); kapalıyken ve geri dönüşte geçer; _routes.json bu dosyaları Functions dışında bırakmaz", async () => {
  const mod = await import(pathToFileURL(resolve("functions/_middleware.js")).href);
  const dene = async (yol, env) => { let gecti = 0; const r = await mod.onRequest({ request: new Request(KOK + yol), env, next: () => { gecti++; return new Response("dosya"); } }); return { s: r.status, gecti, cc: r.headers.get("cache-control") || "" }; };
  for (const y of ["/sorular/pilot-100.json", "/sorular/r01.json", "/sorular/ake-mat-200.json", "//sorular/liste.json", "/%73orular/ake-yks-02-200.json", "/sorular/a/../r01.json", "/SORULAR/R01.JSON"]) {
    const a = await dene(y, T.env); assert.deepEqual([a.s, a.gecti], [404, 0], y); assert.match(a.cc, /no-store/);
  }
  for (const env of [{ ...T.env, AKE_SORU_V2: "0" }, { ...T.env, AKE_ESKI_ANAHTARLI_UC: "1" }, undefined]) assert.deepEqual((await dene("/sorular/pilot-100.json", env)).gecti, 1, "V2 kapalı / geri dönüş / env yok: dosya geçer");
  assert.equal((await dene("/index.html", T.env)).gecti, 1, "diğer yollar etkilenmez");
  const rota = JSON.parse(readFileSync("_routes.json", "utf8"));
  assert.ok(!rota.exclude.some(e => e.startsWith("/sorular/")), "soru dosyaları Functions'ı atlamaz");
  assert.deepEqual(rota.include, ["/*"]);
});

test("8) service worker: önbellek sürümü yükseldi (eski anahtarlı kopyalar silinir) ve /sorular/ önbelleğe alınmaz", () => {
  const w = readFileSync("sw.js", "utf8");
  assert.match(w, /const V = "ake-s3"/);
  assert.match(w, /pathname\.startsWith\("\/sorular\/"\)/);
});

test("9) istemci: anahtarsız yol kodda var ve eski yol anahtarsız sunucu havuzu açıkken kapalı (yapısal kontrol)", () => {
  const h = readFileSync("index.html", "utf8");
  assert.ok(/async function srvAcikla\(/.test(h) && /async function srvBitir\(/.test(h) && /async function srvBankaYukle\(/.test(h));
  assert.ok(/if \(SRV\.durum === "acik"\) return;/.test(h), "fabrikaYukle açıkken statik dosya istemez");
  assert.ok(/if \(await srvBankaYukle\(\)\) return;/.test(h), "/api/sorular yoluna gidilmez");
  assert.ok(/q\.sv === 1 && q\.a == null/.test(h));
});
