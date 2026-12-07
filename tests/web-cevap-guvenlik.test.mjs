// Web cevabının KOTA REZERVASYONUNA BAĞLANMASI (güvenlik) · GERÇEK sunucu kodu + node:sqlite.
// Açık (c1e3838): POST /api/soru/web-cevap istemcinin seçtiği `calisma` kimliğini hiçbir hak ayırmasına bağlamadan kabul ediyordu.
// Sonuç: ücretsiz hesap kota ayırmadan, her seferinde yeni çalışma kimliğiyle sınırsız cevabı Premium analize yazabilirdi.
// Sözleşme (düzeltme): POST /api/soru/web-calisma hakkı + izinli soru listesini tek işlemde ayırır; web-cevap yalnız bu kayda ve listeye yazar.
// Çalıştırma: node --test tests/web-cevap-guvenlik.test.mjs
import test from "node:test";
import assert from "node:assert/strict";
import { kur, tohumla } from "./yardim/soru-v2.mjs";

const T = await kur();
const { giris, api, DB, premiumYap, hesapKota } = T;
await T.hazirla();
tohumla(DB, 210, { onek: "g", s: "mat", konular: ["Sayılar", "Fonksiyonlar", "Türev"], zorluklar: [1, 2, 3] });

const dogruSik = id => DB.db.prepare("SELECT a FROM soru WHERE id = ?").get(id).a;
const idler = (konu, n, atla = 0) => DB.db.prepare("SELECT id FROM soru WHERE t = ? ORDER BY id LIMIT ? OFFSET ?").all(konu, n, atla).map(r => r.id);
const kullanici = async (e, plan) => { const g = await giris(e); if (plan === "premium") premiumYap(g.kid); return g; };
const cevap = (soru, secim = dogruSik(soru), ts = Date.now()) => ({ soru, secim, ts });
const gonder = (c, calisma, cevaplar) => api("web-cevap", { cookie: c.cookie, govde: { calisma, cevaplar } });
const kayit = (c, calisma, sorular, ek = {}) => api("web-calisma", { cookie: c.cookie, govde: { calisma, sorular, ...ek } });
const sayi = (sql, ...a) => DB.db.prepare(sql).get(...a).n;
const cevapSayisi = kid => sayi("SELECT COUNT(*) n FROM soru_oturum_soru q JOIN soru_oturum o ON o.id = q.oturum WHERE o.kid = ? AND q.secim IS NOT NULL", kid);
const olay = kid => sayi("SELECT COUNT(*) n FROM ilerleme_olay WHERE kid = ?", kid);
const kalanSoru = async c => {   // gerçek hesap ucundan
  const m = await import("node:url"), p = await import("node:path");
  const hesap = await import(m.pathToFileURL(p.resolve("functions/api/hesap/[[yol]].js")).href);
  const r = await hesap.onRequest({ request: new Request("https://akeakademi.com/api/hesap/kota", { headers: { cookie: c.cookie } }), env: T.env, params: { yol: ["kota"] } });
  return (await r.json()).kalanSoru;
};

test("G1) hak ayrılmamış çalışma kimliğine cevap YAZILAMAZ (ücretsiz ve Premium): 404 calisma_yok, tek satır yok", async () => {
  const f = await kullanici("g1f@ornek.com"), p = await kullanici("g1p@ornek.com", "premium");
  for (const c of [f, p]) {
    const r = await gonder(c, "kayitsiz-calisma-0123456789", idler("Sayılar", 20).map(id => cevap(id)));
    assert.equal(r.s, 404, "kayıtsız çalışma kabul edilmemeli: " + JSON.stringify(r.j));
    assert.equal(r.j && r.j.error, "calisma_yok");
    assert.equal(sayi("SELECT COUNT(*) n FROM soru_oturum WHERE kid = ?", c.kid), 0, "çalışma kaydı istemcinin isteğiyle oluşmaz");
    assert.equal(olay(c.kid), 0);
  }
});

