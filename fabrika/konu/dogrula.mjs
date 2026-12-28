// Konu Anlatımı doğrulayıcı (kodla, ücretsiz). Çalıştırma: node fabrika/konu/dogrula.mjs [dosya…]  (çıkış 1 = hata)
// Şema + AYRI kontroller: matematik işlemleri KODLA hesaplanır, her tarih/yıl listelenir, fen birimleri kapalı listeden, dil örnekleri kural tabanlı;
// 'egitmen_onayli'/'yayinda' yalnız eğitmen onayı + tüm tarihler doğrulandı + kazanım doğrulandı ise kabul edilir. Yapay zekâ çıktısı OTOMATİK yayımlanmaz.
import { readFileSync, readdirSync, existsSync } from "node:fs";
import { fileURLToPath } from "node:url";
import path from "node:path";
const KOK = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
export const DURUMLAR = ["taslak", "incelemede", "egitmen_onayli", "yayinda"];
const SEMA = JSON.parse(readFileSync(KOK + "/fabrika/konu/sema/konu-anlatimi.schema.json", "utf8"));
const html = readFileSync(KOK + "/index.html", "utf8");
export const DERSLER = Object.fromEntries([...html.matchAll(/^\s{2}(\w+):\s+\{ n: "([^"]+)", e: "(TYT|AYT|YDT)" \}/gm)].map(m => [m[1], { ad: m[2], sinav: m[3] }]));

function sema(v, s, yol, h) {   // JSON Schema alt kümesi: type, enum, const, required, properties, items, min/max, pattern, additionalProperties:false
  const tip = x => x === null ? "null" : Array.isArray(x) ? "array" : Number.isInteger(x) ? "integer" : typeof x;
  const tipler = [].concat(s.type || []);
  if (tipler.length && !tipler.some(t => t === tip(v) || (t === "number" && typeof v === "number") || (t === "integer" && Number.isInteger(v)))) return h.push(`${yol}: tür ${tip(v)} (beklenen ${tipler})`);
  if (s.enum && !s.enum.includes(v)) h.push(`${yol}: izinli değil (${JSON.stringify(v)})`);
  if ("const" in s && v !== s.const) h.push(`${yol}: ${JSON.stringify(s.const)} olmalı`);
  if (typeof v === "string") { if (s.maxLength && v.length > s.maxLength) h.push(`${yol}: ${v.length} > ${s.maxLength} karakter`); if (s.pattern && !new RegExp(s.pattern).test(v)) h.push(`${yol}: biçim uygun değil`); }
  if (typeof v === "number") { if (s.minimum != null && v < s.minimum) h.push(`${yol}: < ${s.minimum}`); if (s.maximum != null && v > s.maximum) h.push(`${yol}: > ${s.maximum}`); }
  if (Array.isArray(v)) { if (s.minItems && v.length < s.minItems) h.push(`${yol}: en az ${s.minItems} öğe`); if (s.maxItems && v.length > s.maxItems) h.push(`${yol}: en çok ${s.maxItems} öğe`); if (s.items) v.forEach((x, i) => sema(x, s.items, `${yol}[${i}]`, h)); }
  if (v && typeof v === "object" && !Array.isArray(v)) {
    for (const r of s.required || []) if (!(r in v)) h.push(`${yol}: '${r}' eksik`);
    if (s.additionalProperties === false) for (const k of Object.keys(v)) if (!(k in (s.properties || {}))) h.push(`${yol}: bilinmeyen alan '${k}'`);
    for (const [k, alt] of Object.entries(s.properties || {})) if (k in v) sema(v[k], alt, `${yol}.${k}`, h);
  }
}
const hesapla = ifade => { if (!/^[0-9+\-*/().\s]+$/.test(ifade)) throw new Error("izinsiz karakter"); return Function(`"use strict";return (${ifade})`)(); };
const metinler = (k, secenekli = true) => [k.kisa.metin, ...k.kisa.maddeler, ...k.tam.bolumler.map(b => b.govde), ...k.tam.ornekler.flatMap(o => [o.soru, o.sonuc, ...o.adimlar.map(a => a.metin)]), ...k.tam.yayginHatalar.flatMap(x => [x.hata, x.duzeltme]), ...k.yoklama.flatMap(y => [y.soru, y.aciklama, ...(secenekli ? y.secenekler : [])])].join(" \n ");
const UNSUZ_YUM = { p: "b", ç: "c", t: "d", k: "ğ" };
function dilKurali(d) {
  const { kok, ek, sonuc, olay } = d;
  if (olay === "yok") return sonuc === kok + ek;
  if (olay === "unsuz-yumusamasi") { const s = kok.at(-1); return UNSUZ_YUM[s] && sonuc === kok.slice(0, -1) + UNSUZ_YUM[s] + ek; }
  if (olay === "unsuz-benzesmesi") return /[fstkçşhp]$/.test(kok) && /^[cdg]/.test(ek) && sonuc === kok + ({ c: "ç", d: "t", g: "k" })[ek[0]] + ek.slice(1);
  if (olay === "unlu-dusmesi") return sonuc.length === kok.length + ek.length - 1 && /^[aeıioöuü]/.test(ek);
  if (olay === "unlu-daralmasi") return /[ae]$/.test(kok) && /[ıiuü]/.test(sonuc.slice(kok.length - 1, kok.length));
  if (olay === "unsuz-ikizlesmesi") return sonuc === kok + kok.at(-1) + ek;
  return false;
}
export function dogrulaKonu(k, { kayitliSiralar } = {}) {
  const h = [], u = [];
  sema(k, SEMA, "konu", h); if (h.length) return { hata: h, uyari: u };
  if (!DERSLER[k.ders]) h.push(`ders '${k.ders}' SUBJ'da yok`); else if (DERSLER[k.ders].sinav !== k.sinav) h.push(`ders ${k.ders} sınavı ${DERSLER[k.ders].sinav}, konuda ${k.sinav}`);
  if (!k.id.startsWith(k.sinav.toLowerCase() + "-")) h.push("id sınav önekiyle başlamalı");
  if (k.ilgiliSoru.ders !== k.ders) h.push("ilgiliSoru.ders konunun dersiyle aynı olmalı");
  { const ki = k.ilgiliSoru.kimlikler || []; if (ki.length && k.ilgiliSoru.adet !== ki.length) h.push("ilgiliSoru.adet, kimlikler listesindeki (yapay zekâ önerisi) kimlik sayısına eşit olmalı"); if (new Set(ki).size !== ki.length) h.push("ilgiliSoru.kimlikler yinelenen kimlik içeriyor"); if (k.ilgiliSoru.kimlikDurumu === "egitmen-onayli" && !(k.inceleme && k.inceleme.egitmen && k.inceleme.egitmen.onay)) h.push("ilgiliSoru.kimlikDurumu egitmen-onayli ancak eğitmen onayı yok"); if (ki.length && !k.ilgiliSoru.kimlikDurumu) h.push("ilgiliSoru.kimlikler için kimlikDurumu şart"); }
  const idler = [...k.tam.bolumler, ...k.tam.ornekler, ...k.yoklama].map(x => x.id); if (new Set(idler).size !== idler.length) h.push("yinelenen bölüm/örnek/yoklama id'si");
  const bolumId = new Set(k.tam.bolumler.map(b => b.id));
  for (const y of k.yoklama) {
    if (y.bolumRef && !bolumId.has(y.bolumRef)) h.push(`${y.id}: bolumRef '${y.bolumRef}' tanımsız`);
    if (y.dogru >= y.secenekler.length) h.push(`${y.id}: dogru indeksi seçenek sayısını aşıyor`);
    if (new Set(y.secenekler.map(s => s.trim())).size !== y.secenekler.length) h.push(`${y.id}: yinelenen seçenek`);
    if (y.secenekler.some(s => /^(hepsi|hiçbiri|yukarıdakilerin hepsi)/i.test(s.trim()))) h.push(`${y.id}: 'hepsi/hiçbiri' seçeneği yasak`);
    const uz = y.secenekler.map(s => s.length), mx = Math.max(...uz); if (uz[y.dogru] === mx && mx > 2 * (uz.reduce((a, b) => a + b, 0) / uz.length) && mx > 20) u.push(`${y.id}: doğru seçenek belirgin biçimde en uzun`);
  }
  const hesapId = new Set(k.kontrol.hesaplar.map(x => x.id)), tarihId = new Set(k.kontrol.tarihler.map(x => x.id));
  for (const x of k.kontrol.hesaplar) { try { const r = hesapla(x.ifade); if (!(Math.abs(r - x.beklenen) < 1e-9)) h.push(`hesap ${x.id}: ${x.ifade} = ${r}, metinde ${x.beklenen}`); } catch (e) { h.push(`hesap ${x.id}: ifade hesaplanamadı`); } }
  const refler = [...k.tam.ornekler.flatMap(o => o.adimlar), ...k.yoklama];
  for (const a of refler) { if (a.hesapRef && !hesapId.has(a.hesapRef)) h.push(`hesapRef '${a.hesapRef}' tanımsız`); if (a.tarihRef && !tarihId.has(a.tarihRef)) h.push(`tarihRef '${a.tarihRef}' tanımsız`); }
  const yillar = new Set(k.kontrol.tarihler.map(t => String(t.yil)));
  for (const m of metinler(k, false).matchAll(/(?<![\d,.])(1[0-9]{3}|20[0-9]{2})(?![\d])/g)) if (!yillar.has(m[1])) h.push(`metinde '${m[1]}' yılı kontrol.tarihler listesinde yok (tarihsel iddia kontrolsüz)`);
  for (const t of k.kontrol.tarihler) { if (t.ay != null && (t.ay < 1 || t.ay > 12)) h.push(`tarih ${t.id}: ay`); if (t.gun != null && (t.gun < 1 || t.gun > 31)) h.push(`tarih ${t.id}: gün`); }
  for (const d of k.kontrol.dilOrnekleri) if (!dilKurali(d)) h.push(`dil örneği ${d.id}: '${d.kok}'+'${d.ek}' → '${d.sonuc}' kurala uymuyor (${d.olay})`);
  if (k.kisa.metin.trim() === k.tam.bolumler[0].govde.trim()) h.push("kısa özet tam anlatımın kopyası");
  /* kopya koruması: resmî/ders kitabı metni fabrika/konu/kaynak/referans-metin/*.txt içindeyse 12 kelimelik ortak dizi YASAK (klasör yoksa atlanır) */
  const rd = KOK + "/fabrika/konu/kaynak/referans-metin";
  if (existsSync(rd)) { const kel = s => s.toLocaleLowerCase("tr").replace(/[^\p{L}\p{N}\s]/gu, " ").split(/\s+/).filter(Boolean); const mt = kel(metinler(k)); const dizi = new Set(); for (let i = 0; i + 12 <= mt.length; i++) dizi.add(mt.slice(i, i + 12).join(" ")); for (const f of readdirSync(rd)) { const r = kel(readFileSync(rd + "/" + f, "utf8")); for (let i = 0; i + 12 <= r.length; i++) if (dizi.has(r.slice(i, i + 12).join(" "))) { h.push(`referans metinle 12 kelimelik ortak dizi (${f}) — metni kopyalama`); break; } } }
  /* durum kapıları */
  const sev = DURUMLAR.indexOf(k.durum), e = k.inceleme.egitmen;
  if (sev >= 2) { if (!e.onay || !e.kim || !e.tarih) h.push("egitmen_onayli/yayinda: eğitmen onayı (onay+kim+tarih) şart"); if (k.kontrol.tarihler.some(t => !t.dogrulandi)) h.push("egitmen_onayli/yayinda: tüm tarihler 'dogrulandi' olmalı"); if (k.kazanimDurumu !== "dogrulandi" || !k.kazanimKimligi) h.push("egitmen_onayli/yayinda: resmî kazanım kimliği doğrulanmış olmalı"); if (k.kaynaklar.some(s => s.tur === "resmi-cerceve" && s.okundu === false)) h.push("egitmen_onayli/yayinda: resmî kaynak okunmuş olmalı (okunma, eğitmen onayı ve kazanım doğrulamasının yerine geçmez; bunlar ayrıca şart)"); }
  if (e.onay && sev < 2) u.push("eğitmen onayı işaretli ama durum hâlâ taslak/incelemede");
  return { hata: h, uyari: u };
}
export function hepsiniOku() { const d = KOK + "/fabrika/konu/taslak"; return readdirSync(d).filter(f => f.endsWith(".json")).sort().map(f => ({ dosya: f, konu: JSON.parse(readFileSync(d + "/" + f, "utf8")) })); }
if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  let kalan = 0; const liste = hepsiniOku(), idler = new Map();
  for (const { dosya, konu } of liste) { const r = dogrulaKonu(konu); if (idler.has(konu.id)) { r.hata.push("yinelenen konu id'si"); } idler.set(konu.id, 1); console.log(`${r.hata.length ? "KALDI" : "GEÇTİ"}  ${dosya}  durum=${konu.durum}${r.uyari.length ? "  uyarı: " + r.uyari.join("; ") : ""}`); r.hata.forEach(x => console.log("   - " + x)); if (r.hata.length) kalan = 1; }
  process.exit(kalan);
}
