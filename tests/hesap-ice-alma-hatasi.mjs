// "Bu hesaba aktar" sırasında ake.state yazması başarısız olursa: bellek, dirty, zamanlayıcı ve bulut durumu işlem öncesine döner;
// sonradan flush/yeniden bağlantı veriyi göndermez; hata kalkınca kullanıcı yeniden onaylayabilir. Gerçek tarayıcı + gerçek index.html + SENTETİK arka uç.
// Çalıştırma: node tests/hesap-ice-alma-hatasi.mjs
import { sunucuBaslat, tarayici, giris, yaz, bekle, sonuc } from "./yardimci/hesap-sentetik.mjs";
const { t, bitir } = sonuc(); const sv = await sunucuBaslat(); const url = `http://127.0.0.1:${sv.port}/`;
const KUR = () => { const o = Storage.prototype.setItem; Storage.prototype.setItem = function (k, v) { if (window.__hata && window.__hata(k)) throw new DOMException("Kota doldu", "QuotaExceededError"); return o.call(this, k, v); };
  if (window.top !== window || sessionStorage.getItem("__eski")) return; sessionStorage.setItem("__eski", "1"); const n = Date.now();
  localStorage.setItem("ake.state", JSON.stringify({ v: 1, upd: { profile: n - 1000, stats: n - 500 }, profile: { name: "ESKİ A", alan: "SAY", hedef: "", gunluk: 40, examDate: "2027-06-19", ok: true }, ans: { "mat-1": { c: 1, ts: n - 500 } } })); localStorage.removeItem("ake.sahip"); };
const goruntu = sf => sf.evaluate(() => ({ s: JSON.stringify(S), dirty: [...dirty].sort(), bulut: cloud.state, col: !!cloud.col, yedek: Object.keys(localStorage).filter(k => k.startsWith("ake.yedek.bilinmeyen.")).length, yerelAns: Object.keys((JSON.parse(localStorage.getItem("ake.state") || "{}").ans) || {}) }));
const veriVar = ad => Object.values(sv.veri).some(d => JSON.stringify(d).includes(ad));

const b = await tarayici(KUR); await b.sf.goto(url); await bekle(b.sf, 1200);
await giris(b.sf, "b@x.com"); await bekle(b.sf, 1200); await yaz(b.sf, "B KİŞİSİ"); await b.sf.evaluate(() => flush()); await bekle(b.sf, 600);
t("0 önkoşul: eski veri ayrı kopyada, B'nin hesabında yok", (await goruntu(b.sf)).yedek === 1 && !veriVar("mat-1"));
await b.sf.evaluate(() => { location.hash = "#hesap"; render(); ACT.eskiVeriIceAl(); });
const once = await goruntu(b.sf), put0 = sv.putSayisi;
await b.sf.evaluate(() => { window.__hata = k => k === "ake.state"; }); await b.sf.evaluate(() => ACT.eskiVeriOnayla()); await bekle(b.sf, 400);
const sonra = await goruntu(b.sf), mesaj = await b.sf.evaluate(() => UI.toast || "");
t("1 bellek işlem öncesine döndü (aktarılan veri bellekte yok)", sonra.s === once.s && !sonra.s.includes("mat-1"), sonra.s.slice(0, 120));
t("2 dirty ve bulut durumu işlem öncesiyle aynı", JSON.stringify(sonra.dirty) === JSON.stringify(once.dirty) && sonra.bulut === once.bulut && sonra.col === once.col, JSON.stringify([once.dirty, sonra.dirty, once.bulut, sonra.bulut]));
t("3 eski kayıt silinmedi, yerel kayıt değişmedi", sonra.yedek === 1 && !sonra.yerelAns.includes("mat-1"));
t("4 kullanıcıya doğru mesaj: yazılamadı, aktarılmadı, silinmedi", /yazılamıyor/.test(mesaj) && /aktarılmadı/.test(mesaj) && /silinmedi/.test(mesaj), mesaj);
await bekle(b.sf, 7000); /* eski kodda 6 sn'lik zamanlayıcı burada veriyi gönderirdi */
t("5 zamanlayıcı sonradan da göndermedi", !veriVar("mat-1") && sv.putSayisi === put0, `put ${put0}→${sv.putSayisi}`);
await b.sf.evaluate(() => flush()); await bekle(b.sf, 500); await b.sf.evaluate(() => hesapEsitle()); await bekle(b.sf, 1200);
t("6 elle flush ve yeniden bağlantı (hesapEsitle) de göndermedi, bellek hâlâ temiz", !veriVar("mat-1") && !(await goruntu(b.sf)).s.includes("mat-1"));
/* hata kalkınca yeniden onay */
await b.sf.evaluate(() => { window.__hata = null; ACT.eskiVeriIceAl(); }); await b.sf.evaluate(() => ACT.eskiVeriOnayla()); await bekle(b.sf, 1500);
const son = await goruntu(b.sf);
t("7 hata kalkınca yeniden onay çalışır: veri hesapta, bellekte, kopya temizlendi", veriVar("mat-1") && son.s.includes("mat-1") && son.yedek === 0, JSON.stringify({ yedek: son.yedek, hesapta: veriVar("mat-1") }));
t("8 sayfa hatası yok", b.hatalar.length === 0, b.hatalar.join("|")); await b.kapat();
bitir(() => sv.kapat());
