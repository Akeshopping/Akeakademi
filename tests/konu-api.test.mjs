// Konu Anlatımı API (taslak dalı) · bayrak, erişim kuralı (sunucuda), sızıntı, yoklama, ilerleme · çalıştırma: node --test tests/konu-api.test.mjs
import test from "node:test";
import assert from "node:assert/strict";
import { kur, tohumla, sizintiBul, belgele } from "./yardim/soru-v2.mjs";
import { konuApi, ETIKET_TASLAK } from "../lib/konu-api.js";
import { KONULAR } from "../lib/konu-icerik/index.js";
import { konuSemaKur } from "./yardim/konu-sema.mjs";

const T = await kur({ bayrak: null });
const { DB, env, giris, premiumYap } = T;
await T.hazirla(); konuSemaKur(DB);
tohumla(DB, 12, { onek: "m", s: "mat", konular: ["Üslü sayılar"], zorluklar: [1, 2] });
const KOK = "https://akeakademi.com";
let e = 0; const eposta = () => `konu${++e}@ornek.com`;
async function api(yol, { m = "GET", govde, cookie, origin = KOK, ortam = env } = {}) {
  const r = await konuApi(new Request(KOK + "/api/konu/" + yol, { method: m, headers: { "content-type": "application/json", ...(cookie ? { cookie } : {}), ...(origin ? { origin } : {}) }, body: m === "GET" ? undefined : JSON.stringify(govde || {}) }), ortam, { yol: yol.split("/") });
  const t = await r.text(); let j = null; try { j = JSON.parse(t); } catch (x) { } return { s: r.status, j, t, h: r.headers };
}
const MAT = KONULAR.find(k => k.id === "tyt-mat-uslu-sayilar"), TRK = KONULAR.find(k => k.id === "tyt-turkce-ses-olaylari"), TAR = KONULAR.find(k => k.id === "tyt-tarih-milli-mucadele-hazirlik");
const ONIZ = Array.from({ length: 80 }, (_, i) => `konu${i + 1}@ornek.com`).join(",");
/* taslak: bayrak açık + yalnız önizleyen listesindeki oturumlar görür (sıradan ziyaretçi/öğrenci görmez) */
const taslak = () => { env.AKE_KONU = undefined; env.AKE_KONU_TASLAK = "1"; env.AKE_KONU_ONIZLEYEN = ONIZ; };
const yayinda = (...ks) => { env.AKE_KONU = "1"; env.AKE_KONU_TASLAK = undefined; env.AKE_KONU_ONIZLEYEN = undefined; ks.forEach(k => { k.durum = "yayinda"; }); return () => ks.forEach(k => { k.durum = "taslak"; }); };

