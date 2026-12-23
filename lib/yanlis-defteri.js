// AKE Akademi · hesaptaki "yanlış defteri" belgesi (mistakes) · site index.html addMistake() / tekrarDogru() / trimState() ile AYNI kural ve biçim.
//   mistakes[id] = { q: {id,s,t,d,q,o,a,x,p?,fig?}, n: kaç kez yanlış/boş, ts, ok: tekrarda doğru sayısı, learned, last: seçim (-1 boş), dk: sıradaki tekrar günü, e: [olay kimlikleri] }
//   e: her yanlışın kısa kimliği. Site iki cihazın kaydını birleştirirken kimlikleri toplar; böylece n eş zamanlı yanlışlarda eksik, yeniden denemede fazla çıkmaz.
// Uygulamada çözülen sorular için SUNUCU yazar (ilerleme işlemiyle aynı batch'te, lib/ilerleme.js); istemci cevap anahtarını taşımak zorunda kalmaz, kayıt bir kez işlenir.
// Cevap ve çözüm deftere yalnız soru CEVAPLANDIKTAN (denemede bitişten) sonra girer.
export const TEKRAR_GUN = [1, 3, 7], TEKRAR_HEDEF = 3, DEFTER_EN_COK = 250, DEFTER_BAYT = 230000, OLAY_EN_COK = 40;
const sayi = v => (typeof v === "number" && Number.isFinite(v) ? Math.trunc(v) : 0);
const gun = (ms, tz, n = 0) => new Date(ms + (tz || 0) * 60000 + n * 86400000).toISOString().slice(0, 10);

function kopya(r) {   // r: { id, ders, konu, d, govde, a, x }
  let g; try { g = JSON.parse(r.govde); } catch (e) { return null; }
  if (!g || typeof g.q !== "string" || !Array.isArray(g.o) || g.o.length !== 5 || !Number.isInteger(r.a)) return null;
  const q = { id: r.id, s: r.ders, t: r.konu, d: r.d, q: g.q, o: g.o.map(String), a: r.a, x: String(r.x || "") };
  if (typeof g.p === "string" && g.p) q.p = g.p;
  if (g.fig) q.fig = g.fig; if (g.fix) q.fix = 1; if (g.src) q.src = g.src;
  return q;
}
/* Kimliği olmayan (eski sürümde yazılmış) kaydın son yanlışına zamanından kimlik verilir; eski sekme aynı kaydı yeniden gönderirse tanınır (lib/eski-sekme.js). */
export const zamanKimlik = ts => "t" + Math.max(0, sayi(ts)).toString(36);
/* Olay kimliği oturumdan ve sorudan türer: aynı cevap hangi yoldan yeniden işlenirse işlensin aynı kimliği alır. Verilmediyse rastgeledir. */
const olaylar = (m, olay) => {
  const e = m && Array.isArray(m.e) ? m.e.filter(x => typeof x === "string" && x.length <= 40) : m ? [zamanKimlik(m.ts)] : [], k = olay ? String(olay).slice(-16) : Math.random().toString(36).slice(2, 9);
  return [...e, k].slice(-OLAY_EN_COK);
};
/* satirlar: { ...soru, secim (null = boş), dogru, olay? }, ms: cevap zamanı. Belge değiştiyse yeni nesne, değişmediyse null döner. */
export function defterIsle(doc, satirlar, tz) {
  const d = doc && typeof doc === "object" && !Array.isArray(doc) ? JSON.parse(JSON.stringify(doc)) : {};
  const M = d.mistakes && typeof d.mistakes === "object" && !Array.isArray(d.mistakes) ? d.mistakes : {};
  let degisti = false;
  for (const r of satirlar) {
    const m = Object.prototype.hasOwnProperty.call(M, r.id) ? M[r.id] : null, ms = r.ms;
    if (r.secim != null && r.dogru) {
      if (!m || m.learned || (m.dk || gun(sayi(m.ts) || ms, tz)) > gun(ms, tz)) continue;   // yalnız tekrar zamanı geldiyse ilerler
      m.ok = Math.min(TEKRAR_HEDEF, sayi(m.ok) + 1);
      if (m.ok >= TEKRAR_HEDEF) m.learned = true; else m.dk = gun(ms, tz, TEKRAR_GUN[m.ok] || 7);
      degisti = true; continue;
    }
    const q = kopya(r); if (!q) continue;
    Object.defineProperty(M, r.id, { value: { q, n: (m ? sayi(m.n) : 0) + 1, ts: Math.max(ms, m ? sayi(m.ts) : 0), ok: 0, learned: false, last: r.secim == null ? -1 : r.secim, dk: gun(ms, tz, TEKRAR_GUN[0]), e: olaylar(m, r.olay) }, enumerable: true, configurable: true, writable: true });
    degisti = true;
  }
  if (!degisti) return null;
  d.mistakes = M; return defterKirp(d);
}
export function defterKirp(d) {
  const M = d.mistakes;
  /* site ile aynı sınır: en çok 250 kayıt ve 230 KB; önce öğrenilenler, sonra en eskiler düşer */
  const sil = Object.keys(M).sort((a, b) => (M[a].learned ? 0 : 1) - (M[b].learned ? 0 : 1) || sayi(M[a].ts) - sayi(M[b].ts));
  let n = sil.length, i = 0;
  while (n > DEFTER_EN_COK) { delete M[sil[i++]]; n--; }
  while (n > 0 && new TextEncoder().encode(JSON.stringify(d)).length > DEFTER_BAYT) for (let k = 0; k < 10 && n > 0; k++) { delete M[sil[i++]]; n--; }
  return d;
}
/* "Bu alanlar hâlâ okunan sürümde" şartı (batch'in İLK komutuna eklenir). Sağlanırsa aynı işlemdeki sonraki koşullu yazmaların başarısı garantidir;
   sağlanmazsa hiçbir komut yazmaz ve çağıran baştan dener. Böylece defterdeki n sayısı yeniden denemede iki kez artmaz. */
