# İzole Cloudflare test ortamı · kurulum rehberi (Alfa için)

**Amaç:** Gerçek cihazlarla (Android, iPad) yazma testi yapabileceğin, mevcut Preview ve Production'dan tamamen ayrı bir ortam. Hiçbir adımda API anahtarını bana veya depoya yazmazsın; hepsini yalnızca Cloudflare/GitHub panelinde kendin girersin.

**Kural:** Mevcut `akeakademi` Pages projesinin ayarlarına, Production ve eski Preview D1'lerine (`akeakademi-db`, `akeakademi-preview-test`) DOKUNMA. Aşağıdaki her şey YENİ bir proje ve YENİ bir veritabanıdır.

## 1) Yeni Pages projesi (≈10 dk)
1. Cloudflare → Workers & Pages → **Create** → Pages → **Connect to Git** → depo `Akeshopping/Akeakademi`.
2. Proje adı: `akeakademi-test` (adres `https://akeakademi-test.pages.dev` olur). Başka ad seçersen 5. adımdaki adresi ona göre yaz.
3. **Production branch:** `icerik/konu-anlatimi` (yalnız bu projede; mevcut projeyi etkilemez).
4. Build ayarları: Framework `None`, build command **boş**, output directory `/` (repo kökü; `functions/` klasörü otomatik algılanır).
5. Kaydet ve ilk dağıtımı bekle (ortam değişkenleri olmadan açılır, sorun değil).

## 2) İzole veritabanı bağlantısı
1. Proje → **Settings → Bindings (Functions) → Add → D1 database**.
2. Variable name: **`DB`** (kodda `env.DB`; başka ad çalışmaz).
3. Database: **`akeakademi-preview-izole-1219`** (id `17060134-b4ba-4d1f-8872-fecea4a3c790`). Önce **Production** sekmesine ekle; Preview sekmesine de AYNI veritabanını ekle (bu proje yalnız test içindir).
4. Kontrol: listedeki veritabanı adında `izole-1219` yazmalı. `akeakademi-db` veya `preview-test` görürsen DUR, değiştir.

