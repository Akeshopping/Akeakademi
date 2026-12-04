// Eski sürümden geçiş: yerel ilerleme var ama ake.sahip yok (sahibi bilinmiyor) · gerçek tarayıcı, gerçek index.html, SENTETİK arka uç.
// Çalıştırma: node tests/hesap-eski-surum-gecis.mjs   (Playwright + chromium gerekir; CHROME_YOLU ile tarayıcı yolu verilebilir)
import { sunucuBaslat, tarayici, giris, yaz, yerelAd, bekle, sonuc } from "./yardimci/hesap-sentetik.mjs";
const { t, bitir } = sonuc(); const sv = await sunucuBaslat(); const url = `http://127.0.0.1:${sv.port}/`;
const stashlar = sf => sf.evaluate(() => Object.keys(localStorage).filter(k => k.startsWith("ake.yedek.bilinmeyen.")));
const stashAd = sf => sf.evaluate(() => { const k = Object.keys(localStorage).find(k => k.startsWith("ake.yedek.bilinmeyen.")); if (!k) return null; try { return JSON.parse(localStorage.getItem(k)).state.profile.name } catch (e) { return "bozuk" } });

/* Eski sürümün bıraktığı yerel kayıt: A'ya ait ilerleme, güncel upd değerleri, ake.sahip YOK */
const ESKI = () => { if (window.top !== window || sessionStorage.getItem("__eski")) return; sessionStorage.setItem("__eski", "1"); const now = Date.now(); localStorage.setItem("ake.state", JSON.stringify({ v: 1, upd: { profile: now - 1000, stats: now - 500 }, profile: { name: "ESKİ A", alan: "SAY", hedef: "Tıp", gunluk: 40, examDate: "2027-06-19", ok: true }, ans: { "mat-1": { c: 1, ts: now - 500 } }, topic: {}, daily: {}, para: { times: [], c: 0, w: 0 }, exams: [], mistakes: {}, cards: {}, myCards: [], plan: { tasks: [] }, aiQs: [], reports: {}, badges: {}, tr: {}, td: {} })); localStorage.removeItem("ake.sahip"); };

/* 1) KIRMIZI: oturumsuz, sahibi bilinmeyen veri varken B ilk kez giriş yapıyor */
{ const b = await tarayici(ESKI); await b.sf.goto(url); await bekle(b.sf, 1500);
  t("0 önkoşul: eski kayıt yüklendi, sahip anahtarı yok", (await yerelAd(b.sf)) === "ESKİ A" && (await b.sf.evaluate(() => localStorage.getItem("ake.sahip"))) === null);
  await giris(b.sf, "b@x.com"); await bekle(b.sf, 1500);
  t("1 B hesabına sahibi bilinmeyen (A'ya ait) veri yazılmadı", sv.ad("u-b") !== "ESKİ A", String(sv.ad("u-b")));
  t("2 B oturumunda eski veri görünmüyor", (await yerelAd(b.sf)) !== "ESKİ A", await yerelAd(b.sf));
  t("3 eski veri kaybolmadı: ayrı ve güvenli saklandı", (await stashAd(b.sf)) === "ESKİ A", String(await stashAd(b.sf)));
  t("4 kullanıcıya açık içe alma kartı gösteriliyor", await b.sf.evaluate(() => { location.hash = "#hesap"; render(); return /eski ilerleme|sahibi bilinmeyen|hesapsız/i.test(document.body.innerText) && !!document.querySelector('[data-a="eskiVeriIceAl"]'); }));
  /* B kendi verisini yazıp çıkıp tekrar girse de eski veri durur */
  await yaz(b.sf, "B KİŞİSİ"); await bekle(b.sf, 300); await b.sf.evaluate(() => ACT.cikis()); await bekle(b.sf, 800); await giris(b.sf, "b@x.com"); await bekle(b.sf, 1200);
  t("5 yeniden girişte de eski veri yerinde ve B'ye karışmadı", (await stashAd(b.sf)) === "ESKİ A" && sv.ad("u-b") === "B KİŞİSİ", `${await stashAd(b.sf)} / ${sv.ad("u-b")}`);
  /* açık içe alma: kullanıcı onaylarsa hesaba aktarılır, onaylamazsa hiçbir şey olmaz */
  await b.sf.evaluate(() => { location.hash = "#hesap"; render(); });
  await b.sf.evaluate(() => ACT.eskiVeriIceAl()); await bekle(b.sf, 300);
  t("6 içe alma onay ister; onay gelmeden hesaba yazılmaz", sv.ad("u-b") === "B KİŞİSİ" && (await stashAd(b.sf)) === "ESKİ A");
  await b.sf.evaluate(() => ACT.eskiVeriOnayla()); await bekle(b.sf, 1500);
  const iceri = await b.sf.evaluate(() => ({ ans: Object.keys(S.ans), ad: S.profile.name }));
  t("7 onaydan sonra eski ilerleme hesaba alındı ve ayrı kopya temizlendi", iceri.ans.includes("mat-1") && (await stashlar(b.sf)).length === 0 && !!sv.veri["u-b"].stats, JSON.stringify(iceri) + JSON.stringify(Object.keys(sv.veri["u-b"] || {})));
  t("8 sayfa hatası yok", b.hatalar.length === 0, b.hatalar.join("|")); await b.kapat(); }

