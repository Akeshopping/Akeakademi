// AKE Akademi · korumalı soru bankası · sunucu taraflı soru oturumu çekirdeği (PR 2/6, "karanlık API")
//
// ÖNCELİK SIRASI (değişmez): bayrak → (yöntem/yol) → aynı-origin → oturum → şema → iş.
//   AKE_SORU_V2 ortam değişkeni "1" değilse 404 döner; bu noktaya kadar env.DB'ye HİÇ dokunulmaz (soruKanonikSema/ALTER/CREATE yok).
//   Bayrak yalnız sunucu ortamından okunur (sorgu, çerez, başlık, localStorage ile açılamaz).
//
// KOTA + OTURUM ATOMİKLİĞİ: tek bir env.DB.batch() çağrısı. Cloudflare D1 belgesi: "Batched statements are SQL transactions ...
//   each statement in the list will execute and commit, sequentially, non-concurrently"; bir ifade hata verirse tüm dizi geri alınır.
//   D1 batch'te JS sonucuna göre dallanma yoktur; bu yüzden tüm karar SQL şartlarındadır (INSERT..SELECT..WHERE, UPDATE..WHERE EXISTS):
//     S1 sayaç satırını (yoksa) sıfırla oluştur            (yalnız ücretsiz)
//     S2 oturumu 'hazirlaniyor' olarak ekle — ŞARTLAR: (kid,istek) yok, açık oturum < 3, sayaç + hak <= limit (ücretsiz)
//     S3 soruları json_each ile ekle — ŞART: oturum satırı var ve her soru hâlâ uygun
//     S4 sayacı artır   — ŞART: bu batch'te eklenen oturum satırı var ve sayaç + hak <= limit      (yalnız ücretsiz)
//     S5 doğrula+etkinleştir: soru sayısı tamam (ve ücretsizde changes()=1, yani S4 sayacı gerçekten artırdı) ise 'acik', değilse durum=NULL → NOT NULL ihlali →
//        TÜM BATCH GERİ ALINIR (kota da). Yani "kota düştü, oturum yok" ya da "oturum var, kota düşmedi" durumu kalıcı olamaz.
//   S2'nin şartları sağlanmazsa S3-S5 hiçbir şey yapmaz (sessiz no-op); çağıran nedeni okuyup (429/402/idempotent) yanıtlar.
//   'hazirlaniyor' durumu yalnız bu işlemin içinde vardır; commit'ten sonra hiçbir satır bu durumda kalmaz.
import { BEKLEYEN_DEGIL } from "./bekleyen-soru.js";
import { ortakYanit } from "./onbellek.js";
import { karisabilir } from "./sik-sira.js";
import { json, oturum, rastgele, aktifPaket, bearerIstek } from "./ortak.js";
import { kotaRezervasyonKonumu, kotaDurum } from "./kota.js";
import { soruKanonikSema, rkUret } from "./soru-kanonik.js";
import { DENEME_TUR_AD, DENEME_UZUNLUK_EK, MAKS_BOLUM_SATIRI, odakTuru, ilerlemeOturum, denemeOturum, bekleyenOturumlar, bekleyenOturumSayisi, bekleyenDenemeler, bekleyenDenemeSayisi } from "./ilerleme.js";
import { rozetIsle } from "./rozet.js";
import { premiumUc } from "./premium.js";
import { netKurtarmaUc } from "./net-kurtarma.js";
import { raporUc, RAPOR_SEMA } from "./soru-rapor.js";
import { canliKilit, dogruYaz } from "./canli-soru.js";
import { defterKimlikleri } from "./yanlis-defteri.js";
import { konuAdi } from "./konu-adi.js";

export const SINIR = { practice: 50, exam: 120 };                       // tek istekte en çok soru (kazıma/payload sınırı; ürün kotası DEĞİL)
export const SURE_MS = { practice: 24 * 3600e3, exam: 6 * 3600e3 };     // sunucu tarafı oturum ömrü
export const MAKS_ACIK = 3;                                             // kullanıcı başına eşzamanlı açık oturum (teknik koruma)
export const DERSLER = ["turkce", "tarih", "cografya", "felsefe", "din", "mat", "geo", "fizik", "kimya", "biyoloji", "amat", "afizik", "akimya", "abiyoloji", "edebiyat", "tarih2", "cografya2", "psikoloji", "sosyoloji", "mantik", "ingilizce"];
const SECIM_EN_COK = 30;                                                // tekrar / haric listesinde en çok kimlik
const KOTA_TURU = { practice: "soru", exam: "deneme" };

/* Uygun soru: bugünkü canlı havuz. 'onayli' = yönetimden onaylanan, 'banka' = depodaki 1.327 sorunun içe aktarılmış hâli. 'banka' eğitmen onayı DEĞİLDİR ve öyle gösterilmez;
   eğitmen onayı kuralı ayrı adaydadır (#142). Bu metin partial indekslerin WHERE'i ile BİREBİR aynıdır (planlayıcı yalnız o zaman kullanır). */
export const UYGUN = "durum IN ('banka','onayli') AND kopya_of IS NULL AND govde IS NOT NULL AND a IS NOT NULL AND x IS NOT NULL";
/* Kimlikle arama: + işareti SQLite'a "durum" indeksini değil birincil anahtarı kullandırır (yoksa 120 soru için bütün havuz okunur). */
/* Yeni seçim ve sayımlarda: UYGUN + eğitmen kararı bekleyenler hariç. Açık oturum, yanlış defteri ve web çalışma kaydı UYGUN ile çalışmaya devam eder. */
export const secilir = () => `${UYGUN} AND ${BEKLEYEN_DEGIL}`;
export const uygunKimlikle = () => UYGUN.replace("durum IN", "+durum IN");
export const SEMA_SQL = [
  "CREATE TABLE IF NOT EXISTS soru_oturum (id TEXT PRIMARY KEY, kid TEXT NOT NULL, mod TEXT NOT NULL, durum TEXT NOT NULL, olusturma INTEGER NOT NULL, sona_erme INTEGER NOT NULL, bitis INTEGER, adet INTEGER NOT NULL, kota_tur TEXT, kota_verilen INTEGER NOT NULL DEFAULT 0, istek TEXT NOT NULL, filtre TEXT, UNIQUE (kid, istek))",
  "CREATE INDEX IF NOT EXISTS soru_oturum_kid ON soru_oturum (kid, durum, sona_erme)",
  /* hesap ilerlemesine işlenmiş cevaplar: (kid, oturum, soru) başına BİR kez; tekrar çağrı çift saymaz */
  "CREATE TABLE IF NOT EXISTS ilerleme_olay (kid TEXT NOT NULL, oturum TEXT NOT NULL, soru_id TEXT NOT NULL, zaman INTEGER NOT NULL, PRIMARY KEY (kid, oturum, soru_id)) WITHOUT ROWID",
  "CREATE TABLE IF NOT EXISTS soru_oturum_soru (oturum TEXT NOT NULL, sira INTEGER NOT NULL, soru_id TEXT NOT NULL, secim INTEGER, cevap_zamani INTEGER, dogru INTEGER, PRIMARY KEY (oturum, sira), UNIQUE (oturum, soru_id))",
  `CREATE INDEX IF NOT EXISTS soru_sec_rk ON soru (rk) WHERE ${UYGUN}`,
  `CREATE INDEX IF NOT EXISTS soru_sec_s_rk ON soru (s, rk) WHERE ${UYGUN}`,
  `CREATE INDEX IF NOT EXISTS soru_sec_st_rk ON soru (s, t, rk) WHERE ${UYGUN}`,
  /* web denemesi bitti işareti: bitene kadar cevap anahtarı verilmez, şık değiştirilebilir; bittikten sonra kilitlenir */
  "CREATE TABLE IF NOT EXISTS web_bitis (oturum TEXT PRIMARY KEY, zaman INTEGER NOT NULL)",
  RAPOR_SEMA,   // soru_rapor (öğrenci bildirimleri; yalnız kayıt)
];

/* ---------- yardımcılar ---------- */
const yanit = (status, obj) => json(status, obj, { "cache-control": "private, no-store" });
const hata = (status, error, message) => yanit(status, { error, message: message || "" });

const GUVENLI_YONTEM = new Set(["GET", "HEAD", "OPTIONS"]);
/* Yönetim API'sindeki aynı-origin mantığı: Origin varsa birebir aynı; yoksa Sec-Fetch-Site: same-origin ya da aynı origin'li Referer; hiçbiri yoksa red. */
export function ayniKaynak(request) {
  if (GUVENLI_YONTEM.has(request.method)) return true;
  const beklenen = new URL(request.url).origin, o = request.headers.get("origin");
  if (o !== null) return o === beklenen;
  if (request.headers.get("sec-fetch-site") === "same-origin") return true;
  const ref = request.headers.get("referer");
  if (ref) { try { return new URL(ref).origin === beklenen; } catch (e) { return false; } }
  return false;
}
export const bayrakAcik = env => !!env && String(env.AKE_SORU_V2 == null ? "" : env.AKE_SORU_V2).trim() === "1";

const semaHazir = new WeakSet();   // D1 bağlantısı başına bir kez (isolate ömrü); hata olursa işaretlenmez
async function sema(env) {
  if (semaHazir.has(env.DB)) return;
  await soruKanonikSema(env.DB);
  await env.DB.batch(SEMA_SQL.map(s => env.DB.prepare(s)));
  semaHazir.add(env.DB);
}

async function govdeOku(request) {
  const t = await request.text();
  if (t.length > 4096) return { e: "buyuk" };
  try { const j = JSON.parse(t); return j && typeof j === "object" && !Array.isArray(j) ? { j } : { e: "json" }; } catch (e) { return { e: "json" }; }
}
const tamsayi = v => typeof v === "number" && Number.isInteger(v);
const OTURUM_ID = /^[0-9a-f]{48}$/;

