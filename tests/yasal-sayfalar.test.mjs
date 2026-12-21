// Mağaza (Google Play / App Store) için herkese açık gizlilik ve hesap silme adresleri: sayfalar var, korumasız, site haritasında,
// içerik koddaki gerçek davranışla uyumlu (silme ucu, iletişim e-postası, mobil düğme).
import test from "node:test"; import assert from "node:assert/strict"; import { readFileSync, existsSync } from "node:fs";
import { korunanMi } from "../lib/yol-koruma.js";
const oku = y => readFileSync(new URL("../" + y, import.meta.url), "utf8");
const EPOSTA = (oku("ayar.js").match(/eposta:\s*"([^"]+)"/) || [])[1];
for (const [yol, aranan] of [["gizlilik", /Gizlilik Politikası/], ["hesap-silme", /Hesap silme/]]) {
  test(`/${yol}/ herkese açık, tam sayfa, canonical ve iletişim doğru`, () => {
    assert.ok(existsSync(new URL(`../${yol}/index.html`, import.meta.url)));
    assert.equal(korunanMi(`/${yol}/`), false, "koruma 404'ü bu adresi kapatmamalı");
    const h = oku(`${yol}/index.html`);
    assert.match(h, aranan); assert.ok(h.includes(`https://akeakademi.com/${yol}/`), "canonical");
    assert.ok(h.includes(EPOSTA), "ayar.js'deki iletişim e-postası");
    assert.ok(!/\[[A-ZÇĞİÖŞÜ ]{3,}\]/.test(h), "doldurulmamış köşeli yer tutucu yok");
    assert.ok(oku("sitemap.xml").includes(`https://akeakademi.com/${yol}/`), "site haritasında");
    assert.ok(oku("_headers").includes(`/${yol}/*`), "_headers önbellek kuralı");
  });
}
test("hesap silme sayfası gerçek davranışı anlatır: web düğmesi, mobil düğme, silinen/kalan veri", () => {
  const h = oku("hesap-silme/index.html");
  assert.ok(oku("index.html").includes("Hesabımı sil") && h.includes("Hesabımı sil"));
  assert.ok(oku("mobile/lib/ui/ayarlar.dart").includes("'Hesabımı sil'"), "mobil düğme adı sayfayla aynı");
  assert.ok(oku("functions/api/hesap/[[yol]].js").includes('ad === "sil"'), "sunucu silme ucu var");
  assert.match(h, /kalabilir/i); assert.match(h, /bonel/i); assert.match(h, /30 gün/);
});
test("gizlilik sayfası KVKK metnine ve hesap silmeye bağlanır; reklam/takip çerezi iddiası yerel politikayla aynı", () => {
  const h = oku("gizlilik/index.html");
  assert.ok(h.includes("/#kvkk") && h.includes("/hesap-silme/"));
  assert.match(h, /Reklam veya takip çerezi kullanmıyoruz/); assert.match(oku("index.html"), /Site reklam veya takip çerezi kullanmaz/);
});
test("uygulama içi gizlilik/koşullar metni güncel: 'üyelik sistemi açıldığında/açılana kadar' ifadesi ve parola/şifre iddiası yok; hesap silme ve /gizlilik/ bağlantıları var", () => {
  const h = oku("index.html");
  assert.ok(!/Üyelik sistemi (açıldığında|açılana kadar)/.test(h), "eski ifade kalmadı");
  assert.ok(!h.includes("şifreni korumak"), "parolasız girişte şifre sorumluluğu yazmaz");
  assert.ok(h.includes('href="/hesap-silme/"') && h.includes('href="/gizlilik/"'));
});
test("gizlilik beyanı gerçek kodla uyumlu: dışarıdan yazı tipi yüklenmiyorsa 'Google Fonts' iddiası yok; AI içeriği (görsel + çalışma özeti) ve sağlayıcı açıkça yazılı", () => {
  const dis = ["index.html", "sw.js", "gizlilik/index.html", "hesap-silme/index.html", "_headers"].some(f => /fonts\.(googleapis|gstatic)\.com/.test(oku(f)));
  const metinler = oku("gizlilik/index.html") + oku("index.html");
  if (!dis) assert.ok(!/Google Fonts/.test(metinler), "kodda dış yazı tipi yok ama metin Google Fonts diyor");
  const g = oku("gizlilik/index.html");
  assert.match(g, /soru fotoğrafı/); assert.match(g, /Anthropic/); assert.match(g, /deneme sonucun/); assert.match(g, /sunucumuzda saklanmaz/);
  assert.ok(!/AI mesaj sayısı\.<\/li>[\s\S]{0,40}yalnız AI öğretmene yazdığın metin/.test(g));
  /* kod tarafı: AI ucu görseli/metni D1'e yazmaz (yalnız sayaç ve gider) */
  const ai = oku("functions/api/ai.js"); assert.ok(!/INSERT INTO [a-z_]*\s*\([^)]*(content|messages|image|data)/i.test(ai), "AI ucu içerik saklıyor olabilir");
});