## 3) Ortam değişkenleri (Settings → Variables and Secrets)
| Ad | Tür | Değer | Neden |
|---|---|---|---|
| `AKE_SORU_V2` | Text | `1` | Mobil sunucu-oturumlu soru API'sini açar. Yalnız bu projede. |
| `AKE_GIZLI` | **Secret** | rastgele uzun bir metin (yeni üret; Production'dakini KULLANMA) | Giriş kodu doğrulama anahtarı |
| `RESEND_API_KEY` | **Secret** | Resend panelinde bu test için ürettiğin ayrı anahtar | Giriş kodu e-postası (yoksa giriş kodu gönderilemez, cihaz testi yapılamaz) |
| `AKE_UCRETSIZ_SORU` / `AKE_UCRETSIZ_DENEME` | Text | boş bırak (varsayılan 20 / 1) | Ücretsiz hak testi varsayılanla yapılsın |

Eklemeyeceklerin (ödeme/Google/Apple/AI): `GOOGLE_*`, `APPLE_IAP_*`, `GOOGLE_PLAY_*`, `MAGAZA_*`, `SHOPIER_PAT`, `ANTHROPIC_API_KEY`, `AKE_SAHIP_*`. Boş olmaları, test ortamının gerçek ödeme/e-posta/AI hesaplarına bağlanmamasını sağlar. Mağaza ödeme testi ayrı, zorunlu bir yayın öncesi adımdır (bkz. `docs/magaza-yayin-bagimliliklari.md`).

Bu ortam değişkenlerini girdikten sonra **Deployments → son dağıtım → Retry deployment** (değişkenler yeni dağıtımda geçerli olur).

## 4) Bu ortamın canlı kalıbı doğru mu? (2 dakikalık kontrol)
Tarayıcıda: `https://akeakademi-test.pages.dev/api/hesap/ben` → HTTP 200/401 JSON gelmeli (404 değil).
`https://akeakademi-test.pages.dev/api/soru/web-calisma` GET → 404/405 değil, V2 açıksa JSON hata gövdesi gelmeli. Emin olmazsan çıktıyı bana yapıştır (anahtar değil, yalnız adres ve durum kodu).

## 5) APK ve iPad'i bu adrese bağlama
- **GitHub:** Settings → Secrets and variables → Actions → **Variables** → New repository variable: `AKE_TEST_API` = `https://akeakademi-test.pages.dev`. (Secret değil, adres.) Bundan sonra APK/AAB/iOS bu adrese derlenir; iş akışı `*.akeakademi.pages.dev` ve Production adreslerini reddeder.
- **iPad (MacBook):** `cd mobile && tool/ipad_xcode_hazirla.sh https://icerik-konu-anlatimi.akeakademi-test.pages.dev` (betik Production benzeri adresi zaten reddeder).
- Eski APK'yi kaldır, yenisini kur; APK içindeki adresi derleme adımı zaten doğruluyor.

## 6) Ben ne yaparım (sen 1–5'i bitirince, "hazır" demen yeter)
1. Şema kendiliğinden kurulur (V2 ilk istekte tabloları oluşturur). Ben tablo listesini ve bağlamanın izole veritabanına gittiğini sentetik hesapla doğrularım.
2. **Kanonik havuz göçü:** Tek komutluk, salt-okuma önce çalışan araç var (`fabrika/soru-d1-migrate.mjs`). API anahtarı bende olmadığı için bu adımı sen kendi bilgisayarında `CLOUDFLARE_ACCOUNT_ID` ve `CLOUDFLARE_API_TOKEN` ortam değişkenleriyle çalıştırırsın (token yalnız o terminalde; sohbete yazma). Önce `--db-id 17060134-b4ba-4d1f-8872-fecea4a3c790` ile **dry-run** çıktısını bana yapıştır (yalnız sayılar: 1600 beklenir); ben "devam" dersem `--apply` kapılarını birlikte geçeriz. Production kimliği `a91fc553…` bu komutta ASLA kullanılmaz (araç bunu zaten HARD STOP yapar).
3. Üç platform senkron doğrulaması (web + Android + iPad): sentetik hesapla çözümle, ilerleme/hata/silme verisinin aynı hesapta görünmesi. Gerçek cihaz adımları: `docs/gercek-cihaz-isaretlenebilir-liste.md`.
4. Ardından yayın öncesi **tam CI** (macOS + emülatörler): `tam-ci` etiketi veya elle çalıştırma; yalnız bu ortam hazır olduktan sonra.

## Güvenlik özeti
- Mevcut Preview/Production bağlamaları değişmez; yeni proje ayrı sır ve ayrı D1 kullanır.
- Gerçek cihazlar yalnız `akeakademi-test.pages.dev`'e yazar; eski ortak Preview veritabanına yazma testi yapılmaz.
- Test bitince: projeyi silmek veya D1'i boşaltmak yeterli (başka ortamı etkilemez).

---
## Gerçekleşen kurulum (2026-12-20, Claude tarafından yapıldı)
- Pages projesi `akeakademi-test` (aynı depo, **üretim dalı `main`**; Cloudflare arayüzü yeni projede üretim dalının değiştirilmesine izin vermiyor). Bu yüzden test adresi **dal takma adı**: `https://icerik-konu-anlatimi.akeakademi-test.pages.dev` (`icerik/konu-anlatimi` dalı). `main` üretim dağıtımı da bu projede ayrı ve izole D1'e bağlı; mevcut `akeakademi` projesiyle ilgisi yok.
- Bağlama (Production ve Preview ikisinde de): `DB` → `akeakademi-preview-izole-1219` (`17060134-b4ba-4d1f-8872-fecea4a3c790`). Doğrulama: ilk istekte tablolar bu veritabanında oluştu.
- Değişken: `AKE_SORU_V2=1` (iki ortamda). `RESEND_API_KEY` yok → e-postayla kod gönderilmez. Rastgele `AKE_GIZLI` sonradan kaldırıldı: giriş kodu, izole D1'e önceden yazılan tek kullanımlık kayıtla yapılıyor (kod varsayılan anahtarla doğrulanır). Bu yalnız bu test projesi içindir.
- `AKE_TEST_API` = `https://icerik-konu-anlatimi.akeakademi-test.pages.dev` (GitHub Actions değişkeni).

## Kanonik havuz göçü (2026-12-20, yalnız izole D1)
- Hedef: `akeakademi-preview-izole-1219` (17060134-b4ba-4d1f-8872-fecea4a3c790). Üretim (`akeakademi-db`, 166 soru) ve eski Preview (`akeakademi-preview-test`, 1429 soru) önce/sonra sayıldı: DEĞİŞMEDİ.
- Dry-run (fabrika/soru-d1-migrate.mjs planı, boş şemada): kaynak 1511 (embedded 728, r01 99, pilot-100 100, ake-yks-02-200 200, ake-mat-200 180, ake-ais-01 37, ake-ais-03 167) · yeni 1511 · çakışma 0 · geçersiz 0 · kimlik çakışması 0. İzole D1'de gerçek ön durum: soru tablosu yok, 0 satır.
- Uygulama: aracın ürettiği 1511 `INSERT … WHERE NOT EXISTS` ifadesi, 40'arlı batch ile, izole projenin D1 bağlamasından çalıştırıldı (geçici yürütücü dal `gecici/izole-goc`, işi bitince silindi; main/PR dalına girmedi). Cloudflare API anahtarı gerekmedi.
- Sonuç: 1511 satır · 1511 benzersiz kimlik · eksik alan 0 · hepsi `durum=banka` · aynı komutun tekrarı değişiklik yapmadı (idempotent).
- Not: geçici dalın eski Cloudflare dağıtımı (`gecici-izole-goc.akeakademi-test.pages.dev`) hâlâ yanıt verebilir; yalnız izole D1'e bağlıdır, tekrar çalıştırması zararsızdır. Panelden silinebilir.
- Test hesapları (yalnız izole D1): `web-test@`, `android-test@`, `ipad-test@example.com`; tek kullanımlık kodlar sohbette iletildi, 7 gün geçerli.

## Resend (e-posta giriş kodu) — izole test için hazırlık
- Kod: `lib/ortak.js` yalnız `RESEND_API_KEY` (Secret), `AKE_GONDEREN` (gönderici; varsayılan `AKE <giris@akeakademi.com>`) ve `AKE_YANIT` değişkenlerini okur. Anahtar yoksa web e-posta formu gizlenir (`ayar.eposta=false`); şu an test hesapları tohumlanmış kodla giriyor.
- Hesap girişi ve anahtar oluşturma SAHİBİNE aittir (sohbette anahtar istenmez): resend.com → API Keys → "Sending access" yetkili anahtar.
- Alan adı doğrulanmadan test: gönderici `AKE Test <onboarding@resend.dev>` yalnız Resend hesabının kendi e-postasına gönderir (yeterli).
- Cloudflare → akeakademi-test → Settings → **Preview** (ve Production) → Variables: `RESEND_API_KEY` (Secret), `AKE_GONDEREN`. Production projesine (`akeakademi`) EKLENMEZ/DEĞİŞTİRİLMEZ.
- Sonra: kod gönder → e-postadaki kodla giriş → `/api/hesap/kod-gonder` 200 doğrulaması.
