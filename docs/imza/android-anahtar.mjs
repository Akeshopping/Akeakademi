// AKE Akademi · Android yükleme anahtarı (tek seferlik). Çalıştırma: node android-anahtar.mjs
// Anahtarı ve parolayı BU BİLGİSAYARDA üretir, dört değeri sırayla panoya koyar; GitHub'a sen yapıştırırsın.
// Hiçbir değeri ekrana yazmaz, hiçbir yere göndermez. İkinci kez çalışırsa var olan anahtarı kullanır, yenisini üretmez.
import { execFileSync, spawnSync } from "node:child_process"; import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs"; import { generateKeyPairSync, randomBytes, randomInt } from "node:crypto"; import { createRequire } from "node:module"; import readline from "node:readline/promises"; import path from "node:path"; import os from "node:os";
const prova = process.env.AKE_PROVA || "", WIN = process.platform === "win32", AD = "upload";
const dur = m => { console.log("\nDUR: " + m); process.exit(1); };
if (+process.versions.node.split(".")[0] < 20) dur("Node.js 20 ya da yenisi gerekiyor. Yüklü olan: " + process.version);
const K = prova || path.join(os.homedir(), "AKE-Android-Anahtari"), DEPO = path.join(K, "upload-keystore.jks"), SIFRE = path.join(K, "parola.txt");
if (existsSync(DEPO) !== existsSync(SIFRE)) dur(`${K} klasöründe anahtar ya da parola dosyasından biri eksik. Silme; Claude'a yaz.`);
mkdirSync(K, { recursive: true, mode: 0o700 });

/* PKCS12 dosyasını yazan kitaplık; sürümü ve özeti sabit, npm özeti tutmazsa kurmaz */
const A = path.join(os.tmpdir(), "ake-android-anahtar"); mkdirSync(A, { recursive: true });
const S = "1.7.0", OZ = "sha512-eE8X2Vwr9PRJiSjqY5fNwHJDOd5YWiCYv9x72Ur0NnK5NtqfMdgoKePqTZLgz59fOwdEzM/a/S9IK83AXN08XQ==";
writeFileSync(path.join(A, "package.json"), JSON.stringify({ name: "ake-anahtar", version: "1.0.0", private: true, dependencies: { "node-forge": S } }));
writeFileSync(path.join(A, "package-lock.json"), JSON.stringify({ name: "ake-anahtar", version: "1.0.0", lockfileVersion: 3, requires: true, packages: { "": { name: "ake-anahtar", version: "1.0.0", dependencies: { "node-forge": S } }, "node_modules/node-forge": { version: S, resolved: `https://registry.npmjs.org/node-forge/-/node-forge-${S}.tgz`, integrity: OZ } } }));
const n = ["ci", "--ignore-scripts", "--no-audit", "--no-fund", "--loglevel=error"];
try { execFileSync(WIN ? "cmd" : "npm", WIN ? ["/c", "npm", ...n] : n, { cwd: A, stdio: "inherit" }); } catch { dur("anahtar kitaplığı indirilemedi. İnternet bağlantını kontrol edip yeniden çalıştır."); }
const F = createRequire(path.join(A, "x.js"))("node-forge");

