// AKE Akademi · arkadaş ligi puanı (SUNUCU hesaplar)
// Kaynak yalnız sunucunun kendi yazdığı kayıtlardır: soru_oturum / soru_oturum_soru (web ve mobil cevapları), web_bitis ve canli_sonuc.
// İstemcinin bildirdiği hiçbir sayı puana girmez.
//
// Kural (haftalık, Türkiye saati):
//   doğru 10, yanlış 2, en az 20 cevaplı biten deneme 50 (günde en çok DENEME_GUN), günlük toplam en çok GUN_SINIR.
//   Bir soru haftada bir kez sayılır: soruyla o hafta ilk karşılaşma geçerlidir. Boş bırakılıp denemesi bitirilen (anahtarı açılan) soru da
//   "karşılaşılmış" sayılır; sonradan doğru işaretlemek puan getirmez.
//   Odak turu sunucuda doğrulanamadığı için puan getirmez.
//   Zaman sunucu saatidir. Web cevabında istemcinin "ts" ipucu DEĞİL, ilerleme_olay.zaman (kayıt anı) kullanılır.
//   Canlı deneme sonucu, sonuç saatinden önce puana girmez; aksi hâlde puan farkından sonuç okunabilirdi.
import { haftaAnahtar, haftaBitis } from "./sosyal.js";

export const GUN_SINIR = 2500, DENEME_GUN = 3, DENEME_EN_AZ = 20;
const PUAN = { dogru: 10, yanlis: 2, deneme: 50 };
const HAFTA = 7 * 86400000, TAZE_MS = 120000, KAPANIS_PAYI = 6 * 3600000;
const gunNo = ms => Math.floor((ms + 3 * 3600000) / 86400000);   // Türkiye günü

/* Her satır: (kid, soru, ilk karşılaşma anı, doğruluk). SQLite, MIN() ile birlikte seçilen yalın sütunu o en küçük satırdan alır. */
const SQL_CEVAP = `SELECT kid, soru, MIN(z) AS z, dogru FROM (
    SELECT o.kid AS kid, q.soru_id AS soru, q.dogru AS dogru,
      CASE WHEN q.dogru IS NULL THEN COALESCE(w.zaman, o.bitis)
           WHEN o.filtre IN ('web', 'web:deneme') THEN COALESCE(e.zaman, w.zaman)
           WHEN o.mod = 'exam' THEN o.bitis ELSE q.cevap_zamani END AS z
      FROM soru_oturum o JOIN soru_oturum_soru q ON q.oturum = o.id
      LEFT JOIN web_bitis w ON w.oturum = o.id
      LEFT JOIN ilerleme_olay e ON e.kid = o.kid AND e.oturum = o.id AND e.soru_id = q.soru_id
     WHERE o.kid IN (SELECT value FROM json_each(?1)) AND o.sona_erme >= ?2
       AND (q.dogru IS NOT NULL OR w.oturum IS NOT NULL OR (o.mod = 'exam' AND o.durum = 'bitti'))
  ) WHERE z >= ?2 AND z < ?3 GROUP BY kid, soru`;
const SQL_DENEME = `SELECT o.kid AS kid, COALESCE(w.zaman, o.bitis) AS z
    FROM soru_oturum o LEFT JOIN web_bitis w ON w.oturum = o.id
   WHERE o.kid IN (SELECT value FROM json_each(?1)) AND o.sona_erme >= ?2
     AND ((o.filtre = 'web:deneme' AND w.oturum IS NOT NULL) OR (o.mod = 'exam' AND o.durum = 'bitti'))
     AND COALESCE(w.zaman, o.bitis) >= ?2 AND COALESCE(w.zaman, o.bitis) < ?3
     AND (SELECT COUNT(*) FROM soru_oturum_soru q WHERE q.oturum = o.id AND q.dogru IS NOT NULL) >= ${DENEME_EN_AZ}`;
/* 75 sn: kabul toleransı + anahtar gecikmesi (functions/api/sosyal: sonucOf) */
const SQL_CANLI = `SELECT s.kid AS kid, s.d AS d, s.y AS y, s.tarih AS z FROM canli_sonuc s JOIN canli c ON c.id = s.canli
   WHERE s.kid IN (SELECT value FROM json_each(?1)) AND s.tarih >= ?2 AND s.tarih < ?3 AND c.baslangic + c.sure * 60000 + 75000 <= ?4`;

async function oku(env, sql, ...p) {
  try { return (await env.DB.prepare(sql).bind(...p).all()).results || []; }
  catch (e) { if (/no such table/i.test(String(e && e.message))) return []; throw e; }   // soru bankası hiç kullanılmamış kurulum: puan 0
}

/* Kayıtlardan hesap: Map(kid → puan). [bas, son) haftanın sınırlarıdır. */
export async function ligPuanHesapla(env, kidler, bas, son, now) {
  const puan = new Map(kidler.map(k => [k, 0])); if (!kidler.length) return puan;
  const j = JSON.stringify(kidler), gun = new Map();
  const g = (kid, z) => { const a = kid + "|" + gunNo(z); let v = gun.get(a); if (!v) gun.set(a, v = { kid, p: 0, den: 0 }); return v; };
  for (const r of await oku(env, SQL_CEVAP, j, bas, son)) if (r.dogru !== null) g(r.kid, r.z).p += r.dogru ? PUAN.dogru : PUAN.yanlis;
  for (const r of await oku(env, SQL_DENEME, j, bas, son)) g(r.kid, r.z).den++;
  for (const r of await oku(env, SQL_CANLI, j, bas, son, now)) { const v = g(r.kid, r.z); v.p += r.d * PUAN.dogru + r.y * PUAN.yanlis; if (r.d + r.y >= DENEME_EN_AZ) v.den++; }
  for (const v of gun.values()) puan.set(v.kid, puan.get(v.kid) + Math.min(GUN_SINIR, v.p + Math.min(DENEME_GUN, v.den) * PUAN.deneme));
  return puan;
}

/* Önbellekli puan: bu hafta 2 dk, kapanan hafta (sonuçlar oturduktan sonra) kalıcı. Sıralamayı art arda açmak kayıtları yeniden okutmaz.
   t: haftanın içinde bir an. zorla: öğrencinin kendi puanı (POST xp) hemen yenilenir. */
export async function ligPuanlari(env, kidler, t, now, zorla) {
  const out = new Map(); if (!kidler.length) return out;
  const hafta = haftaAnahtar(t), son = haftaBitis(t), bas = son - HAFTA, kesin = son + KAPANIS_PAYI;
  const { results } = await env.DB.prepare("SELECT kid, puan, u FROM lig_puan WHERE hafta = ? AND kid IN (SELECT value FROM json_each(?))").bind(hafta, JSON.stringify(kidler)).all();
  for (const r of results || []) if (r.u >= kesin || (!zorla && now - r.u < TAZE_MS)) out.set(r.kid, r.puan);
  const eksik = kidler.filter(k => !out.has(k));
  if (eksik.length) {
    for (const [k, p] of await ligPuanHesapla(env, eksik, bas, son, now)) out.set(k, p);
    await env.DB.batch(eksik.map(k => env.DB.prepare("INSERT INTO lig_puan (kid, hafta, puan, u) VALUES (?, ?, ?, ?) ON CONFLICT (kid, hafta) DO UPDATE SET puan = excluded.puan, u = excluded.u").bind(k, hafta, out.get(k), now)));
  }
  return out;
}
