// lib/yerel-idler.js üretici: web'de YAYIMLANAN soru dosyalarından (sorular/liste.json) ve karantinadan (fabrika/karantina.json) YALNIZ KİMLİK listesi türetir.
// Sunucu (lib/soru-api.js · web-calisma) bu listeyi, bankasında satırı olmayan "yalnız-web" soruların hakkını doğrulamak için kullanır.
// Dosyada soru metni, şık, cevap anahtarı ya da çözüm YOKTUR. El ile düzenlenmez: yayımlanan kaynaklar değişince yeniden üretilir.
// Kullanım:  node fabrika/yerel-idler-uret.mjs --yaz     (lib/yerel-idler.js'i yazar)
//            node fabrika/yerel-idler-uret.mjs --kontrol (dosya kaynaklarla aynı değilse 1 ile çıkar; tests/web-calisma-yerel.test.mjs de aynı eşitliği denetler)
import { readFileSync, writeFileSync } from "node:fs";
const oku = y => readFileSync(new URL("../" + y, import.meta.url), "utf8");
const liste = JSON.parse(oku("sorular/liste.json"));
const karantina = [...JSON.parse(oku("fabrika/karantina.json"))["ake-mat-200"].idler].sort();
const KAR = new Set(karantina);
const yayim = [...new Set(liste.flatMap(d => JSON.parse(oku("sorular/" + d)).map(q => q.id)))].filter(id => typeof id === "string" && id.length > 0 && id.length <= 100 && !KAR.has(id)).sort();
const satirlar = a => a.map(x => JSON.stringify(x)).join(",\n  ");
const icerik = `// ÜRETİLMİŞ DOSYA — el ile düzenlenmez. Kaynak: sorular/liste.json içindeki dosyaların soru KİMLİKLERİ − fabrika/karantina.json. Üretici: fabrika/yerel-idler-uret.mjs
// Yalnız kimlik içerir (soru metni, şık, cevap anahtarı, çözüm YOK). Karantinadaki kimlikler listeye GİRMEZ (ikinci bir karantina listesi tutulmaz; tek kaynak fabrika/karantina.json). Kullanım: lib/soru-api.js · web-calisma (yalnız-web soruların günlük hakkı).
export const YEREL_IDLER = [
  ${satirlar(yayim)}
];
`;
const mod = process.argv[2];
if (mod === "--yaz") { writeFileSync(new URL("../lib/yerel-idler.js", import.meta.url), icerik); console.log("yazıldı:", yayim.length, "yerel kimlik (karantina", karantina.length, "dışarıda bırakıldı)"); }
else if (mod === "--kontrol") { let mevcut = ""; try { mevcut = oku("lib/yerel-idler.js"); } catch (e) { } if (mevcut !== icerik) { console.error("lib/yerel-idler.js kaynaklarla uyumsuz: node fabrika/yerel-idler-uret.mjs --yaz"); process.exit(1); } console.log("tamam:", yayim.length, "kimlik"); }
else { console.error("kullanım: --yaz | --kontrol"); process.exit(2); }
