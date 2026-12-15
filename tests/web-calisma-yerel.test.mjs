// web-calisma · YALNIZ-WEB SORULAR (180 kimlik): hak AYNI çalışma kaydında, çalışma kimliğiyle bir kez ayrılır · GERÇEK sunucu kodu + node:sqlite.
// Karar A (ürün): #80'in "uygun olmayan kimlik hak ayırmaz" düzeltmesi KORUNUR; sunucu bankasında satırı olmayan ama YAYIMLANAN kaynaklarda (sorular/liste.json − fabrika/karantina.json)
// bulunan kimlikler "yerel" sayılır: hak ayrılır, çözümü yalnız bu cihazda yapılır, cevabı sunucuya yazılmaz.
// Sözleşme: sunucu istemcinin bir "yerel sayısına" GÜVENMEZ; kimlikleri kendi listesiyle sınıflar (sunucu / yerel / reddedilen).
// Çalıştırma: node --test tests/web-calisma-yerel.test.mjs
import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { kur, tohumla, sizintiBul } from "./yardim/soru-v2.mjs";
import { kotaKimligiEposta } from "../lib/kota.js";

const oku = y => readFileSync(new URL("../" + y, import.meta.url), "utf8");
const liste = JSON.parse(oku("sorular/liste.json"));
const yayim = liste.flatMap(d => JSON.parse(oku("sorular/" + d))).map(q => q.id);
const KAR = JSON.parse(oku("fabrika/karantina.json"))["ake-mat-200"].idler;
const KARS = new Set(KAR);
const YEREL_TUM = yayim.filter(id => !KARS.has(id) && /^AKE-MAT-200-TYT-\d{3}$/.test(id));   // yalnız-web 180 kimlik

const T = await kur(), { giris, api, DB } = T;
await T.hazirla();
{ const tohum = await giris("yerel-tohum@ornek.com"); await api("web-calisma", { cookie: tohum.cookie, govde: {} }); }   // lazy şemayı oluşturur
for (const q of readFileSync(new URL("../migrations/0005_web_calisma_imza.sql", import.meta.url), "utf8").split("\n").filter(l => /^ALTER/.test(l))) DB.db.exec(q);   // migration 0005 (taslak) uygulanmış D1
tohumla(DB, 60, { onek: "ok", s: "mat", konular: ["A", "B", "C"] });   // sunucu bankasında uygun
tohumla(DB, 5, { onek: "tas", s: "mat", durum: "taslak" });
tohumla(DB, 2, { onek: "gx", s: "mat", durum: "geri_cekildi" });
DB.db.exec("UPDATE soru SET id = 'AKE-MAT-200-TYT-150' WHERE id = 'gx-0'");   // yayımlanan kimlik ama sunucuda GERİ ÇEKİLMİŞ satırı var → yerel sayılmaz
DB.db.exec("UPDATE soru SET id = 'AKE-MAT-200-TYT-151' WHERE id = 'gx-1'");
let e = 0;
const yeni = async () => giris(`yerel${++e}@ornek.com`);
const cid = () => "yerel-calisma-" + String(++e).padStart(6, "0") + "-xxxx";
const kayit = (k, sorular, ek = {}) => api("web-calisma", { cookie: k.cookie, govde: { calisma: ek.calisma || cid(), sorular, ...Object.fromEntries(Object.entries(ek).filter(([a]) => a !== "calisma")) } });
const kullanim = async (k, tur = "soru") => {
  const eposta = DB.db.prepare("SELECT eposta FROM kullanici WHERE id = ?").get(k.kid).eposta, kimlik = await kotaKimligiEposta(T.env, eposta);
  const r = DB.db.prepare("SELECT adet FROM ucretsiz_kimlik WHERE kimlik = ? AND tur = ? ORDER BY donem DESC LIMIT 1").get(kimlik, tur);
  return r ? r.adet : 0;
};
const oturumSay = k => DB.db.prepare("SELECT COUNT(*) n FROM soru_oturum WHERE kid = ?").get(k.kid).n;
const satirSay = k => DB.db.prepare("SELECT COUNT(*) n FROM soru_oturum_soru WHERE oturum IN (SELECT id FROM soru_oturum WHERE kid = ?)").get(k.kid).n;
const ok = n => Array.from({ length: n }, (_, i) => `ok-${i}`);
const yr = (n, bas = 0) => YEREL_TUM.slice(bas, bas + n);

