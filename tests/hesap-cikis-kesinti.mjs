// Çıkış sırasında ağ kesilirse / kayıt 3 sn'den uzun sürerse: kullanıcıya doğru bilgi ver, bekleyen veri A hesabına bağlı kalsın.
// Gerçek tarayıcı + gerçek index.html + SENTETİK arka uç. Çalıştırma: node tests/hesap-cikis-kesinti.mjs
import { sunucuBaslat, tarayici, giris, yaz, bekle, sonuc } from "./yardimci/hesap-sentetik.mjs";
const { t, bitir } = sonuc(); const sv = await sunucuBaslat(); const url = `http://127.0.0.1:${sv.port}/`;
const toast = sf => sf.evaluate(() => UI.toast || "");
const dur = sf => sf.evaluate(() => ({ giris: !!HESAP.user, sahip: localStorage.getItem("ake.sahip"), yerel: (JSON.parse(localStorage.getItem("ake.state") || "{}").profile || {}).name }));
const yeni = async () => { sv.veri = {}; sv.oturum = {}; sv.putHata = 0; sv.putGecikme = 0; sv.cikisHata = false; const b = await tarayici(); await b.sf.goto(url); await bekle(b.sf, 1200); return b; };

/* 1) ağ kesik: çıkış isteği gitmiyor, kayıt da gitmiyor */
{ const b = await yeni(); await giris(b.sf, "a@x.com"); await yaz(b.sf, "A1"); sv.cikisHata = true; sv.putHata = 1;
  await b.sf.evaluate(() => ACT.cikis()); const m = await toast(b.sf), d = await dur(b.sf);
  t("1a çıkış başarısızsa çıkmış gibi davranılmıyor (oturum açık)", d.giris === true, JSON.stringify(d));
  t("1b mesaj çıkışın yapılamadığını ve verinin cihazda durduğunu söylüyor", /Çıkış yapılamadı/.test(m) && /cihazda saklanıyor/.test(m) && !/Çıkış yapıldı/.test(m), m);
  t("1c bekleyen veri A hesabına bağlı yerelde", d.sahip === "u-a" && d.yerel === "A1", JSON.stringify(d));
  sv.cikisHata = false; sv.putHata = 0; await b.sf.evaluate(() => ACT.cikis()); await bekle(b.sf, 300); const d2 = await dur(b.sf);
  t("1d bağlantı gelince çıkış yapılır", d2.giris === false);
  await giris(b.sf, "a@x.com"); await bekle(b.sf, 1500);
  t("1e A tekrar girince bekleyen değişiklik hesaba gider", sv.ad("u-a") === "A1", String(sv.ad("u-a")));
  t("1f sayfa hatası yok", b.hatalar.length === 0, b.hatalar.join("|")); await b.kapat(); }

/* 2) kayıt 3 sn'den uzun sürüyor (yavaş sunucu), çıkış isteği çalışıyor */
{ const b = await yeni(); await giris(b.sf, "a@x.com"); await yaz(b.sf, "A2"); sv.putGecikme = 7000;
  const t0 = Date.now(); await b.sf.evaluate(() => ACT.cikis()); const gecen = Date.now() - t0, m = await toast(b.sf), d = await dur(b.sf);
  t("2a çıkış ~3 sn'de sonuçlanıyor (7 sn'lik kaydı beklemiyor)", gecen >= 2800 && gecen < 5500, gecen + " ms");
  t("2b çıkış yapıldı ve mesaj son değişikliğin ulaştığının DOĞRULANAMADIĞINI söylüyor", d.giris === false && /doğrulanamadı/.test(m) && /a@x\.com/.test(m) && /tekrar girince/.test(m), m);
  t("2c değişiklik A'ya bağlı yerelde duruyor", d.sahip === "u-a" && d.yerel === "A2", JSON.stringify(d));
  sv.putGecikme = 0; await giris(b.sf, "b@x.com"); await bekle(b.sf, 1500);
  t("2d B girince A'nın bekleyen verisi B'ye yazılmadı", !Object.values(sv.veri["u-b"] || {}).some(x => JSON.stringify(x).includes("A2")), JSON.stringify(Object.keys(sv.veri)));
  await b.sf.evaluate(() => ACT.cikis()); await bekle(b.sf, 600); await giris(b.sf, "a@x.com"); await bekle(b.sf, 2000);
  t("2e A geri gelince verisi yerinde ve hesabında", (await dur(b.sf)).yerel === "A2" && sv.ad("u-a") === "A2", String(sv.ad("u-a")));
  await b.kapat(); }

/* 3) sunucu kaydı reddediyor (503), çıkış çalışıyor: bekleyen değişiklik yine A'da kalır */
{ const b = await yeni(); await giris(b.sf, "a@x.com"); await yaz(b.sf, "A3"); sv.putHata = 1;
  await b.sf.evaluate(() => ACT.cikis()); const m = await toast(b.sf), d = await dur(b.sf);
  t("3a çıkış yapıldı, mesaj bekleyen veriyi açıkça söylüyor", d.giris === false && /doğrulanamadı/.test(m), m);
  sv.putHata = 0; await giris(b.sf, "a@x.com"); await bekle(b.sf, 1500);
  t("3b A tekrar girince 503'te kalan değişiklik hesaba ulaşır", sv.ad("u-a") === "A3", String(sv.ad("u-a"))); await b.kapat(); }

/* 4) koruma: her şey yolundayken eski sade mesaj */
{ const b = await yeni(); await giris(b.sf, "a@x.com"); await yaz(b.sf, "A4"); await b.sf.evaluate(() => ACT.cikis()); const m = await toast(b.sf);
  t("4a sorunsuz çıkışta bekleyen-veri uyarısı yok ve veri hesapta", /Çıkış yapıldı\. Bu cihazdaki ilerlemen duruyor/.test(m) && sv.ad("u-a") === "A4", m + " / " + sv.ad("u-a")); await b.kapat(); }
bitir(() => sv.kapat());
