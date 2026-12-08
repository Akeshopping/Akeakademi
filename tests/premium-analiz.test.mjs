// Premium çalışma analizi ve 7 günlük rota · GERÇEK sunucu koduyla (node:sqlite). Ücretli AI çağrısı YOK: fetch hata verir.
import test from "node:test";
import assert from "node:assert/strict";
import { pathToFileURL } from "node:url";
import { resolve } from "node:path";
import { kur, tohumla } from "./yardim/soru-v2.mjs";
import { analizHesapla, tzGecerli, rotaUret, rotaDurumu, MAKS_SATIR, MIN_CEVAP } from "../lib/premium.js";

const KOK = "https://akeakademi.com";
const T = await kur();
const { giris, api, yeniIstek, DB, premiumYap } = T;
await T.hazirla();
tohumla(DB, 90, { onek: "p", s: "mat", konular: ["Sayılar", "Fonksiyonlar", "Limit"], zorluklar: [1, 2, 3] });
const soruMod = await import(pathToFileURL(resolve("functions/api/soru/[[yol]].js")).href);
const hesapMod = await import(pathToFileURL(resolve("functions/api/hesap/[[yol]].js")).href);
let aiCagri = 0;
globalThis.fetch = async () => { aiCagri++; throw new Error("ağ çağrısı yasak"); };

const uc = async (yol, c, { m = "GET", q = "?tz=180" } = {}) => {
  const r = await soruMod.onRequest({ request: new Request(KOK + "/api/soru/" + yol + (m === "GET" ? q : ""), { method: m, headers: { "content-type": "application/json", origin: KOK, ...(c ? { cookie: c.cookie } : {}) }, body: m === "GET" ? undefined : "{}" }), env: T.env, params: { yol: [yol] } });
  const t = await r.text(); let j = null; try { j = JSON.parse(t); } catch (e) { }
  return { s: r.status, j };
};
const kullanici = async (e, plan) => { const g = await giris(e); if (plan === "premium") premiumYap(g.kid); else if (plan === "orta") DB.db.prepare("INSERT INTO kod (anahtar, kid, plan, bitis, tarih) VALUES (?, ?, 'orta', '2999-01-01', 0)").run("O" + g.kid, g.kid); return { cookie: g.cookie, kid: g.kid }; };
const dogruSik = id => DB.db.prepare("SELECT a FROM soru WHERE id = ?").get(id).a;
/* pratik oturumu: istenen konuda n soru; ilk `yanlisN` tanesi yanlış, kalanı doğru işaretlenir */
async function coz(c, konu, n, yanlisN) {
  const o = await api("oturum", { cookie: c.cookie, govde: { istek: yeniIstek(), mod: "practice", adet: n, ders: "mat", konu } });
  assert.equal(o.s, 200, JSON.stringify(o.j));
  for (const [i, s] of o.j.sorular.entries()) {
    const a = dogruSik(s.id), secim = i < yanlisN ? (a + 1) % 5 : a;
    assert.equal((await api("cevap", { cookie: c.cookie, govde: { oturum: o.j.oturum, soru: s.id, secim } })).s, 200);
  }
  await api("bitir", { cookie: c.cookie, govde: { oturum: o.j.oturum } });   // açık oturum sınırı (MAKS_ACIK) dolmasın
  return o.j.oturum;
}

