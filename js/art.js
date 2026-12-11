/* Sayt uchun o'zimiz chizgan illyustratsiyalar (SVG). Ranglar mavzudan: --acc, --acc2, --warn, --ok, --fg. Tashqi rasm ishlatilmaydi. */
let n = 0;
const G = (a, b) => { const id = 'ag' + (++n); return [id, `<linearGradient id="${id}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient>`]; };
const A = 'var(--acc,#8b7bff)', B = 'var(--acc2,#38bdf8)', W = 'var(--warn,#fbbf24)', K = 'var(--ok,#34d399)';
const wrap = (body, defs = '') => `<svg class="art" viewBox="0 0 320 200" aria-hidden="true"><defs>${defs}<radialGradient id="ar${++n}" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="${A}" stop-opacity=".35"/><stop offset="1" stop-color="${A}" stop-opacity="0"/></radialGradient></defs><ellipse cx="160" cy="112" rx="150" ry="86" fill="url(#ar${n})"/>${body}</svg>`;
const star = (x, y, s, c) => `<path d="M${x} ${y - s}l${s * .3} ${s * .7} ${s * .7} ${s * .3} -${s * .7} ${s * .3} -${s * .3} ${s * .7} -${s * .3} -${s * .7} -${s * .7} -${s * .3} ${s * .7} -${s * .3}z" fill="${c}" opacity=".85"/>`;
export const ART = {
  /* reyting: zinapoya va kubok */
  podium() {
    const [g1, d1] = G(A, B), [g2, d2] = G(W, '#f97316');
    return wrap(`
      <rect x="62" y="124" width="62" height="56" rx="8" fill="url(#${g1})" opacity=".55"/><rect x="196" y="140" width="62" height="40" rx="8" fill="url(#${g1})" opacity=".4"/>
      <rect x="125" y="100" width="70" height="80" rx="8" fill="url(#${g1})"/>
      <text x="160" y="150" text-anchor="middle" font-size="30" font-weight="800" fill="#fff" opacity=".9">1</text>
      <text x="93" y="158" text-anchor="middle" font-size="22" font-weight="800" fill="#fff" opacity=".7">2</text><text x="227" y="167" text-anchor="middle" font-size="20" font-weight="800" fill="#fff" opacity=".7">3</text>
      <path d="M146 54h28v22c0 12-6 20-14 22-8-2-14-10-14-22z" fill="url(#${g2})"/><path d="M146 58h-10c0 12 4 18 12 20M174 58h10c0 12-4 18-12 20" fill="none" stroke="${W}" stroke-width="4" stroke-linecap="round"/>
      <rect x="154" y="98" width="12" height="4" rx="2" fill="${W}"/>
      ${star(120, 52, 7, W)}${star(204, 46, 5, B)}${star(236, 90, 4, A)}${star(86, 94, 4, B)}`, d1 + d2);
  },
  /* natijalar: grafik va klaviatura */
  chart() {
    const [g1, d1] = G(A, B);
    const bars = [34, 52, 44, 74, 62, 92].map((h, i) => `<rect x="${86 + i * 28}" y="${150 - h}" width="18" height="${h}" rx="6" fill="url(#${g1})" opacity="${.45 + i * .1}"/>`).join('');
    return wrap(`<rect x="66" y="36" width="188" height="130" rx="18" fill="var(--bg2,#10131f)" stroke="${A}" stroke-opacity=".35" stroke-width="2"/>${bars}
      <path d="M92 118c24-14 40 4 62-22s44-14 74-40" fill="none" stroke="${K}" stroke-width="3.5" stroke-linecap="round" stroke-dasharray="1 8"/>
      <circle cx="228" cy="56" r="6" fill="${K}"/>${star(262, 40, 6, W)}${star(60, 130, 5, B)}`, d1);
  },
  /* kirish talab qilinadigan bo'limlar: bulut va qulf */
  cloud() {
    const [g1, d1] = G(B, A);
    return wrap(`<path d="M104 142a30 30 0 0 1-2-60 42 42 0 0 1 80-8 34 34 0 0 1 36 40 24 24 0 0 1-6 28z" fill="url(#${g1})" opacity=".9"/>
      <rect x="140" y="104" width="40" height="32" rx="8" fill="var(--bg2,#10131f)"/><path d="M148 104v-8a12 12 0 0 1 24 0v8" fill="none" stroke="var(--bg2,#10131f)" stroke-width="6" stroke-linecap="round"/><circle cx="160" cy="120" r="4" fill="${W}"/>
      ${star(74, 70, 6, W)}${star(252, 62, 5, B)}${star(236, 132, 4, A)}`, d1);
  },
  /* bo'sh holat: klaviatura */
  keys() {
    const [g1, d1] = G(A, B);
    const row = (y, c, x0) => Array.from({ length: c }, (_, i) => `<rect x="${x0 + i * 26}" y="${y}" width="22" height="22" rx="6" fill="${i === 3 && y === 96 ? 'url(#' + g1 + ')' : 'var(--surf2,rgba(255,255,255,.1))'}" stroke="${A}" stroke-opacity=".3"/>`).join('');
    return wrap(`<rect x="52" y="64" width="216" height="104" rx="18" fill="var(--bg2,#10131f)" stroke="${A}" stroke-opacity=".3" stroke-width="2"/>${row(76, 7, 71)}${row(104, 7, 84)}${row(132, 6, 97)}
      ${star(60, 46, 6, W)}${star(268, 50, 5, B)}${star(284, 120, 4, A)}`, d1);
  }
};
export const art = name => (ART[name] || ART.keys)();

/* Daraja nishoni: qalqon, har 5 darajada o'z rangi; qulflangan darajalar xira */
const TIERS = [['#94a3b8', '#64748b'], ['#34d399', '#059669'], ['#38bdf8', '#2563eb'], ['#a78bfa', '#7c3aed'], ['#fbbf24', '#ea580c']];
export function medal(lv, state = 'lock') {
  const [a, b] = TIERS[Math.min(TIERS.length - 1, Math.floor((lv - 1) / 5))], id = 'md' + (++n);
  return `<svg class="medal ${state}" viewBox="0 0 48 56" aria-hidden="true"><defs><linearGradient id="${id}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient></defs>
    <path d="M24 3l19 7v16c0 14-8 22-19 27C13 48 5 40 5 26V10z" fill="url(#${id})"/><path d="M24 8l14 5v13c0 10-6 17-14 21-8-4-14-11-14-21V13z" fill="none" stroke="#fff" stroke-opacity=".45" stroke-width="1.6"/>
    <text x="24" y="33" text-anchor="middle" font-size="${lv > 9 ? 17 : 20}" font-weight="800" fill="#fff">${lv}</text></svg>`;
}
