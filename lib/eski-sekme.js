// AKE Akademi · açık kalmış ESKİ site sekmelerinin (koşullu yazmayı bilmeyen sürüm, gövdede "_b" yok) hesap belgesine yazması.
// Eski sekme belgenin TAMAMINI kendi kopyasıyla ezer ve yanlış kaydını baştan kurarken olay kimliklerini (e) siler. O kod zaten açık olduğu için tarayıcıda düzeltilemez;
// sunucu bu yazmayı üstüne yazmak yerine hesaptaki belgeyle BİRLEŞTİRİR. Bütün hesap belgeleri kapsanır (stats zaten olay olay işlenir).
//
// Yanlış sayacı (n): eski kayıtta kimlik yoktur ama her yanlışın zamanı (ts) vardır. Kimlik zamandan türetilir ("t<ts>"): aynı belge kaç kez gönderilirse gönderilsin aynı
// yanlış bir kez sayılır. Eski sürümden kalan, kimliği bilinmeyen yanlışlar tabandadır (n - e sayısı); onlardan önceki zamanlı kopya yeni yanlış sayılmaz.
// Sayaç hiçbir durumda fazla çıkmaz. Eksik kalabildiği tek durum: eski sekme aynı soruyu, araya eşitleme girmeden, birden çok kez yanlış yapar ve aynı anda başka cihaz da yapar.
import { defterKirp, zamanKimlik, OLAY_EN_COK } from "./yanlis-defteri.js";
export const ESKI_BIRLES = ["mistakes", "exams", "profile", "plan", "cards", "ai", "reports"];
/* ---- Plan, profil, kart, AI soruları, bildirimler ----
   Eski sekme "şunu değiştirdim" demez, yalnız elindeki kopyanın tamamını yollar. Bayat kopyayı gerçek değişiklikten ayırmak için sunucu iki şey tutar (istemciye ait değildir, her yazmada
   sunucu yeniden koyar):  _gd: her alanın ÖNCEKİ değerlerinin özeti (son 6)   _sl: güncel sürümle silinmiş kayıtların kimlikleri (son 400).
     gelen değer = hesaptaki            → değişiklik yok
     gelen değer = hesabın eski değeri  → bayat kopya, hesaptaki kalır
     gelen değer hiç görülmemiş         → eski sekmede yapılmış gerçek değişiklik, alınır
     hesapta olup gelende olmayan kayıt → KALIR (sekme onu hiç görmemiş olabilir; silme olduğundan emin olunamaz)
     kart                               → en son çalışılan durum kalır
     gelende olup hesapta olmayan kayıt → silinmişse geri gelmez, değilse eklenir
   Kuşkuda veri korunur. Bedeli: eski sekmede silinen görev, sekme yenilenene kadar geri görünür. */
const KAYITLI = { plan: 1, profile: 1, cards: 1, ai: 1, reports: 1 };
const jsn = v => JSON.stringify(v, (k, x) => (x && typeof x === "object" && !Array.isArray(x) ? Object.fromEntries(Object.keys(x).sort().map(a => [a, x[a]])) : x)) || "null";
const ozet = v => { const m = jsn(v); let a = 0x811c9dc5, b = 5381; for (let i = 0; i < m.length; i++) { a = Math.imul(a ^ m.charCodeAt(i), 0x01000193); b = (Math.imul(b, 33) + m.charCodeAt(i)) | 0; } return (a >>> 0).toString(36) + (b >>> 0).toString(36); };
const GUN = 86400000, KUTU = [0, 1, 2, 4, 8, 16];   // index.html BOXDAYS
/* Kartın en son ne zaman çalışıldığı, tekrar tarihinden geri hesaplanır (bilinmedi: 10 dk sonra; bilindi: kutunun gün sayısı sonra) */
export const kartZamani = (c, simdi) => { const d = sayi(nesne(c).due), b = sayi(nesne(c).b); return b === 1 && d - 600000 <= simdi ? d - 600000 : d - (KUTU[b] || 0) * GUN; };
const liste = v => (Array.isArray(v) ? v.filter(x => x && typeof x === "object") : []), kimlikle = v => { const o = new Map(); liste(v).forEach((x, i) => o.set(String(x.id == null ? "?" + i : x.id), x)); return o; };
/* Hesap belgesinin sürüm geçmişi (_ug, en eskisi başta, son 120). Tarayıcıdaki kopyanın sürümü bu geçmişte VARSA kopya yalnız bayattır; geçmişin başından yeni olup geçmişte YOKSA
   o sekmede yapılmış ama hesaba hiç ulaşmamış bir değişikliktir (index.html alanAl "ulasmamis"). Bu ayrım olmadan plan ve profilde "yeni olan kazanır" kuralı o değişikliği silerdi. */
