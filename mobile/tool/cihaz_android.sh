#!/usr/bin/env bash
# Bağlı Android cihazda (ya da emülatörde) cihaz listesini çalıştırır. Kullanım: cihaz_android.sh <etiket>   Önce: tool/cihaz_android_derle.sh
# Çıkış kodu: herhangi bir madde KALDI ise, hiç madde koşmadıysa ya da koşu yarıda kaldıysa 1. YAPILMADI ayrı sayılır; geçti sayılmaz.
set -uo pipefail
cd "$(dirname "$0")/.."
ADB=${ADB:-adb}; AD=${1:-cihaz}; K=kanit-cihaz/$AD; mkdir -p "$K"
$ADB wait-for-device
kur() { local i; for i in 1 2 3 4; do timeout 240 $ADB install -r -t "$1" && return 0; echo "kurulum denemesi $i olmadı"; sleep 25; done; return 1; }   # yeni açılan emülatörde bütünlük denetimi zaman aşımına uğrayabiliyor (koşu 51443097722)
$ADB uninstall com.akeakademi.ake_akademi >/dev/null 2>&1
kur "${CIKTI:-cihaz-apk}/app-debug.apk" && kur "${CIKTI:-cihaz-apk}/app-debug-androidTest.apk" || { echo "KURULAMADI" | tee "$K/instrument.txt"; python3 tool/cihaz_ozet.py "$K"; exit 1; }
# Test Lab'ın gerçek telefonlarıyla aynı başlangıç: sistem animasyonları kapalı. Test bunu kendisi açar (sürücü "animasyon|1"); açamazsa D1–D3 burada da kalır.
for A in window_animation_scale transition_animation_scale animator_duration_scale; do $ADB shell settings put global $A 0; done
$ADB shell rm -rf /sdcard/Download/ake; $ADB logcat -c; $ADB logcat -G 16M 2>/dev/null
$ADB logcat -v time > "$K/logcat.txt" & LP=$!
timeout "${SURE:-1800}" $ADB shell am instrument -w -r com.akeakademi.ake_akademi.test/androidx.test.runner.AndroidJUnitRunner | tee "$K/instrument.txt" | grep -E "INSTRUMENTATION_(CODE|RESULT|FAILED)|FAILURES|OK \(" 
sleep 2; kill $LP 2>/dev/null
$ADB pull /sdcard/Download/ake "$K/ekran" >/dev/null 2>&1
python3 tool/cihaz_ozet.py "$K"
