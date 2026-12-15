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
    # TANI (hatayı gizlemez): emülatör uygulama AÇILIRKEN mi, yürüyüş SIRASINDA mı gidiyor? logcat + bellek örneği + düşme anındaki ekran sayısı.
    adb logcat -c || true
    adb logcat -v time > kanit/logcat-$G-x$OLCEK.txt 2>&1 &
    LOGCAT_PID=$!
    ( while :; do echo "== $(date +%T) cihaz=$(adb get-state 2>&1 | tr -d '\r') png=$(ls ekran-kanit/*.png 2>/dev/null | wc -l)"; adb shell 'grep -E "MemTotal|MemAvailable|SwapFree" /proc/meminfo' 2>&1 | tr -d '\r'; adb shell dumpsys meminfo -s 2>&1 | tr -d '\r' | grep -E "Total RAM|Free RAM|Lost RAM|Used RAM"; echo "HOST $(uptime | sed 's/.*load/load/') | $(free -m | awk '/Mem:/{print "bos_MB="$7}')"; ps -eo pid,pcpu,rss,etime,stat,comm 2>/dev/null | grep -iE "qemu|emulator" | grep -v grep; sleep 5; done ) > kanit/bellek-$G-x$OLCEK.txt 2>&1 &
    BELLEK_PID=$!
    flutter drive --no-pub --driver=test_driver/integration_test.dart --target=integration_test/ekranlar_test.dart -d emulator-5554 \
      --dart-define=GENISLIK=$G 2>&1 | tee kanit/drive-$G-x$OLCEK.log
    DRIVE_KODU=${PIPESTATUS[0]}
    kill $BELLEK_PID $LOGCAT_PID 2>/dev/null || true
    NPNG=$(ls ekran-kanit/*.png 2>/dev/null | wc -l)
    LOG=kanit/drive-$G-x$OLCEK.log
    if [ "$DRIVE_KODU" != "0" ]; then
      echo "TABLET_DRIVE_HATA_${G}_x$OLCEK kod=$DRIVE_KODU cihaz_durumu=$(adb get-state 2>&1 | tr -d '\r')" | tee -a kanit/cihaz.txt
      # Evre ayrımı LOG'dan (png sayısı güvenilmez: ekran görüntüleri sürücü bitince kopyalanır).
      if grep -q "BUILD FAILED\|Gradle threw an error" "$LOG"; then FAZ="DERLEME (Gradle/ağ) — emülatör kusuru DEĞİL"
      elif ! grep -q "CIHAZ_MANTIKSAL_GENISLIK" "$LOG"; then FAZ="UYGULAMA AÇILIRKEN (ilk yürüyüş çıktısından önce)"
      elif grep -q "TASMA_TANI" "$LOG"; then FAZ="YÜRÜYÜŞ SIRASINDA — uygulama taşma/çizim hatası (cihaz yaşıyor mu: $(adb get-state 2>&1 | tr -d '\r'))"
      elif grep -q "device offline\|Service has disappeared" "$LOG"; then FAZ="YÜRÜYÜŞ SIRASINDA — emülatör/uygulama bağlantısı koptu (cihaz offline)"
      else FAZ="YÜRÜYÜŞ SIRASINDA — başka hata (log'a bak)"; fi
      echo "TANI: $FAZ" | tee -a kanit/cihaz.txt
      # İş günlüğüne özet (artifact indirilemese de nedeni gösterir): bellek örneğinin son hâli + logcat'te ölüm/bellek izleri.
      echo "--- BELLEK (son örnekler) ---"; tail -n 24 kanit/bellek-$G-x$OLCEK.txt 2>/dev/null
      echo "--- ANA BİLGİSAYAR: emülatör süreci şimdi ---"; ps -eo pid,pcpu,rss,etime,stat,comm 2>/dev/null | grep -iE "qemu|emulator" | grep -v grep || echo "emülatör süreci YOK (çöktü/öldü)"; free -m | head -3; sudo -n dmesg 2>/dev/null | tail -n 12; ls -la /tmp/android-runner 2>/dev/null | head -8
      # Emülatör çökme veritabanı (Crashpad): dosyalar + okunur izler (artifact indirilemediği için iş günlüğüne).
      find /tmp/android-runner -type f 2>/dev/null | head -n 12
      for d in $(find /tmp/android-runner -type f \( -name '*.dmp' -o -name '*.txt' -o -name '*.log' \) 2>/dev/null | head -n 4); do echo "-- $d"; strings -n 8 "$d" 2>/dev/null | grep -aiE "signal|abort|assert|fatal|swiftshader|vulkan|gles|angle|qemu|crash|SIG" | head -n 12; done
      echo "--- LOGCAT (lmkd/öldürme/çökme/ANR/emülatör) ---"; grep -aiE "lmkd|lowmemory|low memory|killing|Fatal signal|FATAL EXCEPTION|ANR in|am_kill|process died|has died|SurfaceFlinger.*(error|fail)|qemu|goldfish.*(error|fail)" kanit/logcat-$G-x$OLCEK.txt 2>/dev/null | tail -n 25
      DRIVE_HATASI=1
    fi
    for f in ekran-kanit/*.png; do [ -e "$f" ] && cp "$f" "kanit/ekranlar/x$OLCEK-$(basename "$f")"; done
  done
done
adb shell settings put system font_scale 1.0; adb shell wm size reset; adb shell wm density reset
# Yürüyüş düşerse iş KIRMIZI olur (önceden yalnız cihaz.txt'ye yazılıyor, iş yeşil görünüyordu).
[ "${DRIVE_HATASI:-0}" = "0" ] || { echo 'TABLET EKRAN YÜRÜYÜŞÜ BAŞARISIZ' >&2; exit 1; }
