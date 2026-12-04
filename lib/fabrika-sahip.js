// Öğretmen kararı olmadan proje sahibinin üstlendiği ayrı yayım kararı.
// Bu kayıt uzman kabulü ya da bağımsız denetim olarak gösterilmez.
import { rastgele } from "./ortak.js";
import { tamHash } from "./fabrika-cevrimdisi-cekirdek.js";

export const SAHIP_KABUL_SQL = `EXISTS (SELECT 1 FROM fabrika_sahip_kabul k
  WHERE k.soru_id = NEW.id AND k.icerik_h = NEW.h AND k.a = NEW.a AND k.x = NEW.x AND k.d = NEW.d AND k.t = NEW.t)
  AND NOT EXISTS (SELECT 1 FROM fabrika_uzman u WHERE u.soru_id = NEW.id AND u.karar = 'red')
  AND NOT EXISTS (SELECT 1 FROM fabrika_not n WHERE n.soru_id = NEW.id AND n.tur = 'uzman_bekliyor' AND n.durum = 'acik')`;

export const GECIT_SAHIP_SQL = `AND EXISTS (SELECT 1 FROM fabrika_soru f WHERE f.soru_id = soru.id
  AND f.pilot_id IS NOT NULL AND f.asama = 'inceleme' AND f.tekrar = 0 AND f.yayim_durum = 'yok'
  AND f.model_durum IN ('cevrimdisi_bekliyor','cevrimdisi_gecti'))
  AND EXISTS (SELECT 1 FROM fabrika_sahip_kabul k WHERE k.soru_id = soru.id
    AND k.icerik_h = soru.h AND k.a = soru.a AND k.x = soru.x AND k.d = soru.d AND k.t = soru.t)
  AND NOT EXISTS (SELECT 1 FROM fabrika_uzman u WHERE u.soru_id = soru.id AND u.karar = 'red')
  AND NOT EXISTS (SELECT 1 FROM fabrika_not n WHERE n.soru_id = soru.id AND n.tur = 'uzman_bekliyor' AND n.durum = 'acik')
  AND NOT EXISTS (SELECT 1 FROM soru z WHERE z.h = soru.h AND z.id != soru.id AND z.durum IN ('banka','onayli'))`;

export async function sahipSema(d) {
  await d.prepare(`CREATE TABLE IF NOT EXISTS fabrika_sahip_kabul (
    id TEXT PRIMARY KEY, soru_id TEXT NOT NULL, surum INTEGER NOT NULL,
    icerik_h TEXT NOT NULL, tam_h TEXT NOT NULL, a INTEGER NOT NULL, x TEXT NOT NULL, d INTEGER NOT NULL, t TEXT NOT NULL,
    kaydeden TEXT NOT NULL, aciklama TEXT NOT NULL, kayit INTEGER NOT NULL)`).run();
  await d.prepare("CREATE INDEX IF NOT EXISTS fabrika_sahip_soru ON fabrika_sahip_kabul (soru_id, kayit)").run();
  await d.prepare("CREATE TRIGGER IF NOT EXISTS fabrika_sahip_degistirme BEFORE UPDATE ON fabrika_sahip_kabul BEGIN SELECT RAISE(ABORT, 'sahip_kabulu_degistirilemez'); END").run();
  await d.prepare("CREATE TRIGGER IF NOT EXISTS fabrika_sahip_silme BEFORE DELETE ON fabrika_sahip_kabul BEGIN SELECT RAISE(ABORT, 'sahip_kabulu_degistirilemez'); END").run();
}

