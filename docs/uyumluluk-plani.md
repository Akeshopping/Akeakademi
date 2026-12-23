# Uyumluluk planı: Anthropic, Cloudflare ve öğrenci verileri

23 Aralık 2026. Taslak; kod ya da yayın içermez. Bu bir hukuki görüş değildir. **[U]** ile işaretli maddeleri bir KVKK uzmanı cevaplamalı, **[S]** ile işaretlileri yalnız hesap sahibi (sen) bilebilir.

## Özet

| Konu | Durum |
| --- | --- |
| Hangi veri nereye gidiyor | Kodla doğrulandı |
| Anthropic ve Cloudflare veri işleme ekleri | Genel şartlarının parçası olarak yayımlanıyor. Senin hesaplarında kabul edildiği **doğrulanmadı** [S] |
| KVKK'nın kendi standart sözleşmesi | İmzalandığına dair **kayıt görülmedi** [S]. İmzalanmamış kabul edilmeli |
| Yurt dışına aktarım dayanağı | **Eksik** |
| Saklama süreleri | Kısmen biliniyor; sipariş kayıtlarının süresi tanımlı değil |
| 18 yaş altı | Yaş sorusu, veli onayı ve AI için çocuk güvenliği kuralı **yok** |

Sonuç: canlı metindeki "standart sözleşmeler gibi uygun güvencelerle yapılır" cümlesinin arkasında bugün gösterilebilecek bir belge yok. #98 bu cümleyi çıkarıyor, ama eksiği gidermiyor.

## 1. Gerçek veri akışı

