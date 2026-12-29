#!/usr/bin/env bash
# Önceki sürümün ağacını kurar (sürüm uyumu testi): uygulama ve sunucu kodu ONCEKI commit'indeki gibi kalır, yalnız karışık test senaryosunun dosyaları eklenir.
set -euo pipefail
KOK=$(cd "$(dirname "$0")/../.." && pwd); D=$1; ONCEKI=${ONCEKI:?önceki commit gerekli}; cd "$KOK"
[ -d "$D" ] && exit 0
git cat-file -e "$ONCEKI^{commit}" 2>/dev/null || git fetch -q --depth=1 --no-tags origin "$ONCEKI"
git worktree add -q --detach "$D" "$ONCEKI"
cp tests/uctan-uca/karisik.mjs tests/uctan-uca/sunucu.mjs "$D/tests/uctan-uca/"; cp tests/yardim/soru-v2.mjs "$D/tests/yardim/"; cp mobile/integration_test/karisik_uctan_uca_test.dart "$D/mobile/integration_test/"
[ -d node_modules ] && ln -s "$KOK/node_modules" "$D/node_modules"
git -C "$D" status --short; echo "önceki ağaç: $ONCEKI"
