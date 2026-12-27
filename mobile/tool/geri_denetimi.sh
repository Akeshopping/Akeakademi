#!/usr/bin/env bash
# Android geri tuşu ve geri kaydırması, test altyapısı OLMADAN açılan uygulamada (integration_test/geri_ana.dart). Emülatörde koşar; gerçek cihaz sonucu DEĞİLDİR.
# Beklenen: Plan → Menü → Ana sayfa; her adımda uygulama önde kalır. Ana sayfada geri uygulamadan çıkar (Android'in olağan davranışı).
set -uo pipefail
cd "$(dirname "$0")/.."; ADB=${ADB:-adb}; P=com.akeakademi.ake_akademi; K=kanit-cihaz/${1:-geri}; mkdir -p "$K"; KOD=0
yaz() { echo "$*" | tee -a "$K/geri.txt"; }
onde() { $ADB shell dumpsys activity activities | grep -m1 ResumedActivity | grep -q "$P/"; }
satir() { $ADB logcat -d -v raw -s flutter:V | grep -a 'AKE_GERI|' | tail -1 | tr -d '\r'; }
hazir() { for _ in $(seq 1 60); do [ "$(satir)" = "AKE_GERI|hazir" ] && return 0; sleep 2; done; return 1; }
bekle() { for _ in $(seq 1 10); do satir | grep -q "$1" && onde && return 0; sleep 1; done; return 1; }
geri() { if [ "$1" = tus ]; then $ADB shell input keyevent 4; else $ADB shell input swipe 2 $((Y / 2)) $((X * 7 / 10)) $((Y / 2)) "${2:-250}"; fi; }
# Emülatör kaydırmayı kaçırabiliyor (koşu 51672103994). Yavaş makinede kısa hareket tek noktaya iniyor; süre her denemede uzar. Hareket yalnız HİÇBİR ŞEY değişmediyse ve uygulama öndeyse yinelenir (en çok 3); uygulama kapandıysa ya da başka yere gittiyse hemen KALDI.
adim() { local tur=$1 bekl=$2 once i; once=$(satir); for i in 1 2 3; do geri "$tur" $((250 * i * i)); bekle "$bekl" && { [ $i = 1 ] || yaz "not · $tur: hareket $i. denemede algılandı"; return 0; }; { onde && [ "$(satir)" = "$once" ]; } || return 1; done; return 1; }
yaz "### Geri tuşu denetimi (EMÜLATÖR, Android $($ADB shell getprop ro.build.version.release | tr -d '\r'), API $($ADB shell getprop ro.build.version.sdk | tr -d '\r'))"
$ADB uninstall $P >/dev/null 2>&1; timeout 300 $ADB install -r -t cihaz-apk/geri.apk >/dev/null || { yaz "KURULAMADI"; exit 1; }
IFS=x read -r X Y < <($ADB shell wm size | tail -1 | grep -oE '[0-9]+x[0-9]+')
for tur in tus kaydirma; do
  if [ $tur = kaydirma ]; then $ADB shell cmd overlay enable-exclusive --category com.android.internal.systemui.navbar.gestural >/dev/null 2>&1; sleep 5; fi
  $ADB shell am force-stop $P; $ADB logcat -c; $ADB shell am start -W -n $P/.MainActivity >/dev/null
  hazir || { yaz "KALDI · $tur: uygulama hazır olmadı ($(satir))"; KOD=1; continue; }
  $ADB exec-out screencap -p > "$K/$tur-0-plan.png"
  if adim $tur 'sekme=4|sayfa=yok'; then yaz "GECTI · $tur: Plan → Menü, uygulama açık"; else yaz "KALDI · $tur: Plan → Menü olmadı ($(satir); önde: $(onde && echo evet || echo HAYIR))"; KOD=1; $ADB exec-out screencap -p > "$K/$tur-HATA.png"; continue; fi
  sleep 1; $ADB exec-out screencap -p > "$K/$tur-1-menu.png"
  if adim $tur 'sekme=0|'; then yaz "GECTI · $tur: Menü → Ana sayfa, uygulama açık"; else yaz "KALDI · $tur: Menü → Ana sayfa olmadı ($(satir); önde: $(onde && echo evet || echo HAYIR))"; KOD=1; continue; fi
  sleep 1; $ADB exec-out screencap -p > "$K/$tur-2-ana.png"
  # Öbür iki adımdaki kural: hareket yalnız hiçbir şey değişmediyse ve uygulama hâlâ öndeyse, en çok 3 kez (koşu 160958800160: sistem günlüğü "no gesture is started").
  once=$(satir); for i in 1 2 3; do geri $tur $((250 * i * i)); sleep 3; onde || break; [ "$(satir)" = "$once" ] || break; done; [ $i = 1 ] || yaz "not · $tur: çıkış hareketi $i. denemeye kaldı"
  if onde; then yaz "KALDI · $tur: ana sayfada geri uygulamadan çıkmadı"; KOD=1; else yaz "GECTI · $tur: Ana sayfa → uygulamadan çıkış"; fi
done
$ADB logcat -d -v time > "$K/logcat.txt"; $ADB shell cmd overlay enable-exclusive --category com.android.internal.systemui.navbar.threebutton >/dev/null 2>&1; $ADB uninstall $P >/dev/null 2>&1
[ -n "${GITHUB_STEP_SUMMARY:-}" ] && cat "$K/geri.txt" >> "$GITHUB_STEP_SUMMARY"
exit $KOD
