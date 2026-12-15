// AKE Akademi · Konu Anlatımı API · ERİŞİM KURALI SUNUCUDA doğrulanır; ücretli tam metin yalnız burada (lib/konu-icerik) durur, hiçbir statik/herkese açık JSON'da yoktur.
//
// BAYRAKLAR (yalnız sunucu ortamı; sorgu/çerez/başlıkla açılamaz):
//   AKE_KONU=1          → yalnız durum='yayinda' konular görünür (bugün hiç yok: eğitmen onayı olmadan hiçbir konu yayinda olamaz — bkz. fabrika/konu/dogrula.mjs)
//   AKE_KONU_TASLAK=1   → taslak/incelemede konular da görünür, her yanıtta "TASLAK — eğitmen incelemesi bekliyor" etiketiyle (YALNIZ önizleme ortamı)
//   AKE_KONU_SATIN_ALMA=1 → yanıtlardaki satinAlmaAcik=true (istemci "satın al" düğmesini ancak o zaman gösterir; varsayılan KAPALI, "kodum var" her zaman açık)
//   İkisi de yoksa her uç 404 döner ve env.DB'ye HİÇ dokunulmaz.
//
// ERİŞİM (konu başına, sunucuda hesaplanır):
//   kisa  → herkese ücretsiz (oturum gerekmez). Tam metin, yoklama doğru cevapları, kontrol blokları kisa yanıtında YOKTUR.
//   tam   → oturum şart. Ücretsiz: dersin İLK tam anlatımı (görünür konular arasında en küçük sira). Atılım ('orta'), Premium ve deneme planı: tüm kütüphane.
//   kisisel (yanlışlara göre tekrar, ileri rehberlik) → yalnız Premium.
// Mevcut soru kuyruğu/onay akışına DOKUNMAZ: yalnız soru tablosundan SAYI okur (kimlik/gövde/cevap anahtarı dönmez).
import { json, oturum, aktifPaket, bearerIstek } from "./ortak.js";
import { ayniKaynak, UYGUN } from "./soru-api.js";
import { KONULAR, KATALOG } from "./konu-icerik/index.js";

const yanit = (status, obj) => json(status, obj, { "cache-control": "private, no-store" });
const hata = (status, error, message, ek) => yanit(status, { error, message: message || "", ...(ek || {}) });
export const bayrakAcik = env => !!env && String(env.AKE_KONU == null ? "" : env.AKE_KONU).trim() === "1";
export const taslakAcik = env => !!env && String(env.AKE_KONU_TASLAK == null ? "" : env.AKE_KONU_TASLAK).trim() === "1";
const satinAlmaAcik = env => !!env && String(env.AKE_KONU_SATIN_ALMA == null ? "" : env.AKE_KONU_SATIN_ALMA).trim() === "1";
export const ETIKET_TASLAK = "TASLAK — eğitmen incelemesi bekliyor";
const KONU_KIMLIK = /^(tyt|ayt|ydt)-[a-z0-9]+(-[a-z0-9]+)*$/;
const TAM_PAKETLER = new Set(["orta", "premium", "deneme"]);

const gorunur = (k, env) => k.durum === "yayinda" || taslakAcik(env);
const gorunenler = env => KONULAR.filter(k => gorunur(k, env));
/* Dersin ücretsiz tam anlatımı: görünür konular arasında en küçük sira (eşitlikte id). Kimlik sabit olduğundan ilerleme bozulmaz. */
const ilkTam = (ders, env) => gorunenler(env).filter(k => k.ders === ders).sort((a, b) => a.sira - b.sira || a.id.localeCompare(b.id))[0] || null;
export function erisim(k, paket, env) {
  const tam = !!(paket && TAM_PAKETLER.has(paket.plan));
  const ilk = ilkTam(k.ders, env);
  return { kisa: true, tam: tam || (ilk && ilk.id === k.id), kisisel: !!(paket && paket.plan === "premium"), ucretsizIlk: !!(ilk && ilk.id === k.id) };
}
const kilitBilgisi = env => ({ gerekli: "atilim", satinAlmaAcik: satinAlmaAcik(env), kodVar: true, mesaj: "Bu dersin ilk tam anlatımı ücretsizdir. Sonraki konular Atılım paketiyle açılır." });
const etiket = k => k.durum === "yayinda" ? null : ETIKET_TASLAK;
const kazanimNotu = k => k.kazanimDurumu === "dogrulandi" ? null : "Resmî kazanım eşlemesi bekliyor (2026 belgesi aktarılmadı; 2027 güncellemesi gerekebilir).";
const ozet = k => ({ id: k.id, sinav: k.sinav, ders: k.ders, konu: k.konu, altKonu: k.altKonu || "", sira: k.sira, durum: k.durum, etiket: etiket(k), kazanimNotu: kazanimNotu(k), surum: k.surum, guncelle2027: !!k.guncelle2027 });

