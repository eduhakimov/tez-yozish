/* Chuqur tahlil, ko'rsatma rasmlari, qayta ko'rish, sertifikat, Mundarija, qulaylik, fikr-mulohaza.
   Barcha ma'lumot brauzerda (localStorage): hisob ham, server ham, reklama ham yo'q. */
import { Store } from './store.js';
import { art } from './art.js';
import { LAYOUTS, FINGER_NAME, fingerOf } from './layouts.js';
import { renderHeat } from './kbd.js';
import { t } from './i18n.js';

const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
export const dayKey = (d = new Date()) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
const mmss = s => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;
const hm = s => s >= 3600 ? `${Math.floor(s / 3600)} soat ${Math.floor((s % 3600) / 60)} daq` : `${Math.floor(s / 60)} daq ${Math.floor(s % 60)} s`;
const r1 = n => Math.round(n * 10) / 10;
export const fmtDate = ts => { const d = new Date(ts); return `${String(d.getDate()).padStart(2, '0')}.${String(d.getMonth() + 1).padStart(2, '0')}.${d.getFullYear()}`; };
const mins = s => s >= 3600 ? `${Math.floor(s / 3600)} soat ${Math.floor((s % 3600) / 60)} daq` : `${Math.round(s / 60)} daq`;

/* ---------------- ko'rsatma-dars rasmlari (SVG, o'zimiz chizgan) ---------------- */
const A = (body, extra = '') => `<svg viewBox="0 0 240 150" class="gart" aria-hidden="true"><defs><linearGradient id="gg" gradientUnits="userSpaceOnUse" x1="30" y1="20" x2="210" y2="130"><stop offset="0" style="stop-color:var(--acc)"/><stop offset="1" style="stop-color:var(--acc2)"/></linearGradient></defs>${body}${extra}</svg>`;
const L_ = 'fill="none" stroke="url(#gg)" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"';
const T_ = 'fill="none" stroke="var(--fg)" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"';
const G_ = 'fill="none" stroke="url(#gg)" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"';
const SOFT = 'fill="var(--surf2)" stroke="var(--line)"';
const ART = {
  posture: () => A(`<path d="M20 138h200" ${T_} opacity=".45"/>
    <path d="M132 92h90M212 92v46" ${T_}/><rect x="188" y="34" width="8" height="46" rx="3" ${T_}/><path d="M192 80v12M182 92h20" ${T_}/><rect x="138" y="86" width="34" height="6" rx="3" fill="url(#gg)"/>
    <path d="M56 58v46h46M80 104v24M62 134h36M80 128v6" ${T_}/>
    <circle cx="84" cy="34" r="11" fill="var(--surf2)" ${T_.replace('fill="none" ', '')}/><path d="M80 98h40v38h14M80 60l18 24h40" ${T_}/>
    <path d="M80 50v48" ${G_} stroke-width="5"/><path d="M106 84a8 8 0 0 0-5-7" ${G_} stroke-width="2"/>`),
  screen: () => A(`<path d="M16 112h208" ${T_} opacity=".45"/>
    <rect x="140" y="38" width="78" height="54" rx="7" ${T_}/><rect x="148" y="46" width="62" height="38" rx="3" fill="url(#gg)" opacity=".28"/><path d="M179 92v12M160 110h38M179 104v6" ${T_}/>
    <circle cx="48" cy="48" r="16" fill="var(--surf2)" ${T_.replace('fill="none" ', '')}/><circle cx="56" cy="44" r="2.5" fill="var(--fg)"/><path d="M48 64v12M22 110c2-22 14-34 26-34s24 12 26 34" ${T_}/>
    <path d="M66 44h70" ${G_} stroke-dasharray="1 7"/><path d="M140 38h78" ${G_} stroke-width="4"/>
    <path d="M66 132h72M66 126v12M138 126v12" ${G_} stroke-width="2"/>`),
  wrist: () => A(`<path d="M14 122h212" ${T_} opacity=".45"/>
    <rect x="112" y="104" width="106" height="16" rx="6" ${T_}/><path d="M124 104v-5h12v5M142 104v-5h12v5M160 104v-5h12v5M178 104v-5h12v5M196 104v-5h12v5" ${T_} stroke-width="2"/>
    <path d="M14 66h88c16 0 26 3 36 9l22 13c7 4 3 13-4 10l-20-8c-8 5-20 4-34 4H14" fill="var(--surf2)" ${T_.replace('fill="none" ', '')}/><path d="M138 75l-6 12" ${T_} stroke-width="2"/>
    <path d="M14 54h112" ${G_} stroke-dasharray="1 7"/>
    <path d="M70 100v18M64 106l6-6 6 6M64 112l6 6 6-6" ${G_} stroke-width="2"/>`),
  home: () => A(`<rect x="14" y="58" width="212" height="52" rx="12" ${SOFT}/>${['A', 'S', 'D', 'F', '', 'J', 'K', 'L', ';'].map((c, i) => c ? `<rect x="${24 + i * 22}" y="68" width="18" height="30" rx="6" fill="${i < 4 ? 'url(#gg)' : 'var(--acc2)'}" opacity="${i === 3 || i === 5 ? 1 : .55}"/><text x="${33 + i * 22}" y="88" text-anchor="middle" font-size="11" font-weight="800" fill="#fff">${c}</text>` : '').join('')}<path d="M40 54V28M62 54V22M84 54V26M106 54V34M150 54V34M172 54V26M194 54V22M216 54V28" ${L_} opacity=".7"/>`),
  bumps: () => A(`<rect x="30" y="50" width="76" height="60" rx="12" ${SOFT}/><rect x="134" y="50" width="76" height="60" rx="12" ${SOFT}/><text x="68" y="90" text-anchor="middle" font-size="28" font-weight="800" fill="var(--fg)">F</text><text x="172" y="90" text-anchor="middle" font-size="28" font-weight="800" fill="var(--fg)">J</text><rect x="58" y="97" width="20" height="4" rx="2" fill="url(#gg)"/><rect x="162" y="97" width="20" height="4" rx="2" fill="url(#gg)"/><circle cx="68" cy="26" r="6" fill="var(--acc2)"/><circle cx="172" cy="26" r="6" fill="var(--acc2)"/>`),
  thumb: () => A(`<rect x="22" y="80" width="196" height="32" rx="10" ${SOFT}/><rect x="60" y="88" width="120" height="16" rx="8" fill="url(#gg)" opacity=".6"/><path d="M96 70q-10-22 8-36M144 70q10-22-8-36" ${L_}/><text x="120" y="100" text-anchor="middle" font-size="10" font-weight="800" fill="#fff">PROBEL</text>`),
  eyes: () => A(`<rect x="60" y="16" width="120" height="64" rx="8" ${SOFT}/><path d="M76 36h88M76 50h70M76 64h80" stroke="var(--fg)" stroke-width="4" stroke-linecap="round" opacity=".5"/><path d="M96 120q24-26 48 0q-24 26-48 0z" ${L_}/><circle cx="120" cy="120" r="7" fill="url(#gg)"/><path d="M120 98V84" stroke="var(--acc2)" stroke-width="2" stroke-dasharray="4 4"/>`),
  accuracy: () => A(`<circle cx="120" cy="78" r="50" ${L_} opacity=".35"/><circle cx="120" cy="78" r="32" ${L_} opacity=".6"/><circle cx="120" cy="78" r="14" fill="url(#gg)"/><path d="M168 30l-44 44" stroke="var(--fg)" stroke-width="3" stroke-linecap="round"/>`),
  rest: () => A(`<circle cx="120" cy="78" r="48" ${SOFT}/><path d="M120 78V48M120 78l22 12" ${L_}/><path d="M40 30l8 8M200 30l-8 8M30 80h12M198 80h12" stroke="var(--acc2)" stroke-width="4" stroke-linecap="round"/>`)
};
export const guideArt = n => (ART[n] || ART.posture)();

