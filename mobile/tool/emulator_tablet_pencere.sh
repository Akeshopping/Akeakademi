#!/usr/bin/env bash
# Android tablet emülatöründe döndürme ve bölünmüş ekran (CI emülatörü; GERÇEK tablet değil).
# Kullanım: emulator_tablet_pencere.sh "<yazı ölçekleri>"   ör. "1.0 1.5". Test: integration_test/pencere_test.dart.
# Test günlüğe PENCERE_ISTE_<sıra>_<aşama> yazar; bu betik adb ile pencereyi değiştirir. Çıkış kodu: test düşerse ya da bölünmüş ekran kurulamazsa 1.
set -uo pipefail
cd "$(dirname "$0")/.."
ADB=${ADB:-adb}; FLUTTER=${FLUTTER:-flutter}; PAKET=com.akeakademi.ake_akademi
PX=1066x1534; DPI=208   # 820x1180 dp (emulator_tablet.sh ile aynı)
HATA=0
mkdir -p kanit/ekranlar; touch kanit/cihaz.txt
yaz() { echo "$*" | tee -a kanit/cihaz.txt; }
temizle() { $ADB shell settings put system font_scale 1.0; $ADB shell wm fixed-to-user-rotation default; $ADB shell wm user-rotation lock 0; $ADB shell settings put system user_rotation 0; $ADB shell wm size reset; $ADB shell wm density reset; } 
trap 'temizle >/dev/null 2>&1 || true' EXIT
wmshell() { $ADB shell dumpsys activity service SystemUIService WMShell "$@" 2>&1 | tr -d '\r'; }
gorev() { $ADB shell am stack list 2>/dev/null | tr -d '\r' | grep -oE "taskId=[0-9]+: $1/" | head -1 | grep -oE '[0-9]+' | head -1; }
bolunmus_mu() { $ADB shell dumpsys activity activities 2>/dev/null | tr -d '\r' | grep -E "mWindowingMode=multi-window|windowingMode=multi-window|mode=multi-window" | head -2; }

uygulama_bolunmus() { $ADB shell dumpsys activity activities 2>/dev/null | tr -d '\r' | grep -E "[mM]ode=multi-window" | grep "$PAKET" | head -1; }   # yalnız uygulamanın kendi görevi: boş bölme kapları sistemde kalabilir
birlestir() {   # bölünmüş ekrandan çık, uygulama öne. Çıkıldığı sistemden okunur: yavaş emülatörde tek komut sonuçsuz kalabiliyor (koşu 51355843647).
  local n; [ -n "$(uygulama_bolunmus)" ] || return 0
  for n in 1 2 3; do
    $ADB shell am force-stop com.android.settings; sleep 2
    [ -z "$(uygulama_bolunmus)" ] && { yaz "BIRLESTIRME: deneme=$n"; return 0; }
    # Ayarlar kapandı ama sistem bölmeyi kapatmadı (SystemUI kaydı: mainChildren=0 sideChildren=1, koşu 51363243975): uygulama yan bölmeden çıkarılır.
    wmshell splitscreen removeFromSideStage "$(gorev "$PAKET")" | tail -2; sleep 3
    [ -z "$(uygulama_bolunmus)" ] && { yaz "BIRLESTIRME: deneme=$n (removeFromSideStage)"; return 0; }
    $ADB shell input keyevent KEYCODE_HOME; sleep 2; $ADB shell am start -W -n $PAKET/.MainActivity >/dev/null 2>&1; sleep 2   # ana ekrana dönüp uygulamaya yeniden girmek
    [ -z "$(uygulama_bolunmus)" ] && { yaz "BIRLESTIRME: deneme=$n (ana ekran)"; return 0; }
  done
  yaz "BIRLESTIRME_OLMADI"
}
bol() {   # uygulama + Ayarlar yan yana
  local benim diger
  benim=$(gorev "$PAKET")
  $ADB shell am start -W -n com.android.settings/.Settings >/dev/null 2>&1; sleep 2
  diger=$(gorev com.android.settings)
  yaz "BOLME benim=$benim diger=$diger"
  wmshell splitscreen moveToSideStage "$benim" 1 | tail -2; sleep 2
  if [ -z "$(bolunmus_mu)" ]; then   # yedek yol: uygulama önde iken Ayarlar'ı yan pencerede başlat (LAUNCH_ADJACENT | NEW_TASK | MULTIPLE_TASK)
    $ADB shell am start -W -n $PAKET/.MainActivity >/dev/null 2>&1; sleep 1
    $ADB shell am start -W -f 0x18001000 -n com.android.settings/.Settings >/dev/null 2>&1; sleep 2
  fi
  bolunmus_mu | cut -c1-160 | tee -a kanit/cihaz.txt
  wmshell splitscreen help 2>/dev/null | head -12
}
yon() { $ADB shell dumpsys window displays 2>/dev/null | tr -d '\r' | grep -oE "cur=[0-9]+x[0-9]+" | head -1 | sed 's/cur=//' | awk -Fx '{print ($1 > $2) ? "yatay" : "dikey"}'; }
dondur() {   # $1=0 dikey, 1 yatay. Ekranın gerçekten döndüğü sistemden okunur; kullanılan yol kanıta yazılır.
  local istenen=dikey yol son=zaten; [ "$1" = 1 ] && istenen=yatay
  for yol in settings wm konsol; do
    [ "$(yon)" = "$istenen" ] && { yaz "DONDURME $istenen: $son"; return 0; }
    case $yol in
      settings) $ADB shell settings put system accelerometer_rotation 0; $ADB shell settings put system user_rotation "$1";;
      wm) $ADB shell wm fixed-to-user-rotation enabled 2>&1 | head -2; $ADB shell wm user-rotation lock "$1" 2>&1 | head -2;;
      konsol) $ADB shell wm user-rotation free 2>&1 | head -2; $ADB emu rotate;;   # emülatör gövdesini çevirir (algılayıcı)
    esac
    son=$yol; sleep 3
  done
  [ "$(yon)" = "$istenen" ] && { yaz "DONDURME $istenen: $son"; return 0; }
  yaz "DONDURME_OLMADI istenen=$istenen"; $ADB shell dumpsys window displays 2>/dev/null | grep -iE "rotation|cur=|orientation" | head -15 | cut -c1-200 | tee -a kanit/cihaz.txt
}
uygula() {
  case $1 in
    dikey) birlestir; dondur 0;;
    yatay|tam) birlestir; dondur 1;;
    bolunmus) bol;;
  esac
}

