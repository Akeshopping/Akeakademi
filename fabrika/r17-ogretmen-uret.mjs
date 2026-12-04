// r17: öğretmene verilecek TEK güncel paket (taslak; öğrenciye yayımlanmadı). Kanonik cikti/ dosyalarına YAZMAZ.
//   rapor/r17-ogretmen-paketi.md  (anahtarsız: A) r16'daki 42 güncel soru, B) 3 öneri sürümü ayrı bölümde)
//   rapor/r17-ogretmen-anahtar.md (ayrı anahtar: cevap, d, durum, ikinci cevap riski, öneri anahtarları)
import fs from "node:fs";
import { ONERI, KOR_DOSYA, KARAR, COZUM } from "./yazim/r17-oneriler.mjs";
const H = "ABCDE";
const oku = n => JSON.parse(fs.readFileSync(new URL(`./cikti/${n}.json`, import.meta.url), "utf8"));
const yaz = (n, s) => fs.writeFileSync(new URL(`./rapor/${n}`, import.meta.url), s);
const QS = new Map(oku("r16-tum-sorular").map(q => [q.id, q]));
const env = oku("r17-sozel-42-envanter"), K = env.kayitlar;
const BASLIK = "TASLAK, öğrenciye yayımlanmadı";
const alanlar = ek => `**Cevabınız:** ☐A ☐B ☐C ☐D ☐E   **Eminlik:** ☐düşük ☐orta ☐yüksek
**Başka doğru olabilecek şık (hangisi, neden):** ________
**Şıkların biçimi/uzunluğu yüzünden mi seçtiniz:** ☐evet ☐hayır
**Parçayı birebir tekrar eden şık var mı:** ☐yok ☐var: ________
**Zorluk kanaatiniz:** ☐kolay ☐orta ☐zor
**Karar:** ${ek}
**Not:** ________
`;
const blok = (baslik, q, ek, ust = "") => `---

### ${baslik}

${ust}**Parça:** ${q.p}

**Soru:** ${q.q}

${q.o.map((o, i) => `${H[i]}) ${o}  `).join("\n")}

${alanlar(ek)}`;
// ---- anahtarsız paket
const oneriler = KOR_DOSYA.map(id => ONERI.find(o => o.id === id));
let p = `# [${BASLIK}] AKE Akademi · sözel · öğretmen paketi (anahtarsız)

> **${BASLIK}.** Bu paketteki sorular öğrenci bankasına aktarılmadı, D1'e yazılmadı ve yayımlanmadı. Hiçbir soru "doğrulanmış", "yayına hazır" ya da "zor" olarak raporlanmıyor; karar sizindir.

**Bu dosyada cevap, doğru şık, açıklama, zorluk etiketi ve ekip notu yoktur.** Anahtar ayrı dosyadadır (\`r17-ogretmen-anahtar.md\`); sorulara cevap vermeden önce açmayın. Bu paket, önceki r17 öğretmen dosyalarının yerine geçen **tek güncel pakettir**.

**Bölümler:** **A)** r16'daki 42 sözel sorunun güncel sürümleri. **B)** Üç **öneri sürümü** (ayrı bölüm; A'daki aynı kimlikli mevcut sürümden farklı metindir, karıştırmayın).

Her soru için: cevabınızı işaretleyin; eminlik; doğru olabilecek ikinci şık; şıkların uzunluğu/biçimi yüzünden mi seçtiniz; parçayı birebir tekrar eden şık var mı; zorluk kanaatiniz; kararınız.

## Bölüm A · güncel 42 soru (r16)

${K.map(k => blok(`A${k.sira}. ${k.id}`, QS.get(k.id), "☐olduğu gibi onay ☐küçük düzeltme ☐revize ☐çıkar", k.id === "z2-turkce-017" ? "**Durum:** bu kimlik için yeni kurgu veya öğretmen kararı bekleniyor; bu soru için yeni öneri sunulmadı.\n\n" : "")).join("\n")}

## Bölüm B · üç ÖNERİ SÜRÜMÜ (mevcut soru değildir)

> **Aşağıdaki üç soru yalnız ÖNERİDİR.** Aynı kimlikli mevcut sürüm Bölüm A'dadır; metinleri farklıdır. Önce öneriyi anahtarsız çözün, sonra mevcut sürümle karşılaştırıp karar verin. Öneri sürümleri kanonik değildir, uygulanmadı.

${oneriler.map((O, i) => { const q = { ...QS.get(O.id), q: O.q, o: O.o, a: O.a }; return blok(`B${i + 1}. ${O.id} · ÖNERİ SÜRÜMÜ`, q, "☐öneriyi uygula ☐mevcut sürümü koru ☐öneriyi revize et ☐ikisini de çıkar", "**Bu bir öneri sürümüdür; Bölüm A'daki mevcut sürüm değildir.**\n\n"); }).join("\n")}`;
yaz("r17-ogretmen-paketi.md", p);
// ---- ayrı anahtar
const a = [];
a.push(`# [${BASLIK}] AKE Akademi · sözel · öğretmen paketi anahtarı (ayrı dosya)\n`);
a.push(`> **${BASLIK}.** Öğretmen \`r17-ogretmen-paketi.md\` dosyasını çözdükten sonra açsın. Bu dosya cevap, etiket ve ekip notu içerir. Öğretmen onayı değildir; ekip içi kör çözüm kayıtları bağımsız onay ya da yayın uygunluğu değildir.\n`);
a.push("## Bölüm A · 42 güncel soru\n");
a.push("| A# | Soru | Doğru | d etiketi | Durum | İkinci cevap riski | Ekip içi kör çözüm (güncel sürüm) |\n|---|---|---|---|---|---|---|");
for (const k of K) a.push(`| A${k.sira} | ${k.id} | ${k.dogru} | ${k.etiket} | ${k.durum}${k.id === "z2-turkce-017" ? " (yeni kurgu veya öğretmen kararı bekliyor)" : ""} | ${k.ikinciSeviye} | ${k.kor.durum.startsWith("güncel") ? "var (ekip içi)" : "yok"} |`);
a.push("\n### Doğru şık metni ve gerekçe\n");
for (const k of K) a.push(`- **A${k.sira} ${k.id} · ${k.dogru}:** ${k.dogruMetin} — ${k.dogruNeden} İkinci cevap riski (${k.ikinciSeviye}): ${k.ikinciMetin}`);
a.push("\n## Bölüm B · üç öneri sürümünün anahtarı\n");
a.push("| B# | Soru | Önerilen doğru şık | Mevcut doğru şık | Karar (ekip) | Ekip içi kör çözüm (öneri) |\n|---|---|---|---|---|---|");
oneriler.forEach((O, i) => a.push(`| B${i + 1} | ${O.id} | ${H[O.a]} | ${H[QS.get(O.id).a]} | ${KARAR[O.id].karar} | cevap ${COZUM[O.id].cevap}, anahtarla uyuştu (ekip içi, bağımsız değil) |`));
a.push("");
oneriler.forEach((O, i) => {
  a.push(`### B${i + 1} · ${O.id} · doğru ${H[O.a]}\n`);
  a.push("| Şık | Metin | Gerekçe |\n|---|---|---|");
  O.o.forEach((o, j) => a.push(`| ${H[j]}${j === O.a ? " ✔" : ""} | ${o} | ${O.g[j]} |`));
  a.push(`\nÖlçülen beceri: ${O.beceriYeni} (mevcut sürüm: ${O.beceriMevcut}) · İkinci cevap riski: **${O.ikinci}.** ${O.ikinciNot}\n`);
});
a.push("## `z2-turkce-017`\nYeni öneri sunulmadı. Mevcut sürüm (Bölüm A) kalır; bu kimlik yeni kurgu veya öğretmen kararı bekliyor.\n");
yaz("r17-ogretmen-anahtar.md", a.join("\n"));
console.log("öğretmen paketi + anahtar yazıldı:", K.length, "soru,", oneriler.length, "öneri");
