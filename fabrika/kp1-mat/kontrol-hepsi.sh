#!/usr/bin/env bash
# kp1: tüm doğrulama komutlarını sırayla çalıştırır; her komutun çıkış kodunu ve günlüğünü kaydeder. Depo kökünden değil, her yerden çalışır.
set -u
KOK="$(cd "$(dirname "$0")/../.." && pwd)"; AD="$KOK/fabrika/kp1-mat"; G="$AD/test-gunlukleri"; mkdir -p "$G"; : > "$G/kontrol-sonuc.txt"
calistir() { local ad="$1"; shift; ( cd "$KOK" && "$@" ) > "$G/$ad.log" 2>&1; local k=$?; echo "$k  $ad  ::  $*" | tee -a "$G/kontrol-sonuc.txt"; }
calistir 01-yazim-taslak-uret            node fabrika/kp1-mat/taslak-uret.mjs
calistir 02-bagimsiz-dogrulama           python3 -I fabrika/kp1-mat/bagimsiz.py
calistir 03-benzerlik                    python3 -I fabrika/kp1-mat/benzerlik.py
calistir 04-soru-dosyasi-uret            node fabrika/kp1-mat/uret.mjs
calistir 05-fabrika-dogrula              node fabrika/dogrula.mjs fabrika/kp1-mat/cikti/kp1-mat-25.json
calistir 06-son-denetim                  python3 -I fabrika/kp1-mat/son-denetim.py
calistir 07-son-denetim-mutasyon         python3 -I fabrika/kp1-mat/son-denetim.py --mutasyon
calistir 08-rapor-uret                   node fabrika/kp1-mat/rapor-uret.mjs
calistir 08b-karar-uret                  node fabrika/kp1-mat/karar-uret.mjs
calistir 09-kor-denetim                  python3 -I fabrika/kp1-mat/kor-denetim.py
calistir 10-kor-denetim-mutasyon         python3 -I fabrika/kp1-mat/kor-denetim.py --mutasyon
