#!/usr/bin/env bash
# iOS cihaz testi. Kullanım: cihaz_ios.sh simulator   (iPhone ve iPad simülatörü: uygulama XCTest + Safari XCUITest)
# Gerçek cihaz paketi: cihaz_ios_paket.sh
set -uo pipefail
cd "$(dirname "$0")/.."; mkdir -p kanit-cihaz cihaz-ios
TANIM=(--dart-define=AKE_COMMIT="${AKE_COMMIT:-yerel}" --dart-define=AKE_AG_ADRESI="${AKE_AG_ADRESI:-}")
KOD=0
sinir() { local s=$1; shift; perl -e 'alarm shift; exec @ARGV' "$s" "$@"; }   # macOS'ta timeout yok; asılı kalan adım işi bitirmesin
yuk() { sysctl -n vm.loadavg | tr -d '{}' | awk '{print $1}'; }
# Simülatör ilk açılışta dakikalarca arka plan işi yapar. iPhone'da bu süre derlemeyle geçiyordu, iPad'de derleme hazır olduğundan test bu işlerle aynı anda başlıyordu
# (koşu 51954226334: aynı kareleri iPhone 10 ms'de, iPad 40 ms'de çözdü). Test, yük çekirdek sayısının altına inince başlar; en çok 8 dk beklenir. Beklentiler değişmez.
durul() { local b=$SECONDS n; n=$(sysctl -n hw.ncpu); echo "yük: başta $(yuk), çekirdek $n"; ps -Aro %cpu,comm | head -6; sleep 60
  while [ $((SECONDS - b)) -lt 480 ] && awk "BEGIN{exit !($(yuk) > $n)}"; do sleep 15; done; echo "yük: $((SECONDS - b)) sn sonra $(yuk)"; ps -Aro %cpu,comm | head -6; }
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
  xcrun simctl ui "$U" content_size large 2>/dev/null
  P=$(sed -n 's/.*PRODUCT_BUNDLE_IDENTIFIER = \(.*\);/\1/p' ios/Runner.xcodeproj/project.pbxproj | grep -v RunnerTests | head -1); bash tool/simulator_surucu.sh "$U" "$P" "$K/syslog.txt" > "$K/simulator-surucu.txt" 2>&1 & SP=$!
  durul 2>&1 | tee "$K/yuk.txt"; (while sleep 20; do echo "$(date -u +%T) $(yuk)"; ps -Aro %cpu,comm | sed -n 2,4p; done) >> "$K/yuk.txt" 2>/dev/null & YP=$!
  date -u; sinir 2400 xcodebuild test -workspace ios/Runner.xcworkspace -scheme Runner -configuration Debug -destination "id=$U" -derivedDataPath build/ios_cihaz_sim -parallel-testing-enabled NO -only-testing:RunnerTests -resultBundlePath "$K/uygulama.xcresult" > "$K/xcodebuild.txt" 2>&1 || { KOD=1; tail -60 "$K/xcodebuild.txt"; }
  sleep 2; kill $LP $SP $YP 2>/dev/null; xcrun simctl ui "$U" content_size large 2>/dev/null; cat "$K/simulator-surucu.txt"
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
  python3 tool/xcresult_goruntu.py "$K" "$K/ekran-linux" || KOD=1; python3 tool/xcresult_goruntu.py "$S" "$S/ekran-linux" || KOD=1   # fiziksel koşunun Linux'ta kullandığı yol burada da sınanır
  rm -rf "$K/uygulama.xcresult" "$S/safari.xcresult"; xcrun simctl shutdown "$U"
done
exit $KOD