/* 2) Kullanıcı 'Sil' derse eski kopya silinir; 'Sonra' derse durur */
{ sv.veri = {}; const b = await tarayici(ESKI); await b.sf.goto(url); await bekle(b.sf, 1200); await giris(b.sf, "c@x.com"); await bekle(b.sf, 1000);
  await b.sf.evaluate(() => ACT.eskiVeriSil()); await bekle(b.sf, 200);
  t("9 silme de onay ister; onaysız silinmez", (await stashlar(b.sf)).length === 1);
  await b.sf.evaluate(() => ACT.eskiVeriOnayla()); await bekle(b.sf, 300);
  t("10 onaylı silme kopyayı kaldırır", (await stashlar(b.sf)).length === 0); await b.kapat(); }

/* 3) KORUMA: gerçekten yeni misafir (bu sürümle başlamış) ilerlemesi ilk hesaba taşınır, kart/ayrı kopya çıkmaz */
{ sv.veri = {}; const b = await tarayici(); await b.sf.goto(url); await bekle(b.sf, 1500);
  t("11 yeni kurulumda misafir damgası konur", (await b.sf.evaluate(() => localStorage.getItem("ake.sahip"))) === "misafir");
  await yaz(b.sf, "MİSAFİR"); await giris(b.sf, "d@x.com"); await bekle(b.sf, 1500);
  t("12 misafir ilerlemesi ilk hesaba taşındı", sv.ad("u-d") === "MİSAFİR", String(sv.ad("u-d")));
  t("13 ayrı eski-veri kopyası ve kart yok", (await stashlar(b.sf)).length === 0 && await b.sf.evaluate(() => { location.hash = "#hesap"; render(); return !document.querySelector('[data-a="eskiVeriIceAl"]'); }));
  t("14 sahip artık d hesabı", (await b.sf.evaluate(() => localStorage.getItem("ake.sahip"))) === "u-d"); await b.kapat(); }

/* 4) Eski sürümden gelen ama BOŞ yerel kayıt: korunacak veri yok, doğrudan devralınır */
{ sv.veri = {}; const b = await tarayici(() => { localStorage.removeItem("ake.state"); localStorage.removeItem("ake.sahip"); }); await b.sf.goto(url); await bekle(b.sf, 1200); await giris(b.sf, "e@x.com"); await bekle(b.sf, 800);
  t("15 boş yerel kayıtta ayrı kopya oluşmaz", (await stashlar(b.sf)).length === 0); await b.kapat(); }
bitir(() => sv.kapat());
