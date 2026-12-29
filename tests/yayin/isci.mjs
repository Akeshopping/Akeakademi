// YALNIZ yerel yayın provası: Pages rotalarını tek bir Worker'da toplar. Yayımlanmaz (tests/ web'den kapalıdır).
import * as mw from "../../functions/_middleware.js";
import * as ai from "../../functions/api/ai.js";
import * as sorular from "../../functions/api/sorular.js";
import * as shopier from "../../functions/api/shopier.js";
import * as geribildirim from "../../functions/api/geribildirim.js";
import * as hata from "../../functions/api/hata.js";
import * as hesap from "../../functions/api/hesap/[[yol]].js";
import * as soru from "../../functions/api/soru/[[yol]].js";
import * as sosyal from "../../functions/api/sosyal/[[yol]].js";
import * as yonetim from "../../functions/api/yonetim/[[yol]].js";
const GRUP = { hesap, soru, sosyal, yonetim }, TEK = { ai, sorular, shopier, geribildirim, hata };
export default { fetch(request, env, ctx) {
  const [, api, g, ...yol] = new URL(request.url).pathname.split("/"), c = { request, env, waitUntil: p => ctx.waitUntil(p) }, yok = () => new Response("yok", { status: 404 });
  return mw.onRequest({ ...c, next: () => api !== "api" ? yok() : TEK[g] ? TEK[g].onRequest({ ...c, params: {} }) : GRUP[g] ? GRUP[g].onRequest({ ...c, params: { yol } }) : yok() });
} };