/* Karışık test: öğrencinin alanına göre ders başına soru (site index.html mixParts ile AYNI; tests/karisik-test-oturumu.test.mjs karşılaştırır). TYT: alan seçilmemiş. */
export const KARISIK = {
  SAY: [["turkce", 4], ["mat", 4], ["geo", 2], ["fizik", 2], ["kimya", 2], ["biyoloji", 2], ["amat", 4]],
  EA: [["turkce", 5], ["mat", 4], ["amat", 3], ["edebiyat", 4], ["tarih2", 2], ["cografya2", 2]],
  SOZ: [["turkce", 5], ["edebiyat", 5], ["tarih", 2], ["tarih2", 3], ["cografya2", 2], ["felsefe", 1], ["psikoloji", 1], ["sosyoloji", 1]],
  DIL: [["ingilizce", 14], ["turkce", 4], ["mat", 2]],
  TYT: [["turkce", 6], ["mat", 6], ["tarih", 2], ["cografya", 2], ["fizik", 2], ["biyoloji", 2]]
};
const karistir = l => { const r = crypto.getRandomValues(new Uint32Array(l.length)); return l.map((x, i) => [r[i], x]).sort((a, b) => a[0] - b[0]).map(x => x[1]); };

/* ---------- /oturum isteği doğrulama (yalnız bilinen alanlar; "idler" vb. reddedilir) ---------- */
export function dogrulaOturumIstegi(b) {
  const izinli = new Set(["istek", "mod", "adet", "ders", "konu", "zorluk", "ara", "bolumler", "tur", "uzunluk", "yeni", "sure", "tekrar", "haric", "karisik"]);
  for (const k of Object.keys(b)) if (!izinli.has(k)) return { e: "bilinmeyen_alan" };
  if (typeof b.istek !== "string" || !/^[A-Za-z0-9_-]{16,100}$/.test(b.istek)) return { e: "istek", m: "istek 16-100 karakter (harf, rakam, _ ve -) olmalı." };
  if (b.mod !== "practice" && b.mod !== "exam") return { e: "mod", m: "mod practice ya da exam olmalı." };
  const ust = SINIR[b.mod];
  if (!tamsayi(b.adet) || b.adet < 1 || b.adet > ust) return { e: "adet", m: `adet 1..${ust} arasında tamsayı olmalı.` };
  const f = { adet: b.adet };
  let sure;   // deneme süresi (dk): yalnız exam; 0 = süresiz. Oturumla birlikte sunucuda saklanır (migrations/0004), idempotent istek filtresini DEĞİŞTİRMEZ
  if (b.sure !== undefined && b.sure !== null) {
    if (b.mod !== "exam") return { e: "sure", m: "sure yalnız exam modunda verilir." };
    if (!tamsayi(b.sure) || b.sure < 0 || b.sure > 360) return { e: "sure", m: "sure 0..360 dakika arasında tamsayı olmalı." };
    sure = b.sure;
  }
  if (b.ders !== undefined && b.ders !== null) { if (typeof b.ders !== "string" || !DERSLER.includes(b.ders)) return { e: "ders", m: "ders geçersiz." }; f.ders = b.ders; }
  if (b.konu !== undefined && b.konu !== null) { if (typeof b.konu !== "string" || !b.konu.trim() || b.konu.length > 120) return { e: "konu", m: "konu 1-120 karakter olmalı." }; f.konu = b.konu; }
  if (b.ara !== undefined && b.ara !== null) {   // metin arama: soru metni/paragraf/seçenekler içinde geçen kelime; 2-60 karakter, joker karakter etkisizleştirilir
    if (typeof b.ara !== "string") return { e: "ara", m: "ara metin olmalı." };
    const t = b.ara.trim().replace(/\s+/g, " ");
    if (t.length < 2 || t.length > 60) return { e: "ara", m: "ara 2-60 karakter olmalı." };
    f.ara = t;
  }
  if (b.zorluk !== undefined && b.zorluk !== null) {
    const a = [].concat(b.zorluk);
    if (!a.length || a.length > 3 || a.some(z => !tamsayi(z) || z < 1 || z > 3)) return { e: "zorluk", m: "zorluk 1, 2 ya da 3 olmalı." };
    f.zorluk = [...new Set(a)].sort();
  }
  if (b.yeni !== undefined && b.yeni !== null) {   // Net Kurtarma adımı: bu hesabın daha önce ÇÖZMEDİĞİ farklı sorular (yalnız pratik; paket yetkisi oturumOlustur'da)
    if (b.yeni !== true) return { e: "yeni", m: "yeni yalnız true olabilir." };
    if (b.mod !== "practice" || b.bolumler !== undefined && b.bolumler !== null) return { e: "yeni", m: "yeni yalnız pratik modunda, bölümsüz kullanılır." };
    f.yeni = true;
  }
  const idListesi = v => Array.isArray(v) && v.length >= 1 && v.length <= SECIM_EN_COK && v.every(x => typeof x === "string" && x.length > 0 && x.length <= 100) && new Set(v).size === v.length;
  if (b.tekrar !== undefined && b.tekrar !== null) {   // yanlışları yeniden çöz: yalnız hesabın KENDİ yanlış defterindeki sorular (oturumOlustur süzer); normal hak ve cevap kuralları geçerli
    if (b.mod !== "practice" || ["ders", "konu", "zorluk", "ara", "bolumler", "yeni", "haric"].some(k => b[k] !== undefined && b[k] !== null)) return { e: "tekrar", m: "tekrar yalnız pratik modunda, tek başına kullanılır." };
    if (!idListesi(b.tekrar)) return { e: "tekrar", m: `tekrar 1..${SECIM_EN_COK} farklı soru kimliği olmalı.` };
    const adet = Math.min(b.adet, b.tekrar.length);
    return { b: { istek: b.istek, mod: b.mod, adet, tekrar: b.tekrar }, filtre: JSON.stringify([adet, null, null, null, null, "tekrar", b.tekrar]) };
  }
  if (b.karisik !== undefined && b.karisik !== null) {   // karışık test: dersleri sunucu seçer; hak kuralı öbür pratik testlerle aynı
    if (b.mod !== "practice" || ["ders", "konu", "zorluk", "ara", "bolumler", "tur", "uzunluk", "yeni", "haric"].some(k => b[k] !== undefined && b[k] !== null)) return { e: "karisik", m: "karisik yalnız pratik modunda, tek başına kullanılır." };
    if (typeof b.karisik !== "string" || !Object.prototype.hasOwnProperty.call(KARISIK, b.karisik)) return { e: "karisik", m: "karisik SAY, EA, SOZ, DIL ya da TYT olmalı." };
    return { b: { istek: b.istek, mod: b.mod, adet: b.adet, karisik: b.karisik }, filtre: JSON.stringify([f.adet, null, null, null, null, "karisik", b.karisik]) };
  }
  if (b.haric !== undefined && b.haric !== null) {   // benzer soru: aynı konudan, verilen sorular DIŞINDA
    if (b.mod !== "practice" || !f.ders || !f.konu) return { e: "haric", m: "haric yalnız pratik modunda, ders ve konu ile kullanılır." };
    if (!idListesi(b.haric)) return { e: "haric", m: `haric 1..${SECIM_EN_COK} farklı soru kimliği olmalı.` };
    f.haric = b.haric;
  }
  const bolumVar = b.bolumler !== undefined && b.bolumler !== null;
  if (!bolumVar && (b.tur !== undefined || b.uzunluk !== undefined)) return { e: "tur", m: "tur ve uzunluk yalnız bolumler ile verilir." };
  if (bolumVar) {   // bölümlü deneme: yalnız exam; tek-ders filtreleriyle birlikte verilemez; ders başına bir satır; toplam adet ile birebir
    if (b.mod !== "exam") return { e: "bolumler", m: "bolumler yalnız exam modunda kullanılır." };
    if (f.ders || f.konu || f.zorluk || f.ara) return { e: "bolumler", m: "bolumler ders/konu/zorluk/ara ile birlikte verilemez." };
    if (!Array.isArray(b.bolumler) || !b.bolumler.length || b.bolumler.length > MAKS_BOLUM_SATIRI) return { e: "bolumler", m: `bolumler 1..${MAKS_BOLUM_SATIRI} satır olmalı.` };
    const gorulen = new Set(), liste = []; let top = 0;
    for (const r of b.bolumler) {
      if (!r || typeof r !== "object" || Array.isArray(r) || Object.keys(r).some(k => k !== "bolum" && k !== "ders" && k !== "adet")) return { e: "bolumler", m: "bolum satırı {bolum, ders, adet} olmalı." };
      const ad = typeof r.bolum === "string" ? r.bolum.trim() : "";
      if (!ad || ad.length > 40) return { e: "bolumler", m: "bolum adı 1-40 karakter olmalı." };
      if (typeof r.ders !== "string" || !DERSLER.includes(r.ders)) return { e: "bolumler", m: "bolum dersi geçersiz." };
      if (gorulen.has(r.ders)) return { e: "bolumler", m: "aynı ders bir kez verilebilir." };
      if (!tamsayi(r.adet) || r.adet < 1 || r.adet > SINIR.exam) return { e: "bolumler", m: "bolum adedi geçersiz." };
      gorulen.add(r.ders); top += r.adet; liste.push([ad, r.ders, r.adet]);
    }
    if (top !== b.adet) return { e: "bolumler", m: "bolum adetlerinin toplamı adet ile aynı olmalı." };
    let tur = null, uzunluk = null;
    if (b.tur !== undefined && b.tur !== null) { if (typeof b.tur !== "string" || !Object.prototype.hasOwnProperty.call(DENEME_TUR_AD, b.tur)) return { e: "tur", m: "tur geçersiz." }; tur = b.tur; }
    if (b.uzunluk !== undefined && b.uzunluk !== null) { if (typeof b.uzunluk !== "string" || !Object.prototype.hasOwnProperty.call(DENEME_UZUNLUK_EK, b.uzunluk)) return { e: "uzunluk", m: "uzunluk geçersiz." }; uzunluk = b.uzunluk; }
    return { b: { istek: b.istek, mod: b.mod, adet: b.adet, bolumler: liste, tur, uzunluk, sure }, filtre: JSON.stringify([f.adet, null, null, null, null, liste, tur, uzunluk]) };
  }
  return { b: { istek: b.istek, mod: b.mod, adet: b.adet, ders: f.ders, konu: f.konu, zorluk: f.zorluk, ara: f.ara, yeni: f.yeni, haric: f.haric, sure }, filtre: JSON.stringify([f.adet, f.ders || null, f.konu || null, f.zorluk || null, f.ara || null, ...(f.yeni || f.haric ? [f.yeni ? "yeni" : null] : []), ...(f.haric ? [f.haric] : [])]) };
}

