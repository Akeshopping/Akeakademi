// r11 çıktıları: düzeltme raporu (önce/sonra), KÖR inceleme dosyası (cevap/açıklama/etiket yok), ANAHTAR dosyası (ayrı).
import fs from "node:fs";
import { S, SIRA, harfle, TEKRAR } from "../yazim/r11-sozel-sik.mjs";
import { olc, ortakDizi, ortusme } from "./r11-sik-olcum.mjs";
const oku = n => JSON.parse(fs.readFileSync(new URL(`../cikti/${n}.json`, import.meta.url), "utf8"));
const yaz = (n, t) => fs.writeFileSync(new URL(`./${n}`, import.meta.url), t);
const H = "ABCDE";
const r10 = new Map([...oku("r10-zor"), ...oku("r10-orta-banka")].map(q => [q.id, q]));
const r11 = new Map([...oku("r11-zor"), ...oku("r11-orta-banka")].map(q => [q.id, q]));
const zorId = new Set(oku("r11-zor").map(q => q.id));
const etiket = id => zorId.has(id) ? "ZOR" : "ORTA";
const sik = (q, isaretle) => q.o.map((o, i) => `${H[i]}) ${o}${isaretle && i === q.a ? "  ✅" : ""} _(${o.length})_`).join("  \n");
const sikKor = q => q.o.map((o, i) => `${H[i]}) ${o}`).join("  \n");
const PERM = [3, 0, 6, 2, 5, 1, 7, 4]; // sabit karıştırma (sıra id sırası değil); kör dosya ve anahtar bunu kullanır
const KMAP = PERM.map((i, n) => `K${n + 1} ${SIRA[i]}`).join(", ");
const oneriHata = [];
const tekrarSatir = id => { const b = r11.get(id), t = TEKRAR[id], o = ortusme(b), sira = [...o].sort((x, y) => y - x).indexOf(o[b.a]) + 1, od = ortakDizi(b.p, b.o[b.a]), yanMax = Math.max(...b.o.map((x, i) => i === b.a ? 0 : ortakDizi(b.p, x).n)); if (!t) oneriHata.push(id + ": TEKRAR sınıflaması yok");
  return `**Doğru şık metni parçadan doğrudan alıyor mu:** ${t.tur}. ${t.not} _(Otomatik, yüzeysel: doğru şıkkın sözcük köklerinin %${Math.round(o[b.a] * 100)}'i parçada geçiyor, beş şık arasında ${sira}. sırada; parçayla en uzun ardışık ortak dizi ${od.n} sözcük${od.n >= 2 ? ' ("' + od.ifade + '")' : ""}, yanlış şıklarda en çok ${yanMax}. Bu ölçü yeniden ifadeyi yakalamaz; sınıflama elle yapıldı.)_`; };

