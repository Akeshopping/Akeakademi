#!/usr/bin/env bash
# Tarayıcı regresyonlarının tamamı (gerçek Chromium + gerçek index.html + SENTETİK arka uç). Biri kalırsa çıkış kodu 1.
# Yerelde: CHROME_YOLU=/usr/bin/google-chrome bash tests/tarayici-calistir.sh   (CI'da Playwright'ın kendi Chromium'u kullanılır)
cd "$(dirname "$0")/.." || exit 2
DOSYALAR="hesap-fail-closed hesap-yerel-veri-ayrimi hesap-eski-surum-gecis hesap-depolama-hatasi hesap-cikis-kesinti hesap-acik-oturum-yukseltme hesap-ice-alma-hatasi hesap-guvenli-yukleme kota-yetki-regresyon kota-rezervasyon-bildirim web-cevap-kuyruk soru-bildirim-web sw-guncelleme-regresyon havuz-tekil mat-gosterim-web chip-cd-erisim banka-tutarli web-karantina-tarayici ais-web-tarayici ana-sayfa-durum-web soru-coz-web tasma-320-web plan-web gelisim-web giris-web banka-ara-web banka-ortak-arama-web web-yerel-hak-tarayici web-yerel-cihazlar-arasi"
# Parçalama (CI matrisi): `tarayici-calistir.sh <parça> <toplam>` yalnız sıra no % toplam == parça-1 olan dosyaları çalıştırır; `--liste [<parça> <toplam>]` yalnız dosya adlarını yazar.
# Parçasız çağrı = hepsi. Geçersiz parça bağımsız değişkeni çıkış 2 verir (sessizce hiçbir şey çalıştırıp "yeşil" demez).
LISTE=0; [ "$1" = "--liste" ] && { LISTE=1; shift; }
P=1; N=1
if [ $# -gt 0 ]; then
  P="$1"; N="$2"
  case "$P$N" in *[!0-9]*|"") echo "geçersiz parça: '$P' '$N'" >&2; exit 2;; esac
  if [ "$N" -lt 1 ] || [ "$P" -lt 1 ] || [ "$P" -gt "$N" ]; then echo "geçersiz parça: $P/$N" >&2; exit 2; fi
fi
SEC=""; i=0
for d in $DOSYALAR; do
  [ $((i % N)) -eq $((P - 1)) ] && SEC="$SEC $d"
  i=$((i + 1))
done
if [ "$LISTE" = 1 ]; then for d in $SEC; do echo "$d"; done; exit 0; fi
kalan=0
for d in $SEC; do
  echo "=== tests/$d.mjs"
  timeout 280 node "tests/$d.mjs" || { echo "!!! KALDI: $d"; kalan=1; }
done
exit $kalan
