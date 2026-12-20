// Özel içerik deposu (D1) · SENTETİK içerikle: iki aşamalı okuma (meta → erişim kararı → tek konu içeriği), sorgu sayıları/süre, kapalı başarısızlık,
// günlükte/yanıtta içerik yok, sürüm/geri alma, web=mobil, depoda sızıntı yok. Çalıştırma: node --test tests/konu-depo.test.mjs (gerçek konu metni kullanılmaz)
import test from "node:test";
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { kur } from "./yardim/soru-v2.mjs";
import { konuSemaKur } from "./yardim/konu-sema.mjs";
import { konuApi } from "../lib/konu-api.js";
import { KONULAR } from "../lib/konu-icerik/index.js";
import { depoEkle, depoGeriAl, depoMeta, depoMetaTek, depoIcerik, DepoHata } from "../lib/konu-depo.js";
import { oturumAc } from "../lib/ortak.js";

const T = await kur({ bayrak: null }); await T.hazirla(); konuSemaKur(T.DB);
const { DB, env, giris, premiumYap } = T;
const KOK = "https://akeakademi.com";
/* İşaretler çalışma anında birleştirilir: bu dosyada tam hâlleri YAZILI DEĞİL (depo taramasında kendini bulmasın) */
const GIZLI1 = ["SENTETIK", "GIZLI", "METIN", "S1", "4f2a"].join("-"), GIZLI2 = ["SENTETIK", "GIZLI", "METIN", "S2", "9c1e"].join("-"), ANAHTAR = ["SENTETIK", "CEVAP", "ANAHTARI", "77"].join("-");
const ORNEK = KONULAR.find(k => k.id === "tyt-mat-uslu-sayilar");
const ID = "tyt-mat-sentetik-depo";
const sentetik = (gizli, durum = "yayinda", id = ID, sira = 9) => {
  const k = JSON.parse(JSON.stringify(ORNEK)); k.id = id; k.konu = "Sentetik " + id; k.durum = durum; k.sira = sira;
  k.tam.bolumler[0].govde = gizli + " birinci bölüm"; k.yoklama[0].aciklama = ANAHTAR; return k;
};
let n = 0; const eposta = () => `depo${++n}@ornek.com`;
/* DB sarmalayıcı: çalışan SQL'i kaydeder (hangi sorgu hangi istekte çalıştı) */
function izle(db) { const log = []; return { log, DB: { prepare(s) { log.push(s); return db.prepare(s); }, batch(l) { return db.batch(l); } } }; }
async function api(yol, { m = "GET", cookie, bearer, govde, ortam = env } = {}) {
  const h = { "content-type": "application/json", ...(cookie ? { cookie } : {}), ...(bearer ? { authorization: "Bearer " + bearer } : {}), ...(m === "GET" || bearer ? {} : { origin: KOK }) };
  const r = await konuApi(new Request(KOK + "/api/konu/" + yol, { method: m, headers: h, body: m === "GET" ? undefined : JSON.stringify(govde || {}) }), ortam, { yol: yol.split("/") });
  const t = await r.text(); let j = null; try { j = JSON.parse(t); } catch (e) { } return { s: r.status, j, t };
}
async function izleliApi(yol, opt = {}) { const iz = izle(DB); const e2 = Object.assign(Object.create(env), { DB: iz.DB }); const r = await api(yol, { ...opt, ortam: e2 }); const kon = iz.log.filter(s => /konu_icerik/.test(s)); return { ...r, kon, icerikOkuyan: kon.filter(s => /\bicerik\b/.test(s)).length, sorguSayisi: iz.log.length }; }
/* console.error yakalayıcı: günlüğe içerik girmediğini denetler */
async function gunlukYakala(fn) { const eski = console.error, satirlar = []; console.error = (...a) => satirlar.push(a.map(String).join(" ")); try { return { sonuc: await fn(), satirlar }; } finally { console.error = eski; } }
const SIZMAZ = (metin, ...isaretler) => { for (const i of isaretler) assert.equal(metin.includes(i), false, "sızdı: " + i.slice(0, 18)); };
const depoModu = () => { env.AKE_KONU = "1"; env.AKE_KONU_TASLAK = undefined; env.AKE_KONU_ONIZLEYEN = undefined; env.AKE_KONU_DEPO = "1"; };

