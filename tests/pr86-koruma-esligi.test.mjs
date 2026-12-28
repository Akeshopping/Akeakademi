// PR #86'nın (web anahtarsız merkezi akış) verdiği her koruma yayın adayında da var mı? #86'nın 9 senaryosu adayın sözleşmesiyle + ek saldırı durumları.
// GERÇEK sunucu kodu + node:sqlite; yalnız sentetik sorular. Sızıntı ölçütü: yanıtta "COZUM-<kimlik>" metni ya da a/x alanı.
// Karşılaştırma tablosu ve #86'ya özgü araçlar: docs/pr86-karsilastirma.md
import test from "node:test"; import assert from "node:assert/strict"; import { readFileSync } from "node:fs";
import { kur, tohumla, sizintiBul, belgele } from "./yardim/soru-v2.mjs";
import { onRequest as sorularUcu } from "../functions/api/sorular.js";
import { onRequest as araKatman } from "../functions/_middleware.js";
import { onRequest as hesapUcu } from "../functions/api/hesap/[[yol]].js";

const KOK = "https://akeakademi.com", T = await kur(); await T.hazirla(); tohumla(T.DB, 60, { onek: "es" });
T.DB.db.exec("UPDATE soru SET kaynak = 'statik'");
const ID = [...Array(60)].map((_, i) => "es-" + i), tek = (s, ...a) => T.DB.db.prepare(s).get(...a), A = id => tek("SELECT a FROM soru WHERE id = ?", id).a;
const post = (c, yol, govde) => T.api(yol, { cookie: c && c.cookie, govde });
const ac = (c, calisma, sorular, mod = "practice", ek = {}) => post(c, "web-calisma", { calisma, sorular, mod, ...ek });
const cevapla = (c, calisma, l) => post(c, "web-cevap", { calisma, cevaplar: l.map(([soru, secim]) => ({ soru, secim, ts: Date.now() })) });
const cozumler = r => ID.filter(id => r.t.includes(`"COZUM-${id}"`));
const kalan = async c => (await (await hesapUcu({ request: new Request(KOK + "/api/hesap/kota", { headers: { cookie: c.cookie } }), env: T.env, params: { yol: ["kota"] } })).json()).kalanSoru;

test("E1) soru listesi cevapsız: V2 açık, kapalı ve #86'nın geri dönüş bayrağıyla da a/x çıkmaz", async () => {
  const eski = { id: "ESKI-1", s: "mat", t: "Sayılar", d: 1, q: "KOK", o: ["a", "b", "c", "d", "e"], a: 2, x: "COZUM-ESKI" };
  T.DB.db.prepare("INSERT INTO soru (id, s, t, d, json, durum, tarih, karar, govde, a, x) VALUES ('ESKI-1', 'mat', 'Sayılar', 1, ?, 'onayli', 1, 1, ?, 2, 'COZUM-ESKI')").run(JSON.stringify(eski), JSON.stringify({ q: eski.q, o: eski.o })); belgele(T.DB.db, "id = 'ESKI-1'");   // json'unda cevap duran eski satır (canlıda 89 tane)
  for (const env of [T.env, { ...T.env, AKE_SORU_V2: "0" }, { ...T.env, AKE_SORU_V2: "0", AKE_ESKI_ANAHTARLI_UC: "1" }]) {
    const j = await (await sorularUcu({ request: new Request(KOK + "/api/sorular"), env })).json();
    assert.ok(j.sorular.some(q => q.id === "ESKI-1") && j.sorular.length > 30); assert.deepEqual(sizintiBul(j), []); assert.ok(!JSON.stringify(j).includes("COZUM-"));
  }
  T.DB.db.exec("DELETE FROM soru WHERE id = 'ESKI-1'");
});

test("E2) alıştırma: cevap kaydedilmeden anahtar yok; sonra yalnız o soru; cevap kilitli; bitirme çağrısı cevapsızları açmaz", async () => {
  const c = await T.giris("e2@ornek.com"), k = "calisma-e2-0123456789", l = ID.slice(0, 5); T.premiumYap(c.kid);
  const r0 = await ac(c, k, l); assert.equal(r0.s, 200); assert.deepEqual(cozumler(r0), []);
  assert.equal((await post(c, "web-cevap", { calisma: k, cevaplar: [] })).s, 400, "boş cevapla anahtar istenemez");
  const yanlis = (A(l[0]) + 1) % 5, r = await cevapla(c, k, [[l[0], yanlis]]);
  assert.deepEqual(cozumler(r), [l[0]]); assert.deepEqual(r.j.anahtarlar.map(x => [x.soru, x.a, x.dogru]), [[l[0], A(l[0]), false]]);
  const r2 = await cevapla(c, k, [[l[0], A(l[0])]]); assert.deepEqual([r2.j.kaydedilen, r2.j.tekrar], [0, 1]);
  assert.equal(tek("SELECT secim FROM soru_oturum_soru WHERE soru_id = ?", l[0]).secim, yanlis, "çözümü gören cevabını düzeltemez");
  assert.deepEqual(cozumler(await post(c, "web-bitir", { calisma: k })), [l[0]]);
});

