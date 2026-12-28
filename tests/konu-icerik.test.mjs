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
test("6) ONAY KAPISI: yapay zekâ çıktısı yayinda/egitmen_onayli olamaz; eğitmen onayı + doğrulanmış tarihler + doğrulanmış kazanım şart; 'okundu' (belge incelendi) bunların yerine GEÇMEZ", () => {
  /* okundu = resmî belge incelendi. Onay değildir: okundu=true iken de eğitmen onayı, tarih ve kazanım hataları sürer. */
  for (const d of ["egitmen_onayli", "yayinda"]) { const r = kopya(TAR, k => { k.durum = d; }); assert.ok(r.hata.some(x => /eğitmen onayı/.test(x)) && r.hata.some(x => /tarihler/.test(x)) && r.hata.some(x => /kazanım/.test(x)), r.hata.join("|")); assert.ok(!r.hata.some(x => /resmî kaynak okunmuş/.test(x)), "belge okunduğu için bu hata yok"); }
  /* belge okunmamışsa (okundu=false) ayrıca hata verir */
  const okunmamis = kopya(TAR, k => { k.durum = "yayinda"; k.kaynaklar.forEach(s => { if (s.tur === "resmi-cerceve") s.okundu = false; }); });
  assert.ok(okunmamis.hata.some(x => /resmî kaynak okunmuş/.test(x)), okunmamis.hata.join("|"));
  const tam = kopya(TAR, k => { k.durum = "yayinda"; k.inceleme.egitmen = { onay: true, kim: "Eğitmen", tarih: "2026-12-20", not: "" }; k.kontrol.tarihler.forEach(t => { t.dogrulandi = true; }); k.kazanimDurumu = "dogrulandi"; k.kazanimKimligi = "TYT.TAR.1"; });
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
test("14) MEB eşleme: belge özeti + üç pilot 'eşlendi/inceleme bekliyor'; kimlik atanmaz, taslak kaynak_bekliyor kalır, onay yok, 2027 iddiası yok", () => {
  const m = JSON.parse(fs.readFileSync(path.join(KOK, "fabrika/konu/kaynak/meb-eslesme.json"), "utf8"));
  assert.match(m.belge.sha256, /^[0-9a-f]{64}$/); assert.equal(m.belge.sayfaSayisi, 581); assert.equal(m.belge.kaynakSurumu, 2026);
  assert.equal(m.esleme.length, 3);
  for (const e of m.esleme) {
    // Taslağa OTOMATİK işlenmesin: doldu=false, kimlik atanmadı, eski belgeSayfasi boş (PDF/basılı sayfa ayrı alanlarda)
    assert.equal(e.doldu, false); assert.equal(e.kazanimKimligi, null); assert.equal(e.belgeSayfasi, null);
    assert.ok(["eslendi_inceleme_bekliyor", "belgede_bulunamadi_inceleme_bekliyor"].includes(e.durum), `${e.konu}: durum`);
    assert.ok(!/dogrulandi|birebir doğrulandı|onaylandı/i.test(e.durum));
    for (const r of e.referanslar) { assert.ok(Number.isInteger(r.pdfSayfasi) && Number.isInteger(r.basiliSayfa), `${e.konu}: pdfSayfasi ve basiliSayfa ayrı alan`); assert.ok(r.pdfSayfasi <= m.belge.sayfaSayisi); assert.ok(r.belgeKazanimNo); }
    const k = JSON.parse(fs.readFileSync(path.join(KOK, "fabrika/konu/taslak", e.konu + ".json"), "utf8"));
    assert.equal(k.kazanimKimligi, null); assert.equal(k.kazanimDurumu, "kaynak_bekliyor"); assert.equal(k.inceleme.egitmen.onay, false); assert.equal(k.durum, "taslak");
    for (const b of k.tam.bolumler) assert.ok(e.bolumEslesmesi[b.id], `${e.konu}: ${b.id} bölüm eşlemesi/bulunamadı kaydı yok`);
  }
  const ses = m.esleme.find(e => e.konu === "tyt-turkce-ses-olaylari");
  assert.equal(ses.referanslar.length, 0); assert.match(ses.eslemeNotu, /kazanım bulunamadı/); assert.match(ses.eslemeNotu, /YKS kapsamı dışı olduğu anlamına GELMEZ/);
  const uslu = m.esleme.find(e => e.konu === "tyt-mat-uslu-sayilar"); assert.match(uslu.eslemeNotu, /birebir doğrulandı.*değildir/);
  const tar = m.esleme.find(e => e.konu === "tyt-tarih-milli-mucadele-hazirlik");
  assert.deepEqual(tar.referanslar.map(r => r.belgeKazanimNo), ["2.1", "1.4"]); // Millî Mücadele 2.1 ve Mondros 1.4 AYRI referanslar
  assert.equal(JSON.parse(fs.readFileSync(path.join(KOK, "fabrika/konu/taslak/tyt-tarih-milli-mucadele-hazirlik.json"), "utf8")).ders, "tarih"); // ders adı PDF başlığına bakılarak değiştirilmedi
  assert.ok(!/2027 kapsamı (içinde|dahil|var)/i.test(JSON.stringify(m)));
  execFileSync("node", [path.join(KOK, "fabrika/konu/kaynak/meb-isle.mjs"), "--kontrol"], { encoding: "utf8" });
});
test("15) Pilot 3: Misak-ı Millî 'başka kazanım' denmez (PDF s.104 2.1-f), adet=kimlik sayısı, eksik başlıklar inceleme listesinde, tarihler doğrulanmış gösterilmez", () => {
  const k = JSON.parse(fs.readFileSync(path.join(KOK, "fabrika/konu/taslak/tyt-tarih-milli-mucadele-hazirlik.json"), "utf8"));
  assert.equal(k.ilgiliSoru.adet, k.ilgiliSoru.kimlikler.length);
  assert.equal(k.ilgiliSoru.kimlikDurumu, "ai-onerisi");
  assert.ok(!/Misak-ı Millî[^.]*başka kazanım/.test(k.ilgiliSoru.kapsamDisi), "Misak-ı Millî 2.1-f içindedir");
  assert.match(k.ilgiliSoru.kapsamDisi, /2\.1-f/);
  const l = k.inceleme.incelemeListesi, tum = JSON.stringify(l.taslaktaEksikOgeler);
  assert.equal(l.durum, "inceleme_bekliyor");
  for (const a of ["Havza", "Yerel kongreler", "Bristol", "Amasya Görüşmeleri", "Misak-ı Millî", "Wilson", "Paris Barış"]) assert.ok(tum.includes(a), `inceleme listesinde ${a} yok`);
  for (const o of l.taslaktaEksikOgeler) { assert.ok([103, 104].includes(o.pdfSayfasi)); assert.ok(["1.4", "2.1"].includes(o.belgeKazanimNo)); }
  assert.ok(k.kontrol.tarihler.every(t => t.dogrulandi === false), "PDF tarih vermez: hiçbiri doğrulanmış gösterilemez");
  assert.equal(k.inceleme.egitmen.onay, false); assert.equal(k.durum, "taslak"); assert.equal(k.kazanimDurumu, "kaynak_bekliyor");
  const kay = k.kaynaklar.find(x => x.tur === "resmi-cerceve");
  assert.equal(kay.okundu, true); assert.match(kay.not, /eğitmen onayı değildir/);
});
test("16) üç pilotta ilgiliSoru.adet = yapay zekâ önerisi kimlik sayısı; kapsamDisi bunu ve sunucu sayısını söyler; okundu eğitmen onayı değildir; istemci adet'i göstermez", () => {
  for (const id of [MAT, TRK, TAR]) {
    const k = JSON.parse(fs.readFileSync(path.join(KOK, `fabrika/konu/taslak/${id}.json`), "utf8"));
    assert.equal(k.ilgiliSoru.adet, k.ilgiliSoru.kimlikler.length, id);
    assert.equal(k.ilgiliSoru.kimlikDurumu, "ai-onerisi", id);
    assert.match(k.ilgiliSoru.kapsamDisi, /adet = yapay zekâ önerisi kimlik sayısı/, id);
    assert.match(k.ilgiliSoru.kapsamDisi, /uygunSayi/, id);
    const kay = k.kaynaklar.find(x => x.tur === "resmi-cerceve");
    assert.equal(kay.okundu, true, id); assert.match(kay.not, /eğitmen onayı değildir/, id);
    assert.equal(k.inceleme.egitmen.onay, false, id); assert.equal(k.kazanimDurumu, "kaynak_bekliyor", id);
  }
  assert.ok(kopya(MAT, k => { k.ilgiliSoru.adet = 3; }).hata.some(x => /adet/.test(x)), "adet kimlik sayısıyla uyuşmazsa doğrulayıcı reddeder");
  /* web adayında uygulamanın konu ekranı yoktur; o durumda uygulamanın bu uca hiç bağlanmadığı doğrulanır. Ekran varsa denetim aynen uygulanır. */
  const dartKonu = ["mobile/lib/ui/konu.dart", "mobile/lib/veri/konu.dart"], dartVar = dartKonu.filter(f => fs.existsSync(path.join(KOK, f)));
  if (!dartVar.length) for (const f of fs.readdirSync(path.join(KOK, "mobile/lib"), { recursive: true }).filter(f => f.endsWith(".dart"))) assert.ok(!/api\/konu|ilgiliSoru/.test(fs.readFileSync(path.join(KOK, "mobile/lib", f), "utf8")), `${f}: konu ekranı olmadan konu ucu`);
  else assert.equal(dartVar.length, 2);
  for (const f of ["index.html", ...dartVar]) assert.ok(!/ilgiliSoru\s*[\.\[]\s*['"]?adet|ilgiliSoru\W+adet/.test(fs.readFileSync(path.join(KOK, f), "utf8")), `${f} ilgiliSoru.adet göstermemeli`);
});
test("17) önerilen soru kimlikleri gerçekten var: statik banka (index.html) ∪ sorular/*.json; ders ve konu etiketi uyuyor (tarih-71/72 → tarih-11-71/72 hatası)", async () => {
  const vm = await import("node:vm");
  /* gömülü banka artık index.html'de cevapsız bir literal (WEB_BANKA işaretleri arasında); kimlik/ders/konu denetimi için yeterli */
  const H = fs.readFileSync(path.join(KOK, "index.html"), "utf8"), b0 = H.indexOf("/* WEB_BANKA_BASLA"), b1 = H.indexOf("/* WEB_BANKA_BITIS */");
  assert.ok(b0 >= 0 && b1 > b0, "WEB_BANKA işaretleri bulunamadı");
  const k0 = H.indexOf("/* ===== Konu adlarını tek tipe getir"), k1 = H.indexOf("GENS.forEach(g => { g.t = KONU_ESLE((g.subs || [])[0], g.t); });\n})();", k0);
  assert.ok(k0 > b1 && k1 > k0, "KONU_ESLE bloğu bulunamadı");
  const banka = vm.runInNewContext(H.slice(b0, b1) + "\nconst GENS = [];\n" + H.slice(k0, k1) + "GENS.forEach(g => { g.t = KONU_ESLE((g.subs || [])[0], g.t); });\n})();\n;BANK", {}, { timeout: 5000 });   // sayfanın kendi konu eşlemesi (tarayıcı gerektirmez)
  assert.ok(banka && banka.length > 500, "statik banka yüklenemedi");
  const kayit = new Map(banka.map(b => [b.id, b]));
  const dizin = path.join(KOK, "sorular");
  for (const f of fs.readdirSync(dizin).filter(x => x.endsWith(".json"))) {
    let d; try { d = JSON.parse(fs.readFileSync(path.join(dizin, f), "utf8")); } catch (e) { continue; }
    for (const q of Array.isArray(d) ? d : []) if (q && q.id && !kayit.has(q.id)) kayit.set(q.id, q);
  }
  for (const id of [MAT, TRK, TAR]) {
    const k = JSON.parse(fs.readFileSync(path.join(KOK, `fabrika/konu/taslak/${id}.json`), "utf8"));
    for (const kid of k.ilgiliSoru.kimlikler) {
      const q = kayit.get(kid);
      assert.ok(q, `${id}: "${kid}" kimliği soru bankasında yok (yanlış yazılmış kimlik, sunucu sayısını düşürür)`);
      assert.equal(q.s, k.ilgiliSoru.ders, `${id}/${kid}: ders uyuşmuyor`);
      assert.ok(k.ilgiliSoru.konular.includes(q.t), `${id}/${kid}: konu etiketi "${q.t}" ilgiliSoru.konular içinde değil`);
    }
  }
  const tar = JSON.parse(fs.readFileSync(path.join(KOK, `fabrika/konu/taslak/${TAR}.json`), "utf8")).ilgiliSoru.kimlikler;
  assert.ok(tar.includes("tarih-11-71") && tar.includes("tarih-11-72") && !tar.includes("tarih-71") && !tar.includes("tarih-72"));
});
