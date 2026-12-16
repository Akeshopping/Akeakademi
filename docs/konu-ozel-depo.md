# Konu Anlatımı · ücretli içerik için ÖZEL İÇERİK DEPOSU tasarımı — 2026-12-16

## 0) Mevcut durum (kayıt)
- `Akeshopping/Akeakademi` **public**. Üç pilot taslak (`fabrika/konu/taslak/*.json`) ve üretilen `lib/konu-icerik/index.js` ilk kez **`ec0fa225`** commit'inde girdi ve #84 dalının geçmişinde duruyor; dal GitHub'a itildiği için **Git geçmişinde herkese açık görünür**.
- Bu dosyaları son commit'ten silmek **geçmiş erişimini kaldırmaz** (commit'ler, PR diff'i, fork'lar ve önbellekler kalır). Geçmişi yeniden yazmak (force-push) da başkalarının kopyalarını silmez; bu yüzden güvenlik önlemi olarak sayılmaz.
- Bu üç taslak **ücretli ya da korunan içerik değildir**: yapay zekâ üretimi, eğitmen onayı yok, yayında değil. Kamuya açık taslak örneği olarak kalır. Sorun **ileride** ücretli (Atılım/Premium) anlatımların aynı yöntemle depoya girmesidir; bu PR onu engeller (aşağıda).

## 1) Karşılaştırılan yollar
| Yol | Sürümleme / geri alma | Yedek | Web=mobil | Taslak önizleme yetkisi | İşletim yükü ve maliyet | Karar |
|---|---|---|---|---|---|---|
| **A. D1 tablosu (`konu_icerik` + `konu_icerik_aktif`)** | eklemeli sürüm satırı; geri alma = gösterge güncelle | D1 Time Travel (Cloudflare belgesine göre; bu oturumda doğrulanmadı) + `wrangler d1 export` ile özel arşiv | ikisi de aynı `/api/konu/*` uçlarından okur | mevcut kapı: `AKE_KONU_TASLAK` + yönetici/`AKE_KONU_ONIZLEYEN` | ek hizmet yok (D1 zaten var); Preview ve Production ayrı DB → ayrı içerik; yük: yükleme betiği | **SEÇİLDİ** |
| B. R2 nesne deposu | R2 yerleşik sürümleme sunmaz; sürüm = anahtar adı | bucket kopyası | aynı | aynı (Worker kapısı) | yeni bağlama + bucket; büyük dosyalara uygun, küçük JSON için gereksiz | gerekirse sonra (görsel/ses için) |
| C. KV | son-tutarlı: geri alma/yayın anında yayılmaz | zayıf | aynı | aynı | basit ama tutarlılık sorunu; 25 MB değer sınırı | reddedildi |
| D. Özel Git deposu + dağıtımda paketleme | Git sürümü güçlü | Git | aynı | aynı | içerik değişimi = yeniden dağıtım; CI'ya özel depo anahtarı; paketlenen sunucu kodu ile statik çıktı karışırsa sızıntı riski | reddedildi (hız ve sızıntı riski) |
| E. Şifreli içerik public depoda | geçmişte kalır | Git | aynı | anahtar yönetimi | anahtar bir kez sızarsa **tüm geçmiş** açılır | **reddedildi** |

## 2) Seçilen yol: D1 özel depo (A)
- Depoda **yalnız**: şema (`migrations/taslak/0006_konu.sql`), doğrulayıcı, SQL üretici, `lib/konu-depo.js`, sentetik testler. Tam metin, cevap anahtarı, `kontrol` blokları **yok**.
- İçerik, ortama özel D1'de. Sunucu yetki denetimini (bayrak → oturum → paket) yaptıktan sonra `depoKonulari` ile okur; istemciye giden DTO'lar (`kisaDto`/`tamDto`) cevap anahtarını zaten ayıklar.
- Yükleme: `node fabrika/konu/depo-sql-uret.mjs <konu.json> --kim <ad>` SQL **üretir** (çalıştırmaz; çıktı `fabrika/konu/depo-cikti/` altında, `.gitignore`'da). Çalıştırma sahibin onayıyla, önce Preview.
- Bütünlük: her kayıtta `sha256`; okumada yeniden hesaplanır, uyuşmazsa içerik **sunulmaz**.
- Bayrak: `AKE_KONU_DEPO=1`. Kapalıyken depo tablosuna **hiç dokunulmaz**.
- Kural (otomatik test): izlenen `fabrika/konu/taslak/*.json` dosyaları yalnız `taslak`/`incelemede` olabilir; `egitmen_onayli`/`yayinda` içerik depoya girerse test kırılır.

## 3) Sentetik test kanıtı (`tests/konu-depo.test.mjs`, 7 test)
Bayrak kapalıyken DB dokunulmaz · v1→v2→geri alma→v1, satırlar silinmez · oturumsuz özet, ücretsiz kullanıcı 402 (metin yok), Atılım tam metin, cevap anahtarı hiçbirinde yok · çerezli (web) ve Bearer'lı (mobil) istek **aynı** `konu` nesnesini alır · taslak yalnız önizleyene · elle değiştirilen kayıt sunulmaz · tablo yokken çökmez · sentetik gizli metin `git grep` ile **hiçbir izlenen dosyada yok**.

## 4) Bilinen sınırlar (dürüst)
1. **Verimlilik:** `depoKonulari` her istekte etkin sürümlerin **tamamını** okur. Pilot/birkaç konu için yeterli; yüzlerce konuda katalog için meta tablosu + konu başına okuma + önbellek şart. Yapılmadı; toplu üretimden **önce** yapılmalı.
2. Yedek/Time Travel süresi bu oturumda Cloudflare'den doğrulanmadı; Production'a geçmeden doğrulanmalı.
3. Yazma yalnız betik/CLI ile; yönetici paneli yok (sürüm onayı, kim/ne zaman kaydı `kim`, `olusturma`, `not_` alanlarında).
4. 0006 göçü **uygulanmadı**. Production D1'e dokunulmadı.
5. Üç pilot depoda durmaya devam ediyor (ücretsiz önizleme taslağı); onaylandıklarında depo yoluna taşınması ve repo kopyasının kaldırılması ayrı karardır — geçmiş yine açık kalır.
