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
/* Anatomiya (tugma qadami ~19 mm birligida, tepadan ko'rinish):
   - barmoq bo'g'imdan (kaftdagi asosidan) uchigacha TO'G'RI: tepadan qaraganda bukilish ko'rinmaydi, faqat qisqaradi;
   - barmoq faqat asosidagi bo'g'imda yonga buriladi va bukilib/yozilib uzunligi o'zgaradi - chegaralari FLIM da;
   - bo'g'imlar kaftga qotgan: kaft bilan birga suriladi va bilak atrofida buriladi, alohida siljimaydi;
   - bo'g'imlar yoyi: nomsiz barmoq va jimjiloq asoslari ko'rsatkich va o'rta barmoqnikidan pastroq;
   - barmoqlar bir-birini kesib o'tmaydi; o'rta va nomsiz barmoq umumiy pay bilan bog'langan. */
const FLEN = { p: 2.4, r: 2.35, m: 2.25, i: 2.25 }, FWID = { p: .42, r: .46, m: .47, i: .47 }, TAIL = { p: .5, r: .7, m: .9 };
/* [eng qisqa (to'liq bukilgan), eng uzun (to'liq yozilgan), bosh barmoq tomonga burilish, tashqariga burilish] - qadam va radian */
const FLIM = { i: [1.5, 2.9, .3, .2], m: [1.5, 3.0, .16, .16], r: [1.5, 2.85, .13, .18], p: [1.5, 2.75, .1, .35] };
const LEANS = { l: .4, r: .24 };
const HSET = { l: ['lp', 'lr', 'lm', 'li'], r: ['rp', 'rr', 'rm', 'ri'] };          // tashqi barmoqdan ichkiga
const r1 = n => Math.round(n * 10) / 10;
const pt = q => `${r1(q[0])} ${r1(q[1])}`;
const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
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
/* Barmoq: T uchidan B asosigacha to'g'ri naycha (tashqi tomonga juda oz qavariq), uchi yarim doira.
   Nuqtalar tartibi: tashqi asos -> uch -> ichki asos. */
