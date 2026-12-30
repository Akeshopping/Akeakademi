/* DONMUŞ KOPYA · #144 (5c2ea6ea) index.html'inden AYNEN alınan, okuduğu sürümü (_b) bildirerek yazan istemci kodu. Uygulama da aynı kuralla yazar; site bu kurala Avlu ile geçer. */
const YANLIS_OLAY = 40;
/* ALAN-SENKRON-BASLA (tests/web-alan-senkron.test.mjs bu bloğu index.html'den çıkarıp gerçek sunucu koduyla çalıştırır)
   Yanlış defteri, denemeler, profil, plan, kartlar, AI soruları ve bildirimler hem siteden hem uygulamadan/sunucudan yazılır. Eskiden site belgenin TAMAMINI kendi kopyasıyla ezerdi: açık kalmış bir
   sekme, bu arada telefonda eklenen yanlışı ya da denemeyi silebilirdi. Artık yazma KOŞULLUDUR (_b = son görülen sürüm); araya başka yazma girdiyse belge yeniden
   okunur ve üç yönlü birleştirilir: taban (son eşitlenen hâl) · bu cihaz · hesap. Yalnız bir tarafın değiştirdiği kayıt o taraftan, iki tarafın değiştirdiği kayıt kurala göre alınır.
   S.sv[alan] = son eşitlenen sunucu sürümü, S.tb[alan] = taban (yanlış defteri, deneme, kart, AI sorusu ve bildirimlerde yalnız kısa imza; profil ve planda tam kopya). İkisi de hesaba gönderilmez. */
const ALAN_BIRLES = ["mistakes", "exams", "profile", "plan", "cards", "ai", "reports"];
const jsn = v => JSON.stringify(v === undefined ? null : v);
/* Yanlış kaydı yalnız ileri gider: her yeni yanlış n'yi artırır; doğru tekrar ok'u, öğrenme learned'i ilerletir. Bu yüzden büyük olan günceldir. */
const yanlisSira = m => [m.n || 0, m.learned ? 1 : 0, m.ok || 0, m.ts || 0];
const yanlisYeni = (a, b) => { const x = yanlisSira(a), y = yanlisSira(b); for (let i = 0; i < 4; i++) if (x[i] !== y[i]) return x[i] > y[i] ? a : b; return a; };
/* İki tarafın da değiştirdiği kayıt: durum yukarıdaki kurala göre seçilir, "kaç kez yanlış" (n) ise TOPLANIR. Her yanlışın bir olay kimliği vardır (e; addMistake ve
   lib/yanlis-defteri.js yazar), kimlikler birleştirilir: iki cihazda aynı anda yapılan iki yanlış iki sayılır, yanıtı kaybolup yeniden gönderilen tek yanlış bir sayılır.
   e'si olmayan eski kayıtta kimlik bilinmez: büyük n alınır. t: taban imzası; sonuç iki taraftaki yeni yanlışların toplamını hiçbir durumda aşmaz. */
