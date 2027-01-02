#!/usr/bin/env bash
# Mağaza ekran görüntüleri (örnek öğrenci, uydurma veri). Kullanım: magaza_goruntu.sh android <apk> | magaza_goruntu.sh ios
# Uygulama her ekranda AKE_MAGAZA|ekran|<ad> yazar; görüntü o sırada sistemin kendi aracıyla alınır (gerçek ekran ölçüsü, üst çubuk dahil).
set -uo pipefail; cd "$(dirname "$0")/.."; P=kanit-cihaz/magaza; mkdir -p "$P"; KOD=0; ADET=7
# $1: günlük, $2: klasör, $3..: "<dosya> hedefine görüntü al" komutu
topla() { local L=$1 K=$2; shift 2; local son="" ad n b=$SECONDS; mkdir -p "$K"
  while [ $((SECONDS - b)) -lt 660 ] && ! grep -q "AKE_MAGAZA|BITTI" "$L"; do
    ad=$(grep -aoE 'AKE_MAGAZA\|ekran\|[0-9a-z-]+' "$L" | tail -1 | cut -d'|' -f3)
    if [ -n "$ad" ] && [ "$ad" != "$son" ]; then son=$ad; sleep 3; "$@" "$K/$ad.png"; fi; sleep 0.5
  done
  n=$(ls "$K"/*.png 2>/dev/null | wc -l | tr -d " "); echo "$K: $n/$ADET görüntü"; [ "$n" = $ADET ] || { KOD=1; grep -aE "AKE_|EXCEPTION|Expected|Actual" "$L" | tail -20; }; }
al_android() { adb exec-out screencap -p > "$1"; }
al_ios() { for _ in 1 2 3; do xcrun simctl io "$U" screenshot --type=png "$1" 2>&1 | grep -v "^Wrote\|^Detected" | head -2; [ -s "$1" ] && return; done; }
if [ "$1" = android ]; then
  adb shell settings put global hide_error_dialogs 1; adb shell settings put secure immersive_mode_confirmations confirmed; adb install -r -g "$2" >/dev/null || exit 1
  adb shell settings put global sysui_demo_allowed 1
  adb shell pm disable-user --user 0 com.google.android.apps.nexuslauncher >/dev/null   # tablette alt çubukta başka uygulamaların simgeleri görünmesin
  # Play kuralı: uzun kenar kısa kenarın iki katını geçemez. Telefon sonda: yeni açılan emülatör ilk dakikalarda uygulamayı yeniden kuruyor (koşu 52811193142)
  for O in "tablet-7 1200x1920 320" "tablet-10 1600x2560 320" "telefon 1080x1920 420"; do set -- $O
    adb shell am force-stop com.akeakademi.ake_akademi; adb shell wm size "$2"; adb shell wm density "$3"; sleep 20
    for d in "clock -e hhmm 0941" "network -e wifi show -e level 4 -e mobile hide" "battery -e level 100 -e plugged false" "notifications -e visible false"; do adb shell am broadcast -a com.android.systemui.demo -e command $d >/dev/null; done
    L=$P/android-$1.txt; adb logcat -c; adb logcat -v time flutter:I '*:S' > "$L" & LP=$!
    adb shell am start -n com.akeakademi.ake_akademi/.MainActivity >/dev/null; topla "$L" "$P/android-$1" al_android; kill $LP
  done
else
  ID=com.akeakademi.akeAkademi; APP=build/ios/iphonesimulator/Runner.app
  for O in "iphone-6.9|iPhone .* Pro Max" "ipad-13|iPad Pro 13-inch"; do AD=${O%%|*}; DESEN=${O#*|}
    U=$(xcrun simctl list devices available -j | python3 -c "
import sys, json, re
d = json.load(sys.stdin)['devices']
l = [(tuple(map(int, re.findall(r'\d+', k.split('iOS')[-1]))), x['name'], x['udid']) for k, v in d.items() if 'iOS' in k for x in v if re.match(sys.argv[1], x['name'])]
print(sorted(l)[-1][2])" "$DESEN") || { echo "$AD simülatörü yok"; KOD=1; continue; }
    xcrun simctl boot "$U" 2>/dev/null; xcrun simctl bootstatus "$U" -b >/dev/null; sleep 60
    xcrun simctl list devices | grep "$U" | sed 's/^ *//' | tee "$P/$AD-cihaz.txt"; xcrun simctl ui "$U" appearance light
    xcrun simctl status_bar "$U" override --time 9:41 --batteryState charged --batteryLevel 100 --wifiBars 3 --cellularBars 4
    L=$P/$AD.txt; xcrun simctl spawn "$U" log stream --level debug --style compact --predicate 'eventMessage CONTAINS "AKE_"' > "$L" 2>&1 & LP=$!
    xcrun simctl install "$U" "$APP"; sleep 3; xcrun simctl launch "$U" $ID; topla "$L" "$P/$AD" al_ios; kill $LP; xcrun simctl shutdown "$U"
  done
fi
exit $KOD
