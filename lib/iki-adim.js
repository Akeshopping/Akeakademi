// AKE Akademi · yönetici için ikinci giriş adımı (TOTP: RFC 6238, HMAC-SHA1, 30 sn, 6 hane)
// Neden: yönetici yetkisi yalnız e-posta oturumuna bağlıydı; oturumu ele geçiren herkes sipariş, abonelik ve soru yayımına ulaşırdı.
// Kripto: yalnız WebCrypto (HMAC, HKDF, AES-GCM, SHA-256). Gizli anahtar D1'de AES-GCM ile şifreli durur (anahtar AKE_GIZLI'den HKDF ile türetilir; veritabanı kopyası tek başına işe yaramaz).
// Tek kullanım: aynı zaman dilimindeki kod ikinci kez geçmez (son_adim tek atomik komutta ilerler). Deneme: 15 dakikada 5; sınırlayıcı çalışmazsa KAPALI kalır.
// Onay OTURUMA bağlıdır (çerez özeti), 8 saat sürer; kritik işlemler son 15 dakikada girilmiş kod ister.
// Kilitlenme çıkışı: kurtarma kodları; o da yoksa Cloudflare ayarına AKE_YON_IKI_ADIM="kapali" yazılır (yalnız proje sahibi erişir, panelde uyarı görünür).
import { sha256, cerez, bearerToken, OTURUM_GUN, B32 as KOD_ALFABE } from "./ortak.js";
import { hizSinir } from "./hiz.js";

export const ONAY_MS = 8 * 3600000, TAZE_MS = 15 * 60000, KURULUM_MS = 15 * 60000, DENEME = 5, DENEME_MS = 15 * 60000;
const B32 = "ABCDEFGHIJKLMNOPQRSTUVWXYZ234567", enc = new TextEncoder();
export const ikiAdimKapali = env => String(env.AKE_YON_IKI_ADIM || "").toLowerCase() === "kapali";

export function b32yaz(b) { let bit = 0, v = 0, o = ""; for (const x of b) { v = (v << 8) | x; bit += 8; while (bit >= 5) { o += B32[(v >>> (bit - 5)) & 31]; bit -= 5; v &= 255; } } return bit ? o + B32[(v << (5 - bit)) & 31] : o; }
export function b32oku(s) { let bit = 0, v = 0; const o = []; for (const c of String(s).toUpperCase().replace(/[\s=-]/g, "")) { const i = B32.indexOf(c); if (i < 0) return null; v = ((v << 5) | i) & 0xfff; bit += 5; if (bit >= 8) { bit -= 8; o.push((v >> bit) & 255); } } return new Uint8Array(o); }
export async function totp(sir, adim, hane = 6) {
  const m = new DataView(new ArrayBuffer(8)); m.setUint32(0, Math.floor(adim / 4294967296)); m.setUint32(4, adim >>> 0);
  const k = await crypto.subtle.importKey("raw", sir, { name: "HMAC", hash: "SHA-1" }, false, ["sign"]), h = new Uint8Array(await crypto.subtle.sign("HMAC", k, m.buffer)), i = h[19] & 15;
  return String((((h[i] & 127) << 24) | (h[i + 1] << 16) | (h[i + 2] << 8) | h[i + 3]) % 10 ** hane).padStart(hane, "0");
}
const esit = (a, b) => { if (a.length !== b.length) return false; let d = 0; for (let i = 0; i < a.length; i++) d |= a.charCodeAt(i) ^ b.charCodeAt(i); return d === 0; };

