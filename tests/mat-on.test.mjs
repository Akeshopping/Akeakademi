// Düz yazılmış üst/alt simge ve kök (x^2, 10^-5, t_çıkış, √(…)) için görünüm dönüştürücüsü matOn: web (index.html) ve mobil (mat_metin.dart)
// AYNI kuralı uygular; ortak test verisi tests/fixtures/mat-on.json (mobil test de aynı dosyayı okur). Kaynak metin değişmez, yalnız görünüm.
import test from "node:test"; import assert from "node:assert/strict"; import { readFileSync } from "node:fs";
const html = readFileSync(new URL("../index.html", import.meta.url), "utf8");
const kaynak = html.slice(html.indexOf("/*matOn:başla*/"), html.indexOf("/*matOn:bitir*/"));
const matOn = new Function(kaynak + "; return matOn;")();
const vaka = JSON.parse(readFileSync(new URL("./fixtures/mat-on.json", import.meta.url), "utf8"));
test("matOn ortak test verisi: her vaka beklenen işaretlemeyi üretir", () => { for (const v of vaka) assert.equal(matOn(v.giris), v.cikis, JSON.stringify(v.giris)); });
test("matOn yinelenebilir: çıktısı tekrar işlenince değişmez", () => { for (const v of vaka) assert.equal(matOn(matOn(v.giris)), matOn(v.giris), JSON.stringify(v.giris)); });
test("matOn yalnız işaretleme ekler: işaretleme çıkarılınca harfler korunur (− yalnız üst simge işaretinde - yerine geçer)", () => {
  const sade = t => t.replace(/[{}]/g, "").replace(/−/g, "-");
  for (const v of vaka) { const g = v.giris.replace(/[{}]/g, "").replace(/[()]/g, "").replace(/−/g, "-"); const c = sade(matOn(v.giris)).replace(/[()]/g, ""); assert.equal(c, g, JSON.stringify(v.giris)); }
});
test("fq düz yazılmış simgeleri gerçek üst/alt simge ve köke çevirir", () => {
  const fq = new Function("esc", kaynak + `; return function(s){ return esc(matOn(s)).replace(/\\^\\{([^}]*)\\}/g, "<sup>$1</sup>").replace(/_\\{([^}]*)\\}/g, "<sub>$1</sub>").replace(/√\\{([^}]*)\\}/g, '√<span class="ov">$1</span>'); };`)(s => String(s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c])));
  assert.equal(fq("x^2 + t_çıkış"), "x<sup>2</sup> + t<sub>çıkış</sub>");
  assert.equal(fq("√(1,6×10^-3)"), '√<span class="ov">1,6×10<sup>−3</sup></span>');
});
