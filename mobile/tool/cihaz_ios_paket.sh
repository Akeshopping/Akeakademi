#!/usr/bin/env bash
# Gerçek iPhone/iPad paketleri: cihaz-ios/paket.zip (uygulama, XCTest) ve cihaz-ios/safari.zip (gerçek Safari, XCUITest). Test KOŞMAZ. Ücretli Apple hesabı kullanılmaz: imza "ad-hoc"tur.
# Test Lab kuralı (firebase.google.com/docs/test-lab/ios/run-xctest): paketteki bütün .app ve .xctest imzalı olmalı, `codesign --verify --deep --verbose` "valid on disk" demeli; Test Lab sonra kendi profiliyle yeniden imzalar.
# Ad-hoc imzanın Test Lab'ca kabul edildiği belgede YAZMAZ; ilk gerçek koşuda anlaşılır.
set -euo pipefail
cd "$(dirname "$0")/.."; mkdir -p cihaz-ios; KOK=$PWD/cihaz-ios
# Test Lab yalnız belirli Xcode sürümlerini kabul eder (25 Aralık 2026: 26.2). Makinede yoksa kota harcanmadan durulur.
XC=$(ls -d /Applications/Xcode_"${AKE_XCODE:-26.2}"*.app 2>/dev/null | sort -V | tail -1); [ -n "$XC" ] || { echo "Xcode ${AKE_XCODE:-26.2} bu makinede yok:"; ls -d /Applications/Xcode*; exit 1; }
export DEVELOPER_DIR="$XC/Contents/Developer"; xcodebuild -version
TANIM=(--dart-define=AKE_COMMIT="${AKE_COMMIT:-yerel}" --dart-define=AKE_AG_ADRESI="${AKE_AG_ADRESI:?}")
[ -z "${AKE_HESAP_ANAHTARI:-}" ] || TANIM+=(--dart-define=AKE_HESAP_ANAHTARI="$AKE_HESAP_ANAHTARI")   # yapay hesap (F1); günlükte maskelenir
IMZA=(CODE_SIGN_IDENTITY=- CODE_SIGNING_REQUIRED=NO CODE_SIGNING_ALLOWED=YES AD_HOC_CODE_SIGNING_ALLOWED=YES)
: > "$KOK/imza.txt"; xcodebuild -version | awk '/^Xcode/{print $2}' > "$KOK/xcode.txt"
imza_denetle() {
  local n=0 u s
  while IFS= read -r u; do
    n=$((n + 1)); s=$(codesign --verify --deep --verbose "$u" 2>&1 || true); echo "$s" | sed "s#$PWD/##g" | tee -a "$KOK/imza.txt"
    grep -q "valid on disk" <<< "$s" || { echo "İMZA GEÇERSİZ: $u"; return 1; }
  done < <(find "$1" -maxdepth 4 \( -name '*.app' -o -name '*.xctest' \))
  [ "$n" -gt 0 ] || { echo "imzalı paket bulunamadı"; return 1; }
}
flutter build ios --release --no-codesign --config-only "${TANIM[@]}" integration_test/cihaz_listesi_test.dart
(cd ios; pod install > /dev/null; xcodebuild build-for-testing -workspace Runner.xcworkspace -scheme Runner -xcconfig Flutter/Release.xcconfig -configuration Release -derivedDataPath ../build/ios_cihaz -sdk iphoneos -destination generic/platform=iOS "${IMZA[@]}" | tail -40)
imza_denetle build/ios_cihaz/Build/Products/Release-iphoneos
(cd build/ios_cihaz/Build/Products; zip -qr "$KOK/paket.zip" Release-iphoneos ./*.xctestrun)
ruby cihaz_paketi/safari_projesi.rb cihaz-ios/safari "$AKE_AG_ADRESI/cihaz-testi/?sn=40"
xcodebuild build-for-testing -project cihaz-ios/safari/AkeSafari.xcodeproj -scheme AkeSafari -derivedDataPath build/ios_safari_c -sdk iphoneos -destination generic/platform=iOS DEBUG_INFORMATION_FORMAT=dwarf "${IMZA[@]}" | tail -30
# Xcode, test paketinin .dSYM klasörünü imzalı koşucunun içine koyabiliyor: çıkarılır ve koşucu yeniden imzalanır
KOSUCU=build/ios_safari_c/Build/Products/Debug-iphoneos/AkeSafari-Runner.app
if [ -d "$KOSUCU/PlugIns/AkeSafari.xctest.dSYM" ]; then mv "$KOSUCU/PlugIns/AkeSafari.xctest.dSYM" build/ios_safari_c/; codesign --force --sign - --preserve-metadata=identifier,entitlements "$KOSUCU"; fi
imza_denetle build/ios_safari_c/Build/Products/Debug-iphoneos
find build/ios_safari_c/Build/Products/Debug-iphoneos/*.app -maxdepth 2 | sed 's#.*Debug-iphoneos/##'
[ -z "$(find build/ios_safari_c/Build/Products/Debug-iphoneos/*.app -name '*.debug.dylib' -o -name '*.dSYM')" ] || { echo 'imzalı Safari paketinin içinde .debug.dylib ya da .dSYM var'; exit 1; }
for a in AkeBos AkeSafari-Runner; do echo "== $a Info.plist"; plutil -p "build/ios_safari_c/Build/Products/Debug-iphoneos/$a.app/Info.plist"; done
(cd build/ios_safari_c/Build/Products; zip -qr "$KOK/safari.zip" Debug-iphoneos ./*.xctestrun)
python3 -c "import sys; sys.path.insert(0, 'tool/fiziksel'); from firebase import arayuz_hedefi; arayuz_hedefi(sys.argv[1]); print('Safari paketi: hedef uygulama var')" "$KOK/safari.zip"
for z in paket safari; do echo "== $z.zip"; unzip -l "$KOK/$z.zip" | grep -E '\.xctestrun|\.app/$|\.xctest/$'; done
ls -l "$KOK"; echo "Xcode $(cat "$KOK/xcode.txt")"
