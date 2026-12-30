#!/usr/bin/env bash
# MacBook'ta (Claude Code ile ya da elle) iPad TEST kurulumunu olabildiğince otomatik yapar.
# Kullanım: cd mobile && ./tool/ipad_mac_otomatik.sh [--kontrol]        (--kontrol: yalnız ön koşulları denetler, hiçbir şey kurmaz/derlemez)
# Yalnız izole test adresi; Production/paylaşımlı Preview adresi reddedilir. Mağaza/TestFlight DEĞİL (ücretsiz Apple hesabı, 7 gün imza).
set -uo pipefail
cd "$(dirname "$0")/.."
API="${AKE_TEST_API:-https://icerik-konu-anlatimi.akeakademi-test.pages.dev}"
case "$API" in https://*.pages.dev) ;; *) echo "DURDU: API adresi izole *.pages.dev olmalı: $API"; exit 3;; esac
case "$API" in https://akeakademi.pages.dev*|https://*.akeakademi.pages.dev*|*akeakademi.com*) echo "DURDU: Production/paylaşımlı Preview adresi: $API"; exit 3;; esac
YOK=0; ok(){ echo "  ✓ $1"; }; yok(){ echo "  ✗ $1"; YOK=1; }
echo "== Ön koşullar =="
[ "$(uname)" = Darwin ] && ok "macOS" || yok "macOS değil (bu betik MacBook içindir)"
command -v xcodebuild >/dev/null && ok "Xcode: $(xcodebuild -version 2>/dev/null | head -1)" || yok "Xcode yok (App Store'dan kur; sonra: sudo xcodebuild -license accept)"
xcode-select -p >/dev/null 2>&1 && ok "xcode-select: $(xcode-select -p)" || yok "xcode-select ayarsız: sudo xcode-select -s /Applications/Xcode.app"
command -v flutter >/dev/null && ok "Flutter: $(flutter --version 2>/dev/null | head -1)" || yok "Flutter yok: https://docs.flutter.dev/get-started/install/macos"
command -v pod >/dev/null && ok "CocoaPods: $(pod --version)" || yok "CocoaPods yok: brew install cocoapods"
command -v git >/dev/null && ok "git" || yok "git yok"
if command -v xcrun >/dev/null; then
  CIHAZ=$(xcrun xctrace list devices 2>/dev/null | grep -i ipad | grep -vi simulator | head -1)
  [ -n "$CIHAZ" ] && ok "iPad bağlı: $CIHAZ" || yok "Bağlı gerçek iPad görünmüyor (USB, 'Bu bilgisayara güven', iPad'de Geliştirici Modu AÇIK + yeniden başlatma)"
fi
TAKIM=$(defaults read com.apple.dt.Xcode IDEProvisioningTeamByIdentifier 2>/dev/null | grep -o 'teamID = [A-Z0-9]*' | head -1 | awk '{print $3}')
[ -n "${TAKIM:-}" ] && ok "Xcode'daki Apple hesabı takımı bulundu ($TAKIM)" || yok "Xcode → Settings → Accounts'ta Apple kimliği yok (ücretsiz hesap yeter; bu adım giriş gerektirir)"
echo "API: $API"
[ "${1:-}" = "--kontrol" ] && { [ $YOK = 0 ] && echo "HAZIR: tüm ön koşullar tamam." || echo "EKSİK var: yukarıdaki ✗ satırlarını gider, sonra tekrar çalıştır."; exit $YOK; }
[ $YOK = 0 ] || { echo "Ön koşullar eksik: kurulum başlatılmadı."; exit 1; }
echo "== Derleme =="
./tool/ipad_xcode_hazirla.sh "$API" || exit $?
PBX=ios/Runner.xcodeproj/project.pbxproj
if ! grep -q "DEVELOPMENT_TEAM = $TAKIM" "$PBX"; then
  sed -i '' "s/DEVELOPMENT_TEAM = [A-Z0-9]*;/DEVELOPMENT_TEAM = $TAKIM;/g" "$PBX"
  grep -q "DEVELOPMENT_TEAM = $TAKIM" "$PBX" || sed -i '' "s/PRODUCT_BUNDLE_IDENTIFIER = /DEVELOPMENT_TEAM = $TAKIM;\n\t\t\t\tPRODUCT_BUNDLE_IDENTIFIER = /g" "$PBX"
fi
ID=$(flutter devices 2>/dev/null | grep -i ipad | grep -vi simulator | head -1 | awk -F'•' '{gsub(/ /,"",$2); print $2}')
[ -n "$ID" ] || { echo "flutter devices iPad'i görmüyor."; exit 1; }
echo "== iPad'e kurulum/çalıştırma (cihaz: $ID) =="
flutter run -d "$ID" --debug --dart-define=AKE_API="$API"