async function anahtar(env) {
  const g = String(env.AKE_GIZLI || ""); if (g.length < 8) throw new Error("AKE_GIZLI yok");
  const ham = await crypto.subtle.importKey("raw", enc.encode(g), "HKDF", false, ["deriveKey"]);
  return crypto.subtle.deriveKey({ name: "HKDF", hash: "SHA-256", salt: enc.encode("ake-akademi"), info: enc.encode("yonetici-iki-adim-v1") }, ham, { name: "AES-GCM", length: 256 }, false, ["encrypt", "decrypt"]);
}
const b64 = u => btoa(String.fromCharCode(...u)), u8 = s => Uint8Array.from(atob(s), c => c.charCodeAt(0));
/* kid ek doğrulama verisidir: şifreli satır başka yöneticinin satırına kopyalanırsa açılmaz. */
async function sifrele(env, kid, v) { const iv = crypto.getRandomValues(new Uint8Array(12)); return b64(iv) + "." + b64(new Uint8Array(await crypto.subtle.encrypt({ name: "AES-GCM", iv, additionalData: enc.encode(kid) }, await anahtar(env), v))); }
async function coz(env, kid, s) { const [iv, v] = s.split("."); return new Uint8Array(await crypto.subtle.decrypt({ name: "AES-GCM", iv: u8(iv), additionalData: enc.encode(kid) }, await anahtar(env), u8(v))); }

let hazir = false;
async function kur(env) {
  if (hazir) return;
  await env.DB.batch([env.DB.prepare("CREATE TABLE IF NOT EXISTS yonetici_2fa (kid TEXT PRIMARY KEY, sir TEXT NOT NULL, acik INTEGER NOT NULL DEFAULT 0, son_adim INTEGER NOT NULL DEFAULT 0, kurtarma TEXT NOT NULL DEFAULT '[]', tarih INTEGER NOT NULL)"),
    env.DB.prepare("CREATE TABLE IF NOT EXISTS yonetici_onay (hash TEXT PRIMARY KEY, kid TEXT NOT NULL, zaman INTEGER NOT NULL) WITHOUT ROWID")]); hazir = true;
}
const oturumOzet = async request => { const b = bearerToken(request), t = b !== null ? b : cerez(request, "ake_s"); return t ? sha256(t) : ""; };

