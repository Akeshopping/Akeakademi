// AKE Akademi · sayfa paketindeki 728 gömülü soruyu CEVAPSIZ üretir.
// Cevaplı kaynak çalışma ağacında tutulmaz: 2027-01'den önceki index.html'den (KAYNAK_COMMIT) git ile okunur. Doğru cevap ve çözüm sayfada bulunmaz, sunucudan gelir.
//   node fabrika/web-banka-uret.mjs            → index.html'i günceller
//   node fabrika/web-banka-uret.mjs --denetle  → index.html güncel ve cevapsız mı (değişiklik yapmaz; uyuşmazlıkta çıkış 1)
import fs from "node:fs"; import path from "node:path"; import vm from "node:vm"; import { execFileSync } from "node:child_process"; import { fileURLToPath } from "node:url";

const KOK = path.resolve(path.dirname(fileURLToPath(import.meta.url)), ".."), HTML = path.join(KOK, "index.html");
export const KAYNAK_COMMIT = "f390054bb3906aedc6faeb73b0e662fa2bfa3d0c";
export const BASLA = "/* WEB_BANKA_BASLA (fabrika/web-banka-uret.mjs üretir; elle düzenleme) */", BITIS = "/* WEB_BANKA_BITIS */";

/* Kaynak betik saf koddur: ağ, tarayıcı ve rastgelelik kullanmaz; her koşuda aynı sonucu verir. */
export function bankaCikar(commit = KAYNAK_COMMIT) {
  let html; try { html = execFileSync("git", ["-C", KOK, "show", commit + ":index.html"], { encoding: "utf8", maxBuffer: 1 << 26, stdio: ["ignore", "pipe", "ignore"] }); }
  catch (e) { throw Object.assign(new Error("Cevaplı kaynak git geçmişinde yok: önce `git fetch origin " + commit + "`"), { kod: "gecmis_yok" }); }
  const i = html.indexOf("\nconst BANK = [];"), j = html.indexOf("/* ===== Soru kalıpları: her soru üretildiği anda"); if (i < 0 || j < i) throw new Error("kaynak blok bulunamadı");
  const b = vm.createContext({ Math, JSON }); vm.runInContext(html.slice(i, j) + "\n;globalThis.__B = JSON.stringify(BANK);", b, { timeout: 60000 }); return JSON.parse(b.__B);
}
export const cevapsizYap = l => l.map(q => { const o = {}; for (const k of Object.keys(q)) if (k !== "a" && k !== "x") o[k] = q[k]; return o; });
export const blokUret = l => `${BASLA}\nconst BANK = ${JSON.stringify(cevapsizYap(l)).replace(/<\/(script)/gi, "<\\/$1").replace(/\u2028/g, "\\u2028").replace(/\u2029/g, "\\u2029")};\n${BITIS}`;
export function htmlGuncelle(html, blok) { const i = html.indexOf(BASLA), j = html.indexOf(BITIS); if (i < 0 || j < i) throw new Error("index.html içinde WEB_BANKA işaretleri yok"); return html.slice(0, i) + blok + html.slice(j + BITIS.length); }
if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const l = bankaCikar(), html = fs.readFileSync(HTML, "utf8"), yeni = htmlGuncelle(html, blokUret(l));
  if (!process.argv.includes("--denetle")) { fs.writeFileSync(HTML, yeni); console.log(`index.html güncellendi: ${l.length} soru, cevapsız`); }
  else if (yeni !== html) { console.error("index.html güncel değil: node fabrika/web-banka-uret.mjs"); process.exit(1); }
  else console.log(`TAMAM: ${l.length} soru, cevapsız, index.html güncel`);
}
