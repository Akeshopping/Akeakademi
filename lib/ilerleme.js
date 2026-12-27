// AKE Akademi · hesap "stats" belgesine ilerleme işleme (web index.html record() ile AYNI biçim).
//   topic["ders|konu"] = [doğru, yanlış, boş]   daily["YYYY-AA-GG"] = {q, c, tp}   tr["ders|konu"] = son 12 sonuç   td["ders|konu"] = [[d,y],[d,y],[d,y]]
// Yalnız bu dört sayaç değişir; web'in kendi hesapladığı alanlar (ans, para, badges…) olduğu gibi korunur.
// Mobil istemci bu hesabı KENDİ yapmaz: sunucu, kendi kaydettiği cevaplardan (soru_oturum_soru) uygular (bkz. lib/soru-api.js /ilerleme).
import { defterHazirla, surumSarti } from "./yanlis-defteri.js";
import { canliKilit, dogruYaz } from "./canli-soru.js";   // döngüsel import: yalnız çalışma anında (fonksiyon içinde) okunur
const sayi = v => (typeof v === "number" && Number.isFinite(v) ? Math.trunc(v) : 0);
const nesne = v => (v && typeof v === "object" && !Array.isArray(v) ? v : {});

/* gunMs: cevabın zamanı; tzDk: istemcinin UTC'den dakika farkı (Türkiye +180). Gün anahtarı istemcinin yerel gününe göredir (web gibi). */
export const gunAnahtari = (gunMs, tzDk) => new Date(gunMs + (tzDk || 0) * 60000).toISOString().slice(0, 10);

/* k: { ders, konu, zorluk (1-3), sonuc (1 doğru, 0 yanlış, -1 boş), gunMs, tzDk }. Girdiyi DEĞİŞTİRMEZ; yeni nesne döner. */
export function ilerlemeUygula(stats, k) {
  const s = JSON.parse(JSON.stringify(nesne(stats)));
  const key = k.ders + "|" + k.konu;
  s.topic = nesne(s.topic);
  const t = Array.isArray(s.topic[key]) ? s.topic[key].map(sayi) : [0, 0, 0];
  while (t.length < 3) t.push(0);
  t[k.sonuc === 1 ? 0 : k.sonuc === 0 ? 1 : 2]++;
  s.topic[key] = t;
  if (k.sonuc !== -1) {
    s.daily = nesne(s.daily);
    const gun = gunAnahtari(k.gunMs, k.tzDk), day = nesne(s.daily[gun]);
    day.q = sayi(day.q) + 1; if (k.sonuc === 1) day.c = sayi(day.c) + 1; else day.c = sayi(day.c);
    day.tp = nesne(day.tp); day.tp[key] = sayi(day.tp[key]) + 1;
    s.daily[gun] = day;
    s.tr = nesne(s.tr);
    const dz = String(s.tr[key] || "") + k.sonuc; s.tr[key] = dz.slice(-12);
    s.td = nesne(s.td);
    const eski = Array.isArray(s.td[key]) ? s.td[key] : [], td = [0, 1, 2].map(i => (Array.isArray(eski[i]) ? [sayi(eski[i][0]), sayi(eski[i][1])] : [0, 0]));
    const di = Math.min(2, Math.max(0, (k.zorluk || 2) - 1)); td[di][k.sonuc === 1 ? 0 : 1]++;
    s.td[key] = td;
  }
  return s;
}

