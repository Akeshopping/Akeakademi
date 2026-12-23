#!/usr/bin/env bash
# emulator_tablet.sh ve emulator_tablet_pencere.sh'nin ortak parçaları (source edilir). Beklenen değişkenler: ADB, FLUTTER, LOG, ETIKET.
# Flutter sürüşünü çalıştırır; DRIVE_KODU = flutter'ın kendi çıkış kodu (tee'nin değil). Sürücü bağlanmaya başlayıp EMU_BAGLANTI_SN içinde bağlanamazsa
# süreç durdurulur (eskiden iş süresi dolana dek, 50 dakika asılı kalıyordu). Bağlandıktan sonra yalnız donma izlenir.
surus() {
  : > "$LOG"
  $FLUTTER drive --no-pub --driver=test_driver/integration_test.dart -d emulator-5554 "$@" > >(tee -a "$LOG") 2>&1 &
  local P=$! BASLADI=0 DOLDU=0 BOY ONCEKI=0 SON=$SECONDS
  while kill -0 $P 2>/dev/null; do
    if grep -q "Connected to Flutter app" "$LOG"; then   # test başladı: yalnız donma izlenir (günlüğe EMU_DONMA_SN boyunca hiçbir satır düşmezse); hata sayılır, yinelenmez
      BOY=$(wc -c < "$LOG"); [ "$BOY" != "$ONCEKI" ] && { ONCEKI=$BOY; SON=$SECONDS; }
      if [ $(( SECONDS - SON )) -ge "${EMU_DONMA_SN:-480}" ]; then
        DOLDU=1; echo "TABLET_TEST_DONDU (${EMU_DONMA_SN:-480} sn günlük yok)" | tee -a "$LOG"
        pkill -P $P 2>/dev/null; kill $P 2>/dev/null; break
      fi
      sleep 2; continue
    fi
    if grep -q "Connecting to Flutter application" "$LOG"; then
      [ $BASLADI = 0 ] && BASLADI=$SECONDS
      if [ $(( SECONDS - BASLADI )) -ge "${EMU_BAGLANTI_SN:-300}" ]; then
        DOLDU=1; echo "TABLET_BAGLANTI_SURESI_DOLDU (${EMU_BAGLANTI_SN:-300} sn)" | tee -a "$LOG"
        echo "--- pencere yeniden kurulumu kayıtları"; $ADB logcat -d -b events 2>/dev/null | grep -E "wm_relaunch|configuration_changed" | tail -15   # neden (hangi ayar değişti)
        pkill -P $P 2>/dev/null; kill $P 2>/dev/null; break
      fi
    fi
    sleep 1
  done
  wait $P; DRIVE_KODU=$?
  [ $DOLDU = 1 ] && DRIVE_KODU=124   # durdurulan flutter 0 ile kapanabiliyor (koşu 51371058291): süresi dolan sürüş başarı sayılmaz
  sleep 1   # tee son satırları dosyaya yazsın
}

# Yeni açılan emülatörde sistem teması/ekran ayarı yerleşirken Android açık pencereyi yeniden kurar. Uygulama açılmadan önce sistem yapılandırmasının
# EMU_SAKIN_SN saniye değişmemesi beklenir (en çok EMU_SAKIN_EN_COK saniye; dolarsa kanıta yazılır, sürüş yine yapılır).
sakinles() {
  local ONCE="" SIMDI SAKIN=$SECONDS BAS=$SECONDS
  while [ $(( SECONDS - SAKIN )) -lt "${EMU_SAKIN_SN:-45}" ]; do
    [ $(( SECONDS - BAS )) -ge "${EMU_SAKIN_EN_COK:-240}" ] && { echo "SISTEM_SAKINLESMEDI_$ETIKET" | tee -a kanit/cihaz.txt; return 0; }
    SIMDI=$($ADB shell dumpsys activity activities 2>/dev/null | grep -m1 -iE "mGlobalConfig|CurrentConfiguration|mLastReportedConfiguration" | tr -d '\r')
    [ "$SIMDI" != "$ONCE" ] && { ONCE=$SIMDI; SAKIN=$SECONDS; }
    sleep 3
  done
  echo "SISTEM_SAKIN_$ETIKET $(( SECONDS - BAS )) sn" | tee -a kanit/cihaz.txt
}

surus_tekrarli() {
  surus "$@"
  # Sürücü uygulamaya HİÇ bağlanamadıysa (koşu 51341521708: Android açılıştan hemen sonra pencereyi yeniden kurdu, sürücü kapanan eski pencereye takılı kaldı)
  # sürüş yalnız BİR kez yinelenir ve kanıta yazılır. "Connected to Flutter app" yazdıysa test başlamıştır: hiçbir hata yinelenmez.
  if [ "$DRIVE_KODU" != "0" ] && grep -q "Connecting to Flutter application" "$LOG" && ! grep -qE "Connected to Flutter app|Some tests failed|EXCEPTION CAUGHT" "$LOG" \
    && ! ls ekran-kanit/*.png >/dev/null 2>&1; then
    echo "TABLET_BAGLANTI_TEKRAR_$ETIKET (sürücü uygulamaya bağlanamadı, test başlamadı; bir kez yinelendi, ilk günlük: ...-ilk.log)" | tee -a kanit/cihaz.txt
    mv "$LOG" "${LOG%.log}-ilk.log"
    $ADB shell am force-stop com.akeakademi.ake_akademi || true; sleep "${EMU_BEKLE:-3}"
    surus "$@"
  fi
}