if (!existsSync(DEPO)) {
  console.log("Anahtar üretiliyor…");
  const H = "ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnpqrstuvwxyz23456789", sifre = Array.from({ length: 32 }, () => H[randomInt(H.length)]).join("");
  const c = generateKeyPairSync("rsa", { modulusLength: 4096, publicKeyEncoding: { type: "spki", format: "pem" }, privateKeyEncoding: { type: "pkcs8", format: "pem" } });
  const ozel = F.pki.privateKeyFromPem(c.privateKey), s = F.pki.createCertificate();
  s.publicKey = F.pki.publicKeyFromPem(c.publicKey); s.serialNumber = "01" + randomBytes(15).toString("hex");
  s.validity.notBefore = new Date(Date.now() - 864e5); s.validity.notAfter = new Date(Date.now() + 10000 * 864e5);
  const kim = [{ name: "commonName", value: "AKE Akademi" }, { name: "organizationName", value: "AKE Akademi" }, { name: "countryName", value: "TR" }];
  s.setSubject(kim); s.setIssuer(kim); s.sign(ozel, F.md.sha256.create());
  const p = F.asn1.toDer(F.pkcs12.toPkcs12Asn1(ozel, [s], sifre, { algorithm: "aes256", friendlyName: AD, generateLocalKeyId: true, count: 100000 })).getBytes();
  writeFileSync(SIFRE, sifre, { mode: 0o600, flag: "wx" }); writeFileSync(DEPO, Buffer.from(p, "binary"), { mode: 0o600, flag: "wx" });
} else console.log("Var olan anahtar kullanılıyor; yenisi üretilmedi.");

/* yazılan dosya parolayla gerçekten açılıyor mu */
const sifre = readFileSync(SIFRE, "utf8").trim(), ham = readFileSync(DEPO); let parmak = "";
try {
  const p12 = F.pkcs12.pkcs12FromAsn1(F.asn1.fromDer(ham.toString("binary")), sifre), z = F.pki.oids;
  const sert = p12.getBags({ bagType: z.certBag })[z.certBag][0].cert, an = p12.getBags({ bagType: z.pkcs8ShroudedKeyBag })[z.pkcs8ShroudedKeyBag][0].key;
  if (!an || an.n.compareTo(sert.publicKey.n) !== 0) throw 0;
  const m = F.md.sha256.create(); m.update(F.asn1.toDer(F.pki.certificateToAsn1(sert)).getBytes()); parmak = m.digest().toHex().toUpperCase().match(/../g).join(":");
} catch { dur("anahtar dosyası açılamadı. Dosyaları silme; Claude'a yaz."); }
console.log(`\nAnahtar hazır: ${K}\nSertifika parmak izi (gizli değil): ${parmak}`);
if (prova) process.exit(0);

const pano = t => { const r = WIN ? spawnSync("clip", [], { input: t }) : process.platform === "darwin" ? spawnSync("pbcopy", [], { input: t }) : { status: 1 }; if (r.status !== 0) dur("panoya kopyalanamadı. Claude'a yaz."); };
const sor = readline.createInterface({ input: process.stdin, output: process.stdout }), bekle = m => sor.question(m);
const SAYFA = "https://github.com/Akeshopping/Akeakademi/settings/secrets/actions/new";
const L = [["ANDROID_UPLOAD_KEYSTORE_BASE64", ham.toString("base64")], ["ANDROID_UPLOAD_STORE_PASSWORD", sifre], ["ANDROID_UPLOAD_KEY_ALIAS", AD], ["ANDROID_UPLOAD_KEY_PASSWORD", sifre]];
console.log(`\nŞimdi GitHub'a dört kayıt ekleyeceksin. Sayfa: ${SAYFA}\nGitHub girişini kendin yap. Değerleri sohbete yapıştırma.`);
await bekle("Sayfayı açmak için Enter'a bas. ");
for (const [i, [ad, deger]] of L.entries()) {
  if (WIN) spawnSync("cmd", ["/c", "start", "", SAYFA]); else spawnSync("open", [SAYFA]);
  pano(ad); await bekle(`\n${i + 1}/4 · ${ad}\n  Ad panoda. "Name" kutusuna yapıştır, sonra buraya dönüp Enter'a bas. `);
  pano(deger); await bekle(`  Değer panoda. "Secret" kutusuna yapıştır, "Add secret"e bas, sonra buraya dönüp Enter'a bas. `);
}
pano("-"); sor.close();
console.log(`\nTAMAM: dört kayıt için adımlar bitti, pano temizlendi.\nŞimdi ${K} klasörünü iki ayrı güvenli yere yedekle (örneğin parola yöneticisi ve USB bellek). Klasörü kimseye gönderme.\nSonra Claude'a "Android anahtarı hazır" yaz.`);
