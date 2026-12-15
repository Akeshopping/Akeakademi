// web-calisma · ÇALIŞMA KİMLİĞİNİN ANLAMI SABİT: aynı hesap + aynı çalışma kimliği = TEK, değişmez istek.
// Sözleşme: ikinci istek ilkiyle (mod, SIRALI soru listesi, basla) birebir aynıysa onaylanan kimlikler AYNEN döner; herhangi biri farklıysa 409 `calisma_degisti`.
// Hak, çalışma kaydı, sunucu satırları ve açılan soru kümesi hiçbir koşulda değişmez. İlk isteği saklayan şema: migrations/0005_web_calisma_imza.sql (taslak).
// Sütunlar YOKKEN kod güvenli kapalıdır: yerel (yalnız-web) kimlikler onaylanmaz.
// Çalıştırma: node --test tests/web-calisma-kimlik-sabit.test.mjs
import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { kur, tohumla } from "./yardim/soru-v2.mjs";
import { kotaKimligiEposta } from "../lib/kota.js";

const oku = y => readFileSync(new URL("../" + y, import.meta.url), "utf8");
const KAR = JSON.parse(oku("fabrika/karantina.json"))["ake-mat-200"].idler;
const YEREL = JSON.parse(oku("sorular/liste.json")).flatMap(d => JSON.parse(oku("sorular/" + d)).map(q => q.id)).filter(id => /^AKE-MAT-200-TYT-\d{3}$/.test(id));
const MIG = oku("migrations/0005_web_calisma_imza.sql").split("\n").filter(l => /^ALTER/.test(l));

async function kurTam() {
  const T = await kur(); await T.hazirla();
  const tohum = await T.giris("kmlk-tohum@ornek.com"); await T.api("web-calisma", { cookie: tohum.cookie, govde: {} });   // tabloları (lazy şema) oluşturur
  for (const q of MIG) T.DB.db.exec(q);
  tohumla(T.DB, 40, { onek: "ok", s: "mat", konular: ["A", "B"] });
  return T;
}
const GERI = ["ALTER TABLE soru_oturum DROP COLUMN yerel_idler", "ALTER TABLE soru_oturum DROP COLUMN govde_imza"];
const T = await kurTam(), { giris, api, DB } = T;
let e = 0;
const yeni = async (premium) => { const k = await giris(`kmlk${++e}@ornek.com`); if (premium) T.premiumYap(k.kid); return k; };
const cid = () => "kimlik-sabit-" + String(++e).padStart(6, "0") + "-x";
const kayit = (k, calisma, sorular, ek = {}, t = T) => t.api("web-calisma", { cookie: k.cookie, govde: { calisma, sorular, ...ek } });
const ok = n => Array.from({ length: n }, (_, i) => `ok-${i}`);
const yr = (n, bas = 0) => YEREL.slice(bas, bas + n);
const kullanim = async (k, tur = "soru", t = T) => {
  const ep = t.DB.db.prepare("SELECT eposta FROM kullanici WHERE id = ?").get(k.kid).eposta, kimlik = await kotaKimligiEposta(t.env, ep);
  const r = t.DB.db.prepare("SELECT adet FROM ucretsiz_kimlik WHERE kimlik = ? AND tur = ? ORDER BY donem DESC LIMIT 1").get(kimlik, tur);
  return r ? r.adet : 0;
};
/* kayıt anlık görüntüsü: hak sayacı + çalışma kaydı + sunucu satırları (hiçbiri değişmemeli) */
const foto = async (k, t = T) => JSON.stringify({
  soru: await kullanim(k, "soru", t), deneme: await kullanim(k, "deneme", t),
  oturum: t.DB.db.prepare("SELECT * FROM soru_oturum WHERE kid = ? ORDER BY id").all(k.kid),
  satir: t.DB.db.prepare("SELECT * FROM soru_oturum_soru WHERE oturum IN (SELECT id FROM soru_oturum WHERE kid = ?) ORDER BY oturum, sira").all(k.kid),
});
const kume = j => JSON.stringify({ s: j.sunucuIdler, y: j.yerelIdler, i: j.izinliIdler, v: j.verildi, el: j.elenen, iz: j.izinli, yr: j.yerel });
const reddedildi = (r, neden = "calisma_degisti") => { assert.equal(r.s, 409, JSON.stringify(r.j)); assert.equal(r.j.error, neden); };

