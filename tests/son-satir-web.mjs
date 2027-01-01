// Telefonda sabit alt menü son satırı kapatmaz: sonuna kaydırınca son satır menünün üstünde kalır, klavye ya da ekran okuyucuyla odaklanan denetim menünün altında gizlenmez. Gerçek Chromium, sentetik hesap.
import { sayfaAc, sonuc, t } from "./yardimci/sayfa.mjs";
const YOL = ["bugun", "studyo", "banka", "paragraf", "deneme", "yanlislar", "plan", "gelisim", "hesap", "ayarlar", "premium", "sss"]; let kapat;
for (const [w, h, f] of [[320, 568, "xl"], [320, 568, ""], [390, 844, "xl"]]) {
  const s = await sayfaAc({ kim: "premium", w, h, dokun: true }), { p } = s, yakin = [], gizli = []; kapat = s.kapat;
  for (const y of YOL) {
    await p.evaluate(([y, f]) => { f ? document.documentElement.setAttribute("data-fs", f) : document.documentElement.removeAttribute("data-fs"); location.hash = "#" + y; render(); }, [y, f]); await p.waitForTimeout(150);
    const o = await p.evaluate(async () => {
      document.querySelectorAll("#main details").forEach(d => d.open = true); scrollTo({ top: 1e7, behavior: "instant" }); await new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r)));
      const B = document.querySelector(".tabbar").getBoundingClientRect(), gor = e => e.getClientRects().length && getComputedStyle(e).visibility !== "hidden" && getComputedStyle(e).position !== "fixed"; let alt = -1e9;
      for (const e of document.querySelectorAll("#main *")) if ((!e.children.length || e.matches("a,button,input,select,textarea")) && gor(e)) alt = Math.max(alt, e.getBoundingClientRect().bottom);
      const gizli = []; scrollTo({ top: 0, behavior: "instant" });
      for (const e of document.querySelectorAll("#main :is(a[href],button,input,select,summary)")) { if (e.disabled || !gor(e)) continue; e.focus(); const r = e.getBoundingClientRect(); if (r.height < innerHeight / 2 && r.bottom > B.top + 1) gizli.push([e.textContent.trim().slice(0, 30), Math.round(r.bottom - B.top)]); }
      return { bosluk: Math.round(B.top - alt), menu: Math.round(B.height), gizli };
    });
    if (o.menu < 48 || o.bosluk < 8) yakin.push([y, o.bosluk, o.menu]); if (o.gizli.length) gizli.push([y, o.gizli.slice(0, 2)]);
  }
  const ad = `${w} px${f ? ', "Çok büyük" yazı' : ""}`; t(`${ad}: ${YOL.length} ekranda son satır alt menünün üstünde`, !yakin.length, yakin); t(`${ad}: odaklanan denetim alt menünün altında kalmaz`, !gizli.length, gizli); t(`${ad}: sayfa hatası yok`, !s.hata.length, s.hata); await s.c.close();
}
await kapat(); sonuc();
