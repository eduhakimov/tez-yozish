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

/* Qo'llar: har bir tugma uchun tayyor SVG holat (img/qol/<kod>.svg; Shift bilan - S-<kod>.svg).
   Holat almashganda yangi chizma eskisi ustiga silliq o'tadi. Ranglar css/app.css dagi .hands qoidalaridan (kunduz/tun).
   Chizma 1 qadam ~ SVG_P birlik; KeyA tugmasi SVG nuqtasi (AX, AY) ga to'g'ri keladi. */
const SVG_P = 32.9, AX = 153, AY = 151;
const BASE = 'img/qol/', FALLBACK = { Backspace: 'Equal', CapsLock: 'Tab', IntlBackslash: 'Backslash' };
const SHIFT_HAND = { ShiftLeft: 'l', ShiftRight: 'r' };
const cache = new Map();
/* SVG faylni bir marta yuklab, ichidagi ikki guruhni (faol qo'l va ikkinchi qo'l) tayyor satr qilib saqlaydi */
function loadState(name) {
  if (!cache.has(name)) cache.set(name, fetch(BASE + name + '.svg').then(r => r.ok ? r.text() : Promise.reject(name)).then(t => {
    const d = new DOMParser().parseFromString(t, 'image/svg+xml'), root = d.documentElement;
    return [...root.children].filter(n => n.nodeName === 'g').map(g => { const id = g.id || ''; const h = /left$/.test(id) ? 'l' : /right$/.test(id) ? 'r' : ''; return { h, id, html: g.outerHTML }; });
  }).catch(() => (cache.delete(name), null)));
  return cache.get(name);
}
export function renderHands(el, kbdEl) {
  el.innerHTML = '<svg class="hands" aria-hidden="true"><g class="hroot"></g><circle class="htip" r="5.5" cx="0" cy="0"></circle></svg>';
  const svg = el.firstChild, root = svg.firstChild, dot = svg.querySelector('.htip');
  const st = { fingers: [], hold: '', codes: [], dn: {} };
  let G = null, sig = '', cur = '', layer = null, token = 0, lastTip = null;
  const still = () => document.documentElement.dataset.motion === 'off';
  function layout() {
    const wr = el.getBoundingClientRect(), keys = {};
    if (kbdEl) kbdEl.querySelectorAll('.key[data-code]').forEach(k => { const r = k.getBoundingClientRect(); keys[k.dataset.code] = [r.left + r.width / 2 - wr.left, r.top + r.height / 2 - wr.top, r.width]; });
    if (!wr.width || !keys.KeyA || !keys.KeyS) { G = null; sig = ''; return; }
    const sg = [wr.width, wr.height, keys.KeyA.join(), keys.KeyS.join()].join('|'); if (sg === sig && G) return; sig = sg;
    const sc = (keys.KeyS[0] - keys.KeyA[0]) / SVG_P;
    svg.setAttribute('viewBox', `0 0 ${Math.round(wr.width)} ${Math.round(wr.height)}`);
    root.setAttribute('transform', `translate(${(keys.KeyA[0] - AX * sc).toFixed(1)} ${(keys.KeyA[1] - AY * sc).toFixed(1)}) scale(${sc.toFixed(4)})`);
    G = { keys, sc, tx: keys.KeyA[0] - AX * sc, ty: keys.KeyA[1] - AY * sc };
    if (!layer) show({ name: cur || 'HomeRow', alt: 'HomeRow' }, true);
  }
  /* holat nomi: bitta tugma bosilsa shu tugma; Shift bilan bo'lsa S-<kod>; faqat Shift bo'lsa uning o'zi; aks holda bosh qator */
  function pick() {
    const shift = st.codes.find(c => SHIFT_HAND[c]), keys = st.codes.filter(c => !SHIFT_HAND[c] && c !== 'Space'), hasSpace = st.codes.includes('Space');
    if (keys.length === 1) { const c = FALLBACK[keys[0]] || keys[0]; return { name: (shift || st.hold) ? 'S-' + c : c, alt: c, key: keys[0] }; }
    if (!keys.length && shift) return { name: shift, alt: shift };
    if (!keys.length && hasSpace && st.codes.length === 1) return { name: 'Space', alt: 'Space' };
    return { name: 'HomeRow', alt: 'HomeRow' };
  }
  async function show(want, snap) {
    const my = ++token; let name = want.name, hit = await loadState(name);
    if (!hit && want.alt && want.alt !== name) { name = want.alt; hit = await loadState(name); }
    if (my !== token || !hit || !G) return;
    const code = name.replace(/^S-/, '');
    const hand = /^(Digit[1-5]|Key[QWERTASDFGZXCVB]|Tab|CapsLock|Backquote|ShiftLeft)$/.test(code) ? 'l' : 'r';
    const g = document.createElementNS('http://www.w3.org/2000/svg', 'g'); g.setAttribute('class', 'hs' + (name.startsWith('S-') ? ' sh' : ''));
    g.innerHTML = '<g class="fit">' + hit.map(n => `<g data-h="${n.h || hand}">${n.html}</g>`).join('') + '</g>';
    const old = layer; layer = g; cur = name;
    const under = [...root.querySelectorAll('.hs')];
    under.forEach(x => x.getAnimations && x.getAnimations({ subtree: true }).forEach(a => a.finish()));   // oldingi o'tish tugallanmagan bo'lsa, uni tugatib qo'yamiz
    const sig = (L, h) => { const e = L.querySelector(`[data-h="${h}"]`), f = L.querySelector('.fit'); return e ? (f.getAttribute('transform') || '') + e.innerHTML : ''; };
    const olds = old ? { l: sig(old, 'l'), r: sig(old, 'r') } : null;
    root.appendChild(g);
    const tip = fit(g, want.key || code); if (tip) lastTip = tip;
    syncDn(); moveDot(tip, want.name === 'HomeRow');
    if (!old) return;
    const rm = () => under.forEach(x => { if (x !== g) x.remove(); });
    if (snap || still() || !g.animate) { rm(); return; }
    /* Har bir qo'l alohida: o'zgarmagan qo'lga tegilmaydi (u joyida qoladi), o'zgargan qo'l esa qisqa va yumshoq almashadi (eski so'nadi, yangi paydo bo'ladi) */
    const run = [];
    ['l', 'r'].forEach(h => {
      const ne = g.querySelector(`[data-h="${h}"]`), oe = old.querySelector(`[data-h="${h}"]`);
      if (!ne || !oe) return;
      if (olds[h] === sig(g, h)) { oe.style.visibility = 'hidden'; return; }
      run.push(ne.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 110, easing: 'ease-out' }));
      oe.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 110, easing: 'ease-in', fill: 'forwards' });
    });
    if (!run.length) { rm(); return; }
    const done = () => { if (g.isConnected) rm(); };
    run[0].onfinish = done; run[0].oncancel = done;
    while (root.querySelectorAll('.hs').length > 4) root.querySelector('.hs').remove();
  }
  /* Barmoq uchidagi yumshoq nuqta: qo'l qatlami almashgan bilan nuqta tugmadan tugmaga sirpanib o'tadi (harakat hissi shu nuqtadan keladi) */
  function moveDot(tip, home) {
    if (!dot) return;
    dot.style.transition = still() ? 'none' : '';
    if (!tip || home) { dot.style.opacity = '0'; return; }
    dot.style.transform = `translate(${tip.x.toFixed(1)}px,${tip.y.toFixed(1)}px)`; dot.style.opacity = '1';
  }
  /* Model klaviaturasi bizniki bilan to'liq mos emas: faol barmoq uchi tugma ustiga tushmasa, butun qo'lni (kaftni ham) shu qadar suramiz */
  function fit(g, code) {
    const k = G.keys[code], fg = g.querySelector('.fit'); if (!k || !fg) return null;
    const act = [...g.querySelectorAll('.st5')].filter(e => !e.closest('[id^=shift]')); if (!act.length) return null;
    const rm = root.getScreenCTM(); if (!rm) return null;
    const inv = rm.inverse(); let tip = null;
    act.forEach(e => { const L = e.getTotalLength(), M = inv.multiply(e.getScreenCTM()); for (let i = 0; i <= 60; i++) { const q = e.getPointAtLength(L * i / 60), t = new DOMPoint(q.x, q.y).matrixTransform(M); if (!tip || t.y < tip.y) tip = t; } });
    if (!tip) return null;
    let px = G.tx + tip.x * G.sc, py = G.ty + tip.y * G.sc;
    if (!/^Shift/.test(code)) {
      const p = G.keys.KeyS[0] - G.keys.KeyA[0], hx = Math.max(.22 * p, k[2] / 2 - .35 * p), hy = .22 * p;
      const cl = (v, c, h) => v < c - h ? c - h : v > c + h ? c + h : v;
      const dx = (cl(px, k[0], hx) - px) / G.sc, dy = (cl(py, k[1], hy) - py) / G.sc;
      if (Math.abs(dx) > .5 || Math.abs(dy) > .5) { fg.setAttribute('transform', `translate(${dx.toFixed(1)} ${dy.toFixed(1)})`); px += dx * G.sc; py += dy * G.sc; }
    }
    return { x: px, y: py };
  }
  function syncDn() { if (layer) layer.classList.toggle('dn', Object.values(st.dn).some(Boolean)); }
  layout();
  if (window.ResizeObserver && kbdEl) new ResizeObserver(() => layout()).observe(kbdEl);
  return {
    /* fingers: bosadigan barmoqlar; hold: ushlab turadigan barmoq (Shift); codes: ular boradigan tugmalar */
    set(fingers, hold, codes) { st.fingers = fingers || []; st.hold = hold || ''; st.codes = codes || []; show(pick()); },
    clear() { st.fingers = []; st.hold = ''; st.codes = []; st.dn = {}; show({ name: 'HomeRow', alt: 'HomeRow' }); },
    /* jismoniy tugma bosilganda faol barmoq chizig'i qalinlashadi */
    down(f, on) { st.dn[f] = !!on; syncDn(); },
    release() { st.dn = {}; syncDn(); },
    anchor() {},
    /* qo'l yo'riqnomasi rejimi: both | left | right */
    mode(m) { el.classList.remove('hm-left', 'hm-right'); if (m === 'left') el.classList.add('hm-left'); else if (m === 'right') el.classList.add('hm-right'); }
  };
}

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
