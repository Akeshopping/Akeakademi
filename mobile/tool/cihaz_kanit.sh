#!/usr/bin/env bash
# mobile/kanit-cihaz içeriğini benzersiz bir kanit/cihaz-* dalına yazar (yeni dal; hiçbir dal ezilmez, main'e dokunmaz).
set -e
test -d mobile/kanit-cihaz || { echo "kanıt yok"; exit 0; }
D="kanit/cihaz-${AD}-${AKE_COMMIT::7}-${GITHUB_RUN_ID}-d${GITHUB_RUN_ATTEMPT}"
T=$(mktemp -d); cp -r mobile/kanit-cihaz/. "$T"; find "$T" -name '*.mp4' -size +20M -delete; cd "$T"
git init -q -b "$D"; git config user.name "github-actions[bot]"; git config user.email "41898282+github-actions[bot]@users.noreply.github.com"
git add -A; git commit -q -m "Cihaz testi kanıtı ${AD} ${AKE_COMMIT::7} [skip ci]"
git push -q "https://x-access-token:${GH_TOKEN}@github.com/${GITHUB_REPOSITORY}.git" "HEAD:refs/heads/$D"; echo "kanıt: $D"