export const surumGecmisi = (once, ...yeni) => { const e = nesne(once), l = Array.isArray(e._ug) ? e._ug.filter(Number.isSafeInteger) : sayi(e._u) ? [sayi(e._u)] : []; return [...l, ...yeni.filter(x => Number.isSafeInteger(x) && x > 0 && !l.includes(x))].slice(-120); };
/* belge → { "grup/kimlik": kayıt }; profil ve plan ayarları tek kayıttır */
function kayitlar(alan, d) {
  const D = nesne(d), m = new Map();
  if (alan === "profile") m.set("p/", nesne(D.profile));
  if (alan === "plan") { const { tasks, ...ayar } = nesne(D.plan); m.set("a/", ayar); for (const [k, v] of kimlikle(tasks)) m.set("g/" + k, v); }
  if (alan === "cards") { for (const [k, v] of Object.entries(nesne(D.cards))) m.set("k/" + k, v); for (const [k, v] of kimlikle(D.myCards)) m.set("b/" + k, v); }
  if (alan === "ai") for (const [k, v] of kimlikle(D.aiQs)) m.set("s/" + k, v);
  if (alan === "reports") for (const [k, v] of Object.entries(nesne(D.reports))) m.set("r/" + k, v);
  return m;
}
const TEK = k => k === "p/" || k === "a/";
const grup = (m, g) => [...m].filter(([k]) => k.startsWith(g + "/")), nesneYap = L => { const o = {}; for (const [k, v] of L) koy(o, k.slice(2), v); return o; };
function belgeYap(alan, m) {
  if (alan === "profile") return { profile: m.get("p/") };
  if (alan === "plan") return { plan: { ...m.get("a/"), tasks: grup(m, "g").map(x => x[1]) } };
  if (alan === "cards") return { cards: nesneYap(grup(m, "k")), myCards: grup(m, "b").map(x => x[1]) };
  if (alan === "ai") return { aiQs: grup(m, "s").map(x => x[1]).slice(-300) };
  return { reports: nesneYap(grup(m, "r")) };
}
/* Kabul edilen her yazmada: hesaptaki belge (once) → yeni belge. Değişen alanların önceki özeti ve silinen kimlikler. */
export function izle(alan, once, yeni) {
  if (!KAYITLI[alan] || !once) return yeni;
  const A = kayitlar(alan, once), B = kayitlar(alan, yeni), eskiGd = nesne(once._gd), gd = {}, sl = new Set(Array.isArray(once._sl) ? once._sl.map(String) : []);
  for (const [k, b] of B) {
    sl.delete(k); if (!/^[pag]\//.test(k)) continue;   // kart, AI sorusu ve bildirimde önceki değer gerekmez (tarihle ya da kimlikle ayrılır)
    const a = A.get(k), g = {}, e = nesne(sahip(eskiGd, k) ? eskiGd[k] : null);
    for (const f of new Set([...Object.keys(e), ...Object.keys(nesne(a)), ...Object.keys(nesne(b))])) {
      const h = (Array.isArray(e[f]) ? e[f] : []).filter(x => typeof x === "string"), simdiki = ozet(nesne(b)[f]);
      if (a && jsn(nesne(a)[f]) !== jsn(nesne(b)[f])) h.push(ozet(nesne(a)[f]));
      const son = [...new Set(h)].filter(x => x !== simdiki).slice(-6); if (son.length) koy(g, f, son);
    }
    if (Object.keys(g).length) koy(gd, k, g);
  }
  for (const k of A.keys()) if (!B.has(k)) { sl.delete(k); sl.add(k); }
  const o = { ...yeni }; delete o._gd; delete o._sl;
  if (Object.keys(gd).length) o._gd = gd; if (sl.size) o._sl = [...sl].slice(-400);
  return o;
}
function kayitliBirles(alan, hesap, gelen, simdi) {
  const A = kayitlar(alan, hesap), B = kayitlar(alan, gelen), gd = nesne(nesne(hesap)._gd), sl = new Set(Array.isArray(nesne(hesap)._sl) ? hesap._sl.map(String) : []), m = new Map(A);
  for (const [k, b] of B) {
    if (!A.has(k)) { if (!sl.has(k)) m.set(k, b); continue; }
    const a = A.get(k), h = nesne(sahip(gd, k) ? gd[k] : null);
    if (!b || typeof b !== "object") continue;
    if (k.startsWith("k/")) {   // kart durumu (kutu + tarih) bütündür
      if (kartZamani(b, simdi) > kartZamani(a, simdi)) m.set(k, { ...nesne(a), ...b }); continue;
    }
    const o = { ...nesne(a) }, bos = k === "p/" && tanismasiz(b) && !tanismasiz(a);   // tanışmayı tamamlamamış sekmenin boş varsayılanları değişiklik değildir
    for (const f of Object.keys(b)) if (!(bos && varsayilanMi(f, b[f])) && jsn(b[f]) !== jsn(o[f]) && !(Array.isArray(h[f]) && h[f].includes(ozet(b[f])))) koy(o, f, b[f]);
    m.set(k, o);
  }
  return belgeYap(alan, m);
}
/* Eski sekmede "Sıfırla": bütün alanlar art arda boş yazılır, ilki profildir. Profil sıfırlandıysa sonraki boş belgeler de gerçekten sıfırlamadır; tek başına boş bir plan ise değildir.
   Sıfırlanan profilde varsayılandan başka hiçbir değer yoktur; tek bir ayarı değişmiş boş profil, tanışması başka cihazda tamamlanmış sekmedir. */
const BOS_PROFIL = { name: "", alan: "SAY", hedef: "", gunluk: 40, ok: false }, tanismasiz = p => !nesne(p).ok && !nesne(p).name;
const varsayilanMi = (f, v) => v === undefined || v === null || f === "examDate" || (sahip(BOS_PROFIL, f) && BOS_PROFIL[f] === v);
export const profilSifirMi = (hesap, gelen) => { const a = nesne(nesne(hesap).profile), b = nesne(nesne(gelen).profile); return !tanismasiz(a) && tanismasiz(b) && Object.keys(b).every(f => varsayilanMi(f, b[f])); };
export const bosKayitli = (alan, d) => !!KAYITLI[alan] && ![...kayitlar(alan, d)].some(([k, v]) => (TEK(k) ? Object.keys(nesne(v)).length && alan === "profile" : true));
export const kayitliMi = alan => !!KAYITLI[alan];
const nesne = v => (v && typeof v === "object" && !Array.isArray(v) ? v : {});
const sayi = v => (typeof v === "number" && Number.isFinite(v) ? Math.trunc(v) : 0);
const sahip = (o, k) => Object.prototype.hasOwnProperty.call(o, k);
const koy = (o, k, v) => Object.defineProperty(o, k, { value: v, enumerable: true, configurable: true, writable: true });
const temizE = m => (Array.isArray(m.e) ? m.e.filter(x => typeof x === "string" && x.length <= 40) : null);
const sira = m => [sayi(m.n), m.learned ? 1 : 0, sayi(m.ok), sayi(m.ts)];
const ileri = (a, b) => { const x = sira(a), y = sira(b); for (let i = 0; i < 4; i++) if (x[i] !== y[i]) return x[i] > y[i] ? a : b; return a; };   // index.html yanlisYeni ile aynı

/* r: hesaptaki kayıt, c: eski sekmenin gönderdiği kayıt */
export function kayitBirles(r, c) {
  const re = temizE(r) || [zamanKimlik(r.ts)], rn = sayi(r.n), cn = sayi(c.n), ce = temizE(c);
  if (ce) {   // kaydı bu sekme yeniden kurmamış (yalnız tekrar/öğrenildi değişmiş olabilir): kimlikler birleşir
    const e = [...new Set([...re, ...ce])];
    return { ...ileri(r, c), n: rn + e.length - re.length, e: e.slice(-OLAY_EN_COK) };
  }
  const k = zamanKimlik(c.ts), taban = rn - re.length, bilinen = re.filter(x => /^t[0-9a-z]+$/.test(x)).map(x => parseInt(x.slice(1), 36));
  const esik = taban > 0 ? (bilinen.length ? Math.min(...bilinen) : sayi(r.ts)) : -1;
  /* Zaman eşitliği tek başına "aynı yanlış" demek değildir: hesaptaki kaydın kimlikleri biliniyorsa ve bu zaman aralarında yoksa, iki cihazda aynı milisaniyede yapılmış ayrı bir yanlıştır (#113 CI). */
  const yeni = !re.includes(k) && (sayi(c.ts) !== sayi(r.ts) || !!temizE(r)) && sayi(c.ts) > esik;
  if (!yeni) { const s = ileri(r, { ...c, n: Math.min(cn, rn) }); return { ...s, n: Math.max(rn, sayi(c.ts) === sayi(r.ts) ? cn : 0), e: re }; }
  const son = sayi(c.ts) > sayi(r.ts) ? c : r;   // daha geç yapılan yanlış durumu belirler: öğrenilmiş soru yeniden açılır
  return { ...son, n: Math.max(rn + 1, cn), e: [...re, k].slice(-OLAY_EN_COK) };
}
/* hesap: hesaptaki belge (yoksa {}), gelen: eski sekmenin belgesi. Hesapta olup gelende olmayan kayıt korunur (sekme onu hiç görmemiş olabilir). */
export function eskiBirles(alan, hesap, gelen, simdi = Date.now()) {
  if (KAYITLI[alan]) { const H = nesne(hesap), G = { ...nesne(gelen) }; for (const k of ["_gd", "_sl", "_sf", "_ug"]) delete G[k]; return { ...G, ...H, ...kayitliBirles(alan, H, G, simdi) }; }
  const H = nesne(hesap), sf = sayi(H._sf), o = { ...nesne(gelen), ...H }; if (!sf) delete o._sf;   // tanınmayan ek alanlar iki taraftan da korunur; _sf yalnız sunucunundur
  if (alan === "exams") {
    const l = v => (Array.isArray(v) ? v.filter(e => e && typeof e === "object") : []), M = new Map(l(H.exams).map(e => [String(e.id), e]));
    for (const e of l(nesne(gelen).exams)) { const v = M.get(String(e.id)); if (v ? !v.qs && e.qs : !(sf && sayi(e.date) <= sf)) M.set(String(e.id), e); }
    o.exams = [...M.values()].sort((a, b) => sayi(a.date) - sayi(b.date)).slice(-60);
    return o;
  }
  const M = {}, R = nesne(H.mistakes), C = nesne(nesne(gelen).mistakes);
  for (const k of Object.keys(R)) koy(M, k, R[k]);
  for (const k of Object.keys(C)) {
    const c = C[k]; if (!c || typeof c !== "object" || !c.q || (sf && sayi(c.ts) <= sf)) continue;   // sıfırlamadan önceki kopya geri gelmez
    koy(M, k, sahip(R, k) ? kayitBirles(R[k], c) : { ...c, e: temizE(c) || [zamanKimlik(c.ts)] });
  }
  o.mistakes = M; return defterKirp(o);
}
const bosMu = (alan, d) => (alan === "exams" ? !(Array.isArray(nesne(d).exams) && d.exams.length) : !Object.keys(nesne(nesne(d).mistakes)).length);
/* Belge tamamen boşaltıldıysa (sıfırlama) anı saklanır; sonradan yazan eski bir sekme silinen kayıtları geri getiremez. */
export const sifirlamaAni = (alan, hesap, yeni, simdi) => (KAYITLI[alan] ? (alan === "profile" && profilSifirMi(hesap, yeni) ? simdi : sayi(nesne(hesap)._sf)) : !bosMu(alan, hesap) && bosMu(alan, yeni) ? simdi : sayi(nesne(hesap)._sf));
/* Eski sekmeye 409 dönülür mü: birleşim gönderdiğinden farklıysa evet; eski sürüm 409'da hesabı yeniden okur ve birleşmiş belgeyi alır. */
export function farkliMi(alan, gelen, son) {
  if (KAYITLI[alan]) { const a = kayitlar(alan, gelen), b = kayitlar(alan, son); return a.size !== b.size || [...a].some(([k, v]) => jsn(v) !== jsn(b.get(k))); }
  const oz = d => (alan === "exams" ? (d.exams || []).map(e => String(e.id)).sort() : Object.entries(nesne(d.mistakes)).map(([k, m]) => [k, ...sira(m), m.dk]).sort((a, b) => (a[0] < b[0] ? -1 : 1)));
  return JSON.stringify(oz(nesne(gelen))) !== JSON.stringify(oz(son));
}
