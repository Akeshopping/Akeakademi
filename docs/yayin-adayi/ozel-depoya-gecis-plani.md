# Public → Private geçiş planı (maliyet en düşük) · 21 Aralık 2026

Durum: depo public; Aralık'ta GitHub Actions brüt $470,31, public dahil kullanım indirimiyle net $0. Private'ta GitHub Free: 2000 dk/ay (macOS dakikası ×10), 500 MB depolama; aşım ücretlidir.

Sıra (hepsi senin onayınla; ben yalnız hazırladım):
1. Önce **Settings → Billing → Spending limit = $0** (aşımı engeller).
2. `docs/yayin-adayi/korunan-artefaktlar.tsv` (25 satır, 0,48 GB: aday APK/AAB/iOS/iPad/emülatör kanıtları + her adın en yenisi) KALIR; `silinebilir-artefakt-adaylari.tsv` (1208 satır, 30,7 GB) onayınla silinir. Private'ta 500 MB sınırı için korunanlar da sonra azaltılmalı (yalnız APK + özet kanıt).
3. Retention'ı 7 güne indir (Settings → Actions → General).
4. Private'ta `tam-ci` etiketi KULLANMA (iOS/iPad macOS ×10 dakikayı hızla bitirir); ağır işler yalnız yayın öncesi bir kez.
5. Cloudflare Pages'in GitHub uygulama erişimi private depoyu kapsıyor mu bak (Cloudflare → Pages → proje → Settings → Git); kapsamıyorsa GitHub → Applications → Cloudflare Pages → Repository access.
6. Depo görünürlüğünü değiştir (Settings → Danger Zone). Git geçmişine dokunulmaz.
Sonrası: APK bağlantıları yalnız giriş yapmış sahibe açılır; tester dağıtımı mağaza kanalıyla yapılır.

Kalan kişisel veri (karar senin): `lib/ortak.js` varsayılan yönetici e-postası, `ayar.js`/gizlilik sayfasındaki adres (KVKK veri sorumlusu bilgisi, yasal gereklilik olabilir). Belgelerden kişisel e-postalar temizlendi.
