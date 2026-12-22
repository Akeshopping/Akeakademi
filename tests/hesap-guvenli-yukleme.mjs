// Sahip kontrolü bitene kadar B'nin ekranında A'nın yerel ilerlemesi/adı GÖRÜNMEMELİ (yavaş /ben, yavaş /veri, depolama hatasıyla kilitli geçiş).
// Her 40 ms'de ekran metni örneklenir; hiçbir örnekte "ESKIAAA" geçmemeli. Gerçek tarayıcı + gerçek index.html + SENTETİK arka uç.
// Çalıştırma: node tests/hesap-guvenli-yukleme.mjs
import { sunucuBaslat, tarayici, bekle, oturumKur, sonuc } from "./yardimci/hesap-sentetik.mjs";
const { t, bitir } = sonuc(); const sv = await sunucuBaslat(); const url = `http://127.0.0.1:${sv.port}/`;
/* Tanık metin hem addır hem bugünün plan görevi: Eşik 2.1 ana sayfası adı yazmaz, plan görevini yazar (olumsuz kontroller boşa düşmesin). */
/* init betikleri serileştirilir: dış değişken kullanamaz */
const KUR = (sahip) => () => { const o = Storage.prototype.setItem; Storage.prototype.setItem = function (k, v) { if (window.__hata && window.__hata(k)) throw new DOMException("Kota doldu", "QuotaExceededError"); return o.call(this, k, v); };
  if (window.top !== window) return; window.__g = []; setInterval(() => { try { window.__g.push(document.body ? document.body.innerText : ""); } catch (e) { } }, 40);
  if (sessionStorage.getItem("__eski")) return; sessionStorage.setItem("__eski", "1"); const n = Date.now();
  localStorage.setItem("ake.state", JSON.stringify({ v: 1, upd: { profile: n - 1000, stats: n - 500, plan: n - 500 }, plan: { tasks: [{ id: "g1", day: (new Date().getDay() + 6) % 7, text: "ESKIAAA görevi", s: "mat", min: 20, done: false }] }, profile: { name: "ESKIAAA", alan: "SAY", hedef: "", gunluk: 40, examDate: "2027-06-19", ok: true }, ans: { "mat-1": { c: 1, ts: n - 500 } } }));
  if (sahip) localStorage.setItem("ake.sahip", sahip); else localStorage.removeItem("ake.sahip"); };
const baslat = async (sahip, kurulum) => { sv.veri = {}; sv.oturum = {}; sv.benGecikme = 0; sv.veriGecikme = 0; sv.benHata = false; sv.putSayisi = 0;
  const init = `(${KUR.toString()})(${JSON.stringify(sahip)})()`; const b = await tarayici(); await b.sf.addInitScript(init); if (kurulum) await kurulum(b); return b; };
const gorulen = (sf, ad = "ESKIAAA") => sf.evaluate(ad => (window.__g || []).filter(x => x.toLowerCase().includes(ad.toLowerCase())).length, ad);
const toplam = sf => sf.evaluate(() => (window.__g || []).length);

/* 0) POZİTİF KONTROL: oturumsuz cihazda A'nın adı gerçekten ekranda görünür (test bu metni yakalayabiliyor) */
{ const b = await baslat("u-a"); await b.sf.goto(url + "#bugun"); await bekle(b.sf, 2000);
  t("0 pozitif kontrol: oturumsuz (401) cihazda yerel ilerleme kontrol bitince görünür", (await gorulen(b.sf)) > 0, "örnek: " + await toplam(b.sf)); await b.kapat(); }

/* 1) B'nin çerezi açık, /ben 2.5 sn gecikiyor: bu sürede A'nın adı görünmemeli */
{ const b = await baslat("u-a", b => oturumKur(sv, b.c, "b@x.com")); sv.benGecikme = 2500; await b.sf.goto(url + "#bugun"); await bekle(b.sf, 1800);
  t("1a /ben beklenirken A'nın adı hiç görünmedi", (await gorulen(b.sf)) === 0 && (await toplam(b.sf)) > 10, "görülen " + await gorulen(b.sf));
  t("1b bu sırada güvenli yükleme görünümü var", await b.sf.evaluate(() => window.__g.some(x => /kontrol ediliyor/i.test(x))));
  await bekle(b.sf, 2500);
  t("1c kontrol bitince de B ekranında A'nın adı yok (B boş başlar)", (await gorulen(b.sf)) === 0 && await b.sf.evaluate(() => !!HESAP.user && S.profile.name !== "ESKIAAA"));
  t("1d A'nın verisi A'ya ait kopyada saklı", await b.sf.evaluate(() => !!localStorage.getItem("ake.yedek.u-a")));
  t("1e sayfa hatası yok", b.hatalar.length === 0, b.hatalar.join("|")); await b.kapat(); }

/* 2) /ben hızlı, /veri 3 sn gecikiyor: B ekranında A'nın adı hiç görünmemeli */
{ const b = await baslat("u-a", b => oturumKur(sv, b.c, "b@x.com")); sv.veriGecikme = 3000; await b.sf.goto(url + "#bugun"); await bekle(b.sf, 4500);
  t("2 /veri beklenirken de B ekranında A'nın adı hiç görünmedi", (await gorulen(b.sf)) === 0 && (await toplam(b.sf)) > 20); await b.kapat(); }

