// AKE Net Kurtarma · SİTE mantığı: index.html içindeki GERÇEK blok (kopya değil) sahte ortamda çalıştırılır.
import test from "node:test";
import assert from "node:assert/strict";
import vm from "node:vm";
import { readFileSync } from "node:fs";

const src = readFileSync(new URL("../index.html", import.meta.url), "utf8");
const a = src.indexOf("/* ===== AKE Net Kurtarma (site) ====="), b = src.indexOf("/* ---------- Soru bankası ---------- */");
assert.ok(a > 0 && b > a, "Net Kurtarma bloğu bulunamadı");
const blok = src.slice(a, b);

function ortam({ plan = null, ans = {}, topic = {}, sorular = [], daily = {}, exams = [] } = {}) {
  const ls = new Map();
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

test("1) site yalnız ÜCRETSİZ temel öneri sunar: her paket durumunda (ücretsiz/Atılım/Premium) çıktı AYNI; ücretli parça yok", () => {
  const veri = { sorular: hav(30), topic: { "mat|Limit": [2, 6, 0] } };
  const f = html(ortam({ ...veri }), run(5, 3)), at = html(ortam({ ...veri, plan: "orta" }), run(5, 3)), pr = html(ortam({ ...veri, plan: "premium" }), run(5, 3));
  assert.match(f, /8 sorudan 5 yanlışın var/); assert.match(f, /Temel öneri/);
  assert.equal(at, f, "Atılım hesabı sitede ek özellik görmez (yetki sunucuda doğrulanamaz)"); assert.equal(pr, f, "Premium hesabı sitede ek özellik görmez");
  assert.doesNotMatch(f, /data-a=|Bugün 15 dakikalık adım|Tekrar sırası|Öncelik sırası|Bu hafta ne değişti|Denemeler arası|Konuyu bilmiyorum|Son adımın|<button/);
  assert.doesNotMatch(f, /Atılım ve Premium paketlerindedir|Paketlere bak|href="#premium"/, "sitede çalışmayan paket özelliği satılmaz");
  assert.match(f, /mobil uygulamada ayrı sunulur/);
});

test("2) yanlış yoksa öneri uydurulmaz; dürüst metin; net sözü yok", () => {
  const h = html(ortam({ sorular: hav(10) }), run(0, 6));
  assert.match(h, /yanlışın yok; zorlanılan konu önerilmedi/); assert.doesNotMatch(h, /data-a=/);
  assert.match(h, /kesin bir net artışı vaat edilmez/); assert.doesNotMatch(h, /\+\d+ net|net kazan/i);
});

test("3) ücretli akış kodu siteden KALDIRILDI: adım başlatma, görev sonucu, haftalık, neden/adım eylemleri ve yerel görev kaydı yok", () => {
  assert.doesNotMatch(blok, /nkAdimBaslat|nkAdimBilgi|nkGorevSonuc|nkHaftalik|nkSeviye|nkNeden\(d\)|ake\.nkgorev|ake\.nkneden|startRun/);
  assert.doesNotMatch(src, /nkAdim\(d\)|nkNeden\(d\)|data-a="nkAdim"|data-a="nkNeden"|nkKart\(null\)/);
  const o = ortam({ plan: "premium", sorular: hav(30), topic: { "mat|Limit": [2, 6, 0] } });
  assert.equal(o.ls.size, 0, "kart yerel depoya yazmaz"); assert.equal(o.calls.run.length, 0);
});

test("4) ana sayfada kart yok (görev/ilerleme takibi yalnız mobilde); oturum sonucunda kart yalnız temel öneriyi gösterir", () => {
  assert.equal(html(ortam({ plan: "premium", sorular: hav(30), topic: { "mat|Limit": [1, 5, 0] } }), null), "");
  const o = ortam({ sorular: hav(30), ans: Object.fromEntries(hav(6).map(q => [q.id, [0, 1, 0, 1, 0]])), topic: { "mat|Limit": [1, 5, 0] } });
  assert.match(html(o, run(0, 6)), /Bu konuda 6 cevabın %17 doğru/);
});

test("5) AI çağrısı ve soru üretimi yok: blokta fetch/api/ai/üret geçmez", () => {
  assert.doesNotMatch(blok, /fetch\(|\/api\/|aiOn\(|genQ\(|soruUret/);
});