// ---------- 1) düzeltme raporu ----------
let md = `# r11 · sözel şık kalitesi · 8 soruluk örnek düzeltme

Durum: **İNSAN İNCELEMESİ BEKLİYOR.** Hiçbir soru yayıma hazır değil; D1'e aktarılmadı, öğrenciye yayımlanmadı. r10 dosyaları değişmedi; r11 dosyaları (\`cikti/r11-*.json\`) yalnız şıkları, cevap konumunu ve açıklamayı farklı üretir. Etiketler (zor/orta) **değişmedi**; hiçbir soru yükseltilmedi.

Yazım ve ölçüm aynı modelin (benim) işidir; otomatik ölçüm yalnız uzunluk/biçim ipuçlarına bakar. Şıkların gerçekten ipucusuz olup olmadığını **insan kör çözümü** gösterir (\`r11-sozel-kor-inceleme.md\`); bu rapor onun yerine geçmez. Otomatik doğrulayıcıların ve testlerin geçmesi editör onayı değildir.

## Seçilen 8 soru
Zorunlu üçü: z4-turkce-006, z2-turkce-016, z3-turkce-008. Uzunluk ipucu en belirgin beş soru (doğru şık / dört yanlışın ortalaması): z4-turkce-007 (2,08), z3-turkce-006 (1,93), z4-turkce-008 (1,88), z3-turkce-013 (1,78), z2-turkce-013 (1,763). Sırada z2-turkce-012 vardı (1,761, ikisi arasındaki fark yok denecek kadar küçük; z2-turkce-013'ün şıkları ayrıca karışık biçimdeydi, bu yüzden onu seçtim). z4-turkce-002'yi almadım: şıkları sayı, uzunluk ipucu taşımaz.

## Yöntem
Beş şık anlam ve biçim bakımından aynı tür yapıldı (hepsi isim öbeği ya da hepsi tam cümle). Yanlışlar uzatılmadı; metne yakın, ama metindeki belirli bir bilgiyle açıkça elenebilen senaryolar ya da genellemeler olarak yazıldı. Doğru şık konumu elle seçildi (B, C ve D az kullanıldığı için); açıklamadaki harfler son sıradan otomatik üretildi.

`;
const ozetSatir = [], OA = [], OB = [];
SIRA.forEach((id, i) => {
  const s = S[id], a = r10.get(id), b = r11.get(id), oa = olc(a), ob = olc(b);
  const konumDeg = a.a !== b.a ? `${H[a.a]} → ${H[b.a]} (açıklamadaki harfler güncellendi)` : `${H[b.a]} (değişmedi)`;
  // bütünlük: açıklamada doğru harf
  if (!b.x.includes(`Doğru şık (${H[b.a]})`)) oneriHata.push(id + ": x'te doğru harf yok");
  for (let k = 0; k < 5; k++) if (k !== b.a && !b.x.includes(`${H[k]} — `)) oneriHata.push(id + ": x'te " + H[k] + " yok");
  OA.push(oa); OB.push(ob);
  ozetSatir.push(`| ${id} | ${etiket(id)} | ${konumDeg} | ${oa.uzunluklar[a.a]} / ${oa.ort} | ${ob.uzunluklar[b.a]} / ${ob.ort} | ${oa.tekUzun ? "evet" : "hayır"} → ${ob.tekUzun ? "evet" : "hayır"} |`);
  md += `---\n\n## ${i + 1}. ${id}\n\n**Etiket:** ${etiket(id)} (değişmedi).${s.etiketNotu ? " " + harfle(s.etiketNotu, s.konum) : ""}\n\n**Parça:** ${b.p}\n\n**Soru:** ${b.q}\n\n**ÖNCE** (işaretli cevap ${H[a.a]}; uzunluklar karakter):  \n${sik(a, true)}\n\n**SONRA** (işaretli cevap ${H[b.a]}; uzunluklar karakter):  \n${sik(b, true)}\n\n**Doğru şık konumu:** ${konumDeg}.\n\n**Uzunluk:** önce doğru ${oa.uzunluklar[a.a]}, yanlış ortalaması ${oa.ort} (oran ${oa.oran}); sonra doğru ${ob.uzunluklar[b.a]}, yanlış ortalaması ${ob.ort} (oran ${ob.oran}).\n\n**Doğru şık neden doğru:** ${s.dogruNeden}  \nMetin dayanağı: ${s.dayanak}\n\n**Dört yanlış neden elendi (SONRA):**\n${(() => { let k = 0; return [0, 1, 2, 3, 4].filter(x => x !== b.a).map(x => `- ${H[x]}) ${s.yanlis[k++][1]}`).join("\n"); })()}\n\n**Doğru şık metni parçadan doğrudan alıyor mu:** ${TEKRAR[id].tur}. ${TEKRAR[id].not}\n\n**Olası ikinci cevap değerlendirmesi:** ${harfle(s.ikinci, s.konum)}\n\n**Ne değişti:** ${harfle(s.degisiklik, s.konum)}\n\n**Öğretmen kararı:** ☐ yayıma uygun  ☐ düzeltilmeli  ☐ elenmeli · Not: ________\n\n`;
});
md = md.replace("## Seçilen 8 soru", fs.readFileSync(new URL("./r11-ikinci-tur-notu.md", import.meta.url), "utf8").replace("KMAP", KMAP) + "## Seçilen 8 soru");
md = md.replace("## Yöntem", `## Özet tablo\n| Soru | Etiket | Doğru şık konumu | Önce: doğru / yanlış ort. | Sonra: doğru / yanlış ort. | Doğru şık tek başına en uzun mu |\n|---|---|---|---|---|---|\n${ozetSatir.join("\n")}\n\nÖlçüm (ayrıntı: \`r11-sik-olcum.md\`): 8 soruda doğru şığın tek başına en uzun olduğu soru sayısı **${OA.filter(r => r.tekUzun).length} → ${OB.filter(r => r.tekUzun).length}**; oran ≥ 1,30 olan soru **${OA.filter(r => r.belirgin).length} → ${OB.filter(r => r.belirgin).length}**; biçim ipucu (tek şıkta nokta, virgül, tırnak, rakam ya da aşırılık deseni) **${OA.filter(r => r.biçim.length).length} → ${OB.filter(r => r.biçim.length).length}**. Metinle sözcük örtüşmesi en yüksek şıkkın doğru şık olduğu soru sayısı **${OA.filter(r => r.ortEnYuksek).length} → ${OB.filter(r => r.ortEnYuksek).length}** (beklenen rastgele sayı 1,6); doğru şık metinden çıkarıldığı için bir ölçüde doğaldır, bu ipucu giderilmedi. Kalan 34 sözel soruya dokunulmadı: onlarda ipucu aynen sürüyor.\n\n**Şık uzunluklarını eşitlemek kalite kanıtı değildir.** Uzunluk/biçim dengesi yalnız bir ipucunu kaldırır; çeldiricilerin makul olup olmadığını, tek doğru cevap bulunup bulunmadığını göstermez. Bu ölçüt ancak insan kör çözümü ve çeldirici içeriğinin kendisi incelenerek yorumlanabilir.\n\n## Doğrudan tekrar işaretleri\n| Soru | Sınıf | Not |\n|---|---|---|\n${SIRA.map(id => `| ${id} | ${TEKRAR[id].tur} | ${TEKRAR[id].not} |`).join("\n")}\n\nDoğrudan tekrar eden doğru şıklar (z4-turkce-007, z4-turkce-008; kısmen z3-turkce-013, z4-turkce-006, z2-turkce-013) metin eşleştirmesiyle de bulunabilir; bu, bu sorulardaki ORTA etiketiyle uyumludur. z2-turkce-016, z3-turkce-006 ve z3-turkce-008'de doğru cevap parçadan doğrudan alınamaz.\n\n## Yöntem`);
md += `---\n\n## Notlar ve sınırlar\n- z3-turkce-008: etiket ORTA kaldı. Çeldiriciler güçlendi ve A şıkkı iki sayıyı (kırk yaş, yirmi yıl) birlikte kullandırıyor; bu soruyu 'zor adayı' sayıp saymamak öğretmen kararıdır. Otomatik yükseltme yapılmadı.\n- z2-turkce-016: örnek tamamen yenilendi (şans çarkı ve nüfus tahmini). İndirim senaryosu çıkarıldı. Yeni örnek ilgisiz bir sayının tahmini çektiğini gösterir; bu, tanımdaki 'gerçek bir ilgisi olmasa bile' koşuluyla birebir uyumlu. A şıkkı bilerek sayılı bırakıldı (ilgili bir sayı).\n- z4-turkce-006: eski sürümde yalnız doğru şık tam cümleydi; beş şık da isim öbeği yapıldı.\n- Doğru şık konumu dağılımı (42 sözel): önce E 13, A 11, D 7, C 6, B 5; sonra E 11, A 9, D 8, C 8, B 6. E hâlâ fazla; kalan 34 soruda ele alınacak.\n- r05 incelemesindeki ve r10 inceleme paketlerindeki (r10-sozel-paket-1..5) bu sekiz soru için yazılmış metinler **eski şıklara** aittir (r10 anlık görüntüsü); r11 dosyaları bu rapordur.\n- Biçim ölçümü virgül gibi küçük işaretleri de sayar. Doğru şıktaki doğal virgül yüzünden z4-turkce-006 ve z2-turkce-016'da iki yanlış şıkka da doğal virgül konuldu; z3-turkce-008'de doğru şıktan gereksiz virgül çıkarıldı. Yani bu üç soruda ölçüm yazımı etkiledi; bunu bilerek belirtiyorum.
- Bu sekiz sorunun şıklarını ben yazdım ve ben ölçtüm. Kör çözümü insan yapmadıkça 'ipucu gitti' denemez.\n`;
yaz("r11-sozel-sik-duzeltme-raporu.md", md);

