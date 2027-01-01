// AKE Akademi · Premium çalışma analizi ve 7 günlük kişisel rota (SUNUCU hesaplar; ücretli AI çağrısı YOKTUR).
//   GET  /api/soru/analiz       ayrıntılı deneme + yanlış + zayıf konu analizi        (yalnız Premium)
//   GET  /api/soru/rota         bu hesabın güncel 7 günlük rotası ve tamamlanma durumu (yalnız Premium)
//   POST /api/soru/rota-yenile  rotayı güncel veriden yeniden hesaplar                 (yalnız Premium)
// Kaynak: yalnız bu hesabın kendi soru oturumları (soru_oturum / soru_oturum_soru): sunucunun kendi kaydettiği cevaplar.
// İstemci hiçbir sayaç, plan ya da görev uyduramaz; tamamlanma da bu kayıtlardan hesaplanır (elle işaret yok).
import { aktifPaket } from "./ortak.js";
import { secilir } from "./soru-api.js";   // döngüsel import: yalnız çalışma anında (fonksiyon içinde) okunur
import { konuAdi } from "./konu-adi.js";

const GUN = 86400000;
export const PENCERE_GUN = 60;          // analiz penceresi
export const MAKS_SATIR = 5000;         // tek istekte okunan en çok cevap satırı (maliyet sınırı)
export const MIN_CEVAP = 20;            // rota için gereken en az cevap
export const MIN_KONU_CEVAP = 4;        // bir konunun "zayıf" sayılması için en az cevap
/* FARKLI soru eşikleri (ücretli ürün: birkaç soruyu tekrar ederek kişisel sonuç/rota üretilemez).
   MIN_FARKLI = 15: gereken 20 cevabın en çok %25'i (5 cevap) tekrar olabilir; 20 cevap 3-4 soruyu döndürerek toplanamaz.
   MIN_KONU_FARKLI = 3: bir konunun "zayıf" ilan edilmesi için en az 3 farklı soru (1-2 soruya bakıp konu hakkında karar verilmez).
   MIN_HAVUZ = 5: bir konu, rotaya görev olarak yalnız bankada en az 5 çözülebilir farklı sorusu varsa girer; hedef bu sayıyı hiç aşmaz. */
export const MIN_FARKLI = 15;
export const MIN_KONU_FARKLI = 3;
export const MIN_HAVUZ = 5;
const SEMA = "CREATE TABLE IF NOT EXISTS premium_rota (kid TEXT PRIMARY KEY, json TEXT NOT NULL, olusturma INTEGER NOT NULL)";

export const tzGecerli = v => { if (v == null || String(v).trim() === "") return 180; const n = Number(v); return Number.isInteger(n) && n >= -720 && n <= 840 ? n : 180; };
export const yerelGun = (ms, tz) => new Date(ms + tz * 60000).toISOString().slice(0, 10);
const gunFarki = (a, b) => Math.round((Date.parse(a) - Date.parse(b)) / GUN);       // a - b (yyyy-aa-gg)
const gunEkle = (g, n) => new Date(Date.parse(g) + n * GUN).toISOString().slice(0, 10);
const yuzdeOf = (d, y) => (d + y > 0 ? Math.round((d * 100) / (d + y)) : 0);
const net = (d, y) => Math.round((d - y / 4) * 100) / 100;

/* ---------- veri okuma (tek sorgu, sınırlı) ---------- */
export async function cevapSatirlari(env, kid, simdi) {
  const { results } = await env.DB.prepare(
    `SELECT q.soru_id AS id, s.s AS ders, s.t AS konu, q.secim AS secim, q.dogru AS dogru, q.cevap_zamani AS zaman, o.mod AS mod, o.id AS oturum, o.durum AS durum, o.bitis AS bitis
       FROM soru_oturum o JOIN soru_oturum_soru q ON q.oturum = o.id JOIN soru s ON s.id = q.soru_id
      WHERE o.kid = ? AND o.olusturma > ? ORDER BY o.olusturma DESC, q.sira LIMIT ${MAKS_SATIR}`
  ).bind(kid, simdi - PENCERE_GUN * GUN).all();
  return (results || []).map(r => ({ ...r, konu: konuAdi(r.ders, r.konu) }));
}

