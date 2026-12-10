/* "So'z yomg'iri" va "Samolyot": so'zlarni urib tushirish o'yinlari (canvas). mode: 'rain' | 'plane' */
import { LAYOUTS } from './layouts.js';
import { testText } from './curriculum.js';
import { beep } from './run.js';

export function startRain({ el, layoutId, sound, onEnd, onHud, mode = 'rain' }) {
  const plane = mode === 'plane';
  const L = LAYOUTS[layoutId];
  el.innerHTML = '<canvas class="rain"></canvas><input class="cap" id="rcap" autocomplete="off" autocorrect="off" autocapitalize="off" spellcheck="false" aria-label="typing">';
  const cv = el.querySelector('canvas'), cap = el.querySelector('#rcap'), ctx = cv.getContext('2d');
  let W = 0, H = 0, dpr = 1;
  const fit = () => { dpr = Math.min(2, devicePixelRatio || 1); W = cv.clientWidth; H = cv.clientHeight; cv.width = W * dpr; cv.height = H * dpr; };
  fit(); const ro = new ResizeObserver(fit); ro.observe(cv);
  const words = [...new Set(testText(layoutId, 'soz', Date.now() % 99991).split(' '))].filter(w => w.length >= 2 && w.length <= 9);
  const css = getComputedStyle(document.documentElement), col = n => css.getPropertyValue(n).trim() || '#fff';
  let py = 0, shots = [], items = [], score = 0, lives = 3, typed = '', target = null, t0 = performance.now(), last = t0, spawn = 0, over = false, raf = 0, hits = 0, miss = 0, parts = [];
  const hud = () => onHud({ score, lives });
  const spawnWord = () => {
    const w = words[(Math.random() * words.length) | 0]; ctx.font = '700 22px JetBrains Mono, monospace';
    const wd = ctx.measureText(w).width + 24;
    if (plane) items.push({ w, x: W + 10, y: 50 + Math.random() * Math.max(10, H - 130), wd, v: 0 });
    else items.push({ w, x: 12 + Math.random() * Math.max(10, W - wd - 24), y: -20, wd, v: 0 });
  };
  const burst = (x, y, c) => { for (let i = 0; i < 14; i++) parts.push({ x, y, vx: (Math.random() - .5) * 6, vy: (Math.random() - .8) * 5, l: 1, c }); };
  const press = ch => {
    if (over) return;
    const cand = target && items.includes(target) ? target : null;
    const next = typed + ch;
    const m = cand && cand.w.startsWith(next) ? cand : items.filter(i => i.w.startsWith(next)).sort((a, b) => b.y - a.y)[0];
    if (!m) { miss++; beep('err', sound); return; }
    target = m; typed = next; beep('ok', sound);
    if (typed === m.w) { if (plane) shots.push({ x1: 70, y1: py, x2: m.x, y2: m.y, l: 1 }); score += m.w.length >= 6 ? 2 : 1; hits++; burst(m.x + m.wd / 2, m.y, '#34d399'); items = items.filter(i => i !== m); typed = ''; target = null; beep('done', sound); hud(); }
  };
  const onKey = e => {
    if (e.key === 'Escape') return;
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    if (e.keyCode === 229 || e.key === 'Unidentified') return;
    let ch = null;
    if (e.code && L.map[e.code]) { const [b, s] = L.map[e.code]; ch = e.shiftKey ? s : b; } else if (e.key && [...e.key].length === 1) ch = e.key;
    if (e.key === 'Backspace') { typed = ''; target = null; e.preventDefault(); return; }
    if (ch && ch !== ' ') { e.preventDefault(); press(ch.toLowerCase()); }
  };
  document.addEventListener('keydown', onKey);
  cap.addEventListener('input', () => { const v = cap.value; cap.value = ''; [...v].forEach(c => c !== ' ' && press(c.toLowerCase())); });
  el.addEventListener('pointerdown', () => cap.focus({ preventScroll: true })); cap.focus({ preventScroll: true });
  const end = () => {
    over = true; cancelAnimationFrame(raf); document.removeEventListener('keydown', onKey); ro.disconnect();
    const sec = (performance.now() - t0) / 1000;
    onEnd({ score, sec, hits, miss, wpm: sec ? (hits * 5 / 5) / (sec / 60) : 0, acc: hits + miss ? hits / (hits + miss) * 100 : 100, typed: hits * 5 });
  };
  const frame = now => {
    const dt = Math.min(50, now - last) / 16.7; last = now;
    const lvl = (now - t0) / 1000, speed = 0.55 + Math.min(2.4, lvl / 40), gap = Math.max(650, 1900 - lvl * 18);
    if ((spawn -= dt * 16.7) <= 0) { spawnWord(); spawn = gap; }
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.clearRect(0, 0, W, H);
    ctx.font = '700 22px JetBrains Mono, monospace'; ctx.textBaseline = 'middle';
    if (plane) { const g = ctx.createLinearGradient(0, 0, 70, 0); g.addColorStop(0, 'rgba(251,113,133,.3)'); g.addColorStop(1, 'rgba(251,113,133,0)'); ctx.fillStyle = g; ctx.fillRect(0, 0, 70, H);
      const ty = target && items.includes(target) ? target.y : H / 2; py += (ty - py) * Math.min(1, .12 * dt); if (!py) py = H / 2; drawPlane(ctx, 44, py); }
    else { const g = ctx.createLinearGradient(0, H - 50, 0, H); g.addColorStop(0, 'rgba(251,113,133,0)'); g.addColorStop(1, 'rgba(251,113,133,.35)'); ctx.fillStyle = g; ctx.fillRect(0, H - 50, W, 50); }
    items.forEach(i => { if (plane) { i.x -= (speed * 1.1 + i.w.length * 0.012) * dt; ctx.strokeStyle = 'rgba(255,255,255,.12)'; ctx.beginPath(); ctx.moveTo(i.x + i.wd, i.y); ctx.lineTo(i.x + i.wd + 38, i.y); ctx.stroke(); } else i.y += (speed + i.w.length * 0.015) * dt;
      const hit = target === i; ctx.fillStyle = hit ? 'rgba(139,124,255,.55)' : 'rgba(255,255,255,.09)'; ctx.strokeStyle = hit ? '#a78bfa' : 'rgba(255,255,255,.18)';
      ctx.beginPath(); ctx.roundRect(i.x, i.y - 18, i.wd, 36, 12); ctx.fill(); ctx.stroke();
      let x = i.x + 12; [...i.w].forEach((c, k) => { ctx.fillStyle = hit && k < typed.length ? '#34d399' : col('--fg'); ctx.fillText(c, x, i.y + 1); x += ctx.measureText(c).width; }); });
    const fell = items.filter(i => plane ? i.x < 76 : i.y > H - 18);
    if (fell.length) { fell.forEach(i => burst(plane ? 70 : i.x + i.wd / 2, plane ? i.y : H - 20, '#fb7185')); items = items.filter(i => !fell.includes(i)); lives -= fell.length; beep('err', sound); if (target && !items.includes(target)) { target = null; typed = ''; } hud(); if (lives <= 0) { end(); return; } }
    shots.forEach(h => { ctx.globalAlpha = Math.max(0, h.l); ctx.strokeStyle = '#a78bfa'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(h.x1, h.y1); ctx.lineTo(h.x2, h.y2); ctx.stroke(); h.l -= .12; }); ctx.globalAlpha = 1; ctx.lineWidth = 1; shots = shots.filter(h => h.l > 0);
    parts.forEach(p => { p.x += p.vx; p.y += p.vy; p.vy += .25; p.l -= .03; ctx.globalAlpha = Math.max(0, p.l); ctx.fillStyle = p.c; ctx.fillRect(p.x, p.y, 4, 4); }); ctx.globalAlpha = 1; parts = parts.filter(p => p.l > 0);
    raf = requestAnimationFrame(frame);
  };
  hud(); raf = requestAnimationFrame(frame);
  return { destroy() { if (!over) { over = true; cancelAnimationFrame(raf); document.removeEventListener('keydown', onKey); ro.disconnect(); } } };
}

/* Samolyot rasmi (vektor yo'l) */
function drawPlane(ctx, x, y) {
  ctx.save(); ctx.translate(x, y);
  ctx.fillStyle = 'rgba(167,139,250,.9)'; ctx.strokeStyle = '#fff'; ctx.lineWidth = 1.5;
  ctx.beginPath(); ctx.moveTo(34, 0); ctx.quadraticCurveTo(10, -9, -22, -8); ctx.lineTo(-30, -20); ctx.lineTo(-20, -20); ctx.lineTo(-8, -8); ctx.lineTo(-8, 8); ctx.lineTo(-20, 20); ctx.lineTo(-30, 20); ctx.lineTo(-22, 8); ctx.quadraticCurveTo(10, 9, 34, 0); ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#22d3ee'; ctx.beginPath(); ctx.ellipse(12, -1, 8, 3.500, 0, 0, 7); ctx.fill();
  ctx.restore(); ctx.lineWidth = 1;
}