test("Y0) kaynak: 180 yalnız-web kimlik yayımlanan dosyalardan türüyor, karantinadaki 20 kimlik bunların içinde değil", () => {
  assert.equal(YEREL_TUM.length, 180);
  assert.equal(KAR.length, 20);
  for (const id of KAR) assert.ok(!YEREL_TUM.includes(id), id);
});

test("Y1) ücretsiz: 20 yalnız-web soru → hak 20, çalışma kaydı 1, sunucu satırı 0, yanıt yerel kimlikleri ayrı verir", async () => {
  const k = await yeni(), ids = yr(20), r = await kayit(k, ids);
  assert.equal(r.s, 200, JSON.stringify(r.j));
  assert.equal(r.j.verildi, 20); assert.equal(r.j.tekrar, false);
  assert.deepEqual(r.j.yerelIdler, ids); assert.deepEqual(r.j.sunucuIdler, []); assert.deepEqual(r.j.izinliIdler, []);
  assert.equal(r.j.yerel, 20); assert.equal(r.j.izinli, 0); assert.equal(r.j.elenen, 0);
  assert.equal(await kullanim(k), 20); assert.equal(oturumSay(k), 1); assert.equal(satirSay(k), 0);
});

test("Y2) 10 yalnız-web + 10 sunucu: hak 20; sunucu ve yerel kimlikler AYRI listelerde, istemci sırası korunur", async () => {
  const k = await yeni(), karisik = [];
  for (let i = 0; i < 10; i++) karisik.push(yr(10)[i], ok(10)[i]);
  const r = await kayit(k, karisik);
  assert.equal(r.s, 200); assert.equal(r.j.verildi, 20);
  assert.deepEqual(r.j.sunucuIdler, ok(10)); assert.deepEqual(r.j.yerelIdler, yr(10)); assert.deepEqual(r.j.izinliIdler, ok(10));
  assert.equal(r.j.izinli, 10); assert.equal(r.j.yerel, 10);
  assert.equal(await kullanim(k), 20); assert.equal(satirSay(k), 10);
});

test("Y3) 3/5/10 yalnız-web: hak tam o kadar", async () => {
  for (const n of [3, 5, 10]) {
    const k = await yeni(), r = await kayit(k, yr(n));
    assert.equal(r.s, 200, JSON.stringify(r.j)); assert.equal(r.j.verildi, n); assert.equal(r.j.yerel, n); assert.equal(await kullanim(k), n);
  }
});

test("Y4) son 5 hak: 5 soruya kadar, istemci sırasındaki İLK 5 izinli soru (yerel+sunucu birlikte sayılır)", async () => {
  const k = await yeni(); assert.equal((await T.hesapKota(k.cookie, "soru", 15)).s, 200);   // kalan 5
  const karisik = [yr(1)[0], ok(1)[0], yr(2)[1], ok(2)[1], yr(3)[2], ok(3)[2], yr(4)[3], ok(4)[3]];
  const r = await kayit(k, karisik);
  assert.equal(r.s, 200, JSON.stringify(r.j)); assert.equal(r.j.verildi, 5);
  assert.deepEqual([...r.j.yerelIdler, ...r.j.sunucuIdler].length, 5);
  assert.deepEqual(r.j.yerelIdler, [yr(1)[0], yr(2)[1], yr(3)[2]]); assert.deepEqual(r.j.sunucuIdler, [ok(1)[0], ok(2)[1]]);
  assert.equal(r.j.elenen, 3); assert.equal(await kullanim(k), 20);
  const k2 = await yeni(); await T.hesapKota(k2.cookie, "soru", 18);   // kalan 2: yalnız-web 6 soru → 2
  const r2 = await kayit(k2, yr(6)); assert.equal(r2.j.verildi, 2); assert.equal(r2.j.yerelIdler.length, 2); assert.equal(await kullanim(k2), 20);
});

