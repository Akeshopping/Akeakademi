// AKE Akademi · sunucu ortak yardımcıları (Cloudflare Pages Functions tarafından içe aktarılır)
// Bu dosyada gizli bilgi yoktur; anahtarlar Cloudflare ayarlarındaki ortam değişkenlerinden okunur.

export const B32 = "0123456789ABCDEFGHJKMNPQRSTVWXYZ";
export const EPOCH = Date.UTC(2026, 0, 1);
export const isoOf = n => new Date(EPOCH + n * 86400000).toISOString().slice(0, 10);
export const bugunNo = () => Math.floor((Date.now() + 3 * 3600000 - EPOCH) / 86400000); // Türkiye saati (UTC+3)
export const bugunIso = () => new Date(Date.now() + 3 * 3600000).toISOString().slice(0, 10);
export const ayAnahtar = () => bugunIso().slice(0, 7);
export const kodAnahtar = c => { let s = String(c || "").toUpperCase().replace(/[^0-9A-Z]/g, ""); if (s.startsWith("AKE")) s = s.slice(3); return s.replace(/O/g, "0").replace(/[IL]/g, "1"); };

export function json(status, obj, extra) {
  return new Response(JSON.stringify(obj), { status, headers: Object.assign({ "content-type": "application/json; charset=utf-8", "cache-control": "no-store" }, extra || {}) });
}
export const fail = (status, error, message, extra) => json(status, { error, message: message || "" }, extra);

export async function sha256(s) {
  const b = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(s));
  return [...new Uint8Array(b)].map(x => x.toString(16).padStart(2, "0")).join("");
}
export function rastgele(n) { const a = new Uint8Array(n); crypto.getRandomValues(a); return [...a].map(x => x.toString(16).padStart(2, "0")).join(""); }

