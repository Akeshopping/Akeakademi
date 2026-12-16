// Konu Anlatımı içerik hattı: şema + ayrı kontroller + onay kapıları + üretilen modülün güncelliği + herkese açık yolda sızıntı yok.
import test from "node:test"; import assert from "node:assert/strict"; import fs from "node:fs"; import path from "node:path"; import { execFileSync } from "node:child_process"; import { fileURLToPath } from "node:url";
import { createHash } from "node:crypto";
import { dogrulaKonu, hepsiniOku, DERSLER } from "../fabrika/konu/dogrula.mjs";
import { KORUNAN_KLASORLER } from "../lib/yol-koruma.js";
const KOK = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const taslaklar = hepsiniOku(), kopya = (id, f) => { const k = structuredClone(taslaklar.find(t => t.konu.id === id).konu); f && f(k); return dogrulaKonu(k); };
const MAT = "tyt-mat-uslu-sayilar", TRK = "tyt-turkce-ses-olaylari", TAR = "tyt-tarih-milli-mucadele-hazirlik";

test("1) üç taslak doğrulayıcıdan geçer; hepsi 'taslak', eğitmen onayı yok, yayında yok", () => {
  assert.equal(taslaklar.length, 3);
  for (const { konu } of taslaklar) { const r = dogrulaKonu(konu); assert.deepEqual(r.hata, [], konu.id); assert.equal(konu.durum, "taslak"); assert.equal(konu.inceleme.egitmen.onay, false); assert.equal(konu.kazanimKimligi, null); assert.equal(konu.guncelle2027, true); }
  assert.deepEqual(taslaklar.map(t => t.konu.ders).sort(), ["mat", "tarih", "turkce"]);
});
test("2) matematik: metindeki işlem sonucu KODLA hesaplanır; yanlış sonuç yakalanır", () => {
  const r = kopya(MAT, k => { k.kontrol.hesaplar[0].beklenen = 17; }); assert.ok(r.hata.some(x => /hesap h1/.test(x)), r.hata.join("|"));
  assert.ok(kopya(MAT, k => { k.tam.ornekler[0].adimlar[2].hesapRef = "yok"; }).hata.some(x => /hesapRef/.test(x)));
  assert.ok(kopya(MAT, k => { k.kontrol.hesaplar[0].ifade = "process.exit()"; }).hata.length > 0);
});
test("3) tarih: metindeki her yıl kontrol.tarihler'de olmalı; listede olmayan yıl yakalanır", () => {
  const r = kopya(TAR, k => { k.tam.bolumler[0].govde += " 1935 yılında bir şey oldu."; }); assert.ok(r.hata.some(x => /1935/.test(x)), r.hata.join("|"));
  assert.ok(kopya(TAR, k => { k.kontrol.tarihler[0].ay = 13; }).hata.some(x => /ay/.test(x)));
});
test("4) dil: kural dışı ses olayı örneği yakalanır; 'at+ı' yumuşama sayılırsa hata", () => {
  assert.ok(kopya(TRK, k => { k.kontrol.dilOrnekleri[4].olay = "unsuz-yumusamasi"; }).hata.some(x => /d5/.test(x)));
  assert.ok(kopya(TRK, k => { k.kontrol.dilOrnekleri[0].sonuc = "kitapı"; }).hata.some(x => /d1/.test(x)));
});
test("5) fen birimi kapalı listeden olmalı; şema ihlalleri (bilinmeyen alan, 2 yoklama sorusu, uzun özet) yakalanır", () => {
  assert.ok(kopya(MAT, k => { k.kontrol.birimler.push({ id: "u1", deger: 3, birim: "kilo" }); }).hata.length > 0);
  assert.ok(kopya(MAT, k => { k.ekstra = 1; }).hata.some(x => /bilinmeyen/.test(x)));
  assert.ok(kopya(MAT, k => { k.yoklama.pop(); }).hata.length > 0);
  assert.ok(kopya(MAT, k => { k.kisa.metin = "a".repeat(901); }).hata.length > 0);
  assert.ok(kopya(MAT, k => { k.yoklama[0].secenekler[1] = "Hiçbiri"; }).hata.some(x => /hepsi|hiçbiri/i.test(x)));
});
test("6) ONAY KAPISI: yapay zekâ çıktısı yayinda/egitmen_onayli olamaz; eğitmen onayı + doğrulanmış tarihler + doğrulanmış kazanım + okunmuş resmî kaynak şart", () => {
  for (const d of ["egitmen_onayli", "yayinda"]) { const r = kopya(TAR, k => { k.durum = d; }); assert.ok(r.hata.some(x => /eğitmen onayı/.test(x)) && r.hata.some(x => /tarihler/.test(x)) && r.hata.some(x => /kazanım/.test(x)) && r.hata.some(x => /resmî kaynak/.test(x)), r.hata.join("|")); }
  const tam = kopya(TAR, k => { k.durum = "yayinda"; k.inceleme.egitmen = { onay: true, kim: "Eğitmen", tarih: "2026-12-20", not: "" }; k.kontrol.tarihler.forEach(t => { t.dogrulandi = true; }); k.kazanimDurumu = "dogrulandi"; k.kazanimKimligi = "TYT.TAR.1"; k.kaynaklar.forEach(s => { if (s.okundu === false) s.okundu = true; }); });
  assert.deepEqual(tam.hata, []);
});
test("7) kopya koruması: referans metinle 12 kelimelik ortak dizi yasak (referans klasörü varken)", () => {
  const d = path.join(KOK, "fabrika/konu/kaynak/referans-metin"); fs.mkdirSync(d, { recursive: true }); const f = path.join(d, "gecici-test.txt");
  try { fs.writeFileSync(f, taslaklar.find(t => t.konu.id === MAT).konu.tam.bolumler[0].govde); assert.ok(kopya(MAT).hata.some(x => /12 kelimelik/.test(x))); }
  finally { fs.rmSync(f, { force: true }); try { fs.rmdirSync(d); } catch (e) { } }
  assert.deepEqual(kopya(MAT).hata, []);
});
test("8) ders/sınav eşlemesi index.html SUBJ ile aynı; mobil katalogla 21 ders anahtarı aynı", () => {
  assert.equal(Object.keys(DERSLER).length, 21);
  const dart = fs.readFileSync(path.join(KOK, "mobile/lib/veri/katalog.dart"), "utf8");
  for (const k of Object.keys(DERSLER)) assert.ok(dart.includes(`'${k}'`) || dart.includes(`"${k}"`), k);
  assert.ok(kopya(MAT, k => { k.sinav = "AYT"; k.id = "ayt-mat-x"; }).hata.some(x => /sınavı/.test(x)));
});
test("9) üretilen sunucu modülü güncel (fabrika/konu/modul-uret.mjs --kontrol)", () => {
  assert.match(execFileSync("node", ["fabrika/konu/modul-uret.mjs", "--kontrol"], { cwd: KOK, encoding: "utf8" }), /güncel 3/);
});
test("10) SIZINTI: tam metin yalnız korunan klasörlerde; herkese açık izlenen hiçbir dosyada bölüm gövdesi yok (statik JSON dahil)", () => {
  const izlenen = execFileSync("git", ["ls-files", "-co", "--exclude-standard"], { cwd: KOK, encoding: "utf8" }).split("\n").filter(Boolean);
  const acik = izlenen.filter(f => !KORUNAN_KLASORLER.some(k => f === k || f.startsWith(k + "/")) && !f.startsWith("node_modules") && fs.existsSync(path.join(KOK, f)) && fs.statSync(path.join(KOK, f)).size < 5e6);
  const imzalar = taslaklar.flatMap(t => t.konu.tam.bolumler.map(b => b.govde.slice(0, 60)));
  for (const f of acik) { const ic = fs.readFileSync(path.join(KOK, f), "utf8"); for (const s of imzalar) assert.equal(ic.includes(s), false, `${f}: tam metin herkese açık yolda`); }
  assert.ok(acik.length > 20);
});

