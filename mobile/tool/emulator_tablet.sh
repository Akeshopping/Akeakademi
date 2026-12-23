#!/usr/bin/env bash
# Yalnız TABLET ekran kanıtı (CI emülatörü; GERÇEK tablet değil): 820×1180 dikey ve 1180×820 yatay, normal ve büyük yazı (font_scale 1.5).
# Kullanım: emulator_tablet.sh <820|1180> "<yazı ölçeği...>"
#
# Çıkış kodu SÖZLEŞMESİ: Flutter sürüşü düşerse, emülatör ayarı beklenen mantıksal ölçüye oturmazsa ya da zorunlu ekran
# görüntüsü eksikse betik 1 ile çıkar. (Eskiden son komutun, yani `wm density reset`in 0'ını döndürüyordu; iş yeşil görünüyordu.)
# Temizlik (yazı ölçeği/ekran boyutu/yoğunluk sıfırlama) EXIT tuzağında çalışır: hata olsa da atlanmaz, çıkış kodunu değiştirmez.
set -uo pipefail
cd "$(dirname "$0")/.."
ADB=${ADB:-adb}
FLUTTER=${FLUTTER:-flutter}
# Yoğunluk (dpi) 8'in katı seçilir: 820×D/160 ve 1180×D/160 TAM sayı piksel verir, böylece mantıksal genişlik tam 820/1180 dp olur.
# 208 dpi (1 dp = 1,3 piksel). Önceki 213 dpi 1093 px = 821,03 dp ve 1573 px = 1181,60 dp veriyordu (test toleransı ±1 dp).
# Piksel sayısı da azalır (1066×1534); yazılım GPU'lu emülatör 1640×2360'ta düşüyordu.
YOGUNLUK=${EMU_YOGUNLUK:-208}
GENEL_HATA=0

temizle() {
  $ADB shell settings put system font_scale 1.0 || true
  $ADB shell wm size reset || true
  $ADB shell wm density reset || true
}
trap temizle EXIT

hata() { echo "$*" | tee -a kanit/cihaz.txt >&2; GENEL_HATA=1; }

mkdir -p kanit/ekranlar
: > kanit/cihaz.txt
$ADB wait-for-device || { echo "EMULATOR_YOK: adb cihaz bulamadı" >&2; exit 1; }
$ADB shell input keyevent 82 || true
for A in window_animation_scale transition_animation_scale animator_duration_scale; do $ADB shell settings put global $A 1 || true; done
$ADB shell getprop ro.product.model | tr -d '\r' | sed 's/^/EMULATOR_MODEL=/' | tee -a kanit/cihaz.txt
G=${1:?genislik}
YAZI_OLCEKLERI=${2:?yazi olcegi}

case $G in
  820) EN=820; BOY=1180;;   # dikey
  1180) EN=1180; BOY=820;;  # yatay
  *) echo "DESTEKLENMEYEN_GENISLIK_$G (820 ya da 1180)" | tee -a kanit/cihaz.txt >&2; exit 1;;
esac
if [ $(( (EN * YOGUNLUK) % 160 )) -ne 0 ] || [ $(( (BOY * YOGUNLUK) % 160 )) -ne 0 ]; then
  echo "YOGUNLUK_UYUMSUZ: ${YOGUNLUK} dpi ile ${EN}x${BOY} dp tam piksele denk gelmiyor" | tee -a kanit/cihaz.txt >&2
  exit 1
fi
PX_EN=$(( EN * YOGUNLUK / 160 )); PX_BOY=$(( BOY * YOGUNLUK / 160 ))

# Zorunlu ekran görüntüleri: ekranlar_test.dart'taki koşulsuz ek()/takeScreenshot adları (dosya adı "<genişlik>-<ad>.png").
ZORUNLU=(01-giris-acik 02-giris-eposta-acik)
for TEMA in acik koyu; do
  for AD in 10-ana 20-soru-sec-sinav 40-sonuc 46-deneme-soru 61-gelisim 70-ayarlar 80-premium-20-alti 90-premium-baglanti-hatasi; do
    ZORUNLU+=("$AD-$TEMA")
  done
done

