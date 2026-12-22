// AKE Design System 1.0 · sabit kurallar: ikinci stil sistemi, kontrolsüz !important, sabit renk ve sahipsiz düğme eklenmesini engeller.
// Üst sınırlar yalnız AŞAĞI çekilir; yeni ihtiyaç token'a eklenir (docs/tasarim-sistemi.md).
import test from "node:test"; import assert from "node:assert/strict"; import fs from "node:fs"; import path from "node:path"; import { fileURLToPath } from "node:url";
const KOK = path.resolve(path.dirname(fileURLToPath(import.meta.url)), ".."), html = fs.readFileSync(KOK + "/index.html", "utf8");
const stiller = [...html.matchAll(/<style[^>]*>([\s\S]*?)<\/style>/g)].map(m => m[1]), css = stiller.join("\n").replace(/\/\*[\s\S]*?\*\//g, "");
const SINIR = { stil: 18, onemli: 39, renk: 148, yazi: 33 };
test("tek stil sistemi: yeni <style> bloğu eklenmez", () => assert.ok(stiller.length <= SINIR.stil, `${stiller.length} blok`));
test("!important sayısı artmaz", () => { const n = (css.match(/!important/g) || []).length; assert.ok(n <= SINIR.onemli, `${n}`); });
test("sabit renk sayısı artmaz (renk yalnız token'dan gelir)", () => { const n = new Set((css.match(/#[0-9a-fA-F]{3,8}\b/g) || []).map(x => x.toLowerCase())).size; assert.ok(n <= SINIR.renk, `${n}`); });
test("yazı boyutu çeşidi artmaz", () => { const n = new Set((css.match(/font-size:[^;}]+/g) || []).filter(x => /px/.test(x))).size; assert.ok(n <= SINIR.yazi, `${n}`); });
test("yeni yinelenen animasyon adı yok", () => { const s = {}; for (const m of css.matchAll(/@keyframes\s+([\w-]+)/g)) s[m[1]] = (s[m[1]] || 0) + 1; const y = Object.keys(s).filter(k => s[k] > 1 && !["aurA", "aurB", "aurC", "vAur", "aurSway", "pxS"].includes(k)); assert.deepEqual(y, []); });
test("her düğmenin bir eylemi var", () => {
  const js = [...html.matchAll(/<script[^>]*>([\s\S]*?)<\/script>/g)].map(m => m[1]).join("\n"), ad = new Set([...html.matchAll(/data-a="([A-Za-z][\w]*)"/g)].map(m => m[1])), yok = [...ad].filter(a => !new RegExp(`(^|[\\s,{;.])(async\\s+)?${a}\\s*(\\(|:|=)`, "m").test(js));
  assert.deepEqual(yok, []); });
test("Eşik sahne görselleri: dört palet × iki tema tam ve hafif", () => {
  const D = KOK + "/icons/esik/", pal = ["", "-zumrut", "-lavanta", "-bakir"], yok = [];
  for (const t of ["acik", "koyu"]) for (const p of pal) { let top = 0;
    for (const a of [0, 12, 30, 60, 100]) for (const k of ["plaka", "yuz"]) { const f = `${k}-${t}-${a}${p}.webp`; if (!fs.existsSync(D + f)) yok.push(f); else top += fs.statSync(D + f).size; }
    for (const f of [`odak-yatay-${t}-0`, `odak-yatay-${t}-1`, `odak-dikey-${t}-0`, `odak-dikey-${t}-1`, `tanitim-${t}`, `tanitim-dikey-${t}`]) if (!fs.existsSync(D + f + p + ".webp")) yok.push(f + p);
    assert.ok(top < 60000, `kapı seti ${t}${p}: ${top} bayt`); }
  assert.deepEqual(yok, []); });