/* ---------- veritabanı işleme (yalnız /api/soru/ilerleme çağırır; bayrak kapalıyken hiç çalışmaz) ---------- */
const ILERLEME_SATIR = 200;
/* tek oturumun işlenmemiş cevaplarını hesaba işler; başarıda null, hatada {durum, kod, mesaj} döner */
export async function ilerlemeOturum(env, kid, oturumId, tz) {
  const P = q => env.DB.prepare(q);
  for (let deneme = 0; deneme < 6; deneme++) {
    const { results } = await P(`SELECT q.soru_id AS id, q.cevap_zamani AS zaman, q.secim AS secim, q.dogru AS dogru, s.s AS ders, s.t AS konu, s.d AS d, s.govde AS govde, s.a AS a, s.x AS x
      FROM soru_oturum_soru q JOIN soru s ON s.id = q.soru_id
      WHERE q.oturum = ? AND q.secim IS NOT NULL AND q.dogru IS NOT NULL
        AND NOT EXISTS (SELECT 1 FROM ilerleme_olay e WHERE e.kid = ? AND e.oturum = q.oturum AND e.soru_id = q.soru_id)
      ORDER BY q.sira LIMIT ${ILERLEME_SATIR}`).bind(oturumId, kid).all();
    const satirlar = results || [];
    if (!satirlar.length) return null;
    const cur = await P("SELECT json, u FROM veri WHERE kid = ? AND alan = 'stats'").bind(kid).first();
    let stats = {};
    if (cur) { try { stats = JSON.parse(cur.json); } catch (e) { return { durum: 503, kod: "gecici", mesaj: "" }; } if (!stats || typeof stats !== "object" || Array.isArray(stats)) return { durum: 503, kod: "gecici", mesaj: "" }; }
    for (const r of satirlar) stats = ilerlemeUygula(stats, { ders: r.ders, konu: r.konu, zorluk: r.d, sonuc: r.dogru ? 1 : 0, gunMs: r.zaman || Date.now(), tzDk: tz });
    const yeniU = Math.max(Date.now(), (cur ? cur.u : 0) + 1); stats._u = yeniU;
    const ham = JSON.stringify(stats); if (ham.length > 262144) return { durum: 413, kod: "buyuk", mesaj: "" };
    /* yanlış defteri aynı işlemde: önce defter (stats sürümü şartıyla), sonra stats (defter yazıldıysa), sonra olay satırları */
    const defter = await defterHazirla(env, kid, satirlar.map(r => ({ ...r, ms: r.zaman || Date.now(), olay: oturumId })), tz), zincir = defter ? " AND changes() = 1" : "";
    const st = [
      ...(defter ? [defter.komut(surumSarti(kid, [["stats", cur]]))] : []),
      cur ? P(`UPDATE veri SET json = ?, u = ? WHERE kid = ? AND alan = 'stats' AND u = ?${zincir}`).bind(ham, yeniU, kid, cur.u)
          : P(`INSERT INTO veri (kid, alan, json, u) SELECT ?, 'stats', ?, ? WHERE NOT EXISTS (SELECT 1 FROM veri WHERE kid = ? AND alan = 'stats')${zincir}`).bind(kid, ham, yeniU, kid),
      P("INSERT INTO ilerleme_olay (kid, oturum, soru_id, zaman) SELECT ?, ?, j.value, ? FROM json_each(?) j WHERE changes() = 1").bind(kid, oturumId, Date.now(), JSON.stringify(satirlar.map(r => r.id)))
    ];
    try { await env.DB.batch(st); }
    catch (e) { if (!/UNIQUE|constraint/i.test(String(e && e.message))) throw e; }   // eşzamanlı aynı çağrı önce bitirdi: yeniden okuyup devam
  }
  return { durum: 503, kod: "mesgul", mesaj: "Şu an yoğun, tekrar dene." };
}
/* Sınav (deneme) oturumu: BİTTİKTEN sonra tek seferde işlenir. Web finishRun() ile aynı iki sonuç: (1) her soru stats'a (doğru/yanlış/boş;
   boş yalnız topic[2]), (2) `exams` belgesine tek özet kaydı {id:"m:<oturum>", kind:"exam", d, y, b, net, sections, ...} (qs yok: web de eski kayıtlardan qs'yi atar).
   ÇİFT SAYIM KORUMASI: (a) özet kaydı kimliği oturuma bağlıdır; zaten varsa yeniden eklenmez. (b) stats güncellemesi ile ilerleme_olay satırları (tüm sorular, boşlar dahil)
   tek batch'te, "stats gerçekten değişti" şartıyla yazılır; olay satırı olan oturum bir daha işlenmez. (c) özet kaydı yazılamazsa stats'a dokunulmaz (changes() şartı).
   Kısmi durum (özet yazıldı, stats yazılamadı) güvenlidir: yeniden denemede özet atlanır, stats bir kez işlenir. */
