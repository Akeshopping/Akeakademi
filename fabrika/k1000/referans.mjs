// K1000 · tekrar/kopya denetimi için referans korpusu kurar (yalnız OKUR; hiçbir kaynağı değiştirmez).
// Kaynaklar: (1) gömülü banka özeti fabrika/mevcut_ozet.json, (2) sorular/*.json statik banka,
// (3) PR #47 taslak soruları: git ref refs/remotes/origin/pr47 altındaki fabrika/cikti/*.json (git show ile okunur).
// Kullanım: node fabrika/k1000/referans.mjs   (önce: git fetch origin refs/pull/47/head:refs/remotes/origin/pr47)
import fs from "node:fs";
import path from "node:path";
import { execFileSync } from "node:child_process";
const KOK = path.resolve(path.dirname(new URL(import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, "$1")), "../..");
const out = [];
const ekle = (kaynak, q) => { if (q && typeof q.q === "string") out.push({ kaynak, id: q.id || null, s: q.s, t: q.t, p: q.p || "", q: q.q, o: Array.isArray(q.o) ? q.o : [] }); };
for (const q of JSON.parse(fs.readFileSync(path.join(KOK, "fabrika/mevcut_ozet.json"), "utf8"))) ekle("gomulu-ozet", q);
const liste = JSON.parse(fs.readFileSync(path.join(KOK, "sorular/liste.json"), "utf8"));
for (const f of liste) for (const q of JSON.parse(fs.readFileSync(path.join(KOK, "sorular", f), "utf8"))) ekle("statik:" + f, q);
let pr47 = 0;
try {
  const dosyalar = execFileSync("git", ["-C", KOK, "ls-tree", "-r", "--name-only", "refs/remotes/origin/pr47", "fabrika/cikti/"], { encoding: "utf8" }).split("\n").filter(f => f.endsWith(".json"));
  const gor = new Set();
  for (const f of dosyalar) {
    let j; try { j = JSON.parse(execFileSync("git", ["-C", KOK, "show", "refs/remotes/origin/pr47:" + f], { encoding: "utf8", maxBuffer: 64 << 20 })); } catch { continue; }
    const dizi = Array.isArray(j) ? j : Object.values(j).flat();
    for (const e of dizi) { const q = e && e.soru ? e.soru : e; if (!q || !q.q) continue; const k = (q.id || "") + "|" + q.q; if (gor.has(k)) continue; gor.add(k); ekle("pr47:" + path.basename(f), q); pr47++; }
  }
} catch (e) { console.error("UYARI: PR #47 ref okunamadı:", e.message.split("\n")[0]); }
fs.writeFileSync(path.join(KOK, "fabrika/k1000/_referans.json"), JSON.stringify(out));
const say = out.reduce((m, r) => (m[r.kaynak.split(":")[0]] = (m[r.kaynak.split(":")[0]] || 0) + 1, m), {});
console.log("referans:", out.length, JSON.stringify(say), "pr47 benzersiz:", pr47);
