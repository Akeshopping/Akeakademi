// Web: çözüm metni şıkkı harfle anlatır ("B'de …"). Alıştırmada ekrandaki harfler sorunun özgün harfleriyle aynı olmalı; yoksa çözüm başka şıkkı gösterir.
// Denemede çözüm yalnız inceleme ekranında (özgün harflerle) görünür; orada karıştırma sürer. Gerçek Chromium + gerçek index.html + sentetik arka uç.
// Çalıştırma: CHROME_YOLU=... node --import ./tests/yardim/izinli-onyukle.mjs tests/cozum-sik-harfi-web.mjs
import { sayfaAc, sonuc, t } from "./yardimci/sayfa.mjs";
const s = await sayfaAc({ kim: "premium", w: 390, h: 844 }), p = s.p;
/* çözümü harfle anlatan gerçek gömülü sorular (sayısal ve "I, II" şıklılar zaten karıştırılmıyordu) */
const HARF = String.raw`(?:^|[\s(“"])([A-E])(?:\s+(?:seçene|şıkk)|['’](?:d[ae]|t[ae]|n[ıiuü]n|y[ıi]|[ıi])\b)`;
const ids = await p.evaluate(h => BANK.filter(q => q.x && new RegExp(h).test(q.x) && !sabitSira(q) && !q.fix).slice(0, 12).map(q => q.id), HARF);
t("çözümü harfle anlatan sorular bulundu", ids.length >= 10, ids);
const ac = (mod, ek = {}) => p.evaluate(([mod, ids, ek]) => { RUN = null; UI.modal = null; const qs = ids.map(findQ); baslatRun({ kind: mod === "exam" ? "exam" : "practice", title: "T", mode: mod, qs, secs: [{ n: "T", from: 0, to: qs.length }], dur: mod === "exam" ? 30 : 0, canli: true, ...ek }); }, [mod, ids, ek]);
const harfler = () => p.evaluate(() => RUN.qs.map((q, i) => { moveTo(i); return [q.id, [...document.querySelectorAll(".run .opt")].map(e => e.querySelector(".bub").innerText.trim() + "ABCDE"[+e.dataset.o])]; }));
let kotu = [];
for (let k = 0; k < 3; k++) { await ac("study"); kotu.push(...(await harfler()).filter(([, h]) => h.some(x => x[0] !== x[1]))); }
t("alıştırma: ekrandaki A-E, çözümün anlattığı A-E ile aynı şık (3 × 12 soru)", !kotu.length, kotu.slice(0, 3));
const c = await p.evaluate(() => { RUN.cur = 0; const q = RUN.qs[0]; pickAnswer((q.a + 1) % 5); return q.a; });
await p.evaluate(() => commitAnswer()); await p.waitForFunction(() => RUN.rev[0] === true && document.querySelector(".expl .res"));
t("yanlış cevapta 'Doğru cevap' harfi özgün harf", (await p.evaluate(() => { moveTo(0); return document.querySelector(".expl .res").innerText; })).includes("Doğru cevap " + "ABCDE"[c]));
const benzer = await p.evaluate(() => { const ek = BANK.filter(q => !sabitSira(q) && !RUN.qs.includes(q)).slice(0, 5); benzerYerlestir(ek); return RUN.perm.slice(RUN.cur + 1, RUN.cur + 6); });
t("alıştırmaya eklenen benzer sorularda da harf sırası özgün", benzer.every(x => x.join("") === "01234"), benzer);
const perm = []; for (let k = 0; k < 3; k++) { await ac("exam"); perm.push(...await p.evaluate(() => RUN.perm.map(x => x.join("")))); }
t("denemede şık karıştırma sürüyor", perm.some(x => x !== "01234") && perm.every(x => [...x].sort().join("") === "01234"));
t("sayfa hatası yok", !s.hata.length, s.hata); await s.kapat(); sonuc();
