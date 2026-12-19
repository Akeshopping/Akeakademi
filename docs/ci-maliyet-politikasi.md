# CI maliyet politikası (GitHub Actions)

**Neden:** Depo Private olursa ücretsiz kota ayda ~2000 dakikadır (macOS dakikası ×10 sayılır). Eski düzende her commit ≈380 macOS-eşdeğer + ≈83 Linux dakikası yakıyordu (14 günde 49 koşu). Bu belge neyin ne zaman çalıştığını anlatır.

| İş | Ne zaman çalışır | Maliyet |
|---|---|---|
| Node sunucu testleri (tüm takım), Testler iş akışı | her tetiklemede | ucuz (Linux, ~1 dk) |
| android (analyze+test+debug APK), widget görüntüleri, yan gezinme | mobil kod (`mobile/**`) ya da iş akışı değişince | orta (Linux) |
| **iOS, iPad (macOS), emülatörler, AAB** | yalnız: elle tetikleme · `main`'e push · `tam-ci` etiketi · **taslak olmayan** PR'da mobil kod değişince | pahalı |

**Taslak PR'da küçük commit'ler pahalı iş başlatmaz.** Aynı dalda art arda push eden koşuyu iptal eder (concurrency).
Artefakt saklama: APK/AAB 7 gün, diğer kanıtlar 3 gün (depolama kotası için).

## Yayın öncesi ZORUNLU tam koşu
1. PR'a `tam-ci` etiketi ekle **ya da** Actions → *Mobil (Flutter) + sunucu testleri* → *Run workflow* (dal: yayın dalı).
2. Hepsi yeşil olmadan main'e birleştirme yapılmaz. Tam regresyon, güvenlik testleri ve mağaza öncesi testler bu koşuyla korunur.
3. Etiketi her küçük commit'te bırakma: her push tam koşuyu yeniden başlatır. Tam koşu bitince etiketi kaldır.

## Private'a geçmeden önce kontrol (sahip yapar; ben hesap kotasını göremiyorum)
- GitHub → Settings → Billing and plans → Plans and usage: kalan Actions dakikası, depolama, **harcama limiti** ($0 olmalı; aşımda iş durur, ücret çıkmaz).
- Actions → Caches / Artifacts: eski artefaktları sil (şu an ~611 MB; ücretsiz private depolama 500 MB).
- Cloudflare Pages → Settings → Builds: GitHub bağlantısının bu depoyu içerdiğini doğrula (private için "Only select repositories" listesinde olmalı).
