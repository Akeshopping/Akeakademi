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
import { json, oturum, aktifPaket, bearerIstek, yoneticiMi } from "./ortak.js";
import { ayniKaynak, UYGUN } from "./soru-api.js";
import { KONULAR, KATALOG } from "./konu-icerik/index.js";
import { UCRETSIZ_TAM_KONU } from "./konu-ucretsiz.js";
import { depoAcik, depoMeta, depoMetaTek, depoIcerik, DepoHata } from "./konu-depo.js";

const yanit = (status, obj) => json(status, obj, { "cache-control": "private, no-store" });
const hata = (status, error, message, ek) => yanit(status, { error, message: message || "", ...(ek || {}) });
export const bayrakAcik = env => !!env && String(env.AKE_KONU == null ? "" : env.AKE_KONU).trim() === "1";
export const taslakAcik = env => !!env && String(env.AKE_KONU_TASLAK == null ? "" : env.AKE_KONU_TASLAK).trim() === "1";
const satinAlmaAcik = env => !!env && String(env.AKE_KONU_SATIN_ALMA == null ? "" : env.AKE_KONU_SATIN_ALMA).trim() === "1";
export const ETIKET_TASLAK = "TASLAK — eğitmen incelemesi bekliyor";
const KONU_KIMLIK = /^(tyt|ayt|ydt)-[a-z0-9]+(-[a-z0-9]+)*$/;
const TAM_PAKETLER = new Set(["orta", "premium", "deneme"]);

/* Taslak/incelemedeki konu YALNIZ: AKE_KONU_TASLAK=1 VE oturumlu yönetici ya da AKE_KONU_ONIZLEYEN listesindeki e-posta. Sıradan ziyaretçi/öğrenci taslak görmez. */
const onizleyenMi = (env, u) => !!u && (yoneticiMi(env, u) || String(env.AKE_KONU_ONIZLEYEN || "").toLowerCase().split(/[,\s;]+/).filter(Boolean).includes(String(u.eposta || "").toLowerCase()));
const gorunur = (k, env, u) => k.durum === "yayinda" || (taslakAcik(env) && onizleyenMi(env, u));
const gorunenler = (env, u, L) => (L || KONULAR).filter(k => gorunur(k, env, u));
/* Ücretsiz tam konu: UCRETSIZ_TAM_KONU haritasındaki AÇIK kimlik (lib/konu-ucretsiz.js). Liste sırasına/sira alanına bağlı DEĞİL. */
export const ucretsizTamMi = k => UCRETSIZ_TAM_KONU[k.ders] === k.id;
export function erisim(k, paket) {
  const tam = !!(paket && TAM_PAKETLER.has(paket.plan));
  return { kisa: true, tam: tam || ucretsizTamMi(k), kisisel: !!(paket && paket.plan === "premium"), ucretsizTam: ucretsizTamMi(k) };
}
/* Öğrenciye gösterilen dört sınır: metinleri sunucu verir (web ve mobil aynı metni gösterir). Satın alma eylemi YALNIZ satinAlmaAcik iken. */
export function erisimKurallari(env, u, paket) {
  const plan = paket ? paket.plan : null, tam = TAM_PAKETLER.has(plan), prem = plan === "premium", al = satinAlmaAcik(env);
  const eylem = al ? { tur: "paketler", etiket: "Paketleri gör" } : { tur: "kod", etiket: "Erişim kodum var" };
  return [
    { kod: "ozet", baslik: "Ücretsiz özet", metin: "Her konunun 1 dakikalık özeti herkese açık; giriş gerekmez.", sende: true },
    { kod: "ilk-konu", baslik: "Her dersin bir tam konusu", metin: "Giriş yaptığında her dersin seçilmiş bir tam konusunu ücretsiz okuyabilirsin. Diğer konular için paket gerekir.", sende: !!u, eylem: u ? null : { tur: "giris", etiket: "Giriş yap" } },
    { kod: "atilim", baslik: "Atılım", metin: "Tüm konuların tam anlatımı, çözümlü örnekler ve kontrol soruları.", sende: tam, eylem: tam ? null : eylem, not: al ? null : "Satın alma henüz açılmadı; erişim kodun varsa girebilirsin." },
    { kod: "premium", baslik: "Premium", metin: "Atılım'a ek olarak, kontrol sorularındaki yanlışlarına göre kişisel tekrar.", sende: prem, eylem: prem ? null : eylem, not: al ? null : "Satın alma henüz açılmadı; erişim kodun varsa girebilirsin." }
  ];
}
const kilitBilgisi = env => ({ gerekli: "atilim", satinAlmaAcik: satinAlmaAcik(env), kodVar: true, mesaj: "Her dersin seçilmiş bir ücretsiz tam konusu vardır. Diğer konular Atılım paketiyle açılır." });
const etiket = k => k.durum === "yayinda" ? null : ETIKET_TASLAK;
const kazanimNotu = k => k.kazanimDurumu === "dogrulandi" ? null : "Resmî kazanım eşlemesi henüz eğitmen tarafından doğrulanmadı; kapsam resmî kaynakla karşılaştırılacak. Resmî kaynak güncellenirse içerik de güncellenebilir.";
const ozet = k => ({ id: k.id, sinav: k.sinav, ders: k.ders, konu: k.konu, altKonu: k.altKonu || "", sira: k.sira, durum: k.durum, etiket: etiket(k), kazanimNotu: kazanimNotu(k), surum: k.surum, guncelle2027: !!k.guncelle2027 });

