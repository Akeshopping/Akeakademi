#!/usr/bin/env bash
# Cihaz testi paketi: cihaz-apk/app-debug.apk + app-debug-androidTest.apk (adb ve Firebase Test Lab aynı iki dosyayı kullanır). Mağaza paketi DEĞİLDİR.
set -euo pipefail
cd "$(dirname "$0")/.."
python3 cihaz_paketi/hazirla.py android
MIMARI=${MIMARI:-android-arm64,android-x64}
CIKTI=${CIKTI:-cihaz-apk}; mkdir -p "$CIKTI"
if [ -n "${GERI:-}" ]; then flutter build apk --debug --target="$PWD/integration_test/geri_ana.dart" --target-platform android-x64; cp build/app/outputs/flutter-apk/app-debug.apk cihaz-apk/geri.apk; fi   # test altyapısız geri tuşu denetimi (yalnız emülatör)
HEDEF=$PWD/integration_test/${LISTE:-cihaz_listesi_test}.dart
flutter build apk --debug --config-only --target="$HEDEF" --target-platform "$MIMARI" || flutter build apk --debug --target="$HEDEF" --target-platform "$MIMARI"
b64() { printf '%s' "$1" | base64 -w0; }
TANIM="$(b64 "AKE_SURUCU=true"),$(b64 "AKE_COMMIT=${AKE_COMMIT:-yerel}"),$(b64 "AKE_AG_ADRESI=${AKE_AG_ADRESI:-}")"
[ -z "${AKE_HESAP_ANAHTARI:-}" ] || TANIM="$TANIM,$(b64 "AKE_HESAP_ANAHTARI=$AKE_HESAP_ANAHTARI")"   # yapay hesap (F1); günlükte maskelenir
cd android
# AKE_KIP=profile: önceden derlenmiş (yayındaki gibi hızlı) kod; süre ve akıcılık ölçümü için. Flutter'ın kendi taşma bildirimi yalnız debug derlemede çalışır; liste her derlemede taşmayı yerleşimden de ölçer (integration_test/tasma.dart).
KIP=${AKE_KIP:-debug}; BUYUK="$(tr '[:lower:]' '[:upper:]' <<< "${KIP:0:1}")${KIP:1}"
AKE_KIP=$KIP ./gradlew --no-daemon "app:assemble$BUYUK" "app:assemble${BUYUK}AndroidTest" -Ptarget="$HEDEF" -Pdart-defines="$TANIM" -Ptarget-platform="$MIMARI"
cd ..
cp "build/app/outputs/apk/$KIP/app-$KIP.apk" "$CIKTI"/app-debug.apk 2>/dev/null || cp "build/app/outputs/flutter-apk/app-$KIP.apk" "$CIKTI"/app-debug.apk   # dosya adı sabit: koşu araçları aynı adı bekler
cp "build/app/outputs/apk/androidTest/$KIP/app-$KIP-androidTest.apk" "$CIKTI"/app-debug-androidTest.apk; echo "$KIP" > "$CIKTI"/kip.txt
ls -l "$CIKTI"
