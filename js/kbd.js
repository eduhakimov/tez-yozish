/* Ekran klaviaturasi va qo'l ko'rsatmasi (SVG). */
import { LAYOUTS, ROWS, fingerOf } from './layouts.js';

const isLetter = c => /\p{L}/u.test(c);
const esc = c => String(c).replace(/[&<>"]/g, m => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[m]));

export function renderKeyboard(el, layoutId) {
  const L = LAYOUTS[layoutId];
  const key = (code, w, label, cls = '') => `<div class="key ${cls}" data-code="${code}" style="--w:${w}">${label}</div>`;
  const up = b => isLetter(b) ? b.toUpperCase() : b;
  const lab = code => { const [b, s] = L.map[code]; return `<span data-b="${esc(up(b))}" data-s="${esc(up(s || b))}">${esc(up(b))}</span>`; };
  const typed = (code, w) => key(code, w, lab(code), 'f-' + fingerOf(code));
  const row0 = ROWS[0].map(c => typed(c, 1)).join('') + key('Backspace', 2, '⌫', 'k-sp');
  const row1 = key('Tab', 1.5, 'Tab', 'k-sp') + ROWS[1].slice(0, 12).map(c => typed(c, 1)).join('') + typed('Backslash', 1.5);
  const row2 = key('CapsLock', 1.8, 'Caps', 'k-sp') + ROWS[2].map(c => typed(c, 1)).join('') + key('Enter', 2.2, '↵', 'k-sp');
  const row3 = key('ShiftLeft', 2.3, 'Shift', 'k-sp f-lp') + ROWS[3].map(c => typed(c, 1)).join('') + key('ShiftRight', 2.7, 'Shift', 'k-sp f-rp');
  const row4 = key('Space', 6, '', 'f-th');
  el.innerHTML = `<div class="kb">${[row0, row1, row2, row3, row4].map((r, i) => `<div class="kr kr${i}">${r}</div>`).join('')}</div>`;
  const map = {};
  el.querySelectorAll('.key').forEach(k => { map[k.dataset.code] = k; });
  /* sensorli ekran: tugmani bosish = yozish. api.onTap ni TypingRun o'rnatadi */
  el.addEventListener('pointerdown', e => {
    const k = e.target.closest('.key'); if (!k || !api.onTap || e.pointerType === 'mouse') return;
    e.preventDefault(); k.classList.add('tap'); setTimeout(() => k.classList.remove('tap'), 140); api.onTap(k.dataset.code);
  });
  const api = {
    onTap: null,
    /* bir bosishlik Shift: yoqilganda tugmalardagi belgilar almashadi */
    shift(on) { el.classList.toggle('sh', !!on); el.querySelectorAll('.key span[data-b]').forEach(s => { s.textContent = on ? s.dataset.s : s.dataset.b; }); },
    clear() { el.querySelectorAll('.key.next,.key.intro,.key.hold').forEach(k => k.classList.remove('next', 'intro', 'hold')); },
    /* Shift kabi ushlab turiladigan tugma alohida ko'rinishda (hold), bosiladigan tugma (next) */
    next(codes) { this.clear(); codes.forEach(c => map[c] && map[c].classList.add(/^Shift/.test(c) ? 'hold' : 'next')); },
    intro(codes) { this.clear(); codes.forEach(c => map[c] && map[c].classList.add('intro')); },
    err(code) { const k = map[code]; if (!k) return; k.classList.remove('bad'); void k.offsetWidth; k.classList.add('bad'); setTimeout(() => k.classList.remove('bad'), 380); },
    press(code) { const k = map[code]; if (!k || k.classList.contains('held')) return; k.classList.add('down'); setTimeout(() => k.classList.remove('down'), 110); },
    /* jismoniy tugma bosib turilganda ekrandagi tugma ham bosilgan holda turadi */
    held(code, on) { const k = map[code]; if (k) k.classList.toggle('held', !!on); },
    release() { el.querySelectorAll('.key.held').forEach(k => k.classList.remove('held')); }
  };
  return api;
}

/* Qo'llar: har barmoq alohida guruh (<g class="fw">), ichida shakl.
   Holatlar: on = navbatdagi barmoq, hold = ushlab turadigan barmoq (Shift), dn = hozir bosilgan, anc = langar. */
const FING = {
  lp: [64, 58], lr: [116, 78], lm: [168, 90], li: [220, 78],
  ri: [380, 78], rm: [432, 90], rr: [484, 78], rp: [536, 58]
};
export function renderHands(el) {
  const top = 100;
  let s = `<svg class="hands" viewBox="0 0 600 160" role="img" aria-hidden="true">
  <path class="palm" d="M38 160 V112 Q38 92 58 92 H230 Q250 92 250 112 V160Z"/>
  <path class="palm" d="M562 160 V112 Q562 92 542 92 H370 Q350 92 350 112 V160Z"/>`;
  for (const [f, [x, h]] of Object.entries(FING)) s += `<g class="fw" data-f="${f}"><rect class="fg" x="${x - 19}" y="${top - h}" width="38" height="${h + 14}" rx="19"/><ellipse class="nail" cx="${x}" cy="${top - h + 17}" rx="9" ry="10"/></g>`;
  s += `<g class="fw" data-f="th" data-side="l"><rect class="fg" x="231" y="74" width="38" height="74" rx="19" transform="rotate(38 250 142)"/></g>`;
  s += `<g class="fw" data-f="th" data-side="r"><rect class="fg" x="331" y="74" width="38" height="74" rx="19" transform="rotate(-38 350 142)"/></g>`;
  s += '</svg>';
  el.innerHTML = s;
  const all = [...el.querySelectorAll('.fw')];
  const side = code => /Left$/.test(code) ? 'l' : /Right$/.test(code) ? 'r' : '';
  return {
    /* fingers: bosadigan barmoqlar; hold: ushlab turadigan barmoq (masalan Shift uchun jimjiloq) */
    set(fingers, hold) { all.forEach(n => { const f = n.dataset.f; n.classList.toggle('hold', !!hold && f === hold); n.classList.toggle('on', fingers.includes(f) && f !== hold); }); },
    clear() { all.forEach(n => n.classList.remove('on', 'hold', 'dn')); },
    /* jismoniy tugma bosilganda barmoq pastga tushadi, qo'yib yuborilganda qaytadi */
    down(f, on) { all.forEach(n => { if (n.dataset.f === f) n.classList.toggle('dn', !!on); }); },
    release() { all.forEach(n => n.classList.remove('dn')); },
    /* langar: bu barmoq bosh qatorda tinch turadi */
    anchor(f) { all.forEach(n => n.classList.toggle('anc', !!f && n.dataset.f === f)); },
    /* qo'l yo'riqnomasi rejimi: both | left | right */
    mode(m) { el.classList.remove('hm-left', 'hm-right'); if (m === 'left') el.classList.add('hm-left'); else if (m === 'right') el.classList.add('hm-right'); }
  };
}

/* Keyboard Mastery: har tugma rangi tezlik/aniqlikka qarab. data: belgi -> {n,e,ms,c} */
export function renderHeat(el, layoutId, data) {
  renderKeyboard(el, layoutId);
  const L = LAYOUTS[layoutId];
  const speeds = Object.values(data).filter(x => x.c >= 3).map(x => x.ms / x.c).sort((a, b) => a - b);
  const med = speeds.length ? speeds[Math.floor(speeds.length / 2)] : 300;
  el.querySelectorAll('.key[data-code]').forEach(k => {
    const m = L.map[k.dataset.code]; if (!m) return;
    const d = data[m[0]] || (m[1] && data[m[1]]); if (!d || d.n < 3) { k.classList.add('hz'); return; }
    const err = d.e / d.n, sp = d.c >= 2 ? (d.ms / d.c) / med : 1;
    k.classList.add('hm'); k.style.setProperty('--hc', err > 0.08 ? '#fb7185' : sp < 0.85 ? '#34d399' : sp < 1.25 ? '#38bdf8' : '#fbbf24');
    k.style.setProperty('--ha', String(Math.min(1, 0.35 + Math.min(0.6, err * 3 + Math.abs(1 - sp) * 0.4))));
    k.title = (d.c ? Math.round(12000 / (d.ms / d.c)) + ' WPM · ' : '') + Math.round((1 - err) * 100) + '%';
  });
}
