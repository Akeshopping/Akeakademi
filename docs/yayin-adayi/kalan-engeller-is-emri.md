# Kalan engeller · yapılacak işler (öncelik sırasıyla)

1. **Gerçek cihaz testleri** (sen): `gercek-cihaz-hazir-paket.md` — APK kur, MacBook istemini yapıştır, giriş/izin ver, 6 maddelik listeyi işaretle, bana "girdim" yaz.
2. **Genel e-posta gönderimi** (sen, sonra ben): Resend → Domains → `akeakademi.com` doğrulaması (Production anahtarına dokunma); DNS kayıtlarını Resend'in gösterdiği gibi ekleme onayını sen ver. Bu olmadan yalnız izole hesaba kod gider.
3. **Cloudflare bakiye** (sen): Billing'de gecikmiş ~5 $ varsa öde/ayarla; ödemeyi ben yapmam.
4. **Mağaza hesapları** (sen): Google Play Console (kapalı test: 12 test kullanıcısı/14 gün kuralını kontrol et), Apple Developer üyeliği; mağaza ürünleri `atilim_aylik|atilim_yillik|premium_aylik|premium_yillik`; Android yükleme anahtarı (`ANDROID_UPLOAD_*` Actions secret'ları; yoksa AAB imzasız kalır); servis hesabı/.p8 anahtarları Cloudflare Secrets'a (sohbete yazma). Yaş derecelendirmesi ve veri güvenliği formlarını `docs/magaza-basvuru-bilgileri.md` kanıt tablosuna bakarak sen doldur.
5. **D1 gerçek prova** (sen token, ben koşu): `d1-rest-dogrulama.md`.
6. **main birleştirme (PR #87), Production dağıtımı, canlı D1, DNS, depo görünürlüğü, artefakt silme, mağaza gönderimi**: hepsi ayrı onayın.
