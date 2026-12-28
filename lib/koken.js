// AKE Akademi · istek kaynağı denetimi (CSRF) · hem _middleware hem yönetim uçları kullanır
// Durum değiştiren istek, sayfanın açıldığı adresin AYNISINDAN gelmelidir. Joker yok: www ve apex ayrı sayılır (istemci göreli adres kullanır).
const GUVENLI = new Set(["GET", "HEAD", "OPTIONS"]);
/* Sunucudan sunucuya bildirimler: çerez taşımaz, kendi imza/gizli anahtar denetimleri vardır. */
const BILDIRIM = /^\/api\/(shopier|magaza)(\/|$)/;

/* Origin yoksa Sec-Fetch-Site ya da Referer aranır; hiçbiri yoksa false. */
export function ayniKaynak(request) {
  if (GUVENLI.has(request.method)) return true;
  const beklenen = new URL(request.url).origin, o = request.headers.get("origin");
  if (o !== null) return o === beklenen;
  if (request.headers.get("sec-fetch-site") === "same-origin") return true;
  const ref = request.headers.get("referer");
  if (ref) { try { return new URL(ref).origin === beklenen; } catch (e) { return false; } }
  return false;
}
/* Bütün /api uçları için ortak kapı. true = istek reddedilmeli.
   - Oturum çereziyle gelen yazma: aynı kaynak KANITLANMALI (başlık yoksa da ret).
   - Çerezsiz yazma: yabancı Origin varsa ret (başka sitenin formuyla öğrenciyi başka hesaba sokma). Mobil uygulama Origin göndermez, Bearer kullanır. */
export function kaynakRed(request, yol) {
  if (GUVENLI.has(request.method) || !/^\/api\//.test(yol) || BILDIRIM.test(yol)) return false;
  if (request.headers.get("authorization")) return false;   // başka site bu başlığı kendiliğinden ekleyemez; oturum() da yalnız Bearer'a bakar
  if (/(?:^|;\s*)ake_s=/.test(request.headers.get("cookie") || "")) return !ayniKaynak(request);
  const o = request.headers.get("origin"); return o !== null && o !== new URL(request.url).origin;
}
