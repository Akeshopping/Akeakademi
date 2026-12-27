// AKE Akademi · öğrenciden bağımsız yanıtlar için ortak önbellek (Cloudflare Cache API + aynı anda tek hesaplama)
// KURAL: yalnız HERKESE AYNI olan yanıt buraya girer. Oturum, çerez, hesap kimliği, kota ya da cevap anahtarı içeren hiçbir şey konmaz.
// Anahtar istek adresinden değil kodda sabit addan üretilir; böylece adres oyunuyla başka içerik önbelleğe sokulamaz (cache poisoning).
const suren = new Map();
export async function ortakYanit(ad, saniye, uret, { waitUntil } = {}) {
  if (!/^[a-z0-9-]{1,40}$/.test(ad)) throw new Error("önbellek adı");
  const kasa = typeof caches !== "undefined" && caches.default ? caches.default : null, k = new Request("https://onbellek.akeakademi.invalid/" + ad);
  if (kasa) { const v = await kasa.match(k).catch(() => null); if (v) return new Response(v.body, v); }
  let p = suren.get(ad);
  if (!p) { p = (async () => { const r = await uret(); return { s: r.status, h: [...r.headers], b: await r.arrayBuffer() }; })(); suren.set(ad, p); p.finally(() => suren.delete(ad)).catch(() => { }); }
  const { s, h, b } = await p, yap = () => new Response(b.slice(0), { status: s, headers: h });
  if (kasa && s === 200) { const y = yap(); if (y.headers.has("set-cookie")) throw new Error("çerezli yanıt önbelleğe konmaz"); y.headers.set("cache-control", "public, max-age=" + saniye); const is = kasa.put(k, y).catch(e => console.error("önbellek", e && e.message)); if (waitUntil) waitUntil(is); else await is; }
  return yap();
}
