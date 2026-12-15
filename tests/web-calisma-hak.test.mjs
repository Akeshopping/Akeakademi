// web-calisma HAK GÜVENLİĞİ: uygun olmayan kimlikler hak AYIRMAMALI · GERÇEK sunucu kodu + node:sqlite.
// Bulgu: webCalisma hakkı `sirali.length` (istemcinin gönderdiği ham kimlik sayısı) üzerinden ayırıyor, uygunluğu (UYGUN) hak ayrıldıktan sonra denetliyor.
// Sözleşme (düzeltme): uygunluk hak ayrılmadan ÖNCE hesaplanır; hak = uygun kimlik sayısı (kalanla sınırlı); hiç uygun yoksa hak ayrılmaz ve kayıt oluşmaz.
// Çalıştırma: node --test tests/web-calisma-hak.test.mjs
import test from "node:test";
import assert from "node:assert/strict";
import { kur, tohumla } from "./yardim/soru-v2.mjs";
import { kotaKimligiEposta } from "../lib/kota.js";

const T = await kur(), { giris, api, DB } = T;
await T.hazirla();
tohumla(DB, 60, { onek: "ok", s: "mat", konular: ["A", "B", "C"] });                // uygun
tohumla(DB, 5, { onek: "tas", s: "mat", durum: "taslak" });                          // taslak
tohumla(DB, 3, { onek: "kar", s: "mat", durum: "karantina" });                       // karantina
tohumla(DB, 3, { onek: "cek", s: "mat", durum: "geri_cekildi" });                    // geri çekildi
tohumla(DB, 4, { onek: "kop", s: "mat", kopya: 4 });                                 // kopya (kopya_of dolu)
tohumla(DB, 3, { onek: "gom", s: "mat" });
DB.db.exec("UPDATE soru SET govde = NULL WHERE id LIKE 'gom-%'");                    // göçü eksik: erişilemeyen
let e = 0;
const yeni = async () => giris(`hak${++e}@ornek.com`);
const kayit = (k, sorular, ek = {}) => api("web-calisma", { cookie: k.cookie, govde: { calisma: "hak-calisma-" + String(++e).padStart(6, "0") + "-xxxx", sorular, ...ek } });
const kullanim = async (k, tur = "soru") => {
  const eposta = DB.db.prepare("SELECT eposta FROM kullanici WHERE id = ?").get(k.kid).eposta, kimlik = await kotaKimligiEposta(T.env, eposta);
  const r = DB.db.prepare("SELECT adet FROM ucretsiz_kimlik WHERE kimlik = ? AND tur = ? ORDER BY donem DESC LIMIT 1").get(kimlik, tur);
  return r ? r.adet : 0;
};
const oturumSay = k => DB.db.prepare("SELECT COUNT(*) n FROM soru_oturum WHERE kid = ?").get(k.kid).n;
const idler = (onek, n) => Array.from({ length: n }, (_, i) => `${onek}-${i}`);

