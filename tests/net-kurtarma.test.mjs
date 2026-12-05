// AKE Net Kurtarma · GERÇEK sunucu koduyla (node:sqlite). Ücretli AI çağrısı YOK: fetch hata verir; sayaç 0 kalmalı.
import test from "node:test";
import assert from "node:assert/strict";
import { pathToFileURL } from "node:url";
import { resolve } from "node:path";
import { kur, tohumla } from "./yardim/soru-v2.mjs";
import { gorevSonucu, oturumZorKonu, konuDurumu, haftalikOzet, nedenMetni, MIN_YENI_FARKLI } from "../lib/net-kurtarma.js";

const KOK = "https://akeakademi.com";
const T = await kur();
const { giris, api, yeniIstek, DB, premiumYap } = T;
await T.hazirla();
tohumla(DB, 90, { onek: "n", s: "mat", konular: ["Sayılar", "Fonksiyonlar", "Limit"] });   // konu başına 30
tohumla(DB, 3, { onek: "z", s: "mat", konular: ["Az Soru"] });                              // küçük havuz
const soruMod = await import(pathToFileURL(resolve("functions/api/soru/[[yol]].js")).href);
let aiCagri = 0;
globalThis.fetch = async () => { aiCagri++; throw new Error("ağ çağrısı yasak"); };

const uc = async (yol, c, { m = "GET", q = "?tz=180", govde } = {}) => {
  const r = await soruMod.onRequest({ request: new Request(KOK + "/api/soru/" + yol + (m === "GET" ? q : ""), { method: m, headers: { "content-type": "application/json", origin: KOK, ...(c ? { cookie: c.cookie } : {}) }, body: m === "GET" ? undefined : JSON.stringify(govde || {}) }), env: T.env, params: { yol: [yol] } });
  const t = await r.text(); let j = null; try { j = JSON.parse(t); } catch (e) { }
  return { s: r.status, j };
};
const kullanici = async (e, plan) => {
  const g = await giris(e);
  if (plan === "premium") premiumYap(g.kid);
  else if (plan === "orta") DB.db.prepare("INSERT INTO kod (anahtar, kid, plan, bitis, tarih) VALUES (?, ?, 'orta', '2999-01-01', 0)").run("O" + g.kid, g.kid);
  return { cookie: g.cookie, kid: g.kid };
};
const dogruSik = id => DB.db.prepare("SELECT a FROM soru WHERE id = ?").get(id).a;
/* istenen filtreyle pratik oturumu; ilk yanlisN soru yanlış, kalanı doğru; oturum kimliği + soru kimlikleri döner */
async function coz(c, filtre, yanlisN, { bitir = true } = {}) {
  const o = await api("oturum", { cookie: c.cookie, govde: { istek: yeniIstek(), mod: "practice", ...filtre } });
  assert.equal(o.s, 200, JSON.stringify(o.j));
  for (const [i, s] of o.j.sorular.entries()) {
    const a = dogruSik(s.id), secim = i < yanlisN ? (a + 1) % 5 : a;
    assert.equal((await api("cevap", { cookie: c.cookie, govde: { oturum: o.j.oturum, soru: s.id, secim } })).s, 200);
  }
  if (bitir) await api("bitir", { cookie: c.cookie, govde: { oturum: o.j.oturum } });
  return { oturum: o.j.oturum, idler: o.j.sorular.map(s => s.id) };
}

test("1) paket yetkisi SUNUCUDA: ücretsiz yalnız temel öneri; Atılım kısa adım alanları; Premium ek olarak öncelik/haftalık", async () => {
  const f = await kullanici("nk1f@ornek.com"), a = await kullanici("nk1a@ornek.com", "orta"), p = await kullanici("nk1p@ornek.com", "premium");
  for (const c of [f, a, p]) await coz(c, { adet: 8, ders: "mat", konu: "Sayılar" }, 6);
  const gf = await uc("net-kurtarma", f), ga = await uc("net-kurtarma", a), gp = await uc("net-kurtarma", p);
  assert.equal(gf.s, 200); assert.equal(gf.j.paket, "ucretsiz"); assert.ok(gf.j.oneri, "ücretsiz de temel öneri görür");
  assert.ok(!("atilim" in gf.j) && !("premium" in gf.j), "ücretsiz yanıtta Atılım/Premium alanı yok");
  assert.equal(ga.j.paket, "atilim"); assert.ok(ga.j.atilim && !("premium" in ga.j), "Atılım yanıtında Premium alanı yok");
  assert.equal(gp.j.paket, "premium"); assert.ok(gp.j.atilim && gp.j.premium && gp.j.premium.haftalik && Array.isArray(gp.j.premium.oncelik));
  /* yazma uçları ve çözülmemiş-soru filtresi: ücretsiz 403, oturumsuz 401 */
  assert.equal((await uc("net-kurtarma-adim", f, { m: "POST", govde: { ders: "mat", konu: "Limit" } })).j.error, "paket_gerekli");
  assert.equal((await uc("net-kurtarma-neden", f, { m: "POST", govde: { oturum: "a".repeat(48), ders: "mat", konu: "Sayılar", neden: "dikkat" } })).s, 403);
  const y = await api("oturum", { cookie: f.cookie, govde: { istek: yeniIstek(), mod: "practice", adet: 5, ders: "mat", konu: "Limit", yeni: true } });
  assert.equal(y.s, 403); assert.equal(y.j.error, "paket_gerekli");
  assert.equal((await uc("net-kurtarma", null)).s, 401);
  assert.equal((await uc("net-kurtarma", f, { m: "POST" })).s, 405);
  assert.equal(aiCagri, 0);
});

