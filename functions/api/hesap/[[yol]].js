// AKE Akademi · hesap sunucusu (Cloudflare Pages Function) · adres: /api/hesap/...
//
// Gerekenler (Cloudflare > Workers & Pages > akeakademi > Settings):
//   Bindings: D1 veritabanı, değişken adı DB
//   RESEND_API_KEY      (Secret) giriş kodu e-postaları için
//   GOOGLE_CLIENT_ID    Google ile giriş için (isteğe bağlı)
//   GOOGLE_CLIENT_SECRET (Secret) Google ile giriş için (isteğe bağlı)
//   AKE_GIZLI           (Secret) erişim kodlarını doğrulayan anahtar (AI ile aynı)
//   AKE_YONETICI        (isteğe bağlı) yönetici e-postası, varsayılan alikaaneren13@gmail.com
//
// Uçlar:
//   POST kod-gonder {eposta}         e-postaya 8 haneli giriş kodu gönderir (60 sn bekleme + saatte 5 kod: tek atomik komut)
//   POST kod-dogrula {eposta, kod, istemci?}  kodu doğrular, oturum açar (çerez; istemci:"mobil" ise yanıtta oturumAnahtari da döner, sonraki istekler Authorization: Bearer ile). Deneme hakkı ÖNCE atomik ayrılır, kod tek komutta tüketilir.
//   GET  ben                          oturumdaki kullanıcı, paket, bu ayki kullanım
//   GET  kota                         ücretsiz kalan hak (günlük soru, aylık deneme)
//   POST kota {tur, adet}             ücretsiz hak ayırır (tur: soru | deneme); biterse 402
//   POST cikis                        oturumu kapatır
//   GET  oturumlar / POST oturumlar-kapat   açık oturum sayısı / bu cihaz dışındakileri kapatır
//   GET  google / google-donus        Google ile giriş
//   GET  veri                         hesaptaki çalışma verisi (alanlar) + her alanın sürümü (u)
//   PUT  veri/<alan>                  bir alanı kaydeder; gövdede "_b" (okunan sürüm) varsa KOŞULLU yazar (araya yazma girdiyse 409)
//   POST kod-bagla {kod}              erişim kodunu hesaba bağlar
//   GET  magaza                       mağaza durumu: {mod, urunler, hesapKimligi, islemler}
//   POST magaza/dogrula {platform, kimlik}  mağaza işlemini SUNUCU doğrular; erişim yalnız ondan sonra açılır
//   POST magaza/geri-yukle {islemler:[{platform, kimlik}]}  geri yükleme: her biri ayrı doğrulanır
//   POST sil                          hesabı ve verilerini siler

import { ESKI_BIRLES, eskiBirles, sifirlamaAni, farkliMi, izle, kayitliMi, bosKayitli, surumGecmisi } from "../../../lib/eski-sekme.js";
import { ipHiz, bekleBaslik, kodDenemeSinir } from "../../../lib/hiz.js";
import { kapaliOlanlar, bakimYaniti } from "../../../lib/salter.js";
import { json, fail, sha256, rastgele, esitMi, sema, oturum, bearerToken, oturumAc, cerez, cerezYaz, kullaniciBulVeyaAc, yoneticiMi, aktifPaket, kodBagla, kullanimAl, limitler, epostaGonder, epostaSablon, bekleyenKodlariBagla } from "../../../lib/ortak.js";
import { sosyalSilIslemleri } from "../../../lib/sosyal.js";
import { magazaModu, URUNLER, satisaAcikUrunler, hesapKimligi, dogrula, uygula, googleOnayla, hesapIslemleri, islemJson, yenile as magazaYenile } from "../../../lib/magaza.js";
import { kotaDurum, kotaAl, kotaKorumaYaz, kotaTemizle, ucretsizLimit } from "../../../lib/kota.js";

const ALANLAR = ["profile", "stats", "exams", "mistakes", "cards", "plan", "ai", "reports"];
const EPOSTA_RE = /^[^\s@]{1,64}@[^\s@]{1,190}\.[a-z]{2,24}$/i;

/* Giriş kodu ayarları. Yeni kodlar 8 haneli. ESKI_KOD_HANE yalnızca geçiş içindir: dağıtımdan önce gönderilmiş 6 haneli kodlar
   (en çok 10 dk geçerli) çalışmaya devam etsin. Hash kod metnini içerdiği için 6 haneli bir giriş 8 haneli kodu asla eşleştirmez;
   dağıtımdan 10 dk sonra ESKI_KOD_HANE kabulü güvenle kaldırılabilir. */
const KOD_HANE = 8, ESKI_KOD_HANE = 6, KOD_OMRU_MS = 10 * 60000, DENEME_LIMIT = 5, BEKLEME_MS = 60000, PENCERE_MS = 3600000, SAATLIK_KOD = 5;
/* Saatlik IP sınırları. Okul/kafe gibi ortak IP'lerdeki meşru kullanıcıları engellememek için geniş tutuldu; asıl koruma e-posta başına
   veritabanı sınırlarıdır (60 sn bekleme, saatte 5 kod, 5 deneme). Sınırlar yalnızca toplu kötüye kullanımı ve e-posta bombalamayı keser. */
