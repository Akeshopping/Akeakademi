// Özel içerik deposu (D1) · SENTETİK içerikle: sürüm, geri alma, bütünlük, yetki sonrası okuma, web=mobil aynı yanıt, depoda sızıntı yok.
// Çalıştırma: node --test tests/konu-depo.test.mjs   (gerçek konu metni kullanılmaz)
import test from "node:test";
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { kur } from "./yardim/soru-v2.mjs";
import { konuSemaKur } from "./yardim/konu-sema.mjs";
import { konuApi } from "../lib/konu-api.js";
import { KONULAR } from "../lib/konu-icerik/index.js";
import { depoEkle, depoGeriAl, depoKonulari } from "../lib/konu-depo.js";
import { oturumAc } from "../lib/ortak.js";

const T = await kur({ bayrak: null }); await T.hazirla(); konuSemaKur(T.DB);
const { DB, env, giris } = T;
const KOK = "https://akeakademi.com";
/* İşaretler çalışma anında birleştirilir: bu dosyada tam hâlleri YAZILI DEĞİL (depo taramasında kendini bulmasın) */
const GIZLI1 = ["SENTETIK", "GIZLI", "METIN", "S1", "4f2a"].join("-"), GIZLI2 = ["SENTETIK", "GIZLI", "METIN", "S2", "9c1e"].join("-"), ANAHTAR = ["SENTETIK", "CEVAP", "ANAHTARI", "77"].join("-");
const ORNEK = KONULAR.find(k => k.id === "tyt-mat-uslu-sayilar");
const sentetik = (gizli, durum = "yayinda") => {
  const k = JSON.parse(JSON.stringify(ORNEK)); k.id = "tyt-mat-sentetik-depo"; k.konu = "Sentetik depo konusu"; k.durum = durum; k.sira = 9;
  k.tam.bolumler[0].govde = gizli + " birinci bölüm"; k.yoklama[0].aciklama = ANAHTAR; return k;
};
let n = 0; const eposta = () => `depo${++n}@ornek.com`;
async function api(yol, { m = "GET", cookie, bearer, govde } = {}) {
  const h = { "content-type": "application/json", ...(cookie ? { cookie } : {}), ...(bearer ? { authorization: "Bearer " + bearer } : {}), ...(m === "GET" || bearer ? {} : { origin: KOK }) };
  const r = await konuApi(new Request(KOK + "/api/konu/" + yol, { method: m, headers: h, body: m === "GET" ? undefined : JSON.stringify(govde || {}) }), env, { yol: yol.split("/") });
  const t = await r.text(); let j = null; try { j = JSON.parse(t); } catch (e) { } return { s: r.status, j, t };
}
const ID = "tyt-mat-sentetik-depo";
const dbSorgu = { n: 0 };