test("G2) günlük hakkı aşma: hakkı ayrılmış tek çalışma varken yeni çalışma kimlikleriyle cevap eklenemez", async () => {
  const c = await kullanici("g2@ornek.com");
  const liste = idler("Sayılar", 20);
  const k = await kayit(c, "gercek-calisma-g2-0123456789", liste);
  assert.equal(k.s, 200, JSON.stringify(k.j));
  assert.equal(k.j.verildi, 20);
  assert.equal(await kalanSoru(c), 0, "20 soruluk hak ayrıldı");
  assert.equal((await gonder(c, "gercek-calisma-g2-0123456789", liste.map(id => cevap(id)))).j.kaydedilen, 20);
  for (let i = 0; i < 6; i++) {   // aynı soruları ve yeni soruları, her seferinde başka çalışma kimliğiyle
    const r = await gonder(c, `sahte-calisma-g2-${i}-0123456789`, idler("Fonksiyonlar", 20, i * 3).map(id => cevap(id)));
    assert.equal(r.s, 404, `sahte çalışma ${i} reddedilmeli`);
  }
  assert.equal(cevapSayisi(c.kid), 20, "ücretsiz günlük hak: en çok 20 cevap");
  const yeniKayit = await kayit(c, "ikinci-calisma-g2-0123456789", idler("Türev", 10));
  assert.equal(yeniKayit.s, 402, "hak bitti: yeni çalışma kaydı da hak ayıramaz");
  assert.equal(yeniKayit.j.error, "limit");
});

test("G3) eski yol: hak yalnız /api/hesap/kota ile ayrıldıysa (çalışma kaydı yok) web-cevap hiçbir şey kabul etmez", async () => {
  const c = await kullanici("g3@ornek.com");
  assert.equal((await hesapKota(c.cookie, "soru", 20)).j.verildi, 20);
  for (let i = 0; i < 3; i++) assert.equal((await gonder(c, `cesitli-calisma-g3-${i}-0123456789`, idler("Sayılar", 20, i * 20).map(id => cevap(id)))).s, 404);
  assert.equal(cevapSayisi(c.kid), 0, "60 cevap yazılamaz");
});

test("G4) tek çalışmaya parça parça 50'den fazla cevap: ayrılan sayıyı ve izinli listeyi aşamaz", async () => {
  const c = await kullanici("g4@ornek.com");
  const izinli = idler("Sayılar", 20), fazla = idler("Fonksiyonlar", 60);
  const k = await kayit(c, "tek-calisma-g4-0123456789", [...izinli, ...fazla.slice(0, 10)]);   // 30 istenir, hak 20
  assert.equal(k.s, 200); assert.equal(k.j.verildi, 20, "hak kalan kadarla sınırlı");
  assert.equal((await gonder(c, "tek-calisma-g4-0123456789", izinli.slice(0, 12).map(id => cevap(id)))).j.kaydedilen, 12);
  let toplamIzinsiz = 0;
  for (let p = 0; p < 6; p++) {
    const r = await gonder(c, "tek-calisma-g4-0123456789", fazla.slice(p * 10, p * 10 + 10).map(id => cevap(id)));
    assert.equal(r.s, 200); assert.equal(r.j.kaydedilen, 0, "izin dışı soru kaydedilmez"); toplamIzinsiz += r.j.izinsiz;
  }
  assert.equal(toplamIzinsiz, 60, "her izin dışı soru AÇIKÇA bildirilir (sessiz yutulmaz)");
  assert.equal((await gonder(c, "tek-calisma-g4-0123456789", izinli.slice(12).map(id => cevap(id)))).j.kaydedilen, 8);
  assert.equal(cevapSayisi(c.kid), 20, "toplam kayıt ayrılan hakkı aşmaz");
  assert.equal(sayi("SELECT COUNT(*) n FROM soru_oturum_soru WHERE oturum IN (SELECT id FROM soru_oturum WHERE kid = ?)", c.kid), 20, "izin listesi dışında satır oluşmaz");
});