test("E3) deneme: bitişe kadar hiçbir uçtan anahtar yok; bitiş idempotent; sonra cevap 409 ve kayıt değişmez", async () => {
  const c = await T.giris("e3@ornek.com"), k = "calisma-e3-0123456789", l = ID.slice(5, 11); T.premiumYap(c.kid);
  assert.equal((await ac(c, k, l, "exam")).s, 200);   // surum alanı YOK: eski istemci de aynı kurala uyar
  for (const r of [await cevapla(c, k, l.slice(0, 3).map(id => [id, A(id)])), await ac(c, k, l, "exam"), await ac(c, k, l, "practice"), await cevapla(c, k, [[l[0], 0]])]) assert.deepEqual(cozumler(r), []);
  for (const yol of ["cevap", "bitir", "devam"]) { const o = tek("SELECT id FROM soru_oturum WHERE istek = ?", "web-" + k).id, r = await post(c, yol, yol === "cevap" ? { oturum: o, soru: l[0], secim: 0 } : { oturum: o }); assert.equal(r.s, 404, yol + ": uygulama ucundan web denemesi açılamaz"); assert.deepEqual(cozumler(r), []); }
  const b = await post(c, "web-bitir", { calisma: k }), b2 = await post(c, "web-bitir", { calisma: k });
  assert.deepEqual(cozumler(b), l); assert.deepEqual(b2.j, b.j);
  assert.equal((await cevapla(c, k, [[l[5], A(l[5])]])).s, 409); assert.equal(tek("SELECT secim FROM soru_oturum_soru WHERE soru_id = ?", l[5]).secim, null);
});

test("E4) bitiş ile cevap yarışı: anahtar verildikten sonra yazılmış cevap kalmaz", async () => {
  const c = await T.giris("e4@ornek.com"), k = "calisma-e4-0123456789", l = ID.slice(11, 21); T.premiumYap(c.kid); await ac(c, k, l, "exam");
  const [b] = await Promise.all([post(c, "web-bitir", { calisma: k }), ...l.map(id => cevapla(c, k, [[id, A(id)]]))]);
  const verilen = new Map(b.j.anahtarlar.map(x => [x.soru, x.secim]));
  for (const id of l) assert.equal(tek("SELECT secim FROM soru_oturum_soru WHERE soru_id = ?", id).secim, verilen.get(id), id);
});

test("E5) listede olmayan soru, başka hesap, olmayan çalışma, fazladan alan, oturumsuz istek: anahtar yok", async () => {
  const c = await T.giris("e5@ornek.com"), d = await T.giris("e5b@ornek.com"), k = "calisma-e5-0123456789"; await ac(c, k, ID.slice(21, 23));
  const r = await cevapla(c, k, [["es-50", 0]]); assert.deepEqual([cozumler(r), r.j.izinsizSoru], [[], ["es-50"]]);
  assert.equal((await post(d, "web-bitir", { calisma: k })).s, 404); assert.equal((await cevapla(d, k, [[ID[21], 0]])).s, 404);
  assert.equal((await post(c, "web-bitir", { calisma: k, fazla: 1 })).s, 400); assert.equal((await post(c, "web-bitir", { calisma: "kısa" })).s, 400);
  assert.equal((await post(null, "web-bitir", { calisma: k })).s, 401);
});

test("E6) kota: tekrar istek ve tekrar cevap ek hak düşürmez; eşzamanlı istekler 20 sınırını aşmaz; deneme ayda 1", async () => {
  const c = await T.giris("e6@ornek.com"), k = "calisma-e6-0123456789", l = ID.slice(23, 27), once = await kalan(c);
  await ac(c, k, l); assert.equal(once - await kalan(c), 4); await ac(c, k, l); await cevapla(c, k, [[l[0], 0]]); await cevapla(c, k, [[l[0], 1]]); await post(c, "web-bitir", { calisma: k });
  assert.equal(once - await kalan(c), 4);
  const e = await T.giris("e6b@ornek.com"); await Promise.all([1, 2, 3, 4].map(i => ac(e, `calisma-e6b${i}-0123456789`, ID.slice(i * 10, i * 10 + 10))));
  assert.equal(await kalan(e), 0); assert.equal(tek("SELECT SUM(adet) n FROM soru_oturum WHERE kid = ? AND filtre = 'web'", e.kid).n, 20);
  assert.equal((await ac(e, "calisma-e6c-0123456789", ID.slice(0, 3))).s, 402);
  const f = await T.giris("e6d@ornek.com"); assert.equal((await ac(f, "calisma-e6d1-0123456789", ID.slice(0, 5), "exam")).s, 200); assert.equal((await ac(f, "calisma-e6d2-0123456789", ID.slice(0, 5), "exam")).s, 402);
});