/* Bölümlü deneme (site EXAMS ile aynı oturum adları). `tur`/`uzunluk` yalnız başlık ve exams.type için kullanılır; soru seçimini `bolumler` belirler. */
export const DENEME_TUR_AD = { TYT: "TYT", SAY: "AYT Sayısal", EA: "AYT Eşit Ağırlık", SOZ: "AYT Sözel", YDT: "YDT İngilizce" };
export const DENEME_UZUNLUK_EK = { full: "", half: " · yarım", quarter: " · mini", custom: " · özel" };
export const MAKS_BOLUM_SATIRI = 12;
export const denemeBasligi = (tur, uzunluk) => (DENEME_TUR_AD[tur] || "Mobil deneme") + (DENEME_TUR_AD[tur] ? " denemesi" + (DENEME_UZUNLUK_EK[uzunluk] || "") : "");
const EXAMS_SINIR = 60;
/* soru_oturum.filtre JSON'u bölümlü denemede [adet,null,null,null,null,[[bolum,ders,adet]…],tur,uzunluk]; değilse null */
function bolumlu(filtre) {
  try { const f = JSON.parse(filtre); if (Array.isArray(f) && Array.isArray(f[5]) && f[5].length) return { liste: f[5], tur: typeof f[6] === "string" ? f[6] : null, uzunluk: typeof f[7] === "string" ? f[7] : null }; } catch (e) { }
  return null;
}
export async function denemeOturum(env, kid, oturumId, tz) {
  const P = q => env.DB.prepare(q);
  const eid = "m:" + oturumId;
  for (let deneme = 0; deneme < 6; deneme++) {
    const o = await P("SELECT id, mod, durum, olusturma, bitis, filtre FROM soru_oturum WHERE id = ? AND kid = ?").bind(oturumId, kid).first();
    if (!o || o.mod !== "exam") return { durum: 404, kod: "yok", mesaj: "" };
    if (o.durum !== "bitti") return { durum: 409, kod: "oturum_acik", mesaj: "Deneme önce bitirilmeli." };
    const var_ = await P("SELECT 1 AS v FROM ilerleme_olay WHERE kid = ? AND oturum = ? LIMIT 1").bind(kid, oturumId).first();
    const { results } = await P(`SELECT q.soru_id AS id, q.secim AS secim, q.dogru AS dogru, s.s AS ders, s.t AS konu, s.d AS d, s.govde AS govde, s.a AS a, s.x AS x
      FROM soru_oturum_soru q JOIN soru s ON s.id = q.soru_id WHERE q.oturum = ? ORDER BY q.sira`).bind(oturumId).all();
    const satirlar = results || [];
    if (!satirlar.length) return null;
    if (satirlar.some(r => r.secim != null && r.dogru == null)) {   // doğruluğu bekleyen soru: süren canlı denemede ise deneme sonra işlenir (yanlış sayılmaz)
      if (await dogruYaz(env, oturumId, await canliKilit(env))) return null;
      continue;
    }
    const exCur = await P("SELECT json, u FROM veri WHERE kid = ? AND alan = 'exams'").bind(kid).first();
    let exDoc = { exams: [] };
    if (exCur) { try { exDoc = JSON.parse(exCur.json); } catch (e) { return { durum: 503, kod: "gecici", mesaj: "" }; } if (!exDoc || typeof exDoc !== "object" || Array.isArray(exDoc)) return { durum: 503, kod: "gecici", mesaj: "" }; }
    if (!Array.isArray(exDoc.exams)) exDoc.exams = [];
    const ozetVar = exDoc.exams.some(e => e && e.id === eid);
    if (ozetVar && var_) return null;   // ikisi de tamam
    const cur = var_ ? null : await P("SELECT json, u FROM veri WHERE kid = ? AND alan = 'stats'").bind(kid).first();
    /* yanlış ve boşlar deftere (site finishRun ile aynı); yalnız istatistiği ilk kez işlenen denemede ve aynı işlemde */
    const defter = var_ ? null : await defterHazirla(env, kid, satirlar.map(r => ({ ...r, ms: o.bitis || Date.now(), olay: oturumId })), tz);
    let D = 0, Y = 0, B = 0;
    for (const r of satirlar) { if (r.secim == null) B++; else if (r.dogru) D++; else Y++; }
    const st = [], ilk = defter ? surumSarti(kid, [["stats", cur], ["mistakes", defter.surum]]) : { sql: "", bag: [] };   // sıra: özet → defter → stats → olay; sürüm şartı ilk komutta, sonrakiler changes() = 1
    let exHam = null, exYeniU = 0;
    if (!ozetVar) {
      const sure = Math.max(0, Math.min(86400, Math.round(((o.bitis || Date.now()) - (o.olusturma || o.bitis || Date.now())) / 1000)));
      const bs = bolumlu(o.filtre);   // bölümlü denemede ders ders netler ve site ile aynı başlık/tür; değilse tek bölüm
      let sections = [{ n: "Mobil deneme", d: D, y: Y, b: B, net: D - Y / 4 }];
      if (bs) {
        const dersBolum = {}; for (const [ad, ders] of bs.liste) dersBolum[ders] = ad;
        const sirali = [], harita = {};
        for (const [ad] of bs.liste) if (!harita[ad]) { harita[ad] = { n: ad, d: 0, y: 0, b: 0 }; sirali.push(harita[ad]); }
        for (const r of satirlar) { const k = harita[dersBolum[r.ders]]; if (!k) continue; if (r.secim == null) k.b++; else if (r.dogru) k.d++; else k.y++; }
        sections = sirali.filter(k => k.d + k.y + k.b > 0).map(k => ({ n: k.n, d: k.d, y: k.y, b: k.b, net: k.d - k.y / 4 }));
      }
      exDoc.exams.push({ id: eid, kind: "exam", type: bs ? bs.tur : null, title: bs && bs.tur ? denemeBasligi(bs.tur, bs.uzunluk) : "Mobil deneme", date: o.bitis || Date.now(), secs: sure, dur: 0, mode: "exam", src: "mobil",
        sections, d: D, y: Y, b: B, net: D - Y / 4 });
      if (exDoc.exams.length > EXAMS_SINIR) exDoc.exams = exDoc.exams.slice(-EXAMS_SINIR);
      exYeniU = Math.max(Date.now(), (exCur ? exCur.u : 0) + 1); exDoc._u = exYeniU;
      exHam = JSON.stringify(exDoc); if (exHam.length > 262144) return { durum: 413, kod: "buyuk", mesaj: "" };
      st.push(exCur ? P(`UPDATE veri SET json = ?, u = ? WHERE kid = ? AND alan = 'exams' AND u = ?${ilk.sql}`).bind(exHam, exYeniU, kid, exCur.u, ...ilk.bag)
                    : P(`INSERT INTO veri (kid, alan, json, u) SELECT ?, 'exams', ?, ? WHERE NOT EXISTS (SELECT 1 FROM veri WHERE kid = ? AND alan = 'exams')${ilk.sql}`).bind(kid, exHam, exYeniU, kid, ...ilk.bag));
    }
    if (!var_) {
      if (defter) st.push(defter.komut(st.length ? { sql: " AND changes() = 1", bag: [] } : surumSarti(kid, [["stats", cur]])));
      let stats = {};
      if (cur) { try { stats = JSON.parse(cur.json); } catch (e) { return { durum: 503, kod: "gecici", mesaj: "" }; } if (!stats || typeof stats !== "object" || Array.isArray(stats)) return { durum: 503, kod: "gecici", mesaj: "" }; }
      for (const r of satirlar) stats = ilerlemeUygula(stats, { ders: r.ders, konu: r.konu, zorluk: r.d, sonuc: r.secim == null ? -1 : (r.dogru ? 1 : 0), gunMs: o.bitis || Date.now(), tzDk: tz });
      const yeniU = Math.max(Date.now(), (cur ? cur.u : 0) + 1); stats._u = yeniU;
      const ham = JSON.stringify(stats); if (ham.length > 262144) return { durum: 413, kod: "buyuk", mesaj: "" };
      const sart = st.length ? " AND changes() = 1" : "";   // özet yazılamadıysa stats'a dokunma
      st.push(cur ? P(`UPDATE veri SET json = ?, u = ? WHERE kid = ? AND alan = 'stats' AND u = ?${sart}`).bind(ham, yeniU, kid, cur.u)
                  : P(`INSERT INTO veri (kid, alan, json, u) SELECT ?, 'stats', ?, ? WHERE NOT EXISTS (SELECT 1 FROM veri WHERE kid = ? AND alan = 'stats')${sart}`).bind(kid, ham, yeniU, kid));
      st.push(P("INSERT INTO ilerleme_olay (kid, oturum, soru_id, zaman) SELECT ?, ?, j.value, ? FROM json_each(?) j WHERE changes() = 1").bind(kid, oturumId, Date.now(), JSON.stringify(satirlar.map(r => r.id))));
    }
    try { await env.DB.batch(st); }
    catch (e) { if (!/UNIQUE|constraint/i.test(String(e && e.message))) throw e; }
  }
  return { durum: 503, kod: "mesgul", mesaj: "Şu an yoğun, tekrar dene." };
}
const BEKLEYEN_OTURUM = `SELECT DISTINCT q.oturum AS id FROM soru_oturum_soru q JOIN soru_oturum o ON o.id = q.oturum
  WHERE o.kid = ? AND o.mod = 'practice' AND q.secim IS NOT NULL AND q.dogru IS NOT NULL
    AND NOT EXISTS (SELECT 1 FROM ilerleme_olay e WHERE e.kid = o.kid AND e.oturum = q.oturum AND e.soru_id = q.soru_id)`;

