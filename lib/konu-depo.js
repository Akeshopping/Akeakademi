// AKE Akademi · Konu Anlatımı · ÖZEL İÇERİK DEPOSU (D1)
// AMAÇ: ücretli tam metin, cevap anahtarı ve kontrol blokları herkese açık Git deposuna GİRMEZ. Depoda yalnız şema, doğrulayıcı ve araçlar kalır;
// içerik ortama özel D1'de durur ve YALNIZ sunucunun yetki denetiminden SONRA, TEK KONU olarak okunur.
// OKUMA İKİ AŞAMALIDIR:
//   1) depoMeta / depoMetaTek: yalnız ÜST VERİ (id, ders, sıra, durum…) — `icerik` sütunu bu sorgulara GİRMEZ. Katalog ve erişim kararı buna dayanır.
//   2) depoIcerik: erişim kararı verildikten SONRA yalnız o konunun ETKİN sürümü; sha256 ve üst veri uyumu doğrulanır.
// KAPALI BAŞARISIZLIK: tablo yok / sorgu hatası / etkin sürüm eksik / sha256 uyuşmaz / JSON bozuk / üst veri uyuşmaz → DepoHata(kod).
//   Çağıran 503 döner; gömülü kopyaya SESSİZCE DÖNÜLMEZ. Hata kodu sabit bir sözcüktür: içerik, cevap ya da JSON ayrıştırma iletisi (içerikten parça taşıyabilir) KULLANILMAZ.
export const DEPO_BAYRAK = "AKE_KONU_DEPO";
export const depoAcik = env => !!env && (env[DEPO_BAYRAK] === "1" || env[DEPO_BAYRAK] === 1);
export class DepoHata extends Error { constructor(kod, id) { super(kod); this.name = "DepoHata"; this.kod = kod; this.konu = id || null; } }
export const DEPO_KODLARI = ["tablo_yok", "okunamadi", "surum_yok", "ozet_uyusmuyor", "icerik_bozuk", "ust_veri_uyusmuyor"];

async function sha256Hex(metin) {
  const b = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(metin));
  return [...new Uint8Array(b)].map(x => x.toString(16).padStart(2, "0")).join("");
}
const KIMLIK = /^[a-z0-9][a-z0-9-]{2,80}$/;
const TABLO_YOK = /no such table/i;
/* Veritabanı hata iletisi içerik taşımaz ama yine de yalnız sabit koda indirgenir. */
const kodla = (e, id) => new DepoHata(TABLO_YOK.test(String(e && e.message)) ? "tablo_yok" : "okunamadi", id);

const META_SEC = "SELECT a.id AS id, a.surum AS depo_surum, i.ders, i.sinav, i.konu, i.alt_konu, i.sira, i.durum, i.kazanim_durumu, i.guncelle2027, i.icerik_surum, i.sha256 FROM konu_icerik_aktif a LEFT JOIN konu_icerik i ON i.id = a.id AND i.surum = a.surum";
const metaYap = r => ({ id: r.id, kaynak: "depo", depoSurum: r.depo_surum, ders: r.ders, sinav: r.sinav, konu: r.konu, altKonu: r.alt_konu || "", sira: r.sira, durum: r.durum, kazanimDurumu: r.kazanim_durumu, guncelle2027: !!r.guncelle2027, surum: r.icerik_surum, sha256: r.sha256 });

/* Katalog/liste: TÜM etkin konuların yalnız üst verisi. `bozuk`: etkin gösterge var ama sürüm satırı yok (içerik sunulmaz). */
export async function depoMeta(env) {
  let rows; try { ({ results: rows } = await env.DB.prepare(META_SEC).all()); } catch (e) { throw kodla(e); }
  const liste = [], bozuk = [];
  for (const r of rows || []) { if (r.ders == null) bozuk.push(r.id); else liste.push(metaYap(r)); }
  return { liste, bozuk };
}
/* Tek konu isteği: yalnız o konunun üst verisi. */
export async function depoMetaTek(env, id) {
  let r; try { r = await env.DB.prepare(META_SEC + " WHERE a.id = ?").bind(id).first(); } catch (e) { throw kodla(e, id); }
  if (!r) return { yok: true };
  if (r.ders == null) return { bozuk: true, id };
  return { meta: metaYap(r) };
}
/* Erişim kararından SONRA: yalnız bu konunun etkin sürümünün içeriği. Hata ayrıntısı/metin ASLA taşınmaz. */
export async function depoIcerik(env, meta) {
  let r; try { r = await env.DB.prepare("SELECT icerik, sha256 FROM konu_icerik WHERE id = ? AND surum = ?").bind(meta.id, meta.depoSurum).first(); } catch (e) { throw kodla(e, meta.id); }
  if (!r) throw new DepoHata("surum_yok", meta.id);
  if (await sha256Hex(r.icerik) !== r.sha256 || r.sha256 !== meta.sha256) throw new DepoHata("ozet_uyusmuyor", meta.id);
  let k; try { k = JSON.parse(r.icerik); } catch (e) { throw new DepoHata("icerik_bozuk", meta.id); }
  if (!k || typeof k !== "object" || !k.tam || !k.kisa || !Array.isArray(k.yoklama)) throw new DepoHata("icerik_bozuk", meta.id);
  if (k.id !== meta.id || k.ders !== meta.ders || k.durum !== meta.durum || k.sira !== meta.sira) throw new DepoHata("ust_veri_uyusmuyor", meta.id);
  k.depoSurum = meta.depoSurum; k.kaynak = "depo"; return k;
}

/* Yazma: yalnız yönetici betiği/CLI çağırır (HTTP ucu YOK). Tablo yoksa hata verir; çalışma anında tablo OLUŞTURMAZ. */
export async function depoEkle(env, konu, { kim, not } = {}) {
  if (!konu || !KIMLIK.test(String(konu.id || ""))) throw new Error("konu kimliği geçersiz");
  if (!kim) throw new Error("kim şart");
  const icerik = JSON.stringify(konu), h = await sha256Hex(icerik);
  const son = await env.DB.prepare("SELECT MAX(surum) AS s FROM konu_icerik WHERE id = ?").bind(konu.id).first();
  const surum = ((son && son.s) || 0) + 1, simdi = Date.now();
  await env.DB.batch([
    env.DB.prepare("INSERT INTO konu_icerik (id, surum, icerik, sha256, olusturma, kim, not_, ders, sinav, konu, alt_konu, sira, durum, kazanim_durumu, guncelle2027, icerik_surum) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)")
      .bind(konu.id, surum, icerik, h, simdi, String(kim), not || null, konu.ders, konu.sinav, konu.konu, konu.altKonu || null, konu.sira, konu.durum, konu.kazanimDurumu || "kaynak_bekliyor", konu.guncelle2027 ? 1 : 0, konu.surum == null ? null : konu.surum),
    env.DB.prepare("INSERT INTO konu_icerik_aktif (id, surum, guncelleme) VALUES (?, ?, ?) ON CONFLICT (id) DO UPDATE SET surum = excluded.surum, guncelleme = excluded.guncelleme").bind(konu.id, surum, simdi)
  ]);
  return { id: konu.id, surum, sha256: h };
}
export async function depoGeriAl(env, id, surum) {
  const v = await env.DB.prepare("SELECT surum FROM konu_icerik WHERE id = ? AND surum = ?").bind(id, surum).first();
  if (!v) throw new Error("böyle bir sürüm yok");
  await env.DB.prepare("UPDATE konu_icerik_aktif SET surum = ?, guncelleme = ? WHERE id = ?").bind(surum, Date.now(), id).run();
  return { id, surum };
}
