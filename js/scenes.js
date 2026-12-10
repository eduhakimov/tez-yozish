/* Vektorli fon sahnalari, rang uslublari va daraja mukofotlari.
   Hammasi SVG: rang CSS o'zgaruvchilaridan olinadi, shuning uchun mavzu (qorong'i/yorug') va tanlangan rang bilan avtomatik moslashadi. */

export const ACCENTS = [
  { id: 'violet', lv: 1, a: '#8b7cff', b: '#22d3ee', al: '#6d5bf0', bl: '#0891b2', n: { uz: 'Binafsha', en: 'Violet', ru: 'Фиолетовый' } },
  { id: 'sky', lv: 1, a: '#38bdf8', b: '#818cf8', al: '#0284c7', bl: '#6366f1', n: { uz: "Osmon", en: 'Sky', ru: 'Небо' } },
  { id: 'emerald', lv: 3, a: '#34d399', b: '#a3e635', al: '#059669', bl: '#65a30d', n: { uz: 'Zumrad', en: 'Emerald', ru: 'Изумруд' } },
  { id: 'sunset', lv: 5, a: '#fb923c', b: '#f472b6', al: '#ea580c', bl: '#db2777', n: { uz: 'Quyosh botishi', en: 'Sunset', ru: 'Закат' } },
  { id: 'rose', lv: 8, a: '#fb7185', b: '#c084fc', al: '#e11d48', bl: '#9333ea', n: { uz: 'Atirgul', en: 'Rose', ru: 'Роза' } },
  { id: 'gold', lv: 12, a: '#fbbf24', b: '#f97316', al: '#d97706', bl: '#c2410c', n: { uz: 'Oltin', en: 'Gold', ru: 'Золото' } }
];

export const SCENES = [
  { id: 'aurora', lv: 1, n: { uz: 'Aurora', en: 'Aurora', ru: 'Аврора' } },
  { id: 'plain', lv: 1, n: { uz: 'Sodda', en: 'Plain', ru: 'Простой' } },
  { id: 'mountains', lv: 2, n: { uz: "Tog'lar", en: 'Mountains', ru: 'Горы' } },
  { id: 'ocean', lv: 4, n: { uz: 'Okean', en: 'Ocean', ru: 'Океан' } },
  { id: 'city', lv: 6, n: { uz: 'Tungi shahar', en: 'Night city', ru: 'Ночной город' } },
  { id: 'space', lv: 9, n: { uz: 'Koinot', en: 'Space', ru: 'Космос' } }
];

/* Mukofotlar daraja bo'yicha */
export const REWARDS = [
  ...ACCENTS.filter(x => x.lv > 1).map(x => ({ lv: x.lv, kind: 'accent', id: x.id, n: x.n })),
  ...SCENES.filter(x => x.lv > 1).map(x => ({ lv: x.lv, kind: 'scene', id: x.id, n: x.n }))
].sort((a, b) => a.lv - b.lv);
export const rewardsAt = lv => REWARDS.filter(r => r.lv === lv);
export const nextReward = lv => REWARDS.find(r => r.lv > lv);

/* Rang uslublarini CSS sifatida bir marta kiritish */
export function injectAccents() {
  if (document.getElementById('accent-css')) return;
  const st = document.createElement('style'); st.id = 'accent-css';
  st.textContent = ACCENTS.map(x => `:root[data-accent=${x.id}]{--acc:${x.a};--acc2:${x.b};--grad:linear-gradient(135deg,${x.a},${x.b});--g2:linear-gradient(135deg,${x.a} 0%,color-mix(in srgb,${x.a} 55%,${x.b}) 45%,${x.b} 100%)}
:root[data-theme=light][data-accent=${x.id}]{--acc:${x.al};--acc2:${x.bl};--grad:linear-gradient(135deg,${x.al},${x.bl});--g2:linear-gradient(135deg,${x.al} 0%,color-mix(in srgb,${x.al} 55%,${x.bl}) 45%,${x.bl} 100%)}`).join('\n');
  document.head.appendChild(st);
}

/* Deterministik tasodifiy sonlar: har safar bir xil rasm */
const rng = seed => () => (seed = (seed * 1664525 + 1013904223) >>> 0) / 4294967296;

const SKY = `<defs><linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" style="stop-color:var(--bg)"/><stop offset="1" style="stop-color:color-mix(in srgb,var(--acc) 26%,var(--bg))"/></linearGradient>
<radialGradient id="glow"><stop offset="0" style="stop-color:var(--acc2);stop-opacity:.55"/><stop offset="1" style="stop-color:var(--acc2);stop-opacity:0"/></radialGradient></defs><rect width="1600" height="900" fill="url(#sky)"/>`;
const mix = (p, c = 'var(--acc)') => `color-mix(in srgb,${c} ${p}%,var(--bg))`;

