#!/usr/bin/env bash
# Emülatörde (CI) ekran kanıtı: 320 ve 390 dp genişlikte ekran yürüyüşü + GERÇEK ZAMANLI açılış kaydı. Çıktı: mobile/kanit/
set -uo pipefail
cd "$(dirname "$0")/.."
PAKET=com.akeakademi.ake_akademi
APK=${1:-kanit-apk/ake-release.apk}   # GERÇEK uygulama (lib/main.dart, release). flutter drive başka bir APK (test girişi) kurar; ikisi karışmamalı.
mkdir -p kanit-apk
mkdir -p kanit
adb wait-for-device
adb shell input keyevent 82 || true
adb shell settings put global window_animation_scale 1 || true
adb shell settings put global transition_animation_scale 1 || true
adb shell settings put global animator_duration_scale 1 || true
cihaz() { # $1=mantıksal dp genişlik
  case "$1" in
    320) adb shell wm size 640x1360; adb shell wm density 320;;
    390) adb shell wm size 780x1600; adb shell wm density 320;;
    820) adb shell wm size 1640x2360; adb shell wm density 320;;    # tablet dikey (820×1180 dp; emülatör ekranı, GERÇEK tablet değil)
    1180) adb shell wm size 2360x1640; adb shell wm density 320;;   # tablet yatay (1180×820 dp)
  esac
  sleep 3
  echo "EKRAN $1 dp: $(adb shell wm size | tr -d '\r' | tail -1) / $(adb shell wm density | tr -d '\r' | tail -1)" | tee -a kanit/cihaz.txt
}
adb shell getprop ro.product.model | tr -d '\r' | sed 's/^/EMULATOR_MODEL=/' | tee kanit/cihaz.txt
adb shell getprop ro.build.version.release | tr -d '\r' | sed 's/^/ANDROID=/' | tee -a kanit/cihaz.txt

# 1) ekran yürüyüşü (flutter drive; test verisi = sahte sunucu)
for G in 320 390; do
  cihaz $G
  flutter drive --no-pub --driver=test_driver/integration_test.dart --target=integration_test/ekranlar_test.dart -d emulator-5554 \
    --dart-define=GENISLIK=$G 2>&1 | tee kanit/drive-$G.log
  if [ "${PIPESTATUS[0]}" != "0" ]; then echo "DRIVE_HATA_$G" | tee -a kanit/cihaz.txt; DRIVE_HATASI=1; fi
done
# 1s) 3/5/10 seçici + hak paneli (Soru çöz ekranı, ders seçmeden önce; hak 12 ve hak 0). Test verisi = sahte sunucu. Hata işleri düşürmez, kanıt dosyasına yazılır.
for G in 390; do
  cihaz $G
  flutter drive --no-pub --driver=test_driver/integration_test.dart --target=integration_test/secici_test.dart -d emulator-5554 2>&1 | tee kanit/secici-drive.log
  if [ "${PIPESTATUS[0]}" != "0" ]; then echo "SECICI_HATA" | tee -a kanit/cihaz.txt; DRIVE_HATASI=1; fi
done
# 1a) GERÇEK yayımlı sorular (işaretli matematik/fen + gerçek kısa/uzun): 390 ve 820 dp, normal ve 2x yazı. Çıktı: kanit/gercek-soru-*.log
for G in 390 820; do
  cihaz $G
  for OLC in 1.0 2.0; do
    adb shell settings put system font_scale $OLC
    sleep 2
    flutter drive --no-pub --driver=test_driver/integration_test.dart --target=integration_test/gercek_soru_test.dart -d emulator-5554 \
      --dart-define=GENISLIK=$G --dart-define=OLCEK=x${OLC%.*} 2>&1 | tee kanit/gercek-soru-$G-x${OLC%.*}.log
    if [ "${PIPESTATUS[0]}" != "0" ]; then echo "GERCEK_SORU_HATA_${G}_$OLC" | tee -a kanit/cihaz.txt; fi
  done
done
adb shell settings put system font_scale 1.0
# 1a2) AI Studio'dan KABUL EDİLEN gerçek sorular (kısa, uzun, kesir, üst simge, kök, öncül): 390 dp, normal ve 2x yazı. Çıktı: kanit/ais-soru-*.log
cihaz 390
for OLC in 1.0 2.0; do
  adb shell settings put system font_scale $OLC
  sleep 2
  flutter drive --no-pub --driver=test_driver/integration_test.dart --target=integration_test/ais_soru_test.dart -d emulator-5554 \
    --dart-define=GENISLIK=390 --dart-define=OLCEK=x${OLC%.*} 2>&1 | tee kanit/ais-soru-390-x${OLC%.*}.log
  if [ "${PIPESTATUS[0]}" != "0" ]; then echo "AIS_SORU_HATA_390_$OLC" | tee -a kanit/cihaz.txt; fi
