#!/bin/bash
# iPad simülatör işi: her adım kendi zaman aşımıyla koşar; takılırsa HANGİ adımda olduğu ve simülatör/süreç durumu iş günlüğüne yazılır,
# iş KIRMIZI biter (zaman aşımı başarı sayılmaz, yutulmaz). Önceki durum: Xcode build bittikten sonra sürücü 40 dk sessiz takılıp iş iptal oldu.
cd "$(dirname "$0")/.." || exit 1
mkdir -p kanit ekran-kanit
ts() { date -u +%H:%M:%S; }
tani() {
  echo "=== TAKILMA TANISI ($(ts)) adım=$1 ==="
  echo "--- simctl list booted ---"; xcrun simctl list devices booted 2>&1 | head -8
  echo "--- süreçler (flutter/xcodebuild/Runner/simctl) ---"; ps -axo pid,etime,pcpu,rss,command | grep -E "flutter|dart|xcodebuild|Runner|simctl|CoreSimulator" | grep -v grep | cut -c1-200 | head -25
  echo "--- sürücü günlüğü son 15 satır ---"; tail -15 "$2" 2>/dev/null | cut -c1-200
  echo "--- simülatör günlüğü (son 3 dk, Runner/crash/hang) ---"
  xcrun simctl spawn "$UDID" log show --last 3m --style compact 2>/dev/null | grep -iE "Runner|crash|hang|watchdog|jetsam|terminat" | tail -25 | cut -c1-220
  echo "--- yüklü uygulama ---"; xcrun simctl listapps "$UDID" 2>/dev/null | grep -i "CFBundleIdentifier.*akeakademi\|ake_akademi" | head -3
  echo "--- disk/bellek ---"; df -h / | tail -1; vm_stat | head -6
}
# adim <ad> <saniye> <günlük> <komut...>
adim() {
  local ad="$1" sn="$2" gunluk="$3"; shift 3
  echo "ADIM_BASLA $ad $(ts) sınır=${sn}s"
  : > "$gunluk"
  ( set -o pipefail; "$@" 2>&1 | tee "$gunluk" ) &
  local pid=$! t=0 son=""
  while kill -0 $pid 2>/dev/null; do
    sleep 5; t=$((t+5))
    if [ $((t % 60)) -eq 0 ]; then
      local yeni; yeni=$(tail -1 "$gunluk" | cut -c1-120)
      echo "NABIZ $ad t=${t}s sonSatir=[${yeni}] $([ "$yeni" = "$son" ] && echo SESSIZ || echo akiyor)"; son="$yeni"
    fi
    if [ $t -ge "$sn" ]; then
      echo "ADIM_ZAMAN_ASIMI $ad ${sn}s aşıldı $(ts)"
      tani "$ad" "$gunluk"
      pkill -P $pid 2>/dev/null; pkill -f "flutter_tools" 2>/dev/null; kill $pid 2>/dev/null
      echo "ADIM_BITTI $ad sonuç=ZAMAN_ASIMI"; exit 1
    fi
  done
  wait $pid; local k=$?
  echo "ADIM_BITTI $ad kod=$k $(ts)"
  [ $k -eq 0 ] || { tani "$ad" "$gunluk"; exit $k; }
}
UDID=$(xcrun simctl list devices available -j | python3 -c "import sys,json; d=json.load(sys.stdin)['devices']; print(next(x['udid'] for k,v in sorted(d.items(), reverse=True) if 'iOS' in k for x in v if x['name'].startswith('iPad')))")
export UDID
xcrun simctl boot "$UDID" || true   # zaten açıksa hata normal (önceki iş akışıyla aynı)
adim sim-hazir 420 kanit/ipad-bootstatus.log xcrun simctl bootstatus "$UDID" -b
echo "IPAD_SIMULATOR $(xcrun simctl list devices | grep "$UDID" | head -1 | sed 's/^ *//')" | tee kanit/ipad-cihaz.txt
grep -q "IPAD_SIMULATOR iPad" kanit/ipad-cihaz.txt || { echo "iPad değil"; exit 1; }
adim surucu-ais-soru 900 kanit/ipad-ais-soru-drive.log flutter drive --no-pub --driver=test_driver/integration_test.dart --target=integration_test/ais_soru_test.dart -d "$UDID"
adim surucu-secici 900 kanit/ipad-secici-drive.log flutter drive --no-pub --driver=test_driver/integration_test.dart --target=integration_test/secici_test.dart -d "$UDID"
