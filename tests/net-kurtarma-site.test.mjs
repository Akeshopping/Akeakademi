// AKE Net Kurtarma · SİTE mantığı: index.html içindeki GERÇEK blok (kopya değil) sahte ortamda çalıştırılır.
import test from "node:test";
import assert from "node:assert/strict";
import vm from "node:vm";
import { readFileSync } from "node:fs";

const src = readFileSync(new URL("../index.html", import.meta.url), "utf8");
const a = src.indexOf("/* ===== AKE Net Kurtarma (site) ====="), b = src.indexOf("/* ---------- Soru bankası ---------- */");
assert.ok(a > 0 && b > a, "Net Kurtarma bloğu bulunamadı");
const blok = src.slice(a, b);

function ortam({ plan = null, ans = {}, topic = {}, sorular = [], daily = {}, exams = [], gorev = null } = {}) {
  const ls = new Map(); if (gorev) ls.set("ake.nkgorev", JSON.stringify(gorev));
  const calls = { toast: [], run: [] };
  const S = { ans, topic, daily, exams };
  const c = vm.createContext({
    S, HESAP: { paket: plan ? { plan } : null }, SUBJ: { mat: { n: "Matematik" } },
    LS: { get: k => (ls.has(k) ? ls.get(k) : null), set: (k, v) => ls.set(k, v) },
    allQ: () => sorular, pct: (x, y) => (y ? Math.round(100 * x / y) : 0), esc: x => String(x), nfx: x => String(x),
    dayKey: d => { d = d || new Date("2026-11-30T12:00:00Z"); return d.toISOString().slice(0, 10); },
    shuffle: x => x.slice(), weakTopics: () => Object.entries(topic).map(([k, v]) => { const [s, t] = k.split("|"); const n = v[0] + v[1] + v[2]; return { s, t, n, acc: n ? Math.round(100 * v[0] / n) : 0 }; }).filter(x => x.n >= 3),
    toast: m => calls.toast.push(m), startRun: cfg => calls.run.push(cfg), OZ_ACT: {}, Date, Set, Map, JSON, Math, Object, Number, String, Array,
  });
  vm.runInContext(blok, c);
  return { c, S, calls, ls };
}
const soru = (id, t = "Limit", s = "mat") => ({ id, s, t, q: "?", a: 0, o: [] });
const hav = (n, t = "Limit") => Array.from({ length: n }, (_, i) => soru(`${t}-${i}`, t));
const run = (yanlis, dogru, t = "Limit") => ({ id: "r1", qs: [...Array.from({ length: yanlis }, (_, i) => ({ ...soru("y" + i, t), your: 1 })), ...Array.from({ length: dogru }, (_, i) => ({ ...soru("d" + i, t), your: 0 }))] });
const html = (o, R) => vm.runInContext("nkKart", o.c)(R);

test("1) paket: ücretsiz yalnız en zor konu + neden; Atılım kısa adım ve neden seçenekleri; Premium öncelik/karşılaştırma/haftalık", () => {
  const veri = { sorular: hav(30), topic: { "mat|Limit": [2, 6, 0] } };
  const f = html(ortam({ ...veri }), run(5, 3)), at = html(ortam({ ...veri, plan: "orta" }), run(5, 3)), pr = html(ortam({ ...veri, plan: "premium" }), run(5, 3));
  assert.match(f, /8 sorudan 5 yanlışın var/); assert.match(f, /Atılım ve Premium paketlerindedir/);
  assert.doesNotMatch(f, /data-a="nkAdim"|data-a="nkNeden"|Bugün 15 dakikalık adım|Öncelik sırası|Bu hafta ne değişti/);
  assert.match(at, /data-a="nkNeden"/); assert.match(at, /Konuyu bilmiyorum/); assert.match(at, /İşlem hatası/); assert.match(at, /Dikkat/); assert.match(at, /Süre yetmedi/); assert.match(at, /data-a="nkAdim"/);
  assert.doesNotMatch(at, /Öncelik sırası|Bu hafta ne değişti|Denemeler arası/);
  assert.match(pr, /Öncelik sırası/); assert.match(pr, /Bu hafta ne değişti/); assert.match(pr, /Denemeler arası karşılaştırma/);
});

test("2) yanlış yoksa öneri uydurulmaz; dürüst metin; net sözü yok", () => {
  const o = ortam({ plan: "orta", sorular: hav(10) });
  const h = html(o, run(0, 6));
  assert.match(h, /yanlışın yok; zorlanılan konu önerilmedi/); assert.doesNotMatch(h, /data-a="nkAdim"/);
  assert.match(h, /kesin bir net artışı vaat edilmez/); assert.doesNotMatch(h, /\+\d+ net|net kazan/i);
});

