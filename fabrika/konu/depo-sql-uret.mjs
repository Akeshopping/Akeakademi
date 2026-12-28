// Özel içerik deposuna (D1 konu_icerik) yüklenecek SQL'i ÜRETİR; ÇALIŞTIRMAZ. ÜCRETLİ METNİ STANDART ÇIKTIYA/HATAYA YAZMAZ (CI günlüğüne girmesin).
// Kullanım:  node fabrika/konu/depo-sql-uret.mjs --girdi <konu.json> --cikti <sql-dosyası> --kim "eğitmen adı" [--not "açıklama"]
// Yol kuralları (ihlalde SQL YAZILMAZ, çıkış kodu 1):
//   --cikti  depo DIŞINDA bir yol  ya da  git'in YOK SAYDIĞI bir yol olmalı (önerilen: fabrika/konu/depo-cikti/<id>.sql).  İzlenen/ignore edilmeyen yol REDDEDİLİR.
//   --girdi  durumu egitmen_onayli/yayinda ise ve depo içinde İZLENİYORSA reddedilir (ücretli içerik izlenen dosyada durmamalı; önerilen: fabrika/konu/depo-girdi/ ya da depo dışı).
// Çıktı dosyası 0600 izinle yazılır. Ekrana yalnız: konu kimliği, sha256, bayt sayısı, çıktı yolu.
import fs from "node:fs"; import path from "node:path"; import crypto from "node:crypto"; import { execFileSync, spawnSync } from "node:child_process";
const a = process.argv.slice(2), al = k => { const i = a.indexOf(k); return i > -1 ? a[i + 1] : null; };
const dur = (m) => { console.error("HATA: " + m); process.exit(1); };
const girdi = al("--girdi") || (a[0] && !a[0].startsWith("--") ? a[0] : null), cikti = al("--cikti"), kim = al("--kim"), not = al("--not");
if (!girdi || !cikti || !kim) dur("kullanım: depo-sql-uret.mjs --girdi <konu.json> --cikti <sql> --kim <ad> [--not <metin>]  (--cikti ŞART: ekrana metin basılmaz)");
const kokYol = (() => { try { return execFileSync("git", ["rev-parse", "--show-toplevel"], { cwd: path.dirname(path.resolve(girdi)), encoding: "utf8" }).trim(); } catch (e) { return null; } })();
const depoKok = (() => { try { return execFileSync("git", ["rev-parse", "--show-toplevel"], { cwd: process.cwd(), encoding: "utf8" }).trim(); } catch (e) { return null; } })();
const icinde = (yol, kok) => kok && (path.resolve(yol) + path.sep).startsWith(kok + path.sep);
const git = (args, cwd) => spawnSync("git", args, { cwd, encoding: "utf8" });
const cAbs = path.resolve(cikti), gAbs = path.resolve(girdi);
if (depoKok && icinde(cAbs, depoKok)) {
  const rel = path.relative(depoKok, cAbs);
  if (git(["ls-files", "--error-unmatch", rel], depoKok).status === 0) dur("--cikti git'te İZLENEN bir dosya: " + rel);
  if (git(["check-ignore", "-q", rel], depoKok).status !== 0) dur("--cikti depo içinde ve git tarafından YOK SAYILMIYOR (public depoya girebilir): " + rel + "  → fabrika/konu/depo-cikti/ altını ya da depo dışı bir yol kullan");
}
const k = JSON.parse(fs.readFileSync(gAbs, "utf8"));
if (["egitmen_onayli", "yayinda"].includes(k.durum) && depoKok && icinde(gAbs, depoKok)) {
  const rel = path.relative(depoKok, gAbs);
  if (git(["ls-files", "--error-unmatch", rel], depoKok).status === 0) dur("ücretli (onaylı/yayında) içerik girdisi git'te İZLENİYOR: " + rel + " — depo dışına ya da fabrika/konu/depo-girdi/ altına taşı");
}
const icerik = JSON.stringify(k), h = crypto.createHash("sha256").update(icerik).digest("hex"), q = s => "'" + String(s).replace(/'/g, "''") + "'", n = v => v == null ? "NULL" : (typeof v === "number" ? String(v) : q(v));
const simdi = Date.now(), idq = q(k.id);
const sql = [
  `-- ${k.id} · sha256 ${h} · ÜRETİLDİ, UYGULANMADI · ÜCRETLİ METİN İÇERİR: komitleme, paylaşma, günlüğe basma`,
  `INSERT INTO konu_icerik (id, surum, icerik, sha256, olusturma, kim, not_, ders, sinav, konu, alt_konu, sira, durum, kazanim_durumu, guncelle2027, icerik_surum) VALUES (${idq}, (SELECT COALESCE(MAX(surum), 0) + 1 FROM konu_icerik WHERE id = ${idq}), ${q(icerik)}, ${q(h)}, ${simdi}, ${q(kim)}, ${not ? q(not) : "NULL"}, ${q(k.ders)}, ${q(k.sinav)}, ${q(k.konu)}, ${n(k.altKonu || null)}, ${n(k.sira)}, ${q(k.durum)}, ${q(k.kazanimDurumu || "kaynak_bekliyor")}, ${k.guncelle2027 ? 1 : 0}, ${n(k.surum == null ? null : k.surum)});`,
  `INSERT INTO konu_icerik_aktif (id, surum, guncelleme) VALUES (${idq}, (SELECT MAX(surum) FROM konu_icerik WHERE id = ${idq}), ${simdi}) ON CONFLICT (id) DO UPDATE SET surum = excluded.surum, guncelleme = excluded.guncelleme;`
].join("\n") + "\n";
fs.mkdirSync(path.dirname(cAbs), { recursive: true });
fs.writeFileSync(cAbs, sql, { mode: 0o600 });
console.log(`yazıldı: ${cikti}\nkonu: ${k.id} · durum: ${k.durum} · sha256: ${h} · ${Buffer.byteLength(sql)} bayt (içerik ekrana basılmadı)\nUYGULANMADI. Sahip onayıyla, önce Preview: bkz. docs/konu-ozel-depo.md "Yükleme talimatı".`);