const BEKLEYEN_DENEME = `SELECT o.id AS id FROM soru_oturum o WHERE o.kid = ? AND o.mod = 'exam' AND o.durum = 'bitti'
  AND NOT EXISTS (SELECT 1 FROM ilerleme_olay e WHERE e.kid = o.kid AND e.oturum = o.id)`;
export async function bekleyenDenemeler(env, kid, limit) {
  const { results } = await env.DB.prepare(BEKLEYEN_DENEME + " ORDER BY o.id LIMIT ?").bind(kid, limit).all();
  return (results || []).map(r => r.id);
}
export async function bekleyenDenemeSayisi(env, kid) {
  const r = await env.DB.prepare(`SELECT COUNT(*) AS n FROM (${BEKLEYEN_DENEME})`).bind(kid).first();
  return r ? r.n : 0;
}
export async function bekleyenOturumlar(env, kid, limit) {
  const { results } = await env.DB.prepare(BEKLEYEN_OTURUM + " ORDER BY q.oturum LIMIT ?").bind(kid, limit).all();
  return (results || []).map(r => r.id);
}
export async function bekleyenOturumSayisi(env, kid) {
  const r = await env.DB.prepare(`SELECT COUNT(*) AS n FROM (${BEKLEYEN_OTURUM})`).bind(kid).first();
  return r ? r.n : 0;
}

