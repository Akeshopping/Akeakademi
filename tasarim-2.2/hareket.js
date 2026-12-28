/* Eşik 2.2 · hareket önizlemeleri. Kütüphane yok; tek <canvas>, requestAnimationFrame. Her çağrı {oyna, atla, dur} döndürür.
   "Hareketi azalt" açıksa hiçbir şey oynamaz, son kare gösterilir. */
const YUM = (a, b, t) => { t = Math.max(0, Math.min(1, (t - a) / (b - a))); return t * t * t * (t * (6 * t - 15) + 10); };
const SONUM = (a, b, t) => { t = Math.max(0, Math.min(1, (t - a) / (b - a))); return 1 - Math.pow(1 - t, 3.1); };   /* ağır kapı: hızlı başlar, yavaş durur */
const AZ = () => matchMedia("(prefers-reduced-motion: reduce)").matches;
function surucu(cv, sure, ciz) {
  const g = cv.getContext("2d"), W = cv.width, H = cv.height; let id = 0, t0 = 0, dur = false;
  const kare = s => { if (dur) return; if (!t0) t0 = s; const t = Math.min(1, (s - t0) / sure); g.setTransform(1, 0, 0, 1, 0, 0); ciz(g, W, H, t); if (t < 1) id = requestAnimationFrame(kare); };
  const son = () => { cancelAnimationFrame(id); g.setTransform(1, 0, 0, 1, 0, 0); ciz(g, W, H, 1); };
  return { oyna() { cancelAnimationFrame(id); t0 = 0; if (AZ()) return son(); id = requestAnimationFrame(kare); }, atla: son, dur() { dur = true; cancelAnimationFrame(id); }, ciz: t => { g.setTransform(1, 0, 0, 1, 0, 0); ciz(g, W, H, t); } };
}
function logoCiz(g, yollar, x, y, olcek, renk, a) { g.save(); g.globalAlpha = a; g.translate(x, y); g.scale(olcek, olcek); for (const [d, c] of yollar) { g.fillStyle = c || renk; g.fill(new Path2D(d)); } g.restore(); }

/* 1 · Eşik Kapısı (gerçekçi): hazır kareler. sayfa = kareleri sutun × satir dizilmiş tek görsel. */
function acilisGorsel(cv, url, o) {
  const im = new Image(); let hazir = false, bekleyen = null;
  const s = surucu(cv, o.sure, (g, W, H, t) => {
    g.fillStyle = o.zemin; g.fillRect(0, 0, W, H); if (!hazir) return;
    const p = Math.min(1, t / .8), f = p * (o.kare - 1), i = Math.floor(f), k = f - i, kw = im.width / o.sutun, kh = im.height / o.satir;
    const b = n => g.drawImage(im, (n % o.sutun) * kw + .5, Math.floor(n / o.sutun) * kh + .5, kw - 1, kh - 1, 0, 0, W, H);
    b(i); if (k > .01 && i + 1 < o.kare) { g.globalAlpha = k; b(i + 1); g.globalAlpha = 1; }
    const a = YUM(.74, .9, t); if (a > 0) { g.globalAlpha = a; g.fillStyle = o.zemin; g.fillRect(0, 0, W, H); g.globalAlpha = 1; }
    const l = YUM(.84, 1, t), b2 = W * .3 / o.logoG; if (l > 0) logoCiz(g, o.logo, W / 2 - W * .15, H / 2 - o.logoY * b2 / 2, b2, o.murekkep, l);
  });
  im.onload = () => { hazir = true; s.ciz(0); if (bekleyen) bekleyen(); }; im.src = url;
  return { ...s, oyna() { if (hazir) s.oyna(); else bekleyen = s.oyna; } };
}

/* 2 · Eşik Kapısı (düz çizim): görsel dosyası yok. Kapıdan gelen ışık, sonunda yazı logosunun altındaki işaret kalemi çizgisine dönüşür. */
function acilisCizim(cv, o) {
  return surucu(cv, 3400, (g, W, H, t) => {
    const ac = (.02 * YUM(.05, .1, t) + .98 * SONUM(.09, .56, t)) * 1.62, il = YUM(.26, .72, t), cz = 4 - 3.92 * il, f = H * .62, hor = H * .5;
    const P = (x, y, z) => [W / 2 + f * (x - .02 * il) / (z + cz), hor - f * (y - 1.12) / (z + cz)];
    const yol = (r, ...p) => { g.fillStyle = r; g.beginPath(); p.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.closePath(); g.fill(); };
    g.fillStyle = o.zemin; g.fillRect(0, 0, W, H);
    const k = .46, h = 2.1, ux = -k + 2 * k * Math.cos(ac), uz = 2 * k * Math.sin(ac);
    const yak = Math.min(2.6, cz * .82), eg = .62;
    if (ac > .02) yol(o.isik, P(Math.max(-k, ux), 0, 0), P(k, 0, 0), P(k + eg * yak, 0, -yak), P(Math.max(-k, ux) + eg * yak * .55, 0, -yak));
    yol(o.isik, P(-k, 0, 0), P(k, 0, 0), P(k, h, 0), P(-k, h, 0));
    yol(o.murekkep, P(-k, 0, 0), P(ux, 0, uz), P(ux, h, uz), P(-k, h, 0));
    const [kx, ky] = P(-k + (ux + k) * .88, 1.02, uz * .88), r = f * .022 / (uz * .88 + cz); g.fillStyle = o.zemin; g.beginPath(); g.arc(kx, ky, r, 0, 7); g.fill();
    g.strokeStyle = o.murekkep; g.lineWidth = Math.max(3, f * .02 / cz); g.lineJoin = "miter"; g.beginPath(); [[-9, 0], [-k, 0], [-k, h], [k, h], [k, 0], [9, 0]].forEach(([x, y], i) => { const q = P(x, y, 0); i ? g.lineTo(...q) : g.moveTo(...q); }); g.stroke();
    const d = YUM(.7, .9, t); if (d > 0) {   /* ışık tuvali kaplar, sonra kalem çizgisine toplanır */
      const lw = W * .52, lh = lw / 2.68, x = W / 2 - lw / 2, y = H / 2 - lh / 2, ay = y + lh * .5, m = (a, b) => a + (b - a) * YUM(.78, .97, t);
      g.fillStyle = o.zemin; g.fillRect(0, 0, W, H); g.fillStyle = o.isik; g.globalAlpha = 1; g.fillRect(m(0, x - lw * .05), m(0, ay), m(W, lw * 1.1), m(H, lh * .62));
      if (d < 1) { g.globalAlpha = 1 - d; g.fillStyle = o.isik; g.fillRect(0, 0, W, H); g.globalAlpha = 1; }
      logoCiz(g, o.logo, x, y, lw / 268, o.murekkep, YUM(.88, 1, t));
    }
  });
}

