/* DONMUŞ KOPYA · f390054b (8 Aralık 2026, canlıdaki sürüm) index.html'inden AYNEN alınan hesap eşitleme ve yanlış defteri kodu. Değiştirilmez.
   Amaç: yeni sürüm yayınlandığında açık kalmış eski sekmelerin davranışını gerçek kodla sınamak (tests/eski-sekme.test.mjs). */
const AREA = { profile: ["profile"], stats: ["ans", "topic", "daily", "para", "badges", "tr", "td"], exams: ["exams"], mistakes: ["mistakes"], cards: ["cards", "myCards"], plan: ["plan"], ai: ["aiQs"], reports: ["reports"] };
const TEKRAR_GUN = [1, 3, 7], TEKRAR_HEDEF = 3;
const gunSonra = n => { const d = new Date(); d.setDate(d.getDate() + n); return dayKey(d); };
const tekrarGunu = m => m.dk || dayKey(new Date(m.ts || Date.now()));
const tekrarVakti = m => !m.learned && tekrarGunu(m) <= dayKey();
function snap(q) { const o = { id: q.id, s: q.s, t: q.t, d: q.d, q: q.q, o: q.o, a: q.a, x: q.x }; if (q.p) o.p = q.p; if (q.fig) o.fig = q.fig; if (q.gen) o.gen = q.gen; if (q.fix) o.fix = 1; if (q.src) o.src = q.src; return o; }
function touch(...areas) { if (areas.includes("stats") || areas.includes("exams")) rozetSoon(); const now = Date.now(); areas.forEach(a => { dirty.add(a); S.upd[a] = now; }); clearTimeout(saveTimer); saveTimer = setTimeout(flush, 6000); memSoon(); }
const DOC_LIMIT = 230000, BYTES = s => { try { return new TextEncoder().encode(s).length; } catch (e) { return s.length * 2; } };
function pack(a) {
  const mk = () => { const o = { _u: S.upd[a] || Date.now() }; AREA[a].forEach(k => o[k] = S[k]); return o; };
  let o = mk(), guard = 0;
  while (BYTES(JSON.stringify(o)) > DOC_LIMIT && guard++ < 400) {
    if (a === "exams") { const e = S.exams.find(x => x.qs); if (e) delete e.qs; else S.exams.shift(); }
    else if (a === "mistakes") { const ms = Object.entries(S.mistakes).sort((x, y) => (x[1].learned ? 0 : 1) - (y[1].learned ? 0 : 1) || x[1].ts - y[1].ts); if (!ms.length) break; ms.slice(0, 10).forEach(([k]) => delete S.mistakes[k]); }
    else if (a === "ai") { if (!S.aiQs.length) break; S.aiQs.splice(0, 10); }
    else if (a === "stats") { const ks = Object.keys(S.daily).sort(); if (ks.length > 60) ks.slice(0, 30).forEach(k => delete S.daily[k]); else break; }
    else break;
    o = mk();
  }
  if (guard) saveLocal();
  return BYTES(JSON.stringify(o)) > DOC_LIMIT ? null : o;
}
async function flush() {
  saveLocal();
  if (!cloud.col || cloud.writable === false) { dirty.clear(); return; }
  if (cloud.busy) { clearTimeout(saveTimer); saveTimer = setTimeout(flush, 1500); return; }
  cloud.busy = true;
  const list = [...dirty]; dirty.clear();
  try {
    for (const a of list) {
      const o = pack(a); if (!o) continue;
      try { if (a === "stats" && cloud.col.web) await statsSenkron(); else await cloud.col.doc(a).set(o); cloud.writable = true; }
      catch (e) { if (cloud.writable && e && e.code === "invalid_argument") continue; throw e; }
    }
    cloud.state = "cloud";
  } catch (e) {
    const code = e && e.code;
    if (code === "invalid_argument" || code === "quota_exceeded" || code === "revoked" || code === "not_granted") { cloud.writable = false; cloud.state = "local"; }
    else { list.forEach(a => dirty.add(a)); cloud.state = "retry"; clearTimeout(saveTimer); saveTimer = setTimeout(flush, 8000); }
  }
  cloud.busy = false; paintSave();
}
function addMistake(q, chosen) {
  const m = S.mistakes[q.id];
  S.mistakes[q.id] = { q: snap(q), n: (m ? m.n : 0) + 1, ts: Date.now(), ok: 0, learned: false, last: chosen == null ? -1 : chosen, dk: gunSonra(TEKRAR_GUN[0]) };
  touch("mistakes");
}
function tekrarDogru(m) {
  if (!tekrarVakti(m)) return false;
  m.ok = Math.min(TEKRAR_HEDEF, (m.ok || 0) + 1);
  if (m.ok >= TEKRAR_HEDEF) m.learned = true;
  else m.dk = gunSonra(TEKRAR_GUN[m.ok] || 7);
  return true;
}
const webCol = () => ({
  web: true,
  async get() {
    const { r, j } = await hesapIstek("veri");
    if (r.status === 401) throw { code: "not_granted" };
    if (!r.ok) throw { code: "network" };
    return { docs: Object.entries(j.alanlar || {}).map(([id, v]) => ({ id, exists: true, data: () => v })) };
  },
  doc(a) {
    return { async set(o) {
      const r = await fetch("/api/hesap/veri/" + a, { method: "PUT", credentials: "same-origin", headers: { "content-type": "application/json" }, body: JSON.stringify(o) });
      if (r.status === 401) { HESAP.user = null; throw { code: "not_granted" }; }
      if (r.status === 413) throw { code: "invalid_argument" };
      if (r.status === 409) { setTimeout(() => { if (HESAP.user) hesapEsitle(); }, 1500); return; }
      if (!r.ok) throw { code: "network" };
    } };
  }
});
async function hesapEsitle() {
  if (IN_CLAUDE || !HESAP.user) return;
  const sahipTamam = yerelSahipUyumu(); SAHIP_KONTROL = false; /* artık bellekteki veri bu hesabın (ya da kilit görünümü açık) */
  if (!sahipTamam) { render(); return; }
  cloud.col = webCol(); cloud.writable = null; cloud.state = "loading"; paintSave();
  try {
    const snap = await cloud.col.get(), remote = {};
    snap.docs.forEach(d => { if (d.exists) remote[d.id] = d.data(); });
    let changed = false;
    await statsSenkron();
    for (const a of Object.keys(AREA)) {
      if (a === "stats") continue;
      const r = remote[a], ru = (r && r._u) || 0, lu = S.upd[a] || 0;
      if (r && ru > lu) { AREA[a].forEach(k => { if (r[k] !== undefined) S[k] = clone(r[k]); }); S.upd[a] = ru; changed = true; }
      else if (lu > ru) dirty.add(a);
    }
    if (changed) { normalize(); saveLocal(); }
    cloud.state = "cloud";
    if (dirty.size) await flush();
  } catch (e) { cloud.state = "local"; cloud.col = null; }
  render(); wqPlanla(600);   /* bekleyen web cevapları (çevrimdışıyken biriken) hesap doğrulanınca gider */
}
function trimState() {
  if (S.exams.length > 60) S.exams = S.exams.slice(-60);
  S.exams.forEach((e, i) => { if (i < S.exams.length - 3) delete e.qs; });
  const ms = Object.entries(S.mistakes);
  if (ms.length > 250) { ms.sort((a, b) => (a[1].learned ? 0 : 1) - (b[1].learned ? 0 : 1) || a[1].ts - b[1].ts); ms.slice(0, ms.length - 250).forEach(([k]) => delete S.mistakes[k]); }
  if (S.aiQs.length > 300) S.aiQs = S.aiQs.slice(-300);
  const days = Object.keys(S.daily).sort(); if (days.length > 400) days.slice(0, days.length - 400).forEach(k => delete S.daily[k]);
  if (S.para.times.length > 60) S.para.times = S.para.times.slice(-60);
}