test("E7) cevaplı /sorular/*.json: kodlu, çift eğik çizgili ve büyük harfli yollar dahil 404 + no-store; V2 bayrağından bağımsız", async () => {
  for (const env of [T.env, { AKE_SORU_V2: "0" }, { AKE_ESKI_ANAHTARLI_UC: "1" }, undefined])
    for (const y of ["/sorular/pilot-100.json", "/sorular/r01.json", "//sorular/liste.json", "/%73orular/ake-yks-02-200.json", "/sorular/a/../r01.json", "/SORULAR/R01.JSON", "/sorular%2fpilot-100.json", "/%2573orular/r01.json"]) {
      let gecti = 0; const r = await araKatman({ request: new Request(KOK + y), env, next: () => { gecti++; return new Response("dosya"); } });
      assert.deepEqual([r.status, gecti], [404, 0], y); assert.match(r.headers.get("cache-control"), /no-store/);
    }
  const rota = JSON.parse(readFileSync("_routes.json", "utf8")); assert.deepEqual(rota.include, ["/*"]); assert.ok(!rota.exclude.some(e => e.startsWith("/sorular")));
});

test("E8) service worker ake-s3: eski önbellek silinir, /sorular/ ve /api/ önbelleğe alınmaz; sayfa statik soru dosyası istemez", () => {
  const w = readFileSync("sw.js", "utf8"), h = readFileSync("index.html", "utf8");
  assert.match(w, /const V = "ake-s3"/); assert.match(w, /startsWith\("\/sorular\/"\)\) return/); assert.match(w, /startsWith\("\/api\/"\)\) return/); assert.match(w, /k !== V && k !== FONTS\)\.map\(k => caches\.delete/);
  assert.ok(!/fetch\(\s*["'`]\/?sorular\//.test(h));
});

/* E9-E10: E4'teki rastlantısal yarış yerine KESİN sıralama. Kaybeden istek ön kontrolden geçmiştir; yazmadan hemen önce kazanan işlem tamamlanır.
   Böylece ön kontrol değil, veritabanı koşulunun kendisi sınanır. */
const araya = async (once, istek) => {
  let girdi = 0; T.DB.hook.hedef = /UPDATE soru_oturum_soru SET secim/; T.DB.hook.once = () => { girdi++; once(); };
  try { return await istek(); } finally { T.DB.hook.once = null; T.DB.hook.hedef = null; assert.equal(girdi, 1, "araya girildi"); }
};

test("E9) deneme: cevap yazılmadan hemen önce deneme biterse cevap KAYDEDİLMEZ ve anahtar dönmez", async () => {
  const c = await T.giris("e9@ornek.com"), k = "calisma-e9-0123456789", l = ID.slice(40, 44); T.premiumYap(c.kid); await ac(c, k, l, "exam");
  const o = tek("SELECT id FROM soru_oturum WHERE istek = ?", "web-" + k).id;
  const r = await araya(() => T.DB.db.prepare("INSERT INTO web_bitis (oturum, zaman) VALUES (?, 1)").run(o), () => cevapla(c, k, [[l[0], A(l[0])]]));
  assert.deepEqual(cozumler(r), []); assert.notEqual(r.j.kaydedilen, 1, JSON.stringify(r.j));
  assert.equal(tek("SELECT secim FROM soru_oturum_soru WHERE oturum = ? AND soru_id = ?", o, l[0]).secim, null, "bitişten sonra cevap yazılmadı");
});

test("E10) alıştırma: aynı soruya iki cihazdan yarışan cevapta ilk yazılan kalır; ikincisi değiştiremez", async () => {
  const c = await T.giris("e10@ornek.com"), k = "calisma-e10-012345678", l = ID.slice(44, 46); T.premiumYap(c.kid); await ac(c, k, l);
  const o = tek("SELECT id FROM soru_oturum WHERE istek = ?", "web-" + k).id, yanlis = (A(l[0]) + 1) % 5;
  await araya(() => T.DB.db.prepare("UPDATE soru_oturum_soru SET secim = ?, dogru = 0 WHERE oturum = ? AND soru_id = ?").run(yanlis, o, l[0]), () => cevapla(c, k, [[l[0], A(l[0])]]));
  assert.deepEqual({ ...tek("SELECT secim, dogru FROM soru_oturum_soru WHERE oturum = ? AND soru_id = ?", o, l[0]) }, { secim: yanlis, dogru: 0 }, "ilk cevap korunur");
});