/* ---------------- tahlil ---------------- */
const histOf = lay => Store.data.history.filter(h => h.layout === lay && h.sec >= 5);
/* PTS: profil tezligi = so'nggi 20 ta urinishning vaqt bo'yicha og'irlangan o'rtachasi (qisqa mashqlar profilni buzmaydi) */
export function pts(lay) {
  const h = histOf(lay).filter(x => x.mode !== 'oyin').slice(-20); if (!h.length) return 0;
  const w = h.reduce((a, x) => a + Math.min(x.sec, 90), 0);
  return h.reduce((a, x) => a + x.wpm * Math.min(x.sec, 90), 0) / (w || 1);
}
export function coverage(lay) {
  const L = LAYOUTS[lay], k = Store.data.keys[lay] || {};
  const letters = Object.keys(L.char).filter(c => /\p{L}/u.test(c) && c === c.toLowerCase());
  const ok = letters.filter(c => k[c] && k[c].n >= 8 && (1 - k[c].e / k[c].n) >= 0.92).length;
  return letters.length ? Math.round(ok / letters.length * 100) : 0;
}
export function fingerStats(lay) {
  const L = LAYOUTS[lay], k = Store.data.keys[lay] || {}, out = {};
  for (const [ch, r] of Object.entries(k)) {
    const info = L.char[ch]; if (!info) continue; const f = fingerOf(info.code);
    const o = (out[f] = out[f] || { n: 0, e: 0, ms: 0, c: 0 }); o.n += r.n; o.e += r.e; o.ms += r.ms || 0; o.c += r.c || 0;
  }
  return out;
}
export function practiceSums() {
  const p = Store.data.practice || {}, now = new Date(); let today = { typ: 0, learn: 0, tot: 0 }, week = { typ: 0, learn: 0, tot: 0 }, all = { typ: 0, learn: 0, tot: 0 }; const days = [];
  for (let i = 13; i >= 0; i--) { const d = new Date(now); d.setDate(now.getDate() - i); const v = p[dayKey(d)] || { typ: 0, learn: 0, tot: 0 }; days.push({ d, v }); if (i === 0) today = v; if (i < 7) for (const k in week) week[k] += v[k]; }
  for (const v of Object.values(p)) for (const k in all) all[k] += v[k];
  return { today, week, all, days };
}

