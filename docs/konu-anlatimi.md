# Konu Anlatımı · taslak girişimi (dal `icerik/konu-anlatimi`)

Bu belge #83'ten (çalışma kimliği) AYRI bir işi anlatır. Soru kuyruğu/onay akışı ile KARIŞMAZ. Hiçbir içerik Production'a, D1'e ya da mağazaya yayımlanmadı.

## 1. Taban dal ve bağımlılık zinciri
Taban: `tasarim/ake-rotasi` (#73, d37d3fff). Neden: web (index.html, AKE rotası ekranları) ve Flutter (`mobile/`) kodu, API deseni (`lib/soru-api.js`, `lib/ortak.js`) ve yol koruması burada birlikte bulunur; yeni iş yalnız ekleme yapar.
Zincir: `main` ← #67,#68,#69 → #71 (entegre 67-70) → #72 `hazirlik/ais-500-aday` → #73 `tasarim/ake-rotasi` → **bu dal**. #73 birleşmeden bu dal birleşemez; #80–#83 (hak/arama) bu dalın önkoşulu DEĞİL (bağımsız). PR taslak kalır; `main`'e dokunulmaz.

## 2. Kapsam envanteri (ölçüm: `node fabrika/konu/envanter.mjs`, çıktı `fabrika/konu/envanter.json`)
| Ölçü | Değer |
|---|---|
| Ders (web SUBJ = mobil katalog) | 21 (TYT 10 · AYT 10 · YDT 1), anahtar uyuşmazlığı yok |
| Aday konu adı (ders başına web/V2 adlarının büyüğü, toplam) | 387 |
| Web konu adı (ham / normalize) | 204 / 196 (8 büyük-küçük harf/biçim yinelemesi) |
| Web statik soru | 803, yalnız 11 derste; 10 dersin web'de statik sorusu YOK |
| `fabrika/mevcut_konular.json` normalize ad | 271 (ortak 79 · yalnız-web 117 · yalnız-fabrika 192) |
| Preview D1 uygun (V2) | 1331 soru; 393 ad / 383 normalize (10 yineleme, ör. mat 50/45) |
| Sınav (web normalize) | TYT 10 ders/103 konu · AYT 10/81 · YDT 1/12 |
| Alt konu / kazanım | **0 / 0** — resmî belge okunamadı |
**Resmî dayanak:** MEB TTKB "2026 YKS (TYT, AYT, YDT) konu ve kazanımlar" PDF'i bu oturumda açılamadı (izin listesi). Kazanım kodu UYDURULMADI; her konu `kazanimKimligi: null`, `kazanimDurumu: kaynak_bekliyor`, `kaynakSurumu 2026`, `guncelle2027: true`. 2027 kılavuzu/kazanım belgesi Ekim 2026 itibarıyla (ikincil kaynaklara göre) yayımlanmamıştı → belge çıkınca yeniden eşlenir. **Engel:** PDF'i eğitmen/kullanıcı yüklemeli. "Tüm konular hazır" DENMEZ: envanter ve içerik incelemesi tamam değil.

## 3. Konu sayfası tasarımı (web ve Flutter aynı içerik/aynı API)
Sıra: (1) 1 dakikalık ücretsiz özet → (2) sıralı tam anlatım bölümleri → (3) çözümlü örnek → (4) sık yapılan hata → (5) 3 soruluk kontrol (sunucuda puanlanır) → (6) ilgili AKE soruları (yalnız SAYI + mevcut "Soru çöz"e yönlendirme) → (7) tekrar adımı (web: plana eklenir; mobil: yazım sonraki adım, ekranda açıkça yazar).
Eksik/inceleme durumu: katalogda hazır olmayan ders için "henüz hazır değil" + aday konu sayısı; taslak sayfada "TASLAK — eğitmen incelemesi bekliyor" ve kazanım uyarısı. Web "Soru çöz → Konu anlatımı" sekmesi; mobil Menü → Konu anlatımı.

## 4. Erişim kuralı (sunucuda; `lib/konu-api.js`)
- 1 dakikalık özet: herkese ücretsiz (oturumsuz).
- Tam anlatım: oturum şart. Ücretsiz = dersin İLK konusu (en küçük `sira`). Atılım (`orta`), Premium, deneme planı: tüm kütüphane. Premium: ayrıca yanlışlara göre kişisel tekrar (`/kisisel`).
- İlk tam konu bitince `bitir` yanıtı sonraki konunun kilidini döner; ekranlar "Sonraki konular kilitli" kutusunu gösterir.
- Satın alma düğmesi YALNIZ `AKE_KONU_SATIN_ALMA=1` iken (`satinAlmaAcik`); kapalıyken "Erişim kodum var" + "Satın alma henüz açılmadı".
- Ücretli tam metin `lib/konu-icerik` (korunan klasör) içinde; statik/herkese açık JSON'da YOK (test 10 tüm izlenen açık dosyaları tarar). Cevap anahtarı yalnız yoklama gönderilince döner.
- Bayraklar: `AKE_KONU=1` (yalnız `yayinda`), `AKE_KONU_TASLAK=1` (önizleme, etiketli). Hiçbiri yoksa 404 ve DB'ye dokunulmaz. Mobil Bearer, web çerez+aynı-origin.
- İlerleme: `konu_ilerleme` tablosu (kendi lazy şeması; yeni migration YOK, Preview/Production'a uygulanmadı) → web'de başlayıp mobilde devam için `GET /api/konu/ilerleme`.

## 5. AI Studio hattı
Şema: `fabrika/konu/sema/konu-anlatimi.schema.json` (kazanım kimliği, kısa/tam metin, örnek, yaygın hata, kontrol soruları, kaynak, sürüm, inceleme durumu). İstem: `fabrika/konu/ai-studio-istem.md`. Doğrulayıcı `fabrika/konu/dogrula.mjs` AYRI kontroller yapar: matematik işlemleri kodla yeniden hesaplanır; metindeki her yıl `kontrol.tarihler`'de olmalı; fen birimi kapalı listeden; dil örneği kural tabanlı; referans metinle 12 kelimelik ortak dizi yasak (`kaynak/referans-metin/` doluysa). Resmî materyal referans alınır, metni kopyalanmaz.

## 6. Onay kapısı (otomatik yayın YOK)
`taslak → incelemede → egitmen_onayli → yayinda`. Doğrulayıcı `egitmen_onayli/yayinda` için şunları zorunlu kılar: eğitmen onayı (onay+kim+tarih), tüm tarihlerin `dogrulandi`, kazanım `dogrulandi` + kimlik, resmî kaynak `okundu` (= belge incelendi; eğitmen onayı, kazanım ve tarih doğrulamasının yerine GEÇMEZ, bunlar ayrıca şart). `ilgiliSoru.adet` yapay zekâ önerisi kimlik sayısına eşit olmak zorundadır; öğrenciye gösterilen sayı `/ilgili` ucunun bankadan hesapladığı `uygunSayi`'dir. Sunucu modülü (`modul-uret.mjs`) doğrulayıcıdan geçmeyeni üretmez. Bu soru-kuyruğu onaylarından (#76: 204 · 395 · 1 · 0) tamamen ayrıdır.

## 7. İlk dilim (3 TASLAK)
TYT Matematik "Üslü sayılar", TYT Türkçe "Ses Olayları", TYT Tarih "Kurtuluş Savaşı (hazırlık dönemi)". Hepsi `taslak`, eğitmen onayı yok. Ders içindeki ilk konu oldukları için ücretsiz tam anlatım kuralı bunlarla denenir.

## 8. Test kanıtı (sınıflara ayrı)
- Sunucu/içerik: `tests/konu-api.test.mjs` (11), `tests/konu-icerik.test.mjs` (10), `tests/yol-koruma.test.mjs` (9).
- Web (Chromium, gerçek sunucu mantığı): `tests/web-konu-tarayici.mjs` 23 kontrol (özet→tam→kontrol→ilgili sayı→plan→bitir, kilit, oturumsuz, 320/390/820/1180 px, koyu/açık, 2× metin, yatay taşma yok).
- Flutter widget: `mobile/test/konu_ekrani_test.dart` YAZILDI, bu ortamda ÇALIŞTIRILMADI (Flutter kurulu değil); sonucu CI `flutter analyze/test` verir. Telefon 320/390, tablet 820/1180, katlanabilir 673×841, 2× yazı, açık/koyu için düzen testleri içerir (widget kanıtı; emülatör/simülatör DEĞİL).
- Ekran okuyucu: web'de fieldset/legend + role=status doğrulandı; mobilde Semantics etiketleri yazıldı, TalkBack/VoiceOver ile GERÇEK cihaz testi YAPILMADI.
- Gerçek cihaz (Android telefon/tablet/katlanabilir, iPhone, iPad): **hiçbiri yapılmadı.**
