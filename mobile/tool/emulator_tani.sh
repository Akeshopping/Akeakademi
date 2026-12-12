#!/usr/bin/env bash
# TANI (kırmızıyı gizlemez): emülatör elle başlatıldı → çıkış kodu ve çıktısı yakalanır. Kip: bos | bos-flutter | yuruyus
# bos: yalnız emülatör + adb screencap/kaydırma (Flutter yok); bos-flutter: düz uygulama + flutter drive + ekran görüntüsü; yuruyus: CI'daki gerçek ekran yürüyüşü.
set -uo pipefail
cd "$(dirname "$0")/.."
MOD=${1:?kip}
export PATH="$ANDROID_HOME/platform-tools:$PATH"
mkdir -p kanit ekran-kanit
T() { date +%H:%M:%S; }
if ! timeout 300 adb wait-for-device; then
  echo "TANI: emülatör 300 sn içinde adb'ye bağlanmadı (AÇILMADI — başlatma/boot sorunu, uygulama değil)"
  echo "--- emulator-cikis.txt ---"; cat kanit/emulator-cikis.txt 2>/dev/null || echo "(emülatör süreci hâlâ çalışıyor veya çıkış kodu yazılmadı)"
  echo "--- emulator-cikti.txt (son 60 satır) ---"; tail -60 kanit/emulator-cikti.txt 2>/dev/null
  echo "--- süreçler ---"; pgrep -af 'qemu|emulator' | cut -c1-200
  echo "--- adb devices ---"; adb devices -l
  exit 1
fi
for i in $(seq 1 180); do [ "$(adb shell getprop sys.boot_completed 2>/dev/null | tr -d '\r')" = 1 ] && break; sleep 2; done
echo "$(T) AÇILDI sys.boot_completed=$(adb shell getprop sys.boot_completed | tr -d '\r') qemu_pid=$(pgrep -f qemu-system | head -1)"
adb shell input keyevent 82 || true
for A in window_animation_scale transition_animation_scale animator_duration_scale; do adb shell settings put global $A 1 || true; done
adb shell settings put system font_scale 1.0
adb shell wm size 1093x1573; adb shell wm density 213; sleep 3
echo "$(T) EKRAN $(adb shell wm size | tr -d '\r' | tail -1)"
adb logcat -c || true
( adb logcat -v time > kanit/logcat-$MOD.txt 2>&1 & )
QPID=$(pgrep -f qemu-system | head -1)
( while :; do
    echo "$(T) qemu=$(pgrep -f qemu-system | head -1 || true) adb=$(adb get-state 2>&1 | tr -d '\r') host_bos_MB=$(free -m | awk '/Mem:/{print $7}')"
    sleep 3
  done ) > kanit/ornek-$MOD.txt 2>&1 &
ORNEK=$!
KOD=0
case $MOD in
  bos)
    for i in $(seq 1 30); do
      adb exec-out screencap -p > /tmp/s.png 2>/dev/null || echo "$(T) screencap HATA"
      adb shell input swipe 500 1200 500 600 200 2>/dev/null || echo "$(T) swipe HATA"
      echo "$(T) BOS_ADIM $i qemu=$(pgrep -f qemu-system | head -1)"
      pgrep -f qemu-system >/dev/null || { echo "$(T) BOS: emülatör süreci kayboldu (adım $i)"; KOD=1; break; }
      sleep 6
    done;;
  bos-flutter)
    flutter drive --no-pub --driver=test_driver/integration_test.dart --target=integration_test/kontrol_test.dart -d emulator-5554 2>&1 | tee kanit/drive-$MOD.log; KOD=${PIPESTATUS[0]};;
  yuruyus)
    flutter drive --no-pub --driver=test_driver/integration_test.dart --target=integration_test/ekranlar_test.dart -d emulator-5554 --dart-define=GENISLIK=820 2>&1 | tee kanit/drive-$MOD.log; KOD=${PIPESTATUS[0]};;
esac
# Emülatörü KAPATMADAN önce: kendiliğinden mi gitti? (çıkış kodu dosyası yalnız süreç bitince yazılır)
sleep 2
if [ -f kanit/emulator-cikis.txt ]; then EMU_OLDU=1; else EMU_OLDU=0; fi
kill $ORNEK 2>/dev/null || true
echo "================ TANI ÖZETİ ($MOD) ================"
echo "kip=$MOD surucu_cikis=$KOD emulator_kendiliginden_bitti=$EMU_OLDU adb=$(adb get-state 2>&1 | tr -d '\r')"
echo "--- emülatör çıkış kodu (128+N = N numaralı sinyal) ---"; cat kanit/emulator-cikis.txt 2>/dev/null || echo "(dosya yok: emülatör hâlâ çalışıyordu)"
echo "--- emülatör çıktısının son 25 satırı ---"; tail -n 25 kanit/emulator-cikti.txt 2>/dev/null | cut -c1-220
echo "--- emülatör çıktısında hata/sinyal izleri ---"; grep -aiE "fatal|panic|abort|segfault|signal|crash|assert|out of memory|killed|error" kanit/emulator-cikti.txt 2>/dev/null | tail -n 15 | cut -c1-220
echo "--- örnekleyici: son 8 satır (qemu pid boşalınca = süreç gitti) ---"; tail -n 8 kanit/ornek-$MOD.txt
echo "--- örnekleyici: qemu'nun son görüldüğü ve ilk kaybolduğu an ---"
awk '/qemu= /{print "KAYIP " $0; exit}' kanit/ornek-$MOD.txt; grep -v "qemu= " kanit/ornek-$MOD.txt | tail -n 1 | sed 's/^/SON GÖRÜLEN /'
echo "--- ana bilgisayar çekirdek günlüğü (oom/öldürme/segfault/kvm) ---"; sudo -n dmesg 2>/dev/null | grep -aiE "oom|out of memory|killed process|segfault|general protection|trap|kvm|qemu" | tail -n 12 | cut -c1-200
echo "--- logcat son 12 satır ---"; tail -n 12 kanit/logcat-$MOD.txt | cut -c1-200
echo "--- sürücü günlüğü son 10 satır ---"; tail -n 10 kanit/drive-$MOD.log 2>/dev/null | cut -c1-200
if [ "$EMU_OLDU" = "1" ]; then echo "SONUÇ: emülatör süreci kendiliğinden bitti/öldü — KIRMIZI"; exit 1; fi
adb emu kill >/dev/null 2>&1 || true
[ "$KOD" = "0" ] || { echo "SONUÇ: sürücü/adım hatası (kod=$KOD) — KIRMIZI"; exit 1; }
echo "SONUÇ: bu kipte emülatör yaşadı ve adımlar tamamlandı"