/* Konunun soru kayıtlarındaki bütün yazımları ("Paragraf" → "Paragraf · yapı", …). Hiçbiri yoksa istenen ad olduğu gibi kalır (sonuç boş olur). */
async function konuYazimlari(env, ders, konu) {
  const { results } = await env.DB.prepare(`SELECT DISTINCT s, t FROM soru WHERE ${secilir()}${ders ? " AND s = ?" : ""}`).bind(...(ders ? [ders] : [])).all();
  const l = [...new Set((results || []).filter(r => konuAdi(r.s, r.t) === konuAdi(r.s, konu)).map(r => r.t))];
  return l.length ? l : [konu];
}
/* ---------- soru seçimi: rk + sınırlı LIMIT (SQL rastgele sıralama yok, banka JS'ye çekilmez, a/x okunmaz) ---------- */
export async function soruSec(env, f, n) {
  const kosul = [], bag = [];
  if (f.ders) { kosul.push("s = ?"); bag.push(f.ders); }
  if (f.konu) { kosul.push("t IN (SELECT value FROM json_each(?))"); bag.push(JSON.stringify(await konuYazimlari(env, f.ders, f.konu))); }
  if (f.zorluk) { kosul.push(`d IN (${f.zorluk.map(() => "?").join(",")})`); bag.push(...f.zorluk); }
  if (f.kid) { kosul.push("id NOT IN (SELECT soru_id FROM soru_rapor WHERE kid = ?)"); bag.push(f.kid); }   // bildirdiğin soru sana tekrar gösterilmez (herkesten silinmez)
  if (f.haric) { kosul.push("id NOT IN (SELECT value FROM json_each(?))"); bag.push(JSON.stringify(f.haric)); }
  if (f.yeni && f.kid) { kosul.push("id NOT IN (SELECT q.soru_id FROM soru_oturum_soru q JOIN soru_oturum o ON o.id = q.oturum WHERE o.kid = ? AND q.dogru IS NOT NULL)"); bag.push(f.kid); }
  if (f.ara) {   // SQLite LOWER/LIKE yalnız ASCII büyük-küçük harfi eşler: hem küçük harfli hem yazıldığı gibi aranır (Türkçe "Ç/İ" için yazıldığı gibi eşleşme yedektir)
    const kac = x => x.replace(/[\\%_]/g, c => "\\" + c);
    kosul.push("(LOWER(govde) LIKE ? ESCAPE '\\' OR govde LIKE ? ESCAPE '\\')"); bag.push("%" + kac(f.ara.toLocaleLowerCase("tr")) + "%", "%" + kac(f.ara) + "%");
  }
  const ek = kosul.length ? " AND " + kosul.join(" AND ") : "";
  /* rastgele yerden başlar, yetmezse başa döner: tek sorguda (iki ayrı sorgu, 8 dersli karışık testte istek başına 50 D1 sorgusu sınırına dayanıyordu) */
  const r = rkUret(), parca = (k) => `SELECT id, s, t, d, govde FROM (SELECT id, s, t, d, govde FROM soru WHERE ${secilir()} AND rk ${k} ?${ek} ORDER BY rk LIMIT ?)`;
  const { results } = await env.DB.prepare(`${parca(">=")} UNION ALL ${parca("<")} LIMIT ?`).bind(r, ...bag, n, r, ...bag, n, n).all();
  return results || [];
}
/* Karışık testin bir dersi (site buildSet, unsolvedFirst): önce bu hesabın hiç çözmediği sorular, yetmezse en uzun süredir görmediği (eğitmen kararı bekleyen soru yeni teste girmez: secilir); stok azsa başka dersle doldurulmaz. */
async function karisikDersSec(env, kid, ders, n) {
  const yeni = await soruSec(env, { ders, kid, yeni: true }, n);
  if (yeni.length >= n) return yeni;
  const { results } = await env.DB.prepare(`SELECT id, s, t, d, govde FROM soru JOIN (SELECT q.soru_id AS cozulen, MAX(q.cevap_zamani) AS son FROM soru_oturum_soru q JOIN soru_oturum o ON o.id = q.oturum WHERE o.kid = ? AND q.dogru IS NOT NULL GROUP BY q.soru_id) ON cozulen = id
    WHERE ${secilir()} AND s = ? AND id NOT IN (SELECT soru_id FROM soru_rapor WHERE kid = ?) ORDER BY son LIMIT ?`).bind(kid, ders, kid, n - yeni.length).all();
  return yeni.concat(results || []);
}
/* yanlışları yeniden çöz: istenen sırayla, yalnız hesabın kendi defterinde olan, hâlâ öğrenciye sunulabilen ve bildirilmemiş sorular. Eğitmen kararı bekleyen soru burada ELENMEZ (UYGUN): defterdeki soru çalışmaya devam eder. */
async function tekrarSec(env, kid, ids, n) {
  const defter = await defterKimlikleri(env, kid), istenen = ids.filter(id => defter.has(id));
  if (!istenen.length) return [];
  const { results } = await env.DB.prepare(`SELECT id, s, t, d, govde FROM soru WHERE ${UYGUN} AND id IN (SELECT value FROM json_each(?)) AND id NOT IN (SELECT soru_id FROM soru_rapor WHERE kid = ?)`).bind(JSON.stringify(istenen), kid).all();
  const m = new Map((results || []).map(r => [r.id, r]));
  return istenen.map(id => m.get(id)).filter(Boolean).slice(0, n);
}
/* satır → istemciye giden soru (yalnız id,s,t,d,p?,q,o); bozuk gövde null döner */
export function soruCikti(row) {
  let g; try { g = JSON.parse(row.govde); } catch (e) { return null; }
  if (!g || typeof g.q !== "string" || !Array.isArray(g.o) || g.o.length !== 5) return null;
  const o = { id: row.id, s: row.s, t: konuAdi(row.s, row.t), d: row.d };
  if (typeof g.p === "string" && g.p) o.p = g.p;
  o.q = g.q; o.o = g.o.map(String);
  return o;
}

/* ---------- oturum okuma ---------- */
const oturumBulIstek = (env, kid, istek) => env.DB.prepare("SELECT id, mod, durum, olusturma, sona_erme, adet, filtre, kota_tur, kota_verilen FROM soru_oturum WHERE kid = ? AND istek = ?").bind(kid, istek).first();
const oturumBulKendi = (env, kid, id) => env.DB.prepare("SELECT id, mod, durum, olusturma, sona_erme, adet, kota_tur, kota_verilen FROM soru_oturum WHERE id = ? AND kid = ? AND (filtre IS NULL OR filtre NOT IN ('web', 'web:deneme'))").bind(id, kid).first();   // web çalışma kayıtları mobil oturum uçlarından (cevap/bitir/devam) HİÇ erişilemez: deneme anahtarı yalnız web-bitir ile açılır
async function oturumSorulari(env, id) {
  const { results } = await env.DB.prepare("SELECT s.id, s.s, s.t, s.d, s.govde FROM soru_oturum_soru q JOIN soru s ON s.id = q.soru_id WHERE q.oturum = ? ORDER BY q.sira").bind(id).all();
  return (results || []).map(soruCikti).filter(Boolean);
}
async function kotaOzeti(env, kid, tur) {
  const k = await kotaRezervasyonKonumu(env, kid, tur);
  return { tur, limit: k.limit, kalan: Math.max(0, k.limit - k.kullanilan) };
}
/* Deneme süresi (dk) sunucuda: sütun (migrations/0004) yoksa HİÇBİR şey bozulmaz — yazılmaz, okunmaz (null). Kod ile migration sırası serbesttir. */
async function sureOku(env, id) {
  try { const r = await env.DB.prepare("SELECT sure_dk FROM soru_oturum WHERE id = ?").bind(id).first(); return r && r.sure_dk != null ? r.sure_dk : null; }
  catch (e) { return null; }
}
async function sureYaz(env, id, kid, sure) {
  if (sure === undefined || sure === null) return;
  try { await env.DB.prepare("UPDATE soru_oturum SET sure_dk = ? WHERE id = ? AND kid = ? AND mod = 'exam' AND sure_dk IS NULL").bind(sure, id, kid).run(); }
  catch (e) { /* sütun yok: süre saklanmaz, oturum etkilenmez */ }
}
/* Şıkları karışabilen sorulara "ks: 1" işareti (lib/sik-sira.js). Çözüm yalnız burada okunur, yanıta girmez. Hesaplanamazsa işaret konmaz: soru özgün sırada gösterilir. */
async function ksEkle(env, sorular) {
  if (!sorular.length) return sorular;
  try {
    const { results } = await env.DB.prepare("SELECT id, x FROM soru WHERE id IN (SELECT value FROM json_each(?))").bind(JSON.stringify(sorular.map(q => q.id))).all(), m = new Map((results || []).map(r => [r.id, r.x]));
    for (const q of sorular) if (karisabilir({ ...q, x: m.get(q.id) })) q.ks = 1;
  } catch (e) { }
  return sorular;
}
async function oturumYaniti(env, kid, o, sorular, paketli, durum, ek) {
  await ksEkle(env, sorular);
  const y = { oturum: o.id, mod: o.mod, adet: o.adet, sonaErme: o.sona_erme, sorular, ...(ek || {}) };
  if (o.mod === "exam") { const sd = await sureOku(env, o.id); if (sd != null) y.sure = sd; }
  y.kota = paketli ? { sinirsiz: true } : await kotaOzeti(env, kid, KOTA_TURU[o.mod]);
  return yanit(durum || 200, y);
}
/* oturumun şu an cevap kabul edip etmediği: null = açık; değilse hata yanıtı. Süresi dolmuş açık oturum tembel olarak iptal edilir. */
async function durumHatasi(env, o, simdi) {
  if (o.durum === "bitti") return hata(409, "oturum_bitti", "Bu oturum bitti.");
  if (o.durum === "iptal") return hata(410, "sure_doldu", "Oturumun süresi doldu.");
  if (o.sona_erme <= simdi) {
    await env.DB.prepare("UPDATE soru_oturum SET durum = 'iptal' WHERE id = ? AND durum = 'acik'").bind(o.id).run();
    return hata(410, "sure_doldu", "Oturumun süresi doldu.");
  }
  return null;
}

