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

/* ---- Metinler koddaki gerçek davranışla aynı şeyi söyler (kod değişirse bu denetimler kalır, metin de güncellenir) ---- */
const INDEX = oku("index.html"), HESAP = oku("functions/api/hesap/[[yol]].js"), ORTAK = oku("lib/ortak.js");
const metin = k => { const i = INDEX.indexOf(`"${k}": { t:`), sonraki = INDEX.slice(i + 10).search(/\n\s+"[a-z-]+": \{ t:/); assert.ok(i > 0 && sonraki > 0, k); return INDEX.slice(i, i + 10 + sonraki); };
const kvkk = metin("kvkk"), cerez = metin("cerez"), kosul = metin("kosullar"), giz = oku("gizlilik/index.html"), sil = oku("hesap-silme/index.html"), HEPSI = [kvkk, cerez, kosul, giz, sil];
test("eski cümleler hiçbir metinde yok: üyelik açılmamış gibi, şifre, Google Fonts'tan yükleme, doğrulanmamış standart sözleşme", () => {
  for (const m of HEPSI) { assert.doesNotMatch(m, /Üyelik sistemi açıl/); assert.doesNotMatch(m, /şifreni korumak/); assert.doesNotMatch(m, /Google Fonts üzerinden/); assert.doesNotMatch(m, /standart sözleşme/i); }
});
test("giriş: kod 10 dakika, oturum 60 gün, Google'dan yalnız ad, e-posta ve kimlik saklanır", () => {
  assert.match(HESAP, /KOD_OMRU_MS = 10 \* 60000/); assert.match(ORTAK, /OTURUM_GUN = 60;/); assert.match(kvkk, /10 dakika/); assert.match(kvkk, /60 gün/); assert.match(cerez, /60 gün/); assert.match(cerez, /en çok 10 dakika/);
  assert.match(HESAP, /scope: "openid email profile"/); assert.match(ORTAK, /kullanici \(id TEXT PRIMARY KEY, eposta TEXT UNIQUE, ad TEXT, google TEXT UNIQUE, olusturma INTEGER, son INTEGER\)/); assert.match(kvkk, /Google hesap kimliğin/);
  const cerezler = new Set([...(HESAP + ORTAK).matchAll(/cerezYaz\("(\w+)"/g)].map(x => x[1])); assert.deepEqual([...cerezler].sort(), ["ake_g", "ake_s"]); for (const c of cerezler) assert.ok(cerez.includes(c), c);
});
test("silme: sipariş kaydı ad ve e-postayla kalır, metinler bunu açıkça yazar", () => {
  const b = HESAP.slice(HESAP.indexOf('ad === "sil"')); assert.doesNotMatch(b, /(DELETE FROM|UPDATE) siparis/, "sipariş silinmeye başlarsa metin de değişmeli"); assert.match(b, /UPDATE kod SET kid = 'silindi'/);
  for (const m of [kvkk, sil]) assert.match(m, /Sipariş kaydı:<\/b> web'den satın aldıysan ad, soyad, e-posta/); for (const m of [kvkk, sil]) { assert.match(m, /en çok 30 gün/); assert.match(m, /takma kimlikle/); }
  assert.match(INDEX, /Bu cihazdaki kopya silinmez/); assert.match(sil, /Cihazındaki kopya/);
});
test("AI: isteğe ad, e-posta, kimlik eklenmez; gönderilen öğrenci bilgisi metinde yazılıdır", () => {
  const i = INDEX.indexOf("function studentCtx()"), f = INDEX.slice(i, INDEX.indexOf("\n}", i)); assert.doesNotMatch(f, /p\.name|eposta|HESAP/); for (const a of ["ALAN", "p.hedef", "daysLeft", "p.gunluk", "weakTopics"]) assert.ok(f.includes(a), a);
  assert.match(kvkk, /Alanın, yazdıysan hedefin, günlük soru hedefin, sınava kalan gün ve en düşük başarılı konuların/); assert.match(INDEX, /UI\.chat\.slice\(-30\)/); assert.match(kvkk, /son 30 mesaj/); assert.match(oku("functions/api/ai.js"), /msgs\.slice\(-20\)/); assert.match(kvkk, /en çok 20 son mesaj/);
});
test("ödeme: web satışı ve mağaza kapalıyken metinler kapalı der", () => {
  const acik = /satis:\s*"acik"/.test(oku("ayar.js")); assert.equal(acik, false, "satış açılırsa /gizlilik/ metni de değişmeli"); assert.match(giz, /Yeni paket satışı şu an kapalıdır/); assert.match(kvkk, /satisAcik\(\) \? "" : " Yeni paket satışı şu an kapalıdır/); assert.match(oku("lib/magaza.js"), /: "kapali"/); for (const m of [kvkk, giz]) assert.match(m, /App Store ve Google Play üzerinden satış şu an kapalıdır/);
});
test("yazı tipleri: hiçbir sayfa dış adresten yazı tipi, betik ya da stil istemez; güvenlik başlığı da izin vermez", () => {
  for (const y of ["index.html", "gizlilik/index.html", "hesap-silme/index.html", "sss/index.html", "matematik-yks-sorulari/index.html"]) { const h = oku(y); assert.doesNotMatch(h, /fonts\.(googleapis|gstatic)\.com/, y); assert.doesNotMatch(h, /<(script|link rel="stylesheet")[^>]+(src|href)="https?:/, y); }
  assert.match(oku("_headers"), /font-src 'self' data:;/); assert.match(cerez, /Google Fonts'a ya da başka bir siteye istek gitmez/);
});
test("beş metnin tarihi aynıdır ve yeni logo kullanılır", () => {
  const t = /guncellemeKisisel: "([^"]+)"/.exec(oku("ayar.js"))[1]; for (const m of [giz, sil]) { assert.equal(/data-yasal-tarih>([^<]+)</.exec(m)[1], t); assert.ok(m.includes('viewBox="0 0 227 100"'), "onaylı AKE yazısı"); assert.doesNotMatch(m, /FAQPage/); }
  for (const m of [kvkk, cerez, kosul]) assert.match(m, /g: "guncellemeKisisel"/);
});
