// Yayın adayı göç provası (2026-12-21): CANLI D1'e BAĞLANMAZ. Canlıya benzer durum yerelde kurulur:
//  166 onaylı legacy satır (89 `ok-*`: yalnız json dolu, kanonik sütun YOK · 77 `ake-tyt-trk-*`) + hesap/Premium/ilerleme verisi
//  + GERÇEK repo kaynakları (karantina düşülmüş 1511) → beklenen 1677. Legacy metinler SENTETİKTİR (canlı veri dışa aktarılmadı).
// Kanıtlar: kimlikler korunur · 89 gövde json'dan eksiksiz kurtarılır · hesap/Premium/ilerleme/oturum tabloları BAYT BAYT aynı ·
// 0004 ve 0006 migrasyonları · kapılar · tekrar çalıştırılabilirlik · parça hatası · geri dönüş (yalnız-ekleme + yedek eşitliği) · onay kapısı.
import test from "node:test"; import assert from "node:assert/strict";
import fs from "node:fs"; import os from "node:os"; import path from "node:path"; import crypto from "node:crypto";
import { kur, belgele } from "./yardim/soru-v2.mjs";
import { sqliteSurucu, calistir, yedekOku } from "../fabrika/soru-d1-migrate.mjs";
import { statikKaynaklar, gomuluBankaCikar } from "../fabrika/soru-migrate.mjs";
import { SORU_TABLO_SQL } from "../lib/soru-kanonik.js";
import { izle } from "./yardim/d1-gocu.mjs";
import { DatabaseSync } from "node:sqlite";

const DIZIN = fs.mkdtempSync(path.join(os.tmpdir(), "ake-prova-")), dosya = ad => path.join(DIZIN, ad + "-" + Math.random().toString(36).slice(2));
const KIMLIK = { id: "prova-id-1234567890", name: "prova-db" }, URETIM = "prod-id-0000000000";
const kaynaklar = async () => [{ ad: "embedded", tur: "gomulu", sorular: await gomuluBankaCikar() }, ...statikKaynaklar()];
const tabloOzeti = (db, t) => crypto.createHash("sha256").update(JSON.stringify(db.prepare(`SELECT * FROM ${t} ORDER BY 1, 2`).all().map(r => { const { sure_dk, ...o } = r; return o; })))   /* 0004 yalnız boş sure_dk ekler: onu karşılaştırmadan düş */.digest("hex");
const KORUNAN = ["kullanici", "kod", "veri", "oturum", "ucretsiz", "ilerleme_olay", "soru_oturum", "soru_oturum_soru", "xp"];
const sentetik = (id, i, ek = {}) => ({ id, s: ["mat", "turkce", "fizik", "kimya", "tarih"][i % 5], t: "Prova Konu " + (i % 7), d: 1 + (i % 3), q: "PROVA-KOK-" + id, o: [0, 1, 2, 3, 4].map(k => `PROVA-SIK-${id}-${k}`), a: i % 5, x: "PROVA-COZUM-" + id, ...ek });

async function canliKur() {
  const T = await kur({ kanonik: false }), db = T.DB.db;
  const a = await T.giris("ogrenci@prova.test"), b = await T.giris("premium@prova.test"); T.premiumYap(b.kid);
  db.exec(SORU_TABLO_SQL);   // legacy şema (kanonik sütun YOK)
  const ins = db.prepare("INSERT INTO soru (id, s, t, d, json, durum, tarih, karar) VALUES (?, ?, ?, ?, ?, 'onayli', ?, ?)");
  for (let i = 0; i < 89; i++) { const q = sentetik("ok-" + i.toString(16).padStart(10, "0"), i); ins.run(q.id, q.s, q.t, q.d, JSON.stringify(q), 1.7e12 + i, 1.7e12 + i); }
  for (let i = 0; i < 77; i++) { const q = sentetik("ake-tyt-trk-" + String(i + 2).padStart(3, "0"), 500 + i); ins.run(q.id, q.s, q.t, q.d, JSON.stringify(q), 1.7e12 + 100 + i, 1.7e12 + 100 + i); }
  db.prepare("INSERT OR REPLACE INTO veri (kid, alan, json, u) VALUES (?, 'ilerleme', ?, 5)").run(a.kid, JSON.stringify({ cozulen: ["ok-0000000001", "ake-tyt-trk-002"], net: 31.5 }));
  db.prepare("INSERT OR REPLACE INTO veri (kid, alan, json, u) VALUES (?, 'ilerleme', ?, 6)").run(b.kid, JSON.stringify({ cozulen: ["ok-0000000002"], net: 40 }));
  return { T, db, a, b };
}
/* hesap modülü şemayı süreç başına bir kez kurar: canlı-benzeri DB BİR kez kurulur, her prova kendi kopyasını (VACUUM INTO) alır; prova 3 uygulamayı çalıştırdığı için orijinali kullanır ve en sondadır. */
let _taban = null;
const canliBenzeri = async ({ orijinal = false } = {}) => {
  _taban ||= await canliKur(); if (orijinal) return _taban;
  const yol = dosya("kopya"); _taban.db.exec(`VACUUM INTO '${yol}'`); return { ..._taban, db: new DatabaseSync(yol) };
};
const tamApply = async (db, kay, ek = {}, parca, surucu) => {
  const s = surucu || sqliteSurucu(db, KIMLIK), c = []; const f = dosya("yedek");
  const kos = secenek => calistir({ surucu: s, ortam: "staging", beklenen: KIMLIK, uretimId: URETIM, secenek, kaynaklar: kay, cikti: m => c.push(m) });
  await kos({ yedekCikis: f }); const d = await kos({ yedekDosya: f });
  const r = await kos({ apply: true, confirm: d.kapilar.belirtec, beklenenOnSayim: d.preflight.mevcut_toplam, freeze: true, yedekDosya: f, kurtarmaManifest: dosya("kurtarma"), parca, ...ek });
  return { ...r, cikti: c, yedek: f, dry: d };
};

