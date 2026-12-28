#!/usr/bin/env bash
# Tarayıcı regresyonlarının tamamı (gerçek Chromium + gerçek index.html + SENTETİK arka uç). Biri kalırsa çıkış kodu 1.
# Yerelde: CHROME_YOLU=/usr/bin/google-chrome bash tests/tarayici-calistir.sh   (CI'da Playwright'ın kendi Chromium'u kullanılır)
cd "$(dirname "$0")/.." || exit 2
DOSYALAR="hesap-fail-closed hesap-yerel-veri-ayrimi hesap-eski-surum-gecis hesap-depolama-hatasi hesap-cikis-kesinti hesap-acik-oturum-yukseltme hesap-ice-alma-hatasi hesap-guvenli-yukleme kota-yetki-regresyon kota-rezervasyon-bildirim web-cevap-kuyruk soru-bildirim-web sw-guncelleme-regresyon havuz-tekil mat-gosterim-web chip-cd-erisim banka-tutarli web-karantina-tarayici ais-web-tarayici ana-sayfa-durum-web soru-coz-web tasma-320-web gorunum-web plan-web gelisim-web giris-web web-konu-tarayici web-anahtar-tarayici web-onay-kapisi islev-web zayif-konu-kurali net-gruplari gorev-duzenle-web hedef-karti-web acilis-siklik-web kontrast-web odak-odasi-web tema-hareket-web son-kontrol-web soru-eslesme-web sik-harfi-web sik-harfi-akis-web yanlis-sayaci-web eski-sekme-web yazi-kaybi-web acilis-avlu-web ai-klavye-web"
kalan=0
DOSYALAR="$DOSYALAR canli-hazirla-web yonetim-iki-adim-web icerik-ilkesi-web odeme-cakisma-web"
for d in $DOSYALAR; do
  echo "=== tests/$d.mjs"
  [ "$d" = "web-onay-kapisi" ] && ON="" || ON="--import ./tests/yardim/izinli-onyukle.mjs"
  timeout 280 node $ON "tests/$d.mjs" || { echo "!!! KALDI: $d"; kalan=1; }
done
exit $kalan
