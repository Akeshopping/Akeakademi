#!/usr/bin/env bash
# Ölçüm paketinin çalıştığını emülatörde dener (kota harcamadan önce). Süreler sayılmaz.
set -uo pipefail
cd "$(dirname "$0")/.."
adb install -r -t cihaz-apk-olcum/app-debug.apk && adb install -r -t cihaz-apk-olcum/app-debug-androidTest.apk || exit 1
adb logcat -c; timeout 600 adb shell am instrument -w -r com.akeakademi.ake_akademi.test/androidx.test.runner.AndroidJUnitRunner | grep -E "INSTRUMENTATION_(CODE|FAILED)|OK \(|FAILURES"
adb logcat -d -v raw | grep -a "AKE_OLCUM|" | cut -c1-600 | tee /tmp/olcum.txt; grep -q "BITTI" /tmp/olcum.txt
