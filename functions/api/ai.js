// AKE Akademi · AI öğretmen sunucusu (Cloudflare Pages Function) · adres: /api/ai
//
// Cloudflare > Workers & Pages > akeakademi > Settings > Variables and Secrets bölümünde (Production):
//   ANTHROPIC_API_KEY  Anthropic Console'dan alınan gizli anahtar (tür: Secret). Bu dosyaya ya da siteye ASLA yazılmaz.
//   AKE_GIZLI          Panelin ürettiği süreli erişim kodlarını doğrulayan gizli anahtar (tür: Secret; panelde Kodlar > Anahtarı göster).
//   AKE_KODLAR         (isteğe bağlı) süresiz deneme kodları, virgülle ayrılmış "KOD:paket" listesi. Örnek: AKE-G2D9-UZKM:premium
//   AKE_IPTAL          (isteğe bağlı) iptal edilen kodlar, virgülle ayrılmış liste.
//   AKE_MODEL_HIZLI, AKE_MODEL_GUCLU, AKE_EFOR_GUCLU (isteğe bağlı model ayarları)
//   AKE_AI_GUNLUK_USD (10), AKE_AI_AYLIK_USD (100), AKE_KARMASIK_PREMIUM (20): toplam harcama ve ek güçlü model sınırı (lib/ai-butce.js; 0 = AI kapalı)
//   AKE_LIMIT_ORTA / AKE_LIMIT_PREMIUM, AKE_GUCLU_ORTA / AKE_GUCLU_PREMIUM (isteğe bağlı aylık haklar; varsayılan 200/500 ve 20/60)
//   Bindings: D1 veritabanı DB bağlıysa AI yalnızca giriş yapmış ve kodu hesabına bağlı öğrenciye çalışır; kota sunucuda tutulur.
// Ayar değiştirdikten sonra Deployments > son dağıtım > Retry deployment yapılmalıdır.
//
// Yanıt akışı Anthropic'ten olduğu gibi (SSE) tarayıcıya aktarılır; ayrıştırmayı tarayıcı yapar.
// Böylece sunucu neredeyse hiç işlemci kullanmaz (Cloudflare ücretsiz planı için önemli).

import { hizSinir, bekleBaslik, kodDenemeSinir } from "../../lib/hiz.js";
import { json, fail, sema, oturum, aktifPaket, kodBagla, kullanimAl, limitler, kodCoz, giderYaz } from "../../lib/ortak.js";
import { olayYaz } from "../../lib/olay.js";
import { hakAyir, hakIade, karmasikAyir, karmasikIade, butceAyir, butceKapat, ayOrani, ustTutar, mikroTutar, gecmisKisalt, YUMUSAK } from "../../lib/ai-butce.js";

const MAX_IMAGE_BASE64 = 5_000_000;
const MAX_REQUEST_BYTES = 7_000_000;
const IMAGE_FORMATS = new Map([
  ["image/jpeg", bytes => bytes.length > 5 && bytes.startsWith("\xff\xd8\xff") && bytes.endsWith("\xff\xd9")],
  ["image/png", bytes => bytes.length >= 45 && bytes.startsWith("\x89PNG\r\n\x1a\n\x00\x00\x00\x0dIHDR") && bytes.endsWith("\x00\x00\x00\x00IEND\xaeB\x60\x82")],
  ["image/webp", webpMatches],
  ["image/gif", bytes => bytes.length >= 14 && /^(GIF87a|GIF89a)/.test(bytes) && bytes.endsWith("\x3b")],
]);

function webpMatches(bytes) {
  if (bytes.length < 20 || !bytes.startsWith("RIFF") || bytes.slice(8, 12) !== "WEBP") return false;
  const riffSize = (bytes.charCodeAt(4) | bytes.charCodeAt(5) << 8 | bytes.charCodeAt(6) << 16 | bytes.charCodeAt(7) << 24) >>> 0;
  return riffSize === bytes.length - 8 && ["VP8 ", "VP8L", "VP8X"].includes(bytes.slice(12, 16));
}