# Flutter sürüşünü çalıştırır; DRIVE_KODU = flutter'ın kendi çıkış kodu (tee'nin değil). Sürücü bağlanmaya başlayıp EMU_BAGLANTI_SN içinde bağlanamazsa
# süreç durdurulur (eskiden iş süresi dolana dek, 50 dakika asılı kalıyordu). Bağlandıktan sonra süreye karışılmaz.
surus() {
  : > "$LOG"
  $FLUTTER drive --no-pub --driver=test_driver/integration_test.dart --target=integration_test/ekranlar_test.dart -d emulator-5554 \
    ${DERLENMIS[@]+"${DERLENMIS[@]}"} --dart-define=GENISLIK=$G > >(tee -a "$LOG") 2>&1 &
  local P=$! BASLADI=0
  while kill -0 $P 2>/dev/null; do
    grep -q "Connected to Flutter app" "$LOG" && break
    if grep -q "Connecting to Flutter application" "$LOG"; then
      [ $BASLADI = 0 ] && BASLADI=$SECONDS
      if [ $(( SECONDS - BASLADI )) -ge "${EMU_BAGLANTI_SN:-300}" ]; then
        echo "TABLET_BAGLANTI_SURESI_DOLDU (${EMU_BAGLANTI_SN:-300} sn)" | tee -a "$LOG"
        pkill -P $P 2>/dev/null; kill $P 2>/dev/null; break
      fi
    fi
    sleep 1
  done
  wait $P; DRIVE_KODU=$?
  sleep 1   # tee son satırları dosyaya yazsın
}

# Yeni açılan emülatörde sistem teması/ekran ayarı yerleşirken Android açık pencereyi yeniden kurar. Uygulama açılmadan önce sistem yapılandırmasının
# EMU_SAKIN_SN saniye değişmemesi beklenir (en çok EMU_SAKIN_EN_COK saniye; dolarsa kanıta yazılır, sürüş yine yapılır).
sakinles() {
  local ONCE="" SIMDI SAKIN=$SECONDS BAS=$SECONDS
  while [ $(( SECONDS - SAKIN )) -lt "${EMU_SAKIN_SN:-45}" ]; do
    [ $(( SECONDS - BAS )) -ge "${EMU_SAKIN_EN_COK:-240}" ] && { echo "SISTEM_SAKINLESMEDI_$ETIKET" | tee -a kanit/cihaz.txt; return 0; }
    SIMDI=$($ADB shell dumpsys activity activities 2>/dev/null | grep -m1 -iE "mGlobalConfig|CurrentConfiguration|mLastReportedConfiguration" | tr -d '\r')
    [ "$SIMDI" != "$ONCE" ] && { ONCE=$SIMDI; SAKIN=$SECONDS; }
    sleep 3
  done
  echo "SISTEM_SAKIN_$ETIKET $(( SECONDS - BAS )) sn" | tee -a kanit/cihaz.txt
}

