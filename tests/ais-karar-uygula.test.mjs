// Eğitmen karar hattı (fabrika/ais/karar-uygula.mjs): SENTETİK kayıtlarla, geçici bir kopyada. Gerçek soru/gerçek karar YOK.
// Kanıtlar: yalnız 'kabul' eklenir; web statik havuzu (liste.json) ve D1/V2 kaynağı (statikKaynaklar+planla, BEKLENEN) BİRLİKTE güncellenir;
// reddet/düzelt/bekliyor servis edilmez; geçersiz paket HİÇBİR dosyayı değiştirmez; paket boşsa ake-ais-02 oluşmaz.
import test from "node:test"; import assert from "node:assert/strict";
import { cpSync, mkdtempSync, readFileSync, writeFileSync, existsSync, rmSync } from "node:fs"; import { tmpdir } from "node:os"; import { join } from "node:path"; import { pathToFileURL } from "node:url";
import { uygula as karar, kayitHatalari } from "../fabrika/ais/karar-uygula.mjs";

const GERCEK = new URL("../", import.meta.url).pathname;
function kopya() {
  const d = mkdtempSync(join(tmpdir(), "ais-karar-")) + "/";
  for (const y of ["sorular", "fabrika", "lib"]) cpSync(GERCEK + y, d + y, { recursive: true });
  for (const y of ["package.json"]) if (existsSync(GERCEK + y)) cpSync(GERCEK + y, d + y);
  return d;
}
const oku = (k, y) => JSON.parse(readFileSync(k + y, "utf8"));
const sent = (id, ek = {}) => ({ id, s: "mat", t: "Sentetik konu", d: 2, q: "Sentetik kök " + id, o: ["1", "2", "3", "4", "5"].map(x => x + id), a: 2, x: "Sentetik çözüm metni; en az kırk karakter uzunluğunda olmalıdır ki doğrulansın.", ...ek });
function hazirla(k, ids) {   /* sentetik adayları inceleme listesine koy */
  const inc = oku(k, "fabrika/ais/inceleme.json"); for (const i of ids) inc.adaylar.push({ id: i, s: "mat", sinav: "TYT", konu: "x", neden: ["egitmen_incelemesi: sentetik"] }); inc.toplam = inc.adaylar.length;
  writeFileSync(k + "fabrika/ais/inceleme.json", JSON.stringify(inc, null, 1));
}
const paketYaz = (k, kararlar) => { const y = k + "paket.json"; writeFileSync(y, JSON.stringify({ kararlar })); return y; };
const imza = "Eğitmen Test · 2026-12-11";

