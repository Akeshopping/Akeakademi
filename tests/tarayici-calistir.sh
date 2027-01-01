#!/usr/bin/env bash
# Tarayıcı regresyonlarının tamamı (gerçek Chromium + gerçek index.html + SENTETİK arka uç). Biri kalırsa çıkış kodu 1.
# Yerelde: CHROME_YOLU=/usr/bin/google-chrome bash tests/tarayici-calistir.sh   (CI'da Playwright'ın kendi Chromium'u kullanılır)
cd "$(dirname "$0")/.." || exit 2
DOSYALAR="hesap-fail-closed hesap-yerel-veri-ayrimi hesap-eski-surum-gecis hesap-depolama-hatasi hesap-cikis-kesinti hesap-acik-oturum-yukseltme hesap-ice-alma-hatasi hesap-guvenli-yukleme kota-yetki-regresyon kota-rezervasyon-bildirim web-cevap-kuyruk soru-bildirim-web sw-guncelleme-regresyon havuz-tekil mat-gosterim-web mat-ozet-web chip-cd-erisim banka-tutarli"
kalan=0
DOSYALAR="$DOSYALAR yonetim-iki-adim-web icerik-ilkesi-web odeme-cakisma-web satis-kapali-web bolum-notu-web yazi-korunur-web gunluk-konu-web"
# Avlu ekranları, açılış süresi ve dar ekran
DOSYALAR="$DOSYALAR palet-renk-web son-satir-web kart-siniri-web yarim-test-web ana-sayfa-durum-web soru-coz-web tasma-320-web gorunum-web plan-web gelisim-web giris-web islev-web zayif-konu-kurali net-gruplari gorev-duzenle-web hedef-karti-web acilis-siklik-web kontrast-web odak-odasi-web tema-hareket-web son-kontrol-web soru-eslesme-web yanlis-sayaci-web yazi-kaybi-web acilis-avlu-web acilis-sure-web dar-ekran-web ai-klavye-web yan-menu-okunur-web"
for d in $DOSYALAR; do
  echo "=== tests/$d.mjs"
  timeout 280 node "tests/$d.mjs" || { echo "!!! KALDI: $d"; kalan=1; }
done
exit $kalan
