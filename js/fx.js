/* Vizual effektlar: qahramon "Tezi", konfetti, halqa, tezlik grafigi, raqam animatsiyasi. */

/* Qahramon: klavish shaklidagi jonzot. mood: idle | happy | sad | wow */
export function mascot(mood = 'idle', size = 120, cls = '') {
  const eyes = {
    idle: '<circle cx="44" cy="58" r="6.5"/><circle cx="76" cy="58" r="6.5"/><circle cx="46" cy="55.5" r="2" fill="#fff"/><circle cx="78" cy="55.5" r="2" fill="#fff"/>',
    happy: '<path d="M37 61q7-12 14 0M69 61q7-12 14 0" fill="none" stroke="#14172b" stroke-width="4.5" stroke-linecap="round"/>',
    sad: '<circle cx="44" cy="60" r="6.5"/><circle cx="76" cy="60" r="6.5"/><path d="M36 54l16-4M84 54l-16-4" stroke="#14172b" stroke-width="3.5" stroke-linecap="round"/><path d="M80 70q3 6 0 9q-3-3 0-9z" fill="#7dd3fc" stroke="none"/>',
    wow: '<circle cx="44" cy="57" r="8"/><circle cx="76" cy="57" r="8"/><circle cx="46" cy="54" r="2.6" fill="#fff"/><circle cx="78" cy="54" r="2.6" fill="#fff"/>'
  }[mood] || '';
  const mouth = {
    idle: '<path d="M50 78q10 8 20 0" fill="none" stroke="#14172b" stroke-width="4" stroke-linecap="round"/>',
    happy: '<path d="M46 74q14 18 28 0z" fill="#14172b"/><path d="M52 80q8 6 16 0" fill="#fb7185" stroke="none"/>',
    sad: '<path d="M50 84q10-8 20 0" fill="none" stroke="#14172b" stroke-width="4" stroke-linecap="round"/>',
    wow: '<ellipse cx="60" cy="81" rx="6" ry="8" fill="#14172b"/>'
  }[mood] || '';
  return `<svg class="mascot m-${mood} ${cls}" width="${size}" height="${size}" viewBox="0 0 120 120" aria-hidden="true">
    <defs><linearGradient id="mg${mood}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#a78bfa"/><stop offset="1" stop-color="#22d3ee"/></linearGradient></defs>
    <ellipse cx="60" cy="112" rx="34" ry="5" fill="rgba(0,0,0,.28)"/>
    <g class="m-ant"><path d="M60 22V10" stroke="#a78bfa" stroke-width="4" stroke-linecap="round"/><circle cx="60" cy="8" r="6" fill="#fbbf24"/></g>
    <rect x="16" y="22" width="88" height="84" rx="26" fill="#2a2f55"/>
    <rect x="16" y="18" width="88" height="82" rx="26" fill="url(#mg${mood})"/>
    <rect x="26" y="28" width="68" height="62" rx="20" fill="#f4f6ff"/>
    <g class="m-eyes" fill="#14172b">${eyes}</g>${mouth}
    <circle cx="33" cy="72" r="5" fill="#fb7185" opacity=".35"/><circle cx="87" cy="72" r="5" fill="#fb7185" opacity=".35"/>
  </svg>`;
}

/* Halqa (kunlik maqsad) */
export function ring(pct, size = 64, w = 8, inner = '') {
  const r = (size - w) / 2, c = 2 * Math.PI * r, p = Math.max(0, Math.min(1, pct));
  return `<div class="ring" style="width:${size}px;height:${size}px"><svg width="${size}" height="${size}" viewBox="0 0 ${size} ${size}"><defs><linearGradient id="rg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#a78bfa"/><stop offset="1" stop-color="#22d3ee"/></linearGradient></defs>
    <circle cx="${size / 2}" cy="${size / 2}" r="${r}" fill="none" stroke="var(--surf2)" stroke-width="${w}"/>
    <circle cx="${size / 2}" cy="${size / 2}" r="${r}" fill="none" stroke="url(#rg)" stroke-width="${w}" stroke-linecap="round" stroke-dasharray="${c}" stroke-dashoffset="${c * (1 - p)}" transform="rotate(-90 ${size / 2} ${size / 2})" style="transition:stroke-dashoffset 1s cubic-bezier(.2,.8,.2,1)"/></svg><span>${inner}</span></div>`;
}