/* ---------- POST /oturum ---------- */
async function oturumOlustur(env, u, d) {
  const kid = u.id, b = d.b, tur = KOTA_TURU[b.mod], pratik = b.mod === "practice";
  await env.DB.prepare("UPDATE soru_oturum SET durum = 'iptal' WHERE kid = ? AND durum = 'acik' AND sona_erme <= ?").bind(kid, Date.now()).run();   // tembel temizlik (kullanıcıya özel, indeksli)
  const paket = await aktifPaket(env, kid), paketli = !!paket;
  if (b.yeni && !paketli) return hata(403, "paket_gerekli", "Çözmediğin sorulardan kısa adım Atılım ve Premium paketlerine dahildir.");   // sunucuda yetki: arayüzü gizlemek yetmez

  const tekrar = async mevcut => {   // aynı kid+istek: yeni kota yok, mevcut oturum (idempotent)
    if (mevcut.filtre !== d.filtre || mevcut.mod !== b.mod) return hata(409, "istek_cakisma", "Bu istek kimliği farklı bir istekle kullanılmış.");
    if (mevcut.durum === "bitti") return hata(409, "oturum_bitti", "Bu oturum bitti.");
    if (mevcut.durum !== "acik" || mevcut.sona_erme <= Date.now()) return hata(410, "sure_doldu", "Oturumun süresi doldu.");
    return oturumYaniti(env, kid, mevcut, await oturumSorulari(env, mevcut.id), paketli);
  };
  const ilk = await oturumBulIstek(env, kid, b.istek);
  if (ilk) return tekrar(ilk);

  for (let deneme = 0; deneme < 3; deneme++) {
    let n = b.adet, kota = null;
    if (!paketli) {
      kota = await kotaRezervasyonKonumu(env, kid, tur);
      const kalan = kota.limit - kota.kullanilan;
      if (kalan < 1) {   // aynı istek kimliğiyle eşzamanlı kazanan hakkı az önce harcamış olabilir: önce onun oturumunu döndür (idempotent), yoksa 402
        const kazanan = await oturumBulIstek(env, kid, b.istek);
        if (kazanan) return tekrar(kazanan);
      }
      if (kalan < 1) return yanit(402, { error: "limit", message: "Ücretsiz hakkın bitti.", kota: { tur, limit: kota.limit, kalan: 0 } });
      if (pratik) n = Math.min(n, kalan);
    }
    const satirlar = b.tekrar ? await tekrarSec(env, kid, b.tekrar, n) : b.karisik
      ? karistir((await Promise.all(KARISIK[b.karisik].map(([ders, adet]) => karisikDersSec(env, kid, ders, adet)))).flat()).slice(0, n)   // hak azsa karıştırılmış listenin başı (site ile aynı)
      : b.bolumler
      ? (await Promise.all(b.bolumler.map(([, ders, adet]) => soruSec(env, { ders, kid }, adet)))).flat()   // bölüm sırası korunur; ders başına bir seçim
      : await soruSec(env, { ...b, kid }, n);
    const kilit = await canliKilit(env);   // süren canlı denemenin soruları seçilmez
    const secilen = satirlar.filter(r => !kilit.has(r.id)).map(r => ({ r, o: soruCikti(r) })).filter(x => x.o);
    if (!secilen.length) return hata(503, "banka_yok", "Bu filtreyle uygun soru bulunamadı.");
    const adet = secilen.length, hak = paketli ? 0 : (pratik ? adet : 1);
    const id = rastgele(24), simdi = Date.now(), sona = simdi + SURE_MS[b.mod];
    const idler = JSON.stringify(secilen.map(x => x.r.id));
    const P = s => env.DB.prepare(s), st = [];
    if (!paketli) st.push(P(`INSERT OR IGNORE INTO ${kota.t} (${kota.c}, donem, tur, adet) VALUES (?, ?, ?, 0)`).bind(kota.id, kota.donem, tur));
    st.push(P(`INSERT INTO soru_oturum (id, kid, mod, durum, olusturma, sona_erme, bitis, adet, kota_tur, kota_verilen, istek, filtre)
      SELECT ?, ?, ?, 'hazirlaniyor', ?, ?, NULL, ?, ?, ?, ?, ?
      WHERE NOT EXISTS (SELECT 1 FROM soru_oturum WHERE kid = ? AND istek = ?)
        AND (SELECT COUNT(*) FROM soru_oturum WHERE kid = ? AND durum = 'acik' AND sona_erme > ?) < ?` +
      (paketli ? "" : ` AND (SELECT adet FROM ${kota.t} WHERE ${kota.c} = ? AND donem = ? AND tur = ?) + ? <= ?`))
      .bind(id, kid, b.mod, simdi, sona, adet, paketli ? null : tur, hak, b.istek, d.filtre, kid, b.istek, kid, simdi, MAKS_ACIK, ...(paketli ? [] : [kota.id, kota.donem, tur, hak, kota.limit])));
    st.push(P(`INSERT INTO soru_oturum_soru (oturum, sira, soru_id)
      SELECT ?, CAST(j.key AS INTEGER) + 1, j.value FROM json_each(?) j
      WHERE EXISTS (SELECT 1 FROM soru_oturum WHERE id = ? AND durum = 'hazirlaniyor') AND EXISTS (SELECT 1 FROM soru WHERE id = j.value AND ${UYGUN})`).bind(id, idler, id));
    if (!paketli) st.push(P(`UPDATE ${kota.t} SET adet = adet + ? WHERE ${kota.c} = ? AND donem = ? AND tur = ? AND adet + ? <= ? AND EXISTS (SELECT 1 FROM soru_oturum WHERE id = ? AND durum = 'hazirlaniyor')`)
      .bind(hak, kota.id, kota.donem, tur, hak, kota.limit, id));
    st.push(P(`UPDATE soru_oturum SET durum = CASE WHEN (SELECT COUNT(*) FROM soru_oturum_soru WHERE oturum = ?) = ?${paketli ? "" : " AND changes() = 1"} THEN 'acik' ELSE NULL END WHERE id = ? AND durum = 'hazirlaniyor'`).bind(id, adet, id));
    // S5'in changes() = 1 şartı hemen önceki ifadeyi (S4, sayaç artırma) doğrular; sayaç artmadıysa NOT NULL ihlaliyle her şey geri alınır
    try { await env.DB.batch(st); }
    catch (e) {
      if (!/NOT NULL/i.test(String(e && e.message))) throw e;   // doğrulama başarısız → batch geri alındı (kota dahil); yeniden dene
    }
    const sonuc = await oturumBulIstek(env, kid, b.istek);
    if (sonuc && sonuc.id === id) { await sureYaz(env, id, kid, b.sure); return oturumYaniti(env, kid, sonuc, secilen.map(x => x.o), paketli); }
    if (sonuc) return tekrar(sonuc);                           // eşzamanlı aynı istek kazandı: aynı oturum
    const acik = await env.DB.prepare("SELECT COUNT(*) AS n FROM soru_oturum WHERE kid = ? AND durum = 'acik' AND sona_erme > ?").bind(kid, Date.now()).first();
    if (acik && acik.n >= MAKS_ACIK) return hata(429, "cok_acik_oturum", "Çok fazla açık oturumun var; önce birini bitir.");
    /* aksi halde kota yarışı kaybedildi: kalan yeniden okunup tekrar denenir (en sonunda 402/503) */
  }
  return hata(503, "mesgul", "Şu an yoğun, tekrar dene.");
}

/* ---------- GET /acik · POST /devam: kaldığın yerden devam ----------
   Salt okuma: oturum, soru ya da kota DEĞİŞMEZ. Ücretsiz hak oturum AÇILIRKEN ayrılmıştı; devam yeni hak düşürmez.
   Yalnız çağıranın kendi açık (bitmemiş, süresi dolmamış) oturumları; başkasınınki ve var olmayan aynı 404.
   Cevap anahtarı yalnız ZATEN cevaplanmış PRATİK sorular için gelir (öğrenci o cevabı zaten görmüştü); sınavda yalnız seçim. */
async function acikOturumlar(env, u) {
  const { results } = await env.DB.prepare(
    "SELECT o.id, o.mod, o.adet, o.olusturma, o.sona_erme, (SELECT COUNT(*) FROM soru_oturum_soru q WHERE q.oturum = o.id AND q.secim IS NOT NULL) AS cevaplanan FROM soru_oturum o WHERE o.kid = ? AND o.durum = 'acik' AND o.sona_erme > ? ORDER BY o.olusturma DESC LIMIT 10")
    .bind(u.id, Date.now()).all();
  return yanit(200, { oturumlar: (results || []).map(r => ({ oturum: r.id, mod: r.mod, adet: r.adet, cevaplanan: r.cevaplanan, olusturma: r.olusturma, sonaErme: r.sona_erme })) });
}
async function oturumDevam(env, u, b) {
  for (const k of Object.keys(b)) if (k !== "oturum") return hata(400, "bilinmeyen_alan");
  if (typeof b.oturum !== "string" || !OTURUM_ID.test(b.oturum)) return hata(404, "yok");
  const o = await oturumBulKendi(env, u.id, b.oturum);
  if (!o) return hata(404, "yok");
  const dh = await durumHatasi(env, o, Date.now()); if (dh) return dh;
  const paketli = !!(await aktifPaket(env, u.id));
  const sorular = await oturumSorulari(env, o.id);
  const { results } = await env.DB.prepare("SELECT q.soru_id AS soru, q.secim, q.dogru, s.a, s.x FROM soru_oturum_soru q LEFT JOIN soru s ON s.id = q.soru_id WHERE q.oturum = ? AND q.secim IS NOT NULL ORDER BY q.sira").bind(o.id).all();
  const cevaplar = (results || []).map(r => o.mod === "exam" ? { soru: r.soru, secim: r.secim } : { soru: r.soru, secim: r.secim, dogru: r.dogru == null ? r.secim === r.a : !!r.dogru, a: r.a, x: r.x });
  return oturumYaniti(env, u.id, o, sorular, paketli, 200, { cevaplar, simdi: Date.now(), olusturma: o.olusturma });
}