for OLCEK in $YAZI_OLCEKLERI; do
  ETIKET="${G}_x$OLCEK"
  $ADB shell settings put system font_scale $OLCEK
  $ADB shell wm size ${PX_EN}x${PX_BOY}
  $ADB shell wm density $YOGUNLUK; sleep "${EMU_BEKLE:-3}"
  BOYUT=$($ADB shell wm size | tr -d '\r'); YOG=$($ADB shell wm density | tr -d '\r')
  echo "EKRAN $G dp yazi x$OLCEK: $(echo "$BOYUT" | tail -1) | $(echo "$YOG" | tail -1) | beklenen ${PX_EN}x${PX_BOY} px @ ${YOGUNLUK} dpi" | tee -a kanit/cihaz.txt
  # Ayarın gerçekten oturduğunu doğrula; oturmadıysa sürüşü ÇALIŞTIRMA (yanlış ölçüde alınan kanıt kanıt sayılmaz).
  if ! grep -q "Override size: ${PX_EN}x${PX_BOY}\$" <<<"$BOYUT" || ! grep -q "Override density: ${YOGUNLUK}\$" <<<"$YOG"; then
    hata "TABLET_EKRAN_AYARI_OTURMADI_$ETIKET"
    continue
  fi
  rm -rf ekran-kanit
  sakinles
  # TANI (yalnız gözlem; çıkış kodunu ve akışı değiştirmez): qemu/adb/bellek örnekleyici + sınırlı logcat. Ayrıntı: tool/emulator_tani_tablet.sh
  bash tool/emulator_tani_tablet.sh basla "$G" "$OLCEK" || true
  # AKE_APK_DIZIN verilirse AYNI testin önceden derlenmiş APK'sı kullanılır (genislik-<G>.apk, aynı GENISLIK tanımıyla): emülatör çalışırken Gradle
  # derlemesi bellek ve işlemciyi paylaşmaz, her işte yeniden bağımlılık indirilmez. Verilmezse eski yol (yerinde derleme) aynen çalışır.
  DERLENMIS=(); [ -n "${AKE_APK_DIZIN:-}" ] && DERLENMIS=(--use-application-binary="$AKE_APK_DIZIN/genislik-$G.apk")
  LOG="kanit/drive-$G-x$OLCEK.log"
  surus
  # Sürücü uygulamaya HİÇ bağlanamadıysa (koşu 51341521708: Android açılıştan hemen sonra pencereyi yeniden kurdu, sürücü kapanan eski pencereye takılı kaldı)
  # sürüş yalnız BİR kez yinelenir ve kanıta yazılır. "Connected to Flutter app" yazdıysa test başlamıştır: hiçbir hata yinelenmez.
  if [ "$DRIVE_KODU" != "0" ] && grep -q "Connecting to Flutter application" "$LOG" && ! grep -qE "Connected to Flutter app|Some tests failed|EXCEPTION CAUGHT" "$LOG" \
    && ! ls ekran-kanit/*.png >/dev/null 2>&1; then
    echo "TABLET_BAGLANTI_TEKRAR_$ETIKET (sürücü uygulamaya bağlanamadı, test başlamadı; bir kez yinelendi, ilk günlük: drive-$G-x$OLCEK-ilk.log)" | tee -a kanit/cihaz.txt
    mv "$LOG" "kanit/drive-$G-x$OLCEK-ilk.log"
    $ADB shell am force-stop com.akeakademi.ake_akademi || true; sleep "${EMU_BEKLE:-3}"
    surus
  fi
  bash tool/emulator_tani_tablet.sh bitir "$G" "$OLCEK" || true   # özeti günlüğe basar; kanıt dosyaları kanit/tani-*
  if grep -q "ILK_KAYIP" "kanit/tani-kayip-$G-x$OLCEK.txt" 2>/dev/null; then
    hata "TABLET_EMULATOR_KAYBOLDU_$ETIKET (örnekleyici qemu/adb kaybı gördü; ayrıntı kanit/tani-ozet-$G-x$OLCEK.txt)"
  fi
  # Bu koşudan ÖLÇÜLEN değerler (ekran, yazı ölçeği, klavye, güvenli alan) ve varsa tam taşma ayrıntısı kanıt dosyasına da kopyalanır.
  grep -hE "CIHAZ_MANTIKSAL|OLCU_41" kanit/drive-$G-x$OLCEK.log | sed 's/^.*flutter *([0-9]*): //' >> kanit/cihaz.txt || true
  grep -hA80 "TASMA_AYRINTI_" kanit/drive-$G-x$OLCEK.log | sed 's/^.*flutter *([0-9]*): //' > kanit/tasma-$G-x$OLCEK.txt || true
  if [ "$DRIVE_KODU" != "0" ]; then
    hata "TABLET_DRIVE_HATA_$ETIKET kod=$DRIVE_KODU"
  elif grep -q "Some tests failed" kanit/drive-$G-x$OLCEK.log; then
    hata "TABLET_DRIVE_HATA_$ETIKET kod=0 ama günlükte 'Some tests failed'"
  fi
  for f in ekran-kanit/*.png; do [ -e "$f" ] && cp "$f" "kanit/ekranlar/x$OLCEK-$(basename "$f")"; done
  EKSIK=""
  for AD in "${ZORUNLU[@]}"; do [ -s "ekran-kanit/$G-$AD.png" ] || EKSIK="$EKSIK $AD"; done
  if [ -n "$EKSIK" ]; then
    hata "TABLET_EKRAN_EKSIK_$ETIKET:$EKSIK"
  fi
done

if [ "$GENEL_HATA" != "0" ]; then
  echo "TABLET EKRAN YÜRÜYÜŞÜ BAŞARISIZ (ayrıntı: kanit/cihaz.txt)" >&2
  exit 1
fi
echo "TABLET_TAMAM_$G" | tee -a kanit/cihaz.txt