/* ---------- erişim kodları ---------- */
export function kodlarEnv(env) {
  const m = new Map();
  String(env.AKE_KODLAR || "").split(/[,;\n]+/).forEach(x => {
    const [k, p] = x.split(":").map(s => (s || "").trim());
    if (k && k.length >= 6) m.set(k.toUpperCase(), (p || "").toLowerCase() === "premium" ? "premium" : "orta");
  });
  return m;
}
function b32dec(s) {
  let bits = 0, val = 0; const out = [];
  for (const ch of s) { const v = B32.indexOf(ch); if (v < 0) return null; val = ((val << 5) | v) & 0xffff; bits += 5; if (bits >= 8) { bits -= 8; out.push((val >> bits) & 255); } }
  return new Uint8Array(out);
}
export async function sureliKod(env, code) {
  const sec = String(env.AKE_GIZLI || "").trim();
  if (!/^[0-9a-fA-F]{64}$/.test(sec)) return null;
  const k = kodAnahtar(code); if (k.length !== 16) return null;
  const b = b32dec(k); if (!b || b.length !== 10 || (b[0] >> 4) !== 1) return null;
  const key = await crypto.subtle.importKey("raw", new Uint8Array(sec.match(/../g).map(h => parseInt(h, 16))), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  const mac = new Uint8Array(await crypto.subtle.sign("HMAC", key, b.slice(0, 5)));
  let diff = 0; for (let i = 0; i < 5; i++) diff |= mac[i] ^ b[5 + i];
  if (diff) return null;
  return { plan: (b[0] & 15) === 2 ? "premium" : "orta", exp: (b[1] << 8) | b[2], key: k };
}
export const iptalEnv = env => new Set(String(env.AKE_IPTAL || "").split(/[,;\n]+/).map(kodAnahtar).filter(Boolean));
/* Kodu çözümle: { anahtar, plan, bitis ("" = süresiz) } ya da { hata, durum } */
export async function kodCoz(env, code) {
  const ham = String(code || "").trim().toUpperCase();
  const eski = kodlarEnv(env).get(ham);
  if (eski) return { anahtar: "L:" + ham, plan: eski, bitis: "" };
  const k = await sureliKod(env, ham);
  if (!k || iptalEnv(env).has(k.key)) return { hata: "kod", durum: 401 };
  if (bugunNo() > k.exp) return { hata: "suresi", durum: 401 };
  return { anahtar: k.key, plan: k.plan, bitis: isoOf(k.exp) };
}
export const maskele = a => String(a || "").startsWith("L:") ? "deneme kodu" : "AKE-" + String(a).slice(0, 4) + "-••••";

/* ---------- veritabanı ---------- */
let semaHazir = false;
export async function sema(env) {
  if (semaHazir) return;
  if (!env.DB) throw new Error("DB yok");
  await env.DB.batch([
    env.DB.prepare("CREATE TABLE IF NOT EXISTS kullanici (id TEXT PRIMARY KEY, eposta TEXT UNIQUE, ad TEXT, google TEXT UNIQUE, olusturma INTEGER, son INTEGER)"),
    env.DB.prepare("CREATE TABLE IF NOT EXISTS oturum (hash TEXT PRIMARY KEY, kid TEXT NOT NULL, bitis INTEGER NOT NULL)"),
    env.DB.prepare("CREATE INDEX IF NOT EXISTS oturum_kid ON oturum (kid)"),
    env.DB.prepare("CREATE TABLE IF NOT EXISTS giris (eposta TEXT PRIMARY KEY, hash TEXT, bitis INTEGER, deneme INTEGER, son_gonderim INTEGER, pencere INTEGER, sayac INTEGER)"),
    env.DB.prepare("CREATE TABLE IF NOT EXISTS veri (kid TEXT NOT NULL, alan TEXT NOT NULL, json TEXT NOT NULL, u INTEGER, PRIMARY KEY (kid, alan))"),
    env.DB.prepare("CREATE TABLE IF NOT EXISTS kod (anahtar TEXT PRIMARY KEY, kid TEXT, plan TEXT, bitis TEXT, tarih INTEGER, siparis TEXT)"),
    env.DB.prepare("CREATE INDEX IF NOT EXISTS kod_kid ON kod (kid)"),
    env.DB.prepare("CREATE TABLE IF NOT EXISTS kullanim (kid TEXT NOT NULL, ay TEXT NOT NULL, mesaj INTEGER DEFAULT 0, guclu INTEGER DEFAULT 0, PRIMARY KEY (kid, ay))"),
    /* AI gider sınırı sayaçları (lib/ai-butce.js). Aynı tanım migrations/0007_ai_sayac.sql içindedir. */
    env.DB.prepare("CREATE TABLE IF NOT EXISTS ai_sayac (anahtar TEXT NOT NULL, donem TEXT NOT NULL, deger INTEGER NOT NULL DEFAULT 0, PRIMARY KEY (anahtar, donem)) WITHOUT ROWID"),
    env.DB.prepare("CREATE TABLE IF NOT EXISTS ucretsiz (kid TEXT NOT NULL, donem TEXT NOT NULL, tur TEXT NOT NULL, adet INTEGER NOT NULL DEFAULT 0, PRIMARY KEY (kid, donem, tur))"),
    env.DB.prepare("CREATE TABLE IF NOT EXISTS ucretsiz_kimlik (kimlik TEXT NOT NULL, donem TEXT NOT NULL, tur TEXT NOT NULL, adet INTEGER NOT NULL DEFAULT 0, PRIMARY KEY (kimlik, donem, tur))"),
    env.DB.prepare("CREATE TABLE IF NOT EXISTS ayar (k TEXT PRIMARY KEY, v TEXT)"),
    env.DB.prepare("CREATE TABLE IF NOT EXISTS siparis (id TEXT PRIMARY KEY, eposta TEXT, ad TEXT, paket TEXT, anahtar TEXT, tutar TEXT, tarih INTEGER, durum TEXT, ham TEXT)"),
    env.DB.prepare("CREATE INDEX IF NOT EXISTS siparis_eposta ON siparis (eposta)")
  ]);
  semaHazir = true;
}

/* ---------- oturum ---------- */
export const OTURUM_GUN = 60;
export function cerez(request, ad) {
  const c = request.headers.get("cookie") || "";
  const m = c.split(/;\s*/).find(x => x.startsWith(ad + "="));
  return m ? decodeURIComponent(m.slice(ad.length + 1)) : "";
}
export const cerezYaz = (ad, deger, saniye) => `${ad}=${encodeURIComponent(deger)}; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=${saniye}`;
/* Mobil uygulama oturumu: "Authorization: Bearer <oturum anahtarı>". Anahtar çerezdekiyle AYNI belirteçtir (aynı oturum tablosu, aynı süre, aynı iptal).
   Başlık VARSA yalnız o kullanılır, çerez yedeği yoktur: tarayıcı bu başlığı başka siteden kendiliğinden ekleyemez, yani Bearer istekleri CSRF'ye açık değildir;
   çerezle gelen istekler ise eskisi gibi aynı-origin denetiminden geçer. Başlık yoksa null döner. */
export function bearerToken(request) {
  const h = request.headers.get("authorization"); if (!h) return null;
  const m = /^Bearer\s+(\S+)$/i.exec(h.trim()); return m ? m[1] : null;
}
export const bearerIstek = request => bearerToken(request) !== null;
export async function oturum(request, env) {
  const b = bearerToken(request), t = b !== null ? b : cerez(request, "ake_s"); if (!t || t.length < 40) return null;
  await sema(env);
  const h = await sha256(t);
  const r = await env.DB.prepare("SELECT k.id, k.eposta, k.ad, o.bitis FROM oturum o JOIN kullanici k ON k.id = o.kid WHERE o.hash = ?").bind(h).first();
  if (!r || r.bitis < Date.now()) return null;
  return { id: r.id, eposta: r.eposta, ad: r.ad || "" };
}
export async function oturumAc(env, kid) {
  const t = rastgele(32), h = await sha256(t), bitis = Date.now() + OTURUM_GUN * 86400000;
  await env.DB.batch([
    env.DB.prepare("INSERT INTO oturum (hash, kid, bitis) VALUES (?, ?, ?)").bind(h, kid, bitis),
    env.DB.prepare("UPDATE kullanici SET son = ? WHERE id = ?").bind(Date.now(), kid),
    env.DB.prepare("DELETE FROM oturum WHERE kid = ? AND bitis < ?").bind(kid, Date.now())
  ]);
  return cerezYaz("ake_s", t, OTURUM_GUN * 86400);
}
export async function kullaniciBulVeyaAc(env, { eposta, ad, google }) {
  eposta = String(eposta || "").trim().toLowerCase();
  let u = google ? await env.DB.prepare("SELECT * FROM kullanici WHERE google = ?").bind(google).first() : null;
  if (!u && eposta) u = await env.DB.prepare("SELECT * FROM kullanici WHERE eposta = ?").bind(eposta).first();
  if (u) {
    if ((google && !u.google) || (ad && !u.ad)) await env.DB.prepare("UPDATE kullanici SET google = COALESCE(google, ?), ad = COALESCE(NULLIF(ad, ''), ?) WHERE id = ?").bind(google || null, ad || "", u.id).run();
    return u.id;
  }
  const id = "u" + rastgele(10);
  await env.DB.prepare("INSERT INTO kullanici (id, eposta, ad, google, olusturma, son) VALUES (?, ?, ?, ?, ?, ?)").bind(id, eposta || null, ad || "", google || null, Date.now(), Date.now()).run();
  return id;
}
export const yoneticiMi = (env, u) => !!u && !!u.eposta && String(env.AKE_YONETICI || "alikaaneren13@gmail.com").toLowerCase().split(/[,\s]+/).includes(u.eposta.toLowerCase());

/* ---------- paket ve kota ---------- */
export async function aktifPaket(env, kid) {
  const { results } = await env.DB.prepare("SELECT anahtar, plan, bitis FROM kod WHERE kid = ?").bind(kid).all();
  const bugun = bugunIso();
  const aktif = (results || []).filter(r => !r.bitis || r.bitis >= bugun);
  /* Mağaza abonelikleri (lib/magaza.js): yalnızca SUNUCUNUN mağazadan doğruladığı satırlar bu tabloya yazılır. Erişim kodlarıyla birlikte
     değerlendirilir; en yüksek plan kazanır. Tablo yoksa (mağaza hiç açılmadıysa) atlanır. */
  try {
    const m = await env.DB.prepare("SELECT plan, bitis FROM magaza_islem WHERE kid = ? AND durum IN ('aktif','ek_sure','iptal') AND bitis > ?").bind(kid, Date.now()).all();
    for (const r of (m.results || [])) aktif.push({ anahtar: "", plan: r.plan, bitis: new Date(Number(r.bitis)).toISOString().slice(0, 10), magaza: true });
  } catch (e) { if (!/no such table/i.test(String(e && e.message))) throw e; }
  if (!aktif.length) {
    /* Kartsız 7 günlük deneme: hesap açıldığı günden itibaren */
    const u = await env.DB.prepare("SELECT olusturma FROM kullanici WHERE id = ?").bind(kid).first();
    const gun = parseInt(String(env.AKE_DENEME_GUN || "0"), 10) || 0; /* varsayılan kapalı */
    const son = gun > 0 && u && u.olusturma ? u.olusturma + gun * 86400000 : 0;
    if (son > Date.now()) return { plan: "deneme", bitis: new Date(son).toISOString().slice(0, 10), kod: "7 günlük deneme", deneme: true };
    return null;
  }
  aktif.sort((a, b) => (a.plan === b.plan ? 0 : a.plan === "premium" ? -1 : 1) || String(b.bitis || "9999").localeCompare(String(a.bitis || "9999")));
  const p = aktif[0];
  return { plan: p.plan, bitis: p.bitis || "", kod: p.magaza ? "Mağaza aboneliği" : maskele(p.anahtar) };
}
/* Kodu hesaba bağla. Aynı kod başka hesaba bağlıysa reddedilir. */
export async function kodBagla(env, kid, code, siparis) {
  const k = await kodCoz(env, code); if (k.hata) return k;
  const var_ = await env.DB.prepare("SELECT kid FROM kod WHERE anahtar = ?").bind(k.anahtar).first();
  if (var_ && var_.kid && var_.kid !== kid) return { hata: "baska_hesap", durum: 409 };
  /* "Kod boş mu" kararı yazmanın İÇİNDE verilir: okuma ile yazma arasında başka hesap bağlarsa ya da iade gelirse o kayıt ezilmez. */
  if (!var_) await env.DB.prepare("INSERT INTO kod (anahtar, kid, plan, bitis, tarih, siparis) VALUES (?, ?, ?, ?, ?, ?) ON CONFLICT (anahtar) DO NOTHING").bind(k.anahtar, kid, k.plan, k.bitis, Date.now(), siparis || null).run();
  await env.DB.prepare("UPDATE kod SET kid = ? WHERE anahtar = ? AND (kid IS NULL OR kid = '')").bind(kid, k.anahtar).run();
  const son = await env.DB.prepare("SELECT kid FROM kod WHERE anahtar = ?").bind(k.anahtar).first(); if (!son || son.kid !== kid) return { hata: "baska_hesap", durum: 409 };
  return { paket: await aktifPaket(env, kid) };
}
export function limitler(env, plan) {
  const n = (v, d) => { const x = parseInt(String(v || ""), 10); return Number.isFinite(x) && x >= 0 ? x : d; };
  if (plan === "deneme") return { mesaj: n(env.AKE_LIMIT_DENEME, 30), guclu: n(env.AKE_GUCLU_DENEME, 3) };
  return plan === "premium"
    ? { mesaj: n(env.AKE_LIMIT_PREMIUM, 500), guclu: n(env.AKE_GUCLU_PREMIUM, 60) }
    : { mesaj: n(env.AKE_LIMIT_ORTA, 200), guclu: n(env.AKE_GUCLU_ORTA, 20) };
}
export async function kullanimAl(env, kid) {
  const ay = ayAnahtar();
  const r = await env.DB.prepare("SELECT mesaj, guclu FROM kullanim WHERE kid = ? AND ay = ?").bind(kid, ay).first();
  return { ay, mesaj: (r && r.mesaj) || 0, guclu: (r && r.guclu) || 0 };
}

/* ---------- e-posta (Resend) ---------- */
/* zamanAsimiMs verilirse (isteğe bağlı) istek o süre sonra bırakılır. DİKKAT: yanıt gelmediyse Resend isteği YİNE DE işlemiş ve e-postayı
   göndermiş olabilir (süre aşımı = "gönderilemedi" demek değildir). Bu durum { ok: false, hata: "belirsiz" } ile bildirilir; yalnızca
   Resend'in açık bir HTTP hata yanıtı verdiği durum kesin başarısızlıktır (hata: "eposta"). */
export async function epostaGonder(env, { to, subject, html, text, replyTo, zamanAsimiMs }) {
  if (!env.RESEND_API_KEY) return { ok: false, hata: "yapilandirma" };
  let r;
  const istek = fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { Authorization: "Bearer " + env.RESEND_API_KEY, "content-type": "application/json" },
      body: JSON.stringify({ from: env.AKE_GONDEREN || "AKE Akademi <giris@akeakademi.com>", to: [to], subject, html, text, reply_to: replyTo || env.AKE_YANIT || undefined }),
      signal: zamanAsimiMs > 0 ? AbortSignal.timeout(zamanAsimiMs) : undefined
  });  /* eşzamanlı patlama (süreç çökmesi) eskisi gibi yukarı taşar; yalnız reddedilen istek aşağıda yakalanır */
  try {
    r = await istek;
  } catch (e) {
    const zaman = !!e && (e.name === "TimeoutError" || e.name === "AbortError");
    console.error("Resend", zaman ? "zaman aşımı (e-posta yine de teslim edilmiş olabilir)" : "ağ hatası (sonuç belirsiz)");
    return { ok: false, hata: "belirsiz" };
  }
  if (!r.ok) { const t = await r.text().catch(() => ""); console.error("Resend", r.status, t.slice(0, 300)); return { ok: false, hata: "eposta" }; }
  return { ok: true };
}
/* Erişim kodu kutusu: tek satır (nowrap), eşit genişlikli yazı tipi, e-posta istemcilerinin desteklediği düz satır içi stil.
   24 karakterlik kod 320 px genişlikte bile taşmadan sığar; uzun basınca/çift dokunmayla tek hamlede seçilir. */
