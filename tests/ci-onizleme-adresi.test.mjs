// CI'nin aradığı önizleme adresi, Cloudflare Pages'in dal takma adıyla aynı olmalı: '/' → '-', en çok 28 karakter, sonda tire yok.
import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { execFileSync } from "node:child_process";

const yml = readFileSync(new URL("../.github/workflows/mobil.yml", import.meta.url), "utf8");
const satirlar = yml.split("\n").filter(s => s.includes(".akeakademi.pages.dev") && s.includes("$dal"));

test("dal adından türeyen her adres aynı kuralla kısaltılır", () => {
  assert.ok(satirlar.length >= 10, `beklenen satırlar bulunamadı: ${satirlar.length}`);
  for (const [dal, ad] of [
    ["yayin/entegrasyon", "yayin-entegrasyon"],
    ["duzeltme/hiz-testi-dakika-siniri", "duzeltme-hiz-testi-dakika-si"],
    ["ozellik/yirmi-yedi-karakter-/x", "ozellik-yirmi-yedi-karakter"],
  ]) for (const s of satirlar) {
    const ifade = s.match(/https:\/\/\$\(.*?\)\.akeakademi\.pages\.dev/)[0];
    assert.equal(execFileSync("bash", ["-c", `dal="$1"; echo "${ifade}"`, "_", dal], { encoding: "utf8" }).trim(), `https://${ad}.akeakademi.pages.dev`);
  }
});