/* ----- DTO'lar: sızıntı yürüyücüsü testi bu alanları denetler ----- */
const kisaDto = k => ({ ...ozet(k), kisa: { sureSn: k.kisa.sureSn, metin: k.kisa.metin, maddeler: k.kisa.maddeler } });
const tamDto = k => ({
  ...ozet(k),
  kisa: { sureSn: k.kisa.sureSn, metin: k.kisa.metin, maddeler: k.kisa.maddeler },
  tam: { bolumler: k.tam.bolumler, ornekler: k.tam.ornekler.map(o => ({ id: o.id, soru: o.soru, adimlar: o.adimlar.map(a => ({ metin: a.metin })), sonuc: o.sonuc })), yayginHatalar: k.tam.yayginHatalar },   // hesapRef/tarihRef (doğrulama bağları) istemciye gitmez
  yoklama: k.yoklama.map(y => ({ id: y.id, soru: y.soru, secenekler: y.secenekler })),   // dogru/aciklama YOK: yoklama sunucuda puanlanır
  ilgiliSoru: { ders: k.ilgiliSoru.ders, konular: k.ilgiliSoru.konular, adet: k.ilgiliSoru.adet, kimlikDurumu: k.ilgiliSoru.kimlikDurumu || null },
  tekrarAdimi: k.tekrarAdimi,
  kaynaklar: k.kaynaklar.map(s => ({ tur: s.tur, ad: s.ad })),
  onayli: !!(k.inceleme && k.inceleme.egitmen && k.inceleme.egitmen.onay)
});

/* ----- ilerleme tablosu (kendi küçük şeması; soru/hesap tablolarına dokunmaz) ----- */
/* Şema çalışma anında OLUŞTURULMAZ (0006 göçü migrations/taslak/0006_konu.sql, kontrollü uygulanır). GET uçları tablo yokken boş döner;
   yazan uçlar (ac/yoklama/bitir) tablo yoksa 503 hazir_degil verir. Hiçbir GET satır yazmaz. */
const TABLO_YOK = /no such table/i;
async function ilerlemeOku(env, sql, ...bag) { try { return await env.DB.prepare(sql).bind(...bag).first(); } catch (e) { if (TABLO_YOK.test(String(e && e.message))) return null; throw e; } }
async function tabloVar(env) { try { await env.DB.prepare("SELECT 1 FROM konu_ilerleme LIMIT 1").first(); return true; } catch (e) { if (TABLO_YOK.test(String(e && e.message))) return false; throw e; } }
const HAZIR_DEGIL = () => hata(503, "hazir_degil", "İlerleme kaydı henüz hazır değil. Biraz sonra tekrar dene.");

async function istekGovde(request) {
  const t = await request.text(); if (t.length > 1024) return null;
  try { const j = t ? JSON.parse(t) : {}; return j && typeof j === "object" && !Array.isArray(j) ? j : null; } catch (e) { return null; }
}
async function paketOku(env, u) { try { return u ? await aktifPaket(env, u.id) : null; } catch (e) { return null; } }

