// AKE Akademi · canlı deneme · eğitmen onayı kapısı
// Canlı denemeye yalnız soru bankasında ŞU AN eğitmen onaylı (UYGUN, lib/soru-api.js) sorular girer. Metin, şık, cevap ve çözüm istemciden değil bankadan alınır.
// Banka okunamıyorsa ya da kurulu değilse hiçbir soru onaylı sayılmaz (kapı kapalı kalır).
import { UYGUN, uygunKimlikle } from "./soru-api.js";

const yokMu = e => /no such (table|column)/i.test(String(e && e.message));

/* Map(kimlik → bankadaki tam soru). Onaysız, kopya, reddedilmiş, bilinmeyen kimlikler haritada YOKTUR. */
export async function onayliSorular(env, idler) {
  const m = new Map(), liste = [...new Set(idler.filter(id => typeof id === "string" && id))];
  if (!liste.length) return m;
  let r; try { r = await env.DB.prepare(`SELECT id, s, t, d, govde, a, x FROM soru WHERE ${uygunKimlikle()} AND id IN (SELECT value FROM json_each(?))`).bind(JSON.stringify(liste)).all(); }
  catch (e) { if (yokMu(e)) return m; throw e; }
  for (const k of r.results || []) {
    let g; try { g = JSON.parse(k.govde); } catch (e) { continue; }
    if (!g || typeof g.q !== "string" || !Array.isArray(g.o) || g.o.length !== 5 || !Number.isInteger(k.a) || k.a < 0 || k.a > 4) continue;
    const q = { id: k.id, s: k.s, t: k.t, d: k.d, q: g.q, o: g.o.map(String), a: k.a, x: k.x };
    if (typeof g.p === "string" && g.p) q.p = g.p;
    m.set(k.id, q);
  }
  return m;
}
/* Denemenin bütün soruları hâlâ onaylı mı? Kimliği olmayan (bu denetimden önce kurulmuş) deneme onaylı sayılmaz. */
export async function hepsiOnayli(env, sorular) {
  const idler = sorular.map(q => q && q.id); if (!idler.length || idler.some(id => typeof id !== "string" || !id)) return false;
  const m = await onayliSorular(env, idler); return idler.every(id => m.has(id));
}
/* Yönetici deneme hazırlarken kullanır: yalnız kimlikler (metin ve anahtar çıkmaz). */
export async function onayliKimlikler(env) {
  try { return ((await env.DB.prepare(`SELECT id FROM soru WHERE ${UYGUN}`).all()).results || []).map(r => r.id); }
  catch (e) { if (yokMu(e)) return []; throw e; }
}

/* ---------- süren canlı denemenin soruları ----------
   Canlı deneme sorularını bankadan aldığı için aynı soru normal çalışmada da karşıya çıkabilir. Denemenin başladığı andan sonuç saatine kadar
   (functions/api/sosyal: sonucOf = bitiş + 75 sn) bu soruların cevabı, çözümü ve doğruluğu HİÇBİR uçtan verilmez. Dönen küme çoğu zaman boştur. */
const SONUC_PAYI = 75000;
export async function canliKilit(env, now = Date.now()) {
  try {
    const { results } = await env.DB.prepare("SELECT json_extract(j.value, '$.id') AS id FROM canli c, json_each(c.sorular) j WHERE c.baslangic <= ?1 AND c.baslangic + c.sure * 60000 + ?2 > ?1").bind(now, SONUC_PAYI).all();
    return new Set((results || []).map(r => r.id).filter(Boolean));
  } catch (e) { if (yokMu(e)) return new Set(); throw e; }
}
/* Bir oturumun hesaplanmamış doğruluklarını yazar; süren canlı denemenin sorularını atlar (puan ve istatistik farkından sonuç okunamasın).
   Döner: hâlâ bekleyen cevaplı soru var mı. */
export async function dogruYaz(env, oturum, kilit) {
  await env.DB.prepare("UPDATE soru_oturum_soru SET dogru = (SELECT CASE WHEN s.a = soru_oturum_soru.secim THEN 1 ELSE 0 END FROM soru s WHERE s.id = soru_oturum_soru.soru_id) WHERE oturum = ?1 AND secim IS NOT NULL AND dogru IS NULL AND soru_id NOT IN (SELECT value FROM json_each(?2))").bind(oturum, JSON.stringify([...kilit])).run();
  return !!(await env.DB.prepare("SELECT 1 AS v FROM soru_oturum_soru WHERE oturum = ? AND secim IS NOT NULL AND dogru IS NULL LIMIT 1").bind(oturum).first());
}