$ADB wait-for-device; $ADB shell input keyevent 82 || true
$ADB shell settings put system accelerometer_rotation 0; $ADB shell settings put system user_rotation 0
$ADB shell settings put global force_resizable_activities 1
$ADB shell wm size $PX; $ADB shell wm density $DPI; sleep 3
for OLCEK in ${1:-1.0}; do
  $ADB shell settings put system font_scale "$OLCEK"; dondur 0; sleep 2
  G=pencere; LOG=kanit/drive-$G-x$OLCEK.log; : > "$LOG"; rm -rf ekran-kanit
  bash tool/emulator_tani_tablet.sh basla $G "$OLCEK" || true
  ( GORULEN=""; while :; do   # istekleri izle
      I=$(grep -aoE "PENCERE_ISTE_[0-9]+_[a-z]+" "$LOG" | tail -1)
      if [ -n "$I" ] && [ "$I" != "$GORULEN" ]; then GORULEN=$I; echo ">> $I"; uygula "${I##*_}"; fi
      sleep 1
    done ) & IZLE=$!
  DERLENMIS=(); [ -n "${AKE_APK_DIZIN:-}" ] && DERLENMIS=(--use-application-binary="$AKE_APK_DIZIN/genislik-pencere.apk")
  $FLUTTER drive --no-pub --driver=test_driver/integration_test.dart --target=integration_test/pencere_test.dart -d emulator-5554 ${DERLENMIS[@]+"${DERLENMIS[@]}"} 2>&1 | tee -a "$LOG"
  KOD=${PIPESTATUS[0]}
  kill $IZLE 2>/dev/null; wait $IZLE 2>/dev/null
  bash tool/emulator_tani_tablet.sh bitir $G "$OLCEK" || true
  grep -aoE "PENCERE_OLCU_.*" "$LOG" | sort -u -t_ -k3n >> kanit/cihaz.txt
  for f in ekran-kanit/*.png; do [ -e "$f" ] && cp "$f" "kanit/ekranlar/x$OLCEK-$(basename "$f")"; done
  if [ "$KOD" != 0 ] || grep -q "Some tests failed" "$LOG"; then yaz "TABLET_DRIVE_HATA_pencere_x$OLCEK kod=$KOD"; HATA=1; else yaz "TABLET_PENCERE_TAMAM_x$OLCEK"; fi
done
[ "$HATA" = 0 ] && yaz "TABLET_TAMAM_pencere"   # iş akışındaki kanıt denetimi bu satırı arar
exit $HATA
