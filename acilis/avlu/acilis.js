/* Eşik 2.2 açılışları. Tek tuval, dört ayrı koreografi; görüntüler Avlu sahnesinden önceden hesaplanmıştır (WebGL, parçacık, dış kütüphane yok).
   AvluAcilis.oynat(kap, { tur, koyu, zemin, murekkep, logo: { d, w, h }, bitti }) → { durdur() }
   Dördü de sitenin kâğıt rengine varır; böylece altındaki sayfaya kesintisiz geçilir. */
(function () {
  "use strict";
  var KOK = "/icons/avlu/", bek = {};
  var res = function (ad) { return bek[ad] || (bek[ad] = new Promise(function (t, h) { var i = new Image(); i.decoding = "async"; i.onload = function () { (i.decode ? i.decode() : Promise.resolve()).then(function () { t(i); }, function () { t(i); }); }; i.onerror = h; i.src = KOK + ad + ".webp"; })); };
  var s = function (a, b, t) { t = (t - a) / (b - a); return t < 0 ? 0 : t > 1 ? 1 : t; };
  var yum = function (t) { return t * t * (3 - 2 * t); }, cik = function (t) { return 1 - Math.pow(1 - t, 3); }, gir = function (t) { return t * t * t; }, gc = function (t) { return t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; };
  /* kare numaralarını iki basamak yazar */
  var no = function (i) { return (i < 10 ? "0" : "") + i; };

  /* ---------- 1 · Eşik Kapısı: kanatlar açılır, avluya yürünür, gün ışığı kâğıda karışır ---------- */
  var EN = 7.4, YUK = 3.7, X0 = -.4, SOL = -8.1, SAG = 3.3, Z0 = 1.08, KX0 = -2.5, KX1 = 1.3, KAPI_N = 24;
  function esik(o) {
    var t = o.koyu ? "koyu" : "acik", L = [res("avlu-" + t), res("duvar-" + t)]; for (var i = 0; i < KAPI_N; i++) L.push(res("kapi-" + t + "-" + no(i)));
    return { sure: 3100, yukle: L, kur: function (R) {
      var avlu = R[0], duvar = R[1], K = R.slice(2);
      return function (x, W, H, ms) {
        /* m: 1 metre kaç piksel. Dar ekranda kapı ortada, geniş ekranda sahnenin tamamı görünür. */
        var m0 = Math.max(W / (SAG - SOL), H / YUK), dar = W < m0 * 5.6, cx0 = dar ? 0 : Math.max(SOL + W / 2 / m0, Math.min(-.45, SAG - W / 2 / m0));
        var ac = gc(s(260, 1500, ms)), yuru = gc(s(780, 2750, ms)), b = 1 + 5.2 * yuru * yuru * yuru + .3 * yuru, ba = 1 + .34 * yuru;
        var cx = cx0 * (1 - yuru), oy = 1.16;   /* yaklaşma, göz yüksekliğindeki kaçış noktasına doğru */
        var ciz = function (g, x0, x1, z0, z1, k) { var m = m0 * k, sx = W / 2 + (x0 - cx * (k === ba ? .5 : 1)) * m, sy = H / 2 - (z1 - oy) * m + (Z0 - oy) * m0 * (1 - yuru); x.drawImage(g, sx, sy, (x1 - x0) * m, (z1 - z0) * m); };
        var za = Z0 - YUK / 2, zb = Z0 + YUK / 2;
        ciz(avlu, X0 - EN / 2, X0 + EN / 2, za, zb, ba);
        var on = 1 - yum(s(.74, .98, yuru));   /* geçerken kapı gözün yanından akıp gider: ani kaybolma yok */
        if (on > .01) { x.globalAlpha = on; ciz(duvar, SOL, SAG, za, zb, b);
          var f = ac * (KAPI_N - 1), i = Math.min(KAPI_N - 1, Math.floor(f)), k = f - i; ciz(K[i], KX0, KX1, za, zb, b);
          if (k > .02 && i < KAPI_N - 1) { x.globalAlpha = k * on; ciz(K[i + 1], KX0, KX1, za, zb, b); } x.globalAlpha = 1; }
        var isik = yum(s(2180, 3000, ms)); if (isik > 0) { x.globalAlpha = isik; x.fillStyle = o.zemin; x.fillRect(0, 0, W, H); x.globalAlpha = 1; }
      };
    } };
  }

  /* ---------- 2 · Işık İzi: gölgedeki sıvaya ince bir ışık vurur, açıldıkça işaretin kendisi olur ---------- */
  function iz(o) {
    var t = o.koyu ? "koyu" : "acik";
    return { sure: 2700, yukle: [res("siva-golge-" + t), res("siva-isik-" + t)], kur: function (R) {
      var P = new Path2D(o.logo.d), kat = {}, son = 0, L = document.createElement("canvas");
      /* yarı gölge: küçük tuvale çizilip büyütülen işaret kendiliğinden yumuşar (her tarayıcıda, filtresiz) */
      var maske = function (boy) { boy = Math.max(7, Math.round(boy)); var c = kat[boy]; if (c) return c; c = kat[boy] = document.createElement("canvas"); var p = Math.ceil(boy * .3), y = c.getContext("2d"), k = boy / o.logo.h; c.width = Math.ceil(o.logo.w * k) + 2 * p; c.height = boy + 2 * p; c.p = p; c.k = k; y.translate(p, p); y.scale(k, k); y.fillStyle = "#000"; y.fill(P, "evenodd"); return c; };
      var KD = [10, 18, 34, 70, 170, 420];
      return function (x, W, H, ms) {
        var kare = Math.max(W, H), kx = (W - kare) / 2, ky = (H - kare) / 2; x.drawImage(R[0], kx, ky, kare, kare);
        var y = Math.min(H * .30, W * .46, 300), a = s(180, 1500, ms), ac = gc(a), net = a * (KD.length - 1.001), i = Math.floor(net), k = net - i;
        if (L.width !== Math.round(W) || L.height !== Math.round(H)) { L.width = Math.round(W); L.height = Math.round(H); } var l = L.getContext("2d"); l.setTransform(1, 0, 0, 1, 0, 0); l.globalCompositeOperation = "source-over";
        /* alçak güneşten dik ışığa: işaret önce ince, uzun ve eğik düşer */
        var gx = .035 + .965 * ac, gy = 1 + 1.5 * (1 - ac), eg = -.62 * (1 - ac), mx = W / 2 + W * .20 * (1 - ac), my = H * .47;
        /* yalnız işaretin düştüğü dikdörtgen hesaplanır: düşük güçlü telefonda karenin tamamı yeniden çizilmez */
        var by = y * .82 * gy, bx = y * (o.logo.w / o.logo.h * .5 + .32) * gx + Math.abs(eg) * by / gy + 4, q0 = Math.max(0, Math.floor(mx - bx)), q1 = Math.max(0, Math.floor(my - by)), qw = Math.min(L.width, Math.ceil(mx + bx)) - q0, qh = Math.min(L.height, Math.ceil(my + by)) - q1;
        l.save(); l.beginPath(); l.rect(q0, q1, qw, qh); l.clip(); l.clearRect(q0, q1, qw, qh);
        l.setTransform(gx, 0, eg, gy, mx, my);
        [[KD[i], 1], [KD[Math.min(KD.length - 1, i + 1)], k]].forEach(function (q) { if (q[1] <= 0) return; var c = maske(q[0]), o_ = y / q[0]; l.globalAlpha = q[1] * Math.min(1, s(120, 420, ms) * 1.2); l.drawImage(c, -c.width / 2 * o_, -c.height / 2 * o_, c.width * o_, c.height * o_); });
        l.globalAlpha = 1; l.setTransform(1, 0, 0, 1, 0, 0);
        /* sonra ışık bütün duvara yayılır, işaret mürekkebe döner */
        var gen = yum(s(1640, 2240, ms)); l.globalCompositeOperation = "source-in"; l.drawImage(R[1], kx, ky, kare, kare); l.restore(); x.drawImage(L, q0, q1, qw, qh, q0, q1, qw, qh);
        if (gen > 0) { x.globalAlpha = gen; x.drawImage(R[1], kx, ky, kare, kare); x.globalAlpha = 1; }
        if (gen > 0) { var olc = y / o.logo.h; x.save(); x.globalAlpha = gen; x.translate(W / 2 - o.logo.w * olc / 2, my - y / 2); x.scale(olc, olc); x.fillStyle = o.murekkep; x.fill(P, "evenodd"); x.restore(); }
        var kap = yum(s(2260, 2660, ms)); if (kap > 0) { x.globalAlpha = kap; x.fillStyle = o.zemin; x.fillRect(0, 0, W, H); x.globalAlpha = 1; }
      };
    } };
  }

  /* ---------- 3 · Ders Yörüngesi: güneş saati. Yörünge güneşinkidir; çubuğun gölgesi günün derslerini sırayla gösterir ---------- */
  var SAAT_N = 24;
  function yorunge(o) {
    var t = o.koyu ? "koyu" : "acik", L = []; for (var i = 0; i < SAAT_N; i++) L.push(res("saat-" + t + "-" + no(i)));
    return { sure: 2900, yukle: L, kur: function (K) {
      var P = new Path2D(o.logo.d);
      return function (x, W, H, ms) {
        /* güneş önce ağır, öğlen hızlı, sonra ağır */
        var f = gc(s(120, 2050, ms)) * (SAAT_N - 1), i = Math.min(SAAT_N - 1, Math.floor(f)), k = f - i, b = 1 + .05 * cik(s(0, 2600, ms));
        /* u: kare yüksekliği. Kadran her ekrana sığar; kalan yer, görüntünün boş sıva şeritleri aynalanarak doldurulur. */
        var u = Math.min(H * 1.04, W * .92) * b, en = u * K[0].width / K[0].height, ox = (W - en) / 2, oy = H * (W < H ? .47 : .5) - u / 2;
        var ciz = function (g) {
          var gw = g.width, gh = g.height, ys = [.14, .20, .16], n, y, h;
          x.drawImage(g, ox, oy, en, u);
          var dik = function (bas, pay, yon) { h = pay * u; for (y = yon < 0 ? oy : oy + u, n = 0; yon < 0 ? y > 0 : y < H; n++) { var ters = n % 2 === 0, ust = yon < 0 ? y - h : y; x.save(); x.translate(0, ust + (ters ? h : 0)); x.scale(1, ters ? -1 : 1); x.drawImage(g, 0, bas * gh, gw, pay * gh, ox, 0, en, h + .6); x.restore(); y += yon * h; } };
          if (oy > 0) dik(0, ys[0], -1); if (oy + u < H) dik(1 - ys[1], ys[1], 1);
          if (ox > 0) { var pw = ys[2] * .5 * gw, w = pw * en / gw; [-1, 1].forEach(function (yn) { for (var q = yn < 0 ? ox : ox + en, m = 0; yn < 0 ? q > 0 : q < W; m++) { var tr = m % 2 === 0, sol = yn < 0 ? q - w : q; x.save(); x.translate(sol + (tr ? w : 0), 0); x.scale(tr ? -1 : 1, 1); x.drawImage(g, yn < 0 ? 0 : gw - pw, 0, pw, gh, 0, oy, w + .6, u); x.restore(); q += yn * w; } }); } };
        ciz(K[i]); if (k > .02 && i < SAAT_N - 1) { x.globalAlpha = k; ciz(K[i + 1]); x.globalAlpha = 1; }
        var lg = yum(s(1750, 2250, ms)); if (lg > 0) { var y = Math.min(u * .15, 130), ol = y / o.logo.h, my = oy + u / 2 + u * .33; x.save(); x.globalAlpha = lg; x.translate(W / 2 - o.logo.w * ol / 2, my - y / 2); x.scale(ol, ol); x.fillStyle = o.murekkep; x.fill(P, "evenodd"); x.restore(); }
        var kap = yum(s(2440, 2860, ms)); if (kap > 0) { x.globalAlpha = kap; x.fillStyle = o.zemin; x.fillRect(0, 0, W, H); x.globalAlpha = 1; }
      };
    } };
  }

  /* ---------- 4 · Sayfa Akışı: masadaki kitapçığın üç yaprağı döner, son boş sayfa ekranı kaplar ---------- */
  function sayfa(o) {
    var t = o.koyu ? "koyu" : "acik";
    return { sure: 3000, yukle: [res("masa-" + t), document.fonts && document.fonts.load ? Promise.all([document.fonts.load('500 20px "AKE Metin"'), document.fonts.load('650 20px "AKE Arayüz"')]).catch(function () { }) : null], kur: function (R) {
      var SW = 420, SH = 594, KG = o.koyu ? "#D9D2C4" : "#FBFAF6", MU = "#1F1E1B", P = new Path2D(o.logo.d), S = [];
      var yaz = function (y, metin, x0, y0, gen, sat) { var w = metin.split(" "), s_ = "", q = y0; w.forEach(function (k) { if (y.measureText(s_ + k).width > gen) { y.fillText(s_, x0, q); q += sat; s_ = ""; } s_ += k + " "; }); y.fillText(s_, x0, q); return q + sat; };
      var yap = function (no_, ders, sorular, sekil) { var c = document.createElement("canvas"); c.width = SW; c.height = SH; var y = c.getContext("2d"); y.fillStyle = KG; y.fillRect(0, 0, SW, SH); y.fillStyle = MU; y.strokeStyle = MU;
        if (ders) { y.font = '650 17px "AKE Arayüz",sans-serif'; y.fillText(ders, 36, 50); y.textAlign = "right"; y.fillText(String(no_), SW - 36, 50); y.textAlign = "left"; y.fillRect(36, 62, SW - 72, 1.2); var q = 96; y.font = '500 15.5px "AKE Metin",Georgia,serif';
          sorular.forEach(function (m, i) { y.font = '650 15px "AKE Arayüz",sans-serif'; y.fillText((no_ - 1) * 2 + i + 1 + ".", 36, q); y.font = '500 15.5px "AKE Metin",Georgia,serif'; q = yaz(y, m[0], 62, q, SW - 100, 22) + 6; if (m[2]) { m[2](y, 62, q); q += 104; } m[1].forEach(function (z, j) { y.fillText("ABCDE"[j] + ") " + z, 62 + (j % 3) * 104, q + Math.floor(j / 3) * 24); }); q += 78; }); }
        else { var ol = 150 / o.logo.h; y.save(); y.translate(SW / 2 - o.logo.w * ol / 2, 205); y.scale(ol, ol); y.fillStyle = o.koyu ? MU : o.murekkep; y.fill(P, "evenodd"); y.restore(); }
        return c; };
      var ucgen = function (y, a, b) { y.lineWidth = 1.5; y.beginPath(); y.moveTo(a, b + 84); y.lineTo(a, b + 12); y.lineTo(a + 118, b + 84); y.closePath(); y.stroke(); y.strokeRect(a, b + 74, 10, 10); y.font = '500 13px "AKE Metin",serif'; y.fillText("9", a - 13, b + 54); y.fillText("12", a + 50, b + 99); y.font = '500 15.5px "AKE Metin",serif'; };
      S.push(yap(1, "Türkçe", [["Aşağıdaki cümlelerin hangisinde neden-sonuç ilişkisi vardır?", ["I", "II", "III", "IV", "V"]], ["Bu parçada asıl anlatılmak istenen aşağıdakilerden hangisidir?", ["I", "II", "III", "IV", "V"]]]), yap(2, "Matematik", [["Dik kenarları 9 ve 12 olan üçgende hipotenüse ait yükseklik kaçtır?", ["6", "6,8", "7,2", "7,5", "8"], ucgen], ["log₂8 + log₃9 işleminin sonucu kaçtır?", ["3", "4", "5", "6", "8"]]]), yap(3, "Fen Bilimleri", [["72 km/sa sabit hızla giden bir araç 10 saniyede kaç metre yol alır?", ["72", "100", "200", "360", "720"]], ["36 gram su kaç moldür?", ["0,5", "1", "1,5", "2", "3"]]]), yap(4, ""));
      /* sol sayfalar: baştaki, 1. ve 2. yaprağın arkası dolu; sonuncusu boş */
      var bos = document.createElement("canvas"); bos.width = SW; bos.height = SH; (function () { var y = bos.getContext("2d"); y.fillStyle = KG; y.fillRect(0, 0, SW, SH); })();
      var A = [yap(6, "Sosyal Bilimler", [["Akdeniz ikliminin doğal bitki örtüsü aşağıdakilerden hangisidir?", ["Bozkır", "Maki", "Çayır", "Tundra", "Savan"]], ["\u201cDüşünüyorum, öyleyse varım.\u201d sözü hangi filozofa aittir?", ["Platon", "Descartes", "Kant", "Hume", "Nietzsche"]]]), yap(7, "Türkçe", [["Aşağıdaki sözcüklerden hangisinin yazımı yanlıştır?", ["herkes", "yalnız", "birçok", "hiçbir", "birşey"]], ["Aşağıdaki cümlelerin hangisinde amaç-sonuç ilişkisi vardır?", ["I", "II", "III", "IV", "V"]]]), yap(8, "Matematik", [["%20 indirimle 240 liraya satılan çantanın ilk fiyatı kaç liradır?", ["260", "280", "288", "300", "320"]], ["f(x) = x³ − 3x² + 2 için f′(2) kaçtır?", ["−2", "0", "2", "4", "6"]]]), bos];
      var DIL = 26;
      /* yaprak: sırttan dışa şeritler; kök açısı önde, uç geriden gelir (kâğıt bükülür). Üstten bakış + hafif perspektif. */
      var yaprak = function (x, on, arka, sx, sy, k, p, D) { var kok = Math.PI * yum(s(0, .86, p)), uc = Math.PI * yum(s(.14, 1, p)), X = 0, Z = 0, d = SW / DIL, w = d * k, ortaY = sy + SH * k / 2;
        for (var i = 0; i < DIL; i++) { var u = (i + .5) / DIL, a = kok + (uc - kok) * u, dx = Math.cos(a) * w, dz = Math.sin(a) * w, z0 = Z, z1 = Z + dz, g0 = 1 + z0 / (SW * k * 4.2), g1 = 1 + z1 / (SW * k * 4.2), xa = X, xb = X + dx; X = xb; Z = z1;
          var on_ = Math.cos(a) > 0, sol = Math.round((sx + Math.min(xa, xb)) * D) / D, en = Math.round((sx + Math.max(xa, xb)) * D) / D - sol, g = (g0 + g1) / 2, h = SH * k * g; if (en <= 0) continue;
          x.drawImage(on_ ? on : arka, on_ ? i * d : SW - (i + 1) * d, 0, d, SH, sol, ortaY - h / 2, en, h);
          var is = on_ ? .30 * (1 - Math.cos(a)) : .10 + .16 * (1 + Math.cos(a)); x.fillStyle = "rgba(31,24,16," + is.toFixed(3) + ")"; x.fillRect(sol, ortaY - h / 2, en, h); } };
      return function (x, W, H, ms, D) {
        var kare = Math.max(W, H) * 1.12, k = Math.min(H * .66 / SH, W * .80 / (SW * (W < 700 ? 1.15 : 2))), z = gir(s(1980, 2820, ms)), b = 1 + z * (Math.max(W / (SW * k), H / (SH * k)) * 1.25 - 1);
        /* dar ekranda sağ sayfa ortalanır; sol yarı kadrajdan taşar */
        var sagOrta = SW * k / 2, kay = W < 700 ? -sagOrta : -sagOrta * z, cx = W / 2 + kay, sy = H * .47 - SH * k / 2;
        x.save(); x.translate(W / 2, H * .47); x.scale(b, b); x.translate(-W / 2, -H * .47);
        x.drawImage(R[0], (W - kare) / 2, (H - kare) / 2, kare, kare);
        x.save(); x.shadowColor = "rgba(24,16,8,.42)"; x.shadowBlur = 26 * k * 2; x.shadowOffsetX = 10 * k; x.shadowOffsetY = 14 * k; x.fillStyle = KG; x.fillRect(cx - SW * k, sy, 2 * SW * k, SH * k); x.restore();
        x.fillStyle = KG; for (var q = 3; q > 0; q--) { x.fillStyle = q % 2 ? "#CFC7B8" : KG; x.fillRect(cx + SW * k, sy + 1, q * 1.4, SH * k - 2); }
        var p = [s(240, 980, ms), s(640, 1400, ms), s(1080, 1880, ms)], ust = p[0] < 1 ? 0 : p[1] < 1 ? 1 : p[2] < 1 ? 2 : 3;
        /* altta görünecek sayfa: hareket eden son yaprağın altındaki */
        var alt = p[2] > 0 ? 3 : p[1] > 0 ? 2 : p[0] > 0 ? 1 : 0; x.drawImage(S[alt], cx, sy, SW * k, SH * k); x.drawImage(A[p[2] >= 1 ? 3 : p[1] >= 1 ? 2 : p[0] >= 1 ? 1 : 0], cx - SW * k, sy, SW * k, SH * k);
        var gl = x.createLinearGradient(cx - 26 * k, 0, cx + 30 * k, 0); gl.addColorStop(0, "rgba(31,24,16,0)"); gl.addColorStop(.46, "rgba(31,24,16,.26)"); gl.addColorStop(1, "rgba(31,24,16,0)"); x.fillStyle = gl; x.fillRect(cx - 26 * k, sy, 56 * k, SH * k);
        for (var i = 0; i < 3; i++) if (p[i] > 0 && p[i] < 1) { var ko = Math.sin(Math.PI * p[i]); x.fillStyle = "rgba(24,16,8," + (.13 * ko).toFixed(3) + ")"; var e = Math.cos(Math.PI * p[i]) * SW * k; x.fillRect(cx, sy, Math.max(0, e) + 24 * k * ko, SH * k); }
        for (i = 2; i >= 0; i--) if (p[i] > 0 && p[i] < 1 && p[i] < .5) yaprak(x, S[i], A[i + 1], cx, sy, k, p[i], D);
        for (i = 0; i < 3; i++) if (p[i] >= .5 && p[i] < 1) yaprak(x, S[i], A[i + 1], cx, sy, k, p[i], D);
        x.restore();
        var kap = yum(s(2560, 2920, ms)); if (kap > 0) { x.globalAlpha = kap; x.fillStyle = o.zemin; x.fillRect(0, 0, W, H); x.globalAlpha = 1; }
      };
    } };
  }
  var TUR = { esik: esik, iz: iz, yogunlas: yorunge, sayfa: sayfa };
  window.AvluAcilis = {
    turler: Object.keys(TUR),
    onYukle: function (tur, koyu) { var t = TUR[tur]({ koyu: koyu, logo: { d: "", w: 1, h: 1 } }); return Promise.all(t.yukle); },
    oynat: function (kap, o) {
      var c = document.createElement("canvas"), x = c.getContext("2d", { alpha: false }), W = 0, H = 0, D = 1, raf = 0, dur = false, t0 = 0, T = TUR[o.tur](o), say = { n: 0, uzun: 0, son: 0 };
      if (!x) throw new Error("tuval yok"); c.setAttribute("aria-hidden", "true"); c.style.cssText = "position:absolute;inset:0;width:100%;height:100%;display:block";
      var olc = function () { var r = kap.getBoundingClientRect(), mp = (window.devicePixelRatio || 1); W = r.width; H = r.height; D = Math.min(mp, 2, Math.sqrt(2.2e6 / Math.max(1, W * H))); c.width = Math.round(W * D); c.height = Math.round(H * D); x.imageSmoothingQuality = "high"; };
      var kare = null, ciz = function (ms) { x.setTransform(D, 0, 0, D, 0, 0); x.globalAlpha = 1; kare(x, W, H, ms, D); };
      var adim = function (n) { if (dur) return; if (!t0) { t0 = n; say.son = n; } var f = n - say.son; say.son = n; say.n++; if (f > 34) say.uzun++; var ms = n - t0; ciz(Math.min(ms, T.sure)); if (ms >= T.sure) { dur = true; if (o.bitti) o.bitti(say); return; } raf = requestAnimationFrame(adim); };
      olc(); x.fillStyle = o.zemin; x.fillRect(0, 0, c.width, c.height); kap.appendChild(c); window.addEventListener("resize", olc);
      var hazir = Promise.all(T.yukle).then(function (R) { if (dur) return; kare = T.kur(R); if (o.hazir) o.hazir(); if (o.an != null) { ciz(o.an); return; } raf = requestAnimationFrame(adim); });
      hazir.catch(function () { if (!dur) { dur = true; if (o.bitti) o.bitti(say); } });
      return { durdur: function () { dur = true; cancelAnimationFrame(raf); window.removeEventListener("resize", olc); }, sure: T.sure, an: function (ms) { if (kare) ciz(ms); }, hazir: hazir };
    }
  };
})();
