// Doğrudan AI soru üretimi KALDIRILDI (bayrakla kapatılmıyor): uç ve fonksiyon kodda yok; hiçbir ortamda ücretli çağrı yapılamaz.
import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { kur, yonetimIstek, aiStub, sentetik } from "./yardim/soru-v2.mjs";

const T = await kur({ ekEnv: { AKE_YONETICI: "yonetici@ornek.com", ANTHROPIC_API_KEY: "test-sahte", AKE_SORU_GUNLUK: "1000" } });
const yonetici = await T.giris("yonetici@ornek.com"), ogrenci = await T.giris("ogrenci@ornek.com");
const sayim = () => T.DB.db.prepare("SELECT COUNT(*) AS n FROM soru").get().n;
const govde = { s: "mat", t: "K", d: 2, n: 3 };

test("soru-uret: yönetici dahil herkes ve her bayrak değeri için 404; AI çağrılmaz, soru eklenmez", async () => {
  for (const bayrak of [undefined, "1", "0", "true"]) {
    const once = sayim(), st = aiStub([sentetik(1), sentetik(2), sentetik(3)]);
    try {
      for (const [ad, cookie] of [["yönetici", yonetici.cookie], ["öğrenci", ogrenci.cookie], ["oturumsuz", undefined]]) {
        for (const m of ["POST", "GET"]) {
          const env = { ...T.env, ...(bayrak === undefined ? {} : { AKE_SORU_URET_ACIK: bayrak }) };
          const r = await yonetimIstek({ ...T, env }, "soru-uret", { m, cookie, govde });
          assert.ok(r.s === 404 || r.s === 403, `${ad} ${m} bayrak=${bayrak}: ${r.s}`);   // yönetici dışı 403 (yetki), yönetici 404 (uç yok)
          if (ad === "yönetici") assert.equal(r.s, 404, `${m} bayrak=${bayrak}`);
        }
      }
      assert.equal(st.cagri.n, 0, "ücretli AI çağrısı yapılmadı");
    } finally { st.geriAl(); }
    assert.equal(sayim(), once);
  }
});

test("kaynakta üretim yolu yok: soruUret, Anthropic çağrısı, AKE_SORU_URET_ACIK ve soru-uret ucu bulunmaz", () => {
  const src = readFileSync(new URL("../functions/api/yonetim/[[yol]].js", import.meta.url), "utf8");
  assert.doesNotMatch(src, /soruUret\s*\(/); assert.doesNotMatch(src, /AKE_SORU_URET_ACIK|ANTHROPIC|claude\(|jsonAyikla/);
  assert.doesNotMatch(src, /ad === "soru-uret"/);
});

test("korunanlar: bekleyen soru incelemesi (sorular + soru-karar) ve mevcut banka çalışır", async () => {
  T.DB.db.prepare("INSERT INTO soru (id, s, t, d, json, durum, tarih, karar) VALUES ('ok-ince1', 'mat', 'K', 1, ?, 'bekliyor', 1, 0)").run(JSON.stringify({ id: "ok-ince1", s: "mat", t: "K", d: 1, ...sentetik(9) }));
  const l = await yonetimIstek(T, "sorular", { m: "GET", cookie: yonetici.cookie }); assert.equal(l.s, 200); assert.ok(l.j.bekleyen.some(q => q.id === "ok-ince1"));
  const k = await yonetimIstek(T, "soru-karar", { cookie: yonetici.cookie, govde: { id: "ok-ince1", karar: "onay" } }); assert.equal(k.s, 200);
  assert.equal(T.DB.db.prepare("SELECT durum FROM soru WHERE id = 'ok-ince1'").get().durum, "onayli");
});
