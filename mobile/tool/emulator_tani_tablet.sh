#!/usr/bin/env bash
# TABLET BAĞLANTI KAYBI TANISI (yalnız GÖZLEM; hiçbir şeyi yeşile ya da kırmızıya çevirmez, çıkış kodu hep 0).
# Kullanım: emulator_tani_tablet.sh basla <genislik> <olcek>  |  bitir <genislik> <olcek>
# basla : her 3 sn örnek alır (qemu pid/durum/RSS/iş parçacığı, adb durumu, ana bilgisayar bellek/swap/yük/disk) + sınırlı logcat akışı.
#         qemu kaybolur ya da adb 'device' olmaktan çıkarsa ilk kaybı ve o ana ait kanıtı (süreçler, bellek baskısı, dmesg, çökme izi
#         adayları, emülatör sarmalının çıkış kodu) tani-kayip-*.txt'e yazar.
# bitir : örnekleyiciyi durdurur; logcat'in son bölümünü saklar, tam akışı siler; özeti GÜNLÜĞE basar.
# Hesap bilgisi/sır yazılmaz: süreçler yalnız `comm` adıyla listelenir; metinler anahtar sözcük süzgecinden geçer.
set -uo pipefail
ADB=${ADB:-adb}
MOD=${1:-}; G=${2:-x}; O=${3:-x}
K=${KANIT_DIZIN:-kanit}
E="$G-x$O"
ORNEK="$K/tani-ornek-$E.txt"; KAYIP="$K/tani-kayip-$E.txt"; LOGC="$K/tani-logcat-tam-$E.txt"; PID="$K/.tani-pid-$E"
mkdir -p "$K"
T() { date +%H:%M:%S; }
sir() { sed -E 's/((token|secret|password|passwd|authorization|api[_-]?key|cookie)[a-z_]*)[=: ]+[^ ]+/\1=***/Ig'; }
qemu() { pgrep -f 'qemu-system' 2>/dev/null | tr '\n' ',' | sed 's/,$//'; }

ornek() {
  local q p d r th a
  q=$(qemu); p=${q%%,*}
  if [ -n "$p" ] && [ -r "/proc/$p/status" ]; then
    d=$(awk '/^State:/{print $2}' "/proc/$p/status"); r=$(awk '/^VmRSS:/{print $2}' "/proc/$p/status"); th=$(awk '/^Threads:/{print $2}' "/proc/$p/status")
  else d=-; r=-; th=-; fi
  a=$(timeout 5 "$ADB" get-state 2>&1 | tr -d '\r' | head -1)
  echo "$(T) qemu_pid=${q:-YOK} durum=${d:--} rss_kB=${r:--} thread=${th:--} adb=${a:-bos} host_bos_MB=$(awk '/MemAvailable/{printf "%d",$2/1024}' /proc/meminfo 2>/dev/null) swap_kullanilan_MB=$(awk '/SwapTotal/{t=$2}/SwapFree/{f=$2}END{printf "%d",(t-f)/1024}' /proc/meminfo 2>/dev/null) yuk=$(cut -d' ' -f1 /proc/loadavg 2>/dev/null) disk_bos_MB=$(df -Pm . 2>/dev/null | awk 'NR==2{print $4}')"
}

kayip_topla() {
  {
    echo "=== ILK_KAYIP $(T) (etiket $E) ==="
    echo "--- kayıptan önceki son 3 örnek ---"; tail -n 4 "$ORNEK" | head -n 3
    echo "--- şimdiki durum ---"; ornek
    echo "--- ilgili süreçler (yalnız comm) ---"; ps -eo pid,ppid,stat,rss,etime,comm 2>/dev/null | grep -aE "qemu|emulator|adb|flutter|dart|PID" | head -n 20
    echo "--- adb devices ---"; timeout 5 "$ADB" devices -l 2>&1 | head -n 5
    echo "--- bellek (free -m) ---"; free -m 2>&1 | head -n 4
    echo "--- bellek baskısı (PSI) ---"; cat /proc/pressure/memory 2>&1 | head -n 2
    echo "--- emülatör çıkış kodu (sarmal) ---"; cat "$K/emulator-cikis.txt" 2>/dev/null || echo "(YOK: sarmal kurulmadı ya da emülatör süreci henüz bitmedi — çıkış kodu YAKALANAMADI)"
    echo "--- sarmal başladı mı ---"; cat "$K/emulator-sarmal.txt" 2>/dev/null || echo "(sarmal çalışmadı)"
    echo "--- emülatör çıktısı son 40 satır ---"; tail -n 40 "$K/emulator-cikti.txt" 2>/dev/null | cut -c1-220 | sir
    echo "--- çekirdek günlüğü: oom/öldürme/segfault/kvm ---"
    D=$(sudo -n dmesg 2>&1) && echo "$D" | grep -aiE "oom|out of memory|killed process|segfault|general protection|qemu|kvm|invoked" | tail -n 20 | cut -c1-220 || echo "(dmesg erişilemedi: $(echo "$D" | head -n 1 | cut -c1-120))"
    echo "--- çökme izi adayları (yalnız ad listesi) ---"
    find /tmp "$HOME/.android" /var/crash -maxdepth 3 \( -iname '*crash*' -o -iname 'hs_err*' -o -iname '*.dmp' -o -iname 'core*' \) 2>/dev/null | head -n 20
    echo "ulimit -c = $(ulimit -c)"
  } 2>&1 | sir >> "$KAYIP"
}