/* Sayılan satırlar: puanlanmış cevaplar (doğru/yanlış) ve biten denemedeki boşlar. */
const cevapli = r => r.dogru === 0 || r.dogru === 1;
const bosMu = r => r.mod === "exam" && r.durum === "bitti" && r.secim === null && r.dogru === null;

/* ---------- analiz (saf fonksiyon) ---------- */
export function analizHesapla(satirlar, simdi, tz) {
  const bugun = yerelGun(simdi, tz);
  const konular = new Map(), dersler = new Map(), yanlisSayac = new Map(), denemeler = new Map();
  let cevap = 0, dogruT = 0, yanlisT = 0;
  const ekle = (m, anahtar, kur) => { let v = m.get(anahtar); if (!v) { v = kur(); m.set(anahtar, v); } return v; };
  const yeni = (ders, konu) => ({ ders, konu, dogru: 0, yanlis: 0, ids: new Set(), bu: { d: 0, y: 0 }, once: { d: 0, y: 0 } });
  const tumIds = new Set();
  for (const r of satirlar) {
    if (cevapli(r)) {
      const dogru = r.dogru === 1, fark = r.zaman ? gunFarki(bugun, yerelGun(r.zaman, tz)) : 999;
      cevap++; tumIds.add(r.id); if (dogru) dogruT++; else yanlisT++;
      for (const v of [ekle(konular, r.ders + "|" + r.konu, () => yeni(r.ders, r.konu)), ekle(dersler, r.ders, () => yeni(r.ders, ""))]) {
        if (dogru) v.dogru++; else v.yanlis++;
        v.ids.add(r.id);
        const k = fark >= 0 && fark <= 6 ? "bu" : fark >= 7 && fark <= 13 ? "once" : null;
        if (k) v[k][dogru ? "d" : "y"]++;
      }
      if (!dogru) yanlisSayac.set(r.id, (yanlisSayac.get(r.id) || 0) + 1);
    }
    if (r.mod === "exam" && r.durum === "bitti" && (cevapli(r) || bosMu(r))) {
      const d = ekle(denemeler, r.oturum, () => ({ bitis: r.bitis || 0, ders: new Map(), konu: new Map() }));
      const dv = ekle(d.ders, r.ders, () => ({ ders: r.ders, dogru: 0, yanlis: 0, bos: 0 }));
      if (r.dogru === 1) dv.dogru++; else if (r.dogru === 0) { dv.yanlis++; d.konu.set(r.ders + "|" + r.konu, (d.konu.get(r.ders + "|" + r.konu) || 0) + 1); } else dv.bos++;
    }
  }
  /* tekrar eden yanlış: aynı soruyu birden fazla kez yanlış yapmak (konu bazında say) */
  const tekrarKonu = new Map();
  for (const r of satirlar) if (r.dogru === 0 && (yanlisSayac.get(r.id) || 0) >= 2) {
    const a = r.ders + "|" + r.konu; (tekrarKonu.get(a) || tekrarKonu.set(a, new Set()).get(a)).add(r.id);
  }
  const bitir = v => {
    const toplamBu = v.bu.d + v.bu.y, toplamOnce = v.once.d + v.once.y;
    const yBu = yuzdeOf(v.bu.d, v.bu.y), yOnce = yuzdeOf(v.once.d, v.once.y);
    const o = { ders: v.ders, konu: v.konu, dogru: v.dogru, yanlis: v.yanlis, cozulen: v.dogru + v.yanlis, farkli: v.ids.size, yuzde: yuzdeOf(v.dogru, v.yanlis),
      buHafta: { dogru: v.bu.d, yanlis: v.bu.y, yuzde: yBu }, oncekiHafta: { dogru: v.once.d, yanlis: v.once.y, yuzde: yOnce },
      degisim: toplamBu >= 3 && toplamOnce >= 3 ? yBu - yOnce : null };
    if (v.konu) o.tekrarYanlis = (tekrarKonu.get(v.ders + "|" + v.konu) || new Set()).size;
    return o;
  };
  const konuListe = [...konular.values()].map(bitir), dersListe = [...dersler.values()].map(bitir).sort((a, b) => b.cozulen - a.cozulen || a.ders.localeCompare(b.ders));
  const puan = k => k.yanlis + 2 * (k.tekrarYanlis || 0) + (k.degisim !== null && k.degisim <= -10 ? 3 : 0);
  const zayif = konuListe.filter(k => k.cozulen >= MIN_KONU_CEVAP && k.farkli >= MIN_KONU_FARKLI && k.yuzde < 70)
    .sort((a, b) => puan(b) - puan(a) || a.yuzde - b.yuzde || (a.ders + a.konu).localeCompare(b.ders + b.konu)).slice(0, 5)
    .map(k => ({ ...k, neden: nedenMetni(k) }));
  const dl = [...denemeler.values()].sort((a, b) => b.bitis - a.bitis).slice(0, 6).map(d => {
    const dr = [...d.ders.values()].map(v => ({ ...v, net: net(v.dogru, v.yanlis) })).sort((a, b) => a.ders.localeCompare(b.ders));
    const top = dr.reduce((t, v) => ({ dogru: t.dogru + v.dogru, yanlis: t.yanlis + v.yanlis, bos: t.bos + v.bos }), { dogru: 0, yanlis: 0, bos: 0 });
    const enZayif = [...d.konu.entries()].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0])).slice(0, 3).map(([a, n]) => { const [ders, ...k] = a.split("|"); return { ders, konu: k.join("|"), yanlis: n }; });
    return { tarih: yerelGun(d.bitis || simdi, tz), ...top, net: net(top.dogru, top.yanlis), dersler: dr, enZayifKonular: enZayif };
  });
  const sonDeneme = dl[0], oncekiDeneme = dl[1];
  return {
    pencereGun: PENCERE_GUN, bugun, cevap, farkliSoru: tumIds.size, dogru: dogruT, yanlis: yanlisT,
    yeterli: cevap >= MIN_CEVAP && tumIds.size >= MIN_FARKLI && zayif.length > 0,
    dersler: dersListe, zayifKonular: zayif, konular: konuListe,
    devam: zayif[0] ? { ders: zayif[0].ders, konu: zayif[0].konu, neden: zayif[0].neden } : null,
    denemeler: dl,
    denemeDegisim: sonDeneme && oncekiDeneme ? { sonNet: sonDeneme.net, oncekiNet: oncekiDeneme.net, fark: Math.round((sonDeneme.net - oncekiDeneme.net) * 100) / 100 } : null
  };
}