done
adb shell settings put system font_scale 1.0
# 1b) tablet ekranları ayrı işte (tool/emulator_tablet.sh): bu iş 60 dk sınırına takılıyordu.
mkdir -p kanit/ekranlar && cp -r ekran-kanit/*.png kanit/ekranlar/ 2>/dev/null || true

# 2) GERÇEK UYGULAMA: lib/main.dart, release (AOT), Preview adresli. Sürücüden SONRA derlenir (release derlemesi dev-bağımlılık eklentilerini
#    kayıttan çıkarır; önce yapılırsa sürücü eklentiyi bulamaz) ve flutter drive'ın ezdiği yoldan ayrı kopyalanır.
# (Gerçek uygulama release APK'sı workflow'da emülatörden önce derlendi: kanit-apk/ake-release.apk)
[ -f "$APK" ] || { echo "HATA: $APK yok"; exit 1; }
# Gradle/Kotlin arka plan işlemleri emülatörle CPU paylaşıp kaydı bozar: durdur ve sistemin sakinleşmesini bekle
(cd android && ./gradlew --stop >/dev/null 2>&1 || true); pkill -f GradleDaemon 2>/dev/null || true; pkill -f KotlinCompileDaemon 2>/dev/null || true
adb shell settings put global hide_error_dialogs 1 || true
adb shell am broadcast -a android.intent.action.CLOSE_SYSTEM_DIALOGS >/dev/null 2>&1 || true
sleep 20
adb uninstall $PAKET >/dev/null 2>&1 || true   # sürücünün kurduğu test derlemesini kaldır
adb install "$APK" && echo "GERCEK_APK_KURULDU $(basename "$APK")" | tee -a kanit/cihaz.txt
adb shell dumpsys package $PAKET | grep -E "versionName|flags=" | head -3 | tee -a kanit/cihaz.txt
: > kanit/olcum.txt
kayit() { # $1=dp $2=ad $3=temiz|kal $4=animator ölçeği (1 normal, 0 = hareketi azalt)
  cihaz $1
  adb shell settings put global animator_duration_scale $4
  adb shell settings put global transition_animation_scale $4   # Flutter 'hareketi azalt'ı (disableAnimations) buradan alır
  adb shell settings put global window_animation_scale $4
  [ "$3" = "temiz" ] && adb shell pm clear $PAKET >/dev/null
  adb shell am force-stop $PAKET
  for deneme in 1 2; do
    adb logcat -c
    adb shell rm -f /sdcard/$2.mp4
    ( adb shell screenrecord --time-limit 14 --bit-rate 8000000 /sdcard/$2.mp4 ) &
    sleep 1.5
    adb shell am start -W -n $PAKET/.MainActivity >/dev/null
    sleep 13
    wait || true
    sleep 1
    adb pull /sdcard/$2.mp4 kanit/$2.mp4 >/dev/null 2>&1 || echo "KAYIT_ALINAMADI_$2" | tee -a kanit/cihaz.txt
    sure=$(ffprobe -v error -show_entries format=duration -of csv=p=0 kanit/$2.mp4 2>/dev/null | cut -d. -f1)
    [ "$3" != "temiz" ] && break        # ikinci açılışta uygulama verileri korunur
    [ "${sure:-0}" -ge 6 ] && break
    echo "KAYIT_KISA_$2 (sure=${sure:-0}) deneme=$deneme" | tee -a kanit/cihaz.txt
    adb shell am force-stop $PAKET; [ "$3" = "temiz" ] && adb shell pm clear $PAKET >/dev/null
  done
  adb exec-out screencap -p > kanit/$2-son.png
  { echo "--- $2 ($1 dp, animator=$4)"; adb logcat -d -s flutter:I 2>/dev/null | grep AKE_OLCUM; } >> kanit/olcum.txt
}
kayit 390 acilis-390-ilk-acilis temiz 1
kayit 320 acilis-320-ilk-acilis temiz 1
kayit 390 acilis-390-ikinci-acilis kal 1      # aynı kurulum, yeni süreç: animasyon yeniden OYNAMALI
kayit 320 acilis-320-hareket-azalt temiz 0     # sistem animasyonları kapalı: animasyon OYNAMAMALI
adb shell settings put global animator_duration_scale 1; adb shell settings put global transition_animation_scale 1; adb shell settings put global window_animation_scale 1
cat kanit/olcum.txt

# 3) videolardan kareler (ffmpeg varsa) ve süre bilgisi
if command -v ffmpeg >/dev/null; then
  for v in kanit/acilis-*.mp4; do
    ad=$(basename "$v" .mp4)
    ffprobe -v error -show_entries format=duration -of csv=p=0 "$v" 2>/dev/null | sed "s/^/SURE_SN $ad=/" | tee -a kanit/cihaz.txt
    ffprobe -v error -count_frames -select_streams v:0 -show_entries stream=nb_read_frames -of csv=p=0 "$v" 2>/dev/null | sed "s/^/KARE_SAYISI $ad=/" | tee -a kanit/cihaz.txt
    ffmpeg -v error -y -i "$v" -vf "fps=5,scale=160:-1,tile=8x5" -frames:v 1 "kanit/$ad-kareler.png" || true
  done
fi
adb shell wm size reset; adb shell wm density reset
echo "bitti"

# ekran yürüyüşü başarısızsa iş kırmızı olur (kanıtlar yine de yüklenir)
[ "${DRIVE_HATASI:-0}" = "0" ] || { echo 'EKRAN YÜRÜYÜŞÜ BAŞARISIZ' >&2; exit 1; }
