/* Kurs generatori: tugma guruhlaridan (tugma o'rni bo'yicha) har tartib uchun darslar quradi.
   Matn har doim bir xil chiqadi (urug'langan tasodifiy son), shuning uchun natijalarni solishtirish mumkin. */
import { LAYOUTS, fingerOf, FINGER_NAME, ROW_NAME } from './layouts.js';
import { WORDS, MAQOLLAR, GAPLAR, HIKOYALAR, ISMLAR, MULOQOT, SANALAR, MAVZULAR, convert } from './words.js';
import { EN_WORDS, AC_WORDS, EN_SENT, EN_STORIES, T1_PHRASES, T1_MODELS, T2_LINKERS, T2_THESIS, T2_PARAGRAPHS } from './en-data.js';

function rng(seedStr) {
  let h = 2166136261;
  for (const c of seedStr) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); }
  let a = h >>> 0;
  return () => { a |= 0; a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}
const pick = (r, a) => a[Math.floor(r() * a.length)];
const isLetter = c => /\p{L}/u.test(c);
const VOWELS = { en: 'aeiou', lat: 'aeiou', new: 'aeiou', cyr: 'аеиоуэўяюё' };

const poolCache = {};
function pool(L) {
  return poolCache[L.id] || (poolCache[L.id] = [...new Set((L.script === 'en' ? [...EN_WORDS, ...AC_WORDS] : WORDS).map(w => convert(w, L.script)))].filter(w => [...w].every(c => L.char[c])));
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
    (S === 'lat' || S === 'en') ? null : (S === 'new' ? ['BracketLeft'] : ['BracketLeft','BracketRight'])].filter(Boolean);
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
    mk(st, `${sid}d`, 'Dinamik mashq', 'dynamic', 'text', makeWords(L, known, rowChars, 110, rng(`${layoutId}${sid}dd`)), goalBase + 4, { dynamic: true, hint: "Bu mashq zaif tugma va juftliklaringizdan avtomatik tuziladi." });
    if (sid === 'h') mk(st, 'hg', "O'yin: so'z yomg'iri", 'game', 'game', '', 0, { game: 'rain', need: 6 });
    if (sid === 't' && L.script !== 'en') mk(st, 'tg', "O'yin: so'z yomg'iri", 'game', 'game', '', 0, { game: 'rain', need: 8 });
    if (sid === 'p') mk(st, 'pg', "O'yin: samolyot", 'game', 'game', '', 0, { game: 'plane', need: 8 });
    stages.push(st);
  }

  /* Ko'rsatma-darslar (video o'rnida: rasmli qadamlar va subtitr matni) */
  {
    const st = { id: 'g', title: 'Tayyorgarlik', desc: "Yozishni to'g'ri boshlash: o'tirish, qo'l va barmoq joylashuvi.", lessons: [] };
    mk(st, 'g1', "To'g'ri o'tirish", 'guide', 'guide', '', 0, { steps: [
      { art: 'posture', t: 'Orqa tik, oyoq polda', d: "Orqangizni stulga tiralib tik o'tiring, oyoqlar polda tursin. Tirsaklar taxminan 90 daraja bukilsin." },
      { art: 'screen', t: 'Ekran ko\'z oldida', d: "Ekranning yuqori qirrasi ko'z balandligida bo'lsin, masofa qo'l uzunligicha. Bo'yin oldinga cho'zilmasin." },
      { art: 'wrist', t: "Bilaklar erkin", d: "Bilaklar stolga tiralib qolmasin va juda egilmasin. Barmoqlar klaviaturaga yengil tegib tursin." } ] });
    mk(st, 'g2', 'Barmoqlar joyi', 'guide', 'guide', '', 0, { steps: [
      { art: 'home', t: 'Bosh qator', d: "Chap qo'l barmoqlari A S D F, o'ng qo'l barmoqlari J K L ; tugmalarida turadi." },
      { art: 'bumps', t: "F va J bo'rtiqchalari", d: "F va J tugmalarida kichik bo'rtiqcha bor. Ko'rsatkich barmoqlar shuni sezib, qo'lni ko'rmasdan topadi." },
      { art: 'thumb', t: 'Bosh barmoq', d: "Ikkala bosh barmoq probelni bosadi. Qolgan barmoqlar har bosishdan keyin bosh qatorga qaytadi." } ] });
    mk(st, 'g3', "Ko'rmay yozish va dam", 'guide', 'guide', '', 0, { steps: [
      { art: 'eyes', t: 'Ekranga qarang', d: "Klaviaturaga emas, ekrandagi matnga qarang. Avvaliga sekin bo'lishi tabiiy, tezlik keyin o'zi keladi." },
      { art: 'accuracy', t: 'Avval aniqlik', d: "Tezlik emas, aniqlik muhim. Xatosiz yozsangiz, tezlik asta-sekin oshadi." },
      { art: 'rest', t: 'Har 20 daqiqada dam', d: "Ko'zni uzoqqa tikib, qo'l va yelkani yozib oling. Bu charchoq va og'riqning oldini oladi." } ] });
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
    if (L.script !== 'en') mk(st, 'wg', "O'yin: samolyot", 'game', 'game', '', 0, { game: 'plane', need: 10 });
    stages.push(st);
  }

  // Langar (anchoring): bir qo'l ko'rsatkichi bosh qatorda qoladi, ikkinchi qo'l yozadi
  {
    const st = { id: 'a', title: 'Langar mashqi', desc: "Bir qo'lning ko'rsatkich barmog'i F yoki J da tinch turadi, ikkinchi qo'l yozadi. Qo'l joyini yo'qotmaslikni o'rgatadi.", lessons: [] };
    const side = h => [...new Set(Object.keys(L.map).filter(c => fingerOf(c)[0] === h && /^(Key|Semicolon|Comma|Period|Quote)/.test(c)).map(c => L.map[c][0]).filter(x => isLetter(x)))];
    const R = side('r'), Lf = side('l');
    mk(st, 'a1', "Langar: chap ko'rsatkich F da", 'words', 'text', makeWords(L, R, R, 80, rng(layoutId + 'a1')), 12, { anchor: 'li', hint: "Chap ko'rsatkich barmog'ingizni F da ushlab turing, o'ng qo'l yozadi." });
    mk(st, 'a2', "Langar: o'ng ko'rsatkich J da", 'words', 'text', makeWords(L, Lf, Lf, 80, rng(layoutId + 'a2')), 12, { anchor: 'ri', hint: "O'ng ko'rsatkich barmog'ingizni J da ushlab turing, chap qo'l yozadi." });
    mk(st, 'a3', 'Langar: ikkala tomon', 'words', 'text', makeWords(L, R, R, 60, rng(layoutId + 'a3')) + ' ' + makeWords(L, Lf, Lf, 60, rng(layoutId + 'a4')), 14, { anchor: 'li' });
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

  // Adashtiriladigan so'zlar (imlosi yaqin so'zlar guruhi)
  if (L.script !== 'en') {
    const st = { id: 'x', title: "Adashtiriladigan so'zlar", desc: "Yozilishi o'xshash so'zlar: o', g', sh, ch, q, x, h harflari va tutuq belgisiga e'tibor bering.", lessons: [] };
    const G = [["ot", "o't", "oq", "o'q", "ol", "o'l"], ["bor", "bo'r", "boy", "bo'y", "bol", "bo'l"], ["qul", "qo'l", "qo'y", "quy", "qon", "qor"], ["top", "to'p", "tor", "to'r", "toy", "to'y"], ["kul", "ko'l", "ko'z", "ko'r", "ko'k", "kun"], ["shahar", "sahar", "choy", "soy", "chin", "sin"], ["tong", "to'ng", "do'ng", "dong", "o'ng", "ong"], ["sho'r", "so'r", "so'z", "soz", "shox", "sho'x"],
      ["bosh", "bo'sh", "bog'", "bo'g'", "bush", "boq"], ["qish", "qosh", "qo'sh", "qush", "qiz", "qizil"], ["tosh", "tush", "tish", "to'sh", "tuz", "tez"], ["gul", "gap", "g'or", "g'oz", "g'alla", "galla"], ["xat", "xato", "xona", "xon", "hol", "hayot"], ["haq", "qal'a", "qalam", "kalla", "qalb", "kalit"], ["sher", "she'r", "shoh", "shod", "shar", "shu"], ["ma'no", "ta'lim", "san'at", "she'r", "e'lon", "sa'y"], ["yosh", "yoz", "yoq", "yo'q", "yo'l", "yor"], ["chin", "chiq", "chek", "chap", "chop", "chet"], ["jon", "jo'n", "joy", "jim", "jang", "jar"], ["uzun", "uzum", "uzoq", "o'zi", "o'zga", "o'zan"], ["olma", "olim", "o'lim", "olov", "o'lan", "o'lka"], ["oy", "o'y", "oyna", "oyoq", "uy", "ey"]];
    G.forEach((g, i) => {
      const r = rng(layoutId + 'x' + i), ws = g.map(w => sanitize(L, convert(w, L.script))).filter(w => w && [...w].every(c => L.char[c])), out = [];
      for (let k = 0; k < 4; k++) out.push(...ws.slice().sort(() => r() - 0.5));
      mk(st, 'x' + (i + 1), 'Adashtirilmang ' + (i + 1), 'words', 'text', out.join(' '), 16 + i);
    });
    stages.push(st);
  }

  // Qo'shimchalar va tez-tez uchraydigan juftliklar
  if (L.script !== 'en') {
    const st = { id: 'q', title: "Qo'shimchalar va juftliklar", desc: "O'zbek tilida tez-tez uchraydigan qo'shimchalar: lar, dan, ning, lik, siz...", lessons: [] };
    const base = pool(L).filter(w => w.length >= 3 && w.length <= 6);
    const SUF = [['lar', 'dan'], ['ning', 'ni'], ['lik', 'siz'], ['chi', 'roq'], ['imiz', 'ingiz'], ['gan', 'moq'], ['da', 'ga'], ['dagi', 'gacha'], ['lari', 'larni'], ['kor', 'xona'], ['ish', 'ma'], ['gina', 'day']];
    const addSuf = (pair, i) => {
      const qid = i < 6 ? 'q' + (i + 1) : 'q' + (i + 2); // q7 raqami digraf darsiga band: eski natijalar saqlanadi
      const suf = pair.map(x => sanitize(L, convert(x, L.script))), r = rng(layoutId + 'q' + i), o = [];
      for (let k = 0; k < 16; k++) { const w = pick(r, base), sx = pick(r, suf); if (!w.endsWith(sx)) o.push(w + sx); }
      mk(st, qid, 'Qo\'shimcha: ' + suf.join(', '), 'words', 'text', o.join(' '), 18 + Math.min(i, 8) * 2);
    };
    SUF.slice(0, 6).forEach(addSuf);
    const DI = ['sh', 'ch', 'ng', "o'", "g'"].map(x => sanitize(L, convert(x, L.script)));
    const rd = rng(layoutId + 'qd'), wd = pool(L).filter(w => DI.some(d => d && w.includes(d))), o2 = [];
    for (let k = 0; k < 18 && wd.length; k++) o2.push(pick(rd, wd));
    if (o2.length) mk(st, 'q7', "Sh, ch, ng, o', g' juftliklari", 'words', 'text', o2.join(' '), 22);
    SUF.slice(6).forEach((pair, k) => addSuf(pair, k + 6));
    stages.push(st);
  }

  // Belgilar: Shift + raqamlar va tinish
  {
    const st = { id: 'y', title: 'Belgilar', desc: "Shift bilan yoziladigan belgilar va tinish belgilari.", lessons: [] };
    const sym = codes => codes.map(c => L.map[c] && L.map[c][1]).filter(x => x && x.trim() && !isLetter(x));
    [['Digit1', 'Digit2', 'Digit3', 'Digit4', 'Digit5'], ['Digit6', 'Digit7', 'Digit8', 'Digit9', 'Digit0'], ['Minus', 'Equal', 'Comma', 'Period', 'Slash', 'Semicolon']].forEach((codes, i) => {
      const chars = [...new Set(sym(codes))].filter(c => L.char[c] && L.char[c].shift); if (chars.length < 2) return;
      mk(st, 'y' + (i + 1) + 'a', 'Belgilar ' + chars.join(' '), 'drill', 'cards', drill(chars, chars, 40, rng(layoutId + 'ya' + i), false), 8);
      mk(st, 'y' + (i + 1) + 'b', 'Takror: ' + chars.join(' '), 'drill', 'cards', drill([...chars, ...'abc'].filter(c => L.char[c]), chars, 50, rng(layoutId + 'yb' + i), true), 9);
    });
    const rr = rng(layoutId + 'yr'), real = pool(L).filter(w => w.length > 2);
    mk(st, 'y9', 'Belgilar bilan gaplar', 'words', 'text', Array.from({ length: 6 }, () => sanitize(L, '"' + cap(pick(rr, real)) + ' ' + pick(rr, real) + '" - ' + pick(rr, real) + ' (' + pick(rr, real) + ').')).join(' '), 16);
    stages.push(st);
  }

  // Matnlar
  {
    const st = { id: 'm', title: 'Matnlar', desc: "Maqollar, gaplar va qisqa hikoyalar: haqiqiy matn bilan mashq.", lessons: [] };
    const chunk = (arr, n) => { const o = []; for (let i = 0; i < arr.length; i += n) o.push(arr.slice(i, i + n)); return o; };
    const SRC = srcOf(L);
    if (L.script !== 'en') chunk(SRC.mq, 3).forEach((a, i) => mk(st, `m1${i + 1}`, `Maqollar ${i + 1}`, 'text', 'text', sanitize(L, convert(a.join(' '), L.script)), 18 + i));
    chunk(SRC.gp, 5).forEach((a, i) => mk(st, `m2${i + 1}`, `Gaplar ${i + 1}`, 'text', 'text', sanitize(L, convert(a.join(' '), L.script)), 20 + i * 2));
    SRC.hk.forEach((h, i) => mk(st, `m3${i + 1}`, `Hikoya ${i + 1}`, 'text', 'text', sanitize(L, convert(h, L.script)), 24 + i * 2));
    if (L.script !== 'en') {
      const ex = (a, i, title) => mk(st, `m4${i}`, title, 'text', 'text', sanitize(L, convert(a, L.script)), 22 + i * 2);
      ex(ISMLAR.join(' '), 1, 'Ism va joy nomlari');
      ex(MULOQOT.join(' '), 2, 'Kundalik muloqot');
      ex(SANALAR.join(' '), 3, 'Oylar, kunlar va fasllar');
      MAVZULAR.forEach(([t, x], i) => mk(st, `m5${i + 1}`, t, 'text', 'text', sanitize(L, convert(x, L.script)), 24 + Math.min(i, 12)));
      mk(st, 'mg', "O'yin: so'z yomg'iri", 'game', 'game', '', 0, { game: 'rain', need: 10 });
    }
    stages.push(st);
  }

  // IELTS Writing (faqat ingliz tili): Task 1 va Task 2 iboralari, bog'lovchilar, namunalar
  if (L.script === 'en') {
    const st = { id: 'e', title: 'IELTS Writing', desc: "Imtihonda eng ko'p kerak bo'ladigan iboralar, bog'lovchilar va namunaviy javoblar. Ularni qo'lda yozib, tez va xatosiz yozishni o'rganing.", lessons: [] };
    const chunk2 = (arr, n) => { const o = []; for (let i = 0; i < arr.length; i += n) o.push(arr.slice(i, i + n)); return o; };
    chunk2(T1_PHRASES, 5).forEach((a, i) => mk(st, `e1${i + 1}`, `Task 1: iboralar ${i + 1}`, 'text', 'text', sanitize(L, a.join(' ')), 25 + i * 2));
    mk(st, 'e2', 'Task 1: sarlavha va xulosa', 'text', 'text', sanitize(L, T1_MODELS.slice(0, 2).join(' ')), 30);
    mk(st, 'e3', 'Task 1: jadval va diagramma', 'text', 'text', sanitize(L, T1_MODELS.slice(2, 5).join(' ')), 32);
    mk(st, 'e4', "Task 2: bog'lovchi so'zlar", 'text', 'text', sanitize(L, T2_LINKERS.join(' ')), 28);
    mk(st, 'e5', 'Task 2: tezis jumlalar', 'text', 'text', sanitize(L, T2_THESIS.join(' ')), 30);
    T2_PARAGRAPHS.forEach((p, i) => mk(st, `e6${i + 1}`, `Task 2: ${p.topic}`, 'text', 'text', sanitize(L, p.text), 32 + i));
    stages.push(st);
  }

  /* ===== Kengaytma: marafonlar (jami 600 dan ortiq dars). Hammasi urug'langan tasodifiy sondan, har doim bir xil chiqadi. ===== */
  const series = (idp, titleOf, descOf, total, per, fn) => {
    for (let s = 0; s * per < total; s++) {
      const st = { id: idp + (s + 1), title: titleOf(s), desc: descOf(s), lessons: [] };
      for (let k = 0; k < per && s * per + k < total; k++) fn(st, s * per + k, k, s);
      stages.push(st);
    }
  };
  const realW = pool(L).filter(w => w.length >= 3 && [...w].every(c => L.char[c]));
  const SRX = srcOf(L);
  const sentsX = [...SRX.mq, ...SRX.gp].map(s => sanitize(L, convert(s, L.script))).filter(s => s.length > 12);
  const pseudoSent = r => {
    const n = 4 + Math.floor(r() * 5), a = [];
    for (let i = 0; i < n; i++) a.push(pick(r, realW));
    let s = cap(a[0]); for (let i = 1; i < n; i++) s += (r() < 0.18 ? ', ' : ' ') + a[i];
    return s + pick(r, ['.', '.', '.', '?', '!']);
  };
  const ngramsOf = n => {
    const m = {}; realW.forEach(w => { for (let i = 0; i + n <= w.length; i++) { const g = w.slice(i, i + n); if ([...g].every(isLetter)) m[g] = (m[g] || 0) + 1; } });
    return Object.entries(m).sort((a, b) => b[1] - a[1] || (a[0] < b[0] ? -1 : 1)).map(x => x[0]);
  };

  // Juftlik va uchlik mashqlari: eng ko'p uchraydigan harf birikmalari
  [[2, 'jb', 'Juftliklar', 60], [3, 'jt', 'Uchliklar', 40]].forEach(([n, idp, label, cnt]) => {
    const gs = ngramsOf(n).slice(0, cnt), pairs = []; for (let i = 0; i + 1 < gs.length; i += 2) pairs.push([gs[i], gs[i + 1]]);
    series('z' + idp, s => `${label} mashqi ${s + 1}`, () => `Tilda eng ko'p uchraydigan ${n === 2 ? 'ikki' : 'uch'} harfli birikmalar: ularni qo'lga o'rgating.`, pairs.length, 15, (st, i) => {
      const r = rng(`${layoutId}${idp}${i}`), p = pairs[i], out = [];
      for (let round = 0; round < 2; round++) p.forEach(g => {
        out.push(`${g} ${g} ${g}`);
        const ws = realW.filter(w => w.includes(g)); for (let k = 0; k < 3 && ws.length; k++) out.push(pick(r, ws));
      });
      mk(st, `${idp}${i + 1}`, `${label}: ${p.join(', ')}`, 'words', 'text', out.join(' '), 14 + Math.floor(i / 6));
    });
  });

  // So'z marafoni: 7 daraja x 20 dars (qisqa so'zlardan eng uzunigacha)
  const WL = [[3, 4, "Qisqa so'zlar"], [4, 5, "O'rtacha so'zlar"], [5, 6, "Oddiy so'zlar"], [5, 7, "Uzunroq so'zlar"], [6, 8, "Uzun so'zlar"], [7, 10, "Juda uzun so'zlar"], [8, 18, "Eng uzun so'zlar"]];
  series('zsm', s => `So'z marafoni: ${WL[s][2].toLowerCase()}`, s => `${WL[s][0]}-${WL[s][1]} harfli so'zlar bilan 20 ta mashq. Har keyingisi biroz uzunroq.`, 140, 20, (st, i, k, s) => {
    let [lo, hi] = WL[s], ws = realW.filter(w => w.length >= lo && w.length <= hi);
    if (ws.length < 30) ws = realW.filter(w => w.length >= lo - 1);
    if (ws.length < 30) ws = realW;
    const r = rng(`${layoutId}sm${i}`), target = 110 + k * 5, o = []; let len = 0, last = '';
    while (len < target) { const w = pick(r, ws); if (w === last) continue; o.push(w); last = w; len += w.length + 1; }
    mk(st, `sm${i + 1}`, `So'zlar ${i + 1}`, 'words', 'text', o.join(' '), 14 + s * 2 + Math.floor(k / 7));
  });

  // Raqamlar marafoni: sonlar, telefon, narx, sana, vaqt, kodlar
  series('znm', s => `Raqamlar marafoni ${s + 1}`, () => "Telefon raqamlari, narxlar, sana va vaqt, kodlar: kundalik hayotdagi raqamlar.", 30, 15, (st, i) => {
    const r = rng(`${layoutId}nm${i}`), d = n => Array.from({ length: n }, () => Math.floor(r() * 10)).join(''), kind = i % 6, o = [];
    for (let k = 0; k < 9; k++) {
      if (kind === 0) o.push(d(4 + (i % 3)));
      else if (kind === 1) o.push(`+998 ${pick(r, ['90', '91', '93', '94', '97', '99', '33', '88'])} ${d(3)} ${d(2)} ${d(2)}`);
      else if (kind === 2) o.push(`${Math.floor(r() * 90) + 1} ${d(3)} ${L.script === 'en' ? 'USD' : convert("so'm", L.script)}`);
      else if (kind === 3) o.push(`${String(Math.floor(r() * 28) + 1).padStart(2, '0')}.${String(Math.floor(r() * 12) + 1).padStart(2, '0')}.${2000 + Math.floor(r() * 30)}`);
      else if (kind === 4) o.push(`${String(Math.floor(r() * 24)).padStart(2, '0')}:${String(Math.floor(r() * 60)).padStart(2, '0')}`);
      else o.push(`${pick(r, ['A', 'B', 'K', 'M', 'T'])}${d(2)}${pick(r, ['X', 'D', 'R', 'S'])}${d(3)}`);
    }
    const T = ['Sonlar', 'Telefon raqamlari', 'Narxlar', 'Sanalar', 'Vaqt', 'Kodlar'][kind];
    mk(st, `nm${i + 1}`, `${T} ${Math.floor(i / 6) + 1}`, 'words', 'text', sanitize(L, o.join(' ')), 10 + Math.floor(i / 6) * 2);
  });

  // Tinish belgilari marafoni: katta harf, vergul, nuqta, savol va undov
  series('zkm', s => `Gap va tinish belgilari ${s + 1}`, () => "Katta harf bilan boshlanadigan gaplar, vergul, nuqta, savol va undov belgilari.", 30, 15, (st, i) => {
    const r = rng(`${layoutId}km${i}`), o = []; for (let k = 0; k < 3 + Math.floor(i / 8); k++) o.push(pseudoSent(r));
    mk(st, `km${i + 1}`, `Gaplar ${i + 1}`, 'words', 'text', sanitize(L, o.join(' ')), 16 + Math.floor(i / 5));
  });

  // Matn marafoni: haqiqiy gaplar va hosil qilingan gaplar, uzunligi asta-sekin oshadi
  series('ztm', s => `Matn marafoni ${s + 1}`, s => `Uzun matnlar: ${s === 0 ? 'qisqa' : s < 3 ? "o'rtacha" : s < 5 ? 'uzun' : 'juda uzun'} parchalar bilan chidamlilik va tezlikni oshiring.`, 140, 20, (st, i) => {
    const r = rng(`${layoutId}tm${i}`), target = 180 + Math.round(i * 3.6); let s = '';
    const used = new Set(); while (s.length < target) { let x = sentsX.length && r() < 0.45 ? pick(r, sentsX) : pseudoSent(r); if (used.has(x)) x = pseudoSent(r); used.add(x); s += (s ? ' ' : '') + x; }
    mk(st, `tm${i + 1}`, `Matn ${i + 1}`, 'text', 'text', s, 20 + Math.floor(i / 6));
  });

  // Nazorat sinovlari: yulduz uchun qat'iy maqsad, aralash so'zlar
  series('zns', s => `Nazorat sinovlari ${s + 1}`, () => "Qisqa nazorat sinovlari: aniqlik va tezlikni o'lchang.", 40, 20, (st, i) => {
    const r = rng(`${layoutId}ns${i}`), target = 200 + i * 5, o = []; let len = 0;
    while (len < target) { const w = pick(r, realW); o.push(w); len += w.length + 1; }
    mk(st, `ns${i + 1}`, `Nazorat ${i + 1}`, 'words', 'text', cap(o.join(' ')) + '.', 20 + Math.floor(i / 3), { test: true });
  });

  // Tezlik darajalari
  {
    const st = { id: 'v', title: 'Tezlik darajalari', desc: "Uzun matnlar: tezlik maqsadi bosqichma-bosqich 20 dan 60 so'z/daqiqagacha oshadi.", lessons: [] };
    [20, 25, 30, 35, 40, 45, 50, 60].forEach((g, i) => {
      const text = testText(layoutId, ['hikoya', 'maqol', 'gap'][i % 3], 300 + i), len = Math.max(260, Math.round(g * 5.5));
      let cut = text.slice(0, len); const sp = cut.lastIndexOf(' '); if (sp > len * 0.6) cut = cut.slice(0, sp);
      mk(st, 'v' + (i + 1), g + " so'z/daqiqa", 'text', 'text', cut.trim(), g, { speed: true });
    });
    stages.push(st);
  }

  // Tezlik zinapoyasi: 50 pog'ona, 20 dan 118 so'z/daqiqagacha
  series('zsz', s => `Tezlik zinapoyasi ${s + 1}`, s => `${20 + s * 20}-${38 + s * 20} so'z/daqiqa maqsadlari: uzun matnlarda barqaror tezlik.`, 50, 10, (st, i) => {
    const g = 20 + i * 2, kinds = ['hikoya', 'maqol', 'gap'], text = testText(layoutId, kinds[i % 3], 500 + i), len = Math.min(720, Math.max(260, Math.round(g * 5.5)));
    let cut = text.slice(0, len); const sp = cut.lastIndexOf(' '); if (sp > len * 0.6) cut = cut.slice(0, sp);
    mk(st, 'sz' + (i + 1), `${g} so'z/daqiqa`, 'text', 'text', cut.trim(), g, { speed: true });
  });

  const lessons = []; const byId = {};
  stages.forEach(s => s.lessons.forEach(l => { l.n = lessons.length + 1; lessons.push(l); byId[l.id] = l; }));
  return (courses[layoutId] = { layoutId, stages, lessons, byId });
}