function nedenMetni(k) {
  const p = [`${k.cozulen} sorudan ${k.yanlis} yanlışın var (%${k.yuzde} doğru)`];
  if (k.tekrarYanlis) p.push(`${k.tekrarYanlis} soruyu birden fazla kez yanlış yaptın`);
  if (k.degisim !== null && k.degisim <= -10) p.push(`geçen haftaya göre %${-k.degisim} düştü`);
  return p.join("; ") + ".";
}

/* ---------- 7 günlük rota (saf fonksiyon; AI yok, rastgelelik yok: aynı veri aynı rotayı verir) ---------- */
/* Havuz: bankada o konuda gerçekten çözülebilir (UYGUN) farklı soru sayısı. */
export async function havuzOku(env, konular) {
  const m = new Map();
  for (const [ders, konu] of konular) {
    const k = ders + "|" + konu; if (m.has(k)) continue;
    const r = await env.DB.prepare(`SELECT COUNT(*) AS n FROM soru WHERE ${secilir()} AND s = ? AND t = ?`).bind(ders, konu).first();
    m.set(k, (r && r.n) || 0);
  }
  return m;
}
const hedefTopla = (g, havuz) => !havuz || g.tur === "deneme" ? g.adet : Math.min(g.adet, havuz.get(g.ders + "|" + g.konu) || 0);

