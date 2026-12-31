// AKE Akademi · yönetim uçları (yalnızca yönetici hesabı) · adres: /api/yonetim/...
//   GET  durum            Shopier kurulum durumu ve son siparişler
//   POST shopier-kur      Shopier'de sipariş bildirimini (webhook) kurar; SHOPIER_PAT gerekir
//   POST deneme-siparis   Ödeme yapmadan sahte bir siparişle sistemi dener (kod e-postası yöneticiye gider)
//   POST tekrar-gonder {id}  Bir siparişin kod e-postasını yeniden gönderir
//   (soru-uret KALDIRILDI: doğrudan AI üretimi yok; kontrollü içe aktarma + sorular/soru-karar incelemesi var)
//   GET  sorular          onay bekleyen sorular ve sayılar
//   GET  aboneler         paketi süren aboneler
//   POST abone-iptal {kid}  abonenin paketini iptal eder (hesabı silmez); kullanıcı/aktif paket yoksa 404
//   Durum değiştiren (GET/HEAD/OPTIONS dışı) tüm istekler aynı kaynaktan (same-origin) gelmek zorundadır; aksi halde 403 "origin".
//   İkinci adım (lib/iki-adim.js): GET iki-adim · POST iki-adim-kur | iki-adim-dogrula {kod} | iki-adim-sifirla. Öbür BÜTÜN uçlar onaylı oturum ister (403 "iki_adim").
//   Kritik işlemler (KRITIK) son 15 dakikada girilmiş kod ister (403 "iki_adim_taze"). Her yönetici yazması olay kaydına düşer (lib/olay.js).
//   POST siparis-iade {id}  yalnız iade edilen siparişin üyeliğini kapatır (lib/iade.js)
//   GET  guvenlik         acil durdurma durumu ve son güvenlik olayları    POST salter {ad, kapali}
//   POST soru-karar {id|[id], karar:"onay"|"red"}
//   Fabrika robotu (lib/fabrika.js; modeli ayrı Worker çağırır, bu uçlar yalnız durumu yönetir, ASLA model çağırmaz):
//   GET  fabrika-durum | fabrika-adaylar | fabrika-cagrilar
//   POST fabrika-not {soru_id, tur:"uzman_bekliyor", mesaj} | {not_id, kapat:true, gerekce}   (inceleme notu; soru kaydına dokunmaz)
//   POST fabrika-robot {acik}   fabrika-pilot-baslat {hedef?,ders?,konu?}   fabrika-pilot-durdur   fabrika-karar {id|[id], karar:"yayin"|"red"}
import { bayrakAcik, soruOnayla } from "../../../lib/soru-yaz.js";
import { cevrimdisiIceAl, cevrimdisiInceleme, cevrimdisiDurum } from "../../../lib/fabrika-cevrimdisi.js";
import { taslagiKuyrugaAl, robotAyarla, pilotBaslat, pilotDurdur, fabrikaDurum, adaylar as fabrikaAdaylar, cagrilar as fabrikaCagrilar, yayimKarari, yenidenYayim, fabrikaHazirMi, fabrikaHazirla, fabrikaSema, onizlemeMi, usdToplam, notEkle, notKapat, uzmanKarari, sahipKabulu, geriCek, semaGecisi } from "../../../lib/fabrika.js";
import { ayniKaynak } from "../../../lib/koken.js";
import { onayDurumu, kurulumBaslat, kodDogrula, sifirla } from "../../../lib/iki-adim.js";
import { olayYaz, olayListe } from "../../../lib/olay.js";
import { iadeIsle } from "../../../lib/iade.js";
import { ilkKapali, SALTERLER, kapaliOlanlar, salterYaz } from "../../../lib/salter.js";
import { onayDurumu as onayOzeti, onayPaketi, onayDefteri, kararlariYaz } from "../../../lib/soru-onay.js";
import { yoneticiSaltOkunur, taslakOku } from "../../../lib/fabrika-okuma.js";
import { raporListe, raporKarar } from "../../../lib/soru-rapor.js";
import { fiyatlar, sinirlar } from "../../../lib/ai-butce.js";
import { kodKutusu, json, fail, sema, oturum, yoneticiMi, ayarOku, ayarYaz, siparisIsle, epostaGonder, epostaSablon, PAKETLER,  soruSema, rastgele, giderBugun, giderYaz, gunTR, pushToken } from "../../../lib/ortak.js";

/* Cross-site istek koruması (CSRF): lib/koken.js. Origin yoksa Sec-Fetch-Site ya da aynı origin'li Referer aranır; hiçbiri yoksa reddedilir. */
const API = "https://api.shopier.com/v1";
async function shopier(env, path, opt) {
  const r = await fetch(API + path, Object.assign({ headers: { Authorization: "Bearer " + env.SHOPIER_PAT, "content-type": "application/json", accept: "application/json" } }, opt || {})).catch(() => null);
  if (!r) return { ok: false, status: 0, j: null };
  let j = null; try { j = await r.json(); } catch (e) { }
  return { ok: r.ok, status: r.status, j };
}