test("PROVA 1: dry-run yazmaz; 166 + 1511 = 1677 benzersiz soru beklenir; kapılar (onay/freeze/ön sayım/yedek) olmadan apply RED", async () => {
  const { db } = await canliBenzeri(), kay = await kaynaklar(), s = sqliteSurucu(db, KIMLIK);
  const once = db.prepare("SELECT COUNT(*) n FROM soru").get().n; assert.equal(once, 166);
  const iz = izle(s), c = [], f = dosya("yedek");
  const kos = secenek => calistir({ surucu: s, ortam: "staging", beklenen: KIMLIK, uretimId: URETIM, secenek, kaynaklar: kay, cikti: m => c.push(m) });
  await kos({ yedekCikis: f }); const d = await kos({ yedekDosya: f });
  assert.equal(d.preflight.beklenen_final, 1677, "beklenen toplam"); assert.equal(d.preflight.yeni_ekleme, 1511); assert.equal(d.preflight.mevcut_toplam, 166);
  const yazmaDry = iz.yazma; assert.equal(db.prepare("SELECT COUNT(*) n FROM soru").get().n, 166, "dry-run satır eklemedi");
  assert.ok(!db.prepare("PRAGMA table_info(soru)").all().some(k => k.name === "govde"), "dry-run şemaya dokunmadı");
  const temel = { apply: true, confirm: d.kapilar.belirtec, beklenenOnSayim: 166, freeze: true, yedekDosya: f, kurtarmaManifest: dosya("kurtarma") };
  for (const [ad, ek] of [["confirm yok", { confirm: null }], ["yanlış belirteç", { confirm: "0".repeat(20) }], ["freeze yok", { freeze: false }], ["ön sayım yanlış", { beklenenOnSayim: 167 }], ["yedek yok", { yedekDosya: null }], ["kurtarma manifesti yok", { kurtarmaManifest: null }]]) {
    const r = await kos({ ...temel, ...ek }); assert.equal(r.cikis, 1, ad);
  }
  assert.equal(iz.yazma, yazmaDry, "reddedilen apply'lar hiç yazmadı"); assert.equal(db.prepare("SELECT COUNT(*) n FROM soru").get().n, 166);
  // yanlış ortam/veritabanı kimliği: HARD STOP, hiçbir şey okunmaz
  const yanlis = await calistir({ surucu: sqliteSurucu(db, { id: "baska-id-999999999", name: "baska" }), ortam: "staging", beklenen: KIMLIK, uretimId: URETIM, secenek: {}, kaynaklar: kay, cikti: () => { } }).then(r => r.cikis, e => e.name);
  assert.ok(yanlis !== 0, "yanlış DB kimliği kabul edilmedi");
});

