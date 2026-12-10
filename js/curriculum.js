/* Kurs generatori: tugma guruhlaridan (tugma o'rni bo'yicha) har tartib uchun darslar quradi.
   Matn har doim bir xil chiqadi (urug'langan tasodifiy son), shuning uchun natijalarni solishtirish mumkin. */
import { LAYOUTS, fingerOf, FINGER_NAME, ROW_NAME } from './layouts.js';
import { WORDS, MAQOLLAR, GAPLAR, HIKOYALAR, convert } from './words.js';

function rng(seedStr) {
  let h = 2166136261;
  for (const c of seedStr) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); }
  let a = h >>> 0;
  return () => { a |= 0; a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}
const pick = (r, a) => a[Math.floor(r() * a.length)];
const isLetter = c => /\p{L}/u.test(c);
const VOWELS = { lat: 'aeiou', new: 'aeiou', cyr: 'аеиоуэўяюё' };

const poolCache = {};
function pool(L) {
  return poolCache[L.id] || (poolCache[L.id] = [...new Set(WORDS.map(w => convert(w, L.script)))].filter(w => [...w].every(c => L.char[c])));
}
function sanitize(L, text) {
  return [...text].map(c => (L.char[c] || c === ' ') ? c : (c === '—' || c === '–' ? '-' : '')).join('').replace(/\s+/g, ' ').trim();
}
const cap = w => w.charAt(0).toUpperCase() + w.slice(1);
const baseChar = (L, code) => L.map[code][0];

function pseudo(L, letters, focus, r) {
  const V = [...letters].filter(c => VOWELS[L.script].includes(c));
  const C = [...letters].filter(c => !VOWELS[L.script].includes(c));
  const len = 3 + Math.floor(r() * 3);
  let w = '';
  if (V.length && C.length) {
    let cons = r() < 0.6;
    for (let i = 0; i < len; i++) { w += pick(r, cons ? C : V); cons = !cons; }
  } else for (let i = 0; i < len; i++) w += pick(r, [...letters]);
  if (focus.length) { const p = Math.floor(r() * w.length); w = w.slice(0, p) + pick(r, focus) + w.slice(p + 1); }
  return w;
}

function makeWords(L, chars, focus, target, r) {
  const set = new Set(chars);
  const letters = [...chars].filter(isLetter);
  const foc = focus.filter(isLetter);
  const real = pool(L).filter(w => [...w].every(c => set.has(c)));
  const withFocus = real.filter(w => foc.some(c => w.includes(c)));
  const out = []; let len = 0, last = '';
  while (len < target) {
    let w;
    const x = r();
    if (withFocus.length >= 3 && x < 0.75) w = pick(r, withFocus);
    else if (real.length >= 12 && x < 0.9) w = pick(r, real);
    else if (letters.length) w = pseudo(L, letters, foc, r);
    else w = pick(r, [...chars]).repeat(3);
    if (w === last) continue;
    out.push(w); last = w; len += w.length + 1;
  }
  return out.join(' ');
}

function drill(chars, focus, target, r, mix) {
  const all = [...chars], foc = [...focus];
  const toks = []; let len = 0;
  while (len < target) {
    const n = 2 + Math.floor(r() * 3);
    let t = '';
    for (let i = 0; i < n; i++) t += (r() < (mix ? 0.55 : 1)) ? pick(r, foc) : pick(r, all);
    if (n > 1 && [...t].every(c => c === t[0]) && foc.length > 1) t = t[0] + pick(r, foc.filter(c => c !== t[0])) + t.slice(2);
    toks.push(t); len += t.length + 1;
  }
  return toks.join(' ');
}

function groupsFor(L) {
  const S = L.script;
  const home = [['KeyF','KeyJ'],['KeyD','KeyK'],['KeyS','KeyL'],['KeyA','Semicolon'],['KeyG','KeyH'],['Quote']];
  const top = [['KeyR','KeyU'],['KeyE','KeyI'],['KeyW','KeyO'],['KeyQ','KeyY'],['KeyP','KeyT'],
    S === 'lat' ? null : (S === 'new' ? ['BracketLeft'] : ['BracketLeft','BracketRight'])].filter(Boolean);
  const bottom = [['KeyV','KeyM'],['KeyC','Comma'],['KeyX','Period'],['KeyZ','Slash'],['KeyB','KeyN']];
  return { home, top, bottom };
}

export function charsOf(L, codes) { return codes.map(c => baseChar(L, c)); }

