// Eğitmen kararı beklenirken YENİ seçimlere girmeyen sorular. Kayıt silinmez ve değişmez; listeden çıkarınca soru kendiliğinden geri gelir.
// - Site havuzuna (/api/sorular) ve uygulamanın soru seçimine girmez, konu sayılarında sayılmaz.
// - Açık kalmış testte, yanlış defterinde ve geçmiş sonuçta durur: öğrencinin kaydı bozulmaz.
// Bu küme: "TYT Matematik · YKS ileri düzey karma" altında duran, etiket önerisine göre AYT konusu olan 11 soru (docs/mat-200-etiket-oneri-inceleme.md). Eğitmen kararı YOKTUR.
export const BEKLEYEN_SORU = Object.freeze(["003", "010", "011", "012", "013", "014", "016", "017", "018", "019", "020"].map(n => "AKE-MAT-200-YKS-" + n));
const kume = new Set(BEKLEYEN_SORU);
export const bekliyorMu = id => kume.has(id);
export const BEKLEYEN_DEGIL = BEKLEYEN_SORU.length ? `id NOT IN (${BEKLEYEN_SORU.map(i => "'" + i.replace(/'/g, "''") + "'").join(",")})` : "1 = 1";   // sabit liste; kullanıcı girdisi içermez