test("Y5) hak bitmişse: yalnız-web için de 402, kayıt yok", async () => {
  const k = await yeni(); await T.hesapKota(k.cookie, "soru", 20);
  const r = await kayit(k, yr(5));
  assert.equal(r.s, 402); assert.equal(oturumSay(k), 0); assert.equal(await kullanim(k), 20);
});

test("Y6) deneme: yalnız-web sorulu deneme 1 deneme hakkı ayırır (soru hakkına dokunmaz); aynı çalışma tekrarında yeni hak yok", async () => {
  const k = await yeni(), c = cid();
  const r = await kayit(k, [...yr(20), ...ok(5)], { mod: "exam", calisma: c });
  assert.equal(r.s, 200, JSON.stringify(r.j)); assert.equal(r.j.verildi, 1);
  assert.equal(r.j.yerel, 20); assert.equal(r.j.izinli, 5);
  assert.equal(await kullanim(k, "deneme"), 1); assert.equal(await kullanim(k, "soru"), 0);
  const r2 = await kayit(k, [...yr(20), ...ok(5)], { mod: "exam", calisma: c });
  assert.equal(r2.s, 200); assert.equal(r2.j.tekrar, true); assert.equal(await kullanim(k, "deneme"), 1);
});

test("Y7) AYNI çalışma kimliğiyle tekrar: ikinci ücretlendirme yok, aynı listeler", async () => {
  const k = await yeni(), c = cid(), govde = [...yr(10), ...ok(10)];
  const a = await kayit(k, govde, { calisma: c }), b = await kayit(k, govde, { calisma: c });
  assert.equal(a.s, 200); assert.equal(b.s, 200); assert.equal(b.j.tekrar, true);
  assert.equal(await kullanim(k), 20, "ikinci istek yeniden ücretlendirildi");
  assert.deepEqual(b.j.yerelIdler, a.j.yerelIdler); assert.deepEqual(b.j.sunucuIdler, a.j.sunucuIdler); assert.equal(b.j.verildi, a.j.verildi);
  assert.equal(oturumSay(k), 1); assert.equal(satirSay(k), 10);
});

test("Y8) DEĞİŞMİŞ gövdeyle tekrar: 409 calisma_degisti; hak ve kayıt hiç değişmez (ayrıntı: web-calisma-kimlik-sabit.test.mjs)", async () => {
  const k = await yeni(), c = cid();
  const a = await kayit(k, [...yr(10), ...ok(10)], { calisma: c });
  const b = await kayit(k, [...yr(60), ...ok(40), ...KAR], { calisma: c });
  assert.equal(b.s, 409, JSON.stringify(b.j)); assert.equal(b.j.error, "calisma_degisti");
  assert.equal(await kullanim(k), 20); assert.equal(satirSay(k), 10); assert.equal(oturumSay(k), 1);
  const ayni = await kayit(k, [...yr(10), ...ok(10)], { calisma: c });
  assert.equal(ayni.s, 200); assert.deepEqual(ayni.j.sunucuIdler, a.j.sunucuIdler); assert.deepEqual(ayni.j.yerelIdler, a.j.yerelIdler);
});