export const kodKutusu = (kod, ust) => `<div style="margin:10px 0;padding:12px 10px;border-radius:10px;background:#e9eeff">${ust ? `<div style="font-size:13px;color:#475569;line-height:1.4">${ust}</div>` : ""}<div style="font-family:Consolas,Menlo,'SFMono-Regular','Courier New',monospace;font-size:16px;font-weight:700;letter-spacing:0;line-height:1.5;color:#1c38b0;white-space:nowrap;margin-top:4px;-webkit-user-select:all;user-select:all">${kod}</div></div>`;
export const epostaSablon = (baslik, govdeHtml) => `<!doctype html><html lang="tr"><body style="margin:0;background:#f4f6fa;font-family:Segoe UI,Arial,sans-serif;color:#0f172a">
<div style="max-width:520px;margin:0 auto;padding:24px 12px"><div style="margin-bottom:20px"><img src="https://akeakademi.com/icons/eposta-logo-v2.png" width="40" height="40" alt="AKE Akademi" border="0" style="display:inline-block;vertical-align:middle;width:40px;height:40px;border-radius:10px;margin-right:11px;border:0;outline:none;text-decoration:none"><span style="vertical-align:middle;font-weight:800;font-size:20px;letter-spacing:-.01em;color:#0e1220">AKE <span style="font-weight:500">Akademi</span></span></div>
<div style="background:#fff;border:1px solid #e2e7ef;border-radius:14px;padding:22px 16px"><h1 style="font-size:20px;margin:0 0 12px">${baslik}</h1>${govdeHtml}</div>
<p style="font-size:12px;color:#8590a6;margin-top:16px">Bu e-postayı akeakademi.com'daki bir işlem nedeniyle aldın. Sen istemediysen dikkate alma.</p></div></body></html>`;

