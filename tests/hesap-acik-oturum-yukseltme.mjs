// Açık oturumla yükseltme: ake.state dolu, ake.sahip yok, B'nin oturum çerezi zaten açık, sayfa normal URL'den yükleniyor (giris=ok YOK).
// Eski veri B'ye atanmamalı/gönderilmemeli; sahibi bilinmeyen kopyaya alınıp kullanıcı onayı beklenmeli. Gerçek misafir akışı sürmeli.
// Gerçek tarayıcı + gerçek index.html + SENTETİK arka uç. Çalıştırma: node tests/hesap-acik-oturum-yukseltme.mjs
import { sunucuBaslat, tarayici, giris, yaz, bekle, oturumKur, sonuc } from "./yardimci/hesap-sentetik.mjs";
const { t, bitir } = sonuc(); const sv = await sunucuBaslat(); const url = `http://127.0.0.1:${sv.port}/`;
const stashlar = sf => sf.evaluate(() => Object.keys(localStorage).filter(k => k.startsWith("ake.yedek.bilinmeyen.")));
const ESKI = () => { if (window.top !== window || sessionStorage.getItem("__eski")) return; sessionStorage.setItem("__eski", "1"); /* iframe/yeniden yükleme eski kaydı ezmesin */ const n = Date.now(); localStorage.setItem("ake.state", JSON.stringify({ v: 1, upd: { profile: n - 1000, stats: n - 500 }, profile: { name: "ESKİ A", alan: "SAY", hedef: "", gunluk: 40, examDate: "2027-06-19", ok: true }, ans: { "mat-1": { c: 1, ts: n - 500 } } })); localStorage.removeItem("ake.sahip"); };
const veriVar = (ad) => Object.values(sv.veri).some(d => JSON.stringify(d).includes(ad));

for (const [ad, yol] of [["normal URL", ""], ["Google dönüşü #giris=ok", "#giris=ok"]]) {
  sv.veri = {}; sv.oturum = {}; sv.putSayisi = 0; const b = await tarayici(ESKI); await oturumKur(sv, b.c, "b@x.com"); await b.sf.goto(url + yol); await bekle(b.sf, 2000);
  const d = await b.sf.evaluate(() => ({ ad: S.profile.name, sahip: localStorage.getItem("ake.sahip"), giris: !!HESAP.user, ans: Object.keys(S.ans) }));
  t(`1 [${ad}] açık oturum B'nin hesabına sahibi bilinmeyen eski veri gönderilmedi`, !veriVar("ESKİ A") && !veriVar("mat-1"), JSON.stringify(Object.keys(sv.veri)));
  t(`2 [${ad}] eski veri B'ye atanmadı: bellekte yok, sahip B`, d.giris && d.ad !== "ESKİ A" && d.ans.length === 0 && d.sahip === "u-b", JSON.stringify(d));
  t(`3 [${ad}] eski veri sahibi bilinmeyen kopyada duruyor`, (await stashlar(b.sf)).length === 1);
  t(`4 [${ad}] açık kullanıcı onayı bekleniyor (kart var, hiçbir şey otomatik alınmadı)`, await b.sf.evaluate(() => { location.hash = "#hesap"; render(); return !!document.querySelector('[data-a="eskiVeriIceAl"]'); }) && !veriVar("mat-1"));
  await b.sf.evaluate(() => { flush(); }); await bekle(b.sf, 500);
  t(`5 [${ad}] sonradan flush da göndermedi`, !veriVar("ESKİ A") && !veriVar("mat-1"));
  t(`6 [${ad}] sayfa hatası yok`, b.hatalar.length === 0, b.hatalar.join("|")); await b.kapat(); }

/* Koruma: gerçek yeni kurulum (yerel kayıt yok) + açık oturum → misafir damgası, hesabı devralır, ayrı kopya yok */
{ sv.veri = {}; sv.oturum = {}; const b = await tarayici(); await oturumKur(sv, b.c, "m@x.com"); await b.sf.goto(url); await bekle(b.sf, 1500);
  await yaz(b.sf, "YENİ MİSAFİR"); await b.sf.evaluate(() => flush()); await bekle(b.sf, 800);
  t("7 yeni kurulumda ayrı kopya çıkmaz, sahip hesap", (await stashlar(b.sf)).length === 0 && (await b.sf.evaluate(() => localStorage.getItem("ake.sahip"))) === "u-m"); await b.kapat(); }
/* Koruma: boş eski kayıt (korunacak veri yok) devralınır */
{ sv.veri = {}; sv.oturum = {}; const b = await tarayici(() => { localStorage.setItem("ake.state", JSON.stringify({ v: 1, upd: {} })); localStorage.removeItem("ake.sahip"); }); await oturumKur(sv, b.c, "e@x.com"); await b.sf.goto(url); await bekle(b.sf, 1500);
  t("8 boş eski kayıtta ayrı kopya çıkmaz", (await stashlar(b.sf)).length === 0); await b.kapat(); }
/* Koruma: normal hesap sahibi geri dönüşü (sahip = hesap) etkilenmez */
{ sv.veri = {}; sv.oturum = {}; const b = await tarayici(() => { if (!localStorage.getItem("ake.state")) { localStorage.setItem("ake.state", JSON.stringify({ v: 1, upd: { profile: Date.now() }, profile: { name: "BENİM", ok: true } })); localStorage.setItem("ake.sahip", "u-o"); } }); await oturumKur(sv, b.c, "o@x.com"); await b.sf.goto(url); await bekle(b.sf, 1800);
  t("9 sahip zaten hesapsa veri yerinde, ayrı kopya yok, hesaba gider", (await stashlar(b.sf)).length === 0 && (await b.sf.evaluate(() => S.profile.name)) === "BENİM" && sv.ad("u-o") === "BENİM", String(sv.ad("u-o"))); await b.kapat(); }
bitir(() => sv.kapat());
