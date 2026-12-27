/* Eşik 2.2 önizlemesi: SAHTE sunucu ve ÖRNEK öğrenci. Gerçek hesap, gerçek öğrenci verisi, gerçek AI çağrısı yok; ağ isteği çıkmaz. */
(function () {
  var Q = [
    ["m1", "mat", "Problemler", 2, "Bir kitaplıktaki 48 kitabın bir kısmı roman, kalanı şiir kitabıdır. Roman sayısı, şiir kitabı sayısının 2 katından fazla, 3 katından azdır.\n\nBuna göre, şiir kitabı sayısı kaç farklı değer alabilir?", ["2", "3", "4", "5", "6"], 1, "Şiir kitabı sayısına s diyelim; roman sayısı 48 − s olur.\n48 − s > 2s ise s < 16, 48 − s < 3s ise s > 12.\nBu aralıkta 13, 14 ve 15 vardır: 3 farklı değer."],
    ["m2", "mat", "Yüzde problemleri", 1, "%20 indirimle 240 liraya satılan bir çantanın indirimsiz fiyatı kaç liradır?", ["260", "280", "288", "300", "320"], 3, "240 lira, ilk fiyatın %80'idir. 240 ÷ 0,80 = 300."],
    ["m3", "mat", "EBOB - EKOK", 2, "Bir duraktan A otobüsü 12 dakikada, B otobüsü 18 dakikada bir kalkmaktadır. İki otobüs saat 08.00'de birlikte kalktığına göre, ilk kez yeniden saat kaçta birlikte kalkarlar?", ["08.24", "08.30", "08.36", "08.54", "09.12"], 2, "EKOK(12, 18) = 36. 36 dakika sonra, 08.36'da birlikte kalkarlar."],
    ["g1", "geo", "Dik üçgen", 2, "Dik kenarları 9 cm ve 12 cm olan dik üçgende hipotenüse ait yükseklik kaç cm'dir?", ["6", "6,8", "7,2", "7,5", "8"], 2, "Hipotenüs 15 cm'dir. Alan iki yolla yazılır: 9 · 12 = 15 · h, h = 7,2."],
    ["g2", "geo", "Çember ve daire", 1, "Yarıçapı 6 cm olan dairede merkez açısı 60° olan daire diliminin alanı kaç cm²'dir?", ["3π", "4π", "6π", "9π", "12π"], 2, "Dairenin alanı 36π. 60°, 360°'nin altıda biridir: 36π ÷ 6 = 6π."],
    ["f1", "fizik", "Hareket", 1, "72 km/sa sabit hızla giden bir araç 10 saniyede kaç metre yol alır?", ["72", "100", "200", "360", "720"], 2, "72 km/sa = 20 m/s. 20 · 10 = 200 m."],
    ["f2", "fizik", "Basınç", 1, "Yatay zemindeki bir cismin ağırlığı değişmeden zemine değen yüzeyi yarıya indiriliyor. Cismin zemine yaptığı basınç nasıl değişir?", ["Değişmez", "Yarıya iner", "2 katına çıkar", "4 katına çıkar", "Dörtte birine iner"], 2, "Basınç, ağırlığın yüzeye bölümüdür. Yüzey yarıya inince basınç 2 katına çıkar."],
    ["k1", "kimya", "Mol kavramı", 1, "36 gram su (H₂O) kaç moldür? (H: 1, O: 16)", ["0,5", "1", "1,5", "2", "3"], 3, "H₂O'nun mol kütlesi 18 g'dır. 36 ÷ 18 = 2 mol."],
    ["k2", "kimya", "Asitler ve bazlar", 1, "Aşağıdakilerden hangisinin sulu çözeltisi baziktir?", ["HCl", "CH₃COOH", "NaOH", "NaCl", "HNO₃"], 2, "NaOH suda OH⁻ iyonu verir; çözeltisi baziktir."],
    ["b1", "biyoloji", "Hücre", 1, "Oksijenli solunumla ATP üretiminin gerçekleştiği organel aşağıdakilerden hangisidir?", ["Ribozom", "Golgi", "Mitokondri", "Lizozom", "Koful"], 2, "Oksijenli solunumun son basamakları mitokondride gerçekleşir."],
    ["b2", "biyoloji", "Fotosentez", 2, "Fotosentezde atmosfere verilen oksijenin kaynağı aşağıdakilerden hangisidir?", ["Karbondioksit", "Su", "Glikoz", "Klorofil", "ATP"], 1, "Işığa bağlı tepkimelerde su parçalanır; oksijen sudan gelir."],
    ["t1", "turkce", "Cümlede anlam", 1, "Aşağıdaki cümlelerin hangisinde neden-sonuç ilişkisi vardır?", ["Eve gelince beni ara.", "Sınavı kazanmak için gece gündüz çalıştı.", "Sabaha kadar çalıştığı için toplantıda esniyordu.", "Kardeşi kadar hızlı koşuyor.", "Bu romanı geçen yaz okumuştum."], 2, "Esnemenin nedeni sabaha kadar çalışmaktır. İkinci cümlede ise amaç vardır."],
    ["t2", "turkce", "Yazım kuralları", 1, "Aşağıdaki sözcüklerden hangisinin yazımı yanlıştır?", ["herkes", "yalnız", "birçok", "hiçbir", "birşey"], 4, "\"Bir şey\" her zaman ayrı yazılır."],
    ["t3", "turkce", "Paragraf · ana düşünce", 2, "Bu parçada asıl anlatılmak istenen aşağıdakilerden hangisidir?", ["Kitapların sonunu bilmek okuma zevkini azaltır.", "Bir kitabı yeniden okumak, okura yeni şeyler fark ettirir.", "İyi bir okur, kitapları hızlı okumalıdır.", "Ayrıntılar bir kitabın en önemli bölümleridir.", "Yolculuk kitapları daha çok okunur."], 1, "Parça, ikinci okumada kaçan ayrıntıların görüldüğünü ve değişenin okur olduğunu söyler.", "Bir kitabı ikinci kez okumak, aynı yolu ters yönden yürümeye benzer. İlk seferde gözümüzden kaçan ayrıntılar bu kez karşımıza çıkar; çünkü artık nereye gittiğimizi biliriz ve acele etmeyiz. Değişen kitap değil, ona bakan kişidir."],
    ["h1", "tarih", "Kurtuluş Savaşı", 2, "Sakarya Meydan Muharebesi'nin kazanılmasından sonra TBMM'nin Mustafa Kemal'e verdiği unvan ve rütbe aşağıdakilerden hangisidir?", ["Başkomutanlık", "Gazi unvanı ve mareşal rütbesi", "Cumhurbaşkanlığı", "Genelkurmay Başkanlığı", "Temsil Heyeti başkanlığı"], 1, "Zaferden sonra, 19 Eylül 1921'de TBMM Mustafa Kemal'e Gazi unvanını ve mareşal rütbesini verdi."],
    ["c1", "cografya", "Türkiye'nin iklimi", 1, "Yazları sıcak ve kurak, kışları ılık ve yağışlı geçen Akdeniz ikliminin doğal bitki örtüsü aşağıdakilerden hangisidir?", ["Bozkır", "Maki", "Çayır", "Tundra", "Savan"], 1, "Akdeniz ikliminin doğal bitki örtüsü, kuraklığa dayanıklı kısa ağaç ve çalılardan oluşan makidir."],
    ["s1", "felsefe", "Filozoflar", 1, "\"Düşünüyorum, öyleyse varım.\" sözü hangi filozofa aittir?", ["Platon", "Descartes", "Kant", "Hume", "Nietzsche"], 1, "Söz, yöntemli şüpheyle kesin bilgi arayan Descartes'a aittir."],
    ["a1", "amat", "Türev", 2, "f(x) = x³ − 3x² + 2 fonksiyonu için f′(2) kaçtır?", ["−2", "0", "2", "4", "6"], 1, "f′(x) = 3x² − 6x. x = 2 için 12 − 12 = 0."],
    ["a2", "amat", "Logaritma", 1, "log₂8 + log₃9 işleminin sonucu kaçtır?", ["3", "4", "5", "6", "8"], 2, "log₂8 = 3 ve log₃9 = 2. Toplam 5."],
    ["p1", "afizik", "İtme ve momentum", 1, "Kütlesi 2 kg olan bir cisim 5 m/s hızla gidiyor. Cismin momentumu kaç kg·m/s'dir?", ["2,5", "5", "7", "10", "20"], 3, "p = m · v = 2 · 5 = 10."],
    ["q1", "akimya", "Kimyasal denge", 2, "Sıcaklık sabitken dengedeki bir tepkimeye giren madde eklenirse denge sabiti nasıl değişir?", ["Artar", "Azalır", "Değişmez", "Sıfır olur", "İki katına çıkar"], 2, "Denge sabiti yalnız sıcaklıkla değişir. Madde eklemek dengeyi kaydırır, sabiti değiştirmez."],
    ["r1", "abiyoloji", "Sinir sistemi", 1, "İki nöron arasındaki bağlantı bölgesine ne ad verilir?", ["Sinaps", "Akson", "Dendrit", "Miyelin", "Ranvier boğumu"], 0, "Nöronlar arası bağlantı bölgesine sinaps denir."]
  ].map(function (r) { var q = { id: "ornek-" + r[0], s: r[1], t: r[2], d: r[3], q: r[4], o: r[5] }; if (r[8]) q.p = r[8]; return { q: q, a: r[6], x: r[7] }; });
  var AN = {}; Q.forEach(function (k) { AN[k.q.id] = k; });
  var GUN = 864e5, now = Date.now(), CAL = {}, misafir = /[?&]misafir/.test(location.search) || window.ORNEK_MISAFIR;
  var ay2 = function (g) { return new Date(now + g * GUN).toISOString().slice(0, 10); };
  var BEN = { kullanici: { id: "ornek", ad: "Deniz", eposta: "deniz@ornek.test", yonetici: false }, paket: { plan: "premium", bitis: ay2(140), kod: "ornek" }, kullanim: { mesaj: 37, guclu: 6 }, limit: { mesaj: 500, guclu: 60 }, ayar: { google: true, eposta: true } };
  var LIG = { ligler: [{ id: "l1", ad: "12-A Sayısal", kod: "ORNEK123", uyeler: [{ takma: "Ece", xp: 1840 }, { takma: "Deniz", xp: 1620, ben: true }, { takma: "Mert", xp: 1395 }, { takma: "Zeynep", xp: 880 }, { takma: "Can", xp: 410 }], gecenBirinci: { takma: "Deniz", xp: 2110, ben: true } }] };
  var baslangic = (function () { var d = new Date(); d.setDate(d.getDate() + ((7 - d.getDay()) % 7 || 7)); d.setHours(11, 0, 0, 0); return +d; })();
  var CANLI = { simdi: now, denemeler: [{ id: "c1", baslik: "Pazar TYT denemesi", tur: "TYT", baslangic: baslangic, bitis: baslangic + 165 * 6e4, sure: 165, adet: 120, katilan: 0 }] };
  var AI = "Eşitsizlikte iki tarafı **negatif** bir sayıya bölersen ya da çarparsan işaret yön değiştirir.\n\nÖrnek: −2x < 6\n\n1. İki tarafı −2'ye böl.\n2. İşareti çevir: x > −3\n\n**Kontrol:** x = 0 için 0 < 6 doğru, ve 0 > −3 de doğru.\n\nŞimdi sen dene: −3x ≥ 12 ise x hangi aralıktadır?";
  function J(k, o, h) { return new Response(JSON.stringify(o), { status: k, headers: Object.assign({ "content-type": "application/json" }, h || {}) }); }
  function akis() {
    var e = new TextEncoder(), p = AI.match(/[\s\S]{1,14}/g), i = 0;
    return new Response(new ReadableStream({ pull: function (c) { return new Promise(function (r) { setTimeout(function () { if (i < p.length) c.enqueue(e.encode("data: " + JSON.stringify({ type: "content_block_delta", delta: { type: "text_delta", text: p[i++] } }) + "\n\n")); else { c.enqueue(e.encode("data: " + JSON.stringify({ type: "message_delta", delta: { stop_reason: "end_turn" } }) + "\n\n")); c.close(); } r(); }, 45); }); } }), { status: 200, headers: { "content-type": "text/event-stream", "x-ake-model": "hizli", "x-ake-mesaj": "38", "x-ake-guclu": "6" } });
  }
  var gercek = window.fetch;
  window.fetch = function (url, o) {
    var u = String(url && url.url || url), y = u.replace(/^https?:\/\/[^/]+/, "").split("?")[0], b = {}; try { b = o && o.body ? JSON.parse(o.body) : {}; } catch (e) { }
    if (y.indexOf("/api/") !== 0) return /^(\/|\.|blob:|data:)/.test(u) || u.indexOf(location.origin) === 0 ? gercek.apply(this, arguments) : Promise.resolve(new Response("", { status: 204 }));
    y = y.slice(5); var r;
    if (y === "hesap/ben") r = misafir ? J(401, { error: "giris", ayar: BEN.ayar }) : J(200, BEN);
    else if (y === "hesap/veri") { r = J(200, { alanlar: {}, u: {} }); if (!misafir && !window.__ornekTam) { window.__ornekTam = 1; setTimeout(window.ornekBasla, 150); } }
    else if (y.indexOf("hesap/") === 0) r = J(200, { ok: true, u: Date.now() });
    else if (y === "sorular") r = J(200, { sorular: Q.map(function (k) { return JSON.parse(JSON.stringify(k.q)); }), izinli: Q.map(function (k) { return k.q.id; }), s: Q.length });
    else if (y === "soru/web-calisma") { CAL[b.calisma] = { m: b.mod, s: b.sorular, c: {} }; r = J(200, { calisma: b.calisma, verildi: b.sorular.length, izinli: b.sorular.length, tekrar: false, kalanSoru: 99, kalanDeneme: 9 }); }
    else if (y === "soru/web-cevap") { var c = CAL[b.calisma] || (CAL[b.calisma] = { m: "practice", c: {} }); (b.cevaplar || []).forEach(function (x) { c.c[x.soru] = x.secim; }); r = J(200, { kaydedilen: (b.cevaplar || []).length, tekrar: 0, izinsiz: 0, izinsizSoru: [], anahtarlar: c.m === "exam" ? [] : (b.cevaplar || []).filter(function (x) { return AN[x.soru]; }).map(function (x) { return { soru: x.soru, secim: x.secim, dogru: x.secim === AN[x.soru].a, a: AN[x.soru].a, x: AN[x.soru].x }; }) }); }
    else if (y === "soru/web-bitir") { var d = CAL[b.calisma] || { s: [], c: {} }; r = J(200, { calisma: b.calisma, deneme: true, anahtarlar: (d.s || []).filter(function (id) { return AN[id]; }).map(function (id) { return { soru: id, secim: d.c[id] == null ? null : d.c[id], a: AN[id].a, x: AN[id].x }; }) }); }
    else if (y === "sosyal/ben" || y === "sosyal/xp") r = J(200, { xp: 1620, takma: "Deniz", takmaVar: true, haftaBitis: now + 1.2 * GUN, hafta: "ornek", sinif: null, eklenen: 0 });
    else if (y === "sosyal/lig") r = J(200, LIG);
    else if (y === "sosyal/canli") r = J(200, CANLI);
    else if (y === "sosyal/sinif") r = J(200, { siniflar: [], uyelikler: [], sinifim: [], ogretmen: [] });
    else if (y === "sosyal/oda") r = J(200, { n: 14, kisi: 14, sayi: 14 });
    else if (y === "ai") r = b.json ? J(200, { text: "[]", truncated: false, plan: "premium" }) : akis();
    else r = J(404, { error: "yok" });
    return Promise.resolve(r);
  };
  /* ---------- örnek öğrenci ---------- */
  window.ornekVeri = function () {
    var k = function (g) { var d = new Date(now - g * GUN); return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0"); }, r = 7, rs = function () { r = (r * 16807) % 2147483647; return r / 2147483647; };
    Object.assign(S.profile, { name: "Deniz", ok: true, alan: "SAY", hedef: 85 }); S.daily = {};
    for (var i = 0; i < 126; i++) { var bos = i > 11 && rs() < .24, q = i === 0 ? 12 : bos ? 0 : 14 + Math.floor(rs() * 34), c = Math.round(q * (.52 + rs() * .3)); if (q) S.daily[k(i)] = { q: q, c: c, fm: rs() < .6 ? 25 * (1 + Math.floor(rs() * 3)) : 0, tp: {} }; }
    S.topic = { "mat|Problemler": [41, 12, 2], "mat|Yüzde problemleri": [22, 5, 0], "mat|EBOB - EKOK": [9, 8, 1], "geo|Dik üçgen": [14, 9, 2], "geo|Çember ve daire": [6, 9, 3], "fizik|Hareket": [8, 13, 1], "fizik|Basınç": [15, 4, 0], "kimya|Mol kavramı": [18, 9, 1], "kimya|Asitler ve bazlar": [16, 3, 0], "biyoloji|Hücre": [25, 6, 0], "biyoloji|Fotosentez": [11, 7, 1], "turkce|Cümlede anlam": [33, 6, 0], "turkce|Paragraf · ana düşünce": [52, 17, 1], "turkce|Yazım kuralları": [19, 9, 0], "tarih|Kurtuluş Savaşı": [12, 5, 1], "cografya|Türkiye'nin iklimi": [13, 4, 0], "felsefe|Filozoflar": [10, 3, 0], "amat|Türev": [17, 14, 3], "amat|Logaritma": [12, 6, 1] };
    S.tr = {}; Object.keys(S.topic).forEach(function (t) { var v = S.topic[t], s = ""; for (var i = 0; i < 10; i++) s += rs() < v[0] / (v[0] + v[1]) ? 1 : 0; S.tr[t] = s; });
    var tyt = function (g, tr, so, ma, fe) { var L = [["Türkçe", 40, tr], ["Sosyal Bilimler", 20, so], ["Temel Matematik", 40, ma], ["Fen Bilimleri", 20, fe]].map(function (x) { var y = Math.round((x[1] - x[2]) * .45), b = x[1] - x[2] - y; return { n: x[0], d: x[2], y: y, b: b, net: x[2] - y / 4 }; }), T = function (a) { return L.reduce(function (s, z) { return s + z[a]; }, 0); }; return { id: "od" + g, kind: "exam", type: "TYT", title: "TYT denemesi", date: now - g * GUN, secs: 9060, dur: 9900, mode: "exam", sections: L, d: T("d"), y: T("y"), b: T("b"), net: T("net") }; };
    S.exams = [tyt(37, 24, 9, 18, 6), tyt(28, 25, 10, 20, 7), tyt(20, 27, 10, 21, 8), tyt(12, 26, 11, 24, 9), tyt(4, 29, 12, 25, 10)];
    S.mistakes = {}; [["f1", 4, 2, 0], ["g2", 1, 1, 1], ["a1", 3, 2, 2], ["m3", 0, 1, 3], ["k1", 1, 1, 6]].forEach(function (x) { var z = AN["ornek-" + x[0]]; S.mistakes[z.q.id] = { q: Object.assign({}, z.q, { a: z.a, x: z.x }), n: x[2], ts: now - (x[3] + 1) * GUN, ok: 0, learned: false, last: x[1], dk: k(x[3] ? 0 : 0), e: ["o" + x[0]] }; });
    var g = (new Date().getDay() + 6) % 7, P = function (n, day, t, s, m, d) { return { id: "op" + n, day: day, text: t, s: s, min: m, done: !!d }; };
    S.plan.tasks = [P(1, 0, "Problemler: 25 soru", "mat", 45, 1), P(2, 0, "Paragraf: 20 soru", "turkce", 30, 1), P(3, 1, "Hareket: 20 soru", "fizik", 40, 1), P(4, 1, "Hücre tekrarı", "biyoloji", 25, 1), P(5, 2, "Türev: 20 soru", "amat", 50, 1), P(6, 3, "Mol kavramı: 15 soru", "kimya", 30, 1), P(7, 3, "Yazım kuralları", "turkce", 20), P(8, 4, "TYT denemesi", "", 165, 1), P(9, 5, "Deneme analizi", "", 40, 1), P(10, 5, "Çember ve daire", "geo", 40), P(11, 6, "Haftanın yanlışları", "", 30), P(12, g, "Eşitsizlikler: 20 soru", "mat", 40), P(13, g, "Paragraf: 25 soru", "turkce", 30, 1)];
    UI.chat = [{ role: "user", content: "Eşitsizlikte işaret ne zaman yön değiştirir?" }, { role: "assistant", content: AI }];
  };
  window.ornekBasla = function () { if (!misafir) window.ornekVeri(); render(); };
  try { ["ake.intro", "ake.intro3d"].forEach(function (a) { localStorage.setItem(a, "1"); }); if (!localStorage.getItem("ake.acilis")) localStorage.setItem("ake.acilis", "yok"); if (!localStorage.getItem("ake.sahip")) localStorage.setItem("ake.sahip", "ornek"); } catch (e) { }
  document.addEventListener("DOMContentLoaded", function () { setTimeout(window.ornekBasla, 0); });
})();