/* chiziqli grafik: series = [{pts:[..], color, max}] */
export function lineChart(series, h = 120) {
  const n = Math.max(...series.map(s => s.pts.length)); if (n < 2) return '<p class="muted">Grafik uchun kamida 2 ta urinish kerak.</p>';
  const W = 600, P = 6;
  const lines = series.map(s => { const mx = s.max || Math.max(10, ...s.pts); return `<polyline fill="none" stroke="${s.color}" stroke-width="2.5" stroke-linejoin="round" stroke-linecap="round" points="${s.pts.map((v, i) => `${(P + i / (n - 1) * (W - 2 * P)).toFixed(1)},${(h - P - Math.min(1, v / mx) * (h - 2 * P)).toFixed(1)}`).join(' ')}"/>`; }).join('');
  return `<svg class="lchart" viewBox="0 0 ${W} ${h}" preserveAspectRatio="none">${[.25, .5, .75].map(f => `<line x1="0" x2="${W}" y1="${h * f}" y2="${h * f}" stroke="var(--line)" stroke-dasharray="3 5"/>`).join('')}${lines}</svg>`;
}

/* ---------------- natijalar sahifasi (to'liq) ---------------- */
export function statsHTML(lay, { stars, badgesHTML, tab = 'all' }) {
  const h = histOf(lay), D = Store.data, U = t('u_wpm');
  const empty = `<div class="empty">${art('chart')}<p>${t('st_none')}</p><a class="btn pri" href="#/">${t('st_go')}</a></div>`;
  if (tab === 'keys') {
    const cov = coverage(lay), fs = fingerStats(lay);
    const fOrder = ['lp', 'lr', 'lm', 'li', 'ri', 'rm', 'rr', 'rp', 'th'];
    const fspd = f => fs[f] && fs[f].c >= 3 ? 12000 / (fs[f].ms / fs[f].c) : 0, fmax = Math.max(20, ...fOrder.map(fspd));
    const fingers = fOrder.map(f => { const o = fs[f]; const sp = fspd(f), er = o && o.n ? o.e / o.n * 100 : 0;
      return `<div class="fm"><span>${FINGER_NAME[f]}</span><i><u style="width:${sp / fmax * 100}%"></u></i><b>${sp ? Math.round(sp) + ' ' + U : '–'}</b><em class="${er > 8 ? 'bad' : ''}">${o && o.n ? Math.round(100 - er) + '%' : ''}</em></div>`; }).join('');
    const chars = Object.entries(D.keys[lay] || {}).filter(([c, r]) => r.n >= 5 && r.c >= 3 && c.trim());
    const sorted = chars.map(([c, r]) => ({ c, wpm: 12000 / (r.ms / r.c), acc: 100 - r.e / r.n * 100, n: r.n })).sort((a, b) => a.wpm - b.wpm);
    const perChar = sorted.length >= 6 ? `<div class="pcs">${sorted.slice(0, 12).map(x => `<div><kbd>${esc(x.c)}</kbd><b>${Math.round(x.wpm)}</b><span>${Math.round(x.acc)}%</span></div>`).join('')}</div>` : '<p class="muted">Ma\'lumot yig\'ilmoqda: yana bir necha dars yozing.</p>';
    return `
    <div class="covl"><b>${cov}%</b><div><strong>O'zlashtirilgan tugmalar</strong><span>Doim xatosiz yoziladigan harflar ulushi</span><i class="bar"><i style="width:${cov}%"></i></i></div></div>
    <h4>Tugmalar xaritasi</h4><div id="heat" class="kbd heatk"></div><div class="legend"><i style="--c:#34d399"></i>tez <i style="--c:#38bdf8"></i>o'rtacha <i style="--c:#fbbf24"></i>sekin <i style="--c:#fb7185"></i>xato ko'p</div>
    <h4>Barmoqlar</h4><div class="fms">${fingers}</div>
    <h4>Eng sekin harflar</h4>${perChar}`;
  }
  if (tab === 'hist') {
    if (!h.length) return empty;
    const top = h.slice().sort((a, b) => b.wpm - a.wpm).filter(x => x.acc >= 90).slice(0, 8), att = D.attempts || [];
    const hist = h.slice(-40).reverse().map(x => { const a = att.find(z => z.ref === x.at);
      return `<div><span>${fmtDate(x.at)}</span><span class="ht">${esc(x.title)}</span><b>${r1(x.wpm)} ${U}</b><span>${r1(x.acc)}%</span><span class="stars sm">${x.mode === 'dars' ? stars(x.stars) : ''}</span>${a ? `<button class="pl" data-pb="${x.at}" title="Qayta ko'rish">▶</button>` : '<span></span>'}</div>`; }).join('');
    const certs = (D.certs || []).slice().reverse().map(c => `<button class="cert-i" data-cert="${c.at}"><b>${esc(c.title)}</b><span>${r1(c.wpm)} ${U} · ${r1(c.acc)}% · ${fmtDate(c.at)}</span></button>`).join('');
    const pn = (D.partial || {}).n || 0;
    return `
    <h4>Rekordlar</h4>${top.length ? `<div class="hist">${top.map((x, i) => `<div><b>${i + 1}</b><span class="ht">${esc(x.title)}</span><b>${r1(x.wpm)} ${U}</b><span>${r1(x.acc)}%</span><span>${fmtDate(x.at)}</span><span></span></div>`).join('')}</div>` : '<p class="muted">Rekord uchun aniqlik kamida 90% bo\'lishi kerak.</p>'}
    <h4>Sertifikatlar</h4>${certs ? `<div class="certs">${certs}</div>` : '<p class="muted">Sertifikat vaqtli sinovdan yaxshi o\'tganda beriladi.</p>'}
    <h4>Urinishlar</h4><div class="hist">${hist}</div>${pn ? `<p class="muted nt">Tugatilmagan urinishlar: ${pn}</p>` : ''}`;
  }
  const last = h.slice(-40), best = h.reduce((a, x) => Math.max(a, x.wpm), 0), P = practiceSums();
  const accAvg = last.length ? last.reduce((a, x) => a + x.acc, 0) / last.length : 0;
  const bars = P.days.map(({ d, v }) => `<div class="pb" title="${fmtDate(d)}: ${Math.round(v.tot / 60)} daq"><i style="height:${Math.min(100, v.tot / 1800 * 100)}%"></i><span>${d.getDate()}</span></div>`).join('');
  return `
    <div class="res r3 big"><div><b>${r1(best)}</b><span>Eng yaxshi tezlik</span></div><div><b>${r1(pts(lay))}</b><span>O'rtacha tezlik</span></div><div><b>${r1(accAvg)}%</b><span>O'rtacha aniqlik</span></div></div>
    <p class="pline">Bugun <b>${mins(P.today.tot)}</b> · 7 kunda <b>${mins(P.week.tot)}</b> · Jami <b>${mins(P.all.tot)}</b></p>
    ${h.length < 2 ? empty : `<h4>Taraqqiyot</h4><div class="legend"><i style="--c:var(--acc)"></i>Tezlik <i style="--c:var(--ok)"></i>Aniqlik</div>${lineChart([{ pts: last.map(x => x.wpm), color: 'var(--acc)' }, { pts: last.map(x => x.acc), color: 'var(--ok)', max: 100 }])}`}
    <h4>${t('st_14')}</h4><div class="pbars">${bars}</div>
    ${badgesHTML}`;
}
export function wireStats(root, lay, onPlay, onCert) {
  const heat = root.querySelector('#heat'); if (heat) renderHeat(heat, lay, Store.data.keys[lay] || {});
  root.querySelectorAll('[data-pb]').forEach(b => b.onclick = () => onPlay(+b.dataset.pb));
  root.querySelectorAll('[data-cert]').forEach(b => b.onclick = () => onCert(+b.dataset.cert));
}