async function katalog(env, u, paket, L) {
  const goz = gorunenler(env, u, L), dersler = {};
  for (const [d, b] of Object.entries(KATALOG)) dersler[d] = { ad: b.ad, sinav: b.sinav, adayKonu: b.aday, hazir: 0, konular: [], bos: "Bu ders için konu anlatımı henüz hazır değil." };
  for (const k of goz) { const d = dersler[k.ders]; d.hazir++; d.konular.push({ ...ozet(k), erisim: erisim(k, paket) }); }
  for (const d of Object.values(dersler)) { d.konular.sort((a, b) => a.sira - b.sira); if (d.hazir) d.bos = ""; }
  const sayac = { toplam: Object.values(KATALOG).reduce((a, b) => a + b.aday, 0), taslak: 0, incelemede: 0, onayli: 0, yayinda: 0 };
  for (const k of L) { if (k.durum === "taslak") sayac.taslak++; else if (k.durum === "incelemede") sayac.incelemede++; else if (k.durum === "egitmen_onayli") sayac.onayli++; else if (k.durum === "yayinda") sayac.yayinda++; }
  return { dersler, sayac, giris: !!u, plan: paket ? paket.plan : null, limit: paket && TAM_PAKETLER.has(paket.plan) ? null : kilitBilgisi(env), erisimKurallari: erisimKurallari(env, u, paket) };
}

/* KAPALI BAŞARISIZLIK: depo modunda (AKE_KONU_DEPO=1) depo okunamaz/bozuksa 503 verilir; gömülü kopyaya SESSİZCE dönülmez.
   Günlüğe yalnız konu kimliği + sabit hata kodu yazılır (içerik, cevap, JSON ayrıştırma iletisi yazılmaz). */
