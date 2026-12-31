// AKE Net Kurtarma · SUNUCU kuralları (ücretli AI çağrısı YOKTUR; öğrenci başına soru üretimi YOKTUR).
//   GET  /api/soru/net-kurtarma         oturum sonrası en çok zorlanılan konu + nedeni (herkes); paket yetkisine göre ek alanlar
//   POST /api/soru/net-kurtarma-neden   isteğe bağlı yanlış nedeni (Atılım ve Premium)
//   POST /api/soru/net-kurtarma-adim    "Bugün 15 dakikalık adım" başlatır: çözülmemiş FARKLI banka soruları (Atılım ve Premium)
// Kaynak: yalnız bu hesabın kendi soru oturumları (soru_oturum / soru_oturum_soru). İstemci sayaç, durum ya da "kazanılan net" uyduramaz.
// Paket yetkisi SUNUCUDA denetlenir; arayüzde gizlemek yetmez. Yetkisiz alanlar yanıta HİÇ konmaz.
import { BILDIRILEN } from "./soru-rapor.js";
import { aktifPaket } from "./ortak.js";
import { UYGUN } from "./soru-api.js";   // döngüsel import: yalnız çalışma anında (fonksiyon içinde) okunur
import { analizHesapla, cevapSatirlari, tzGecerli, yerelGun, MIN_KONU_CEVAP, MIN_KONU_FARKLI, MIN_HAVUZ } from "./premium.js";

export const NEDENLER = {
  bilmiyorum: "Konuyu bilmiyorum",
  islem: "İşlem hatası",
  dikkat: "Dikkat",
  sure: "Süre yetmedi"
};
export const ADIM_ADET = 8;           // yaklaşık 15 dakikalık kısa adım
export const MIN_YENI_FARKLI = 3;     // durum değişimini söylemek için gereken en az YENİ farklı soru

const GUN = 86400000;
const OTURUM_ID = /^[0-9a-f]{48}$/;
const SEMA = [
  "CREATE TABLE IF NOT EXISTS net_kurtarma_neden (kid TEXT NOT NULL, oturum TEXT NOT NULL, ders TEXT NOT NULL, konu TEXT NOT NULL, neden TEXT NOT NULL, tarih INTEGER NOT NULL, PRIMARY KEY (kid, oturum, ders, konu))",
  "CREATE TABLE IF NOT EXISTS net_kurtarma_gorev (id TEXT PRIMARY KEY, kid TEXT NOT NULL, ders TEXT NOT NULL, konu TEXT NOT NULL, gun TEXT NOT NULL, baslangic INTEGER NOT NULL, onceki_cevap INTEGER NOT NULL, onceki_dogru INTEGER NOT NULL, onceki_farkli INTEGER NOT NULL)",
  "CREATE INDEX IF NOT EXISTS net_kurtarma_gorev_kid ON net_kurtarma_gorev (kid, baslangic)"
];
const yanit = (json, status, obj) => json(status, obj, { "cache-control": "private, no-store" });
const hata = (json, status, error, message) => yanit(json, status, { error, message });
const cevapli = r => r.dogru === 0 || r.dogru === 1;
const yuzdeOf = (d, t) => (t > 0 ? Math.round((d * 100) / t) : 0);
const gunFarki = (a, b) => Math.round((Date.parse(a) - Date.parse(b)) / GUN);

/* ---------- saf fonksiyonlar ---------- */
/* Konu durumu: zayıf = en az 4 cevap, en az 3 farklı soru, %70'in altı (Premium analizindeki kuralın aynısı). */
export function konuDurumu({ cevap, farkli, yuzde }) {
  if (cevap < MIN_KONU_CEVAP || farkli < MIN_KONU_FARKLI) return "veri_az";
  return yuzde < 70 ? "zayif" : "iyi";
}
export function konuToplami(satirlar, ders, konu, oncesi) {
  const ids = new Set(); let cevap = 0, dogru = 0;
  for (const r of satirlar) {
    if (!cevapli(r) || r.ders !== ders || r.konu !== konu) continue;
    if (oncesi !== undefined && !(r.zaman && r.zaman < oncesi)) continue;
    cevap++; if (r.dogru === 1) dogru++; ids.add(r.id);
  }
  return { cevap, dogru, farkli: ids.size, yuzde: yuzdeOf(dogru, cevap), ids };
}