test("1) yalnız Premium: ücretsiz ve Atılım 403 premium_gerekli; oturumsuz 401; yanlış yöntem 405; AI çağrısı yok", async () => {
  const ucretsiz = await kullanici("pa1@ornek.com"), orta = await kullanici("pa1b@ornek.com", "orta");
  for (const c of [ucretsiz, orta]) {
    for (const [yol, m] of [["analiz", "GET"], ["rota", "GET"], ["rota-yenile", "POST"]]) {
      const r = await uc(yol, c, { m }); assert.equal(r.s, 403, yol); assert.equal(r.j.error, "premium_gerekli");
    }
  }
  assert.equal((await uc("analiz", null)).s, 401);
  assert.equal((await uc("analiz", ucretsiz, { m: "POST" })).s, 405);
  assert.equal((await uc("rota-yenile", ucretsiz, { m: "GET" })).s, 405);
  assert.equal(DB.db.prepare("SELECT COUNT(*) n FROM sqlite_master WHERE name = 'premium_rota'").get().n, 0, "ücretsiz isteklerde rota tablosuna dokunulmadı");
  assert.equal(aiCagri, 0);
});

test("2) veri yokken: analiz yeterli değil, rota yok, yenile 422 veri_yetersiz (uydurma rota yok)", async () => {
  const c = await kullanici("pa2@ornek.com", "premium");
  const a = await uc("analiz", c); assert.equal(a.s, 200); assert.equal(a.j.yeterli, false); assert.equal(a.j.cevap, 0); assert.deepEqual(a.j.zayifKonular, []);
  const r = await uc("rota", c); assert.deepEqual([r.s, r.j.rota, r.j.yeterli, r.j.gerekenCevap], [200, null, false, MIN_CEVAP]);
  const y = await uc("rota-yenile", c, { m: "POST" }); assert.equal(y.s, 422); assert.equal(y.j.error, "veri_yetersiz");
});

test("3) gerçek cevaplardan zayıf konu + gerekçe; rota üretilir, aynı veriyle aynı rota; tamamlanma cevaplardan hesaplanır; yeniden hesaplama sonucu saklar", async () => {
  const c = await kullanici("pa3@ornek.com", "premium");
  await coz(c, "Sayılar", 15, 12);        // çok yanlış
  await coz(c, "Fonksiyonlar", 10, 1);    // iyi
  const a = (await uc("analiz", c)).j;
  assert.equal(a.cevap, 25); assert.equal(a.yeterli, true);
  assert.equal(a.zayifKonular[0].konu, "Sayılar"); assert.match(a.zayifKonular[0].neden, /12 yanlışın var/);
  assert.equal(a.devam.konu, "Sayılar");
  assert.ok(!a.zayifKonular.some(k => k.konu === "Fonksiyonlar"), "iyi konu zayıf listesinde değil");
  const y1 = await uc("rota-yenile", c, { m: "POST" }); assert.equal(y1.s, 200);
  const r = y1.j.rota; assert.equal(r.gorevler.filter(g => g.gun === 6 && g.tur === "deneme").length, 1);
  assert.ok(r.gorevler.every(g => g.neden && g.neden.length > 10), "her görevin nedeni var");
  assert.equal(r.gunNo, 1); assert.equal(r.suresiDoldu, false);
  const gun0 = r.gorevler.find(g => g.gun === 0); assert.equal(gun0.konu, "Sayılar"); assert.equal(gun0.bitti, false, "rotadan ÖNCE çözülen sorular görevi tamamlamış saymaz"); assert.equal(gun0.yapilan, 0);
  const y2 = (await uc("rota-yenile", c, { m: "POST" })).j.rota;
  assert.deepEqual(y2.gorevler.map(g => [g.id, g.tur, g.ders, g.konu, g.adet]), r.gorevler.map(g => [g.id, g.tur, g.ders, g.konu, g.adet]), "aynı veri → aynı rota");
  assert.equal(y2.onceki ?? null, null, "aynı gün, ilerlemesiz yenileme önceki rota geçmişi oluşturmaz");
  /* bugünkü görevi tamamla: hedef kadar Sayılar sorusu çöz → görev bitti işaretlenir (elle işaret yok) */
  await coz(c, "Sayılar", gun0.adet, 0);
  const g = (await uc("rota", c)).j.rota; const t0 = g.gorevler.find(x => x.id === gun0.id);
  assert.equal(t0.bitti, true); assert.equal(t0.yapilan, gun0.adet); assert.ok(g.tamam >= 1);
  /* ilerleme olduktan sonra yenilemek, o rotanın gerçek sonucunu "önceki rota" olarak saklar; hemen bir yenileme daha onu silmez */
  const y3 = (await uc("rota-yenile", c, { m: "POST" })).j.rota; assert.ok(y3.onceki.tamam >= 1); const sakli = y3.onceki.tamam;
  const y4 = (await uc("rota-yenile", c, { m: "POST" })).j.rota; assert.equal(y4.onceki.tamam, sakli, "art arda yenileme gerçek geçmişi silmez");
  assert.equal(aiCagri, 0, "ücretli AI çağrısı yapılmadı");
});