export async function konuApi(request, env, params) {
  try { return await konuApiIc(request, env, params); }
  catch (e) {
    if (!(e instanceof DepoHata)) throw e;
    console.error(`[konu-depo] konu=${e.konu || "-"} kod=${e.kod}`);
    return e.kod === "tablo_yok" ? hata(503, "depo_hazir_degil", "Konu içerik deposu henüz hazır değil.") : hata(503, "icerik_dogrulanamadi", "Bu konunun içeriği şu an doğrulanamadı. Biraz sonra tekrar dene.");
  }
}
const KAMU_DURUM = new Set(["taslak", "incelemede"]);   // gömülü (public depo) kopya YALNIZ bu durumlarda sunulabilir; onaylı/yayında içerik depo modunda yalnız özel depodan gelir
async function konuApiIc(request, env, params) {
  const yol = (Array.isArray(params && params.yol) ? params.yol : String((params && params.yol) || "").split("/")).filter(Boolean);
  if (!(bayrakAcik(env) || taslakAcik(env))) return hata(404, "bulunamadi");           // bayrak kapalıyken DB'ye dokunulmaz
  const m = request.method;
  if (m !== "GET" && m !== "POST") return hata(405, "yontem");
  if (!bearerIstek(request) && !ayniKaynak(request)) return hata(403, "kaynak", "Bu istek bu siteden gelmedi.");   // CSRF yalnız çerez oturumu için (Bearer başlığı başka siteden eklenemez)
  if (!env.DB) return hata(503, "depo");
  const u = await oturum(request, env).catch(() => null);
  const paket = await paketOku(env, u);
  /* Konu kaynağı: depo kapalıyken gömülü liste; AKE_KONU_DEPO=1 iken özel depo ÜST VERİSİ + gömülü KAMU taslaklar. Tam metin burada OKUNMAZ (yukle() erişim kararından sonra). */
  const depoModu = depoAcik(env), GOMULU_KAMU = KONULAR.filter(x => KAMU_DURUM.has(x.durum));
  let Lbellek = null;
  const listeAl = async () => {
    if (Lbellek) return Lbellek;
    if (!depoModu) return (Lbellek = KONULAR);
    const d = await depoMeta(env), yasak = new Set([...d.liste.map(x => x.id), ...d.bozuk]);
    for (const id of d.bozuk) console.error(`[konu-depo] konu=${id} kod=surum_yok`);
    return (Lbellek = [...GOMULU_KAMU.filter(x => !yasak.has(x.id)), ...d.liste]);
  };
  const bul = async id => {
    if (!depoModu) return KONULAR.find(x => x.id === id) || null;
    const d = await depoMetaTek(env, id);
    if (d.bozuk) throw new DepoHata("surum_yok", id);
    return d.meta || GOMULU_KAMU.find(x => x.id === id) || null;
  };

  if (yol.length === 1 && m === "GET" && yol[0] === "katalog") return yanit(200, await katalog(env, u, paket, await listeAl()));
  if (yol.length === 1 && m === "GET" && yol[0] === "ilerleme") {
    if (!u) return hata(401, "giris_gerekli", "İlerlemeni görmek için giriş yap.");
    const L = await listeAl();
    let results = []; try { ({ results } = await env.DB.prepare("SELECT konu, ilk_acilis, skor, toplam, bitis, guncelleme FROM konu_ilerleme WHERE kid = ? ORDER BY guncelleme DESC LIMIT 200").bind(u.id).all()); } catch (e) { if (!TABLO_YOK.test(String(e && e.message))) throw e; }
    const liste = (results || []).filter(r => { const k = L.find(x => x.id === r.konu); return k && gorunur(k, env, u); });
    const devam = liste.find(r => !r.bitis) || null;
    return yanit(200, { ilerleme: liste, devam: devam ? devam.konu : null });
  }
  if (yol.length !== 2 || !KONU_KIMLIK.test(yol[0])) return hata(404, "bulunamadi");
  const km = await bul(yol[0]);
  if (!km || !gorunur(km, env, u)) return hata(404, "bulunamadi", "Bu konu için anlatım henüz hazır değil.");
  let k = km; const yukle = async () => { if (km.kaynak === "depo") k = await depoIcerik(env, km); return k; };   // tam içerik: YALNIZ erişim kararından sonra
  const islem = yol[1], er = erisim(k, paket);

  if (m === "GET" && islem === "kisa") { await yukle(); return yanit(200, { konu: kisaDto(k), erisim: { kisa: true, tam: er.tam && !!u, giris: !!u }, erisimKurallari: erisimKurallari(env, u, paket) }); }
  if (m === "GET" && islem === "tam") {
    if (!u) return hata(401, "giris_gerekli", "Tam anlatım için giriş yap.");
    if (!er.tam) return hata(402, "paket_gerekli", kilitBilgisi(env).mesaj, kilitBilgisi(env));
    await yukle();
    const o = await ilerlemeOku(env, "SELECT skor, toplam, bitis FROM konu_ilerleme WHERE kid = ? AND konu = ?", u.id, k.id);   // yalnız OKUMA; açılış kaydı POST <id>/ac ile
    return yanit(200, { konu: tamDto(k), erisim: er, ilerleme: o || null });
  }
  if (m === "POST" && islem === "ac") {                      // açık kullanıcı eylemi: tam anlatımı açtım (ilk açılış zamanı kaydı)
    if (!u) return hata(401, "giris_gerekli");
    if (!er.tam) return hata(402, "paket_gerekli", kilitBilgisi(env).mesaj, kilitBilgisi(env));
    if (!await tabloVar(env)) return HAZIR_DEGIL();
    const simdi = Date.now();
    await env.DB.prepare("INSERT INTO konu_ilerleme (kid, konu, ilk_acilis, guncelleme) VALUES (?, ?, ?, ?) ON CONFLICT (kid, konu) DO UPDATE SET guncelleme = excluded.guncelleme").bind(u.id, k.id, simdi, simdi).run();
    return yanit(200, { ok: true });
  }
  if (m === "GET" && islem === "ilgili") {                  // yalnız SAYI; soru kimliği/gövdesi/cevap anahtarı dönmez; mevcut soru kuyruğuna dokunmaz
    if (!u) return hata(401, "giris_gerekli");
    await yukle();
    /* Etiket/konu adı sayacı ilgili soru diye SUNULMAZ: yalnız konunun kazanımına göre İNCELENEN kimlikler sayılır; incelenmiş kimlik yoksa null. */
    const ki = k.ilgiliSoru.kimlikler || []; let uygun = null;
    if (ki.length) {
      uygun = 0;
      try { const q = ki.map(() => "?").join(","); const r = await env.DB.prepare(`SELECT COUNT(*) AS n FROM soru WHERE s = ? AND id IN (${q}) AND ${UYGUN}`).bind(k.ilgiliSoru.ders, ...ki).first(); uygun = r ? r.n : 0; }
      catch (e) { if (!/no such (table|column)/i.test(String(e && e.message))) throw e; }
    }
    return yanit(200, { ders: k.ilgiliSoru.ders, konular: k.ilgiliSoru.konular, uygunSayi: uygun, kimlikDurumu: k.ilgiliSoru.kimlikDurumu || null, etiket: uygun === null ? null : (k.ilgiliSoru.kimlikDurumu === "egitmen-onayli" ? "Bu konuya bağlı sorular" : "Önerilen sorular — eğitmen incelemesi bekliyor"), soruCoz: { ders: k.ilgiliSoru.ders, konu: k.konu } });
  }
  if (m === "POST" && islem === "yoklama") {
    if (!u) return hata(401, "giris_gerekli");
    if (!er.tam) return hata(402, "paket_gerekli", kilitBilgisi(env).mesaj, kilitBilgisi(env));
    await yukle();
    const b = await istekGovde(request), c = b && b.cevaplar;
    if (!Array.isArray(c) || c.length !== k.yoklama.length || !c.every(x => Number.isInteger(x) && x >= 0 && x < 5)) return hata(400, "gecersiz", "Cevaplar eksik ya da geçersiz.");
    const sonuc = k.yoklama.map((y, i) => ({ id: y.id, secilen: c[i], dogru: c[i] === y.dogru, dogruSecenek: y.dogru, aciklama: y.aciklama, bolumRef: y.bolumRef || null }));
    const skor = sonuc.filter(x => x.dogru).length, yanlis = sonuc.filter(x => !x.dogru).map(x => x.bolumRef).filter(Boolean);
    if (!await tabloVar(env)) return HAZIR_DEGIL();
    const simdi = Date.now();
    await env.DB.prepare("INSERT INTO konu_ilerleme (kid, konu, ilk_acilis, skor, toplam, yanlis, guncelleme) VALUES (?, ?, ?, ?, ?, ?, ?) ON CONFLICT (kid, konu) DO UPDATE SET skor = excluded.skor, toplam = excluded.toplam, yanlis = excluded.yanlis, guncelleme = excluded.guncelleme").bind(u.id, k.id, simdi, skor, sonuc.length, JSON.stringify(yanlis), simdi).run();
    return yanit(200, { skor, toplam: sonuc.length, sonuclar: sonuc, kisiselTekrar: er.kisisel ? { bolumler: yanlis } : { kilitli: true, gerekli: "premium", mesaj: "Yanlışlarına göre kişisel tekrar Premium ile açılır.", satinAlmaAcik: satinAlmaAcik(env), kodVar: true } });
  }
  if (m === "POST" && islem === "bitir") {
    if (!u) return hata(401, "giris_gerekli");
    if (!er.tam) return hata(402, "paket_gerekli", kilitBilgisi(env).mesaj, kilitBilgisi(env));
    if (!await tabloVar(env)) return HAZIR_DEGIL();
    const simdi = Date.now();
    await env.DB.prepare("INSERT INTO konu_ilerleme (kid, konu, ilk_acilis, bitis, guncelleme) VALUES (?, ?, ?, ?, ?) ON CONFLICT (kid, konu) DO UPDATE SET bitis = COALESCE(konu_ilerleme.bitis, excluded.bitis), guncelleme = excluded.guncelleme").bind(u.id, k.id, simdi, simdi, simdi).run();
    await yukle(); const L = await listeAl();
    const sira = gorunenler(env, u, L).filter(x => x.ders === k.ders).sort((a, b) => a.sira - b.sira || a.id.localeCompare(b.id));
    const sonraki = sira[sira.findIndex(x => x.id === k.id) + 1] || null;
    let s = null;
    if (sonraki) { const e2 = erisim(sonraki, paket); s = { ...ozet(sonraki), erisim: e2, limit: e2.tam ? null : kilitBilgisi(env) }; }
    return yanit(200, { bitti: true, tekrarAdimi: k.tekrarAdimi, sonraki: s });
  }
  if (m === "GET" && islem === "kisisel") {                  // Premium: yanlışlara göre tekrar bölümleri
    if (!u) return hata(401, "giris_gerekli");
    if (!er.kisisel) return hata(402, "paket_gerekli", "Kişisel tekrar Premium ile açılır.", { gerekli: "premium", satinAlmaAcik: satinAlmaAcik(env), kodVar: true });
    await yukle();
    const o = await ilerlemeOku(env, "SELECT yanlis, skor, toplam FROM konu_ilerleme WHERE kid = ? AND konu = ?", u.id, k.id);
    const ids = o && o.yanlis ? JSON.parse(o.yanlis) : [];
    return yanit(200, { skor: o ? o.skor : null, toplam: o ? o.toplam : null, bolumler: k.tam.bolumler.filter(b => ids.includes(b.id)), aralikGun: k.tekrarAdimi.aralikGun });
  }
  return hata(404, "bulunamadi");
}