const courses = {};
export function buildCourse(layoutId) {
  if (courses[layoutId]) return courses[layoutId];
  const L = LAYOUTS[layoutId];
  const G = groupsFor(L);
  const stages = [];
  let known = [];
  const mk = (stage, id, title, type, view, text, goal, extra) => stage.lessons.push(Object.assign({ id, title, type, view, text, goal, stage: stage.id }, extra || {}));

  function rowStage(sid, title, desc, groups, goalBase, tag) {
    const st = { id: sid, title, desc, lessons: [] };
    groups.forEach((codes, gi) => {
      const chars = charsOf(L, codes);
      known = [...new Set([...known, ...chars])];
      const lab = chars.map(c => c.toUpperCase()).join(' va ');
      const r = rng(`${layoutId}:${sid}:${gi}`);
      mk(st, `${sid}${gi + 1}a`, `Yangi tugmalar: ${lab}`, 'drill', 'cards', drill(chars, chars, 36, rng(`${layoutId}${sid}${gi}a`), false), goalBase, { intro: codes });
      mk(st, `${sid}${gi + 1}b`, `Takror: ${lab}`, 'drill', 'cards', drill(known, chars, 56, rng(`${layoutId}${sid}${gi}b`), true), goalBase);
      mk(st, `${sid}${gi + 1}c`, `Mashq: ${lab}`, 'words', 'text', makeWords(L, known, chars, 70, r), goalBase + 2);
    });
    const rowChars = groups.flat().map(c => baseChar(L, c));
    mk(st, `${sid}r1`, `${title}: takrorlash`, 'words', 'text', makeWords(L, known, rowChars, 110, rng(`${layoutId}${sid}r1`)), goalBase + 3);
    mk(st, `${sid}r2`, `${title}: sinov`, 'words', 'text', makeWords(L, known, rowChars, 150, rng(`${layoutId}${sid}r2`)), goalBase + 5, { test: true });
    stages.push(st);
  }

  rowStage('h', 'Bosh qator', "Barmoqlar bosh qatorda turadi: F va J tugmalaridagi bo'rtiqchalarni sezing.", G.home, 8);
  rowStage('t', 'Yuqori qator', "Barmoqlar yuqoriga cho'ziladi va bosh qatorga qaytadi.", G.top, 10);
  rowStage('p', 'Pastki qator', "Barmoqlar pastga egiladi, qo'l joyidan qimirlamaydi.", G.bottom, 12);

  // So'zlar
  {
    const st = { id: 'w', title: "So'zlar", desc: "Barcha harflar bilan oddiy o'zbekcha so'zlar.", lessons: [] };
    const letters = known.filter(isLetter);
    for (let i = 0; i < 5; i++) mk(st, `w${i + 1}`, `So'zlar ${i + 1}`, 'words', 'text', makeWords(L, known, [], 120 + i * 20, rng(`${layoutId}w${i}`)), 15 + i * 2);
    stages.push(st);
  }

  // Katta harflar va tinish belgilari
  {
    const st = { id: 's', title: 'Katta harflar va belgilar', desc: "Shift tugmasi: bir qo'l harf bosganda, ikkinchi qo'l Shiftni bosadi.", lessons: [] };
    const real = pool(L).filter(w => w.length > 2 && isLetter(w[0]));
    const hand = w => { const ch = L.char[w[0]]; return ch ? (['lp','lr','lm','li'].includes(fingerOf(ch.code)) ? 'L' : 'R') : 'R'; };
    const capList = (h, n, r) => { const a = real.filter(w => hand(w) === h && L.char[cap(w)[0]]); const o = []; for (let i = 0; i < n; i++) o.push(cap(pick(r, a))); return o.join(' '); };
    mk(st, 's1', "O'ng Shift: chap qo'l harflari", 'words', 'text', capList('L', 14, rng(layoutId + 's1')), 14, { hint: "Chap qo'l harfi katta bo'lsa, o'ng kichik barmoq bilan o'ng Shiftni bosing." });
    mk(st, 's2', "Chap Shift: o'ng qo'l harflari", 'words', 'text', capList('R', 14, rng(layoutId + 's2')), 14, { hint: "O'ng qo'l harfi katta bo'lsa, chap kichik barmoq bilan chap Shiftni bosing." });
    const r3 = rng(layoutId + 's3');
    mk(st, 's3', 'Aralash katta harflar', 'words', 'text', [capList('L', 7, r3), capList('R', 7, r3)].join(' '), 16);
    const phr = (n, r, f) => { const o = []; for (let i = 0; i < n; i++) o.push(f(r)); return o.join(' '); };
    const w = r => pick(r, real);
    const r4 = rng(layoutId + 's4');
    mk(st, 's4', 'Nuqta va vergul', 'words', 'text', phr(6, r4, r => `${cap(w(r))}, ${w(r)}, ${w(r)}.`), 16);
    const r5 = rng(layoutId + 's5');
    mk(st, 's5', 'Savol va undov belgisi', 'words', 'text', phr(6, r5, r => r() < 0.5 ? `${cap(w(r))} ${w(r)}?` : `${cap(w(r))} ${w(r)}!`), 16);
    stages.push(st);
  }

  // Raqamlar
  {
    const st = { id: 'n', title: 'Raqamlar', desc: "Raqamlar qatori: barmoq o'z ustunidan chiqib, yana bosh qatorga qaytadi.", lessons: [] };
    const gs = [['Digit4','Digit7'],['Digit3','Digit8'],['Digit2','Digit9'],['Digit1','Digit0'],['Digit5','Digit6']];
    let kn = [];
    gs.forEach((codes, gi) => {
      const chars = charsOf(L, codes); kn = [...kn, ...chars];
      const lab = chars.join(' va ');
      mk(st, `n${gi + 1}a`, `Yangi raqamlar: ${lab}`, 'drill', 'cards', drill(chars, chars, 32, rng(layoutId + 'na' + gi), false), 8, { intro: codes });
      mk(st, `n${gi + 1}b`, `Takror: ${lab}`, 'drill', 'cards', drill(kn, chars, 48, rng(layoutId + 'nb' + gi), true), 9);
    });
    const r = rng(layoutId + 'nr');
    const nums = n => Array.from({ length: n }, () => String(Math.floor(r() * 9000) + 100)).join(' ');
    mk(st, 'nr1', 'Sonlar', 'words', 'text', nums(14), 10);
    mk(st, 'nr2', 'Yillar va sanalar', 'words', 'text', Array.from({ length: 10 }, () => `${Math.floor(r() * 28) + 1}.${String(Math.floor(r() * 12) + 1).padStart(2, '0')}.${1990 + Math.floor(r() * 36)}`).join(' '), 10);
    stages.push(st);
  }

  // Matnlar
  {
    const st = { id: 'm', title: 'Matnlar', desc: "Maqollar, gaplar va qisqa hikoyalar: haqiqiy matn bilan mashq.", lessons: [] };
    const chunk = (arr, n) => { const o = []; for (let i = 0; i < arr.length; i += n) o.push(arr.slice(i, i + n)); return o; };
    chunk(MAQOLLAR, 3).forEach((a, i) => mk(st, `m1${i + 1}`, `Maqollar ${i + 1}`, 'text', 'text', sanitize(L, convert(a.join(' '), L.script)), 18 + i));
    chunk(GAPLAR, 5).forEach((a, i) => mk(st, `m2${i + 1}`, `Gaplar ${i + 1}`, 'text', 'text', sanitize(L, convert(a.join(' '), L.script)), 20 + i * 2));
    HIKOYALAR.forEach((h, i) => mk(st, `m3${i + 1}`, `Hikoya ${i + 1}`, 'text', 'text', sanitize(L, convert(h, L.script)), 24 + i * 2));
    stages.push(st);
  }

  const lessons = []; const byId = {};
  stages.forEach(s => s.lessons.forEach(l => { l.n = lessons.length + 1; lessons.push(l); byId[l.id] = l; }));
  return (courses[layoutId] = { layoutId, stages, lessons, byId });
}

/* Test matni uchun oqim (vaqtli sinov, erkin mashq) */
export function testText(layoutId, kind, seed) {
  const L = LAYOUTS[layoutId]; const r = rng(layoutId + kind + seed);
  const conv = a => a.map(s => sanitize(L, convert(s, L.script)));
  if (kind === 'maqol') return shuffle(conv(MAQOLLAR), r).join(' ') + ' ' + shuffle(conv(GAPLAR), r).join(' ');
  if (kind === 'gap') return shuffle(conv(GAPLAR), r).join(' ') + ' ' + shuffle(conv(MAQOLLAR), r).join(' ');
  if (kind === 'hikoya') return shuffle(conv(HIKOYALAR), r).join(' ') + ' ' + shuffle(conv(GAPLAR), r).join(' ');
  const p = pool(L); const o = []; for (let i = 0; i < 260; i++) o.push(pick(r, p)); return o.join(' ');
}
function shuffle(a, r) { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }
export { sanitize };
