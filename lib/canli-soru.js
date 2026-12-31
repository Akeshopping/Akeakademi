// AKE Akademi · canlı deneme sürerken cevap kilidi. Canlı deneme bu adayda kapalı gelir (lib/salter.js); açılırsa süren denemenin soruları başka uçtan öğrenilemez.
const yokMu = e => /no such (table|column)/i.test(String(e && e.message));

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