export function surumSarti(kid, surumler) {
  let sql = ""; const bag = [];
  for (const [alan, s] of surumler) {
    sql += s ? " AND EXISTS (SELECT 1 FROM veri v2 WHERE v2.kid = ? AND v2.alan = ? AND v2.u = ?)" : " AND NOT EXISTS (SELECT 1 FROM veri v2 WHERE v2.kid = ? AND v2.alan = ?)";
    bag.push(kid, alan, ...(s ? [s.u] : []));
  }
  return { sql, bag };
}
/* Defter güncellemesini hazırlar: { surum: okunan satır, komut(sart) }. Değişecek bir şey yoksa null. Bozuk belge ilerlemeyi durdurmaz, üzerine de yazılmaz. */
export async function defterHazirla(env, kid, satirlar, tz) {
  const P = q => env.DB.prepare(q);
  const cur = await P("SELECT json, u FROM veri WHERE kid = ? AND alan = 'mistakes'").bind(kid).first();
  let doc = {}; if (cur) { try { doc = JSON.parse(cur.json); } catch (e) { return null; } if (!doc || typeof doc !== "object" || Array.isArray(doc)) return null; }
  const yeni = defterIsle(doc, satirlar, tz); if (!yeni) return null;
  const u = Math.max(Date.now(), (cur ? cur.u : 0) + 1); yeni._u = u; const ham = JSON.stringify(yeni);
  return { surum: cur, komut: ({ sql, bag }) => cur
    ? P(`UPDATE veri SET json = ?, u = ? WHERE kid = ? AND alan = 'mistakes' AND u = ?${sql}`).bind(ham, u, kid, cur.u, ...bag)
    : P(`INSERT INTO veri (kid, alan, json, u) SELECT ?, 'mistakes', ?, ? WHERE NOT EXISTS (SELECT 1 FROM veri WHERE kid = ? AND alan = 'mistakes')${sql}`).bind(kid, ham, u, kid, ...bag) };
}
/* Hesabın kendi defterindeki soru kimlikleri ("yanlışlarımı yeniden çöz" yalnız bunlardan oturum açar) */
export async function defterKimlikleri(env, kid) {
  const r = await env.DB.prepare("SELECT json FROM veri WHERE kid = ? AND alan = 'mistakes'").bind(kid).first();
  try { const m = JSON.parse(r.json).mistakes; return new Set(m && typeof m === "object" ? Object.keys(m) : []); } catch (e) { return new Set(); }
}
