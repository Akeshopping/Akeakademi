// GERÇEK Cloudflare D1 REST göç provası. Yalnız bu çalıştırmada KENDİ oluşturduğu geçici veritabanında çalışır; başka veritabanına dokunmaz.
// Sıra: oluştur → kimlik doğrula → dry-run → bookmark (yoksa DUR) → yedek → apply → Time Travel RESTORE → sayı + şema + veri bütünlüğü (özet) eski haline döndü mü → tekrar apply → geçici DB'yi sil.
// Ortam: CLOUDFLARE_API_TOKEN (D1 Edit; yalnız onay korumalı Environment secret'ı), CLOUDFLARE_ACCOUNT_ID (Production hesabı DEĞİL). Jeton hiçbir çıktıya yazılmaz.
import { spawnSync } from "node:child_process";
import { createHash } from "node:crypto";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
const URETIM_HESAP = "f1120d30161d02db7852aadba899902a";
const T = process.env.CLOUDFLARE_API_TOKEN || "", H = process.env.CLOUDFLARE_ACCOUNT_ID || "";
// Yalnız testler için: döngüsel adres. Gerçek koşuda ayarlanmaz; başka bir adres kabul edilmez.
const TEST = /^http:\/\/127\.0\.0\.1:\d+$/.test(process.env.PROVA_API_TABAN_TEST || "");
const TABAN = TEST ? process.env.PROVA_API_TABAN_TEST + "/client/v4" : "https://api.cloudflare.com/client/v4";
const GOC_ARACI = TEST && process.env.PROVA_CLI_TEST ? process.env.PROVA_CLI_TEST : "fabrika/soru-d1-migrate.mjs";   // yalnız döngüsel test kipinde değiştirilebilir
const BEKLE_MS = TEST ? Number(process.env.PROVA_BEKLE_MS_TEST || 8000) : 8000;
if (!T || !H) { console.error("CLOUDFLARE_API_TOKEN / CLOUDFLARE_ACCOUNT_ID eksik"); process.exit(2); }
if (H.toLowerCase() === URETIM_HESAP) { console.error("HARD STOP: Production hesabında çalıştırma seçeneği YOK. Ayrı, boş bir Cloudflare hesabı kullan."); process.exit(4); }
const DB_AD = "ake-goc-prova-" + Date.now();
let DB_ID = null, OLUSTURULAN = null;   // OLUSTURULAN: yalnız bu koşuda oluşturulup kimliği doğrulanan veritabanı
const gizle = s => String(s).split(T).join("[gizli]");
const dizin = fs.mkdtempSync(path.join(os.tmpdir(), "goc-prova-")), yol = a => path.join(dizin, a);
const cli = (...a) => { const r = spawnSync("node", [GOC_ARACI, "--remote", "--environment", "staging", "--db-id", DB_ID, "--db-name", DB_AD, ...a], { encoding: "utf8", env: process.env }); const c = gizle(r.stdout + r.stderr); console.log(c); return { kod: r.status, c }; };
const cagir = async (yontem, url, govde) => { const r = await fetch(url, { method: yontem, headers: { authorization: "Bearer " + T, "content-type": "application/json" }, body: govde ? JSON.stringify(govde) : undefined }); const j = await r.json().catch(() => ({})); return { http: r.status, j }; };
const hesapApi = (yontem, ek, govde) => cagir(yontem, `${TABAN}/accounts/${H}/d1/database${ek}`, govde);
const api = (yontem, ek, govde) => cagir(yontem, `${TABAN}/accounts/${H}/d1/database/${DB_ID}${ek}`, govde);
const sorgu = async sql => { const r = await api("POST", "/query", { sql }); if (!r.j.success) throw new Error(gizle("sorgu hatası HTTP " + r.http)); return r.j.result[0].results; };
const say = async () => (await sorgu("SELECT COUNT(*) n FROM soru"))[0].n;
// Veri bütünlüğü: özgün sütunların hepsi, kimliğe göre sıralı, SHA-256. (apply kolon ekler; yalnız özgün kolonlar okunur.)
const ozet = async () => { const sat = await sorgu("SELECT id,s,t,d,json,durum,tarih,karar FROM soru ORDER BY id"); return createHash("sha256").update(JSON.stringify(sat)).digest("hex"); };
const kontrol = (ad, ok, ek = "") => { console.log(`${ok ? "TAMAM" : "KALDI"}: ${ad} ${ek}`); if (!ok) sonuc.kaldi.push(ad); };
const sonuc = { kaldi: [] };
const temizle = async () => {
  // Yalnız bu koşuda başarıyla oluşturulan VE kimliği/adı doğrulanan veritabanı silinir; oluşturma başarısızsa hiçbir şey silinmez.
  if (!OLUSTURULAN || OLUSTURULAN.uuid !== DB_ID || OLUSTURULAN.ad !== DB_AD || !/^ake-goc-prova-\d+$/.test(DB_AD)) { console.log("silme atlandı: bu koşuda doğrulanmış geçici veritabanı yok"); return; }
  const r = await hesapApi("DELETE", "/" + OLUSTURULAN.uuid); console.log("geçici prova veritabanı silindi: HTTP " + r.http);
};
const olustur = async () => {
  const c = await hesapApi("POST", "", { name: DB_AD });
  if (c.http !== 200 || !c.j.result || !c.j.result.uuid || c.j.result.name !== DB_AD) throw new Error("prova veritabanı oluşturulamadı HTTP " + c.http);
  DB_ID = c.j.result.uuid;
  const k = await api("GET", "");   // kimlik doğrulama: oluşturulan kimlik gerçekten bu ada ait mi
  if (k.http !== 200 || !k.j.result || k.j.result.uuid !== DB_ID || k.j.result.name !== DB_AD) throw new Error("oluşturulan veritabanı kimliği doğrulanamadı HTTP " + k.http);
  OLUSTURULAN = { uuid: DB_ID, ad: DB_AD };
  await sorgu("CREATE TABLE soru (id TEXT PRIMARY KEY, s TEXT, t TEXT, d INTEGER, json TEXT, durum TEXT, tarih INTEGER, karar INTEGER)");
  const v = []; for (let i = 1; i <= 166; i++) { const id = i <= 89 ? "ok-sent" + i : "ake-tyt-trk-sent" + (i - 89); v.push(`('${id}','mat','SENTETIK',1,'{"q":"SENTETIK-KOK-${i}","o":["A","B","C","D","E"],"a":${i % 5},"x":"SENTETIK-COZUM-${i}"}','onayli',0,0)`); }
  await sorgu("INSERT INTO soru (id,s,t,d,json,durum,tarih,karar) VALUES " + v.join(","));
};
const apply = () => {
  const yedek = yol("yedek-" + Date.now() + ".json"), kur = yol("kurtarma-" + Date.now() + ".json");
  let r = cli("--backup-out", yedek); if (r.kod !== 0) return null;
  r = cli("--backup-file", yedek); const m = r.c.match(/ONAY BELİRTECİ[^:]*: (\S+)/), on = r.c.match(/mevcut toplam: (\d+)/); if (!m || !on) return null;
  const a = cli("--backup-file", yedek, "--apply", "--confirm", m[1], "--expect-pre-count", on[1], "--freeze-confirmed", "--recovery-manifest-out", kur);
  return { kod: a.kod, kur, c: a.c };
};
const dur = async kod => { await temizle().catch(() => {}); process.exit(kod); };
(async () => {
  await olustur();
  const once = await say(), ozetOnce = await ozet(), kolOnce = (await sorgu("PRAGMA table_info(soru)")).map(c => c.name).join(",");
  kontrol("başlangıç satır sayısı okundu", once === 166, `(${once})`);
  const bm0 = await api("GET", "/time_travel/bookmark");
  const bmOk = bm0.http === 200 && !!(bm0.j.result || {}).bookmark; kontrol("gerçek Time Travel bookmark GET", bmOk, `HTTP ${bm0.http}`);
  if (!bmOk) { console.error("DURDU: bookmark alınamadı; göç (dry-run dahil) BAŞLATILMADI"); return dur(1); }
  const dry = cli(); kontrol("dry-run yazmadan bitti", dry.kod === 0 && (await say()) === once && (await ozet()) === ozetOnce, "(sayı ve özet değişmedi)");
  const a = apply(); kontrol("apply çalıştı (kapılar + bookmark + manifest)", !!a && a.kod === 0);
  if (!a) return dur(1);
  const man = JSON.parse(fs.readFileSync(a.kur, "utf8")); const bm = man.time_travel_bookmark; kontrol("kurtarma manifestinde bookmark var", typeof bm === "string" && bm.length > 8);
  const sonra = await say(); kontrol("apply sonrası sayı arttı", sonra > once, `(${once} → ${sonra})`);
  const r = await api("POST", "/time_travel/restore?bookmark=" + encodeURIComponent(bm)); kontrol("Time Travel RESTORE çağrısı kabul edildi", r.http === 200 && r.j.success === true, `HTTP ${r.http}`);
  await new Promise(k => setTimeout(k, BEKLE_MS));
  const geri = await say(); kontrol("restore sonrası satır sayısı başlangıca döndü", geri === once, `(${geri} / beklenen ${once})`);
  const kolSonra = (await sorgu("PRAGMA table_info(soru)")).map(c => c.name).join(","); kontrol("restore şemayı birebir geri aldı", kolSonra === kolOnce);
  kontrol("restore veri bütünlüğü: tüm satırların SHA-256 özeti başlangıçla AYNI", (await ozet()) === ozetOnce);
  const b = apply(); kontrol("restore sonrası TEKRAR apply (yeniden çalıştırılabilirlik)", !!b && b.kod === 0 && (await say()) === sonra, `(${await say()})`);
  console.log(sonuc.kaldi.length ? "SONUÇ: KALDI → " + sonuc.kaldi.join(" | ") : "SONUÇ: TÜM KONTROLLER TAMAM");
  await dur(sonuc.kaldi.length ? 1 : 0);
})().catch(async e => { console.error("HATA: " + gizle(e.message)); await dur(1); });