case "$MOD" in
  basla)
    : > "$ORNEK"; : > "$KAYIP"
    echo "$(T) BASLA host_saat=$(date +%H:%M:%S) cihaz_saat=$(timeout 5 "$ADB" shell date +%H:%M:%S 2>/dev/null | tr -d '\r') nproc=$(nproc 2>/dev/null) bellek_MB=$(awk '/MemTotal/{printf "%d",$2/1024}' /proc/meminfo 2>/dev/null)" >> "$ORNEK"
    ( "$ADB" logcat -v time -b main,system,crash > "$LOGC" 2>&1 & echo $! > "$PID.logcat" ) 2>/dev/null
    (
      GORULDU=0; KAYIP_YAZILDI=0
      while :; do
        S=$(ornek); echo "$S" >> "$ORNEK"
        if echo "$S" | grep -q "qemu_pid=[0-9]"; then GORULDU=1; fi
        if [ "$GORULDU" = 1 ] && [ "$KAYIP_YAZILDI" = 0 ] && { echo "$S" | grep -q "qemu_pid=YOK" || ! echo "$S" | grep -q "adb=device"; }; then
          KAYIP_YAZILDI=1; kayip_topla
        fi
        sleep "${TANI_ARALIK:-3}"
      done
    ) >/dev/null 2>&1 &
    echo $! > "$PID"
    ;;
  bitir)
    ornek >> "$ORNEK" 2>/dev/null
    [ -f "$PID" ] && kill "$(cat "$PID")" 2>/dev/null
    [ -f "$PID.logcat" ] && kill "$(cat "$PID.logcat")" 2>/dev/null
    rm -f "$PID" "$PID.logcat"
    [ -s "$LOGC" ] && tail -n 3000 "$LOGC" | sir > "$K/tani-logcat-son-$E.txt"; rm -f "$LOGC"
    SON_FLUTTER=$(grep -a "I/flutter" "$K/tani-logcat-son-$E.txt" 2>/dev/null | tail -n 1 | cut -c1-200)
    SON_ADIM=$(grep -ahoE "(DOKUNMA_DURUMU_[^(]*|OLCU_[0-9A-Za-z-]*)" "$K/drive-$E.log" 2>/dev/null | tail -n 1)
    ILK_KAYIP=$(grep -aE "qemu_pid=YOK|adb=(offline|unauthorized|no|error|bos)" "$ORNEK" | head -n 1)
    {
      echo "================ TABLET TANI ÖZETİ $E ================"
      echo "son test adımı (sürücü günlüğündeki son DOKUNMA/OLCU işareti): ${SON_ADIM:-(yok)}"
      echo "son I/flutter satırı (logcat): ${SON_FLUTTER:-(yok)}"
      echo "emülatör sarmalı: $(cat "$K/emulator-sarmal.txt" 2>/dev/null | head -n 1 || true)$( [ -f "$K/emulator-sarmal.txt" ] || echo '(çalışmadı)')"
      echo "emülatör çıkış kodu: $(cat "$K/emulator-cikis.txt" 2>/dev/null || echo 'YAKALANAMADI (emülatör süreci kaydedilene dek bitmedi ya da sarmal devre dışı)')"
      echo "ilk kayıp örneği: ${ILK_KAYIP:-(örnekleyici kayıp görmedi)}"
      echo "kayıptan önceki son sağlıklı örnek:"; if [ -n "$ILK_KAYIP" ]; then grep -aB1 -F "$ILK_KAYIP" "$ORNEK" | head -n 1; else tail -n 1 "$ORNEK"; fi
      echo "--- kayıp kanıtı (tani-kayip-$E.txt) ---"; head -n 70 "$KAYIP" 2>/dev/null
      echo "--- logcat (çökme belleği dahil) son 30 satır ---"; tail -n 30 "$K/tani-logcat-son-$E.txt" 2>/dev/null | cut -c1-200
    } 2>&1 | sir | tee "$K/tani-ozet-$E.txt"
    ;;
esac
exit 0
