// r17: 5 revizyon adayı için mevcut ↔ önerilen sürüm. Üç dosya üretir (kanonik cikti/ dosyalarına YAZMAZ):
//   rapor/r17-oneri-yan-yana.md      (gerekçeli; cevaplar içerir)
//   rapor/r17-oneri-kor-inceleme.md  (yalnız önerilen sürümler; anahtarsız, gerekçesiz)
//   rapor/r17-oneri-kor-anahtar.md   (ayrı anahtar + şık gerekçeleri)
import fs from "node:fs";
import crypto from "node:crypto";
import { ONERI, KOR_SIRA, KOR_DOSYA, KARAR, COZUM, GERI_CEKILEN } from "./yazim/r17-oneriler.mjs";
import { olc } from "./rapor/r11-sik-olcum.mjs";
const H = "ABCDE";
const oku = n => JSON.parse(fs.readFileSync(new URL(`./cikti/${n}.json`, import.meta.url), "utf8"));
const yaz = (n, s) => fs.writeFileSync(new URL(`./rapor/${n}`, import.meta.url), s);
const tum = new Map(oku("r16-tum-sorular").map(q => [q.id, q]));
const env = oku("r17-sozel-42-envanter"), K = new Map(env.kayitlar.map(k => [k.id, k]));
const AILE = {
  "z3-turkce-015": "Ana düşünce ailesi (4 soru) aynı kalır; bu soru 'son cümleyi bul'dan 'ana düşünce ↔ ayrıntı ↔ karşı görüş' ayrımına döner.",
  "z4-turkce-010": "Veri yorumu ailesinde kalır; nedensellik ailesine (5) eklenmez, çünkü nedensellik şıkkı kondurulmadı.",
  "z2-turkce-017": "Mevcut kanonik sürüm kalır; nedensellik ailesi 5 soru olarak sürer ve z2-turkce-010 / z2-turkce-004 ile aynı 'üçüncü etken' becerisini ölçmeye devam eder. Bu ID yeni kurgu veya öğretmen kararı bekliyor (ör. farklı örnek ya da farklı beceri; aileyi küçültme kararı öğretmenindir).",
  "z3-turkce-010": "Yazarın tutumu ailesi 4 → 3 olur (z2-turkce-003 ile aynı kalıptan ayrılır); 'argüman yöntemi' becerisi bu aileye yeni bir ayrıntı katar.",
  "z3-turkce-016": "Yazarın tutumu ailesi 3 → 2 olur; paragraf tamamlama ailesi 1 → 2 olur (z2-turkce-011 ile).",
};
const oz = (q) => { const r = olc(q); const d = r.biçim.length ? r.biçim.join("; ") : "yok"; return { satir: `uzunluklar ${r.uzunluklar.join("/")} · doğru ${r.dogruHarf} · doğru/ortalama ${r.oran} · tek başına en uzun ${r.tekUzun ? "EVET" : "hayır"} · biçim ipucu: ${d} · metinle sözcük örtüşmesi (A–E) ${r.ortusme.join("/")} (en yüksek şık doğru mu: ${r.ortEnYuksek ? "EVET" : "hayır"})`, r }; };
export const ozetOneri = O => crypto.createHash("sha1").update(JSON.stringify({ id: O.id, q: O.q, o: O.o, a: O.a })).digest("hex").slice(0, 16);
export const korDurum = O => { const c = COZUM[O.id]; if (!c) return { gecerli: false, metin: "kör çözüm yok" }; const ayni = ozetOneri(O) === c.ozet; if (ayni && c.cevap !== H[O.a]) throw new Error(O.id + ": çözüm cevabı anahtarla uyuşmuyor");
  return ayni ? { gecerli: true, metin: `ekip içi kör çözüm (1 Aralık ${c.k === 1 || c.k === 3 ? "21:10" : "20:40"}, K${c.k}): cevap ${c.cevap}, anahtarla uyuştu; çözülen sürüm bu sürümle birebir aynı. Bağımsız değil (çözücüler aynı parçaların eski sürümlerini görmüştü); öğretmen onayı ya da yayın uygunluğu değildir` }
    : { gecerli: false, metin: `kör çözüm kaydı (K${c.k}, cevap ${c.cevap}) önceki sürüme aitti; öneri sonradan değişti, kayıt BU sürüm için geçersiz; yeni anahtarsız çözüm gerekir` }; };
