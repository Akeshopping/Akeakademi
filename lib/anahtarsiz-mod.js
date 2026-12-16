// V2 (merkezi sunucu soru havuzu) açıkken cevap anahtarı/çözüm, cevap kaydedilmeden HİÇBİR herkese açık uçtan çıkmaz.
// Bu dosya bilerek soru-api.js'den bağımsızdır: _middleware.js ve /api/sorular yalnız bu bayrağı okur, soru API'sine bağlanmaz.
export const v2Acik = env => !!env && String(env.AKE_SORU_V2 == null ? "" : env.AKE_SORU_V2).trim() === "1";
/* AKE_ESKI_ANAHTARLI_UC=1 yalnız bilinçli GERİ DÖNÜŞ içindir (eski anahtarlı yollar yeniden açılır). */
export const anahtarsizMod = env => v2Acik(env) && String(env.AKE_ESKI_ANAHTARLI_UC == null ? "" : env.AKE_ESKI_ANAHTARLI_UC).trim() !== "1";
/* Anahtarlı statik soru dosyası mı (/sorular/*.json)? Normalleştirilmiş yol ile karar verilir. */
export const soruDosyasiMi = (seg) => !!seg && seg.length >= 2 && String(seg[0]).toLowerCase() === "sorular" && /\.json$/i.test(String(seg[seg.length - 1]));