test("G5) başka çalışmanın sorularını göndermek: her çalışma yalnız KENDİ listesine yazar; başka hesabın çalışması 404", async () => {
  const c = await kullanici("g5@ornek.com", "premium"), d = await kullanici("g5b@ornek.com", "premium");
  const A = idler("Sayılar", 10), B = idler("Türev", 10);
  assert.equal((await kayit(c, "calisma-A-g5-0123456789", A)).s, 200);
  assert.equal((await kayit(c, "calisma-B-g5-0123456789", B)).s, 200);
  const r = await gonder(c, "calisma-A-g5-0123456789", B.map(id => cevap(id)));
  assert.deepEqual([r.s, r.j.kaydedilen, r.j.izinsiz], [200, 0, 10], "A çalışmasına B'nin soruları yazılamaz");
  assert.equal(sayi("SELECT COUNT(*) n FROM soru_oturum_soru q JOIN soru_oturum o ON o.id = q.oturum WHERE o.istek = 'web-calisma-A-g5-0123456789' AND q.secim IS NOT NULL"), 0);
  assert.equal((await gonder(c, "calisma-B-g5-0123456789", B.map(id => cevap(id)))).j.kaydedilen, 10);
  const yabanci = await gonder(d, "calisma-A-g5-0123456789", A.map(id => cevap(id)));
  assert.equal(yabanci.s, 404, "başka hesabın çalışma kimliği, bu hesapta kayıtlı değil");
  assert.equal(cevapSayisi(d.kid), 0);
});

test("G6) kayıt tekrarı hakkı ikinci kez düşürmez ve izinli listeyi genişletemez (Kaydet ve çık / ağ yeniden denemesi)", async () => {
  const c = await kullanici("g6@ornek.com");
  const liste = idler("Sayılar", 10);
  assert.equal((await kayit(c, "tekrar-calisma-g6-0123456789", liste)).j.verildi, 10);
  assert.equal(await kalanSoru(c), 10);
  const tekrar = await kayit(c, "tekrar-calisma-g6-0123456789", [...liste, ...idler("Türev", 10)]);   // aynı kimlik, daha uzun liste
  assert.equal(tekrar.s, 200); assert.equal(tekrar.j.verildi, 10);
  assert.equal(await kalanSoru(c), 10, "hak yeniden düşmedi");
  assert.equal(sayi("SELECT COUNT(*) n FROM soru_oturum_soru q JOIN soru_oturum o ON o.id = q.oturum WHERE o.kid = ?", c.kid), 10, "liste genişlemedi");
  assert.equal(sayi("SELECT COUNT(*) n FROM soru_oturum WHERE kid = ?", c.kid), 1);
});

test("G7) zaman: istemci ts'si kayıt anından önceye ve geleceğe taşınamaz", async () => {
  const c = await kullanici("g7@ornek.com", "premium");
  const liste = idler("Sayılar", 3), once = Date.now();
  assert.equal((await kayit(c, "zaman-calisma-g7-0123456789", liste)).s, 200);
  const r = await gonder(c, "zaman-calisma-g7-0123456789", [cevap(liste[0], 0, 946684800000), cevap(liste[1], 0, Date.now() + 30 * 86400000), cevap(liste[2], 0, Date.now())]);
  assert.equal(r.j.kaydedilen, 3);
  const sonra = Date.now();
  for (const z of DB.db.prepare("SELECT q.cevap_zamani z FROM soru_oturum_soru q JOIN soru_oturum o ON o.id = q.oturum WHERE o.kid = ?").all(c.kid).map(x => x.z)) {
    assert.ok(z >= once - 5 && z <= sonra + 5, `zaman çalışma penceresinde olmalı: ${z}`);
  }
});

