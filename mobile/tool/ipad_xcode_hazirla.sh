#!/usr/bin/env bash
# MacBook'ta iPad TEST kurulumu için Xcode projesini hazırlar (ücretsiz Apple hesabı / "Personal Team"). Mağaza/TestFlight paketi DEĞİLDİR.
# Kullanım:  cd mobile && ./tool/ipad_xcode_hazirla.sh <API_ADRESI> [<benzersiz.paket.kimligi>]
#   API_ADRESI örn. https://icerik-konu-anlatimi.akeakademi.pages.dev   (Preview; Production DEĞİL)
set -euo pipefail
cd "$(dirname "$0")/.."
API="${1:-}"; PAKET="${2:-com.akeakademi.test.$(whoami | tr -cd 'a-z0-9')}"
[ -n "$API" ] || { echo "API adresi gerekli (Preview adresi)."; exit 2; }
case "$API" in https://*) ;; *) echo "API adresi https:// ile başlamalı."; exit 2;; esac
case "$API" in *akeakademi.com*|https://akeakademi.pages.dev*) echo "DURDU: bu adres Production'a benziyor. Preview adresi kullan."; exit 3;; esac
command -v flutter >/dev/null || { echo "Flutter yok: https://docs.flutter.dev/get-started/install/macos"; exit 1; }
command -v xcodebuild >/dev/null || { echo "Xcode yok (App Store'dan kur)."; exit 1; }
./kur.sh
# Ücretsiz hesapta com.akeakademi.akeAkademi kimliği başkasında/kayıtlı olabilir; benzersiz bir kimlik zorunlu.
sed -i '' "s/com\.akeakademi\.akeAkademi/${PAKET}/g" ios/Runner.xcodeproj/project.pbxproj
# Yalnız iPad testi için: iPhone+iPad evrensel kalır (ayar değişmez). Ücretsiz hesapta In-App Purchase yeteneği YOKTUR; satın alma bu kurulumda test edilemez.
flutter pub get
(cd ios && pod install >/dev/null 2>&1 || true)
flutter build ios --debug --no-codesign --dart-define=AKE_API="$API" >/dev/null
echo
echo "Hazır. Paket kimliği: ${PAKET}   API: ${API}"
echo "Sonraki: open ios/Runner.xcworkspace  → Runner → Signing & Capabilities → Team = Personal Team → iPad'i seç → Run."
echo "Bu komut kurulum sırasında Flutter'a API adresini vermek için Run öncesi şunu da çalıştır: flutter run -d <iPad-adı> --dart-define=AKE_API=${API}"