test("2) oturum sonrası en çok zorlanılan konu ve gerçek nedeni; yanlış yoksa öneri uydurulmaz", async () => {
  const c = await kullanici("nk2@ornek.com", "orta");
  const bir = await coz(c, { adet: 6, ders: "mat", konu: "Sayılar" }, 4);
  const g = await uc("net-kurtarma", c, { q: `?tz=180&oturum=${bir.oturum}` });
  assert.equal(g.s, 200);
  assert.equal(g.j.oneri.konu, "Sayılar"); assert.equal(g.j.oneri.yanlis, 4); assert.equal(g.j.oneri.cozulen, 6);
  assert.match(g.j.oneri.neden, /6 sorudan 4 yanlış/); assert.match(g.j.oneri.neden, /Son 60 günde bu konuda 6 cevabın %33 doğru/); assert.equal(g.j.oneri.durum, "zayif");
  const az = await coz(c, { adet: 3, ders: "mat", konu: "Fonksiyonlar" }, 2);
  const ga = await uc("net-kurtarma", c, { q: `?tz=180&oturum=${az.oturum}` });
  assert.equal(ga.j.oneri.durum, "veri_az"); assert.match(ga.j.oneri.neden, /3 sorudan 2 yanlış/); assert.match(ga.j.oneri.neden, /kesin değildir/, "az veri açıkça söylenir");
  const temiz = await coz(c, { adet: 5, ders: "mat", konu: "Limit" }, 0);
  const g2 = await uc("net-kurtarma", c, { q: `?tz=180&oturum=${temiz.oturum}` });
  assert.equal(g2.j.oneri, null); assert.match(g2.j.mesaj, /yanlışın yok/);
});

test("3) isteğe bağlı yanlış nedeni: 4 seçenek, kalıcı, doğrulanır; başkasının oturumuna yazılamaz", async () => {
  const a = await kullanici("nk3a@ornek.com", "orta"), b = await kullanici("nk3b@ornek.com", "orta");
  const o = await coz(a, { adet: 5, ders: "mat", konu: "Fonksiyonlar" }, 3);
  const g0 = await uc("net-kurtarma", a, { q: `?tz=180&oturum=${o.oturum}` });
  assert.deepEqual(g0.j.atilim.nedenSecenekleri.map(x => x.etiket), ["Konuyu bilmiyorum", "İşlem hatası", "Dikkat", "Süre yetmedi"]);
  assert.equal(g0.j.atilim.neden, null, "zorunlu değil: seçilmediyse boş");
  for (const kotu of ["", "yok", "bilmiyorum ", null, 5]) assert.equal((await uc("net-kurtarma-neden", a, { m: "POST", govde: { oturum: o.oturum, ders: "mat", konu: "Fonksiyonlar", neden: kotu } })).s, 400);
  assert.equal((await uc("net-kurtarma-neden", a, { m: "POST", govde: { oturum: o.oturum, ders: "mat", konu: "Fonksiyonlar", neden: "islem", fazla: 1 } })).s, 400);
  assert.equal((await uc("net-kurtarma-neden", a, { m: "POST", govde: { oturum: o.oturum, ders: "mat", konu: "Fonksiyonlar", neden: "islem" } })).j.etiket, "İşlem hatası");
  await uc("net-kurtarma-neden", a, { m: "POST", govde: { oturum: o.oturum, ders: "mat", konu: "Fonksiyonlar", neden: "dikkat" } });
  assert.equal((await uc("net-kurtarma", a, { q: `?tz=180&oturum=${o.oturum}` })).j.atilim.neden.kod, "dikkat", "son seçim geçerli");
  assert.equal((await uc("net-kurtarma-neden", b, { m: "POST", govde: { oturum: o.oturum, ders: "mat", konu: "Fonksiyonlar", neden: "sure" } })).s, 404, "başkasının oturumu");
  assert.equal((await uc("net-kurtarma", b, { q: `?tz=180&oturum=${o.oturum}` })).s, 404);
  assert.equal(DB.db.prepare("SELECT COUNT(*) n FROM net_kurtarma_neden WHERE kid = ?").get(b.kid).n, 0);
});