/* ---------------- qayta ko'rish (Typing Playback) ---------------- */
export function playbackHTML(a) {
  return `<div class="pbk"><div class="pbt" id="pbt"></div><div class="acts"><button class="btn" data-sp="1">1×</button><button class="btn" data-sp="2">2×</button><button class="btn" data-sp="4">4×</button><button class="btn pri" id="pbr">↻</button><button class="btn" id="pbx">✕</button></div><p class="muted">Qizil harflar — xato bosilgan joylar. ${a.lg.length} ta urish, ${mmss(a.lg.length ? a.lg[a.lg.length - 1][0] / 1000 : 0)}.</p></div>`;
}
export function runPlayback(root, a) {
  const box = root.querySelector('#pbt'); let speed = 1, timer = 0, i = 0;
  const draw = (pos, bad) => { box.innerHTML = [...a.text].map((c, k) => `<i class="${k < pos ? (bad[k] ? 'wrong' : 'done') : k === pos ? 'cur' : ''}">${c === ' ' ? '&nbsp;' : esc(c)}</i>`).join(''); };
  const play = () => {
    clearTimeout(timer); let pos = 0; const bad = {}; i = 0; draw(0, bad); let t0 = performance.now();
    const step = () => {
      const now = (performance.now() - t0) * speed;
      while (i < a.lg.length && a.lg[i][0] <= now) { const [, got] = a.lg[i++]; if (got === '') pos++; else if (!a.bk) { bad[pos] = 1; pos++; } else { bad[pos] = 1; } }
      draw(pos, bad); if (i < a.lg.length) timer = setTimeout(step, 40); };
    step();
  };
  root.querySelectorAll('[data-sp]').forEach(b => b.onclick = () => { speed = +b.dataset.sp; play(); });
  root.querySelector('#pbr').onclick = play; play();
  return () => clearTimeout(timer);
}

