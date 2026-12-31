// AI öğretmen: ekran klavyesi açılınca (pencere kısalınca) yazma alanı odağını, metnini ve görünürlüğünü korur; alt gezinme üstüne binmez.
import { sayfaAc, sonuc, t } from "./yardimci/sayfa.mjs";
for (const [w, h, k] of [[390, 844, 500], [320, 640, 330], [844, 390, 190], [820, 1180, 760]]) {
  const s = await sayfaAc({ w, h, yol: "#ogretmen", kim: "premium", dokun: true }), p = s.p; await p.locator("#chatIn").click(); await p.setViewportSize({ width: w, height: k }); await p.waitForTimeout(400); await p.keyboard.type("Türev nedir", { delay: 20 }); await p.waitForTimeout(900);
  const o = await p.evaluate(() => { const e = document.activeElement, r = e.getBoundingClientRect(), m = document.elementFromPoint(r.left + r.width / 2, r.bottom - 6); return { id: e.id, v: e.value, ust: Math.round(r.top), alt: Math.round(r.bottom), h: innerHeight, acikta: m === e }; });
  t(`${w}×${h}, klavye açık (${k}): odak, metin ve görünürlük korunur`, o.id === "chatIn" && o.v === "Türev nedir" && o.ust >= 0 && o.alt <= o.h && o.acikta, o); t(`${w}×${h}: sayfa hatası yok`, !s.hata.length, s.hata); await s.c.close(); }
sonuc();