/* Bir oturumda en çok zorlanılan konu: en çok yanlış; eşitlikte düşük doğru yüzdesi, sonra ad. Yanlış yoksa null (uydurma öneri yok). */
export function oturumZorKonu(satirlar, oturum) {
  const m = new Map(); let toplam = 0, yanlis = 0;
  for (const r of satirlar) {
    if (r.oturum !== oturum || !cevapli(r)) continue;
    toplam++; if (r.dogru === 0) yanlis++;
    const k = r.ders + "|" + r.konu; let v = m.get(k); if (!v) { v = { ders: r.ders, konu: r.konu, cozulen: 0, yanlis: 0 }; m.set(k, v); }
    v.cozulen++; if (r.dogru === 0) v.yanlis++;
  }
  const liste = [...m.values()].filter(v => v.yanlis > 0).map(v => ({ ...v, yuzde: yuzdeOf(v.cozulen - v.yanlis, v.cozulen) }))
    .sort((a, b) => b.yanlis - a.yanlis || a.yuzde - b.yuzde || (a.ders + a.konu).localeCompare(b.ders + b.konu));
  return { toplam, yanlis, konu: liste[0] || null };
}

/* Öneri nedeni: yalnız gerçek sayılar. Veri azsa bunu açıkça söyler. */
export function nedenMetni(oz, genel) {
  const p = [`Bu oturumda ${oz.cozulen} sorudan ${oz.yanlis} yanlışın var (%${oz.yuzde} doğru).`];
  const d = konuDurumu(genel);
  if (d === "zayif") p.push(`Son 60 günde bu konuda ${genel.cevap} cevabın %${genel.yuzde} doğru.`);
  else if (d === "veri_az") p.push(`Bu konuda son 60 günde yalnız ${genel.cevap} cevabın (${genel.farkli} farklı soru) var; öneri kesin değildir.`);
  else p.push(`Son 60 günde bu konuda %${genel.yuzde} doğrusun; bu oturumdaki yanlışlar tek seferlik olabilir.`);
  return p.join(" ");
}

/* Görev sonrası: gerçek cevaplardan. Başlangıçtan önce çözülmüş soru tekrar sayılır, YENİ FARKLI sayısına girmez; aynı soru bir kez sayılır. */
export function gorevSonucu(gorev, satirlar) {
  const once = new Set(), sonra = new Map(); let dogru = 0, yanlis = 0;
  for (const r of satirlar) {
    if (!cevapli(r) || r.ders !== gorev.ders || r.konu !== gorev.konu || !r.zaman) continue;
    if (r.zaman <= gorev.baslangic) once.add(r.id);   // aynı milisaniyedeki cevap adımdan ÖNCE sayılır (adım kaydı, ondan sonra gelen ilk cevaptan önce yazılır)
    else { const e = sonra.get(r.id) || { n: 0, d: 0 }; e.n++; if (r.dogru === 1) e.d++; sonra.set(r.id, e); if (r.dogru === 1) dogru++; else yanlis++; }
  }
  const yeni = [...sonra.keys()].filter(id => !once.has(id)).length, tekrar = sonra.size - yeni;
  const simdi = konuToplami(satirlar, gorev.ders, gorev.konu);
  const onceki = { cevap: gorev.onceki_cevap, farkli: gorev.onceki_farkli, yuzde: yuzdeOf(gorev.onceki_dogru, gorev.onceki_cevap) };
  const od = konuDurumu(onceki), sd = konuDurumu(simdi);
  let mesaj;
  if (!sonra.size) mesaj = "Henüz bu konuda yeni cevap yok.";
  else if (yeni < MIN_YENI_FARKLI) mesaj = `Henüz ${yeni} yeni farklı soru çözdün; konu durumunun değişip değişmediğini söylemek için en az ${MIN_YENI_FARKLI} yeni farklı soru gerekir.`;
  else if (od === sd) mesaj = `Konu durumu aynı kaldı (${DURUM_AD[sd]}).`;
  else mesaj = `Konu durumu değişti: ${DURUM_AD[od]} → ${DURUM_AD[sd]}.`;
  return { yeniFarkli: yeni, tekrarCozulen: tekrar, dogru, yanlis, oncekiDurum: od, simdikiDurum: sd, oncekiYuzde: onceki.yuzde, simdikiYuzde: simdi.yuzde, degisti: yeni >= MIN_YENI_FARKLI && od !== sd, mesaj };
}
const DURUM_AD = { zayif: "zayıf", iyi: "iyi", veri_az: "veri az" };

