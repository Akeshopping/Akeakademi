#!/usr/bin/env bash
# Firebase Test Lab bağlantısı (bir kez). Google Cloud Shell'de proje sahibi çalıştırır:  bash firebase_kur.sh PROJE_KIMLIGI
# Her zaman SABİT COMMIT adresinden indirilir ve sha256 özeti karşılaştırılır (docs/cihaz-testleri.md); dal adresi kullanılmaz.
# Anahtar (JSON) OLUŞTURMAZ, ödeme yöntemi ya da plan AÇMAZ. Çıktıdaki tek satır gizli değildir; mobile/cihaz_paketi/fiziksel.json dosyasına yazılır. Geri alma: firebase_kaldir.sh
set -Eeuo pipefail
export CLOUDSDK_CORE_DISABLE_PROMPTS=1          # gcloud hiçbir şeyi kendiliğinden onaylatamaz
P="${1:?kullanım: bash firebase_kur.sh PROJE_KIMLIGI}"; [[ "$P" =~ ^[a-z][a-z0-9-]{4,28}[a-z0-9]$ ]] || { echo "DURDU: proje kimliği geçersiz."; exit 1; }
HAVUZ=github; SAG=akeakademi; HES="cihaz-testi@$P.iam.gserviceaccount.com"; GUN=14
DEPO_NO=1443551907; SAHIP_NO=342397059                         # Akeshopping/Akeakademi (numara: ad değişse ya da başkası alsa bile başka depo giremez)
AKIS="Akeshopping/Akeakademi/.github/workflows/fiziksel-cihaz.yml"
trap 'echo; echo "DURDU: yukarıdaki adım başarısız. Google ödeme yöntemi ya da faturalandırma istiyorsa AÇMA; ekrandaki hatayı Claude'"'"'a gönder."' ERR
# Yalnız bu depo, yalnız bu iş akışı dosyası, yalnız PR #104 ya da main, yalnız elle/etiketle başlatma, yalnız depo sahibinin başlattığı koşu, yalnız GitHub'ın kendi makinesi
KOSUL="assertion.repository_id == '$DEPO_NO' && assertion.repository_owner_id == '$SAHIP_NO' && assertion.actor_id == '$SAHIP_NO' && assertion.runner_environment == 'github-hosted' && assertion.event_name in ['pull_request', 'workflow_dispatch'] && assertion.workflow_ref in ['$AKIS@refs/pull/104/merge', '$AKIS@refs/heads/main']"
kapali() {   # yalnız açıkça "False" ve boş hesap adı geçer
  local f="" i; for i in 1 2 3 4; do f=$(gcloud billing projects describe "$P" --format='csv[no-heading](billingEnabled,billingAccountName)') && break; f="okunamadı"; sleep "${BEKLE:-10}"; done   # yeni açılan hizmet birkaç saniye geç yanıt verebilir
  [ "$f" = "False," ] || { echo "DURDU: faturalandırmanın kapalı olduğu doğrulanamadı (okunan: '$f'). Hiçbir yetki verilmedi."; exit 1; }
}
echo "1/6 Proje denetimi"
IFS=, read -r NO ACILIS < <(gcloud projects describe "$P" --format='csv[no-heading](projectNumber,createTime)')
[[ "$NO" =~ ^[0-9]+$ ]] || { echo "DURDU: proje okunamadı."; exit 1; }
YAS=$(( ($(date +%s) - $(date -d "$ACILIS" +%s)) / 86400 )); [ "$YAS" -le 14 ] || { echo "DURDU: bu proje $YAS günlük. Yalnız YENİ ve BOŞ bir test projesi kullanılabilir."; exit 1; }
gcloud services enable cloudbilling.googleapis.com --project "$P"; kapali; echo "    yeni proje, faturalandırma kapalı"
cat <<A

Proje: $P
Test Lab'ın ücretsiz sonuç deposu, test başlatan hesapta "Editor" rolü istiyor. Editor YALNIZ bu boş test projesinde geçerlidir: siteye, veritabanına, öğrenci verisine ve öbür projelerine erişemez.
GitHub'ın bu hesabı kullanma izni $GUN gün sonra kendiliğinden biter.
A
read -rp "Bu projede cihaz-testi hesabına Editor rolü verilsin mi? (EVET yaz): " Y; [ "$Y" = "EVET" ] || { echo "Vazgeçildi, yetki verilmedi."; exit 1; }
echo "2/6 Google hizmetleri açılıyor"
gcloud services enable testing.googleapis.com toolresults.googleapis.com cloudresourcemanager.googleapis.com iam.googleapis.com iamcredentials.googleapis.com sts.googleapis.com --project "$P"
echo "3/6 GitHub kimlik bağlantısı (anahtarsız)"
gcloud iam workload-identity-pools describe $HAVUZ --project "$P" --location global >/dev/null 2>&1 || gcloud iam workload-identity-pools create $HAVUZ --project "$P" --location global --display-name "GitHub Actions"
E=(--project "$P" --location global --workload-identity-pool $HAVUZ --attribute-mapping "google.subject=assertion.sub,attribute.repository_id=assertion.repository_id" --attribute-condition "$KOSUL")
if gcloud iam workload-identity-pools providers describe $SAG --project "$P" --location global --workload-identity-pool $HAVUZ >/dev/null 2>&1; then gcloud iam workload-identity-pools providers update-oidc $SAG "${E[@]}"
else gcloud iam workload-identity-pools providers create-oidc $SAG --issuer-uri "https://token.actions.githubusercontent.com" "${E[@]}"; fi
echo "4/6 Test hesabı"
gcloud iam service-accounts describe "$HES" --project "$P" >/dev/null 2>&1 || { gcloud iam service-accounts create cihaz-testi --project "$P" --display-name "Cihaz testi"; sleep "${BEKLE:-15}"; }
gcloud iam service-accounts enable "$HES" --project "$P"
kapali                                                          # yetkiden hemen önce yeniden
echo "5/6 Yetki: Editor yalnız bu projede, GitHub izni $GUN gün"
gcloud projects add-iam-policy-binding "$P" --member "serviceAccount:$HES" --role roles/editor --condition None >/dev/null
UYE="principalSet://iam.googleapis.com/projects/$NO/locations/global/workloadIdentityPools/$HAVUZ/attribute.repository_id/$DEPO_NO"
gcloud iam service-accounts remove-iam-policy-binding "$HES" --project "$P" --role roles/iam.workloadIdentityUser --member "$UYE" --all >/dev/null 2>&1 || true   # yeniden kurulumda eski süre kalmasın
gcloud iam service-accounts add-iam-policy-binding "$HES" --project "$P" --role roles/iam.workloadIdentityUser --member "$UYE" --condition "expression=request.time < timestamp(\"$(date -u -d "+$GUN days" +%Y-%m-%dT%H:%M:%SZ)\"),title=cihaz-testi-suresi" >/dev/null
echo "6/6 Son denetim"
kapali; [ -z "$(gcloud iam service-accounts keys list --iam-account "$HES" --project "$P" --managed-by user --format='value(name)')" ] || { echo "DURDU: hesapta kalıcı anahtar var; silinmeli."; exit 1; }
trap - ERR
echo; echo "TAMAM. Faturalandırma kapalı, kalıcı anahtar yok. Şu satırı kopyalayıp Claude'a gönder (gizli bilgi içermez):"
echo "{ \"saglayici\": \"firebase\", \"proje\": \"$P\", \"kimlik_saglayici\": \"projects/$NO/locations/global/workloadIdentityPools/$HAVUZ/providers/$SAG\", \"hizmet_hesabi\": \"$HES\" }"