test("4) 15 dakikalık adım: yalnız çözülmemiş FARKLI sorular; başka hesabın cevabı etkilemez; yeniden çözmek yeni sayılmaz", async () => {
  const a = await kullanici("nk4a@ornek.com", "orta"), b = await kullanici("nk4b@ornek.com", "orta");
  await coz(a, { adet: 10, ders: "mat", konu: "Limit" }, 6);
  const gor = await uc("net-kurtarma-adim", a, { m: "POST", govde: { ders: "mat", konu: "Limit" } });
  assert.equal(gor.s, 200); assert.deepEqual(gor.j.oturumIstegi, { mod: "practice", adet: 8, ders: "mat", konu: "Limit", yeni: true });
  assert.equal(gor.j.adim.cozulmemis, 20, "30 sorudan 10'u çözülmüştü");
  const once = DB.db.prepare("SELECT DISTINCT q.soru_id id FROM soru_oturum_soru q JOIN soru_oturum o ON o.id = q.oturum WHERE o.kid = ?").all(a.kid).map(r => r.id);
  const adim = await coz(a, { adet: 8, ders: "mat", konu: "Limit", yeni: true }, 1);
  assert.equal(adim.idler.length, 8); assert.equal(new Set(adim.idler).size, 8, "aynı soru iki kez gelmez");
  assert.ok(adim.idler.every(id => !once.includes(id)), "daha önce çözülen soru adıma girmez");
  /* aynı konuyu yeniden (yeni olmayan filtreyle) çözüp bazı soruları tekrar yapmak: tekrar sayılır, yeni farklı sayılmaz */
  await coz(a, { adet: 30, ders: "mat", konu: "Limit" }, 0);
  const g = await uc("net-kurtarma", a);
  const s = g.j.atilim.gorev.sonuc;
  assert.equal(s.tekrarCozulen, 10, "adımdan ÖNCE çözülmüş 10 soru yeniden çözülünce tekrar sayılır");
  assert.equal(s.yeniFarkli, 20, "yeni farklı = adımdan önce hiç görülmemiş 20 soru; aynı soru iki kez sayılmaz");
  /* hesap ayrımı: b'nin hiç cevabı yok; a'nın cevapları b'nin havuzunu azaltmaz ve b'ye veri sızmaz */
  const gb = await uc("net-kurtarma", b);
  assert.equal(gb.j.oneri, null); assert.equal(gb.j.veri.cevap, 0); assert.equal(gb.j.atilim.gorev, null);
  assert.equal((await uc("net-kurtarma-adim", b, { m: "POST", govde: { ders: "mat", konu: "Limit" } })).j.adim.cozulmemis, 30);
  assert.equal(aiCagri, 0);
});

test("5) yetersiz havuz: açıkça söylenir, soru uydurulmaz; adım başlamaz ve görev kaydı oluşmaz", async () => {
  const c = await kullanici("nk5@ornek.com", "orta");
  const r = await uc("net-kurtarma-adim", c, { m: "POST", govde: { ders: "mat", konu: "Az Soru" } });
  assert.equal(r.s, 409); assert.equal(r.j.error, "yeni_soru_az"); assert.equal(r.j.adim.durum, "az_yeni"); assert.match(r.j.message, /farklı soru ilerlemesi sayılmaz/);
  const hic = await uc("net-kurtarma-adim", c, { m: "POST", govde: { ders: "mat", konu: "Olmayan Konu" } });
  assert.equal(hic.s, 409); assert.equal(hic.j.adim.durum, "yok");
  assert.equal(DB.db.prepare("SELECT COUNT(*) n FROM net_kurtarma_gorev WHERE kid = ?").get(c.kid).n, 0);
  /* yeni filtresiyle oturum: havuzda çözülmemiş soru kalmadıysa 503 banka_yok (soru uydurulmaz) */
  await coz(c, { adet: 3, ders: "mat", konu: "Az Soru" }, 0);
  const o = await api("oturum", { cookie: c.cookie, govde: { istek: yeniIstek(), mod: "practice", adet: 5, ders: "mat", konu: "Az Soru", yeni: true } });
  assert.equal(o.s, 503); assert.equal(o.j.error, "banka_yok");
});