/* Haftalık "ne değişti?" (Premium): bu hafta / önceki hafta, yalnız yeterli veri olan konularda yorum. */
export function haftalikOzet(analiz) {
  const K = analiz.konular || [];
  const topla = a => K.reduce((t, k) => ({ d: t.d + k[a].dogru, y: t.y + k[a].yanlis }), { d: 0, y: 0 });
  const bu = topla("buHafta"), once = topla("oncekiHafta");
  const iyi = K.filter(k => k.degisim !== null && k.degisim >= 10).sort((a, b) => b.degisim - a.degisim).slice(0, 3);
  const kotu = K.filter(k => k.degisim !== null && k.degisim <= -10).sort((a, b) => a.degisim - b.degisim).slice(0, 3);
  const yeterli = bu.d + bu.y > 0 && once.d + once.y > 0;
  return {
    yeterli,
    buHafta: { cevap: bu.d + bu.y, yuzde: yuzdeOf(bu.d, bu.d + bu.y) },
    oncekiHafta: { cevap: once.d + once.y, yuzde: yuzdeOf(once.d, once.d + once.y) },
    iyilesen: iyi.map(k => ({ ders: k.ders, konu: k.konu, degisim: k.degisim })),
    kotulesen: kotu.map(k => ({ ders: k.ders, konu: k.konu, degisim: k.degisim })),
    mesaj: yeterli ? (iyi.length || kotu.length ? "Yalnız iki haftada da en az 3 cevabı olan konular yorumlanır." : "Konularda belirgin (±%10) bir değişim yok.") : "İki hafta için de cevap olmadığından karşılaştırma yapılamıyor."
  };
}

/* ---------- veri ---------- */
const seviye = p => (!p ? 0 : p.plan === "premium" ? 2 : 1);   // 0 ücretsiz, 1 Atılım, 2 Premium
async function sema(env) { for (const s of SEMA) await env.DB.prepare(s).run(); }
async function yeniHavuz(env, kid, ders, konu) {
  /* bu öğrencinin bildirdiği sorular havuza SAYILMAZ (ona gösterilmezler); çözülmemiş = bildirilmemiş ve hiç puanlanmamış */
  const bildirilen = `id NOT IN (${BILDIRILEN})`;
  const t = await env.DB.prepare(`SELECT COUNT(*) AS n FROM soru WHERE ${UYGUN} AND s = ? AND t = ? AND ${bildirilen}`).bind(ders, konu, kid).first();
  const y = await env.DB.prepare(`SELECT COUNT(*) AS n FROM soru WHERE ${UYGUN} AND s = ? AND t = ? AND ${bildirilen} AND id NOT IN (SELECT q.soru_id FROM soru_oturum_soru q JOIN soru_oturum o ON o.id = q.oturum WHERE o.kid = ? AND q.dogru IS NOT NULL)`).bind(ders, konu, kid, kid).first();
  return { toplam: (t && t.n) || 0, cozulmemis: (y && y.n) || 0 };
}
function adimBilgisi(h) {
  if (h.cozulmemis >= MIN_HAVUZ) return { durum: "hazir", adet: Math.min(ADIM_ADET, h.cozulmemis), cozulmemis: h.cozulmemis, toplam: h.toplam, mesaj: `Bu konuda çözmediğin ${h.cozulmemis} farklı soru var; ${Math.min(ADIM_ADET, h.cozulmemis)} tanesiyle yaklaşık 15 dakikalık bir adım yapabilirsin.` };
  if (h.toplam > 0) return { durum: "az_yeni", adet: 0, cozulmemis: h.cozulmemis, toplam: h.toplam, mesaj: `Bu konuda çözmediğin yalnızca ${h.cozulmemis} soru kaldı (bankada ${h.toplam} soru var). Aynı soruları tekrar çözmek farklı soru ilerlemesi sayılmaz; yanlış defterinden tekrar yapabilirsin.` };
  return { durum: "yok", adet: 0, cozulmemis: 0, toplam: 0, mesaj: "Bu konuda bankada henüz uygun soru yok." };
}