const yanlisBirles = (l, r, t) => {
  const s = yanlisYeni(l, r), son = (l.ts || 0) >= (r.ts || 0) ? l : r, o = Object.assign({}, s, { ts: son.ts, last: son.last });
  if (!s.ok && !s.learned && son.dk) o.dk = son.dk;
  if (!l.e && !r.e) return o;
  const e = [...new Set([...(r.e || []), ...(l.e || [])])], ln = l.n || 0, rn = r.n || 0, tn = t === undefined ? 0 : parseInt(t, 10) || 0;
  const n = l.e && r.e ? Math.max(ln - l.e.length, rn - r.e.length) + e.length : Math.max(ln, rn);
  o.e = e.slice(-YANLIS_OLAY); o.n = Math.max(ln, rn, Math.min(n, ln + rn - tn));
  return o;
};
const yanlisImza = m => yanlisSira(m).join("|") + "|" + (m.dk || "");
/* Kimlikli kayıtların üç yönlü birleşimi. T: taban imzaları {kimlik: imza} (yoksa hiçbir şey silinmiş sayılmaz, birleşim alınır). */
function ucYonlu(T, L, R, imza, sec) {
  const o = {};
  for (const k of new Set([...Object.keys(R), ...Object.keys(L)])) {
    const l = L[k], r = R[k], t = T ? T[k] : undefined;
    if (l && r) { const ld = t === undefined || imza(l) !== t, rd = t === undefined || imza(r) !== t; o[k] = ld && rd ? sec(l, r, t) : ld ? l : r; }
    else if (l) { if (t === undefined || imza(l) !== t) o[k] = l; }   /* hesapta yok: yeni ya da burada değişmişse kalır, değişmemişse orada silinmiştir */
    else if (t === undefined || imza(r) !== t) o[k] = r;              /* bu cihazda yok: hesapta yeni ya da değişmişse alınır, değişmemişse burada silinmiştir */
  }
  return o;
}
const nesneBirles = (T, L, R) => { const o = {}; for (const k of new Set([...Object.keys(R), ...Object.keys(L)])) { const v = T ? (jsn(L[k]) === jsn(T[k]) ? R[k] : L[k]) : L[k] !== undefined ? L[k] : R[k]; if (v !== undefined) o[k] = v; } return o; };
const kimlikle = (l, ad) => { const o = {}; (Array.isArray(l) ? l : []).forEach((x, i) => { if (x && typeof x === "object") o[x[ad || "id"] || "?" + i] = x; }); return o; };
const imzala = (m, f) => { const o = {}; Object.keys(m).forEach(k => { o[k] = f(m[k]); }); return o; };
const kartImza = c => (c.b || 0) + "|" + (c.due || 0);
const kartZamani = c => { const d = c.due || 0, b = c.b || 0; return b === 1 && d - 600000 <= Date.now() ? d - 600000 : d - ([0, 1, 2, 4, 8, 16][b] || 0) * 86400000; };
/* Tanışmayı henüz tamamlamamış cihazın boş varsayılan profili "değişiklik" değildir: tabanı yokken (hesap iki cihazda birden yeni açıldıysa) dolu profili ezmez. */
const profilTabani = (T, L) => T || (L.ok || L.name ? null : { name: "", alan: "SAY", hedef: "", gunluk: 40, examDate: L.examDate, ok: false });
const profilBirles = (T, L, R) => { const o = nesneBirles(profilTabani(T, L), L, R); if (!T) Object.keys(L).forEach(k => { if (o[k] === undefined && L[k] !== undefined) o[k] = L[k]; }); return o; };
const ALAN_KURAL = {
  mistakes: { taban: d => { const o = {}; Object.entries(d.mistakes || {}).forEach(([k, m]) => { o[k] = yanlisImza(m); }); return o; },
    birles: (T, L, R) => ({ mistakes: ucYonlu(T, L.mistakes || {}, R.mistakes || {}, yanlisImza, yanlisBirles) }) },
  /* Deneme kaydı eklendikten sonra değişmez; soru ayrıntısı (qs) yalnız bu cihazda bulunabilir, o yüzden ikisi de varsa ayrıntılı olan alınır. */
  exams: { taban: d => { const o = {}; Object.keys(kimlikle(d.exams)).forEach(k => { o[k] = 1; }); return o; },
    birles: (T, L, R) => ({ exams: Object.values(ucYonlu(T, kimlikle(L.exams), kimlikle(R.exams), () => 1, (l, r) => (!l.qs && r.qs ? r : l))).sort((a, b) => (a.date || 0) - (b.date || 0)) }) },
  profile: { taban: d => clone(d.profile || {}), birles: (T, L, R) => ({ profile: profilBirles(T, L.profile || {}, R.profile || {}) }) },
  plan: { taban: d => clone(d.plan || {}), birles: (T, L, R) => {
    const l = L.plan || {}, r = R.plan || {}, t = T ? kimlikle(T.tasks) : null, tb = t ? Object.fromEntries(Object.entries(t).map(([k, v]) => [k, jsn(v)])) : null;
    const g = ucYonlu(tb, kimlikle(l.tasks), kimlikle(r.tasks), jsn, (x, y) => nesneBirles(t && t[x.id], x, y));
    return { plan: Object.assign(nesneBirles(T, l, r), { tasks: Object.values(g) }) }; } },
  /* Kart: iki cihazda da çalışıldıysa en son çalışılan kalır (zaman, tekrar tarihinden hesaplanır; lib/eski-sekme.js kartZamani ile aynı) */
  cards: { taban: d => ({ k: imzala(d.cards || {}, kartImza), b: imzala(kimlikle(d.myCards), () => 1) }), birles: (T, L, R) => ({
    cards: ucYonlu(T && T.k, L.cards || {}, R.cards || {}, kartImza, (l, r) => (kartZamani(l) > kartZamani(r) ? l : r)),
    myCards: Object.values(ucYonlu(T && T.b, kimlikle(L.myCards), kimlikle(R.myCards), () => 1, l => l)) }) },
  ai: { taban: d => imzala(kimlikle(d.aiQs), () => 1), birles: (T, L, R) => ({ aiQs: Object.values(ucYonlu(T, kimlikle(L.aiQs), kimlikle(R.aiQs), () => 1, l => l)) }) },
  reports: { taban: d => imzala(d.reports || {}, jsn), birles: (T, L, R) => ({ reports: ucYonlu(T, L.reports || {}, R.reports || {}, jsn, (l, r) => ((l.ts || 0) >= (r.ts || 0) ? l : r)) }) }
};
const alanYerel = a => { const o = {}; AREA[a].forEach(k => { o[k] = S[k]; }); return o; };
/* Önceki sürümden kalan plan ya da profil (taban yok): bağlantı tam eşitleme sırasında kopunca o sürüm sonraki değişiklikleri hiç göndermezdi. Yerel sürüm, hesabın sürüm geçmişinde (_ug)
   yoksa ve geçmişin başından yeniyse hesaba ulaşmamış demektir: ezilmez, tabansız gönderilir; sunucu kendi geçmişiyle birleştirir (lib/eski-sekme.js), silinmiş görev geri gelmez. */