/* 3 · Dersler: çöz → tekrar et → geliş. Dönen ders adlarının yerine 120 soruluk bir deneme.
   Her kare bir sorudur. Boş kalanlar ayrılır, üzerinde çalışılır, sonra hepsi haftalara dizilip yükselir. */
function dersler(cv, o) {
  const N = 120, ST = 12, yanlis = new Set([4, 11, 17, 23, 30, 38, 41, 52, 55, 63, 70, 74, 82, 87, 93, 99, 104, 111]), Y = [...yanlis], HAF = [6, 7, 9, 10, 11, 13, 14, 15, 17, 18];
  const hedef = []; let s = 0; HAF.forEach((n, i) => { for (let j = 0; j < n; j++) hedef[s++] = [i, j]; });
  const sira = [...Array(N).keys()].sort((a, b) => yanlis.has(a) - yanlis.has(b));   /* ayrılan sorular üstte çizilir */
  const adim = [[0, .3, o.soz[0]], [.3, .62, o.soz[1]], [.62, 1.01, o.soz[2]]];
  return surucu(cv, 6800, (g, W, H, t) => {
    g.fillStyle = o.zemin; g.fillRect(0, 0, W, H);
    const pay = W * .1, ic = W - 2 * pay, hz = ic / ST, b = hz * .7, gy = H * .1;
    const kol = ic / 10, kb = Math.min(kol * .7, H * .62 / 18 * .86), ky = H * .8;
    for (const i of sira) {
      const x0 = pay + (i % ST) * hz + (hz - b) / 2, y0 = gy + Math.floor(i / ST) * hz, y = yanlis.has(i), yi = Y.indexOf(i);
      const dol = YUM(.02 + i / N * .2, .05 + i / N * .2, t);
      const ay = YUM(.3 + (yi < 0 ? 0 : yi * .003), .42 + (yi < 0 ? 0 : yi * .003), t);
      const bx = b * 1.55, x1 = W / 2 + ((yi % 6) - 2.5) * bx * 1.35 - bx / 2, y1 = H * .44 + (Math.floor(yi / 6) - 1) * bx * 1.35 - bx / 2;
      const coz = y ? YUM(.45 + yi * .007, .48 + yi * .007, t) : 0;
      const [hi, hj] = hedef[i], gd = YUM(.62 + hi * .012 + hj * .002, .78 + hi * .012 + hj * .002, t);
      const x2 = pay + hi * kol + (kol - kb) / 2, y2 = ky - (hj + 1) * kb * 1.14;
      let x = x0, yy = y0, boy = b; if (y) { x += (x1 - x0) * ay; yy += (y1 - y0) * ay; boy += (bx - b) * ay; }
      x += (x2 - x) * gd; yy += (y2 - yy) * gd; boy += (kb - boy) * gd;
      const sol = 1 - .9 * (y ? 0 : ay) * (1 - gd);
      g.globalAlpha = sol; const kalin = Math.max(1.5, boy * .07), dolu = y ? coz : dol;
      g.strokeStyle = y && ay > .5 && gd < .5 ? o.murekkep : o.cizgi; g.lineWidth = kalin; g.strokeRect(x + kalin / 2, yy + kalin / 2, boy - kalin, boy - kalin);
      if (dolu > 0) { g.fillStyle = y ? o.vurgu : o.murekkep; g.fillRect(x, yy, boy * dolu, boy); }
      g.globalAlpha = 1;
    }
    const cz = YUM(.7, .8, t); if (cz) { g.fillStyle = o.murekkep; g.fillRect(pay, ky + kb * .3, ic * cz, Math.max(2, W * .004)); }
    for (const [a, z, m] of adim) { const al = Math.min(a ? YUM(a, a + .04, t) : 1, z > 1 ? 1 : 1 - YUM(z - .03, z + .01, t)); if (al > 0) { g.globalAlpha = al; g.fillStyle = o.murekkep; g.font = `600 ${W * .05}px ${o.yazi}`; g.fillText(m, pay, H * .93); g.globalAlpha = 1; } }
  });
}