const IP_KOD = 20, IP_DOGRULA = 60;
const degisti = r => !!(r && r.meta && r.meta.changes > 0);
/* Tek tip hata: yanlış kod, süresi dolmuş kod, dolan deneme hakkı, hiç istenmemiş kod ve kullanılmış kod ayırt edilemez (hesap/kod durumu sızmaz) */
const kodHatasi = () => fail(400, "kod_yanlis", "Kod hatalı ya da süresi dolmuş. Yeni kod iste.");
/* Düzgün dağılımlı (modulo yanlılığı olmayan) 8 haneli kod; baştaki sıfırlar korunur */
function girisKodu() {
  const a = new Uint32Array(1), sinir = Math.floor(4294967296 / 10 ** KOD_HANE) * 10 ** KOD_HANE;
  do { crypto.getRandomValues(a); } while (a[0] >= sinir);
  return String(a[0] % 10 ** KOD_HANE).padStart(KOD_HANE, "0");
}

async function govde(request) { try { return await request.json(); } catch (e) { return {}; } }
/* IP başına sınır: bellek içi Map yerine D1 (lib/hiz.js) — tüm Worker örneklerinde ortak, atomik. Tablo yoksa engellemez (bellek içi yedek). */
/* Sınır aşıldıysa 429 yanıtı (Retry-After ile), değilse null döner. */
async function ipSinir(env, request, anahtar, adet, ms) { const h = await ipHiz(env, request, "h:" + anahtar, adet, ms); return h.izin ? null : fail(429, "cok_istek", "", bekleBaslik(h)); }
const yeniKapali = async (env, alan, deger) => (await kapaliOlanlar(env)).has("kayit") && !(await env.DB.prepare(`SELECT 1 FROM kullanici WHERE ${alan === "google" ? "google" : "eposta"} = ?`).bind(deger).first());
const s256 = async v => btoa(String.fromCharCode(...new Uint8Array(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(v))))).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
/* MAĞAZA İNCELEME HESABI: Google ve Apple inceleyicisi e-postaya gelen kodu göremez. Üç ayar birlikte verilirse yalnız BU adrese üretilen kod sabittir ve e-posta gönderilmez.
   Kapalı gelir. Kod yine 10 dakika geçerli, tek kullanımlık ve 5 denemeliktir; IP sınırları aynıdır. Yönetici adresi olamaz; bitiş tarihi en çok 60 gün ilerisi olabilir. */
const INCELEME_EN_COK_MS = 60 * 86400000;
export function incelemeKodu(env, eposta, simdi) {
  const e = String(env.AKE_INCELEME_EPOSTA || "").trim().toLowerCase(), kod = String(env.AKE_INCELEME_KOD || ""), bitis = Date.parse(String(env.AKE_INCELEME_BITIS || ""));
  return e && e === eposta && /^\d{8}$/.test(kod) && !/^(\d)\1+$/.test(kod) && bitis > simdi && bitis - simdi <= INCELEME_EN_COK_MS && !yoneticiMi(env, { eposta }) ? kod : null;
}
const kullaniciJson = (env, u) => ({ id: u.id, eposta: u.eposta || "", ad: u.ad || "", yonetici: yoneticiMi(env, u) });