test("1) bayrak kapalıyken depo tablolarına HİÇ dokunulmaz", async () => {
  env.AKE_KONU = "1"; env.AKE_KONU_DEPO = undefined;
  const r = await izleliApi("katalog"); assert.equal(r.s, 200); assert.equal(r.kon.length, 0);
  const r2 = await izleliApi(ORNEK.id + "/kisa"); assert.equal(r2.kon.length, 0);
});
test("2) sürümleme + geri alma: v1 → v2 etkin; geri al → v1; içerik satırları silinmez", async () => {
  depoModu();
  const a = await depoEkle(env, sentetik(GIZLI1), { kim: "test", not: "ilk" }), b = await depoEkle(env, sentetik(GIZLI2), { kim: "test", not: "ikinci" });
  assert.deepEqual([a.surum, b.surum], [1, 2]); assert.notEqual(a.sha256, b.sha256);
  let m = (await depoMetaTek(env, ID)).meta; assert.equal(m.depoSurum, 2); assert.equal((await depoIcerik(env, m)).tam.bolumler[0].govde.startsWith(GIZLI2), true);
  await depoGeriAl(env, ID, 1); m = (await depoMetaTek(env, ID)).meta; assert.equal(m.depoSurum, 1); assert.equal((await depoIcerik(env, m)).tam.bolumler[0].govde.startsWith(GIZLI1), true);
  assert.equal(DB.db.prepare("SELECT COUNT(*) n FROM konu_icerik WHERE id = ?").get(ID).n, 2);
  await assert.rejects(() => depoGeriAl(env, ID, 99));
});
test("3) KATMANLI OKUMA: hangi istek hangi D1 sorgusunu çalıştırır (anonim / ücretsiz / Atılım / Premium) — içerik YALNIZ erişim kararından sonra", async () => {
  depoModu(); await depoGeriAl(env, ID, 2);
  const ucretsiz = await giris(eposta());
  const orta = await giris(eposta()); DB.db.prepare("INSERT INTO kod (anahtar, kid, plan, bitis, tarih) VALUES (?, ?, 'orta', '2999-01-01', 0)").run("D" + orta.kid, orta.kid);
  const prem = await giris(eposta()); premiumYap(prem.kid);
  const tablo = [];
  const dene = async (rol, ad, yol, opt, bek) => { const r = await izleliApi(yol, opt); tablo.push(`${rol.padEnd(9)} ${ad.padEnd(22)} → ${r.s}  konu_icerik sorgusu: ${r.kon.length}  (içerik sütunu okuyan: ${r.icerikOkuyan})`); assert.equal(r.s, bek.s, rol + " " + ad); assert.equal(r.icerikOkuyan, bek.icerik, rol + " " + ad + " içerik okuma sayısı"); return r; };
  await dene("anonim", "katalog", "katalog", {}, { s: 200, icerik: 0 });
  const kisa = await dene("anonim", "kisa (özet herkese)", ID + "/kisa", {}, { s: 200, icerik: 1 }); SIZMAZ(kisa.t, GIZLI2, ANAHTAR);
  const a401 = await dene("anonim", "tam", ID + "/tam", {}, { s: 401, icerik: 0 }); SIZMAZ(a401.t, GIZLI2);
  const f402 = await dene("ücretsiz", "tam", ID + "/tam", { cookie: ucretsiz.cookie }, { s: 402, icerik: 0 }); SIZMAZ(f402.t, GIZLI2, ANAHTAR);
  await dene("ücretsiz", "yoklama", ID + "/yoklama", { m: "POST", cookie: ucretsiz.cookie, govde: { cevaplar: [0, 0, 0] } }, { s: 402, icerik: 0 });
  const o200 = await dene("Atılım", "tam", ID + "/tam", { cookie: orta.cookie }, { s: 200, icerik: 1 }); assert.equal(o200.t.includes(GIZLI2), true); SIZMAZ(o200.t, ANAHTAR);
  await dene("Atılım", "kisisel (Premium)", ID + "/kisisel", { cookie: orta.cookie }, { s: 402, icerik: 0 });
  await dene("Premium", "tam", ID + "/tam", { cookie: prem.cookie }, { s: 200, icerik: 1 });
  await dene("Premium", "kisisel", ID + "/kisisel", { cookie: prem.cookie }, { s: 200, icerik: 1 });
  console.log("\n  [sorgu tablosu — SENTETİK veri]\n  " + tablo.join("\n  "));
  /* web (çerez) ve mobil (Bearer) AYNI içeriği alır */
  const sc = await oturumAc(env, orta.kid), belirtec = decodeURIComponent(sc.split(";")[0].split("=")[1]);
  const web = await api(ID + "/tam", { cookie: orta.cookie }), mob = await api(ID + "/tam", { bearer: belirtec }); assert.equal(mob.s, 200); assert.deepEqual(mob.j.konu, web.j.konu);
});
test("4) ÇOK KONULU ÖLÇÜM (300 sentetik konu × ~20 KB): katalog 1 üst veri sorgusu ve içerik okumaz; tek konu = 1 üst veri + 1 içerik sorgusu; süreler kaydedilir", async () => {
  depoModu();
  const dolgu = "SENTETIK-DOLGU ".repeat(1400);   // ~20 KB
  for (let i = 0; i < 300; i++) { const k = sentetik(GIZLI1, "yayinda", "tyt-mat-olcum-" + String(i).padStart(3, "0"), 100 + i); k.tam.bolumler[0].govde = dolgu + i; await depoEkle(env, k, { kim: "olcum" }); }
  const olc = async f => { const t0 = performance.now(); const r = await f(); return { r, ms: performance.now() - t0 }; };
  const kat = await olc(() => izleliApi("katalog")); assert.equal(kat.r.s, 200);
  assert.equal(kat.r.kon.length, 1, "katalog: tek üst veri sorgusu"); assert.equal(kat.r.icerikOkuyan, 0, "katalog içerik sütununu okumaz");
  const toplam = Object.values(kat.r.j.dersler).reduce((a, d) => a + d.hazir, 0); assert.ok(toplam >= 301, "katalogda sentetik konular var: " + toplam);
  assert.ok(Buffer.byteLength(kat.r.t) < 400000, "katalog yanıtı içerik taşımaz");
  const tek = await olc(() => izleliApi("tyt-mat-olcum-150/kisa")); assert.equal(tek.r.s, 200); assert.equal(tek.r.kon.length, 2); assert.equal(tek.r.icerikOkuyan, 1);
  const hepsi = await olc(async () => DB.db.prepare("SELECT icerik FROM konu_icerik_aktif a JOIN konu_icerik i ON i.id = a.id AND i.surum = a.surum").all());   // ESKİ davranış: tüm etkin içerik
  const bayt = DB.db.prepare("SELECT SUM(LENGTH(icerik)) b FROM konu_icerik_aktif a JOIN konu_icerik i ON i.id = a.id AND i.surum = a.surum").get().b;
  console.log(`\n  [ölçüm — SENTETİK, yerel SQLite; D1 gecikmesi yok] etkin konu: 301 · toplam içerik: ${(bayt / 1048576).toFixed(1)} MB\n  katalog: 1 sorgu, ${kat.ms.toFixed(1)} ms, yanıt ${(Buffer.byteLength(kat.r.t) / 1024).toFixed(0)} KB, içerik okunmadı\n  tek konu özeti: 2 sorgu (1 üst veri + 1 içerik), ${tek.ms.toFixed(1)} ms, ~20 KB içerik okundu\n  eski yol (tüm içeriği oku): 1 sorgu, ${hepsi.ms.toFixed(1)} ms, ${(bayt / 1048576).toFixed(1)} MB okundu`);
  DB.db.prepare("DELETE FROM konu_icerik_aktif WHERE id LIKE 'tyt-mat-olcum-%'").run(); DB.db.prepare("DELETE FROM konu_icerik WHERE id LIKE 'tyt-mat-olcum-%'").run();
});
test("5) taslak durumundaki depo konusu: yalnız yönetici/önizleyen görür; sıradan kullanıcı 404", async () => {
  await depoEkle(env, sentetik(GIZLI1, "taslak"), { kim: "test" });
  env.AKE_KONU = undefined; env.AKE_KONU_TASLAK = "1"; env.AKE_KONU_DEPO = "1";
  const o = await giris("onizleyen-depo@ornek.com"); env.AKE_KONU_ONIZLEYEN = "onizleyen-depo@ornek.com";
  const s = await giris(eposta());
  assert.equal((await api(ID + "/kisa")).s, 404); assert.equal((await api(ID + "/kisa", { cookie: s.cookie })).s, 404); assert.equal((await api(ID + "/kisa", { cookie: o.cookie })).s, 200);
  env.AKE_KONU_ONIZLEYEN = undefined;
});
test("6) KAPALI BAŞARISIZLIK · tablo yok: 503 depo_hazir_degil; eski gömülü/public kopyaya SESSİZCE DÖNÜLMEZ (gömülü kopya 'yayında' olsa bile)", async () => {
  const bos = await kur({ bayrak: null }); await bos.hazirla();   // konu_icerik tabloları YOK
  Object.assign(bos.env, { AKE_KONU: "1", AKE_KONU_DEPO: "1" });
  const eski = ORNEK.durum; ORNEK.durum = "yayinda";   // senaryo: ücretli konunun ESKİ public kopyası gömülü modülde duruyor
  try {
    const g = await gunlukYakala(async () => [await api("katalog", { ortam: bos.env }), await api(ORNEK.id + "/kisa", { ortam: bos.env })]);
    for (const r of g.sonuc) { assert.equal(r.s, 503); assert.equal(r.j.error, "depo_hazir_degil"); SIZMAZ(r.t, ORNEK.kisa.metin.slice(0, 30), ORNEK.tam.bolumler[0].govde.slice(0, 30)); }
    assert.ok(g.satirlar.every(x => /^\[konu-depo\] konu=\S+ kod=tablo_yok$/.test(x)), g.satirlar.join("|"));
    /* tablo VAR ama depoda bu konu YOK: gömülü 'yayında' kopya sunulmaz */
    depoModu(); const r = await api(ORNEK.id + "/kisa"); assert.equal(r.s, 404); SIZMAZ(r.t, ORNEK.kisa.metin.slice(0, 30));
    const kt = await api("katalog"); assert.equal(Object.values(kt.j.dersler).some(d => d.konular.some(x => x.id === ORNEK.id)), false, "gömülü yayında kopya katalogda yok");
  } finally { ORNEK.durum = eski; }
});
test("7) KAPALI BAŞARISIZLIK · bütünlük/bozuk: sha256 uyuşmaz, JSON bozuk, üst veri uyuşmaz, etkin sürüm eksik → 503 icerik_dogrulanamadi; yanıt ve GÜNLÜK içerik/cevap taşımaz", async () => {
  depoModu(); const orta = await giris(eposta()); DB.db.prepare("INSERT INTO kod (anahtar, kid, plan, bitis, tarih) VALUES (?, ?, 'orta', '2999-01-01', 0)").run("E" + orta.kid, orta.kid);
  const cesitler = {};
  /* a) sha256 uyuşmaz */
  await depoEkle(env, sentetik(GIZLI1, "yayinda", "tyt-mat-bozuk-sha"), { kim: "t" });
  DB.db.prepare("UPDATE konu_icerik SET icerik = REPLACE(icerik, ?, ?) WHERE id = 'tyt-mat-bozuk-sha'").run(GIZLI1, "DEGISTIRILDI"); cesitler["tyt-mat-bozuk-sha"] = "ozet_uyusmuyor";
  /* b) JSON bozuk ama sha256 uyuşuyor (ayrıştırma iletisi içerikten parça taşıyabilir) */
  const bozukJson = "{\"id\": \"" + GIZLI2 + " " + ANAHTAR + " BOZUK"; const { createHash } = await import("node:crypto"); const h = createHash("sha256").update(bozukJson).digest("hex");
  DB.db.prepare("INSERT INTO konu_icerik (id, surum, icerik, sha256, olusturma, kim, ders, sinav, konu, sira, durum, kazanim_durumu) VALUES ('tyt-mat-bozuk-json', 1, ?, ?, 0, 't', 'mat', 'TYT', 'x', 5, 'yayinda', 'kaynak_bekliyor')").run(bozukJson, h);
  DB.db.prepare("INSERT INTO konu_icerik_aktif (id, surum, guncelleme) VALUES ('tyt-mat-bozuk-json', 1, 0)").run(); cesitler["tyt-mat-bozuk-json"] = "icerik_bozuk";
  /* c) üst veri sütunu içerikle uyuşmuyor (sıra) */
  await depoEkle(env, sentetik(GIZLI1, "yayinda", "tyt-mat-bozuk-meta"), { kim: "t" }); DB.db.prepare("UPDATE konu_icerik SET sira = 77 WHERE id = 'tyt-mat-bozuk-meta'").run(); cesitler["tyt-mat-bozuk-meta"] = "ust_veri_uyusmuyor";
  /* d) etkin gösterge var olmayan sürüme işaret ediyor */
  await depoEkle(env, sentetik(GIZLI1, "yayinda", "tyt-mat-bozuk-surum"), { kim: "t" }); DB.db.prepare("UPDATE konu_icerik_aktif SET surum = 99 WHERE id = 'tyt-mat-bozuk-surum'").run(); cesitler["tyt-mat-bozuk-surum"] = "surum_yok";
  for (const [id, kod] of Object.entries(cesitler)) {
    const g = await gunlukYakala(() => api(id + "/tam", { cookie: orta.cookie })), r = g.sonuc;
    assert.equal(r.s, 503, id); assert.equal(r.j.error, "icerik_dogrulanamadi", id); SIZMAZ(r.t, GIZLI1, GIZLI2, ANAHTAR, "DEGISTIRILDI", "BOZUK");
    assert.deepEqual(g.satirlar, [`[konu-depo] konu=${id} kod=${kod}`], id); for (const s of g.satirlar) SIZMAZ(s, GIZLI1, GIZLI2, ANAHTAR, "DEGISTIRILDI", "BOZUK");
    const k = await gunlukYakala(() => api(id + "/kisa")); assert.equal(k.sonuc.s, 503, id + " kisa"); SIZMAZ(k.sonuc.t + k.satirlar.join(""), GIZLI1, GIZLI2, ANAHTAR);
  }
  /* katalog: sağlam konular listelenir, etkin sürümü eksik olan listelenmez ve günlüğe yalnız kimlik+kod yazılır */
  const kg = await gunlukYakala(() => api("katalog")); assert.equal(kg.sonuc.s, 200); assert.equal(kg.sonuc.t.includes("tyt-mat-bozuk-surum"), false); assert.ok(kg.satirlar.includes("[konu-depo] konu=tyt-mat-bozuk-surum kod=surum_yok"));
});
test("8) hata sınıfı: depoIcerik DepoHata atar ve iletisi yalnız sabit koddur", async () => {
  depoModu(); const m = (await depoMetaTek(env, "tyt-mat-bozuk-json")).meta;
  await assert.rejects(() => depoIcerik(env, m), e => e instanceof DepoHata && e.kod === "icerik_bozuk" && e.message === "icerik_bozuk" && !e.message.includes("SENTETIK"));
});
test("9) SIZINTI: sentetik gizli metin/cevap anahtarı git'te İZLENEN hiçbir dosyada yok (içerik yalnız çalışma anında D1'de). NOT: git grep yalnız İZLENEN dosyaları kapsar; izlenmeyen/ignore edilen dosyaları değil", () => {
  const kok = new URL("..", import.meta.url).pathname;
  for (const iz of [GIZLI1, GIZLI2, ANAHTAR]) { let cikti = ""; try { cikti = execFileSync("git", ["grep", "-l", "-F", iz], { cwd: kok, encoding: "utf8" }); } catch (e) { cikti = ""; } assert.equal(cikti.trim(), "", iz + " izlenen dosyada bulundu: " + cikti); }
});
