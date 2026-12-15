// migration 0005 (TASLAK) yerel kopyada: ÖNCE → UYGULAMA → GERİ DÖNÜŞ. Mevcut satırlar bayt bayt korunur; kod her üç durumda güvenli çalışır.
import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { createHash } from "node:crypto";
import { kur, tohumla } from "./yardim/soru-v2.mjs";
const MIG = readFileSync(new URL("../migrations/0005_web_calisma_imza.sql", import.meta.url), "utf8").split("\n").filter(l => /^ALTER/.test(l));
const GERI = readFileSync(new URL("../migrations/0005_web_calisma_imza.sql", import.meta.url), "utf8").match(/GERİ DÖNÜŞ[^\n]*:\s*([^\n]+)/)[1].split(";").map(x => x.trim()).filter(Boolean);
const YEREL = JSON.parse(readFileSync("sorular/liste.json", "utf8")).flatMap(d => JSON.parse(readFileSync("sorular/" + d, "utf8")).map(q => q.id)).filter(id => /^AKE-MAT-200-TYT-\d{3}$/.test(id));
const T = await kur(); await T.hazirla();
const tk = await T.giris("mig0005-tohum@ornek.com"); await T.api("web-calisma", { cookie: tk.cookie, govde: {} });
tohumla(T.DB, 20, { onek: "ok", s: "mat", konular: ["A"] });
const DB = T.DB.db, kol = () => DB.prepare("SELECT name FROM pragma_table_info('soru_oturum')").all().map(r => r.name);
const ozet = k => createHash("sha256").update(JSON.stringify([
  DB.prepare("SELECT id,kid,mod,durum,olusturma,sona_erme,bitis,adet,kota_tur,kota_verilen,istek,filtre FROM soru_oturum WHERE kid=? ORDER BY id").all(k),
  DB.prepare("SELECT * FROM soru_oturum_soru WHERE oturum IN (SELECT id FROM soru_oturum WHERE kid=?) ORDER BY oturum,sira").all(k)])).digest("hex");
const web = (k, c, s) => T.api("web-calisma", { cookie: k.cookie, govde: { calisma: c, sorular: s } });
const ok = n => Array.from({ length: n }, (_, i) => `ok-${i}`);

test("M1) ÖNCE (0005 yok): sunucu soruları çalışır, yerel onaylanmaz (güvenli kapalı)", async () => {
  assert.ok(!kol().includes("govde_imza") && !kol().includes("yerel_idler"));
  const k = await T.giris("mig0005-a@ornek.com"), r = await web(k, "mig-onc-000001-aaaa", [...YEREL.slice(0, 5), ...ok(5)]);
  assert.equal(r.s, 200); assert.deepEqual(r.j.sunucuIdler, ok(5)); assert.deepEqual(r.j.yerelIdler, []);
  globalThis.__k = k; globalThis.__ozetOnce = ozet(k.kid);
});
test("M2) UYGULAMA: yalnız iki sütun eklenir; eski satırlar bayt bayt aynı; eski kayıt tekrarı aynı sunucu kimliklerini verir, yerel GENİŞLEMEZ", async () => {
  const once = kol(); for (const q of MIG) DB.exec(q);
  assert.deepEqual(kol().filter(x => !once.includes(x)).sort(), ["govde_imza", "yerel_idler"]);
  assert.equal(ozet(globalThis.__k.kid), globalThis.__ozetOnce, "mevcut satırlar değişti");
  const r = await web(globalThis.__k, "mig-onc-000001-aaaa", [...YEREL.slice(0, 5), ...ok(5)]);
  assert.equal(r.s, 200); assert.equal(r.j.tekrar, true); assert.deepEqual(r.j.sunucuIdler, ok(5)); assert.deepEqual(r.j.yerelIdler, []);
  assert.equal(ozet(globalThis.__k.kid), globalThis.__ozetOnce);
  assert.equal(DB.prepare("SELECT govde_imza g, yerel_idler y FROM soru_oturum WHERE kid=?").get(globalThis.__k.kid).g, null);   // eski kayıt NULL kalır
});
test("M3) UYGULAMA SONRASI: yeni yerel istek onaylanır; imza + yerel kimlikler kayıtta; 409 çalışır", async () => {
  const k = await T.giris("mig0005-b@ornek.com"), l = [...YEREL.slice(10, 15), ...ok(5)];
  const r = await web(k, "mig-son-000002-bbbb", l); assert.equal(r.s, 200); assert.deepEqual(r.j.yerelIdler, YEREL.slice(10, 15));
  assert.equal((await web(k, "mig-son-000002-bbbb", [...l].reverse())).s, 409);
  globalThis.__k2 = k; globalThis.__ozet2 = ozet(k.kid);
});
test("M4) GERİ DÖNÜŞ: DROP COLUMN çalışır, satırlar (imza/yerel_idler hariç) korunur; kod güvenli kapalıya döner, 500 vermez", async () => {
  for (const q of GERI) DB.exec(q);
  assert.ok(!kol().includes("govde_imza") && !kol().includes("yerel_idler"));
  assert.equal(ozet(globalThis.__k2.kid), globalThis.__ozet2, "geri dönüş satırları bozdu");
  const r = await web(globalThis.__k2, "mig-son-000002-bbbb", [...YEREL.slice(10, 15), ...ok(5)]);
  assert.equal(r.s, 200); assert.equal(r.j.tekrar, true); assert.deepEqual(r.j.sunucuIdler, ok(5)); assert.deepEqual(r.j.yerelIdler, []);
  const yeni = await web(await T.giris("mig0005-c@ornek.com"), "mig-gri-000003-cccc", YEREL.slice(20, 25)); assert.equal(yeni.s, 422);
});
test("M5) yeniden uygulama (geri dönüşten sonra) sorunsuz; ikinci uygulama 'duplicate column' ile zararsız reddedilir", () => {
  for (const q of MIG) DB.exec(q); assert.ok(kol().includes("govde_imza"));
  assert.throws(() => DB.exec(MIG[0]), /duplicate column/i);
});
