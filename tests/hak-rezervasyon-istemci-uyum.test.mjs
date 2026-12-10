// Mobil istemcinin başlamadan gösterdiği "ayrılacak hak" sayısı, GERÇEK sunucunun fiilî rezervasyonuyla aynı mı?
// Vaka tablosu: tests/veri/hak-rezervasyon-vakalari.json (aynı tablo mobile/test/test_uzunlugu_test.dart'ta istemci hesabıyla sınanır).
// Çalıştırma: node --test tests/hak-rezervasyon-istemci-uyum.test.mjs
import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { kur, tohumla } from "./yardim/soru-v2.mjs";

const tablo = JSON.parse(readFileSync(new URL("./veri/hak-rezervasyon-vakalari.json", import.meta.url), "utf8"));
const T = await kur();
const { DB, api, giris, yeniIstek } = T;
await T.hazirla();

let no = 0;
for (const v of tablo.vakalar) {
  test(`sunucu rezervasyonu = tablo · ${v.ad}`, async () => {
    const i = ++no, konu = `Konu${i}`;
    for (const [z, n] of Object.entries(v.zorlukStok)) if (n > 0) tohumla(DB, n, { onek: `v${i}z${z}`, s: "mat", konular: [konu], zorluklar: [Number(z)] });
    const k = await giris(`hak-uyum-${i}@ornek.com`);
    const harca = tablo.gunlukLimit - v.kalan;                       // kalan hakkı tabloya getir: gün içinde önceden kullanılmış hak
    if (harca > 0) assert.equal((await T.hesapKota(k.cookie, "soru", harca)).s, 200);

    /* istemcinin gördüğü stok: gerçek /ozet ucu (istemci Ozet modeli bu yanıttan okur) */
    const oz = await api("ozet", { m: "GET", cookie: k.cookie });
    assert.equal(oz.s, 200);
    const kz = oz.j.dersler.mat.konular[konu];
    const toplam = Object.values(v.zorlukStok).reduce((a, b) => a + b, 0);
    assert.equal(kz.toplam, toplam, "ozet toplamı tablodaki stokla aynı olmalı");
    for (const [z, n] of Object.entries(v.zorlukStok)) assert.equal(kz.zorluk[z] || 0, n, `ozet zorluk ${z}`);

    const g = { istek: yeniIstek(), mod: "practice", adet: v.istenen, ders: "mat", konu, ...(v.zorluk ? { zorluk: v.zorluk } : {}) };
    const r = await api("oturum", { cookie: k.cookie, govde: g });
    if (v.beklenen === 0) { assert.equal(r.s, 503); return; }
    assert.equal(r.s, 200, r.t);
    assert.equal(r.j.sorular.length, v.beklenen, "gelen soru sayısı");
    assert.equal(r.j.adet, v.beklenen, "oturum adedi");
    assert.equal(r.j.kota.kalan, v.kalan - v.beklenen, "hak tam beklenen kadar düşmeli");
    const sat = DB.db.prepare("SELECT adet, kota_verilen FROM soru_oturum WHERE id = ?").get(r.j.oturum);
    assert.equal(sat.kota_verilen, v.beklenen, "kayıtlı rezervasyon");
  });
}
