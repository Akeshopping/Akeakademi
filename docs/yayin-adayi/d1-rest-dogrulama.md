# D1 göç güvenlik kapıları · neyin kanıtlandığı (21 Aralık 2026)

## Kanıtlandı (otomatik, `tests/soru-d1-rest-http.test.mjs`, 7 test geçti)
Gerçek `cloudflareSurucu` kodu, gerçek HTTP üzerinden yerel sahte D1 REST sunucusuna karşı: kuru çalıştırma yalnız GET/SELECT; uygulamada yazmadan önce yer imi (bookmark) alınır ve manifeste yazılır; yeniden çalıştırma çift kayıt üretmez; yanlış veritabanı kimliği → durdurur; 401'de token günlüğe sızmaz; Production + yer imi alınamazsa yazma yok; kalıcı 500 → `basarisiz_kismi_olabilir` manifesti, tek seferlik 500 → yeniden denenir.

## Kanıtlanmadı (gerçek Cloudflare gerekir)
Gerçek REST yanıtları ve Time Travel **geri alma**. Göç aracında geri alma YOK (yalnız yer imi okur); geri alma `fabrika/d1-rest-prova.mjs` ile (`POST …/time_travel/restore?bookmark=`) veya `wrangler d1 time-travel restore` ile yapılır.

## Gerçek prova (hazır, çalıştırılmadı)
Prova veritabanı: `ake-goc-prova-1221` (166 sentetik satır; Production ve izole test D1'inden ayrı). `d1-goc-provasi.yml` yalnız bu kimliğe ve `ake-goc-prova` adına izin verir, başka veritabanında kod 3 ile durur.
Senin işin (anahtarı sohbete yazma): Cloudflare → Profil → API Tokens → özel token, **Account · D1 · Edit**, yalnız bu hesap → GitHub → Settings → Secrets → Actions → `CF_D1_PROVA_TOKEN`. Sonra bana "token hazır" yaz; PR #87'ye `d1-goc-provasi` etiketini ben eklerim. Bitince token'ı sil.

## Canlı D1 için gereken en düşük yetki
Yalnız okuma (SELECT + yer imi GET): **Account · D1 · Read**. Geri alma ve her yazma D1 Write/Edit ister; canlıda yazma onayına bağlıdır.
