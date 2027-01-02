#!/usr/bin/env bash
# iPhone SİMÜLATÖRÜNDE gerçek uçtan uca test: yalıtılmış sunucu + site (Chromium) + uygulama birlikte. Production'a bağlanmaz; gerçek cihaz kanıtı DEĞİLDİR.
set -uo pipefail
cd "$(dirname "$0")/../.."; K=$PWD/mobile/kanit-cihaz/uctan-uca-ios; mkdir -p "$K"
sinir() { local s=$1; shift; perl -e 'alarm shift; exec @ARGV' "$s" "$@"; }   # macOS'ta timeout yok
U=$(xcrun simctl list devices available -j | python3 -c "
import sys, json, re
d = json.load(sys.stdin)['devices']
l = [(tuple(map(int, re.findall(r'\d+', k.split('iOS')[-1]))), x['udid']) for k, v in d.items() if 'iOS' in k for x in v if x['name'].startswith('iPhone')]
l.sort(key=lambda a: a[0]); print(l[-1][1])")
xcrun simctl boot "$U" 2>/dev/null; xcrun simctl bootstatus "$U" -b >/dev/null
# Uygulama sunucudan ÖNCE derlenir: derleme süresi sitenin bekleme süresinden düşmesin
(cd mobile && flutter build ios --debug --simulator --dart-define=AKE_API=http://127.0.0.1:8790 -t integration_test/uctan_uca_test.dart) > "$K/derleme.txt" 2>&1 || { tail -40 "$K/derleme.txt"; echo "DERLENEMEDİ" | tee "$K/ozet.md"; exit 1; }
# AKE_TEKRAR: seyrek görülen bir hatayı yakalamak için senaryo aynı makinede baştan koşar (temiz sunucu, temiz uygulama); ilk KALDI'da durur, kalan gizlenmez.
for T in $(seq 1 "${AKE_TEKRAR:-1}"); do
[ "$T" = 1 ] || { xcrun simctl uninstall "$U" "$P"; mv "$K/mobil.txt" "$K/mobil-$((T - 1)).txt"; rm -f "$K/hazir.txt"; sleep 3; }
MOBIL=uygulama PORT=8790 HAZIR="$K/hazir.txt" KANIT="$K" sinir 2700 node --import ./tests/yardim/izinli-onyukle.mjs tests/uctan-uca/web.mjs > "$K/web.txt" 2>&1 & WEB=$!
for _ in $(seq 1 60); do [ -s "$K/hazir.txt" ] && break; sleep 1; done
# Uygulama açılınca test kendisi koşar (integration_test) ve sonucu günlüğe yazar. `flutter test -d` simülatöre bağlanırken 40 dakika asılı kaldı (koşu 51806527642); bu yüzden Android'deki gibi doğrudan açılır.
P=$(/usr/libexec/PlistBuddy -c 'Print CFBundleIdentifier' mobile/build/ios/iphonesimulator/Runner.app/Info.plist)
xcrun simctl install "$U" mobile/build/ios/iphonesimulator/Runner.app || { echo "KURULAMADI" | tee "$K/ozet.md"; kill $WEB; exit 1; }
xcrun simctl spawn "$U" log stream --level debug --style compact --predicate 'process == "Runner" AND (eventMessage CONTAINS "AKE_UCTAN" OR eventMessage CONTAINS "flutter:")' > "$K/mobil.txt" 2>&1 & LP=$!
sleep 3; xcrun simctl launch "$U" "$P"
M=1; ONCE=x; DUR=0; for i in $(seq 1 540); do
  grep -q "AKE_UCTAN|TAMAM" "$K/mobil.txt" && { M=0; break; }; grep -q "AKE_UCTAN|KALDI" "$K/mobil.txt" && break
  N=$(grep -c "AKE_UCTAN" "$K/mobil.txt"); [ "$N" = "$ONCE" ] && DUR=$((DUR + 1)) || { ONCE=$N; DUR=0; }
  [ $DUR -ge 96 ] && { echo "8 dakikadır ilerleme yok" | tee "$K/not.txt"; break; }
  sleep 5
done
sleep 3; kill $LP 2>/dev/null
xcrun simctl io "$U" screenshot "$K/mobil-son.png" >/dev/null 2>&1
[ $M = 0 ] || (sleep 45; kill $WEB 2>/dev/null) &
wait $WEB; W=$?
echo "koşu $T/${AKE_TEKRAR:-1}: uygulama $M, site $W (0 = geçti)" | tee -a "$K/tekrar.txt"; [ $M = 0 ] && [ $W = 0 ] || break
done
{ echo "### Uçtan uca: site + uygulama (iPhone SİMÜLATÖRÜ, yalıtılmış gerçek sunucu kodu)"; echo "uygulama: $([ $M = 0 ] && echo GEÇTİ || echo KALDI) · site: $([ $W = 0 ] && echo GEÇTİ || echo KALDI) · commit ${AKE_COMMIT:-yerel}"; echo '```'; grep -E "GEÇTİ|KALDI|YAPILMADI|geçti," "$K/web.txt"; grep -aoE "AKE_UCTAN\|.*" "$K/mobil.txt"; echo '```'; } | tee "$K/ozet.md" >> "${GITHUB_STEP_SUMMARY:-/dev/null}"; cat "$K/ozet.md"
xcrun simctl shutdown "$U"; [ $M = 0 ] && [ $W = 0 ]
