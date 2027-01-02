// AKE Akademi · rozetler (sunucu hesabı). Kural sitedeki ROZET + rozetCtx ile AYNIDIR; ikisi de tests/ortak/rozet.json örnekleriyle sınanır.
// Neden sunucuda: rozetler `stats.badges` alanındadır ve uygulama `stats` yazmaz. Uygulama "bak" der; sunucu hesaptaki çalışmadan kazanılanı hesaplayıp ekler.
// Rozet yalnız EKLENİR, hiçbir zaman silinmez ve ilk kazanma zamanı değişmez. "Podyum" (pdm) ve "Türkiye ilk 10" (tr10) yalnız canlı deneme sonucundan gelir, burada verilmez.
const nesne = v => (v && typeof v === "object" && !Array.isArray(v) ? v : {}), sayi = v => (typeof v === "number" && Number.isFinite(v) ? v : 0);
const GUN = 86400000, gunNo = k => (/^\d{4}-\d{2}-\d{2}$/.test(k) ? Math.round(Date.parse(k + "T00:00:00Z") / GUN) : NaN);
export const KURAL = {
  ilk: c => c.q >= 1, q100: c => c.q >= 100, q500: c => c.q >= 500, q1000: c => c.q >= 1000, q5000: c => c.q >= 5000,
  s3: c => c.best >= 3, s7: c => c.best >= 7, s14: c => c.best >= 14, s30: c => c.best >= 30,
  dn1: c => c.den >= 1, dn5: c => c.den >= 5, cl1: c => c.canli >= 1, dk: c => c.fm >= 600, kes: c => c.q >= 200 && c.acc >= 80, yn: c => c.ogr >= 20
};
/* Bugünkü seri: haftada bir boş gün (Pazartesi–Pazar) seriyi bozmaz (site streakInfo) */
function seri(dolu, bugun) {
  let d = dolu.has(bugun) ? bugun : bugun - 1, n = 0; const kul = new Set(), hafta = g => Math.floor((g + 3) / 7);   // 1970-01-01 Perşembe
  for (let i = 0; i < 4000; i++, d--) { if (dolu.has(d)) n++; else if (!kul.has(hafta(d)) && dolu.has(d - 1)) kul.add(hafta(d)); else break; }
  return n;
}
/* simdiMs + tzDk: öğrencinin yerel günü */
export function rozetBaglami(stats, exams, mistakes, simdiMs, tzDk) {
  const gunler = nesne(nesne(stats).daily); let q = 0, c = 0, fm = 0, best = 0, dizi = 0, once = null; const dolu = new Set();
  for (const k of Object.keys(gunler).sort()) { const d = nesne(gunler[k]), g = gunNo(k); q += sayi(d.q); c += sayi(d.c); fm += sayi(d.fm); if (!Number.isFinite(g) || !sayi(d.q)) continue; dolu.add(g); dizi = once === g - 1 ? dizi + 1 : 1; once = g; best = Math.max(best, dizi); }
  const E = Array.isArray(nesne(exams).exams) ? exams.exams.filter(e => e && typeof e === "object") : [];
  return { q, acc: q ? Math.round(100 * c / q) : 0, fm, best: Math.max(best, seri(dolu, Math.floor((simdiMs + (tzDk || 0) * 60000) / GUN))), den: E.filter(e => e.kind === "exam").length, canli: E.filter(e => String(e.id).startsWith("canli:")).length,
    ogr: Object.values(nesne(nesne(mistakes).mistakes)).filter(m => m && m.learned).length };
}
export const kazanilan = ctx => Object.keys(KURAL).filter(id => KURAL[id](ctx));
/* Hesaptaki çalışmadan yeni kazanılan rozetleri ekler (POST /api/soru/rozet). İlerleme kaydından bağımsızdır: burada bir hata olursa çalışma kaydı etkilenmez.
   İstemci hangi rozeti kazandığını SÖYLEYEMEZ; yalnız "bak" der. Yazma, okunan sürüm şartıyladır: araya giren cihazın yazması ezilmez, belge yeniden okunur. */
export async function rozetIsle(env, kid, tzDk) {
  for (let deneme = 0; deneme < 6; deneme++) {
    const { results } = await env.DB.prepare("SELECT alan, json, u FROM veri WHERE kid = ? AND alan IN ('stats', 'exams', 'mistakes')").bind(kid).all(), b = {};
    let u = 0; for (const r of results || []) { try { b[r.alan] = JSON.parse(r.json); } catch (e) { if (r.alan === "stats") return { durum: 503, kod: "gecici", mesaj: "" }; } if (r.alan === "stats") u = r.u; }
    const stats = b.stats; if (!stats || typeof stats !== "object" || Array.isArray(stats)) return { rozetler: {}, yeni: [] };
    const var_ = nesne(stats.badges), simdi = Date.now(), yeni = kazanilan(rozetBaglami(stats, b.exams, b.mistakes, simdi, tzDk)).filter(id => !var_[id]);
    if (!yeni.length) return { rozetler: var_, yeni };
    stats.badges = { ...var_, ...Object.fromEntries(yeni.map(id => [id, simdi])) }; stats._u = Math.max(simdi, u + 1);
    const ham = JSON.stringify(stats); if (ham.length > 262144) return { durum: 413, kod: "buyuk", mesaj: "" };
    const y = await env.DB.prepare("UPDATE veri SET json = ?, u = ? WHERE kid = ? AND alan = 'stats' AND u = ?").bind(ham, stats._u, kid, u).run();
    if ((y.meta ? y.meta.changes : y.changes) > 0) return { rozetler: stats.badges, yeni };
  }
  return { durum: 503, kod: "mesgul", mesaj: "Şu an yoğun, tekrar dene." };
}
