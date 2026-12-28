// AKE Akademi · belgelenmiş eğitmen onayı · kuyruk, karar kaydı ve defter (tablolar: lib/soru-onay-sema.js)
// Bu dosya hiçbir soruya kendiliğinden onay vermez: her karar bir eğitmenin adı, branşı, inceleme tarihi ve incelediği içerikle gelir.
import { rastgele } from "./ortak.js";
import { soruKanonikSema, kanonikHash, cevapHash, govdeOf, dogrulaSoru } from "./soru-kanonik.js";
import { AYNI } from "./soru-onay-sema.js";

const ISARETLI = "durum = 'onayli' AND kopya_of IS NULL", TAM = "govde IS NOT NULL AND a IS NOT NULL AND x IS NOT NULL";
const KARARSIZ = `NOT EXISTS (SELECT 1 FROM soru_onay k WHERE k.soru_id = soru.id AND ${AYNI("k", "soru")})`;
export const KARARLAR = ["kabul", "duzelt", "red"], EN_COK = 100;
/* İçerik sürümü: soru metni ve şıkların özeti + cevap ve çözümün özeti. Tek harf değişse sürüm değişir. */
export const surumOf = async q => (await kanonikHash(q)).slice(0, 16) + "-" + (await cevapHash(q)).slice(0, 16);
const satirSoru = r => { const g = JSON.parse(r.govde); return { id: r.id, s: r.s, t: r.t, d: r.d, ...(g.p ? { p: g.p } : {}), q: g.q, o: g.o, a: r.a, x: r.x }; };

export async function onayDurumu(env) {
  await soruKanonikSema(env.DB);
  const dersler = (await env.DB.prepare(`SELECT s, COUNT(*) AS isaretli, COUNT(CASE WHEN ${TAM} THEN onay END) AS belgeli, SUM(CASE WHEN ${TAM} AND ${KARARSIZ} THEN 1 ELSE 0 END) AS bekleyen FROM soru WHERE ${ISARETLI} GROUP BY s ORDER BY s`).all()).results || [];
  const top = k => dersler.reduce((n, r) => n + r[k], 0);
  return { isaretli: top("isaretli"), belgeli: top("belgeli"), bekleyen: top("bekleyen"), dersler };
}
/* Eğitmene gidecek sorular (cevap ve çözüm dahil; yalnız yönetici ucu). Yalnız şu anki içeriği için kararı olmayanlar. */
export async function onayPaketi(env, ders) {
  await soruKanonikSema(env.DB);
  const r = (await env.DB.prepare(`SELECT id, s, t, d, govde, a, x FROM soru WHERE ${ISARETLI} AND ${TAM} AND ${KARARSIZ} AND (?1 = '' OR s = ?1) ORDER BY s, t, id LIMIT 1000`).bind(ders || "").all()).results || [];
  return { tur: "ake-egitmen-paketi", sorular: r.map(satirSoru) };
}
/* Her soru için: kimlik, şu anki içerik sürümü ve varsa son karar kaydı. Soru metni ve cevap içermez. */
export async function onayDefteri(env) {
  await soruKanonikSema(env.DB);
  const l = (await env.DB.prepare(`SELECT soru.id, soru.s, soru.t, soru.d, soru.govde, soru.a, soru.x, soru.onay, k.id AS kayit, k.surum, k.karar, k.egitmen, k.brans, k.inceleme FROM soru LEFT JOIN soru_onay k ON k.rowid = (SELECT MAX(z.rowid) FROM soru_onay z WHERE z.soru_id = soru.id) WHERE ${ISARETLI.replace("durum", "soru.durum").replace("kopya_of", "soru.kopya_of")} ORDER BY soru.s, soru.t, soru.id`).all()).results || [], cikti = [];
  for (const r of l) { let v = ""; try { v = r.a == null || r.x == null ? "" : await surumOf(satirSoru(r)); } catch (e) { }
    cikti.push({ id: r.id, s: r.s, t: r.t, surum: v, durum: r.onay ? "belgeli" : !r.kayit ? "kayit_yok" : r.surum !== v ? "icerik_degisti" : r.karar, inceleme: r.inceleme || "", egitmen: r.egitmen || "", brans: r.brans || "", kayit: r.kayit || "" }); }
  return cikti;
}
/* Kararları işler. Dosyadaki soru, bankadaki soruyla birebir aynı değilse o karar işlenmez ve nedeni döner; öbürleri işlenir. */
export async function kararlariYaz(env, { egitmen, brans, beyan, kararlar } = {}, kaydeden, now = Date.now()) {
  const t = v => String(v == null ? "" : v).trim(), ad = t(egitmen), br = t(brans);
  if (beyan !== true) return { ok: false, neden: "beyan_yok" };
  if (ad.length < 5 || ad.length > 120) return { ok: false, neden: "egitmen_adi" };
  if (br.length < 2 || br.length > 80) return { ok: false, neden: "brans" };
  if (!Array.isArray(kararlar) || !kararlar.length || kararlar.length > EN_COK) return { ok: false, neden: "karar_sayisi" };
  await soruKanonikSema(env.DB);
  const bugun = new Date(now + 3 * 3600000).toISOString().slice(0, 10), hatalar = [], yaz = [], gorulen = new Set();
  for (const k of kararlar) {
    const q = k && k.soru, id = t(q && q.id), h = n => hatalar.push({ id, neden: n }), ac = t(k && k.aciklama).slice(0, 1000), gun = t(k && k.inceleme);
    if (!id || gorulen.has(id)) { h(id ? "ayni_soru_iki_kez" : "soru_yok"); continue; } gorulen.add(id);
    if (!KARARLAR.includes(k.karar)) { h("karar_gecersiz"); continue; }
    if (k.karar !== "kabul" && ac.length < 10) { h("aciklama_gerekli"); continue; }
    if (!/^20\d\d-[01]\d-[0-3]\d$/.test(gun) || !Number.isFinite(Date.parse(gun)) || gun > bugun) { h("tarih_gecersiz"); continue; }
    if (dogrulaSoru(q).length) { h("soru_bozuk"); continue; }
    const r = await env.DB.prepare(`SELECT s, t, d, govde, a, x FROM soru WHERE id = ? AND ${TAM}`).bind(id).first();
    if (!r) { h("bankada_yok"); continue; }
    if (r.s !== q.s || r.t !== q.t || r.d !== q.d || r.a !== q.a || t(r.x) !== t(q.x) || r.govde !== govdeOf(q)) { h("icerik_degismis"); continue; }
    yaz.push(env.DB.prepare("INSERT INTO soru_onay (id, soru_id, surum, s, t, d, govde, a, x, karar, egitmen, brans, inceleme, aciklama, kaydeden, kayit) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)")
      .bind("eo-" + rastgele(8), id, await surumOf(q), r.s, r.t, r.d, r.govde, r.a, r.x, k.karar, ad, br, gun, ac, t(kaydeden), now));
  }
  if (yaz.length) await env.DB.batch(yaz);
  return { ok: true, yazilan: yaz.length, hatalar };
}