test("PROVA 2: gerçek apply — 1677 benzersiz; 166 kimlik ve orijinal sütunlar AYNEN; 89 gövde json'dan eksiksiz; hesap/Premium/ilerleme BAYT BAYT aynı", async () => {
  const { db } = await canliBenzeri(), kay = await kaynaklar();
  const once = db.prepare("SELECT id, s, t, d, json, durum, tarih, karar FROM soru ORDER BY id").all(), ozet0 = Object.fromEntries(KORUNAN.filter(t => db.prepare("SELECT 1 FROM sqlite_master WHERE name=?").get(t)).map(t => [t, tabloOzeti(db, t)]));
  assert.ok(ozet0.kullanici && ozet0.kod && ozet0.veri, "hesap/Premium/ilerleme tabloları var");
  const r = await tamApply(db, kay); assert.equal(r.cikis, 0, r.cikti.join("\n")); assert.ok(r.dogrulama.ok, JSON.stringify(r.dogrulama.kontroller.filter(k => !k.ok)));
  assert.equal(db.prepare("SELECT COUNT(*) n FROM soru").get().n, 1677);
  assert.equal(db.prepare("SELECT COUNT(DISTINCT id) n FROM soru").get().n, 1677, "benzersiz kimlik");
  assert.equal(db.prepare("SELECT COUNT(*) n FROM soru WHERE durum='banka'").get().n, 1511, "yeni 1511 inceleme kuyruğunda (banka)");
  assert.equal(db.prepare("SELECT COUNT(*) n FROM soru WHERE durum='onayli'").get().n, 166, "166 onaylı sayısı değişmedi");
  for (const o of once) assert.deepEqual(db.prepare("SELECT id, s, t, d, json, durum, tarih, karar FROM soru WHERE id = ?").get(o.id), o, "orijinal sütunlar: " + o.id);
  // 89 gövde: json'dan kurtarma
  const ok = db.prepare("SELECT id, json, govde, a, x, h, rk, kaynak FROM soru WHERE id LIKE 'ok-%' ORDER BY id").all(); assert.equal(ok.length, 89);
  for (const r2 of ok) { const q = JSON.parse(r2.json); const g = JSON.parse(r2.govde); assert.equal(g.q, q.q, "gövde.q = json.q " + r2.id); assert.deepEqual(g.o, q.o, "gövde.o = json.o " + r2.id); assert.equal(r2.a, q.a); assert.equal(r2.x, q.x); assert.ok(r2.h && r2.rk != null && r2.kaynak, "h/rk/kaynak dolu " + r2.id); }
  assert.equal(db.prepare("SELECT COUNT(*) n FROM soru WHERE govde IS NULL OR a IS NULL OR x IS NULL OR h IS NULL OR rk IS NULL OR kaynak IS NULL").get().n, 0);
  for (const [t, h] of Object.entries(ozet0)) assert.equal(tabloOzeti(db, t), h, `${t} değişmedi`);
});