/* ---------- uçlar ---------- */
export async function netKurtarmaUc(env, u, ad, request, json, govde) {
  const kid = u.id, paket = await aktifPaket(env, kid), sv = seviye(paket);
  if (ad !== "net-kurtarma" && sv < 1) return hata(json, 403, "paket_gerekli", "Bu özellik Atılım ve Premium paketlerine dahildir.");
  await sema(env);
  const simdi = Date.now();

  if (ad === "net-kurtarma-neden") {
    const b = govde || {};
    for (const k of Object.keys(b)) if (!["oturum", "ders", "konu", "neden"].includes(k)) return hata(json, 400, "bilinmeyen_alan", "Geçersiz istek.");
    if (typeof b.oturum !== "string" || !OTURUM_ID.test(b.oturum)) return hata(json, 400, "oturum", "oturum geçersiz.");
    if (typeof b.ders !== "string" || typeof b.konu !== "string" || !b.ders || !b.konu || b.konu.length > 120) return hata(json, 400, "konu", "ders ve konu gerekli.");
    if (typeof b.neden !== "string" || !Object.prototype.hasOwnProperty.call(NEDENLER, b.neden)) return hata(json, 400, "neden", "neden geçersiz.");
    const var1 = await env.DB.prepare("SELECT 1 AS v FROM soru_oturum o JOIN soru_oturum_soru q ON q.oturum = o.id JOIN soru s ON s.id = q.soru_id WHERE o.id = ? AND o.kid = ? AND s.s = ? AND s.t = ? AND q.dogru = 0 LIMIT 1").bind(b.oturum, kid, b.ders, b.konu).first();
    if (!var1) return hata(json, 404, "yok", "Bu oturumda bu konuda yanlış cevabın bulunamadı.");
    await env.DB.prepare("INSERT INTO net_kurtarma_neden (kid, oturum, ders, konu, neden, tarih) VALUES (?, ?, ?, ?, ?, ?) ON CONFLICT(kid, oturum, ders, konu) DO UPDATE SET neden = excluded.neden, tarih = excluded.tarih").bind(kid, b.oturum, b.ders, b.konu, b.neden, simdi).run();
    return yanit(json, 200, { neden: b.neden, etiket: NEDENLER[b.neden] });
  }

  const url = new URL(request.url), tz = tzGecerli(url.searchParams.get("tz"));

  if (ad === "net-kurtarma-adim") {
    const b = govde || {};
    for (const k of Object.keys(b)) if (!["ders", "konu"].includes(k)) return hata(json, 400, "bilinmeyen_alan", "Geçersiz istek.");
    if (typeof b.ders !== "string" || typeof b.konu !== "string" || !b.ders || !b.konu || b.konu.length > 120) return hata(json, 400, "konu", "ders ve konu gerekli.");
    const h = adimBilgisi(await yeniHavuz(env, kid, b.ders, b.konu));
    if (h.durum !== "hazir") return yanit(json, 409, { error: "yeni_soru_az", message: h.mesaj, adim: h });
    const satirlar = await cevapSatirlari(env, kid, simdi), t = konuToplami(satirlar, b.ders, b.konu);
    const id = "g" + simdi.toString(36) + Math.floor(Math.random() * 1e9).toString(36);
    await env.DB.prepare("INSERT INTO net_kurtarma_gorev (id, kid, ders, konu, gun, baslangic, onceki_cevap, onceki_dogru, onceki_farkli) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)").bind(id, kid, b.ders, b.konu, yerelGun(simdi, tz), simdi, t.cevap, t.dogru, t.farkli).run();
    return yanit(json, 200, { gorev: id, oturumIstegi: { mod: "practice", adet: h.adet, ders: b.ders, konu: b.konu, yeni: true }, adim: h });
  }

  /* GET net-kurtarma */
  const satirlar = await cevapSatirlari(env, kid, simdi), analiz = analizHesapla(satirlar, simdi, tz);
  const oturumId = url.searchParams.get("oturum");
  const out = { paket: ["ucretsiz", "atilim", "premium"][sv], bugun: analiz.bugun, veri: { cevap: analiz.cevap, farkliSoru: analiz.farkliSoru }, oneri: null };
  let hedef = null;   // { ders, konu }
  if (oturumId) {
    if (!OTURUM_ID.test(oturumId)) return hata(json, 400, "oturum", "oturum geçersiz.");
    const o = await env.DB.prepare("SELECT id FROM soru_oturum WHERE id = ? AND kid = ?").bind(oturumId, kid).first();
    if (!o) return hata(json, 404, "yok", "Oturum bulunamadı.");
    const oz = oturumZorKonu(satirlar, oturumId);
    out.oturum = { id: oturumId, cevap: oz.toplam, yanlis: oz.yanlis };
    if (oz.konu) {
      const genel = konuToplami(satirlar, oz.konu.ders, oz.konu.konu);
      out.oneri = { ders: oz.konu.ders, konu: oz.konu.konu, yanlis: oz.konu.yanlis, cozulen: oz.konu.cozulen, yuzde: oz.konu.yuzde, neden: nedenMetni(oz.konu, genel), durum: konuDurumu(genel) };
      hedef = oz.konu;
    } else out.mesaj = oz.toplam ? "Bu oturumda yanlışın yok; zorlanılan konu önerilmedi." : "Bu oturumda puanlanmış cevap yok.";
  } else if (analiz.zayifKonular[0]) {
    const z = analiz.zayifKonular[0];
    out.oneri = { ders: z.ders, konu: z.konu, yanlis: z.yanlis, cozulen: z.cozulen, yuzde: z.yuzde, neden: z.neden, durum: "zayif" };
    hedef = z;
  } else out.mesaj = `Öneri için yeterli veri yok: bir konuda en az ${MIN_KONU_CEVAP} cevap, ${MIN_KONU_FARKLI} farklı soru ve %70 altı başarı gerekir.`;

  if (sv >= 1) {
    const at = { nedenSecenekleri: Object.entries(NEDENLER).map(([kod, etiket]) => ({ kod, etiket })), neden: null, adim: null, gorev: null, tekrarSirasi: [] };
    if (hedef && oturumId) {
      const r = await env.DB.prepare("SELECT neden FROM net_kurtarma_neden WHERE kid = ? AND oturum = ? AND ders = ? AND konu = ?").bind(kid, oturumId, hedef.ders, hedef.konu).first();
      at.neden = r ? { kod: r.neden, etiket: NEDENLER[r.neden] } : null;
    }
    if (hedef) at.adim = adimBilgisi(await yeniHavuz(env, kid, hedef.ders, hedef.konu));
    const { results } = await env.DB.prepare("SELECT id, ders, konu, gun, baslangic, onceki_cevap, onceki_dogru, onceki_farkli FROM net_kurtarma_gorev WHERE kid = ? ORDER BY baslangic DESC LIMIT 30").bind(kid).all();
    const gorevler = results || [];
    if (gorevler[0]) at.gorev = { id: gorevler[0].id, ders: gorevler[0].ders, konu: gorevler[0].konu, gun: gorevler[0].gun, sonuc: gorevSonucu(gorevler[0], satirlar) };
    /* tekrar sırası: son 14 günde adım yapılan konular; 1., 3., 7. günde kısa kontrol zamanı gelmiş olanlar önce */
    const gorulen = new Set();
    for (const g of gorevler) {
      const fark = gunFarki(analiz.bugun, g.gun), k = g.ders + "|" + g.konu;
      if (fark < 1 || fark > 14 || gorulen.has(k)) continue; gorulen.add(k);
      const t = konuToplami(satirlar, g.ders, g.konu), vadeGeldi = [1, 3, 7].some(x => fark >= x && fark < x + 2);
      at.tekrarSirasi.push({ ders: g.ders, konu: g.konu, gunFarki: fark, vadeGeldi, durum: konuDurumu(t), yuzde: t.yuzde, oneri: vadeGeldi ? "Kısa kontrol: 5 yeni soru; yeni soru yoksa yanlış defterinden tekrar (farklı soru sayılmaz)." : "Henüz sırası gelmedi." });
    }
    at.tekrarSirasi.sort((a, b) => Number(b.vadeGeldi) - Number(a.vadeGeldi) || a.yuzde - b.yuzde).splice(3);
    out.atilim = at;
  }
  if (sv >= 2) {
    out.premium = {
      oncelik: analiz.zayifKonular.map(k => ({ ders: k.ders, konu: k.konu, yuzde: k.yuzde, cozulen: k.cozulen, tekrarYanlis: k.tekrarYanlis || 0, neden: k.neden })),
      denemeKarsilastirma: analiz.denemeDegisim, denemeler: analiz.denemeler.slice(0, 2).map(d => ({ tarih: d.tarih, net: d.net })),
      haftalik: haftalikOzet(analiz), rotaIcin: { yeterli: analiz.yeterli }
    };
  }
  return yanit(json, 200, out);
}
