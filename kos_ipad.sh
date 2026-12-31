#!/usr/bin/env bash
# iPad'de Sayfa Akışı uygulamanın İLK sahnesi olarak (SİMÜLATÖR). Her ölçümde uygulama silinip yeniden kurulur. Geçti/kaldı kararı vermez, süre yazar.
set -uo pipefail; K=$PWD/sonuc; mkdir -p "$K"; cp ab_test.dart yeni/mobile/integration_test/ab_test.dart
(cd yeni/mobile && flutter config --no-enable-swift-package-manager >/dev/null; ./kur.sh >/dev/null && flutter build ios --debug --simulator --dart-define=AB_ILK=sayfa -t integration_test/ab_test.dart) > "$K/derleme.txt" 2>&1 || { tail -40 "$K/derleme.txt"; exit 1; }
A=$PWD/yeni/mobile/build/ios/iphonesimulator/Runner.app; P=$(/usr/libexec/PlistBuddy -c 'Print CFBundleIdentifier' "$A/Info.plist"); echo "commit $(git -C yeni rev-parse HEAD) · çekirdek $(sysctl -n hw.ncpu)"
for AD in 'iPad Pro 13-inch' 'iPad (A'; do
  U=$(AD="$AD" xcrun simctl list devices available -j | AD="$AD" python3 -c "
import sys,json,re,os
l=[(tuple(map(int,re.findall(r'\d+',k.split('iOS')[-1]))),x['udid'],x['name']) for k,v in json.load(sys.stdin)['devices'].items() if 'iOS' in k for x in v if x['name'].startswith(os.environ['AD'])]
l.sort(); print(l[-1][1] if l else '')")
  [ -n "$U" ] || { echo "yok: $AD"; continue; }
  xcrun simctl boot "$U" 2>/dev/null; xcrun simctl bootstatus "$U" -b >/dev/null; echo "cihaz $(xcrun simctl list devices | grep "$U" | xargs)"; sleep 60
  for t in 1 2 3 4 5; do
    xcrun simctl uninstall "$U" "$P" 2>/dev/null; xcrun simctl install "$U" "$A"; F="$K/$t.txt"
    xcrun simctl spawn "$U" log stream --level debug --style compact --predicate 'eventMessage CONTAINS "AKE_AB"' > "$F" 2>&1 & L=$!
    sleep 6; xcrun simctl launch --terminate-running-process "$U" "$P" >/dev/null; for i in $(seq 1 75); do grep -q BITTI "$F" && break; sleep 2; done; sleep 1; kill $L 2>/dev/null; wait 2>/dev/null
    grep -a "AKE_AB|[0-9]" "$F" | sed "s/.*AKE_AB|/ipad|$AD|tur$t|/"
  done; xcrun simctl shutdown "$U"
done
