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
- **Okuma iki aşamalı** (`lib/konu-api.js` + `lib/konu-depo.js`): (1) yalnız ÜST VERİ (`id, ders, sinav, konu, sıra, durum…`; `icerik` sütunu yok): katalog tek sorgu, tek konu isteği `WHERE id = ?`. (2) Bayrak → oturum → paket kararı verildikten SONRA yalnız o konunun etkin sürümü. Anonim `tam` 401, ücretsiz `tam` 402, Atılım'a `kisisel` 402 iken **içerik sorgusu hiç çalışmaz**.
- Bütünlük: içerik okunurken `sha256` yeniden hesaplanır ve üst veriyle karşılaştırılır; ders/durum/sıra içerikle uyuşmazsa sunulmaz.

### Kapalı başarısızlık (`AKE_KONU_DEPO=1`)
| Durum | Yanıt | Günlük satırı (başka bir şey yazılmaz) |
|---|---|---|
| Depo tabloları yok | 503 `depo_hazir_degil` | `[konu-depo] konu=<id|-> kod=tablo_yok` |
| Sorgu hatası | 503 `icerik_dogrulanamadi` | `kod=okunamadi` |
| Etkin gösterge var, sürüm satırı yok | 503 (tek konu); katalogda görünmez | `kod=surum_yok` |
| sha256 uyuşmuyor | 503 | `kod=ozet_uyusmuyor` |
| JSON bozuk | 503 | `kod=icerik_bozuk` |
| Üst veri içerikle uyuşmuyor | 503 | `kod=ust_veri_uyusmuyor` |
| Konu depoda yok, gömülü kopya **taslak/incelemede** | gömülü taslak sunulur (zaten public) | — |
| Konu depoda yok, gömülü kopya **onaylı/yayında** | 404 (gömülü kopyaya **dönülmez**) | — |
Hata iletileri JSON ayrıştırıcısının iletisini kullanmaz (içerikten parça taşıyabilir); yalnız sabit kod. Testlerde yanıt ve `console.error` çıktısında sentetik gizli metin/cevap aranır, bulunmaz.

### Yükleme talimatı (ücretli konu, gelecek)
1. İçerik JSON'u **depo dışında** ya da `fabrika/konu/depo-girdi/` (git'in yok saydığı) altında tutulur; asla `fabrika/konu/taslak/`'a konmaz.
2. `node fabrika/konu/depo-sql-uret.mjs --girdi <json> --cikti fabrika/konu/depo-cikti/<id>.sql --kim "<ad>"` — ekrana metin basmaz; depo içinde izlenen/ignore edilmeyen yola yazmayı ve izlenen ücretli girdiyi reddeder; dosya 0600.
3. SQL **önce Preview**'a, sahip onayıyla uygulanır (`wrangler d1 execute … --file`). Komutu CI'da ya da günlüğü kayda geçen bir ortamda çalıştırma; dosyayı PR'a, artefakta, sohbete yükleme.
4. Commit'te `git add` **yalnız adı belirtilen yollarla**; `git add -A`/`.` kullanma. `.gitignore` ikinci savunmadır, tek savunma değildir.
**Sınır:** `git grep`/`git ls-files` denetimleri yalnız **izlenen** dosyaları kapsar; izlenmeyen ya da yok sayılan dosyada, CI artefaktında, sohbet/panoda, D1 dışa aktarımlarında içerik olup olmadığını **görmez**.

## 3) Sentetik test kanıtı
`tests/konu-depo.test.mjs` (9): bayrak kapalıyken depo tablolarına dokunulmaz · sürüm/geri alma · **sorgu tablosu** (anonim/ücretsiz/Atılım/Premium) · 300 konulu ölçüm · taslak önizleme · tablo yok ve bozuk içerik senaryoları (yanıt+günlük taraması) · `git grep` ile izlenen dosyada sızıntı yok. `tests/konu-depo-sql.test.mjs` (7): üretici ekrana metin basmaz, yol kuralları, üretilen SQL yerel D1'e yüklenir ve doğrulamalı okunur. `tests/konu-0006-prova.test.mjs`: önce/uygula/geri al.
Ölçüm (SENTETİK, **yalnız yerel SQLite**; uzak D1 performansı hakkında HİÇBİR iddia değildir — ağ gecikmesi, D1 sorgu süresi ve eşzamanlılık ölçülmedi; 5 ms / 1 ms gibi süreler yalnız yerel işlemin süresidir; sorgu SAYISI ise D1'e de aynen yansır): 301 etkin konu, 7,3 MB içerik. Katalog 1 sorgu, içerik okunmaz; tek konu 2 sorgu (~20 KB); eski yol (tüm içeriği oku) 7,3 MB.

## 4) Bilinen sınırlar (dürüst)
1. Katalog hâlâ **tüm etkin konuların üst verisini** tek yanıtta döndürür (301 konuda ~121 KB). Binlerce konuda sayfalama/önbellek gerekir; yüzlerce konu için kabul edilebilir.
2. Cloudflare yedek/Time Travel saklama süresi bu oturumda doğrulanmadı; kesin süre yazılmadı.
3. Yazma yalnız betik/CLI ile; yönetici paneli yok.
4. 0006 **uygulanmadı** (yalnız yerel prova). Production D1'e dokunulmadı. Plan: `docs/konu-0006-preview-plani.md`.
5. Üç pilot gömülü modülde ve Git geçmişinde (`ec0fa225` ve sonrası) **herkese açık** duruyor; bu belge geçmişi değiştirmez ve "silindi" demez. Onay sonrası ücretli hâle gelirlerse yalnız depo yolundan sunulur; gömülü kopyaları geçmişte kalır (yeniden yazma önerilmez).

## 5) Test kapsamı: gizlilik iddiaları ve sınırları
- **Ücretli tam metin üç pilottan gelmez.** Depo testlerinin tamamı SENTETİK içerik kullanır (kod içinde yazılı olmayan, çalışma anında birleştirilen işaretler). Üç pilotun metni testte yalnız yapı şablonu olarak okunur ve D1'e yazılmaz. Üç pilot ücretli/korunan içerik değildir (yapay zekâ taslağı, eğitmen onayı 0) ve Git geçmişinde herkese açıktır.
- **Bozulan özel depo eski gömülü metne dönmez.** Kapsam: tablo yok (katalog + tek konu), sha256 uyuşmaz, JSON bozuk, üst veri uyuşmaz, etkin sürüm eksik → 503; gömülü kopyası "yayında" işaretlenmiş bir konunun depoda olmaması → 404 ve katalogda yok; yanıt ve günlük sızıntı taraması (`tests/konu-depo.test.mjs` 6–8).
- **Kapsam dışı:** gerçek D1 (yalnız yerel SQLite), gerçek ağ, eşzamanlı yazma yarışları, D1 yedekleme/geri dönüş, gerçek ücretli içerik (henüz yok).