function stars(r, n, h) {
  let s = ''; for (let i = 0; i < n; i++) s += `<circle class="tw" style="animation-delay:${(r() * 6).toFixed(1)}s" cx="${(r() * 1600) | 0}" cy="${(r() * h) | 0}" r="${(0.6 + r() * 1.5).toFixed(1)}"/>`;
  return `<g class="stars">${s}</g>`;
}
function ridge(r, y, amp, col, op = 1, steps = 9) {
  let d = `M0 900 L0 ${y}`; for (let i = 1; i <= steps; i++) d += ` L${(1600 / steps * i) | 0} ${(y - r() * amp) | 0}`;
  return `<path d="${d} L1600 900Z" fill="${col}" opacity="${op}"/>`;
}
function wave(y, amp, col, op, cls) {
  let d = `M0 ${y}`; for (let x = 0; x <= 3200; x += 200) d += ` Q${x + 100} ${y - amp} ${x + 200} ${y}`;
  return `<path class="${cls}" d="${d} L3200 900 L0 900Z" fill="${col}" opacity="${op}"/>`;
}

const BUILD = {
  aurora: () => '',
  plain: () => '',
  mountains: () => { const r = rng(7);
    return SKY + stars(r, 50, 380) + `<circle cx="1180" cy="230" r="170" fill="url(#glow)"/><circle cx="1180" cy="230" r="46" style="fill:var(--acc2)" opacity=".9"/>
      <g class="drift1">${ridge(r, 600, 150, mix(22, 'var(--acc2)'), .55, 8)}</g><g class="drift2">${ridge(r, 690, 130, mix(34), .8, 10)}</g>${ridge(r, 790, 90, mix(14), 1, 12)}`; },
  ocean: () => { const r = rng(11);
    return SKY + stars(r, 36, 300) + `<circle cx="800" cy="520" r="260" fill="url(#glow)"/><circle cx="800" cy="520" r="70" style="fill:var(--acc2)" opacity=".85"/>
      <rect y="560" width="1600" height="340" style="fill:color-mix(in srgb,var(--acc) 16%,var(--bg))"/>
      ${wave(590, 24, mix(30, 'var(--acc2)'), .5, 'wv1')}${wave(660, 34, mix(26), .7, 'wv2')}${wave(740, 40, mix(18), .95, 'wv3')}`; },
  city: () => { const r = rng(23); let far = '', near = '', win = '';
    for (let x = 0; x < 1600; x += 70 + r() * 40) { const h = 140 + r() * 300, w = 60 + r() * 50; far += `<rect x="${x | 0}" y="${(900 - h) | 0}" width="${w | 0}" height="${h | 0}"/>`; }
    for (let x = -20; x < 1600; x += 90 + r() * 70) { const h = 90 + r() * 240, w = 70 + r() * 60, y = 900 - h; near += `<rect x="${x | 0}" y="${y | 0}" width="${w | 0}" height="${h | 0}"/>`;
      for (let wy = y + 16; wy < 880; wy += 26) for (let wx = x + 10; wx < x + w - 12; wx += 20) if (r() > .62) win += `<rect x="${wx | 0}" y="${wy | 0}" width="7" height="10" rx="1.500"/>`; }
    return SKY + stars(r, 60, 360) + `<g style="fill:${mix(24, 'var(--acc2)')}" opacity=".7">${far}</g><g style="fill:${mix(8)}">${near}</g><g class="lit" style="fill:var(--acc2)" opacity=".85">${win}</g>`; },
  space: () => { const r = rng(5);
    return `<defs><radialGradient id="neb1"><stop offset="0" style="stop-color:var(--acc);stop-opacity:.4"/><stop offset="1" style="stop-color:var(--acc);stop-opacity:0"/></radialGradient>
      <radialGradient id="neb2"><stop offset="0" style="stop-color:var(--acc2);stop-opacity:.3"/><stop offset="1" style="stop-color:var(--acc2);stop-opacity:0"/></radialGradient>
      <radialGradient id="pl" cx=".35" cy=".3"><stop offset="0" style="stop-color:var(--acc2)"/><stop offset="1" style="stop-color:color-mix(in srgb,var(--acc) 60%,var(--bg))"/></radialGradient></defs>
      <rect width="1600" height="900" style="fill:color-mix(in srgb,var(--acc) 6%,var(--bg))"/><ellipse cx="300" cy="250" rx="520" ry="320" fill="url(#neb1)"/><ellipse cx="1300" cy="650" rx="560" ry="340" fill="url(#neb2)"/>
      ${stars(r, 120, 900)}<g class="drift1"><circle cx="1260" cy="230" r="92" fill="url(#pl)"/><ellipse cx="1260" cy="230" rx="170" ry="32" fill="none" style="stroke:var(--acc2)" stroke-width="5" opacity=".55" transform="rotate(-18 1260 230)"/></g>
      <circle cx="260" cy="700" r="38" style="fill:var(--acc)" opacity=".5"/>`; }
};

/* Sahna SVG matni; thumb=true bo'lsa kichik ko'rinish uchun */
export function sceneSVG(id) {
  const body = (BUILD[id] || BUILD.plain)();
  return body ? `<svg viewBox="0 0 1600 900" preserveAspectRatio="xMidYMax slice" aria-hidden="true">${body}</svg>` : '';
}

/* Sahnani sahifa fonida o'rnatish */
export function applyScene(id) {
  let el = document.getElementById('bg');
  if (!el) { el = document.createElement('div'); el.id = 'bg'; document.body.prepend(el); }
  if (el.dataset.s === id) return;
  el.dataset.s = id; el.innerHTML = sceneSVG(id);
  document.documentElement.dataset.bg = id;
}