test("kabul/düzelt/reddet/bekliyor: yalnız kabul web statik havuzuna VE D1/V2 kaynağına birlikte girer; sayaç yalnız kabullerle artar", async () => {
  const k = kopya(); try {
    hazirla(k, ["SENT-1", "SENT-2", "SENT-3", "SENT-4"]);
    const once = oku(k, "fabrika/ais/inceleme.json").toplam;
    const y = paketYaz(k, [
      { id: "SENT-1", parti: "P", karar: "kabul", imza, kayit: sent("SENT-1") },
      { id: "SENT-2", parti: "P", karar: "düzelt", imza, duzeltme: "şık C yanlış" },
      { id: "SENT-3", parti: "P", karar: "reddet", imza, duzeltme: "" }]);
    const r = karar(y, k, "2026-12-11"); assert.equal(r.hatalar, undefined, JSON.stringify(r)); assert.equal(r.eklenen, 1); assert.equal(r.toplamEgitmenKabul, 1);
    const liste = oku(k, "sorular/liste.json"); assert.ok(liste.includes("ake-ais-02.json"));
    assert.deepEqual(oku(k, "sorular/ake-ais-02.json").map(q => q.id), ["SENT-1"]);
    const inc = oku(k, "fabrika/ais/inceleme.json"); assert.equal(inc.toplam, once - 1); assert.ok(!inc.adaylar.some(a => a.id === "SENT-1"));
    assert.equal(inc.adaylar.find(a => a.id === "SENT-3").karar, "reddet"); assert.equal(inc.adaylar.find(a => a.id === "SENT-4").karar, undefined);   /* SENT-4 hâlâ bekliyor */
    const eg = oku(k, "fabrika/ais/kabul-egitmen.json"); assert.deepEqual(eg.idler, ["SENT-1"]); assert.deepEqual(eg.reddedilen, ["SENT-3"]); assert.deepEqual(eg.duzeltilecek, ["SENT-2"]); assert.equal(eg.beklenen, 1);
    /* D1/V2 yolu: kopyadaki migrate modülü BEKLENEN'i ve statik kaynağı aynı dosyadan okur */
    const m = await import(pathToFileURL(k + "fabrika/soru-migrate.mjs").href + "?k=" + Date.now());
    assert.equal(m.BEKLENEN["ake-ais-02"], 1);
    const ks = m.statikKaynaklar(k), ais2 = ks.find(x => x.ad === "ake-ais-02"); assert.deepEqual(ais2.sorular.map(q => q.id), ["SENT-1"]);
    const web = new Set(liste.flatMap(f => oku(k, "sorular/" + f).map(q => q.id))); for (const i of ["SENT-2", "SENT-3", "SENT-4"]) assert.ok(!web.has(i), i + " servis ediliyor");
    const rap = m.rapor(await m.planla({ kaynaklar: ks, beklenen: m.BEKLENEN })); assert.equal(rap.sayim.sapma, 0, JSON.stringify(rap.sapma)); assert.equal(rap.sayim.invalid, 0); assert.equal(rap.sayim.conflicts, 0);
  } finally { rmSync(k, { recursive: true, force: true }); }
});
test("geçersiz paket (LaTeX, tekrar şık, imzasız, bilinmeyen kimlik, karantina, düzelt notsuz) reddedilir ve HİÇBİR dosya değişmez", () => {
  const k = kopya(); try {
    const kan = Object.values(oku(k, "fabrika/karantina.json")).flatMap(x => x.idler)[0]; hazirla(k, ["SENT-1", kan]);
    const onceki = ["sorular/liste.json", "fabrika/ais/inceleme.json", "fabrika/ais/kabul-egitmen.json", "fabrika/soru-migrate.mjs"].map(y => readFileSync(k + y, "utf8"));
    const kotuler = [
      [{ id: "SENT-1", karar: "kabul", imza, kayit: sent("SENT-1", { q: "x $\\frac{1}{2}$" }) }, "LaTeX"],
      [{ id: "SENT-1", karar: "kabul", imza, kayit: sent("SENT-1", { o: ["1", "1", "3", "4", "5"] }) }, "farklı"],
      [{ id: "SENT-1", karar: "kabul", imza: "", kayit: sent("SENT-1") }, "imza"],
      [{ id: "YOK-9", karar: "kabul", imza, kayit: sent("YOK-9") }, "inceleme listesinde yok"],
      [{ id: kan, karar: "kabul", imza, kayit: sent(kan) }, "karantinada"],
      [{ id: "SENT-1", karar: "düzelt", imza, duzeltme: "" }, "DÜZELTME"],
      [{ id: "SENT-1", karar: "kabul", imza, kayit: sent("SENT-1", { a: 5 }) }, "cevap"]];
    for (const [kr, parca] of kotuler) { const r = karar(paketYaz(k, [kr]), k, "2026-12-11"); assert.ok(r.hatalar && r.hatalar.join("|").includes(parca), parca + " yakalanmadı: " + JSON.stringify(r)); }
    assert.deepEqual(["sorular/liste.json", "fabrika/ais/inceleme.json", "fabrika/ais/kabul-egitmen.json", "fabrika/soru-migrate.mjs"].map(y => readFileSync(k + y, "utf8")), onceki, "geçersiz paket dosya değiştirdi");
    assert.ok(!existsSync(k + "sorular/ake-ais-02.json"));
  } finally { rmSync(k, { recursive: true, force: true }); }
});
test("boş paket: ake-ais-02 oluşmaz, liste ve BEKLENEN değişmez; kayitHatalari geçerli kaydı kabul eder", () => {
  const k = kopya(); try {
    const onceki = readFileSync(k + "sorular/liste.json", "utf8"), mig = readFileSync(k + "fabrika/soru-migrate.mjs", "utf8");
    const r = karar(paketYaz(k, []), k, "2026-12-11"); assert.equal(r.eklenen, 0);
    assert.equal(readFileSync(k + "sorular/liste.json", "utf8"), onceki); assert.equal(readFileSync(k + "fabrika/soru-migrate.mjs", "utf8"), mig); assert.ok(!existsSync(k + "sorular/ake-ais-02.json"));
    assert.deepEqual(kayitHatalari(sent("A-1")), []);
  } finally { rmSync(k, { recursive: true, force: true }); }
});