test("4) hesap ayrımı: başka Premium hesap kendi (boş) verisini görür; rota/analiz sızmaz", async () => {
  const a = await kullanici("pa4a@ornek.com", "premium"), b = await kullanici("pa4b@ornek.com", "premium");
  await coz(a, "Limit", 22, 18);
  assert.equal((await uc("rota-yenile", a, { m: "POST" })).s, 200);
  const rb = await uc("rota", b); assert.equal(rb.j.rota, null);
  const ab = (await uc("analiz", b)).j; assert.equal(ab.cevap, 0); assert.deepEqual(ab.zayifKonular, []);
  assert.equal((await uc("rota-yenile", b, { m: "POST" })).s, 422);
  assert.ok(!JSON.stringify(rb.j).includes(a.kid));
});

test("5) deneme analizi: biten sınavdaki doğru/yanlış/boş ders bazında ve en zayıf konular; açık deneme sayılmaz", async () => {
  const c = await kullanici("pa5@ornek.com", "premium");
  const o = await api("oturum", { cookie: c.cookie, govde: { istek: yeniIstek(), mod: "exam", adet: 10, ders: "mat" } });
  for (const [i, s] of o.j.sorular.entries()) { if (i >= 8) continue; const a = dogruSik(s.id); await api("cevap", { cookie: c.cookie, govde: { oturum: o.j.oturum, soru: s.id, secim: i < 3 ? a : (a + 1) % 5 } }); }
  assert.equal((await uc("analiz", c)).j.denemeler.length, 0, "açık deneme analize girmez");
  assert.equal((await api("bitir", { cookie: c.cookie, govde: { oturum: o.j.oturum } })).s, 200);
  const d = (await uc("analiz", c)).j.denemeler; assert.equal(d.length, 1);
  assert.deepEqual([d[0].dogru, d[0].yanlis, d[0].bos], [3, 5, 2]); assert.equal(d[0].net, 3 - 5 / 4);
  assert.equal(d[0].dersler[0].ders, "mat"); assert.ok(d[0].enZayifKonular.length >= 1);
});

test("6) saf analiz: haftalık değişim, tekrar eden yanlış, düşüş gerekçesi, saat dilimi", () => {
  const simdi = Date.UTC(2026, 10, 29, 12), gun = n => simdi - n * 86400000;
  const s = [];
  const ekle = (id, ders, konu, dogru, g) => s.push({ id, ders, konu, secim: dogru ? 0 : 1, dogru: dogru ? 1 : 0, zaman: gun(g), mod: "practice", oturum: "o", durum: "bitti", bitis: gun(g) });
  for (let i = 0; i < 4; i++) ekle("a" + i, "mat", "Limit", true, 9);     // önceki hafta: 4/4 doğru
  for (let i = 0; i < 4; i++) ekle("b" + i, "mat", "Limit", false, 2);    // bu hafta: 0/4
  ekle("b0", "mat", "Limit", false, 1);                                   // b0 ikinci kez yanlış → tekrar eden
  const a = analizHesapla(s, simdi, 180);
  const k = a.zayifKonular[0]; assert.equal(k.konu, "Limit"); assert.equal(k.degisim, 0 - 100); assert.equal(k.tekrarYanlis, 1);
  assert.match(k.neden, /geçen haftaya göre %100 düştü/); assert.match(k.neden, /birden fazla kez yanlış/);
  assert.equal(a.dersler[0].ders, "mat"); assert.equal(a.dersler[0].degisim, -100);
  assert.equal(a.yeterli, false, "20 cevap yok → rota için yeterli değil");
  /* saat dilimi: UTC 23:30 yerel (+180) ertesi gündür */
  const gece = Date.UTC(2026, 10, 29, 23, 30);
  assert.equal(analizHesapla([], gece, 180).bugun, "2026-11-30"); assert.equal(analizHesapla([], gece, 0).bugun, "2026-11-29");
  assert.equal(rotaUret(a, "2026-11-29"), null, "yetersiz veride rota üretilmez");
});