/* ---------- POST /cevap ---------- */
async function cevapVer(env, u, b) {
  const izinli = new Set(["oturum", "soru", "secim"]);
  for (const k of Object.keys(b)) if (!izinli.has(k)) return hata(400, "bilinmeyen_alan");
  if (typeof b.oturum !== "string" || !OTURUM_ID.test(b.oturum)) return hata(404, "yok");
  if (typeof b.soru !== "string" || !b.soru || b.soru.length > 100) return hata(404, "yok");
  if (!tamsayi(b.secim) || b.secim < 0 || b.secim > 4) return hata(400, "secim", "secim 0-4 arasında tamsayı olmalı.");
  const o = await oturumBulKendi(env, u.id, b.oturum);
  if (!o) return hata(404, "yok");
  const simdi = Date.now(), dh = await durumHatasi(env, o, simdi); if (dh) return dh;
  const satir = await env.DB.prepare("SELECT secim FROM soru_oturum_soru WHERE oturum = ? AND soru_id = ?").bind(o.id, b.soru).first();
  if (!satir) return hata(404, "yok");
  const acik = "EXISTS (SELECT 1 FROM soru_oturum WHERE id = ? AND kid = ? AND durum = 'acik' AND sona_erme > ?)";

  if (o.mod === "exam") {   // sınav: anahtar YOK; bitene kadar seçim değişebilir
    const r = await env.DB.prepare(`UPDATE soru_oturum_soru SET secim = ?, cevap_zamani = ? WHERE oturum = ? AND soru_id = ? AND ${acik}`).bind(b.secim, simdi, o.id, b.soru, o.id, u.id, simdi).run();
    if (r && r.meta && r.meta.changes > 0) return yanit(200, { kaydedildi: true });
    const o2 = await oturumBulKendi(env, u.id, o.id);   // yarış: arada bitti/süresi doldu
    return (o2 && (await durumHatasi(env, o2, Date.now()))) || hata(409, "oturum_bitti", "Bu oturum bitti.");
  }
  if (satir.secim == null && (await canliKilit(env, simdi)).has(b.soru)) return hata(409, "canli_kilitli", "Bu soru şu an canlı denemede. Deneme bitince çözebilirsin.");
  /* pratik: ilk cevapta anahtar; cevap kilitlenir */
  const r = await env.DB.prepare(`UPDATE soru_oturum_soru SET secim = ?, cevap_zamani = ?, dogru = (SELECT CASE WHEN a = ? THEN 1 ELSE 0 END FROM soru WHERE id = ?) WHERE oturum = ? AND soru_id = ? AND secim IS NULL AND ${acik}`)
    .bind(b.secim, simdi, b.secim, b.soru, o.id, b.soru, o.id, u.id, simdi).run();
  const yeni = r && r.meta && r.meta.changes > 0;
  const k = await env.DB.prepare("SELECT q.secim, q.dogru, s.a, s.x FROM soru_oturum_soru q JOIN soru s ON s.id = q.soru_id WHERE q.oturum = ? AND q.soru_id = ?").bind(o.id, b.soru).first();
  if (!k || k.secim == null) {   // cevap yazılamadı: oturum arada kapandı
    const o2 = await oturumBulKendi(env, u.id, o.id);
    return (o2 && (await durumHatasi(env, o2, Date.now()))) || hata(409, "cevap_yazilamadi", "Cevap kaydedilemedi.");
  }
  if (!yeni && k.secim !== b.secim) return hata(409, "cevap_kilitli", "Bu soru zaten cevaplandı.");
  return yanit(200, { dogru: !!k.dogru, a: k.a, x: k.x });
}

/* ---------- POST /bitir ---------- */
async function sonucUret(env, o) {
  const { results } = await env.DB.prepare("SELECT q.soru_id AS id, q.secim, q.dogru, s.a, s.x FROM soru_oturum_soru q LEFT JOIN soru s ON s.id = q.soru_id WHERE q.oturum = ? ORDER BY q.sira").bind(o.id).all();
  let d = 0, y = 0, bos = 0, kilitli = 0; const sorular = [], kilit = o.mod === "exam" ? await canliKilit(env) : new Set();
  for (const r of results || []) {
    if (r.dogru == null && kilit.has(r.id)) { kilitli++; sorular.push({ id: r.id, secim: r.secim, a: null, x: null, dogru: null }); continue; }   // canlı deneme bitince açılır
    if (r.secim == null) { bos++; sorular.push(o.mod === "exam" ? { id: r.id, secim: null, a: r.a, x: r.x, dogru: null } : { id: r.id, secim: null }); continue; }
    const dogru = r.dogru == null ? r.secim === r.a : !!r.dogru;
    dogru ? d++ : y++;
    sorular.push({ id: r.id, secim: r.secim, a: r.a, x: r.x, dogru });
  }
  return yanit(200, { oturum: o.id, mod: o.mod, dogru: d, yanlis: y, bos, kilitli, sorular });
}
async function bitir(env, u, b) {
  for (const k of Object.keys(b)) if (k !== "oturum") return hata(400, "bilinmeyen_alan");
  if (typeof b.oturum !== "string" || !OTURUM_ID.test(b.oturum)) return hata(404, "yok");
  const o = await oturumBulKendi(env, u.id, b.oturum);
  if (!o) return hata(404, "yok");
  if (o.durum === "bitti") { await dogruYaz(env, o.id, await canliKilit(env)); return sonucUret(env, o); }   // idempotent: durum değişmez
  const simdi = Date.now(), dh = await durumHatasi(env, o, simdi); if (dh) return dh;
  await env.DB.prepare("UPDATE soru_oturum SET durum = 'bitti', bitis = ? WHERE id = ? AND kid = ? AND durum = 'acik' AND sona_erme > ?").bind(simdi, o.id, u.id, simdi).run();
  const o2 = await oturumBulKendi(env, u.id, o.id);
  if (o2 && o2.durum === "bitti") { await dogruYaz(env, o2.id, await canliKilit(env)); return sonucUret(env, o2); }
  return (o2 && (await durumHatasi(env, o2, Date.now()))) || hata(409, "oturum_bitti", "Bu oturum bitirilemedi.");
}

/* ---------- POST /ilerleme: sunucunun kendi kaydettiği pratik cevaplarını hesap "stats" belgesine işler ----------
   İstemci sayaç GÖNDERMEZ (yalnız oturum kimliği + saat dilimi farkı): sunucu soru_oturum_soru'dan, yalnız çağıranın kendi oturumundaki, cevaplanmış
   ve henüz işlenmemiş satırları okur. ATOMİKLİK: oku → uygula → tek batch'te (a) stats'ı "u = okunan u" şartıyla güncelle ya da yoksa ekle,
   (b) bu cevapları ilerleme_olay'a yaz (yalnız (a) gerçekten değiştirdiyse: changes() = 1). Araya başka yazma girdiyse (a) 0 satır etkiler,
   (b) hiçbir şey yazmaz ve döngü güncel belgeyle yeniden dener: ne kayıp güncelleme ne çift sayım. Aynı oturumun eşzamanlı çağrıları
   birleşir (PRIMARY KEY çakışırsa batch geri alınır). */
const SUPUR_OTURUM = 5;
const hataOlarak = h => hata(h.durum, h.kod, h.mesaj);
async function ilerlemeIsle(env, u, b) {
  for (const k of Object.keys(b)) if (k !== "oturum" && k !== "tz") return hata(400, "bilinmeyen_alan");
  let tz = 0;
  if (b.tz !== undefined) { if (!tamsayi(b.tz) || b.tz < -840 || b.tz > 840) return hata(400, "tz", "tz -840..840 dakika olmalı."); tz = b.tz; }
  if (b.oturum !== undefined) {   // tek oturum
    if (typeof b.oturum !== "string" || !OTURUM_ID.test(b.oturum)) return hata(404, "yok");
    const o = await oturumBulKendi(env, u.id, b.oturum);
    if (!o) return hata(404, "yok");
    if (o.mod === "exam") { const h = await denemeOturum(env, u.id, o.id, tz); if (h) return hataOlarak(h); return yanit(200, { bekleyen: 0 }); }   // bitmiş deneme: stats + exams özeti, çift sayım korumalı
    const h = await ilerlemeOturum(env, u.id, o.id, tz); if (h) return hataOlarak(h);
    return yanit(200, { bekleyen: 0 });
  }
  /* süpürme: oturum verilmezse YALNIZ çağıranın kendi bekleyen oturumları (uygulama kapanıp açılınca kaybolan kayıtlar da toparlanır) */
  for (const id of await bekleyenOturumlar(env, u.id, SUPUR_OTURUM)) { const h = await ilerlemeOturum(env, u.id, id, tz); if (h) return hataOlarak(h); }
  for (const id of await bekleyenDenemeler(env, u.id, SUPUR_OTURUM)) { const h = await denemeOturum(env, u.id, id, tz); if (h) return hataOlarak(h); }
  return yanit(200, { bekleyen: (await bekleyenOturumSayisi(env, u.id)) + (await bekleyenDenemeSayisi(env, u.id)) });
}

/* SÜRÜM: `surum: 2` gönderen (anahtarsız) yeni web istemcisi deneme kaydında "bitene kadar anahtar yok, şık değişebilir, web-bitir ile kapanır" kuralını alır ("web:deneme").
   `surum` göndermeyen eski önbellekli istemci eski davranışı sürdürür (ilk cevap kalır, doğruluk hemen yazılır); eski istemciler zaten cevap anahtarını kendi pakitinde taşıdığından yeni bir sızıntı doğmaz. */