/* Odak turu (25 dk) kaydı: web odak sayacı ile aynı alan, stats.daily[gün].fm += 25. Tur kimliği tek seferliktir (ilerleme_olay satırı
   "odak:<gün>:<kimlik>"); aynı kimlik tekrar gelirse hiçbir şey eklenmez. Günlük en çok ODAK_GUNLUK_TUR tur (kötüye kullanım sınırı).
   stats güncellemesi ile olay satırı tek batch'te, "stats gerçekten değişti" şartıyla yazılır (araya başka yazma girerse yeniden okunur). */
export const ODAK_DK = 25;
export const ODAK_GUNLUK_TUR = 16;
export async function odakTuru(env, kid, tur, tz, simdi) {
  const P = q => env.DB.prepare(q);
  const gun = gunAnahtari(simdi, tz), oturum = "odak:" + gun + ":" + tur;
  for (let deneme = 0; deneme < 6; deneme++) {
    const cur = await P("SELECT json, u FROM veri WHERE kid = ? AND alan = 'stats'").bind(kid).first();
    let stats = {};
    if (cur) { try { stats = JSON.parse(cur.json); } catch (e) { return { durum: 503, kod: "gecici", mesaj: "" }; } if (!stats || typeof stats !== "object" || Array.isArray(stats)) return { durum: 503, kod: "gecici", mesaj: "" }; }
    const fmOku = st => sayi(nesne(nesne(st.daily)[gun]).fm);
    const var_ = await P("SELECT 1 AS v FROM ilerleme_olay WHERE kid = ? AND oturum = ? LIMIT 1").bind(kid, oturum).first();
    if (var_) return { fm: fmOku(stats) };   // aynı tur daha önce işlendi
    const say = await P("SELECT COUNT(*) AS n FROM ilerleme_olay WHERE kid = ? AND oturum LIKE ? ESCAPE '\\'").bind(kid, "odak:" + gun + ":%").first();
    if (say && say.n >= ODAK_GUNLUK_TUR) return { durum: 429, kod: "odak_siniri", mesaj: "Bugünkü odak turu sınırına ulaştın." };
    const s = JSON.parse(JSON.stringify(stats));
    s.daily = nesne(s.daily); const d = nesne(s.daily[gun]); d.fm = sayi(d.fm) + ODAK_DK; s.daily[gun] = d;
    const yeniU = Math.max(Date.now(), (cur ? cur.u : 0) + 1); s._u = yeniU;
    const ham = JSON.stringify(s); if (ham.length > 262144) return { durum: 413, kod: "buyuk", mesaj: "" };
    const st = [
      cur ? P("UPDATE veri SET json = ?, u = ? WHERE kid = ? AND alan = 'stats' AND u = ?").bind(ham, yeniU, kid, cur.u)
          : P("INSERT INTO veri (kid, alan, json, u) SELECT ?, 'stats', ?, ? WHERE NOT EXISTS (SELECT 1 FROM veri WHERE kid = ? AND alan = 'stats')").bind(kid, ham, yeniU, kid),
      P("INSERT INTO ilerleme_olay (kid, oturum, soru_id, zaman) SELECT ?, ?, 'odak', ? WHERE changes() = 1").bind(kid, oturum, Date.now())
    ];
    try { await env.DB.batch(st); }
    catch (e) { if (!/UNIQUE|constraint/i.test(String(e && e.message))) throw e; }
  }
  return { durum: 503, kod: "mesgul", mesaj: "Şu an yoğun, tekrar dene." };
}
