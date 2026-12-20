// GERÇEK Cloudflare D1 REST göç provası (YALNIZ ayrı prova veritabanı). Üretim/izole test veritabanına ÇALIŞMAZ.
// Sıra: dry-run → yedek → onay belirteci → apply (Time Travel bookmark + kurtarma manifesti) → doğrulama → Time Travel RESTORE → sayı eski değere döndü mü → tekrar apply (yeniden çalıştırılabilir).
// Ortam: CLOUDFLARE_API_TOKEN (D1 Write; yalnız Actions secret), CLOUDFLARE_ACCOUNT_ID. Jeton hiçbir çıktıya yazılmaz.
import { spawnSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
const DB_ID = process.env.PROVA_DB_ID, DB_AD = process.env.PROVA_DB_AD || "", T = process.env.CLOUDFLARE_API_TOKEN || "", H = process.env.CLOUDFLARE_ACCOUNT_ID || "";
const YASAK = ["a91fc553-154b-46a5-a8a5-ea7ca55bd561", "17060134-b4ba-4d1f-8872-fecea4a3c790"];   // üretim, izole test
if (!DB_ID || !T || !H) { console.error("PROVA_DB_ID / CLOUDFLARE_API_TOKEN / CLOUDFLARE_ACCOUNT_ID eksik"); process.exit(2); }
if (YASAK.includes(DB_ID) || !/^ake-goc-prova/.test(DB_AD)) { console.error("HARD STOP: yalnız 'ake-goc-prova*' adlı prova veritabanı; üretim/izole test reddedildi"); process.exit(3); }
const gizle = s => String(s).split(T).join("[gizli]");
const dizin = fs.mkdtempSync(path.join(os.tmpdir(), "goc-prova-")), yol = a => path.join(dizin, a);
const cli = (...a) => { const r = spawnSync("node", ["fabrika/soru-d1-migrate.mjs", "--remote", "--environment", "staging", "--db-id", DB_ID, "--db-name", DB_AD, ...a], { encoding: "utf8", env: process.env }); const c = gizle(r.stdout + r.stderr); console.log(c); return { kod: r.status, c }; };
const api = async (yontem, ek, govde) => { const r = await fetch(`https://api.cloudflare.com/client/v4/accounts/${H}/d1/database/${DB_ID}${ek}`, { method: yontem, headers: { authorization: "Bearer " + T, "content-type": "application/json" }, body: govde ? JSON.stringify(govde) : undefined }); const j = await r.json().catch(() => ({})); return { http: r.status, j }; };
const sorgu = async sql => { const r = await api("POST", "/query", { sql }); if (!r.j.success) throw new Error(gizle("sorgu hatası HTTP " + r.http)); return r.j.result[0].results; };
const say = async () => (await sorgu("SELECT COUNT(*) n FROM soru"))[0].n;
const kontrol = (ad, ok, ek = "") => { console.log(`${ok ? "TAMAM" : "KALDI"}: ${ad} ${ek}`); if (!ok) { sonuc.kaldi.push(ad); } };
const sonuc = { kaldi: [] };
const apply = () => {
  const yedek = yol("yedek-" + Date.now() + ".json"), kur = yol("kurtarma-" + Date.now() + ".json");
  let r = cli("--backup-out", yedek); if (r.kod !== 0) return null;
  r = cli("--backup-file", yedek); const m = r.c.match(/ONAY BELİRTECİ[^:]*: (\S+)/), on = r.c.match(/mevcut toplam: (\d+)/); if (!m || !on) return null;
  const a = cli("--backup-file", yedek, "--apply", "--confirm", m[1], "--expect-pre-count", on[1], "--freeze-confirmed", "--recovery-manifest-out", kur);
  return { kod: a.kod, kur, c: a.c };
};
(async () => {
  const kimlik = await api("GET", "");
  kontrol("gerçek REST: veritabanı kimliği/adı eşleşir", kimlik.http === 200 && kimlik.j.result && kimlik.j.result.uuid === DB_ID && kimlik.j.result.name === DB_AD, `HTTP ${kimlik.http}`);
  if (sonuc.kaldi.length) process.exit(1);
  const once = await say(); kontrol("başlangıç satır sayısı okundu", once > 0, `(${once})`);
  const dry = cli(); kontrol("dry-run yazmadan bitti", dry.kod === 0 && (await say()) === once, "(sayı değişmedi)");
  const bm0 = await api("GET", "/time_travel/bookmark"); kontrol("gerçek Time Travel bookmark GET (D1 Read/Write)", bm0.http === 200 && !!(bm0.j.result || {}).bookmark, `HTTP ${bm0.http}`);
  const a = apply(); kontrol("apply çalıştı (kapılar + bookmark + manifest)", !!a && a.kod === 0);
  if (!a) process.exit(1);
  const man = JSON.parse(fs.readFileSync(a.kur, "utf8")); const bm = man.time_travel_bookmark; kontrol("kurtarma manifestinde bookmark var", typeof bm === "string" && bm.length > 8);
  const sonra = await say(); kontrol("apply sonrası sayı arttı", sonra > once, `(${once} → ${sonra})`);
  const r = await api("POST", "/time_travel/restore?bookmark=" + encodeURIComponent(bm)); kontrol("Time Travel RESTORE çağrısı kabul edildi", r.http === 200 && r.j.success === true, `HTTP ${r.http}`);
  await new Promise(k => setTimeout(k, 8000));
  const geri = await say(); kontrol("restore sonrası satır sayısı başlangıca döndü", geri === once, `(${geri} / beklenen ${once})`);
  const cols = (await sorgu("PRAGMA table_info(soru)")).map(c => c.name); kontrol("restore şemayı da geri aldı (govde kolonu yok)", !cols.includes("govde"), `(${cols.length} kolon)`);
  const b = apply(); kontrol("restore sonrası TEKRAR apply (yeniden çalıştırılabilirlik)", !!b && b.kod === 0 && (await say()) === sonra, `(${await say()})`);
  console.log(sonuc.kaldi.length ? "SONUÇ: KALDI → " + sonuc.kaldi.join(" | ") : "SONUÇ: TÜM KONTROLLER TAMAM");
  process.exit(sonuc.kaldi.length ? 1 : 0);
})().catch(e => { console.error("HATA: " + gizle(e.message)); process.exit(1); });
