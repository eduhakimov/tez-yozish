/* Ekran klaviaturasi va qo'l ko'rsatmasi (SVG). */
import { LAYOUTS, ROWS, fingerOf } from './layouts.js';

const isLetter = c => /\p{L}/u.test(c);

export function renderKeyboard(el, layoutId) {
  const L = LAYOUTS[layoutId];
  const key = (code, w, label, cls = '') => `<div class="key ${cls}" data-code="${code}" style="--w:${w}">${label}</div>`;
  const lab = code => { const b = L.map[code][0]; return `<span>${isLetter(b) ? b.toUpperCase() : b}</span>`; };
  const typed = (code, w) => key(code, w, lab(code), 'f-' + fingerOf(code));
  const row0 = ROWS[0].map(c => typed(c, 1)).join('') + key('Backspace', 2, '⌫', 'k-sp');
  const row1 = key('Tab', 1.5, 'Tab', 'k-sp') + ROWS[1].slice(0, 12).map(c => typed(c, 1)).join('') + typed('Backslash', 1.5);
  const row2 = key('CapsLock', 1.8, 'Caps', 'k-sp') + ROWS[2].map(c => typed(c, 1)).join('') + key('Enter', 2.2, '↵', 'k-sp');
  const row3 = key('ShiftLeft', 2.3, 'Shift', 'k-sp f-lp') + ROWS[3].map(c => typed(c, 1)).join('') + key('ShiftRight', 2.7, 'Shift', 'k-sp f-rp');
  const row4 = key('Space', 6, '', 'f-th');
  el.innerHTML = `<div class="kb">${[row0, row1, row2, row3, row4].map((r, i) => `<div class="kr kr${i}">${r}</div>`).join('')}</div>`;
  const map = {};
  el.querySelectorAll('.key').forEach(k => { map[k.dataset.code] = k; });
  return {
    clear() { el.querySelectorAll('.key.next,.key.intro').forEach(k => k.classList.remove('next', 'intro')); },
    next(codes) { this.clear(); codes.forEach(c => map[c] && map[c].classList.add('next')); },
    intro(codes) { this.clear(); codes.forEach(c => map[c] && map[c].classList.add('intro')); },
    err(code) { const k = map[code]; if (!k) return; k.classList.remove('bad'); void k.offsetWidth; k.classList.add('bad'); setTimeout(() => k.classList.remove('bad'), 380); },
    press(code) { const k = map[code]; if (!k) return; k.classList.add('down'); setTimeout(() => k.classList.remove('down'), 90); }
  };
}

/* Qo'llar: har barmoq alohida shakl; faol barmoq yoritiladi */
const FING = {
  lp: [70, 54], lr: [126, 72], lm: [182, 82], li: [238, 72],
  ri: [362, 72], rm: [418, 82], rr: [474, 72], rp: [530, 54]
};
export function renderHands(el) {
  const base = 132;
  let s = `<svg class="hands" viewBox="0 0 600 150" role="img" aria-hidden="true">
  <path class="palm" d="M48 ${base} Q40 90 58 78 L262 78 Q292 96 292 ${base}Z"/>
  <path class="palm" d="M552 ${base} Q560 90 542 78 L338 78 Q308 96 308 ${base}Z"/>`;
  for (const [f, [x, h]] of Object.entries(FING)) s += `<rect class="fg" data-f="${f}" x="${x - 19}" y="${base - 54 - h}" width="38" height="${h + 8}" rx="19"/>`;
  s += `<rect class="fg" data-f="th" data-side="l" x="276" y="${base - 44}" width="40" height="56" rx="20" transform="rotate(-28 296 ${base})"/>`;
  s += `<rect class="fg" data-f="th" data-side="r" x="284" y="${base - 44}" width="40" height="56" rx="20" transform="rotate(28 304 ${base})"/>`;
  s += '</svg>';
  el.innerHTML = s;
  const all = [...el.querySelectorAll('.fg')];
  return {
    set(fingers) { all.forEach(n => n.classList.toggle('on', fingers.includes(n.dataset.f))); },
    clear() { all.forEach(n => n.classList.remove('on')); },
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
