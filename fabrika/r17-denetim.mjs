// r17 denetimi: 42 sözel soru envanteri, anahtarsız öğretmen dosyası ve ayrı anahtar.
// Kullanım: node r17-denetim.mjs   (R17_DIR=<klasör> ile rapor dosyaları başka klasörden okunabilir; mutasyon testi için)
import fs from "node:fs";
import { execFileSync } from "node:child_process";
const H = "ABCDE";
const dir = process.env.R17_DIR ? new URL(`file://${process.env.R17_DIR.replace(/\/$/, "")}/`) : new URL("./rapor/", import.meta.url);
const oku = n => JSON.parse(fs.readFileSync(new URL(`./cikti/${n}.json`, import.meta.url), "utf8"));
const metin = n => fs.readFileSync(new URL(n, dir), "utf8");
const hatalar = [], uyarilar = [];
const H1 = m => hatalar.push(m);

const zor = oku("r16-zor"), orta = oku("r16-orta-banka"), tum = oku("r16-tum-sorular");
const Q = new Map(tum.map(q => [q.id, q]));
const bagimsiz42 = [...zor, ...orta].filter(q => /turkce/.test(q.id)).map(q => q.id).sort();   // envanterden bağımsız türetme
const env = oku("r17-sozel-42-envanter");
const ids = env.kayitlar.map(k => k.id);
if (bagimsiz42.length !== 42) H1(`bağımsız türetme 42 vermedi: ${bagimsiz42.length}`);
if (new Set(ids).size !== 42) H1("envanterde 42 benzersiz kimlik yok");
if (JSON.stringify([...ids].sort()) !== JSON.stringify(bagimsiz42)) H1("envanter kimlikleri r16 zor+orta Türkçe kümesiyle aynı değil");
for (const d of env.digerTurkce) if (ids.includes(d)) H1("42 dışı olması gereken soru envanterde: " + d);

// envanter kayıtları ↔ veri
for (const k of env.kayitlar) {
  const q = Q.get(k.id); if (!q) { H1("veride yok: " + k.id); continue; }
  if (k.dogru !== H[q.a]) H1(`${k.id}: envanter doğru şık ${k.dogru} ≠ veri ${H[q.a]}`);
  if (k.dogruMetin !== q.o[q.a]) H1(`${k.id}: doğru şık metni veriyle aynı değil`);
  if (k.d !== q.d) H1(`${k.id}: d ${k.d} ≠ veri ${q.d}`);
  if (k.sonDosya !== "cikti/r16-tum-sorular.json") H1(`${k.id}: son dosya yanlış`);
  if (!k.ikinciMetin || !k.ikinciSeviye) H1(`${k.id}: ikinci cevap riski eksik`);
  if (!k.tekrarTur || !k.tekrarNot) H1(`${k.id}: doğrudan tekrar bilgisi eksik`);
  if (!k.aile || !k.kurgu) H1(`${k.id}: aile eksik`);
  if (!k.kor || !k.kor.metin) H1(`${k.id}: kör çözüm kaydı eksik`);
  if (!["hazır", "revizyon adayı"].includes(k.durum)) H1(`${k.id}: durum geçersiz`);
  const zorIfade = /zor/i.test(k.etiket);
  if (k.id === "z4-turkce-004") { if (!/ADAYI/.test(k.etiket) || !/öğretmen ve öğrenci verisi bekliyor/.test(k.etiket)) H1("z4-turkce-004 etiketi 'zor adayı, öğretmen ve öğrenci verisi bekliyor' demiyor"); if (/zor olduğu kesin(?! değil)/.test(k.etiket)) H1("z4-turkce-004 zor kesinmiş gibi"); }
  else if (zorIfade && !/yükseltilmedi/.test(k.etiket)) H1(`${k.id}: etikette beklenmeyen zor ifadesi`);
  if (k.id !== "z4-turkce-004" && q.d !== 2) H1(`${k.id}: d=2 değil (${q.d})`);
  if (k.kor.durum.startsWith("güncel") && /YOK/.test(k.kor.metin)) H1(`${k.id}: kör çözüm durumu tutarsız`);
  if (!k.kor.durum.startsWith("güncel") && !env.korYok.includes(k.id)) H1(`${k.id}: korYok listesinde değil`);
}
// sayımlar
const hz = env.kayitlar.filter(k => k.durum === "hazır").length, rv = env.kayitlar.filter(k => k.durum === "revizyon adayı");
if (hz + rv.length !== 42) H1("hazır + revizyon ≠ 42");
if (rv.length > 5) H1("5'ten fazla revizyon adayı");
if (JSON.stringify(rv.map(k => k.id).sort()) !== JSON.stringify([...env.revizyon].sort())) H1("revizyon listesi tutarsız");
for (const k of rv) if (!k.rev || !k.rev.sorun || !k.rev.oneri || !k.rev.risk) H1(`${k.id}: revizyon önerisi eksik`);
if (!env.revizyon.includes("z3-turkce-015") || !env.revizyon.includes("z4-turkce-010")) H1("z3-turkce-015 ve z4-turkce-010 revizyon adayı olarak yok");
if (env.revizyon.includes("z4-turkce-003")) H1("z4-turkce-003 revizyon adayı olmamalı");
if (env.say.hazir !== hz || env.say.rev !== rv.length) H1("özet sayıları tutarsız");

