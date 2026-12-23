// AKE Akademi · açık kalmış ESKİ site sekmelerinin (koşullu yazmayı bilmeyen sürüm, gövdede "_b" yok) hesap belgesine yazması.
// Eski sekme belgenin TAMAMINI kendi kopyasıyla ezer ve yanlış kaydını baştan kurarken olay kimliklerini (e) siler. O kod zaten açık olduğu için tarayıcıda düzeltilemez;
// sunucu bu yazmayı üstüne yazmak yerine hesaptaki belgeyle BİRLEŞTİRİR. Yalnız yanlış defteri ve denemeler; öbür alanlarda eski kural sürer.
//
// Yanlış sayacı (n): eski kayıtta kimlik yoktur ama her yanlışın zamanı (ts) vardır. Kimlik zamandan türetilir ("t<ts>"): aynı belge kaç kez gönderilirse gönderilsin aynı
// yanlış bir kez sayılır. Eski sürümden kalan, kimliği bilinmeyen yanlışlar tabandadır (n - e sayısı); onlardan önceki zamanlı kopya yeni yanlış sayılmaz.
// Sayaç hiçbir durumda fazla çıkmaz. Eksik kalabildiği tek durum: eski sekme aynı soruyu, araya eşitleme girmeden, birden çok kez yanlış yapar ve aynı anda başka cihaz da yapar.
import { defterKirp, zamanKimlik, OLAY_EN_COK } from "./yanlis-defteri.js";
export const ESKI_BIRLES = ["mistakes", "exams"];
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
  const yeni = !re.includes(k) && sayi(c.ts) !== sayi(r.ts) && sayi(c.ts) > esik;
  if (!yeni) { const s = ileri(r, { ...c, n: Math.min(cn, rn) }); return { ...s, n: Math.max(rn, sayi(c.ts) === sayi(r.ts) ? cn : 0), e: re }; }
  const son = sayi(c.ts) > sayi(r.ts) ? c : r;   // daha geç yapılan yanlış durumu belirler: öğrenilmiş soru yeniden açılır
  return { ...son, n: Math.max(rn + 1, cn), e: [...re, k].slice(-OLAY_EN_COK) };
}
/* hesap: hesaptaki belge (yoksa {}), gelen: eski sekmenin belgesi. Hesapta olup gelende olmayan kayıt korunur (sekme onu hiç görmemiş olabilir). */
export function eskiBirles(alan, hesap, gelen) {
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
export const sifirlamaAni = (alan, hesap, yeni, simdi) => (!bosMu(alan, hesap) && bosMu(alan, yeni) ? simdi : sayi(nesne(hesap)._sf));
/* Eski sekmeye 409 dönülür mü: birleşim gönderdiğinden farklıysa evet; eski sürüm 409'da hesabı yeniden okur ve birleşmiş belgeyi alır. */
export function farkliMi(alan, gelen, son) {
  const oz = d => (alan === "exams" ? (d.exams || []).map(e => String(e.id)).sort() : Object.entries(nesne(d.mistakes)).map(([k, m]) => [k, ...sira(m), m.dk]).sort((a, b) => (a[0] < b[0] ? -1 : 1)));
  return JSON.stringify(oz(nesne(gelen))) !== JSON.stringify(oz(son));
}