export function rotaUret(analiz, baslangic, onceki, simdi, havuz) {
  if (!analiz.yeterli) return null;
  /* havuzu MIN_HAVUZ'dan küçük konu rotaya girmez; hedef havuzu hiç aşmaz */
  const Z = havuz ? analiz.zayifKonular.filter(k => (havuz.get(k.ders + "|" + k.konu) || 0) >= MIN_HAVUZ) : analiz.zayifKonular;
  if (!Z.length) return null;
  const gorevler = [];
  for (let i = 0; i < 7; i++) {
    const a = Z[i % Z.length];
    gorevler.push({ id: `g${i}-0`, gun: i, tur: "soru", ders: a.ders, konu: a.konu, adet: hedefTopla({ tur: "soru", ders: a.ders, konu: a.konu, adet: a.yuzde < 50 ? 14 : 10 }, havuz), neden: a.neden });
    if (i >= 2 && i < 6) {
      const b = Z[(i - 2) % Z.length];
      if (b.ders !== a.ders || b.konu !== a.konu) gorevler.push({ id: `g${i}-1`, gun: i, tur: "tekrar", ders: b.ders, konu: b.konu, adet: hedefTopla({ tur: "tekrar", ders: b.ders, konu: b.konu, adet: 6 }, havuz), neden: `Aralıklı tekrar: bu konuyu 2 gün önce çalıştın. ${b.neden}` });
    }
  }
  gorevler.push({ id: "g6-1", gun: 6, tur: "deneme", ders: "", konu: "", adet: 1, neden: "Hafta sonu ölçümü: çalıştığın konuların denemede nasıl yansıdığını gör." });
  const r = { surum: 1, baslangic, olusturma: simdi || 0, gorevler, kaynakCevap: analiz.cevap };
  if (onceki) r.onceki = onceki;
  return r;
}

/* Tamamlanma: kayıtlı cevaplardan hesaplanır (o gün o konuda çözülen puanlı soru ≥ hedef; deneme: o gün biten sınav oturumu). */
export function rotaDurumu(rota, satirlar, simdi, tz, havuz) {
  const bugun = yerelGun(simdi, tz);
  const gunSay = new Map(), sinavGunu = new Set();
  for (const r of satirlar) {
    /* rota oluşmadan ÖNCE yapılan çalışma görevi tamamlamış sayılmaz */
    if (cevapli(r) && r.zaman && r.zaman >= (rota.olusturma || 0)) { const k = yerelGun(r.zaman, tz) + "|" + r.ders + "|" + r.konu; (gunSay.get(k) || gunSay.set(k, new Set()).get(k)).add(r.id); }   // aynı gün aynı soru bir kez
    if (r.mod === "exam" && r.durum === "bitti" && r.bitis && r.bitis >= (rota.olusturma || 0)) sinavGunu.add(yerelGun(r.bitis, tz));
  }
  const gorevler = rota.gorevler.map(g => {
    const tarih = gunEkle(rota.baslangic, g.gun);
    const yapilan = g.tur === "deneme" ? (sinavGunu.has(tarih) ? 1 : 0) : (gunSay.get(`${tarih}|${g.ders}|${g.konu}`)?.size || 0);
    if (g.tur !== "deneme" && havuz) {   // geçiş: eski rotalarda hedef okunurken havuza göre sınırlanır
      const h = havuz.get(g.ders + "|" + g.konu) || 0;
      if (h < MIN_HAVUZ) return { ...g, tarih, bugun: tarih === bugun, havuz: h, yapilan: Math.min(yapilan, h), yeterliSoruYok: true, bitti: false };
      const adet = Math.min(g.adet, h);
      return { ...g, adet, tarih, bugun: tarih === bugun, havuz: h, yapilan: Math.min(yapilan, adet), bitti: yapilan >= adet };
    }
    return { ...g, tarih, bugun: tarih === bugun, yapilan: Math.min(yapilan, g.adet), bitti: yapilan >= g.adet };
  });
  const sayilan = gorevler.filter(g => !g.yeterliSoruYok);
  const sure = gunFarki(bugun, rota.baslangic);
  return { baslangic: rota.baslangic, bugun, gunNo: sure < 0 ? 0 : Math.min(sure, 6) + 1, suresiDoldu: sure > 6, gorevler, tamam: sayilan.filter(g => g.bitti).length, toplam: sayilan.length, onceki: rota.onceki || null };
}

