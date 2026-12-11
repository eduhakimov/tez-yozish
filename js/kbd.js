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

/* Qo'llar: klaviatura ustida yotgan chiziqli qo'l. Barmoq uchlari bosh qator tugmalarida turadi,
   navbatdagi barmoq kerakli tugmaga cho'ziladi, qo'l esa biroz u tomonga suriladi.
   Shakllar tugmalarning haqiqiy joyidan hisoblanadi (rasm fayli yo'q).
   Holatlar: on = navbatdagi barmoq, hold = ushlab turadigan barmoq (Shift), dn = hozir bosilgan, anc = langar. */
const HOME = { lp: 'KeyA', lr: 'KeyS', lm: 'KeyD', li: 'KeyF', ri: 'KeyJ', rm: 'KeyK', rr: 'KeyL', rp: 'Semicolon' };
/* asos eni, uzunlik, asosning tashqariga siljishi, uch eni (tugma qadami birligida).
   Kaft keng, barmoqlar uchiga qarab yaqinlashadi: qo'lga tepadan, bilak tomondan qaralgandek. */
const FSHAPE = { p: [.88, 2.02, 1.2, .7], r: [1.0, 2.5, 1.04, .8], m: [1.04, 2.66, .9, .84], i: [1.04, 2.5, .74, .84] };
const HSET = { l: ['lp', 'lr', 'lm', 'li'], r: ['rp', 'rr', 'rm', 'ri'] };          // tashqi barmoqdan ichkiga
const r1 = n => Math.round(n * 10) / 10;
/* nuqtalar orqali silliq egri chiziq (Catmull-Rom) */
function spline(P) {
  let d = `M${r1(P[0][0])} ${r1(P[0][1])}`;
  for (let i = 0; i < P.length - 1; i++) {
    const p0 = P[i - 1] || P[i], p1 = P[i], p2 = P[i + 1], p3 = P[i + 2] || p2;
    d += `C${r1(p1[0] + (p2[0] - p0[0]) / 6)} ${r1(p1[1] + (p2[1] - p0[1]) / 6)} ${r1(p2[0] - (p3[0] - p1[0]) / 6)} ${r1(p2[1] - (p3[1] - p1[1]) / 6)} ${r1(p2[0])} ${r1(p2[1])}`;
  }
  return d;
}
/* Barmoq: asosi (a, b), uchi c. O'q chizig'i biroz egilgan, bo'g'imlarda sal qalinlashadi, uchi yumaloq.
   Qaytaradi: tashqi shakl, bo'g'im chiziqlari va tirnoq. */