test("1) bayrak kapalıyken depo HİÇ okunmaz (DB'ye dokunulmaz)", async () => {
  const sahte = { prepare() { dbSorgu.n++; throw new Error("dokunuldu"); }, batch() { dbSorgu.n++; throw new Error("dokunuldu"); } };
  const r = await depoKonulari({ DB: sahte, AKE_KONU_DEPO: undefined }); assert.deepEqual(r.konular, []); assert.equal(dbSorgu.n, 0);
});
test("2) sürümleme + geri alma: v1 → v2 etkin; geri al → v1; içerik satırları silinmez", async () => {
  env.AKE_KONU_DEPO = "1";
  const a = await depoEkle(env, sentetik(GIZLI1), { kim: "test", not: "ilk" }), b = await depoEkle(env, sentetik(GIZLI2), { kim: "test", not: "ikinci" });
  assert.deepEqual([a.surum, b.surum], [1, 2]); assert.notEqual(a.sha256, b.sha256);
  let d = await depoKonulari(env); assert.equal(d.konular[0].depoSurum, 2); assert.equal(d.konular[0].tam.bolumler[0].govde.startsWith(GIZLI2), true);
  await depoGeriAl(env, ID, 1); d = await depoKonulari(env); assert.equal(d.konular[0].depoSurum, 1); assert.equal(d.konular[0].tam.bolumler[0].govde.startsWith(GIZLI1), true);
  assert.equal(DB.db.prepare("SELECT COUNT(*) n FROM konu_icerik WHERE id = ?").get(ID).n, 2);
  await assert.rejects(() => depoGeriAl(env, ID, 99));
});
test("3) yetki SONRASI okuma: oturumsuz özet, ücretsiz kullanıcı 402 (tam metin yok), Atılım tam metni alır; anahtar/cevap sızmaz", async () => {
  env.AKE_KONU = "1"; env.AKE_KONU_TASLAK = undefined; env.AKE_KONU_ONIZLEYEN = undefined; env.AKE_KONU_DEPO = "1";
  const ks = await api(ID + "/kisa"); assert.equal(ks.s, 200); assert.equal(ks.t.includes(GIZLI1), false); assert.equal(ks.t.includes(ANAHTAR), false);
  assert.equal((await api(ID + "/tam")).s, 401);
  const ucretsiz = await giris(eposta()); const r402 = await api(ID + "/tam", { cookie: ucretsiz.cookie });
  assert.equal(r402.s, 402); assert.equal(r402.t.includes(GIZLI1), false); assert.equal(r402.t.includes(ANAHTAR), false);
  const orta = await giris(eposta()); DB.db.prepare("INSERT INTO kod (anahtar, kid, plan, bitis, tarih) VALUES (?, ?, 'orta', '2999-01-01', 0)").run("D" + orta.kid, orta.kid);
  const tam = await api(ID + "/tam", { cookie: orta.cookie }); assert.equal(tam.s, 200); assert.equal(tam.t.includes(GIZLI1), true);
  assert.equal(tam.t.includes(ANAHTAR), false, "yoklama açıklaması/cevap anahtarı tam yanıtta yok");
  /* web (çerez) ve mobil (Bearer) AYNI içeriği alır */
  const sc = await oturumAc(env, orta.kid), belirtec = decodeURIComponent(sc.split(";")[0].split("=")[1]);
  const mob = await api(ID + "/tam", { bearer: belirtec }); assert.equal(mob.s, 200); assert.deepEqual(mob.j.konu, tam.j.konu);
});
test("4) taslak durumundaki depo konusu: yalnız yönetici/önizleyen görür; sıradan kullanıcı 404", async () => {
  await depoEkle(env, sentetik(GIZLI1, "taslak"), { kim: "test" });
  env.AKE_KONU = undefined; env.AKE_KONU_TASLAK = "1"; env.AKE_KONU_DEPO = "1";
  const o = await giris("onizleyen-depo@ornek.com"); env.AKE_KONU_ONIZLEYEN = "onizleyen-depo@ornek.com";
  const s = await giris(eposta());
  assert.equal((await api(ID + "/kisa")).s, 404); assert.equal((await api(ID + "/kisa", { cookie: s.cookie })).s, 404); assert.equal((await api(ID + "/kisa", { cookie: o.cookie })).s, 200);
  env.AKE_KONU_ONIZLEYEN = undefined;
});
test("5) BÜTÜNLÜK: içerik elle değiştirilirse (sha256 uyuşmaz) konu SUNULMAZ ve bozuk olarak bildirilir", async () => {
  env.AKE_KONU = "1"; env.AKE_KONU_TASLAK = undefined; env.AKE_KONU_DEPO = "1";
  await depoEkle(env, sentetik(GIZLI1), { kim: "test" });
  DB.db.prepare("UPDATE konu_icerik SET icerik = REPLACE(icerik, ?, ?) WHERE id = ? AND surum = (SELECT surum FROM konu_icerik_aktif WHERE id = ?)").run(GIZLI1, "DEGISTIRILDI", ID, ID);
  const d = await depoKonulari(env); assert.deepEqual(d.bozuk, [ID]); assert.equal(d.konular.length, 0);
  assert.equal((await api(ID + "/kisa")).s, 404);
});
test("6) tablo yokken depo okuma çökmez (tabloYok) ve gömülü konular çalışmaya devam eder", async () => {
  const bos = await kur({ bayrak: null }); await bos.hazirla();
  bos.env.AKE_KONU_DEPO = "1"; const r = await depoKonulari(bos.env); assert.equal(r.tabloYok, true); assert.deepEqual(r.konular, []);
});
test("7) SIZINTI: sentetik gizli metin/cevap anahtarı git'te izlenen HİÇBİR dosyada yok (içerik yalnız çalışma anında D1'de)", () => {
  const kok = new URL("..", import.meta.url).pathname;
  for (const iz of [GIZLI1, GIZLI2, ANAHTAR]) { let cikti = ""; try { cikti = execFileSync("git", ["grep", "-l", "-F", iz], { cwd: kok, encoding: "utf8" }); } catch (e) { cikti = ""; } assert.equal(cikti.trim(), "", iz + " izlenen dosyada bulundu: " + cikti); }
});