// ---------- 2) KÖR dosya ----------
const kor = PERM.map(i => SIRA[i]);
let kd = `# r11 · kör inceleme (8 soru)

**Önce bu dosyayı çözün; anahtar dosyayı (\`r11-sozel-kor-anahtar.md\`) çözdükten sonra açın.** Bu dosyada cevap, açıklama ve zorluk etiketi yoktur.

Her soru için lütfen: cevabınızı işaretleyin; ne kadar emin olduğunuzu yazın; doğru olabilecek ikinci bir şık varsa belirtin; şıkların uzunluğu ya da biçimi nedeniyle bir şıkkı metne bakmadan seçtiğiniz oldu mu, not edin.

`;
kor.forEach((id, i) => {
  const q = r11.get(id);
  kd += `---\n\n### K${i + 1}\n\n**Parça:** ${q.p}\n\n**Soru:** ${q.q}\n\n${sikKor(q)}\n\n**Cevabınız:** ☐A ☐B ☐C ☐D ☐E   **Eminlik:** ☐düşük ☐orta ☐yüksek\n**Başka doğru olabilecek şık var mı (hangisi, neden):** ________\n**Metne bakmadan, şıkların biçimi/uzunluğu yüzünden seçtiniz mi:** ☐evet ☐hayır ________\n**Şıklarda eksik, hatalı ya da kafa karıştıran bir şey var mı:** ________\n\n`;
});
yaz("r11-sozel-kor-inceleme.md", kd);