/* ---- TEKNİK kabul (bağımsız çözüm): ake-ais-03 / kabul-teknik.json; eğitmen onayı DEĞİL ---- */
const tpaket = (k, kararlar) => { const y = k + "paket-t.json"; writeFileSync(y, JSON.stringify({ tur: "teknik", kararlar })); return y; };
function teknikSifirla(k) {   /* kopyada gerçek teknik kabulleri sil: sentetik test temiz başlasın */
  rmSync(k + "sorular/ake-ais-03.json", { force: true });
  writeFileSync(k + "sorular/liste.json", JSON.stringify(oku(k, "sorular/liste.json").filter(f => f !== "ake-ais-03.json")));
  writeFileSync(k + "fabrika/ais/kabul-teknik.json", JSON.stringify({ kaynak: "ake-ais-03", idler: [], kararlar: {}, reddedilen: [], duzeltilecek: [], bekleyen: [], beklenen: 0 }));
  const mg = readFileSync(k + "fabrika/soru-migrate.mjs", "utf8"); writeFileSync(k + "fabrika/soru-migrate.mjs", mg.replace(/, "ake-ais-03": \d+/, ""));
}
const tk = (id, ek = {}, q = {}) => ({ id, parti: "T", karar: "kabul", yontem: "sentetik bağımsız çözüm", cozumcu_harf: "C", kayit: sent(id, q), ...ek });
test("TEKNİK: kabul web statik + D1/V2 kaynağına (ake-ais-03) birlikte girer; bekliyor/reddet servis edilmez; eğitmen kaydı değişmez", async () => {
  const k = kopya(); try {
    teknikSifirla(k); hazirla(k, ["T-1", "T-2", "T-3"]);
    const egOnce = readFileSync(k + "fabrika/ais/kabul-egitmen.json", "utf8");
    const r = karar(tpaket(k, [tk("T-1"), { id: "T-2", parti: "T", karar: "bekliyor", yontem: "zayıf", cozumcu_harf: "A", neden: "anahtar görüldükten sonra düzeltildi" }, { id: "T-3", parti: "T", karar: "reddet", yontem: "tekrar", neden: "tekrar" }]), k, "2026-12-11");
    assert.equal(r.hatalar, undefined, JSON.stringify(r)); assert.equal(r.eklenen, 1); assert.equal(r.bekleyen, 1); assert.equal(r.reddet, 1);
    assert.deepEqual(oku(k, "sorular/ake-ais-03.json").map(q => q.id), ["T-1"]); assert.ok(oku(k, "sorular/liste.json").includes("ake-ais-03.json"));
    assert.equal(readFileSync(k + "fabrika/ais/kabul-egitmen.json", "utf8"), egOnce, "teknik kabul eğitmen kaydını değiştirdi");
    const t = oku(k, "fabrika/ais/kabul-teknik.json"); assert.deepEqual(t.idler, ["T-1"]); assert.deepEqual(t.bekleyen, ["T-2"]); assert.deepEqual(t.reddedilen, ["T-3"]); assert.ok(!t.kararlar["T-1"].imza, "teknik kabul imza taşımamalı");
    const m = await import(pathToFileURL(k + "fabrika/soru-migrate.mjs").href + "?t=" + Date.now()); assert.equal(m.BEKLENEN["ake-ais-03"], 1);
    const ks = m.statikKaynaklar(k); assert.deepEqual(ks.find(x => x.ad === "ake-ais-03").sorular.map(q => q.id), ["T-1"]);
    const rap = m.rapor(await m.planla({ kaynaklar: ks, beklenen: m.BEKLENEN })); assert.equal(rap.sayim.sapma, 0, JSON.stringify(rap.sapma));
    const inc = oku(k, "fabrika/ais/inceleme.json"); assert.ok(!inc.adaylar.some(a => a.id === "T-1")); assert.equal(inc.adaylar.find(a => a.id === "T-2").karar, "bekliyor");
  } finally { rmSync(k, { recursive: true, force: true }); }
});
test("TEKNİK: çözümcü harfi anahtarla uyuşmazsa, yöntem boşsa, tablo varsa kabul REDDEDİLİR ve hiçbir dosya değişmez", () => {
  const k = kopya(); try {
    teknikSifirla(k); hazirla(k, ["T-1"]);
    const dosyalar = ["sorular/liste.json", "fabrika/ais/inceleme.json", "fabrika/soru-migrate.mjs"], onceki = dosyalar.map(y => readFileSync(k + y, "utf8"));
    const kotuler = [[tk("T-1", { cozumcu_harf: "A" }), "uyuşmuyor"], [tk("T-1", { yontem: "" }), "yöntem"], [tk("T-1", {}, { q: "x\n| a | b |\n|---|---|\n| 1 | 2 |" }), "tablo"]];
    for (const [kr, parca] of kotuler) { const r = karar(tpaket(k, [kr]), k, "2026-12-11"); assert.ok(r.hatalar && r.hatalar.join("|").includes(parca), parca + " yakalanmadı: " + JSON.stringify(r)); }
    assert.deepEqual(dosyalar.map(y => readFileSync(k + y, "utf8")), onceki); assert.ok(!existsSync(k + "sorular/ake-ais-03.json") || oku(k, "sorular/ake-ais-03.json").every(q => q.id !== "T-1"));
  } finally { rmSync(k, { recursive: true, force: true }); }
});