const ulasmamis = (a, uzak, u) => { const g = uzak && uzak._ug, y = S.upd[a] || 0; return (a === "profile" || a === "plan") && (S.sv || {})[a] === undefined && y > 0 && y < u && Array.isArray(g) && y > g[0] && !g.includes(y); };
/* Hesaptaki belgeyi bu cihazla birleştirir (bekleyen yerel değişiklik yoksa hesaptaki olduğu gibi alınır). Dönen: bu cihazda hesaba yazılacak bir şey var mı. */
function alanAl(a, uzak, u) {
  S.sv = S.sv || {}; S.tb = S.tb || {};
  if (ulasmamis(a, uzak, u)) { S.uy = Object.assign({}, S.uy, { [a]: 1 }); return true; }   /* yerel kopyaya dokunulmaz; alanYaz önce onu sunucuya birleştirtir */
  const K = ALAN_KURAL[a], T = S.tb[a] || null, yerelU = S.upd[a] || 0,
    /* Tabanı olmayan eski kayıt (bu sürümden önce): kimlikli kayıtlar birleştirilir; profil ve planda eski kural sürer (yeni olan), silinen görev geri gelmez. */
    bekleyen = !!yerelU && (S.sv[a] !== undefined ? yerelU !== S.sv[a] : a !== "profile" && a !== "plan" ? yerelU !== u : yerelU > u);
  const R = {}; AREA[a].forEach(k => { R[k] = clone(uzak[k]); });
  const y = bekleyen ? K.birles(T, alanYerel(a), R) : R;
  AREA[a].forEach(k => { if (y[k] !== undefined && y[k] !== null) S[k] = y[k]; });
  S.tb[a] = K.taban(R); S.sv[a] = u;
  if (!bekleyen) S.upd[a] = u;
  return bekleyen;
}
/* Bir alanı koşullu yazar; araya yazma girdiyse okuyup birleştirir ve yeniden dener. Yanıt kaybolsa da güvenlidir: yeniden okunan belge kendi yazdığımızdır, birleşim onu değiştirmez. */
async function alanYaz(a) {
  const hid = hesapKimlik(); S.sv = S.sv || {}; S.tb = S.tb || {};
  for (let deneme = 0; deneme < 5; deneme++) {
    if (!hid || hesapKimlik() !== hid) return;   /* hesap değişti: başka hesabın belgesine yazılmaz */
    if (S.uy && S.uy[a]) {
      const e = pack(a), damga = S.upd[a]; if (!e) return; e._h = hid;
      const { r, j } = await hesapIstek("veri/" + a, { method: "PUT", body: JSON.stringify(e) });
      if (r.status === 401) { HESAP.user = null; throw { code: "not_granted" }; }
      if (r.status === 413) throw { code: "invalid_argument" };
      if (r.status === 409 && j.error === "hesap") return;
      if (r.status !== 409 && !r.ok) throw { code: "network" };
      if (hesapKimlik() !== hid) return;
      if (S.upd[a] !== damga) continue;   /* gönderirken yeni değişiklik oldu: o da gönderilir */
      delete S.uy[a]; delete S.sv[a]; S.upd[a] = 0;   /* birleşmiş belge aşağıda okunur */
    }
    if (S.sv[a] === undefined || deneme) {
      const { r, j } = await hesapIstek("veri");
      if (r.status === 401) { HESAP.user = null; throw { code: "not_granted" }; }   /* oturum düştü: ekran "giriş yap" göstersin, sessizce yalnız bu cihaza kaydetmesin */
      if (!r.ok || (j.hesap && j.hesap !== hid)) throw { code: "network" };
      if (hesapKimlik() !== hid) return;
      const uzak = (j.alanlar || {})[a];
      if (uzak) { alanAl(a, uzak, (j.u || {})[a] || 0); normalize(); if (S.uy && S.uy[a]) continue; } else S.sv[a] = 0;
    }
    const o = pack(a); if (!o) return;
    const damga = S.upd[a], giden = clone(o); delete o._u; o._b = S.sv[a]; o._h = hid;
    const { r, j } = await hesapIstek("veri/" + a, { method: "PUT", body: JSON.stringify(o) });
    if (r.status === 401) { HESAP.user = null; throw { code: "not_granted" }; }
    if (r.status === 413) throw { code: "invalid_argument" };
    if (r.status === 409) { if (j.error === "hesap") return; continue; }
    if (!r.ok) throw { code: "network" };
    if (hesapKimlik() !== hid) return;
    S.sv[a] = j.u; S.tb[a] = ALAN_KURAL[a].taban(giden);
    if (S.upd[a] === damga) S.upd[a] = j.u;     /* yazma sürerken yeni değişiklik olduysa bekleyen olarak kalır */
    saveLocal(); return;
  }
  throw { code: "network" };
}

function snap(q) { const o = { id: q.id, s: q.s, t: q.t, d: q.d, q: q.q, o: q.o, a: q.a, x: q.x }; if (q.p) o.p = q.p; if (q.fig) o.fig = q.fig; if (q.gen) o.gen = q.gen; if (q.fix) o.fix = 1; if (q.src) o.src = q.src; return o; }
const TEKRAR_GUN = [1, 3, 7], TEKRAR_HEDEF = 3;
const gunSonra = n => { const d = new Date(); d.setDate(d.getDate() + n); return dayKey(d); };
function addMistake(q, chosen) {
  const m = S.mistakes[q.id];
  S.mistakes[q.id] = { q: snap(q), n: (m ? m.n : 0) + 1, ts: Date.now(), ok: 0, learned: false, last: chosen == null ? -1 : chosen, dk: gunSonra(TEKRAR_GUN[0]),
    e: [...(m ? (Array.isArray(m.e) ? m.e : ["t" + (m.ts || 0).toString(36)]) : []), Math.random().toString(36).slice(2, 9)].slice(-YANLIS_OLAY) };   /* e: her yanlışın kimliği; iki cihazdaki yanlışlar birleşirken sayaç doğru toplanır */
  touch("mistakes");
}
