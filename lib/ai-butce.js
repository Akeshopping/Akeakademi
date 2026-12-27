// AKE Akademi · AI gider sınırı (SUNUCU tarafı; ücretli istekten ÖNCE, atomik ayırma)
//
// Dört sınır, hepsi istek Anthropic'e gitmeden uygulanır:
//   kullanıcı/ay : paket hakkı (lib/ortak.js limitler). Vaat edilen sayılar DEĞİŞMEZ: Atılım 200 mesaj / 20 gelişmiş çözüm, Premium 500 / 60.
//   model        : plan ve deneme yorumu (complex) Premium'da ayda en çok AKE_KARMASIK_PREMIUM (20) kez güçlü modelle çalışır; sonrası hızlı modelle sürer.
//   kullanıcı/gün: tek hesap günlük bütçenin en çok KISI_PAY'ını tutabilir.
//   toplam       : AKE_AI_GUNLUK_USD (10 $) ve AKE_AI_AYLIK_USD (100 $). 0 = AI kapalı. %80'inde complex hızlı modele iner; dolunca istek reddedilir, hak düşmez.
//
// Ayırma: isteğin ÜST SINIR tutarı (girdi baytı ≥ girdi tokenı, çıktı = max_tokens) önce düşülür, yanıttaki gerçek kullanım bilinince gerçeğe indirilir.
// Yanıt yarıda kesilirse gerçek tutar bilinmez: ayrılan pay olduğu gibi kalır (gider eksik sayılmaz).
// Birim: mikro dolar. 1 $ / milyon token = token başına 1 mikro dolar.
import { ayAnahtar, bugunIso } from "./ortak.js";

/* Liste fiyatı, $ / milyon token [girdi, çıktı]. Kaynak: platform.claude.com/docs/en/about-claude/pricing (27 Ara 2026'da okundu).
   hizli = claude-haiku-5-5 (100.000 token üstü istek 5 katı), guclu = claude-sonnet-5-5. AKE_MODEL_* değiştirilirse AKE_FIYAT_* da güncellenmelidir. */
export function fiyatlar(env) {
  const n = (v, d) => { const x = Number(v); return v != null && String(v).trim() !== "" && Number.isFinite(x) && x >= 0 ? x : d; };
  return { hizli: [n(env.AKE_FIYAT_HIZLI_GIRIS, 0.1), n(env.AKE_FIYAT_HIZLI_CIKIS, 0.5)], guclu: [n(env.AKE_FIYAT_GUCLU_GIRIS, 2), n(env.AKE_FIYAT_GUCLU_CIKIS, 10)] };
}
export function mikroTutar(env, tip, giris, cikis) {
  const f = fiyatlar(env)[tip], kat = tip === "hizli" && giris > 100000 ? 5 : 1;
  return Math.ceil(((giris || 0) * f[0] + (cikis || 0) * f[1]) * kat);
}
export function sinirlar(env) {
  const n = (v, d) => { const x = Number(v); return v != null && String(v).trim() !== "" && Number.isFinite(x) && x >= 0 ? x : d; };
  return { gunUsd: n(env.AKE_AI_GUNLUK_USD, 10), ayUsd: n(env.AKE_AI_AYLIK_USD, 100), karmasik: Math.floor(n(env.AKE_KARMASIK_PREMIUM, 20)) };
}
export const KISI_PAY = 0.25, YUMUSAK = 0.8, GORSEL_TOKEN = 5000, EK_TOKEN = 500, GUCLU_KARAKTER = 24000;

/* Bir isteğin olabilecek en yüksek tutarı. Bir token en az bir bayttır; bu yüzden bayt sayısı token sayısından küçük olamaz. */
export function ustTutar(env, tip, mesajlar, gorsel, enCokCikis) {
  const e = new TextEncoder(), bayt = mesajlar.reduce((a, m) => a + e.encode(m.content).length, 0);
  return mikroTutar(env, tip, bayt + (gorsel ? GORSEL_TOKEN : 0) + EK_TOKEN, enCokCikis);
}
/* Güçlü modele giden geçmiş: en eski mesajlar düşer, son soru hiç kesilmez, dizi kullanıcı mesajıyla başlar. */
export function gecmisKisalt(mesajlar, enCok = GUCLU_KARAKTER) {
  let i = mesajlar.length - 1, top = mesajlar[i].content.length;
  while (i > 0 && top + mesajlar[i - 1].content.length <= enCok) top += mesajlar[--i].content.length;
  while (i < mesajlar.length - 1 && mesajlar[i].role !== "user") i++;
  return mesajlar.slice(i);
}

