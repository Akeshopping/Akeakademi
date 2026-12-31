// AKE Akademi · Shopier iadesi: yalnız İADE EDİLEN siparişin üyeliğini kapatır
// Öğrencinin başka siparişten, Google Play'den ya da App Store'dan gelen üyeliği AYNEN sürer (aktifPaket bütün kanallara birlikte bakar).
// Shopier'in iade bildirimi sözleşmesi resmî belgeden doğrulanamadı (docs/SHOPIER_UZLASTIRMA.md). Bu yüzden imzalı iade bildirimi üyeliği KENDİLİĞİNDEN kapatmaz;
// siparişi "iade_inceleme"ye alır, yönetici Shopier panelinden bakıp tek dokunuşla işler.
import { yoneticiyiUyar } from "./ortak.js";
const TABAN = /^[\w.-]{1,64}$/;
const metin = v => (typeof v === "string" || typeof v === "number") ? String(v).trim() : "";
/* Bildirimdeki olası sipariş numaraları; yalnız BİZDE KAYITLI olan kabul edilir. */
export async function iadeBildirimi(env, o) {
  const aday = [...new Set([o.orderId, o.order_id, o.order && o.order.id, o.id].map(metin).filter(x => TABAN.test(x)))];
  for (const id of aday) {
    if (!(await env.DB.prepare("SELECT 1 FROM siparis WHERE (id = ?1 OR id LIKE ?1 || '#%') AND anahtar != ''").bind(id).first())) continue;
    const r = await env.DB.prepare("INSERT OR IGNORE INTO siparis (id, eposta, ad, paket, anahtar, tutar, tarih, durum, ham) VALUES (?, '', '', '', '', '', ?, 'iade_inceleme', '')").bind(id + "!iade", Date.now()).run();
    if (r && r.meta && r.meta.changes > 0) await yoneticiyiUyar(env, "iade_inceleme", id, "");
    return { durum: "iade_inceleme" };
  }
  return { durum: "bilinmeyen_siparis" };
}
/* Yönetici işlemi. id: "123" (tek kalem), "123#2" (yalnız ikinci kalem) ya da "123!iade" (siparişin tamamı). Tek işlemde ve tekrarlanabilir. */
export async function iadeIsle(env, id) {
  const m = /^([\w.-]{1,64})(#\d{1,2}|!iade)?$/.exec(String(id || "")); if (!m) return { hata: "gecersiz", durum: 400 };
  const tum = m[2] !== undefined && m[2] !== "!iade" ? null : m[1];
  const l = ((await (tum ? env.DB.prepare("SELECT id, anahtar, durum FROM siparis WHERE (id = ?1 OR id LIKE ?1 || '#%') AND anahtar != ''").bind(tum) : env.DB.prepare("SELECT id, anahtar, durum FROM siparis WHERE id = ? AND anahtar != ''").bind(m[1] + m[2])).all()).results) || [];
  if (!l.length) return { hata: "yok", durum: 404 };
  const acik = l.filter(x => x.durum !== "iade");
  if (acik.length || tum) await env.DB.batch([...acik.flatMap(x => [
    env.DB.prepare("UPDATE kod SET kid = 'silindi' WHERE anahtar = ? AND siparis = ?").bind(x.anahtar, x.id),   // kullanılmamış kod da kapanır: sonradan bağlanamaz
    env.DB.prepare("UPDATE siparis SET durum = 'iade' WHERE id = ?").bind(x.id)]),
    env.DB.prepare("UPDATE siparis SET durum = 'iade' WHERE id = ? AND durum = 'iade_inceleme'").bind(m[1] + "!iade")]);
  return { kapatilan: acik.length };
}
