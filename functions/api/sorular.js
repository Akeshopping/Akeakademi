// AKE Akademi · web soru havuzu (CEVAPSIZ, herkese açık, önbellekli) · adres: /api/sorular
// Yanıt YALNIZ soru metnidir: id, s, t, d, p?, q, o. Doğru şık (a) ve çözüm (x) bu uçtan HİÇ çıkmaz; web, cevabı soru API'sinin web uçlarıyla
// sunucudan alır (pratikte cevaptan sonra, denemede bitişten sonra; bkz. web-cevap / web-bitir). Gömülü banka (kaynak 'gomulu') sayfa paketinde cevapsız olarak zaten bulunur; burada tekrarlanmaz.
import { json, fail, sema, soruSema } from "../../lib/ortak.js";
import { ortakYanit } from "../../lib/onbellek.js";
import { karisabilir } from "../../lib/sik-sira.js";
import { numaraliBozukMu } from "../../lib/soru-gorunur.js";

export function cevapsiz(id, s, t, d, k, x) {
  if (!k || typeof k.q !== "string" || !Array.isArray(k.o) || k.o.length !== 5) return null;
  const o = { id, s, t, d };
  if (typeof k.p === "string" && k.p) o.p = k.p;
  o.q = k.q; o.o = k.o.map(String); if (karisabilir({ q: k.q, p: k.p, o: k.o, x })) o.ks = 1;   // yalnız işaret; x çıkmaz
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
  try {   // kanonik şema (göç sonrası): uygun, kopya olmayan, gömülü olmayan; göç edilmemiş eski onaylı satırlar json'dan okunur
    satirlar = (await env.DB.prepare("SELECT id, s, t, d, json, govde, a, x, kaynak, kopya_of, durum, karar FROM soru WHERE durum = 'onayli' ORDER BY karar ASC, id ASC LIMIT 20000").all()).results || [];
  } catch (e) {   // göç öncesi şema
    satirlar = (await env.DB.prepare("SELECT id, s, t, d, json, durum, karar FROM soru WHERE durum = 'onayli' ORDER BY karar ASC LIMIT 20000").all()).results || [];
  }
  /* ÖĞRENCİYE YALNIZ eğitmen onaylı ('onayli') soru sunulur; 'banka' (inceleme kuyruğu) ve teknik kabul sunulmaz (karar 2026-12-20).
     izinli: onaylı VE sunulabilir TÜM kimlikler (gömülü olanlar dahil, yalnız kimlik); web istemcisi sayfa paketindeki gömülü soruları bu listeyle süzer. */
  const sorular = [], izinli = []; let son = 0;
  for (const r of satirlar) {
    let ham;
    if (r.durum !== "onayli") continue;
    if (r.govde) { if (r.kopya_of || r.a == null || r.x == null) continue; ham = r.govde; }
    else ham = r.json;   // json içindeki a/x cevapsiz() ile ATILIR
    if (r.kaynak === "gomulu") { izinli.push(r.id); continue; }
    let k; try { k = JSON.parse(ham); } catch (e) { continue; }
    const q = cevapsiz(r.id, r.s, r.t, r.d, k, r.govde ? r.x : k.x); if (!q || numaraliBozukMu(q)) continue;
    sorular.push(q); izinli.push(r.id); son = Math.max(son, r.karar || 0);
    if (sorular.length >= 5000) break;
  }
  return json(200, { sorular, izinli, s: son }, { "cache-control": "public, max-age=300" });
}
