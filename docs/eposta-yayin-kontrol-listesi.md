# E-posta (giriş kodu) — genel kullanıcılara gönderim için yayın öncesi kontrol listesi

Tarih: 2026-12-20. Bu belge SALT OKUNUR inceleme sonucudur; canlı sistemde, DNS'te veya Resend'de hiçbir şey değiştirilmedi.

## 1. Mevcut durum (kanıtlı)
- Kod (`lib/ortak.js`, `epostaGonder`): Resend API; gönderen = `AKE_GONDEREN` yoksa `AKE Akademi <giris@akeakademi.com>`; yanıt adresi = `AKE_YANIT` yoksa yok.
- Canlı Cloudflare Pages projesi `akeakademi` (Production ortamı, yalnız değişken ADLARI okundu): `RESEND_API_KEY` (secret) VAR; `AKE_GONDEREN` ve `AKE_YANIT` YOK → varsayılan gönderen kullanılıyor, yanıt adresi yok. Anahtar değeri okunmadı/değiştirilmedi.
- Canlı `/api/hesap/ben` (girişsiz): `ayar.eposta: true`.
- Herkese açık DNS (salt okunur sorgu): `akeakademi.com` TXT SPF = `v=spf1 include:_spf.mx.cloudflare.net include:_spf.google.com ~all` (kök SPF'de Resend yok); `resend._domainkey.akeakademi.com` TXT kaydı VAR (DKIM anahtarı); `send.akeakademi.com` TXT kayıtları VAR (SPF/yönlendirme); `_dmarc.akeakademi.com` kaydı YOK; MX = Cloudflare e-posta yönlendirme.
- Test hesabı (Apple gizli adresli, ayrı Resend hesabı): alan adı YOK → yalnız kendi adresine gönderebilir (kanıt: Resend 403 "Testing domain restriction"). Bu, canlıdan ayrı bir hesaptır.

## 2. Kanıtlanamayanlar (kontrol gerekir)
- Canlı Resend hesabında `akeakademi.com` durumunun "Verified" olduğu: DNS'te DKIM var ama panel durumu görülmedi (o hesaba girilmedi, canlı anahtar kullanılmadı).
- `giris@akeakademi.com`'un gerçek bir gelen kutusu olup olmadığı; yanıt verilirse nereye gittiği.

## 3. Yayın öncesi yapılacaklar (sahip onayı gerekenler işaretli)
- [ ] Canlı Resend hesabında alan adı "Verified" ve gönderen `giris@akeakademi.com` ile eşleşiyor (sahip bakar).
- [ ] DMARC kaydı ekle: `_dmarc` TXT, önce `p=none` + rapor adresi (DNS değişikliği → AYRI ONAY).
- [ ] SPF/DKIM hizalaması: Resend panelindeki "Verified" + gerçek bir Gmail'e gönderip "Orijinali göster"de SPF/DKIM/DMARC = PASS.
- [ ] Gerçek kutu matrisi: Gmail, Outlook/Hotmail, iCloud, Yahoo, Apple "E-postamı gizle" adresi — gelen kutusu mu spam mi, teslim süresi.
- [ ] Resend planının günlük/aylık gönderim sınırı, beklenen giriş kodu hacminden yüksek mi (panelden doğrula; ücretli plan gerekirse AYRI ONAY).
- [ ] Yanıt adresi kararı: `AKE_YANIT` ayarla ya da e-postada "yanıtlamayın" yaz (canlı ortam değişikliği → AYRI ONAY).
- [ ] Canlı projenin Preview ortamında da gerçek `RESEND_API_KEY` var: paylaşılan Preview'dan gerçek kullanıcılara e-posta gidebilir. Kaldırma/ayırma kararı (AYRI ONAY).
- [ ] Bounce/şikayet (Suppressions) izleme sorumlusu belli.
- [ ] E-postadaki logo `https://akeakademi.com/icons/eposta-logo-v2.png` herkese açık erişilebilir.
- [ ] Hata deneyimi: 502 `eposta` (kesin hata) ve 504 `eposta_belirsiz` (kod gelmiş olabilir) metinleri web + mobilde doğru görünüyor.
- [ ] Hız sınırı: aynı adrese tekrar istek (`son_gonderim`/`pencere`/`sayac`) kötüye kullanıma karşı doğrulandı.

## 4. Test ortamı için sınır
İzole test e-postası yalnız Resend test hesabının kendi (Apple gizli) adresine gider. Başka adrese gönderim için alan adı doğrulaması (DNS) gerekir; yapılmadı.