test("Y9) FARKLI hesap: kayıtlar ve haklar ayrı; başkasının çalışma kimliğiyle cevap yazılamaz", async () => {
  const a = await yeni(), b = await yeni(), c = cid();
  const ra = await kayit(a, [...yr(5), ...ok(5)], { calisma: c }), rb = await kayit(b, yr(7), { calisma: c });
  assert.equal(ra.j.verildi, 10); assert.equal(rb.j.verildi, 7);
  assert.equal(await kullanim(a), 10); assert.equal(await kullanim(b), 7);
  assert.equal(rb.j.tekrar, false);
  const w = await api("web-cevap", { cookie: b.cookie, govde: { calisma: c, cevaplar: [{ soru: ok(1)[0], secim: 1 }] } });
  assert.equal(w.j.izinsizSoru && w.j.izinsizSoru.length, 1, "B'nin kaydında sunucu satırı olmayan soru kabul edildi: " + JSON.stringify(w.j));   // B'de sunucu satırı yok
});

test("Y10) EŞZAMANLI aynı çalışma: tek ücretlendirme, tek kayıt", async () => {
  const k = await yeni(), c = cid(), govde = [...yr(10), ...ok(10)];
  const rs = await Promise.all(Array.from({ length: 6 }, () => kayit(k, govde, { calisma: c })));
  assert.ok(rs.every(r => r.s === 200), JSON.stringify(rs.map(r => r.s)));
  assert.equal(rs.filter(r => r.j.tekrar === false).length, 1);
  assert.equal(await kullanim(k), 20); assert.equal(oturumSay(k), 1); assert.equal(satirSay(k), 10);
});

test("Y11) EŞZAMANLI farklı çalışmalar: günlük sınır aşılmaz, yarım kayıt kalmaz", async () => {
  const k = await yeni();
  const rs = await Promise.all(Array.from({ length: 6 }, (_, i) => kayit(k, [...yr(4, i * 4), ...ok(4)])));   // her biri 8 soru; 20 hak
  const dur = rs.map(r => r.s), verilen = rs.filter(r => r.s === 200).reduce((t, r) => t + r.j.verildi, 0);
  assert.ok(dur.every(s => s === 200 || s === 402), JSON.stringify(dur));
  assert.equal(await kullanim(k), verilen); assert.ok(verilen <= 20 && verilen >= 16, "verilen " + verilen);
  const kayitlar = DB.db.prepare("SELECT id, kota_verilen, adet FROM soru_oturum WHERE kid = ?").all(k.kid);
  assert.equal(kayitlar.reduce((t, o) => t + o.kota_verilen, 0), verilen, "kayıtlardaki hak toplamı sayaçtan farklı");
  for (const o of kayitlar) assert.ok(o.adet >= 0 && o.adet >= DB.db.prepare("SELECT COUNT(*) n FROM soru_oturum_soru WHERE oturum = ?").get(o.id).n);
});

test("Y12) reddedilenler: karantinadaki 20 kimlik, geçersiz kimlik, sunucuda geri çekilmiş/taslak satırı olan yayımlanmış kimlik → hak AYIRMAZ", async () => {
  const k = await yeni();
  const sadece = await kayit(k, [...KAR, "bilinmeyen-1", "x".repeat(100), "AKE-MAT-200-TYT-150", "AKE-MAT-200-TYT-151", ...Array.from({ length: 3 }, (_, i) => `tas-${i}`)]);
  assert.equal(sadece.s, 422, JSON.stringify(sadece.j)); assert.equal(sadece.j.error, "uygun_soru_yok");
  assert.equal(await kullanim(k), 0); assert.equal(oturumSay(k), 0);
  const k2 = await yeni(), r = await kayit(k2, [...KAR, ...yr(5), "bilinmeyen-1", "AKE-MAT-200-TYT-150"]);
  assert.equal(r.s, 200); assert.equal(r.j.verildi, 5); assert.equal(r.j.yerel, 5); assert.equal(r.j.elenen, KAR.length + 2);
  for (const id of [...KAR, "bilinmeyen-1", "AKE-MAT-200-TYT-150"]) assert.ok(!r.j.yerelIdler.includes(id) && !r.j.sunucuIdler.includes(id), id);
  assert.equal(await kullanim(k2), 5);
});

