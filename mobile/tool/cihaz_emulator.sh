#!/usr/bin/env bash
# CI emülatöründe: uygulama cihaz listesi, sonra Android Chrome'da site testi. İkisi de her durumda koşar; biri kalırsa çıkış 1.
cd "$(dirname "$0")/../.." || exit 2
KOD=0
adb shell settings put global hide_error_dialogs 1   # yalnız emülatör: yük altında "System UI yanıt vermiyor" penceresi uygulamayı örtüyor
adb shell settings put secure immersive_mode_confirmations confirmed; adb shell locksettings set-disabled true >/dev/null 2>&1
# Yazılım GPU'lu emülatör tam çözünürlükte çok yavaş: mantıksal ölçü (dp) korunur, piksel sayısı azaltılır.
case "$1" in telefon|telefon16) PX=720x1600 DPI=280;; tablet) PX=1066x1534 DPI=208;; katlanabilir) PX=1104x920 DPI=210;; esac   # 411×914, 820×1180, 841×701 dp
adb shell wm size $PX; adb shell wm density $DPI
# Yeni açılan emülatör ilk dakikalarda aşırı yüklüdür: işlemci sakinleşene dek (en çok 4 dk) beklenir.
for i in $(seq 1 24); do Y=$(adb shell cat /proc/loadavg | cut -d' ' -f1 | cut -d. -f1); [ "${Y:-9}" -lt 4 ] && break; sleep 10; done; echo "emülatör yükü: $(adb shell cat /proc/loadavg)"
SURE=1700 bash mobile/tool/cihaz_android.sh "emulator-$1" || KOD=1
# Android 16: yeni geri tuşu düzeni, test altyapısız uygulamada. Sonda koşar: yeni açılmış yüklü emülatörde sistem kaydırmayı başlamadan iptal ediyor (koşu 51688869430). Site testi öbür üç emülatörde.
if [ "$1" = telefon16 ]; then bash mobile/tool/geri_denetimi.sh "emulator-$1-geri" || KOD=1; exit $KOD; fi
adb shell am set-debug-app --persistent com.android.chrome; adb shell 'echo "chrome --disable-fre --no-default-browser-check --no-first-run" > /data/local/tmp/chrome-command-line'
KANIT="mobile/kanit-cihaz/emulator-$1" timeout 1000 node tests/cihaz-testi-android.mjs | tee "mobile/kanit-cihaz/emulator-$1-chrome.log"; [ "${PIPESTATUS[0]}" = 0 ] || KOD=1
[ -n "$GITHUB_STEP_SUMMARY" ] && { echo "### Android Chrome · emülatör $1"; echo '```'; cat "mobile/kanit-cihaz/emulator-$1-chrome.log"; echo '```'; } >> "$GITHUB_STEP_SUMMARY"
exit $KOD
