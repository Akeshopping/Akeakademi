// AKE Akademi · ake-mat-200 → D1 KURU ÇALIŞMA (SALT HESAP; hiçbir yere bağlanmaz, hiçbir şey yazmaz)
// Kullanım:
//   node fabrika/mat200-kuru-calisma.mjs sorgu  > sorgu.sql        # D1'de YALNIZ SELECT ile çalıştırılacak çakışma sorguları
//   node fabrika/mat200-kuru-calisma.mjs rapor <mevcut_satirlar.json> [--cikti docs/d1-kuru-calisma]   # planla() ile çatışma raporu + manifest
// mevcut_satirlar.json: ilgili D1'den SELECT ile alınan satırlar ([{id,s,t,d,json,kaynak,h,govde,a,x,kopya_of,...}] ya da D1 sonuç dizisi).
// Uygulama (INSERT) bu araçta YOKTUR; üretilen ONIZLEME.sql çalıştırılmak için değil, inceleme içindir.
import fs from "node:fs"; import path from "node:path"; import crypto from "node:crypto";
import { fileURLToPath } from "node:url";
import { planla, rapor } from "./soru-migrate.mjs";
import { kanonikHash, cevapHash, govdeOf, dogrulaSoru } from "../lib/soru-kanonik.js";
import { DERSLER } from "../lib/soru-api.js";
const KOK = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const AD = "ake-mat-200", BEKLENEN = { [AD]: 200 };
const sorular = JSON.parse(fs.readFileSync(path.join(KOK, "sorular", AD + ".json"), "utf8"));
const sha = s => crypto.createHash("sha256").update(s).digest("hex");
const tamHash = q => sha(JSON.stringify({ id: q.id, s: q.s, t: q.t, d: q.d, q: q.q, o: q.o, a: q.a, x: q.x }));   /* kimlik+etiket+gövde+cevap+çözüm */
const sq = v => "'" + String(v).replace(/'/g, "''") + "'";
const [, , mod, ...arg] = process.argv;

if (mod === "sorgu") {
  const hs = []; for (const q of sorular) hs.push(await kanonikHash(q));
  console.log("-- YALNIZ SELECT. Kimlik kalıbı:\nSELECT COUNT(*) AS mat200_kimlik FROM soru WHERE id LIKE 'AKE-MAT-200-%';");
  console.log("-- Aynı kimlik ya da aynı kanonik içerik özeti taşıyan satırlar:");
  console.log("SELECT id,s,t,d,json,kaynak,rk,h,govde,a,x,durum,kopya_of FROM soru WHERE id LIKE 'AKE-MAT-200-%' OR h IN (" + hs.map(sq).join(",") + ");");
} else if (mod === "rapor") {
  const girdi = JSON.parse(fs.readFileSync(arg[0], "utf8")); const ci = arg.indexOf("--cikti"); const cikti = ci >= 0 ? arg[ci + 1] : path.join(KOK, "docs/d1-kuru-calisma");
  const mevcut = Array.isArray(girdi) && girdi[0] && Array.isArray(girdi[0].results) ? girdi.flatMap(x => x.results) : girdi;
  const plan = await planla({ kaynaklar: [{ ad: AD, tur: "statik", sorular }], mevcut, dersler: DERSLER, beklenen: BEKLENEN });
  const r = rapor(plan);
  const satirlar = [];
  for (const q of sorular) {
    const h = await kanonikHash(q), ha = await cevapHash(q), hata = dogrulaSoru(q, DERSLER);
    const mat = /[\^_√]|\*\*|\\\(|\\\[/.test([q.q, ...q.o, q.x].join("\n"));
    satirlar.push({ id: q.id, sinav: q.s === "mat" ? "TYT" : "AYT", ders_kodu: q.s, konu: q.t, zorluk: q.d, cevap_sik: "ABCDE"[q.a], kanonik_hash: h, cevap_hash: ha, tam_icerik_hash: tamHash(q), matematik_gosterim_isareti: mat, cozum_var: !!(q.x && q.x.trim()), gecerli: !hata.length, hatalar: hata });
  }
  const eklenecek = new Set(plan._ekle.map(e => e.id));
  const catisma = plan.catisma.map(c => ({ ...c }));
  const ozet = { kaynak_sayisi: sorular.length, gecerli: satirlar.filter(s => s.gecerli).length, kimlik_tekil: new Set(sorular.map(q => q.id)).size, hedefte_zaten_var: sorular.length - eklenecek.size, eklenecek: eklenecek.size, catisma: catisma.length, sayim: r.sayim };
  fs.mkdirSync(cikti, { recursive: true });
  fs.writeFileSync(path.join(cikti, "manifest.json"), JSON.stringify({ ozet, satirlar, catisma, basarili: r.basarili }, null, 1));
  const sql = ["-- ÖNİZLEME — ÇALIŞTIRMA. Kuru çalışma çıktısı; D1'e yazım bu araçta yoktur. Varsayılan durum='banka' (öğrenciye web listesinde görünmez; AKE_SORU_V2 açıkken mobil oturum seçimine girer).",
    ...plan._ekle.map(e => `INSERT INTO soru (id,s,t,d,json,durum,tarih,kaynak,rk,h,govde,a,x,kopya_of) VALUES (${sq(e.id)},${sq(e.q.s)},${sq(e.q.t)},${e.q.d},${sq(JSON.stringify({ s: e.q.s, t: e.q.t, d: e.q.d, q: e.q.q, o: e.q.o, a: e.q.a, x: e.q.x }))},'banka',0,'statik',${e.rk},${sq(e.h)},${sq(govdeOf(e.q))},${e.q.a},${sq(String(e.q.x))},${e.kopya_of ? sq(e.kopya_of) : "NULL"}) /* rk yer tutucu: gerçek uygulamada ekleme anında atanır */;`)];
  fs.writeFileSync(path.join(cikti, "ONIZLEME.sql"), sql.join("\n") + "\n");
  console.log(JSON.stringify(ozet, null, 1)); console.log(r.basarili ? "SONUÇ: BAŞARILI (çatışma yok)" : "SONUÇ: BAŞARISIZ"); process.exit(r.basarili ? 0 : 1);
} else { console.error("kullanım: sorgu | rapor <satirlar.json>"); process.exit(2); }
