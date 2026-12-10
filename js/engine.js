/* Yozish sessiyasi, ko'rsatkichlar, yulduz hisobi va xato tahlili (UI'dan mustaqil). */
import { LAYOUTS, FINGER_NAME, ROW_NAME, fingerOf } from './layouts.js';

export class Session {
  constructor(text, opts = {}) {
    this.text = text; this.pos = 0; this.total = 0; this.errors = 0;
    this.limit = opts.limit || 0;           // soniya (vaqtli sinov), 0 = matn tugaguncha
    this.start = null; this.end = null; this.done = false;
    this.errMap = {};                       // kutilgan belgi -> {n, e, wrong:{...}}
    this.log = [];                          // [{t, exp, got, ok}]
  }
  get expected() { return this.text[this.pos]; }
  type(ch, now = performance.now()) {
    if (this.done) return { ok: false, done: true };
    if (this.start === null) this.start = now;
    const exp = this.text[this.pos];
    const rec = (this.errMap[exp] = this.errMap[exp] || { n: 0, e: 0, wrong: {} });
    rec.n++; this.total++;
    const ok = ch === exp;
    this.log.push({ t: Math.round(now - this.start), exp, got: ch, ok });
    if (ok) {
      this.pos++;
      if (this.pos >= this.text.length) this.finish(now);
    } else { this.errors++; rec.e++; rec.wrong[ch] = (rec.wrong[ch] || 0) + 1; }
    return { ok, done: this.done, exp };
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
  stats(now = performance.now()) {
    const sec = this.elapsed(now);
    const min = Math.max(sec, 1) / 60;               // 1 soniyadan kam vaqtda tezlik oshib ketmasin
    const wpm = sec > 0 ? (this.pos / 5) / min : 0;   // sof tezlik: faqat to'g'ri yozilgan belgilar
    const acc = this.total ? ((this.total - this.errors) / this.total) * 100 : 100;
    return { sec, wpm, acc, errors: this.errors, total: this.total, typed: this.pos, done: this.done };
  }
}

/* Yulduz: 0 = qayta urinish (aniqlik < 80%), 1..5 */
export function starsFor(s, goal) {
  if (!s.done || s.total === 0 || s.acc < 80) return 0;
  if (s.acc >= 97 && s.wpm >= goal) return 5;
  if (s.acc >= 95 && s.wpm >= goal * 0.75) return 4;
  if (s.acc >= 93 && s.wpm >= goal * 0.5) return 3;
  if (s.acc >= 90) return 2;
  return 1;
}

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
