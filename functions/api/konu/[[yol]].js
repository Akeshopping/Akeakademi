// AKE Akademi · Konu Anlatımı API (TASLAK dalı). Ayrıntı ve erişim kuralı: lib/konu-api.js
//   GET /api/konu/katalog · GET /api/konu/ilerleme · GET /api/konu/<id>/(kisa|tam|ilgili|kisisel) · POST /api/konu/<id>/(yoklama|bitir)
import { konuApi } from "../../../lib/konu-api.js";
export const onRequest = ({ request, env, params }) => konuApi(request, env, params);
