# Mobil uygulamanın sunucu uçları 2027-01

Hiçbir adım bu belgeyle başlamaz; canlı yayın ayrı onay ister. Tabanı web adayıdır (#146). Site kodu değişmez; tek görünür fark, başka cihazın kaydı artık ezilmez.

| Uç | Uygulama ne için kullanır |
|---|---|
| `oturum` · `karisik` | Karışık test: dersleri sunucu öğrencinin alanına göre seçer, önce çözülmemişler |
| `oturum` · `tekrar`, `haric` | Yanlışını yeniden çöz (yalnız kendi defterinden), benzer soru |
| `ilerleme` | Uygulamadaki yanlış ve boşları hesabın Yanlış Defteri'ne aynı işlemde yazar |
| `rozet` | Hesaptaki çalışmadan kazanılan rozetleri ekler; istemci rozet adı gönderemez |
| `ozet` · `bildirilen` | Hesabın bildirdiği soru sayısı; ortak önbelleğe girmez |
| `hesap/veri/<alan>` | Site ve uygulama aynı hesapta sırayla yazınca kayıtlar birleşir; açık kalmış sekme uygulamanın planını, yanlışını, denemesini, kartını silemez |
| Soru · `ks` | "Şıkları karışabilir" işareti; cevap bilgisi taşımaz |

**D1:** ayrı geçiş gerekmez. #143 ve #145 geçişleri yeter (`tests/mobil-sunucu-gecis.test.mjs`, canlıda okunan şemayla). `migrations/karisik-2027-01` (#144) yalnız eğitmen onaylı havuz (#142) içindir, bu yolda uygulanmaz.

**Sıra:** D1 geçişi → `AKE_SORU_V2=1` → web yayını → bu sunucu → uygulama paketi. Bu sunucu yayınlanmadan mağaza paketi karışık testi açamaz (400).

## Mağaza inceleme hesabı

Kapalı gelir. İnceleyici e-posta kodunu göremediği için üç Cloudflare ayarı **birlikte** verilirse yalnız o adresin kodu sabittir: `AKE_INCELEME_EPOSTA`, `AKE_INCELEME_KOD` (Secret, 8 rakam), `AKE_INCELEME_BITIS` (en çok 60 gün sonrası, örn. `2027-02-15`). Kod yine tek kullanımlık, 10 dakika geçerli ve 5 denemeliktir; adres yönetici olamaz. İnceleme bitince üç ayar silinir.