export async function onRequest({ request, env, params }) {
  const yol = [].concat(params.yol || []), ad = yol[0] || "", m = request.method;
  if (!env.DB) return fail(500, "yapilandirma", "Veritabanı bağlı değil (DB).");
  try { await sema(env); } catch (e) { console.error("sema", e); return fail(500, "yapilandirma", "Veritabanı hazırlanamadı."); }
  const url = new URL(request.url);

  /* ---------- e-posta ile giriş ---------- */
  if (ad === "kod-gonder" && m === "POST") {
    const b = await govde(request), eposta = String(b.eposta || "").trim().toLowerCase();
    if (!EPOSTA_RE.test(eposta)) return fail(400, "eposta_gecersiz");
    { const red = await ipSinir(env, request, "kod", IP_KOD, 3600000); if (red) return red; }
    const now = Date.now(), sabit = incelemeKodu(env, eposta, now), kod = sabit || girisKodu(), hash = await sha256(eposta + ":" + kod + ":" + (env.AKE_GIZLI || "ake"));
    /* Bekleme süresi ve saatlik sınır TEK atomik komutta uygulanır (önce oku, sonra yaz yarışı yok): eşzamanlı istekler bekleme süresini
       atlayıp her seferinde deneme sayacını sıfırlayamaz. Şartlar sağlanmazsa satıra dokunulmaz ve etkilenen satır 0 olur. */
    const talep = await env.DB.prepare(`INSERT INTO giris (eposta, hash, bitis, deneme, son_gonderim, pencere, sayac) VALUES (?, ?, ?, 0, ?, ?, 1)
      ON CONFLICT (eposta) DO UPDATE SET hash = excluded.hash, bitis = excluded.bitis, deneme = 0, son_gonderim = excluded.son_gonderim,
        pencere = CASE WHEN excluded.son_gonderim - COALESCE(giris.pencere, 0) < ${PENCERE_MS} THEN giris.pencere ELSE excluded.son_gonderim END,
        sayac = CASE WHEN excluded.son_gonderim - COALESCE(giris.pencere, 0) < ${PENCERE_MS} THEN COALESCE(giris.sayac, 0) + 1 ELSE 1 END
      WHERE excluded.son_gonderim - COALESCE(giris.son_gonderim, 0) >= ${BEKLEME_MS}
        AND (excluded.son_gonderim - COALESCE(giris.pencere, 0) >= ${PENCERE_MS} OR COALESCE(giris.sayac, 0) < ${SAATLIK_KOD})`)
      .bind(eposta, hash, now + KOD_OMRU_MS, now, now).run();
    if (!degisti(talep)) { /* yalnızca ileti için okunur (karar yukarıdaki atomik komutta verildi) */
      const g = await env.DB.prepare("SELECT son_gonderim FROM giris WHERE eposta = ?").bind(eposta).first();
      return now - ((g && g.son_gonderim) || 0) < BEKLEME_MS ? fail(429, "bekle", "Yeni kod için 1 dakika bekle.") : fail(429, "cok_istek", "Bir saat içinde en fazla 5 kod istenebilir.");
    }
    if (sabit) return json(200, { ok: true });
    const r = await epostaGonder(env, {
      zamanAsimiMs: Number(env.AKE_EPOSTA_ZAMAN_ASIMI_MS) || 8000, /* istemci 20 sn bekler; sunucu ondan önce yanıt verir */
      to: eposta, subject: `AKE Akademi giriş kodun: ${kod}`,
      text: `AKE Akademi giriş kodun: ${kod}\n\nKod 10 dakika geçerlidir. Bu kodu kimseyle paylaşma.`,
      html: epostaSablon("Giriş kodun", `<p style="margin:0 0 14px">akeakademi.com'a giriş yapmak için bu kodu yaz:</p><div style="font-size:32px;font-weight:800;letter-spacing:5px;background:#e9eeff;color:#1c38b0;border-radius:10px;padding:14px;text-align:center">${kod}</div><p style="margin:14px 0 0;color:#475569">Kod 10 dakika geçerlidir. Bu kodu kimseyle paylaşma; AKE Akademi senden asla kod istemez.</p>`)
    });
    if (!r.ok && r.hata === "belirsiz") { /* yanıt gelmedi: e-posta yine de teslim edilmiş olabilir; kod kaydı (10 dk) geçerli kalır, geri alınmaz */
      return fail(504, "eposta_belirsiz", "E-posta servisi zamanında cevap vermedi. Kod e-postana gelmiş olabilir; gelen kutunu ve spam klasörünü kontrol et. Gelmezse 1 dakika sonra tekrar iste.");
    }
    if (!r.ok) return fail(502, r.hata === "yapilandirma" ? "yapilandirma" : "eposta", "E-posta gönderilemedi.");
    return json(200, { ok: true });
  }
  if (ad === "kod-dogrula" && m === "POST") {
    const b = await govde(request), eposta = String(b.eposta || "").trim().toLowerCase(), kod = String(b.kod || "").replace(/\D/g, "");
    if (!EPOSTA_RE.test(eposta) || (kod.length !== KOD_HANE && kod.length !== ESKI_KOD_HANE)) return fail(400, "kod_gecersiz");
    { const red = await ipSinir(env, request, "dogrula", IP_DOGRULA, 3600000); if (red) return red; }
    /* 0) Doğrulanacak kod kaydı okunur (yalnızca hangi kod sürümüne bağlanacağımızı belirler; karar verilmez). Süreç sürerken yeni kod üretilirse
       (kod-gonder hash'i değiştirir) bu doğrulamanın ayıracağı hak YENİ kodun kaydına geçemesin diye hak, okunan hash'e bağlanır. */
    const kayit = await env.DB.prepare("SELECT hash FROM giris WHERE eposta = ? AND hash IS NOT NULL AND bitis > ?").bind(eposta, Date.now()).first();
    if (!kayit || !kayit.hash) return kodHatasi();
    /* 1) Deneme hakkı, kod karşılaştırılmadan ÖNCE tek atomik komutla ayrılır: şart (okunan kod hâlâ aynı + süresi geçmedi + hak < 5) ve artış aynı komuttadır.
       Eşzamanlı N istekten en çok 5'i bu adımı geçer; sınır dolmuşsa kod doğru olsa bile reddedilir. Sayaç başarısız denemelerde geri alınmaz.
       Araya yeni kod girmişse (hash değişti) komut hiçbir satıra dokunmaz: yeni kodun sayacı/kaydı bu doğrulamadan etkilenmez. */
    const rez = await env.DB.prepare("UPDATE giris SET deneme = COALESCE(deneme, 0) + 1 WHERE eposta = ? AND hash = ? AND bitis > ? AND COALESCE(deneme, 0) < ?").bind(eposta, kayit.hash, Date.now(), DENEME_LIMIT).run();
    if (!degisti(rez)) return kodHatasi();
    /* 2) Karşılaştırma ve tüketim de tek atomik komuttur (hash eşleşirse silinir): aynı doğru kodla gelen eşzamanlı isteklerden yalnızca biri etkilenir (tek kullanım).
       Hak ayrılan kayıtla (kayit.hash) gönderilen kodun özeti aynı olmalı; bu komut yalnızca gönderilen koda karşılık gelen kaydı tüketir. */
    const hash = await sha256(eposta + ":" + kod + ":" + (env.AKE_GIZLI || "ake"));
    if (hash !== kayit.hash) return kodHatasi();
    const tuk = await env.DB.prepare("UPDATE giris SET hash = NULL, deneme = 0 WHERE eposta = ? AND hash = ? AND bitis > ?").bind(eposta, hash, Date.now()).run();
    if (!degisti(tuk)) return kodHatasi();
    if (await yeniKapali(env, "eposta", eposta)) return bakimYaniti("kayit");
    const kid = await kullaniciBulVeyaAc(env, { eposta }), c = await oturumAc(env, kid);
    await bekleyenKodlariBagla(env, kid, eposta).catch(() => { });
    const u = { id: kid, eposta, ad: "" }, y = { kullanici: kullaniciJson(env, u), paket: await aktifPaket(env, kid), ucretsiz: await kotaDurum(env, kid).catch(() => null) };
    /* Mobil uygulama çerez saklamaz: yalnız istemci AÇIKÇA "mobil" derse oturum anahtarı gövdede döner (web yanıtı değişmez; anahtar yalnızca geçerli kodla alınır). */
    if (b.istemci === "mobil") { const m = /^ake_s=([^;]*)/.exec(c); if (m) y.oturumAnahtari = decodeURIComponent(m[1]); }
    return json(200, y, { "set-cookie": c });
  }

  /* ---------- Google ile giriş ---------- */
  if (ad === "google" && m === "GET") {
    if (!env.GOOGLE_CLIENT_ID) return Response.redirect(url.origin + "/#hesap", 302);
    const state = rastgele(16), dogrulayici = rastgele(32), nonce = rastgele(16), redir = url.origin + "/api/hesap/google-donus";
    const q = new URLSearchParams({ client_id: env.GOOGLE_CLIENT_ID, redirect_uri: redir, response_type: "code", scope: "openid email profile", state, nonce, code_challenge: await s256(dogrulayici), code_challenge_method: "S256", prompt: "select_account" });
    return new Response(null, { status: 302, headers: { location: "https://accounts.google.com/o/oauth2/v2/auth?" + q, "set-cookie": cerezYaz("ake_g", [state, dogrulayici, nonce].join("."), 600) } });
  }
  if (ad === "google-donus" && m === "GET") {
    const hata = r => new Response(null, { status: 302, headers: { location: url.origin + "/#hesap?hata=" + r, "set-cookie": cerezYaz("ake_g", "", 0) } });
    const code = url.searchParams.get("code"), state = url.searchParams.get("state");
    const gz = cerez(request, "ake_g").split(".");
    if (!code || !state || gz.length !== 3 || !gz[1] || !gz[2] || !esitMi(state, gz[0])) return hata("google");
    const t = await fetch("https://oauth2.googleapis.com/token", { method: "POST", headers: { "content-type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({ code, client_id: env.GOOGLE_CLIENT_ID, client_secret: env.GOOGLE_CLIENT_SECRET || "", redirect_uri: url.origin + "/api/hesap/google-donus", grant_type: "authorization_code", code_verifier: gz[1] }) }).catch(() => null);
    if (!t || !t.ok) { console.error("google token", t && t.status, t && (await t.text().catch(() => "")).slice(0, 200)); return hata("google"); }
    const tj = await t.json().catch(() => ({}));
    let p = {};
    try { let s = String(tj.id_token || "").split(".")[1].replace(/-/g, "+").replace(/_/g, "/"); while (s.length % 4) s += "="; p = JSON.parse(new TextDecoder().decode(Uint8Array.from(atob(s), c => c.charCodeAt(0)))); } catch (e) { return hata("google"); }
    /* Belirteç doğrudan Google'ın sunucusundan alındı; yine de temel alanlar kontrol edilir */
    if (p.aud !== env.GOOGLE_CLIENT_ID || !/accounts\.google\.com$/.test(p.iss || "") || (p.exp || 0) * 1000 < Date.now() || !p.email || !p.email_verified) return hata("google");
    if (p.nonce !== gz[2]) return hata("google");   // bu giriş isteği için üretilmiş belirteç
    if (await yeniKapali(env, "google", "g:" + p.sub) && await yeniKapali(env, "eposta", String(p.email).toLowerCase())) return hata("bakim");
    const kid = await kullaniciBulVeyaAc(env, { eposta: p.email, ad: p.given_name || p.name || "", google: "g:" + p.sub });
    await bekleyenKodlariBagla(env, kid, p.email).catch(() => { });
    const c = await oturumAc(env, kid);
    const h = new Headers({ location: url.origin + "/#hesap?giris=ok" }); h.append("set-cookie", c); h.append("set-cookie", cerezYaz("ake_g", "", 0));
    return new Response(null, { status: 302, headers: h });
  }

  /* ---------- oturum gerektirenler ---------- */
  const u = await oturum(request, env);
  if (ad === "ben" && m === "GET") {
    const ayar = { google: !!env.GOOGLE_CLIENT_ID, eposta: !!env.RESEND_API_KEY };
    if (!u) return json(401, { error: "giris", ayar });
    await magazaYenile(env, u.id).catch(e => console.error("magaza yenile", e)); /* eskiyen mağaza işlemlerini tazeler (yenileme/iade/iptal); hata erişimi etkilemez */
    const paket = await aktifPaket(env, u.id), k = await kullanimAl(env, u.id);
    return json(200, { kullanici: kullaniciJson(env, u), paket, kullanim: k, limit: paket ? limitler(env, paket.plan) : null, ucretsiz: await kotaDurum(env, u.id).catch(() => null), ayar });
  }
  if (!u) return fail(401, "giris");
  if (ad === "kota" && m === "GET") return json(200, await kotaDurum(env, u.id));
  if (ad === "kota" && m === "POST") {
    const b = await govde(request), r = await kotaAl(env, u.id, String(b.tur || ""), b.adet);
    if (r.hata) return json(r.durum || 400, { error: r.hata, ...r });
    return json(200, r);
  }
  if (ad === "oturumlar" && m === "GET") { const r = await env.DB.prepare("SELECT COUNT(*) AS n FROM oturum WHERE kid = ? AND bitis > ?").bind(u.id, Date.now()).first(); return json(200, { adet: r.n }); }
  if (ad === "oturumlar-kapat" && m === "POST") {   // bu cihaz açık kalır; öbürlerinin anahtarı o anda geçersiz olur
    const t = bearerToken(request) !== null ? bearerToken(request) : cerez(request, "ake_s"), r = await env.DB.prepare("DELETE FROM oturum WHERE kid = ? AND hash != ?").bind(u.id, await sha256(t)).run();
    return json(200, { ok: true, kapatilan: r.meta.changes });
  }
  if (ad === "cikis" && m === "POST") {
    const t = bearerToken(request) !== null ? bearerToken(request) : cerez(request, "ake_s"); if (t) await env.DB.prepare("DELETE FROM oturum WHERE hash = ?").bind(await sha256(t)).run();
    return json(200, { ok: true }, { "set-cookie": cerezYaz("ake_s", "", 0) });
  }
  if (ad === "veri" && m === "GET") {
    const { results } = await env.DB.prepare("SELECT alan, json, u FROM veri WHERE kid = ?").bind(u.id).all();
    const alanlar = {}, uu = {}; (results || []).forEach(r => { try { alanlar[r.alan] = JSON.parse(r.json); uu[r.alan] = r.u; } catch (e) { } });
    return json(200, { alanlar, u: uu, hesap: u.id });
  }
  if (ad === "veri" && m === "PUT") {
    const alan = yol[1]; if (!ALANLAR.includes(alan)) return fail(400, "alan");
    const ham = await request.text(); if (ham.length > 262144) return fail(413, "buyuk");
    let o; try { o = JSON.parse(ham); } catch (e) { return fail(400, "json"); }
    /* HESAP DOĞRULAMA: gövdede "_h" (istemcinin yazmak istediği hesap) varsa oturumun hesabıyla aynı olmalı. İstemci işlemi başlatırken bir hesaptaydı;
       araya hesap değişimi (başka sekmede giriş/çıkış) girdiyse yazma REDDEDİLİR, başka hesabın belgesine yanlış veri girmez. "_h" saklanmaz. */
    let ham1 = ham;
    if (o && typeof o === "object" && Object.prototype.hasOwnProperty.call(o, "_h")) {
      if (o._h !== u.id) return json(409, { error: "hesap" });
      delete o._h; ham1 = JSON.stringify(o);
    }
    /* KOŞULLU YAZMA (compare-and-swap): gövdede "_b" (istemcinin okuduğu sürüm = veri.u) varsa, kayıt YALNIZCA hâlâ o sürümdeyse yazılır.
       Aradan başka bir yazma (başka cihaz, mobil sunucu-tarafı ilerleme) girdiyse 409 döner ve istemci yeniden okuyup birleştirir; böylece
       "yeni" zaman damgasıyla eskimiş bir belgenin üzerine yazıp başkasının ilerlemesini silmek mümkün olmaz. Karşılaştırma ve yazma TEK atomik komuttur.
       Yeni sürüm sunucuda atanır (>= b+1) ve belgenin _u alanına yazılır. "_b" yoksa eski (son-yazan-kazanır, _u karşılaştırmalı) davranış sürer. */
    if (o && typeof o === "object" && Object.prototype.hasOwnProperty.call(o, "_b")) {
      const b = o._b; if (!Number.isSafeInteger(b) || b < 0) return fail(400, "_b");
      const simdiB = Date.now(), yeni = b > simdiB + 600000 ? simdiB : Math.max(simdiB, b + 1); delete o._b; delete o._ug; if (b === 0) { delete o._sf; delete o._gd; delete o._sl; }   /* ileri tarihli (bozuk) sürüm yayılmaz: sınırın üstündeki b yerine sunucu saati */ o._u = yeni;
      if (ESKI_BIRLES.includes(alan) && b > 0) {   /* sıfırlama anı korunur: sonradan yazan eski sekme silinen kayıtları geri getiremez. _sf, _gd ve _sl yalnız sunucunundur. */
        const e = await env.DB.prepare("SELECT json FROM veri WHERE kid = ? AND alan = ? AND u = ?").bind(u.id, alan, b).first(); let d = null; if (e) try { d = JSON.parse(e.json); } catch (x) { }
        const sf = sifirlamaAni(alan, d, o, simdiB); if (sf) o._sf = sf; else delete o._sf;
        if (kayitliMi(alan)) { o = izle(alan, d, o); if (d) o._ug = surumGecmisi(d, yeni); }   /* silinen kayıtlar ve önceki değerler: bayat kopyayı tanımak için */
      }
      const ham2 = JSON.stringify(o); if (ham2.length > 262144) return fail(413, "buyuk");
      const yaz = b === 0
        ? await env.DB.prepare("INSERT INTO veri (kid, alan, json, u) VALUES (?, ?, ?, ?) ON CONFLICT (kid, alan) DO NOTHING").bind(u.id, alan, ham2, yeni).run()
        : await env.DB.prepare("UPDATE veri SET json = ?, u = ? WHERE kid = ? AND alan = ? AND u = ?").bind(ham2, yeni, u.id, alan, b).run();
      if (!degisti(yaz)) { const var_ = await env.DB.prepare("SELECT u FROM veri WHERE kid = ? AND alan = ?").bind(u.id, alan).first(); return json(409, { error: "eski", u: var_ ? var_.u : 0 }); }
      return json(200, { ok: true, u: yeni });
    }
    /* AÇIK KALMIŞ ESKİ SEKME ("_b" göndermez): belge ezilmez, birleştirilir (lib/eski-sekme.js). Birleşim gönderilenden farklıysa yazma BAŞARILI
       olduğu hâlde 409 döner: eski sürüm 409'da hesabı yeniden okur ve birleşmiş belgeyi alır. Boş yanlış defteri ya da boş deneme listesi sıfırlamadır.
       Öbür alanlarda boş belge yalnız profil de az önce sıfırlandıysa sıfırlama sayılır; yoksa hesaptaki kayıtlar korunur. */
    if (ESKI_BIRLES.includes(alan) && o && typeof o === "object" && !Array.isArray(o)) {
      const ani = Date.now();
      for (let k = 0; k < 8; k++) {
        const cur = await env.DB.prepare("SELECT json, u FROM veri WHERE kid = ? AND alan = ?").bind(u.id, alan).first();
        let d = null; if (cur) { try { d = JSON.parse(cur.json); } catch (e) { break; } }   /* bozuk kayıt: eski kural (üstüne yazılabilir) */
        const sf = sifirlamaAni(alan, d, o, ani); let sifir = sf === ani && d;
        if (d && !sifir && alan !== "profile" && kayitliMi(alan) && bosKayitli(alan, o)) {
          const p = await env.DB.prepare("SELECT json FROM veri WHERE kid = ? AND alan = 'profile'").bind(u.id).first(); let ps = 0; try { ps = Number(JSON.parse(p.json)._sf) || 0; } catch (e) { }
          sifir = ps > 0 && ani - ps < 300000 && cur.u <= ps;   /* sıfırlamadan sonra başka cihazda eklenen kayıt silinmez */
        }
        if (sifir && cur.u > (Number(o._u) || 0) && cur.u <= ani + 600000) return json(409, { error: "eski", u: cur.u });   /* eski sıfırlama yeni kaydı silmez */
        /* Sürüm, sekmenin (en çok 10 dk ileri olabilen) saatinden de büyük tutulur ki sekme birleşmiş belgeyi alsın. Saati daha da ileriyse 409 dönülmez: alamayacağı için sonsuz döngüye girerdi. */
        const istemci = Number(o._u) || 0, yeni = Math.max(cur && cur.u <= ani + 600000 ? Math.max(ani, cur.u + 1) : ani, istemci <= ani + 600000 ? istemci + 1 : 0);
        let son; if (sifir) { son = { ...o }; delete son._gd; delete son._sl; if (sf) son._sf = sf; } else son = eskiBirles(alan, d, o, ani);
        if (kayitliMi(alan)) { son = izle(alan, d, son); if (d) son._ug = surumGecmisi(d, istemci, yeni); else delete son._ug; }
        son._u = yeni; const h = JSON.stringify(son); if (h.length > 262144) return fail(413, "buyuk");
        const yaz = cur ? await env.DB.prepare("UPDATE veri SET json = ?, u = ? WHERE kid = ? AND alan = ? AND u = ?").bind(h, yeni, u.id, alan, cur.u).run()
          : await env.DB.prepare("INSERT INTO veri (kid, alan, json, u) VALUES (?, ?, ?, ?) ON CONFLICT (kid, alan) DO NOTHING").bind(u.id, alan, h, yeni).run();
        if (degisti(yaz)) return farkliMi(alan, o, son) && istemci < yeni ? json(409, { error: "eski", birlesti: true, u: yeni }) : json(200, { ok: true });
        if (k === 7) return json(503, { error: "mesgul" });
      }
    }
    /* İSTEMCİ SAATİ SINIRI: yanlış saatli (ya da kurcalanmış) cihaz _u'yu çok ileri yazarsa, sonraki tüm yazmalar "daha yeni kayıt var" diye 409 alıp hesap verisi kilitlenirdi.
       Sürüm en çok sunucu saatinin 10 dakika ilerisine çekilir; geçmiş zaman damgaları olduğu gibi kalır (çevrimdışı yazılmış kayıtlar eski kalır). */
    const yeniU = Math.min(Number(o && o._u) || Date.now(), Date.now() + 600000);
    /* Daha yeni kayıt varsa üzerine yazma (iki cihaz aynı anda). Karşılaştırma ve yazma TEK atomik komuttur (önce oku, sonra yaz yarışı yok):
       eşzamanlı iki yazmadan eskisi, sıralama ne olursa olsun yenisinin üstüne yazamaz. Etkilenen satır 0 ise daha yeni kayıt vardır → 409. */
    /* KURTARMA: kayıtlı sürüm sınırın ÜSTÜNDEYSE (eski sürümün ya da yanlış saatin bıraktığı bozuk kayıt) yazma kabul edilir; yoksa hesap kalıcı 409'da kalırdı. */
    const yaz = await env.DB.prepare("INSERT INTO veri (kid, alan, json, u) VALUES (?, ?, ?, ?) ON CONFLICT (kid, alan) DO UPDATE SET json = excluded.json, u = excluded.u WHERE veri.u <= excluded.u OR veri.u > ?").bind(u.id, alan, ham1, yeniU, Date.now() + 600000).run();
    if (!degisti(yaz)) { const var_ = await env.DB.prepare("SELECT u FROM veri WHERE kid = ? AND alan = ?").bind(u.id, alan).first(); return json(409, { error: "eski", u: var_ ? var_.u : 0 }); }
    return json(200, { ok: true });
  }
  if (ad === "magaza") {
    /* Paketler ekranının vaatleri sabit rakam değil, sunucunun GERÇEK ayarlarıdır (ortam değişkeniyle değişebilir). "guclu" = web'deki gelişmiş çözüm; mobilde henüz yok, ekranda vaat edilmez. */
    const haklarJson = (e) => ({ ucretsiz: ucretsizLimit(e), orta: limitler(e, "orta"), premium: limitler(e, "premium") });
    const alt = yol[1] || "";
    /* Mağaza satın almaları (lib/magaza.js). Kapalıyken (AKE_MAGAZA tanımsız) hiçbir şey yapmaz. Uygulamanın gönderdiği "kimlik" yalnızca bir
       anahtardır: ürün, süre, durum ve hesap bağlantısı mağazanın kendi yanıtından okunur. */
    const mod = magazaModu(env);
    if (mod === "kapali") return fail(503, "kapali", "Mağaza satın alma şu an kapalı.");
    if (!alt && m === "GET") {
      await magazaYenile(env, u.id).catch(() => { });
      const kim = await hesapKimligi(env, u.id);
      return json(200, { mod, urunler: ((await kapaliOlanlar(env)).has("odeme") ? [] : satisaAcikUrunler(env)).map(id => ({ id, plan: URUNLER[id].plan, donem: URUNLER[id].donem })), hesapKimligi: kim, islemler: (await hesapIslemleri(env, u.id)).map(islemJson), paket: await aktifPaket(env, u.id), haklar: haklarJson(env) });
    }
    if ((alt === "dogrula" || alt === "geri-yukle") && m === "POST") {
      { const red = await ipSinir(env, request, "magaza", 60, 3600000); if (red) return red; }
      const b = await govde(request);
      const liste = alt === "dogrula" ? [{ platform: b.platform, kimlik: b.kimlik }] : (Array.isArray(b.islemler) ? b.islemler.slice(0, 10) : []);
      if (!liste.length) return fail(400, "bos");
      const sonuc = [];
      for (const it of liste) {
        const d = await dogrula(env, String(it && it.platform || ""), String(it && it.kimlik || ""));
        if (!d.norm) { sonuc.push({ platform: it && it.platform, ok: false, hata: d.hata }); continue; }
        const x = await uygula(env, u.id, d.norm);
        if (!x.satir) { sonuc.push({ platform: d.norm.platform, ok: false, hata: x.hata }); continue; }
        let onay = true;
        if (d.norm.platform === "google" && d.norm.onayBekliyor && ["aktif", "ek_sure", "iptal"].includes(x.satir.durum)) onay = await googleOnayla(env, d.norm); /* erişim açıldıktan SONRA */
        sonuc.push({ platform: d.norm.platform, ok: true, islem: islemJson({ ...x.satir, oto_yenile: x.satir.otoYenile }), onay });
      }
      const ilk = sonuc.find(x => !x.ok);
      const durum = alt === "dogrula" && ilk ? ({ belirtec: 400, platform: 400, islem_bulunamadi: 404, kapali: 503, yapilandirma: 503, magaza_ulasilamadi: 502, canli_islem_kapali: 403 }[ilk.hata] || 409) : 200;
      return json(durum, { sonuc, paket: await aktifPaket(env, u.id) });
    }
    return fail(404, "yok");
  }
  if (ad === "kod-bagla" && m === "POST") {
    /* Erişim kodu deneme bütçesi /api/ai ile ORTAKTIR (lib/hiz.js kodDenemeSinir); D1 arızasında kod tahminine izin verilmez. */
    { const red = await kodDenemeSinir(env, request, u.id); if (red) return red; }
    const b = await govde(request), r = await kodBagla(env, u.id, b.kod);
    if (r.hata) return fail(r.durum || 400, r.hata);
    const k = await kullanimAl(env, u.id);
    return json(200, { paket: r.paket, kullanim: k, limit: r.paket ? limitler(env, r.paket.plan) : null });
  }
  if (ad === "sil" && m === "POST") {
    /* Tablolar ilk kullanımda tembel kurulur (push, mobil soru oturumları, Premium rota, Net Kurtarma, soru raporları, mağaza işlemi); hiç kurulmamışsa
       silinecek satır da yoktur ve atlanır. Var olan tablonun silmesi ana batch'in İÇİNDEDİR (D1 batch tek işlemdir): herhangi biri başarısız olursa
       hesap, oturum ve tüm veriler olduğu gibi kalır ve 500 döner (eski "tek tek sil, hatayı yut" davranışı yok). Tablo varlığı kontrol edilemezse
       de hiçbir şey silinmeden 500 dönülür. */
    const HESAP_TABLOLARI = [   // sıra önemli: çocuk tablo önce
      ["push", "DELETE FROM push WHERE kid = ?"],
      ["soru_oturum_soru", "DELETE FROM soru_oturum_soru WHERE oturum IN (SELECT id FROM soru_oturum WHERE kid = ?)"],
      ["soru_oturum", "DELETE FROM soru_oturum WHERE kid = ?"],
      ["ilerleme_olay", "DELETE FROM ilerleme_olay WHERE kid = ?"],
      ["premium_rota", "DELETE FROM premium_rota WHERE kid = ?"],
      ["net_kurtarma_neden", "DELETE FROM net_kurtarma_neden WHERE kid = ?"],
      ["net_kurtarma_gorev", "DELETE FROM net_kurtarma_gorev WHERE kid = ?"],
      ["soru_rapor", "DELETE FROM soru_rapor WHERE kid = ?"],
      ["yonetici_2fa", "DELETE FROM yonetici_2fa WHERE kid = ?"],
      ["yonetici_onay", "DELETE FROM yonetici_onay WHERE kid = ?"],
      ["guvenlik_olay", "UPDATE guvenlik_olay SET kid = NULL WHERE kid = ?"],
      ["magaza_islem", "UPDATE magaza_islem SET kid = 'silindi' WHERE kid = ?"]   // işlem başka hesaba geçmesin; abonelik mağazadan iptal edilmelidir
    ];
    let varOlan;
    try {
      const ad2 = HESAP_TABLOLARI.map(x => x[0]);
      const r = await env.DB.prepare(`SELECT name FROM sqlite_master WHERE type = 'table' AND name IN (${ad2.map(() => "?").join(",")})`).bind(...ad2).all();
      varOlan = new Set((r && r.results || []).map(x => x.name));
    } catch (e) { console.error("tablo kontrol", e); return fail(500, "silinemedi"); }
    /* Sosyal veri (lig, sınıf, puan, özet...) hesapla AYNI batch'te silinir; hazırlık (okuma) başarısız olursa hiçbir şey silinmeden 500 dönülür. */
    let sosyalOps;
    try { sosyalOps = await sosyalSilIslemleri(env, u.id); } catch (e) { console.error("sosyal sil hazirlik", e); return fail(500, "silinemedi"); }
    /* Ücretsiz kota kötüye kullanımı önleme kaydı: bu günün soru ve bu ayın deneme kullanımı, e-postadan türetilen takma adlı kimliğe
       yazılır (düz e-posta, ad, Google kimliği, kid tutulmaz). Böylece aynı e-postayla yeniden açınca hak sıfırlanmaz. Kişisel hesap verisi
       aşağıda mevcut şekilde silinir. Hata olursa silme yine de tamamlanır. */
    await kotaKorumaYaz(env, u.id).catch(() => { });
    const silme = [
      env.DB.prepare("DELETE FROM veri WHERE kid = ?").bind(u.id),
      env.DB.prepare("DELETE FROM oturum WHERE kid = ?").bind(u.id),
      env.DB.prepare("DELETE FROM kullanim WHERE kid = ?").bind(u.id),
      env.DB.prepare("DELETE FROM ai_sayac WHERE anahtar IN (?, ?)").bind("k:" + u.id, "x:" + u.id),
      env.DB.prepare("DELETE FROM ucretsiz WHERE kid = ?").bind(u.id),
      env.DB.prepare("UPDATE kod SET kid = 'silindi' WHERE kid = ?").bind(u.id),
      env.DB.prepare("DELETE FROM giris WHERE eposta = ?").bind(u.eposta || ""),
      env.DB.prepare("DELETE FROM kullanici WHERE id = ?").bind(u.id)
    ];
    silme.unshift(...sosyalOps);
    silme.unshift(...HESAP_TABLOLARI.filter(x => varOlan.has(x[0])).map(x => env.DB.prepare(x[1]).bind(u.id)));
    try { await env.DB.batch(silme); } catch (e) { console.error("hesap sil", e); return fail(500, "silinemedi"); }
    await kotaTemizle(env, true).catch(() => { }); /* geçmiş dönemlerin takma adlı kayıtlarını da sil */
    return json(200, { ok: true }, { "set-cookie": cerezYaz("ake_s", "", 0) });
  }
  return fail(404, "yok");
}
