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
/* asos eni, uch eni, uzunlik (tugma qadami birligida); LEAN: qo'l ichkariga qiyaligi */
const FSHAPE = { p: [.8, .66, 1.78], r: [.84, .74, 2.2], m: [.87, .78, 2.36], i: [.87, .78, 2.16] };
const LEAN = .26;
const HSET = { l: ['lp', 'lr', 'lm', 'li'], r: ['rp', 'rr', 'rm', 'ri'] };          // tashqi barmoqdan ichkiga
const r1 = n => Math.round(n * 10) / 10;
let HUID = 0;
/* nuqtalar orqali silliq yopiq egri chiziq (Catmull-Rom) */
function loop(P) {
  const n = P.length; let d = `M${r1(P[0][0])} ${r1(P[0][1])}`;
  for (let i = 0; i < n; i++) {
    const p0 = P[(i - 1 + n) % n], p1 = P[i], p2 = P[(i + 1) % n], p3 = P[(i + 2) % n];
    d += `C${r1(p1[0] + (p2[0] - p0[0]) / 6)} ${r1(p1[1] + (p2[1] - p0[1]) / 6)} ${r1(p2[0] - (p3[0] - p1[0]) / 6)} ${r1(p2[1] - (p3[1] - p1[1]) / 6)} ${r1(p2[0])} ${r1(p2[1])}`;
  }
  return d + 'Z';
}
/* Barmoq: K bo'g'imdan T tugmagacha. Eni deyarli bir xil, uchiga yaqin sal torayadi, uchi cho'zinchoq yumaloq.
   Asosi kaft ichiga `back` qadar kirib turadi: kaft bilan birlashib, yaxlit siluet beradi. */