/* ---------- POST /web-calisma + POST /web-cevap: web'de çözülen soruların sunucuya KOTA REZERVASYONUNA BAĞLI ve DOĞRULANARAK işlenmesi ----------
   Neden: web testi sunucu oturumu açmaz; Premium rota/analiz ise yalnız soru_oturum / soru_oturum_soru'yu okur. Bu iki uç, webde çözülen cevabı AYNI tablolara
   yazar ki site ve mobil tek hesapta tutarlı olsun.
   GÜVENLİK İLKESİ: cevap yazılabilecek her çalışmayı İSTEMCİ DEĞİL SUNUCU açar. /web-calisma, hesaba bağlı bir çalışma kaydını, ayrılan hakla ve izinli soru
   listesiyle TEK d1.batch'te oluşturur (ücretsizde sayaç artışı, oturum satırı ve izinli sorular aynı işlemde; biri başarısızsa hepsi geri alınır, oturumAçma ile aynı desen).
   /web-cevap yalnız bu kaydın izinli ve henüz cevaplanmamış sorularına yazar: kayıtsız çalışma → 404, izin dışı soru → "izinsiz" (açıkça bildirilir), süresi dolmuş → 410.
   Böylece (1) yeni çalışma kimlikleriyle günlük hak aşılamaz (kayıt hak ayırmadan oluşmaz), (2) tek çalışmaya parça parça cevap eklenemez (satır sayısı = izinli liste ≤ hak),
   (3) başka çalışmanın soruları gönderilemez, (4) doğruluğu sunucu kendi bankasından hesaplar, (5) zaman çalışma penceresine kıstırılır [kayıt anı, şimdi].
   Tekrar: aynı çalışma kimliği = aynı kayıt (hak yeniden düşmez, liste genişlemez; "Kaydet ve çık" + "Devam et", ağ yeniden denemesi). Aynı soru bir kez yazılır (ilk cevap kalır).
   Kota ve hesap stats'ı: web-cevap hiçbirine dokunmaz (stats'ı web kendi olay akışıyla zaten yazdı; ilerleme_olay'a işlendi diye bırakılır, mobil /ilerleme çift saymaz).
   Oturum "bitti" doğar (açık-oturum sınırına girmez). Premium'da hak düşmez; analiz verisi şişirilmesin diye 24 saatte en çok WEB_GUNLUK_KAYIT yeni kayıt açılır. */
const WEB_CALISMA = /^[A-Za-z0-9_-]{12,80}$/;
const WEB_EN_COK = 50, WEB_LISTE = 500, WEB_YAS_MS = 14 * 86400000, WEB_GUNLUK_KAYIT = 60;
/* TOPLU VERİ TOPLAMA KORUMASI (sunucu denetimli; gerçek öğrenciyi kısıtlamayacak genişlikte):
   - WEB_GUNLUK_SORU: bir hesabın kayan 24 saatte çalışmalara ayırabileceği TOPLAM soru kimliği (pratik + deneme). Eskiden Premium 60 kayıt × 500 = 30.000 kimlik/gün idi. 1500 = 120'lik TYT + ~1400 pratik.
   - WEB_DENEME_EN_COK: tek deneme kaydındaki en çok soru (deneme bitişte TÜM anahtarları açar; 500'lük "boş deneme" anahtar çekmeye yarardı). TYT=120, AYT~80, birleşik 200'e kadar pay bırakılır.
   - WEB_ACMA_*: 10 dakikada en çok 12 yeni kayıt (komut dizisiyle seri kayıt açmayı keser; normal kullanımda dakikada bir kayıt bile olmaz).
   - WEB_DAKIKA_CEVAP: 60 sn'de en çok 100 yeni cevap (anahtar açan pratik cevaplar; insan hızı ~1-2/dk, toplu istek yüzlerce/dk). Sunucu saati (ilerleme_olay.zaman) esas alınır; istemci "ts" ile aldatılamaz.
   Pencereler SUNUCU saatine bağlı: kayıt anı = sona_erme - WEB_YAS_MS (sona_erme artık sunucunun aldığı andan hesaplanır; istemcinin "basla" değeri pencereyi geriye kaydıramaz). */
const WEB_GUNLUK_SORU = 1500, WEB_DENEME_EN_COK = 200, WEB_ACMA_MS = 600000, WEB_ACMA_EN_COK = 12, WEB_DAKIKA_CEVAP = 100;
const webKayitZamani = "(sona_erme - " + WEB_YAS_MS + ")";
const WEB_MOD = { practice: "soru", exam: "deneme" };
const webKayitMi = o => !!o && (o.filtre === "web" || o.filtre === "web:deneme");
const webSoruId = v => typeof v === "string" && v.length > 0 && v.length <= 100;
async function webCalisma(env, u, b) {
  for (const k of Object.keys(b)) if (k !== "calisma" && k !== "sorular" && k !== "mod" && k !== "basla" && k !== "surum") return hata(400, "bilinmeyen_alan");
  if (typeof b.calisma !== "string" || !WEB_CALISMA.test(b.calisma)) return hata(400, "calisma", "calisma 12-80 karakter (harf, rakam, _ ve -) olmalı.");
  const mod = b.mod === undefined ? "practice" : b.mod;
  if (b.surum !== undefined && b.surum !== 2) return hata(400, "surum", "surum 2 olmalı.");   // yalnız bilgi amaçlı: açıklama zamanı istemcinin bildirdiği sürüme DEĞİL, sunucunun kaydettiği oturum türüne (mod) bağlıdır
  if (!Object.prototype.hasOwnProperty.call(WEB_MOD, mod)) return hata(400, "mod", "mod practice ya da exam olmalı.");
  if (!Array.isArray(b.sorular) || !b.sorular.length || b.sorular.length > WEB_LISTE || !b.sorular.every(webSoruId)) return hata(400, "sorular", `sorular 1..${WEB_LISTE} soru kimliği olmalı.`);
  if (b.basla !== undefined && !tamsayi(b.basla)) return hata(400, "basla", "basla tamsayı olmalı.");
  if (mod === "exam" && b.sorular.length > WEB_DENEME_EN_COK) return hata(400, "sorular", `Bir denemede en çok ${WEB_DENEME_EN_COK} soru olabilir.`);
  const kid = u.id, tur = WEB_MOD[mod], istek = "web-" + b.calisma, simdi = Date.now(), P = s => env.DB.prepare(s);
  const sirali = [...new Set(b.sorular)];
  const baslangic = b.basla === undefined ? simdi : Math.min(simdi, Math.max(simdi - WEB_YAS_MS, b.basla));   // gecikmeli kayıt (çevrimdışı başlayan Premium test): en çok 14 gün geriye
  const paketli = !!(await aktifPaket(env, kid));
  const yanitla = async (o, tekrar) => {
    const d = await kotaDurum(env, kid);
    const n = (await P("SELECT COUNT(*) AS n FROM soru_oturum_soru WHERE oturum = ?").bind(o.id).first()).n;
    return yanit(200, { calisma: b.calisma, verildi: paketli ? sirali.length : o.kota_verilen, izinli: n, tekrar, ...d });
  };
  const mevcutOku = async () => {
    const o = await oturumBulIstek(env, kid, istek);
    return o;
  };
  const ilk = await mevcutOku();
  if (ilk) return webKayitMi(ilk) && ilk.mod === "practice" ? yanitla(ilk, true) : hata(409, "calisma_cakisti", "Bu çalışma kimliği kullanılamaz.");
  /* toplu toplama korumaları: yalnız YENİ kayıt açarken (aynı çalışma kimliğiyle tekrar istek yukarıda idempotent döndü) */
  const pencere = simdi - 86400000;
  const hizli = (await P(`SELECT COUNT(*) AS n FROM soru_oturum WHERE kid = ? AND filtre IN ('web', 'web:deneme') AND ${webKayitZamani} > ?`).bind(kid, simdi - WEB_ACMA_MS).first()).n;
  if (hizli >= WEB_ACMA_EN_COK) return hata(429, "cok_hizli", "Çok hızlı çalışma kaydı açıldı; birkaç dakika sonra tekrar dene.");
  const kullanilan = (await P(`SELECT COALESCE(SUM(adet), 0) AS n FROM soru_oturum WHERE kid = ? AND filtre IN ('web', 'web:deneme') AND ${webKayitZamani} > ?`).bind(kid, pencere).first()).n;
  const gunKalan = WEB_GUNLUK_SORU - kullanilan;
  if (gunKalan < 1 || (mod === "exam" && sirali.length > gunKalan)) return hata(429, "gunluk_soru_siniri", "Bugünlük çalışma soru sınırına ulaştın; yarın devam edebilirsin.");
  for (let deneme = 0; deneme < 3; deneme++) {
    let hak = 0, kota = null, liste = mod === "practice" ? sirali.slice(0, gunKalan) : sirali;   // pratik: günlük kalan kadar soru izinli (istemci aynı sırayla keser)
    if (!paketli) {
      kota = await kotaRezervasyonKonumu(env, kid, tur);
      const kalan = kota.limit - kota.kullanilan;
      if (kalan < 1) {
        const kazanan = await mevcutOku();   // eşzamanlı aynı istek hakkı az önce harcamış olabilir: onun kaydını döndür (idempotent), yoksa 402
        if (kazanan) return yanitla(kazanan, true);
        return yanit(402, { error: "limit", message: "Ücretsiz hakkın bitti.", ...(await kotaDurum(env, kid)) });
      }
      hak = mod === "exam" ? 1 : Math.min(sirali.length, kalan);
      if (mod === "practice") liste = sirali.slice(0, hak);   // hak kalan kadar: ilk hak soru izinli (istemci aynı sırayla keser)
    }
    const bilinenSet = new Set(((await P(`SELECT id FROM soru WHERE ${uygunKimlikle()} AND id IN (SELECT value FROM json_each(?))`).bind(JSON.stringify(liste)).all()).results || []).map(r => r.id));
    for (const id of await canliKilit(env, simdi)) bilinenSet.delete(id);   // süren canlı denemenin soruları izinli listeye girmez
    const bilinen = liste.filter(id => bilinenSet.has(id));   // bankada olmayan (istemcide üretilen) kimlikler izinli listeye girmez; hak yine de ayrılır
    const id = rastgele(24), sona = simdi + WEB_YAS_MS, st = [];   // sona_erme sunucu anından: kayıt anı = sona - WEB_YAS_MS (pencere sayımı istemci 'basla'sına bağlı değil)
    if (!paketli) st.push(P(`INSERT OR IGNORE INTO ${kota.t} (${kota.c}, donem, tur, adet) VALUES (?, ?, ?, 0)`).bind(kota.id, kota.donem, tur));
    st.push(P(`INSERT INTO soru_oturum (id, kid, mod, durum, olusturma, sona_erme, bitis, adet, kota_tur, kota_verilen, istek, filtre)
      SELECT ?, ?, 'practice', 'hazirlaniyor', ?, ?, NULL, ?, ?, ?, ?, ?
      WHERE NOT EXISTS (SELECT 1 FROM soru_oturum WHERE kid = ? AND istek = ?)
        AND (SELECT COUNT(*) FROM soru_oturum WHERE kid = ? AND filtre IN ('web', 'web:deneme') AND ${webKayitZamani} > ?) < ?
        AND (SELECT COALESCE(SUM(adet), 0) FROM soru_oturum WHERE kid = ? AND filtre IN ('web', 'web:deneme') AND ${webKayitZamani} > ?) + ? <= ?` +
      (paketli ? "" : ` AND (SELECT adet FROM ${kota.t} WHERE ${kota.c} = ? AND donem = ? AND tur = ?) + ? <= ?`))
      .bind(id, kid, baslangic, sona, bilinen.length, paketli ? null : tur, hak, istek, (mod === "exam" ? "web:deneme" : "web"), kid, istek, kid, pencere, WEB_GUNLUK_KAYIT, kid, pencere, bilinen.length, WEB_GUNLUK_SORU, ...(paketli ? [] : [kota.id, kota.donem, tur, hak, kota.limit])));
    st.push(P(`INSERT INTO soru_oturum_soru (oturum, sira, soru_id)
      SELECT ?, CAST(j.key AS INTEGER) + 1, j.value FROM json_each(?) j
      WHERE EXISTS (SELECT 1 FROM soru_oturum WHERE id = ? AND durum = 'hazirlaniyor') AND EXISTS (SELECT 1 FROM soru WHERE id = j.value AND ${UYGUN})`).bind(id, JSON.stringify(bilinen), id));
    if (!paketli) st.push(P(`UPDATE ${kota.t} SET adet = adet + ? WHERE ${kota.c} = ? AND donem = ? AND tur = ? AND adet + ? <= ? AND EXISTS (SELECT 1 FROM soru_oturum WHERE id = ? AND durum = 'hazirlaniyor')`)
      .bind(hak, kota.id, kota.donem, tur, hak, kota.limit, id));
    st.push(P(`UPDATE soru_oturum SET durum = CASE WHEN (SELECT COUNT(*) FROM soru_oturum_soru WHERE oturum = ?) = ?${paketli ? "" : " AND changes() = 1"} THEN 'bitti' ELSE NULL END, bitis = ? WHERE id = ? AND durum = 'hazirlaniyor'`).bind(id, bilinen.length, baslangic, id));
    try { await env.DB.batch(st); }
    catch (e) { if (!/NOT NULL/i.test(String(e && e.message))) throw e; }   // doğrulama başarısız → batch geri alındı (hak dahil); yeniden dene
    const sonuc = await mevcutOku();
    if (sonuc && sonuc.id === id) return yanitla(sonuc, false);
    if (sonuc) return yanitla(sonuc, true);   // eşzamanlı aynı kayıt kazandı
    if (paketli) {
      const n = (await P(`SELECT COUNT(*) AS n FROM soru_oturum WHERE kid = ? AND filtre IN ('web', 'web:deneme') AND ${webKayitZamani} > ?`).bind(kid, pencere).first()).n;
      if (n >= WEB_GUNLUK_KAYIT) return hata(429, "cok_calisma", "Bugün çok fazla çalışma kaydı açıldı; yarın tekrar dene.");
    }
    /* aksi halde hak yarışı kaybedildi: kalan yeniden okunup tekrar denenir */
  }
  return hata(503, "mesgul", "Şu an yoğun, tekrar dene.");
}