test("7) maliyet sınırı ve geçersiz saat dilimi: tz geçersizse 180; en çok MAKS_SATIR satır okunur", async () => {
  assert.ok(MAKS_SATIR <= 5000);
  const c = await kullanici("pa7@ornek.com", "premium");
  assert.equal((await uc("analiz", c, { q: "?tz=abc" })).s, 200);
  assert.equal((await uc("analiz", c, { q: "?tz=99999" })).j.bugun, (await uc("analiz", c)).j.bugun);
});

test("8) hesap silinince rota ve oturum verisi de silinir", async () => {
  const c = await kullanici("pa8@ornek.com", "premium");
  await coz(c, "Sayılar", 22, 18); assert.equal((await uc("rota-yenile", c, { m: "POST" })).s, 200);
  assert.equal(DB.db.prepare("SELECT COUNT(*) n FROM premium_rota WHERE kid = ?").get(c.kid).n, 1);
  const tok = decodeURIComponent(/^ake_s=([^;]*)/.exec(c.cookie)[1]);
  const r = await hesapMod.onRequest({ request: new Request(KOK + "/api/hesap/sil", { method: "POST", headers: { "content-type": "application/json", authorization: "Bearer " + tok, "cf-connecting-ip": "10.7.7.7" }, body: "{}" }), env: T.env, params: { yol: ["sil"] } });
  assert.equal(r.status, 200);
  assert.equal(DB.db.prepare("SELECT COUNT(*) n FROM premium_rota WHERE kid = ?").get(c.kid).n, 0);
  assert.equal(DB.db.prepare("SELECT COUNT(*) n FROM soru_oturum WHERE kid = ?").get(c.kid).n, 0);
});

/* ====== Soru havuzu ve FARKLI soru sayımı (ücretli ürün: tekrarla ilerleme şişirilemez) ====== */
tohumla(DB, 5, { onek: "dar", s: "mat", konular: ["Dar"], zorluklar: [1, 2, 3] });     // 5 uygun soru: gerçek Preview'daki mat/Sayılar durumu
tohumla(DB, 3, { onek: "cok", s: "mat", konular: ["Çok dar"], zorluklar: [1, 2, 3] }); // 3 uygun soru: rota için yetersiz
const gorevOku = async c => (await uc("rota", c)).j.rota;

test("9) DAR HAVUZ: 5 farklı soruluk konuda aynı sorular tekrar çözülerek 14/14 görev TAMAMLANAMAZ; hedef havuzu aşmaz", async () => {
  const c = await kullanici("pa9@ornek.com", "premium");
  await coz(c, "Dar", 5, 5);                       // 5 farklı soru, hepsi yanlış → zayıf
  await coz(c, "Fonksiyonlar", 20, 0);             // 20 farklı soru, hepsi doğru → toplam 25 cevap, 25 farklı soru
  const y = await uc("rota-yenile", c, { m: "POST" }); assert.equal(y.s, 200, JSON.stringify(y.j));
  const g0 = y.j.rota.gorevler.find(g => g.gun === 0);
  assert.equal(g0.konu, "Dar");
  assert.ok(g0.adet <= 5, `hedef konudaki çözülebilir farklı soru sayısını (5) aşmamalı; adet=${g0.adet}`);
  for (let i = 0; i < 3; i++) await coz(c, "Dar", 5, 0);   // AYNI 5 soru, aynı gün, üç kez
  const g = (await gorevOku(c)).gorevler.find(x => x.id === g0.id);
  assert.ok(g.yapilan <= 5, `aynı soru aynı gün tek sayılır; yapilan=${g.yapilan}`);
  assert.equal(g.bitti, g.yapilan >= g.adet);
  assert.ok(g.adet <= 5);
});