/* ---------- erişim kodu üretimi (paneldeki ile aynı biçim) ---------- */
function b32enc(bytes) {
  let bits = 0, val = 0, out = "";
  for (const b of bytes) { val = (val << 8) | b; bits += 8; while (bits >= 5) { out += B32[(val >>> (bits - 5)) & 31]; bits -= 5; } }
  if (bits > 0) out += B32[(val << (5 - bits)) & 31];
  return out;
}
export async function kodUret(env, plan, gun) {
  const sec = String(env.AKE_GIZLI || "").trim();
  if (!/^[0-9a-fA-F]{64}$/.test(sec)) throw new Error("AKE_GIZLI yok");
  const exp = bugunNo() + gun, b = new Uint8Array(10), r = new Uint8Array(2); crypto.getRandomValues(r);
  b[0] = 0x10 | (plan === "premium" ? 2 : 1); b[1] = (exp >> 8) & 255; b[2] = exp & 255; b[3] = r[0]; b[4] = r[1];
  const key = await crypto.subtle.importKey("raw", new Uint8Array(sec.match(/../g).map(h => parseInt(h, 16))), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  const mac = new Uint8Array(await crypto.subtle.sign("HMAC", key, b.slice(0, 5)));
  b.set(mac.slice(0, 5), 5);
  const s = b32enc(b);
  return { kod: "AKE-" + s.match(/.{4}/g).join("-"), anahtar: s, plan, bitis: isoOf(exp) };
}

/* ---------- Shopier ---------- */
export const PAKETLER = { "orta-ay": ["orta", 30, "Atılım · 1 ay"], "orta-yil": ["orta", 365, "Atılım · 1 yıl"], "premium-ay": ["premium", 30, "Premium · 1 ay"], "premium-yil": ["premium", 365, "Premium · 1 yıl"] };
const URUN_VARSAYILAN = { "52547800": "orta-ay", "52547904": "orta-yil", "52547968": "premium-ay", "52547986": "premium-yil" };
/* Ürün kimliğinden (yoksa ürün adından) paketi bul. AKE_URUNLER ile değiştirilebilir: "52547800:orta-ay,52547904:orta-yil,..." */
export function urunPaketi(env, item) {
  const m = Object.assign({}, URUN_VARSAYILAN);
  String(env.AKE_URUNLER || "").split(/[,;\n]+/).forEach(x => { const [k, v] = x.split(":").map(s => (s || "").trim()); if (k && PAKETLER[v]) m[k] = v; });
  const id = String((item && item.productId) || "").trim();
  if (m[id]) return m[id];
  const t = String((item && item.title) || "").toLocaleLowerCase("tr");
  if (!/ake/.test(t)) return null;
  const p = /premium/.test(t) ? "premium" : /orta|at[ıi]l[ıi]m/.test(t) ? "orta" : null, d = /y[ıi]l/.test(t) ? "yil" : /\bay\b|1 ay/.test(t) ? "ay" : null;
  return p && d ? p + "-" + d : null;
}
export async function hmacHex(anahtar, veri) {
  const key = await crypto.subtle.importKey("raw", new TextEncoder().encode(anahtar), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  const s = new Uint8Array(await crypto.subtle.sign("HMAC", key, new TextEncoder().encode(veri)));
  return { hex: [...s].map(x => x.toString(16).padStart(2, "0")).join(""), b64: btoa(String.fromCharCode(...s)) };
}
export const esitMi = (a, b) => { a = String(a || ""); b = String(b || ""); if (a.length !== b.length) return false; let d = 0; for (let i = 0; i < a.length; i++) d |= a.charCodeAt(i) ^ b.charCodeAt(i); return d === 0; };
export async function ayarOku(env, k) { const r = await env.DB.prepare("SELECT v FROM ayar WHERE k = ?").bind(k).first(); return r ? r.v : null; }
export async function ayarYaz(env, k, v) { await env.DB.prepare("INSERT INTO ayar (k, v) VALUES (?, ?) ON CONFLICT (k) DO UPDATE SET v = excluded.v").bind(k, v).run(); }
export async function pushToken(env) { let t = await ayarOku(env, "push_token"); if (!t) { t = rastgele(24); await ayarYaz(env, "push_token", t); } return t; }
/* Sipariş e-postasına bağlı, henüz bir hesaba tanımlanmamış kodları hesaba bağla (giriş sonrası) */
export async function bekleyenKodlariBagla(env, kid, eposta) {
  if (!eposta) return;
  const { results } = await env.DB.prepare("SELECT s.anahtar FROM siparis s JOIN kod k ON k.anahtar = s.anahtar WHERE s.eposta = ? AND k.kid IS NULL").bind(String(eposta).toLowerCase()).all();
  for (const r of results || []) await env.DB.prepare("UPDATE kod SET kid = ? WHERE anahtar = ? AND kid IS NULL").bind(kid, r.anahtar).run();
}

/* Ödenmiş bir Shopier siparişini işle: her paket için kod üret, alıcının hesabı varsa bağla, e-postayla gönder. Aynı sipariş iki kez işlenmez. */
/* ---------- Ödeme doğrulama (Shopier siparişi) ----------
   Erişim kodu YALNIZCA ödemenin başarılı olduğu kesin görülürse üretilir:
   1) bildirimde paymentStatus = "paid" (AKE_ODEME_DURUMLARI ile ek başarı değerleri tanımlanabilir), ya da
   Shopier API'den sipariş sorgulama KULLANILMAZ: resmi uç nokta sözleşmesi doğrulanamadı (bkz. docs/SHOPIER_UZLASTIRMA.md).
   DİKKAT: "paymentStatus" alan adı ve "paid" değeri Shopier'in resmi webhook belgesinden DOĞRULANMADI; tüm alan adları siparisAlanlari() içinde toplanmıştır.
   Durum yoksa / okunamıyorsa kod üretilmez; sipariş "odeme_dogrulanamadi" olarak yönetici panelinde görünür (ham veri saklanır). */
const FIYAT_VARSAYILAN = { "orta-ay": 199, "orta-yil": 2189, "premium-ay": 399, "premium-yil": 4389 };
/* Tüm bildirim alan adları tek yerde. DOĞRULANMADI: resmi Shopier webhook belgesine ulaşılamadı; alanlar önceki uygulamadan alınmıştır. */
export function siparisAlanlari(o) {
  const t = (o && o.totals) || {};
  return { durum: String((o && o.paymentStatus != null) ? o.paymentStatus : "").trim().toLowerCase(), para: String((o && o.currency) || t.currency || "").trim().toUpperCase(), toplam: tutarOku(t.total) };
}
const durumOku = o => siparisAlanlari(o).durum;
const odendiMi = (env, st) => st === "paid" || String(env.AKE_ODEME_DURUMLARI || "").toLowerCase().split(/[,;\s]+/).filter(Boolean).includes(st);
export function tutarOku(v) {
  let t = String(v == null ? "" : v).replace(/[^\d.,-]/g, ""); if (!t) return NaN;
  const nok = t.lastIndexOf("."), vir = t.lastIndexOf(",");
  if (nok >= 0 && vir >= 0) t = nok > vir ? t.replace(/,/g, "") : t.replace(/\./g, "").replace(",", ".");
  else if (vir >= 0) t = /,\d{1,2}$/.test(t) ? t.replace(",", ".") : t.replace(/,/g, "");
  else if (nok >= 0 && !/\.\d{1,2}$/.test(t)) t = t.replace(/\./g, "");
  const n = parseFloat(t); return Number.isFinite(n) ? n : NaN;
}
/* Paket başına KABUL EDİLEN nihai tutarlar: liste fiyatı + yalnızca sunucuda tanımlı indirimli tutarlar.
   AKE_FIYATLAR "orta-ay:199,premium-ay:399" liste fiyatını, AKE_INDIRIMLI "orta-ay:159.20|149,premium-ay:319.20" indirimli tutarları (| ile birden çok) geçersiz kılar/ekler.
   Bildirimdeki herhangi bir indirim alanına GÜVENİLMEZ; tutar bu listedeki değerlerden biri olmak zorundadır. */
export function kabulTutarlari(env, paketAnahtari) {
  const m = { [paketAnahtari]: FIYAT_VARSAYILAN[paketAnahtari] };
  String(env.AKE_FIYATLAR || "").split(/[,;\n]+/).forEach(x => { const [k, v] = x.split(":").map(q => (q || "").trim()); const n = tutarOku(v); if (k === paketAnahtari && n > 0) m[k] = n; });
  const liste = [m[paketAnahtari]];
  String(env.AKE_INDIRIMLI || "").split(/[,;\n]+/).forEach(x => { const [k, v] = x.split(":").map(q => (q || "").trim()); if (k === paketAnahtari) String(v || "").split("|").forEach(y => { const n = tutarOku(y); if (n > 0) liste.push(n); }); });
  return liste.filter(n => n > 0);
}
/* Sipariş toplamı, kalemlerin kabul edilen tutarlarının toplamlarından biri olmalı (kuruşu kuruşuna). */
export function tutarGecerliMi(env, kalemler, toplam) {
  if (!Number.isFinite(toplam)) return false;
  let top = new Set([0]);
  for (const k of kalemler) { const yeni = new Set(); for (const a of top) for (const b of kabulTutarlari(env, k)) yeni.add(Math.round((a + b) * 100)); top = new Set([...yeni].map(x => x / 100)); }
  return top.has(Math.round(toplam * 100) / 100);
}
/* Kayda yalnız gerekli alanlar girer: kart, adres, telefon, kimlik gibi alanlar Shopier gönderse bile SAKLANMAZ. Tanı için yalnız atılan alanların ADI tutulur. */
export function siparisHam(o) {
  const sec = (v, l) => { const c = {}; if (v && typeof v === "object") for (const k of l) if (v[k] != null && typeof v[k] !== "object") c[k] = String(v[k]).slice(0, 200); return c; };
  const U = ["id", "paymentStatus", "status", "currency", "dateCreated"], N = ["totals", "billingInfo", "shippingInfo", "lineItems", "discounts", "refunds"], k = ["email", "firstName", "lastName"];
  const c = { ...sec(o, U), totals: sec(o.totals, ["total", "currency"]), billingInfo: sec(o.billingInfo, k), shippingInfo: sec(o.shippingInfo, k), lineItems: (Array.isArray(o.lineItems) ? o.lineItems : []).slice(0, 10).map(x => { const y = sec(x, ["productId", "title", "quantity"]); if (y.quantity != null) y.quantity = +y.quantity; return y; }) };
  if (Array.isArray(o.refunds) && o.refunds.length) c.refunds = o.refunds.map(() => 1);
  c._atilan = Object.keys(o).filter(x => !U.includes(x) && !N.includes(x)).map(x => x.slice(0, 30)).slice(0, 30); return JSON.stringify(c);
}
async function odemeDogrula(env, o, id, deneme) {
  if (deneme) return { ok: true };
  if (Array.isArray(o.refunds) && o.refunds.length) return { ok: false, durum: "odeme_dogrulanamadi" };   // iadesi olan siparişe kod üretilmez
  const st = durumOku(o);
  if (st) return odendiMi(env, st) ? { ok: true } : { ok: false, durum: "odenmedi" };
  return { ok: false, durum: "odeme_dogrulanamadi" };
}
async function sipariskaydiYaz(env, id, sonek, durum, eposta, tutar, ham) {
  const r = await env.DB.prepare("INSERT OR IGNORE INTO siparis (id, eposta, ad, paket, anahtar, tutar, tarih, durum, ham) VALUES (?, ?, '', '', '', ?, ?, ?, ?)").bind(id + sonek, eposta, String(tutar || ""), Date.now(), durum, String(ham || "").slice(0, 4000)).run();
  return !(r && r.meta && r.meta.changes === 0); /* false: bu kayıt zaten vardı (Shopier tekrar denemesi) */
}
/* Yöneticiye kısa uyarı e-postası (mevcut Resend altyapısı; anahtar yoksa sessizce atlanır, panel yeterli). Müşteri verisi/ham yük içermez. */
const UYARI_BASLIK = { iade_inceleme: "İade bildirimi geldi", odeme_dogrulanamadi: "Ödeme durumu doğrulanamadı", odenmedi: "Ödeme tamamlanmamış", para_dogrulanamadi: "Para birimi doğrulanamadı", tutar_uyusmuyor: "Tutar uyuşmuyor", kod_uretilemedi: "Ödeme doğrulandı ama kod üretilemedi", eposta_hatasi: "Kod üretildi ama e-posta gitmedi", eposta_yok: "Kod üretildi ama sipariş e-postası yok" };
export async function yoneticiyiUyar(env, durum, siparisNo, tutar) {
  try {
    const to = String(env.AKE_YONETICI || "alikaaneren13@gmail.com").split(/[,\s]+/).filter(Boolean)[0];
    if (!to || !env.RESEND_API_KEY) return;
    const b = UYARI_BASLIK[durum] || durum, kisa = durum === "kod_uretilemedi" || durum === "eposta_hatasi" || durum === "eposta_yok";
    const metin = `Shopier siparişi ${siparisNo}${tutar ? " (" + tutar + " TL)" : ""}: ${b}.\n` + (kisa ? "Müşteri ödemesini yaptı; yönetici panelinden siparişe bakıp kodu elle gönder." : "Otomatik erişim kodu OLUŞTURULMADI. Shopier panelinde siparişin durumunu kontrol et; ödeme tamamlandıysa müşteriye destekten yardım et.") + "\nAkeakademi.com → Yönetim → Son siparişler.";
    await epostaGonder(env, { to, subject: "[AKE] İnceleme bekliyor: " + b, text: metin, html: epostaSablon("İnceleme bekliyor", `<p style="margin:0">${metin.replace(/\n/g, "<br>")}</p>`) });
  } catch (e) { console.error("uyari", e); }
}
export async function siparisIsle(env, o, deneme) {
  const id = String((o && o.id) || "").trim(); if (!id) return { durum: "kimliksiz" };
  const dg = await odemeDogrula(env, o, id, deneme);
  if (!dg.ok) {
    if (dg.durum === "odeme_dogrulanamadi") { const bi0 = (o && o.billingInfo) || {}, si0 = (o && o.shippingInfo) || {}, yeni = await sipariskaydiYaz(env, id, "!odeme", dg.durum, String(bi0.email || si0.email || "").trim().toLowerCase(), o && o.totals && o.totals.total, siparisHam(o)); if (yeni) await yoneticiyiUyar(env, dg.durum, id, o && o.totals && o.totals.total); }
    return { durum: dg.durum };
  }
  const bi = o.billingInfo || {}, si = o.shippingInfo || {};
  const eposta = String(bi.email || si.email || "").trim().toLowerCase(), ad = [bi.firstName || si.firstName, bi.lastName || si.lastName].filter(Boolean).join(" ");
  const kalemler = [];
  (o.lineItems || []).forEach(it => { const p = urunPaketi(env, it); if (p) for (let i = 0; i < Math.max(1, Math.min(5, +it.quantity || 1)); i++) kalemler.push(p); });
  const beklenen = kalemler.map((_, i) => kalemler.length > 1 ? id + "#" + (i + 1) : id);
  /* Her kalemin (ve ürettiği kodun) durumu ayrı bir siparis satırıdır: <id> veya <id>#1, <id>#2 ... Eşleşme tam kimlikle yapılır. */
  const satirlar = async () => ((await env.DB.prepare("SELECT s.id, s.paket, s.anahtar, s.durum, k.bitis FROM siparis s LEFT JOIN kod k ON k.anahtar = s.anahtar WHERE s.id = ? OR s.id LIKE ?").bind(id, id + "#%").all()).results || []);
  let mevcut = await satirlar();
  const gonderDurumu = deneme ? "deneme" : "kod_uretildi";
  if (kalemler.length && beklenen.every(b2 => mevcut.some(r => r.id === b2)) && !mevcut.some(r => r.durum === gonderDurumu)) return { durum: "zaten" }; /* tamamlanmış ve gönderilmiş: tekrar bildirim işlem yapmaz */
  if (kalemler.length && !deneme) {
    /* ürün (yukarıda tanındı) + para birimi + miktar (kalem sayısı) + nihai tutar kesin doğrulanır; biri tutmazsa kod üretilmez */
    const f = siparisAlanlari(o);
    const sebep = f.para !== "TRY" && f.para !== "TL" ? "para_dogrulanamadi" : !tutarGecerliMi(env, kalemler, f.toplam) ? "tutar_uyusmuyor" : "";
    if (sebep) { const yeni = await sipariskaydiYaz(env, id, "!tutar", sebep, eposta, o.totals && o.totals.total, siparisHam(o)); if (yeni) await yoneticiyiUyar(env, sebep, id, o.totals && o.totals.total); return { durum: sebep }; }
  }
  if (!kalemler.length) { if (mevcut.length) return { durum: "zaten" }; await env.DB.prepare("INSERT INTO siparis (id, eposta, ad, paket, anahtar, tutar, tarih, durum, ham) VALUES (?, ?, ?, '', '', ?, ?, 'paket_yok', ?)").bind(id, eposta, ad, String((o.totals && o.totals.total) || ""), Date.now(), siparisHam(o)).run(); return { durum: "paket_yok" }; }
  const u = eposta ? await env.DB.prepare("SELECT id FROM kullanici WHERE eposta = ?").bind(eposta).first() : null;
  const eksik = beklenen.map((sid, i) => [sid, i]).filter(([sid]) => !mevcut.some(r => r.id === sid));
  if (eksik.length) {
    if (!deneme) await kodIsaretiBasla(env, id, eposta, o, beklenen.length - eksik.length, beklenen.length);
    try {
      for (const [sid, i] of eksik) {
        const [plan, gun] = PAKETLER[kalemler[i]];
        for (let deneme2 = 1; ; deneme2++) {
          const k = await kodUret(env, plan, gun);
          try {
            /* kod + sipariş satırı tek işlemde (batch = atomik): eşzamanlı ikinci istek aynı sid'i eklemeye çalışırsa UNIQUE ile tümü geri alınır, çift kod oluşmaz */
            await env.DB.batch([
              env.DB.prepare("INSERT INTO kod (anahtar, kid, plan, bitis, tarih, siparis) VALUES (?, ?, ?, ?, ?, ?)").bind(k.anahtar, u ? u.id : null, plan, k.bitis, Date.now(), sid),
              env.DB.prepare("INSERT INTO siparis (id, eposta, ad, paket, anahtar, tutar, tarih, durum, ham) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)").bind(sid, eposta, ad, kalemler[i], k.anahtar, String((o.totals && o.totals.total) || ""), Date.now(), gonderDurumu, siparisHam(o))
            ]);
            break;
          } catch (e) {
            const hazir = await env.DB.prepare("SELECT id FROM siparis WHERE id = ?").bind(sid).first();
            if (hazir) break;            /* başka istek bu kalemi az önce oluşturdu */
            if (deneme2 >= 3) throw e;   /* rastgele kod çakışması olabilir: 3 kez yeni kodla dene */
          }
        }
      }
    } catch (e) {
      /* Ödeme doğrulandı ama bazı kodlar üretilemedi: sipariş düzeyinde ayrı hata kaydı, yönetici uyarısı; hazır kalemler korunur */
      console.error("kod_uretilemedi", id, e && e.message);
      if (!deneme) try { await kodIsaretiHata(env, id, beklenen, satirlar, o); } catch (e2) { console.error("kod_uretilemedi_kayit", e2); }
      throw e;
    }
    if (!deneme) await kodIsaretiBitir(env, id);
    mevcut = await satirlar();
  }
  const gonder = mevcut.filter(r => r.durum === gonderDurumu);
  if (!gonder.length) return { durum: "zaten" };
  if (!eposta) {
    for (const r of gonder) await env.DB.prepare("UPDATE siparis SET durum = 'eposta_yok' WHERE id = ? AND durum = ?").bind(r.id, gonderDurumu).run();
    if (!deneme) await yoneticiyiUyar(env, "eposta_yok", id, o.totals && o.totals.total);
    return { durum: "eposta_yok" };
  }
  /* Her kodun e-postasını yalnızca bir istek gönderir: satır 'kod_uretildi' -> 'gonderiliyor' atomik talep edilir (eşzamanlı istekte biri kazanır) */
  const kodlar = [];
  for (const r of gonder) {
    if (!deneme) { const c = await env.DB.prepare("UPDATE siparis SET durum = 'gonderiliyor' WHERE id = ? AND durum = 'kod_uretildi'").bind(r.id).run(); if (c && c.meta && c.meta.changes === 0) continue; }
    const [, , adi] = PAKETLER[r.paket] || [0, 0, r.paket];
    kodlar.push({ sid: r.id, kod: "AKE-" + String(r.anahtar).match(/.{4}/g).join("-"), adi, bitis: r.bitis });
  }
  if (!kodlar.length) return { durum: "zaten" };
  const tarih = d => !d ? "" : new Date(d + "T12:00:00").toLocaleDateString("tr-TR", { day: "numeric", month: "long", year: "numeric" });
  const liste = kodlar.map(k => kodKutusu(k.kod, `${k.adi} · ${tarih(k.bitis)} tarihine kadar`)).join("");
  const nasil = u ? `<p style="margin:12px 0 0"><b>Paketin hesabına tanımlandı.</b> akeakademi.com'a bu e-postayla giriş yapıp AI öğretmeni hemen kullanabilirsin.</p>`
    : `<p style="margin:12px 0 0"><b>Nasıl kullanırım?</b> akeakademi.com'da sağ üstteki <b>Giriş yap</b>'a bas ve <b>bu e-posta adresiyle</b> (${eposta}) giriş yap; paketin otomatik tanımlanır. Başka bir hesapla girersen kodu <b>Hesabım</b> sayfasına yazman yeterli.</p>`;
  const r = await epostaGonder(env, {
    to: eposta, subject: deneme ? "[Deneme] AKE Akademi erişim kodun" : "AKE Akademi erişim kodun hazır",
    text: `Teşekkürler${ad ? " " + ad : ""}! Erişim kodun:\n${kodlar.map(k => `${k.adi}: ${k.kod} (${tarih(k.bitis)} tarihine kadar)`).join("\n")}\n\nakeakademi.com'da bu e-postayla giriş yap; paketin otomatik tanımlanır. Kod kişiseldir, paylaşma.`,
    html: epostaSablon(`Teşekkürler${ad ? " " + ad.split(" ")[0] : ""}, paketin hazır`, `<p style="margin:0">Siparişin için teşekkürler. Erişim kodun:</p>${liste}${nasil}<p style="margin:12px 0 0;color:#475569;font-size:13px">Süre bugünden başlar, otomatik yenileme yoktur. Kod kişiseldir; başkasıyla paylaşma. Sorun olursa bu e-postayı yanıtlayabilirsin.</p>`)
  });
  const durum = r.ok ? (deneme ? "deneme" : "gonderildi") : "eposta_hatasi";
  for (const k of kodlar) await env.DB.prepare("UPDATE siparis SET durum = ? WHERE id = ?").bind(durum, k.sid).run();
  if (!r.ok && !deneme) await yoneticiyiUyar(env, "eposta_hatasi", id, o.totals && o.totals.total);
  return { durum, kodlar, bagli: !!u };
}

/* ---- Sipariş düzeyi "kod üretimi" işareti: <id>!kod (yeni tablo/kolon yok; mevcut siparis tablosunu kullanır)
   kod_bekliyor: işlem sürüyor ya da yarıda kaldı · kod_uretilemedi: hata yakalandı · kod_hatasi_cozuldu: sonradan tamamlandı (kayıt kalır)
   Sorunsuz biten siparişte işaret silinir. 'ham' alanı yönetici tamamlaması için doğrulanmış sipariş yükünü taşır. */
async function kodIsaretiBasla(env, id, eposta, o, hazir, toplam) {
  const sid = id + "!kod", ozet = hazir + "/" + toplam + " kod hazır";
  const r = await env.DB.prepare("INSERT OR IGNORE INTO siparis (id, eposta, ad, paket, anahtar, tutar, tarih, durum, ham) VALUES (?, ?, ?, '', '', ?, ?, 'kod_bekliyor', ?)").bind(sid, eposta, ozet, String((o.totals && o.totals.total) || ""), Date.now(), siparisHam(o)).run();
  if (r && r.meta && r.meta.changes === 0) await env.DB.prepare("UPDATE siparis SET tarih = ?, ad = ? WHERE id = ? AND durum = 'kod_bekliyor'").bind(Date.now(), ozet, sid).run();
}
async function kodIsaretiHata(env, id, beklenen, satirlar, o) {
  const var2 = (await satirlar()).filter(r => beklenen.includes(r.id)).length, ozet = var2 + "/" + beklenen.length + " kod hazır";
  await env.DB.prepare("INSERT OR IGNORE INTO siparis (id, eposta, ad, paket, anahtar, tutar, tarih, durum, ham) VALUES (?, '', ?, '', '', ?, ?, 'kod_bekliyor', ?)").bind(id + "!kod", ozet, String((o.totals && o.totals.total) || ""), Date.now(), siparisHam(o)).run();
  const c = await env.DB.prepare("UPDATE siparis SET durum = 'kod_uretilemedi', ad = ? WHERE id = ? AND durum != 'kod_uretilemedi'").bind(ozet, id + "!kod").run();
  if (!(c && c.meta && c.meta.changes === 0)) await yoneticiyiUyar(env, "kod_uretilemedi", id, o.totals && o.totals.total);
}
async function kodIsaretiBitir(env, id) {
  await env.DB.prepare("UPDATE siparis SET durum = 'kod_hatasi_cozuldu' WHERE id = ? AND durum = 'kod_uretilemedi'").bind(id + "!kod").run();
  await env.DB.prepare("DELETE FROM siparis WHERE id = ? AND durum = 'kod_bekliyor'").bind(id + "!kod").run();
}


/* ---------- Yapay zekâ gider kaydı (gün · kaynak · model): çağrı ve token sayısı ---------- */
export const gunTR = (t) => new Date((t || Date.now()) + 3 * 3600e3).toISOString().slice(0, 10);
export async function giderYaz(env, kaynak, model, giris, cikis) {
  try {
    await env.DB.prepare("CREATE TABLE IF NOT EXISTS gider (gun TEXT NOT NULL, kaynak TEXT NOT NULL, model TEXT NOT NULL, adet INTEGER DEFAULT 0, giris INTEGER DEFAULT 0, cikis INTEGER DEFAULT 0, PRIMARY KEY (gun, kaynak, model))").run();
    await env.DB.prepare("INSERT INTO gider (gun, kaynak, model, adet, giris, cikis) VALUES (?, ?, ?, 1, ?, ?) ON CONFLICT (gun, kaynak, model) DO UPDATE SET adet = adet + 1, giris = giris + excluded.giris, cikis = cikis + excluded.cikis").bind(gunTR(), kaynak, model, giris | 0, cikis | 0).run();
  } catch (e) { console.error("gider", e); }
}
export async function giderBugun(env, kaynak) {
  try {
    await env.DB.prepare("CREATE TABLE IF NOT EXISTS gider (gun TEXT NOT NULL, kaynak TEXT NOT NULL, model TEXT NOT NULL, adet INTEGER DEFAULT 0, giris INTEGER DEFAULT 0, cikis INTEGER DEFAULT 0, PRIMARY KEY (gun, kaynak, model))").run();
    const r = await env.DB.prepare("SELECT COALESCE(SUM(adet), 0) AS n FROM gider WHERE gun = ? AND kaynak = ?").bind(gunTR(), kaynak).first();
    return (r && r.n) || 0;
  } catch (e) { return 0; }
}

/* ---------- Anthropic (sunucu içi, akışsız) ---------- */
export async function claude(env, { model, prompt, effort, max_tokens }) {
  const r = await fetch("https://api.anthropic.com/v1/messages", {
    method: "POST", headers: { "content-type": "application/json", "x-api-key": env.ANTHROPIC_API_KEY, "anthropic-version": "2023-06-01" },
    body: JSON.stringify({ model, max_tokens: max_tokens || 12000, messages: [{ role: "user", content: prompt }], output_config: { effort: effort || "high" } })
  }).catch(() => null);
  if (!r || !r.ok) { const t = r ? await r.text().catch(() => "") : ""; console.error("claude", r && r.status, t.slice(0, 300)); return null; }
  const j = await r.json().catch(() => ({}));
  await giderYaz(env, "uretim", model, j.usage && j.usage.input_tokens, j.usage && j.usage.output_tokens);
  return (j.content || []).filter(c => c.type === "text").map(c => c.text).join("");
}
export function jsonAyikla(t) {
  t = String(t || "").replace(/```(?:json)?/gi, "").trim();
  const i = t.search(/[[{]/), j = Math.max(t.lastIndexOf("]"), t.lastIndexOf("}"));
  if (i < 0 || j < i) return undefined;
  try { return JSON.parse(t.slice(i, j + 1)); } catch (e) { return undefined; }
}
/* Onaylanmış ek sorular tablosu */
export async function soruSema(env) {
  await env.DB.prepare("CREATE TABLE IF NOT EXISTS soru (id TEXT PRIMARY KEY, s TEXT, t TEXT, d INTEGER, json TEXT, durum TEXT, tarih INTEGER, karar INTEGER)").run();
  await env.DB.prepare("CREATE INDEX IF NOT EXISTS soru_durum ON soru (durum, karar)").run();
}