/* Cevap anahtarı politikası (web): PRATİK kayıtta anahtar, soru cevaplandıktan SONRA ve yalnız o soru için verilir; DENEME kaydında bitişe (web-bitir) kadar HİÇ verilmez.
   Anahtar yalnız çağıranın KENDİ kaydındaki sorular için okunur; kayıt dışı soru kimliği anahtar çekmeye yaramaz. */
const webDenemeMi = o => o.filtre === "web:deneme";
const webBittiMi = async (env, o) => !!(await env.DB.prepare("SELECT 1 AS v FROM web_bitis WHERE oturum = ?").bind(o.id).first());
async function webAnahtarlar(env, o, kimlikler) {
  if (!kimlikler.length) return [];
  const deneme = webDenemeMi(o), bitti = deneme ? await webBittiMi(env, o) : false;
  if (deneme && !bitti) return [];
  const { results } = await env.DB.prepare(`SELECT q.soru_id AS soru, q.secim, q.dogru, s.a, s.x FROM soru_oturum_soru q JOIN soru s ON s.id = q.soru_id WHERE q.oturum = ? AND q.soru_id IN (SELECT value FROM json_each(?))`).bind(o.id, JSON.stringify(kimlikler)).all();
  const cikti = [], kilit = deneme ? await canliKilit(env) : new Set();
  for (const r of results || []) {
    if (kilit.has(r.soru)) continue;   // süren canlı deneme: anahtar sonuç saatinden sonra, yeniden istenince gelir
    if (r.secim == null && !deneme) continue;   // pratik: cevaplanmamış sorunun anahtarı verilmez (deneme: bitişten sonra boş bırakılanlar da açılır)
    cikti.push({ soru: r.soru, secim: r.secim == null ? null : r.secim, dogru: r.secim == null ? null : r.secim === r.a, a: r.a, x: r.x });
  }
  return cikti;
}

async function webCevap(env, u, b) {
  for (const k of Object.keys(b)) if (k !== "calisma" && k !== "cevaplar") return hata(400, "bilinmeyen_alan");
  if (typeof b.calisma !== "string" || !WEB_CALISMA.test(b.calisma)) return hata(400, "calisma", "calisma 12-80 karakter (harf, rakam, _ ve -) olmalı.");
  if (!Array.isArray(b.cevaplar) || !b.cevaplar.length || b.cevaplar.length > WEB_EN_COK) return hata(400, "cevaplar", `cevaplar 1..${WEB_EN_COK} satır olmalı.`);
  const sira = [], goruldu = new Set();
  for (const c of b.cevaplar) {
    if (!c || typeof c !== "object" || Array.isArray(c) || Object.keys(c).some(k => k !== "soru" && k !== "secim" && k !== "ts")) return hata(400, "cevaplar", "cevap {soru, secim, ts} olmalı.");
    if (!webSoruId(c.soru)) return hata(400, "soru", "soru geçersiz.");
    if (!tamsayi(c.secim) || c.secim < 0 || c.secim > 4) return hata(400, "secim", "secim 0-4 arasında tamsayı olmalı.");
    if (c.ts !== undefined && !tamsayi(c.ts)) return hata(400, "ts", "ts tamsayı olmalı.");
    if (goruldu.has(c.soru)) continue;   // aynı istekte aynı soru: ilk cevap
    goruldu.add(c.soru);
    sira.push({ soru: c.soru, secim: c.secim, ts: c.ts });
  }
  const kid = u.id, P = s => env.DB.prepare(s), simdi = Date.now();
  const o = await oturumBulIstek(env, kid, "web-" + b.calisma);   // YALNIZ sunucunun açtığı, bu hesaba ait kayıt
  if (!webKayitMi(o)) return hata(404, "calisma_yok", "Bu çalışma için hak kaydı yok.");
  if (o.sona_erme <= simdi) return hata(410, "sure_doldu", "Bu çalışmanın cevap süresi doldu.");
  const deneme = webDenemeMi(o);
  if (deneme && await webBittiMi(env, o)) return hata(409, "deneme_bitti", "Bu deneme bitti; cevap değiştirilemez.");
  if (!deneme) {   // pratik cevap anahtar açar: sunucu saatine göre dakikalık hız sınırı (insan hızının çok üstü = toplu çekme)
    const dk = (await P("SELECT COUNT(*) AS n FROM ilerleme_olay WHERE kid = ? AND zaman > ?").bind(kid, simdi - 60000).first()).n;
    if (dk >= WEB_DAKIKA_CEVAP) return hata(429, "cok_hizli", "Çok hızlı cevap gönderiliyor; birkaç saniye sonra tekrar dene.");
  }
  const durum = async () => new Map(((await P("SELECT soru_id, secim FROM soru_oturum_soru WHERE oturum = ?").bind(o.id).all()).results || []).map(r => [r.soru_id, r.secim]));
  const once = await durum();
  const kilit = deneme ? new Set() : await canliKilit(env, simdi);   // pratikte cevap anahtarı açar: süren canlı denemenin cevaplanmamış sorusu yazılmaz
  const yazilir = x => once.has(x.soru) && !(kilit.has(x.soru) && once.get(x.soru) == null);
  const izinsizler = sira.filter(x => !yazilir(x)).map(x => x.soru);
  const izinli = sira.filter(yazilir);
  /* pratik: ilk cevap kalır (anahtar o an açıldığı için değişemez). deneme: bitene kadar şık değiştirilebilir (mobil sınavla aynı). */
  const yeni = deneme ? izinli.filter(x => once.get(x.soru) !== x.secim) : izinli.filter(x => once.get(x.soru) == null);
  /* zaman: istemci ipucudur; çalışma penceresine [kayıt anı, şimdi] kıstırılır. İstemci zamanı sınırsız değiştiremez. */
  const zaman = x => (x.ts === undefined ? simdi : Math.min(simdi, Math.max(o.olusturma, x.ts)));
  let bekleyen = yeni;
  for (let deneme_ = 0; deneme_ < 3 && bekleyen.length; deneme_++) {
    const st = [];
    for (const x of bekleyen) {
      if (deneme) {   // doğruluk bitişte hesaplanır; ilerleme_olay da bitişte yazılır
        st.push(P(`UPDATE soru_oturum_soru SET secim = ?, cevap_zamani = ?, dogru = NULL WHERE oturum = ? AND soru_id = ? AND NOT EXISTS (SELECT 1 FROM web_bitis WHERE oturum = ?)`).bind(x.secim, zaman(x), o.id, x.soru, o.id));
        continue;
      }
      st.push(P(`UPDATE soru_oturum_soru SET secim = ?, cevap_zamani = ?, dogru = (SELECT CASE WHEN a = ? THEN 1 ELSE 0 END FROM soru WHERE id = ?)
        WHERE oturum = ? AND soru_id = ? AND secim IS NULL`).bind(x.secim, zaman(x), x.secim, x.soru, o.id, x.soru));
      st.push(P(`INSERT OR IGNORE INTO ilerleme_olay (kid, oturum, soru_id, zaman)
        SELECT ?, ?, ?, ? WHERE EXISTS (SELECT 1 FROM soru_oturum_soru WHERE oturum = ? AND soru_id = ? AND secim IS NOT NULL)`).bind(kid, o.id, x.soru, simdi, o.id, x.soru));
    }
    await env.DB.batch(st);
    const son = await durum(); bekleyen = bekleyen.filter(x => deneme ? son.get(x.soru) !== x.secim : son.get(x.soru) == null);
  }
  if (bekleyen.length) return hata(503, "gecici", "Geçici bir sorun oldu, tekrar dene.");
  const anahtarlar = deneme ? [] : await webAnahtarlar(env, o, izinli.map(x => x.soru));   // pratik: cevaplanan (ve önceden cevaplanmış) sorular için; deneme: yok
  return yanit(200, { kaydedilen: yeni.length, tekrar: izinli.length - yeni.length, izinsiz: izinsizler.length, izinsizSoru: izinsizler.slice(0, WEB_EN_COK), anahtarlar });
}