function digit(K, T, wb, wt, bend, back, joints, nf) {
  let dx = T[0] - K[0], dy = T[1] - K[1]; const l0 = Math.hypot(dx, dy) || 1; dx /= l0; dy /= l0;
  const E = [T[0] + dx * wt * .42, T[1] + dy * wt * .42], len = l0 + wt * .42;
  /* O'q chizig'i bo'g'imlarda sinadi: asos bo'lagi qiyaroq, uchki bo'lagi tikroq (bukilgan barmoq tepadan shunday ko'rinadi) */
  const js = joints.filter(j => j > .08 && j < .94), nx = -dy, ny = dx;
  const pts = [K].concat(js.map((j, n) => { const o = bend * len * (js.length > 1 && n === 0 ? 1 : .8) * Math.sin(Math.PI * j); return [K[0] + (E[0] - K[0]) * j + nx * o, K[1] + (E[1] - K[1]) * j + ny * o]; }), [E]);
  const ts = [0].concat(js, [1]);
  const pos = t => {
    let i = 0; while (i < ts.length - 2 && t > ts[i + 1]) i++;
    const u = (t - ts[i]) / (ts[i + 1] - ts[i]), p0 = pts[i - 1] || pts[i], p1 = pts[i], p2 = pts[i + 1], p3 = pts[i + 2] || p2, k = .5;
    const h = c => { const m1 = (p2[c] - p0[c]) * k, m2 = (p3[c] - p1[c]) * k, u2 = u * u, u3 = u2 * u; return (2 * u3 - 3 * u2 + 1) * p1[c] + (u3 - 2 * u2 + u) * m1 + (-2 * u3 + 3 * u2) * p2[c] + (u3 - u2) * m2; };
    return [h(0), h(1)];
  };
  const at = t => { const a = pos(Math.max(0, t - .012)), b = pos(Math.min(1, t + .012)), c = pos(t), l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return { x: c[0], y: c[1], tx: (b[0] - a[0]) / l, ty: (b[1] - a[1]) / l }; };
  const t0 = Math.max(.4, 1 - wt * .62 / len), L = [], R = [];
  const put = (s, hw, bk) => { L.push([s.x - s.ty * hw - s.tx * bk, s.y + s.tx * hw - s.ty * bk]); R.push([s.x + s.ty * hw - s.tx * bk, s.y - s.tx * hw - s.ty * bk]); };
  /* bo'g'imlarda barmoq sal yo'g'onlashadi */
  const hwAt = t => { let w = (wb + (wt - wb) * Math.pow(Math.min(1, t / t0), 1.5)) / 2; joints.forEach(j => { w *= 1 + .06 * Math.exp(-(((t - j) / .07) ** 2)); }); return w; };
  put(at(0), wb / 2, back);
  for (let k = 0; k <= 14; k++) { const t = t0 * k / 14; put(at(t), hwAt(t), 0); }
  for (let k = 1; k <= 6; k++) { const f = k * Math.PI / 14; put(at(t0 + (1 - t0) * Math.sin(f)), hwAt(t0) * Math.cos(f), 0); }
  const tip = at(1);
  /* Bo'shashgan qo'lda bo'g'im burmalari deyarli ko'rinmaydi: o'rta bo'g'imda ikki mayda chiziq va yumshoq do'nglik,
     uchki bo'g'imda bitta chiziq. Tirnoq barmoq uchi pastga egilgani sari qisqaroq ko'rinadi (nf). */
  let dt = '', gl = '';
  const arc = (j, k, o, c) => { const q = at(j), w = hwAt(j) * k, x = q.x + q.tx * o, y = q.y + q.ty * o; dt += `M${r1(x - q.ty * w)} ${r1(y + q.tx * w)}Q${r1(x + q.tx * c)} ${r1(y + q.ty * c)} ${r1(x + q.ty * w)} ${r1(y - q.tx * w)}`; };
  const dot = (j, k) => { const q = at(j), r = r1(hwAt(j) * k); gl += `M${r1(q.x - r)} ${r1(q.y)}a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0 ${-2 * r} 0`; };
  /* bo'laklar chegarasi: har bo'g'imda barmoq eni bo'ylab yoy; o'rta bo'g'imda qo'sh chiziq va yumshoq do'nglik */
  js.forEach((j, n) => { if (n === js.length - 1 && js.length > 1) arc(j, .74, 0, -wt * .07); else { arc(j, .78, -wt * .05, -wt * .08); arc(j, .62, wt * .06, -wt * .05); dot(j, .8); } });
  const e = at(t0), nw = wt * .25, f0 = .5 - .46 * nf, P = (f, g) => `${r1(e.x + e.tx * wt * f - e.ty * nw * g)} ${r1(e.y + e.ty * wt * f + e.tx * nw * g)}`;
  dt += `M${P(f0, .95)}C${P(f0 + .5 * (.5 - f0), 1.12)} ${P(.5, .9)} ${P(.5, 0)}C${P(.5, -.9)} ${P(f0 + .5 * (.5 - f0), -1.12)} ${P(f0, -.95)}Q${P(f0 - .07, 0)} ${P(f0, .95)}`;
  return { d: loop(L.concat([[tip.x, tip.y]], R.reverse())), dt, gl };
}
/* Barmoq uch bo'g'inli zanjir: falangalar nisbati 2.6 : 1.3 : 1 (asosiy bo'g'in kaft ichidagi qismi bilan .63 : .21 : .16).
   Bo'g'imlar birga bukiladi: uchki bo'g'im o'rta bo'g'imning 2/3 qismicha, asosiy bo'g'im yarmicha.
   Tepadan ko'rinadigan uzunlik `ratio` bo'lishi uchun bukilishni topadi; qaytaradi: bo'g'imlarning tepadan ko'rinadigan o'rni va tirnoq qisqarishi. */