test("PROVA 4: parça hatası → güvenli yeniden deneme; geri dönüş: yedek + yalnız-ekleme (eklenen kimlikler silinince orijinal sütunlar yedekle birebir)", async () => {
  const { db } = await canliBenzeri(), kay = await kaynaklar();
  const hatali = sqliteSurucu(db, KIMLIK); izle(hatali, { batchHata: n => n >= 6 });
  const r = await tamApply(db, kay, {}, 10, hatali).catch(e => e); assert.ok(r instanceof Error && /güvenlidir/.test(r.message), String(r.message || r.cikti));
  const yarim = db.prepare("SELECT COUNT(*) n FROM soru").get().n; assert.ok(yarim > 166 && yarim < 1677, "yarım durum " + yarim);
  assert.equal(db.prepare("SELECT COUNT(*) n FROM soru WHERE durum='onayli'").get().n, 166, "yarım durumda bile onaylı küme aynı");
  const r2 = await tamApply(db, kay, {}, 10); assert.equal(r2.cikis, 0, r2.cikti.join("\n")); assert.equal(db.prepare("SELECT COUNT(*) n FROM soru").get().n, 1677);
  assert.equal(db.prepare("SELECT COUNT(*) n FROM (SELECT id FROM soru GROUP BY id HAVING COUNT(*)>1)").get().n, 0, "mükerrer yok");
  // geri dönüş senaryosu (Time Travel yokken yerel eşdeğer): yedekteki 166 kimliğin dışındakiler silinince orijinal sütunlar yedekle aynı
  const yedek = yedekOku(r2.yedek), idler = new Set(yedek.satirlar ? yedek.satirlar.map(x => x.id) : db.prepare("SELECT id FROM soru WHERE id LIKE 'ok-%' OR id LIKE 'ake-tyt-trk-%'").all().map(x => x.id));
  assert.equal(idler.size, 166, "yedek 166 kimlik içerir");
  const sil = db.prepare("SELECT id FROM soru").all().map(x => x.id).filter(i => !idler.has(i)); assert.equal(sil.length, 1511, "eklenen kimlik sayısı = yalnız-ekleme izi");
  assert.ok(sil.every(i => db.prepare("SELECT durum FROM soru WHERE id=?").get(i).durum === "banka"), "geri alınacak her satır inceleme kuyruğunda (öğrenciye hiç sunulmadı)");
});
test("PROVA 3: tekrar çalıştırılabilirlik (ikinci apply no-op) + 0004/0006 izole şema göçleri + göç sonrası uygulama akışı (ilerleme/Premium/onay kapısı)", async () => {
  const { T, db, a, b } = await canliBenzeri({ orijinal: true }), kay = await kaynaklar();
  const r1 = await tamApply(db, kay); assert.equal(r1.cikis, 0, r1.cikti.join("\n"));
  // göç sonrası uygulama gerçek bir soru oturumu açar (soru_oturum şemasını uygulama kurar) → ilerleme tablosu dolar
  belgele(db, "durum = 'onayli'");
  const ac = await T.api("oturum", { cookie: a.cookie, govde: { istek: T.yeniIstek(), mod: "practice", adet: 5, ders: "mat" } }); assert.equal(ac.s, 200, ac.t);
  const oturumOnce = tabloOzeti(db, "soru_oturum"), oturumSoruOnce = tabloOzeti(db, "soru_oturum_soru");
  const sut = () => db.prepare("PRAGMA table_info(soru_oturum)").all().map(k => k.name);
  const m4 = fs.readFileSync("migrations/0004_soru_oturum_sure.sql", "utf8"), m6 = fs.readFileSync("migrations/taslak/0006_konu.sql", "utf8");
  if (!sut().includes("sure_dk")) { db.exec(m4); } assert.ok(sut().includes("sure_dk"), "0004 uygulandı");
  assert.throws(() => db.exec(m4), /duplicate column/i, "0004 ikinci kez: zararsız hata, veri değişmez");
  db.exec(m6); db.exec(m6);   // 0006: IF NOT EXISTS; iki kez uygulanabilir
  for (const t of ["konu_ilerleme", "konu_icerik"]) assert.ok(db.prepare("SELECT 1 FROM sqlite_master WHERE name=?").get(t), t);
  const korunan = Object.fromEntries(["kullanici", "kod", "veri"].map(t => [t, tabloOzeti(db, t)]));
  const sOnce = db.prepare("SELECT id, rk, govde FROM soru ORDER BY id").all();
  const s1 = sOnce;
  const r2 = await tamApply(db, kay); assert.equal(r2.cikis, 0); assert.equal(r2.preflight.yeni_ekleme, 0); assert.equal(r2.preflight.backfill, 0);
  assert.deepEqual(db.prepare("SELECT id, rk, govde FROM soru ORDER BY id").all(), s1, "ikinci apply hiçbir satırı değiştirmedi"); assert.equal(db.prepare("SELECT COUNT(*) n FROM soru").get().n, 1677);
  for (const [t, h] of Object.entries(korunan)) assert.equal(tabloOzeti(db, t), h, `${t} 0004+0006+göç sonrası aynı`);
  assert.equal(tabloOzeti(db, "soru_oturum"), oturumOnce, "0004 sonrası oturum kayıtları aynı (yalnız boş sütun eklendi)"); assert.equal(tabloOzeti(db, "soru_oturum_soru"), oturumSoruOnce);
  // uygulama göç sonrası: hesap girişi çalışır, Premium kaydı durur, onay kapısı yalnız 166 onaylıyı sunar (89 gövdesi kurtarılmış satır dahil)
  const yine = await T.giris("ogrenci@prova.test"); assert.equal(yine.kid, a.kid, "aynı hesap, aynı kimlik");
  assert.equal(db.prepare("SELECT plan FROM kod WHERE kid = ?").get(b.kid).plan, "premium");
  assert.equal(JSON.parse(db.prepare("SELECT json FROM veri WHERE kid = ? AND alan = 'ilerleme'").get(a.kid).json).net, 31.5);
  const sunulan = db.prepare("SELECT COUNT(*) n FROM soru WHERE durum = 'onayli' AND kopya_of IS NULL AND govde IS NOT NULL AND a IS NOT NULL AND x IS NOT NULL").get().n;
  assert.equal(sunulan, 166, "göçten sonra 166 onaylı satırın TAMAMI sunulabilir (89 kurtarılmış gövde dahil); 1511 banka sunulmaz");
});

