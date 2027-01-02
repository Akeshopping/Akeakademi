/* Eşik 2.2 açılışları. Tek tuval, dört ayrı koreografi; görüntüler Avlu sahnesinden önceden hesaplanmıştır (WebGL, parçsapmak, dış kütüphane yok).
   AvluAcilis.oynat(kap, { tur, koyu, zemin, murekkep, logo: { d, w, h }, hazir, basladi, bitti }) → { durdur(), oran() }
   hazir() 0 dönerse sahne başlamaz; 0–1 arası dönerse o oranda kısa sürer. basladi(): sahne ekranda ilerliyor. bitti(say): say.n çizilen kare, say.oran sahnenin oynayan bölümü.
   Dördü de sitenin kâğıt rengine varır; böylece altındaki sayfaya kesintisiz geçilir. */
(function () {
  "use strict";
  var KOK = "/icons/avlu/", bek = {};
  var res = function (ad) { return bek[ad] || (bek[ad] = new Promise(function (t, h) {
    var on = window.__akeAc && window.__akeAc[ad], i = on || new Image(), ol = function () { (i.decode ? i.decode() : Promise.resolve()).then(function () { t(i); }, function () { t(i); }); };   /* on: sayfanın başında istenmiş görüntü */
    i.onerror = function (e) { delete bek[ad]; if (on) delete window.__akeAc[ad]; h(e); }; i.onload = ol; if (!on) { i.decoding = "async"; i.src = KOK + ad + ".webp"; } else if (i.complete) { if (i.naturalWidth) ol(); else i.onerror(); } })); };
  var s = function (a, b, t) { t = (t - a) / (b - a); return t < 0 ? 0 : t > 1 ? 1 : t; };
  var yum = function (t) { return t * t * (3 - 2 * t); }, cik = function (t) { return 1 - Math.pow(1 - t, 3); }, gir = function (t) { return t * t * t; }, gc = function (t) { return t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; };
  /* ağır bir kapının hareketi: yavaş kalkar, hızlanır, uzun bir süzülüşle durur */
  var ivme = function (t) { return t < .4 ? .5 * Math.pow(t / .4, 2.2) : 1 - .5 * Math.pow((1 - t) / .6, 3.3); };

  /* ---------- 1 · Eşik Kapısı: duvar sabit dururken kanatlar gerçek perspektifle döner, ışık eşikten içeri yayılır; kapı açılınca avluya yürünür ----------
     Görüntüler yalnız yüzeylerdir (tasarim-2.2/kapi/esik3.py). Kanadın dönüşü, kemerin kenarı ve yerdeki ışığın sınırı her karede ölçüyle hesaplanır; ölçüler metre, göz duvardan 5,4 m uzakta ve 1,45 m yüksekte. */
  var UZ = 5.4, HZ = 1.45, Z0 = 1.08, YUK = 3.7, SOL = -8.1, SAG = 3.3, DAR = 1.1, KA = .8, KZ = 1.56, KD_ = .13, KO = .25, PAY = .03, KW = .8275, KY = .254, KPEN = .83, KBOY = 2.56, AVLU_Y = 7.4;
  /* telefon kadrajında duvarın ve avlunun yalnız görünen dar parçası indirilir */
  var darMi = function (W, H) { return W < 2 * DAR * Math.max(W / (SAG - SOL), H / YUK); };
  var esikAd = function (t, W, H) { var g = darMi(W, H) ? "dar" : "genis"; return ["esik-duvar-" + g + "-" + t, "esik-avlu-" + g + "-" + t, "esik-zemin-" + t, "esik-kanat-" + t]; };
  /* sivri kemerin üst sınırı: orta eksenden x uzakta yükseklik; ek: dışa kayma */
  var kem = function (x, ek) { var R = KA + KD_ + ek; x = Math.abs(x) + KD_; return KZ + Math.sqrt(Math.max(0, R * R - x * x)); };
  function esik(o) {
    var t = o.koyu ? "koyu" : "acik", W0 = o.W || window.innerWidth, H0 = o.H || window.innerHeight, dar = darMi(W0, H0);
    /* ışık kaynağı: gündüz güneşin yönü, gece avludaki lambanın yeri. yum_: gölge kenarının yumuşaklığı (radyan) */
    var I = o.koyu ? { x: 1.1, y: 4.3, yum: .03 } : { yx: -.24, yy: -1, yum: .016 };
    return { sure: 3100, yukle: esikAd(t, W0, H0).map(res), kur: function (R) {
      var duvar = R[0], avlu = R[1], zemin = R[2], kanat = R[3], dx = dar ? 1 : 0, DX0 = dx ? -DAR : SOL, DX1 = dx ? DAR : SAG, AX = dx ? 1 : 1.8, TAS = o.koyu ? "#8a5a33" : "#b5a187";
      /* kemer içi: arka kenar (y = KO), göz başlangıç yerindeyken duvar düzlemindeki izi; önK: ön kenar */
      var arka = UZ / (UZ + KO), ES = HZ - 1.422 * UZ / 5.91;
      var kemerYolu = function (x, kx, ky, kat, alt) {   /* kx, ky: metre → ekran; kat: göze göre büyüme */
        var i, n = 22, u, z; x.moveTo(kx(-KA * kat), ky(alt)); for (i = 0; i <= 2 * n; i++) { u = -KA + KA * i / n; u = Math.sign(u) * (KA - KA * Math.pow(1 - Math.abs(u) / KA, 2)); z = kem(u, 0); x.lineTo(kx(u * kat), ky(HZ + (z - HZ) * kat)); } x.lineTo(kx(KA * kat), ky(alt)); x.closePath(); };
      return function (x, W, H, ms, D) {
        /* m: duvar düzleminde 1 metre kaç piksel. Dar ekranda kapı ortada, geniş ekranda duvarın tamamı görünür. */
        var m = Math.max(W / (SAG - SOL), H / YUK), cx0 = W < m * 5.6 ? 0 : Math.max(SOL + W / 2 / m, Math.min(-.45, SAG - W / 2 / m));
        var ac = ivme(s(200, 1640, ms)), a = (1.2 + 84 * ac) * Math.PI / 180, c = Math.cos(a), sn = Math.sin(a);
        var yr = s(1600, 3060, ms), yuru = yr * yr * (3 - 2 * yr), yol = 4.5 * yuru, cx = cx0 * (1 - yuru), F0 = UZ / (UZ - yol), FA = (UZ + AVLU_Y) / (UZ + AVLU_Y - yol);
        var ox = W / 2 - cx * m, oy = H / 2 - (HZ - Z0) * m, kx = function (v) { return ox + v * m; }, ky = function (z) { return oy - (z - HZ) * m; };
        var kx0 = function (v) { return ox + v * F0 * m; }, ky0 = function (z) { return oy - (z - HZ) * F0 * m; };
        var koy = function (g, x0, x1, z0, z1, F) { x.drawImage(g, ox + x0 * F * m, oy - (z1 - HZ) * F * m, (x1 - x0) * F * m, (z1 - z0) * F * m); };
        /* 1 · duvar ve döşeme. Kapı kapalıyken içerisi bir parça loştur, kanatlar açıldıkça aydınlanır. */
        koy(duvar, DX0, DX1, Z0 - YUK / 2, Z0 + YUK / 2, F0);
        if (ox + DX0 * F0 * m > 0) x.drawImage(duvar, 0, 0, 2, duvar.height, 0, oy - (Z0 + YUK / 2 - HZ) * F0 * m, ox + DX0 * F0 * m + 1, YUK * F0 * m);   /* ekran oynarken genişlerse */
        if (ox + DX1 * F0 * m < W) x.drawImage(duvar, duvar.width - 2, 0, 2, duvar.height, ox + DX1 * F0 * m - 1, oy - (Z0 + YUK / 2 - HZ) * F0 * m, W - ox - DX1 * F0 * m + 1, YUK * F0 * m);
        var los = 1 - yum(s(.02, .8, ac));
        if (los > 0) { x.fillStyle = o.koyu ? "rgba(6,7,9," + (.34 * los).toFixed(3) + ")" : "rgba(52,38,22," + (.13 * los).toFixed(3) + ")"; x.fillRect(0, 0, W, H);
          x.beginPath(); kemerYolu(x, kx0, ky0, 1, 0); x.fillStyle = o.koyu ? "rgba(8,7,7," + (.78 * los).toFixed(3) + ")" : "rgba(46,30,16," + (.42 * los).toFixed(3) + ")"; x.fill(); }
        /* 2 · yerdeki ışık: iki kanadın ucundan geçen ışınlar arasında kalan döşeme. Kenar, ışığın büyüklüğü kadar yumuşar. */
        var ucL = [-(KPEN - KW * c), KY + KW * sn], ucR = [KPEN - KW * c, KY + KW * sn], yon = function (u) { var q = I.yy ? [I.yx, I.yy] : [u[0] - I.x, u[1] - I.y], b = Math.hypot(q[0], q[1]); return [q[0] / b, q[1] / b]; };
        var yere = function (u, sapma) { var q = yon(u), ca = Math.cos(sapma), sa = Math.sin(sapma), vx = q[0] * ca - q[1] * sa, vy = q[0] * sa + q[1] * ca, k = (-3.1 - u[1]) / vy, P = function (X, Y) { var f = UZ / (UZ + Y); return [kx0(X * f), ky0(HZ - HZ * f)]; }; return [P(u[0], u[1]), P(u[0] + vx * k, u[1] + vy * k)]; };
        x.save(); x.beginPath(); x.rect(0, ky0(0), W, H * 9); [[-.762, .17], [.762, .17], [.832, -.02], [-.832, -.02]].forEach(function (p, i) { x[i ? "lineTo" : "moveTo"](kx0(p[0]), ky0(p[1])); }); x.clip();   /* yalnız döşeme ve eşik: söveye taşmaz */
        var leke = function (e) { var A = yere(ucL, -e), B = yere(ucR, e); return A[1][0] < B[1][0] ? [A[0], A[1], B[1], B[0]] : null; }, cokgen = function (p) { p.forEach(function (q, i) { x[i ? "lineTo" : "moveTo"](q[0], q[1]); }); x.closePath(); };
        /* ışığın tam düştüğü iç bölüm bir kez çizilir; yarı gölge katları yalnız kenar şeritlerini boyar */
        if (ac > .002) for (var n = o.koyu ? 18 : 10, icl = leke(-1.4 * I.yum), i = 1; i <= n; i++) { var l = leke(I.yum * (1 - 2 * (i - .5) / n)); if (!l) continue;
          x.save(); x.beginPath(); cokgen(l); if (i < n && icl) cokgen(icl); x.clip("evenodd"); x.globalAlpha = 1 / (n - i + 1); koy(zemin, -3.2, 1.5, -.77, .17, F0); x.restore(); }
        x.restore();
        /* 3 · kemerin içi: avlu. Yürürken kemerin iç yüzü gerçek derinliğiyle kalınlaşır. */
        var ark = UZ / (UZ + KO - yol) / F0, altK = function (v) { return ky0(v); };
        if (UZ - yol > .3 && ark < arka * .999) { x.beginPath(); kemerYolu(x, kx0, altK, arka, ES); x.fillStyle = TAS; x.fill(); }
        x.save(); x.beginPath(); kemerYolu(x, kx0, altK, Math.min(arka, ark), ES); x.clip();
        koy(avlu, -AX, AX, -.5, 2.45, FA);
        var gok = oy - (2.45 - HZ) * FA * m; if (gok > 0) x.drawImage(avlu, 0, 0, avlu.width, 2, ox - AX * FA * m, 0, 2 * AX * FA * m, gok + 1);   /* gökyüzü yukarı doğru sürer */
        var goz = .30 * (1 - yum(s(.25, 1, ac))); if (goz > .004 && !o.koyu) { x.fillStyle = "rgba(255,250,240," + goz.toFixed(3) + ")"; x.fillRect(0, 0, W, H); }   /* göz dışarının parlaklığına alışır */
        x.restore();
        /* 4 · kanatlar: her sütun, menteşeden uzaklığına göre kendi derinliğinde */
        var ton = yum(s(.06, .78, ac)), B0 = UZ + KY - yol, pm = kanat.height / KBOY, kg = kanat.width / 4;
        x.save(); x.beginPath(); kemerYolu(x, kx0, altK, Math.min(arka, ark), -.4); x.clip();
        for (var y = -1; y < 2; y += 2) {
          var X = function (u) { return ox + y * (KPEN - u * c) * UZ / Math.max(.12, B0 + u * sn) * m; }, Yz = function (u, z) { return oy - (z - HZ) * UZ / Math.max(.12, B0 + u * sn) * m; };
          x.save(); x.beginPath(); x.moveTo(X(0), Yz(0, .046)); for (i = 0; i <= 30; i++) { var u = KW * (1 - Math.pow(1 - i / 30, 2)); u = KW * (i / 30) * (i / 30) * .5 + u * .5; x.lineTo(X(u), Yz(u, kem(KPEN - u, PAY) - .014)); } x.lineTo(X(KW), Yz(KW, .046)); x.closePath(); x.clip();
          var p0 = X(0), p1 = X(KW), q0 = Math.max(0, Math.floor(Math.min(p0, p1) * D)), q1 = Math.min(Math.ceil(W * D), Math.ceil(Math.max(p0, p1) * D)), ad = Math.max(1, Math.round(4 * D)), U = function (q) { var k = (q / D - ox) / m, v = (UZ * y * KPEN - k * B0) / (k * sn + UZ * y * c); return v < 0 ? 0 : v > KW ? KW : v; };   /* U: ekran sütunu → menteşeden uzaklık */
          for (var q = q0; q < q1; q += ad) { var en = Math.min(ad, q1 - q), va = U(q), vb = U(q + en), f = UZ / Math.max(.12, B0 + (va + vb) / 2 * sn), du = Math.max(.6, Math.abs(vb - va) * pm), sut = y < 0 ? 0 : 1, sx = Math.max(.5, Math.min(kg - .5 - du, (y < 0 ? Math.min(va, vb) : KPEN - Math.max(va, vb)) * pm)), ust = oy - (KBOY - HZ) * f * m, boy = KBOY * f * m;
            if (ton < 1) { x.globalAlpha = 1; x.drawImage(kanat, sut * kg + sx, 0, du, kanat.height, q / D, ust, en / D, boy); }
            if (ton > 0) { x.globalAlpha = ton; x.drawImage(kanat, (2 + sut) * kg + sx, 0, du, kanat.height, q / D, ust, en / D, boy); } }
          x.globalAlpha = 1;
          /* tunç kol: kanadın 5 cm önünde dikey çubuk, iki ayak, kanada düşen gölge. Çubuk silindirdir; ışığı kanatla birlikte değişir. */
          var K3 = function (u, z, one) { var f = UZ / Math.max(.12, B0 + u * sn - one * c); return [ox + y * (KPEN - u * c - one * sn) * f * m, oy - (z - HZ) * f * m, f * m]; }, KU = KW - .075, kr = .0125;
          var gl = K3(KU - y * .022, 1.39, 0), g2 = K3(KU - y * .022, .77, 0), ge = .03 * gl[2] * Math.max(.25, c); x.fillStyle = "rgba(20,10,4," + (o.koyu ? .5 * ton : .34) + ")"; x.fillRect(gl[0] - ge / 2, gl[1], ge, g2[1] - gl[1]);
          x.restore();
          var ka = o.koyu ? [[10, 7, 5], [92, 52, 20]] : [[58, 38, 21], [74, 48, 25]], kb = o.koyu ? [[24, 17, 12], [206, 136, 62]] : [[134, 98, 60], [166, 120, 70]], rk = function (q, k) { return "rgb(" + q[0].map(function (v, i) { return Math.round((v + (q[1][i] - v) * ton) * (k || 1)); }).join() + ")"; };
          [.87, 1.33].forEach(function (z) { var p = K3(KU, z, 0), q = K3(KU, z, .052); x.strokeStyle = rk(ka); x.lineWidth = Math.max(1, .016 * p[2]); x.beginPath(); x.moveTo(p[0], p[1]); x.lineTo(q[0], q[1]); x.stroke(); });
          var c0 = K3(KU, 1.41, .052), c1 = K3(KU, .79, .052), kw = Math.max(1.6, 2 * kr * c0[2]), kgr = x.createLinearGradient(c0[0] - kw / 2, 0, c0[0] + kw / 2, 0), cu = kw / 2; kgr.addColorStop(0, rk(ka)); kgr.addColorStop(y < 0 ? .62 : .38, rk(kb)); kgr.addColorStop(1, rk(ka, .7)); x.fillStyle = kgr;
          x.beginPath(); x.moveTo(c0[0] - cu, c0[1] + cu * .5); x.quadraticCurveTo(c0[0], c0[1] - cu * .5, c0[0] + cu, c0[1] + cu * .5); x.lineTo(c0[0] + cu, c1[1] - cu * .5); x.quadraticCurveTo(c0[0], c1[1] + cu * .5, c0[0] - cu, c1[1] - cu * .5); x.closePath(); x.fill();
        }
        x.restore();
        /* 5 · aralıktan sızan ışığın hâlesi: aralık darken belirgin, kapı açılınca söner */
        var hale = s(0, .05, ac) * (1 - yum(s(.12, .75, ac))); if (hale > .01) { var r = .34 * m, rn = o.koyu ? "255,176,104," : "255,240,212,", g; x.save(); x.globalCompositeOperation = "lighter"; x.translate(ox, ky(1.22)); x.scale(1, 3.7); g = x.createRadialGradient(0, 0, 0, 0, 0, r); [[0, .17], [.18, .10], [.45, .035], [1, 0]].forEach(function (q) { g.addColorStop(q[0], "rgba(" + rn + (q[1] * hale).toFixed(3) + ")"); }); x.fillStyle = g; x.fillRect(-r, -r, 2 * r, 2 * r); x.restore(); }
        var isik = yum(s(2260, 3040, ms)); if (isik > 0) { x.globalAlpha = isik; x.fillStyle = o.zemin; x.fillRect(0, 0, W, H); x.globalAlpha = 1; }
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
      var KD = [10, 14, 20, 28, 40, 58, 86, 130, 210, 420];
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
  var S_EN = 2.6, S_BOY = 1.625, S_BZ = .36, S_R = .80;   /* metre: kadraj, çubuğun dibi, gölgenin boyu (tasarim-2.2/kapi/saat3.py) */
  /* noktaların dışbükey zarfı (gölgenin sınırı) */
  var zarf = function (P) { P.sort(function (a, b) { return a[0] - b[0] || a[1] - b[1]; }); var yari = function (L) { var h = []; L.forEach(function (p) { while (h.length > 1) { var a = h[h.length - 2], b = h[h.length - 1]; if ((b[0] - a[0]) * (p[1] - a[1]) - (b[1] - a[1]) * (p[0] - a[0]) > 0) break; h.pop(); } h.push(p); }); h.pop(); return h; }; return yari(P).concat(yari(P.slice().reverse())); };
  function yorunge(o) {
    var t = o.koyu ? "koyu" : "acik", L = [res("saat-isik-" + t), res("saat-golge-" + t)];
    return { sure: 2900, yukle: L, kur: function (K) {
      var P = new Path2D(o.logo.d);
      return function (x, W, H, ms) {
        /* güneş önce ağır, öğlen hızlı, sonra ağır */
        var ac = (-80 + 160 * gc(s(120, 2050, ms))) * Math.PI / 180, b = 1 + .05 * cik(s(0, 2600, ms));
        /* u: kare yüksekliği. Kadran her ekrana sığar; kalan yer, görüntünün boş sıva şeritleri aynalanarak doldurulur. */
        var u = Math.min(H * 1.04, W * .92) * b, en = u * K[0].width / K[0].height, ox = (W - en) / 2, oy = H * (W < H ? .47 : .5) - u / 2;
        var ciz = function (g) {
          var gw = g.width, gh = g.height, ys = [.14, .20, .16], n, y, h;
          x.drawImage(g, ox, oy, en, u);
          var dik = function (bas, pay, yon) { h = pay * u; for (y = yon < 0 ? oy : oy + u, n = 0; yon < 0 ? y > 0 : y < H; n++) { var ters = n % 2 === 0, ust = yon < 0 ? y - h : y; x.save(); x.translate(0, ust + (ters ? h : 0)); x.scale(1, ters ? -1 : 1); x.drawImage(g, 0, bas * gh, gw, pay * gh, ox, 0, en, h + .6); x.restore(); y += yon * h; } };
          if (oy > 0) dik(0, ys[0], -1); if (oy + u < H) dik(1 - ys[1], ys[1], 1);
          if (ox > 0) { var pw = ys[2] * .5 * gw, w = pw * en / gw; [-1, 1].forEach(function (yn) { for (var q = yn < 0 ? ox : ox + en, m = 0; yn < 0 ? q > 0 : q < W; m++) { var tr = m % 2 === 0, sol = yn < 0 ? q - w : q; x.save(); x.translate(sol + (tr ? w : 0), 0); x.scale(tr ? -1 : 1, 1); x.drawImage(g, yn < 0 ? 0 : gw - pw, 0, pw, gh, 0, oy, w + .6, u); x.restore(); q += yn * w; } }); } };
        ciz(K[0]);
        /* alçak güneşte duvar bir parça loşlaşır */
        var lo = .18 * Math.pow(Math.sin(ac), 2); if (lo > .004) { x.globalAlpha = lo; ciz(K[1]); x.globalAlpha = 1; }
        /* Çubuğun gölgesi: dibi çubuğun kalınlığı kadar, ucu güneşin büyüklüğü kadar yumuşak. Kenarı her karede hesaplanır; iki saat arasında çift gölge görünmez. */
        var px = en / S_EN, gx = ox + en / 2, gy = oy + u / 2 - S_BZ * px, ux = gx + Math.sin(ac) * S_R * px, uy = gy + Math.cos(ac) * S_R * px, N = 8, n;
        for (n = 1; n <= N; n++) { var q = 1 - 2 * (n - .5) / N, w0 = (.010 + .0015 * q) * px, w1 = (.0065 + .0065 * q) * px;
          var Z = zarf([[gx - w0, gy - w0 * .3], [gx + w0, gy - w0 * .3], [gx - w0, gy + .085 * px], [gx + w0, gy + .085 * px], [ux - w1, uy - w1], [ux + w1, uy - w1], [ux - w1, uy + w1], [ux + w1, uy + w1]]);
          x.save(); x.beginPath(); Z.forEach(function (p, i) { x[i ? "lineTo" : "moveTo"](p[0], p[1]); }); x.closePath(); x.clip(); x.globalAlpha = 1 / (N - n + 1); x.drawImage(K[1], ox, oy, en, u); x.restore(); }
        var lg = yum(s(1750, 2250, ms)); if (lg > 0) { var y = Math.min(u * .15, 130), ol = y / o.logo.h, my = oy + u / 2 + u * .33; x.save(); x.globalAlpha = lg; x.translate(W / 2 - o.logo.w * ol / 2, my - y / 2); x.scale(ol, ol); x.fillStyle = o.murekkep; x.fill(P, "evenodd"); x.restore(); }
        var kap = yum(s(2440, 2860, ms)); if (kap > 0) { x.globalAlpha = kap; x.fillStyle = o.zemin; x.fillRect(0, 0, W, H); x.globalAlpha = 1; }
      };
    } };
  }

  /* ---------- 4 · Sayfa Akışı: masadaki kitapçığın üç yaprağı döner, son boş sayfa ekranı kaplar ---------- */
  function sayfa(o) {
    var t = o.koyu ? "koyu" : "acik";
    return { sure: 3000, yukle: [res("masa-" + t), document.fonts && document.fonts.load ? Promise.all([document.fonts.load('500 20px "AKE Metin"'), document.fonts.load('650 20px "AKE Arayüz"')]).catch(function () { }) : null], kur: function (R) {
      var SW = 420, SH = 594, KG = o.koyu ? "#D9D2C4" : "#FBFAF6", MU = "#1F1E1B", P = new Path2D(o.logo.d), S = [], KES = 2;   /* KES: sayfa tuvali iki kat çözünürlükte; yazı yaklaşınca da net kalır */
      var yaz = function (y, metin, x0, y0, gen, sat) { var w = metin.split(" "), s_ = "", q = y0; w.forEach(function (k) { if (y.measureText(s_ + k).width > gen) { y.fillText(s_, x0, q); q += sat; s_ = ""; } s_ += k + " "; }); y.fillText(s_, x0, q); return q + sat; };
      var yap = function (no_, ders, sorular, sekil) { var c = document.createElement("canvas"); c.width = SW * KES; c.height = SH * KES; var y = c.getContext("2d"); y.scale(KES, KES); y.fillStyle = KG; y.fillRect(0, 0, SW, SH); y.fillStyle = MU; y.strokeStyle = MU;
        if (ders) { y.font = '650 17px "AKE Arayüz",sans-serif'; y.fillText(ders, 36, 50); y.textAlign = "right"; y.fillText(String(no_), SW - 36, 50); y.textAlign = "left"; y.fillRect(36, 62, SW - 72, 1.2); var q = 96; y.font = '500 15.5px "AKE Metin",Georgia,serif';
          sorular.forEach(function (m, i) { y.font = '650 15px "AKE Arayüz",sans-serif'; y.fillText((no_ - 1) * 2 + i + 1 + ".", 36, q); y.font = '500 15.5px "AKE Metin",Georgia,serif'; q = yaz(y, m[0], 62, q, SW - 100, 22) + 6; if (m[2]) { m[2](y, 62, q); q += 122; } m[1].forEach(function (z, j) { y.fillText("ABCDE"[j] + ") " + z, 62 + (j % 3) * 104, q + Math.floor(j / 3) * 24); }); q += 78; }); }
        else { var ol = 150 / o.logo.h; y.save(); y.translate(SW / 2 - o.logo.w * ol / 2, 205); y.scale(ol, ol); y.fillStyle = o.koyu ? MU : o.murekkep; y.fill(P, "evenodd"); y.restore(); }
        return c; };
      var ucgen = function (y, a, b) { y.lineWidth = 1.5; y.beginPath(); y.moveTo(a, b + 84); y.lineTo(a, b + 12); y.lineTo(a + 118, b + 84); y.closePath(); y.stroke(); y.strokeRect(a, b + 74, 10, 10); y.font = '500 13px "AKE Metin",serif'; y.fillText("9", a - 13, b + 54); y.fillText("12", a + 50, b + 99); y.font = '500 15.5px "AKE Metin",serif'; };
      S.push(yap(1, "Türkçe", [["Aşağıdaki cümlelerin hangisinde neden-sonuç ilişkisi vardır?", ["I", "II", "III", "IV", "V"]], ["Bu parçada asıl anlatılmak istenen aşağıdakilerden hangisidir?", ["I", "II", "III", "IV", "V"]]]), yap(2, "Matematik", [["Dik kenarları 9 ve 12 olan üçgende hipotenüse ait yükseklik kaçtır?", ["6", "6,8", "7,2", "7,5", "8"], ucgen], ["log₂8 + log₃9 işleminin sonucu kaçtır?", ["3", "4", "5", "6", "8"]]]), yap(3, "Fen Bilimleri", [["72 km/sa sabit hızla giden bir araç 10 saniyede kaç metre yol alır?", ["72", "100", "200", "360", "720"]], ["36 gram su kaç moldür?", ["0,5", "1", "1,5", "2", "3"]]]), yap(4, ""));
      /* sol sayfalar: baştaki, 1. ve 2. yaprağın arkası dolu; sonuncusu boş */
      var bos = document.createElement("canvas"); bos.width = SW; bos.height = SH; (function () { var y = bos.getContext("2d"); y.fillStyle = KG; y.fillRect(0, 0, SW, SH); })();
      var A = [yap(6, "Sosyal Bilimler", [["Akdeniz ikliminin doğal bitki örtüsü aşağıdakilerden hangisidir?", ["Bozkır", "Maki", "Çayır", "Tundra", "Savan"]], ["\u201cDüşünüyorum, öyleyse varım.\u201d sözü hangi filozofa aittir?", ["Platon", "Descartes", "Kant", "Hume", "Nietzsche"]]]), yap(7, "Türkçe", [["Aşağıdaki sözcüklerden hangisinin yazımı yanlıştır?", ["herkes", "yalnız", "birçok", "hiçbir", "birşey"]], ["Aşağıdaki cümlelerin hangisinde amaç-sonuç ilişkisi vardır?", ["I", "II", "III", "IV", "V"]]]), yap(8, "Matematik", [["%20 indirimle 240 liraya satılan çantanın ilk fiyatı kaç liradır?", ["260", "280", "288", "300", "320"]], ["f(x) = x³ − 3x² + 2 için f′(2) kaçtır?", ["−2", "0", "2", "4", "6"]]]), bos];
      /* yaprak: sırttan dışa, ekranda yaklaşık 2,5 piksellik şeritler; kök açısı önde, uç geriden gelir (kâğıt bükülür). Üstten bakış + hafif perspektif. */
      var yaprak = function (x, on, arka, sx, sy, k, p, D) { var DIL = Math.max(30, Math.min(170, Math.ceil(SW * k / 2.5))), kok = Math.PI * yum(s(0, .86, p)), uc = Math.PI * yum(s(.14, 1, p)), X = 0, Z = 0, d = SW / DIL, w = d * k, ortaY = sy + SH * k / 2;
        for (var i = 0; i < DIL; i++) { var u = (i + .5) / DIL, a = kok + (uc - kok) * u, dx = Math.cos(a) * w, dz = Math.sin(a) * w, z0 = Z, z1 = Z + dz, g0 = 1 + z0 / (SW * k * 4.2), g1 = 1 + z1 / (SW * k * 4.2), xa = X, xb = X + dx; X = xb; Z = z1;
          var on_ = Math.cos(a) > 0, sol = Math.round((sx + Math.min(xa, xb)) * D) / D, en = Math.round((sx + Math.max(xa, xb)) * D) / D - sol, g = (g0 + g1) / 2, h = SH * k * g; if (en <= 0) continue;
          x.drawImage(on_ ? on : arka, (on_ ? i * d : SW - (i + 1) * d) / SW * (on_ ? on : arka).width, 0, d / SW * (on_ ? on : arka).width, (on_ ? on : arka).height, sol, ortaY - h / 2, en, h);
          var is = .28 * (1 - Math.abs(Math.cos(a)));   /* ışık üstten: sayfa düzleştikçe gölgesi kaybolur, yerine oturunca ton atlamaz */ x.fillStyle = "rgba(31,24,16," + is.toFixed(3) + ")"; x.fillRect(sol, ortaY - h / 2, en, h); } };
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
        for (var i = 0; i < 3; i++) if (p[i] > 0 && p[i] < 1) { var ko = Math.sin(Math.PI * p[i]); var e = Math.cos(Math.PI * p[i]) * SW * k, gz = cx + Math.max(0, e) + 46 * k * ko, gg = x.createLinearGradient(Math.max(cx, gz - 60 * k), 0, Math.max(cx + 1, gz), 0); gg.addColorStop(0, "rgba(24,16,8," + (.15 * ko).toFixed(3) + ")"); gg.addColorStop(1, "rgba(24,16,8,0)"); x.fillStyle = gg; x.fillRect(cx, sy, Math.min(gz - cx, SW * k), SH * k); }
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
      var c = document.createElement("canvas"), x = c.getContext("2d", { alpha: false }), W = 0, H = 0, D = 1, raf = 0, dur = false, t0 = 0, T = TUR[o.tur](o), say = { n: 0, uzun: 0, son: 0, sure: 0, oran: 0 }, hiz = 1;
      if (!x) throw new Error("tuval yok"); c.setAttribute("aria-hidden", "true"); c.style.cssText = "position:absolute;inset:0;width:100%;height:100%;display:block";
      var olc = function () { var r = kap.getBoundingClientRect(), mp = (window.devicePixelRatio || 1); W = r.width; H = r.height; D = Math.min(mp, 2, Math.sqrt(2.2e6 / Math.max(1, W * H))); c.width = Math.round(W * D); c.height = Math.round(H * D); x.imageSmoothingQuality = "high"; };
      var kare = null, ciz = function (ms) { x.setTransform(D, 0, 0, D, 0, 0); x.globalAlpha = 1; kare(x, W, H, ms, D); };
      var adim = function (n) { if (dur) return; if (!t0) { t0 = n; say.son = n; } var f = n - say.son; say.son = n; say.n++; if (f > 34) say.uzun++; say.sure = n - t0; var ms = (n - t0) / hiz; say.oran = Math.min(1, ms / T.sure); ciz(Math.min(ms, T.sure)); if (say.n === 3 && o.basladi) o.basladi(); if (ms >= T.sure) { dur = true; if (o.bitti) o.bitti(say); return; } raf = requestAnimationFrame(adim); };
      olc(); x.fillStyle = o.zemin; x.fillRect(0, 0, c.width, c.height); kap.appendChild(c); window.addEventListener("resize", olc);
      var hazir = Promise.all(T.yukle).then(function (R) { if (dur) return; kare = T.kur(R); var oran = o.hazir ? o.hazir() : 1; if (oran === 0) { dur = true; return; } hiz = oran || 1; if (o.an != null) { ciz(o.an); return; } raf = requestAnimationFrame(adim); });
      hazir.catch(function () { if (!dur) { dur = true; if (o.bitti) o.bitti(say); } });
      return { durdur: function () { dur = true; cancelAnimationFrame(raf); window.removeEventListener("resize", olc); }, sure: T.sure, oran: function () { return say.oran; }, an: function (ms) { if (kare) ciz(ms); }, hazir: hazir };
    }
  };
})();