export async function sahipKabulu(env, { soruId, kaydeden, aciklama, onay } = {}) {
  if (onay !== 'ogretmen-onayi-yok-proje-sahibi-sorumlulugu') return { ok: false, neden: 'acik_onay_eksik' };
  const id = String(soruId || '').trim(), kim = String(kaydeden || '').trim(), not = String(aciklama || '').trim();
  if (!kim || not.length < 20) return { ok: false, neden: 'kayit_bilgisi_eksik' };
  const r = await env.DB.prepare(`SELECT f.surum, f.pilot_id, f.tekrar, f.yayim_durum, f.asama, f.model_durum,
    s.durum, s.h, s.a, s.x, s.d, s.t FROM fabrika_soru f JOIN soru s ON s.id = f.soru_id WHERE s.id = ?`).bind(id).first();
  if (!r || !r.pilot_id || r.durum !== 'taslak' || r.yayim_durum !== 'yok' || r.tekrar || r.asama !== 'inceleme'
    || !['cevrimdisi_bekliyor', 'cevrimdisi_gecti'].includes(r.model_durum)) return { ok: false, neden: 'aday_uygun_degil' };
  const kayit = 'sk-' + rastgele(6);
  await env.DB.prepare(`INSERT INTO fabrika_sahip_kabul
    (id, soru_id, surum, icerik_h, tam_h, a, x, d, t, kaydeden, aciklama, kayit)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`).bind(kayit, id, r.surum, r.h, await tamHash(r), r.a, r.x, r.d, r.t,
      kim.slice(0, 120), not.slice(0, 1000), Date.now()).run();
  return { ok: true, id: kayit, tur: 'proje_sahibi_kabulu', uzman_onayi: false };
}

/* ---- Yayından geri çekme: denetlenebilir, değiştirilemez kayıt. Soru silinmez; durum 'geri_cekildi' olur ve /api/sorular ('onayli' süzer) artık sunmaz. ---- */
export async function geriCekmeSema(d) {
  await d.prepare(`CREATE TABLE IF NOT EXISTS fabrika_geri_cekme (
    id TEXT PRIMARY KEY, soru_id TEXT NOT NULL, once_durum TEXT NOT NULL, icerik_h TEXT, gerekce TEXT NOT NULL, kaydeden TEXT NOT NULL, kayit INTEGER NOT NULL)`).run();
  await d.prepare("CREATE TRIGGER IF NOT EXISTS fabrika_geri_cekme_degistirme BEFORE UPDATE ON fabrika_geri_cekme BEGIN SELECT RAISE(ABORT, 'geri_cekme_degistirilemez'); END").run();
  await d.prepare("CREATE TRIGGER IF NOT EXISTS fabrika_geri_cekme_silme BEFORE DELETE ON fabrika_geri_cekme BEGIN SELECT RAISE(ABORT, 'geri_cekme_degistirilemez'); END").run();
}

export async function geriCek(env, { soruId, kaydeden, gerekce } = {}) {
  const id = String(soruId || "").trim(), kim = String(kaydeden || "").trim(), neden = String(gerekce || "").trim();
  if (!id || !kim || neden.length < 20) return { ok: false, neden: "kayit_bilgisi_eksik" };
  const r = await env.DB.prepare("SELECT s.durum, s.h, f.yayim_durum FROM soru s JOIN fabrika_soru f ON f.soru_id = s.id WHERE s.id = ?").bind(id).first();
  if (!r || r.durum !== "onayli" || r.yayim_durum !== "onayli") return { ok: false, neden: "yayinda_degil" };
  const kayit = "gc-" + rastgele(6), simdi = Date.now();
  await env.DB.batch([
    env.DB.prepare("INSERT INTO fabrika_geri_cekme (id, soru_id, once_durum, icerik_h, gerekce, kaydeden, kayit) VALUES (?, ?, 'onayli', ?, ?, ?, ?)").bind(kayit, id, r.h, neden.slice(0, 1000), kim.slice(0, 120), simdi),
    env.DB.prepare("UPDATE soru SET durum = 'geri_cekildi', karar = ? WHERE id = ? AND durum = 'onayli'").bind(simdi, id),
    env.DB.prepare("UPDATE fabrika_soru SET yayim_durum = 'geri_cekildi', asama = 'geri_cekildi', guncelleme = ? WHERE soru_id = ? AND yayim_durum = 'onayli'").bind(simdi, id)
  ]);
  const son = await env.DB.prepare("SELECT durum FROM soru WHERE id = ?").bind(id).first();
  return son && son.durum === "geri_cekildi" ? { ok: true, id: kayit, durum: "geri_cekildi" } : { ok: false, neden: "geri_cekme_uygulanmadi" };
}