test("K1) 20 yerel: aynı çalışma kimliği + farklı SIRA → 409; hak ve kayıt değişmez; birebir aynı istek aynı kümeyi aynen döndürür", async () => {
  const k = await yeni(), c = cid(), liste = yr(20), a = await kayit(k, c, liste);
  assert.equal(a.s, 200, JSON.stringify(a.j)); const once = await foto(k);
  reddedildi(await kayit(k, c, [...liste].reverse()));
  reddedildi(await kayit(k, c, [liste[1], liste[0], ...liste.slice(2)]));      // yalnız iki kimliğin yeri değişti
  reddedildi(await kayit(k, c, liste.slice(0, 19)));                           // eksik
  reddedildi(await kayit(k, c, [...liste, ...yr(5, 20)]));                     // fazla
  reddedildi(await kayit(k, c, [...liste.slice(0, 19), yr(1, 50)[0]]));        // bir kimlik değişik
  assert.equal(await foto(k), once, "reddedilen istekler durumu değiştirdi");
  const b = await kayit(k, c, liste);
  assert.equal(b.s, 200); assert.equal(b.j.tekrar, true); assert.equal(kume(b.j), kume(a.j).replace('"v":20', '"v":20')); assert.deepEqual(b.j.yerelIdler, liste);
  assert.equal(await foto(k), once);
});

test("K2) 10 yerel + 10 sunucu: farklı sıra/mod/basla → 409; aynı istek aynı sunucu ve yerel kimlikleri AYNEN (sırasıyla) verir", async () => {
  const k = await yeni(), c = cid(), karisik = []; for (let i = 0; i < 10; i++) karisik.push(yr(10)[i], ok(10)[i]);
  const a = await kayit(k, c, karisik, { basla: Date.now() - 60000 }); assert.equal(a.s, 200, JSON.stringify(a.j));
  const once = await foto(k);
  reddedildi(await kayit(k, c, [...karisik].reverse(), { basla: a.j && undefined }));          // basla da farklı (yok) + sıra farklı
  reddedildi(await kayit(k, c, karisik));                                                       // basla YOK (ilk istekte vardı)
  reddedildi(await kayit(k, c, karisik, { basla: Date.now() - 120000 }));                       // farklı basla
  reddedildi(await kayit(k, c, karisik, { basla: Date.now() - 60000, mod: "exam" }));           // farklı mod
  reddedildi(await kayit(k, c, [...yr(10), ...ok(10)], { basla: Date.now() - 60000 }));         // aynı kümeler, farklı sıra
  assert.equal(await foto(k), once);
});

test("K3) basla ve mod ilk istekte ne ise o: basla'sız ilk istek, basla'lı ikinci istek 409; 'practice' açık/örtük aynı sayılır", async () => {
  const k = await yeni(), c = cid(), l = [...yr(5), ...ok(5)];
  const a = await kayit(k, c, l); assert.equal(a.s, 200);
  reddedildi(await kayit(k, c, l, { basla: Date.now() - 1000 }));
  const b = await kayit(k, c, l, { mod: "practice" });                                           // örtük practice ≡ açık practice
  assert.equal(b.s, 200); assert.equal(b.j.tekrar, true); assert.equal(kume(b.j), kume(a.j).replace('"tekrar":false', ''));
  const c2 = cid(), d = await kayit(k, c2, l, { mod: "exam" }); assert.equal(d.s, 200);
  reddedildi(await kayit(k, c2, l));                                                              // exam → practice
});

