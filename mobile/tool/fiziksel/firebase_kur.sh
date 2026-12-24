#!/usr/bin/env bash
# Firebase Test Lab bağlantısı (bir kez). Google Cloud Shell'de proje sahibi çalıştırır:  bash firebase_kur.sh PROJE_KIMLIGI
# Anahtar (JSON) OLUŞTURMAZ, ödeme yöntemi ya da plan AÇMAZ. Çıktıdaki tek satır gizli değildir; mobile/cihaz_paketi/fiziksel.json dosyasına yazılır.
set -euo pipefail
P="${1:?kullanım: bash firebase_kur.sh PROJE_KIMLIGI}"; HAVUZ=github; SAG=akeakademi; HES="cihaz-testi@$P.iam.gserviceaccount.com"
DEPO_NO=1443551907; SAHIP_NO=342397059                         # Akeshopping/Akeakademi (numara: ad değişse ya da başkası alsa bile başka depo giremez)
AKIS="Akeshopping/Akeakademi/.github/workflows/fiziksel-cihaz.yml"
# Yalnız bu depo, yalnız bu iş akışı dosyası, yalnız PR #104 ya da main, yalnız elle/etiketle başlatma, yalnız GitHub'ın kendi makinesi
KOSUL="assertion.repository_id == '$DEPO_NO' && assertion.repository_owner_id == '$SAHIP_NO' && assertion.runner_environment == 'github-hosted' && assertion.event_name in ['pull_request', 'workflow_dispatch'] && assertion.workflow_ref in ['$AKIS@refs/pull/104/merge', '$AKIS@refs/heads/main']"
F=$(gcloud billing projects describe "$P" --format='value(billingEnabled)') || { echo "DURDU: faturalandırma durumu okunamadı."; exit 1; }
[ "$F" = "False" ] || { echo "DURDU: bu projede faturalandırma kapalı değil. Ödeme yöntemi bağlı olmayan, yalnız bu test için açılmış AYRI bir proje kullan."; exit 1; }
cat <<A

Proje: $P (faturalandırma kapalı)
Test Lab'ın ücretsiz sonuç deposu, test başlatan hesapta "Editor" rolü istiyor (Google belgesi). Daha dar rol ancak kendi depo alanınla olur; o da ödeme yöntemi ister.
Editor YALNIZ bu boş test projesinde geçerlidir: siteye, veritabanına, öğrenci verisine ve öbür Google projelerine erişemez.
A
read -rp "Bu projede cihaz-testi hesabına Editor rolü verilsin mi? (EVET yaz): " Y; [ "$Y" = "EVET" ] || { echo "Vazgeçildi, hiçbir şey değiştirilmedi."; exit 1; }
gcloud services enable testing.googleapis.com toolresults.googleapis.com cloudbilling.googleapis.com cloudresourcemanager.googleapis.com iam.googleapis.com iamcredentials.googleapis.com sts.googleapis.com --project "$P"
gcloud iam workload-identity-pools describe $HAVUZ --project "$P" --location global >/dev/null 2>&1 || gcloud iam workload-identity-pools create $HAVUZ --project "$P" --location global --display-name "GitHub Actions"
E=(--project "$P" --location global --workload-identity-pool $HAVUZ --attribute-mapping "google.subject=assertion.sub,attribute.repository_id=assertion.repository_id" --attribute-condition "$KOSUL")
if gcloud iam workload-identity-pools providers describe $SAG --project "$P" --location global --workload-identity-pool $HAVUZ >/dev/null 2>&1; then gcloud iam workload-identity-pools providers update-oidc $SAG "${E[@]}"
else gcloud iam workload-identity-pools providers create-oidc $SAG --issuer-uri "https://token.actions.githubusercontent.com" "${E[@]}"; fi
gcloud iam service-accounts describe "$HES" --project "$P" >/dev/null 2>&1 || { gcloud iam service-accounts create cihaz-testi --project "$P" --display-name "Cihaz testi"; sleep 10; }
NO=$(gcloud projects describe "$P" --format='value(projectNumber)')
gcloud projects add-iam-policy-binding "$P" --member "serviceAccount:$HES" --role roles/editor --condition None >/dev/null
gcloud iam service-accounts add-iam-policy-binding "$HES" --project "$P" --role roles/iam.workloadIdentityUser --member "principalSet://iam.googleapis.com/projects/$NO/locations/global/workloadIdentityPools/$HAVUZ/attribute.repository_id/$DEPO_NO" >/dev/null
echo; echo "TAMAM. Şu satırı kopyala (gizli bilgi içermez):"
echo "{ \"saglayici\": \"firebase\", \"proje\": \"$P\", \"kimlik_saglayici\": \"projects/$NO/locations/global/workloadIdentityPools/$HAVUZ/providers/$SAG\", \"hizmet_hesabi\": \"$HES\" }"