/* ---------------- sertifikat ---------------- */
export const CERT_LEVELS = [[65, 'Usta yozuvchi'], [50, 'Ilg\'or yozuvchi'], [40, 'Yaxshi yozuvchi'], [30, "O'rta daraja"], [20, 'Boshlang\'ich daraja']];
export const certLevel = wpm => (CERT_LEVELS.find(([w]) => wpm >= w) || [0, ''])[1];
export function certSVG(c) {
  const lay = (LAYOUTS[c.layout] || {}).name || '';
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1000 700" width="1000" height="700" font-family="Manrope,Segoe UI,Arial,sans-serif">
  <defs><linearGradient id="a" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#8b7cff"/><stop offset="1" stop-color="#22d3ee"/></linearGradient><radialGradient id="b" cx=".2" cy=".1"><stop offset="0" stop-color="#8b7cff" stop-opacity=".35"/><stop offset="1" stop-color="#8b7cff" stop-opacity="0"/></radialGradient></defs>
  <rect width="1000" height="700" fill="#0a0c14"/><rect width="1000" height="700" fill="url(#b)"/>
  <rect x="26" y="26" width="948" height="648" rx="26" fill="none" stroke="url(#a)" stroke-width="3"/>
  <rect x="44" y="44" width="912" height="612" rx="18" fill="none" stroke="#ffffff22"/>
  <rect x="446" y="78" width="108" height="108" rx="30" fill="url(#a)"/><text x="500" y="150" text-anchor="middle" font-size="56" font-weight="800" fill="#fff">Tz</text>
  <text x="500" y="250" text-anchor="middle" font-size="22" letter-spacing="8" fill="#9aa1bd">SERTIFIKAT</text>
  <text x="500" y="320" text-anchor="middle" font-size="26" fill="#cfd3ea">Ushbu sertifikat egasi</text>
  <text x="500" y="392" text-anchor="middle" font-size="58" font-weight="800" fill="#fff">${esc(c.name || 'Ism kiritilmagan')}</text>
  <text x="500" y="440" text-anchor="middle" font-size="22" fill="#cfd3ea">o'zbek klaviaturasida yozish sinovini muvaffaqiyatli topshirdi</text>
  <text x="500" y="500" text-anchor="middle" font-size="40" font-weight="800" fill="url(#a)">${esc(c.title)}</text>
  <g font-size="22" text-anchor="middle" fill="#fff" font-weight="800"><text x="320" y="568">${r1(c.wpm)} so'z/daq</text><text x="500" y="568">${r1(c.acc)}%</text><text x="680" y="568">${esc(lay)}</text></g>
  <g font-size="14" text-anchor="middle" fill="#9aa1bd"><text x="320" y="592">tezlik</text><text x="500" y="592">aniqlik</text><text x="680" y="592">yozuv</text></g>
  <text x="500" y="636" text-anchor="middle" font-size="15" fill="#6b7290">${fmtDate(c.at)} · Tez yozish · eduhakimov.github.io/tez-yozish</text></svg>`;
}
export function downloadCert(c) {
  const svg = certSVG(c), img = new Image(), url = URL.createObjectURL(new Blob([svg], { type: 'image/svg+xml' }));
  img.onload = () => { const cv = document.createElement('canvas'); cv.width = 2000; cv.height = 1400; cv.getContext('2d').drawImage(img, 0, 0, 2000, 1400); URL.revokeObjectURL(url);
    const a = document.createElement('a'); a.download = 'tez-yozish-sertifikat.png'; a.href = cv.toDataURL('image/png'); a.click(); };
  img.src = url;
}

/* ---------------- ovozli yo'l-yo'riq ---------------- */
export function speak(text, on) {
  if (!on || !('speechSynthesis' in window) || !text) return;
  try { speechSynthesis.cancel(); const u = new SpeechSynthesisUtterance(text); const vs = speechSynthesis.getVoices();
    const v = vs.find(x => /^uz/i.test(x.lang)) || vs.find(x => /^tr/i.test(x.lang)) || null; if (v) { u.voice = v; u.lang = v.lang; } else u.lang = 'uz-UZ'; u.rate = .95; speechSynthesis.speak(u); } catch (e) { /* ovoz yo'q */ }
}

/* ---------------- fikr-mulohaza ---------------- */
export function feedbackHTML() {
  return `<div class="fbk"><h3>Fikr-mulohaza</h3><p class="muted">Xato, taklif yoki so'z: bizga yozing. Xabar GitHub sahifasida ochiladi (ro'yxatdan o'tish kerak bo'lishi mumkin).</p>
    <textarea id="fbt" rows="5" placeholder="Fikringizni yozing..."></textarea><div class="acts"><button class="btn pri" id="fbg">GitHub'da yuborish</button><button class="btn" id="fbc">Nusxalash</button><button class="btn" id="fbx">Yopish</button></div></div>`;
}
export function wireFeedback(root) {
  const v = () => root.querySelector('#fbt').value.trim();
  root.querySelector('#fbg').onclick = () => { const b = encodeURIComponent(v() + '\n\n---\nTez yozish · ' + navigator.userAgent); window.open('https://github.com/eduhakimov/tez-yozish/issues/new?title=' + encodeURIComponent('Fikr-mulohaza') + '&body=' + b, '_blank', 'noopener'); };
  root.querySelector('#fbc').onclick = () => { try { navigator.clipboard.writeText(v()); } catch (e) { /* */ } };
  return root.querySelector('#fbx');
}

