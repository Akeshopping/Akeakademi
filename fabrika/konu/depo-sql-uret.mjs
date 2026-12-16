// Özel içerik deposuna (D1 konu_icerik) yüklenecek SQL'i ÜRETİR; ÇALIŞTIRMAZ. Çıktı ücretli metin içerir: depoya KOMİTLENMEZ (.gitignore: fabrika/konu/depo-cikti/).
// Kullanım: node fabrika/konu/depo-sql-uret.mjs <konu.json> --kim "eğitmen adı" [--not "açıklama"] > fabrika/konu/depo-cikti/<id>.sql
// Sonra (yalnız sahip onayıyla, önce Preview): wrangler d1 execute <preview-db> --remote --file fabrika/konu/depo-cikti/<id>.sql
import fs from "node:fs"; import crypto from "node:crypto";
const a = process.argv.slice(2), dosya = a[0], al = (k) => { const i = a.indexOf(k); return i > -1 ? a[i + 1] : null; };
const kim = al("--kim"), not = al("--not");
if (!dosya || !kim) { console.error("kullanım: depo-sql-uret.mjs <konu.json> --kim <ad> [--not <metin>]"); process.exit(2); }
const k = JSON.parse(fs.readFileSync(dosya, "utf8")), icerik = JSON.stringify(k), h = crypto.createHash("sha256").update(icerik).digest("hex"), q = s => "'" + String(s).replace(/'/g, "''") + "'";
console.log(`-- ${k.id} · sha256 ${h} · ÜRETİLDİ, UYGULANMADI`);
console.log(`INSERT INTO konu_icerik (id, surum, icerik, sha256, olusturma, kim, not_) VALUES (${q(k.id)}, (SELECT COALESCE(MAX(surum), 0) + 1 FROM konu_icerik WHERE id = ${q(k.id)}), ${q(icerik)}, ${q(h)}, ${Date.now()}, ${q(kim)}, ${not ? q(not) : "NULL"});`);
console.log(`INSERT INTO konu_icerik_aktif (id, surum, guncelleme) VALUES (${q(k.id)}, (SELECT MAX(surum) FROM konu_icerik WHERE id = ${q(k.id)}), ${Date.now()}) ON CONFLICT (id) DO UPDATE SET surum = excluded.surum, guncelleme = excluded.guncelleme;`);
