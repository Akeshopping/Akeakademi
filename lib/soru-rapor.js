// AKE · "Hata bildir" (öğrenci → yönetici incelemesi). OTOMATİK SİLME / YAYIN / DÜZELTME YOKTUR: rapor yalnız kayıt düşer, karar yöneticinin.
//   POST /api/soru/rapor                 {soru, neden, not?}  öğrenci kendi oturumunda cevapladığı/puanlanmış soruyu bildirir
//   GET  /api/yonetim/soru-rapor         açık raporlar, soru başına özet (yönetici)
//   POST /api/yonetim/soru-rapor-karar   {soru, karar: "incelendi" | "gecersiz"}  yalnız rapor durumunu değiştirir; soruya dokunmaz
// Kötüye kullanım sınırı: hesap başına günde en çok 20 rapor; aynı soru için tek kayıt (tekrar gönderim güncellenir, sayıyı şişirmez).
export const RAPOR_NEDENLER = {
  cevap: "Cevap anahtarı yanlış",
  soru: "Soru ya da seçenekler hatalı",
  cozum: "Çözüm yetersiz",
  diger: "Diğer"
};
export const GUNLUK_LIMIT = 20;
const GUN = 86400000;
const SORU_ID = /^[A-Za-z0-9_.:-]{1,80}$/;
export const RAPOR_SEMA = "CREATE TABLE IF NOT EXISTS soru_rapor (kid TEXT NOT NULL, soru_id TEXT NOT NULL, neden TEXT NOT NULL, aciklama TEXT, tarih INTEGER NOT NULL, durum TEXT NOT NULL DEFAULT 'acik', PRIMARY KEY (kid, soru_id))";
const hata = (json, s, kod, mesaj) => json(s, { error: kod, message: mesaj }, { "cache-control": "private, no-store" });

export async function raporUc(env, u, request, json, b) {
  b = b || {};
  for (const k of Object.keys(b)) if (!["soru", "neden", "not"].includes(k)) return hata(json, 400, "bilinmeyen_alan", "Geçersiz istek.");
  if (typeof b.soru !== "string" || !SORU_ID.test(b.soru)) return hata(json, 400, "soru", "soru geçersiz.");
  if (typeof b.neden !== "string" || !Object.prototype.hasOwnProperty.call(RAPOR_NEDENLER, b.neden)) return hata(json, 400, "neden", "neden geçersiz.");
  const not = b.not == null ? "" : String(b.not).replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/g, " ").trim().slice(0, 300);
  await env.DB.prepare(RAPOR_SEMA).run();
  /* yalnız bu hesabın kendi oturumunda GERÇEKTEN puanlanmış soru: başkasının sorusu ya da hiç görülmemiş soru bildirilemez */
  const gordu = await env.DB.prepare("SELECT 1 AS v FROM soru_oturum_soru q JOIN soru_oturum o ON o.id = q.oturum WHERE o.kid = ? AND q.soru_id = ? AND q.dogru IS NOT NULL LIMIT 1").bind(u.id, b.soru).first();
  if (!gordu) return hata(json, 404, "yok", "Bu soruyu henüz çözmediğin için bildiremezsin.");
  const simdi = Date.now();
  const var1 = await env.DB.prepare("SELECT 1 AS v FROM soru_rapor WHERE kid = ? AND soru_id = ?").bind(u.id, b.soru).first();
  if (!var1) {
    const g = await env.DB.prepare("SELECT COUNT(*) AS n FROM soru_rapor WHERE kid = ? AND tarih > ?").bind(u.id, simdi - GUN).first();
    if (g && g.n >= GUNLUK_LIMIT) return hata(json, 429, "cok_istek", "Bugün çok fazla soru bildirdin. Yarın tekrar dene.");
  }
  await env.DB.prepare("INSERT INTO soru_rapor (kid, soru_id, neden, aciklama, tarih, durum) VALUES (?, ?, ?, ?, ?, 'acik') ON CONFLICT(kid, soru_id) DO UPDATE SET neden = excluded.neden, aciklama = excluded.aciklama, tarih = excluded.tarih, durum = 'acik'").bind(u.id, b.soru, b.neden, not || null, simdi).run();
  return json(200, { ok: true, mesaj: "Bildirimin iletildi, teşekkürler. İnceleyip kararı biz vereceğiz; bu soru sana tekrar gösterilmez." }, { "cache-control": "private, no-store" });
}

/* Yönetici: açık raporlar, soru başına. Soru metni D1'deki kayıttan; hiçbir soru değiştirilmez. */
export async function raporListe(env, json) {
  await env.DB.prepare(RAPOR_SEMA).run();
  const { results } = await env.DB.prepare("SELECT soru_id, COUNT(*) AS adet, MAX(tarih) AS son FROM soru_rapor WHERE durum = 'acik' GROUP BY soru_id ORDER BY adet DESC, son DESC LIMIT 100").all();
  const out = [];
  for (const r of results || []) {
    const q = await env.DB.prepare("SELECT s, t, json FROM soru WHERE id = ?").bind(r.soru_id).first();
    let govde = ""; try { const j = JSON.parse((q && q.json) || "{}"); govde = String(j.q || j.govde || "").slice(0, 300); } catch (e) { }
    const nedenler = {}; ((await env.DB.prepare("SELECT neden, COUNT(*) AS n FROM soru_rapor WHERE soru_id = ? AND durum = 'acik' GROUP BY neden").bind(r.soru_id).all()).results || []).forEach(x => { nedenler[x.neden] = x.n; });
    const notlar = ((await env.DB.prepare("SELECT aciklama FROM soru_rapor WHERE soru_id = ? AND durum = 'acik' AND aciklama IS NOT NULL ORDER BY tarih DESC LIMIT 3").bind(r.soru_id).all()).results || []).map(x => x.aciklama);
    out.push({ soru: r.soru_id, ders: q ? q.s : null, konu: q ? q.t : null, metin: govde, adet: r.adet, son: r.son, nedenler, notlar });
  }
  return json(200, { raporlar: out });
}

export async function raporKarar(env, json, b) {
  b = b || {};
  if (typeof b.soru !== "string" || !SORU_ID.test(b.soru)) return json(400, { error: "soru", message: "soru geçersiz." });
  if (b.karar !== "incelendi" && b.karar !== "gecersiz") return json(400, { error: "karar", message: "karar geçersiz." });
  await env.DB.prepare(RAPOR_SEMA).run();
  const r = await env.DB.prepare("UPDATE soru_rapor SET durum = ? WHERE soru_id = ? AND durum = 'acik'").bind(b.karar, b.soru).run();
  return json(200, { ok: true, guncellenen: (r && r.meta && r.meta.changes) || 0 });   // soru tablosuna DOKUNULMAZ
}
