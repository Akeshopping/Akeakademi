// localStorage yazması kota/izin nedeniyle başarısız olursa: hesap değişmez, eşitleme durur, veri kaybolmaz, hesaplar karışmaz.
// Gerçek tarayıcı + gerçek index.html + SENTETİK arka uç. Çalıştırma: node tests/hesap-depolama-hatasi.mjs
import { sunucuBaslat, tarayici, giris, yaz, bekle, sonuc } from "./yardimci/hesap-sentetik.mjs";
const { t, bitir } = sonuc(); const sv = await sunucuBaslat(); const url = `http://127.0.0.1:${sv.port}/`;
const HATA_KURULUM = () => { const o = Storage.prototype.setItem; Storage.prototype.setItem = function (k, v) { if (window.__hata && window.__hata(k)) throw new DOMException("Kota doldu", "QuotaExceededError"); return o.call(this, k, v); }; };
const hataAc = (sf, govde) => sf.evaluate(g => { window.__hata = new Function("k", g); }, govde);
const hataKapat = sf => sf.evaluate(() => { window.__hata = null; });
const durum = sf => sf.evaluate(() => ({ sahip: localStorage.getItem("ake.sahip"), yerel: (JSON.parse(localStorage.getItem("ake.state") || "{}").profile || {}).name, bellek: S.profile.name, kilit: !!HESAP.kilit, bulut: cloud.state, colVar: !!cloud.col }));
const hepsiAdlar = () => JSON.stringify(Object.values(sv.veri).map(d => d.profile && d.profile.profile && d.profile.profile.name));

async function senaryo(ad, hataGovde, kur) {
  sv.veri = {}; sv.oturum = {}; const b = await tarayici(HATA_KURULUM); await b.sf.goto(url); await bekle(b.sf, 1200);
  await kur(b.sf); const put0 = sv.putSayisi;
  await hataAc(b.sf, hataGovde); await giris(b.sf, "b@x.com"); await bekle(b.sf, 1500); const d = await durum(b.sf);
  return { b, d, put0, ad };
}

/* 1) A hesabından B'ye geçiş: ake.yedek.<A> yazılamıyor */
{ const { b, d, put0 } = await senaryo("yedek", "return k.startsWith('ake.yedek.')", async sf => { await giris(sf, "a@x.com"); await yaz(sf, "A KİŞİSİ"); await sf.evaluate(() => ACT.cikis()); await bekle(sf, 500); });
  t("1a yedek yazılamayınca hesap değişmedi (sahip hâlâ A)", d.sahip === "u-a", JSON.stringify(d));
  t("1b A'nın yerel verisi kaybolmadı", d.yerel === "A KİŞİSİ" && d.bellek === "A KİŞİSİ", JSON.stringify(d));
  t("1c eşitleme durdu (kilit) ve B'ye hiçbir şey yüklenmedi", d.kilit && d.bulut === "kilit" && !d.colVar && sv.putSayisi === put0 && !sv.veri["u-b"], hepsiAdlar() + JSON.stringify(d));
  t("1d kullanıcıya uyarı gösteriliyor", await b.sf.evaluate(() => { location.hash = "#hesap"; render(); return /Eşitleme durduruldu/.test(document.body.innerText); }));
  await b.sf.evaluate(() => touch("profile")); await bekle(b.sf, 300); await b.sf.evaluate(() => flush()); await bekle(b.sf, 500);
  t("1e kilitliyken yapılan değişiklik de hesaba gitmedi", sv.putSayisi === put0 && !sv.veri["u-b"]);
  await hataKapat(b.sf); await b.sf.evaluate(() => hesapEsitle()); await bekle(b.sf, 1200); const d2 = await durum(b.sf);
  t("1f yazma düzelince geçiş tamamlanır: B boş başlar, A kopyası saklı", d2.sahip === "u-b" && d2.bellek !== "A KİŞİSİ" && !d2.kilit && await b.sf.evaluate(() => !!localStorage.getItem("ake.yedek.u-a")), JSON.stringify(d2));
  t("1g A'nın verisi B hesabına hiç yazılmadı", !Object.values(sv.veri["u-b"] || {}).some(x => JSON.stringify(x).includes("A KİŞİSİ")));
  t("1h sayfa hatası yok", b.hatalar.length === 0, b.hatalar.join("|")); await b.kapat(); }

