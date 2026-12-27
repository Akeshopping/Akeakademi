/* AKE Akademi · kendi kendini sınayan cihaz testi (web). Gerçek index.html'i bu cihazın tarayıcısında, SENTETİK bir sunucuyla sürer.
   - Hiçbir istek gerçek /api adresine gitmez: fetch çerçevede değiştirilir; hesap, soru cevabı ve ilerleme bu sayfanın belleğindedir. Öğrenci verisi ve veritabanı yoktur.
   - Soruların GERÇEK cevap anahtarı burada yoktur ve gösterilmez. Doğru şık test sunucusunda soru kimliğinden uydurulur (anahtar()); sınanan şey eşleşmedir, soru içeriği değil.
   - Yalnız izole test adresinde (*.akeakademi-test.pages.dev) ve yerelde çalışır.
   Sonuç: #cihaz-sonuc metni ve window.__CIHAZ (tarayıcı sürücüleri ve XCUITest bunu okur). Yapılamayan adım "yapılmadı" yazılır, geçti sayılmaz. */
(() => {
"use strict";
const $ = s => document.querySelector(s), bekle = ms => new Promise(r => setTimeout(r, ms)), Q = new URLSearchParams(location.search);
const YEREL = ["localhost", "127.0.0.1"].includes(location.hostname);
if (!YEREL && !/(^|\.)akeakademi-test\.pages\.dev$/.test(location.hostname)) { $("#ust").textContent = "Bu test sayfası yalnız test adresinde çalışır."; $("#sahne").remove(); return; }
const OTOMATIK = Q.get("otomatik") === "1", ISTEK_SN = +(Q.get("sn") || 30), YALNIZ = Q.get("yalniz");
const SONUC = [], C = window.__CIHAZ = { bitti: false, sonuc: SONUC, istek: null, tikla: null };
let adim = "";
const k = (ad, ok, ek) => { SONUC.push({ adim, ad, d: ok ? "GEÇTİ" : "KALDI", ek: ok || ek === undefined ? "" : (typeof ek === "string" ? ek : JSON.stringify(ek)).slice(0, 400) }); $("#ust").innerHTML = `Cihaz testi · <b>${SONUC.filter(x => x.d === "GEÇTİ").length}</b> geçti, <b>${SONUC.filter(x => x.d === "KALDI").length}</b> kaldı`; return ok; };
const yok = (ad, neden) => SONUC.push({ adim, ad, d: "YAPILMADI", ek: neden });

/* ---------- sentetik sunucu ---------- */
const harfSay = s => { let h = 2166136261; for (const c of s) { h ^= c.codePointAt(0); h = Math.imul(h, 16777619) >>> 0; } return h >>> 0; };
const anahtar = id => harfSay("cihaz|" + id) % 5, cozum = id => "Test çözümü " + id;
const yeniSunucu = () => ({ veri: {}, u: {}, istek: [], agYok: false, oturumYok: false, calisma: {}, kod: null, giris: false, izinli: [] });
let SV = yeniSunucu();
const UC = { sinirsiz: false, limit: { soru: 20, deneme: 1 }, kalanSoru: 20, kalanDeneme: 1 };
function yanit(yol, m, g, kim) {
  const s = SV, ben = () => ({ kullanici: { id: "cihaz-1", eposta: "cihaz@ornek.com", ad: "Test" }, paket: kim === "premium" ? { plan: "premium", bitis: "2099-01-01", kod: "T" } : null, kullanim: { mesaj: 0, guclu: 0 }, limit: { mesaj: 0, guclu: 0 }, ucretsiz: kim === "premium" ? { sinirsiz: true } : UC, ayar: { google: false, eposta: true } });
  const girisli = s.giris && !s.oturumYok;
  if (yol === "sorular") return [200, { sorular: [], izinli: s.izinli }];
  if (yol === "hesap/kod-gonder") return [200, { ok: true }];
  if (yol === "hesap/kod-dogrula") { if (g.kod !== "12345678") return [400, { error: "kod_yanlis", message: "Kod hatalı ya da süresi dolmuş." }]; s.giris = true; s.oturumYok = false; return [200, ben()]; }
  if (yol === "hesap/cikis") { s.giris = false; return [200, { ok: true }]; }
  if (yol.startsWith("hesap/") || yol.startsWith("soru/")) if (!girisli) return [401, { error: "giris", ayar: { google: false, eposta: true } }];
  if (yol === "hesap/ben") return [200, ben()];
  if (yol === "hesap/kota") return [200, kim === "premium" ? { sinirsiz: true, verildi: g.adet } : Object.assign({}, UC, { verildi: g.adet })];
  if (yol === "hesap/veri" && m === "GET") return [200, { alanlar: s.veri, u: s.u, hesap: "cihaz-1" }];
  if (yol.startsWith("hesap/veri/") && m === "PUT") {
    const a = yol.slice(11); if (g._h && g._h !== "cihaz-1") return [409, { error: "hesap" }];
    if (g._b !== undefined && g._b !== (s.u[a] || 0)) return [409, { error: "eski", u: s.u[a] || 0 }];
    const b = Object.assign({}, g); delete b._b; delete b._h; s.veri[a] = b; s.u[a] = Math.max(Date.now(), (s.u[a] || 0) + 1); return [200, { ok: true, u: s.u[a] }];
  }
  if (yol === "soru/web-calisma") { s.calisma[g.calisma] = { ids: g.sorular || [], c: {} }; return [200, kim === "premium" ? { sinirsiz: true, verildi: (g.sorular || []).length } : Object.assign({}, UC, { verildi: (g.sorular || []).length })]; }
  const l = ids => ids.map(id => ({ soru: id, a: anahtar(id), x: cozum(id) }));
  if (yol === "soru/web-cevap") { const w = s.calisma[g.calisma]; if (!w) return [404, { error: "kayit" }]; g.cevaplar.forEach(x => { w.c[x.soru] = x.secim; }); return [200, { ok: true, anahtarlar: l(g.cevaplar.map(x => x.soru)) }]; }
  if (yol === "soru/web-bitir") { const w = s.calisma[g.calisma]; return w ? [200, { ok: true, anahtarlar: l(w.ids) }] : [404, { error: "kayit" }]; }
  return [404, {}];
}
/* ---------- çerçeve ---------- */
let ACILAN = 0, HTML = "", W = null, HATA = [], DEPO = {}, KIM = "misafir", AGCIK = true;
const e = kod => W.eval(kod), D = () => W.document;
function kurCerceve(w) {   /* sitenin kodundan ÖNCE çalışır */
  const depo = DEPO, hedef = { getItem: x => (Object.prototype.hasOwnProperty.call(depo, x) ? depo[x] : null), setItem: (x, v) => { depo[x] = String(v); }, removeItem: x => { delete depo[x]; }, clear: () => { for (const x in depo) delete depo[x]; }, key: i => Object.keys(depo)[i] ?? null };
  const ls = new Proxy(depo, { get: (_, x) => x === "length" ? Object.keys(depo).length : hedef[x] || depo[x], set: (_, x, v) => { depo[x] = String(v); return true; } });
  Object.defineProperty(w, "localStorage", { value: ls, configurable: true });
  Object.defineProperty(w.navigator, "onLine", { get: () => AGCIK, configurable: true });
  try { Object.defineProperty(w.navigator, "serviceWorker", { value: { register: () => new Promise(() => { }), ready: new Promise(() => { }), addEventListener() { }, controller: null }, configurable: true }); } catch (x) { }
  const kim = KIM, sv = SV;
  w.fetch = async (u, o) => {
    const url = new URL(typeof u === "string" ? u : u.url, location.origin), yol = url.pathname.replace(/^\/api\//, ""), m = ((o && o.method) || "GET").toUpperCase(); let g = {}; try { g = JSON.parse((o && o.body) || "{}"); } catch (x) { }
    if (url.origin !== location.origin || !url.pathname.startsWith("/api/")) throw new w.TypeError("Load failed");   /* dış ağ kapalı */
    await bekle(15); if (!AGCIK) throw new w.TypeError("Load failed"); sv.istek.push({ yol, m, g });
    const eski = SV; SV = sv; let r; try { r = yanit(yol, m, JSON.parse(JSON.stringify(g)), kim); } finally { SV = eski; }
    return new w.Response(JSON.stringify(r[1]), { status: r[0], headers: { "content-type": "application/json" } });
  };
  w.navigator.sendBeacon = () => true;
  w.addEventListener("error", x => { if (x.message) HATA.push(x.message + " @" + x.lineno); }); w.addEventListener("unhandledrejection", x => HATA.push("söz: " + (x.reason && (x.reason.message || x.reason.code) || x.reason)));
}
async function yaz(cerceve, yol) { for (let i = 0; ; i++) { try { return await yazBir(cerceve, yol); } catch (x) { if (i > 1) throw x; const y = cerceve.cloneNode(false); y.removeAttribute("src"); cerceve.replaceWith(y); cerceve = y; } } }   /* takılan çerçeve atılır, yerine aynı kimlikli yenisi konur: site henüz yazılmamış BOŞ sayfa takılıyor (koşu 52098474198, iPad simülatörü) */   /* boş çerçeve test aracının parçasıdır; ağ ya da yüklü cihaz takılırsa en çok iki kez yeniden istenir (koşu 51688869430: iPad simülatörü) */
async function yazBir(cerceve, yol) {   /* siteyi boş çerçeveye yazar (belgenin adresi /cihaz-bos.html kalır; # gezinmesi ve geri tuşu gerçek çalışır) */
  window.__kurCerceve = kurCerceve;
  return new Promise((tamam, red) => { const z = setTimeout(() => { const d = say(() => cerceve.contentDocument), n = performance.getEntriesByType("resource").filter(x => /cihaz-bos/.test(x.name)); red(new Error("çerçeve açılmadı · " + [say(() => d.readyState), say(() => d.URL.slice(-40)), "istek " + n.length, "gizli " + document.hidden, "açılan " + ACILAN].join(" · "))); }, 25000);
    window.__cerceveYaz = w => { if (w !== cerceve.contentWindow) return; clearTimeout(z); window.__cerceveYaz = null; ACILAN++; w.document.open(); w.document.write(HTML.replace(/<head>/i, "<head><script>parent.__kurCerceve(window)<\/script>")); w.document.close(); tamam(w); };
    const im = Math.random().toString(36).slice(2); cerceve.src = "/cihaz-bos.html?" + im + "#" + yol;
    /* iPad simülatörü (koşu 51871393004): boş çerçeve açılmış (complete) ama haber vermemişti. Haber 3 saniyede gelmezse çerçevenin kendi zamanlayıcısından yeniden istenir. */
    const bu = window.__cerceveYaz, yokla = setInterval(() => { const w = cerceve.contentWindow; if (window.__cerceveYaz !== bu) return clearInterval(yokla);   /* yalnız BU isteğin yoklaması: sonraki sayfa açılırken eskisi yeniden yazılmasın */
      if (say(() => w.document.readyState === "complete" && w.document.URL.includes(im))) w.setTimeout("parent.__cerceveYaz&&parent.__cerceveYaz(window)", 0); }, 3000); setTimeout(() => clearInterval(yokla), 25000); });
}
const say = f => { try { return f(); } catch (x) { return undefined; } };
async function bek(f, ms = 9000) { const t = Date.now(); while (Date.now() - t < ms) { if (say(f)) return true; await bekle(60); } return !!say(f); }
/* o: kim, ls, tohum, koru (aynı depo ve sunucuyla yeniden aç = sayfayı yenile) */
async function ac(o = {}) {
  if (!o.koru) { SV = yeniSunucu(); DEPO = Object.assign({ "ake.intro": "1", "ake.intro3d": "1", "ake.acilis.goruldu": "1", "ake.acilis": "yok" }, o.ls || {}); KIM = o.kim || "misafir"; SV.giris = KIM !== "misafir"; }
  SV.izinli = IZIN; DEPO["ake.izinli"] = DEPO["ake.izinli"] || JSON.stringify(IZIN); AGCIK = true; HATA = [];
  W = await yaz($("#sahne"), o.yol || "bugun");
  const h = await bek(() => e("typeof HESAP!=='undefined'&&HESAP.hazir&&typeof BANK!=='undefined'&&BANK.length>0"), 20000);
  await bekle(KIM === "misafir" ? 200 : 700); if (!h) throw new Error("site açılmadı: " + (HATA[0] || "zaman aşımı"));
  if (!o.koru && o.tohum !== false) { e("S.profile.ok=true;S.profile.name='Deniz';S.profile.alan='SAY';S.profile.gunluk=20;touch('profile');render()"); await bekle(120); }
}
let IZIN = [];
const git = async y => { e(`UI.modal=null;location.hash='#${y}'`); await bekle(260); };
/* ?tikla=1 (macOS Safari): menü bağlantısına sürücü gerçekten tıklar. Safari 27, kodla (dokunmadan) açılan geçmiş adımlarını geri tuşunda bazen atlıyor; öğrenci menüye tıklayarak gezer. */
const tikla = async y => { if (Q.get("tikla") !== "1") return git(y); C.tikla = `.nav a[href="#${y}"]`; const v = await bek(() => W.location.hash === "#" + y, 20000); C.tikla = null; if (!v) throw new Error("menü bağlantısına tıklanamadı: " + y); await bekle(260); };
const gorunur = x => !!x && x.getClientRects().length > 0;
const bul = s => [...D().querySelectorAll(s)].filter(gorunur);
async function bas(s, i = 0) { const v = await bek(() => bul(s)[i], 4000); if (!v) throw new Error("düğme yok: " + s); const x = bul(s)[i]; x.scrollIntoView({ block: "center" }); x.click(); await bekle(160); return x; }
const yazi = async (s, m) => { const x = bul(s)[0]; if (!x) throw new Error("alan yok: " + s); x.focus(); x.value = m; x.dispatchEvent(new W.Event("input", { bubbles: true })); x.dispatchEvent(new W.Event("change", { bubbles: true })); await bekle(40); };
const tasma = () => D().documentElement.scrollWidth - W.innerWidth;
const metin = () => D().getElementById("app").innerText;
const temiz = (ad) => k(ad + ": sayfa hatası yok", !HATA.length, HATA.slice(0, 3));
const duz = m => e(`(()=>{const x=document.createElement('span');x.innerHTML=fq(${JSON.stringify(m)});return x.textContent})()`);
const basla = (mod, ids, dk = 0) => e(`(()=>{const qs=${JSON.stringify(ids)}.map(findQ);startRun({kind:'${mod === "exam" ? "exam" : "practice"}',type:${mod === "exam" ? "'TYT'" : "undefined"},title:'Cihaz testi',mode:'${mod}',qs,dur:${dk},force:true})})()`);
const kosul = () => e("!!RUN&&RUN.qs.length>0");
const R = x => e("RUN." + x);

/* ---------- senaryolar ---------- */
const ROTA = ["bugun", "studyo", "deneme", "yanlislar", "plan", "gelisim", "ayarlar", "hesap", "kartlar", "premium", "odak"];
const S = [];
const sen = (kod, ad, fn) => S.push({ kod, ad, fn });

sen("gorsel", "Açılış, görseller ve depolama", async () => {
  await ac({ kim: "premium" }); temiz("açılış");
  const r = bul("img"); await bek(() => r.every(i => i.complete), 8000); k("ana sayfa görselleri açılıyor", r.every(i => i.complete && i.naturalWidth > 0), r.filter(i => !i.naturalWidth).map(i => i.src));
  let w, neden = ""; for (let i = 0; i < 3 && !(w && w.naturalWidth); i++) { w = new Image(); neden = "ağ yanıtı gelmedi"; w.onerror = () => { neden = "çözülemedi ya da dosya yok"; }; w.src = "/icons/esik/palet-acik.webp" + (i ? "?" + i : ""); await bek(() => w.complete, 15000); } k("webp görseller çözülüyor", w.naturalWidth > 0, neden);
  let d = false; try { localStorage.setItem("ake.cihaztesti", "1"); d = localStorage.getItem("ake.cihaztesti") === "1"; localStorage.removeItem("ake.cihaztesti"); } catch (x) { } k("tarayıcı depolaması yazılıp okunuyor", d);
  k("yazı tipi yüklendi", await bek(() => D().fonts.status === "loaded" && D().fonts.size > 0, 6000));
});
sen("gezinme", "Gezinme, geri tuşu, taşma, alt çubuk", async () => {
  await ac({ kim: "premium" }); const kotu = [], ort = [], sayi = [], kucuk = [], dokunmatik = matchMedia("(pointer:coarse)").matches;
  for (const y of ROTA) { await git(y); if (tasma() > 0) kotu.push([y, tasma()]); if (/NaN|undefined|Infinity/.test(metin())) sayi.push(y); if (dokunmatik) kucuk.push(...bul("input:not([type=checkbox]):not([type=radio]):not([type=file]):not([type=color]):not([type=range]),textarea,select").filter(x => parseFloat(W.getComputedStyle(x).fontSize) < 16).map(x => y + ":" + (x.name || x.id)));
    /* Yavaş cihazda sayfa boyu geç oturur: en alta yeniden kaydırılır, örtme 1,5 saniye boyunca sürüyorsa hatadır */
    let son, ortulu = true; for (let i = 0; i < 6 && ortulu; i++) { W.scrollTo(0, D().documentElement.scrollHeight); await bekle(i ? 250 : 90); son = bul("#main a,#main button,footer a").filter(x => !x.closest(".tabbar") && W.getComputedStyle(x).position !== "fixed" && !x.closest(".composer")).pop(); const t = bul(".tabbar")[0]; ortulu = !!(son && t && son.getBoundingClientRect().bottom > t.getBoundingClientRect().top + 1); }
    if (ortulu) ort.push([y, son.textContent.trim().slice(0, 30), Math.round(son.getBoundingClientRect().bottom), Math.round(bul(".tabbar")[0].getBoundingClientRect().top), W.innerHeight]); }
  k(ROTA.length + " ekranda yatay taşma yok", !kotu.length, kotu); k("alt çubuk son düğmeyi örtmüyor", !ort.length, ort); k("bozuk sayı ya da metin yok", !sayi.length, sayi); if (dokunmatik) k("yazı alanları 16 piksel ve üstü (Safari yakınlaştırmaz)", !kucuk.length, kucuk);
  await git("bugun"); const gec = [W.history.length]; for (const y of ["plan", "gelisim"]) { await tikla(y); gec.push(W.location.hash + ":" + W.history.length); }   /* kalırsa: Safari geçmişe adım ekledi mi, dokunuş var mı görünsün */
  /* iOS Safari, dokunulmadan (kodla) açılan geçmiş adımlarını atlar; geri çağrısı test sayfasından çıkarır (koşu 51465687868: boş sayfa). Orada denenmez, geçti de yazılmaz. */
  if (/iPhone|iPad/.test(C.ortam.cihaz)) yok("geri tuşu bir önceki ekrana döner", "iOS Safari dokunuşsuz geçmişi atlıyor; elle denenmeli"); else { W.history.back(); k("geri tuşu bir önceki ekrana döner", await bek(() => W.location.hash === "#plan", 3000), [W.location.hash, gec, W.navigator.userActivation ? W.navigator.userActivation.hasBeenActive : "?"]); }
  const t = bul(".tabbar a,.tabbar button"); if (t.length) k("alt çubuk düğmeleri en az 44 piksel", t.every(x => x.getBoundingClientRect().height >= 44 && x.getBoundingClientRect().width >= 44), t.map(x => Math.round(x.getBoundingClientRect().height)));
  else yok("alt çubuk düğmeleri en az 44 piksel", "bu genişlikte yan menü var");
  temiz("gezinme");
});
sen("hesap", "Hesap ve oturum güvenliği", async () => {
  await ac({ yol: "hesap", tohum: false }); await yazi('form[data-s="girisEposta"] input', "cihaz@ornek.com"); await bas('form[data-s="girisEposta"] button');
  k("kod adımı açılır", await bek(() => bul('form[data-s="girisKod"] input')[0], 4000)); const gi = bul('form[data-s="girisKod"] input')[0]; if (gi) k("kod alanı 16 piksel ve üstü (Safari yakınlaştırmaz)", parseFloat(W.getComputedStyle(gi).fontSize) >= 16, W.getComputedStyle(gi).fontSize);
  await yazi('form[data-s="girisKod"] input', "00000000"); await bas('form[data-s="girisKod"] button'); await bekle(300); k("yanlış kod giriş yapmaz, nedeni yazar", e("!HESAP.user&&!!HESAP.err") && metin().includes(e("HESAP.err")), e("[HESAP.err,!!HESAP.user]"));
  await yazi('form[data-s="girisKod"] input', "12345678"); await bas('form[data-s="girisKod"] button'); k("doğru kodla giriş yapılır", await bek(() => e("!!HESAP.user"), 5000));
  await bekle(700); e("S.profile.ok=true;S.profile.name='Gizli Ad';touch('profile');render()"); await bek(() => SV.veri.profile, 8000); await git("hesap"); await bas('[data-a="cikis"]'); await bek(() => e("!HESAP.user"), 5000); await bekle(300);
  k("çıkışta öğrencinin adı ekranda kalmaz", e("!HESAP.user") && !/Gizli Ad/.test(metin()));
  await ac({ kim: "premium" }); SV.oturumYok = true; e("S.profile.gunluk=30;touch('profile')"); k("oturum düşerse yazma reddedilir, hesap verisi değişmez", await bek(() => e("!HESAP.user"), 12000) && !(SV.veri.profile && SV.veri.profile.profile && SV.veri.profile.profile.gunluk === 30), [e("!!HESAP.user"), e("cloud.state"), SV.istek.slice(-4).map(x => x.m + " " + x.yol), SV.veri.profile]);
  k("oturum düşünce cihazdaki kayıt silinmez", e("S.profile.gunluk") === 30); temiz("hesap");
});
sen("soru", "Soru, şık, cevap ve çözüm tutarlılığı", async () => {
  await ac({ kim: "premium" }); const ids = e("[...BANK.filter(q=>q.ks&&!q.p).slice(0,6),...BANK.filter(q=>!q.ks&&!q.p).slice(0,2)].map(q=>q.id)"); basla("study", ids); await bek(kosul);
  const kotu = []; let karisan = 0, sabit = true, dogru = 0;
  for (let i = 0; i < ids.length; i++) { const id = ids[i], a = anahtar(id), o = e(`findQ(${JSON.stringify(id)}).o`).map(duz), hedef = i % 2 ? (a + 1) % 5 : a;
    await bek(() => R("cur") === i && bul('.run [data-a="pick"]').length === 5); const el = bul('.run [data-a="pick"]'), gor = el.map(x => x.querySelector(".ot").textContent), sira = R(`perm[${i}]`).slice(), ks = e(`!!findQ(${JSON.stringify(id)}).ks`);
    if (JSON.stringify(gor) !== JSON.stringify(sira.map(j => o[j]))) kotu.push([id, "şık sırası"]); if (el.map(x => x.querySelector(".bub").textContent).join("") !== "ABCDE") kotu.push([id, "harfler"]);
    if (sira.join("") !== "01234") { karisan++; if (!ks) sabit = false; }
    const yer = sira.indexOf(hedef); el[yer].click(); await bekle(80); if (bul(".run .expl").length) kotu.push([id, "çözüm cevaptan önce"]); await bas('.run [data-a="answer"]'); if (!(await bek(() => R(`rev[${i}]`), 6000))) { kotu.push([id, "cevap kaydedilmedi"]); break; } await bekle(80);
    const d = bul(".run .opt.right")[0], y = bul(".run .opt.wrong")[0], ex = (bul(".run .expl")[0] || {}).textContent || "";
    if (!d || d.querySelector(".ot").textContent !== o[a]) kotu.push([id, "doğru şık işareti"]); if (hedef !== a ? !y || y.querySelector(".ot").textContent !== o[hedef] : !!y) kotu.push([id, "yanlış şık işareti"]); if (!ex.includes(cozum(id))) kotu.push([id, "çözüm metni"]);
    const h = /[Dd]oğru cevap:?\s*([A-E])\b/.exec(ex); if (h && h[1] !== "ABCDE"[sira.indexOf(a)]) kotu.push([id, "çözümdeki harf"]); if (hedef === a) dogru++;
    if (i < ids.length - 1) await bas('.run [data-a="next"]'); }
  k("8 soruda şık, harf, doğru cevap ve çözüm aynı soruya ait", !kotu.length, kotu); k("uygun sorular karışıyor, belirsiz sorular özgün sırada", karisan >= 3 && sabit, [karisan, sabit]);
  const g = SV.istek.filter(x => x.yol === "soru/web-cevap").flatMap(x => x.g.cevaplar); k("sunucuya özgün şık numarası gider", ids.every((id, i) => g.some(x => x.soru === id && x.secim === (i % 2 ? (anahtar(id) + 1) % 5 : anahtar(id)))), g.slice(0, 3));
  e("finishRun()"); await bek(() => W.location.hash === "#sonuc" && bul(".net-big")[0], 5000); const dyb = bul(".dyb b").slice(0, 3).map(x => +x.innerText); k("sonuç: doğru, yanlış, boş sayısı", dyb.join() === [dogru, ids.length - dogru, 0].join(), dyb);
  k("yanlışlar deftere girdi", e("Object.keys(S.mistakes).length") === ids.length - dogru, e("Object.keys(S.mistakes)")); temiz("soru");
});
sen("yarim", "Yarım kalan test ve deneme", async () => {
  for (const mod of ["study", "exam"]) { const ad = mod === "study" ? "test" : "deneme"; await ac({ kim: "premium" }); const ids = e("BANK.filter(q=>q.ks&&!q.p).slice(3,9).map(q=>q.id)"); basla(mod, ids, mod === "exam" ? 10 : 0); await bek(kosul);
    for (let i = 0; i < 2; i++) { await bas('.run [data-a="pick"]', i); if (mod === "study") { await bas('.run [data-a="answer"]'); await bek(() => R(`rev[${i}]`), 6000); } await bas('.run [data-a="next"]'); }
    const al = () => e("JSON.stringify([RUN.id,RUN.qs.map(q=>q.id),RUN.ans,RUN.cur,RUN.start,RUN.perm])"), a = al(), sn = () => { const m = /(\d+):(\d\d)/.exec(D().querySelector("#timer").innerText); return +m[1] * 60 + +m[2]; }, s1 = sn(); await bekle(1200);
    await ac({ koru: true }); if (!bul(".run").length) { await git("bugun"); await bas('[data-a="resume"]'); } k(ad + ": yenileyince aynı sorular, cevaplar, yer ve şık sırası", al() === a, [a.slice(0, 160), al().slice(0, 160)]);
    const s2 = sn(); k(ad + ": süre sıfırlanmaz", mod === "exam" ? s2 < s1 && s1 - s2 < 30 : s2 > s1 && s2 - s1 < 30, [s1, s2]);
    if (mod === "exam") { k("deneme sürerken çözüm görünmez", !bul(".expl").length); e("finishRun()"); await bek(() => W.location.hash === "#sonuc" && bul(".net-big")[0], 9000); const y = ids.slice(0, 2).map((id, i) => e(`S.exams[S.exams.length-1]`) && JSON.parse(a)[2][i] === anahtar(id)), d = y.filter(Boolean).length, net = d - (2 - d) / 4; k("deneme neti doğru", Math.abs(parseFloat(bul(".net-big b")[0].innerText.replace("−", "-").replace(",", ".")) - net) < .011, [bul(".net-big b")[0].innerText, net]);
      const kart = bul('[data-a="kartAc"][data-t="deneme"]')[0]; if (kart) { kart.click(); const kartVar = await bek(() => { const i = D().querySelector(".kart-on img"); return i && i.complete && i.naturalWidth === 1080 && i.naturalHeight === 1920; }, 20000);
        /* Ekran kartı olmayan sanal Mac'te Safari 40x40 tuvali bile resme çeviremiyor (toDataURL boş dönüyor); bu site hatası değildir. Site bu durumda "Kart oluşturulamadı" der. */
        const tuvalVar = e("(()=>{const c=document.createElement('canvas');c.width=c.height=40;c.getContext('2d').fillRect(0,0,9,9);return c.toDataURL().length})()") > 30;
        if (!kartVar && !tuvalVar) yok("deneme sonucu paylaşım kartı çizilir", "bu makinenin Safari'si hiçbir tuvali resme çeviremiyor"); else k("deneme sonucu paylaşım kartı çizilir", kartVar, kartVar ? "" : await (async () => { const olc = async (ad, kod) => { const t = Date.now(); let r; try { r = await Promise.race([e(kod), bekle(8000).then(() => "yanıt yok")]); } catch (x) { r = "hata " + (x && x.message); } return ad + "=" + String(r).slice(0, 60) + " (" + (Date.now() - t) + " ms)"; };
          return [e("(UI.modal||{}).title||'pencere yok'"), await olc("kartCiz", "kartCiz(kartVeri('deneme',S.exams[S.exams.length-1].id)).then(b=>b?b.size+' bayt':'boş')"), await olc("küçük toBlob", "new Promise(r=>{const c=document.createElement('canvas');c.width=c.height=40;c.getContext('2d').fillRect(0,0,9,9);c.toBlob(b=>r(b?b.size:'boş'))})"), await olc("büyük toDataURL", "(()=>{const c=document.createElement('canvas');c.width=1080;c.height=1920;c.getContext('2d').fillRect(0,0,9,9);return c.toDataURL().length})()")].join(" | "); })()); e("UI.modal=null;render()"); } else k("deneme sonucu paylaşım kartı çizilir", false, "düğme yok"); }
    temiz(ad); }
});
sen("defter", "Yanlış defteri ve iki sekmede eşitleme", async () => {
  await ac({ kim: "premium" }); const W1 = W, cer = document.createElement("iframe"); cer.style.cssText = "position:fixed;left:0;top:0;width:100%;height:100%;opacity:0;pointer-events:none;border:0"; document.body.appendChild(cer);
  const D1 = DEPO; DEPO = Object.assign({}, D1); const W2 = await yaz(cer, "bugun"); await bek(() => W2.eval("typeof HESAP!=='undefined'&&HESAP.hazir&&!!HESAP.user&&cloud.state==='cloud'"), 20000); DEPO = D1;
  const id = W1.eval("BANK[0].id"), yan = (w, s) => w.eval(`record(Object.assign({},findQ(${JSON.stringify(id)}),{a:1,x:'ç'}),0,${s},'t')`), n = () => ((SV.veri.mistakes || { mistakes: {} }).mistakes[id] || {}).n || 0;
  yan(W1, 0); await bek(() => n() === 1, 15000); yan(W1, 2); yan(W2, 3); await bek(() => n() >= 3, 25000); await bekle(1500); k("iki sekmede aynı anda yapılan yanlışların hepsi sayılır (3)", n() === 3, n());
  W1.eval("S.plan.tasks.push({id:'a1',day:0,text:'bir',s:'mat',min:30,done:false});touch('plan')"); W2.eval("S.plan.tasks.push({id:'a2',day:1,text:'iki',s:'mat',min:30,done:false});S.profile.hedefPuan=440;touch('plan','profile')");
  await bek(() => ((SV.veri.plan || {}).plan || { tasks: [] }).tasks.length === 2, 25000); k("iki sekmede eklenen plan görevleri birlikte kalır", ((SV.veri.plan || {}).plan || { tasks: [] }).tasks.map(x => x.id).sort().join() === "a1,a2", SV.veri.plan); await bek(() => ((SV.veri.profile || {}).profile || {}).hedefPuan === 440, 9000); k("profil değişikliği hesaba yazılır", ((SV.veri.profile || {}).profile || {}).hedefPuan === 440 && SV.veri.profile.profile.name === "Deniz", SV.veri.profile);
  cer.remove(); W = W1; await git("yanlislar"); k("yanlış defteri ekranı soruyu gösterir", metin().includes(duz(e(`findQ(${JSON.stringify(id)}).q`)).trim().slice(0, 25)) || bul('[data-a="mistOne"],[data-a="mistLearn"]').length > 0); temiz("defter");
});
sen("cevrimdisi", "Çevrimdışı ve yeniden bağlantı", async () => {
  await ac({ kim: "premium" }); const ids = e("BANK.filter(q=>q.ks&&!q.p).slice(10,13).map(q=>q.id)"); basla("study", ids); await bek(kosul); AGCIK = false; W.dispatchEvent(new W.Event("offline"));
  await bas('.run [data-a="pick"]', 1); const sec = R("ans[0]"); await bas('.run [data-a="answer"]'); await bekle(600); k("bağlantı yokken cevap silinmez, çözüm uydurulmaz", !bul(".run .expl").length && (R("ans[0]") === sec || R("sec") === sec), [R("ans[0]"), sec]); k("bağlantı uyarısı görünür", /internet|bağlantı/i.test(D().body.innerText));
  e("S.plan.tasks.push({id:'cev',day:0,text:'çevrimdışı görev',s:'mat',min:30,done:false});touch('plan')"); await bekle(500); AGCIK = true; W.dispatchEvent(new W.Event("online")); if (bul('.run [data-a="answer"]').length) await bas('.run [data-a="answer"]');
  k("bağlantı gelince aynı cevap değerlendirilir", await bek(() => R("rev[0]"), 12000) && R("ans[0]") === sec); k("çevrimdışı eklenen plan görevi hesaba ulaşır", await bek(() => ((SV.veri.plan || {}).plan || { tasks: [] }).tasks.some(x => x.id === "cev"), 40000)); temiz("çevrimdışı");
});
sen("gunun", "Günün sorusu, tanışma, profil, plan", async () => {
  await ac({ kim: "ucretsiz" }); e("document.querySelectorAll('details').forEach(d=>d.open=true)"); await bekle(200); const s = bul('[data-a="gsPick"]')[0]; if (s) { const id = e("GS_CUR.id"), a = anahtar(id); bul('[data-a="gsPick"]')[a].click(); k("günün sorusu cevaplanır ve doğru şık işaretlenir", await bek(() => { e("document.querySelectorAll('details').forEach(d=>d.open=true)"); return e("GS_A") === a && /Doğru!/.test(metin()); }, 8000), e("GS_A")); } else k("günün sorusu cevaplanır ve doğru şık işaretlenir", false, "kart yok");
  await ac({ kim: "ucretsiz", tohum: false }); await yazi("#obAd", "Ece Şağlı"); e("render()"); k("yazarken yeniden çizilince ad silinmez", D().getElementById("obAd").value === "Ece Şağlı"); await bas('[data-a="obAdim"][data-v="1"]'); await bas('[data-a="obAdim"][data-v="1"]'); await bas('[data-a="obSec"][data-k="gunluk"][data-v="40"]'); await bas('[data-a="obAdim"][data-v="1"]'); k("tanışma bilgileri kaydedilir (Türkçe harflerle)", e("S.profile.ok&&S.profile.name==='Ece Şağlı'&&+S.profile.gunluk===40"));
  await git("plan"); await bas('#main [data-a="planEkle"],#main [data-a="planIlkGorev"]'); await yazi('form[data-s="addTask"] input[name="text"]', "Üslü sayılar √ x²"); await yazi('form[data-s="addTask"] input[name="min"]', "45"); await bas('form[data-s="addTask"] button[type=submit],form[data-s="addTask"] button:not([type])'); await bekle(300); k("plana görev eklenir", e("S.plan.tasks.some(x=>x.text==='Üslü sayılar √ x²'&&x.min==45)"));
  await bek(() => ((SV.veri.plan || {}).plan || { tasks: [] }).tasks.length > 0, 15000); await ac({ koru: true, yol: "plan" }); k("yenileyince görev ve ad duruyor", /Üslü sayılar/.test(metin()) && e("S.profile.name") === "Ece Şağlı");
  await bas('#main [data-a="taskEdit"]'); await yazi('form[data-s="taskEdit"] input[name="text"],form[data-s="taskEditSave"] input[name="text"],[role="dialog"] input[name="text"],form input[name="text"]', "Köklü sayılar"); const kf = bul("form").find(x => [...x.querySelectorAll("input")].some(y => y.value === "Köklü sayılar")); k("görev düzenleme formu açılır", !!kf); if (kf) { const d = [...kf.querySelectorAll("button[type=submit],button:not([type])")].filter(gorunur)[0]; d.click(); await bekle(300); k("düzenlenen görev kaydedilir, süresi değişmez", e("S.plan.tasks.some(x=>x.text==='Köklü sayılar'&&x.min==45)&&S.plan.tasks.length===1"), e("S.plan.tasks")); }
  k("yazı alanları kullanıldıktan sonra sayfa yakınlaşmış kalmadı", !window.visualViewport || Math.abs(visualViewport.scale - 1) < .02, window.visualViewport && visualViewport.scale); temiz("günün sorusu ve tanışma");
});
sen("odak", "Odak Odası", async () => {
  await ac({ kim: "premium", yol: "odak" }); await bek(() => bul(".odak-ic .clock,#pomoClock")[0], 4000); k("sahne açılır, taşma yok", tasma() <= 0 && bul(".odak-ic").length > 0, tasma()); await bas('[data-a="pomoBasla"]'); const son = e("POMO.end"); await bekle(2200);
  k("sayaç gerçek saatle ilerler", e("POMO.run") && e("pomoKalan()") <= 25 * 60 - 1, e("pomoKalan()")); for (const y of ["plan", "bugun", "odak"]) await git(y); k("sayfa değişince sayaç bozulmaz", e("POMO.end") === son); await ac({ koru: true, yol: "odak" }); k("yenileyince sayaç sürer", e("POMO.run") && e("POMO.end") === son);
  if (bul('[data-a="tamEkran"]').length) yok("tam ekran açılıp kapanır", "tarayıcı gerçek dokunuş ister; düğme görünüyor"); else k("tam ekran desteklenmiyorsa düğme gösterilmez", !(D().documentElement.requestFullscreen || D().documentElement.webkitRequestFullscreen) || !D().fullscreenEnabled); temiz("odak");
});
sen("tema", "Dört palet, tema, büyük yazı, yüksek kontrast", async () => {
  const parlak = c => { const v = c.map(x => { x /= 255; return x <= .03928 ? x / 12.92 : ((x + .055) / 1.055) ** 2.4; }); return .2126 * v[0] + .7152 * v[1] + .0722 * v[2]; }, tuval = document.createElement("canvas").getContext("2d", { willReadFrequently: true });
  const renk = s => { tuval.canvas.width = tuval.canvas.height = 1; tuval.fillStyle = s; tuval.fillRect(0, 0, 1, 1); const d = tuval.getImageData(0, 0, 1, 1).data; return [d[0], d[1], d[2], d[3] / 255]; };
  const zemin = x => { let y = x; while (y) { const s = W.getComputedStyle(y); if (s.backgroundImage !== "none") return null; const r = renk(s.backgroundColor); if (r[3] > .98) return r; if (r[3] > .02) return null; y = y.parentElement; } return [255, 255, 255, 1]; };
  const oran = x => { const b = zemin(x), f = renk(W.getComputedStyle(x).color); if (!b || f[3] < .98) return 99; const a = parlak(f), c = parlak(b); return (Math.max(a, c) + .05) / (Math.min(a, c) + .05); };
  for (const pal of ["mercan", "zumrut", "lavanta", "gece"].map((x, i) => PAL[i] || x)) for (const tema of ["light", "dark"]) { await ac({ kim: "premium", ls: { "ake.pal": pal, "ake.tema": tema } }); const z = bul("#main h1,#main h2,#main p,#main .btn,.tabbar span").filter(x => x.textContent.trim() && parseFloat(W.getComputedStyle(x).opacity) === 1).slice(0, 60).map(x => [oran(x), x.textContent.trim().slice(0, 25)]).filter(x => x[0] < 4.5); k(`palet ${pal}, ${tema === "dark" ? "koyu" : "açık"}: yazılar okunur (4,5:1)`, !z.length && D().documentElement.dataset.theme === tema, z.slice(0, 3)); }
  for (const ls of [{ "ake.yazi": "xl" }, { "ake.kontrast": "yuksek", "ake.yazi": "xl", "ake.tema": "dark" }]) { await ac({ kim: "premium", ls }); const kotu = []; for (const y of ROTA) { await git(y); if (tasma() > 0) kotu.push([y, tasma()]); } basla("study", e("BANK.filter(q=>q.p).slice(0,1).concat(BANK.slice(5,7)).map(q=>q.id)")); await bek(kosul); await bekle(300); if (tasma() > 0) kotu.push(["soru", tasma()]); const h = bul('.run [data-a="pick"]').map(x => x.getBoundingClientRect().height); k(`büyük yazı${ls["ake.kontrast"] ? " + yüksek kontrast + koyu" : ""}: taşma yok, şıklar en az 44 piksel`, !kotu.length && h.length === 5 && h.every(x => x >= 44), [kotu, h]); temiz("büyük yazı"); }
});
sen("ayar", "Ayarlar: tema ve hareket seçenekleri", async () => {
  await ac({ kim: "premium", yol: "ayarlar" }); e("document.querySelectorAll('details').forEach(d=>d.open=true)"); await bekle(200);
  const dug = (a, v) => bul(`[data-a="erisim"][data-k="${a}"][data-v="${v}"]`)[0], eksik = [["tema", "light"], ["tema", "dark"], ["tema", "auto"], ["hareket", "on"], ["hareket", "az"], ["hareket", "off"]].filter(([a, v]) => !dug(a, v)); k("üç tema ve üç hareket seçeneği var", !eksik.length, eksik); if (eksik.length) return;
  dug("tema", "dark").click(); await bekle(200); k("Koyu tema uygulanır", D().documentElement.dataset.theme === "dark"); e("document.querySelectorAll('details').forEach(d=>d.open=true)"); dug("hareket", "off").click(); await bekle(200); await ac({ koru: true, yol: "ayarlar" });
  k("yenileyince seçimler durur", D().documentElement.dataset.theme === "dark" && e("ERISIM.hareket") === "off"); e("document.querySelectorAll('details').forEach(d=>d.open=true)"); await bekle(100); dug("tema", "auto").click(); await bekle(200); const koyu = matchMedia("(prefers-color-scheme: dark)").matches; k("Sistemle aynı seçeneği cihazın temasını izler", D().documentElement.dataset.theme === (koyu ? "dark" : "light"), [D().documentElement.dataset.theme, koyu]); temiz("ayarlar");
});
let PAL = [];
async function iste(ad, yazi, kos, sonra) {   /* cihazda elle ya da sürücüyle yapılan tek hareket; süre dolarsa "yapılmadı" */
  C.istek = ad; const b = $("#istek"); b.querySelector("span").textContent = yazi; b.hidden = false; let atla = false; b.querySelector("button").onclick = () => { atla = true; };
  const t = Date.now(); while (!atla && Date.now() - t < ISTEK_SN * 1000 && !kos()) await bekle(200); b.hidden = true; C.istek = null;
  if (!kos()) { yok(ad, atla ? "kullanıcı atladı" : "hareket yapılmadı"); return; } await bekle(900); await sonra();
}
sen("dondur", "Döndürme ve arka plan (gerçek hareket)", async () => {
  await ac({ kim: "premium" }); basla("exam", e("BANK.filter(q=>q.ks&&!q.p).slice(0,4).map(q=>q.id)"), 10); await bek(kosul); await bas('.run [data-a="pick"]', 2); const a = R("ans[0]"), ilk = innerWidth > innerHeight, w0 = innerWidth, ayni = () => R("ans[0]") === a && R("cur") === 0;
  await iste("yatay ve dikey", ilk ? "Cihazı dik çevir." : "Cihazı yan çevir.", () => Math.abs(innerWidth - w0) > 40, async () => { k("döndürünce seçim ve deneme kaybolmaz", ayni()); k("döndürünce yatay taşma yok", tasma() <= 0, tasma()); const q = bul(".run .qnav")[0]; if (q) { const r = q.getBoundingClientRect(); k("döndürünce düğme çubuğu ekranda", r.bottom <= W.innerHeight + 1 && r.top >= 0, [r.top, r.bottom, W.innerHeight]); } });
  let gizli = 0; const g = () => { if (document.visibilityState === "hidden") gizli = Date.now(); }; document.addEventListener("visibilitychange", g); const s1 = e("RUN.start"), d0 = Date.now();
  await iste("arka plana alma", "Ana ekrana dön, beş saniye bekle, bu sayfaya geri gel.", () => gizli && document.visibilityState === "visible" && Date.now() - gizli > 1500, async () => { k("geri gelince seçim ve deneme duruyor", ayni() && e("RUN.start") === s1); await bekle(1200); const m = /(\d+):(\d\d)/.exec(D().querySelector("#timer").innerText), kal = +m[1] * 60 + +m[2], bek2 = 600 - (Date.now() - s1) / 1000; k("deneme süresi arka planda da gerçek saatle ilerledi", Math.abs(kal - bek2) < 4, [kal, Math.round(bek2)]); });
  document.removeEventListener("visibilitychange", g);
  const tablet = /iPad/.test(C.ortam.cihaz) || (/Android/.test(navigator.userAgent) && Math.min(screen.width, screen.height) >= 600), tam = innerWidth;
  if (tablet) await iste("bölünmüş ekran", "Ekranı ikiye böl (Split View). Yapamıyorsan atla.", () => innerWidth < tam * .8 && innerWidth < Math.max(screen.width, screen.height) * .75 && !(innerWidth === screen.width || innerWidth === screen.height), async () => { k("bölününce seçim ve deneme duruyor", ayni()); k("bölününce yatay taşma yok", tasma() <= 0, tasma()); await git("plan"); k("bölünmüş planda taşma yok", tasma() <= 0, tasma()); });
  temiz("döndürme");
});

/* ---------- koşu ---------- */
async function surum(m) { try { const b = new TextEncoder().encode(m), h = new TextEncoder().encode("blob " + b.length + "\0"), t = new Uint8Array(h.length + b.length); t.set(h); t.set(b, h.length); return [...new Uint8Array(await crypto.subtle.digest("SHA-1", t))].map(x => x.toString(16).padStart(2, "0")).join(""); } catch (x) { return "ölçülemedi"; } }
(async () => {
  const bas0 = Date.now(), r = await fetch("/index.html", { cache: "no-store" }); HTML = await r.text(); if (!/<head>/i.test(HTML)) { $("#ust").textContent = "Site sayfası okunamadı."; k("site okunur", false, r.status); }
  const v = document.createElement("div"); v.style.cssText = "position:fixed;padding:env(safe-area-inset-top) env(safe-area-inset-right) env(safe-area-inset-bottom) env(safe-area-inset-left)"; document.body.appendChild(v); const cs = getComputedStyle(v), ipad = /Macintosh/.test(navigator.userAgent) && navigator.maxTouchPoints > 1;
  const UAD = navigator.userAgentData && navigator.userAgentData.getHighEntropyValues ? await navigator.userAgentData.getHighEntropyValues(["model", "platformVersion", "fullVersionList"]).catch(() => null) : null;
  C.ortam = { cihaz: /iPhone/.test(navigator.userAgent) ? "iPhone" : ipad || /iPad/.test(navigator.userAgent) ? "iPad" : UAD ? (UAD.model || UAD.platform) + " " + UAD.platformVersion : navigator.platform, sistem: (/(OS [\d_]+|Android [\d.]+|Windows NT [\d.]+|Mac OS X [\d_]+)/.exec(navigator.userAgent) || [""])[0], tarayici: navigator.userAgent, ekran: `${screen.width}x${screen.height}@${devicePixelRatio}`, pencere: `${innerWidth}x${innerHeight}`, guvenliAlan: [cs.paddingTop, cs.paddingRight, cs.paddingBottom, cs.paddingLeft].join("/"), adres: location.host, sayfa: await surum(HTML), zaman: new Date().toISOString() };
  try {
    adim = "hazırlık"; DEPO = {}; W = await yaz($("#sahne"), "bugun"); await bek(() => e("typeof BANK_TUM!=='undefined'&&BANK_TUM.length>100&&typeof PALET!=='undefined'"), 25000); IZIN = e("BANK_TUM.map(q=>q.id)"); PAL = Object.keys(e("PALET")).slice(0, 4);
    for (const s of S) { if (YALNIZ && !YALNIZ.split(",").includes(s.kod)) continue; adim = s.ad; if (s.kod === "dondur" && Q.get("hareket") === "0") { yok("döndürme ve arka plan", "bu koşuda istenmedi"); continue; }
      try { await s.fn(); } catch (x) { k("adım tamamlanır", false, String(x && x.message || x) + (HATA[0] ? " · " + HATA[0] : "")); } }
  } catch (x) { k("site açılır", false, String(x)); }
  const say2 = d => SONUC.filter(x => x.d === d).length, ozet = `gecti=${say2("GEÇTİ")} kaldi=${say2("KALDI")} yapilmadi=${say2("YAPILMADI")}`;
  C.ozet = ozet; C.metin = `AKE CİHAZ TESTİ\n${ozet}\n${Object.entries(C.ortam).map(([a, b]) => a + ": " + b).join("\n")}\nsure: ${Math.round((Date.now() - bas0) / 1000)} sn\n` + SONUC.map(x => `${x.d} · ${x.adim} · ${x.ad}${x.ek ? " · " + x.ek : ""}`).join("\n");
  $("#sahne").remove(); $("#cihaz-sonuc").textContent = "CIHAZ_SONUC " + ozet; $("#metin").value = C.metin; SONUC.forEach(x => { const l = document.createElement("li"); if (x.d === "KALDI") l.className = "k"; l.textContent = `${x.d} · ${x.ad}${x.ek ? " · " + x.ek : ""}`; $("#liste").appendChild(l); }); $("#rapor").hidden = false; $("#ust").textContent = "Cihaz testi bitti"; scrollTo(0, 0);
  $("#kopyala").onclick = async () => { let ok = false; try { await navigator.clipboard.writeText(C.metin); ok = true; } catch (x) { $("#metin").select(); try { ok = document.execCommand("copy"); } catch (y) { } } $("#kopya-durum").textContent = ok ? "Kopyalandı. Sohbete yapıştırabilirsin." : "Kopyalanamadı. Aşağıdaki metni seçip kopyala."; };
  C.bitti = true;
})();
})();