function srcOf(L) { return L.script === 'en' ? { mq: EN_SENT, gp: T1_PHRASES, hk: EN_STORIES } : { mq: MAQOLLAR, gp: GAPLAR, hk: HIKOYALAR }; }
/* Test matni uchun oqim (vaqtli sinov, erkin mashq) */
export function testText(layoutId, kind, seed) {
  const L = LAYOUTS[layoutId]; const r = rng(layoutId + kind + seed);
  const conv = a => a.map(s => sanitize(L, convert(s, L.script)));
  const SR = srcOf(L);
  if (kind === 'maqol') return shuffle(conv(SR.mq), r).join(' ') + ' ' + shuffle(conv(SR.gp), r).join(' ');
  if (kind === 'gap') return shuffle(conv(SR.gp), r).join(' ') + ' ' + shuffle(conv(SR.mq), r).join(' ');
  if (kind === 'hikoya') return shuffle(conv(SR.hk), r).join(' ') + ' ' + shuffle(conv(SR.gp), r).join(' ');
  const p = pool(L); const o = []; for (let i = 0; i < 260; i++) o.push(pick(r, p)); return o.join(' ');
}
function shuffle(a, r) { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }
export { sanitize };

/* Dinamik dars matni: zaif tugma va juftliklardan. stats = {keys, pairs} (Store.data bo'yicha) */
export function dynamicText(layoutId, stats, salt = 0) {
  const L = LAYOUTS[layoutId], r = rng(layoutId + 'dyn' + salt), keys = stats.keys || {}, pairs = stats.pairs || {};
  const avg = o => { const v = Object.values(o).filter(x => x.c >= 3); return v.length ? v.reduce((a, x) => a + x.ms / x.c, 0) / v.length : 250; };
  const ak = avg(keys), ap = avg(pairs);
  const sc = (x, a) => (x.e / Math.max(1, x.n)) * 4 + (x.c >= 2 ? (x.ms / x.c) / a : 1) - 1;
  const wkc = Object.entries(keys).filter(([c, x]) => x.n >= 3 && isLetter(c) && L.char[c]).sort((a, b) => sc(b[1], ak) - sc(a[1], ak)).slice(0, 4).map(x => x[0]);
  const wkp = Object.entries(pairs).filter(([p, x]) => x.n >= 2 && [...p].every(c => isLetter(c) && L.char[c])).sort((a, b) => sc(b[1], ap) - sc(a[1], ap)).slice(0, 4).map(x => x[0]);
  const P = pool(L), lines = [];
  const items = [...wkp, ...wkc];
  if (!items.length) return null;
  for (const it of items) {
    const ws = P.filter(w => w.includes(it)), pick4 = []; for (let i = 0; i < 4 && ws.length; i++) pick4.push(pick(r, ws));
    lines.push([it, it, it].join(' ') + (pick4.length ? ' ' + pick4.join(' ') : ' ' + [...Array(3)].map(() => it + pick(r, [...wkc, ...it]) + it).join(' ')));
  }
  return lines.join(' ').replace(/\s+/g, ' ').trim();
}