test("10) EŞİK: 20 cevap yalnız 3 soruyu tekrar ederek toplanırsa rota AÇILMAZ (en az 15 farklı soru)", async () => {
  const c = await kullanici("pa10@ornek.com", "premium");
  for (let i = 0; i < 7; i++) await coz(c, "Çok dar", 3, 3);   // 21 cevap, 3 farklı soru
  const a = (await uc("analiz", c)).j;
  assert.equal(a.cevap, 21); assert.equal(a.farkliSoru, 3);
  assert.equal(a.yeterli, false, "21 cevap ama 3 farklı soru: kişisel rota için güvenilir değil");
  const y = await uc("rota-yenile", c, { m: "POST" }); assert.equal(y.s, 422); assert.equal(y.j.error, "veri_yetersiz");
  assert.equal(y.j.gerekenFarkli, 15);
  const r0 = (await uc("rota", c)).j; assert.equal(r0.gerekenFarkli, 15); assert.equal(r0.cevap, 21); assert.equal(r0.farkliSoru, 3, "öğrenci ne kadar ilerlediğini görebilsin");
});

test("11) ÇOK DAR HAVUZ: tek zayıf konu 5'ten az soruluksa açık 'yeterli soru yok' (422 havuz_yetersiz); geniş konu varsa o konu rotadan çıkar", async () => {
  const c = await kullanici("pa11@ornek.com", "premium");
  await coz(c, "Çok dar", 3, 3); await coz(c, "Çok dar", 3, 3);          // 6 cevap, 3 farklı: zayıf konu ama havuz 3
  await coz(c, "Fonksiyonlar", 20, 0);                                    // 26 cevap, 23 farklı
  const a = (await uc("analiz", c)).j; assert.equal(a.yeterli, true); assert.ok(a.zayifKonular.some(k => k.konu === "Çok dar"));
  const y = await uc("rota-yenile", c, { m: "POST" });
  assert.equal(y.s, 422); assert.equal(y.j.error, "havuz_yetersiz"); assert.match(y.j.message, /yeterli farklı soru/);
  await coz(c, "Limit", 8, 8);                                            // geniş havuzlu ikinci zayıf konu
  const y2 = await uc("rota-yenile", c, { m: "POST" }); assert.equal(y2.s, 200, JSON.stringify(y2.j));
  assert.ok(y2.j.rota.gorevler.filter(g => g.tur !== "deneme").every(g => g.konu !== "Çok dar"), "havuzu yetmeyen konu rotaya girmez");
});