test("Y13) sunucu istemcinin 'yerel' alanına GÜVENMEZ: bilinmeyen alan reddedilir, sayı kimliklerden türer", async () => {
  const k = await yeni(), c = cid();
  const kotu = await api("web-calisma", { cookie: k.cookie, govde: { calisma: c, sorular: yr(3), yerel: 500 } });
  assert.equal(kotu.s, 400); assert.equal(await kullanim(k), 0);
  const kotu2 = await api("web-calisma", { cookie: k.cookie, govde: { calisma: c, sorular: yr(3), yerelIdler: yr(50) } });
  assert.equal(kotu2.s, 400); assert.equal(oturumSay(k), 0);
  // yinelenen kimlikler tek sayılır
  const r = await kayit(k, [...yr(3), ...yr(3), ...yr(3)]);
  assert.equal(r.j.verildi, 3); assert.equal(await kullanim(k), 3);
});

test("Y14) Premium: hak düşmez; yalnız-web için kayıt AÇILMAZ ama yerel kimlikler bildirilir; karışıkta kayıt yalnız sunucu satırları", async () => {
  const k = await yeni(); T.premiumYap(k.kid);
  const a = await kayit(k, yr(20));
  assert.equal(a.s, 200, JSON.stringify(a.j)); assert.deepEqual(a.j.yerelIdler, yr(20)); assert.deepEqual(a.j.sunucuIdler, []);
  assert.equal(oturumSay(k), 0); assert.equal(await kullanim(k), 0);
  const b = await kayit(k, [...yr(10), ...ok(10)]);
  assert.equal(b.s, 200); assert.equal(b.j.yerel, 10); assert.deepEqual(b.j.sunucuIdler, ok(10)); assert.equal(satirSay(k), 10); assert.equal(await kullanim(k), 0);
  const c = await kayit(k, [...KAR, "yok-1"]);
  assert.equal(c.s, 422);
});

test("Y15) sonuç: soru metni, şık, cevap anahtarı, çözüm yanıtta YOK (yalnız kimlik)", async () => {
  const k = await yeni(), r = await kayit(k, [...yr(5), ...ok(5)]);
  assert.deepEqual(sizintiBul(r.j), []);
  const s = JSON.stringify(r.j);
  assert.ok(!/COZUM-|secenek-|Soru metni/.test(s), "içerik sızdı");
  for (const a of ["q", "o", "x", "govde"]) assert.ok(!(a in r.j));
});

test("Y16) çalışma kaydı hak toplamı: kota_verilen = verildi; adet = sunucu satırı + yerel (yerel yalnız sayıdır, satır yazılmaz)", async () => {
  const k = await yeni(), r = await kayit(k, [...yr(7), ...ok(5)]);
  const o = DB.db.prepare("SELECT kota_verilen, adet, durum, filtre FROM soru_oturum WHERE kid = ?").get(k.kid);
  assert.equal(o.kota_verilen, 12); assert.equal(o.adet, 12); assert.equal(o.durum, "bitti"); assert.equal(o.filtre, "web");
  assert.equal(r.j.verildi, 12); assert.equal(satirSay(k), 5);
});

test("Y17) yayımlanan kaynaklardan türetilen sunucu listesi, kaynak dosyalarla birebir (lib/yerel-idler.js)", async () => {
  const m = await import("../lib/yerel-idler.js");
  assert.deepEqual([...m.YEREL_IDLER].sort(), [...new Set(yayim.filter(id => !KARS.has(id)))].sort());
  assert.equal(m.WEB_KARANTINA, undefined, "lib/ içinde ikinci bir karantina listesi tutulmaz");
  for (const id of KAR) assert.ok(!m.YEREL_IDLER.includes(id));
  const metin = readFileSync(new URL("../lib/yerel-idler.js", import.meta.url), "utf8");
  assert.ok(!/\bq\s*:|\bx\s*:|"a"\s*:/.test(metin), "dosyada soru içeriği olmamalı: yalnız kimlik");
});
