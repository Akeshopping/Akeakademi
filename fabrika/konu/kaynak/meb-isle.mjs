// MEB eşleme şablonunu denetler ve (--yaz ile) taslak konulara işler. HİÇBİR ŞEY UYDURMAZ: boş alan = "kaynak_bekliyor" kalır.
// Kullanım: node fabrika/konu/kaynak/meb-isle.mjs --kontrol | --yaz
// --yaz: yalnız doldu:true kayıtlar için kazanimKimligi + kaynaklar[0].okundu yazar ve kazanimDurumu'nu "eslendi" yapar.
//        "dogrulandi" ASLA otomatik verilmez: o, eğitmen onayıyla elle verilir (dogrula.mjs onay kapısı).
import fs from "node:fs"; import path from "node:path"; import { fileURLToPath } from "node:url";
const KOK = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../../.."), M = path.join(KOK, "fabrika/konu/kaynak/meb-eslesme.json");
const m = JSON.parse(fs.readFileSync(M, "utf8")), hatalar = [], yaz = process.argv.includes("--yaz");
const bel = m.belge;
const dolu = m.esleme.filter(e => e.doldu);
if (dolu.length) { if (bel.dosyaAdi !== "26164023_2026_yks.pdf") hatalar.push("belge.dosyaAdi resmî dosya adı olmalı"); if (!/^[0-9a-f]{64}$/.test(bel.sha256 || "")) hatalar.push("belge.sha256 (sizin eklediğiniz dosyanın özeti) şart"); if (!(bel.sayfaSayisi > 0) || !bel.okunduTarih || !bel.okuyan) hatalar.push("belge.sayfaSayisi/okunduTarih/okuyan şart"); }
for (const e of dolu) {
  const k = e.konu;
  if (!e.kazanimKimligi || typeof e.kazanimKimligi !== "string") hatalar.push(`${k}: kazanimKimligi boş`);
  if (!Number.isInteger(e.belgeSayfasi) || e.belgeSayfasi < 1 || (bel.sayfaSayisi && e.belgeSayfasi > bel.sayfaSayisi)) hatalar.push(`${k}: belgeSayfasi geçersiz`);
  if (!e.kapsamSiniri || e.kapsamSiniri.split(/\s+/).length > 40) hatalar.push(`${k}: kapsamSiniri kendi cümlenle yazılmalı (en çok 40 sözcük; belge metni kopyalanmaz)`);
  const taslak = path.join(KOK, "fabrika/konu/taslak", k + ".json");
  if (!fs.existsSync(taslak)) { hatalar.push(`${k}: taslak dosyası yok`); continue; }
  const t = JSON.parse(fs.readFileSync(taslak, "utf8")), bolumler = new Set(t.tam.bolumler.map(b => b.id));
  for (const b of bolumler) if (!(b in (e.bolumEslesmesi || {})) || !e.bolumEslesmesi[b]) hatalar.push(`${k}: ${b} bölümünün kazanım eşlemesi boş (kapsam dışıysa kapsamDisiOgeler'e yaz)`);
  if (yaz && !hatalar.length) {
    t.kazanimKimligi = e.kazanimKimligi; t.kazanimDurumu = "eslendi";
    const r = t.kaynaklar.find(x => x.tur === "resmi-cerceve"); if (r) { r.okundu = true; r.not = `Sayfa ${e.belgeSayfasi}; kapsam sınırı: ${e.kapsamSiniri}. Belge 2026 içindir; 2027 için kesin değil. Eğitmen doğrulaması bekliyor.`; }
    fs.writeFileSync(taslak, JSON.stringify(t, null, 2) + "\n");
  }
}
console.log(`dolu kayıt: ${dolu.length}/${m.esleme.length} · kaynak_bekliyor: ${m.esleme.length - dolu.length}`);
if (hatalar.length) { console.error(hatalar.join("\n")); process.exit(1); }
if (yaz && dolu.length) console.log("işlendi (kazanimDurumu: eslendi; dogrulandi için eğitmen onayı gerekir). Sonra: node fabrika/konu/modul-uret.mjs --yaz");
