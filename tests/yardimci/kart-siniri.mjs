// Kart sınırı ölçümü: simge, ok (::before/::after), yazı, çerçeve ve seçili işareti (outline) kendi kartının ya da satırının dışına taşıyor mu?
// Sayfa genişliği taşmasa da parçalar kartından taşabilir; bu yüzden her parça en yakın sınırına göre piksel piksel ölçülür.
// Sözde öğeler sayfadan okunamaz; gerçek çizim dörtgenleri Chromium'un DOM.getContentQuads komutundan gelir (dönüş ve ölçek dahil).
export const SINIR = ".card,.satir,details.more,.pal-kart,.ake-acilis-kart,.btn,.opt,.ders,.tile,.pill,.seg button,.sec-liste button,.rota-odak,.qcard,.qnav,.runbar,.sheet,.srow,.li,.banner,.sectbl td,.sectbl th,.atl-card,.atl-b,.atl-end .atl-w,.in,.navb a,.tabbar a,dialog,.modal";
const PAY = 0.75, SOZDE = 1.25;   // piksel yuvarlama payı; sözde öğede 1 px ince çerçeve halkası serbest
export async function kartSiniri(p, kok = "body") {
  const cdp = await p.context().newCDPSession(p);
  try {
    /* 1) yazı, simge ve çerçeve: sayfanın içinde */
    const ic = await p.evaluate(({ SINIR, PAY, kok }) => {
      const sonuc = [], ad = e => (e.tagName.toLowerCase() + (e.className && typeof e.className === "string" ? "." + e.className.trim().split(/\s+/).join(".") : "")).slice(0, 60), yz = e => (e.textContent || "").trim().replace(/\s+/g, " ").slice(0, 32);
      const kirpan = (e, k) => { for (let x = e.parentElement; x && x !== k.parentElement; x = x.parentElement) { const s = getComputedStyle(x); if (/auto|scroll/.test(s.overflowX)) return x; } return null; };
      const gorunur = e => { if (e.checkVisibility && !e.checkVisibility()) return false; const s = getComputedStyle(e); return s.visibility !== "hidden" && s.display !== "none" && +s.opacity > .05 && !e.closest(".sr,[hidden]") && !/rect\(0|inset\(50%/.test(s.clip + s.clipPath); };
      const bak = (e, r, tur, pay = PAY) => {
        if (r.width < .5 || r.height < .5) return;
        const ust = x => { let k = x && x.closest(SINIR); while (k && getComputedStyle(k).display === "contents") k = k.parentElement && k.parentElement.closest(SINIR); return k; };
        let k = tur === "çerçeve" ? ust(e.parentElement) : ust(e), ilk = true;
        while (k) { const b = k.getBoundingClientRect(), kay = kirpan(e, k), sol = b.left - r.left, sag = r.right - b.right;
          if (!kay && (sol > pay || sag > pay)) { sonuc.push({ tur, oge: ad(e), yazi: yz(e), kart: ad(k), sol: +sol.toFixed(1), sag: +sag.toFixed(1) }); return; }
          if (!kay && ilk && tur !== "çerçeve" && Math.max(b.top - r.top, r.bottom - b.bottom) > Math.max(2, r.height * .2) && getComputedStyle(k).display !== "inline") { sonuc.push({ tur: tur + " (dikey)", oge: ad(e), yazi: yz(e), kart: ad(k), ust: +(b.top - r.top).toFixed(1), alt: +(r.bottom - b.bottom).toFixed(1) }); return; }
          ilk = false; k = ust(k.parentElement); } };
      const K = document.querySelector(kok); if (!K) return [];
      for (const e of K.querySelectorAll("*")) { if (!e.getClientRects().length || !gorunur(e) || e.closest("svg") && e.tagName !== "svg" || e.closest(".kapi-kap,.pal-orn i,.odak-sahne")) continue;
        const s = getComputedStyle(e);
        if (/^(svg|img|canvas|input|select|textarea|button)$/.test(e.tagName.toLowerCase())) bak(e, e.getBoundingClientRect(), "öğe");
        const o = s.outlineStyle !== "none" ? parseFloat(s.outlineWidth) + parseFloat(s.outlineOffset) : 0;
        if (o > 0 && e !== document.activeElement) { const r = e.getBoundingClientRect(); bak(e, new DOMRect(r.left - o, r.top - o, r.width + 2 * o, r.height + 2 * o), "çerçeve"); }
        for (const n of e.childNodes) if (n.nodeType === 3 && n.data.trim()) { const g = document.createRange(); g.selectNodeContents(n); const kes = s.overflowX !== "visible" && s.textOverflow === "ellipsis"; for (const r of g.getClientRects()) if (!kes) bak(e, r, "yazı"); }
        if (s.overflowX === "hidden" && s.textOverflow !== "ellipsis" && e.scrollWidth > e.clientWidth + 1 && e.matches(".btn,button,td,th,.pill,h1,h2,h3,p,span,small,strong,b")) sonuc.push({ tur: "kesik yazı", oge: ad(e), yazi: yz(e), kart: "", sag: e.scrollWidth - e.clientWidth }); }
      for (const e of K.querySelectorAll(".tbl-wrap")) { const t = e.scrollWidth - e.clientWidth; if (t > 1) sonuc.push({ tur: "yana kayan tablo", oge: ad(e), yazi: yz(e), kart: ad(e.parentElement), sag: t }); }
      return sonuc; }, { SINIR, PAY, kok });
    /* 2) sözde öğeler (oklar) */
    const { root } = await cdp.send("DOM.getDocument", { depth: -1 }), is = [];
    (function gez(n, atalar) { const a = n.nodeType === 1 ? [...atalar, n] : atalar; for (const s of n.pseudoElements || []) if (/^(before|after)$/.test(s.pseudoType)) is.push({ s, a }); for (const c of n.children || []) gez(c, a); })(root, []);
    const sinirlar = new Set((await cdp.send("DOM.querySelectorAll", { nodeId: root.nodeId, selector: SINIR })).nodeIds), kutu = new Map();
    const dort = async id => { if (kutu.has(id)) return kutu.get(id); let r = null; try { const q = (await cdp.send("DOM.getContentQuads", { nodeId: id })).quads[0]; if (q) { const x = [q[0], q[2], q[4], q[6]], y = [q[1], q[3], q[5], q[7]]; r = { l: Math.min(...x), r: Math.max(...x), t: Math.min(...y), b: Math.max(...y) }; } } catch (e) { } kutu.set(id, r); return r; };
    for (const { s, a } of is) { const k = [...a].reverse().find(n => sinirlar.has(n.nodeId)); if (!k) continue; let q; try { const g = (await cdp.send("DOM.getContentQuads", { backendNodeId: s.backendNodeId })).quads[0]; if (!g) continue; q = { l: Math.min(g[0], g[2], g[4], g[6]), r: Math.max(g[0], g[2], g[4], g[6]), t: Math.min(g[1], g[3], g[5], g[7]), b: Math.max(g[1], g[3], g[5], g[7]) }; } catch (e) { continue; }
      if (q.r - q.l < 1 || q.b - q.t < 1) continue;
      const at = k.attributes || [], sn = at[at.indexOf("class") + 1] || ""; for (const n of [...a].reverse().filter(n => sinirlar.has(n.nodeId))) { const b = await dort(n.nodeId); if (!b) continue; const sol = b.l - q.l, sag = q.r - b.r; if (sol > SOZDE || sag > SOZDE) { ic.push({ tur: "::" + s.pseudoType, oge: k.localName + "." + sn, yazi: "", kart: n.localName, sol: +sol.toFixed(1), sag: +sag.toFixed(1), boy: +(q.r - q.l).toFixed(1) }); break; } } }
    return ic;
  } finally { await cdp.detach().catch(() => { }); }
}
