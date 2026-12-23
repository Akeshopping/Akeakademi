// AKE Akademi · kanıt dalları arşiv aracı: sınıflandır, YEREL arşiv dalı kur, denetle, geri yükleme komutunu yaz.
// GÜVENLİK: bu araç GitHub'a hiçbir şey göndermez ve hiçbir dalı silmez; push ve silme komutu içermez. "geri-yukle" yalnız çalıştırılacak komutu yazdırır.
// Yöntem: arşiv dalındaki her commit, 50 kanıt commit'ini ebeveyn gösterir. Dosya kopyalanmaz; commit'ler (ve .../blob/<commit>/... bağlantıları) tek daldan erişilir kalır.
//
//   node fabrika/kanit-arsivi.mjs liste    <dallar.txt> <metin...>            dallar.txt: `git ls-remote origin 'refs/heads/kanit/*'` çıktısı; metin: PR, yorum ve belge dökümleri
//   node fabrika/kanit-arsivi.mjs kur      <depo> <liste.tsv> <yerel-dal>       listedeki "arsiv" satırlarıyla yerel arşiv dalını kurar
//   node fabrika/kanit-arsivi.mjs denetle  <depo> <liste.tsv> <yerel-dal> <metin...>  her commit erişilir mi, eski bağlantılar dallar kaldırıldıktan sonra da açılır mı
//   node fabrika/kanit-arsivi.mjs geri-yukle <liste.tsv> <dal>                 dalı geri getiren komutu yazar
import { execFileSync } from "node:child_process"; import { readFileSync } from "node:fs"; import { pathToFileURL } from "node:url";
const SHA = /^[0-9a-f]{40}$/, git = (d, a, o = {}) => execFileSync("git", ["-C", d, ...a], { encoding: "utf8", maxBuffer: 1 << 30, stdio: ["pipe", "pipe", "pipe"], ...o }).trim();
const dene = f => { try { return f(); } catch (e) { return null; } };
export const dalOku = m => m.split("\n").map(l => l.trim().split(/\s+/)).filter(x => SHA.test(x[0])).map(([sha, r]) => ({ sha, dal: r.replace(/^refs\/heads\//, "") }));

/* Metindeki kanıt bağlantıları. Yazım ayrıştırılır: %2F, sondaki noktalama, blob | tree | raw | commits | raw.githubusercontent. */
const coz = s => { try { return decodeURIComponent(s); } catch (e) { return s; } };
export function baglantilar(metin) {
  const out = [], M = String(metin);
  for (const m of M.matchAll(/(?:github\.com\/[\w.-]+\/[\w.-]+\/(blob|tree|raw|commits?)|raw\.githubusercontent\.com\/[\w.-]+\/[\w.-]+)\/([^\s"'<>`|\\]+)/g)) {
    const y = coz(m[2].replace(/[#?].*$/, "")).replace(/^refs\/heads\//, "").replace(/[).,;:!*\]]+$/, "");
    if (/^kanit\//.test(y) || SHA.test(y.split("/")[0])) out.push({ tur: m[1] || "raw", yol: y });
  }
  return out;
}
/* Bir dal ne zaman dal olarak KALIR: adı herhangi bir metinde geçiyorsa, adındaki koşu numarası metinde geçiyorsa ya da adındaki commit bir PR'ın son commit'iyse.
   Kuşkuda KALIR: adı başka bir adın başlangıcıysa ikisi de kalır. */
export function siniflandir(dallar, metinler, sonCommitler = []) {
  const M = metinler.join("\n"), D = coz(M.replace(/%(?![0-9a-fA-F]{2})/g, "%25")), sayi = new Set(D.match(/\d{9,}/g) || []), son = new Set(sonCommitler.map(s => s.slice(0, 7)));
  return dallar.map(({ dal, sha }) => {
    const kosu = (dal.match(/\d{9,}/g) || []).find(x => sayi.has(x)), kisa = (dal.match(/[0-9a-f]{7,40}/g) || []).find(x => son.has(x.slice(0, 7)));
    const neden = D.includes(dal) ? "bağlantısı var" : D.includes(sha) || D.includes(sha.slice(0, 7)) ? "commit'i geçiyor" : kosu ? "koşu numarası geçiyor" : kisa ? "PR son commit'i" : "";
    return { dal, sha, grup: neden ? "kalir" : "arsiv", neden };
  });
}
export const tsvYaz = L => ["dal\tcommit\tgrup\tneden", ...L.map(x => [x.dal, x.sha, x.grup, x.neden].join("\t"))].join("\n") + "\n";
export const tsvOku = m => { const [b, ...s] = m.trimEnd().split("\n").map(l => l.split("\t")), i = a => b.indexOf(a); return s.map(x => ({ dal: x[i("dal")], sha: x[i("commit")], grup: /^ar[sş]iv/.test(x[i("grup")]) ? "arsiv" : "kalir", neden: x[i("neden")] || "" })); };

/* YEREL arşiv dalı. Commit'ler depoda yoksa ya da liste bozuksa hiçbir şey yazılmaz. */
export function kur(depo, liste, ref, { boy = 50 } = {}) {
  if (!/^arsiv\/[\w./-]+$/.test(ref)) throw new Error("arşiv dalının adı arsiv/ ile başlamalı");
  if (dene(() => git(depo, ["rev-parse", "--verify", "-q", "refs/heads/" + ref]))) throw new Error(ref + " zaten var; üstüne yazılmaz");
  const A = liste.filter(x => x.grup === "arsiv"), S = [...new Set(A.map(x => x.sha))]; if (!S.length) throw new Error("arşivlenecek dal yok");
  for (const x of A) if (!SHA.test(x.sha) || !x.dal.startsWith("kanit/")) throw new Error("geçersiz satır: " + x.dal);
  const yok = S.filter(s => dene(() => git(depo, ["cat-file", "-t", s])) !== "commit"); if (yok.length) throw new Error("depoda olmayan commit: " + yok.slice(0, 3).join(", ") + (yok.length > 3 ? ` (+${yok.length - 3})` : ""));
  const kayit = execFileSync("git", ["-C", depo, "hash-object", "-w", "--stdin"], { input: tsvYaz(A), encoding: "utf8" }).trim();
  const agac = execFileSync("git", ["-C", depo, "mktree"], { input: `100644 blob ${kayit}\tkanit-dallari.tsv\n`, encoding: "utf8" }).trim();
  let son = null; const env = { ...process.env, GIT_AUTHOR_NAME: "AKE kanıt arşivi", GIT_AUTHOR_EMAIL: "arsiv@akeakademi.invalid", GIT_COMMITTER_NAME: "AKE kanıt arşivi", GIT_COMMITTER_EMAIL: "arsiv@akeakademi.invalid" };
  for (let i = 0; i < S.length; i += boy) son = git(depo, ["commit-tree", agac, ...[son, ...S.slice(i, i + boy)].filter(Boolean).flatMap(s => ["-p", s]), "-m", `Kanıt arşivi: ${i + 1}-${Math.min(i + boy, S.length)} / ${S.length}`], { env });
  git(depo, ["update-ref", "refs/heads/" + ref, son, "0".repeat(40)]); return { ref, son, commit: S.length };
}
/* Arşiv daldan her commit'e ulaşılıyor mu; metinlerdeki eski bağlantılar, arşiv grubundaki dallar kaldırılmış olsa da açılır mı */
export function denetle(depo, liste, ref, metinler = []) {
  const eris = new Set(git(depo, ["rev-list", "refs/heads/" + ref]).split("\n")), A = liste.filter(x => x.grup === "arsiv"), K = liste.filter(x => x.grup !== "arsiv");
  const eksik = A.filter(x => !eris.has(x.sha)).map(x => x.dal), kalan = new Set(K.map(x => x.sha)), kirik = [], gorulen = new Set(); let baglanti = 0;
  const M = metinler.join("\n"), D = coz(M.replace(/%(?![0-9a-fA-F]{2})/g, "%25"));
  for (const x of A) if (D.includes(x.dal)) kirik.push({ yol: x.dal, neden: "bağlantısı olan dal arşiv grubunda" });
  for (const b of metinler.flatMap(baglantilar)) {
    if (gorulen.has(b.yol)) continue; gorulen.add(b.yol);
    let sha, yol; if (b.yol.startsWith("kanit/")) { const k = liste.filter(x => b.yol === x.dal || b.yol.startsWith(x.dal + "/")).sort((x, y) => y.dal.length - x.dal.length)[0]; if (!k) { kirik.push({ yol: b.yol, neden: "listede böyle dal yok", once: true }); continue; } if (k.grup === "arsiv") continue; sha = k.sha; yol = b.yol.slice(k.dal.length + 1); }
    else { sha = b.yol.slice(0, 40); yol = b.yol.slice(41); const listede = liste.some(x => x.sha === sha); if (!listede) continue; if (!eris.has(sha) && !kalan.has(sha)) { kirik.push({ yol: b.yol, neden: "commit erişilemez" }); continue; } }
    baglanti++; if (/^commits?$/.test(b.tur)) yol = "";
    if (yol && dene(() => git(depo, ["ls-tree", sha, "--", yol.replace(/\/$/, "")])) === "") kirik.push({ yol: b.yol, neden: "dosya o commit'te yok", once: true });
  }
  return { commit: A.length, eksik, baglanti, kirik };   // once: arşivden bağımsız, bugün de açılmayan bağlantı
}
export function geriYukleKomutu(liste, dal) { const x = liste.find(y => y.dal === dal); if (!x) throw new Error("listede yok: " + dal); return `git push origin ${x.sha}:refs/heads/${x.dal}`; }

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const [k, ...a] = process.argv.slice(2), oku = f => readFileSync(f, "utf8");
  if (k === "liste" && a.length > 1) { const m = a.slice(1).map(oku), son = m.flatMap(x => x.match(/^SONCOMMIT [0-9a-f]{40}$/gm) || []).map(x => x.slice(10)); process.stdout.write(tsvYaz(siniflandir(dalOku(oku(a[0])), m, son))); }
  else if (k === "kur" && a.length === 3) console.log(kur(a[0], tsvOku(oku(a[1])), a[2]));
  else if (k === "denetle" && a.length > 3) { const r = denetle(a[0], tsvOku(oku(a[1])), a[2], a.slice(3).map(oku)); console.log(JSON.stringify(r, null, 1)); process.exit(r.eksik.length || r.kirik.some(x => !x.once) ? 1 : 0); }
  else if (k === "geri-yukle" && a.length === 2) console.log(geriYukleKomutu(tsvOku(oku(a[0])), a[1]));
  else { console.error("Kullanım dosyanın başında."); process.exit(2); }
}