function sides(T, B, wt, wb, s) {
  const len = Math.hypot(B[0] - T[0], B[1] - T[1]) || 1, tx = (B[0] - T[0]) / len, ty = (B[1] - T[1]) / len, nx = -s * ty, ny = s * tx, bow = .018 * len;
  const at = t => { const x = T[0] + (B[0] - T[0]) * t + nx * bow * Math.sin(Math.PI * t), y = T[1] + (B[1] - T[1]) * t + ny * bow * Math.sin(Math.PI * t), w = wt + (wb - wt) * t;
    return [[x + nx * w, y + ny * w], [x - nx * w, y - ny * w]]; };
  const ts = [1, .75, .5, .3, .13].map(at), cap = [0, 36, 72, 108, 144, 180].map(a => { const c = Math.cos(a * Math.PI / 180) * wt, n = Math.sin(a * Math.PI / 180) * wt * 1.04; return [T[0] + nx * c - tx * n, T[1] + ny * c - ty * n]; });
  return ts.map(q => q[0]).concat(cap, ts.map(q => q[1]).reverse());
}
export function renderHands(el, kbdEl) {
  el.innerHTML = '<svg class="hands" aria-hidden="true"></svg>';
  const svg = el.firstChild, uid = ++HUID;
  const st = { fingers: [], hold: '', codes: [], anc: '', dn: {} };
  let G = null, raf = 0, all = [], sig = '';
  const still = () => document.documentElement.dataset.motion === 'off';
  const fOf = c => c === 'ShiftLeft' || c === 'Tab' || c === 'CapsLock' ? 'lp' : c === 'ShiftRight' || c === 'Enter' || c === 'Backspace' ? 'rp' : fingerOf(c);
  function layout() {
    const wr = el.getBoundingClientRect(), keys = {};
    if (kbdEl) kbdEl.querySelectorAll('.key[data-code]').forEach(k => { const r = k.getBoundingClientRect(); keys[k.dataset.code] = [r.left + r.width / 2 - wr.left, r.top + r.height / 2 - wr.top, r.width]; });
    if (!wr.width || !keys.KeyA || !keys.KeyA[2]) { G = null; sig = ''; return; }
    const sg = [wr.width, wr.height, keys.KeyA.join(), keys.Space.join()].join('|'); if (sg === sig && G) return; sig = sg;
    const p = keys.KeyS[0] - keys.KeyA[0], yh = keys.KeyA[1], W = r1(wr.width), Ht = r1(wr.height);
    svg.setAttribute('viewBox', `0 0 ${W} ${Ht}`); svg.style.setProperty('--hw', r1(Math.max(2, p * .056)) + 'px');
    G = { keys, p, hands: {} };
    let defs = '', html = '';
    for (const h of ['l', 'r']) {
      const s = h === 'l' ? 1 : -1, L = LEANS[h], dl = Math.hypot(L, 1), dir = [-s * L / dl, 1 / dl], fs = {};
      HSET[h].forEach(f => {
        const len = FLEN[f[1]], t = keys[HOME[f]];
        fs[f] = { base: [t[0] - s * L * len * .8 * p, yh + len * p], wt: FWID[f[1]] * p, wb: (FWID[f[1]] + .07) * p, home: [t[0], t[1]], k: f[1], lam: 0, lamTo: 0, dev: 0, devTo: 0, lv: 0, dv: 0, pr: 0, pv: 0 };
        const F = fs[f]; F.len0 = Math.hypot(F.home[0] - F.base[0], F.home[1] - F.base[1]); F.a0 = Math.atan2(F.home[1] - F.base[1], F.home[0] - F.base[0]); F.lam = F.lamTo = F.len0 / p;
      });
      const ix = fs[HSET[h][3]], th = { home: [ix.home[0] + s * (1.2 - 1.7 * L) * p, yh + 1.95 * p], o: [0, 0], oTo: [0, 0], ov: [0, 0] };
      /* bilak burilish markazi: kaft ostida, bilak tomonda */
      const piv = [(fs[HSET[h][0]].base[0] + ix.base[0]) / 2 - s * L * 4.5 * p, yh + 7.5 * p];
      G.hands[h] = { h, s, dir, fs, th, piv, off: [0, 0], offTo: [0, 0], ov: [0, 0], rot: 0, rotTo: 0, rv: 0 };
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
  /* ---- Harakat: kaft (siljish + bilak atrofida burilish) va har bir barmoq (bo'g'imdagi burchak + uzunlik) ----
     1) Faol barmoq tugmaga o'z chegarasi ichida yetadi: bo'g'imda buriladi va bukiladi/yoziladi.
     2) Yetmasa, yetmagan qismi uchun butun kaft suriladi (bilak sal buriladi) - barmoq hech qachon cho'zilmaydi.
     3) Bo'sh barmoqlar o'z bosh tugmasida qolishga intiladi, lekin ular ham chegarada: kaft uzoqqa ketsa ko'tarilib ergashadi.
     4) Qo'shni barmoqlar faol barmoqqa sal ergashadi (o'rta-nomsiz kuchliroq), bir-birini kesib o'tmaydi.
     5) Harakat holatlar orasida burchak va uzunlik bo'yicha boradi - uch bo'g'im atrofida yoy chizadi, oraliq kadrlar ham anatomik. */
  /* faol barmoq yon tomonga o'z imkoniyatining ko'pi bilan 55% ini ishlatadi, qolganini kaft bajaradi (haqiqiy yozishdagidek) */
  const COMF = .55, TIE = { mr: .35, rm: .35, rp: .25, pr: .25 };
  const xf = (H, q, off, rot) => { const c = Math.cos(rot), n = Math.sin(rot), x = q[0] - H.piv[0], y = q[1] - H.piv[1]; return [H.piv[0] + x * c - y * n + off[0], H.piv[1] + x * n + y * c + off[1]]; };
  /* uch vektori v ni barmoq chegarasiga keltiradi: [uzunlik (qadam), burilish (rad)]; k - yon burilishning ruxsat ulushi */
  const polar = (F, v, rot, s, k) => { const p = G.p, L = FLIM[F.k]; let d = Math.atan2(v[1], v[0]) - F.a0 - rot; d = Math.atan2(Math.sin(d), Math.cos(d));
    return [clamp(Math.hypot(v[0], v[1]) / p, L[0], L[1]), s * clamp(s * d, -L[3] * k, L[2] * k)]; };
  const tipOf = (H, F, off, rot, lam, dev) => { const B = xf(H, F.base, off, rot), a = F.a0 + rot + dev; return [B[0] + lam * G.p * Math.cos(a), B[1] + lam * G.p * Math.sin(a)]; };
  /* Q nuqtadan P0-P1 kesmagacha masofa va eng yaqin nuqta */
  const segD = (P0, P1, Q) => { const vx = P1[0] - P0[0], vy = P1[1] - P0[1], t = clamp(((Q[0] - P0[0]) * vx + (Q[1] - P0[1]) * vy) / (vx * vx + vy * vy || 1), 0, 1), cx = P0[0] + vx * t, cy = P0[1] + vy * t;
    return [Math.hypot(Q[0] - cx, Q[1] - cy), cx, cy]; };
  function solve(H, want) {
    const p = G.p, ids = HSET[H.h], s = H.s, lead = ids.find(f => want[f]), P = {}, rest = {};
    let off = [0, 0], rot = 0;
    ids.forEach(f => { P[f] = [H.fs[f].len0 / p, 0]; rest[f] = P[f].slice(); });   // bo'sh barmoqlar kaftga nisbatan tinch holatda
    if (lead) {
      const F = H.fs[lead], T = want[lead];
      rot = clamp((T[0] - F.home[0]) / p * .04, -.1, .1);                            // bilak nishon tomonga sal buriladi
      const B = xf(H, F.base, off, rot), q = polar(F, [T[0] - B[0], T[1] - B[1]], rot, s, COMF), a = F.a0 + rot + q[1];
      off = [T[0] - B[0] - q[0] * p * Math.cos(a), T[1] - B[1] - q[0] * p * Math.sin(a)];   // yetmagan qismini kaft suriladi
      ids.forEach(f => { if (!want[f]) return; const Fw = H.fs[f], b = xf(H, Fw.base, off, rot); P[f] = polar(Fw, [want[f][0] - b[0], want[f][1] - b[1]], rot, s, 1); });
      /* pay bog'liqligi: qo'shni barmoq faol barmoq bukilishi/burilishining bir qismini takrorlaydi */
      const li = ids.indexOf(lead), dl = P[lead][0] - rest[lead][0], dd = P[lead][1];
      ids.forEach((f, i) => { if (want[f] || Math.abs(i - li) !== 1) return; const k = TIE[lead[1] + f[1]] || .15, L = FLIM[f[1]];
        P[f] = [clamp(P[f][0] + k * dl, L[0], L[1]), s * clamp(s * (P[f][1] + .3 * k * dd), -L[3], L[2])]; });
      /* to'qnashuv: qo'shni barmoqlar bir-birini kesib o'tmaydi - bo'sh barmoq o'z chegarasida chetga buriladi */
      const seg = f => [tipOf(H, H.fs[f], off, rot, P[f][0], P[f][1]), xf(H, H.fs[f].base, off, rot)];
      const fix = (a, b, dirn) => { if (want[b]) return; const A = seg(a), S = seg(b), req = H.fs[a].wt + H.fs[b].wt; let need = 0;
        for (let t = 0; t <= .8; t += .1) { const q = [S[0][0] + (S[1][0] - S[0][0]) * t, S[0][1] + (S[1][1] - S[0][1]) * t], d = segD(A[0], A[1], q)[0];
          need = Math.max(need, (req - d) / Math.max(.3 * p, P[b][0] * p * (1 - t))); }
        if (need > 0) { const L = FLIM[b[1]]; P[b][1] = s * clamp(s * P[b][1] + dirn * (need + .01), -L[3], L[2]); } };
      for (let n = 0; n < 3; n++) { for (let i = li + 1; i < 4; i++) fix(ids[i - 1], ids[i], 1); for (let i = li - 1; i >= 0; i--) fix(ids[i + 1], ids[i], -1); }
    }
    /* bosh barmoq ko'rsatkich barmoq tagida qolib ketmaydi: zarur bo'lsa chetga suriladi */
    const ix = H.fs[ids[3]], A = [tipOf(H, ix, off, rot, P[ids[3]][0], P[ids[3]][1]), xf(H, ix.base, off, rot)], TT = xf(H, H.th.home, off, rot), r = segD(A[0], A[1], TT), req = .4 * p + ix.wt + .08 * p;
    let to = [0, 0];
    if (r[0] < req) { const l = r[0] || 1, ux = r[0] ? (TT[0] - r[1]) / l : s, uy = r[0] ? (TT[1] - r[2]) / l : 0, m = Math.min(req - r[0], 1.1 * p); to = [ux * m, uy * m]; }
    return { off, rot, P, to };
  }
  function aim(snap) {
    if (!G) return;
    const want = {}, p = G.p;
    st.codes.forEach(c => { const f = fOf(c), k = G.keys[c]; if (!k || f === 'th' || want[f] || !(st.fingers.includes(f) || st.hold === f)) return;
      /* keng tugmada (Shift, Enter) barmoq tugmaning o'ziga yaqin chetiga boradi */
      const hx = G.hands[f[0]].fs[f].home[0], m = Math.max(0, k[2] / 2 - p * .45);
      want[f] = [Math.min(k[0] + m, Math.max(k[0] - m, hx)), k[1]]; });
    for (const h of ['l', 'r']) {
      const H = G.hands[h], R = solve(H, want);
      H.offTo = R.off; H.rotTo = R.rot; H.th.oTo = R.to;
      HSET[h].forEach(f => { const F = H.fs[f]; F.lamTo = R.P[f][0]; F.devTo = R.P[f][1]; });
    }
    if (snap || still()) { settle(); paint(); } else kick();
  }
  function settle() { for (const h of ['l', 'r']) { const H = G.hands[h]; H.off = H.offTo.slice(); H.ov = [0, 0]; H.rot = H.rotTo; H.rv = 0; H.th.o = H.th.oTo.slice(); H.th.ov = [0, 0];
    HSET[h].forEach(f => { const F = H.fs[f]; F.lam = F.lamTo; F.dev = F.devTo; F.lv = 0; F.dv = 0; F.pr = st.dn[f] ? 1 : 0; F.pv = 0; }); } }
  /* kritik so'ndirilgan prujina: manzilga tebranishsiz yetadi. Kaft og'irroq (sekinroq), barmoq yengil */
  function step(dt) {
    let far = 0; const p = G.p;
    const spr = (x, v, t, w, z) => { v += (w * w * (t - x) - 2 * z * w * v) * dt; return [x + v * dt, v]; };
    for (const h of ['l', 'r']) {
      const H = G.hands[h]; let r;
      for (let c = 0; c < 2; c++) { r = spr(H.off[c], H.ov[c], H.offTo[c], 16, 1); H.off[c] = r[0]; H.ov[c] = r[1]; far = Math.max(far, Math.abs(H.offTo[c] - r[0]), Math.abs(r[1]) * .05); }
      for (let c = 0; c < 2; c++) { r = spr(H.th.o[c], H.th.ov[c], H.th.oTo[c], 18, 1); H.th.o[c] = r[0]; H.th.ov[c] = r[1]; far = Math.max(far, Math.abs(H.th.oTo[c] - r[0])); }
      r = spr(H.rot, H.rv, H.rotTo, 16, 1); H.rot = r[0]; H.rv = r[1]; far = Math.max(far, Math.abs(H.rotTo - r[0]) * 6 * p);
      HSET[h].forEach(f => { const F = H.fs[f];
        r = spr(F.lam, F.lv, F.lamTo, 24, 1); F.lam = r[0]; F.lv = r[1]; far = Math.max(far, Math.abs(F.lamTo - r[0]) * p, Math.abs(r[1]) * p * .05);
        r = spr(F.dev, F.dv, F.devTo, 24, 1); F.dev = r[0]; F.dv = r[1]; far = Math.max(far, Math.abs(F.devTo - r[0]) * 2.5 * p);
        r = spr(F.pr, F.pv, st.dn[f] ? 1 : 0, 40, .8); F.pr = r[0]; F.pv = r[1]; far = Math.max(far, Math.abs((st.dn[f] ? 1 : 0) - r[0]) * p * .2, Math.abs(r[1]) * p * .01); });
    }
    return far;
  }
  let last = 0;
  const kick = () => { if (!raf) { last = 0; raf = requestAnimationFrame(tick); } };
  function tick(ts) {
    raf = 0; if (!G) return;
    let dt = last ? Math.min(.05, (ts - last) / 1000) : 1 / 60, far = 0; last = ts;
    for (let n = Math.max(1, Math.ceil(dt / .008)), i = 0; i < n; i++) far = step(dt / n);
    if (far < .25) settle();
    paint(); if (far >= .25) raf = requestAnimationFrame(tick);
  }
  function paint() {
    if (!G) return;
    const p = G.p;
    for (const h of ['l', 'r']) {
      const H = G.hands[h], s = H.s, ids = HSET[h], c0 = Math.cos(H.rot), s0 = Math.sin(H.rot), dir = [H.dir[0] * c0 - H.dir[1] * s0, H.dir[0] * s0 + H.dir[1] * c0];
      /* bosilganda barmoq sal bukiladi: uchi bo'g'im tomonga botadi */
      const S = ids.map(f => { const F = H.fs[f], B = xf(H, F.base, H.off, H.rot), T = tipOf(H, F, H.off, H.rot, F.lam - .07 * F.pr, F.dev);
        return sides(T, B, F.wt * (1 - .04 * F.pr), F.wb, s); });
      /* qo'shni barmoqlar oralig'i: yon chiziqlar shu nuqtada birlashadi va bitta chiziq bo'lib kaftga uzayadi */
      const web = [], end = [];
      for (let i = 0; i < 3; i++) { const a = S[i], b = S[i + 1], w = [(a[a.length - 1][0] + b[0][0]) / 2 + dir[0] * .1 * p, (a[a.length - 1][1] + b[0][1]) / 2 + dir[1] * .1 * p], t = TAIL[ids[i][1]] * p;
        a[a.length - 1] = w; b[0] = w; web.push(w); end.push([w[0] + dir[0] * t, w[1] + dir[1] * t]); }
      const O = S[0][0], Iq = S[3][S[3].length - 1], Ie = [Iq[0] + dir[0] * .8 * p, Iq[1] + dir[1] * .8 * p], N = [Iq[0] + dir[0] * 1.55 * p, Iq[1] + dir[1] * 1.55 * p];
      ids.forEach((f, i) => { const F = H.fs[f], c = curve(S[i]);
        F.sh.setAttribute('d', c + 'Z'); F.fg.setAttribute('d', c + 'Z');
        F.ln.setAttribute('d', (i ? `M${pt(end[i - 1])}L` + c.slice(1) : c) + 'L' + pt(i < 3 ? end[i] : Ie)); });
      /* kaftning tashqi cheti va bosh barmoq: kaft bilan birga suriladi va buriladi */
      const X = q => xf(H, q, H.off, H.rot), T0 = H.th.home, tw = .4 * p, to = H.th.o, q = (x, y, w = 1) => { const r = X([T0[0] + s * x * p, T0[1] + y * p]); return [r[0] + to[0] * w, r[1] + to[1] * w]; };
      const o1 = [O[0] + dir[0] * 1.3 * p, O[1] + dir[1] * 1.3 * p], ox = [-s * dir[1], s * dir[0]];
      const outer = [O, o1, [o1[0] + dir[0] * 1.6 * p - ox[0] * .1 * p, o1[1] + dir[1] * 1.6 * p - ox[1] * .1 * p], [o1[0] + dir[0] * 3.6 * p - ox[0] * .12 * p, o1[1] + dir[1] * 3.6 * p - ox[1] * .12 * p]];
      const cap = [0, 45, 90, 135, 180].map(a => { const r = X([T0[0] - s * Math.cos(a * Math.PI / 180) * tw, T0[1] - Math.sin(a * Math.PI / 180) * tw]); return [r[0] + to[0], r[1] + to[1]]; });
      const thumb = [N, [(N[0] + cap[0][0]) / 2 - s * .06 * p, (N[1] + cap[0][1]) / 2], q(-.43, .4)].concat(cap, [q(.45, .7), q(.47, 1.8, .55), q(.32, 3, .2), q(-.02, 4.3, 0), q(-.35, 5.7, 0)]);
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
    down(f, on) { st.dn[f] = !!on; mark(); if (G) { if (still()) { settle(); paint(); } else kick(); } },
    release() { st.dn = {}; mark(); if (G) { if (still()) { settle(); paint(); } else kick(); } },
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
