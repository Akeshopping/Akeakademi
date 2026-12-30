#!/usr/bin/env bash
# Kullanım: bash kos.sh eski yeni   (iki depo klasörü). Sıra her turda ters çevrilir: eski,yeni,yeni,eski …
set -uo pipefail
KOK=$PWD; K=$PWD/sonuc; mkdir -p "$K"
for d in eski yeni; do
  cp ab_test.dart "$d/mobile/integration_test/ab_test.dart"
  (cd "$d/mobile" && flutter config --no-enable-swift-package-manager >/dev/null; ./kur.sh >/dev/null && flutter build ios --debug --simulator -t integration_test/ab_test.dart) > "$K/derleme-$d.txt" 2>&1 || { tail -40 "$K/derleme-$d.txt"; exit 1; }
done
U=$(xcrun simctl list devices available -j | python3 -c "
import sys, json, re
d = json.load(sys.stdin)['devices']
l = [(tuple(map(int, re.findall(r'\d+', k.split('iOS')[-1]))), x['udid']) for k, v in d.items() if 'iOS' in k for x in v if x['name'].startswith('iPhone')]
l.sort(key=lambda a: a[0]); print(l[-1][1])")
xcrun simctl boot "$U" 2>/dev/null; xcrun simctl bootstatus "$U" -b >/dev/null
N=$(sysctl -n hw.ncpu); { sw_vers; echo "çekirdek $N"; xcrun simctl list devices | grep "$U"; for d in eski yeni; do echo "$d $(git -C $d rev-parse HEAD)"; done; } | tee "$K/ortam.txt"
yuk() { sysctl -n vm.loadavg | tr -d '{}' | awk '{print $1}'; }
kos() { # <eski|yeni> <ilk sahne> <yük süreci> <tur>
  local A="$KOK/$1/mobile/build/ios/iphonesimulator/Runner.app" F="$K/$3-$4-$1.txt" i IS=() LP P
  P=$(/usr/libexec/PlistBuddy -c 'Print CFBundleIdentifier' "$A/Info.plist")
  xcrun simctl uninstall "$U" "$P" 2>/dev/null; xcrun simctl install "$U" "$A"
  for i in $(seq 1 "$3"); do yes > /dev/null & IS+=($!); done
  xcrun simctl spawn "$U" log stream --level debug --style compact --predicate 'eventMessage CONTAINS "AKE_AB"' > "$F" 2>&1 & LP=$!
  sleep 6; local B; B=$(yuk); SIMCTL_CHILD_AB_ILK=$2 xcrun simctl launch --terminate-running-process "$U" "$P" > /dev/null
  for i in $(seq 1 75); do grep -q BITTI "$F" && break; sleep 2; done
  sleep 1; kill $LP ${IS[@]+"${IS[@]}"} 2>/dev/null; wait 2>/dev/null
  grep -a "AKE_AB|[0-9]" "$F" | sed "s/.*AKE_AB|/$1|yuk=$3 olculen=$B|tur$4|/"
}
for i in $(seq 1 24); do awk "BEGIN{exit !($(yuk) > $N)}" || break; sleep 10; done
{ for t in 1 2 3 4; do s=$([ $((t % 2)) = 1 ] && echo sayfa || echo esik)
    [ $t = 1 ] || [ $t = 4 ] && L="eski yeni" || L="yeni eski"
    for d in $L; do kos $d $s 0 $t; done; done
  for t in 5 6; do s=$([ $t = 5 ] && echo sayfa || echo esik); [ $t = 5 ] && L="eski yeni" || L="yeni eski"
    for d in $L; do kos $d $s $((N * 6)) $t; done; done; } | tee "$K/ozet.txt"
