#!/usr/bin/env bash
# CI emülatöründe: uygulama cihaz listesi, sonra Android Chrome'da site testi. İkisi de her durumda koşar; biri kalırsa çıkış 1.
cd "$(dirname "$0")/../.." || exit 2
KOD=0
adb shell settings put secure immersive_mode_confirmations confirmed; adb shell locksettings set-disabled true >/dev/null 2>&1
SURE=1700 bash mobile/tool/cihaz_android.sh "emulator-$1" || KOD=1
adb shell am set-debug-app --persistent com.android.chrome; adb shell 'echo "chrome --disable-fre --no-default-browser-check --no-first-run" > /data/local/tmp/chrome-command-line'
KANIT="mobile/kanit-cihaz/emulator-$1" timeout 900 node tests/cihaz-testi-android.mjs | tee "mobile/kanit-cihaz/emulator-$1-chrome.log"; [ "${PIPESTATUS[0]}" = 0 ] || KOD=1
[ -n "$GITHUB_STEP_SUMMARY" ] && { echo "### Android Chrome · emülatör $1"; echo '```'; cat "mobile/kanit-cihaz/emulator-$1-chrome.log"; echo '```'; } >> "$GITHUB_STEP_SUMMARY"
exit $KOD
