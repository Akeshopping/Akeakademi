// AI'a GERÇEKTE ne gidiyor? Gerçek index.html çalıştırılır, /api/ai istekleri yakalanır (ağa çıkmaz, gerçek AI çağrılmaz). Sonuç: docs/kvkk-ai-veri-akisi.md
// Çalıştırma: CHROME_YOLU=... node tests/ai-veri-akisi-web.mjs [--goster]
import { createRequire } from "module"; import http from "node:http"; import fs from "node:fs"; import path from "node:path"; import { fileURLToPath } from "node:url";
const require = createRequire(process.cwd() + "/"), pw = require("playwright"), KOK = process.env.KOK_YOLU || path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const TUR = { html: "text/html; charset=utf-8", js: "text/javascript", css: "text/css", webp: "image/webp", png: "image/png", svg: "image/svg+xml", webmanifest: "application/json" };
let gecen = 0, kalan = 0;
const t = (ad, ok, ek = "") => { ok ? gecen++ : kalan++; console.log((ok ? "GEÇTİ " : "KALDI ") + ad + (ok ? "" : " · " + (typeof ek === "string" ? ek : JSON.stringify(ek)))); };
const sonuc = () => { console.log(`\n${gecen} geçti, ${kalan} kaldı`); process.exit(kalan ? 1 : 0); };
let br, srv, URL0;
async function sayfaAc(o = {}) {
  if (!srv) { srv = http.createServer((q, r) => { let y = decodeURIComponent(q.url.split("?")[0]); if (y.endsWith("/")) y += "index.html"; const f = path.join(KOK, y); if (!f.startsWith(KOK) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { r.statusCode = 404; return r.end("yok"); } r.setHeader("content-type", TUR[path.extname(f).slice(1)] || "application/octet-stream"); fs.createReadStream(f).pipe(r); });
    await new Promise(ok => srv.listen(0, "127.0.0.1", ok)); URL0 = "http://127.0.0.1:" + srv.address().port + "/"; br = await pw.chromium.launch({ executablePath: process.env.CHROME_YOLU || undefined, args: ["--no-sandbox"] }); }
  const c = await br.newContext({ viewport: { width: o.w || 1280, height: o.h || 900 }, serviceWorkers: "block", locale: "tr-TR", timezoneId: "Europe/Istanbul", reducedMotion: o.hareket || "reduce", contrast: o.kontrast || "no-preference", hasTouch: !!o.dokun });
  await c.addInitScript(ls => { for (const [k, v] of Object.entries(ls)) if (localStorage.getItem(k) === null) localStorage.setItem(k, v); }, o.lsTam || { "ake.intro": "1", "ake.intro3d": "1", "ake.acilis.goruldu": "1", ...(o.ls || {}) });
  const p = await c.newPage(), istek = [], hata = [], ai = []; p.on("pageerror", e => { if (!/SecurityError/.test(String(e))) hata.push(e.message); }); await c.route(/https?:\/\/(?!127)/, r => r.abort());
  const J = (g, s = 200) => ({ status: s, contentType: "application/json", body: JSON.stringify(g) }), kim = o.kim || "misafir", uc = { sinirsiz: false, limit: { soru: 20, deneme: 1 }, kalanSoru: 20, kalanDeneme: 1 };
  await p.route("**/api/**", r => { const y = new URL(r.request().url()).pathname.slice(5); istek.push(y);
    if (y === "hesap/ben") return r.fulfill(kim === "misafir" ? J({ error: "giris", ayar: { google: false, eposta: true } }, 401) : J({ kullanici: { id: "GIZLI-KIMLIK", eposta: "GIZLI-EPOSTA@ornek.com", ad: "GIZLI-HESAP-ADI" }, paket: kim === "premium" ? { plan: "premium", bitis: "2099-01-01", kod: "T" } : null, kullanim: { mesaj: 0, guclu: 0 }, limit: { mesaj: 500, guclu: 60 }, ucretsiz: kim === "premium" ? { sinirsiz: true } : uc, ayar: { google: false, eposta: true } }));
    if (y === "hesap/kota") return r.fulfill(J(kim === "premium" ? { sinirsiz: true, verildi: 10 } : { ...uc, verildi: 10 })); if (y.startsWith("hesap/veri")) return r.fulfill(J({})); if (y === "ai") { const g = JSON.parse(r.request().postData() || "{}"); ai.push(g); return g.json ? r.fulfill(J({ text: '[{"day":0,"text":"Deneme görevi","s":"mat","min":30}]' })) : r.fulfill({ status: 200, contentType: "text/event-stream", body: 'data: {"type":"content_block_delta","delta":{"type":"text_delta","text":"TAMAM"}}\n\n' }); } return r.fulfill(J({}, 404)); });
  await p.goto(URL0 + (o.yol || "#bugun")); await p.waitForFunction(() => typeof HESAP !== "undefined" && HESAP.hazir && typeof BANK !== "undefined" && BANK.some(q => q.a !== undefined), null, { timeout: 15000 }).catch(() => { }); await p.waitForTimeout(kim === "misafir" ? 250 : 700);
  return { p, c, ai, istek, hata, URL0, kapat: async () => { await br.close(); srv.close(); } };
}
const s = await sayfaAc({ kim: "premium", w: 1180, h: 900 }), p = s.p, goster = process.argv.includes("--goster");
await p.evaluate(() => {
  Object.assign(S.profile, { name: "GIZLI-PROFIL-ADI", alan: "SAY", hedef: "HEDEF-METNI", gunluk: 25 });
  const g = BANK.filter(q => q.s === "mat").slice(0, 1)[0]; window.__q = g;
  for (let i = 0; i < 12; i++) record(BANK.filter(q => q.s === "mat" && q.t === g.t)[i % 3] || g, 0, (g.a + 1) % 5, "hazirlik");
});
const bekle = async n => { for (let i = 0; i < 80 && s.ai.length < n; i++) await p.waitForTimeout(100); await p.waitForTimeout(250); };
const al = async (ad, f, arg) => { const n = s.ai.length; await p.evaluate(f, arg); await bekle(n + 1); const g = s.ai[n]; if (goster) console.log(`\n### ${ad}\n` + (g ? JSON.stringify({ ...g, image: g.image && { media_type: g.image.media_type, boyut: g.image.data.length } }, null, 1) : "İSTEK YOK")); return g; };
t("yapay zekâ açık", await p.evaluate(() => aiOn()));
const R = {};
R.sohbet = await al("Sohbet", () => sendChat("SOHBET-MESAJI türev nedir?"));
R.sohbet2 = await al("Sohbet, ikinci mesaj", () => sendChat("IKINCI-MESAJ"));
/* konum bilgisi (EXIF) taşıyan bir fotoğraf */
R.foto = await al("Fotoğraflı sohbet", async () => {
  const c = document.createElement("canvas"); c.width = c.height = 40; const b = await new Promise(o => c.toBlob(o, "image/jpeg")), u = new Uint8Array(await b.arrayBuffer());
  const m = new TextEncoder().encode("Exif\0\0GIZLI-KONUM-41.0082"), ek = new Uint8Array([0xff, 0xe1, (m.length + 2) >> 8, (m.length + 2) & 255, ...m]);
  UI.chatImg = new File([u.slice(0, 2), ek, u.slice(2)], "GIZLI-DOSYA-ADI.jpg", { type: "image/jpeg" }); return sendChat("FOTO-MESAJI");
});
R.plan = await al("AI çalışma planı", () => planAI());
await p.evaluate(() => { const qs = BANK.filter(q => q.p).slice(0, 2); baslatRun({ kind: "para", title: "T", mode: "study", qs, secs: [{ n: "T", from: 0, to: 2 }], canli: true }); pickAnswer((RUN.qs[0].a + 1) % 5); });
R.aciklama = await al("Soruyu açıkla", () => ACT.aiExplain());
R.anafikir = await al("Paragraf ana fikri", () => { UI.paraDraft[RUN.qs[0].id] = "ANA-FIKIR-CUMLESI"; ACT.paraEval(); });
await p.evaluate(() => { const qs = BANK.filter(q => q.s === "mat").slice(0, 5); baslatRun({ kind: "exam", type: "tyt", title: "DENEME-ADI", mode: "exam", qs, secs: [{ n: "Matematik", from: 0, to: 5 }], dur: 10 }); pickAnswer((qs[0].a + 1) % 5); finishRun(false); });
R.deneme = await al("Deneme değerlendirmesi", () => ACT.aiResult({ id: S.exams[S.exams.length - 1].id }));
R.ozet = await al("Konu özeti", () => { const f = new FormData(); f.set("s", "mat"); f.set("t", "KONU-ADI"); SUB.summary(f); });
const M = g => g ? g.messages.map(m => m.content).join("\n") : "", OZET = /Öğrenci bilgisi: alanı Sayısal, hedefi HEDEF-METNI, sınava \d+ gün var, günlük soru hedefi 25\. En düşük başarılı konuları: .+%0/;
t("her AI özelliği bir istek gönderdi", Object.values(R).every(Boolean), Object.entries(R).filter(([, v]) => !v).map(([k]) => k));
t("hiçbir istekte profil adı, hesap adı, e-posta, hesap kimliği yok", !JSON.stringify(s.ai).match(/GIZLI-(PROFIL|HESAP|EPOSTA|KIMLIK)/));
t("öğrenci özeti (alan, hedef, kalan gün, günlük hedef, zayıf konular): sohbet, fotoğraf, plan ve deneme değerlendirmesinde VAR", [R.sohbet, R.foto, R.plan, R.deneme].every(g => OZET.test(M(g))), [R.sohbet, R.foto, R.plan, R.deneme].map(g => OZET.test(M(g))));
t("öğrenci özeti: soru açıklaması, ana fikir ve konu özetinde YOK", [R.aciklama, R.anafikir, R.ozet].every(g => !/Öğrenci bilgisi|HEDEF-METNI/.test(M(g))));
t("sohbette önceki mesajlar da gider", /SOHBET-MESAJI[\s\S]*TAMAM[\s\S]*IKINCI-MESAJ/.test(M(R.sohbet2)));
t("deneme değerlendirmesinde sonuç gider", /DENEME-ADI[\s\S]*doğru, 1 yanlış, 4 boş; net[\s\S]*Yanlış ya da boş bıraktığı konular/.test(M(R.deneme)));
t("soru açıklamasında öğrencinin cevabı gider", /Öğrencinin cevabı: [A-E]/.test(M(R.aciklama)));
t("paragrafta öğrencinin yazdığı cümle gider", M(R.anafikir).includes("ANA-FIKIR-CUMLESI"));
const gorsel = R.foto && R.foto.image ? Buffer.from(R.foto.image.data, "base64").toString("latin1") : "";
t("fotoğraf yeniden çizilerek gider: konum bilgisi (EXIF) ve dosya adı gitmez", gorsel.length > 100 && !/Exif|GIZLI-KONUM/.test(gorsel) && !JSON.stringify(R.foto).includes("GIZLI-DOSYA"), gorsel.length);
t("istek gövdesinde yalnız bilinen alanlar var", s.ai.every(g => Object.keys(g).every(k => ["code", "messages", "tier", "guclu", "json", "image"].includes(k))), s.ai.map(g => Object.keys(g)));
t("sohbet geçmişi sunucuya kaydedilmiyor (yalnız bu cihazda)", !s.istek.some(y => /sohbet|chat/.test(y)));
/* metnin kendisi */
const kvkk = await p.evaluate(() => { const d = document.createElement("div"); d.innerHTML = LEGAL.kvkk.h(); return d.textContent; });
t("KVKK metni gerçek akışı söylüyor: sohbette öğrenci özeti, gönderilmeyenler, eski 'yalnızca soru metni' ifadesi yok", /sohbetteki son yazışmalar.*alanın, hedefin, sınava kalan gün, günlük soru hedefin/s.test(kvkk) && /IP adresin yapay zekâ sağlayıcısına gönderilmez/.test(kvkk) && !/yalnızca gönderdiğin soru metni/.test(kvkk));
t("KVKK metni doğrulanmamış güvence söylemiyor: imzalanmış standart sözleşme, veli onayı, mali müşavir", !/standart sözleşme|uygun güvence|m\.9'a uygun|onayıyla üye olur|mevzuatın öngördüğü süreler|Mali müşavir/.test(kvkk) && /veli onayı alınmaz/.test(kvkk));
t("KVKK metni gerçek alıcıları ve saklamayı söylüyor: Resend, Google, sipariş kaydı, yedek süresi", /Resend/.test(kvkk) && /yalnızca Google ile giriş yaparsan/.test(kvkk) && /hesabını silince kendiliğinden silinmez/.test(kvkk) && /en çok 30 gün/.test(kvkk));
const cerez = await p.evaluate(() => { const d = document.createElement("div"); d.innerHTML = LEGAL.cerez.h(); return d.textContent; });
t("Çerez metni: Google Fonts yok (sayfa da bağlanmıyor), oturum çerezi yazılı", !/Google Fonts/.test(cerez) && /ake_s/.test(cerez) && !(await p.content()).includes("fonts.googleapis"));
t("sayfa hatası yok", !s.hata.length, s.hata); await s.kapat(); sonuc();