const kayit = [];
for (const O of ONERI) {
  const c = tum.get(O.id); if (!c) throw new Error("yok: " + O.id);
  if (O.parcaAyni && O.p) throw new Error("parça aynı denmiş ama p verilmiş");
  const n = { ...c, q: O.q, o: O.o, a: O.a, p: c.p };
  kayit.push({ O, c, n, kayitEnv: K.get(O.id) });
}
// 1) yan yana
const y = [];
y.push("# r17 · beş revizyon adayı: mevcut ve önerilen sürüm yan yana\n");
y.push("> **Bu dosya cevap içerir (✔ işaretleri); kör çözüm için AÇMAYIN.** Kör çözümcü için ayrı dosya: `r17-oneri-kor-inceleme.md` (yalnız önerilen sürümler, cevapsız). Anahtar ve şık gerekçeleri: `r17-oneri-kor-anahtar.md`.\n");
y.push("**Durum:** öneridir. Kanonik soru dosyaları (`cikti/r16-*.json`), D1, yayın ve `main` DEĞİŞMEDİ; önerilen sürümler yalnız bu üç dosyada durur. Mevcut sorular topluca yeniden yazılmadı: yalnız envanterde ayrılan 5 aday.\n");
y.push("**Dürüst sınırlar:**");
y.push("- Önerilen sürümler ekip içinde anahtarsız çözüldü: ilk tur 1 Aralık 20:40 (K1 E, K2 C, K3 E, K4 D, K5 A), düzeltilen K1 ve yeni K3 taslağı 21:10 (K1 E, K3 D); tümü anahtarla eşleşti. Çözücüler aynı parçaların eski sürümlerini daha önce görmüştü: bu **bağımsız çözüm değildir, öğretmen onayı değildir, yayın uygunluğu değildir.** K3'ün ilk (kramp) sürümü geri çekildi, kaydı hiçbir güncel sürüm için geçerli değil. K3'ün ikinci taslağı da uygulanmaz: eşleşme, taslağın yeterli bir kontrol olduğunu göstermez.");
y.push("- Hiçbir soru bu aşamada 'yayına hazır' değildir; K2 ve K5 öğretmen incelemesi için adaydır. Mevcut sürümler için kayıtlı ekip içi kör çözümler, önerilen sürümlerin uygulandığı sorularda o sorular için geçersiz olur.");
y.push("- Yüzey ölçümü (uzunluk, biçim, sözcük örtüşmesi) otomatiktir; anlam ipucunu ölçmez. Öneriyi yazan ve ölçen aynı modeldir. **Uzunluk eşitliği kalite kanıtı değildir:** bu önerilerde asıl hedef, her sorunun hangi okuma becerisini daha iyi ölçtüğü ve ikinci cevap riskidir.");
y.push("- 'd' etiketi hiçbirinde değişmedi (hepsi orta/2). Etiket yükseltilmedi; yeni sürümlerin zorluğu için kör çözüm ve öğrenci verisi gerekir.");
y.push("- Hepsi öğretmen kararıdır: kabul, kısmen kabul ya da reddedilebilir. Öğretmen onayı ya da yayın uygunluğu iddiası yoktur.\n");
y.push("## Özet\n");
y.push("| Soru | K | Karar | Mevcut beceri | Önerilen beceri | İkinci cevap riski | Doğru şık (mevcut → önerilen) | Ekip içi kör çözüm (öneri) |\n|---|---|---|---|---|---|---|---|");
for (const { O, c } of kayit) y.push(`| ${O.id} | K${KOR_SIRA.indexOf(O.id) + 1} | **${KARAR[O.id].karar}** | ${O.beceriMevcut} | ${O.beceriYeni} | ${O.ikinci} | ${H[c.a]} → ${H[O.a]} | ${korDurum(O).gecerli ? "geçerli" : "geçersiz / yok"} |`);
y.push("");
for (const { O, c, n, kayitEnv } of kayit) {
  const eski = oz(c), yeni = oz(n);
  y.push(`## ${O.id} (${kayitEnv.aile}, d=${c.d})\n`);
  y.push(`**Mevcut sürümün sorunu:** ${kayitEnv.rev.sorun}\n`);
  y.push("| | Mevcut (r16) | Önerilen |\n|---|---|---|");
  y.push(`| Parça | ${c.p} | ${O.parcaAyni ? "(aynı)" : "?"} |`);
  y.push(`| Kök | ${c.q} | ${O.q === c.q ? "(aynı)" : O.q} |`);
  for (let i = 0; i < 5; i++) y.push(`| ${H[i]} | ${c.o[i]}${i === c.a ? " ✔" : ""} | ${O.o[i]}${i === O.a ? " ✔" : ""} |`);
  y.push(`| Doğru şık | ${H[c.a]} | ${H[O.a]} |\n`);
  y.push(`**Ne değişti:** ${O.degisen}\n`);
  y.push(`**Hangi beceri:** mevcut sürüm — ${O.beceriMevcut} Önerilen — ${O.beceriYeni}\n`);
  y.push(`**Karar: ${KARAR[O.id].karar}.** ${KARAR[O.id].neden}\n`);
  y.push(`**Olası ikinci cevap riski (önerilen sürüm): ${O.ikinci}.** ${O.ikinciNot}\n`);
  y.push(`**Aile etkisi:** ${AILE[O.id]}\n`);
  y.push(`**Yüzey ölçümü (yalnız yüzey; kalite kanıtı değil):**\n- Mevcut: ${eski.satir}\n- Önerilen: ${yeni.satir}\n`);
  y.push(`**Kör çözüm durumu:** mevcut sürüm — ${kayitEnv.kor.metin}. Önerilen sürüm — **kör çözüm:** ${korDurum(O).metin}.\n`);
}
y.push(`## Geri çekilen K3 önerisi (${GERI_CEKILEN.id}; kanonik değildir)\n`);
y.push(`Kök: ${GERI_CEKILEN.q}\n`);
GERI_CEKILEN.o.forEach((o, i) => y.push(`${H[i]}) ${o}${i === GERI_CEKILEN.a ? " ✔" : ""}`));
y.push(`\nEkip içi kör çözüm: ${GERI_CEKILEN.cevap} (anahtarla uyuştu), ama bu sürüm geri çekildi; kayıt hiçbir güncel sürüm için geçerli değil. Geri çekme gerekçeleri:\n`);
GERI_CEKILEN.neden.forEach(n => y.push(`- ${n}`));
y.push("");
y.push("## Ortak not\nİki öneri (z2-turkce-017, z3-turkce-016) doğru şıkta yine parçadaki fikri taşır; bu, 'sonuç' ve 'güçlendirme' kökünün doğası gereği. Şıkları ne kadar uzaklaştırırsak ikinci cevap riski o kadar artar; bu denge öğretmenin kararıdır.\n");
yaz("r17-oneri-yan-yana.md", y.join("\n"));
// 2) kör dosya (yalnız önerilen sürümler)
const b = [];
b.push("# AKE Akademi · sözel · önerilen beş yeni sürüm (kör inceleme)\n");
b.push("Bu dosyadaki üç soru **önerilen yeni sürümlerdir**; yayımlanmış ya da kanonik soru değildir. Daha önce aynı kimlikli soruyu çözmüş olsanız da buradaki metinler farklıdır; mümkünse önceki çözümü bırakıp bu sorunun metnine göre çözün.");
b.push("Numaralar (K1, K2, K5) bir önceki kör dosyayla aynıdır; K3 ve K4 bu dosyada yoktur.");
b.push("Lütfen anahtarsız çözün. Her soru için tek cevap yazın; ikinci bir şık da doğru olabilir diye düşünüyorsanız onu da yazın. Cevap, gerekçe ve anahtar başka dosyadadır; bu dosyada bulunmaz.\n");
KOR_SIRA.forEach((id, i) => {
  if (!KOR_DOSYA.includes(id)) return;
  const O = ONERI.find(x => x.id === id), c = tum.get(id);
  b.push(`## K${i + 1} · ${id}\n`);
  b.push(`**Parça:** ${c.p}\n`);
  b.push(`**Soru:** ${O.q}\n`);
  O.o.forEach((o, j) => b.push(`${H[j]}) ${o}`));
  b.push("\nCevabınız: ____    İkinci olası cevap (varsa): ____    Not: ____\n");
});
yaz("r17-oneri-kor-inceleme.md", b.join("\n"));
// 3) ayrı anahtar
const k = [];
k.push("# r17 · önerilen beş sürümün anahtarı ve şık gerekçeleri\n");
k.push("> **Kör çözümden önce AÇMAYIN.** Bu anahtar yalnız önerilen sürümler içindir; mevcut (r16) sorularla karıştırmayın.\n");
k.push("| K | Soru | Önerilen doğru şık | Doğru şık metni |\n|---|---|---|---|");
KOR_SIRA.forEach((id, i) => { const O = ONERI.find(x => x.id === id); k.push(`| K${i + 1} | ${id} | ${H[O.a]} | ${O.o[O.a]} |`); });
k.push("");
KOR_SIRA.forEach((id, i) => {
  const O = ONERI.find(x => x.id === id);
  k.push(`## K${i + 1} · ${id} · doğru ${H[O.a]}\n`);
  k.push("| Şık | Metin | Gerekçe |\n|---|---|---|");
  O.o.forEach((o, j) => k.push(`| ${H[j]}${j === O.a ? " ✔" : ""} | ${o} | ${O.g[j]} |`));
  k.push(`\nEkip içi kör çözüm: ${korDurum(O).metin}.\n`);
  k.push(`İkinci cevap riski: **${O.ikinci}.** ${O.ikinciNot}\n`);
});
yaz("r17-oneri-kor-anahtar.md", k.join("\n"));
console.log("üç dosya yazıldı:", kayit.length, "öneri");
