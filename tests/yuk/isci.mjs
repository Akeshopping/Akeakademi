// YALNIZ yalıtılmış yük ölçümü için giriş dosyası: Pages rotalarını tek bir Worker'da toplar, her isteğin D1 sorgu/satır sayısını başlığa yazar. Yayımlanmaz (tests/ web'den kapalıdır).
import * as mw from "../../functions/_middleware.js";
import * as ai from "../../functions/api/ai.js";
import * as sorular from "../../functions/api/sorular.js";
import * as hesap from "../../functions/api/hesap/[[yol]].js";
import * as soru from "../../functions/api/soru/[[yol]].js";
import * as sosyal from "../../functions/api/sosyal/[[yol]].js";
import * as hata from "../../functions/api/hata.js";
const GRUP = { hesap, soru, sosyal }, TEK = { ai, sorular, hata };
function sayan(DB, n) {
  const ekle = r => { const m = (r && r.meta) || {}; n.oku += m.rows_read || 0; n.yaz += m.rows_written || 0; n.ms += m.duration || 0; return r; };
  const sar = st => ({ _s: st, bind: (...a) => sar(st.bind(...a)), all: async () => { n.q++; return ekle(await st.all()); }, run: async () => { n.q++; return ekle(await st.run()); }, first: async k => { n.q++; const r = ekle(await st.all()); const x = (r.results || [])[0]; return x === undefined ? null : k ? x[k] : x; } });
  return { prepare: s => sar(DB.prepare(s)), batch: async l => { n.q++; const r = await DB.batch(l.map(x => x._s)); r.forEach(ekle); return r; } };
}
const n = { q: 0, oku: 0, yaz: 0, ms: 0 }; let e = null;   // ortam nesnesi, Cloudflare'deki gibi örnek ömrü boyunca aynıdır; sayaç yalnız ardışık ölçümde anlamlıdır
export default { async fetch(request, env, ctx) {
  const u = new URL(request.url); n.q = n.oku = n.yaz = n.ms = 0; e = e || { ...env, DB: env.SAY === "0" ? env.DB : sayan(env.DB, n) };
  if (u.pathname === "/__sql") { const r = await env.DB.batch((await request.json()).map(s => env.DB.prepare(s))); return Response.json(r.map(x => x.results)); }   // yalnız yerel tohumlama
  const [, api, g, ...yol] = u.pathname.split("/"), c = { request, env: e, waitUntil: p => ctx.waitUntil(p) };
  const r = await mw.onRequest({ ...c, next: () => api !== "api" ? new Response("yok", { status: 404 }) : TEK[g] ? TEK[g].onRequest({ ...c, params: {} }) : GRUP[g] ? GRUP[g].onRequest({ ...c, params: { yol } }) : new Response("yok", { status: 404 }) });
  const y = new Response(r.body, r); y.headers.set("x-d1", `${n.q},${n.oku},${n.yaz},${n.ms.toFixed(2)}`); return y;
} };
