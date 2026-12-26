#!/usr/bin/env bash
# GitHub OIDC → Google (Workload Identity Federation). Anahtar dosyası ve gizli bilgi YOKTUR: GitHub'ın bu işe verdiği kısa ömürlü kimlik, Google'da yalnız firebase_kur.sh'deki koşula uyan işe kabul edilir.
# Google'ın belgelediği gcloud komutları kullanılır; üçüncü taraf eylem yoktur.
set -euo pipefail
cd "$(dirname "$0")/../.."
al() { python3 -c "import json,re,sys; v=json.load(open('cihaz_paketi/fiziksel.json'))[sys.argv[1]]; assert re.fullmatch(sys.argv[2], v), sys.argv[1]+' geçersiz'; print(v)" "$1" "$2"; }
SAG=$(al kimlik_saglayici 'projects/[0-9]+/locations/global/workloadIdentityPools/[a-z0-9-]+/providers/[a-z0-9-]+'); HES=$(al hizmet_hesabi '[a-z0-9-]+@[a-z0-9-]+\.iam\.gserviceaccount\.com'); PRO=$(al proje '[a-z0-9-]+')
: "${ACTIONS_ID_TOKEN_REQUEST_URL:?bu iş GitHub kimliği alamıyor (id-token: write yok ya da çatal PR)}"
D="$RUNNER_TEMP/google-kimlik.json"; umask 077
gcloud iam workload-identity-pools create-cred-config "$SAG" --service-account="$HES" --output-file="$D" --credential-source-type=json --credential-source-field-name=value \
  --credential-source-url="${ACTIONS_ID_TOKEN_REQUEST_URL}&audience=https://iam.googleapis.com/$SAG" --credential-source-headers="Authorization=Bearer ${ACTIONS_ID_TOKEN_REQUEST_TOKEN}"
gcloud auth login --cred-file="$D" --quiet; gcloud config set project "$PRO" --quiet
