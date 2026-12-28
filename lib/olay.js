// AKE Akademi · güvenlik olay kaydı ve yönetici uyarısı
// Kişisel veri yazılmaz: e-posta, ad, IP, kod, anahtar YOK. Hesap yalnız iç kimlikle, IP yalnız tuzlu özetle (aynı kaynağı ayırt etmek için) tutulur.
// İlk sürümde kimlik ve IP özeti de YAZILMAZ: güvenlik kaydının aydınlatma metni KVKK kararını bekliyor. Karardan sonra AKE_OLAY_KIMLIK=1 ile açılır.
// Kapalıyken yalnız zaman, tür, önem ve kimliksiz ayrıntı kalır; kilitler ve uyarılar bundan etkilenmez (lib/hiz.js, lib/iki-adim.js).
// Kayıt yazılamazsa asıl işlem ENGELLENMEZ (olay günlüğü bir kapı değildir); hata sunucu günlüğüne düşer.
import { sha256, epostaGonder, epostaSablon } from "./ortak.js";
import { hizSinir, ipOf } from "./hiz.js";

export const SAKLA_GUN = 180;
export const ONEM = ["bilgi", "uyari", "kritik"];
const SQL = ["CREATE TABLE IF NOT EXISTS guvenlik_olay (id INTEGER PRIMARY KEY, zaman INTEGER NOT NULL, tur TEXT NOT NULL, onem TEXT NOT NULL, kid TEXT, ip TEXT, ayrinti TEXT)", "CREATE INDEX IF NOT EXISTS guvenlik_olay_zaman ON guvenlik_olay (zaman)"];
let hazir = false;
async function kur(env) { if (!hazir) { await env.DB.batch(SQL.map(s => env.DB.prepare(s))); hazir = true; } }
const BASLIK = {
  iki_adim_kuruldu: "Yönetici ikinci adımı kuruldu", iki_adim_yanlis: "Yanlış yönetici kodu", iki_adim_gecti: "Yönetici kodu doğrulandı", iki_adim_kilit: "Yönetici kodu art arda yanlış girildi", kurtarma_kullanildi: "Kurtarma kodu kullanıldı", iki_adim_sifirlandi: "İkinci adım sıfırlandı",
  salter: "Acil durdurma değişti", odeme_imza: "İmzası geçersiz ödeme bildirimi", ai_butce: "AI bütçesi doldu", ai_butce_80: "AI bütçesi dolmak üzere", odeme_iade: "Ödeme iadesi ya da iptali"
};
export const baslikOf = t => BASLIK[t] || t;

/* ayrinti: kısa, düz metin. Denetim karakterleri ve e-postaya benzeyen metin yazılmadan önce temizlenir. */
const temiz = s => String(s == null ? "" : s).replace(/[\u0000-\u001f]/g, " ").replace(/[^\s@]+@[^\s@]+/g, "[e-posta]").slice(0, 200);
/* tekMs verilirse aynı tür o süre içinde bir kez yazılır (saldırgan kaydı şişiremez). */
export async function olayYaz(env, { tur, onem = "bilgi", kid = null, request = null, ayrinti = "", tekMs = 0, now = Date.now() }) {
  if (!env || !env.DB) return false;
  try {
    if (tekMs) { const h = await hizSinir(env, { kova: "olay", kimlik: tur, adet: 1, ms: tekMs, now }); if (!h.izin) return false; }
    await kur(env);
    const kimlikli = env.AKE_OLAY_KIMLIK === "1"; if (!kimlikli) { kid = null; ayrinti = String(ayrinti == null ? "" : ayrinti).replace(/\S*\d{4,}\S*|\b[a-z]{0,2}[0-9a-f]{8,}\b/gi, "[kimlik]"); }
    const ip = kimlikli && request ? (await sha256((env.AKE_HIZ_TUZ || env.AKE_GIZLI || "ake-hiz") + "|olay|" + ipOf(request))).slice(0, 12) : null;
    await env.DB.prepare("INSERT INTO guvenlik_olay (zaman, tur, onem, kid, ip, ayrinti) VALUES (?, ?, ?, ?, ?, ?)").bind(now, String(tur).slice(0, 40), ONEM.includes(onem) ? onem : "bilgi", kid, ip, temiz(ayrinti)).run();
    if (Math.random() < 0.02) await env.DB.prepare("DELETE FROM guvenlik_olay WHERE zaman < ?").bind(now - SAKLA_GUN * 86400000).run();
    if (onem === "kritik") await uyar(env, tur, ayrinti, now);
    return true;
  } catch (e) { console.error("olay", e && e.message); return false; }
}
/* E-posta uyarısı: tür başına saatte 1, toplamda günde 10 (e-posta kotası saldırıyla bitirilemez). */
async function uyar(env, tur, ayrinti, now) {
  const to = String(env.AKE_YONETICI || "alikaaneren13@gmail.com").split(/[,\s]+/).filter(Boolean)[0]; if (!to || !env.RESEND_API_KEY) return;
  if (!(await hizSinir(env, { kova: "olay-posta", kimlik: tur, adet: 1, ms: 3600000, now })).izin || !(await hizSinir(env, { kova: "olay-posta-gun", kimlik: "tum", adet: 10, ms: 86400000, now })).izin) return;
  const m = `${baslikOf(tur)}. ${temiz(ayrinti)}`.trim();
  await epostaGonder(env, { to, subject: "[AKE] Güvenlik: " + baslikOf(tur), text: m + "\nAyrıntı yönetim panelinde, Güvenlik bölümünde. Bu işlemi sen yapmadıysan oturumlarını kapat.", html: epostaSablon("Güvenlik uyarısı", `<p style="margin:0">${m.replace(/[<>&"]/g, "")}</p><p style="margin:14px 0 0">Ayrıntı yönetim panelinde, Güvenlik bölümünde. Bu işlemi sen yapmadıysan oturumlarını kapat.</p>`), zamanAsimiMs: 5000 });
}
export async function olayListe(env, adet = 100) {
  try { return (await env.DB.prepare("SELECT zaman, tur, onem, kid, ip, ayrinti FROM guvenlik_olay ORDER BY id DESC LIMIT ?").bind(adet).all()).results.map(r => ({ ...r, baslik: baslikOf(r.tur) })); }
  catch (e) { if (/no such table/i.test(String(e && e.message))) return []; throw e; }
}
