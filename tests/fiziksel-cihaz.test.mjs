// Fiziksel cihaz hattının güvenceleri: anahtarsız kimlik, tek sıra, atlanmama, emülatörden ayrılık + Python birim testleri (kota, faturalandırma, kanıt).
import test from "node:test"; import assert from "node:assert/strict"; import fs from "node:fs"; import { spawnSync } from "node:child_process";
const oku = y => fs.readFileSync(new URL("../" + y, import.meta.url), "utf8"), fiz = oku(".github/workflows/fiziksel-cihaz.yml"), lab = oku(".github/workflows/cihaz-lab.yml"), kur = oku("mobile/tool/fiziksel/firebase_kur.sh"), kimlik = oku("mobile/tool/fiziksel/kimlik.sh");
const is = (y, ad) => { const i = y.indexOf(`\n  ${ad}:\n`); assert.ok(i > 0, ad); const s = y.slice(i + 1), j = s.slice(5).search(/\n  [a-z-]+:\n/); return j < 0 ? s : s.slice(0, j + 5); };
test("kota, faturalandırma, kanıt ve sağlayıcı birim testleri", () => { const r = spawnSync("python3", ["-m", "unittest", "discover", "-s", "mobile/tool/fiziksel"], { cwd: new URL("..", import.meta.url), encoding: "utf8" }); assert.equal(r.status, 0, r.stderr); assert.match(r.stderr, /Ran (2[4-9]|[3-9]\d) tests/); });
test("kalıcı anahtar ve gizli bilgi yok; kimliği yalnız koşu işi alabilir", () => {
  for (const m of [fiz, lab, kimlik, kur]) { assert.doesNotMatch(m, /secrets\.|credentials_json|service-accounts keys create|FIREBASE_ANAHTAR/); }
  assert.equal(fiz.match(/id-token: write/g).length, 2); assert.match(is(fiz, "prova"), /id-token: write/); assert.doesNotMatch(is(fiz, "prova"), /kos\.py kos|contents: write/); assert.match(is(fiz, "kos"), /id-token: write/); assert.doesNotMatch(lab, /id-token/); assert.doesNotMatch(is(fiz, "kos"), /uses: (?!actions\/)/);
});
test("Google koşulu: depo numarası, bu dosya, PR #104 ya da main, GitHub'ın makinesi", () => { for (const x of ["assertion.repository_id == '$DEPO_NO'", "DEPO_NO=1443551907", "assertion.repository_owner_id == '$SAHIP_NO'", "assertion.actor_id == '$SAHIP_NO'", "runner_environment == 'github-hosted'", "$AKIS@refs/pull/104/merge", "$AKIS@refs/heads/main", "workflows/fiziksel-cihaz.yml"]) assert.ok(kur.includes(x), x); assert.doesNotMatch(kur, /allAuthenticatedUsers|allUsers|repository_id\/\*/); });
test("bütün fiziksel koşular tek sırada; başka etikete bağlı değil; çatal PR giremez", () => {
  const k = is(fiz, "kos"); assert.match(k, /concurrency: \{ group: fiziksel-kota, cancel-in-progress: false \}/); assert.doesNotMatch(fiz, /strategy:|cihaz-testi'/);
  assert.equal((fiz.match(/label\.name == 'fiziksel-test' && github\.event\.pull_request\.head\.repo\.full_name == github\.repository/g) || []).length, 3); assert.match(k, /!cancelled\(\)/); assert.doesNotMatch(fiz, /pull_request_target/);
});
test("sağlayıcı bağlı değilken iş atlanmış ya da yeşil görünmez", () => { assert.doesNotMatch(fiz, /if: .*vars\./); const k = is(fiz, "kos"); assert.match(k, /- name: Koşular[^\n]*\n +run: python3 tool\/fiziksel\/kos\.py kos/); });
test("fiziksel sonuç yalnız fiziksel dosyadan yazılır; emülatör/simülatör betikleri FİZİKSEL demez", () => { for (const f of ["cihaz_android.sh", "cihaz_emulator.sh", "cihaz_ios.sh"]) assert.doesNotMatch(oku("mobile/tool/" + f), /AKE_ORTAM\|FIZIKSEL/); assert.doesNotMatch(lab, /gcloud|fiziksel\/kos/); });
