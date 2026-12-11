/* Bosh sahifa uchun kiber/elektron fon: sxema yo'llari (chiplar), ular bo'ylab yuguruvchi impulslar va sekin tushuvchi kod harflari.
   Yengil: bitta canvas, 30 kadr/s, sahifa yashirin yoki ekrandan chiqsa to'xtaydi; "harakatni kamaytirish" bo'lsa bitta kadr chiziladi. */
const GL = '01<>{}[]/\\;=+*#$%&|~'.split('');
const rnd = (a, b) => a + Math.random() * (b - a);

export function startCyber(host, motionOn = true) {
  const cv = document.createElement('canvas'); cv.className = 'cyb'; cv.setAttribute('aria-hidden', 'true');
  host.prepend(cv);
  const ctx = cv.getContext('2d');
  const reduce = !motionOn || matchMedia('(prefers-reduced-motion:reduce)').matches;
  let W = 0, H = 0, traces = [], pulses = [], cols = [], raf = 0, last = 0, alive = true, col1 = '#6b7cff', col2 = '#4cb5e8', light = false;

  const read = () => { const cs = getComputedStyle(document.documentElement); col1 = cs.getPropertyValue('--acc').trim() || col1; col2 = cs.getPropertyValue('--acc2').trim() || col2; light = document.documentElement.dataset.theme === 'light'; };

  /* panjara: 36 px; yo'l = gorizontal/vertikal bo'laklar va 45 gradusli burilishlar */
  function build() {
    const G = 36, cw = Math.ceil(W / G), ch = Math.ceil(H / G), n = W < 600 ? 7 : 15; traces = []; pulses = [];
    for (let i = 0; i < n; i++) {
      let x = Math.floor(rnd(0, cw)), y = Math.floor(rnd(1, ch - 2)), dx = Math.random() < .5 ? 1 : -1, dy = 0; const pts = [[x * G, y * G]];
      const segs = Math.floor(rnd(4, 8));
      for (let s = 0; s < segs; s++) {
        const len = Math.floor(rnd(2, 7)); x += dx * len; y += dy * len; pts.push([x * G, y * G]);
        if (dy === 0) { dy = Math.random() < .5 ? 1 : -1; dx = 0; } else { dx = Math.random() < .5 ? 1 : -1; dy = 0; }
        if (s % 2 === 0) { x += dx; y += dy; pts.push([x * G, y * G]); }   /* qisqa diagonal burilish */
      }
      let L = 0; const seg = []; for (let k = 1; k < pts.length; k++) { const d = Math.hypot(pts[k][0] - pts[k - 1][0], pts[k][1] - pts[k - 1][1]); seg.push(d); L += d; }
      traces.push({ pts, seg, L });
      pulses.push({ t: i % traces.length, p: Math.random(), v: rnd(.05, .11), c: i % 2 });
    }
    const cn = Math.floor(W / 64); cols = [];
    for (let i = 0; i < cn; i++) if (Math.random() < .55) cols.push({ x: 20 + i * 64 + rnd(-8, 8), y: rnd(-H, H), v: rnd(14, 30), n: Math.floor(rnd(5, 11)), ch: Array.from({ length: 12 }, () => GL[Math.floor(Math.random() * GL.length)]) });
  }

  const at = (tr, p) => { let d = p * tr.L; for (let k = 0; k < tr.seg.length; k++) { if (d <= tr.seg[k] || k === tr.seg.length - 1) { const a = tr.pts[k], b = tr.pts[k + 1], f = tr.seg[k] ? Math.min(1, d / tr.seg[k]) : 0; return [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f]; } d -= tr.seg[k]; } return tr.pts[0]; };

  function draw(dt) {
    ctx.clearRect(0, 0, W, H);
    const kT = light ? .16 : .2, kP = light ? .55 : .8, kR = light ? .12 : .16;
    /* yo'llar */
    ctx.lineWidth = 1.2; ctx.strokeStyle = col1; ctx.globalAlpha = kT;
    for (const tr of traces) { ctx.beginPath(); tr.pts.forEach((p, i) => i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1])); ctx.stroke(); }
    ctx.fillStyle = col2; ctx.globalAlpha = kT * 2.2;
    for (const tr of traces) for (const e of [tr.pts[0], tr.pts[tr.pts.length - 1]]) { ctx.beginPath(); ctx.arc(e[0], e[1], 3.2, 0, 6.283); ctx.fill(); }
    /* impulslar */
    for (const pu of pulses) {
      const tr = traces[pu.t]; pu.p += pu.v * dt / (tr.L / 400); if (pu.p > 1.15) { pu.p = -.1; pu.t = Math.floor(Math.random() * traces.length); }
      const c = pu.c ? col1 : col2;
      for (let s = 0; s < 14; s++) { const p = pu.p - s * .012; if (p < 0 || p > 1) continue; const q = at(tr, p); ctx.globalAlpha = kP * (1 - s / 14) * (s ? .5 : 1); ctx.fillStyle = c; ctx.beginPath(); ctx.arc(q[0], q[1], s ? 2 : 3, 0, 6.283); ctx.fill(); }
    }
    /* kod harflari */
    ctx.font = '600 14px "JetBrains Mono",ui-monospace,Consolas,monospace'; ctx.fillStyle = col2; ctx.textAlign = 'center';
    for (const c of cols) {
      c.y += c.v * dt; if (c.y - c.n * 18 > H) { c.y = -20; c.x = 20 + Math.floor(Math.random() * Math.floor(W / 64)) * 64; }
      for (let i = 0; i < c.n; i++) { ctx.globalAlpha = kR * (1 - i / c.n) * (i === 0 ? 2.2 : 1); ctx.fillText(c.ch[i % c.ch.length], c.x, c.y - i * 18); }
      if (Math.random() < .03) c.ch[Math.floor(Math.random() * c.ch.length)] = GL[Math.floor(Math.random() * GL.length)];
    }
    ctx.globalAlpha = 1;
  }

  function size() {
    const r = host.getBoundingClientRect(); W = Math.min(innerWidth, 1600); H = innerWidth < 700 ? 520 : 640;
    const dpr = Math.min(devicePixelRatio || 1, 1.5); cv.width = W * dpr; cv.height = H * dpr; cv.style.height = H + 'px'; ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    read(); build(); draw(0);
  }
  const tick = t => {
    if (!alive) return; raf = requestAnimationFrame(tick);
    if (document.hidden || scrollY > H) { last = t; return; }
    if (t - last < 33) return; const dt = Math.min(.1, (t - last) / 1000); last = t; draw(dt);
  };
  const onResize = () => size(); const onTheme = new MutationObserver(() => { read(); if (reduce) draw(0); });
  size(); addEventListener('resize', onResize);
  onTheme.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme', 'data-look', 'data-accent'] });
  if (!reduce) raf = requestAnimationFrame(t => { last = t; tick(t); });
  return () => { alive = false; cancelAnimationFrame(raf); removeEventListener('resize', onResize); onTheme.disconnect(); cv.remove(); };
}