function imageMatches(image) {
  const matches = IMAGE_FORMATS.get(image.media_type);
  const data = image.data;
  if (!matches || typeof data !== "string" || !data.length || data.length > MAX_IMAGE_BASE64) return false;
  try { return matches(atob(data)); } catch { return false; }
}

// null signals an oversized body. Count streamed bytes even when Content-Length is absent.
async function readAiJson(request) {
  if (Number(request.headers.get("content-length")) > MAX_REQUEST_BYTES) return null;
  const reader = request.body?.getReader();
  if (!reader) return {};
  const decoder = new TextDecoder();
  let size = 0, text = "";
  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      size += value.byteLength;
      if (size > MAX_REQUEST_BYTES) {
        await reader.cancel().catch(() => {});
        return null;
      }
      text += decoder.decode(value, { stream: true });
    }
    const value = JSON.parse(text + decoder.decode());
    return value && typeof value === "object" ? value : {};
  } catch { return {}; }
  finally { reader.releaseLock(); }
}

export async function onRequest({ request, env }) {
  if (request.method !== "POST") return fail(405, "method");
  const apiKey = env.ANTHROPIC_API_KEY;
  if (!apiKey) return fail(500, "yapilandirma", "Sunucuda ANTHROPIC_API_KEY tanımlı değil.");
  const MODEL = { hizli: env.AKE_MODEL_HIZLI || "claude-haiku-5-5", guclu: env.AKE_MODEL_GUCLU || "claude-sonnet-5-5" };
  const EFOR = ["low", "medium", "high"].includes(env.AKE_EFOR_GUCLU) ? env.AKE_EFOR_GUCLU : "medium";

  const b = await readAiJson(request);
  if (b === null) return fail(413, "prompt_too_large");

  /* Hesap ve paket: AI, hesaba bağlı ve süresi geçmemiş bir erişim koduyla çalışır.
     Veritabanı bağlı değilse (eski kurulum) yalnızca koda bakılır. */
  let kid = null, plan = null, bitis = "", sayac = null, lim = null;
  if (env.DB) {
    try { await sema(env); } catch (e) { return fail(500, "yapilandirma", "Veritabanı hazırlanamadı."); }
    const u = await oturum(request, env);
    if (!u) return fail(401, "giris");
    kid = u.id;
    let pk = await aktifPaket(env, kid);
    if (!pk && b.code) {
      /* Erişim kodu denemesi hesap/kod-bagla ile AYNI D1 bütçesini paylaşır; kodBagla'dan ÖNCE denetlenir (b.check dahil bu yolu atlayamaz).
         Sınırlayıcı çalışmıyorsa 503: arızada kod tahminine izin verilmez. */
      const red = await kodDenemeSinir(env, request, kid); if (red) return red;
      const r = await kodBagla(env, kid, b.code); if (r.hata) return fail(r.durum || 400, r.hata); pk = r.paket; }
    if (!pk) return fail(402, "paket");
    plan = pk.plan; bitis = pk.bitis;
    if (b.check) return json(200, { ok: true, plan, bitis });
    lim = limitler(env, plan); sayac = await kullanimAl(env, kid);
    if (sayac.mesaj >= lim.mesaj) return fail(429, "kota", "", { "x-ake-mesaj": String(sayac.mesaj), "x-ake-guclu": String(sayac.guclu) });
  } else {
    const k = await kodCoz(env, b.code);
    if (k.hata) return fail(k.durum, k.hata);
    plan = k.plan; bitis = k.bitis;
    if (b.check) return json(200, { ok: true, plan, bitis });
  }
  const code = kid || String(b.code || "").trim().toUpperCase();

  /* AI istek sınırı (D1, atomik): hesap (veya DB yoksa kod) başına 5 dakikada 40 istek; tüm Worker örneklerinde ortak. */
  /* DB varken sınırlayıcı çalışmazsa (tablo yok / D1 hatası) ücretli istek REDDEDİLİR: bellek içi yedek örnek başınadır, AI maliyetini sınırsıza açardı. */
  const ah = await hizSinir(env, { kova: "ai", kimlik: code, adet: 40, ms: 5 * 60000, yedekIzin: !env.DB });
  if (ah.hata) return fail(503, "gecici", "Servis geçici olarak kullanılamıyor. Biraz sonra tekrar dene.", bekleBaslik(ah));
  if (!ah.izin) return fail(429, "rate_limited", "", bekleBaslik(ah));

  let msgs = Array.isArray(b.messages) ? b.messages : (typeof b.prompt === "string" ? [{ role: "user", content: b.prompt }] : []);
  msgs = msgs.slice(-20).map(m => ({ role: m && m.role === "assistant" ? "assistant" : "user", content: String((m && m.content) || "").slice(0, 16000) })).filter(m => m.content.trim());
  while (msgs.length && msgs[0].role !== "user") msgs.shift();
  const merged = [];
  for (const m of msgs) { const last = merged[merged.length - 1]; if (last && last.role === m.role) last.content += "\n\n" + m.content; else merged.push({ ...m }); }
  if (!merged.length || merged[merged.length - 1].role !== "user") return fail(400, "bos");
  if (merged.reduce((a, m) => a + m.content.length, 0) > 80000) return fail(413, "prompt_too_large");

  if (b.image != null && !imageMatches(b.image)) return fail(400, "image_rejected");

  // Model seçimi:
  //  solve   : soru çözümü. Gelişmiş hak varsa güçlü model, yoksa hızlı model yüksek düzeyde.
  //  complex : deneme yorumu, çalışma planı. Premium'da güçlü model.
  //  quick   : kısa işler. default: diğer her şey (hızlı model, yüksek düzey).
  // Hak ve bütçe istek GÖNDERİLMEDEN, tek komutta ayrılır (eşzamanlı istekler sınırı aşamaz); istek başarısızsa geri verilir (lib/ai-butce.js).
  // Veritabanı yoksa güçlü model kapalıdır: istemcinin "guclu" beyanına güvenilmez.
  const cikisSiniri = s => (s ? 12000 : b.json ? 10000 : 8000);
  let strong = false, hak = null, karmasik = null, butce = null, mesajlar = merged;
  const iade = async () => {
    if (butce) await butceKapat(env, butce, 0); if (karmasik) await karmasikIade(env, kid, karmasik); if (hak) await hakIade(env, kid, hak);
    butce = karmasik = hak = null;
  };
  if (kid) {
    try {
      hak = await hakAyir(env, kid, lim, b.tier === "solve");
      if (!hak) { const s = await kullanimAl(env, kid); return fail(429, "kota", "", { "x-ake-mesaj": String(s.mesaj), "x-ake-guclu": String(s.guclu) }); }
      if (b.tier === "complex" && plan === "premium") karmasik = await karmasikAyir(env, kid);
      if (hak.guclu || karmasik) {
        const kisa = gecmisKisalt(merged);
        butce = await butceAyir(env, kid, ustTutar(env, "guclu", kisa, !!b.image, cikisSiniri(true)), karmasik ? YUMUSAK : 1);
        if (butce) { strong = true; mesajlar = kisa; }
        else {   // güçlü modele yer yok: öğrenci cevapsız kalmaz, hızlı modelle sürer ve güçlü hakkı düşmez
          if (karmasik) { await karmasikIade(env, kid, karmasik); karmasik = null; }
          if (hak.guclu) { await hakIade(env, kid, hak, true); hak.guclu = false; hak.gucluSay--; }
        }
      }
      if (!butce) butce = await butceAyir(env, kid, ustTutar(env, "hizli", merged, !!b.image, cikisSiniri(false)));
      if (!butce) { await iade(); await olayYaz(env, { tur: "ai_butce", onem: "kritik", tekMs: 3600000, ayrinti: "AI isteği bütçe sınırı nedeniyle reddedildi" }); return fail(503, "overloaded", "AI öğretmen şu an kullanılamıyor. Mesaj hakkın düşmedi; daha sonra tekrar dene."); }
    } catch (e) { console.error("ai-butce", e); await iade().catch(() => { }); return fail(503, "gecici", "Servis geçici olarak kullanılamıyor. Mesaj hakkın düşmedi; biraz sonra tekrar dene."); }
  }
  const effort = b.tier === "quick" ? "low" : !strong ? "high" : b.tier === "solve" ? EFOR : "medium";
  if (b.image != null) {
    const son = mesajlar[mesajlar.length - 1];
    mesajlar = [...mesajlar.slice(0, -1), { role: "user", content: [{ type: "image", source: { type: "base64", media_type: b.image.media_type, data: b.image.data } }, { type: "text", text: son.content }] }];
  }
  const payload = { model: strong ? MODEL.guclu : MODEL.hizli, max_tokens: cikisSiniri(strong), messages: mesajlar, output_config: { effort }, stream: !b.json };
  const modelHdr = { "x-ake-model": strong ? "guclu" : "hizli" };

  let r;
  try {
    r = await fetch("https://api.anthropic.com/v1/messages", {
      method: "POST",
      headers: { "content-type": "application/json", "x-api-key": apiKey, "anthropic-version": "2023-06-01" },
      body: JSON.stringify(payload)
    });
  } catch (e) { await iade().catch(() => { }); return fail(502, "network"); }
  if (!r.ok) {
    await iade().catch(e => console.error("iade", e));
    const t = await r.text().catch(() => "");
    console.error("Anthropic", r.status, t.slice(0, 500));
    if (r.status === 429) return fail(429, "rate_limited");
    if (r.status === 529 || r.status >= 500) return fail(503, "overloaded");
    if (r.status === 401 || r.status === 403) return fail(500, "yapilandirma", "Anthropic anahtarı geçersiz ya da bakiye yetersiz.");
    if (r.status === 413) return fail(413, "prompt_too_large");
    return fail(502, "server");
  }

  if (hak) { modelHdr["x-ake-mesaj"] = String(hak.mesajSay); modelHdr["x-ake-guclu"] = String(hak.gucluSay); }
  const mod = strong ? "guclu" : "hizli";
  /* Gerçek kullanım biliniyorsa ayrılan pay gerçeğe iner; bilinmiyorsa (kullanım bilgisi yok, bağlantı koptu) üst sınır olarak kalır. */
  /* Erken uyarı: isteklerin yaklaşık yirmide birinde ayın oranına bakılır; %80'i geçtiyse yöneticiye günde bir kez haber verilir. */
  const erkenUyari = async () => { if (!kid || Math.random() >= 0.05) return; const o = await ayOrani(env).catch(() => 0); if (o >= YUMUSAK) await olayYaz(env, { tur: "ai_butce_80", onem: "kritik", tekMs: 86400000, ayrinti: `Aylık AI bütçesinin %${Math.round(o * 100)} kadarı kullanıldı` }); };
  const kapat = async (g, c) => { await erkenUyari(); if (butce && g > 0 && c > 0) { try { await butceKapat(env, butce, mikroTutar(env, mod, g, c)); } catch (e) { console.error("butce", e); } } await giderYaz(env, "ai", mod, g, c); };
  if (b.json) {
    const j = await r.json().catch(() => ({}));
    const text = (j.content || []).filter(c => c.type === "text").map(c => c.text).join("");
    const k = j.usage || {}; await kapat(k.input_tokens | 0, k.output_tokens | 0);
    return json(200, { text, truncated: j.stop_reason === "max_tokens", plan }, modelHdr);
  }
  /* akış biterken token kullanımını kaydet (içeriğe dokunmadan) */
  let gi = 0, co = 0, tail = "";
  const dec = new TextDecoder();
  const izle = new TransformStream({
    transform(chunk, ctl) {
      ctl.enqueue(chunk);
      try {
        tail += dec.decode(chunk, { stream: true });
        for (const m of tail.matchAll(/"input_tokens":\s*(\d+)/g)) gi = Math.max(gi, +m[1]);
        for (const m of tail.matchAll(/"output_tokens":\s*(\d+)/g)) co = Math.max(co, +m[1]);
        tail = tail.slice(-200);
      } catch (e) { }
    },
    async flush() { await kapat(gi, co); }
  });
  return new Response(r.body.pipeThrough(izle), { status: 200, headers: Object.assign({ "content-type": "text/event-stream; charset=utf-8", "cache-control": "no-store", "x-accel-buffering": "no" }, modelHdr) });
}