Kaynak: main `f390054b` kodu. AI bölümü ayrıca testle yakalandı (#98, `tests/ai-veri-akisi*.mjs`).

| Alıcı | Ne gidiyor | Ne zaman | Nerede |
| --- | --- | --- | --- |
| Anthropic (`api.anthropic.com`) | Sohbet: son 16 mesaj, varsa fotoğraf, alan, hedef, kalan gün, günlük hedef, en zayıf 4 konu. Plan: aynı özet. Deneme yorumu: netler ve yanlış konular. Açıklama: soru ve öğrencinin cevabı | Yalnız AI özelliği kullanılınca | Yurt dışı |
| Cloudflare (barındırma, D1) | Bütün hesap verisi: e-posta, ad, Google kimliği, çözümler, denemeler, plan, sınıf ve lig, sipariş kayıtları. Bağlantı sırasında IP ve tarayıcı bilgisi | Her kullanım | Yurt dışı; veritabanının yeri [S] |
| Resend | E-posta adresi, giriş kodu, erişim kodu, geri bildirim metni | Giriş, sipariş, geri bildirim | ABD |
| Google | Giriş doğrulaması; bizim tarafa ad, e-posta ve kimlik gelir | Yalnız Google ile giriş | Yurt dışı |
| Tarayıcı bildirim hizmetleri | Bildirim adresi ve metni | Yalnız izin verilirse | Yurt dışı |
| Shopier | Ödeme ve iletişim bilgisi; bize sipariş kaydı döner | Yalnız satın alınca | [S] |

**Anthropic'e gitmeyenler (testle doğrulandı):** ad, e-posta, hesap kimliği, IP, tarayıcı bilgisi, fotoğrafın konum bilgisi. Öğrenci bunları mesajına kendisi yazarsa gider; engellenmiyor.

## 2. Sağlayıcı sözleşmeleri

| Sağlayıcı | Yayımlanan belge | Ne sağlar | Ne sağlamaz |
| --- | --- | --- | --- |
| Anthropic | Veri işleme eki, ticari şartların parçasıdır; şartlar kabul edilince kabul edilmiş sayılır ([kaynak](https://privacy.claude.com/en/articles/7996862-how-do-i-view-and-sign-your-data-processing-addendum-dpa)) | AB standart sözleşme maddeleri | KVKK standart sözleşmesi değildir |
| Cloudflare | Veri işleme eki, self-servis abonelikte de ana sözleşmenin parçasıdır ([kaynak](https://www.cloudflare.com/cloudflare-customer-dpa/)) | AB ve İngiltere aktarım maddeleri, alt işleyen bildirimi | Türkiye ya da KVKK geçmiyor |
| Resend | Veri işleme eki kullanım şartlarına bağlı ([kaynak](https://resend.com/legal/dpa)) | Aktarım maddeleri | KVKK belgesi görülmedi |

**Yanıltıcı olmaması için:** "AB standart sözleşmesi var" demek "KVKK'ya uygun aktarım var" demek değildir. Metinlerde ikisi karıştırılmamalı.

Senin toplaman gerekenler [S]:
- [ ] Anthropic Console: hesabın kime ait olduğu, kabul edilen şartların adı ve tarihi
- [ ] Cloudflare: hesap türü (Free ya da Paid), kabul edilen sözleşme ve tarihi
- [ ] Resend ve Google Cloud için aynısı
- [ ] Bu dört şirketle ayrıca imzalanmış bir belge var mı

## 3. Yurt dışına aktarım dayanağı

KVKK madde 9'a göre sıra: yeterlilik kararı, o yoksa uygun güvence, o da yoksa yalnız arızi durumlar için istisnalar. Sürekli kullanılan barındırma ve AI hizmeti arızi sayılmaz varsayımıyla ilerlenmeli [U]; bu yüzden öğrenciden "açık rıza" kutusu almak tek başına çözüm olarak görülmemeli.

| Yol | Gereken | Engel |
| --- | --- | --- |
| Kurul'un standart sözleşmesi (büyük olasılıkla 2 numaralı: veri sorumlusundan veri işleyene) | Metin değiştirilmeden kullanılır, Türkçe metinde iki tarafın yetkili imzası bulunur, imzadan sonra **beş iş günü** içinde Kurum'a bildirilir ([metinler](https://www.kvkk.gov.tr/Icerik/7929/Standart-Sozlesmeler), [duyuru](https://www.kvkk.gov.tr/Icerik/8170/Yurt-Disina-Kisisel-Veri-Aktariminda-Kullanilacak-Standart-Sozlesmelerde-Dikkat-Edilmesi-Gereken-Hususlara-Iliskin-Kamuoyu-Duyurusu)) | Anthropic ve Cloudflare'in küçük bir hesapla bunu imzalayacağı belli değil; yazılı sorulmalı |
| Yazılı taahhütname ve Kurul izni | Başvuru | Süre belirsiz [U] |
| Aktarımı azaltmak | Aşağıdaki teknik adımlar | Sıfıra indirmez |

Sağlayıcı imzalamazsa seçenekler: bu şartı karşılayan başka bir sağlayıcı ya da aracı, Türkiye'de barındırma, AI özelliğini kapatmak veya 18 yaş altına kapatmak. Karar uzman görüşünden sonra verilmeli.

## 4. Saklama süreleri

| Kayıt | Bugün | Kaynak | Öneri |
| --- | --- | --- | --- |
| Hesap ve çalışma verisi | Hesap silinene kadar; silinince aynı işlemde silinir | Kod | Uzun süre girilmeyen hesaplar için süre belirle [S] |
| Silinen verinin geri dönüş yedeği | Cloudflare planına göre 7 ya da 30 gün | [Cloudflare D1](https://developers.cloudflare.com/d1/reference/time-travel/) | Metinde yaz (#98'de var) |
| Sipariş kaydı (e-posta, ad, tutar, Shopier'in gönderdiği ham kayıt) | **Süresiz.** Hesap silinince de kalır | Kod | Yasal süreyi uzmanla belirle [U]; ham kaydı kısalt |
| Oturum | En çok 60 gün | Kod | Yeterli |
| İstek sınırı kaydı | IP'nin kendisi değil, gizli anahtarla karılmış özeti; süresi dolunca silinir | Kod | Yeterli |
| AI sohbeti, bizde | Saklanmaz; cihazda durur | Kod ve test | Yeterli |
| AI sohbeti, Anthropic'te | 30 gün içinde silinir; kural ihlali şüphesi, yasal zorunluluk ve ayrı anlaşma hariç | [Anthropic](https://privacy.claude.com/en/articles/7996866-how-long-do-you-store-my-organization-s-data) | "Sıfır saklama" anlaşması [istenebilir](https://platform.claude.com/docs/en/manage-claude/api-and-data-retention.md) |
| Gönderilen e-postalar, Resend'de | Free, Pro ve Scale planlarında 30 gün; ABD'de saklanır | [Resend](https://resend.com/security/gdpr) | Metinde yaz |
| Cloudflare erişim kayıtları | Doğrulanmadı | | Panelden bak [S] |

Kodda bulunan küçük sorun: sipariş elle tamamlanınca sunucu günlüğüne yöneticinin e-postası yazılıyor (`siparis-tamamla`). Kaldırılması önerilir.

## 5. 18 yaş altı kullanıcılar

YKS'ye hazırlananların önemli bir bölümü lise öğrencisidir; 18 yaş altı istisna değil, ana kullanıcı grubu sayılmalı.

Anthropic, ürünü küçüklerin doğrudan kullandığı kuruluşlardan şunları istiyor ([kaynak](https://support.claude.com/en/articles/9307344)). Uyulmaması hesabın kapatılmasına kadar gidebilir.

| Beklenen | Bugün | Gereken iş |
| --- | --- | --- |
| Yapay zekâyla konuşulduğunun söylenmesi | "AI öğretmen" adı var; açık cümle yok | Sohbetin üstüne kısa, kalıcı bir cümle |
| Yaş doğrulama ya da benzeri önlem | Yok | Üyelikte yaş aralığı sorusu; doğum tarihi istemeden |
| İçerik denetimi ve filtre | Yalnız modelin kendi korumaları ve "ders dışı isteklerde YKS'ye dön" kuralı | Sunucuda sabit güvenlik kuralı ve giriş denetimi |
| İzleme ve bildirme | AI cevabı için bildirme düğmesi doğrulanmadı | "Bu cevabı bildir" |
| Zor durumda yönlendirme | AI kurallarında yok | Kendine zarar, istismar, şiddet ifadelerinde dersi bırakıp güvenilir bir yetişkine ve acil yardıma yönlendiren kural |
| Yasalara uyum beyanı | Yok | Bölüm 3 ve veli onayı çözülünce |
| Küçükler için eğitici bilgi | Yok | "Mesajına adını, okulunu, telefonunu yazma" uyarısı |

Önemli teknik ayrıntı: güvenlik kuralları bugün tarayıcıda yazılıp gönderiliyor; değiştirilmiş bir istemci atlayabilir. Kural **sunucuda** (`functions/api/ai.js`) olmalı.

Veli onayı [U]: hangi yaşta, hangi işlem için, nasıl alınacağı uzmana sorulmalı. KVKK'nın [çocuklar ve ürün geliştirenler](https://www.kvkk.gov.tr/Icerik/8030/Urun-ve-Hizmet-Gelistirenler-Tarafindan-Dikkat-Edilmesi-Gerekenler-Brosur-) ile [yapay zekâ ve ebeveynler](https://www.kvkk.gov.tr/Icerik/8580/yapay-zeka-araclari-kullanan-cocuklar-icin-ebeveynlere-yonelik-tavsiyeler) sayfaları var; içerikleri bu ortamdan okunamadı, uzmanla birlikte bakılmalı.

## 6. İş sırası

| Sıra | İş | Kim | Yayını engeller mi |
| --- | --- | --- | --- |
| 1 | Bölüm 2'deki dört hesap belgesini topla | Sen | Evet |
| 2 | KVKK uzmanına bu planı ve #98'i ver; [U] soruları cevaplansın | Sen | Evet |
| 3 | Anthropic, Cloudflare ve Resend'e yaz: "KVKK 2 numaralı standart sözleşmeyi imzalıyor musunuz?" | Sen; metni hazırlayabilirim | Evet |
| 4 | Sunucuda çocuk güvenliği kuralı, AI bildirimi, kişisel bilgi uyarısı | Ayrı PR, onayınla | AI için evet |
| 5 | Yaş aralığı ve veli onayı akışı | Uzman cevabından sonra ayrı PR | Evet |
| 6 | Sipariş kaydı saklama süresi ve günlük düzeltmesi | Ayrı PR | Hayır |
| 7 | #98 metnini gerçek dayanakla tamamla, son okuma, yayın onayı | Birlikte | Son adım |

Yeni veritabanı açılırsa Cloudflare D1 için AB bölgesi yalnız **kuruluşta** seçilebilir ([kaynak](https://developers.cloudflare.com/d1/configuration/data-location/index.md)). AB'de saklamak da KVKK açısından yurt dışına aktarımdır; tek başına çözüm değildir.

## Doğrulanamayanlar

- Hesaplarda kabul edilen şartlar ve planlar
- İmzalı sözleşme olup olmadığı
- Canlı veritabanının bölgesi (canlı sisteme bağlanılmadı)
- Kurum duyurusunun tam metni bu ortamdan açılamadı; madde 3 arama özeti ve [ikincil kaynaklarla](https://www.erdem-erdem.av.tr/bilgi-bankasi/yurt-disina-kisisel-veri-aktariminda-kullanilacak-standart-sozlesmelerde-dikkat-edilmesi-gereken-hususlara-iliskin-kamuoyu-duyurusu) yazıldı