/* POST /web-bitir: denemeyi bitirir (idempotent). Bitişten sonra şık değişmez; doğruluk sunucuda hesaplanır, ilerleme olayları yazılır ve ANAHTARLAR verilir.
   Pratik kayıtta çağrılırsa yalnız cevaplanmış soruların anahtarı döner (cevaplanmamışlar açılmaz). */
async function webBitir(env, u, b) {
  for (const k of Object.keys(b)) if (k !== "calisma") return hata(400, "bilinmeyen_alan");
  if (typeof b.calisma !== "string" || !WEB_CALISMA.test(b.calisma)) return hata(400, "calisma", "calisma 12-80 karakter (harf, rakam, _ ve -) olmalı.");
  const kid = u.id, P = s => env.DB.prepare(s), simdi = Date.now();
  const o = await oturumBulIstek(env, kid, "web-" + b.calisma);
  if (!webKayitMi(o)) return hata(404, "calisma_yok", "Bu çalışma için kayıt yok.");
  if (webDenemeMi(o)) {
    await P("INSERT OR IGNORE INTO web_bitis (oturum, zaman) VALUES (?, ?)").bind(o.id, simdi).run();
    await dogruYaz(env, o.id, await canliKilit(env));
    await P(`INSERT OR IGNORE INTO ilerleme_olay (kid, oturum, soru_id, zaman) SELECT ?, oturum, soru_id, ? FROM soru_oturum_soru WHERE oturum = ? AND secim IS NOT NULL AND dogru IS NOT NULL`).bind(kid, simdi, o.id).run();
  }
  const { results } = await P("SELECT soru_id FROM soru_oturum_soru WHERE oturum = ? ORDER BY sira").bind(o.id).all();
  const anahtarlar = await webAnahtarlar(env, o, (results || []).map(r => r.soru_id));
  return yanit(200, { calisma: b.calisma, deneme: webDenemeMi(o), anahtarlar });
}

/* ---------- GET /ozet: yalnız sayılar ---------- */
async function ozet(env) {
  const { results } = await env.DB.prepare(`SELECT s, t, d, COUNT(*) AS n FROM soru WHERE ${secilir()} GROUP BY s, t, d`).all();
  const dersler = {}; let toplam = 0;
  for (const r of results || []) {
    const ds = dersler[r.s] || (dersler[r.s] = { toplam: 0, konular: {} });
    const t = konuAdi(r.s, r.t), ko = ds.konular[t] || (ds.konular[t] = { toplam: 0, zorluk: {} });
    ds.toplam += r.n; ko.toplam += r.n; ko.zorluk[r.d] = (ko.zorluk[r.d] || 0) + r.n; toplam += r.n;
  }
  return yanit(200, { toplam, dersler });
}

/* Ortak sayılar önbellekten; bu hesabın bildirdiği (artık kendisine gelmeyen) sorular HESABA ÖZELDİR, önbelleğe girmez: istemci düşecek hakkı doğru göstersin */
async function ozetYanit(env, kid) {
  const g = await (await ortakYanit("soru-ozet-v2", 120, () => ozet(env))).json();
  /* eğitmen kararı bekleyen soru toplamda zaten yok: bildirilmişse ikinci kez düşülmez */
  const b = await env.DB.prepare(`SELECT s, COUNT(*) AS n FROM soru WHERE ${uygunKimlikle()} AND ${BEKLEYEN_DEGIL} AND id IN (SELECT soru_id FROM soru_rapor WHERE kid = ?) GROUP BY s`).bind(kid).all();
  return yanit(200, { ...g, bildirilen: Object.fromEntries((b.results || []).map(r => [r.s, r.n])) });
}

/* ---------- giriş noktası ---------- */
/* ---------- POST /odak: biten bir odak turunu (25 dk) günün odak dakikasına ekler (web ile aynı alan: daily[gün].fm) ---------- */
async function odakIsle(env, u, b) {
  for (const k of Object.keys(b)) if (k !== "tur" && k !== "tz") return hata(400, "bilinmeyen_alan");
  if (typeof b.tur !== "string" || !/^[A-Za-z0-9_-]{16,100}$/.test(b.tur)) return hata(400, "tur", "tur 16-100 karakter (harf, rakam, _ ve -) olmalı.");
  if (b.tz !== undefined && !(tamsayi(b.tz) && b.tz >= -720 && b.tz <= 840)) return hata(400, "tz", "tz dakika cinsinden olmalı.");
  const h = await odakTuru(env, u.id, b.tur, b.tz || 0, Date.now());
  if (h.durum) return hata(h.durum, h.kod, h.mesaj);
  return yanit(200, { fm: h.fm });
}

/* ---------- POST /rozet: hesaptaki çalışmadan kazanılan rozetleri ekler (lib/rozet.js). Gövdede yalnız tz kabul edilir ---------- */
async function rozetYaz(env, u, b) {
  for (const k of Object.keys(b)) if (k !== "tz") return hata(400, "bilinmeyen_alan");
  if (b.tz !== undefined && !(tamsayi(b.tz) && b.tz >= -720 && b.tz <= 840)) return hata(400, "tz", "tz dakika cinsinden olmalı.");
  const h = await rozetIsle(env, u.id, b.tz || 0);
  return h.durum ? hata(h.durum, h.kod, h.mesaj) : yanit(200, h);
}

const YOLLAR = { oturum: "POST", cevap: "POST", bitir: "POST", ilerleme: "POST", odak: "POST", rozet: "POST", "web-calisma": "POST", "web-cevap": "POST", "web-bitir": "POST", ozet: "GET", acik: "GET", devam: "POST", analiz: "GET", rota: "GET", "rota-yenile": "POST", "net-kurtarma": "GET", "net-kurtarma-neden": "POST", "net-kurtarma-adim": "POST", rapor: "POST" };
export async function soruApi(request, env, params) {
  if (!bayrakAcik(env)) return hata(404, "yok");                    // 1) bayrak: kapalıyken D1'e dokunma
  const parca = [].concat((params && params.yol) || []);
  const ad = parca.length === 1 ? parca[0] : "";
  if (!Object.prototype.hasOwnProperty.call(YOLLAR, ad)) return hata(404, "yok");
  if (request.method !== YOLLAR[ad]) return hata(405, "yontem");
  if (!bearerIstek(request) && !ayniKaynak(request)) return hata(403, "origin", "Bu istek farklı bir siteden geldiği için reddedildi.");   // 2) CSRF (yalnız çerez oturumu için; Bearer başlığı tarayıcıdan başka siteye taşınamaz)
  if (!env.DB) return hata(500, "yapilandirma");
  const u = await oturum(request, env);                              // 3) kimlik yalnız sunucu çerezinden
  if (!u) return hata(401, "oturum", "Giriş gerekli.");
  try {
    await sema(env);                                                 // 4) şema (bayrak açık + oturumlu)
    if (ad === "ozet") return await ozetYanit(env, u.id);
    if (ad === "acik") return await acikOturumlar(env, u);
    if (ad === "analiz" || ad === "rota" || ad === "rota-yenile") return await premiumUc(env, u, ad, new URL(request.url), json);   // yalnız Premium; ücretli AI çağrısı yok
    if (ad === "net-kurtarma") return await netKurtarmaUc(env, u, ad, request, json, null);   // kural tabanlı; ücretli AI çağrısı yok; paket yetkisi sunucuda
    const g = await govdeOku(request);
    if (g.e) return hata(400, g.e === "buyuk" ? "buyuk" : "json", "Geçersiz istek gövdesi.");
    if (ad === "rapor") return await raporUc(env, u, request, json, g.j);   // yalnız kayıt düşer; otomatik silme/yayın yok
    if (ad === "net-kurtarma-neden" || ad === "net-kurtarma-adim") return await netKurtarmaUc(env, u, ad, request, json, g.j);
    if (ad === "oturum") { const d = dogrulaOturumIstegi(g.j); return d.e ? hata(400, d.e, d.m) : await oturumOlustur(env, u, d); }
    if (ad === "devam") return await oturumDevam(env, u, g.j);
    if (ad === "cevap") return await cevapVer(env, u, g.j);
    if (ad === "ilerleme") return await ilerlemeIsle(env, u, g.j);
    if (ad === "odak") return await odakIsle(env, u, g.j);
    if (ad === "rozet") return await rozetYaz(env, u, g.j);
    if (ad === "web-calisma") return await webCalisma(env, u, g.j);
    if (ad === "web-cevap") return await webCevap(env, u, g.j);
    if (ad === "web-bitir") return await webBitir(env, u, g.j);
    return await bitir(env, u, g.j);
  } catch (e) {
    return hata(503, "gecici", "Geçici bir sorun oldu, tekrar dene.");   // ayrıntı sızdırma yok
  }
}
