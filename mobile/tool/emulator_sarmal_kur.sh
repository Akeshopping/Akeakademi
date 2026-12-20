#!/usr/bin/env bash
# TANI: emülatörün GERÇEK çıkış kodunu yakalamak için `emulator` ikilisinin önüne ince bir sarmal koyar (emülatör sürümü, AVD ve
# seçenekler AYNI kalır; yalnız süreç `emulator.gercek` adıyla aynı klasörden başlatılır). android-emulator-runner'ın
# `pre-emulator-launch-script` girdisinden çağrılır. Sarmal: çıktıyı (boru kullanmadan) kanit/emulator-cikti.txt'e yazar, bitince
# `EMULATOR_CIKIS_KODU=<kod> (128+N = N numaralı sinyal)` yazar ve AYNI kodla çıkar. Sarmal kurulamazsa iş BAŞARISIZ OLMAZ;
# bu durumda emulator-sarmal.txt oluşmaz ve rapor "çıkış kodu yakalanamadı" der (yalnız ana bilgisayar gözlemi kalır).
set -uo pipefail
EMU="${ANDROID_HOME:-${ANDROID_SDK_ROOT:-}}/emulator/emulator"
K="${GITHUB_WORKSPACE:-$PWD}/mobile/kanit"
mkdir -p "$K"
if [ ! -x "$EMU" ]; then echo "SARMAL_KURULAMADI: $EMU yok (emülatör paketi bu aşamada kurulu değil)" | tee -a "$K/emulator-sarmal-kurulum.txt"; exit 0; fi
if [ -e "$EMU.gercek" ]; then echo "SARMAL_ZATEN_VAR" | tee -a "$K/emulator-sarmal-kurulum.txt"; exit 0; fi
SU=""; [ -w "$(dirname "$EMU")" ] || SU="sudo -n"
$SU mv "$EMU" "$EMU.gercek" || { echo "SARMAL_KURULAMADI: mv başarısız" | tee -a "$K/emulator-sarmal-kurulum.txt"; exit 0; }
$SU tee "$EMU" >/dev/null <<'SARMAL'
#!/usr/bin/env bash
K="${GITHUB_WORKSPACE:-$PWD}/mobile/kanit"
mkdir -p "$K"
echo "$(date +%H:%M:%S) SARMAL_BASLADI pid=$$ ppid=$PPID argc=$#" >> "$K/emulator-sarmal.txt"
"$(dirname "$0")/emulator.gercek" "$@" >> "$K/emulator-cikti.txt" 2>&1   # boru yok: çıkış kodu doğrudan emülatörün; kapanmış bir boruya SIGPIPE riski de yok
KOD=$?
echo "EMULATOR_CIKIS_KODU=$KOD zaman=$(date +%H:%M:%S)" > "$K/emulator-cikis.txt"
exit "$KOD"
SARMAL
$SU chmod +x "$EMU"
echo "SARMAL_KURULDU $EMU" | tee -a "$K/emulator-sarmal-kurulum.txt"