/* ----- DTO'lar: sızıntı yürüyücüsü testi bu alanları denetler ----- */
const kisaDto = k => ({ ...ozet(k), kisa: { sureSn: k.kisa.sureSn, metin: k.kisa.metin, maddeler: k.kisa.maddeler } });
const tamDto = k => ({
  ...ozet(k),
  kisa: { sureSn: k.kisa.sureSn, metin: k.kisa.metin, maddeler: k.kisa.maddeler },
  tam: { bolumler: k.tam.bolumler, ornekler: k.tam.ornekler.map(o => ({ id: o.id, soru: o.soru, adimlar: o.adimlar.map(a => ({ metin: a.metin })), sonuc: o.sonuc })), yayginHatalar: k.tam.yayginHatalar },   // hesapRef/tarihRef (doğrulama bağları) istemciye gitmez
  yoklama: k.yoklama.map(y => ({ id: y.id, soru: y.soru, secenekler: y.secenekler })),   // dogru/aciklama YOK: yoklama sunucuda puanlanır
  ilgiliSoru: { ders: k.ilgiliSoru.ders, konular: k.ilgiliSoru.konular, adet: k.ilgiliSoru.adet },
  tekrarAdimi: k.tekrarAdimi,
  kaynaklar: k.kaynaklar.map(s => ({ tur: s.tur, ad: s.ad })),
  egitmenOnayli: !!(k.inceleme && k.inceleme.egitmen && k.inceleme.egitmen.onay)
});

/* ----- ilerleme tablosu (kendi küçük şeması; soru/hesap tablolarına dokunmaz) ----- */
const SEMA_SQL = ["CREATE TABLE IF NOT EXISTS konu_ilerleme (kid TEXT NOT NULL, konu TEXT NOT NULL, ilk_acilis INTEGER, skor INTEGER, toplam INTEGER, yanlis TEXT, bitis INTEGER, guncelleme INTEGER NOT NULL, PRIMARY KEY (kid, konu)) WITHOUT ROWID"];
const semaHazir = new WeakSet();
async function sema(env) { if (semaHazir.has(env.DB)) return; await env.DB.batch(SEMA_SQL.map(s => env.DB.prepare(s))); semaHazir.add(env.DB); }

async function istekGovde(request) {
  const t = await request.text(); if (t.length > 1024) return null;
  try { const j = t ? JSON.parse(t) : {}; return j && typeof j === "object" && !Array.isArray(j) ? j : null; } catch (e) { return null; }
}
async function paketOku(env, u) { try { return u ? await aktifPaket(env, u.id) : null; } catch (e) { return null; } }

async function katalog(env, u, paket) {
  const goz = gorunenler(env), dersler = {};
  for (const [d, b] of Object.entries(KATALOG)) dersler[d] = { ad: b.ad, sinav: b.sinav, adayKonu: b.aday, hazir: 0, konular: [], bos: "Bu ders için konu anlatımı henüz hazır değil." };
  for (const k of goz) { const d = dersler[k.ders]; d.hazir++; d.konular.push({ ...ozet(k), erisim: erisim(k, paket, env) }); }
  for (const d of Object.values(dersler)) { d.konular.sort((a, b) => a.sira - b.sira); if (d.hazir) d.bos = ""; }
  const sayac = { toplam: Object.values(KATALOG).reduce((a, b) => a + b.aday, 0), taslak: 0, incelemede: 0, egitmenOnayli: 0, yayinda: 0 };
  for (const k of KONULAR) { if (k.durum === "taslak") sayac.taslak++; else if (k.durum === "incelemede") sayac.incelemede++; else if (k.durum === "egitmen_onayli") sayac.egitmenOnayli++; else if (k.durum === "yayinda") sayac.yayinda++; }
  return { dersler, sayac, giris: !!u, plan: paket ? paket.plan : null, limit: paket && TAM_PAKETLER.has(paket.plan) ? null : kilitBilgisi(env) };
}

