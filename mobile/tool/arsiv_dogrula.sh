#!/usr/bin/env bash
# İmzasız Xcode arşivinin içeriğini okur (macOS). Kullanım: arsiv_dogrula.sh <Runner.xcarchive> <kayıt>
set -uo pipefail; A=$1/Products/Applications/Runner.app; K=$2; HATA=0; : > "$K"
sat() { echo "$*" | tee -a "$K"; }; d() { [ "$2" = "$3" ] && sat "  [GEÇTİ] $1: $2" || { sat "  [KALDI] $1: $2 (beklenen $3)"; HATA=1; }; }
o() { /usr/libexec/PlistBuddy -c "Print :$1" "$A/Info.plist" 2>/dev/null | tr '\n' ' ' | sed 's/ *$//'; }
sat "commit: ${GITHUB_SHA:-yerel}"; sat "Xcode: $(xcodebuild -version | tr '\n' ' ')  SDK: $(o DTSDKName)"
d "paket kimliği" "$(o CFBundleIdentifier)" com.akeakademi.akeAkademi; d "ad" "$(o CFBundleDisplayName)" "AKE Akademi"
d "sürüm" "$(o CFBundleShortVersionString)" "$(sed -n 's/^version: \([0-9.]*\).*/\1/p' pubspec.yaml)"; sat "  derleme numarası: $(o CFBundleVersion)"
d "şifreleme beyanı" "$(o ITSAppUsesNonExemptEncryption)" false; d "iPhone ve iPad" "$(o UIDeviceFamily | tr -dc '0-9')" 12
d "uygulama simgesi" "$(o CFBundleIcons:CFBundlePrimaryIcon:CFBundleIconName)" AppIcon
[ -f "$A/PrivacyInfo.xcprivacy" ] && sat "  [GEÇTİ] gizlilik bildirimi pakette" || { sat "  [KALDI] gizlilik bildirimi yok"; HATA=1; }
d "mimari" "$(lipo -archs "$A/Runner")" arm64
codesign -dv "$A" >/dev/null 2>&1 && sat "  imza: VAR" || sat "  imza: YOK (App Store Connect'e yüklenemez; Apple Developer üyeliği ve dağıtım imzası gerekir)"
ADR=$(strings -n 8 "$A/Frameworks/App.framework/App" 2>/dev/null | grep -oE 'https://[A-Za-z0-9.-]+\.(pages\.dev|com)' | sort | uniq -c); echo "$ADR" | tee -a "$K"   # grep -q boruyu erken kapatıp yanlış KALDI yazdırıyordu (koşu 52816300170)
case "$ADR" in *https://akeakademi.com*) sat "  [GEÇTİ] canlı site adresi gömülü";; *) sat "  [KALDI] canlı site adresi yok"; HATA=1;; esac
exit $HATA
