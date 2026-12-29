// Web önizlemesinin örnek öğrencisini (ornek.js) mobil görüntü testleri için JSON'a yazar: iki taraf aynı veriyi gösterir.
// node tasarim-2.2/onizleme/ornek-json.mjs   (elle düzenleme; bütün veri uydurmadır)
import { readFileSync, writeFileSync } from "node:fs";
import vm from "node:vm";
process.env.TZ = "Europe/Istanbul";
const AN = Date.parse("2026-12-28T12:00:00+03:00");
class Tarih extends Date { constructor(...a) { a.length ? super(...a) : super(AN); } static now() { return AN; } }
const S = { profile: {}, plan: {} }, UI = {};
const w = { S, UI, Date: Tarih, Math, JSON, Object, String, Promise, Response: class {}, setTimeout() {}, location: { search: "", origin: "" }, localStorage: { getItem: () => null, setItem() {} }, document: { addEventListener() {} }, render() {} };
w.window = w;
let kod = readFileSync(new URL("./ornek.js", import.meta.url), "utf8");
kod = kod.replace("var AN = {};", "window.__Q = Q; var AN = {};");
vm.createContext(w); vm.runInContext(kod, w); w.ornekVeri();
const alanlar = { profile: { _u: 1, profile: { ...S.profile, gunluk: 40, ok: true } }, stats: { _u: 1, daily: S.daily, topic: S.topic, tr: S.tr }, exams: { _u: 1, exams: S.exams }, mistakes: { _u: 1, mistakes: S.mistakes }, plan: { _u: 1, plan: { tasks: S.plan.tasks } } };
const json = JSON.stringify({ gun: "2026-12-28", alanlar, sorular: w.__Q.map(k => ({ ...k.q, a: k.a, x: k.x })) }, null, 1), sira = readFileSync(new URL("./sira-akisi.json", import.meta.url), "utf8").trim(), oneri = readFileSync(new URL("./oneri-akisi.json", import.meta.url), "utf8").trim();
if ((json + sira + oneri).includes("'''")) throw new Error("veri ''' içeriyor");
// Dart sabiti: aynı veri gerçek cihazdaki testte de kullanılır (orada depo dosyaları okunamaz).
writeFileSync(new URL("../../mobile/test/gorsel/ornek_ogrenci_veri.dart", import.meta.url), `// ornek-json.mjs üretir; elle düzenlenmez. Bütün veri uydurmadır.\nconst ornekOgrenciJson = r'''\n${json}''';\n\n// tasarim-2.2/onizleme/sira-akisi.json\nconst siraAkisiJson = r'''\n${sira}''';\n\n// tasarim-2.2/onizleme/oneri-akisi.json\nconst oneriAkisiJson = r'''\n${oneri}''';\n`);
