/* Önizleme çubuğu: tema, palet, logo adayı ve açılışlar. Siteye ait değildir; yalnız Eşik 2.2 önizlemesinde bulunur. */
(function () {
  "use strict";
  var sec = window.__logoNo, acik = innerWidth > 1100;
  function logo(n) { try { sessionStorage.setItem("onz.logo", n); } catch (e) { return; } location.reload(); }
  function oyna(t) { erisimSet("acilis", t); var h = ERISIM.hareket; if (h !== "on") erisimSet("hareket", "on"); window.__zorlaAcilis = true; atlIntro(true); ciz(); }
  var P = [["mercan", "Baskı Kırmızısı"], ["lavanta", "Çini Mavisi"], ["zumrut", "Sedir Yeşili"], ["bakir", "Safran"]], T = [["light", "Açık"], ["dark", "Koyu"]], O = [["esik", "Eşik Kapısı"], ["iz", "Işık İzi"], ["yogunlas", "Ders Yörüngesi"], ["sayfa", "Sayfa Akışı"]];
  var S = [["bugun", "Ana sayfa"], ["studyo", "Soru çöz"], ["deneme", "Denemeler"], ["odak", "Odak Odası"], ["ogretmen", "AI öğretmen"], ["yanlislar", "Yanlışlar"], ["kartlar", "Kartlar"], ["plan", "Plan"], ["gelisim", "Gelişim"], ["lig", "Lig"], ["hesap", "Hesap"], ["premium", "Paketler"], ["ayarlar", "Ayarlar"], ["tanitim", "Tanıtım"]];
  var kap = document.createElement("aside"); kap.id = "onz"; kap.setAttribute("aria-label", "Önizleme ayarları");
  function dg(a, k, ad, on) { return '<button type="button" data-o="' + a + '" data-v="' + k + '" aria-pressed="' + !!on + '">' + ad + "</button>"; }
  function ciz() {
    kap.className = acik ? "acik" : "";
    kap.innerHTML = '<button type="button" class="onz-bas" data-o="ac" aria-expanded="' + acik + '">Önizleme' + (acik ? " ✕" : "") + "</button>" + (acik ? '<div class="onz-ic"><p>Örnek öğrenci ve örnek sorular. Gerçek hesap, gerçek AI yanıtı yok.</p>' +
      "<b>Ekran</b><select data-o=\"ekran\" aria-label=\"Ekran\">" + S.map(function (x) { return '<option value="' + x[0] + '"' + (location.hash === "#" + x[0] ? " selected" : "") + ">" + x[1] + "</option>"; }).join("") + "</select>" +
      "<b>Logo</b><div>" + dg("logo", "6", "Taş ve Işık", sec === 6) + dg("logo", "5", "Şu anki site", sec === 5) + "</div>" +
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
