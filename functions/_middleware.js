// Tüm Function-yönlendirilen isteklerde (bkz. _routes.json) korunan yolları 404 + no-store ile kapatır; diğerlerini olduğu gibi geçirir.
// Neden klasör rotaları yetmez: statik sunucu "//fabrika/..", "/%66abrika/..", "/fabrika//.." gibi biçimleri çözüp dosyayı sunuyor.
// API istekleri için iki ortak kapı daha: başka siteden gelen yazma isteği (lib/koken.js) ve acil durdurma (lib/salter.js).
import { korunanMi, korumaYaniti } from "../lib/yol-koruma.js";
import { kaynakRed } from "../lib/koken.js";
import { yolSalteri, kapaliOlanlar, bakimYaniti } from "../lib/salter.js";
import { fail } from "../lib/ortak.js";
export const onRequest = ({ request, env, next }) => {
  const u = new URL(request.url), y = u.pathname;
  if (korunanMi(y)) return korumaYaniti();
  if (kaynakRed(request, y)) return fail(403, "origin", "Bu istek farklı bir siteden geldiği için reddedildi.");
  /* AKE_BAKIM=1: veritabanı geri yüklenirken hiçbir kayıt yazılmasın diye bütün API kapanır (soru listesi dışında). Yalnız Cloudflare ayarından açılır; site ve cihazdaki ilerleme açık kalır. */
  if (env && env.AKE_BAKIM === "1" && /^\/api\//.test(y) && y !== "/api/sorular") return fail(503, "bakim", "Kısa bir bakım var. İlerlemen cihazında duruyor; birazdan kendiliğinden kaydedilecek.", { "retry-after": "120" });
  const s = yolSalteri(y, request.method); if (!s) return next();
  return kapaliOlanlar(env || {}).then(k => k.has(s) ? bakimYaniti(s) : next());
};