test("11) ücretsiz tam konu: ders başına AÇIK kimlik; kimlik gerçek bir konuya işaret eder, ders eşleşir, değişiklik kaydı haritayla birebir (sıraya bağlı değil)", async () => {
  const { UCRETSIZ_TAM_KONU, UCRETSIZ_DEGISIKLIK } = await import("../lib/konu-ucretsiz.js");
  const { KONULAR } = await import("../lib/konu-icerik/index.js");
  for (const [ders, id] of Object.entries(UCRETSIZ_TAM_KONU)) {
    const k = KONULAR.find(x => x.id === id);
    assert.ok(k, id + " konusu yok"); assert.equal(k.ders, ders);
    const son = UCRETSIZ_DEGISIKLIK.filter(d => d.ders === ders).pop();
    assert.ok(son && son.konu === id, ders + ": değişiklik kaydının son satırı haritayla aynı olmalı");
  }
  for (const d of UCRETSIZ_DEGISIKLIK) assert.ok(d.tarih && d.neden && d.karar);
});

test("12) HERKESE AÇIK DEPO KURALI: izlenen konu JSON'ları yalnız taslak/incelemede olabilir; onaylı/yayında (ücretli) içerik depoya girmez — özel depoya (D1 konu_icerik) yüklenir", () => {
  const dir = path.join(KOK, "fabrika/konu/taslak");
  for (const f of fs.readdirSync(dir).filter(x => x.endsWith(".json"))) {
    const k = JSON.parse(fs.readFileSync(path.join(dir, f), "utf8"));
    assert.ok(["taslak", "incelemede"].includes(k.durum), `${f}: durum '${k.durum}' — onaylı/yayında içerik herkese açık depoya girmez (docs/konu-ozel-depo.md)`);
  }
});
test("13) depo SQL üretici: sha256 içerikle eşleşir, SQL ÜRETİR ama çalıştırmaz", () => {
  const f = path.join(KOK, "fabrika/konu/taslak/tyt-mat-uslu-sayilar.json");
  const cikti = execFileSync("node", [path.join(KOK, "fabrika/konu/depo-sql-uret.mjs"), f, "--kim", "test"], { encoding: "utf8" });
  const k = JSON.parse(fs.readFileSync(f, "utf8")), h = createHash("sha256").update(JSON.stringify(k)).digest("hex");
  assert.ok(cikti.includes(h)); assert.match(cikti, /ÜRETİLDİ, UYGULANMADI/); assert.match(cikti, /INSERT INTO konu_icerik /);
});

test("14) MEB eşleme şablonu: belge okunmadıkça HİÇBİR kazanım kodu/sayfa dolu olamaz; taslaklar kaynak_bekliyor kalır", () => {
  const m = JSON.parse(fs.readFileSync(path.join(KOK, "fabrika/konu/kaynak/meb-eslesme.json"), "utf8"));
  if (!m.belge.sha256) for (const e of m.esleme) { assert.equal(e.doldu, false); assert.equal(e.kazanimKimligi, null); assert.equal(e.belgeSayfasi, null); }
  for (const e of m.esleme) { const k = JSON.parse(fs.readFileSync(path.join(KOK, "fabrika/konu/taslak", e.konu + ".json"), "utf8")); if (!e.doldu) { assert.equal(k.kazanimKimligi, null); assert.equal(k.kazanimDurumu, "kaynak_bekliyor"); } assert.equal(k.inceleme.egitmen.onay, false); }
  execFileSync("node", [path.join(KOK, "fabrika/konu/kaynak/meb-isle.mjs"), "--kontrol"], { encoding: "utf8" });
});
