#!/usr/bin/env bash
# Sayfa Akışı kanıtı: iPhone SİMÜLATÖRÜ, boş ve yüklü Mac. Kullanım: cd mobile && bash tool/acilis_kanit_ios.sh   Çıktı: kanit-acilis/
set -uo pipefail
cd "$(dirname "$0")/.."; K=kanit-acilis; mkdir -p "$K"
flutter build ios --debug --simulator --dart-define=AKE_COMMIT="${AKE_COMMIT:-yerel}" -t integration_test/acilis_kanit_test.dart > "$K/derleme.txt" 2>&1 || { tail -40 "$K/derleme.txt"; exit 1; }
U=$(xcrun simctl list devices available -j | python3 -c "
import sys, json, re
d = json.load(sys.stdin)['devices']
l = [(tuple(map(int, re.findall(r'\d+', k.split('iOS')[-1]))), x['udid']) for k, v in d.items() if 'iOS' in k for x in v if x['name'].startswith('iPhone')]
l.sort(key=lambda a: a[0]); print(l[-1][1])")
xcrun simctl boot "$U" 2>/dev/null; xcrun simctl bootstatus "$U" -b >/dev/null
N=$(sysctl -n hw.ncpu); { sw_vers; echo "çekirdek $N"; xcrun simctl list devices | grep "$U"; echo "commit ${AKE_COMMIT:-yerel}"; } | tee "$K/ortam.txt"
P=$(/usr/libexec/PlistBuddy -c 'Print CFBundleIdentifier' build/ios/iphonesimulator/Runner.app/Info.plist)
xcrun simctl install "$U" build/ios/iphonesimulator/Runner.app || exit 1
yuk() { sysctl -n vm.loadavg | tr -d '{}' | awk '{print $1}'; }
KOD=0
kos() { # kos <ad> <yük süreci sayısı>
  local i IS=() LP
  for i in $(seq 1 "$2"); do yes > /dev/null & IS+=($!); done
  [ "$2" = 0 ] || sleep 20
  xcrun simctl spawn "$U" log stream --level debug --style compact --predicate 'eventMessage CONTAINS "AKE_KANIT"' > "$K/$1.txt" 2>&1 & LP=$!
  sleep 3; echo "$1 yük başta $(yuk)" >> "$K/ortam.txt"; xcrun simctl launch --terminate-running-process "$U" "$P" > /dev/null
  for i in $(seq 1 90); do grep -q "BITTI" "$K/$1.txt" && break; sleep 2; done
  sleep 1; kill $LP ${IS[@]+"${IS[@]}"} 2>/dev/null; wait 2>/dev/null
  grep -q "BITTI|aykiri=0" "$K/$1.txt" || KOD=1
  echo "== $1"; sed 's/.*AKE_KANIT|//' "$K/$1.txt" | grep -a "|"
}
for i in $(seq 1 24); do awk "BEGIN{exit !($(yuk) > $N)}" || break; sleep 10; done   # simülatörün ilk açılış işleri bitsin
{ kos bos-1 0; kos bos-2 0; kos yuklu-1 $((N * 6)); kos yuklu-2 $((N * 12)); } | tee "$K/ozet.txt"
cat "$K/ortam.txt"; exit $KOD
