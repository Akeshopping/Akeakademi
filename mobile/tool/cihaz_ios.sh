#!/usr/bin/env bash
# iOS cihaz testi. Kullanım: cihaz_ios.sh simulator   (iPhone ve iPad simülatörü: uygulama XCTest + Safari XCUITest)
#                            cihaz_ios.sh paket       (Firebase Test Lab için fiziksel cihaz paketi: cihaz-ios/paket.zip; Test Lab kendi profiliyle yeniden imzalar)
set -uo pipefail
cd "$(dirname "$0")/.."; mkdir -p kanit-cihaz cihaz-ios
TANIM=(--dart-define=AKE_COMMIT="${AKE_COMMIT:-yerel}" --dart-define=AKE_AG_ADRESI="${AKE_AG_ADRESI:-}")
if [ "${1:-}" = paket ]; then
  set -e
  flutter build ios --release --no-codesign --config-only "${TANIM[@]}" integration_test/cihaz_listesi_test.dart
  cd ios; pod install >/dev/null
  xcodebuild build-for-testing -workspace Runner.xcworkspace -scheme Runner -xcconfig Flutter/Release.xcconfig -configuration Release -derivedDataPath ../build/ios_cihaz -sdk iphoneos -destination generic/platform=iOS CODE_SIGN_IDENTITY=- CODE_SIGNING_REQUIRED=NO CODE_SIGNING_ALLOWED=YES AD_HOC_CODE_SIGNING_ALLOWED=YES | tail -40
  cd ../build/ios_cihaz/Build/Products; zip -qr ../../../../cihaz-ios/paket.zip Release-iphoneos ./*.xctestrun; ls -l ../../../../cihaz-ios; exit 0
fi
KOD=0
sinir() { local s=$1; shift; perl -e 'alarm shift; exec @ARGV' "$s" "$@"; }   # macOS'ta timeout yok; asılı kalan adım işi bitirmesin
udid() { xcrun simctl list devices available -j | python3 -c "
import sys, json, re
d = json.load(sys.stdin)['devices']
l = [(tuple(map(int, re.findall(r'\d+', k.split('iOS')[-1]))), x['udid'], x['name']) for k, v in d.items() if 'iOS' in k for x in v if x['name'].startswith('$1')]
l.sort(key=lambda a: a[0]); print(l[-1][1])"; }
ruby cihaz_paketi/safari_projesi.rb cihaz-ios/safari "${AKE_AG_ADRESI}/cihaz-testi/?sn=40" || KOD=1
flutter build ios --debug --simulator --config-only "${TANIM[@]}" integration_test/cihaz_listesi_test.dart || KOD=1
(cd ios && pod install | tail -3)
for AD in iPhone iPad; do
  U=$(udid "$AD"); K=kanit-cihaz/simulator-$AD; mkdir -p "$K"
  xcrun simctl boot "$U" 2>/dev/null; xcrun simctl bootstatus "$U" -b >/dev/null
  echo "AKE_ORTAM|SIMULATOR $(xcrun simctl list devices | grep "$U" | head -1 | sed 's/^ *//')" > "$K/cihaz.txt"
  xcrun simctl spawn "$U" log stream --level debug --style compact --predicate 'eventMessage CONTAINS "AKE_"' > "$K/syslog.txt" & LP=$!
  date -u; sinir 1500 xcodebuild test -workspace ios/Runner.xcworkspace -scheme Runner -configuration Debug -destination "id=$U" -derivedDataPath build/ios_cihaz_sim -parallel-testing-enabled NO -only-testing:RunnerTests -resultBundlePath "$K/uygulama.xcresult" > "$K/xcodebuild.txt" 2>&1 || { KOD=1; tail -60 "$K/xcodebuild.txt"; }
  sleep 2; kill $LP 2>/dev/null
  python3 tool/cihaz_ozet.py "$K" || KOD=1
  S=$K-safari; mkdir -p "$S"
  xcrun simctl launch "$U" com.apple.mobilesafari >/dev/null 2>&1; sleep 25; xcrun simctl terminate "$U" com.apple.mobilesafari 2>/dev/null   # ilk açılış yavaş: önceden bir kez açılır
  date -u; sinir 1200 xcodebuild test -project cihaz-ios/safari/AkeSafari.xcodeproj -scheme AkeSafari -destination "id=$U" -derivedDataPath build/ios_safari -resultBundlePath "$S/safari.xcresult" > "$S/xcodebuild.txt" 2>&1 || { KOD=1; tail -30 "$S/xcodebuild.txt"; }
  grep -aE "AKE_(SAFARI|ORTAM)" "$S/xcodebuild.txt" | tee "$S/ozet.txt"
  { echo "### Safari · $AD simülatörü"; echo '```'; cat "$S/ozet.txt"; echo '```'; } >> "${GITHUB_STEP_SUMMARY:-/dev/null}"
  xcrun xcresulttool export attachments --path "$S/safari.xcresult" --output-path "$S/ekran" >/dev/null 2>&1 || true
  xcrun xcresulttool get test-results tests --path "$K/uygulama.xcresult" --compact > "$K/xcresult.json" 2>/dev/null || true
  xcrun xcresulttool export attachments --path "$K/uygulama.xcresult" --output-path "$K/ekran" >/dev/null 2>&1 || true
  find "$K" "$S" -name '*.mp4' -delete   # yalnız ekran görüntüsü ve günlük saklanır
  rm -rf "$K/uygulama.xcresult" "$S/safari.xcresult"; xcrun simctl shutdown "$U"
done
exit $KOD
