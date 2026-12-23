// Kanıt arşivi: geri yükleme ve eski bağlantıların korunması. Her şey geçici, SENTETİK yerel depolarda olur; GitHub'a bağlanılmaz, gerçek dala dokunulmaz.
import test from "node:test"; import assert from "node:assert/strict"; import { execFileSync } from "node:child_process"; import { mkdtempSync, writeFileSync, mkdirSync, rmSync, readFileSync } from "node:fs"; import { tmpdir } from "node:os"; import path from "node:path";
import { baglantilar, siniflandir, dalOku, tsvYaz, tsvOku, kur, denetle, geriYukleKomutu } from "../fabrika/kanit-arsivi.mjs";
const KOK = mkdtempSync(path.join(tmpdir(), "kanit-")); test.after(() => rmSync(KOK, { recursive: true, force: true }));
const E = { ...process.env, GIT_AUTHOR_NAME: "t", GIT_AUTHOR_EMAIL: "t@t", GIT_COMMITTER_NAME: "t", GIT_COMMITTER_EMAIL: "t@t", GIT_CONFIG_GLOBAL: "/dev/null", GIT_CONFIG_SYSTEM: "/dev/null" };
const git = (d, ...a) => execFileSync("git", ["-C", d, ...a], { encoding: "utf8", env: E, stdio: ["ignore", "pipe", "pipe"] }).trim(), hata = f => { try { f(); return false; } catch (e) { return true; } };
const G = "https://github.com/Akeshopping/Akeakademi/";
/* 130 yetim kanıt dalı (CI'ın bıraktığı gibi tek commit, ebeveynsiz) + main */
const UZAK = path.join(KOK, "uzak.git"), IS = path.join(KOK, "is"); execFileSync("git", ["init", "-q", "--bare", "-b", "main", UZAK], { env: E }); execFileSync("git", ["init", "-q", "-b", "main", IS], { env: E }); git(IS, "remote", "add", "origin", UZAK);
writeFileSync(path.join(IS, "a.txt"), "main"); git(IS, "add", "-A"); git(IS, "commit", "-qm", "main"); git(IS, "push", "-q", "origin", "main");
for (let i = 0; i < 130; i++) {
  git(IS, "checkout", "-q", "--orphan", "g" + i); git(IS, "rm", "-rqf", "--cached", "."); execFileSync("git", ["-C", IS, "clean", "-fdxq"], { env: E });
  mkdirSync(path.join(IS, "ekranlar"), { recursive: true }); writeFileSync(path.join(IS, "ekranlar", "açık ekran.png"), Buffer.from([137, 80, i, 0, 255])); writeFileSync(path.join(IS, "ortak.txt"), "aynı dosya"); writeFileSync(path.join(IS, "kosu.log"), "koşu " + i + (i % 7 ? "" : " BAŞARISIZ"));
  git(IS, "add", "-A"); git(IS, "commit", "-qm", "kanıt " + i); git(IS, "push", "-q", "origin", `HEAD:refs/heads/kanit/gorsel-${(0xabc0000 + i).toString(16)}-${50000000000 + i}-d1`);
}
const DALLAR = dalOku(git(UZAK, "for-each-ref", "--format=%(objectname) %(refname)", "refs/heads/kanit/")), dal = i => DALLAR.find(x => x.dal.includes("-" + (50000000000 + i) + "-"));
const METIN = [
  `PR: [ekran](${G}blob/${dal(3).dal}/ekranlar/a%C3%A7%C4%B1k%20ekran.png). Klasör: ${G}tree/${encodeURIComponent(dal(4).dal)}/ekranlar`,
  `Belge: koşu 50000000005 başarısız oldu. Ham: https://raw.githubusercontent.com/Akeshopping/Akeakademi/${dal(6).dal}/kosu.log`,
  `Commit bağlantısı: ${G}blob/${dal(7).sha}/kosu.log`, `SONCOMMIT ${"abc0008"}${"0".repeat(33)}`];
const LISTE = siniflandir(DALLAR, METIN, ["abc0008" + "0".repeat(33)]), kopya = ad => { const y = path.join(KOK, ad); execFileSync("git", ["clone", "-q", "--mirror", UZAK, y], { env: E }); return y; };
const agac = (d, r) => git(d, "ls-tree", "-r", "--full-tree", r), dallariKaldir = (d, L) => { for (const x of L) git(d, "update-ref", "-d", "refs/heads/" + x.dal); git(d, "reflog", "expire", "--expire=now", "--all"); git(d, "gc", "-q", "--prune=now"); };