test("K4) YANIT KAYBI: aynı istek tekrarlanınca (istemci yanıtı almadı) aynı küme, ikinci hak yok; farklı gövdeyle tekrar 409 ve hak sabit", async () => {
  const k = await yeni(), c = cid(), l = [...yr(10, 30), ...ok(10)];
  await kayit(k, c, l);                                   // "yanıt kayboldu": sonucu atıyoruz
  const once = await foto(k);
  const r = await kayit(k, c, l);
  assert.equal(r.s, 200); assert.equal(r.j.tekrar, true); assert.equal(await foto(k), once);
  assert.equal(r.j.yerelIdler.length, 10); assert.equal(r.j.sunucuIdler.length, 10);
  reddedildi(await kayit(k, c, [...l].reverse())); assert.equal(await foto(k), once);
  assert.equal(await kullanim(k), 20);
});

test("K5) EŞZAMANLI aynı kimlik, aynı gövde: tek ücret; hepsi AYNI kümeyi döndürür", async () => {
  const k = await yeni(), c = cid(), l = [...yr(10, 60), ...ok(10)];
  const rs = await Promise.all(Array.from({ length: 8 }, () => kayit(k, c, l)));
  assert.ok(rs.every(r => r.s === 200), JSON.stringify(rs.map(r => r.s)));
  assert.equal(rs.filter(r => r.j.tekrar === false).length, 1);
  assert.equal(new Set(rs.map(r => kume(r.j).replace(/"tekrar":(true|false)/, ""))).size, 1);
  assert.equal(await kullanim(k), 20);
});

test("K6) EŞZAMANLI aynı kimlik, FARKLI gövdeler (sıra/mod/basla): tek kazanan; kaybedenler yalnız kazananla aynıysa 200, değilse 409; hak ve küme kazananınki", async () => {
  const k = await yeni(), c = cid(), a = [...yr(10, 80), ...ok(10)], b = [...a].reverse(), d = a.slice(0, 15);
  const girdiler = [a, b, d, a, b, d, a, b], rs = await Promise.all(girdiler.map(g => kayit(k, c, g)));
  const kazananlar = rs.filter(r => r.s === 200 && r.j.tekrar === false); assert.equal(kazananlar.length, 1, JSON.stringify(rs.map(r => [r.s, r.j.tekrar])));
  const kz = girdiler[rs.indexOf(kazananlar[0])];
  rs.forEach((r, i) => {
    if (girdiler[i].join() === kz.join()) { assert.equal(r.s, 200); assert.equal(r.j.verildi, kazananlar[0].j.verildi); assert.deepEqual(r.j.yerelIdler, kazananlar[0].j.yerelIdler); assert.deepEqual(r.j.sunucuIdler, kazananlar[0].j.sunucuIdler); }
    else reddedildi(r);
  });
  assert.equal(await kullanim(k), 20);
  assert.equal(DB.db.prepare("SELECT COUNT(*) n FROM soru_oturum WHERE kid = ?").get(k.kid).n, 1);
  assert.equal(DB.db.prepare("SELECT COUNT(*) n FROM soru_oturum_soru WHERE oturum IN (SELECT id FROM soru_oturum WHERE kid = ?)").get(k.kid).n, kazananlar[0].j.sunucuIdler.length);
});

test("K7) farklı HESAP aynı çalışma kimliği, farklı gövde: karışmaz (409 yok; ayrı kayıt, ayrı hak)", async () => {
  const x = await yeni(), y = await yeni(), c = cid();
  assert.equal((await kayit(x, c, yr(5))).s, 200);
  const r = await kayit(y, c, yr(8, 100)); assert.equal(r.s, 200); assert.equal(r.j.tekrar, false); assert.equal(r.j.yerelIdler.length, 8);
  assert.equal(await kullanim(x), 5); assert.equal(await kullanim(y), 8);
});

