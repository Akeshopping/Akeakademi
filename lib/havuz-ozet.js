// Soru içerik özeti (index.html içindeki icerikOzeti ile BİREBİR aynı algoritma; testle kilitli) ve kaynaklar arası çatışma raporu.
export function icerikOzeti(q) {
  const s = JSON.stringify([String(q.q || "").trim(), (q.o || []).map(x => String(x).trim()), q.a, String(q.x || "").trim()]);
  let h = 0x811c9dc5; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619) >>> 0; }
  return h.toString(16).padStart(8, "0") + "-" + s.length;
}
/* kaynaklar: [{ ad, sorular: [...] }]. Dönüş: tekil kimlik sayısı, birleşen yinelemeler, çatışan kimlikler (farklı içerik), kaynak başına sayılar. */
export function havuzRaporu(kaynaklar) {
  const g = new Map(), sira = [], kaynakSay = {};
  for (const k of kaynaklar) {
    kaynakSay[k.ad] = k.sorular.length;
    for (const q of k.sorular) { if (!q || typeof q.id !== "string") continue; if (!g.has(q.id)) { g.set(q.id, []); sira.push(q.id); } g.get(q.id).push({ kaynak: k.ad, ozet: icerikOzeti(q), s: q.s, t: q.t }); }
  }
  let yinelenen = 0; const cakisma = [], birlesen = [];
  for (const id of sira) {
    const l = g.get(id);
    if (new Set(l.map(x => x.ozet)).size > 1) cakisma.push({ id, surumler: l }); else if (l.length > 1) { yinelenen += l.length - 1; birlesen.push({ id, kaynaklar: l.map(x => x.kaynak) }); }
  }
  return { kaynakSay, toplamSatir: Object.values(kaynakSay).reduce((a, b) => a + b, 0), tekilKimlik: sira.length, cozulebilirTekil: sira.length - cakisma.length, yinelenenBirlesti: yinelenen, birlesen, cakisma };
}
