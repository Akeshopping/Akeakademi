# KVKK metni ile gerçek AI veri akışı (taslak, incelemede)

23 Aralık 2026. **Yayınlanmadı.** Hukuki görüş değildir; yayından önce bir KVKK uzmanının okuması önerilir.

## Bulgu

Canlıdaki aydınlatma metni, yapay zekâ sağlayıcısına "yalnızca gönderdiğin soru metni" aktarıldığını söylüyor. Bu doğru değil: sohbet, plan ve deneme değerlendirmesi öğrencinin alanını, hedefini ve zayıf konularını da gönderiyor. Yani metin eksik; sorun yalnız yeni sürümde değil, bugün de var.

Aydınlatma Tebliği aktarımın amacının ve alıcısının belirtilmesini ister; eksik ya da yanıltıcı bilgiye izin vermez (madde 5/1-ı ve 5/1-j, [Resmî Gazete](https://resmigazete.gov.tr/eskiler/2018/03/20180310-5.htm)).

## Gerçekte ne gidiyor

Gerçek site çalıştırılıp istekler yakalanarak ölçüldü (`tests/ai-veri-akisi-web.mjs`); sunucu tarafı ayrıca sınandı (`tests/ai-veri-akisi.test.mjs`).

| Özellik | Giden bilgi | Amaç | Canlı metinde yazıyor mu |
| --- | --- | --- | --- |
| Sohbet | Mesaj, son 16 mesaj, alan, hedef, kalan gün, günlük hedef, en zayıf 4 konu ve yüzdesi | Cevabı öğrenciye göre hazırlamak | Yalnız mesaj |
| Sohbette fotoğraf | Yukarıdakiler ve fotoğraf | Sorudaki metni okumak | Bir yerde evet, bir yerde hayır (kendi içinde çelişkili) |
| Çalışma planı | Alan, hedef, kalan gün, günlük hedef, zayıf konular | Haftalık plan | Hayır |
| Deneme değerlendirmesi | Yukarıdakiler, netler, süre, bölüm sonuçları, yanlış konular | Sonucu yorumlamak | Hayır |
| Soruyu açıkla | Soru, cevap anahtarı, çözüm, öğrencinin cevabı | Çözümü anlatmak | Öğrencinin cevabı yazmıyor |
| Paragraf ana fikri | Parça ve öğrencinin cümlesi | Cümleyi değerlendirmek | Hayır |
| Konu özeti | Ders ve yazılan konu | Özet | Hayır |

**Gitmeyenler (testle doğrulandı):** profil adı, hesap adı, e-posta, hesap kimliği, IP, cihaz bilgisi, fotoğrafın konum bilgisi ve dosya adı. Sohbet metni veritabanına yazılmaz.

**Uygulama (PR #94):** sohbette alan, kalan gün, günlük hedef ve zayıf konular gider; hedef metni ve fotoğraf gitmez. Bugünkü mağaza öncesi uygulama yalnız mesajı gönderiyor.

## Taslakta değişen yerler (`index.html`, KVKK metni)

1. Giriş notu artık ayrıntılı bölüme yönlendiriyor; yazışmanın yalnız cihazda durduğunu söylüyor.
2. "Kullanım" maddesine soru fotoğrafı eklendi.
3. "Yalnızca gönderdiğin soru metni" ifadesi kaldırıldı.
4. Yeni bölüm: "Yapay zekâ özelliklerinde ne gönderilir". Her özellik için bilgi ve amaç; gönderilmeyenler; kişisel bilgi eklememe uyarısı.

5. **Doğrulanamayan cümleler çıkarıldı.** Yerine yalnız kodla ya da sağlayıcının kendi sayfasıyla doğrulanan bilgi yazıldı:

| Çıkarılan | Neden | Yerine |
| --- | --- | --- |
| Aktarımlar "KVKK m.9'a uygun olarak … standart sözleşmeler gibi uygun güvencelerle yapılır" | İmzalanmış ve bildirilmiş bir sözleşme görülmedi | Hangi hizmetlerin yurt dışında çalıştığı. Dayanak **yazılmadı**, çünkü bilinmiyor |
| "İlgili mevzuatın öngördüğü süreler kadar saklanır … anonim hâle getirilir" | Kodda süre sonunda silen bir iş yok | Kodun gerçekten yaptığı saklama ve silme |
| "Veli veya vasilerinin … onayıyla üye olur" | Sitede yaş sorusu ve veli onayı adımı yok | Yaş sorulmadığı ve onay alınmadığı açıkça yazıldı |
| "Mali müşavir" (alıcı) | Doğrulanmadı. Varsa sen söyleyince geri eklenir | Koddaki gerçek alıcılar eklendi: Resend, Google, bildirim hizmeti |
| Çerez metninde "Google Fonts" | Yazı tipleri sayfanın içinde, Google'a bağlanılmıyor | Doğru bilgi |
| Çerez metninde "üyelik açıldığında … kullanılacaktır" | Üyelik açık, çerez kullanılıyor | `ake_s`, en çok 60 gün |

**Bu metin bu hâliyle yayınlanmaya hazır değil.** Aktarım dayanağı ve veli onayı eksik; eksiği dürüstçe söylemek uyumu sağlamaz. Eksiklerin nasıl kapatılacağı ayrı uyumluluk planındadır.

## Yeni sürümdeki Gizlilik sayfası için önerilen cümle

Yayın adayındaki `gizlilik/index.html` bu bilgilerin yalnız plan ve deneme yorumunda gittiğini yazıyor. Önerilen:

> AI öğretmen: yazdığın mesajlar, web'de istersen eklediğin soru fotoğrafı ve aldığın cevap. Sohbet, çalışma planı ve deneme değerlendirmesinde ayrıca alanın, web'de yazdığın hedefin, sınava kalan gün, günlük soru hedefin ve en düşük başarılı konuların; deneme değerlendirmesinde deneme sonucun da gönderilir. Adın, e-postan ve hesap kimliğin gönderilmez.

## Senin cevaplaman ya da bir uzmana sorman gerekenler

| Konu | Neden |
| --- | --- |
| Anthropic, Cloudflare, Resend ve Google ile Kurul'un standart sözleşmesi imzalandı mı? | Bilinmiyor. Taslakta bu konuda hiçbir iddia yok. Ayrıntı: uyumluluk planı. |
| Sağlayıcı içeriği ne kadar saklıyor? | Anthropic API içeriğini 30 gün içinde sildiğini, kötüye kullanım şüphesi ve yasal zorunlulukta daha uzun saklayabildiğini yazıyor ([kaynak](https://privacy.claude.com/en/articles/7996866-how-long-do-you-store-my-organization-s-data)). Hesabındaki sözleşmeyle doğrulanırsa metne eklenebilir. |
| 18 yaş altı öğrenciler | Anthropic, çocuklara hizmet veren kuruluşlardan ek önlemler istiyor: yaş doğrulama, içerik denetimi, yapay zekâyla konuşulduğunun söylenmesi ([kaynak](https://support.claude.com/en/articles/9307344-responsible-use-of-anthropic-s-models-guidelines-for-organizations-serving-minors)). Sitede yaş sorusu ve veli onayı adımı yok. |
| Kampanya, fatura | Metinde "faturalandırmak" ve "açık rızayla kampanya göndermek" amaçları duruyor; bunları yapıp yapmadığını yalnız sen bilirsin. |
| Hukuki sebep | AI özellikleri için hangi sebebin geçerli olduğu metinde özelliğe göre ayrılmamış. |

Metin yayınlanırsa `ayar.js` içindeki `guncelleme` tarihi de değişmeli. Bu taslakta değiştirilmedi.