/* Geri alınması zor ya da para/erişim etkileyen işlemler */
const KRITIK = new Set(["abone-iptal", "shopier-kur", "siparis-tamamla", "siparis-iade", "egitmen-karari", "salter", "iki-adim-sifirla", "fabrika-sema-gecis"]);
const IKI_HATA = { kilit: [429, "Çok fazla yanlış deneme. 15 dakika sonra tekrar dene."], gecici: [503, "Doğrulama şu an yapılamıyor. Biraz sonra tekrar dene."], kod: [400, "Kod hatalı ya da kullanılmış. Uygulamadaki yeni kodu yaz."], kurulu_degil: [409, "Önce ikinci adımı kur."], yeniden_gir: [403, "Güvenlik için çıkış yapıp yeniden giriş yap, sonra 15 dakika içinde kur."], iki_adim: [403, "Önce doğrulama kodunu gir."], kurulu: [409, "İkinci adım zaten kurulu."] };
const ikiHata = h => fail(IKI_HATA[h][0], h, IKI_HATA[h][1]);

/* Yönetici yazmalarının izi: işlem adı, hedef kimlik ve sonuç. Gövde, e-posta ve kod yazılmaz. */
export async function onRequest(ctx) {
  const { request, env, params } = ctx, ad = [].concat(params.yol || [])[0] || "", iz = { kid: null, hedef: "" };
  const r = await isle(ctx, iz);
  if (iz.kid && request.method === "POST" && r.status !== 404 && !ad.startsWith("iki-adim")) await olayYaz(env, { tur: "yonetim", kid: iz.kid, request, ayrinti: `${ad} ${iz.hedef} → ${r.status}` });
  return r;
}
async function isle({ request, env, params }, iz) {
  if (!env.DB) return fail(500, "yapilandirma");
  if (!ayniKaynak(request)) return fail(403, "origin", "Bu istek farklı bir siteden geldiği için reddedildi.");
  /* SALT OKUNUR dar uç: sema()/oturum() ÇAĞRILMAZ (örtük tablo kurulumu yok); yalnız SELECT. Yönetici yetkisi şart. */
  if (request.method === "GET" && [].concat(params.yol || [])[0] === "soru-taslak-oku") {
    if (!(await yoneticiSaltOkunur(request, env))) return fail(403, "yetki");
    const q = new URL(request.url).searchParams.get("ids") || "";
    return json(200, await taslakOku(env, q ? q.split(",") : []));
  }
  await sema(env);
  const u = await oturum(request, env);
  if (!u || !yoneticiMi(env, u)) return fail(403, "yetki");
  const onay = await onayDurumu(env, request, u.id), ad = [].concat(params.yol || [])[0] || "", m = request.method; iz.kid = u.id;
  if (m === "POST") iz.hedef = await request.clone().json().then(b => { const x = b && (b.id || b.kid || b.ad || b.soru_id); return Array.isArray(x) ? x.length + " kayıt" : typeof x === "string" ? x.slice(0, 64) : ""; }).catch(() => "");
  if (ad === "iki-adim" && m === "GET") return json(200, { kurulu: onay.kurulu, gecti: onay.gecti, kapali: !!onay.kapali });
  if (ad === "iki-adim-kur" && m === "POST") { const k = await kurulumBaslat(env, request, u); return k.hata ? ikiHata(k.hata) : json(200, k); }
  if (ad === "iki-adim-dogrula" && m === "POST") {
    let b = {}; try { b = (await request.json()) || {}; } catch (e) { }
    const d = await kodDogrula(env, request, u.id, b.kod);
    if (d.hata) { await olayYaz(env, d.hata === "kilit" ? { tur: "iki_adim_kilit", onem: "kritik", kid: u.id, request, tekMs: 900000 } : { tur: "iki_adim_yanlis", onem: "uyari", kid: u.id, request, ayrinti: d.hata }); return ikiHata(d.hata); }
    await olayYaz(env, d.yeniKurtarma ? { tur: "iki_adim_kuruldu", onem: "kritik", kid: u.id, request } : d.kurtarmaKalan != null ? { tur: "kurtarma_kullanildi", onem: "kritik", kid: u.id, request, ayrinti: "Kalan kod: " + d.kurtarmaKalan } : { tur: "iki_adim_gecti", kid: u.id, request });
    return json(200, d);
  }
  if (!onay.gecti) return fail(403, "iki_adim", onay.kurulu ? "Doğrulama kodunu gir." : "Yönetim için önce ikinci giriş adımını kur.", { "x-ake-iki-adim": onay.kurulu ? "kod" : "kur" });
  if (KRITIK.has(ad) && !onay.taze) return fail(403, "iki_adim_taze", "Bu işlem için doğrulama kodunu yeniden gir.");
  if (ad === "iki-adim-sifirla" && m === "POST") { await sifirla(env, u.id); await olayYaz(env, { tur: "iki_adim_sifirlandi", onem: "kritik", kid: u.id, request }); return json(200, { ok: true }); }
  const origin = new URL(request.url).origin;
  /* Soru göçü sırasında yazma kilidi (varsayılan KAPALI; AKE_SORU_V2'den bağımsız): yalnız soru yazan iki uç 503 verir, okuma/ödeme/hesap etkilenmez. */
  if (env.AKE_SORU_MIGRATION_LOCK === "1" && m === "POST" && (ad === "soru-karar" || ad === "fabrika-pilot-baslat" || ad === "fabrika-karar")) return fail(503, "bakim", "Soru yazımı geçici olarak durduruldu (bakım). Biraz sonra tekrar dene.", { "retry-after": "300" });

  if (ad === "durum" && m === "GET") {
    /* inceleme bekleyenler: doğrulanamayan ödeme/tutar/para, kod üretim hatası, yarım kalmış (5 dk+) kod üretimi, takılmış (10 dk+) e-posta gönderimi */
    const INC = "(durum IN ('odeme_dogrulanamadi', 'tutar_uyusmuyor', 'para_dogrulanamadi', 'kod_uretilemedi', 'iade_inceleme') OR (durum = 'kod_bekliyor' AND tarih < ?) OR (durum = 'gonderiliyor' AND tarih < ?))";
    const simdi = Date.now(), t1 = simdi - 300000, t2 = simdi - 600000;
    const { results } = await env.DB.prepare("SELECT id, eposta, ad, paket, tutar, tarih, durum FROM siparis ORDER BY (" + INC + ") DESC, tarih DESC LIMIT 50").bind(t1, t2).all();
    const bekleyen = await env.DB.prepare("SELECT COUNT(*) AS n FROM siparis WHERE " + INC).bind(t1, t2).first();
    const tok = await ayarOku(env, "shopier_webhook_token"), wid = await ayarOku(env, "shopier_webhook_id");
    const say = await env.DB.prepare("SELECT (SELECT COUNT(*) FROM kullanici) AS kullanici, (SELECT COUNT(*) FROM kod WHERE kid IS NOT NULL AND kid != 'silindi') AS paket").first();
    return json(200, { pat: !!env.SHOPIER_PAT, eposta: !!env.RESEND_API_KEY, webhook: !!tok, webhookId: wid || "", siparisler: results || [], inceleme: (bekleyen && bekleyen.n) || 0, sayilar: say || {} });
  }
  if (ad === "guvenlik" && m === "GET") { const k = await kapaliOlanlar(env); return json(200, { salterler: Object.entries(SALTERLER).map(([id, x]) => ({ id, ad: x[0], kapali: k.has(id) })), olaylar: await olayListe(env), ikiAdim: !onay.kapali }); }
  if (ad === "salter" && m === "POST") {
    let b = {}; try { b = (await request.json()) || {}; } catch (e) { }
    if (typeof b.kapali !== "boolean" || !Object.hasOwn(SALTERLER, String(b.ad))) return fail(400, "gecersiz");
    if (!b.kapali && ilkKapali(env, b.ad)) return fail(409, "karar_bekliyor", "Bu bölüm karar bekliyor (güvenlik ya da KVKK); buradan açılmaz.");
    await salterYaz(env, b.ad, b.kapali); await olayYaz(env, { tur: "salter", onem: "kritik", kid: u.id, request, ayrinti: SALTERLER[b.ad][0] + (b.kapali ? " kapatıldı" : " açıldı") });
    return json(200, { ok: true });
  }
  if (ad === "aboneler" && m === "GET") {
    const bugun = new Date().toISOString().slice(0, 10);
    const { results } = await env.DB.prepare("SELECT k.id AS kid, k.eposta AS eposta, k.ad AS ad, c.plan AS plan, c.bitis AS bitis FROM kod c JOIN kullanici k ON k.id = c.kid WHERE c.kid IS NOT NULL AND c.kid != 'silindi' AND (c.bitis IS NULL OR c.bitis >= ?) ORDER BY c.bitis ASC LIMIT 300").bind(bugun).all();
    return json(200, { aboneler: results || [] });
  }
  if (ad === "abone-iptal" && m === "POST") {
    let b = {}; try { b = await request.json(); } catch (e) { }
    const kid = String(b.kid || ""); if (!kid || kid === "silindi") return fail(400, "kid");
    if (!(await env.DB.prepare("SELECT id FROM kullanici WHERE id = ?").bind(kid).first())) return fail(404, "kullanici_yok", "Bu kullanıcı bulunamadı.");
    const bugun = new Date().toISOString().slice(0, 10);
    const aktif = await env.DB.prepare("SELECT COUNT(*) AS n FROM kod WHERE kid = ? AND (bitis IS NULL OR bitis >= ?)").bind(kid, bugun).first();
    if (!aktif || !aktif.n) return fail(404, "paket_yok", "Bu kullanıcının iptal edilecek aktif paketi yok (zaten iptal edilmiş olabilir).");
    const r = await env.DB.prepare("UPDATE kod SET kid = 'silindi' WHERE kid = ? AND (bitis IS NULL OR bitis >= ?)").bind(kid, bugun).run(); /* yalnızca aktif paketler; süresi dolmuş kayıtlar olduğu gibi kalır */
    const n = (r && r.meta && r.meta.changes) || 0;
    if (!n) return fail(409, "degismedi", "Paket iptal edilemedi; liste yenilenip tekrar denenebilir.");
    return json(200, { ok: true, kapatilan: n });
  }
  if (ad === "bildirim" && m === "GET") {
    await env.DB.prepare("CREATE TABLE IF NOT EXISTS push (endpoint TEXT PRIMARY KEY, kid TEXT, p256dh TEXT, auth TEXT, slots TEXT, tarih INTEGER)").run();
    const t = await pushToken(env), n = await env.DB.prepare("SELECT COUNT(*) AS cihaz, COUNT(DISTINCT kid) AS kisi FROM push").first();
    return json(200, { token: t, cihaz: (n && n.cihaz) || 0, kisi: (n && n.kisi) || 0, origin });
  }
  if (ad === "maliyet" && m === "GET") {
    /* Dolar fiyatları (milyon token başına) env ile değiştirilebilir; akışsız çağrılarda gerçek token, diğerlerinde de akıştan okunan token kullanılır */
    const fy = fiyatlar(env), sn = sinirlar(env);   // tek fiyat kaynağı: lib/ai-butce.js
    const ay = gunTR().slice(0, 7);
    let rows = []; try { rows = (await env.DB.prepare("SELECT gun, kaynak, model, adet, giris, cikis FROM gider WHERE gun >= ? ORDER BY gun DESC").bind(ay + "-01").all()).results || []; } catch (e) { }
    const tipf = m => /guclu|sonnet|opus/i.test(m) ? fy.guclu : fy.hizli;
    const usd = r => (r.giris * tipf(r.model)[0] + r.cikis * tipf(r.model)[1]) / 1e6;
    const bugun = gunTR(); let ayUsd = 0, bugunUsd = 0, ayCagri = 0, bugunCagri = 0; const kaynak = {};
    rows.forEach(r => { const u = usd(r); ayUsd += u; if (r.gun === bugun) bugunUsd += u; if (r.kaynak !== "soru-uret") { ayCagri += r.adet; if (r.gun === bugun) bugunCagri += r.adet; } kaynak[r.kaynak] = (kaynak[r.kaynak] || 0) + u; });
    /* Fabrika robotu: gerçek token kaydı (fabrika_cagri). Liste fiyatı × kayıtlı token; gerçek fatura Anthropic Console'dadır. */
    let fabrikaUsd = 0, fabrikaCagri = 0, fabrikaToken = { giris: 0, cikis: 0 }, fabrikaFiyatsizCagri = 0, fabrikaFiyatsizModeller = [];
    try {
      const fr = (await env.DB.prepare("SELECT gun, model, giris, cikis FROM fabrika_cagri WHERE gun >= ?").bind(ay + "-01").all()).results || [];
      fr.forEach(r => { fabrikaCagri++; fabrikaToken.giris += r.giris; fabrikaToken.cikis += r.cikis; });
      const ft = usdToplam(env, fr), bt = usdToplam(env, fr.filter(r => r.gun === bugun));   // fiyatı bilinmeyen model USD'ye KATILMAZ (ayrıca sayılır)
      fabrikaUsd = ft.usd; fabrikaFiyatsizCagri = ft.fiyatsizCagri; fabrikaFiyatsizModeller = ft.fiyatsizModeller;
      bugunUsd += bt.usd; bugunCagri += fr.filter(r => r.gun === bugun).length; ayUsd += fabrikaUsd; ayCagri += fabrikaCagri; if (fabrikaCagri) kaynak.fabrika = fabrikaUsd;
    } catch (e) { }
    return json(200, { ay, ayUsd, bugunUsd, ayCagri, bugunCagri, kaynak, fabrikaUsd, fabrikaCagri, fabrikaToken, fabrikaFiyatsizCagri, fabrikaFiyatsizModeller, soruUretBugun: rows.filter(r => r.gun === bugun && r.kaynak === "soru-uret").reduce((s, r) => s + r.adet, 0), soruUretLimit: +env.AKE_SORU_GUNLUK || 20, butceUsd: +env.AKE_AYLIK_BUTCE_USD || 0, aiSinir: { gunUsd: sn.gunUsd, ayUsd: sn.ayUsd } });
  }
  if (ad === "shopier-kur" && m === "POST") {
    if (!env.SHOPIER_PAT) return fail(400, "pat_yok", "Cloudflare'e SHOPIER_PAT eklenmemiş.");
    const url = origin.replace("://www.", "://") + "/api/shopier";
    const l = await shopier(env, "/webhooks");
    if (l.status === 401 || l.status === 403) return fail(400, "pat_gecersiz", "Shopier anahtarı geçersiz ya da webhook yetkisi yok.");
    /* Shopier her olay için tek adrese izin verir; eski kaydı silip yeniden kur (imza anahtarı yalnızca kurulumda verilir) */
    for (const w of (Array.isArray(l.j) ? l.j : (l.j && l.j.data) || [])) if (w && w.event === "order.created" && w.id) await shopier(env, "/webhooks/" + encodeURIComponent(w.id), { method: "DELETE" });
    const c = await shopier(env, "/webhooks", { method: "POST", body: JSON.stringify({ event: "order.created", url }) });
    const w = c.j && (c.j.data || c.j);
    if (!c.ok || !w || !w.token) { console.error("webhook", c.status, JSON.stringify(c.j).slice(0, 300)); return fail(502, "shopier", "Shopier webhook kurulamadı (" + c.status + ")."); }
    await ayarYaz(env, "shopier_webhook_token", w.token); await ayarYaz(env, "shopier_webhook_id", String(w.id || ""));
    return json(200, { ok: true, url });
  }
  if (ad === "deneme-siparis" && m === "POST") {
    let b = {}; try { b = await request.json(); } catch (e) { }
    const paket = PAKETLER[b.paket] ? b.paket : "orta-ay";
    const urun = { "orta-ay": "52547800", "orta-yil": "52547904", "premium-ay": "52547968", "premium-yil": "52547986" }[paket];
    const o = { id: "deneme-" + Date.now(), paymentStatus: "paid", billingInfo: { email: (typeof b.eposta === "string" && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(b.eposta.trim()) ? b.eposta.trim().toLowerCase() : u.eposta), firstName: "Deneme" }, lineItems: [{ productId: urun, title: "AKE Akademi deneme", quantity: 1 }], totals: { total: "0" } };
    const r = await siparisIsle(env, o, true);
    return json(200, r);
  }
  if (ad.startsWith("fabrika-")) {
    const gov = async () => { try { return (await request.json()) || {}; } catch (e) { return {}; } };
    /* GET uçları tablo KURMAZ (DDL yok). Tablolar yoksa boş + hazir:false döner; kurulum AÇIK hazırlık adımıdır (aşağıda). */
    if (m === "GET" && ["fabrika-durum", "fabrika-adaylar", "fabrika-cagrilar", "fabrika-cevrimdisi-durum"].includes(ad)) {
      const h = await fabrikaHazirMi(env);
      if (!h.hazir) return json(200, { hazir: false, eksik: h.eksik, mesaj: "Fabrika tabloları kurulu değil. Okuma uçları tablo kurmaz; önizlemede açık hazırlık adımı (POST fabrika-hazirla) gerekir." });
    }
    if (ad === "fabrika-hazirla" && m === "POST") {   // YALNIZ önizleme (pages.dev alt alan adı) + açık onay cümlesi; production'da çalışmaz
      if (!onizlemeMi(request.url)) return fail(403, "yalniz_onizleme", "Tablo hazırlığı yalnız Preview dağıtımında çalışır.");
      const b = await gov(); if (b.onay !== "preview-tablolarini-kur") return fail(400, "onay_eksik", 'Gövde {"onay":"preview-tablolarini-kur"} olmalı.');
      return json(200, await fabrikaHazirla(env));
    }
    if (ad === "fabrika-durum" && m === "GET") return json(200, await fabrikaDurum(env));
    if (ad === "fabrika-adaylar" && m === "GET") return json(200, { adaylar: await fabrikaAdaylar(env) });
    if (ad === "fabrika-cagrilar" && m === "GET") return json(200, { cagrilar: await fabrikaCagrilar(env) });
    if (ad === "fabrika-robot" && m === "POST") { const b = await gov(), r = await robotAyarla(env, b.acik === true); return r.ok ? json(200, r) : fail(409, r.neden, "AKE_SORU_V2=1 ayarı olmadan robot açılamaz."); }
    if (ad === "fabrika-pilot-baslat" && m === "POST") {
      const b = await gov(), r = await pilotBaslat(env, { hedef: b.hedef, ders: typeof b.ders === "string" ? b.ders : undefined, konu: typeof b.konu === "string" ? b.konu : undefined });
      return r.ok ? json(200, r) : fail(409, r.neden, r.neden === "robot_kapali" ? "Robot kapalı. Önce robotu aç." : "Zaten çalışan bir pilot var.");
    }
    if (ad === "fabrika-pilot-durdur" && m === "POST") return json(200, await pilotDurdur(env));
    if (ad === "fabrika-not" && m === "POST") {
      const b = await gov();
      const r = b.kapat === true ? await notKapat(env, { notId: b.not_id, kim: u.eposta, gerekce: b.gerekce }) : await notEkle(env, { soruId: b.soru_id, tur: b.tur, mesaj: b.mesaj, kim: u.eposta });
      return r.ok ? json(200, r) : fail(400, r.neden, "Not işlenemedi: " + r.neden);
    }
    if (ad === "fabrika-uzman" && m === "POST") {   // branş uzmanı kararı KAYDI: yönetici beyanı; kaydeden = oturumdaki yönetici (istemci değeri alınmaz)
      const b = await gov();
      const r = await uzmanKarari(env, { soruId: b.soru_id, karar: b.karar, uzmanAd: b.uzman_ad, brans: b.brans, gerekce: b.gerekce, tarih: b.tarih, kaydeden: u.eposta });
      return r.ok ? json(200, r) : fail(r.neden === "uzman_reddetmis" || r.neden === "karar_verilmis" ? 409 : 400, r.neden, "Uzman kararı kaydedilemedi: " + r.neden);
    }
    /* Açık şema geçişi: yalnız sahip + bayrak + açık onay cümlesi. Production'da şema başka hiçbir uçta KENDİLİĞİNDEN kurulmaz (aşağıdaki uçlar hazır değilse 409 verir). */
    if (ad === "fabrika-sema-gecis" && m === "POST") {
      if (env.AKE_SAHIP_YAYIM !== "1") return fail(403, "sahip_yolu_kapali");
      if (!env.AKE_SAHIP_EPOSTA || u.eposta.toLowerCase() !== String(env.AKE_SAHIP_EPOSTA).trim().toLowerCase()) return fail(403, "proje_sahibi_degil");
      const b = await gov(); if (b.onay !== "sema-gecisini-uygula") return fail(400, "onay_eksik", 'Gövde {"onay":"sema-gecisini-uygula"} olmalı.');
      const r = await semaGecisi(env); return r.ok ? json(200, r) : json(409, { error: "sema_gecisi_dogrulanamadi", ...r });
    }
    if (ad === "fabrika-sahip-kabul" && m === "POST") {
      if (env.AKE_SAHIP_YAYIM !== "1") return fail(403, "sahip_yolu_kapali");
      if (!env.AKE_SAHIP_EPOSTA || u.eposta.toLowerCase() !== String(env.AKE_SAHIP_EPOSTA).trim().toLowerCase()) return fail(403, "proje_sahibi_degil");
      if (!(await fabrikaHazirMi(env)).hazir) return fail(409, "sema_gecisi_gerekli", "Önce fabrika-sema-gecis çalıştırılmalı.");
      const b = await gov();
      const r = await sahipKabulu(env, { soruId: b.soru_id, aciklama: b.aciklama, onay: b.onay, kaydeden: u.eposta });
      return r.ok ? json(200, r) : fail(400, r.neden, "Proje sahibi kabulü kaydedilemedi: " + r.neden);
    }
    if (ad === "fabrika-yeniden-yayim" && m === "POST") {
      if (env.AKE_SAHIP_YAYIM !== "1") return fail(403, "sahip_yolu_kapali");
      if (!env.AKE_SAHIP_EPOSTA || u.eposta.toLowerCase() !== String(env.AKE_SAHIP_EPOSTA).trim().toLowerCase()) return fail(403, "proje_sahibi_degil");
      if (!(await fabrikaHazirMi(env)).hazir) return fail(409, "sema_gecisi_gerekli", "Önce fabrika-sema-gecis çalıştırılmalı.");
      const b = await gov();
      const r = await yenidenYayim(env, { soruId: b.soru_id, gerekce: b.gerekce, onay: b.onay, kaydeden: u.eposta });
      return r.ok ? json(200, r) : fail(409, r.neden, "Yeniden yayımlanamadı: " + r.neden);
    }
    if (ad === "fabrika-geri-cek" && m === "POST") {
      if (env.AKE_SAHIP_YAYIM !== "1") return fail(403, "sahip_yolu_kapali");
      if (!env.AKE_SAHIP_EPOSTA || u.eposta.toLowerCase() !== String(env.AKE_SAHIP_EPOSTA).trim().toLowerCase()) return fail(403, "proje_sahibi_degil");
      if (!(await fabrikaHazirMi(env)).hazir) return fail(409, "sema_gecisi_gerekli", "Önce fabrika-sema-gecis çalıştırılmalı.");
      const b = await gov();
      const r = await geriCek(env, { soruId: b.soru_id, gerekce: b.gerekce, kaydeden: u.eposta });
      return r.ok ? json(200, r) : fail(409, r.neden, "Geri çekilemedi: " + r.neden);
    }
    /* Çevrimdışı inceleme akışı: ücretli model denetimi DEĞİLDİR; kaydeden = oturumdaki yönetici (istemci değeri alınmaz). */
    if (ad === "fabrika-cevrimdisi-durum" && m === "GET") return json(200, { sorular: await cevrimdisiDurum(env) });
    if (ad === "fabrika-cevrimdisi-ice-al" && m === "POST") {
      const b = await gov(), r = await cevrimdisiIceAl(env, { kayit: b.kayit, neden: b.neden, kaydeden: u.eposta });
      return r.ok ? json(200, r) : fail(r.neden === "karar_verilmis" || r.neden === "taslak_degil" ? 409 : 400, r.neden, "İçe alınamadı: " + r.neden);
    }
    if (ad === "fabrika-cevrimdisi" && m === "POST") {
      const b = await gov(), r = await cevrimdisiInceleme(env, { soruId: b.soru_id, sonuc: b.sonuc, arac: b.arac, kapsam: b.kapsam, bulgular: b.bulgular, kaydeden: u.eposta });
      return r.ok ? json(200, r) : fail(r.neden === "karar_verilmis" ? 409 : 400, r.neden, "İnceleme kaydedilemedi: " + r.neden);
    }
    if (ad === "fabrika-karar" && m === "POST") {
      const b = await gov();
      if (b.karar !== "yayin" && b.karar !== "red") return fail(400, "karar_gecersiz", 'karar "yayin" ya da "red" olmalı; başka değer işlenmez.');
      /* Sahip yolu yalnız proje sahibi kimliğiyle: sahipKabul:true isteği başka yöneticiden kabul edilmez. */
      if (b.sahipKabul === true && (!env.AKE_SAHIP_EPOSTA || u.eposta.toLowerCase() !== String(env.AKE_SAHIP_EPOSTA).trim().toLowerCase())) return fail(403, "proje_sahibi_degil");
      const r = await yayimKarari(env, b.id, b.karar, u.eposta, { uyariKabul: b.uyariKabul === true, cevrimdisiKabul: b.cevrimdisiKabul === true, sahipKabul: b.sahipKabul === true });
      return r.ok ? json(200, r) : json(409, { error: "yayim_kapisi", message: "Hiçbir soru işlenmedi: yayım şartları sağlanmıyor.", hatalar: r.hatalar });
    }
    return fail(404, "yok");
  }
  /* DOĞRUDAN AI SORU ÜRETİMİ KALDIRILDI (bayrakla kapatılmıyor, kodu yok): soru-uret ucu ve üretim fonksiyonu silindi.
     Yeni soru yalnız kontrollü içe aktarma + yönetici incelemesi (sorular, soru-karar) ile bankaya girer. */
  if (ad === "sorular" && m === "GET") {
    await soruSema(env);
    const { results } = await env.DB.prepare("SELECT id, json, tarih FROM soru WHERE durum = 'bekliyor' ORDER BY tarih ASC LIMIT 100").all();
    const say = await env.DB.prepare("SELECT (SELECT COUNT(*) FROM soru WHERE durum = 'onayli') AS onayli, (SELECT COUNT(*) FROM soru WHERE durum = 'bekliyor') AS bekliyor").first();
    const sayim = {}; ((await env.DB.prepare("SELECT s, t, COUNT(*) AS n FROM soru WHERE durum = 'onayli' GROUP BY s, t").all()).results || []).forEach(r => { sayim[r.s + "|" + r.t] = r.n; });
    return json(200, { bekleyen: (results || []).map(r => JSON.parse(r.json)), sayi: say || {}, onayliKonu: sayim });
  }
  /* Belgelenmiş eğitmen onayı: yönetici yalnız eğitmenin doldurduğu karar dosyasını yükler; onayı kendisi veremez, toplu onay düğmesi yoktur. */
  if (ad === "onay-durumu" && m === "GET") return json(200, await onayOzeti(env), { "cache-control": "private, no-store" });
  if (ad === "onay-paketi" && m === "GET") return json(200, await onayPaketi(env, (new URL(request.url).searchParams.get("s") || "").slice(0, 40)), { "cache-control": "private, no-store" });
  if (ad === "onay-defteri" && m === "GET") return json(200, { sorular: await onayDefteri(env) }, { "cache-control": "private, no-store" });
  if (ad === "egitmen-karari" && m === "POST") {
    let b = {}; try { b = (await request.json()) || {}; } catch (e) { }
    const r = await kararlariYaz(env, b, u.id);
    return r.ok ? json(200, r) : fail(400, r.neden, "Karar dosyası işlenmedi: eğitmen adı, branşı, beyanı ve en az bir karar gerekli.");
  }
  if (ad === "soru-rapor" && m === "GET") return raporListe(env, json);                       // öğrenci raporları (yalnız okuma)
  if (ad === "soru-rapor-karar" && m === "POST") { let b = {}; try { b = await request.json(); } catch (e) { } return raporKarar(env, json, b); }   // yalnız rapor durumu; soruya dokunmaz
  if (ad === "soru-karar" && m === "POST") {
    await soruSema(env);
    let b = {}; try { b = await request.json(); } catch (e) { }
    const ids = [].concat(b.id || []).map(String).slice(0, 100), karar = b.karar === "onay" ? "onayli" : "red";
    if (bayrakAcik(env) && karar === "onayli") {   // AKE_SORU_V2=1: kanonik alanlar doldurulmadan onay YOK; hepsi ya da hiçbiri (tek batch)
      const r = await soruOnayla(env, ids);
      return r.ok ? json(200, { ok: true, n: ids.length, onaylanan: r.onaylanan, kopya: r.kopya }) : json(409, { error: "dogrulama", message: "Hiçbir soru onaylanmadı: kanonik doğrulama başarısız.", hatalar: r.hatalar });
    }
    for (const id of ids) await env.DB.prepare("UPDATE soru SET durum = ?, karar = ? WHERE id = ? AND durum = 'bekliyor'").bind(karar, Date.now(), id).run();
    return json(200, { ok: true, n: ids.length });
  }
  if (ad === "tekrar-gonder" && m === "POST") {
    let b = {}; try { b = await request.json(); } catch (e) { }
    const s = await env.DB.prepare("SELECT * FROM siparis WHERE id = ?").bind(String(b.id || "")).first();
    if (!s || !s.anahtar || !s.eposta) return fail(404, "yok");
    if (s.durum === "iade") return fail(409, "iade", "Bu sipariş iade edildi; kodu çalışmaz.");
    const kod = "AKE-" + s.anahtar.match(/.{4}/g).join("-"), adi = (PAKETLER[s.paket] || [, , s.paket])[2];
    const r = await epostaGonder(env, { to: s.eposta, subject: "AKE Akademi erişim kodun", text: `Erişim kodun (${adi}): ${kod}\nakeakademi.com'da bu e-postayla giriş yap.`, html: epostaSablon("Erişim kodun", `<p style="margin:0">${adi}</p>${kodKutusu(kod)}<p style="margin:12px 0 0">akeakademi.com'da bu e-postayla giriş yap; paketin otomatik tanımlanır.</p>`) });
    if (r.ok) await env.DB.prepare("UPDATE siparis SET durum = 'gonderildi' WHERE id = ?").bind(s.id).run();
    return r.ok ? json(200, { ok: true }) : fail(502, "eposta");
  }
  if (ad === "siparis-iade" && m === "POST") {
    let b = {}; try { b = (await request.json()) || {}; } catch (e) { }
    const r = await iadeIsle(env, b.id); if (r.hata) return fail(r.durum, r.hata, "Bu sipariş bulunamadı.");
    await olayYaz(env, { tur: "odeme_iade", onem: "uyari", kid: u.id, request, ayrinti: `Sipariş ${String(b.id).slice(0, 64)}: ${r.kapatilan} üyelik kapatıldı` }); return json(200, { ok: true, kapatilan: r.kapatilan });
  }
  if (ad === "siparis-tamamla" && m === "POST") {
    /* Yarım kalmış kod üretimini güvenle tamamlar: yönetici yalnızca bir işaret kaydını seçer; plan, tutar ve e-posta kayıtlı doğrulanmış yükten gelir
       ve sipariş, webhook ile aynı kontrollerden (ödeme, para, ürün, tutar) yeniden geçer. Hazır kalemler tekrar üretilmez. */
    let b = {}; try { b = await request.json(); } catch (e) { }
    const sid = String(b.id || ""); if (!/^[\w.-]{1,64}!kod$/.test(sid)) return fail(400, "gecersiz");
    const k = await env.DB.prepare("SELECT id, durum, tarih, ham FROM siparis WHERE id = ?").bind(sid).first();
    if (!k || !["kod_uretilemedi", "kod_bekliyor"].includes(k.durum)) return fail(404, "yok", "Bu kayıt tamamlanmayı beklemiyor.");
    if (k.durum === "kod_bekliyor" && Date.now() - (+k.tarih || 0) < 120000) return fail(409, "suruyor", "İşlem hâlâ sürüyor olabilir; 2 dakika sonra tekrar dene.");
    let o = null; try { o = JSON.parse(k.ham); } catch (e) { }
    if (!o || typeof o !== "object" || String(o.id || "") + "!kod" !== sid) return fail(422, "ham_yok", "Sipariş verisi kayıtta tam değil; erişim kodunu Shopier panelindeki siparişe bakıp elle gönder.");
    try { const r = await siparisIsle(env, o); console.log("siparis-tamamla", u.eposta, sid, r.durum); return json(200, { ok: true, durum: r.durum }); }
    catch (e) { console.error("siparis-tamamla", sid, e && e.message); return fail(500, "tamamlanamadi", "Tamamlanamadı; birazdan tekrar dene."); }
  }
  return fail(404, "yok");
}