test("1) bayraklar kapalıyken her uç 404 ve DB'ye hiç dokunulmaz; sorgu/çerez/başlıkla açılamaz", async () => {
  const sahte = { n: 0, prepare() { sahte.n++; throw new Error("dokunuldu"); }, batch() { sahte.n++; throw new Error("dokunuldu"); } };
  for (const ortam of [{ DB: sahte }, { DB: sahte, AKE_KONU: "0", AKE_KONU_TASLAK: "true" }]) for (const [y, m] of [["katalog", "GET"], ["ilerleme", "GET"], [MAT.id + "/kisa", "GET"], [MAT.id + "/tam", "GET"], [MAT.id + "/yoklama", "POST"]]) {
    const r = await konuApi(new Request(KOK + "/api/konu/" + y + "?AKE_KONU=1", { method: m, headers: { cookie: "AKE_KONU=1; ake_s=" + "a".repeat(64), "x-ake-konu": "1", origin: KOK } }), ortam, { yol: y.split("/") });
    assert.equal(r.status, 404, y);
  }
  assert.equal(sahte.n, 0);
});
test("2) yalnız AKE_KONU=1 iken taslak konular GÖRÜNMEZ (eğitmen onayı olmadan hiçbir konu yayında değil); katalog sayıları dürüst", async () => {
  env.AKE_KONU = "1"; env.AKE_KONU_TASLAK = undefined;
  const k = await api("katalog"); assert.equal(k.s, 200);
  assert.deepEqual(k.j.sayac, { toplam: k.j.sayac.toplam, taslak: 3, incelemede: 0, onayli: 0, yayinda: 0 });
  assert.ok(k.j.sayac.toplam > 100);
  assert.equal(Object.values(k.j.dersler).reduce((a, d) => a + d.hazir, 0), 0);
  assert.match(k.j.dersler.mat.bos, /henüz hazır değil/);
  for (const k2 of KONULAR) assert.equal((await api(k2.id + "/kisa")).s, 404);
  assert.equal(k.t.includes(MAT.tam.bolumler[0].govde), false);
});
test("3) taslak önizleme: konular etiketle görünür; kısa özet herkese ücretsiz (oturumsuz), tam metin yok", async () => {
  taslak();
  assert.equal((await api(MAT.id + "/kisa")).s, 404, "oturumsuz ziyaretçi taslağı GÖRMEMELİ");
  const siradan = await giris("siradan@ornek.com"); assert.equal((await api(MAT.id + "/kisa", { cookie: siradan.cookie })).s, 404, "önizleyen olmayan öğrenci taslağı görmemeli");
  { const kt = (await api("katalog", { cookie: siradan.cookie })).j; assert.equal(Object.values(kt.dersler).reduce((x, d) => x + d.hazir, 0), 0, "katalog listesinde taslak yok"); assert.equal(kt.sayac.yayinda, 0); }
  const oz = await giris(eposta());
  const r = await api(MAT.id + "/kisa", { cookie: oz.cookie }); assert.equal(r.s, 200);
  assert.equal(r.j.konu.etiket, ETIKET_TASLAK); assert.ok(r.j.konu.kazanimNotu); assert.doesNotMatch(r.j.konu.kazanimNotu, /aktarılmadı/); assert.match(r.j.konu.kazanimNotu, /eğitmen tarafından doğrulanmadı/); assert.equal(r.j.konu.guncelle2027, true);
  assert.equal(r.j.konu.kisa.sureSn, 60);
  for (const kapali of ["bolumler", "yoklama", "ornekler", "yayginHatalar", "kontrol", "inceleme", "dogru", "aciklama"]) assert.equal(r.t.includes(`"${kapali}"`), false, kapali);
  for (const b of MAT.tam.bolumler) assert.equal(r.t.includes(b.govde), false);
});
test("4) tam anlatım: oturumsuz 401; ücretsiz kullanıcı dersin İLK konusunu görür, ikinci konu (aynı ders) 402; satın alma kapalıyken satinAlmaAcik=false", async () => {
  const geri = yayinda(MAT); assert.equal((await api(MAT.id + "/tam")).s, 401); geri();
  taslak();
  const { cookie } = await giris(eposta());
  const a = await api(MAT.id + "/tam", { cookie }); assert.equal(a.s, 200); assert.equal(a.j.erisim.ucretsizTam, true);
  assert.equal(a.j.konu.tam.bolumler.length, MAT.tam.bolumler.length);
  /* ikinci mat konusu: listenin BAŞINA, sira=0 ile eklenir; ücretsiz konu YİNE pilot konudur (sıraya bağlı değil) */
  const ikinci = { ...MAT, id: "tyt-mat-ikinci-test", sira: 0 }; KONULAR.unshift(ikinci);
  try {
    const b = await api(ikinci.id + "/tam", { cookie }); assert.equal(b.s, 402); assert.equal(b.j.error, "paket_gerekli");
    assert.equal(b.j.satinAlmaAcik, false); assert.equal(b.j.kodVar, true); assert.equal(b.j.gerekli, "atilim");
    assert.equal(b.t.includes(MAT.tam.bolumler[0].govde), false, "kilitli yanıt tam metin içermemeli");
    const c = await api(ikinci.id + "/yoklama", { m: "POST", cookie, govde: { cevaplar: [0, 0, 0] } }); assert.equal(c.s, 402);
    assert.equal((await api(ikinci.id + "/bitir", { m: "POST", cookie })).s, 402);
    env.AKE_KONU_SATIN_ALMA = "1"; assert.equal((await api(ikinci.id + "/tam", { cookie })).j.satinAlmaAcik, true); env.AKE_KONU_SATIN_ALMA = undefined;
  } finally { KONULAR.shift(); }
});
test("5) Atılım (orta) tüm kütüphaneyi açar; Premium ayrıca kişisel tekrarı açar; Atılım kişisel tekrarda 402", async () => {
  taslak();
  const ikinci = { ...MAT, id: "tyt-mat-ikinci-test", sira: 0 }; KONULAR.unshift(ikinci);
  try {
    const o = await giris(eposta()); DB.db.prepare("INSERT INTO kod (anahtar, kid, plan, bitis, tarih) VALUES (?, ?, 'orta', '2999-01-01', 0)").run("O" + o.kid, o.kid);
    assert.equal((await api(ikinci.id + "/tam", { cookie: o.cookie })).s, 200);
    const kk = await api(ikinci.id + "/kisisel", { cookie: o.cookie }); assert.equal(kk.s, 402); assert.equal(kk.j.gerekli, "premium");
    const p = await giris(eposta()); premiumYap(p.kid);
    assert.equal((await api(ikinci.id + "/tam", { cookie: p.cookie })).s, 200);
    const y = await api(MAT.id + "/yoklama", { m: "POST", cookie: p.cookie, govde: { cevaplar: [1, 0, 2] } }); assert.equal(y.s, 200);
    assert.deepEqual(y.j.kisiselTekrar.bolumler.sort(), ["b1"]);
    const ks = await api(MAT.id + "/kisisel", { cookie: p.cookie }); assert.equal(ks.s, 200); assert.deepEqual(ks.j.bolumler.map(b => b.id), ["b1"]);
  } finally { KONULAR.shift(); }
});
test("6) sızıntı yürüyücüsü: tam yanıtta cevap anahtarı/kontrol/inceleme/referans YOK; yoklama seçenekleri var, doğru-yanlış bilgisi yok", async () => {
  taslak(); const { cookie } = await giris(eposta());
  for (const k of [MAT, TRK, TAR]) {
    const r = await api(k.id + "/tam", { cookie }); assert.equal(r.s, 200, k.id);
    assert.deepEqual(sizintiBul(r.j, ["dogru", "aciklama", "kontrol", "inceleme", "hesaplar", "tarihler", "dilOrnekleri", "bolumRef", "hesapRef", "tarihRef", "egitmen", "uretici"]), [], k.id);
    for (const y of r.j.konu.yoklama) assert.deepEqual(Object.keys(y).sort(), ["id", "secenekler", "soru"]);
  }
});
test("7) yoklama sunucuda puanlanır; geçersiz giriş 400; ilerleme kaydedilir; bitir sonraki konunun kilidini gösterir", async () => {
  taslak(); const { cookie } = await giris(eposta());
  assert.equal((await api(MAT.id + "/yoklama", { m: "POST", cookie, govde: { cevaplar: [0, 0] } })).s, 400);
  assert.equal((await api(MAT.id + "/yoklama", { m: "POST", cookie, govde: { cevaplar: [0, 0, 9] } })).s, 400);
  assert.equal((await api(MAT.id + "/yoklama", { m: "POST", cookie, govde: { cevaplar: "0,0,0" } })).s, 400);
  const dogru = MAT.yoklama.map(y => y.dogru);
  const y = await api(MAT.id + "/yoklama", { m: "POST", cookie, govde: { cevaplar: dogru } }); assert.equal(y.s, 200);
  assert.equal(y.j.skor, 3); assert.equal(y.j.kisiselTekrar.kilitli, true); assert.equal(y.j.sonuclar[0].dogruSecenek, dogru[0]);
  const ikinci = { ...MAT, id: "tyt-mat-ikinci-test", sira: 2 }; KONULAR.push(ikinci);
  try {
    const b = await api(MAT.id + "/bitir", { m: "POST", cookie }); assert.equal(b.s, 200);
    assert.equal(b.j.sonraki.id, ikinci.id); assert.equal(b.j.sonraki.erisim.tam, false); assert.equal(b.j.sonraki.limit.gerekli, "atilim"); assert.match(b.j.sonraki.limit.mesaj, /ücretsiz tam konu/i);
    assert.equal(b.j.tekrarAdimi.aralikGun.length, 3);
  } finally { KONULAR.pop(); }
  const i = await api("ilerleme", { cookie }); assert.equal(i.s, 200); assert.equal(i.j.ilerleme[0].konu, MAT.id); assert.equal(i.j.ilerleme[0].skor, 3); assert.ok(i.j.ilerleme[0].bitis); assert.equal(i.j.devam, null);
});
test("8) ilgili sorular yalnız SAYI döner (soru kimliği/gövde/cevap anahtarı yok); mevcut soru kuyruğu tablosuna yazılmaz", async () => {
  taslak(); const { cookie } = await giris(eposta());
  const once = DB.db.prepare("SELECT COUNT(*) n FROM soru").get().n;
  /* konu adıyla eşleşen 12 sıradan soru var; İNCELENEN kimliklerden 2'si bankada ama yalnız 1'i eğitmen onaylı → sayı 1 olmalı (etiket sayacı 12 sunulmaz) */
  const ins = DB.db.prepare("INSERT INTO soru (id, s, t, d, json, durum, tarih, karar, kaynak, rk, h, govde, a, x, kopya_of) VALUES (?, 'mat', 'Üslü sayılar', 1, NULL, ?, 0, 0, 'gomulu', 1, ?, ?, 0, 'COZUM-x', NULL)");
  for (const [id, durum] of [["f1-mat-001", "onayli"], ["mat-13", "banka"]]) ins.run(id, durum, "h-" + id, JSON.stringify({ q: "Soru " + id, o: ["a", "b", "c", "d", "e"] })); belgele(DB.db, "id IN ('f1-mat-001','mat-13')");   /* banka (inceleme kuyruğu) uygun sayılmaz */
  const once2 = DB.db.prepare("SELECT COUNT(*) n FROM soru").get().n;
  const r = await api(MAT.id + "/ilgili", { cookie }); assert.equal(r.s, 200); assert.equal(r.j.uygunSayi, 1); assert.notEqual(r.j.uygunSayi, MAT.ilgiliSoru.adet, "gösterilen sayı taslaktaki adet değil, sunucudaki bankadan sayılan uygunSayi");
  assert.match(r.j.etiket, /eğitmen incelemesi bekliyor/); assert.equal(r.j.kimlikDurumu, "ai-onerisi");
  assert.deepEqual(Object.keys(r.j).sort(), ["ders", "etiket", "kimlikDurumu", "konular", "soruCoz", "uygunSayi"]);
  assert.equal(r.t.includes("f1-mat-001"), false, "incelenen soru kimlikleri istemciye dönmez");
  DB.db.exec("DELETE FROM soru WHERE id IN ('f1-mat-001','mat-13')");
  assert.equal(DB.db.prepare("SELECT COUNT(*) n FROM soru").get().n, once); assert.equal(once2, once + 2);
  assert.equal(r.t.includes("COZUM-"), false);
});
test("9) yayinda yolu: AKE_KONU=1 + durum yayinda → etiket yok, kısa özet görünür; taslak etiketi yalnız taslakta", async () => {
  const geri = yayinda(MAT);
  try {
    const r = await api(MAT.id + "/kisa"); assert.equal(r.s, 200); assert.equal(r.j.konu.etiket, null);
    assert.equal((await api(TRK.id + "/kisa")).s, 404);
    const k = await api("katalog"); assert.equal(k.j.sayac.yayinda, 1); assert.equal(k.j.dersler.mat.hazir, 1); assert.equal(k.j.dersler.turkce.hazir, 0);
  } finally { geri(); }
});
test("10) güvenlik: başka origin POST reddedilir; kısa özet önbelleğe alınmaz; bilinmeyen/biçimsiz kimlik 404", async () => {
  taslak(); const { cookie } = await giris(eposta());
  assert.equal((await api(MAT.id + "/bitir", { m: "POST", cookie, origin: "https://kotu.example" })).s, 403);
  assert.equal((await api(MAT.id + "/kisa")).h.get("cache-control"), "private, no-store");
  for (const y of ["../lib/x/tam", "TYT-MAT/tam", "tyt-yok-konu/tam", "tyt-mat-uslu-sayilar/silme"]) assert.equal((await api(y, { cookie })).s, 404, y);
  assert.equal((await api(MAT.id + "/kisa", { m: "DELETE" })).s, 405);
});

test("11) mobil: Bearer ile gelen POST (Origin yok) kabul edilir; çerezle gelen Origin'siz POST reddedilir (CSRF)", async () => {
  taslak(); const { kid } = await giris(eposta());
  const { oturumAc } = await import("../lib/ortak.js");
  const sc = await oturumAc(env, kid), belirtec = decodeURIComponent(sc.split(";")[0].split("=")[1]);
  const r = await konuApi(new Request(KOK + "/api/konu/" + MAT.id + "/bitir", { method: "POST", headers: { authorization: "Bearer " + belirtec, "content-type": "application/json" }, body: "{}" }), env, { yol: [MAT.id, "bitir"] });
  assert.equal(r.status, 200);
  const r2 = await konuApi(new Request(KOK + "/api/konu/" + MAT.id + "/bitir", { method: "POST", headers: { cookie: "ake_s=" + belirtec, "content-type": "application/json" }, body: "{}" }), env, { yol: [MAT.id, "bitir"] });
  assert.equal(r2.status, 403);
});
