// Konu adı: site (index.html KONU_ESLE) ile soru API'si aynı konuya aynı adı verir. Ayrı adlar, uygulamada çözülen konunun sitede "yapılmadı" görünmesine ve
// sitenin önerdiği konunun uygulamada sorusuz sanılmasına yol açıyordu. Soru kayıtları değişmez. Çalıştırma: node --test tests/konu-adi.test.mjs
import test from "node:test";
import assert from "node:assert/strict";
import vm from "node:vm";
import { readFileSync, readdirSync } from "node:fs";
import { kur, tohumla } from "./yardim/soru-v2.mjs";
import { konuAdi } from "../lib/konu-adi.js";

test("tablo site ile aynı: gömülü banka, kalıplar ve soru dosyalarındaki bütün adlar", () => {
  const h = readFileSync("index.html", "utf8"), i = h.indexOf("var KONU_ESLE = (function"), w = {};
  vm.createContext(w); vm.runInContext(h.slice(i, h.indexOf("})();", i) + 5) + ";this.E = KONU_ESLE;", w);
  const kalip = [...h.matchAll(/^\s*(?:G|\w+Gen[A-Z]?)\("[^"]+", (\[[^\]]*\]), "([^"]+)"/gm)].map(m => [JSON.parse(m[1])[0], m[2]]);
  const adlar = JSON.parse(/^const BANK = (\[.*?\]);?$/m.exec(h)[1]).map(b => [b.s, b.t]).concat(kalip);
  assert.equal(kalip.length, 428, "sitedeki bütün kalıplar okunmalı (sayfada GENS.length)");
  for (let tur = 0; tur < 2; tur++) adlar.forEach(([s, t]) => w.E(s, t));   // site açılışta iki kez geçer
  const dosya = readdirSync("sorular").filter(f => f.endsWith(".json")).flatMap(f => { const d = JSON.parse(readFileSync("sorular/" + f)), l = Array.isArray(d) ? d : d.sorular; return Array.isArray(l) ? l.filter(q => q && q.s && q.t).map(q => [q.s, q.t]) : []; });
  const fark = adlar.concat(dosya).filter(([s, t]) => w.E(s, t) !== konuAdi(s, t)).map(([s, t]) => `${s}|${t}: site ${w.E(s, t)}, sunucu ${konuAdi(s, t)}`);
  assert.deepEqual([...new Set(fark)], []);
});

const T = await kur(); await T.hazirla();
tohumla(T.DB, 6, { onek: "y", s: "turkce", konular: ["Yazım kuralları", "Yazım Kuralları"], zorluklar: [1] });
tohumla(T.DB, 6, { onek: "p", s: "turkce", konular: ["Paragraf · yapı", "Paragraf · çıkarım"], zorluklar: [2] });
tohumla(T.DB, 2, { onek: "z", s: "mat", konular: ["Limit"], zorluklar: [2] });
const ck = (await T.giris("konu@ornek.com")).cookie;
const ac = (konu, ek = {}) => T.api("oturum", { cookie: ck, govde: { istek: T.yeniIstek(), mod: "practice", adet: 10, ders: "turkce", konu, ...ek } });

test("özet: aynı konunun yazımları tek satırda toplanır", async () => {
  const r = await T.api("ozet", { m: "GET", cookie: ck });
  assert.deepEqual(Object.fromEntries(Object.entries(r.j.dersler.turkce.konular).map(([k, v]) => [k, v.toplam])), { "Yazım Kuralları": 6, Paragraf: 6 });
  assert.equal(r.j.dersler.turkce.konular["Yazım Kuralları"].zorluk[1], 6);
});
test("oturum: konu hangi adla istenirse istensin bütün yazımlarından soru gelir; soruda tek ad görünür", async () => {
  for (const ad of ["Yazım Kuralları", "Yazım kuralları"]) {
    const r = await ac(ad); assert.equal(r.s, 200);
    assert.equal(r.j.sorular.length, 6, ad); assert.deepEqual([...new Set(r.j.sorular.map(q => q.t))], ["Yazım Kuralları"]);
  }
  assert.equal((await ac("Paragraf")).j.sorular.length, 6);
});
test("olmayan konu yine soru vermez", async () => { const r = await ac("Uydurma konu"); assert.notEqual(r.s, 200); });
test("ilerleme ve yanlış defteri site ile aynı anahtarı yazar", async () => {
  const g = await T.giris("konu2@ornek.com"), o = await T.api("oturum", { cookie: g.cookie, govde: { istek: T.yeniIstek(), mod: "practice", adet: 3, ders: "turkce", konu: "Paragraf" } });
  for (const q of o.j.sorular) assert.equal((await T.api("cevap", { cookie: g.cookie, govde: { oturum: o.j.oturum, soru: q.id, secim: 4 } })).s, 200);
  const i = await T.api("ilerleme", { cookie: g.cookie, govde: { oturum: o.j.oturum, tz: 180 } }); assert.equal(i.s, 200, i.t);
  const oku = a => JSON.parse(T.DB.db.prepare("SELECT json FROM veri WHERE kid = ? AND alan = ?").get(g.kid, a).json);
  assert.deepEqual(Object.keys(oku("stats").topic), ["turkce|Paragraf"]);
  for (const m of Object.values(oku("mistakes").mistakes)) assert.equal(m.q.t, "Paragraf");
});
