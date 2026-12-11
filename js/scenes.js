/* Vektorli fon sahnalari, rang uslublari va daraja mukofotlari.
   Hammasi SVG: rang CSS o'zgaruvchilaridan olinadi, shuning uchun mavzu (qorong'i/yorug') va tanlangan rang bilan avtomatik moslashadi. */

export const ACCENTS = [
  { id: 'violet', lv: 1, a: '#6b7cff', b: '#4cb5e8', al: '#3f4fe0', bl: '#2b84c6', n: { uz: 'Binafsha', en: 'Violet', ru: 'Фиолетовый' } },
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

/* silliq tepalik chizig'i */
function curve(r, y, amp, col, op = 1) {
  let d = `M0 900 L0 ${y}`, px = 0;
  for (let i = 1; i <= 5; i++) { const x = 320 * i, yy = y + (r() * 2 - 1) * amp; d += ` Q${px + 160} ${(yy - amp * (i % 2 ? 1 : -.6)) | 0} ${x} ${yy | 0}`; px = x; }
  return `<path d="${d} L1600 900Z" fill="${col}" opacity="${op}"/>`;
}
/* archa: uch qavat uchburchak */
function pine(x, y, k) {
  let s = `<rect x="${x - 6 * k}" y="${y - 22 * k}" width="${12 * k}" height="${26 * k}"/>`;
  for (let i = 0; i < 3; i++) { const w = (44 + i * 22) * k, t = y - (190 - i * 52) * k, b = t + 80 * k; s += `<path d="M${x} ${t | 0} L${(x + w) | 0} ${b | 0} L${(x - w) | 0} ${b | 0}Z"/>`; }
  return s;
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
      <circle cx="260" cy="700" r="38" style="fill:var(--acc)" opacity=".5"/>`; },

  /* ---- ko'rinishlar (LOOKS) uchun sahnalar ---- */
  grid: () => { let h = '', v = '';
    for (let i = 0; i < 14; i++) { const y = 560 + Math.pow(i / 13, 2.2) * 340; h += `<line x1="0" x2="1600" y1="${y | 0}" y2="${y | 0}"/>`; }
    for (let i = -12; i <= 12; i++) v += `<line x1="800" y1="560" x2="${800 + i * 190}" y2="900"/>`;
    return `<defs><radialGradient id="glow"><stop offset="0" style="stop-color:var(--acc);stop-opacity:.5"/><stop offset="1" style="stop-color:var(--acc);stop-opacity:0"/></radialGradient>
      <linearGradient id="sun" x1="0" y1="0" x2="0" y2="1"><stop offset="0" style="stop-color:var(--acc)"/><stop offset="1" style="stop-color:var(--acc2)"/></linearGradient></defs>
      <rect width="1600" height="900" style="fill:var(--bg)"/><ellipse cx="800" cy="560" rx="620" ry="240" fill="url(#glow)" opacity=".6"/>
      <path d="M660 560 A140 140 0 0 1 940 560Z" fill="url(#sun)" opacity=".9"/>
      <g style="stroke:var(--bg)" stroke-width="7"><line x1="640" x2="960" y1="520" y2="520"/><line x1="640" x2="960" y1="492" y2="492"/><line x1="640" x2="960" y1="540" y2="540"/></g>
      <rect y="560" width="1600" height="340" style="fill:${mix(5)}"/><g style="stroke:var(--acc)" stroke-width="1.5" opacity=".26">${h}${v}</g>
      <line x1="0" x2="1600" y1="560" y2="560" style="stroke:var(--acc2)" stroke-width="2.5" opacity=".8"/>`; },
  blobs: () => `<defs><filter id="bl" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="70"/></filter></defs>
      <rect width="1600" height="900" style="fill:var(--bg)"/>
      <g filter="url(#bl)"><circle class="drift1" cx="260" cy="170" r="290" style="fill:var(--acc)" opacity=".5"/><circle class="drift2" cx="1360" cy="250" r="250" style="fill:var(--acc2)" opacity=".42"/>
      <circle cx="980" cy="860" r="320" fill="#ffb86b" opacity=".3"/><circle cx="120" cy="820" r="200" style="fill:var(--acc2)" opacity=".24"/></g>
      <g fill="none" style="stroke:var(--fg)" opacity=".09" stroke-width="1.5"><circle cx="1280" cy="210" r="150"/><circle cx="1280" cy="210" r="230"/><circle cx="330" cy="690" r="120"/><circle cx="330" cy="690" r="190"/></g>`,
  dunes: () => { const r = rng(31);
    return `<defs><radialGradient id="glow"><stop offset="0" style="stop-color:var(--acc2);stop-opacity:.5"/><stop offset="1" style="stop-color:var(--acc2);stop-opacity:0"/></radialGradient></defs>
      <rect width="1600" height="900" style="fill:var(--bg)"/><circle cx="1150" cy="430" r="330" fill="url(#glow)"/><circle cx="1150" cy="430" r="96" style="fill:var(--acc2)" opacity=".8"/>
      ${curve(r, 610, 70, mix(20, 'var(--acc2)'), .55)}${curve(r, 700, 60, mix(26), .8)}${curve(r, 800, 46, mix(13), 1)}`; },
  spring: () => { const r = rng(41); let pet = '', tr = '';
    for (let i = 0; i < 46; i++) pet += `<ellipse class="tw" style="animation-delay:${(r() * 6).toFixed(1)}s" cx="${(r() * 1600) | 0}" cy="${(r() * 640) | 0}" rx="7" ry="3.500" transform="rotate(${(r() * 180) | 0} ${(r() * 1600) | 0} ${(r() * 640) | 0})"/>`;
    for (const [x, y, k] of [[210, 700, 1.1], [520, 742, .8], [1130, 716, 1], [1420, 690, 1.25]]) tr += `<rect x="${x - 5 * k}" y="${y - 70 * k}" width="${10 * k}" height="${80 * k}" rx="4" style="fill:${mix(30, 'var(--fg)')}"/><circle cx="${x}" cy="${y - 100 * k}" r="${52 * k}" style="fill:var(--acc2)" opacity=".75"/><circle cx="${x - 34 * k}" cy="${y - 78 * k}" r="${34 * k}" style="fill:var(--acc2)" opacity=".55"/><circle cx="${x + 36 * k}" cy="${y - 80 * k}" r="${32 * k}" style="fill:var(--acc2)" opacity=".6"/>`;
    return SKY + `<circle cx="1240" cy="200" r="190" fill="url(#glow)"/><circle cx="1240" cy="200" r="52" style="fill:var(--acc2)" opacity=".8"/>${curve(r, 640, 60, mix(22), .6)}${curve(r, 720, 50, mix(32), .9)}${tr}${curve(r, 810, 36, mix(16), 1)}<g style="fill:var(--acc2)" opacity=".7">${pet}</g>`; },
  summer: () => { const r = rng(43); let rays = '';
    for (let i = 0; i < 16; i++) { const a = i * Math.PI / 8; rays += `<line x1="${(1160 + Math.cos(a) * 110) | 0}" y1="${(250 + Math.sin(a) * 110) | 0}" x2="${(1160 + Math.cos(a) * 170) | 0}" y2="${(250 + Math.sin(a) * 170) | 0}"/>`; }
    return SKY + `<circle cx="1160" cy="250" r="280" fill="url(#glow)"/><g class="drift1"><circle cx="1160" cy="250" r="82" style="fill:var(--acc)"/><g style="stroke:var(--acc)" stroke-width="10" stroke-linecap="round" opacity=".75">${rays}</g></g>
      <rect y="600" width="1600" height="300" style="fill:${mix(18, 'var(--acc2)')}"/>${wave(630, 22, mix(34, 'var(--acc2)'), .55, 'wv1')}${wave(700, 30, mix(26, 'var(--acc2)'), .75, 'wv2')}${wave(780, 36, mix(16, 'var(--acc2)'), .95, 'wv3')}`; },
  autumn: () => { const r = rng(47); let lf = '';
    for (let i = 0; i < 40; i++) { const x = (r() * 1600) | 0, y = (r() * 700) | 0, k = (.7 + r() * .9).toFixed(2); lf += `<path class="tw" style="animation-delay:${(r() * 6).toFixed(1)}s;fill:var(${r() > .5 ? '--acc' : '--acc2'})" d="M0 -12 Q9 -4 0 12 Q-9 -4 0 -12Z" transform="translate(${x} ${y}) rotate(${(r() * 360) | 0}) scale(${k})"/>`; }
    return SKY + `<circle cx="380" cy="260" r="230" fill="url(#glow)"/><circle cx="380" cy="260" r="60" style="fill:var(--acc)" opacity=".85"/>${ridge(r, 620, 140, mix(24, 'var(--acc2)'), .55, 8)}${curve(r, 710, 60, mix(30), .85)}${curve(r, 800, 40, mix(14), 1)}<g opacity=".8">${lf}</g>`; },
  winter: () => { const r = rng(53); let sn = '', pn = '';
    for (let i = 0; i < 90; i++) sn += `<circle class="tw" style="animation-delay:${(r() * 6).toFixed(1)}s" cx="${(r() * 1600) | 0}" cy="${(r() * 900) | 0}" r="${(1 + r() * 2.5).toFixed(1)}"/>`;
    for (const [x, y, k] of [[180, 760, 1.2], [300, 790, .8], [1250, 770, 1.1], [1390, 800, .85], [1500, 760, 1.3]]) pn += pine(x, y, k);
    return SKY + `<circle cx="1180" cy="210" r="200" fill="url(#glow)"/><circle cx="1180" cy="210" r="50" style="fill:var(--acc)" opacity=".7"/>${curve(r, 660, 50, mix(30, 'var(--fg)'), .5)}${curve(r, 740, 44, mix(44, 'var(--fg)'), .7)}<g style="fill:${mix(34)}">${pn}</g>${curve(r, 820, 30, mix(62, 'var(--fg)'), .9)}<g style="fill:var(--fg)" opacity=".8">${sn}</g>`; },
  navroz: () => { const r = rng(59); let tu = '', rays = '';
    for (let i = 0; i < 12; i++) { const a = Math.PI + i * Math.PI / 11; rays += `<line x1="${(800 + Math.cos(a) * 150) | 0}" y1="${(640 + Math.sin(a) * 150) | 0}" x2="${(800 + Math.cos(a) * 240) | 0}" y2="${(640 + Math.sin(a) * 240) | 0}"/>`; }
    for (let i = 0; i < 22; i++) { const x = 40 + i * 72 + ((r() * 30) | 0), y = 800 + ((r() * 60) | 0), k = (.8 + r() * .6).toFixed(2); tu += `<g transform="translate(${x} ${y}) scale(${k})"><path d="M0 0 V-70" fill="none" style="stroke:${mix(55)}" stroke-width="5"/><path d="M0 -30 Q-26 -40 -30 -14 Q-12 -22 0 -30Z" style="fill:${mix(55)}"/><path d="M-18 -70 Q-22 -104 -10 -112 L0 -96 L10 -112 Q22 -104 18 -70 Q0 -58 -18 -70Z" style="fill:var(--acc2)"/></g>`; }
    return SKY + `<circle cx="800" cy="640" r="380" fill="url(#glow)"/><circle cx="800" cy="640" r="120" style="fill:var(--acc2)" opacity=".85"/><g style="stroke:var(--acc2)" stroke-width="9" stroke-linecap="round" opacity=".55">${rays}</g>${curve(r, 660, 50, mix(26), .75)}${curve(r, 760, 40, mix(18), 1)}${tu}`; },
  newyear: () => { const r = rng(61); let sn = '', pn = '', li = '';
    for (let i = 0; i < 80; i++) sn += `<circle class="tw" style="animation-delay:${(r() * 6).toFixed(1)}s" cx="${(r() * 1600) | 0}" cy="${(r() * 900) | 0}" r="${(1 + r() * 2.2).toFixed(1)}"/>`;
    for (const [x, y, k] of [[240, 800, 1.6], [520, 820, 1], [1090, 815, 1.1], [1370, 800, 1.7]]) { pn += pine(x, y, k);
      for (let j = 0; j < 9; j++) { const t = j / 8, w = (20 + t * 70) * k; li += `<circle class="tw" style="animation-delay:${(r() * 3).toFixed(1)}s;fill:var(${j % 2 ? '--acc' : '--acc2'})" cx="${(x + (r() * 2 - 1) * w * .8) | 0}" cy="${(y - 190 * k + t * 170 * k) | 0}" r="${(4 * k).toFixed(1)}"/>`; }
      li += `<path d="M0 -12 L3.500 -3.500 L12 -3.500 L5 2 L7.500 11 L0 5.500 L-7.500 11 L-5 2 L-12 -3.500 L-3.500 -3.500Z" style="fill:var(--acc2)" transform="translate(${x} ${(y - 205 * k) | 0}) scale(${(1.4 * k).toFixed(2)})"/>`; }
    return SKY + stars(r, 50, 420) + `${curve(r, 700, 46, mix(36, 'var(--fg)'), .55)}<g style="fill:${mix(30, 'var(--ok)')}">${pn}</g>${li}${curve(r, 830, 26, mix(58, 'var(--fg)'), .9)}<g style="fill:var(--fg)" opacity=".8">${sn}</g>`; },
  /* ---- zamonaviy fonlar: .dk = tungi, .lt = kunduzgi (alohida chizilgan) ---- */
  mist: () => `<defs>
    <radialGradient id="mi1"><stop offset="0" style="stop-color:var(--acc);stop-opacity:.55"/><stop offset="1" style="stop-color:var(--acc);stop-opacity:0"/></radialGradient>
    <radialGradient id="mi2"><stop offset="0" style="stop-color:var(--acc2);stop-opacity:.42"/><stop offset="1" style="stop-color:var(--acc2);stop-opacity:0"/></radialGradient>
    <radialGradient id="mi3"><stop offset="0" stop-color="#a78bfa" stop-opacity=".34"/><stop offset="1" stop-color="#a78bfa" stop-opacity="0"/></radialGradient></defs>
    <rect width="1600" height="900" style="fill:var(--bg)"/>
    <g class="dk"><ellipse cx="300" cy="140" rx="720" ry="380" fill="url(#mi1)"/><ellipse cx="1380" cy="110" rx="620" ry="330" fill="url(#mi2)"/><ellipse cx="900" cy="920" rx="780" ry="320" fill="url(#mi3)" opacity=".7"/></g>
    <g class="lt"><ellipse cx="240" cy="90" rx="780" ry="400" fill="url(#mi1)" opacity=".45"/><ellipse cx="1420" cy="160" rx="640" ry="360" fill="url(#mi2)" opacity=".5"/><ellipse cx="800" cy="950" rx="880" ry="300" fill="#ffb98a" opacity=".18"/></g>`,
  mesh: () => `<defs>
    <pattern id="mg" width="56" height="56" patternUnits="userSpaceOnUse"><path d="M56 0H0V56" fill="none" style="stroke:var(--fg)" stroke-width="1"/></pattern>
    <pattern id="md" width="40" height="40" patternUnits="userSpaceOnUse"><circle cx="20" cy="20" r="1.700" style="fill:var(--fg)"/></pattern>
    <radialGradient id="mk" cx=".5" cy=".12" r=".8"><stop offset=".12" stop-color="#fff"/><stop offset="1" stop-color="#000"/></radialGradient>
    <mask id="mm"><rect width="1600" height="900" fill="url(#mk)"/></mask>
    <radialGradient id="mh"><stop offset="0" style="stop-color:var(--acc);stop-opacity:.5"/><stop offset="1" style="stop-color:var(--acc);stop-opacity:0"/></radialGradient></defs>
    <rect width="1600" height="900" style="fill:var(--bg)"/><ellipse cx="800" cy="0" rx="920" ry="440" fill="url(#mh)"/>
    <g mask="url(#mm)"><rect class="dk" width="1600" height="900" fill="url(#mg)" opacity=".26"/><rect class="lt" width="1600" height="900" fill="url(#md)" opacity=".5"/></g>`,
  deep: () => `<defs>
    <linearGradient id="dp" x1="0" y1="0" x2="1" y2="1"><stop offset="0" style="stop-color:color-mix(in srgb,var(--acc) 26%,var(--bg))"/><stop offset=".55" style="stop-color:var(--bg)"/><stop offset="1" style="stop-color:color-mix(in srgb,var(--acc2) 12%,var(--bg))"/></linearGradient>
    <radialGradient id="dg" cx=".85" cy="0" r=".6"><stop offset="0" style="stop-color:var(--acc2);stop-opacity:.4"/><stop offset="1" style="stop-color:var(--acc2);stop-opacity:0"/></radialGradient>
    <filter id="dn" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency=".8" numOctaves="1" stitchTiles="stitch"/><feColorMatrix type="saturate" values="0"/></filter></defs>
    <rect width="1600" height="900" fill="url(#dp)"/><rect width="1600" height="900" fill="url(#dg)"/>
    <rect class="dk" width="1600" height="900" filter="url(#dn)" opacity=".2" style="mix-blend-mode:overlay"/><rect class="lt" width="1600" height="900" filter="url(#dn)" opacity=".1" style="mix-blend-mode:multiply"/>`,
  /* Magnific: juicy_fish "Blue technical background 1" (sxema) - SVG niqob, rangi mavzudan olinadi */
  sxema: () => `<defs><radialGradient id="sxg" cx=".2" cy=".1" r=".9"><stop offset="0" style="stop-color:var(--acc);stop-opacity:.22"/><stop offset="1" style="stop-color:var(--acc);stop-opacity:0"/></radialGradient>
    <mask id="sxm"><image href="img/bg/sxema.svg" width="1600" height="900" preserveAspectRatio="xMidYMid slice"/></mask></defs>
    <rect width="1600" height="900" style="fill:var(--bg)"/><rect width="1600" height="900" fill="url(#sxg)"/>
    <rect class="dk" width="1600" height="900" mask="url(#sxm)" style="fill:var(--acc)" opacity=".45"/><rect class="lt" width="1600" height="900" mask="url(#sxm)" style="fill:var(--acc)" opacity=".4"/>`,
  /* Magnific: flatart "Blue technology background creative lighting" (tarmoq) - rasm; kunduzgi rejimda teskari rang */
  tarmoq: () => `<rect width="1600" height="900" style="fill:var(--bg)"/>
    <image class="dk" href="img/bg/tarmoq.webp" width="1600" height="900" preserveAspectRatio="xMidYMid slice" opacity=".9"/>
    <image class="lt" href="img/bg/tarmoq.webp" width="1600" height="900" preserveAspectRatio="xMidYMid slice" opacity=".55" style="filter:invert(1) hue-rotate(180deg)"/>`,
  contour: () => { let d = '';
    for (let i = 0; i < 17; i++) { const y = 300 + i * 38; let q = `M0 ${y}`;
      for (let x = 0; x <= 1600; x += 40) q += ` L${x} ${(y + Math.sin(x / 210 + i * .32) * (34 + i * 3.500) + Math.cos(x / 330 - i * .2) * 22) | 0}`;
      d += `<path d="${q}"/>`; }
    return `<defs><radialGradient id="cg" cx=".8" cy="0" r=".65"><stop offset="0" style="stop-color:var(--acc);stop-opacity:.34"/><stop offset="1" style="stop-color:var(--acc);stop-opacity:0"/></radialGradient></defs>
    <rect width="1600" height="900" style="fill:var(--bg)"/><rect width="1600" height="900" fill="url(#cg)"/>
    <g class="dk" fill="none" style="stroke:var(--acc)" stroke-width="1.500" opacity=".5">${d}</g><g class="lt" fill="none" style="stroke:var(--fg)" stroke-width="1.400" opacity=".22">${d}</g>`; }
};

/* Sahna SVG matni; thumb=true bo'lsa kichik ko'rinish uchun */
export function sceneSVG(id, uid = '') {
  let body = (BUILD[id] || BUILD.plain)();
  if (uid) body = body.replace(/id="(\w+)"/g, `id="$1-${uid}"`).replace(/url\(#(\w+)\)/g, `url(#$1-${uid})`);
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

/* ---------------- Ko'rinishlar: tayyor to'plam (ranglar tungi va kunduzgi + vektor fon) ----------------
   d = tungi, l = kunduzgi: [fon, karta foni, matn, xira matn, urg'u 1, urg'u 2, gradient ustidagi matn] */
export const LOOK_CATS = [['asosiy', 'Asosiy'], ['fon', 'Zamonaviy fonlar'], ['kiber', 'Kiber va elektron'], ['fasl', 'Fasllar'], ['bayram', 'Bayramlar']];
export const LOOKS = [
  { id: 'klassik', cat: 'asosiy', n: 'Klassik', sub: "Rang va fonni o'zingiz tanlaysiz", own: true,
    d: ['#0a0c14', '#10131f', '#eef0fa', '#9aa1bd', '#8b7cff', '#22d3ee', '#ffffff'], l: ['#f4f5fb', '#ffffff', '#161a33', '#5d6486', '#6d5bf0', '#0891b2', '#ffffff'] },
  { id: 'neon', cat: 'asosiy', n: 'Neon', sub: 'Qora fon, och-yashil nur', scene: 'grid',
    d: ['#07090a', '#0e1214', '#e9f1ec', '#7d8c86', '#b6ff3c', '#2ef2a0', '#06120a'], l: ['#f2f7ef', '#ffffff', '#0e1a12', '#56655c', '#2f8a06', '#0a8a62', '#ffffff'] },
  { id: 'shisha', cat: 'asosiy', n: 'Shisha', sub: 'Binafsha-pushti tuman', scene: 'blobs',
    d: ['#0d0716', '#170e26', '#fbf6ff', '#a99bc4', '#c56bff', '#ff6ec4', '#ffffff'], l: ['#fbf3fb', '#ffffff', '#2a1433', '#7a6488', '#9a35d8', '#d92f86', '#ffffff'] },
  { id: 'sokin', cat: 'asosiy', n: 'Sokin', sub: 'Iliq marjon va oltin', scene: 'dunes',
    d: ['#10141b', '#171c26', '#f1ede6', '#8b93a3', '#ff8a5c', '#ffd166', '#2a1206'], l: ['#f7f2ea', '#fffdf9', '#23201c', '#6f675c', '#d2501c', '#b27a08', '#ffffff'] },
  { id: 'tuman', cat: 'fon', n: 'Tuman', sub: "Yumshoq ko'k-binafsha aurora", scene: 'mist',
    d: ['#0a0c14', '#11141f', '#e9ecf6', '#8d95ad', '#7c8cff', '#4cb5e8', '#ffffff'], l: ['#f3f4fa', '#ffffff', '#151a2e', '#5a6180', '#4352d8', '#2b84c6', '#ffffff'] },
  { id: 'tor', cat: 'fon', n: "To'r", sub: "Nozik to'r va yorug'lik", scene: 'mesh',
    d: ['#0b0e13', '#12161d', '#e8edf2', '#8794a3', '#5eb0ef', '#7dd3c0', '#04141f'], l: ['#f2f5f8', '#ffffff', '#121b26', '#566577', '#1f6fb8', '#0f8a78', '#ffffff'] },
  { id: 'chuqur', cat: 'fon', n: 'Chuqur', sub: 'Chuqur gradient va nozik don', scene: 'deep',
    d: ['#0b0d1a', '#121528', '#eceefa', '#9096b8', '#8b8cff', '#6ea8ff', '#ffffff'], l: ['#f4f4fb', '#ffffff', '#1a1a33', '#5f5f86', '#5b4ee0', '#3b82d6', '#ffffff'] },
  { id: 'kontur', cat: 'fon', n: 'Kontur', sub: "Topografik to'lqin chiziqlari", scene: 'contour',
    d: ['#0a0f10', '#111819', '#e8f0ef', '#869995', '#3fc1a5', '#6aa6f0', '#04140f'], l: ['#f1f6f5', '#ffffff', '#10201e', '#516662', '#12846c', '#2f6fc0', '#ffffff'] },
  { id: 'sxema', cat: 'kiber', n: 'Sxema', sub: "Chip yo'llari va tugunlar", scene: 'sxema',
    d: ['#0a1020', '#101830', '#e8efff', '#8a9bc4', '#4aa3ff', '#37e0d0', '#041428'], l: ['#f1f5fb', '#ffffff', '#101c33', '#56688a', '#1f6fd1', '#0f9a8e', '#ffffff'] },
  { id: 'tarmoq', cat: 'kiber', n: 'Tarmoq', sub: "Yorug' tugunlar va aloqa chiziqlari", scene: 'tarmoq',
    d: ['#070b1c', '#0e1430', '#e6ecff', '#8a96c2', '#5b8cff', '#46d6ff', '#04102a'], l: ['#f0f4fc', '#ffffff', '#0f1a36', '#56648c', '#2f5fe0', '#0a88b8', '#ffffff'] },
  { id: 'fasl', cat: 'fasl', n: 'Hozirgi fasl', sub: "Yil fasliga qarab o'zi almashadi", auto: true },
  { id: 'bahor', cat: 'fasl', n: 'Bahor', sub: 'Gullagan daraxtlar', scene: 'spring',
    d: ['#0b1410', '#111d17', '#eef7f0', '#8ea598', '#5fe39a', '#ff9ec7', '#062012'], l: ['#f0f8f1', '#ffffff', '#13261a', '#577060', '#1c9453', '#d0407a', '#ffffff'] },
  { id: 'yoz', cat: 'fasl', n: 'Yoz', sub: "Quyosh va to'lqinlar", scene: 'summer',
    d: ['#071521', '#0c1e2e', '#eef7fb', '#89a3b3', '#ffd23f', '#38c6f4', '#2a1c00'], l: ['#ecf7fd', '#ffffff', '#0b2536', '#4f6f82', '#c77d00', '#067fae', '#ffffff'] },
  { id: 'kuz', cat: 'fasl', n: 'Kuz', sub: 'Xazonrezgi', scene: 'autumn',
    d: ['#17100b', '#211710', '#f8efe6', '#a8978a', '#ff9d2e', '#e2553a', '#2a1404'], l: ['#faf2e8', '#fffaf4', '#2b1b10', '#7a6654', '#c2600a', '#b0381f', '#ffffff'] },
  { id: 'qish', cat: 'fasl', n: 'Qish', sub: 'Qor va archalar', scene: 'winter',
    d: ['#0a1220', '#101b2e', '#eef4fc', '#8d9db8', '#8fd3ff', '#c8b6ff', '#06182a'], l: ['#eef4fb', '#ffffff', '#12203a', '#586a8a', '#1a78ba', '#664ed4', '#ffffff'] },
  { id: 'navroz', cat: 'bayram', n: "Navro'z", sub: 'Lolalar va quyosh', scene: 'navroz',
    d: ['#0c1509', '#121f0e', '#f3f9ec', '#95a787', '#9be15d', '#ff5d73', '#0c2002'], l: ['#f3f9ea', '#ffffff', '#1a2a10', '#5e7250', '#47900e', '#cf2745', '#ffffff'] },
  { id: 'yangiyil', cat: 'bayram', n: 'Yangi yil', sub: 'Archa va chiroqlar', scene: 'newyear',
    d: ['#0a0f1c', '#111829', '#f3f6ff', '#8f9bb8', '#ff5964', '#ffd166', '#ffffff'], l: ['#f4f6fb', '#ffffff', '#171d33', '#5d6787', '#cf2636', '#b17600', '#ffffff'] }
];
/* fasl: 3-5 bahor, 6-8 yoz, 9-11 kuz, 12-2 qish */
export function seasonLook(date = new Date()) { const m = date.getMonth() + 1; return m >= 3 && m <= 5 ? 'bahor' : m >= 6 && m <= 8 ? 'yoz' : m >= 9 && m <= 11 ? 'kuz' : 'qish'; }
/* tanlangan id -> haqiqiy ko'rinish ("fasl" bo'lsa joriy faslniki) */
export function resolveLook(id, date) { const x = LOOKS.find(k => k.id === id) || LOOKS[0]; return x.auto ? LOOKS.find(k => k.id === seasonLook(date)) : x; }
export function lookVars(p) { return `--bg:${p[0]};--bg2:${p[1]};--fg:${p[2]};--mut:${p[3]};--acc:${p[4]};--acc2:${p[5]};--on:${p[6]};--grad:linear-gradient(135deg,${p[4]},${p[5]});--g2:linear-gradient(135deg,${p[4]} 0%,color-mix(in srgb,${p[4]} 55%,${p[5]}) 45%,${p[5]} 100%)`; }
export function injectLooks() {
  if (document.getElementById('look-css')) return;
  const st = document.createElement('style'); st.id = 'look-css';
  st.textContent = LOOKS.filter(x => x.d && !x.own).map(x => `:root[data-look=${x.id}][data-look]{${lookVars(x.d)}}\n:root[data-look=${x.id}][data-theme=light][data-look]{${lookVars(x.l)}}`).join('\n');
  document.head.appendChild(st);
}