/* ---------- uçlar ---------- */
const yanit = (json, status, obj) => json(status, obj, { "cache-control": "private, no-store" });

async function premiumMi(env, kid) { const p = await aktifPaket(env, kid); return !!p && p.plan === "premium"; }

export async function premiumUc(env, u, ad, url, json) {
  if (!(await premiumMi(env, u.id))) return yanit(json, 403, { error: "premium_gerekli", message: "Bu özellik Premium pakete dahildir." });
  const tz = tzGecerli(url.searchParams.get("tz")), simdi = Date.now();
  await env.DB.prepare(SEMA).run();
  const satirlar = await cevapSatirlari(env, u.id, simdi);
  if (ad === "analiz") return yanit(json, 200, analizHesapla(satirlar, simdi, tz));
  const kayit = await env.DB.prepare("SELECT json FROM premium_rota WHERE kid = ?").bind(u.id).first();
  let rota = null; try { rota = kayit ? JSON.parse(kayit.json) : null; } catch (e) { rota = null; }
  if (ad === "rota") {
    if (!rota) { const an = analizHesapla(satirlar, simdi, tz); return yanit(json, 200, { rota: null, yeterli: an.yeterli, cevap: an.cevap, farkliSoru: an.farkliSoru, gerekenCevap: MIN_CEVAP, gerekenFarkli: MIN_FARKLI }); }
    const hv = await havuzOku(env, rota.gorevler.filter(g => g.tur !== "deneme").map(g => [g.ders, g.konu]));
    return yanit(json, 200, { rota: rotaDurumu(rota, satirlar, simdi, tz, hv) });
  }
  /* rota-yenile: güncel veriden yeniden hesaplanır; eski rotanın sonucu şeffaflık için saklanır */
  const analiz = analizHesapla(satirlar, simdi, tz);
  const hvEski = rota ? await havuzOku(env, rota.gorevler.filter(g => g.tur !== "deneme").map(g => [g.ders, g.konu])) : null;
  const durum = rota ? rotaDurumu(rota, satirlar, simdi, tz, hvEski) : null;
  /* Hiç ilerleme olmayan ve aynı gün kurulmuş rota bir "önceki rota" sayılmaz: art arda yenilemek gerçek geçmişi silmez. */
  const onceki = !durum ? null : (durum.baslangic === yerelGun(simdi, tz) && durum.tamam === 0 ? (rota.onceki || null) : { tamam: durum.tamam, toplam: durum.toplam, baslangic: rota.baslangic });
  if (!analiz.yeterli) return yanit(json, 422, { error: "veri_yetersiz", message: `Rota için en az ${MIN_CEVAP} cevap, bunların en az ${MIN_FARKLI}'i farklı soru olmalı ve en az bir zayıf konu gerekir.`, cevap: analiz.cevap, farkliSoru: analiz.farkliSoru, gerekenCevap: MIN_CEVAP, gerekenFarkli: MIN_FARKLI });
  const hv = await havuzOku(env, analiz.zayifKonular.map(k => [k.ders, k.konu]));
  const yeniRota = rotaUret(analiz, yerelGun(simdi, tz), onceki, simdi, hv);
  if (!yeniRota) return yanit(json, 422, { error: "havuz_yetersiz", message: `Zayıf konularında henüz yeterli farklı soru yok (en az ${MIN_HAVUZ} soru gerekir). Soru bankası büyüdükçe rota açılır.`, cevap: analiz.cevap, farkliSoru: analiz.farkliSoru, gerekenHavuz: MIN_HAVUZ });
  await env.DB.prepare("INSERT INTO premium_rota (kid, json, olusturma) VALUES (?, ?, ?) ON CONFLICT(kid) DO UPDATE SET json = excluded.json, olusturma = excluded.olusturma").bind(u.id, JSON.stringify(yeniRota), simdi).run();
  return yanit(json, 200, { rota: rotaDurumu(yeniRota, satirlar, simdi, tz, hv) });
}