/* YALNIZ OKUR (tablo kurmaz). { gecti, kurulu, taze } · tablo yoksa ya da okunamazsa gecti:false (kapalı kalır). */
export async function onayDurumu(env, request, kid, now = Date.now()) {
  if (ikiAdimKapali(env)) return { gecti: true, kurulu: false, taze: true, kapali: true };
  try {
    const r = await env.DB.prepare("SELECT (SELECT acik FROM yonetici_2fa WHERE kid = ?1) AS acik, (SELECT zaman FROM yonetici_onay WHERE hash = ?2 AND kid = ?1) AS zaman").bind(kid, await oturumOzet(request)).first();
    const kurulu = !!(r && r.acik), yas = r && r.zaman ? now - r.zaman : Infinity;
    return { gecti: kurulu && yas < ONAY_MS, kurulu, taze: kurulu && yas < TAZE_MS };
  } catch (e) { if (!/no such table/i.test(String(e && e.message))) console.error("iki-adim", e && e.message); return { gecti: false, kurulu: false, taze: false }; }
}
async function onayYaz(env, request, kid, now) {
  await env.DB.batch([env.DB.prepare("INSERT INTO yonetici_onay (hash, kid, zaman) VALUES (?, ?, ?) ON CONFLICT (hash) DO UPDATE SET kid = excluded.kid, zaman = excluded.zaman").bind(await oturumOzet(request), kid, now), env.DB.prepare("DELETE FROM yonetici_onay WHERE zaman < ?").bind(now - ONAY_MS)]);
}
/* Kurulum yalnız YENİ açılmış oturumla (15 dk): çalınmış eski bir oturum, sahibinden önce ikinci adımı kendi cihazına kuramaz. */
export async function kurulumBaslat(env, request, u, now = Date.now()) {
  await kur(env);
  const d = await onayDurumu(env, request, u.id, now);
  if (d.kurulu && !d.taze) return { hata: "iki_adim" };
  if (!d.kurulu) { const o = await env.DB.prepare("SELECT bitis FROM oturum WHERE hash = ?").bind(await oturumOzet(request)).first(); if (!o || now - (o.bitis - OTURUM_GUN * 86400000) > KURULUM_MS) return { hata: "yeniden_gir" }; }
  if (d.kurulu) return { hata: "kurulu" };
  const sir = crypto.getRandomValues(new Uint8Array(20)), s = b32yaz(sir);
  await env.DB.prepare("INSERT INTO yonetici_2fa (kid, sir, acik, son_adim, kurtarma, tarih) VALUES (?, ?, 0, 0, '[]', ?) ON CONFLICT (kid) DO UPDATE SET sir = excluded.sir, tarih = excluded.tarih WHERE yonetici_2fa.acik = 0").bind(u.id, await sifrele(env, u.id, sir), now).run();
  return { anahtar: s, adres: `otpauth://totp/${encodeURIComponent("AKE Akademi:" + (u.eposta || "yönetici"))}?secret=${s}&issuer=${encodeURIComponent("AKE Akademi")}&algorithm=SHA1&digits=6&period=30` };
}
const kurtarmaTemiz = k => String(k || "").toUpperCase().replace(/[^0-9A-Z]/g, "").replace(/O/g, "0").replace(/[IL]/g, "1");
/* { ok, yeniKurtarma?, kurtarmaKalan? } | { hata: "kilit"|"gecici"|"kod"|"kurulu_degil" } */
export async function kodDogrula(env, request, kid, girilen, now = Date.now()) {
  await kur(env);
  const h = await hizSinir(env, { kova: "iki-adim", kimlik: kid, adet: DENEME, ms: DENEME_MS, now, yedekIzin: false });
  if (h.hata) return { hata: "gecici" }; if (!h.izin) return { hata: "kilit" };
  const r = await env.DB.prepare("SELECT sir, acik, son_adim, kurtarma FROM yonetici_2fa WHERE kid = ?").bind(kid).first(); if (!r) return { hata: "kurulu_degil" };
  const ham = String(girilen || "").trim(), kod = ham.replace(/\s/g, "");
  if (/^\d{6}$/.test(kod)) {
    const sir = await coz(env, kid, r.sir), a = Math.floor(now / 30000); let uyan = 0;
    for (const x of [a - 1, a, a + 1]) if (esit(await totp(sir, x), kod)) uyan = Math.max(uyan, x);
    if (!uyan) return { hata: "kod" };
    const ilk = !r.acik, K = ilk ? Array.from({ length: 10 }, () => { const b = crypto.getRandomValues(new Uint8Array(12)); return [...b].map(x => KOD_ALFABE[x & 31]).join(""); }) : null;
    const oz = K ? JSON.stringify(await Promise.all(K.map(k => sha256(kid + "|" + k)))) : r.kurtarma;
    const y = await env.DB.prepare("UPDATE yonetici_2fa SET son_adim = ?1, acik = 1, kurtarma = ?2 WHERE kid = ?3 AND son_adim < ?1 AND sir = ?4 AND acik = ?5").bind(uyan, oz, kid, r.sir, r.acik).run();
    if (!(y && y.meta && y.meta.changes > 0)) return { hata: "kod" };   // aynı kod ikinci kez ya da araya başka işlem girdi
    await onayYaz(env, request, kid, now); return K ? { ok: true, yeniKurtarma: K.map(k => k.match(/.{4}/g).join("-")) } : { ok: true };
  }
  const k = kurtarmaTemiz(ham); if (!r.acik || k.length !== 12) return { hata: "kod" };
  const l = JSON.parse(r.kurtarma || "[]"), oz = await sha256(kid + "|" + k), i = l.indexOf(oz); if (i < 0) return { hata: "kod" };
  l.splice(i, 1);
  const y = await env.DB.prepare("UPDATE yonetici_2fa SET kurtarma = ? WHERE kid = ? AND kurtarma = ?").bind(JSON.stringify(l), kid, r.kurtarma).run();
  if (!(y && y.meta && y.meta.changes > 0)) return { hata: "kod" };
  await onayYaz(env, request, kid, now); return { ok: true, kurtarmaKalan: l.length };
}
export async function sifirla(env, kid) { await env.DB.batch([env.DB.prepare("DELETE FROM yonetici_2fa WHERE kid = ?").bind(kid), env.DB.prepare("DELETE FROM yonetici_onay WHERE kid = ?").bind(kid)]); }
