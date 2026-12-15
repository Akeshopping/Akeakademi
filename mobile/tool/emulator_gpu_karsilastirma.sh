#!/bin/bash
# Kontrollü karşılaştırma: AYNI HEAD, AYNI AVD, AYNI 820×1.0 Deneme/ekran yürüyüşü; tek değişken = emülatör grafik modu.
# Tek runner'da ARDIŞIK (kaynak rekabeti yok), kipler tur başına iç içe: kontrol,A,B,kontrol,A,B,... (runner sapması dengelenir).
# Her koşu: yeni emülatör (soğuk açılış, -no-snapshot), çıkış kodu, son ulaşılan ekran, çökme özeti → kanit/karsilastirma.tsv ve iş günlüğünde tek tablo.
# Hata gizlenmez: herhangi bir koşu kırmızıysa iş kırmızı biter (tablo yine basılır).
cd "$(dirname "$0")/.." || exit 1
KIPLER=${KIPLER:-"swiftshader_indirect swangle_indirect guest"}   # ilk kip = KONTROL (şu anki CI ayarı)
TUR=${TUR:-3}
mkdir -p kanit
SURUM=$(grep -E "^Pkg.Revision" "${ANDROID_HOME:-/usr/local/lib/android/sdk}/emulator/source.properties" 2>/dev/null | sed 's/Pkg.Revision=/emulator /'); [ -z "$SURUM" ] && SURUM="(sürüm okunamadı)"  # 'emulator -version' runner'da libpulse eksikliğinden çalışmıyor
echo "EMULATOR_SURUMU $SURUM"
printf 'tur\tkip\tgpu\tsonuc\tsurucu_kod\temulator_cikis\tson_ekran\tsure_sn\tcokme_ozeti\n' > kanit/karsilastirma.tsv
fail=0
for tur in $(seq 1 "$TUR"); do
 for gpu in $KIPLER; do
  kip="$gpu"; gpu="${kip%%+*}"; ek=""; [ "$kip" != "$gpu" ] && ek="-feature -Vulkan"   # kip adı 'gpu+novulkan' → ek bayrak: Android'in belgelediği -feature -Vulkan
  id="t${tur}-${kip}"; echo "######## KOŞU $id $(date -u +%T) ########"
  timeout 20 adb emu kill >/dev/null 2>&1; pkill -f qemu-system >/dev/null 2>&1; sleep 5
  rm -f kanit/emulator-cikis.txt kanit/emulator-cikti.txt
  nohup bash -c "emulator -avd tablet -no-window -gpu $gpu $ek -noaudio -no-boot-anim -camera-back none -camera-front none -cores 4 -no-snapshot -verbose > kanit/emulator-cikti.txt 2>&1; echo \"EMULATOR_CIKIS_KODU=\$?\" > kanit/emulator-cikis.txt" >/dev/null 2>&1 &
  if ! timeout 300 adb wait-for-device; then echo "AÇILMADI $id"; fi
  for i in $(seq 1 240); do [ "$(timeout 10 adb shell getprop sys.boot_completed 2>/dev/null | tr -d '\r')" = 1 ] && break; sleep 2; done
  echo "AÇILIŞ_BİTTİ $id $(date -u +%T) boot_completed=$(timeout 10 adb shell getprop sys.boot_completed 2>&1 | tr -d "\r")"   # takılma tanısı: açılış mı, yürüyüş mü
  b0=$(date +%s)
  timeout ${KOSU_SINIR:-900} ./tool/emulator_tablet.sh 820 1.0 > "kanit/kos-$id.log" 2>&1; kod=$?
  sure=$(( $(date +%s) - b0 ))
  sleep 8   # emülatör kendiliğinden çıktıysa çıkış kodu dosyası yazılsın
  cik=$(cat kanit/emulator-cikis.txt 2>/dev/null | sed 's/EMULATOR_CIKIS_KODU=//'); [ -z "$cik" ] && cik="calisiyor"
  son=$(grep -o "EKRAN_ADIM [^ ]*" "kanit/kos-$id.log" | tail -1 | sed 's/EKRAN_ADIM //'); [ -z "$son" ] && son="(hiç ekran adımı yok)"
  arka=$(timeout 20 adb logcat -d 2>/dev/null | grep -iE "impeller|rendering backend|Vulkan" | grep -iE "impeller|backend" | head -1 | cut -c1-140)
  ozet=$(grep -iE "crash info|segv|signal 11|fatal|assert|abort|vk_error|gfxstream.*(fail|error)" kanit/emulator-cikti.txt 2>/dev/null | head -3 | cut -c1-110 | tr '\n\t' ' | ')
  if [ "$kod" = 0 ] && grep -q "All tests passed" "kanit/kos-$id.log"; then sonuc=GECTI; else sonuc=KIRMIZI; fail=1; fi
  printf '%s\t%s\t%s\t%s\t%s\t%s\t%s\t%s\t%s\n' "$tur" "$id" "$gpu${ek:+ $ek}" "$sonuc" "$kod" "$cik" "$son" "$sure" "${ozet:--} | arka-uç: ${arka:--}" >> kanit/karsilastirma.tsv
  cp kanit/emulator-cikti.txt "kanit/emulator-cikti-$id.txt" 2>/dev/null
  if [ "$cik" != calisiyor ] && [ "$cik" != 0 ]; then   # çökme: hata raporu için çıktı + varsa dump (soru metni içermez)
    { echo "SÜRÜM: $SURUM  KİP: $kip  ÇIKIŞ: $cik  SON EKRAN: $son"; grep -aiE "crash|signal|segv|sigill|fatal|abort|assert|vulkan|gfxstream|swiftshader" kanit/emulator-cikti.txt | head -60; } > "kanit/cokme-raporu-$id.txt" 2>/dev/null
    for d in $(find /tmp/android-* -type f \( -name '*.dmp' -o -name '*crash*' \) 2>/dev/null | head -n 3); do cp "$d" "kanit/cokme-$id-$(basename "$d")" 2>/dev/null; done
  fi
  echo "KOŞU_SONU $id sonuc=$sonuc surucu=$kod emulator_cikis=$cik son_ekran=$son surum=[$SURUM] gpu=$gpu${ek:+ $ek} sure=${sure}s cokme=[${ozet:--}]"
  echo "--- $id emülatör çıktısı (son 12 satır) ---"; tail -12 kanit/emulator-cikti.txt 2>/dev/null | cut -c1-200
  echo "--- $id sürücü günlüğü (son 6 satır) ---"; tail -6 "kanit/kos-$id.log" | cut -c1-200
  echo "--- tablo (şu ana dek) ---"; column -t -s$'\t' kanit/karsilastirma.tsv | cut -c1-260
 done
done
adb emu kill >/dev/null 2>&1
echo; echo "================ KARŞILAŞTIRMA TABLOSU ($SURUM) ================"
column -t -s$'\t' kanit/karsilastirma.tsv | cut -c1-260
echo "---- GPU kipi başına ----"
awk -F'\t' 'NR>1{n[$3]++; if($4=="GECTI")g[$3]++} END{for(k in n) printf "%-22s %d/%d geçti\n", k, g[k]+0, n[k]}' kanit/karsilastirma.tsv
[ "$fail" = 0 ] || { echo "KARŞILAŞTIRMADA KIRMIZI KOŞU VAR (gizlenmedi)" >&2; exit 1; }
