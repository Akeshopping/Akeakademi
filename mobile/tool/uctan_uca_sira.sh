#!/usr/bin/env bash
# Uçtan uca koşuların sırası (her biri temiz sunucu ve temiz uygulamayla). Biri düşerse öbürleri yine koşar, sonuç kalır.
#   PLATFORM=android|ios   UYUM=1: sürüm uyumu da koşar (önceki uygulama + bu sunucu, bu uygulama + önceki sunucu)
#   YALNIZ=gecis: yalnız yayın sırası provası
#   ONCEKI: karşılaştırılan önceki commit; onun ağacına yalnız test dosyaları konur, uygulama ve sunucu kodu değişmez.
set -uo pipefail
cd "$(dirname "$0")/../.."; KOK=$PWD; H=0; PLATFORM=${PLATFORM:-android}
kos() { echo "== $1"; if [ "$PLATFORM" = ios ]; then env AD="$1" "${@:2}" bash mobile/tool/uctan_uca_ios.sh; else env AD="$1" "${@:2}" bash mobile/tool/uctan_uca.sh; fi || { H=1; echo "== $1 KALDI"; }; }
S=; [ "$PLATFORM" = ios ] && S=-ios
# Yayın sırası provası, tek veritabanı: eski uygulama + eski sunucu → sunucu güncellenir (uygulama açıkken) → yeni uygulama üstüne kurulur.
gecis() {
  export VT="$KOK/../gecis.db"; rm -f "$VT" "$VT.json"
  kos gecis-1-eski-uygulama$S SENARYO=karisik KIP=gecis-1 APK=mobile/cihaz-apk/onceki-karisik.apk UYG_KOK="$KOK/../onceki" ONCE_SUNUCU="$KOK/../onceki" "$@"
  kos gecis-2-yeni-uygulama$S SENARYO=karisik KIP=gecis-2 APK=mobile/cihaz-apk/karisik.apk TEMIZ=0 "$@"
  unset VT
}
onceki() { bash mobile/tool/onceki_agac.sh "$KOK/../onceki" && { [ "$PLATFORM" = android ] || (cd "$KOK/../onceki/mobile" && ./kur.sh > /dev/null); }; }
if [ "${YALNIZ:-}" = gecis ]; then onceki || exit 1; gecis; exit $H; fi
kos uctan-uca$S APK=mobile/cihaz-apk/app-debug.apk
kos karisik$S SENARYO=karisik APK=mobile/cihaz-apk/karisik.apk
if [ "${UYUM:-}" = 1 ]; then
  onceki || exit 1
  kos karisik-eski-sunucu$S SENARYO=karisik KIP=eski-sunucu APK=mobile/cihaz-apk/karisik.apk SUNUCU_KOK="$KOK/../onceki" HAZIR_APP=1
  kos karisik-eski-uygulama$S SENARYO=karisik KIP=eski-uygulama APK=mobile/cihaz-apk/onceki-karisik.apk UYG_KOK="$KOK/../onceki"
  gecis HAZIR_APP=1
  kos uctan-uca-eski-uygulama$S APK=mobile/cihaz-apk/onceki.apk UYG_KOK="$KOK/../onceki"
fi
exit $H