/* ---------------- qulaylik rejimlari ---------------- */
export const A11Y = [
  { g: "Ko'rish", k: 'low', n: "Past ko'rish", d: "Sodda fon, juda katta shrift, ovozli yo'l-yo'riq. O'yinlar o'chadi." },
  { g: "Ko'rish", k: 'dys', n: 'Disleksiya', d: "Harf va so'z oralig'i kengayadi, shrift kattalashadi, yengil ranglar." },
  { g: "Ko'rish", k: 'blind', n: "Ko'r / yuqori kontrast", d: "Yuqori kontrast, eng katta shrift, ovozli yo'l-yo'riq, xatoda to'xtash. O'yin va langar mashqi o'chadi." },
  { g: 'Eshitish', k: 'deaf', n: 'Eshitish qiyin', d: "Tovush o'rniga ekranda yorug'lik belgilari, ko'rsatma matnlari doim ko'rinadi." },
  { g: "Qo'l", k: 'one:L', n: "Faqat chap qo'l", d: "Faqat chap qo'l yo'riqnomasi ko'rsatiladi. Langar mashqi o'chadi." },
  { g: "Qo'l", k: 'one:R', n: "Faqat o'ng qo'l", d: "Faqat o'ng qo'l yo'riqnomasi ko'rsatiladi. Langar mashqi o'chadi." }
];
export function a11yHTML(s) {
  const on = k => k.startsWith('one:') ? s.a11y.one === k.slice(4) : !!s.a11y[k];
  const groups = [...new Set(A11Y.map(x => x.g))];
  return groups.map(g => `<h4>${g}</h4><div class="a11y">${A11Y.filter(x => x.g === g).map(x => `<button class="a11c ${on(x.k) ? 'on' : ''}" data-a11="${x.k}" role="switch" aria-checked="${on(x.k)}"><b>${x.n}</b><span>${x.d}</span><em>${on(x.k) ? 'Yoqilgan: o\'chirish' : 'Yoqish'}</em></button>`).join('')}</div>`).join('');
}
/* Rejimlar yoqilganda asosiy sozlamalar mosiga o'tadi */
export function applyA11y(k) {
  const s = Store.data.settings, a = s.a11y;
  if (k.startsWith('one:')) { const v = k.slice(4); a.one = a.one === v ? '' : v; s.hmode = a.one === 'L' ? 'left' : a.one === 'R' ? 'right' : 'both'; if (a.one) s.hands = true; }
  else { a[k] = !a[k];
    if (a[k]) { if (k === 'low') { s.size = 'xxl'; s.scene = 'plain'; s.voice = true; } if (k === 'blind') { s.size = 'xxl'; s.voice = true; s.block = true; s.sound = true; s.scene = 'plain'; } if (k === 'dys') s.size = s.size === 'm' || s.size === 's' ? 'l' : s.size; } }
  Store.save();
}