/* Tezlik grafigi: [{t, wpm}] */
export function curve(points, w = 520, h = 120) {
  if (points.length < 2) return '';
  const mx = Math.max(20, ...points.map(p => p.wpm)) * 1.15, tx = points[points.length - 1].t || 1;
  const xy = points.map(p => [(p.t / tx) * (w - 20) + 10, h - 14 - (p.wpm / mx) * (h - 28)]);
  const d = xy.map((p, i) => (i ? 'L' : 'M') + p[0].toFixed(1) + ' ' + p[1].toFixed(1)).join(' ');
  const grid = [0.25, 0.5, 0.75].map(f => `<line x1="10" x2="${w - 10}" y1="${(h - 14 - f * (h - 28)).toFixed(1)}" y2="${(h - 14 - f * (h - 28)).toFixed(1)}"/>`).join('');
  return `<svg class="curve" viewBox="0 0 ${w} ${h}" preserveAspectRatio="none"><defs><linearGradient id="cf" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#8b7cff" stop-opacity=".45"/><stop offset="1" stop-color="#8b7cff" stop-opacity="0"/></linearGradient></defs>
    <g class="cg">${grid}</g><path d="${d} L${xy[xy.length - 1][0]} ${h - 14} L${xy[0][0]} ${h - 14}Z" fill="url(#cf)"/><path class="cgl" d="${d}" pathLength="1"/></svg>`;
}

/* Sessiya jurnalidan tezlik nuqtalari: oxirgi 4 soniya bo'yicha */
export function timeline(log, totalSec) {
  const ok = log.filter(l => l.ok).map(l => l.t / 1000), out = [], n = Math.max(2, Math.ceil(totalSec));
  for (let s = 1; s <= n; s++) {
    const a = Math.max(0, s - 4), cnt = ok.filter(t => t > a && t <= s).length;
    out.push({ t: s, wpm: (cnt / 5) * (60 / Math.min(4, s)) });
  }
  return out;
}

/* Raqamni sanab chiqish */
export function countUp(el, to, dur = 900, dec = 0, suffix = '') {
  const t0 = performance.now();
  const f = now => { const k = Math.min(1, (now - t0) / dur), e = 1 - (1 - k) ** 3; el.textContent = (to * e).toFixed(dec) + suffix; if (k < 1) requestAnimationFrame(f); };
  requestAnimationFrame(f);
}

/* Konfetti */
export function confetti(power = 1) {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const cv = document.createElement('canvas'); cv.className = 'confetti'; document.body.appendChild(cv);
  const ctx = cv.getContext('2d'), dpr = Math.min(2, devicePixelRatio || 1);
  const W = cv.width = innerWidth * dpr, H = cv.height = innerHeight * dpr;
  const cols = ['#a78bfa', '#22d3ee', '#fbbf24', '#fb7185', '#34d399', '#60a5fa'];
  const ps = Array.from({ length: Math.round(110 * power) }, () => ({
    x: W / 2 + (Math.random() - .5) * W * .25, y: H * .62, vx: (Math.random() - .5) * 15 * dpr, vy: -(7 + Math.random() * 13) * dpr,
    s: (4 + Math.random() * 7) * dpr, r: Math.random() * 6, vr: (Math.random() - .5) * .4, c: cols[(Math.random() * cols.length) | 0], rect: Math.random() > .4
  }));
  let t0 = performance.now();
  const step = now => {
    const dt = Math.min(2, (now - t0) / 16.7); t0 = now; ctx.clearRect(0, 0, W, H); let alive = 0;
    ps.forEach(p => { p.vy += .32 * dpr * dt; p.vx *= .992; p.x += p.vx * dt; p.y += p.vy * dt; p.r += p.vr * dt;
      if (p.y < H + 30) alive++; ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.r); ctx.fillStyle = p.c;
      if (p.rect) ctx.fillRect(-p.s / 2, -p.s / 4, p.s, p.s / 2); else { ctx.beginPath(); ctx.arc(0, 0, p.s / 3, 0, 7); ctx.fill(); } ctx.restore(); });
    if (alive) requestAnimationFrame(step); else cv.remove();
  };
  requestAnimationFrame(step);
}

export const flame = (cls = '') => `<svg class="flame ${cls}" viewBox="0 0 24 24" aria-hidden="true"><defs><linearGradient id="fl" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stop-color="#fb7185"/><stop offset="1" stop-color="#fbbf24"/></linearGradient></defs><path fill="url(#fl)" d="M12.5 2c.4 3-1.2 4.6-2.6 6.2C8.5 9.800 7 11.400 7 14a5 5 0 0 0 10 0c0-1.400-.5-2.600-1.300-3.600-.3 1.100-1 1.900-1.900 2.200.5-3.400-.2-7.600-1.300-10.600z"/></svg>`;