test("6) yeni filtresi doğrulama: yalnız true, yalnız pratik, bölümlü denemeyle olmaz", async () => {
  const c = await kullanici("nk6@ornek.com", "orta");
  for (const govde of [{ yeni: false }, { yeni: "evet" }, { yeni: 1 }, { mod: "exam", yeni: true }]) {
    const r = await api("oturum", { cookie: c.cookie, govde: { istek: yeniIstek(), mod: "practice", adet: 5, ders: "mat", konu: "Limit", ...govde } });
    assert.equal(r.s, 400, JSON.stringify(govde));
  }
});

test("7) Premium: öncelik sırası, deneme karşılaştırma ve haftalık özet yalnız Premium'da; Atılım'a hiç gitmez", async () => {
  const p = await kullanici("nk7p@ornek.com", "premium"), a = await kullanici("nk7a@ornek.com", "orta");
  for (const c of [p, a]) { await coz(c, { adet: 10, ders: "mat", konu: "Sayılar" }, 7); await coz(c, { adet: 10, ders: "mat", konu: "Limit" }, 5); }
  const gp = (await uc("net-kurtarma", p)).j, ga = (await uc("net-kurtarma", a)).j;
  assert.ok(gp.premium.oncelik.length >= 1); assert.equal(gp.premium.oncelik[0].konu, "Sayılar", "en çok yanlışı olan konu önce");
  assert.equal(typeof gp.premium.haftalik.yeterli, "boolean");
  assert.ok(!("premium" in ga) && !JSON.stringify(ga).includes("haftalik") && !JSON.stringify(ga).includes("oncelik"));
});

/* ---------- saf fonksiyonlar ---------- */
const sat = (id, dogru, zaman, ek = {}) => ({ id, ders: "mat", konu: "K", dogru, zaman, oturum: "o1", mod: "practice", durum: "bitti", ...ek });
test("8) görev sonucu: aynı soru bir kez, önceden çözülen tekrar; <3 yeni farklıda 'değişti' denmez; net sözü yok", () => {
  const g = { ders: "mat", konu: "K", baslangic: 1000, onceki_cevap: 5, onceki_dogru: 1, onceki_farkli: 5 };
  const eski = [1, 2, 3, 4, 5].map(i => sat("e" + i, i === 1 ? 1 : 0, 500 + i));
  const yeniAz = gorevSonucu(g, [...eski, sat("e1", 1, 1100), sat("e1", 1, 1200), sat("y1", 1, 1300), sat("y1", 1, 1400)]);
  assert.equal(yeniAz.yeniFarkli, 1); assert.equal(yeniAz.tekrarCozulen, 1, "e1 iki kez çözüldü ama bir tekrar");
  assert.equal(yeniAz.degisti, false); assert.match(yeniAz.mesaj, new RegExp(`en az ${MIN_YENI_FARKLI} yeni farklı soru`));
  const cok = gorevSonucu(g, [...eski, ...["y1", "y2", "y3", "y4", "y5", "y6", "y7", "y8", "y9", "y10"].map((id, i) => sat(id, 1, 1100 + i))]);
  assert.equal(cok.yeniFarkli, 10); assert.equal(cok.oncekiDurum, "zayif"); assert.equal(cok.simdikiDurum, "iyi"); assert.equal(cok.degisti, true);
  assert.match(cok.mesaj, /zayıf → iyi/); assert.doesNotMatch(JSON.stringify(cok), /\bnet\b/i);
  assert.match(gorevSonucu(g, eski).mesaj, /yeni cevap yok/);
});

test("9) saf kurallar: konu durumu eşikleri, oturum zor konu eşitlik sırası, haftalık özet boş veri", () => {
  assert.equal(konuDurumu({ cevap: 3, farkli: 3, yuzde: 0 }), "veri_az");
  assert.equal(konuDurumu({ cevap: 4, farkli: 2, yuzde: 0 }), "veri_az");
  assert.equal(konuDurumu({ cevap: 4, farkli: 3, yuzde: 69 }), "zayif");
  assert.equal(konuDurumu({ cevap: 4, farkli: 3, yuzde: 70 }), "iyi");
  const s = [sat("a", 0, 1, { konu: "B" }), sat("b", 0, 2, { konu: "A" }), sat("c", 1, 3, { konu: "A" }), sat("d", null, 4)];
  const z = oturumZorKonu(s, "o1");
  assert.equal(z.konu.konu, "B", "eşit yanlışta düşük doğru yüzdesi önce (B %0, A %50)"); assert.equal(z.toplam, 3);
  assert.equal(haftalikOzet({ konular: [] }).yeterli, false);
  assert.match(nedenMetni({ cozulen: 5, yanlis: 3, yuzde: 40 }, { cevap: 9, farkli: 6, yuzde: 44 }), /Son 60 günde bu konuda 9 cevabın %44 doğru/);
});
