#!/usr/bin/env bash
# CI emülatöründe gerçek uçtan uca test: yalıtılmış sunucu + site (Chromium) + uygulama birlikte. Production'a bağlanmaz. Çıkış: iki yarıdan biri kalırsa 1.
set -uo pipefail
# SENARYO: web (varsayılan, bütün akış) ya da karisik. APK, SUNUCU_KOK, KIP ve AD sürüm uyumu koşuları içindir (uctan_uca_sira.sh).
cd "$(dirname "$0")/../.."; AD=${AD:-uctan-uca}; K=$PWD/mobile/kanit-cihaz/$AD; mkdir -p "$K"; SENARYO=${SENARYO:-web}; APK=$PWD/${APK:-mobile/cihaz-apk/app-debug.apk}; SUNUCU_KOK=${SUNUCU_KOK:-$PWD}
if [ "$SENARYO" = web ]; then ONYUKLE="--import ./tests/yardim/izinli-onyukle.mjs"; else ONYUKLE=; fi
adb root >/dev/null 2>&1; adb wait-for-device; adb shell setprop persist.sys.timezone Europe/Istanbul   # seri ve günlük sayaçlar siteyle aynı takvim gününde
adb shell settings put global hide_error_dialogs 1; adb shell settings put secure immersive_mode_confirmations confirmed; adb shell wm size 720x1600; adb shell wm density 280
for _ in $(seq 1 18); do Y=$(adb shell cat /proc/loadavg | cut -d. -f1); [ "${Y:-9}" -lt 4 ] && break; sleep 10; done
kur() { local i; for i in 1 2 3 4 5; do timeout 240 adb install -r -t -g "$1" && return 0; echo "kurulum denemesi $i olmadı"; sleep 25; done; return 1; }   # yeni açılan emülatörde paket hizmeti geç hazır oluyor (koşu 51560197595)
# TEMIZ=0: uygulama güncellemesi gibi üstüne kurulur, cihazdaki oturum ve ayarlar kalır (yayın sırası provası)
[ "${TEMIZ:-1}" = 0 ] || adb uninstall com.akeakademi.ake_akademi >/dev/null 2>&1; kur "$APK" || { echo "UYGULAMA KURULAMADI" | tee "$K/mobil.txt"; exit 1; }
sunucu() { (cd "$1" && MOBIL=uygulama PORT=8790 HAZIR="$K/hazir.txt" KANIT="$K" KIP="${KIP:-tam}" SURUM="$2" EKRAN="adb exec-out screencap -p > DOSYA" exec timeout 3300 node $ONYUKLE "tests/uctan-uca/$SENARYO.mjs"); }
# ONCE_SUNUCU: önce bu ağaçtaki sunucu koşar; 75 ile çıkınca AYNI veritabanı (VT) SUNUCU_KOK'taki sürümle açılır
{ if [ -n "${ONCE_SUNUCU:-}" ]; then sunucu "$ONCE_SUNUCU" eski; C=$?; [ $C = 75 ] && sunucu "$SUNUCU_KOK" yeni || (exit $C); else sunucu "$SUNUCU_KOK" yeni; fi; } > "$K/web.txt" 2>&1 & WEB=$!
for _ in $(seq 1 60); do [ -s "$K/hazir.txt" ] && break; sleep 1; done
adb logcat -c; adb logcat -G 16M 2>/dev/null; adb logcat -v time > "$K/logcat.txt" & LP=$!
# Yeni açılan emülatörde ağ birkaç saniye geç gelir; uygulama ağdan önce açılınca ilk istek "Network is unreachable" ile düşüyordu (koşu 51813165086). Sunucuya ulaşılana dek beklenir; ulaşılmazsa ortam hatası yazılır.
AG=0; for _ in $(seq 1 60); do adb shell 'echo | toybox nc -w 2 10.0.2.2 8790 >/dev/null 2>&1' && { AG=1; break; }; sleep 3; done
echo "emülatör ağı: $([ $AG = 1 ] && echo hazır || echo 'GELMEDİ, uygulama sonucu yok (KOŞMADI)')" | tee -a "$K/not.txt"; [ $AG = 1 ] || { kill $WEB; pkill -f "tests/uctan-uca/$SENARYO.mjs"; exit 1; }
P=com.akeakademi.ake_akademi; adb shell am start -W -n "$P/.MainActivity"
# Test, uygulama açılınca kendisi koşar (integration_test); sonucu günlüğe yazar.
M=1; DUR=0; for i in $(seq 1 640); do
  grep -q "AKE_UCTAN|TAMAM" "$K/logcat.txt" && { M=0; break; }; grep -qE "AKE_UCTAN\|KALDI" "$K/logcat.txt" && break
  N=$(grep -ac "AKE_UCTAN" "$K/logcat.txt"); [ "$N" = "${ONCE:-x}" ] && DUR=$((DUR + 1)) || { ONCE=$N; DUR=0; }
  [ "${DUR:-0}" -ge 84 ] && { echo "AKE_UCTAN: 7 dakikadır ilerleme yok" | tee -a "$K/not.txt"; break; }
  grep -aq "DeadSystemException" "$K/logcat.txt" && { echo "ORTAM: emülatörün Android sistemi çöktü, uygulama sonucu yok (KOŞMADI)" | tee -a "$K/not.txt"; break; }
  [ $((i % 12)) = 0 ] && adb exec-out screencap -p > "$K/mobil-$(printf %02d $((i / 12))).png"; sleep 5
done
sleep 3; adb exec-out screencap -p > "$K/mobil-son.png"; grep -aE "AKE_UCTAN|flutter " "$K/logcat.txt" | tail -400 > "$K/mobil.txt"
[ $M = 0 ] || (sleep 45; kill $WEB; pkill -f "tests/uctan-uca/$SENARYO.mjs") 2>/dev/null &
wait $WEB; W=$?; kill $LP 2>/dev/null
{ echo "### Uçtan uca: site + uygulama (Android EMÜLATÖRÜ, yalıtılmış gerçek sunucu kodu) · $AD"; echo "uygulama: $([ $M = 0 ] && echo GEÇTİ || echo KALDI) · site: $([ $W = 0 ] && echo GEÇTİ || echo KALDI) · commit ${AKE_COMMIT:-yerel}"; cat "$K/not.txt" 2>/dev/null; echo '```'; grep -E "GEÇTİ|KALDI|YAPILMADI|BİLGİ|geçti," "$K/web.txt"; grep -aoE "AKE_UCTAN\|.*" "$K/mobil.txt"; echo '```'; } | tee "$K/ozet.md" | tee -a "${GITHUB_STEP_SUMMARY:-/dev/null}"
[ $M = 0 ] && [ $W = 0 ]
