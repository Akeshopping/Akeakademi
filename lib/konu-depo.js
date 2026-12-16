// AKE Akademi · Konu Anlatımı · ÖZEL İÇERİK DEPOSU (D1)
// AMAÇ: ücretli tam metin, cevap anahtarı ve kontrol blokları herkese açık Git deposuna GİRMEZ. Depoda yalnız şema, doğrulayıcı ve
// (isteğe bağlı) sha256 manifesti kalır; içerik ortama özel D1'de durur ve YALNIZ sunucunun yetki denetiminden SONRA okunur.
// Sürümleme: konu_icerik (id, surum) eklemeli; konu_icerik_aktif etkin sürümü gösterir; geri alma = göstergeyi önceki sürüme çevirmek.
// Bütünlük: her okumada sha256 yeniden hesaplanır; uyuşmazsa içerik SUNULMAZ (sunucu hatası).
export const DEPO_BAYRAK = "AKE_KONU_DEPO";
export const depoAcik = env => !!env && (env[DEPO_BAYRAK] === "1" || env[DEPO_BAYRAK] === 1);

async function sha256Hex(metin) {
  const b = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(metin));
  return [...new Uint8Array(b)].map(x => x.toString(16).padStart(2, "0")).join("");
}
const KIMLIK = /^[a-z0-9][a-z0-9-]{2,80}$/;

/* Yazma: yalnız yönetici betiği/CLI çağırır (HTTP ucu YOK). Tablo yoksa hata verir; çalışma anında tablo OLUŞTURMAZ. */
export async function depoEkle(env, konu, { kim, not } = {}) {
  if (!konu || !KIMLIK.test(String(konu.id || ""))) throw new Error("konu kimliği geçersiz");
  if (!kim) throw new Error("kim şart");
  const icerik = JSON.stringify(konu), h = await sha256Hex(icerik);
  const son = await env.DB.prepare("SELECT MAX(surum) AS s FROM konu_icerik WHERE id = ?").bind(konu.id).first();
  const surum = ((son && son.s) || 0) + 1, simdi = Date.now();
  await env.DB.batch([
    env.DB.prepare("INSERT INTO konu_icerik (id, surum, icerik, sha256, olusturma, kim, not_) VALUES (?, ?, ?, ?, ?, ?, ?)").bind(konu.id, surum, icerik, h, simdi, String(kim), not || null),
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
/* Okuma: etkin sürümlerin tamamı (katalog/arama için). Bozuk bir kayıt atlanır VE bildirilir; sessizce sunulmaz. */
export async function depoKonulari(env) {
  if (!depoAcik(env)) return { konular: [], bozuk: [] };
  let satirlar;
  try { ({ results: satirlar } = await env.DB.prepare("SELECT i.id, i.surum, i.icerik, i.sha256 FROM konu_icerik_aktif a JOIN konu_icerik i ON i.id = a.id AND i.surum = a.surum").all()); }
  catch (e) { if (/no such table/i.test(String(e && e.message))) return { konular: [], bozuk: [], tabloYok: true }; throw e; }
  const konular = [], bozuk = [];
  for (const r of satirlar || []) {
    if (await sha256Hex(r.icerik) !== r.sha256) { bozuk.push(r.id); continue; }
    try { const k = JSON.parse(r.icerik); k.depoSurum = r.surum; konular.push(k); } catch (e) { bozuk.push(r.id); }
  }
  return { konular, bozuk };
}
