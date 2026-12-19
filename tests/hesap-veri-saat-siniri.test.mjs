// Hesap verisi senkronu · eski (_b'siz) yazma yolunda istemci saati sınırı: ileri tarihli _u hesabı kilitleyemez.
import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const kaynak = readFileSync(new URL("../functions/api/hesap/[[yol]].js", import.meta.url), "utf8");

test("veri PUT (eski yol): _u sunucu saatinin en çok 10 dk ilerisine çekilir, geçmiş değere dokunulmaz", () => {
  const m = /const yeniU = (.+);/.exec(kaynak);
  assert.ok(m, "yeniU satırı bulunamadı");
  const hesapla = (o, simdi) => { const Date_ = { now: () => simdi }; return new Function("o", "Date", `return ${m[1]};`)(o, Date_); };
  const simdi = 1_800_000_000_000;
  assert.equal(hesapla({ _u: simdi + 10 * 365 * 864e5 }, simdi), simdi + 600000, "yıllarca ileri _u sınırlanmalı");
  assert.equal(hesapla({ _u: simdi - 5000 }, simdi), simdi - 5000, "geçmiş _u değişmemeli");
  assert.equal(hesapla({}, simdi), simdi, "_u yoksa sunucu saati");
  assert.equal(hesapla({ _u: "x" }, simdi), simdi, "sayı olmayan _u sunucu saatine düşer");
});
