# TYT Türkçe · proje sahibi kararıyla yayım hazırlığı

Bu yol, öğretmen incelemesi yapılmadığını açıkça kaydeder. `fabrika_uzman` tablosuna kayıt eklenmez; ücretli model denetimi de yapılmış sayılmaz. Taslak ve canlı durumlar ayrı kalır.

## Yayın öncesi gerçek durum

- Preview test D1'inde 77 soru `taslak` olarak bulunuyor (4 Aralık 2026 önceki oturum kaydı). Bu dalda D1'e bağlanıp güncel sayımı doğrulama henüz yapılmadı.
- 28 ek adayın 21'i revize sürümdür; hiçbiri Preview'a alınmadı. Bu sürümler için proje sahibinin açık kabulü ayrıca doğrulanmalıdır.
- Kabul kaydı öğretmen onayı değildir. Aynı model ailesindeki çözüm oturumları bağımsız öğretmen denetimi değildir.
- Bu dal yalnız kod yolunu hazırlar; herhangi bir soru canlıya taşınmış değildir.

## Kapı

Yönetici oturumu ve ayrı `AKE_SAHIP_EPOSTA` kimliği gerekir. `AKE_SAHIP_YAYIM=1` yoksa uç kapalıdır. Yönetici, her soru için `fabrika-sahip-kabul` isteğinde içerik kararını ve `ogretmen-onayi-yok-proje-sahibi-sorumlulugu` onay cümlesini verir. Kayıt değiştirilemez ve içerik özeti, cevap, çözüm ve zorluğa bağlıdır. İçerik değişirse yeniden kabul gerekir.

`fabrika-karar` isteği ayrıca `sahipKabul:true` ister. Tekrar, uzman reddi, açık uzman notu, sert içerik uyarısı, kanonik doğrulama ve mevcut canlı içerikle kopya/çatışma yayımı engeller. Çevrimdışı/model/uzman yolları ayrı kalır. Uyarı kabulü yalnız yumuşak uyarılar içindir.

## Kontrollü geçiş sırası

1. Kapsamı netleştir: yalnız 77 mi, yoksa 28 aday da mı? 28'in sürümleri ve kabulü ayrı ele alınır.
2. Preview `DB → akeakademi-preview-test` bağlamasını, dal SHA'sını, 77 soru kimliği ve tam içeriklerini salt okunur tekrar doğrula. Taslakları canlı sanma.
3. Bu dalı Preview'a dağıt; `AKE_SAHIP_EPOSTA` ve `AKE_SAHIP_YAYIM=1` yalnız test ortamında ayarla. Önce tek sentetik soru ve gerçek D1 işlemiyle kabul/yayım/geri alma işleyişini dene. Kullanıcı sorularını deneme verisi olarak kullanma.
4. Onaylanan gerçek soruların her biri için kabul kaydı ve kapı ön denetimi üret. Uyarı/çatışma olanları ayır. Öğretmen veya model denetimi kaydı uydurma.
5. Production geçişinde Preview D1 satırları kendiliğinden aktarılmaz. Tam içerik, kimlik ve hash envanterini Production'daki mevcut bankayla karşılaştır; kod dağıtımını ve D1 içe alımını ayrı doğrula. Önce küçük parti, sonra kalanları yönetici kararıyla yayımla. Canlı API ve öğrenci ekranında sayımları kontrol et. Yayım öncesinde hatalı soruyu geri çekmek için denetlenebilir bir işlem hazırla; mevcut `fabrika-karar` onaylı soruyu geri almıyor.

Bu belge bir yayım kanıtı değildir. Gerçek API, D1 ve öğrenci ekranı sonuçları ayrıca kaydedilmelidir.