test("H1) normal akış: 3/5/10 uygun soru → hak tam o kadar, izinli o kadar", async () => {
  for (const n of [3, 5, 10]) {
    const k = await yeni(), r = await kayit(k, idler("ok", n));
    assert.equal(r.s, 200, JSON.stringify(r.j)); assert.equal(r.j.verildi, n); assert.equal(r.j.izinli, n); assert.equal(await kullanim(k), n);
  }
});
test("H2) 10 uygun + 10 bankada olmayan kimlik: hak 10 olmalı (şimdi 20)", async () => {
  const k = await yeni(), r = await kayit(k, [...idler("ok", 10), ...idler("yok", 10)]);
  assert.equal(r.s, 200); assert.equal(r.j.izinli, 10);
  assert.equal(r.j.verildi, 10, "uygun olmayan 10 kimlik için de hak ayrıldı: " + JSON.stringify(r.j)); assert.equal(await kullanim(k), 10);
});
test("H3) taslak, karantina, geri çekilmiş, kopya, göçü eksik kimlikler hak AYIRMAZ", async () => {
  const k = await yeni(), uygunsuz = [...idler("tas", 5), ...idler("kar", 3), ...idler("cek", 3), ...idler("kop", 4), ...idler("gom", 3)];
  const r = await kayit(k, [...idler("ok", 2), ...uygunsuz]);
  assert.equal(r.s, 200); assert.equal(r.j.izinli, 2);
  assert.equal(await kullanim(k), 2, "hak = 2 olmalıydı, yanıt: " + JSON.stringify(r.j));
});
test("H4) hiç uygun kimlik yoksa: hak ayrılmaz, kayıt açılmaz (422)", async () => {
  const k = await yeni(), r = await kayit(k, [...idler("tas", 5), ...idler("yok", 5)]);
  assert.equal(await kullanim(k), 0, "uygunsuz listeye hak ayrıldı: " + JSON.stringify(r.j)); assert.equal(oturumSay(k), 0, "boş kayıt oluştu");
  assert.equal(r.s, 422); assert.equal(r.j.error, "uygun_soru_yok");
});
test("H5) deneme (exam): uygun soru yoksa deneme hakkı harcanmaz", async () => {
  const k = await yeni(), r = await kayit(k, idler("tas", 5), { mod: "exam" });
  assert.equal(await kullanim(k, "deneme"), 0, "deneme hakkı harcandı: " + JSON.stringify(r.j)); assert.equal(r.s, 422);
});
test("H6) uygun olmayanlar listenin BAŞINDAyken kalan hak uygun sorulara gider (kesme sırası)", async () => {
  const k = await yeni(); assert.equal((await T.hesapKota(k.cookie, "soru", 15)).s, 200);   // kalan 5
  const r = await kayit(k, [...idler("yok", 10), ...idler("ok", 10)]);
  assert.equal(r.s, 200); assert.equal(r.j.izinli, 5, "kalan 5 hak uygunsuz başlıklara gitti: " + JSON.stringify(r.j)); assert.equal(await kullanim(k), 20);
});
test("H7) tekrarlı istek: aynı çalışma kimliği hakkı yeniden düşürmez", async () => {
  const k = await yeni(), cal = "tekrar-calisma-000001-xxxx", g = { calisma: cal, sorular: [...idler("ok", 4), ...idler("yok", 4)] };
  const a = await api("web-calisma", { cookie: k.cookie, govde: g }), b = await api("web-calisma", { cookie: k.cookie, govde: g });
  assert.equal(a.s, 200); assert.equal(b.s, 200); assert.equal(b.j.tekrar, true); assert.equal(await kullanim(k), 4); assert.equal(oturumSay(k), 1);
});
test("H8) eşzamanlı: 6 paralel istek (farklı çalışma, her biri 5 uygun + 5 uygunsuz) günlük 20 hakkı aşamaz; sayaç = verilen toplamı", async () => {
  const k = await yeni(), rs = await Promise.all(Array.from({ length: 6 }, () => kayit(k, [...idler("ok", 5), ...idler("yok", 5)])));
  const kullanilan = await kullanim(k), toplam = DB.db.prepare("SELECT COALESCE(SUM(kota_verilen),0) n FROM soru_oturum WHERE kid = ?").get(k.kid).n;
  assert.ok(kullanilan <= 20, "günlük hak aşıldı: " + kullanilan); assert.equal(kullanilan, toplam, "sayaç ≠ verilen hak toplamı");
  assert.ok(rs.every(r => [200, 402].includes(r.s)), JSON.stringify(rs.map(r => r.s)));
  assert.equal(DB.db.prepare("SELECT COUNT(*) n FROM soru_oturum WHERE kid = ? AND durum NOT IN ('acik','bitti','iptal')").get(k.kid).n, 0, "yarım kayıt");
  // her kayıtta hak = o kaydın izinli soru sayısı
  for (const o of DB.db.prepare("SELECT id, kota_verilen FROM soru_oturum WHERE kid = ?").all(k.kid)) assert.equal(DB.db.prepare("SELECT COUNT(*) n FROM soru_oturum_soru WHERE oturum = ?").get(o.id).n, o.kota_verilen, "hak ≠ izinli soru sayısı");
});
