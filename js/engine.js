/* Yozish sessiyasi, ko'rsatkichlar, yulduz hisobi va xato tahlili (UI'dan mustaqil). */
import { LAYOUTS, FINGER_NAME, ROW_NAME, fingerOf } from './layouts.js';

export class Session {
  /* opts: limit (soniya), block (xatoda to'xtash: true), backspace (tuzatish: block=false bo'lsa) */
  constructor(text, opts = {}) {
    this.text = text; this.pos = 0; this.total = 0; this.errors = 0;
    this.limit = opts.limit || 0;           // soniya (vaqtli sinov), 0 = matn tugaguncha
    this.block = opts.block !== false;      // true: to'g'ri tugma bosilmaguncha o'tmaydi
    this.start = null; this.end = null; this.done = false;
    this.errMap = {};                       // kutilgan belgi -> {n, e, ms, c, wrong}
    this.pairMap = {};                      // juftlik "ab" -> {n, e, ms, c}
    this.typedArr = [];                     // block=false rejimda yozilgan belgilar
    this.log = [];                          // [{t, exp, got, ok}]
    this.lastT = null; this.prev = null; this.fixes = 0; this.nobs = !!opts.nobs;
  }
  get expected() { return this.text[this.pos]; }
  type(ch, now = performance.now()) {
    if (this.done) return { ok: false, done: true };
    if (this.start === null) this.start = now;
    const exp = this.text[this.pos];
    const rec = (this.errMap[exp] = this.errMap[exp] || { n: 0, e: 0, ms: 0, c: 0, wrong: {} });
    const pk = this.prev ? this.prev + exp : null;
    const pr = pk ? (this.pairMap[pk] = this.pairMap[pk] || { n: 0, e: 0, ms: 0, c: 0 }) : null;
    rec.n++; this.total++; if (pr) pr.n++;
    const ok = ch === exp, dt = this.lastT === null ? null : now - this.lastT;
    this.lastT = now;
    this.log.push({ t: Math.round(now - this.start), exp, got: ch, ok });
    if (ok) {
      if (dt !== null && dt < 2500) { rec.ms += dt; rec.c++; if (pr) { pr.ms += dt; pr.c++; } }
      if (!this.block) this.typedArr[this.pos] = ch;
      this.pos++; this.prev = exp;
      if (this.pos >= this.text.length) this.finish(now);
    } else {
      this.errors++; rec.e++; rec.wrong[ch] = (rec.wrong[ch] || 0) + 1; if (pr) pr.e++;
      if (!this.block) { this.typedArr[this.pos] = ch; this.pos++; this.prev = exp; if (this.pos >= this.text.length) this.finish(now); }
    }
    return { ok, done: this.done, exp };
  }
  /* Backspace: faqat block=false rejimda */
  back() {
    if (this.block || this.nobs || this.done || this.pos <= 0) return false;
    this.pos--; this.typedArr.length = this.pos; this.fixes++; this.prev = this.text[this.pos - 1] || null; return true;
  }
  tick(now = performance.now()) {
    if (this.limit && this.start !== null && !this.done && (now - this.start) / 1000 >= this.limit) this.finish(this.start + this.limit * 1000);
    return this.done;
  }
  finish(now = performance.now()) { this.done = true; this.end = now; }
  elapsed(now = performance.now()) {
    if (this.start === null) return 0;
    let e = ((this.end ?? now) - this.start) / 1000;
    if (this.limit) e = Math.min(e, this.limit);
    return e;
  }
  /* correct: oxirgi matndagi to'g'ri belgilar soni (tuzatishlardan keyin) */
  correct() {
    if (this.block) return this.pos;
    let c = 0; for (let i = 0; i < this.pos; i++) if (this.typedArr[i] === this.text[i]) c++; return c;
  }
  stats(now = performance.now()) {
    const sec = this.elapsed(now);
    const min = Math.max(sec, 1) / 60;               // 1 soniyadan kam vaqtda tezlik oshib ketmasin
    const cor = this.correct();
    const wpm = sec > 0 ? (cor / 5) / min : 0;        // sof tezlik: faqat to'g'ri belgilar (5 urish = 1 so'z)
    const real = this.total ? ((this.total - this.errors) / this.total) * 100 : 100;       // Real accuracy: xom, tuzatilmagan
    const acc = this.block ? real : (this.pos ? (cor / this.pos) * 100 : 100);                // Accuracy: tuzatishlar hisobga olingan
    return { sec, wpm, acc, real, errors: this.errors, total: this.total, typed: this.pos, done: this.done, fixes: this.fixes };
  }
}

/* Yulduz (1-5). o: {goal (WPM), minAcc (1 yulduz uchun), len (matn uzunligi)}
   0 = qayta urinish. 5 yulduz = tezlik maqsadi + deyarli xatosiz. Perfect = maqsadning 2.5 baravari. */
export function starsFor(s, goal, o = {}) {
  if (!s.done || s.total === 0) return 0;
  const minAcc = o.minAcc || 80, p = goal ? s.wpm / goal : 1, a = s.real !== undefined ? Math.min(s.acc, s.real + 6) : s.acc;
  const top = (o.len || 100) < 60 ? 99 : 98;
  if (a < minAcc) return 0;
  if (a >= top && p >= 1) return 5;
  if (a >= 96 && p >= 0.85) return 4;
  if (a >= 93 && p >= 0.6) return 3;
  if (a >= minAcc + 3 && p >= 0.4) return 2;
  return 1;
}
export const isPerfect = (s, goal) => s.done && goal > 0 && s.wpm >= goal * 2.5 && s.acc >= 98;
/* Dars bo'yicha minimal aniqlik: boshida past, keyin oshadi */
export const minAccFor = n => Math.min(90, 75 + Math.floor(n / 8));

/* Xato tahlili: eng ko'p xato qilingan belgilar va qisqa maslahat */
export function analyze(session, layoutId, limit = 4) {
  const L = LAYOUTS[layoutId];
  return Object.entries(session.errMap)
    .filter(([, r]) => r.e > 0)
    .sort((a, b) => b[1].e - a[1].e || b[1].e / b[1].n - a[1].e / a[1].n)
    .slice(0, limit)
    .map(([ch, r]) => {
      const info = L.char[ch] || null;
      const wrong = Object.entries(r.wrong).sort((a, b) => b[1] - a[1])[0];
      return { ch, errors: r.e, attempts: r.n, wrong: wrong && wrong[0], tip: tip(L, ch, info, wrong && wrong[0]) };
    });
}

export function tip(L, ch, info, wrong) {
  if (ch === ' ') return "Bo'sh joy: har doim bosh barmoq bilan, qo'lni ko'tarmasdan bosing.";
  if (!info) return "Bu belgini sekinroq, diqqat bilan yozing.";
  const f = fingerOf(info.code), row = L.rowOf(info.code);
  let s = `«${ch}» — ${FINGER_NAME[f]}, ${ROW_NAME[row]}.`;
  if (info.shift) s += ' Katta harf/belgi: boshqa qo\'l kichik barmog\'i bilan Shift\'ni bosing.';
  if (wrong && wrong !== ch) s += ` Ko'pincha «${wrong}» bosildi: qo'shni tugma bilan adashyapsiz, barmoqni o'z ustunida tuting.`;
  else s += " Barmoqni bosgandan keyin bosh qatordagi joyiga qaytaring.";
  return s;
}
