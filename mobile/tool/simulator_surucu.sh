#!/usr/bin/env bash
# iOS SİMÜLATÖRÜ sürücüsü: test uygulamasının yazdığı isteği (arka plan, sistem yazı boyutu, iPad döndürme) Mac'ten yapar ve yanıtlar. Gerçek cihazda KULLANILMAZ.
# Kullanım: simulator_surucu.sh <udid> <uygulama kimliği>   (testle birlikte arka planda çalışır, test bitince durdurulur)
set -u; U=$1; P=$2; G=${3:-}; YON=0; SON=""; echo "sürücü başladı: $U $P"
# Simulator penceresi yalnız ilk döndürmede açılır: açıkken makineyi yorup Eşik Kapısı ölçümünü bozuyordu (koşu 51864250513: iPhone 85, iPad 51 kare; pencere kapalıyken 97 ve 95)
PENCERE=0; pencere() { [ $PENCERE = 1 ] || { open -a Simulator --args -CurrentDeviceUDID "$U" 2>/dev/null; sleep 8; PENCERE=1; }; }
cevir() { osascript -e 'tell application "Simulator" to activate' -e 'delay 1' -e "tell application \"System Events\" to key code $1 using command down" 2>&1; }
T=""
while sleep 1; do
  if [ ! -e "$T/ake_sim_hazir" ]; then   # bulunan klasör saklanır: her saniye simctl çağırmak makineyi yorup açılış ölçümünü bozuyordu (koşu 51871393004)
  # Klasörü önce simctl söyler; bulamazsa uygulamanın günlüğe yazdığı yol kullanılır (koşu 51832111557: sürücü hiç bağlanmadı, nedeni günlükte yoktu).
  T="$(xcrun simctl get_app_container "$U" "$P" data 2>&1)"; [ -d "$T/tmp" ] && T=$T/tmp || { [ "$T" = "$SON" ] || { echo "$(date -u +%T) simctl: $T" | cut -c1-300; SON=$T; }; T=$(grep -aoE "AKE_ORTAM\\|tmp=[^|]*" "$G" 2>/dev/null | tail -1 | cut -d= -f2-); }
  [ -d "$T" ] || { T=""; continue; }
  [ -e "$T/ake_sim_hazir" ] || { : > "$T/ake_sim_hazir" && echo "$(date -u +%T) hazır: $T"; }
  fi
  for f in "$T"/ake_simiste_*; do
    [ -e "$f" ] || continue
    no=${f##*ake_simiste_}; k=$(cat "$f"); mv "$f" "$T/ake_simbitti_$no"; y=tamam
    case "$k" in
      arka\|*) xcrun simctl launch "$U" com.apple.Preferences >/dev/null 2>&1 || y="YAPILMADI başka uygulama açılamadı"; sleep "${k#*|}"; xcrun simctl launch "$U" "$P" >/dev/null 2>&1 || y="YAPILMADI uygulama öne alınamadı";;
      yazi\|1.0) xcrun simctl ui "$U" content_size large || y="YAPILMADI yazı boyutu";;
      yazi\|*) xcrun simctl ui "$U" content_size accessibility-extra-extra-extra-large || y="YAPILMADI yazı boyutu";;
      yon\|*) n=${k#*|}; if [ "$n" != "$YON" ]; then pencere; h=$(cevir "$([ "$n" = 1 ] && echo 123 || echo 124)") && YON=$n || y="YAPILMADI simülatör penceresi döndürülemedi: $(echo "$h" | tr '\n' ' ' | cut -c1-160)"; fi;;
      *) y="YAPILMADI bilinmeyen iş $k";;
    esac
    echo "$(date -u +%T) $k → $y"; printf '%s' "$y" > "$T/ake_yanit_tmp_$no"; mv "$T/ake_yanit_tmp_$no" "$T/ake_yanit_$no"
  done
done