// envanter md
const mdEnv = metin("r17-sozel-42-envanter.md");
for (const k of env.kayitlar) { if (!new RegExp(`\\| ${k.sira} \\| ${k.id} \\|`).test(mdEnv)) H1(`envanter tablosunda satır yok: ${k.id}`); if (!mdEnv.includes(`### ${k.sira}. ${k.id}`)) H1(`ayrıntı bölümü yok: ${k.id}`); }
const satirlar = mdEnv.split("\n").filter(s => /^\| \d+ \| z\d-turkce-\d+ \|/.test(s));
if (satirlar.length !== 42) H1(`envanter tablosunda ${satirlar.length} satır`);
for (const s of satirlar) { const id = s.match(/(z\d-turkce-\d+)/)[1], q = Q.get(id); const c = s.split("|").map(x => x.trim()); if (c[4] !== H[q.a]) H1(`envanter tablosu harfi ${id}: ${c[4]} ≠ ${H[q.a]}`); if (!/☐/.test(c[11])) H1(`öğretmen karar alanı yok: ${id}`); }
if (!/zor adayı, öğretmen ve öğrenci verisi bekliyor/i.test(mdEnv)) H1("envanterde 'zor adayı, öğretmen ve öğrenci verisi bekliyor' ifadesi yok");
if (!/Öğretmen onayı değildir/.test(mdEnv)) H1("envanterde 'öğretmen onayı değildir' uyarısı yok");
if (/zor olduğu kesin(?! değil)/.test(mdEnv)) H1("envanterde zor kesinmiş gibi ifade");
if (!/zayıflat/.test(mdEnv) || !/çürütmez/.test(mdEnv)) H1("z4-turkce-003 zayıflatma/çürütme ayrımı envanterde yok");
for (const id of ["z3-turkce-015", "z4-turkce-010"]) { const q = Q.get(id); q.o.forEach((o, i) => { if (i === q.a) return; const s = mdEnv.split("\n").find(l => l.includes(`| ${o} |`) && /^\| [A-E] \|/.test(l)); if (!s) H1(`${id}: şık tablosunda yok: ${o}`); else { const c = s.split("|").map(x => x.trim()); if ((c[3] || "").length < 10 || (c[4] || "").length < 3) H1(`${id}: şık açıklaması/cazibe boş: ${o}`); } }); }
for (const id of ["z3-turkce-015", "z4-turkce-010"]) { const q = Q.get(id); if (!mdEnv.includes(`### ${id}\n**Parça:** ${q.p}`)) H1(`${id}: §4 parça güncel değil`); }
for (const id of ["z3-turkce-015", "z4-turkce-010"]) { const q = Q.get(id); const s = mdEnv.split("\n").find(l => l.startsWith(`| ${H[q.a]} ✔ | ${q.o[q.a]} |`)); if (!s) H1(`${id}: §4 tablosunda doğru şık satırı (✔) yok`); }