test("K8) Premium karışık kayıt da sabit: değişmiş gövde 409; yalnız-yerel Premium istek kayıtsız (hak yok) ve kimlik anlamı taşımaz", async () => {
  const k = await yeni(true), c = cid(), l = [...yr(4, 120), ...ok(4)];
  const a = await kayit(k, c, l); assert.equal(a.s, 200); const once = await foto(k);
  reddedildi(await kayit(k, c, [...l].reverse())); assert.equal(await foto(k), once);
  const y1 = await kayit(k, cid(), yr(6, 130)); assert.equal(y1.s, 200); assert.equal(y1.j.yerelIdler.length, 6);
  assert.equal(DB.db.prepare("SELECT COUNT(*) n FROM soru_oturum WHERE kid = ? AND filtre = 'web'").get(k.kid).n, 1);
});

test("K9) kayıtlı onay: yerel kimlikler kayıtta (yerel_idler) saklanır, imza yalnız özet (soru metni yok)", async () => {
  const k = await yeni(), c = cid(), l = [...yr(6, 140), ...ok(2)];
  await kayit(k, c, l);
  const o = DB.db.prepare("SELECT govde_imza, yerel_idler FROM soru_oturum WHERE kid = ?").get(k.kid);
  assert.match(o.govde_imza, /^[0-9a-f]{64}$/); assert.deepEqual(JSON.parse(o.yerel_idler), yr(6, 140));
  assert.ok(!/COZUM-|secenek-|Soru metni/.test(o.govde_imza + o.yerel_idler));
});

test("K10) ESKİ kayıt (imza yok, migration öncesi): tekrar yalnız kayıttaki sunucu satırlarını döndürür; yerel genişlemez; hiçbir şey değişmez", async () => {
  const k = await yeni(), c = cid(), l = ok(6), a = await kayit(k, c, l); assert.equal(a.s, 200);
  DB.db.prepare("UPDATE soru_oturum SET govde_imza = NULL, yerel_idler = NULL WHERE kid = ?").run(k.kid);   // migration öncesi oluşmuş kayıt
  const once = await foto(k);
  const r = await kayit(k, c, [...ok(6), ...yr(30)]);
  assert.equal(r.s, 200); assert.equal(r.j.tekrar, true); assert.deepEqual(r.j.sunucuIdler, ok(6)); assert.deepEqual(r.j.yerelIdler, []);
  assert.equal(await foto(k), once);
});

test("K11) SÜTUNLAR YOK (migration uygulanmamış ya da geri alınmış D1): güvenli kapalı — yerel kimlikler onaylanmaz, hak ayrılmaz; sunucu soruları #80 gibi çalışır", async () => {
  for (const q of GERI) DB.db.exec(q);
  try {
    const k = await yeni();
    const hepsi = await kayit(k, cid(), yr(20));
    assert.equal(hepsi.s, 422, JSON.stringify(hepsi.j)); assert.equal(await kullanim(k), 0);
    const c = cid(), kar = await kayit(k, c, [...yr(10), ...ok(10)]);
    assert.equal(kar.s, 200); assert.deepEqual(kar.j.yerelIdler, []); assert.deepEqual(kar.j.sunucuIdler, ok(10)); assert.equal(kar.j.verildi, 10); assert.equal(await kullanim(k), 10);
    const yine = await kayit(k, c, [...yr(10), ...ok(10)]); assert.equal(yine.j.tekrar, true); assert.equal(await kullanim(k), 10);
  } finally { for (const q of MIG) DB.db.exec(q); }
});

test("K12) migration dosyası: iki boş sütun ekler, başka hiçbir şeye dokunmaz, tekrar çalıştırılırsa 'duplicate column' verir; geri alma çalışır", async () => {
  const ad = () => DB.db.prepare("SELECT name FROM pragma_table_info('soru_oturum')").all().map(r => r.name);
  const sutunlu = ad(); for (const q of GERI) DB.db.exec(q); const sutunsuz = ad();
  assert.deepEqual(sutunlu.filter(x => !sutunsuz.includes(x)).sort(), ["govde_imza", "yerel_idler"]);
  for (const q of MIG) DB.db.exec(q); assert.deepEqual(ad(), sutunlu);
  assert.throws(() => DB.db.exec(MIG[0]), /duplicate column/i);
  assert.ok(!/DROP TABLE|DELETE FROM|UPDATE |INSERT /i.test(MIG.join(" ")));
});
