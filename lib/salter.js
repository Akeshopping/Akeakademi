// AKE Akademi · acil durdurma: kritik bir bölümü, siteyi kapatmadan ve kod yayınlamadan kapatır
// Yönetim > Güvenlik'ten (D1 "ayar" tablosu, anahtar: salter:<ad>) ya da Cloudflare ayarından AKE_KAPALI="ai,canli" ile. AKE_KAPALI her zaman geçerlidir (D1 çalışmasa da).
// Güvenli geri dönüş: kapanan bölüm 503 "bakim" ve anlaşılır bir ileti verir; hak düşmez, veri silinmez, öğrencinin soru çözmesi sürer.
//   canli : yeni açılış durur; denemeyi önceden açmış öğrencinin GÖNDERİMİ kabul edilir (cevap kaybolmaz).
//   odeme : mağaza satın alma ekranı kapanır; ödenmiş sipariş bildirimleri işlenmeye DEVAM eder (parası alınan öğrenci üyeliksiz kalmaz).
//   kayit : yeni hesap açılmaz; var olan öğrenciler girebilir.
import { fail } from "./ortak.js";
export const SALTERLER = {
  ai: ["AI öğretmen", "AI öğretmen kısa süreliğine kapalı. Mesaj hakkın düşmedi; soru çözmeye devam edebilirsin."],
  canli: ["Canlı deneme", "Canlı denemeler ertelendi. Başladıysan cevapların kaydedilir."],
  odeme: ["Uygulama içi satın alma", "Satın alma kısa süreliğine kapalı. Var olan üyeliğin etkilenmez."],
  kayit: ["Yeni hesap açma", "Yeni hesap açma kısa süreliğine kapalı. Hesabın varsa giriş yapabilirsin."],
  lig: ["Arkadaş ligi", "Arkadaş ligi şu an kapalı. Puanın ve liglerin duruyor."],
  sinif: ["Sınıflar", "Sınıflar şu an kapalı. Kayıtların duruyor."],
  bildirim: ["Bildirim gönderimi", "Bildirim gönderimi kapalı."]
};
/* Kapalı GELENLER. canli: yeterli belgelenmiş eğitmen onaylı soru yok. lig: karar bekliyor (canlıda kapalı). sinif: KVKK kararı (öğretmenin öğrenci özetini görmesi). Kayıtlar silinmez.
   Açmak yalnız Cloudflare ayarı AKE_ACIK="lig" gibi bilinçli bir adımla olur; yönetim düğmesi açamaz. */
export const ILK_KAPALI = ["canli", "lig", "sinif"];
export const ilkKapali = (env, ad) => ILK_KAPALI.includes(ad) && !String((env && env.AKE_ACIK) || "").toLowerCase().split(/[,;\s]+/).includes(ad);
const OMUR = 10000; let bellek = null;   // karar her örnekte en çok 10 sn eskidir
export const _salterSifirla = () => { bellek = null; };
export async function kapaliOlanlar(env, now = Date.now()) {
  const s = new Set(String(env.AKE_KAPALI || "").toLowerCase().split(/[,;\s]+/).filter(x => SALTERLER[x]));
  ILK_KAPALI.forEach(x => ilkKapali(env, x) && s.add(x));
  if (!env.DB) return s;
  if (!bellek || bellek.db !== env.DB || now - bellek.t > OMUR) {
    try { bellek = { db: env.DB, t: now, l: ((await env.DB.prepare("SELECT k FROM ayar WHERE k LIKE 'salter:%' AND v = 'kapali'").all()).results || []).map(r => r.k.slice(7)) }; }
    catch (e) { if (!/no such table/i.test(String(e && e.message))) console.error("salter", e && e.message); bellek = { db: env.DB, t: now, l: bellek && bellek.db === env.DB ? bellek.l : [] }; }   // okunamazsa son bilinen karar sürer
  }
  bellek.l.forEach(x => SALTERLER[x] && s.add(x)); return s;
}
export async function salterYaz(env, ad, kapali) {
  if (!SALTERLER[ad]) return false;
  await env.DB.prepare("INSERT INTO ayar (k, v) VALUES (?, ?) ON CONFLICT (k) DO UPDATE SET v = excluded.v").bind("salter:" + ad, kapali ? "kapali" : "acik").run(); bellek = null; return true;
}
export const bakimYaniti = ad => fail(503, "bakim", SALTERLER[ad][1], { "retry-after": "300" });
/* Yoldan şalter: _middleware kullanır. "kayit" ve "odeme"nin satın alma kısmı uçların içinde denetlenir (yalnız yeni hesap / yalnız satış listesi). */
export function yolSalteri(yol, yontem) {
  if (/^\/api\/ai\/?$/.test(yol)) return "ai";
  const m = /^\/api\/sosyal\/(canli|lig|sinif|ozet)(?:\/(.*))?$/.exec(yol);
  if (m && m[1] === "sinif" && m[2] === "ayril") return null;   // öğrenci kapalıyken de sınıftan ayrılabilir, hesap özeti silinir
  if (m) { if (m[1] === "canli") return /\/(gonder|sonuc)\/?$/.test(yol) || (yontem === "GET" && !m[2]) || /\/sil\/?$/.test(yol) ? null : "canli"; return m[1] === "ozet" ? "sinif" : m[1]; }
  return /^\/api\/bildirim\/gonder\/?$/.test(yol) ? "bildirim" : null;
}
