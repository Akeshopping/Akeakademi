/* Önizleme çubuğu: tema, palet, logo adayı ve açılışlar. Siteye ait değildir; yalnız Eşik 2.2 önizlemesinde bulunur. */
(function () {
  "use strict";
  var L = window.AKE_LOGOLAR, sec = "0", acik = innerWidth > 1100;
  var svg = function (k, y) { var v = L[k]; return '<svg viewBox="0 0 ' + v.w + " " + v.h + '" height="' + y + '" width="' + (v.w / v.h * y).toFixed(1) + '" fill="currentColor" aria-hidden="true" style="display:block"><path fill-rule="evenodd" d="' + v.d + '"/></svg>'; };
  var AD = { 1: ["tas-ve-isik", "Taş ve Işık"], 2: ["kemer", "Kemer"], 3: ["basamak", "Basamak"] };
  var eskiTile = window.__tile, eskiWM = window.__wm;
  window.__logoUygula = function (id, cls) {
    if (sec === "0") return eskiTile(id, cls); var k = AD[sec][0];
    return '<span class="logo-tile onz-lg' + (cls ? " " + cls : "") + '" aria-hidden="true">' + svg(k + "-simge", 34) + "</span>";
  };
  window.__wmUygula = function () { return sec === "1" ? '<b class="wm onz-wm">' + svg("tas-ve-isik", 24) + "<span>Akademi</span></b>" : eskiWM; };
  function ikon() { var l = document.querySelectorAll('link[rel="icon"]'); if (sec === "0") return; var v = L[AD[sec][0] + "-k"], s = 1024 * .76 / v.h; l.forEach(function (e) { e.href = "data:image/svg+xml," + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1024 1024"><rect width="1024" height="1024" rx="200" fill="#A23F28"/><path fill="#fff" fill-rule="evenodd" transform="translate(' + (1024 - v.w * s) / 2 + " " + (1024 - v.h * s) / 2 + ") scale(" + s + ')" d="' + v.d + '"/></svg>'); e.type = "image/svg+xml"; }); }
  function logo(n) { sec = n; window.AKE_LOGO_CIZIM = n === "0" ? null : L[AD[n][0] + "-simge"]; ikon(); render(); ciz(); }
  function oyna(t) { erisimSet("acilis", t); var h = ERISIM.hareket; if (h !== "on") erisimSet("hareket", "on"); window.__zorlaAcilis = true; atlIntro(true); ciz(); }
  var P = [["mercan", "Kiremit", "#A23F28"], ["zumrut", "Çini", "#1F6457"], ["lavanta", "Mor salkım", "#5F4C8A"], ["bakir", "Bakır", "#855012"]], T = [["light", "Açık"], ["dark", "Koyu"]], O = [["esik", "Eşik Kapısı"], ["iz", "Işık İzi"], ["yogunlas", "Ders Yörüngesi"], ["sayfa", "Sayfa Akışı"]];
  var S = [["bugun", "Ana sayfa"], ["studyo", "Soru çöz"], ["deneme", "Denemeler"], ["odak", "Odak Odası"], ["ogretmen", "AI öğretmen"], ["yanlislar", "Yanlışlar"], ["kartlar", "Kartlar"], ["plan", "Plan"], ["gelisim", "Gelişim"], ["lig", "Lig"], ["hesap", "Hesap"], ["premium", "Paketler"], ["ayarlar", "Ayarlar"], ["tanitim", "Tanıtım"]];
  var kap = document.createElement("aside"); kap.id = "onz"; kap.setAttribute("aria-label", "Önizleme ayarları");
  function dg(a, k, ad, on) { return '<button type="button" data-o="' + a + '" data-v="' + k + '" aria-pressed="' + !!on + '">' + ad + "</button>"; }
  function ciz() {
    kap.className = acik ? "acik" : "";
    kap.innerHTML = '<button type="button" class="onz-bas" data-o="ac" aria-expanded="' + acik + '">Önizleme' + (acik ? " ✕" : "") + "</button>" + (acik ? '<div class="onz-ic"><p>Örnek öğrenci ve örnek sorular. Gerçek hesap, gerçek AI yanıtı yok.</p>' +
      "<b>Ekran</b><select data-o=\"ekran\" aria-label=\"Ekran\">" + S.map(function (x) { return '<option value="' + x[0] + '"' + (location.hash === "#" + x[0] ? " selected" : "") + ">" + x[1] + "</option>"; }).join("") + "</select>" +
      "<b>Logo</b><div>" + dg("logo", "0", "Mevcut", sec === "0") + dg("logo", "1", "1 Taş ve Işık", sec === "1") + dg("logo", "2", "2 Kemer", sec === "2") + dg("logo", "3", "3 Basamak", sec === "3") + "</div>" +
      "<b>Tema</b><div>" + T.map(function (x) { return dg("tema", x[0], x[1], ERISIM.tema === x[0]); }).join("") + "</div>" +
      "<b>Palet</b><div>" + P.map(function (x) { return dg("pal", x[0], x[1], ERISIM.pal === x[0]); }).join("") + "</div>" +
      "<b>Açılış, oynat</b><div>" + O.map(function (x) { return dg("oyna", x[0], x[1]); }).join("") + "</div>" +
      "<b>Kapı</b><input type=\"range\" min=\"0\" max=\"40\" value=\"" + ((S_().daily[dayKey()] || { q: 0 }).q) + "\" data-o=\"kapi\" aria-label=\"Bugün çözülen soru\"><span class=\"onz-k\">Bugün çözülen: " + ((S_().daily[dayKey()] || { q: 0 }).q) + " / 40</span></div>" : "");
  }
  function S_() { return window.__durum(); }
  kap.addEventListener("click", function (e) { var b = e.target.closest("[data-o]"); if (!b) return; var o = b.getAttribute("data-o"), v = b.getAttribute("data-v"); if (o === "ac") { acik = !acik; ciz(); } else if (o === "logo") logo(v); else if (o === "tema" || o === "pal") { erisimSet(o, v); render(); ciz(); } else if (o === "oyna") oyna(v); });
  kap.addEventListener("input", function (e) { var o = e.target.getAttribute("data-o"); if (o === "ekran") { location.hash = "#" + e.target.value; if (innerWidth < 700) { acik = false; ciz(); } } if (o === "kapi") { var d = S_().daily, k = dayKey(); d[k] = d[k] || { q: 0, c: 0 }; d[k].q = +e.target.value; d[k].c = Math.round(d[k].q * .7); kap.querySelector(".onz-k").textContent = "Bugün çözülen: " + d[k].q + " / 40"; if (location.hash === "#bugun" || !location.hash) render(); } });
  addEventListener("hashchange", function () { if (acik) ciz(); });
  var st = document.createElement("style"); st.textContent = '#onz{position:fixed;z-index:9000;right:16px;bottom:16px;font:500 13px/1.35 "AKE Arayüz",system-ui,sans-serif;color:var(--ink)}#onz *{font:inherit;color:inherit;box-sizing:border-box}#onz .onz-bas{display:block;margin-left:auto;min-height:36px;padding:0 12px;border:1px solid var(--line-strong);border-radius:6px;background:var(--card);font-weight:650;cursor:pointer}#onz .onz-ic{width:270px;max-height:min(76vh,620px);overflow:auto;margin-bottom:8px;padding:14px;border:1px solid var(--line-strong);border-radius:8px;background:var(--card);box-shadow:0 18px 40px -18px rgba(0,0,0,.5)}#onz.acik{display:flex;flex-direction:column-reverse}#onz p{margin:0 0 8px;color:var(--ink2)}#onz b{display:block;margin:10px 0 5px;font-weight:650}#onz .onz-ic div{display:flex;flex-wrap:wrap;gap:4px}#onz .onz-ic button{min-height:32px;padding:0 9px;border:1px solid var(--line);border-radius:4px;background:none;cursor:pointer}#onz .onz-ic button[aria-pressed=true]{background:var(--ink);border-color:var(--ink);color:var(--on-ink)}#onz select,#onz input{width:100%;min-height:34px;accent-color:var(--coral);background:none;border:1px solid var(--line);border-radius:4px;padding:0 6px}#onz input{border:0;padding:0}#onz option{color:#111}.logo-tile.onz-lg{width:auto;height:auto;display:inline-flex;color:var(--coral)}.wm.onz-wm{display:inline-flex;align-items:center;gap:9px}.wm.onz-wm span{font-weight:500;font-size:20px;line-height:1}.logo-tile:has(+.onz-wm){display:none}@media(max-width:899px){#onz{bottom:calc(76px + env(safe-area-inset-bottom,0px));right:10px}.wm.onz-wm span{display:none}}@media print{#onz{display:none}}';
  document.head.appendChild(st); document.body.appendChild(kap); ciz();
})();