function bendOf(ratio) {
  const f = c => .63 * Math.cos(.45 * c) + .21 * Math.cos(1.45 * c) + .16 * Math.cos(2.12 * c);
  let lo = 0, hi = 1.45; const want = Math.min(.999, Math.max(f(hi), ratio));
  for (let i = 0; i < 18; i++) { const m = (lo + hi) / 2; if (f(m) > want) lo = m; else hi = m; }
  const c = (lo + hi) / 2, a1 = .63 * Math.cos(.45 * c);
  return { a1, a2: a1 + .21 * Math.cos(1.45 * c), nf: Math.min(1, Math.max(.22, Math.cos(2.12 * c) * 1.5 + .1)) };
}
export function renderHands(el, kbdEl) {
  el.innerHTML = '<svg class="hands" aria-hidden="true"></svg>';
  const svg = el.firstChild, uid = ++HUID;
  const st = { fingers: [], hold: '', codes: [], anc: '', dn: {} };
  let G = null, raf = 0, all = [], sig = '', h3 = null;
  const still = () => document.documentElement.dataset.motion === 'off';
  const fOf = c => c === 'ShiftLeft' ? 'lp' : c === 'ShiftRight' ? 'rp' : fingerOf(c);
  function layout() {
    const wr = el.getBoundingClientRect(), keys = {};
    if (kbdEl) kbdEl.querySelectorAll('.key[data-code]').forEach(k => { const r = k.getBoundingClientRect(); keys[k.dataset.code] = [r.left + r.width / 2 - wr.left, r.top + r.height / 2 - wr.top, r.width]; });
    if (!wr.width || !keys.KeyA || !keys.KeyA[2]) { G = null; sig = ''; return; }
    const sg = [wr.width, wr.height, keys.KeyA.join(), keys.Space.join()].join('|'); if (sg === sig && G) return; sig = sg;
    const p = keys.KeyS[0] - keys.KeyA[0], yh = keys.KeyA[1], ys = keys.Space[1], W = r1(wr.width), Ht = r1(wr.height);
    svg.setAttribute('viewBox', `0 0 ${W} ${Ht}`);
    G = { keys, p, hands: {}, W, H: Ht };
    let defs = '', html = '';
    for (const h of ['l', 'r']) {
      const s = h === 'l' ? 1 : -1, fs = {};
      HSET[h].forEach(f => {
        const [wb, wt, len] = FSHAPE[f[1]], t = keys[HOME[f]];
        fs[f] = { k: [t[0] - s * LEAN * len * p, yh + len * p], wb: wb * p, wt: wt * p, bend: s * .075, back: .25 * p, mc: .85 * p, T: (len + .85) * p / .8, home: [t[0], t[1]], tip: [t[0], t[1]], to: [t[0], t[1]] };
      });
      const [Pk, Rg, Md, Ix] = HSET[h].map(f => fs[f]);
      const web = (a, b) => [(a.k[0] + s * a.wb / 2 + b.k[0] - s * b.wb / 2) / 2, (a.k[1] + b.k[1]) / 2 - .22 * p];
      const O = [Pk.k[0] - s * (Pk.wb / 2 - .06 * p), Pk.k[1] - .45 * p], Iq = [Ix.k[0] + s * (Ix.wb / 2 - .02 * p), Ix.k[1] - .3 * p];
      const Tb = [Ix.k[0] + s * .35 * p, yh + 4.55 * p];
      const palm = loop([O, web(Pk, Rg), web(Rg, Md), web(Md, Ix), Iq,
        [Ix.k[0] + s * (Ix.wb / 2 + .1 * p), Ix.k[1] + .9 * p], [Tb[0] + s * .55 * p, Tb[1] + .5 * p], [Tb[0] + s * .25 * p, yh + 6.8 * p],
        [O[0] + s * .4 * p, yh + 6.8 * p], [O[0] - s * .3 * p, O[1] + 3.3 * p], [O[0] - s * .28 * p, O[1] + 2.1 * p], [O[0] - s * .06 * p, O[1] + .8 * p]]);
      /* kaft ustidagi bo'g'im do'ngliklari */
      const kn = HSET[h].map(f => { const F = fs[f], r = r1(F.wb * .36), x = F.k[0] - s * LEAN * F.mc, y = F.k[1] + F.mc; return `M${r1(x - r)} ${r1(y)}a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0 ${-2 * r} 0`; }).join('');
      const th = { k: Tb, wb: 1.15 * p, wt: .88 * p, bend: s * .06, back: .9 * p, fix: [.52, .78], nf: .55, home: [Ix.home[0] + s * .95 * p, ys + .05 * p] };
      th.tip = th.home.slice(); th.to = th.home.slice();
      G.hands[h] = { s, fs, th, off: [0, 0], offTo: [0, 0] };
      const id = `hs${uid}${h}`, fw = f => `<g class="fw" data-f="${f}"><path class="gl"/><path class="fg"/><path class="dt"/></g>`;
      defs += `<g id="${id}"><path class="pp" d="${palm}"/><path class="sh" data-f="th"/>${HSET[h].map(f => `<path class="sh" data-f="${f}"/>`).join('')}</g>`
        + `<mask id="${id}m" maskUnits="userSpaceOnUse" x="0" y="0" width="${W}" height="${Ht}"><use href="#${id}" fill="#fff" stroke="#fff" stroke-width="3.6" stroke-linejoin="round"/><use href="#${id}" fill="#000"/></mask>`;
      html += `<g class="hd" data-h="${h}"><use class="body" href="#${id}"/><rect class="line" width="${W}" height="${Ht}" mask="url(#${id}m)"/><path class="gl kn" d="${kn}"/>${fw('th')}${HSET[h].map(fw).join('')}</g>`;
    }
    const grad = (id, v, a, b) => `<linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" style="stop-color:var(${v})" stop-opacity="${a}"/><stop offset=".5" style="stop-color:var(${v})" stop-opacity="${b}"/><stop offset=".86" style="stop-color:var(${v})" stop-opacity="0"/></linearGradient>`;
    const pair = (n, v) => grad('hg-' + n, v, .5, .3) + grad('hl-' + n, v, 1, 1);
    svg.innerHTML = `<defs><radialGradient id="hk${uid}"><stop offset="0" style="stop-color:var(--fg)" stop-opacity=".17"/><stop offset="1" style="stop-color:var(--fg)" stop-opacity="0"/></radialGradient>${pair('on', '--acc2')}${pair('hold', '--warn')}${pair('anc', '--ok')}${defs}</defs>` + html;
    all = [...svg.querySelectorAll('.fw')];
    for (const h of ['l', 'r']) {
      const H = G.hands[h], g = svg.querySelector(`.hd[data-h=${h}]`), d = svg.querySelector(`#hs${uid}${h}`);
      H.pm = d.querySelector('.pp'); H.kn = g.querySelector('.kn'); H.kn.setAttribute('fill', `url(#hk${uid})`);
      const bind = (o, f) => { o.sh = d.querySelector(`.sh[data-f=${f}]`); o.path = g.querySelector(`.fw[data-f=${f}] .fg`); o.dt = g.querySelector(`.fw[data-f=${f}] .dt`); o.gl = g.querySelector(`.fw[data-f=${f}] .gl`); o.gl.setAttribute('fill', `url(#hk${uid})`); };
      bind(H.th, 'th');
      HSET[h].forEach(f => bind(H.fs[f], f));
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
    if (h3 && !h3.dead) { h3.paint(G, st); return; }      // 3D qo'l ishlayotgan bo'lsa SVG chizilmaydi
    for (const h of ['l', 'r']) {
      const H = G.hands[h], [ox, oy] = H.off;
      H.pm.setAttribute('transform', `translate(${r1(ox)} ${r1(oy)})`); H.kn.setAttribute('transform', `translate(${r1(ox)} ${r1(oy)})`);
      const one = F => {
        const K = [F.k[0] + ox, F.k[1] + oy]; let joints = F.fix, nf = F.nf;
        if (!joints) { const l0 = Math.hypot(F.tip[0] - K[0], F.tip[1] - K[1]) || 1, b = bendOf((l0 + F.mc) / F.T), u = l0 + F.wt * .42; joints = [(b.a1 * F.T - F.mc) / u, (b.a2 * F.T - F.mc) / u]; nf = b.nf; }
        const g = digit(K, F.tip, F.wb, F.wt, F.bend, F.back, joints, nf); F.sh.setAttribute('d', g.d); F.path.setAttribute('d', g.d); F.dt.setAttribute('d', g.dt); F.gl.setAttribute('d', g.gl);
      };
      HSET[h].forEach(f => one(H.fs[f]));
      one(H.th);
    }
  }
  const mark = () => { all.forEach(n => { const f = n.dataset.f; n.classList.toggle('hold', !!st.hold && f === st.hold); n.classList.toggle('on', st.fingers.includes(f) && f !== st.hold); n.classList.toggle('anc', !!st.anc && f === st.anc); n.classList.toggle('dn', !!st.dn[f]); }); if (h3 && !h3.dead && G) h3.paint(G, st); };
  layout();
  /* 3D qo'l: faqat qo'llar ko'rinadigan ekranda yuklanadi; yuklanmasa 2D qo'l qoladi */
  if (el.offsetWidth && !window.__no3d) import('./hands3d.js').then(m => m.create(el)).then(o => { if (o) { h3 = o; el.classList.add('h3d'); paint(); } }).catch(() => {});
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
    mode(m) { el.classList.remove('hm-left', 'hm-right'); if (m === 'left') el.classList.add('hm-left'); else if (m === 'right') el.classList.add('hm-right'); paint(); }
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
