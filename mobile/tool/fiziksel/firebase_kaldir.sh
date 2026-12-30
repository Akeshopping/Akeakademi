#!/usr/bin/env bash
# Testler bitince Test Lab yetkisini kaldırır. Google Cloud Shell'de proje sahibi çalıştırır:  bash firebase_kaldir.sh PROJE_KIMLIGI
# Sıra: GitHub girişi kapanır → Editor kaldırılır → hesap devre dışı kalır → sonuç denetlenir. Proje, test sonuçları ve GitHub'daki kanıtlar silinmez. Yeniden test gerekirse firebase_kur.sh tekrar çalıştırılır.
set -uo pipefail
export CLOUDSDK_CORE_DISABLE_PROMPTS=1
P="${1:?kullanım: bash firebase_kaldir.sh PROJE_KIMLIGI}"; HES="cihaz-testi@$P.iam.gserviceaccount.com"; S=0
gcloud iam service-accounts describe "$HES" --project "$P" >/dev/null || { echo "DURDU: bu projede cihaz-testi hesabı yok; hiçbir şey değiştirilmedi."; exit 1; }
read -rp "$P projesinde cihaz testi yetkisi kaldırılsın mı? (EVET yaz): " Y; [ "$Y" = "EVET" ] || { echo "Vazgeçildi."; exit 1; }
gcloud iam workload-identity-pools providers update-oidc akeakademi --project "$P" --location global --workload-identity-pool github --disabled >/dev/null
gcloud projects remove-iam-policy-binding "$P" --member "serviceAccount:$HES" --role roles/editor --all >/dev/null
gcloud iam service-accounts disable "$HES" --project "$P" >/dev/null
echo "Denetim:"
R=$(gcloud projects get-iam-policy "$P" --flatten='bindings[].members' --filter="bindings.members:serviceAccount:$HES" --format='value(bindings.role)') && [ -z "$R" ] && echo "  hesabın projede rolü yok" || { echo "  KALDI: rol duruyor ya da okunamadı: ${R:-?}"; S=1; }
[ "$(gcloud iam service-accounts describe "$HES" --project "$P" --format='value(disabled)')" = "True" ] && echo "  hesap devre dışı" || { echo "  KALDI: hesap açık"; S=1; }
[ "$(gcloud iam workload-identity-pools providers describe akeakademi --project "$P" --location global --workload-identity-pool github --format='value(disabled)')" = "True" ] && echo "  GitHub girişi kapalı" || { echo "  KALDI: GitHub girişi açık"; S=1; }
K=$(gcloud iam service-accounts keys list --iam-account "$HES" --project "$P" --managed-by user --format='value(name)') && [ -z "$K" ] && echo "  kalıcı anahtar yok" || { echo "  KALDI: kalıcı anahtar var ya da okunamadı"; S=1; }
F=$(gcloud billing projects describe "$P" --format='value(billingEnabled)'); [ "$F" = "False" ] && echo "  faturalandırma kapalı" || { echo "  KALDI: faturalandırma kapalı okunamadı"; S=1; }
[ $S = 0 ] && echo "TAMAM: yetki kaldırıldı." || echo "TAMAMLANMADI: yukarıdaki KALDI satırlarını Claude'a gönder."; exit $S
