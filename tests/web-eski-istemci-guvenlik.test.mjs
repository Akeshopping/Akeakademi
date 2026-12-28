// Eski/kötü niyetli istemci: `surum` kaldırma/değiştirme, mod oynatma, başka uçlar (mobil oturum uçları, analiz) ile DENEME bitmeden cevap anahtarı alınamaz.
// Kural: açıklama zamanı istemcinin bildirdiği sürüme değil, sunucunun kaydettiği OTURUM TÜRÜNE (mod=exam) bağlıdır. GERÇEK sunucu kodu + node:sqlite.
import test from "node:test";
import assert from "node:assert/strict";
import { kur, tohumla, sizintiBul } from "./yardim/soru-v2.mjs";

const T = await kur(), { giris, api, DB, premiumYap } = T;
await T.hazirla();
tohumla(DB, 60, { onek: "e", s: "mat", konular: ["Sayılar"], zorluklar: [1, 2] });
const dogru = id => DB.db.prepare("SELECT a FROM soru WHERE id = ?").get(id).a;
const idler = n => DB.db.prepare("SELECT id FROM soru ORDER BY id LIMIT ?").all(n).map(r => r.id);
let k = 0; const kul = async premium => { const g = await giris(`es${++k}@ornek.com`); if (premium) premiumYap(g.kid); return g; };
const kayit = (c, calisma, sorular, ek) => api("web-calisma", { cookie: c.cookie, govde: { calisma, sorular, ...ek } });
const gonder = (c, calisma, cevaplar) => api("web-cevap", { cookie: c.cookie, govde: { calisma, cevaplar } });
const COZUM = id => "COZUM-" + id;
const anahtarVar = (r, ids) => ids.some(id => r.t.includes(COZUM(id))) || (r.j && Array.isArray(r.j.anahtarlar) && r.j.anahtarlar.length > 0);

test("DENEME, surum OLMADAN açılsa da (eski istemci / surum silinmiş) cevap anahtarı bitişe kadar verilmez", async () => {
  const c = await kul(true), [s1, s2] = idler(2);
  assert.equal((await kayit(c, "eski-deneme-0001", [s1, s2], { mod: "exam" })).s, 200);
  const r = await gonder(c, "eski-deneme-0001", [{ soru: s1, secim: dogru(s1) }]);
  assert.equal(r.s, 200); assert.ok(!anahtarVar(r, [s1, s2]), "surum'suz deneme anahtar sızdırdı: " + r.t);
});

test("surum: 1, '2', null, 3, true, [] reddedilir (400); 2 kabul; sessizce eski davranışa düşmez", async () => {
  const c = await kul(true), ids = idler(2);
  let i = 0;
  for (const v of [1, "2", null, 3, true, [], 0, -1, 2.5]) { const r = await kayit(c, `surum-kotu-${++i}-0000`, ids, { mod: "exam", surum: v }); assert.equal(r.s, 400, `surum=${JSON.stringify(v)} → ${r.s}`); }
  assert.equal((await kayit(c, "surum-iyi-000001", ids, { mod: "exam", surum: 2 })).s, 200);
  assert.equal((await kayit(c, "surum-iyi-000002", ids, { mod: "practice", surum: 2 })).s, 200);
});

test("aynı calisma kimliğini sonradan practice/surum'suz yeniden açmak denemeyi pratiğe ÇEVİRMEZ", async () => {
  const c = await kul(true), [s1, s2] = idler(2);
  await kayit(c, "cevir-deneme-001", [s1, s2], { mod: "exam", surum: 2 });
  for (const ek of [{ mod: "practice" }, { mod: "practice", surum: 2 }, {}, { mod: "exam" }]) await kayit(c, "cevir-deneme-001", [s1, s2], ek);
  const r = await gonder(c, "cevir-deneme-001", [{ soru: s1, secim: dogru(s1) }]);
  assert.ok(!anahtarVar(r, [s1, s2]), "yeniden açma ile deneme pratiğe dönüştü");
  /* ve tersi: pratik kayıt exam olarak yeniden açılınca yeni anahtar kuralı gelmez ama deneme de olmaz (kendi pratiği) */
  await kayit(c, "cevir-pratik-001", [s1, s2], { mod: "practice" });
  const p = await kayit(c, "cevir-pratik-001", [s1, s2], { mod: "exam", surum: 2 });
  assert.ok([200, 409].includes(p.s));
});

test("başka hesabın deneme kaydına cevap/bitir ile anahtar çekilemez (404)", async () => {
  const a = await kul(true), b = await kul(true), [s1] = idler(1);
  await kayit(a, "baskasi-deneme-01", [s1], { mod: "exam", surum: 2 });
  const r1 = await api("web-cevap", { cookie: b.cookie, govde: { calisma: "baskasi-deneme-01", cevaplar: [{ soru: s1, secim: 0 }] } });
  const r2 = await api("web-bitir", { cookie: b.cookie, govde: { calisma: "baskasi-deneme-01" } });
  assert.equal(r1.s, 404); assert.equal(r2.s, 404); assert.ok(!r1.t.includes("COZUM") && !r2.t.includes("COZUM"));
});

