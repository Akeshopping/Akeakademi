// fabrika/d1-rest-prova.mjs güvenlik kapıları: NEGATİF testler (döngüsel sahte Cloudflare + sahte göç aracı; gerçek ağ yok).
import test from "node:test";
import assert from "node:assert/strict";
import http from "node:http";
import { spawn } from "node:child_process";
import path from "node:path";
import { fileURLToPath } from "node:url";
const KOK = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const URETIM = "f1120d30161d02db7852aadba899902a";

async function kos(secenek = {}, hesap = "hesap-prova-test", ekEnv = {}) {
  const istek = [];
  let durum = "orig", ad = "";
  const sat = (d) => d === "applied" ? [["a", 1], ["b", 2], ["c", 3]] : d === "bad" ? [["a", 1], ["b", 999]] : [["a", 1], ["b", 2]];
  const sunucu = http.createServer((q, s) => {
    let g = ""; q.on("data", c => g += c); q.on("end", () => {
      const u = q.url.replace("/client/v4", ""), j = (x, h = 200) => { s.writeHead(h, { "content-type": "application/json" }); s.end(JSON.stringify(x)); };
      istek.push(q.method + " " + u + (g ? " " + g.slice(0, 80) : ""));
      if (u === "/__apply") { durum = "applied"; return j({}); }
      const body = g ? JSON.parse(g) : {};
      if (q.method === "POST" && /\/d1\/database$/.test(u)) return secenek.olusturmaHata ? j({ success: false }, 500) : (ad = body.name, j({ success: true, result: { uuid: "U-1", name: ad } }));
      if (q.method === "GET" && /\/d1\/database\/U-1$/.test(u)) return j({ success: true, result: { uuid: secenek.kimlikFarkli ? "BASKA" : "U-1", name: ad } });
      if (q.method === "DELETE") return j({ success: true });
      if (/time_travel\/bookmark$/.test(u)) return secenek.bookmarkHata ? j({ success: false }, 500) : j({ success: true, result: { bookmark: "BMK-000000001" } });
      if (/time_travel\/restore/.test(u)) { durum = secenek.bozukGeriAlma ? "bad" : "orig"; return j({ success: true }); }
      if (/\/query$/.test(u)) {
        const sql = body.sql || "", r = (x) => j({ success: true, result: [{ results: x }] });
        if (/^SELECT COUNT/.test(sql)) return r([{ n: sat(durum).length === 3 ? 170 : 166 }]);
        if (/^PRAGMA/.test(sql)) return r([{ name: "id" }, { name: "json" }, ...(durum === "applied" ? [{ name: "govde" }] : [])]);
        if (/^SELECT id/.test(sql)) return r(sat(durum).map(([id, v]) => ({ id, v })));
        return r([]);
      }
      j({}, 404);
    });
  });
  await new Promise(r => sunucu.listen(0, "127.0.0.1", r));
  const taban = "http://127.0.0.1:" + sunucu.address().port;
  const cikti = await new Promise(res => {
    const c = spawn("node", ["fabrika/d1-rest-prova.mjs"], { cwd: KOK, env: { PATH: process.env.PATH, CLOUDFLARE_API_TOKEN: "tok-gizli-test", CLOUDFLARE_ACCOUNT_ID: hesap, PROVA_API_TABAN_TEST: taban, PROVA_CLI_TEST: path.join(KOK, "tests/yardim/sahte-goc-araci.mjs"), PROVA_BEKLE_MS_TEST: "5", ...ekEnv } });
    let o = ""; c.stdout.on("data", d => o += d); c.stderr.on("data", d => o += d);
    c.on("close", kod => res({ kod, o }));
  });
  sunucu.close();
  return { ...cikti, istek };
}
const silmeler = i => i.filter(x => x.startsWith("DELETE"));

test("Production hesabında çalışma YOK: kod 4, tek istek atılmaz", async () => {
  const r = await kos({}, URETIM);
  assert.equal(r.kod, 4); assert.equal(r.istek.length, 0);
});
test("eski 'Production onay' değişkeni artık hiçbir şeyi açmaz", async () => {
  const r = await kos({}, URETIM.toUpperCase(), { PROVA_URETIM_HESABI_ONAYI: "evet" });
  assert.equal(r.kod, 4); assert.equal(r.istek.length, 0);
});
test("oluşturma başarısızsa HİÇBİR veritabanı silinmez", async () => {
  const r = await kos({ olusturmaHata: true });
  assert.notEqual(r.kod, 0); assert.equal(silmeler(r.istek).length, 0);
});
test("oluşturulan veritabanının kimliği doğrulanamazsa (ad/kimlik uyuşmaz) silme yapılmaz", async () => {
  const r = await kos({ kimlikFarkli: true });
  assert.notEqual(r.kod, 0); assert.equal(silmeler(r.istek).length, 0);
});
test("bookmark alınamazsa göç (dry-run dahil) başlamaz; yalnız kendi geçici DB'si silinir", async () => {
  const r = await kos({ bookmarkHata: true });
  assert.equal(r.kod, 1); assert.match(r.o, /BAŞLATILMADI/);
  assert.ok(!r.istek.some(x => /__apply|time_travel\/restore/.test(x)));
  const s = silmeler(r.istek); assert.equal(s.length, 1); assert.match(s[0], /\/d1\/database\/U-1$/);
});
test("geri alma sonrası sayı ve şema aynı olsa da VERİ bozuksa kontrol KALIR (özet farkı)", async () => {
  const r = await kos({ bozukGeriAlma: true });
  assert.equal(r.kod, 1); assert.match(r.o, /KALDI: restore veri bütünlüğü/);
  assert.equal(silmeler(r.istek).length, 1);
});
test("sağlam geri alma: sayı + şema + veri özeti aynı → TÜM KONTROLLER TAMAM", async () => {
  const r = await kos({});
  assert.equal(r.kod, 0, r.o); assert.match(r.o, /TAMAM: restore veri bütünlüğü/); assert.match(r.o, /TÜM KONTROLLER TAMAM/);
  assert.ok(!r.o.includes("tok-gizli-test"));
});