// öğretmen dosyası (anahtarsız)
const mdOgr = metin("r17-sozel-42-ogretmen-inceleme.md");
const parcalar = mdOgr.split(/\n---\n/).slice(1);
if (parcalar.length !== 42) H1(`öğretmen dosyasında ${parcalar.length} blok`);
const sizinti = [/Doğru şık/, /Doğru cevap/, /Metin dayanağı/, /Çeldirici/, /✔/, /revizyon adayı/i, /zor adayı/i, /ZOR ADAYI/, /\bd=\d/, /hazır\b/, /Öneri:/, /ikinci cevap riski/i, /Açıklama:/, /Etiket:/, /öğretmen onayı/i];
const OGRSIRA = [];
for (const b of parcalar) {
  const id = (b.match(/### \d+\. (z\d-turkce-\d+)/) || [])[1]; if (!id) { H1("blokta kimlik yok"); continue; } OGRSIRA.push(id);
  const q = Q.get(id); if (!q) continue;
  const g = b.split("**Cevabınız:**")[0];
  if (!g.includes(`**Parça:** ${q.p}`)) H1(`${id}: öğretmen dosyasında parça güncel değil`);
  if (!g.includes(`**Soru:** ${q.q}`)) H1(`${id}: kök güncel değil`);
  const sik = [...g.matchAll(/^([A-E])\) (.*?)\s*$/gm)].map(m => m[2]);
  if (JSON.stringify(sik) !== JSON.stringify(q.o)) H1(`${id}: öğretmen dosyası şıkları güncel veriyle aynı değil`);
  for (const r of sizinti) if (r.test(b.replace(/☐[^\n]*/g, ""))) H1(`${id}: öğretmen dosyasında sızıntı ${r}`);
}
if (JSON.stringify(OGRSIRA) !== JSON.stringify(ids)) H1("öğretmen dosyası sırası envanterle aynı değil");
const baslik = mdOgr.split(/\n---\n/)[0];
for (const r of [/Doğru şık:/, /Metin dayanağı/, /✔/]) if (r.test(baslik)) H1("öğretmen dosyası başlığında sızıntı " + r);

// anahtar
const mdKey = metin("r17-sozel-42-anahtar.md");
const keyRows = mdKey.split("\n").filter(s => /^\| \d+ \| z\d-turkce-\d+ \|/.test(s));
if (keyRows.length !== 42) H1(`anahtarda ${keyRows.length} satır`);
for (const s of keyRows) { const c = s.split("|").map(x => x.trim()); const q = Q.get(c[2]); if (!q) { H1("anahtarda bilinmeyen kimlik " + c[2]); continue; } if (c[3] !== H[q.a]) H1(`anahtar harfi ${c[2]}: ${c[3]} ≠ ${H[q.a]}`); if (!c[4].startsWith(q.o[q.a].replace(/\|/g, "/"))) H1(`anahtar şık metni ${c[2]}`); }
if (keyRows.map(s => s.split("|")[2].trim()).join() !== ids.join()) H1("anahtar sırası envanterle aynı değil");
const keyAciklama = (mdKey.match(/\*\*\d+\. z\d-turkce-\d+ \([A-E]\)\*\*/g) || []).length;
if (keyAciklama !== 42) H1(`anahtarda ${keyAciklama} açıklama`);
if (mdKey.includes("**Parça:**")) H1("anahtar soru metni içermemeli (yalnız anahtar)");

// soru verisi değişmedi mi (HEAD'e göre)
try { const d = execFileSync("git", ["-C", "..", "status", "--porcelain", "--", "fabrika/cikti"], { encoding: "utf8" }).split("\n").filter(Boolean).filter(l => !/r17-sozel-42-envanter\.json/.test(l)); if (d.length) H1("cikti/ altında beklenmeyen değişiklik: " + d.join(" ; ")); } catch (e) { uyarilar.push("git durumu okunamadı: " + e.message); }


// r17 sonrası ek kör çözüm kayıtları (1 Aralık 19:00): ekip içi, sürüme bağlı
const EK = { "z2-turkce-012": "C", "z2-turkce-013": "C", "z2-turkce-014": "C", "z2-turkce-017": "B", "z3-turkce-006": "C", "z3-turkce-008": "D", "z3-turkce-010": "E" };
for (const [id, c] of Object.entries(EK)) {
  const k = env.kayitlar.find(x => x.id === id), q = Q.get(id);
  if (!k) { H1("ek kayıt: envanterde yok " + id); continue; }
  if (H[q.a] !== c) H1(`${id}: kullanıcı cevabı ${c} güncel anahtarla uyuşmuyor`);
  if (!k.kor.ekKayit) H1(`${id}: ek kör çözüm kaydı işlenmemiş`);
  if (!k.kor.durum.startsWith("güncel")) H1(`${id}: ek kayıt güncel sürümle eşleşmiyor`);
  if (!/ekip içi/.test(k.kor.metin) || !/öğretmen onayı ya da yayın uygunluğu değildir/.test(k.kor.metin)) H1(`${id}: ek kayıt 'ekip içi / öğretmen onayı değildir' ifadesini taşımıyor`);
  if (!new RegExp(`cevap ${c}`).test(k.kor.metin)) H1(`${id}: kayıt metninde cevap ${c} yok`);
  if (k.kor.surumHash !== k.kor.kayitHash) H1(`${id}: sürüm özeti kayıtlı özetle aynı değil`);
}
if (env.korYok.length) H1("korYok boş olmalı: " + env.korYok.join(","));
if (env.say.korGuncel !== 42 || env.say.korYok !== 0) H1(`say: korGuncel ${env.say.korGuncel}, korYok ${env.say.korYok}`);
for (const id of ["z2-turkce-013", "z3-turkce-008"]) {
  const k = env.kayitlar.find(x => x.id === id);
  if (!k.acik) H1(id + ": açık soru notu yok");
  if (k.rev) H1(id + ": açık soru notu aday sayısına karıştı");
  if (!new RegExp("\\*\\*" + id + ":\\*\\*").test(mdEnv)) H1(id + ": envanter §7 notu yok");
}
if (!/anlam kazanması/.test(mdEnv) || !/A ve E aynı gerekçeyle eleniyor/.test(mdEnv)) H1("iki açık soru metni envanterde yok");
if (!/kör çözüm kaydı geçersiz olur/.test(mdEnv)) H1("geçersiz olma uyarısı envanterde yok");
// mutasyon güvenliği: yanlış özet kaydı geçersiz sayılmalı
// öğretmen kuyruğu tablosu (21:10)
const tablo = mdEnv.split("### Öğretmene gidecek güncel sorular ve bekleyen kimlikler (tek tablo)")[1]?.split("\n\n")[1] || "";
const kSatir = tablo.split("\n").filter(s => s.startsWith("| ") && !/^\| (Durum|---)/.test(s));
if (kSatir.length !== 8) H1("öğretmen kuyruğu tablosunda 8 satır yok: " + kSatir.length);
const bekle = (ad) => kSatir.find(s => s.startsWith(`| ${ad} |`)) || "";
if (!/\| 42 \|/.test(bekle("Öğretmene gidecek güncel (kanonik r16) sorular"))) H1("tabloda 42 yok");
if (!/\| 37 \|/.test(bekle("— bunlardan revizyon adayı olmayanlar (incelemeye hazır)"))) H1("tabloda 37 yok");
if (!/\| 5 \|/.test(bekle("— bunlardan revizyon adayı"))) H1("tabloda 5 yok");
const KT = { "Öneri sürümü öğretmen incelemesi adayı (uygulanmadı)": ["z3-turkce-010", "z3-turkce-016", "z4-turkce-010"], "Mevcut sürüm korunuyor": ["z3-turkce-015"], "Yeni kurgu veya öğretmen kararı bekliyor": ["z2-turkce-017"], "Açık soru (revizyon notu; aday sayısına katılmaz)": ["z2-turkce-013", "z3-turkce-008"], "Zor adayı, öğretmen ve öğrenci verisi bekliyor": ["z4-turkce-004"] };
for (const [ad, kimler] of Object.entries(KT)) { const s = bekle(ad); const hucre = (s.split(" | ")[2] || ""); const bulunan = hucre.split(", ").map(x => x.trim()).filter(Boolean).sort(); if (JSON.stringify(bulunan) !== JSON.stringify([...kimler].sort())) H1(`kuyruk "${ad}": ${bulunan.join(",")} ≠ ${kimler.join(",")}`); }
if (/yayına hazır(?!'? (anlamına gelmez|değil))/.test(mdEnv.replace(/yayına hazır anlamına gelmez/g, ""))) uyarilar.push("envanterde 'yayına hazır' ifadesi var, bağlamı kontrol edin");
console.log(`r17 denetimi: ${ids.length} soru · hazır ${hz} · revizyon adayı ${rv.length} (${rv.map(k => k.id).join(", ")}) · öğretmen bloğu ${parcalar.length} · anahtar ${keyRows.length} · HATA ${hatalar.length}`);
for (const h of hatalar) console.log("HATA:", h);
for (const u of uyarilar) console.log("UYARI:", u);
process.exit(hatalar.length ? 1 : 0);
