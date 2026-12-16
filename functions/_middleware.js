// Tüm Function-yönlendirilen isteklerde (bkz. _routes.json) korunan yolları 404 + no-store ile kapatır; diğerlerini olduğu gibi geçirir.
// Neden klasör rotaları yetmez: statik sunucu "//fabrika/..", "/%66abrika/..", "/fabrika//.." gibi biçimleri çözüp dosyayı sunuyor.
// Ek: V2 (anahtarsız merkezi havuz) açıkken /sorular/*.json (a/x taşıyan statik dosyalar) da kapanır; web soruları /api/soru/web-banka'dan alır.
import { korunanMi, korumaYaniti, yolParcalari } from "../lib/yol-koruma.js";
import { anahtarsizMod, soruDosyasiMi } from "../lib/anahtarsiz-mod.js";
export const onRequest = ({ request, next, env }) => {
  const p = new URL(request.url).pathname;
  return korunanMi(p) || (anahtarsizMod(env) && soruDosyasiMi(yolParcalari(p))) ? korumaYaniti() : next();
};
