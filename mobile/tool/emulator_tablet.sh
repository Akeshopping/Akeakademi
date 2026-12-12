#!/usr/bin/env bash
# Yalnız TABLET ekran kanıtı (CI emülatörü; GERÇEK tablet değil): 820×1180 dikey ve 1180×820 yatay, normal ve büyük yazı (font_scale 1.5).
set -uo pipefail
cd "$(dirname "$0")/.."
mkdir -p kanit/ekranlar
adb wait-for-device
adb shell input keyevent 82 || true
for A in window_animation_scale transition_animation_scale animator_duration_scale; do adb shell settings put global $A 1 || true; done
adb shell getprop ro.product.model | tr -d '\r' | sed 's/^/EMULATOR_MODEL=/' | tee kanit/cihaz.txt
G=${1:?genislik}
for OLCEK in ${2:?yazi olcegi}; do
  adb shell settings put system font_scale $OLCEK
  for _ in 1; do
    # 213 dpi (1 dp = 1,33 piksel): aynı mantıksal ölçü, %56 az piksel; 1640×2360 ekran görüntüleri yazılım GPU'lu emülatörü düşürüyordu
    case $G in 820) adb shell wm size 1093x1573;; 1180) adb shell wm size 1573x1093;; esac
    adb shell wm density 213; sleep 3
    echo "EKRAN $G dp yazi x$OLCEK: $(adb shell wm size | tr -d '\r' | tail -1)" | tee -a kanit/cihaz.txt
    rm -rf ekran-kanit
    flutter drive --no-pub --driver=test_driver/integration_test.dart --target=integration_test/ekranlar_test.dart -d emulator-5554 \
      --dart-define=GENISLIK=$G 2>&1 | tee kanit/drive-$G-x$OLCEK.log
    if [ "${PIPESTATUS[0]}" != "0" ]; then echo "TABLET_DRIVE_HATA_${G}_x$OLCEK" | tee -a kanit/cihaz.txt; DRIVE_HATASI=1; fi
    for f in ekran-kanit/*.png; do [ -e "$f" ] && cp "$f" "kanit/ekranlar/x$OLCEK-$(basename "$f")"; done
  done
done
adb shell settings put system font_scale 1.0; adb shell wm size reset; adb shell wm density reset
# Yürüyüş düşerse iş KIRMIZI olur (önceden yalnız cihaz.txt'ye yazılıyor, iş yeşil görünüyordu).
[ "${DRIVE_HATASI:-0}" = "0" ] || { echo 'TABLET EKRAN YÜRÜYÜŞÜ BAŞARISIZ' >&2; exit 1; }