/* 3) sahibi bilinmeyen eski kayıt (ake.sahip yok) + B çerezi + yavaş /ben: görünmemeli */
{ const b = await baslat(null, b => oturumKur(sv, b.c, "b@x.com")); sv.benGecikme = 2000; await b.sf.goto(url + "#bugun"); await bekle(b.sf, 3500);
  t("3 sahibi bilinmeyen kayıt da B ekranında görünmedi", (await gorulen(b.sf)) === 0 && (await toplam(b.sf)) > 10); await b.kapat(); }

/* 4) depolama hatasıyla kilitlenen geçiş: A verisi B ekranında görünmemeli, kilit görünümü + tekrar dene */
{ const b = await baslat("u-a", b => oturumKur(sv, b.c, "b@x.com")); await b.sf.addInitScript(() => { window.__hata = k => k.startsWith("ake.yedek."); });
  await b.sf.goto(url + "#bugun"); await bekle(b.sf, 2500);
  t("4a kilitli geçişte A'nın adı B ekranında hiç görünmedi", (await gorulen(b.sf)) === 0 && (await toplam(b.sf)) > 20, "görülen " + await gorulen(b.sf));
  t("4b kilit görünümü: uyarı + tekrar dene + çıkış", await b.sf.evaluate(() => /Eşitleme durduruldu/.test(document.body.innerText) && !!document.querySelector('[data-a="kilitTekrar"]') && !!document.querySelector('[data-a="cikis"]')));
  t("4c kilitliyken hiçbir şey B hesabına gönderilmedi", sv.putSayisi === 0 && !sv.veri["u-b"]);
  await b.sf.evaluate(() => { window.__hata = null; }); await b.sf.evaluate(() => ACT.kilitTekrar()); await bekle(b.sf, 1500);
  const d = await b.sf.evaluate(() => ({ kilit: !!HESAP.kilit, ad: S.profile.name, sahip: localStorage.getItem("ake.sahip"), yedek: !!localStorage.getItem("ake.yedek.u-a"), metin: /eskiaaa/i.test(document.body.innerText) }));
  t("4d yazma düzelince tekrar dene geçişi tamamlar: B boş, A kopyası saklı, ekranda A yok", !d.kilit && d.ad !== "ESKIAAA" && d.sahip === "u-b" && d.yedek && !d.metin, JSON.stringify(d)); await b.kapat(); }

/* 5) /ben başarısız (ağ yok), üretim ana makinesinde (akeakademi.com → yerel sunucu; geliştirme ana makinesi bu durumda "yok" sayılır): doğrulanana kadar veri gösterilmez */
{ sv.veri = {}; sv.oturum = {}; sv.benHata = true; const init = `(${KUR.toString()})("u-a")()`;
  const b = await tarayici(null, { args: ["--host-resolver-rules=MAP akeakademi.com 127.0.0.1"] }); await b.sf.addInitScript(init); await oturumKur(sv, b.c, "b@x.com", "akeakademi.com");
  await b.sf.goto(`http://akeakademi.com:${sv.port}/#bugun`); await bekle(b.sf, 2500);
  t("5a doğrulanamayan oturumda A'nın adı görünmedi, 'tekrar dene / çevrimdışı devam' var", (await gorulen(b.sf)) === 0 && await b.sf.evaluate(() => !!document.querySelector('[data-a="sahipKontrolAtla"]') && !!document.querySelector('[data-a="hesapTekrarDene"]')));
  sv.benHata = false; await b.sf.evaluate(() => ACT.hesapTekrarDene()); await bekle(b.sf, 1500);
  t("5b tekrar dene başarılı olunca sahip uyumu çalışır, B ekranında A yok", (await gorulen(b.sf)) === 0 && await b.sf.evaluate(() => !!HESAP.user && S.profile.name !== "ESKIAAA" && !!localStorage.getItem("ake.yedek.u-a")));
  await b.kapat(); }
{ sv.veri = {}; sv.oturum = {}; sv.benHata = true; const init = `(${KUR.toString()})("u-a")()`;
  const b = await tarayici(null, { args: ["--host-resolver-rules=MAP akeakademi.com 127.0.0.1"] }); await b.sf.addInitScript(init); await oturumKur(sv, b.c, "b@x.com", "akeakademi.com");
  await b.sf.goto(`http://akeakademi.com:${sv.port}/#bugun`); await bekle(b.sf, 2000); await b.sf.evaluate(() => ACT.sahipKontrolAtla()); await bekle(b.sf, 400);
  t("5c bilerek çevrimdışı devam edince yerel ilerleme görünür", await b.sf.evaluate(() => /eskiaaa/i.test(document.body.innerText))); await b.kapat(); sv.benHata = false; }

/* 6) KORUMA: gerçek misafir (bu sürümle yeni) verisi kontrolü beklemeden görünür; boş cihazda perde yok */
{ const b = await baslat("misafir", b => oturumKur(sv, b.c, "m@x.com")); sv.benGecikme = 2000; await b.sf.goto(url + "#bugun"); await bekle(b.sf, 1200);
  t("6a misafir verisi perdesiz görünür", (await gorulen(b.sf)) > 0); await b.kapat(); }
{ sv.benGecikme = 2000; const b = await tarayici(); await b.sf.addInitScript(() => { if (window.top === window) { window.__g = []; setInterval(() => window.__g.push(document.body ? document.body.innerText : ""), 40); } }); await oturumKur(sv, b.c, "n@x.com"); await b.sf.goto(url + "#bugun"); await bekle(b.sf, 1000);
  t("6b boş cihazda güvenli yükleme perdesi çıkmaz", !(await b.sf.evaluate(() => window.__g.some(x => /kontrol ediliyor/i.test(x))))); await b.kapat(); }
bitir(() => sv.kapat());
