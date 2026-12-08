// Görsel doğrulama verisi (mobile/test/gorsel/gercek_veri.dart) yayımlanan dosyalara/pakete girmemeli.
import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { korunanMi } from "../lib/yol-koruma.js";

const VERI = "mobile/test/gorsel/gercek_veri.dart";
const IZLER = ["ok-9361e8bbc7", "ake-tyt-trk-159", "ok-dc868dedca", "ok-8e857f094a", "ok-1f6b4c1165", "gercekIsaretliSorular", "Deneme Öğrenci", "grup düşüncesi", "doluHesapAlanlari"];

function dosyalar(dir, cikti = []) {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, e.name);
    if (e.name === "node_modules" || e.name === ".git") continue;
    if (e.isDirectory()) dosyalar(p, cikti);
    else cikti.push(p);
  }
  return cikti;
}

test("test verisi yolu sunucuda 404 (korunan) ve pubspec assets'e girmiyor", () => {
  assert.ok(korunanMi("/" + VERI), "mobile/ altı herkese kapalı olmalı");
  const pub = fs.readFileSync("mobile/pubspec.yaml", "utf8");
  assert.ok(!/test\/gorsel|gercek_veri/.test(pub), "pubspec test verisini asset yapmamalı");
});

test("test verisinin izleri yayımlanan hiçbir dosyada ve uygulama kaynağında yok", () => {
  const sorunlar = [];
  for (const f of dosyalar(".")) {
    const rel = f.split(path.sep).join("/");
    if (rel === VERI || rel === "tests/gorsel-veri-yayinlanmaz.test.mjs" || rel.startsWith("docs/")) continue;
    if (rel.startsWith("mobile/test/gorsel/") || rel.startsWith("mobile/build/")) continue;
    if (!/\.(html|js|mjs|json|dart|webmanifest|xml|txt|css|md)$/.test(rel)) continue;
    if (korunanMi("/" + rel) && !rel.startsWith("mobile/lib/")) continue; // sunulmayan klasörler
    const icerik = fs.readFileSync(f, "utf8");
    for (const iz of IZLER) if (icerik.includes(iz)) sorunlar.push(`${rel}: "${iz}"`);
  }
  assert.deepEqual(sorunlar, []);
});
