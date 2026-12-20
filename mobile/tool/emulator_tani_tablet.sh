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


# Emülatör çöküş dökümü (Crashpad .dmp) varsa kanıta kopyalar ve çözümler: sinyal, hata adresi, adresin düştüğü modül.
# Yalnız GÖZLEM; bulunamazsa ya da çözümlenemezse nedenini yazar, hiçbir şeyi uydurmaz.
cokme_cozumle() {
  local D="$K/cokme-$E" f n=0
  mkdir -p "$D"
  {
    echo "core_pattern=$(cut -c1-80 /proc/sys/kernel/core_pattern 2>/dev/null)"
    echo "--- emülatör çıktısındaki grafik/bellek hata sayıları ---"
    grep -aoE "Failed to find ColorBuffer|Failed to bind to texture|invalid color buffer|GL_OUT_OF_MEMORY|out of memory|SIGSEGV|segmentation" "$K/emulator-cikti.txt" 2>/dev/null | sort | uniq -c | sort -rn | head -n 8
    echo "--- .dmp dosyaları (son 120 dk) ---"
    find /tmp/android-runner "$HOME/.android" /tmp -maxdepth 4 -name '*.dmp' -mmin -120 2>/dev/null | sort -u | head -n 5 | while read -r f; do
      echo "$(stat -c '%s bayt %y' "$f" 2>/dev/null) $f"
      if [ "$(stat -c %s "$f" 2>/dev/null || echo 999999999)" -le 31457280 ]; then cp "$f" "$D/" 2>/dev/null; fi
    done
    echo "--- crashpad dizin içeriği (ad listesi) ---"
    find /tmp/android-runner -maxdepth 3 2>/dev/null | head -n 25
  } 2>&1 | sir > "$K/tani-cokme-$E.txt"
  if ls "$D"/*.dmp >/dev/null 2>&1; then
    python3 -m pip install --quiet --user --break-system-packages minidump >/dev/null 2>&1 || python3 -m pip install --quiet --user minidump >/dev/null 2>&1 || true
    python3 - "$D" >> "$K/tani-cokme-$E.txt" 2>&1 <<'PY' || true
import glob, sys
try:
    from minidump.minidumpfile import MinidumpFile
except Exception as e:
    print("ÇÖZÜMLEME YAPILAMADI: minidump kütüphanesi yok:", e); sys.exit(0)
for yol in sorted(glob.glob(sys.argv[1] + "/*.dmp"))[:3]:
    print("=== DÖKÜM", yol.split("/")[-1])
    try:
        m = MinidumpFile.parse(yol)
        mods = [(getattr(x, "baseaddress", 0), getattr(x, "size", 0), getattr(x, "name", "?")) for x in m.modules.modules]
        def modul(a):
            for b, sz, ad in mods:
                if b <= a < b + sz: return "%s (+0x%x)" % (ad.split("/")[-1], a - b)
            return "bilinmeyen modül"
        try:
            for r in m.exception.exception_records:
                er = r.ExceptionRecord
                kod = getattr(er, "ExceptionCode", None); adr = getattr(er, "ExceptionAddress", 0) or 0
                print("istisna kodu/sinyal:", kod, "adres: 0x%x" % adr, "->", modul(adr))
        except Exception as e:
            print("istisna kaydı okunamadı:", e)
        print("modül sayısı:", len(mods))
        gr = [ad.split("/")[-1] for _, _, ad in mods if any(k in ad.lower() for k in ("gl", "vulkan", "swiftshader", "angle", "gfxstream", "emugl", "render"))]
        print("grafik ile ilgili modüller:", ", ".join(sorted(set(gr)))[:400] or "(yok)")
    except Exception as e:
        print("döküm çözümlenemedi:", type(e).__name__, e)
PY
  else
    echo "(çözümlenecek .dmp bulunamadı: çöküş izi YAKALANAMADI)" >> "$K/tani-cokme-$E.txt"
  fi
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
    # Kayıp, bitir'den önce örneklenemediyse (süreç iki örnek arasında öldü) kanıt şimdi toplanır; süreç yok ama dmesg/çökme izi/çıkış kodu hâlâ okunur.
    ILK_KAYIP=$(awk '/qemu_pid=[0-9]/{g=1} g && (/qemu_pid=YOK/ || !/adb=device/){print; exit}' "$ORNEK" 2>/dev/null)   # yalnız qemu GÖRÜLDÜKTEN sonraki kayıp sayılır
    if { [ -n "$ILK_KAYIP" ] || [ -f "$K/emulator-cikis.txt" ]; } && [ ! -s "$KAYIP" ]; then kayip_topla; fi
    if [ -n "$ILK_KAYIP" ] || [ -f "$K/emulator-cikis.txt" ]; then cokme_cozumle; fi
    [ -s "$LOGC" ] && tail -n 3000 "$LOGC" | sir > "$K/tani-logcat-son-$E.txt"; rm -f "$LOGC"
    SON_FLUTTER=$(grep -a "I/flutter" "$K/tani-logcat-son-$E.txt" 2>/dev/null | tail -n 1 | cut -c1-200)
    SON_ADIM=$(grep -ahoE "(DOKUNMA_DURUMU_[^(]*|OLCU_[0-9A-Za-z-]*)" "$K/drive-$E.log" 2>/dev/null | tail -n 1)
    {
      echo "================ TABLET TANI ÖZETİ $E ================"
      echo "son test adımı (sürücü günlüğündeki son DOKUNMA/OLCU işareti): ${SON_ADIM:-(yok)}"
      echo "son I/flutter satırı (logcat): ${SON_FLUTTER:-(yok)}"
      echo "emülatör sarmalı: $(cat "$K/emulator-sarmal.txt" 2>/dev/null | head -n 1 || true)$( [ -f "$K/emulator-sarmal.txt" ] || echo '(çalışmadı)')"
      echo "emülatör çıkış kodu: $(cat "$K/emulator-cikis.txt" 2>/dev/null || echo 'YAKALANAMADI (emülatör süreci kaydedilene dek bitmedi ya da sarmal devre dışı)')"
      echo "ilk kayıp örneği: ${ILK_KAYIP:-(örnekleyici kayıp görmedi)}"
      echo "kayıptan önceki son sağlıklı örnek:"; if [ -n "$ILK_KAYIP" ]; then grep -aB1 -F "$ILK_KAYIP" "$ORNEK" | head -n 1; else tail -n 1 "$ORNEK"; fi
      echo "--- kayıp kanıtı (tani-kayip-$E.txt) ---"; head -n 70 "$KAYIP" 2>/dev/null
      echo "--- çöküş izi / grafik hata sayıları (tani-cokme-$E.txt) ---"; head -n 40 "$K/tani-cokme-$E.txt" 2>/dev/null
      echo "--- logcat (çökme belleği dahil) son 30 satır ---"; tail -n 30 "$K/tani-logcat-son-$E.txt" 2>/dev/null | cut -c1-200
    } 2>&1 | sir | tee "$K/tani-ozet-$E.txt"
    ;;
esac
exit 0