test("3) adım: yalnız çözülmemiş farklı sorular; havuz yetersizse başlamaz, soru uydurulmaz", () => {
  const ans = {}; for (let i = 0; i < 10; i++) ans[`Limit-${i}`] = [1, 0, 0, 1000, 1];
  const o = ortam({ plan: "orta", ans, sorular: hav(30), topic: { "mat|Limit": [10, 0, 0] } });
  vm.runInContext("nkAdimBaslat('mat','Limit')", o.c);
  assert.equal(o.calls.run.length, 1); const ids = o.calls.run[0].qs.map(q => q.id);
  assert.equal(ids.length, 8); assert.equal(new Set(ids).size, 8); assert.ok(ids.every(id => !ans[id]), "çözülmüş soru adıma girmez");
  const az = ortam({ plan: "orta", ans: Object.fromEntries(hav(28).map(q => [q.id, [1, 0, 0, 1, 1]])), sorular: hav(30) });
  vm.runInContext("nkAdimBaslat('mat','Limit')", az.c);
  assert.equal(az.calls.run.length, 0); assert.match(az.calls.toast[0], /yalnızca 2 soru kaldı/); assert.match(az.calls.toast[0], /farklı soru ilerlemesi sayılmaz/);
  const yok = ortam({ plan: "orta", sorular: [] }); vm.runInContext("nkAdimBaslat('mat','Limit')", yok.c);
  assert.equal(yok.calls.run.length, 0); assert.match(yok.calls.toast[0], /henüz hazır soru yok/);
});

test("4) paket yetkisi: ücretsiz hesapta adım başlatma reddedilir", () => {
  const o = ortam({ plan: null, sorular: hav(30) });
  vm.runInContext("nkAdimBaslat('mat','Limit')", o.c);
  assert.equal(o.calls.run.length, 0); assert.match(o.calls.toast[0], /Atılım ve Premium/);
});

test("5) tekrar sayımı: adımdan önce çözülen soru tekrar sayılır, yeni farklıya girmez; aynı soru iki kez sayılmaz", () => {
  const ans = {}; for (let i = 0; i < 5; i++) ans[`Limit-${i}`] = [0, 1, 0, 500, 0];   // adımdan önce yanlış
  const g = { s: "mat", t: "Limit", gun: "2026-11-30", bas: 1000, n0: 5, d0: 0, once: ["Limit-0", "Limit-1", "Limit-2", "Limit-3", "Limit-4"] };
  const o = ortam({ plan: "orta", ans, sorular: hav(30), gorev: [g], topic: { "mat|Limit": [0, 5, 0] } });
  ans["Limit-0"] = [1, 1, 0, 2000, 1];                                  // tekrar çözüldü
  ans["Limit-9"] = [2, 0, 0, 2100, 1];                                  // aynı yeni soru iki kez: bir tane sayılır
  let r = vm.runInContext("nkGorevSonuc(nkOku('ake.nkgorev', [])[0])", o.c);
  assert.equal(r.yeni, 1); assert.equal(r.tekrar, 1); assert.equal(r.degisti, false); assert.match(r.mesaj, /en az 3 yeni farklı soru/);
  for (let i = 10; i < 16; i++) ans[`Limit-${i}`] = [1, 0, 0, 3000, 1];
  o.S.topic["mat|Limit"] = [8, 5, 0];   // %62: hâlâ zayıf
  r = vm.runInContext("nkGorevSonuc(nkOku('ake.nkgorev', [])[0])", o.c);
  assert.equal(r.yeni, 7); assert.equal(r.tekrar, 1); assert.equal(r.od, "zayif"); assert.equal(r.sd, "zayif"); assert.equal(r.degisti, false); assert.match(r.mesaj, /aynı kaldı \(zayıf\)/);
  o.S.topic["mat|Limit"] = [12, 5, 0];  // %71: iyi
  r = vm.runInContext("nkGorevSonuc(nkOku('ake.nkgorev', [])[0])", o.c);
  assert.equal(r.sd, "iyi"); assert.equal(r.degisti, true); assert.match(r.mesaj, /zayıf → iyi/);
  assert.match(html(o, null), /Yeni farklı soru: <b>7<\/b> · Tekrar çözülen: <b>1<\/b> \(farklı soru sayılmaz\)/);
});

test("6) ana sayfa: zayıf konu ve görev yoksa kart görünmez (gürültü yok); zayıf konu varsa görünür", () => {
  assert.equal(html(ortam({ sorular: hav(10) }), null), "");
  const o = ortam({ plan: "orta", sorular: hav(30), ans: Object.fromEntries(hav(6).map(q => [q.id, [0, 1, 0, 1, 0]])), topic: { "mat|Limit": [1, 5, 0] } });
  assert.match(html(o, null), /AKE Net Kurtarma/);
});

test("7) AI çağrısı ve soru üretimi yok: blokta fetch/api/ai/üret geçmez", () => {
  assert.doesNotMatch(blok, /fetch\(|\/api\/|aiOn\(|genQ\(|soruUret/);
});
