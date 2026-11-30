// Öğrenciye dönük dürüst vaatler: kapasite iddiası, öğrenci başına AI soru üretimi ve yönetim üretim düğmesi sitede yok.
import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const src = readFileSync(new URL("../index.html", import.meta.url), "utf8");

test("'280.000 farklı soru üretebilir' türü kapasite iddiası yok", () => {
  assert.doesNotMatch(src, /QSTATS/);
  assert.doesNotMatch(src, /280[.\s]?000|280 bin/);
  assert.doesNotMatch(src, /kuramsal olarak en az/);
  assert.doesNotMatch(src, /farklı soru üretebilir/);
  assert.doesNotMatch(src, /tekrar karşına çıkmaz\.\s*<\/p>/, "tekrar etmeyeceği vaadi kalmamalı");
});

test("öğrenci ekranında 'AI ile soru üret' girişi ve çağrısı yok", () => {
  assert.doesNotMatch(src, /AI ile soru üret<|AI ile üret"|"AI ile soru üretme"/);
  assert.doesNotMatch(src, /data-a="genRun"|async function genRun|benzerAIGo|async function benzerAI/);
  assert.doesNotMatch(src, /AI ile yeni paragraf sorusu üretebilirsin/);
  assert.doesNotMatch(src, /AI ile benzer soru üretilsin mi/);
});

test("yönetim ekranında üretim düğmesi/çağrısı yok; /api/yonetim/soru-uret istemciden çağrılmaz", () => {
  assert.doesNotMatch(src, /data-a="soruUret"/);
  assert.doesNotMatch(src, /\/api\/yonetim\/soru-uret/);
  assert.doesNotMatch(src, /5 soru üret/);
});

test("'Sınırsız soru' çeşitlilik vaadi gibi okunmaz; kota diliyle yazılır", () => {
  assert.doesNotMatch(src, /Sınırsız soru( ve deneme)?[^a-zçğıöşü]/);
});

test("kalan işlevler duruyor: Konu özeti sekmesi, soru onay/red, benzer hazır soru", () => {
  assert.match(src, /\["uret", "Konu özeti"\]/);
  assert.match(src, /soruOnay\(d\)/);
  assert.match(src, /function benzerSorular\(/);
});