export async function konuApi(request, env, params) {
  const yol = (Array.isArray(params && params.yol) ? params.yol : String((params && params.yol) || "").split("/")).filter(Boolean);
  if (!(bayrakAcik(env) || taslakAcik(env))) return hata(404, "bulunamadi");           // bayrak kapalıyken DB'ye dokunulmaz
  const m = request.method;
  if (m !== "GET" && m !== "POST") return hata(405, "yontem");
  if (!bearerIstek(request) && !ayniKaynak(request)) return hata(403, "kaynak", "Bu istek bu siteden gelmedi.");   // CSRF yalnız çerez oturumu için (Bearer başlığı başka siteden eklenemez)
  if (!env.DB) return hata(503, "depo");
  const u = await oturum(request, env);
  const paket = await paketOku(env, u);

  if (yol.length === 1 && m === "GET" && yol[0] === "katalog") return yanit(200, await katalog(env, u, paket));
  if (yol.length === 1 && m === "GET" && yol[0] === "ilerleme") {
    if (!u) return hata(401, "giris_gerekli", "İlerlemeni görmek için giriş yap.");
    await sema(env);
    const { results } = await env.DB.prepare("SELECT konu, ilk_acilis, skor, toplam, bitis, guncelleme FROM konu_ilerleme WHERE kid = ? ORDER BY guncelleme DESC LIMIT 200").bind(u.id).all();
    const liste = (results || []).filter(r => { const k = KONULAR.find(x => x.id === r.konu); return k && gorunur(k, env); });
    const devam = liste.find(r => !r.bitis) || null;
    return yanit(200, { ilerleme: liste, devam: devam ? devam.konu : null });
  }
  if (yol.length !== 2 || !KONU_KIMLIK.test(yol[0])) return hata(404, "bulunamadi");
  const k = KONULAR.find(x => x.id === yol[0]);
  if (!k || !gorunur(k, env)) return hata(404, "bulunamadi", "Bu konu için anlatım henüz hazır değil.");
  const islem = yol[1], er = erisim(k, paket, env);

  if (m === "GET" && islem === "kisa") return yanit(200, { konu: kisaDto(k), erisim: { kisa: true, tam: er.tam && !!u, giris: !!u } });
  if (m === "GET" && islem === "tam") {
    if (!u) return hata(401, "giris_gerekli", "Tam anlatım için giriş yap.");
    if (!er.tam) return hata(402, "paket_gerekli", kilitBilgisi(env).mesaj, kilitBilgisi(env));
    await sema(env);
    const simdi = Date.now();
    await env.DB.prepare("INSERT INTO konu_ilerleme (kid, konu, ilk_acilis, guncelleme) VALUES (?, ?, ?, ?) ON CONFLICT (kid, konu) DO UPDATE SET guncelleme = excluded.guncelleme").bind(u.id, k.id, simdi, simdi).run();
    const o = await env.DB.prepare("SELECT skor, toplam, bitis FROM konu_ilerleme WHERE kid = ? AND konu = ?").bind(u.id, k.id).first();
    return yanit(200, { konu: tamDto(k), erisim: er, ilerleme: o || null });
  }
  if (m === "GET" && islem === "ilgili") {                  // yalnız SAYI; soru kimliği/gövdesi/cevap anahtarı dönmez; mevcut soru kuyruğuna dokunmaz
    if (!u) return hata(401, "giris_gerekli");
    let uygun = 0;
    try { const q = k.ilgiliSoru.konular.map(() => "?").join(","); const r = await env.DB.prepare(`SELECT COUNT(*) AS n FROM soru WHERE s = ? AND t IN (${q}) AND ${UYGUN}`).bind(k.ilgiliSoru.ders, ...k.ilgiliSoru.konular).first(); uygun = r ? r.n : 0; }
    catch (e) { if (!/no such (table|column)/i.test(String(e && e.message))) throw e; }
    return yanit(200, { ders: k.ilgiliSoru.ders, konular: k.ilgiliSoru.konular, adet: k.ilgiliSoru.adet, uygunSayi: uygun, soruCoz: { ders: k.ilgiliSoru.ders, konu: k.konu } });
  }
  if (m === "POST" && islem === "yoklama") {
    if (!u) return hata(401, "giris_gerekli");
    if (!er.tam) return hata(402, "paket_gerekli", kilitBilgisi(env).mesaj, kilitBilgisi(env));
    const b = await istekGovde(request), c = b && b.cevaplar;
    if (!Array.isArray(c) || c.length !== k.yoklama.length || !c.every(x => Number.isInteger(x) && x >= 0 && x < 5)) return hata(400, "gecersiz", "Cevaplar eksik ya da geçersiz.");
    const sonuc = k.yoklama.map((y, i) => ({ id: y.id, secilen: c[i], dogru: c[i] === y.dogru, dogruSecenek: y.dogru, aciklama: y.aciklama, bolumRef: y.bolumRef || null }));
    const skor = sonuc.filter(x => x.dogru).length, yanlis = sonuc.filter(x => !x.dogru).map(x => x.bolumRef).filter(Boolean);
    await sema(env);
    const simdi = Date.now();
    await env.DB.prepare("INSERT INTO konu_ilerleme (kid, konu, ilk_acilis, skor, toplam, yanlis, guncelleme) VALUES (?, ?, ?, ?, ?, ?, ?) ON CONFLICT (kid, konu) DO UPDATE SET skor = excluded.skor, toplam = excluded.toplam, yanlis = excluded.yanlis, guncelleme = excluded.guncelleme").bind(u.id, k.id, simdi, skor, sonuc.length, JSON.stringify(yanlis), simdi).run();
    return yanit(200, { skor, toplam: sonuc.length, sonuclar: sonuc, kisiselTekrar: er.kisisel ? { bolumler: yanlis } : { kilitli: true, gerekli: "premium", mesaj: "Yanlışlarına göre kişisel tekrar Premium ile açılır.", satinAlmaAcik: satinAlmaAcik(env), kodVar: true } });
  }
  if (m === "POST" && islem === "bitir") {
    if (!u) return hata(401, "giris_gerekli");
    if (!er.tam) return hata(402, "paket_gerekli", kilitBilgisi(env).mesaj, kilitBilgisi(env));
    await sema(env);
    const simdi = Date.now();
    await env.DB.prepare("INSERT INTO konu_ilerleme (kid, konu, ilk_acilis, bitis, guncelleme) VALUES (?, ?, ?, ?, ?) ON CONFLICT (kid, konu) DO UPDATE SET bitis = COALESCE(konu_ilerleme.bitis, excluded.bitis), guncelleme = excluded.guncelleme").bind(u.id, k.id, simdi, simdi, simdi).run();
    const sira = gorunenler(env).filter(x => x.ders === k.ders).sort((a, b) => a.sira - b.sira || a.id.localeCompare(b.id));
    const sonraki = sira[sira.findIndex(x => x.id === k.id) + 1] || null;
    let s = null;
    if (sonraki) { const e2 = erisim(sonraki, paket, env); s = { ...ozet(sonraki), erisim: e2, limit: e2.tam ? null : kilitBilgisi(env) }; }
    return yanit(200, { bitti: true, tekrarAdimi: k.tekrarAdimi, sonraki: s });
  }
  if (m === "GET" && islem === "kisisel") {                  // Premium: yanlışlara göre tekrar bölümleri
    if (!u) return hata(401, "giris_gerekli");
    if (!er.kisisel) return hata(402, "paket_gerekli", "Kişisel tekrar Premium ile açılır.", { gerekli: "premium", satinAlmaAcik: satinAlmaAcik(env), kodVar: true });
    await sema(env);
    const o = await env.DB.prepare("SELECT yanlis, skor, toplam FROM konu_ilerleme WHERE kid = ? AND konu = ?").bind(u.id, k.id).first();
    const ids = o && o.yanlis ? JSON.parse(o.yanlis) : [];
    return yanit(200, { skor: o ? o.skor : null, toplam: o ? o.toplam : null, bolumler: k.tam.bolumler.filter(b => ids.includes(b.id)), aralikGun: k.tekrarAdimi.aralikGun });
  }
  return hata(404, "bulunamadi");
}
