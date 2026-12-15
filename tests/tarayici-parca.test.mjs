// CI süre sorunu: tarayıcı regresyonları tek işte ~13-14 dk + Playwright kurulumu (20 sn – 11 dk değişken) 25 dk'ya sığmıyordu.
// Çözüm: dosyalar PARÇALARA bölünür (matris işi). Bu test, parçalamanın HİÇBİR dosyayı düşürmediğini ve çoğaltmadığını kanıtlar.
import test from "node:test";
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";
const sh = (...a) => execFileSync("bash", ["tests/tarayici-calistir.sh", "--liste", ...a], { encoding: "utf8" }).split("\n").filter(Boolean);
const tum = sh();
test("P1) parçasız liste, betikteki DOSYALAR ile birebir; her dosya diskte var", () => {
  const m = readFileSync("tests/tarayici-calistir.sh", "utf8").match(/DOSYALAR="([^"]+)"/)[1].split(/\s+/).filter(Boolean);
  assert.deepEqual(tum, m); assert.ok(tum.length >= 28 && tum.includes("web-yerel-hak-tarayici"));
  for (const d of tum) assert.doesNotThrow(() => readFileSync(`tests/${d}.mjs`), d);
  assert.equal(new Set(tum).size, tum.length, "yinelenen dosya adı");
});
for (const n of [2, 3]) test(`P2) ${n} parça: birleşim = tüm dosyalar, kesişim yok, hiçbir parça boş değil, parçalar dengeli (±1)`, () => {
  const p = Array.from({ length: n }, (_, i) => sh(String(i + 1), String(n)));
  assert.deepEqual([...p.flat()].sort(), [...tum].sort());
  assert.equal(new Set(p.flat()).size, tum.length);
  for (const x of p) assert.ok(x.length > 0);
  assert.ok(Math.max(...p.map(x => x.length)) - Math.min(...p.map(x => x.length)) <= 1);
});
test("P3) geçersiz parça bağımsız değişkeni sessizce 'her şey yeşil' vermez (çıkış ≠ 0)", () => {
  for (const a of [["0", "2"], ["3", "2"], ["x", "2"], ["1", "0"]]) assert.throws(() => sh(...a), undefined, a.join("/"));
});