test("1) sınıflandırma: bağlantısı, commit'i, koşu numarası geçen ya da PR'ın son commit'ine ait dal KALIR; öbürleri arşivlenebilir", () => {
  const k = LISTE.filter(x => x.grup === "kalir").map(x => [x.dal, x.neden]); assert.deepEqual(k.map(x => x[0]).sort(), [3, 4, 5, 6, 7, 8].map(i => dal(i).dal).sort()); assert.equal(LISTE.length, 130);
  assert.deepEqual([3, 5, 7, 8].map(i => k.find(x => x[0] === dal(i).dal)[1]), ["bağlantısı var", "koşu numarası geçiyor", "commit'i geçiyor", "PR son commit'i"]); assert.deepEqual(tsvOku(tsvYaz(LISTE)), LISTE);
});
test("2) arşiv kurulur, dallar kaldırılıp çöp toplansa da 124 commit'in dosyaları bire bir durur; taze kopyada yalnız arşiv dalından geri yüklenir", () => {
  const d = kopya("arsivli.git"), once = new Map(DALLAR.map(x => [x.dal, agac(d, x.sha)])), A = LISTE.filter(x => x.grup === "arsiv");
  const r = kur(d, LISTE, "arsiv/kanit"); assert.equal(r.commit, 124); assert.deepEqual(denetle(d, LISTE, "arsiv/kanit", METIN), { commit: 124, eksik: [], baglanti: 4, kirik: [] });
  dallariKaldir(d, A); assert.equal(git(d, "for-each-ref", "refs/heads/kanit/").split("\n").length, 6);
  const t = path.join(KOK, "taze"); execFileSync("git", ["clone", "-q", "--bare", "--single-branch", "-b", "arsiv/kanit", d, t], { env: E });
  const L = tsvOku(git(t, "show", "arsiv/kanit:kanit-dallari.tsv")); assert.equal(L.length, 124, "geri yükleme listesi arşivin içinde");
  for (const x of L) { const [, , , ref] = geriYukleKomutu(L, x.dal).split(" "), [sha, hedef] = ref.split(":"); git(t, "push", "-q", d, `${sha}:${hedef}`); }
  assert.equal(git(d, "for-each-ref", "refs/heads/kanit/").split("\n").length, 130); for (const x of DALLAR) { assert.equal(git(d, "rev-parse", "refs/heads/" + x.dal), x.sha); assert.equal(agac(d, "refs/heads/" + x.dal), once.get(x.dal)); }
  git(d, "fsck", "--full", "--strict");
});
test("3) karşı kanıt: arşiv kurulmadan dallar kaldırılırsa commit'ler gerçekten kaybolur (testin anlamı var)", () => {
  const d = kopya("arsivsiz.git"), A = LISTE.filter(x => x.grup === "arsiv"); dallariKaldir(d, A); assert.ok(A.every(x => hata(() => git(d, "cat-file", "-e", x.sha))));
});
test("4) eski bağlantılar: dal ve commit adresleri arşivden sonra açılır; bağlantılı dal arşive konursa denetim durur", () => {
  const d = kopya("bag.git"); kur(d, LISTE, "arsiv/kanit"); dallariKaldir(d, LISTE.filter(x => x.grup === "arsiv")); assert.deepEqual(denetle(d, LISTE, "arsiv/kanit", METIN).kirik, []);
  const eskiSha = dal(50).sha; assert.equal(denetle(d, LISTE, "arsiv/kanit", [`${G}blob/${eskiSha}/ekranlar/a%C3%A7%C4%B1k%20ekran.png`]).baglanti, 1); assert.equal(git(d, "show", eskiSha + ":kosu.log"), "koşu 50");
  const bozuk = LISTE.map(x => x.dal === dal(3).dal ? { ...x, grup: "arsiv" } : x); assert.ok(denetle(d, bozuk, "arsiv/kanit", METIN).kirik.some(x => x.yol === dal(3).dal && !x.once));
  assert.deepEqual(denetle(d, bozuk, "arsiv/kanit", METIN).eksik, [dal(3).dal]);
  assert.equal(denetle(d, LISTE, "arsiv/kanit", [`${G}blob/${dal(3).dal}/yok.png`]).kirik[0].neden, "dosya o commit'te yok");
});
test("5) hatalı durumda hiçbir şey yazılmaz: eksik commit, var olan arşiv, yanlış ad, kanıt olmayan dal", () => {
  const d = kopya("hata.git"), a = dal(20); assert.throws(() => kur(d, [{ ...a, sha: "1".repeat(40), grup: "arsiv" }], "arsiv/kanit"), /olmayan commit/); assert.throws(() => kur(d, LISTE, "main"), /arsiv\//);
  assert.throws(() => kur(d, [{ dal: "main", sha: git(d, "rev-parse", "main"), grup: "arsiv" }], "arsiv/kanit"), /geçersiz satır/); assert.equal(git(d, "for-each-ref", "refs/heads/arsiv/"), "");
  const r = kur(d, LISTE, "arsiv/kanit"); assert.throws(() => kur(d, LISTE.slice(0, 20), "arsiv/kanit"), /zaten var/); assert.equal(git(d, "rev-parse", "arsiv/kanit"), r.son); assert.throws(() => geriYukleKomutu(LISTE, "kanit/yok"), /listede yok/);
});
test("6) bağlantı ayrıştırma: %2F, sorgu ve noktalama; bozuk % dizisi hata vermez", () => {
  assert.deepEqual(baglantilar(`(${G}tree/kanit%2Fa-1), ${G}blob/kanit/b/x.png?raw=1#L3. ${G}blob/main/a ${G}blob/kanit/c/%zz`).map(x => x.yol), ["kanit/a-1", "kanit/b/x.png", "kanit/c/%zz"]);
});
test("7) araç GitHub'a yazan ya da dal silen komut çalıştırmaz", () => {
  const s = readFileSync(new URL("../fabrika/kanit-arsivi.mjs", import.meta.url), "utf8").replace(/^\/\/.*$/gm, ""), k = [...s.matchAll(/(?:git\([^[]*\[|execFileSync\("git", \["-C", depo, )"([a-z-]+)"/g)].map(m => m[1]);
  assert.ok(k.length >= 7); assert.deepEqual([...new Set(k)].filter(x => !["rev-parse", "cat-file", "hash-object", "mktree", "commit-tree", "update-ref", "rev-list", "ls-tree"].includes(x)), []); assert.ok(!/"-d"|--delete|--force/.test(s));
});
