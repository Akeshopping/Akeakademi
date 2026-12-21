# D1 göç güvenlik kapıları · neyin kanıtlandığı (21 Aralık 2026)

## Kanıtlandı (otomatik, `tests/soru-d1-rest-http.test.mjs`, 7 test geçti)
Gerçek `cloudflareSurucu` kodu, gerçek HTTP üzerinden yerel sahte D1 REST sunucusuna karşı: kuru çalıştırma yalnız GET/SELECT; uygulamada yazmadan önce yer imi (bookmark) alınır ve manifeste yazılır; yeniden çalıştırma çift kayıt üretmez; yanlış veritabanı kimliği → durdurur; 401'de token günlüğe sızmaz; Production + yer imi alınamazsa yazma yok; kalıcı 500 → `basarisiz_kismi_olabilir` manifesti, tek seferlik 500 → yeniden denenir.

## Kanıtlanmadı (gerçek Cloudflare gerekir)
Gerçek REST yanıtları ve Time Travel **geri alma**. Göç aracında geri alma YOK (yalnız yer imi okur); geri alma `fabrika/d1-rest-prova.mjs` ile (`POST …/time_travel/restore?bookmark=`) veya `wrangler d1 time-travel restore` ile yapılır.

## Gerçek prova (hazır, çalıştırılmadı) — güvenli kurulum
Cloudflare D1 jetonları HESAP düzeyindedir; tek veritabanına daraltılamaz. Genel D1 Edit jetonu Production D1'e de yazabilir, bu yüzden:
1. **Ayrı, boş Cloudflare hesabı** (ücretsiz plan yeter; yalnız bu prova için). Production hesabındaki `ake-goc-prova-1221` kullanılmaz.
2. O hesapta özel token: **Account · D1 · Edit**, yalnız o hesap, **bitiş süresi 1 gün**.
3. GitHub → Settings → Environments → **New environment `d1-prova`** → *Required reviewers* = sen → Environment secret `CF_D1_PROVA_TOKEN`, Environment variable `CF_PROVA_ACCOUNT_ID` (o hesabın kimliği). Genel repo secret'ı KULLANMA.
4. "hazır" yaz; PR #87'ye `d1-goc-provasi` etiketini eklerim; sen çalıştırmayı **Review deployments → Approve** ile onaylarsın.
Betik kendi geçici veritabanını kurar (166 sentetik satır), göç + Time Travel geri almayı dener ve veritabanını siler. Production hesap kimliğinde onay değişkeni olmadan kod 4 ile durur (kanıtlandı).
5. Bitince: token'ı iptal et, Environment secret'ı sil (ben silemem; erişim yok).
Production hesabında çalıştırma seçeneği YOKTUR (kod 4, hiçbir istek atılmaz). Geçici veritabanı yalnız bu koşuda oluşturulup kimliği/adı doğrulanırsa silinir; oluşturma başarısızsa hiçbir şey silinmez. Bookmark alınamazsa dry-run dahil hiçbir göç adımı başlamaz. Geri alma sonrası satır sayısı, şema ve tüm satırların SHA-256 özeti başlangıçla aynı olmalıdır.

## Canlı D1 için gereken en düşük yetki
Yalnız okuma (SELECT + yer imi GET): **Account · D1 · Read**. Geri alma ve her yazma D1 Write/Edit ister; canlıda yazma onayına bağlıdır.
