// AKE Akademi · Shopier sipariş bildirimi (webhook) · adres: /api/shopier
// Shopier, ödeme alınan her siparişte buraya imzalı bir bildirim gönderir. İmza, webhook kurulurken Shopier'in verdiği
// anahtarla (veritabanında saklanır) doğrulanır; geçersiz imzalı istekler işlenmez.
import { json, fail, sema, ayarOku, hmacHex, esitMi, siparisIsle } from "../../lib/ortak.js";
import { olayYaz } from "../../lib/olay.js";
import { iadeBildirimi } from "../../lib/iade.js";

export async function onRequest({ request, env }) {
  if (request.method !== "POST") return fail(405, "method");
  if (!env.DB) return fail(500, "yapilandirma");
  await sema(env);
  const ham = await request.text();
  if (ham.length > 200000) return fail(413, "buyuk");
  const token = await ayarOku(env, "shopier_webhook_token");
  if (!token) return fail(503, "kurulmadi");
  const imza = request.headers.get("shopier-signature") || "", h = await hmacHex(token, ham);
  if (!imza || !(esitMi(h.hex, imza) || esitMi(h.b64, imza))) { await olayYaz(env, { tur: "odeme_imza", onem: "uyari", request, tekMs: 600000 }); return fail(401, "imza"); }
  const olay = request.headers.get("shopier-event") || "";
  const iade = /^refund\./.test(olay);
  if (olay && olay !== "order.created" && !iade) return json(200, { ok: true, yok_sayildi: olay });
  let o; try { o = JSON.parse(ham); } catch (e) { return fail(400, "json"); }
  if (o && o.data && !o.id) o = o.data;
  if (!o || typeof o !== "object" || Array.isArray(o)) return fail(400, "json");
  if (iade) { try { const r = await iadeBildirimi(env, o); await olayYaz(env, { tur: "odeme_iade", onem: "uyari", ayrinti: r.durum }); return json(200, { ok: true, yok_sayildi: olay, durum: r.durum }); /* üyelik otomatik değişmedi */ } catch (e) { console.error("iade", e); return fail(500, "islem"); } }
  try { const r = await siparisIsle(env, o); return json(200, { ok: true, durum: r.durum }); }
  catch (e) { console.error("siparis", e); return fail(500, "islem"); /* Shopier tekrar dener */ }
}
