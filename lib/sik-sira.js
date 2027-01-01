// AKE Akademi · şık karıştırma kuralı (tek kaynak). Aynı kural index.html (sikSirasi) ve mobile/lib/veri/sik_sira.dart içinde; tests/sik-karistirma.test.mjs üçünü aynı örneklerle sınar.
// 1) karisabilir(q): KUŞKUDA KARIŞTIRMA. Çözümde tek başına duran tek bir A-E harfi bile varsa, şıklar sayı ya da öncül sırasındaysa, bir şık başka şıkka değiniyorsa soru özgün sırada kalır.
//    Sunucu bunu çözümden hesaplar ve istemciye yalnız "ks: 1" işareti gönderir; doğru cevap ve çözüm çıkmaz. İşaretsiz soru karışmaz (eski sunucu, eski uygulama ve bilinmeyen durum güvenlidir).
// 2) sikSirasi(karisir, tohum): sıra rastgele değil, oturum ve soru kimliğinden hesaplanır; yarım kalan test ve aynı oturum her yerde aynı sırada açılır.
// Sunucuya her zaman ÖZGÜN şık numarası gider: puanlama, cevap anahtarı ve kayıtlar bu sıradan etkilenmez.
const HARF = /(^|[^\p{L}\p{N}])[A-E](?![\p{L}\p{N}])/u;
const SIRA_SOZU = /(^|[^\p{L}\p{N}])[a-e]\)|([iİ]lk|son|birinci|[iİ]kinci|üçüncü|dördüncü|beşinci|\d\.|yukarıdaki|aşağıdaki|üstteki|alttaki|önceki|sonraki)\s+(seçenek|şık)/iu;
const SIK_ATIF = /seçenek|şıkk|hepsi|hiçbiri|tümü|yukarıdaki|yalnız\s+[A-EI]|(^|\s)[A-E]\s+(ve|ile|veya|ya da)\s+[A-E]/iu;
const SIRALI = /^(Yalnız |I{1,3}V?(\s|,|$)|IV(\s|,|$)|Hiçbiri|Hepsi|Tümü)/;
const KOK_ATIF = /(^|[^\p{L}\p{N}])[A-E]\s+(seçene|şıkk)/u;
export function karisabilir(q) {
  if (!q || q.fix || !Array.isArray(q.o) || q.o.length !== 5 || typeof q.x !== "string" || !q.x.trim()) return false;
  const o = q.o.map(x => String(x).trim());
  if (new Set(o).size !== 5 || o.every(x => /^[−\-]?\d/.test(x)) || o.some(x => SIRALI.test(x) || SIK_ATIF.test(x))) return false;
  return !HARF.test(q.x) && !SIRA_SOZU.test(q.x) && !KOK_ATIF.test(String(q.q || "") + " " + String(q.p || ""));
}
export function sikSirasi(karisir, tohum) {
  const s = [0, 1, 2, 3, 4]; if (!karisir) return s;
  let h = 2166136261; const t = String(tohum); for (let i = 0; i < t.length; i++) h = Math.imul(h ^ t.charCodeAt(i), 16777619) >>> 0;
  for (let i = 4; i > 0; i--) { h ^= h << 13; h >>>= 0; h ^= h >>> 17; h ^= h << 5; h >>>= 0; const j = h % (i + 1); [s[i], s[j]] = [s[j], s[i]]; }
  return s;
}
