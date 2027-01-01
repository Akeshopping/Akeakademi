// AKE Akademi · web soru havuzu (CEVAPSIZ, herkese açık, önbellekli) · adres: /api/sorular
// Yanıt YALNIZ soru metnidir: id, s, t, d, p?, q, o. Doğru şık (a) ve çözüm (x) bu uçtan HİÇ çıkmaz; web, cevabı soru API'sinin web uçlarıyla
// sunucudan alır (pratikte cevaptan sonra, denemede bitişten sonra; bkz. web-cevap / web-bitir). Gömülü banka (kaynak 'gomulu') sayfa paketinde cevapsız olarak zaten bulunur; burada tekrarlanmaz.
import { json, fail, sema, soruSema } from "../../lib/ortak.js";
import { ortakYanit } from "../../lib/onbellek.js";
import { numaraliBozukMu } from "../../lib/soru-gorunur.js";
import { bekliyorMu } from "../../lib/bekleyen-soru.js";
import { ILK_KAPALI, kapaliOlanlar } from "../../lib/salter.js";

export function cevapsiz(id, s, t, d, k) {
  if (!k || typeof k.q !== "string" || !Array.isArray(k.o) || k.o.length !== 5) return null;
  const o = { id, s, t, d };
  if (typeof k.p === "string" && k.p) o.p = k.p;
  o.q = k.q; o.o = k.o.map(String);
  return o;
}
/* Yanıt herkese aynıdır: aynı bölgedeki öğrenciler 2 dakika ortak kopyayı alır (lib/onbellek.js). Öğrenciye ait hiçbir bilgi içermez. */
export async function onRequest({ request, env, waitUntil }) {
  if (request.method !== "GET") return fail(405, "method");
  if (!env.DB) return json(200, { sorular: [], izinli: [], s: 0 });
  return ortakYanit("sorular-v1", 120, () => havuz(env), { waitUntil });
}
async function havuz(env) {
  await sema(env); await soruSema(env);
  let satirlar;
  try {   // kanonik şema (geçiş sonrası): kopya olmayan, cevabı sunucuda duran sorular; geçişten önceki onaylı satırlar json'dan okunur
    satirlar = (await env.DB.prepare("SELECT id, s, t, d, json, govde, a, x, kaynak, kopya_of, karar FROM soru WHERE durum = 'onayli' OR (durum = 'banka' AND govde IS NOT NULL) ORDER BY karar ASC, id ASC LIMIT 20000").all()).results || [];
  } catch (e) {   // geçiş öncesi şema
    satirlar = (await env.DB.prepare("SELECT id, s, t, d, json, karar FROM soru WHERE durum = 'onayli' ORDER BY karar ASC LIMIT 20000").all()).results || [];
  }
  /* Havuz bugünkü canlı havuzdur; 'banka' (depodan içe aktarılan) eğitmen onayı DEĞİLDİR ve öyle gösterilmez (o kural #142'de).
     izinli: gömülü olanlar dahil bütün kimlikler; sayfa, sunucunun tanımadığı gömülü soruyu göstermez. */
  const sorular = [], izinli = []; let son = 0;
  for (const r of satirlar) {
    if (bekliyorMu(r.id)) continue;   // eğitmen kararı bekleyen soru yeni teste girmez
    if (r.govde && (r.kopya_of || r.a == null || r.x == null)) continue;
    if (r.kaynak === "gomulu") { izinli.push(r.id); continue; }
    let k; try { k = JSON.parse(r.govde || r.json); } catch (e) { continue; }   // json içindeki a/x cevapsiz() ile ATILIR
    const o = cevapsiz(r.id, r.s, r.t, r.d, k); if (!o || numaraliBozukMu(o)) continue;
    sorular.push(o); izinli.push(r.id); son = Math.max(son, r.karar || 0);
    if (sorular.length >= 5000) break;
  }
  const k = await kapaliOlanlar(env);   // site "geçici olarak kapalı" notunu sunucunun gerçek kararına göre gösterir
  return json(200, { sorular, izinli, s: son, kapali: ILK_KAPALI.filter(x => k.has(x)) }, { "cache-control": "public, max-age=300" });
}
