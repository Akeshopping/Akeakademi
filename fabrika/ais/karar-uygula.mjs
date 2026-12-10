// Karar paketini uygular. İKİ TÜR vardır ve kayıtları KARIŞTIRILMAZ:
//  - tur "egitmen" (varsayılan; xlsx-oku.py çıktısı): eğitmenin açıkça 'kabul' dediği sorular → sorular/ake-ais-02.json, kayıt: kabul-egitmen.json, imza ZORUNLU.
//  - tur "teknik" (bağımsız çözüm partisi): çözümcü harfi anahtarla AYNI olan sorular → sorular/ake-ais-03.json, kayıt: kabul-teknik.json; imza yok,
//    'yontem' + 'cozumcu_harf' ZORUNLU. Bu kabul EĞİTMEN ONAYI DEĞİLDİR.
// 'kabul' sorular web statik havuzuna (sorular/<ad>.json + liste.json) VE D1/V2 göç kaynağına (aynı dosya + BEKLENEN) BİRLİKTE eklenir; inceleme.json güncellenir.
// Kullanım: node fabrika/ais/karar-uygula.mjs paket.json [--kok DIZIN] [--tarih YYYY-AA-GG]
// Paket yoksa/boşsa/geçersizse hiçbir şey değişmez. Production D1'e DOKUNMAZ.
import { readFileSync, writeFileSync, existsSync } from "node:fs";
import { DERSLER } from "../lib.mjs";

export const AD = "ake-ais-02", AD_TEKNIK = "ake-ais-03";
const HEDEF = { egitmen: { ad: AD, kayit: "fabrika/ais/kabul-egitmen.json" }, teknik: { ad: AD_TEKNIK, kayit: "fabrika/ais/kabul-teknik.json" } };
const oku = (k, y) => JSON.parse(readFileSync(k + y, "utf8")), yaz = (k, y, v) => writeFileSync(k + y, JSON.stringify(v, null, 1) + "\n");

export function kayitHatalari(q) {
  const h = [], hepsi = [q.q, q.p || "", ...(q.o || []), q.x || ""].join("\n");
  if (!DERSLER.includes(q.s)) h.push("bilinmeyen ders");
  if (![1, 2, 3].includes(q.d)) h.push("zorluk 1-3 değil");
  if (!q.t || !String(q.t).trim()) h.push("konu yok");
  if (!q.q || !String(q.q).trim()) h.push("kök yok");
  if (!Array.isArray(q.o) || q.o.length !== 5 || new Set(q.o.map(x => String(x ?? "").trim())).size !== 5 || q.o.some(x => !String(x ?? "").trim())) h.push("5 farklı dolu şık yok");
  if (!Number.isInteger(q.a) || q.a < 0 || q.a > 4) h.push("cevap 0-4 değil");
  if (!q.x || q.x.length < 40) h.push("çözüm yok/çok kısa");
  if (/[$\\]|\{,\}|\\begin/.test(hepsi)) h.push("LaTeX kalıntısı");
  if (/^\s*\|.*\|\s*$/m.test(hepsi)) h.push("tablo (site/mobil çizmiyor)");
  return h;
}

