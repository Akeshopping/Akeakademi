// Tüm Function-yönlendirilen isteklerde (bkz. _routes.json) korunan yolları 404 + no-store ile kapatır; diğerlerini olduğu gibi geçirir.
// Neden klasör rotaları yetmez: statik sunucu "//fabrika/..", "/%66abrika/..", "/fabrika//.." gibi biçimleri çözüp dosyayı sunuyor.
import { korunanMi, korumaYaniti, yalnizTestMi, testAdresiMi } from "../lib/yol-koruma.js";
export const onRequest = ({ request, next }) => { const u = new URL(request.url); return korunanMi(u.pathname) || (yalnizTestMi(u.pathname) && !testAdresiMi(u.hostname)) ? korumaYaniti() : next(); };