test("devam eden denemede DİĞER uçlar (acik, ozet, analiz, rota, mobil cevap/bitir/devam) anahtar vermez ve web oturumunu değiştirmez", async () => {
  const c = await kul(true), ids = idler(4);
  await kayit(c, "uc-deneme-0000001", ids, { mod: "exam", surum: 2 });
  await gonder(c, "uc-deneme-0000001", [{ soru: ids[0], secim: dogru(ids[0]) }]);
  const o = DB.db.prepare("SELECT id, durum FROM soru_oturum WHERE kid = ? AND istek = ?").get(c.kid, "web-uc-deneme-0000001");
  const gor = [];
  for (const [ad, m] of [["acik", "GET"], ["ozet", "GET"], ["analiz", "GET"], ["rota", "GET"], ["net-kurtarma?oturum=" + o.id, "GET"]]) gor.push([ad, await api(ad, { m, cookie: c.cookie })]);
  /* oturum kimliği bilinse bile (en kötü durum): mobil uçlar web kaydında anahtar vermez */
  for (const [ad, govde] of [["cevap", { oturum: o.id, soru: ids[1], secim: 0 }], ["bitir", { oturum: o.id }], ["devam", { oturum: o.id }], ["ilerleme", { oturum: o.id }]]) gor.push([ad, await api(ad, { cookie: c.cookie, govde })]);
  for (const [ad, r] of gor) {
    assert.ok(!r.t.includes("COZUM-"), `${ad} çözüm sızdırdı`);
    assert.deepEqual(sizintiBul(r.j), [], `${ad} yasaklı anahtar alanı döndürdü`);
    assert.ok(!ids.some(id => r.t.includes(`"${id}"`) && /"(dogru|a|secim)":/.test(r.t)), `${ad} soru bazında doğru/şık bilgisi döndürdü`);
  }
  const acik = gor.find(x => x[0] === "acik")[1];
  assert.ok(!JSON.stringify(acik.j).includes(o.id), "web çalışma kaydı açık oturum listesinde kimliğiyle görünüyor");
  const sonra = DB.db.prepare("SELECT secim FROM soru_oturum_soru WHERE oturum = ? AND soru_id = ?").get(o.id, ids[1]);
  assert.equal(sonra.secim, null, "mobil /cevap web denemesine yazdı");
  const bit = DB.db.prepare("SELECT COUNT(*) AS n FROM web_bitis WHERE oturum = ?").get(o.id).n; assert.equal(bit, 0, "mobil /bitir web denemesini bitirdi");
});

test("bitiş: bitirmeden önce web-calisma yeniden açma/ cevap ile anahtar yok; bitirince tüm anahtarlar gelir ve sonra cevap değişmez", async () => {
  const c = await kul(true), ids = idler(3);
  await kayit(c, "bitis-deneme-0001", ids, { mod: "exam", surum: 2 });
  await gonder(c, "bitis-deneme-0001", [{ soru: ids[0], secim: 1 }]);
  const b = await api("web-bitir", { cookie: c.cookie, govde: { calisma: "bitis-deneme-0001" } });
  assert.equal(b.s, 200); assert.equal(b.j.anahtarlar.length, 3);
  const sonra = await gonder(c, "bitis-deneme-0001", [{ soru: ids[1], secim: 2 }]); assert.equal(sonra.s, 409);
});

test("gen (istemci üretimli) sorular: sunucu kaydına/anahtara girmez; sunucu yalnız havuz sorusunu tanır (gen için hak SINIRI yalnız istemcidedir: sunucuda kaynak/anahtar yok)", async () => {
  const c = await kul(false), [s1] = idler(1);
  const r = await kayit(c, "gen-kayit-000001", ["g:ornek:abc123", s1], { mod: "practice" });
  assert.equal(r.s, 200);
  assert.equal(DB.db.prepare("SELECT COUNT(*) AS n FROM soru_oturum_soru q JOIN soru_oturum o ON o.id = q.oturum WHERE o.kid = ? AND q.soru_id LIKE 'g:%'").get(c.kid).n, 0, "gen kimliği sunucu kaydına girdi");
  const g = await gonder(c, "gen-kayit-000001", [{ soru: "g:ornek:abc123", secim: 0 }, { soru: s1, secim: 0 }]);
  assert.equal(g.s, 200); assert.deepEqual(g.j.izinsizSoru, ["g:ornek:abc123"]);
  assert.ok(g.j.anahtarlar.every(a => a.soru === s1), "gen için anahtar döndü");
});
