#!/bin/bash
# TEK SEFERLİK iPad tanısı: yalnız surucu-ais-soru başlangıcı. Yeniden deneme YOK. 900 sn sessizlikte sonuç İPTAL/KIRMIZI olarak açık kalır.
# Zaman çizelgesi: her sürücü satırı saat damgalı (tanı-zaman.log), 20 sn'de bir simülatör ve süreç durumu (tanı-durum.log).
cd "$(dirname "$0")/.." || exit 1
mkdir -p kanit
ts() { date -u +%H:%M:%S; }
UDID=$(xcrun simctl list devices available -j | python3 -c "import sys,json; d=json.load(sys.stdin)['devices']; print(next(x['udid'] for k,v in sorted(d.items(), reverse=True) if 'iOS' in k for x in v if x['name'].startswith('iPad')))")
export UDID
echo "AYGIT $UDID $(xcrun simctl list devices | grep "$UDID" | head -1 | sed 's/^ *//')" | tee kanit/ipad-cihaz.txt
xcrun simctl boot "$UDID" || true
xcrun simctl bootstatus "$UDID" -b > kanit/ipad-bootstatus.log 2>&1; echo "ZAMAN $(ts) simülatör hazır kod=$?"
: > kanit/tani-zaman.log; : > kanit/tani-durum.log
durum() { # 20 sn'de bir: simülatör durumu, uygulama süreci, sürücü/Xcode süreçleri
  while true; do
    { echo "--- $(ts) ---"
      xcrun simctl list devices booted 2>&1 | grep -E "Booted" | head -2
      echo "uygulama süreci: $(xcrun simctl spawn "$UDID" launchctl list 2>/dev/null | grep -i akeakademi | head -2 | tr '\n' ' ' || true)"
      echo "uygulama yüklü: $(xcrun simctl listapps "$UDID" 2>/dev/null | grep -ci 'com.akeakademi')"
      ps -axo pid,etime,pcpu,command | grep -E "flutter_tools|xcodebuild|flutter drive|debugserver" | grep -v grep | cut -c1-140 | head -4
      vm_stat | head -3 | tr '\n' ' '; echo; } >> kanit/tani-durum.log
    sleep 20
  done
}
durum & DPID=$!
T0=$(date +%s)
( flutter drive -v --no-pub --driver=test_driver/integration_test.dart --target=integration_test/ais_soru_test.dart -d "$UDID" 2>&1 \
  | python3 -u -c "import sys,time
for l in sys.stdin:
    print(time.strftime('%H:%M:%S',time.gmtime())+' '+l.rstrip()[:240], flush=True)" > kanit/tani-zaman.log ) &
SPID=$!
SON=0; SESSIZ=0; SONBOY=0
while kill -0 $SPID 2>/dev/null; do
  sleep 10
  B=$(wc -c < kanit/tani-zaman.log | tr -d ' ')
  if [ "$B" = "$SONBOY" ]; then SESSIZ=$((SESSIZ+10)); else SESSIZ=0; SONBOY=$B; fi
  [ $(( ($(date +%s)-T0) % 60 )) -lt 10 ] && echo "NABIZ $(ts) t=$(( $(date +%s)-T0 ))s sessiz=${SESSIZ}s son=[$(tail -1 kanit/tani-zaman.log | cut -c1-110)]"
  if [ $SESSIZ -ge 900 ] || [ $(( $(date +%s)-T0 )) -ge 1800 ]; then
    echo "IPTAL $(ts): sessiz=${SESSIZ}s toplam=$(( $(date +%s)-T0 ))s — sonuç İPTAL/KIRMIZI, yeniden koşulmaz"
    pkill -f flutter_tools 2>/dev/null; kill $SPID 2>/dev/null; SON=2; break
  fi
done
[ $SON = 0 ] && { wait $SPID; }
kill $DPID 2>/dev/null
echo "=== ZAMAN ÇİZELGESİ (kilit olaylar) ==="
grep -nE "Running Xcode build|Xcode build done|Installing|Launching|Dart VM Service|VM Service|Connecting|Observatory|vmServiceUri|Syncing|Test running|All tests passed|Some tests failed|ERROR|Exception|Timeout|timed out" kanit/tani-zaman.log | head -40
echo "=== SON 25 SATIR ==="; tail -25 kanit/tani-zaman.log
echo "=== SON DURUM KAYITLARI ==="; tail -30 kanit/tani-durum.log
[ $SON = 2 ] && exit 2
grep -q "All tests passed" kanit/tani-zaman.log && { echo "SONUÇ: GEÇTİ"; exit 0; }
echo "SONUÇ: KIRMIZI"; exit 1
