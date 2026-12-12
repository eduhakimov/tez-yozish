/* Mahalliy saqlash (localStorage). Keyinchalik bulut (Firebase) bilan birlashtiriladi:
   merge() har dars bo'yicha eng yaxshi natijani tanlaydi, shuning uchun qurilmalar orasida ma'lumot yo'qolmaydi. */
const KEY = 'tezyozish.v1';
const DEF = () => ({
  v: 1,
  settings: { layout: 'lotin', lang: '', theme: 'dark', keyboard: true, hands: true, sound: true, size: 'm', input: 'physical', unlock: false, open: true, goal: 5, accent: 'violet', scene: 'aurora', look: 'klassik', kstyle: 'minimal', motion: true, ob: false, game: 'rain', block: true, voice: false, kstyle: 'standard', hmode: 'both', bs: true, a11y: { low: false, dys: false, blind: false, deaf: false, one: '' } },
  progress: {}, keys: {}, history: [], gm: { xp: 0, streak: 0, last: '', best: 0, hi: 0, days: {}, badges: {} }, last: { layout: 'lotin', lesson: null }, pairs: {}, practice: {}, partial: { n: 0, sec: 0 }, placed: {}, skipped: {}, attempts: [], certs: [], updated: 0
});
let data = DEF();
const subs = new Set();
try { const raw = localStorage.getItem(KEY); if (raw) data = Object.assign(DEF(), JSON.parse(raw)); data.settings = Object.assign(DEF().settings, data.settings); data.gm = Object.assign(DEF().gm, data.gm); data.settings.a11y = Object.assign(DEF().settings.a11y, data.settings.a11y); } catch (e) { /* bo'sh */ }

export const Store = {
  get data() { return data; },
  save() { data.updated = Date.now(); try { localStorage.setItem(KEY, JSON.stringify(data)); } catch (e) { /* joy yetmadi */ } subs.forEach(f => f(data)); },
  on(f) { subs.add(f); return () => subs.delete(f); },
  setting(k, v) { data.settings[k] = v; this.save(); },
  lessonResult(layout, lesson, r) {
    const p = (data.progress[layout] = data.progress[layout] || {});
    const o = p[lesson.id] || { stars: 0, wpm: 0, acc: 0, tries: 0 };
    o.tries++; o.at = Date.now();
    if (r.stars > o.stars || (r.stars === o.stars && r.wpm > o.wpm)) { o.stars = r.stars; o.wpm = Math.round(r.wpm * 10) / 10; o.acc = Math.round(r.acc * 10) / 10; }
    p[lesson.id] = o;
    this.addHistory({ layout, lesson: lesson.id, title: lesson.title, mode: 'dars', stars: r.stars, wpm: r.wpm, acc: r.acc, err: r.errors, sec: r.sec });
    data.last = { layout, lesson: lesson.id };
    this.save();
  },
  markDone(layout, id) { const p = (data.progress[layout] = data.progress[layout] || {}); const o = p[id] || { stars: 0, wpm: 0, acc: 100, tries: 0 }; o.stars = Math.max(1, o.stars); o.tries++; o.at = Date.now(); p[id] = o; this.save(); },
  addHistory(h) {
    data.history.push({ at: Date.now(), layout: h.layout, lesson: h.lesson || '', title: h.title || '', mode: h.mode, stars: h.stars || 0,
      wpm: Math.round(h.wpm * 10) / 10, acc: Math.round(h.acc * 10) / 10, err: h.err, sec: Math.round(h.sec) });
    if (data.history.length > 300) data.history.splice(0, data.history.length - 300);
  },
  addKeys(layout, errMap) {
    const k = (data.keys[layout] = data.keys[layout] || {});
    for (const [ch, r] of Object.entries(errMap)) { const o = (k[ch] = k[ch] || { n: 0, e: 0, ms: 0, c: 0 }); o.n += r.n; o.e += r.e; o.ms = (o.ms || 0) + (r.ms || 0); o.c = (o.c || 0) + (r.c || 0); }
  },
  addPairs(layout, pairMap) {
    const k = ((data.pairs = data.pairs || {})[layout] = data.pairs[layout] || {});
    for (const [p, r] of Object.entries(pairMap)) { const o = (k[p] = k[p] || { n: 0, e: 0, ms: 0, c: 0 }); o.n += r.n; o.e += r.e; o.ms += r.ms; o.c += r.c; }
    const keys = Object.keys(k); if (keys.length > 400) keys.sort((a, b) => k[a].n - k[b].n).slice(0, keys.length - 400).forEach(x => delete k[x]);
  },
  /* So'nggi 10 urinishni qayta ko'rish uchun saqlash */
  addAttempt(a) { (data.attempts = data.attempts || []).push(a); if (data.attempts.length > 10) data.attempts.splice(0, data.attempts.length - 10); },
  /* Mashq vaqti: typ = yozish, learn = o'rganish (ko'rsatma, yangi tugma), tot = umumiy */
  addTime(day, typ, learn, tot) { const p = ((data.practice = data.practice || {})[day] = data.practice[day] || { typ: 0, learn: 0, tot: 0 }); p.typ += typ; p.learn += learn; p.tot += tot; },
  addPartial(sec) { const p = (data.partial = data.partial || { n: 0, sec: 0 }); p.n++; p.sec += sec; },
  skip(layout, id) { ((data.skipped = data.skipped || {})[layout] = data.skipped[layout] || {})[id] = 1; this.save(); },
  isSkipped(layout, id) { return !!((data.skipped || {})[layout] || {})[id]; },
  place(layout, idx) { (data.placed = data.placed || {})[layout] = idx; this.save(); },
  placedIdx(layout) { return ((data.placed || {})[layout]); },
  progressOf(layout) { return data.progress[layout] || {}; },
  merge(remote) {
    if (!remote) return;
    for (const [lay, ps] of Object.entries(remote.progress || {})) {
      const mine = (data.progress[lay] = data.progress[lay] || {});
      for (const [id, r] of Object.entries(ps)) { const m = mine[id]; if (!m || r.stars > m.stars || (r.stars === m.stars && r.wpm > m.wpm)) mine[id] = r; }
    }
    const g = data.gm, rg = remote.gm || {};
    g.xp = Math.max(g.xp, rg.xp || 0); g.best = Math.max(g.best || 0, rg.best || 0); g.hi = Math.max(g.hi || 0, rg.hi || 0);
    if ((rg.last || '') > g.last) { g.last = rg.last; g.streak = rg.streak; }
    Object.assign(g.badges, rg.badges || {}, g.badges);
    for (const [d, v] of Object.entries(rg.days || {})) g.days[d] = Math.max(g.days[d] || 0, v);
    const seen = new Set(data.history.map(h => h.at));
    (remote.history || []).forEach(h => { if (!seen.has(h.at)) data.history.push(h); });
    data.history.sort((a, b) => a.at - b.at); data.history = data.history.slice(-300);
    if ((remote.updated || 0) > data.updated && remote.last) data.last = remote.last;
    this.save();
  },
  exportJSON() { return JSON.stringify(data); },
  importJSON(txt) { const o = JSON.parse(txt); if (!o || o.v !== 1) throw new Error('format'); data = Object.assign(DEF(), o); data.settings = Object.assign(DEF().settings, o.settings); data.gm = Object.assign(DEF().gm, o.gm); data.settings.a11y = Object.assign(DEF().settings.a11y, data.settings.a11y); this.save(); },
  reset() { data = DEF(); this.save(); }
};
