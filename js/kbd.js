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
/* Chizma qoidalari (tugma qadami birligida):
   - barmoq = uzun "U": uchi tugma ustida yumaloq, ikki yon chizig'i pastga, bilak tomonga qiyalab tushadi;
   - qo'shni barmoqlarning yon chiziqlari oraliqda birlashib, bitta chiziq bo'lib kaft ichiga uzayadi;
   - kaft yaxlit shakl: tashqi cheti jimjiloqdan to'g'ri pastga, ichki chetida tirnoqli bosh barmoq;
   - bilaklar tashqariga qiya, chap qo'l qiyaroq (klaviatura qatorlari chapga surilgani uchun);
   - bo'g'im, burma, soya yo'q: faqat kontur va och rang. */
const FLEN = { p: 2, r: 2.35, m: 2.5, i: 2.3 }, FWID = { p: .42, r: .46, m: .47, i: .47 }, TAIL = { p: .5, r: .7, m: .9 };
const LEANS = { l: .4, r: .24 };
const HSET = { l: ['lp', 'lr', 'lm', 'li'], r: ['rp', 'rr', 'rm', 'ri'] };          // tashqi barmoqdan ichkiga
const r1 = n => Math.round(n * 10) / 10;
const pt = q => `${r1(q[0])} ${r1(q[1])}`;
let HUID = 0;
/* nuqtalar orqali silliq ochiq egri chiziq (Catmull-Rom) */
function curve(P) {
  let d = 'M' + pt(P[0]);
  for (let i = 0; i < P.length - 1; i++) {
    const p0 = P[i - 1] || P[i], p1 = P[i], p2 = P[i + 1], p3 = P[i + 2] || p2;
    d += `C${r1(p1[0] + (p2[0] - p0[0]) / 6)} ${r1(p1[1] + (p2[1] - p0[1]) / 6)} ${r1(p2[0] - (p3[0] - p1[0]) / 6)} ${r1(p2[1] - (p3[1] - p1[1]) / 6)} ${pt(p2)}`;
  }
  return d;
}
/* Barmoqning tashqi va ichki yon nuqtalari: T uchidan B asosigacha. Uchida tik, asosga yaqin bilak tomonga qiyalaydi. */
function sides(T, B, wt, wb, s, dir) {
  const len = Math.hypot(B[0] - T[0], B[1] - T[1]) || 1;
  const P1 = [T[0], T[1] + .45 * len], P2 = [B[0] - dir[0] * .35 * len, B[1] - dir[1] * .35 * len];
  const at = t => { const u = 1 - t, a = u * u * u, b = 3 * u * u * t, c = 3 * u * t * t, d = t * t * t, e = 3 * u * u, f = 6 * u * t, g = 3 * t * t;
    let tx = e * (P1[0] - T[0]) + f * (P2[0] - P1[0]) + g * (B[0] - P2[0]), ty = e * (P1[1] - T[1]) + f * (P2[1] - P1[1]) + g * (B[1] - P2[1]); const l = Math.hypot(tx, ty) || 1; tx /= l; ty /= l;
    const x = a * T[0] + b * P1[0] + c * P2[0] + d * B[0], y = a * T[1] + b * P1[1] + c * P2[1] + d * B[1], w = wt + (wb - wt) * t;
    return [[x - s * ty * w, y + s * tx * w], [x + s * ty * w, y - s * tx * w]]; };
  const ts = [1, .75, .5, .3, .13].map(at), cap = [0, 36, 72, 108, 144, 180].map(a => [T[0] - s * Math.cos(a * Math.PI / 180) * wt, T[1] - Math.sin(a * Math.PI / 180) * wt * 1.04]);
  return ts.map(q => q[0]).concat(cap, ts.map(q => q[1]).reverse());      // tashqi asos -> uch -> ichki asos
}
export function renderHands(el, kbdEl) {
  el.innerHTML = '<svg class="hands" aria-hidden="true"></svg>';
  const svg = el.firstChild, uid = ++HUID;
  const st = { fingers: [], hold: '', codes: [], anc: '', dn: {} };
  let G = null, raf = 0, all = [], sig = '';
  const still = () => document.documentElement.dataset.motion === 'off';
  const fOf = c => c === 'ShiftLeft' ? 'lp' : c === 'ShiftRight' ? 'rp' : fingerOf(c);
  function layout() {
    const wr = el.getBoundingClientRect(), keys = {};
    if (kbdEl) kbdEl.querySelectorAll('.key[data-code]').forEach(k => { const r = k.getBoundingClientRect(); keys[k.dataset.code] = [r.left + r.width / 2 - wr.left, r.top + r.height / 2 - wr.top, r.width]; });
    if (!wr.width || !keys.KeyA || !keys.KeyA[2]) { G = null; sig = ''; return; }
    const sg = [wr.width, wr.height, keys.KeyA.join(), keys.Space.join()].join('|'); if (sg === sig && G) return; sig = sg;
    const p = keys.KeyS[0] - keys.KeyA[0], yh = keys.KeyA[1], W = r1(wr.width), Ht = r1(wr.height);
    svg.setAttribute('viewBox', `0 0 ${W} ${Ht}`); svg.style.setProperty('--hw', r1(Math.max(1.7, p * .042)) + 'px');
    G = { keys, p, hands: {} };
    let defs = '', html = '';
    for (const h of ['l', 'r']) {
      const s = h === 'l' ? 1 : -1, L = LEANS[h], dl = Math.hypot(L, 1), dir = [-s * L / dl, 1 / dl], fs = {};
      HSET[h].forEach(f => {
        const len = FLEN[f[1]], t = keys[HOME[f]];
        fs[f] = { base: [t[0] - s * L * len * .8 * p, yh + len * p], wt: FWID[f[1]] * p, wb: (FWID[f[1]] + .07) * p, home: [t[0], t[1]], tip: [t[0], t[1]], to: [t[0], t[1]] };
      });
      const ix = fs[HSET[h][3]], th = { home: [ix.home[0] + s * (1.2 - 1.7 * L) * p, yh + 1.95 * p] };
      th.tip = th.home.slice(); th.to = th.home.slice();
      G.hands[h] = { s, dir, fs, th, off: [0, 0], offTo: [0, 0] };
      const id = `hs${uid}${h}`, fw = f => `<g class="fw" data-f="${f}"><path class="fg"/><path class="ln"/></g>`;
      defs += `<g id="${id}"><path class="pp"/>${HSET[h].map(f => `<path class="sh" data-f="${f}"/>`).join('')}</g>`;
      html += `<g class="hd" data-h="${h}"><use class="body" href="#${id}"/><path class="ln bl"/>${fw('th')}<path class="ln nl"/>${HSET[h].map(fw).join('')}</g>`;
    }
    const grad = (n, v) => `<linearGradient id="hg-${n}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" style="stop-color:var(${v})" stop-opacity=".62"/><stop offset=".5" style="stop-color:var(${v})" stop-opacity=".3"/><stop offset="1" style="stop-color:var(${v})" stop-opacity=".04"/></linearGradient>`;
    svg.innerHTML = `<defs>${grad('on', '--acc2')}${grad('hold', '--warn')}${grad('anc', '--ok')}${defs}</defs>` + html;
    all = [...svg.querySelectorAll('.fw')];
    for (const h of ['l', 'r']) {
      const H = G.hands[h], g = svg.querySelector(`.hd[data-h=${h}]`), d = svg.querySelector(`#hs${uid}${h}`);
      H.pm = d.querySelector('.pp'); H.bl = g.querySelector('.bl'); H.nl = g.querySelector('.nl');
      const bind = (o, f) => { o.sh = d.querySelector(`.sh[data-f=${f}]`); o.fg = g.querySelector(`.fw[data-f=${f}] .fg`); o.ln = g.querySelector(`.fw[data-f=${f}] .ln`); };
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
      if (lead) { const dx = want[lead][0] - H.fs[lead].home[0], dy = want[lead][1] - H.fs[lead].home[1]; ox = dx * .55; oy = dy * (dy < 0 ? .6 : .78); }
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
    const p = G.p;
    for (const h of ['l', 'r']) {
      const H = G.hands[h], s = H.s, dir = H.dir, [ox, oy] = H.off, ids = HSET[h];
      const S = ids.map(f => { const F = H.fs[f]; return sides(F.tip, [F.base[0] + ox, F.base[1] + oy], F.wt, F.wb, s, dir); });
      /* qo'shni barmoqlar oralig'i: yon chiziqlar shu nuqtada birlashadi va bitta chiziq bo'lib kaftga uzayadi */
      const web = [], end = [];
      for (let i = 0; i < 3; i++) { const a = S[i], b = S[i + 1], w = [(a[a.length - 1][0] + b[0][0]) / 2, (a[a.length - 1][1] + b[0][1]) / 2 + .1 * p], t = TAIL[ids[i][1]] * p;
        a[a.length - 1] = w; b[0] = w; web.push(w); end.push([w[0] + dir[0] * t, w[1] + dir[1] * t]); }
      const O = S[0][0], Iq = S[3][S[3].length - 1], Ie = [Iq[0] + dir[0] * .8 * p, Iq[1] + dir[1] * .8 * p], N = [Iq[0] + dir[0] * 1.55 * p, Iq[1] + dir[1] * 1.55 * p];
      ids.forEach((f, i) => { const F = H.fs[f], c = curve(S[i]);
        F.sh.setAttribute('d', c + 'Z'); F.fg.setAttribute('d', c + 'Z');
        F.ln.setAttribute('d', (i ? `M${pt(end[i - 1])}L` + c.slice(1) : c) + 'L' + pt(i < 3 ? end[i] : Ie)); });
      /* kaftning tashqi cheti: jimjiloq yonidan pastga */
      const o1 = [O[0] + dir[0] * 1.3 * p, O[1] + dir[1] * 1.3 * p], outer = [O, o1, [o1[0] - s * .1 * p, o1[1] + 1.6 * p], [o1[0] - s * .12 * p, o1[1] + 3.6 * p]];
      /* bosh barmoq: ko'rsatkich bilan oraliqdan (N) uchiga, so'ng ichki chet bo'ylab bilakka */
      const T = H.th.tip, tw = .4 * p, q = (x, y) => [T[0] + s * x * p, T[1] + y * p];
      const cap = [0, 45, 90, 135, 180].map(a => [T[0] - s * Math.cos(a * Math.PI / 180) * tw, T[1] - Math.sin(a * Math.PI / 180) * tw]);
      const thumb = [N, [(N[0] + cap[0][0]) / 2 - s * .06 * p, (N[1] + cap[0][1]) / 2], q(-.43, .4)].concat(cap, [q(.45, .7), q(.47, 1.8), q(.32, 3), q(-.02, 4.3), q(-.35, 5.7)]);
      H.bl.setAttribute('d', curve(outer));
      H.th.ln.setAttribute('d', curve(thumb));
      H.th.fg.setAttribute('d', curve(thumb.slice(0, 11)) + 'Z');
      H.nl.setAttribute('d', curve([q(.12, -.24), q(.25, -.02), q(.27, .28), q(.2, .5)]));
      H.pm.setAttribute('d', curve(outer) + 'L' + curve(thumb.slice().reverse()).slice(1) + `L${pt(Iq)}L${pt(web[2])}L${pt(web[1])}L${pt(web[0])}Z`);
    }
  }
  /* rangli (navbatdagi, ushlab turadigan) barmoq chizig'i qo'shnilarining ustida turishi uchun oxiriga ko'chiriladi */
  const mark = () => all.forEach(n => { const f = n.dataset.f, hold = !!st.hold && f === st.hold, on = st.fingers.includes(f) && !hold;
    n.classList.toggle('hold', hold); n.classList.toggle('on', on); n.classList.toggle('anc', !!st.anc && f === st.anc); n.classList.toggle('dn', !!st.dn[f]);
    if ((on || hold) && n.nextElementSibling) n.parentNode.appendChild(n); });
  layout();
  if (window.ResizeObserver && kbdEl) new ResizeObserver(() => layout()).observe(kbdEl);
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