test("12) SAYIM KURALI (saf): aynı gün aynı soru bir kez; başka günün bilinçli tekrarı O GÜNÜN görevinde bir kez sayılır", () => {
  const tz = 180, d0 = Date.UTC(2026, 10, 29, 9), gun = n => d0 + n * 86400000;
  const rota = { baslangic: "2026-11-29", olusturma: d0 - 1000, gorevler: [
    { id: "g0-0", gun: 0, tur: "soru", ders: "mat", konu: "Dar", adet: 5, neden: "x" },
    { id: "g1-0", gun: 1, tur: "soru", ders: "mat", konu: "Dar", adet: 5, neden: "x" }] };
  const sat = (id, g) => ({ id, ders: "mat", konu: "Dar", secim: 0, dogru: 0, zaman: gun(g) + 1000, mod: "practice", oturum: "o" + g, durum: "bitti", bitis: gun(g) });
  const satirlar = [];
  for (let k = 0; k < 4; k++) for (const id of ["q1", "q2", "q3"]) satirlar.push(sat(id, 0));    // gün 0: 12 satır, 3 farklı soru
  for (const id of ["q1", "q2"]) satirlar.push(sat(id, 1));                                        // gün 1: aynı soruları bilinçli tekrar
  const d = rotaDurumu(rota, satirlar, gun(1) + 5000, tz);
  assert.equal(d.gorevler[0].yapilan, 3, "gün 0: 12 cevap ama 3 farklı soru");
  assert.equal(d.gorevler[1].yapilan, 2, "gün 1: dünkü soruların bilinçli tekrarı bugünün görevinde (1 kez) sayılır");
  assert.equal(d.gorevler[0].bitti, false);
});

test("13) GEÇİŞ: havuz bilgisi olmayan eski rota okunurken hedef havuza göre sınırlanır; havuzu 5'ten az olan görev 'yeterli soru yok' diye ayrılır", () => {
  const tz = 180, d0 = Date.UTC(2026, 10, 29, 9);
  const eski = { surum: 1, baslangic: "2026-11-29", olusturma: d0 - 1000, gorevler: [
    { id: "g0-0", gun: 0, tur: "soru", ders: "mat", konu: "Dar", adet: 14, neden: "x" },
    { id: "g1-0", gun: 1, tur: "soru", ders: "mat", konu: "Çok dar", adet: 14, neden: "x" },
    { id: "g6-1", gun: 6, tur: "deneme", ders: "", konu: "", adet: 1, neden: "x" }] };
  const sat = id => ({ id, ders: "mat", konu: "Dar", secim: 0, dogru: 0, zaman: d0 + 1000, mod: "practice", oturum: "o", durum: "bitti", bitis: d0 });
  const satirlar = ["q1", "q2", "q3", "q4", "q5", "q1", "q2", "q3", "q4", "q5", "q1", "q2", "q3", "q4", "q5"].map(sat);   // 15 satır, 5 farklı soru
  const havuz = new Map([["mat|Dar", 5], ["mat|Çok dar", 3]]);
  const d = rotaDurumu(eski, satirlar, d0 + 5000, tz, havuz);
  const g0 = d.gorevler.find(g => g.id === "g0-0"), g1 = d.gorevler.find(g => g.id === "g1-0");
  assert.equal(g0.adet, 5); assert.equal(g0.yapilan, 5); assert.equal(g0.bitti, true, "5 farklı sorunun hepsi çözüldü");
  assert.equal(g1.yeterliSoruYok, true); assert.equal(g1.bitti, false);
  assert.equal(d.toplam, 2, "yeterli soru yok görevi toplama girmez (deneme + dar konu)"); assert.equal(d.tamam, 1);
  const havuzsuz = rotaDurumu(eski, satirlar, d0 + 5000, tz);   // havuz bilinmiyorsa eski davranış: hedef 14, ama FARKLI soru sayılır
  assert.equal(havuzsuz.gorevler[0].yapilan, 5);
});

test("14) saat dilimi varsayılanı: tz yoksa/boşsa/geçersizse 180 (İstanbul); geçerli değer korunur — gece 00:00–03:00'te rota 'dünden' başlamasın", () => {
  assert.equal(tzGecerli(null), 180); assert.equal(tzGecerli(undefined), 180); assert.equal(tzGecerli(""), 180); assert.equal(tzGecerli("abc"), 180);
  assert.equal(tzGecerli("0"), 0); assert.equal(tzGecerli("180"), 180); assert.equal(tzGecerli("-300"), -300); assert.equal(tzGecerli("99999"), 180);
});