/* 2) ake.sahip yazılamıyor (yedek ve yeni durum yazıldıktan sonra): geri alınır */
{ const { b, d, put0 } = await senaryo("sahip", "return k === 'ake.sahip'", async sf => { await giris(sf, "a@x.com"); await yaz(sf, "A KİŞİSİ"); await sf.evaluate(() => ACT.cikis()); await bekle(sf, 500); });
  t("2a sahip yazılamayınca kayıtlı sahip hâlâ A ve yerel kayıt A'nın", d.sahip === "u-a" && d.yerel === "A KİŞİSİ", JSON.stringify(d));
  t("2b bellekteki durum da A'nın, kilit açık, yükleme yok", d.bellek === "A KİŞİSİ" && d.kilit && sv.putSayisi === put0 && !sv.veri["u-b"], JSON.stringify(d));
  await b.kapat(); }

/* 3) misafir ilerlemesi ilk hesaba geçerken ake.sahip yazılamıyor */
{ sv.veri = {}; sv.oturum = {}; const b = await tarayici(HATA_KURULUM); await b.sf.goto(url); await bekle(b.sf, 1200); await yaz(b.sf, "MİSAFİR"); await b.sf.evaluate(() => saveLocal());
  await hataAc(b.sf, "return k === 'ake.sahip'"); const put0 = sv.putSayisi; await giris(b.sf, "d@x.com"); await bekle(b.sf, 1200); const d = await durum(b.sf);
  t("3a damga yazılamayınca eşitleme durur, hesaba yükleme yok", d.kilit && d.bulut === "kilit" && sv.putSayisi === put0 && !sv.veri["u-d"], JSON.stringify(d));
  t("3b misafir verisi yerelde duruyor", d.bellek === "MİSAFİR" && d.yerel === "MİSAFİR", JSON.stringify(d)); await b.kapat(); }

/* 4) sahibi bilinmeyen eski veri: ayrı kopya yazılamıyor → B'ye yükleme yok, veri yerinde */
{ /* init betiği serileştirilir: dış değişken kullanamaz, bu yüzden hata kancası ve eski kayıt tek işlevde */
  const KUR = () => { const o = Storage.prototype.setItem; Storage.prototype.setItem = function (k, v) { if (window.__hata && window.__hata(k)) throw new DOMException("Kota doldu", "QuotaExceededError"); return o.call(this, k, v); };
    if (window.top !== window || sessionStorage.getItem("__eski")) return; sessionStorage.setItem("__eski", "1");
    localStorage.setItem("ake.state", JSON.stringify({ v: 1, upd: { profile: Date.now() - 1000 }, profile: { name: "ESKİ A", alan: "SAY", hedef: "", gunluk: 40, examDate: "2027-06-19", ok: true } })); localStorage.removeItem("ake.sahip"); };
  sv.veri = {}; sv.oturum = {}; const b = await tarayici(KUR); await b.sf.goto(url); await bekle(b.sf, 1200);
  await hataAc(b.sf, "return k.startsWith('ake.yedek.')"); const put0 = sv.putSayisi; await giris(b.sf, "b@x.com"); await bekle(b.sf, 1200); const d = await durum(b.sf);
  t("4a ayrı kopya yazılamayınca B'ye yükleme yok, eski veri yerinde", d.kilit && sv.putSayisi === put0 && !sv.veri["u-b"] && d.yerel === "ESKİ A" && d.sahip === null, JSON.stringify(d)); await b.kapat(); }
bitir(() => sv.kapat());