test("G8) süresi dolmuş çalışmaya cevap kabul edilmez: 410 sure_doldu (istemci kuyruğu arşive alır, sessizce silmez)", async () => {
  const c = await kullanici("g8@ornek.com", "premium");
  const liste = idler("Sayılar", 2);
  assert.equal((await kayit(c, "eski-calisma-g8-0123456789", liste)).s, 200);
  DB.db.prepare("UPDATE soru_oturum SET sona_erme = ? WHERE kid = ?").run(Date.now() - 1000, c.kid);
  const r = await gonder(c, "eski-calisma-g8-0123456789", liste.map(id => cevap(id)));
  assert.equal(r.s, 410); assert.equal(r.j.error, "sure_doldu");
  assert.equal(cevapSayisi(c.kid), 0);
});

test("G9) deneme: aylık 1 hak; ikinci deneme kaydı 402; deneme listesi hak sayısına değil tek denemeye bağlıdır", async () => {
  const c = await kullanici("g9@ornek.com");
  const liste = idler("Sayılar", 40);
  const k = await kayit(c, "deneme-calisma-g9-0123456789", liste, { mod: "exam" });
  assert.equal(k.s, 200, JSON.stringify(k.j)); assert.equal(k.j.verildi, 1);
  assert.equal((await gonder(c, "deneme-calisma-g9-0123456789", liste.map(id => cevap(id)))).j.kaydedilen, 40, "tek deneme hakkı tüm denemenin sorularını kapsar");
  const ikinci = await kayit(c, "deneme-ikinci-g9-0123456789", idler("Türev", 40), { mod: "exam" });
  assert.equal(ikinci.s, 402);
  assert.equal(cevapSayisi(c.kid), 40);
});

test("G10) Premium: hak düşmez ama günlük çalışma kaydı sayısı sınırlıdır (analiz verisi sınırsız şişirilemez)", async () => {
  const c = await kullanici("g10@ornek.com", "premium");
  const [id] = idler("Sayılar", 1);
  let ilkRet = null;
  for (let i = 0; i < 70; i++) { const r = await kayit(c, `cok-calisma-g10-${String(i).padStart(3, "0")}-abcdef`, [id]); if (r.s !== 200) { ilkRet = [i, r.s, r.j && r.j.error]; break; } }
  assert.ok(ilkRet, "70 kayıt sınırsız kabul edildi");
  assert.equal(ilkRet[1], 429);
  assert.ok(ilkRet[0] <= 60, "sınır 60");
});

test("G11) kayıt girdisi doğrulanır: bilinmeyen alan, kötü kimlik, 500'den uzun liste, kötü mod; oturumsuz 401; bayrak kapalıysa 404 (D1'e dokunmaz)", async () => {
  const c = await kullanici("g11@ornek.com", "premium");
  const [id] = idler("Sayılar", 1);
  assert.equal((await kayit(c, "kisa", [id])).s, 400);
  assert.equal((await kayit(c, "dogrulama-calisma-g11-0123456789", [id], { ekstra: 1 })).s, 400);
  assert.equal((await kayit(c, "dogrulama-calisma-g11-0123456789", [id], { mod: "canli" })).s, 400);
  assert.equal((await kayit(c, "dogrulama-calisma-g11-0123456789", [])).s, 400);
  assert.equal((await kayit(c, "dogrulama-calisma-g11-0123456789", Array.from({ length: 501 }, (_, i) => "x" + i))).s, 400);
  assert.equal((await api("web-calisma", { govde: { calisma: "dogrulama-calisma-g11-0123456789", sorular: [id] } })).s, 401);
  const K = await kur({ bayrak: null });
  const r = await K.api("web-calisma", { govde: { calisma: "dogrulama-calisma-g11-0123456789", sorular: [id] } });
  assert.equal(r.s, 404); assert.equal(K.DB.sayac.prepare, 0);
});
