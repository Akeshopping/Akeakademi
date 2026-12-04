// AKE Akademi · /api/sorular öğrenci süzgeci: "numaralı öncül" sorusu olup şıkları bozuk görünen kayıtları gizler.
// Amaç (DEĞİŞMEDİ): kökte ≥2 numaralı ifade (I., II. / (I), (II)) varsa ve soru Romen şıklı (I, I ve II, Yalnız III …) bir öncül sorusuysa,
// ≥3 Romen şık bulunmalıdır; yoksa şıklar kaybolmuş/bozuk sayılır ve soru öğrenciye GÖSTERİLMEZ.
// Dar düzeltme (yanlış pozitifler):
//  1) "I. sözcük …", "II. cümlede …", "III) …" gibi numaraya atıf yapan şıklar da Romen şık sayılır (cümle/sözcük numaralama soruları).
//  2) Hiç Romen şıklı olmayan ve kökünde öncül işareti (hangileri / öncül / yukarıdaki(ler)) bulunmayan sorular (ör. "bu iki cümleyi birleştir")
//     öncül sorusu değildir; gizlenmez.
const NUMARALI = /(^|\n)\s*(I{1,3}|IV|V)[.)]\s|\((I{1,3}|IV|V)\)/g;
const ROMEN_SIK = /^(yalnız\s+)?(I{1,3}|IV|V)([\s,.)]|$)/i;
const ONCUL_ISARETI = /hangileri|öncül|yukarıdaki(ler)?(\s|$|[,.?!])/i;

export function numaraliBozukMu(q) {
  const metin = (q.p || "") + "\n" + q.q;
  if (((metin.match(NUMARALI)) || []).length < 2) return false;
  const siklar = Array.isArray(q.o) ? q.o : [];
  const romen = siklar.filter(x => ROMEN_SIK.test(String(x).trim())).length;
  if (romen >= 3) return false;
  if (romen === 0 && !ONCUL_ISARETI.test(q.q || "")) return false;
  return true;
}