function digit(a, b, c, w, bend, joints) {
  const m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], len = Math.hypot(c[0] - m[0], c[1] - m[1]) || 1;
  const q = [(m[0] + c[0]) / 2 + bend * len, (m[1] + c[1]) / 2];
  /* asos qiya bo'lsa (bosh barmoq), barmoq eni asosning o'qqa tik proyeksiyasidan boshlanadi */
  const q0 = Math.hypot(q[0] - m[0], q[1] - m[1]) || 1, hb = Math.abs((a[0] - b[0]) * -(q[1] - m[1]) / q0 + (a[1] - b[1]) * (q[0] - m[0]) / q0) / 2;
  const at = t => {
    const u = 1 - t, x = u * u * m[0] + 2 * t * u * q[0] + t * t * c[0], y = u * u * m[1] + 2 * t * u * q[1] + t * t * c[1];
    let dx = 2 * u * (q[0] - m[0]) + 2 * t * (c[0] - q[0]), dy = 2 * u * (q[1] - m[1]) + 2 * t * (c[1] - q[1]); const l = Math.hypot(dx, dy) || 1; dx /= l; dy /= l;
    let nx = -dy, ny = dx; if (nx * (a[0] - b[0]) + ny * (a[1] - b[1]) < 0) { nx = -nx; ny = -ny; }
    let hw = hb + (w / 2 - hb) * t; joints.forEach(j => { hw *= 1 + .05 * Math.exp(-(((t - j) / .075) ** 2)); });
    return { x, y, dx, dy, nx, ny, hw };
  };
  const t0 = Math.max(.5, 1 - w * .62 / len), A = [a], B = [b];
  for (let k = 1; k <= 8; k++) {
    const t = t0 * k / 8, s = at(t), e = Math.min(1, t / .3), g = e * e * (3 - 2 * e), hw = s.hw, dx = s.x - m[0], dy = s.y - m[1];
    A.push([(a[0] + dx) * (1 - g) + (s.x + s.nx * hw) * g, (a[1] + dy) * (1 - g) + (s.y + s.ny * hw) * g]); B.push([(b[0] + dx) * (1 - g) + (s.x - s.nx * hw) * g, (b[1] + dy) * (1 - g) + (s.y - s.ny * hw) * g]);
  }
  const e0 = at(t0);
  for (let k = 1; k <= 5; k++) {
    const f = k * Math.PI / 12, t = t0 + (1 - t0) * Math.sin(f), s = at(t), hw = e0.hw * Math.cos(f);
    A.push([s.x + s.nx * hw, s.y + s.ny * hw]); B.push([s.x - s.nx * hw, s.y - s.ny * hw]);
  }
  const tip = at(1), all = A.concat([[tip.x, tip.y]], B.reverse());
  let cr = '';
  joints.forEach(j => { const s = at(j), k = s.hw * .6; cr += `M${r1(s.x + s.nx * k)} ${r1(s.y + s.ny * k)}Q${r1(s.x + s.dx * w * .07)} ${r1(s.y + s.dy * w * .07)} ${r1(s.x - s.nx * k)} ${r1(s.y - s.ny * k)}`; });
  const n = e0.hw * .62, P = (f, g) => `${r1(e0.x + e0.dx * w * f + e0.nx * n * g)} ${r1(e0.y + e0.dy * w * f + e0.ny * n * g)}`;
  const nail = `M${P(-.3, 1)}L${P(.06, 1)}C${P(.33, 1)} ${P(.33, -1)} ${P(.06, -1)}L${P(-.3, -1)}Q${P(-.36, 0)} ${P(-.3, 1)}`;
  return { d: spline(all), cr, nail: joints.length ? nail : '' };
}
export function renderHands(el, kbdEl) {
  el.innerHTML = '<svg class="hands" aria-hidden="true"></svg>';
  const svg = el.firstChild;
  const st = { fingers: [], hold: '', codes: [], anc: '', dn: {} };
  let G = null, raf = 0, all = [], sig = '';
  const still = () => document.documentElement.dataset.motion === 'off';
  const fOf = c => c === 'ShiftLeft' ? 'lp' : c === 'ShiftRight' ? 'rp' : fingerOf(c);
  function layout() {
    const wr = el.getBoundingClientRect(), keys = {};
    if (kbdEl) kbdEl.querySelectorAll('.key[data-code]').forEach(k => { const r = k.getBoundingClientRect(); keys[k.dataset.code] = [r.left + r.width / 2 - wr.left, r.top + r.height / 2 - wr.top, r.width]; });
    if (!wr.width || !keys.KeyA || !keys.KeyA[2]) { G = null; sig = ''; return; }
    const sg = [wr.width, wr.height, keys.KeyA.join(), keys.Space.join()].join('|'); if (sg === sig && G) return; sig = sg;
    const p = keys.KeyS[0] - keys.KeyA[0], yh = keys.KeyA[1], ys = keys.Space[1];
    svg.setAttribute('viewBox', `0 0 ${r1(wr.width)} ${r1(wr.height)}`);
    G = { keys, p, hands: {} };
    let html = '';
    for (const h of ['l', 'r']) {
      const s = h === 'l' ? 1 : -1, fs = {};
      HSET[h].forEach(f => {
        const [w, len, sh, wt] = FSHAPE[f[1]], t = keys[HOME[f]], kx = t[0] - s * sh * p, ky = yh + len * p;
        fs[f] = { bend: -s * .06, joints: [], w: w * p, wt: wt * p, home: [t[0], t[1]], out: [kx - s * w * p / 2, ky], inn: [kx + s * w * p / 2, ky], tip: [t[0], t[1]], to: [t[0], t[1]] };
      });
      const o = fs[HSET[h][0]].out, i = fs[HSET[h][3]].inn, fx = fs[HSET[h][3]].home[0];
      const P1 = [i[0] + s * .42 * p, i[1] + .8 * p], P2 = [fx + s * .95 * p, yh + 4.7 * p];
      const Wi = [P2[0] - s * .2 * p, yh + 6.6 * p], Wo = [o[0] - s * .15 * p, yh + 6.6 * p];
      const cO = [o[0] - s * .4 * p, o[1] + 1.0 * p];
      const q = a => r1(a[0]) + ' ' + r1(a[1]);
      let top = 'M' + q(o), webs = '';
      HSET[h].forEach((f, n) => {
        top += 'L' + q(fs[f].inn);
        const nx = HSET[h][n + 1]; if (!nx) return;
        top += 'L' + q(fs[nx].out);
        webs += `M${q(fs[f].inn)}Q${r1((fs[f].inn[0] + fs[nx].out[0]) / 2)} ${r1(Math.max(fs[f].inn[1], fs[nx].out[1]) + .04 * p)} ${q(fs[nx].out)}`;
      });
      const web = `Q${r1(i[0] + s * .02 * p)} ${r1(i[1] + .5 * p)} ${q(P1)}`;
      const fill = `${top}${web}L${q(P2)}L${q(Wi)}L${q(Wo)}Q${q(cO)} ${q(o)}Z`;
      const line = `M${q(o)}Q${q(cO)} ${q(Wo)}M${q(P2)}L${q(Wi)}M${q(i)}${web}${webs}`;
      const th = { bend: s * .1, joints: [], w: 1.5 * p, wt: .84 * p, home: [fx + s * .6 * p, ys + .08 * p], out: P1, inn: P2 };
      th.tip = th.home.slice(); th.to = th.home.slice();
      G.hands[h] = { s, fs, th, off: [0, 0], offTo: [0, 0] };
      const fw = (f, side) => `<g class="fw" data-f="${f}"${side ? ` data-side="${side}"` : ''}><path class="bg"/><path class="fg"/><path class="cr"/><path class="nail"/></g>`;
      html += `<g class="hd" data-h="${h}"><g class="pm"><path class="palm" d="${fill}"/><path class="ol" d="${line}"/></g>${fw('th', h)}${HSET[h].map(f => fw(f)).join('')}</g>`;
    }
    const grad = (id, v) => `<linearGradient id="hg-${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" style="stop-color:var(${v})" stop-opacity=".5"/><stop offset=".55" style="stop-color:var(${v})" stop-opacity=".3"/><stop offset="1" style="stop-color:var(${v})" stop-opacity="0"/></linearGradient>`;
    svg.innerHTML = `<defs>${grad('on', '--acc2')}${grad('hold', '--warn')}${grad('anc', '--ok')}</defs>` + html;
    all = [...svg.querySelectorAll('.fw')];
    for (const h of ['l', 'r']) {
      const H = G.hands[h], g = svg.querySelector(`.hd[data-h=${h}]`);
      H.pm = g.querySelector('.pm');
      const bind = (o, n) => { o.bg = n.querySelector('.bg'); o.path = n.querySelector('.fg'); o.cr = n.querySelector('.cr'); o.nail = n.querySelector('.nail'); };
      bind(H.th, g.querySelector('.fw[data-f=th]'));
      HSET[h].forEach(f => bind(H.fs[f], g.querySelector(`.fw[data-f=${f}]`)));
    }
    mark(); paint(); aim(true);
  }
  /* holatga qarab barmoq uchlari va qo'l siljishining yangi manzili */
  function aim(snap) {
    if (!G) return;
    const want = {};
    st.codes.forEach(c => { const f = fOf(c), k = G.keys[c]; if (!k || f === 'th' || want[f] || !(st.fingers.includes(f) || st.hold === f)) return;
      /* keng tugmada (Shift, Enter) barmoq tugmaning o'ziga yaqin chetiga boradi */
      const hx = G.hands[f[0]].fs[f].home[0], m = Math.max(0, k[2] / 2 - G.p * .45);
      want[f] = [Math.min(k[0] + m, Math.max(k[0] - m, hx)), k[1]]; });
    for (const h of ['l', 'r']) {
      const H = G.hands[h], lead = HSET[h].find(f => want[f]);
      let ox = 0, oy = 0;
      if (lead) { const dx = want[lead][0] - H.fs[lead].home[0], dy = want[lead][1] - H.fs[lead].home[1]; ox = dx * .55; oy = dy * (dy < 0 ? .6 : .4); }
      H.offTo = [ox, oy];
      HSET[h].forEach(f => { const F = H.fs[f]; F.to = want[f] ? [want[f][0], want[f][1]] : [F.home[0] + ox, F.home[1] + oy]; });
      H.th.to = [H.th.home[0] + ox, H.th.home[1] + oy];
    }
    if (snap || still()) { step(1); paint(); } else if (!raf) raf = requestAnimationFrame(tick);
  }
  function step(k) {
    let far = 0;
    const mv = (c, t) => { c[0] += (t[0] - c[0]) * k; c[1] += (t[1] - c[1]) * k; far = Math.max(far, Math.abs(t[0] - c[0]), Math.abs(t[1] - c[1])); };
    for (const h of ['l', 'r']) { const H = G.hands[h]; mv(H.off, H.offTo); mv(H.th.tip, H.th.to); HSET[h].forEach(f => mv(H.fs[f].tip, H.fs[f].to)); }
    return far;
  }
  function tick() { raf = 0; if (!G) return; const far = step(.3); if (far < .4) step(1); paint(); if (far >= .4) raf = requestAnimationFrame(tick); }
  function paint() {
    if (!G) return;
    for (const h of ['l', 'r']) {
      const H = G.hands[h], [ox, oy] = H.off;
      H.pm.setAttribute('transform', `translate(${r1(ox)} ${r1(oy)})`);
      const one = (F, ext, taper) => {
        const a = [F.out[0] + ox, F.out[1] + oy], b = [F.inn[0] + ox, F.inn[1] + oy];
        const dx = F.tip[0] - (a[0] + b[0]) / 2, dy = F.tip[1] - (a[1] + b[1]) / 2, dl = Math.hypot(dx, dy) || 1;
        const g = digit(a, b, [F.tip[0] + dx / dl * ext, F.tip[1] + dy / dl * ext], F.wt, F.bend, F.joints);
        F.path.setAttribute('d', g.d); F.bg.setAttribute('d', g.d); F.cr.setAttribute('d', g.cr); F.nail.setAttribute('d', g.nail);
      };
      HSET[h].forEach(f => one(H.fs[f], G.p * .3, .9));
      one(H.th, G.p * .3, .98);
    }
  }
  const mark = () => all.forEach(n => { const f = n.dataset.f; n.classList.toggle('hold', !!st.hold && f === st.hold); n.classList.toggle('on', st.fingers.includes(f) && f !== st.hold); n.classList.toggle('anc', !!st.anc && f === st.anc); n.classList.toggle('dn', !!st.dn[f]); });
  layout();
  if (window.ResizeObserver && kbdEl) new ResizeObserver(() => layout()).observe(kbdEl);
  const side = code => /Left$/.test(code) ? 'l' : /Right$/.test(code) ? 'r' : '';
  return {
    /* fingers: bosadigan barmoqlar; hold: ushlab turadigan barmoq (Shift uchun jimjiloq); codes: ular boradigan tugmalar */
    set(fingers, hold, codes) { st.fingers = fingers || []; st.hold = hold || ''; st.codes = codes || []; mark(); aim(); },
    clear() { st.fingers = []; st.hold = ''; st.codes = []; st.dn = {}; mark(); aim(); },
    /* jismoniy tugma bosilganda barmoq to'qlashadi, qo'yib yuborilganda qaytadi */
    down(f, on) { st.dn[f] = !!on; mark(); },
    release() { st.dn = {}; mark(); },
    /* langar: bu barmoq bosh qatorda tinch turadi */
    anchor(f) { st.anc = f || ''; mark(); },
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