/* ---------- kullanıcı hakkı: tek komutta denetle + artır ---------- */
export async function hakAyir(env, kid, lim, gucluIste) {
  const ay = ayAnahtar();
  await env.DB.prepare("INSERT OR IGNORE INTO kullanim (kid, ay, mesaj, guclu) VALUES (?, ?, 0, 0)").bind(kid, ay).run();
  const al = g => env.DB.prepare("UPDATE kullanim SET mesaj = mesaj + 1, guclu = guclu + ?1 WHERE kid = ?2 AND ay = ?3 AND mesaj < ?4 AND (?1 = 0 OR guclu < ?5) RETURNING mesaj, guclu").bind(g, kid, ay, lim.mesaj, lim.guclu).first();
  let r = gucluIste ? await al(1) : null, guclu = !!r;
  if (!r) r = await al(0);
  return r ? { ay, guclu, mesajSay: r.mesaj, gucluSay: r.guclu } : null;
}
export async function hakIade(env, kid, h, yalnizGuclu) {
  await env.DB.prepare("UPDATE kullanim SET mesaj = MAX(0, mesaj - ?), guclu = MAX(0, guclu - ?) WHERE kid = ? AND ay = ?").bind(yalnizGuclu ? 0 : 1, h.guclu ? 1 : 0, kid, h.ay).run();
}

/* ---------- sayaçlar: ai_sayac(anahtar, donem, deger) ----------
   Toplam satırları: ('butce', gün), ('butce', ay) · hesabın günlük payı: ('k:'+kid, gün) · hesabın aylık güçlü "complex" sayısı: ('x:'+kid, ay) */
const satir = (env, a, d) => env.DB.prepare("INSERT OR IGNORE INTO ai_sayac (anahtar, donem, deger) VALUES (?, ?, 0)").bind(a, d);
let sonTemizlik = "";
async function temizle(env) {
  const g = bugunIso(); if (sonTemizlik === g) return; sonTemizlik = g;
  await env.DB.prepare("DELETE FROM ai_sayac WHERE donem < ?").bind(ayAnahtar()).run().catch(() => { });
}
export async function karmasikAyir(env, kid) {
  const ay = ayAnahtar(), n = sinirlar(env).karmasik;
  const r = await env.DB.batch([satir(env, "x:" + kid, ay), env.DB.prepare("UPDATE ai_sayac SET deger = deger + 1 WHERE anahtar = ? AND donem = ? AND deger < ?").bind("x:" + kid, ay, n)]);
  return r[1].meta.changes > 0 ? ay : null;
}
export async function karmasikIade(env, kid, ay) { await env.DB.prepare("UPDATE ai_sayac SET deger = MAX(0, deger - 1) WHERE anahtar = ? AND donem = ?").bind("x:" + kid, ay).run(); }

/* Bütçeden ayır. oran < 1: yalnız sınırın o oranına kadar (yumuşak sınır). Üç satır tek işlemde artar; biri taşacaksa hiçbiri artmaz. */
export async function butceAyir(env, kid, mikro, oran = 1) {
  await temizle(env);
  const s = sinirlar(env), gun = bugunIso(), ay = ayAnahtar(), G = Math.floor(s.gunUsd * 1e6 * oran), A = Math.floor(s.ayUsd * 1e6 * oran), K = Math.floor(s.gunUsd * 1e6 * KISI_PAY), k = "k:" + kid;
  const r = await env.DB.batch([satir(env, "butce", gun), satir(env, "butce", ay), satir(env, k, gun),
    env.DB.prepare(`UPDATE ai_sayac SET deger = deger + ?1 WHERE ((anahtar = 'butce' AND donem IN (?2, ?3)) OR (anahtar = ?4 AND donem = ?2))
      AND (SELECT deger FROM ai_sayac WHERE anahtar = 'butce' AND donem = ?2) + ?1 <= ?5
      AND (SELECT deger FROM ai_sayac WHERE anahtar = 'butce' AND donem = ?3) + ?1 <= ?6
      AND (SELECT deger FROM ai_sayac WHERE anahtar = ?4 AND donem = ?2) + ?1 <= ?7`).bind(mikro, gun, ay, k, G, A, K)]);
  return r[3].meta.changes === 3 ? { mikro, gun, ay, k } : null;
}
/* Ayın harcanan oranı (0-1+). Uyarı için; karar vermez. */
export async function ayOrani(env) {
  const r = await env.DB.prepare("SELECT deger FROM ai_sayac WHERE anahtar = 'butce' AND donem = ?").bind(ayAnahtar()).first(), a = sinirlar(env).ayUsd * 1e6;
  return a > 0 ? ((r && r.deger) || 0) / a : 1;
}
/* Gerçek tutara indir (gercek = 0: iade). */
export async function butceKapat(env, b, gercek) {
  await env.DB.prepare("UPDATE ai_sayac SET deger = MAX(0, deger + ?1) WHERE (anahtar = 'butce' AND donem IN (?2, ?3)) OR (anahtar = ?4 AND donem = ?2)").bind(gercek - b.mikro, b.gun, b.ay, b.k).run();
}
