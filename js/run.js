/* Yozish jarayoni: matnni ko'rsatadi, tugma bosishlarini qabul qiladi, klaviatura va qo'l ko'rsatmasini boshqaradi. */
import { LAYOUTS, fingerOf } from './layouts.js';
import { Session } from './engine.js';
import { t } from './i18n.js';

const isLetter = c => /\p{L}/u.test(c);
let actx = null;
export function beep(kind, on) {
  if (!on) return;
  try {
    actx = actx || new (window.AudioContext || window.webkitAudioContext)();
    const o = actx.createOscillator(), g = actx.createGain();
    o.type = kind === 'err' ? 'square' : 'sine';
    o.frequency.value = kind === 'err' ? 150 : kind === 'done' ? 880 : 520;
    g.gain.value = 0.0001; g.gain.exponentialRampToValueAtTime(kind === 'err' ? 0.06 : 0.04, actx.currentTime + 0.005);
    g.gain.exponentialRampToValueAtTime(0.0001, actx.currentTime + (kind === 'done' ? 0.25 : 0.07));
    o.connect(g); g.connect(actx.destination); o.start(); o.stop(actx.currentTime + 0.27);
  } catch (e) { /* ovoz ishlamadi */ }
}

export class TypingRun {
  constructor(o) {
    Object.assign(this, { view: 'text', limit: 0, onFinish() {}, onTick() {}, onEnter() {}, onEscape() {}, sound: true, inputMode: 'physical', block: true, visual: false }, o);
    this.L = LAYOUTS[this.layoutId];
    this.sess = new Session(this.text, { limit: this.limit, block: this.block !== false, nobs: !!this.nobs });
    this.touch = matchMedia('(pointer: coarse)').matches;
    this.build();
    if (this.kbd) { this.kbd.onTap = code => this.tap(code); this.kbd.shift && this.kbd.shift(false); }
  }
  build() {
    const box = this.el;
    box.innerHTML = `<div class="txt ${this.view === 'cards' ? 'cards' : 'flow'}" id="txt" tabindex="-1"></div>
      <input class="cap" id="cap" type="text" inputmode="text" autocomplete="off" autocorrect="off" autocapitalize="off" spellcheck="false" aria-label="typing">
      <div class="focushint" id="fh">${t('focus_hint')}</div><div class="caps-warn" id="cw" hidden>${t('caps')}</div>`;
    this.txt = box.querySelector('#txt'); this.cap = box.querySelector('#cap'); this.fh = box.querySelector('#fh'); this.cw = box.querySelector('#cw');
    if (this.view === 'cards') {
      /* butun matn bir vaqtda ko'rinadi (TypingClub kabi): kartalar so'z-so'z qatorlarga joylashadi, faqat holati o'zgaradi */
      this.txt.classList.toggle('dense', this.text.length > 40);
      let h = '';
      this.text.split(/(?<= )/).forEach(w => { h += '<span class="cw">' + [...w].map(c => `<div class="card">${c === ' ' ? '␣' : this.esc(c)}<b>✓</b></div>`).join('') + '</span>'; });
      this.txt.innerHTML = h; this.cards = [...this.txt.querySelectorAll('.card')];
    }
    if (this.view === 'text') {
      let h = '';
      this.text.split(/(?<= )/).forEach((w, wi, arr) => { h += '<span class="w">' + [...w].map(c => `<i>${c === ' ' ? '&nbsp;' : this.esc(c)}</i>`).join('') + '</span>'; });
      this.txt.innerHTML = h; this.chars = [...this.txt.querySelectorAll('i')];
    }
    this.onKey = e => { this.hold(e.code, true); this.key(e); };
    this.onUp = e => this.hold(e.code, false);
    this.onBlur = () => { this.kbd && this.kbd.release(); this.hands && this.hands.release && this.hands.release(); };
    document.addEventListener('keydown', this.onKey);
    document.addEventListener('keyup', this.onUp);
    window.addEventListener('blur', this.onBlur);
    this.cap.addEventListener('input', () => { const v = this.cap.value; this.cap.value = ''; [...v].forEach(c => this.process(c, (this.L.char[c] || {}).code)); });
    this.cap.addEventListener('focus', () => this.fh.classList.remove('show'));
    this.cap.addEventListener('blur', () => { if (!this.sess.done) this.fh.classList.add('show'); });
    box.addEventListener('pointerdown', () => setTimeout(() => this.cap.focus({ preventScroll: true }), 0));
    this.cap.focus({ preventScroll: true });
    /* sensorli qurilma: tizim klaviaturasi ochilmaydi, ekrandagi tugmalar bosiladi */
    if (this.touch) { this.cap.setAttribute('inputmode', 'none'); this.fh.hidden = true; }
    else if (!document.hasFocus()) this.fh.classList.add('show');
    this.timer = setInterval(() => this.tickUI(), 200);
    this.refresh(true);
  }
  esc(c) { return c === '<' ? '&lt;' : c === '>' ? '&gt;' : c === '&' ? '&amp;' : c; }
  /* jismoniy tugma bosib turilgan vaqt davomida ekrandagi tugma va barmoq ham bosilgan holatda turadi */
  hold(code, on) {
    if (!code || this.sess.done) { if (!on) this.onBlur(); return; }
    this.kbd && this.kbd.held && this.kbd.held(code, on);
    if (this.hands && this.hands.down) this.hands.down(code === 'ShiftLeft' ? 'lp' : code === 'ShiftRight' ? 'rp' : fingerOf(code), on);
  }
  tap(code) {
    if (this.sess.done) return;
    if (/^Shift/.test(code)) { this.shiftOn = !this.shiftOn; this.kbd.shift(this.shiftOn); return; }
    if (code === 'Backspace') { if (this.sess.back()) { this.refresh(); this.tickUI(); } return; }
    const m = this.L.map[code]; if (!m) return;
    const ch = this.shiftOn ? (m[1] || m[0]) : m[0];
    if (this.shiftOn) { this.shiftOn = false; this.kbd.shift(false); }
    this.process(ch, code);
  }
  destroy() { if (this.kbd) this.kbd.onTap = null; document.removeEventListener('keydown', this.onKey); document.removeEventListener('keyup', this.onUp); window.removeEventListener('blur', this.onBlur); this.onBlur(); clearInterval(this.timer); }
  targetOf(ch) {
    const info = this.L.char[ch]; if (!info) return { codes: [], fingers: [] };
    const f = fingerOf(info.code); const codes = [info.code]; const fingers = [f];
    let hold = null;
    if (info.shift) { const right = ['lp', 'lr', 'lm', 'li'].includes(f); codes.push(right ? 'ShiftRight' : 'ShiftLeft'); hold = right ? 'rp' : 'lp'; fingers.push(hold); }
    return { codes, fingers, hold };
  }
  refresh(first) {
    const s = this.sess;
    if (this.view === 'cards') {
      this.cards.forEach((n, i) => { const c = 'card' + (i < s.pos ? ' done' : i === s.pos ? ' cur' : ''); if (n.className !== c) n.className = c; });
    } else {
      this.chars.forEach((n, i) => { const c = i < s.pos ? (!s.block && s.typedArr[i] !== this.text[i] ? 'wrong' : 'done') : i === s.pos ? 'cur' : ''; if (n.className !== c) n.className = c; });
      const cur = this.chars[Math.min(s.pos, this.chars.length - 1)];
      if (cur) { const lh = parseFloat(getComputedStyle(this.txt).lineHeight) || 40; const li = Math.round(cur.parentElement.offsetTop / lh); this.txt.scrollTop = Math.max(0, li - 1) * lh; }
    }
    if (!s.done) {
      const tg = this.targetOf(s.expected);
      if (this.kbd) this.kbd.next(tg.codes);
      if (this.hands) this.hands.set(tg.fingers, tg.hold, tg.codes);
    } else { this.kbd && this.kbd.clear(); this.hands && this.hands.clear(); }
  }
  charFromEvent(e) {
    const L = this.L;
    if (e.ctrlKey || e.metaKey) return null;
    if (e.altKey && !(e.getModifierState && e.getModifierState('AltGraph'))) return null;
    if (this.inputMode === 'physical' && e.code && L.map[e.code]) {
      const [b, s] = L.map[e.code]; let c = e.shiftKey ? s : b;
      if (isLetter(b) && e.getModifierState && e.getModifierState('CapsLock')) c = e.shiftKey ? b : s;
      return { ch: c, code: e.code };
    }
    if (e.key && [...e.key].length === 1) return { ch: e.key, code: (L.char[e.key] || {}).code };
    return null;
  }
  key(e) {
    if (e.key === 'Escape') { this.onEscape(); return; }
    if (e.key === 'Enter') { this.onEnter(e); if (this.sess.done) return; }
    if (this.sess.done) return;
    if (e.getModifierState) this.cw.hidden = !e.getModifierState('CapsLock');
    if (e.key === 'Backspace' || e.key === 'Tab') { if (e.key === 'Backspace') { e.preventDefault(); if (this.sess.back()) { this.refresh(); this.tickUI(); } } return; }
    if (e.keyCode === 229 || e.key === 'Unidentified' || e.key === 'Process') return;      // mobil klaviatura: 'input' hodisasi ishlaydi
    const r = this.charFromEvent(e); if (!r) return;
    if (document.activeElement && /^(TEXTAREA|SELECT)$/.test(document.activeElement.tagName)) return;
    e.preventDefault();
    this.process(r.ch, r.code);
  }
  process(ch, code) {
    const s = this.sess; if (s.done) return;
    const res = s.type(ch);
    if (res.ok) { beep('ok', this.sound); this.kbd && this.kbd.press(code); if (this.visual) this.flash('ok'); }
    else {
      beep('err', this.sound); this.kbd && this.kbd.err(code); if (this.visual) this.flash('bad');
      const el = this.view === 'text' ? this.chars[s.pos] : this.cards[s.pos];
      if (el) { el.classList.remove('shake'); void el.offsetWidth; el.classList.add('shake'); }
    }
    this.refresh();
    if (s.done) this.finish();
    this.tickUI();
  }
  flash(k) { const b = this.txt; b.classList.remove('fl-ok', 'fl-bad'); void b.offsetWidth; b.classList.add('fl-' + k); }
  tickUI() {
    const s = this.sess; s.tick();
    this.onTick(s.stats(), s);
    if (s.done && !this.finished) this.finish();
  }
  finish() {
    if (this.finished) return; this.finished = true; clearInterval(this.timer);
    beep('done', this.sound); this.refresh();
    setTimeout(() => this.onFinish(this.sess.stats(), this.sess), 350);
  }
}
