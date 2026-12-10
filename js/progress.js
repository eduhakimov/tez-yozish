/* Rag'bat tizimi: XP, daraja, kunlik seriya, kunlik maqsad va nishonlar. Barchasi Store.data.gm ichida saqlanadi. */
import { Store } from './store.js';

export const dayKey = (d = new Date()) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
const prevDay = () => { const d = new Date(); d.setDate(d.getDate() - 1); return dayKey(d); };

/* Daraja: 1-daraja 0 XP, keyingilari kvadrat ildiz bo'yicha */
export const levelOf = xp => Math.floor(Math.sqrt(xp / 80)) + 1;
export const levelSpan = lv => [80 * (lv - 1) ** 2, 80 * lv ** 2];
export const rankKey = lv => 'rank_' + Math.min(6, 1 + Math.floor((lv - 1) / 3));

export const BADGES = [
  { id: 'first', ic: '🚀', ok: c => c.lessons >= 1 },
  { id: 's5', ic: '⭐', ok: c => c.r.stars === 5 },
  { id: 'w30', ic: '⚡', ok: c => c.r.wpm >= 30 },
  { id: 'w50', ic: '🔥', ok: c => c.r.wpm >= 50 },
  { id: 'w80', ic: '🌩', ok: c => c.r.wpm >= 80 },
  { id: 'a100', ic: '🎯', ok: c => c.r.acc >= 100 && c.r.typed >= 30 },
  { id: 'st3', ic: '📅', ok: c => c.gm.streak >= 3 },
  { id: 'st7', ic: '🏆', ok: c => c.gm.streak >= 7 },
  { id: 'l10', ic: '🧩', ok: c => c.lessons >= 10 },
  { id: 'l50', ic: '👑', ok: c => c.lessons >= 50 },
  { id: 'perfect', ic: '💎', ok: c => !!c.r.perfect },
  { id: 'cert', ic: '📜', ok: c => !!c.r.cert },
  { id: 'game', ic: '☔', ok: c => c.r.mode === 'oyin' && c.r.score >= 20 }
];

const gm = () => Store.data.gm;
export const state = () => {
  const g = gm(), k = dayKey();
  return { xp: g.xp, level: levelOf(g.xp), streak: g.last === k || g.last === prevDay() ? g.streak : 0, todaySec: (g.days[k] || 0), best: g.best || 0, badges: g.badges, goal: Store.data.settings.goal || 5, hi: g.hi || 0 };
};
const lessonCount = () => Object.values(Store.data.progress).reduce((a, p) => a + Object.values(p).filter(x => x.stars >= 1).length, 0);

/* Natijani hisobga olish. r: {mode, sec, typed, wpm, acc, stars, score} */
export function award(r) {
  const g = gm(), k = dayKey(), before = levelOf(g.xp);
  if (g.last !== k) { g.streak = g.last === prevDay() ? g.streak + 1 : 1; g.last = k; }
  g.days[k] = (g.days[k] || 0) + Math.round(r.sec || 0);
  const keys = Object.keys(g.days).sort(); if (keys.length > 60) keys.slice(0, keys.length - 60).forEach(x => delete g.days[x]);
  let xp = r.mode === 'oyin' ? Math.round((r.score || 0) * 2) : Math.round(r.typed / 4 + (r.stars || 0) * 12 + (r.acc >= 95 ? 10 : 0) + Math.min(30, r.wpm / 2));
  if (r.mode !== 'oyin' && r.acc < 80) xp = Math.round(xp / 3);
  xp = Math.max(1, xp);
  g.xp += xp; if (r.wpm > (g.best || 0)) g.best = Math.round(r.wpm * 10) / 10;
  if (r.mode === 'oyin' && r.score > (g.hi || 0)) g.hi = r.score;
  const ctx = { r, gm: g, lessons: lessonCount() }, fresh = [];
  BADGES.forEach(b => { if (!g.badges[b.id] && b.ok(ctx)) { g.badges[b.id] = Date.now(); fresh.push(b); } });
  Store.save();
  const after = levelOf(g.xp);
  return { xp, level: after, leveled: after > before, badges: fresh, streak: g.streak, from: g.xp - xp, to: g.xp };
}
