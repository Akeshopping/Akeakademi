// Şık karıştırma: sunucu (lib/sik-sira.js) işareti verir, uygulama (mobile/lib/veri/sik_sira.dart) aynı sırayı hesaplar. Bu sürümde site işareti KULLANMAZ: alıştırmada özgün sıra, denemede kendi sırası (docs/yayin/anahtar-2027-01.md). Belirsiz soru karışmaz; harf, şık metni, çözüm ve puanlama her sırada aynı şıkkı gösterir.
import test from "node:test"; import assert from "node:assert/strict"; import fs from "node:fs";
import { karisabilir, sikSirasi } from "../lib/sik-sira.js"; import { bankaCikar } from "../fabrika/web-banka-uret.mjs"; import { kur, tohumla, sizintiBul } from "./yardim/soru-v2.mjs";
const oku = f => fs.readFileSync(new URL("../" + f, import.meta.url), "utf8"), ORNEK = JSON.parse(oku("tests/ortak/sik-sira-ornekler.json")), B = bankaCikar();
const q = (x, ek = {}) => ({ q: "Hangisi doğrudur?", o: ["elma", "armut", "kiraz", "ayva", "nar"], a: 2, x, ...ek });
test("1) sıra: örnek tablo, her sıra 0-4'ün dizilimi, işaretsiz soru özgün", () => {
  for (const { tohum, sira } of ORNEK) { assert.equal(sikSirasi(true, tohum).join(""), sira); }
  for (let i = 0; i < 3000; i++) { const t = "r" + i * 7919 + "|s" + i, s = sikSirasi(true, t); assert.equal([...s].sort().join(""), "01234"); }
  assert.deepEqual(sikSirasi(false, "x"), [0, 1, 2, 3, 4]);
});
test("2) kuşkuda karıştırma: harf, sıra sözü, sıralı şık, şıkka atıf, çözümsüz ve bozuk soru özgün kalır", () => {
  assert.equal(karisabilir(q("Kiraz çekirdeklidir.")), true);
  for (const x of ["B'de anlatım bozuktur.", "Doğru cevap C.", "A ve C elenir.", "(D) yanlıştır", "B’nin işareti değişir", "cevap: b) armut", "İlk seçenek yanlıştır", "2. şık elenir", "yukarıdaki seçeneklerden", "E", "", "   ", undefined, null, 5]) assert.equal(karisabilir(q(x)), false, String(x));
  for (const o of [["1", "2", "3", "4", "5"], ["−1", "0", "1", "2", "3"], ["Yalnız I", "I ve II", "III", "I, II ve III", "Hiçbiri"], ["a", "b", "c", "d", "Hepsi"], ["a", "b", "c", "A ve B", "e"], ["a", "a", "b", "c", "d"], ["a", "b"]]) assert.equal(karisabilir(q("Açıklama.", { o })), false, o.join());
  assert.equal(karisabilir(q("Açıklama.", { fix: 1 })), false); assert.equal(karisabilir(q("Açıklama.", { q: "B seçeneğine göre hangisi?" })), false); assert.equal(karisabilir(null), false);
});
test("3) bütün banka: ks işareti alacak hiçbir çözümde tek başına şık harfi yok", () => {
  let n = 0; for (const b of B) if (karisabilir(b)) { n++; assert.doesNotMatch(b.x, /(^|[^\p{L}\p{N}])[A-E](?![\p{L}\p{N}])/u, b.id); }
  assert.ok(n >= 500, "karışan soru sayısı: " + n);
});
test("4) doğru cevabın ekrandaki yeri dengeli: karışan sorularda her harf %17-23", () => {
  const K = B.filter(karisabilir), say = [0, 0, 0, 0, 0]; let n = 0; for (let r = 0; r < 40; r++) for (const b of K) { say[sikSirasi(true, "m" + r * 104729 + "|" + b.id).indexOf(b.a)]++; n++; }
  for (const s of say) assert.ok(s / n > 0.17 && s / n < 0.23, say.map(x => (x / n * 100).toFixed(1)).join());
});
const T = await kur(); await T.hazirla(); tohumla(T.DB, 12, { onek: "ks", s: "mat", konular: ["Sayılar"], zorluklar: [2] }); const DB = T.DB.db;
DB.prepare("UPDATE soru SET x = 'Kiraz çekirdeklidir.' WHERE id LIKE 'ks-%'").run(); DB.prepare("UPDATE soru SET x = 'B''de anlatım bozuktur.' WHERE id = 'ks-3'").run();
test("5) mobil oturum: işaret yalnız uygun soruda, çözüm sızmaz; ekrandaki harfe göre seçilen şık özgün numarayla gider ve doğru puanlanır (alıştırma ve deneme)", async () => {
  for (const mod of ["practice", "exam"]) {
    const k = await T.giris(`ks-${mod}@ornek.com`); T.premiumYap(k.kid); const g = { istek: T.yeniIstek(), mod, adet: 10, ders: "mat" }, r = await T.api("oturum", { cookie: k.cookie, govde: g }); assert.equal(r.s, 200); assert.deepEqual(sizintiBul(r.j), []); assert.ok(!/Kiraz|bozuktur/.test(r.t));
    const tekrar = await T.api("oturum", { cookie: k.cookie, govde: g }); assert.deepEqual(tekrar.j.sorular, r.j.sorular, "tekrar açılan oturum aynı işaretleri verir");
    let d = 0, karisan = 0; for (const [i, s] of r.j.sorular.entries()) {
      assert.equal(s.ks, s.id === "ks-3" ? undefined : 1); const sira = sikSirasi(s.ks === 1, r.j.oturum + "|" + s.id), a = DB.prepare("SELECT a FROM soru WHERE id = ?").get(s.id).a; if (sira.join("") !== "01234") karisan++;
      const metin = "secenek-" + s.id + "-" + a, ekrandaki = sira.map(j => s.o[j]).indexOf(metin), dogru = i % 3 !== 0, secim = sira[dogru ? ekrandaki : (ekrandaki + 1) % 5]; if (dogru) d++;
      const c = await T.api("cevap", { cookie: k.cookie, govde: { oturum: r.j.oturum, soru: s.id, secim } }); assert.equal(c.s, 200); if (mod === "practice") { assert.equal(c.j.dogru, dogru); assert.equal(s.o[c.j.a], metin); }
    }
    assert.ok(karisan >= 5); const b = await T.api("bitir", { cookie: k.cookie, govde: { oturum: r.j.oturum } }); assert.equal(b.s, 200); assert.equal(DB.prepare("SELECT COUNT(*) AS n FROM soru_oturum_soru WHERE oturum = ? AND dogru = 1").get(r.j.oturum).n, d);
  }
});