// ---------- 3) ANAHTAR (ayrı) ----------
let ak = `# r11 · kör inceleme ANAHTARI

**Kör dosyayı çözmeden açmayın.** K numarası, kör dosyadaki sırayı gösterir.

| K | Soru | Doğru şık | Etiket |
|---|---|---|---|
${kor.map((id, i) => `| K${i + 1} | ${id} | ${H[r11.get(id).a]} | ${etiket(id)} |`).join("\n")}

`;
kor.forEach((id, i) => {
  const q = r11.get(id), s = S[id]; let k = 0;
  ak += `---\n\n### K${i + 1} · ${id} · doğru şık ${H[q.a]}\n\n**Doğru cevap:** ${H[q.a]}) ${q.o[q.a]}\n\n**Gerekçe:** ${s.dogruNeden} Metin dayanağı: ${s.dayanak}\n\n**Yanlışlar neden elendi:**\n${[0, 1, 2, 3, 4].filter(x => x !== q.a).map(x => `- ${H[x]}) ${s.yanlis[k++][1]}`).join("\n")}\n\n**Doğru şık metni parçadan doğrudan alıyor mu:** ${TEKRAR[id].tur}. ${TEKRAR[id].not}\n\n**Olası ikinci cevap:** ${harfle(s.ikinci, s.konum)}\n\n**Etiket:** ${etiket(id)}${s.etiketNotu ? " · " + harfle(s.etiketNotu, s.konum) : ""}\n\n`;
});
yaz("r11-sozel-kor-anahtar.md", ak);
if (oneriHata.length) { console.log("HATA:", oneriHata.join("; ")); process.exit(1); }
console.log("yazıldı: rapor, kör dosya (8 soru, karışık sıra), anahtar");
