// AKE Akademi · Konu Anlatımı · ÜCRETSİZ TAM KONU belirlemesi.
// Kural: her dersin ücretsiz (giriş gerektiren) tam konusu BURADA açıkça adı yazılmış konu kimliğidir; liste sırasına (`sira`) BAĞLI DEĞİLDİR.
// Yeni bir konu listenin başına eklense ya da sira değişse bile ücretsiz erişim değişmez. Değiştirmek için bu dosya değişir (git geçmişi + aşağıdaki kayıt).
export const UCRETSIZ_TAM_KONU = {
  mat: "tyt-mat-uslu-sayilar",
  turkce: "tyt-turkce-ses-olaylari",
  tarih: "tyt-tarih-milli-mucadele-hazirlik"
};
/* Değişiklik kaydı (en yeni sonda). Her satır: tarih, ders, konu, neden, karar sahibi. Test: haritayla birebir uyumlu olmalı. */
export const UCRETSIZ_DEGISIKLIK = [
  { tarih: "2026-12-16", ders: "mat", konu: "tyt-mat-uslu-sayilar", neden: "ilk pilot konu", karar: "taslak; sahibin onayı bekliyor" },
  { tarih: "2026-12-16", ders: "turkce", konu: "tyt-turkce-ses-olaylari", neden: "ilk pilot konu", karar: "taslak; sahibin onayı bekliyor" },
  { tarih: "2026-12-16", ders: "tarih", konu: "tyt-tarih-milli-mucadele-hazirlik", neden: "ilk pilot konu", karar: "taslak; sahibin onayı bekliyor" }
];