export function uygula(paketYolu, kok, tarih) {
  if (!kok.endsWith("/")) kok += "/";
  const paket = JSON.parse(readFileSync(paketYolu, "utf8")), tur = paket.tur || "egitmen", H = HEDEF[tur], inc = oku(kok, "fabrika/ais/inceleme.json");
  if (!H) return { hatalar: [`bilinmeyen paket türü: ${tur}`] };
  const ad = H.ad, teknik = tur === "teknik", hatalar = [];
  const kar = Object.values(oku(kok, "fabrika/karantina.json")).flatMap(k => k.idler), incIds = new Set(inc.adaylar.map(a => a.id));
  /* daha önce kabul edilmiş HER kaynak (ais-01 + iki tür) tekrar eklenemez */
  const onceki = new Set(oku(kok, "fabrika/ais/kabul.json").idler);
  for (const y of [HEDEF.egitmen.kayit, HEDEF.teknik.kayit]) if (existsSync(kok + y)) for (const i of oku(kok, y).idler || []) onceki.add(i);
  const egY = H.kayit, eg = existsSync(kok + egY) ? oku(kok, egY) : { kaynak: ad, idler: [], kararlar: {}, reddedilen: [], duzeltilecek: [], bekleyen: [], beklenen: 0 }, dosyaY = `sorular/${ad}.json`;
  const mevcut = existsSync(kok + dosyaY) ? oku(kok, dosyaY) : [], mevcutIds = new Set(mevcut.map(q => q.id));
  const KARARLAR = teknik ? ["kabul", "düzelt", "reddet", "bekliyor"] : ["kabul", "düzelt", "reddet"];
  const yeni = [];
  for (const k of paket.kararlar) {
    if (!incIds.has(k.id) && !mevcutIds.has(k.id)) hatalar.push(`${k.id}: inceleme listesinde yok`);
    if (!KARARLAR.includes(k.karar)) hatalar.push(`${k.id}: geçersiz karar`);
    if (!teknik && !String(k.imza || "").trim()) hatalar.push(`${k.id}: eğitmen adı/tarihi (imza) boş`);
    if (teknik && !String(k.yontem || "").trim()) hatalar.push(`${k.id}: yöntem (bağımsız çözüm kaydı) boş`);
    if (k.karar === "düzelt" && !String(k.duzeltme || "").trim()) hatalar.push(`${k.id}: düzelt ama DÜZELTME notu boş`);
    if (k.karar !== "kabul") continue;
    if (kar.includes(k.id)) hatalar.push(`${k.id}: karantinada`);
    if (onceki.has(k.id) || mevcutIds.has(k.id)) hatalar.push(`${k.id}: zaten kabul edilmiş`);
    const q = k.kayit; if (!q || q.id !== k.id) { hatalar.push(`${k.id}: kayıt yok`); continue; }
    for (const e of kayitHatalari(q)) hatalar.push(`${k.id}: ${e}`);
    /* teknik kabulün kuralı: bağımsız çözümcünün harfi anahtarla AYNI olmalı (uyuşmazlıkta kabul edilemez) */
    if (teknik && k.cozumcu_harf !== "ABCDE"[q.a]) hatalar.push(`${k.id}: çözümcü harfi (${k.cozumcu_harf}) anahtarla (${"ABCDE"[q.a]}) uyuşmuyor`);
    yeni.push(q);
  }
  if (new Set(paket.kararlar.map(k => k.id)).size !== paket.kararlar.length) hatalar.push("pakette yinelenen kimlik");
  if (hatalar.length) return { hatalar };
  /* 1) tek kaynak dosyası (web statik + D1/V2) */
  const hepsi = [...mevcut, ...yeni]; if (hepsi.length) { yaz(kok, dosyaY, hepsi); }
  const liste = oku(kok, "sorular/liste.json"); if (hepsi.length && !liste.includes(ad + ".json")) { liste.push(ad + ".json"); yaz(kok, "sorular/liste.json", liste); }
  const mig = readFileSync(kok + "fabrika/soru-migrate.mjs", "utf8"), reB = /export const BEKLENEN = \{[^}]*?\};?/;
  const m = mig.match(reB); if (!m) hatalar.push("BEKLENEN satırı bulunamadı");
  else if (hepsi.length) {
    const blok = m[0], reAd = new RegExp(`"${ad}": \\d+`), yeniBlok = reAd.test(blok) ? blok.replace(reAd, `"${ad}": ${hepsi.length}`) : blok.replace(/ \};?$/, `, "${ad}": ${hepsi.length} };`);
    writeFileSync(kok + "fabrika/soru-migrate.mjs", mig.replace(blok, yeniBlok));
  }
  if (hatalar.length) return { hatalar };
  /* 2) kayıtlar */
  const damga = k => ({ karar: k.karar, parti: k.parti, ...(teknik ? { yontem: k.yontem, cozumcu_harf: k.cozumcu_harf, neden: k.neden || undefined } : { imza: k.imza }), duzeltme: k.duzeltme || undefined, tarih });
  eg.kararlar = { ...eg.kararlar }; for (const k of paket.kararlar) eg.kararlar[k.id] = damga(k);
  eg.idler = hepsi.map(q => q.id); eg.beklenen = hepsi.length;
  eg.reddedilen = Object.entries(eg.kararlar).filter(([, v]) => v.karar === "reddet").map(([i]) => i); eg.duzeltilecek = Object.entries(eg.kararlar).filter(([, v]) => v.karar === "düzelt").map(([i]) => i);
  if (teknik) eg.bekleyen = Object.entries(eg.kararlar).filter(([, v]) => v.karar === "bekliyor").map(([i]) => i);
  yaz(kok, egY, eg);
  const kabulSet = new Set(yeni.map(q => q.id));
  inc.adaylar = inc.adaylar.filter(a => !kabulSet.has(a.id)).map(a => eg.kararlar[a.id] ? { ...a, karar: eg.kararlar[a.id].karar } : a);
  inc.toplam = inc.adaylar.length; yaz(kok, "fabrika/ais/inceleme.json", inc);
  return { tur, eklenen: yeni.length, toplamKabul: hepsi.length, ...(teknik ? {} : { toplamEgitmenKabul: hepsi.length }), reddet: eg.reddedilen.length, duzelt: eg.duzeltilecek.length, bekleyen: (eg.bekleyen || []).length, inceleme: inc.toplam };
}

if (process.argv[1] && process.argv[1].endsWith("karar-uygula.mjs")) {
  const a = process.argv.slice(2), kokI = a.indexOf("--kok"), tI = a.indexOf("--tarih");
  const kok = kokI >= 0 ? a[kokI + 1] : new URL("../../", import.meta.url).pathname, tarih = tI >= 0 ? a[tI + 1] : new Date().toISOString().slice(0, 10);
  const r = uygula(a[0], kok, tarih);
  if (r.hatalar) { console.error("REDDEDİLDİ (hiçbir dosya değişmedi):\n- " + r.hatalar.join("\n- ")); process.exit(1); }
  console.log(JSON.stringify(r));
}
