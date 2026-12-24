import { LAYOUTS, ROWS, FINGER_NAME, ROW_NAME, fingerOf } from './layouts.js';
import { buildCourse, testText, sanitize, dynamicText } from './curriculum.js';
import { guideArt, pts, statsHTML, wireStats as wireStats, playbackHTML, runPlayback, certSVG, downloadCert, certLevel, speak, feedbackHTML, wireFeedback, a11yHTML, applyA11y } from './pro.js';
import { analyze, starsFor, isPerfect, minAccFor } from './engine.js';
import { Store } from './store.js';
import { t, setLang, detectLang, LANGS } from './i18n.js';
import { renderKeyboard, renderHands } from './kbd.js';
import { TypingRun } from './run.js';
import { convert, MAQOLLAR } from './words.js';
import './strings.js';
import * as PG from './progress.js';
import { mascot, ring, curve, timeline, countUp, confetti, flame } from './fx.js';
import { startRain } from './rain.js';
import { startCyber } from './cyber.js';
import { ielts } from './ielts.js';
import * as Cloud from './cloud.js';
import { art, medal } from './art.js';
import { ACCENTS, SCENES, REWARDS, rewardsAt, nextReward, injectAccents, sceneSVG, applyScene, LOOKS, LOOK_CATS, resolveLook, injectLooks, lookVars } from './scenes.js';

const $ = (s, r = document) => r.querySelector(s);
const app = $('#app');
const S = () => Store.data.settings;
const KSTYLES = [['standard', 'Oddiy'], ['minimal', 'Minimal'], ['neon', 'Neon'], ['glass', 'Shisha'], ['marble', 'Marmar'], ['cartoon', 'Multfilm'], ['classic', 'Klassik'], ['modern', 'Zamonaviy'], ['wobbly', 'Yumshoq'], ['colorful', 'Rangli']];
let run = null, cleanup = null;

/* ---------- umumiy ---------- */
function applySettings() {
  setLang(detectLang(S().lang));
  const th = S().theme === 'auto' ? (matchMedia('(prefers-color-scheme:light)').matches ? 'light' : 'dark') : S().theme, lvNow = PG.state().level;
  document.documentElement.dataset.theme = th;
  injectAccents(); injectLooks();
  const ac = ACCENTS.find(x => x.id === S().accent && (x.lv <= lvNow || S().unlock)) || ACCENTS[0], sc = SCENES.find(x => x.id === S().scene && (x.lv <= lvNow || S().unlock)) || SCENES[0];
  document.documentElement.dataset.accent = ac.id; document.documentElement.dataset.motion = S().motion === false ? 'off' : 'on';
  const lk = resolveLook(S().look || 'klassik'); document.documentElement.dataset.look = lk.id; applyScene(lk.scene || sc.id);
  const tb = $('#thbtn'); if (tb) { tb.innerHTML = th === 'light' ? ICON_MOON : ICON_SUN; tb.title = th === 'light' ? 'Tungi rejim' : 'Kunduzgi rejim'; tb.setAttribute('aria-label', tb.title); tb.onclick = () => { Store.setting('theme', th === 'light' ? 'dark' : 'light'); applySettings(); if (location.hash.startsWith('#/sozlama')) settings(); }; }
  document.documentElement.dataset.size = S().size; document.documentElement.dataset.kstyle = S().kstyle || 'minimal';
  const A = S().a11y || {}; document.documentElement.dataset.a11y = ['low', 'dys', 'blind', 'deaf'].filter(k => A[k]).join(' ') || 'none';
  $('#nav').innerHTML = [['#/', 'nav_lessons'], ['#/sinov', 'nav_test'], ['#/oyin', 'nav_game'], ['#/reyting', 'nav_rank'], ['#/erkin', 'nav_free'], ['#/ielts', 'nav_ielts'], ['#/natija', 'nav_stats'], ['#/sozlama', 'nav_set']]
    .map(([h, k]) => `<a href="${h}" data-k="${k}">${t(k)}</a>`).join('');
  $('#bnav').innerHTML = [['#/', 'nav_lessons', NAVIC.home], ['#/sinov', 'nav_test', ICON.test], ['#/oyin', 'nav_game', ICONG()], ['#/natija', 'nav_stats', ICON.stats]]
    .map(([h, k, ic]) => `<a href="${h}">${ic}<span>${t(k)}</span></a>`).join('') + `<button type="button" id="bn-more">${NAVIC.more}<span>${t('nav_more')}</span></button>`;
  $('#bn-more').onclick = moreSheet;
  $('#brand').textContent = t('brand');
  $('#site').innerHTML = `<svg viewBox="0 0 24 24"><path d="M15 5l-7 7 7 7"/></svg><span>${t('main_site')}</span>`; $('#site').title = t('main_site');
  hud();
}
const ICON_SUN = '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="4.2"/><path d="M12 2.5v2.4M12 19.100v2.400M2.500 12h2.400M19.100 12h2.400M5.300 5.300l1.700 1.700M17 17l1.700 1.700M5.300 18.700L7 17M17 7l1.700-1.700"/></svg>';
const ICON_MOON = '<svg viewBox="0 0 24 24"><path d="M20 14.500A8 8 0 0 1 9.500 4a8 8 0 1 0 10.500 10.500z"/></svg>';
const NAVIC = { home: '<svg viewBox="0 0 24 24"><path d="M4 11l8-7 8 7v8a1 1 0 0 1-1 1h-4v-6h-6v6H5a1 1 0 0 1-1-1z"/></svg>', more: '<svg viewBox="0 0 24 24"><path d="M5 12h.01M12 12h.01M19 12h.01"/></svg>' };
/* telefon: pastki menyudagi "Yana" varaqasi */
function moreSheet() {
  const o = document.createElement('div'); o.className = 'modal in sheet';
  o.innerHTML = `<div class="card-res"><h3>${t('nav_more')}</h3><div class="shl">${[['#/erkin', 'nav_free'], ['#/ielts', 'nav_ielts'], ['#/reyting', 'nav_rank'], ['#/daraja', 'lv_page'], ['#/qulaylik', 'nav_a11y'], ['#/sozlama', 'nav_set']].map(([h, k]) => `<a class="btn" href="${h}">${t(k)}</a>`).join('')}${Cloud.enabled ? '<a class="btn pri" href="#/hisob">Hisobim / Kirish</a>' : ''}</div></div>`;
  document.body.appendChild(o); o.onclick = e => { if (e.target === o || e.target.closest('a')) o.remove(); };
}
const ICON_USER = '<svg viewBox="0 0 24 24"><circle cx="12" cy="8" r="3.6"/><path d="M4.500 20c.8-3.700 3.800-5.600 7.500-5.600s6.700 1.900 7.500 5.600"/></svg>';
function accBtn() {
  if (!Cloud.enabled) return '';
  const u = Cloud.current().user;
  if (!u) return `<a class="hacc" href="#/hisob" title="Hisobga kirish: natijalaringizni saqlang">${ICON_USER}<span>Kirish</span></a>`;
  const nm = ((S().name || '').trim() || u.displayName || u.email || '?'), ini = esc(nm.trim().charAt(0).toUpperCase());
  return `<a class="hacc in" href="#/hisob" title="Hisobim: ${esc(nm)}">${u.photoURL ? `<img src="${esc(u.photoURL)}" alt="" referrerpolicy="no-referrer">` : `<i>${ini}</i>`}</a>`;
}
function hud() {
  const g = PG.state(), [a, b] = PG.levelSpan(g.level);
  $('#hud').innerHTML = accBtn() + `<a class="hs ${g.streak ? 'on' : ''}" href="#/natija" title="${t('streak')}">${flame()}<b>${g.streak}</b></a>
    <a class="hl" href="#/daraja" title="${t(PG.rankKey(g.level))}"><b>${g.level}</b><i><u style="width:${Math.round((g.xp - a) / (b - a) * 100)}%"></u></i></a>`;
}
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const star = on => `<svg class="st ${on ? 'on' : ''}" viewBox="0 0 24 24"><path d="M12 2.5l2.9 6.1 6.6.8-4.9 4.6 1.3 6.6L12 17.3 6.1 20.6l1.3-6.6L2.5 9.4l6.6-.8z"/></svg>`;
const stars = n => Array.from({ length: 5 }, (_, i) => star(i < n)).join('');
const fmt = n => (Math.round(n * 10) / 10).toFixed(n >= 100 ? 0 : 1).replace('.0', '');
const mmss = s => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;

function leave() { if (run) { run.destroy(); run = null; } if (cleanup) { cleanup(); cleanup = null; } }

const passedL = (lay, l) => { const r = Store.progressOf(lay)[l.id]; return !!((r && r.stars >= 1) || Store.isSkipped(lay, l.id)); };
const placedOf = lay => { const v = Store.placedIdx(lay); return v === undefined ? -1 : v; };
const cleared = (course, i) => passedL(course.layoutId, course.lessons[i]) || i <= placedOf(course.layoutId);
function isUnlocked(course, i) {
  if (S().unlock || S().open !== false || i === 0) return true;
  return cleared(course, i - 1) || i <= placedOf(course.layoutId) + 1;
}
function courseState(layoutId) {
  const c = buildCourse(layoutId), p = Store.progressOf(layoutId);
  const done = c.lessons.filter((l, i) => cleared(c, i)).length;
  const st = c.lessons.reduce((a, l) => a + ((p[l.id] || {}).stars || 0), 0);
  const nextIdx = c.lessons.findIndex((l, i) => !cleared(c, i));
  return { c, p, done, st, nextIdx };
}

/* ---------- bosh sahifa ---------- */
const PAL = ['#8b7cff', '#22d3ee', '#34d399', '#fbbf24', '#fb923c', '#fb7185', '#f472b6', '#60a5fa', '#a3e635'];
const TYPEIC = { guide: '<svg viewBox="0 0 24 24"><path d="M4 5h7a3 3 0 0 1 3 3v11a2 2 0 0 0-2-2H4zM20 5h-6"/></svg>', game: ICONG(), dynamic: '<svg viewBox="0 0 24 24"><path d="M13 2L4 14h7l-1 8 9-12h-7z"/></svg>' };
function ICONG() { return '<svg viewBox="0 0 24 24"><rect x="3" y="8" width="18" height="10" rx="5"/><path d="M8 11v4M6 13h4"/></svg>'; }
const CHECK = '<svg viewBox="0 0 24 24"><path d="M5 12.5l4.500 4.500L19 7.500"/></svg>';
const LOCK = '<svg viewBox="0 0 24 24"><rect x="5" y="11" width="14" height="9" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/></svg>';
const ICON = {
  test: '<svg viewBox="0 0 24 24"><circle cx="12" cy="13" r="8"/><path d="M12 9v4l3 2M9 2h6"/></svg>',
  game: '<svg viewBox="0 0 24 24"><path d="M7 18a4 4 0 0 1-.5-7.970A5.500 5.500 0 0 1 17 8.500a3.500 3.500 0 0 1 .5 9.500M8 21l1-3M12 21l1-3M16 21l1-3"/></svg>',
  free: '<svg viewBox="0 0 24 24"><path d="M4 20h4L19 9a2.800 2.800 0 0 0-4-4L4 16z"/></svg>',
  stats: '<svg viewBox="0 0 24 24"><path d="M4 20V10M10 20V4M16 20v-8M22 20H2"/></svg>'
};
const LTYPE = l => l.type === 'guide' ? "Ko'rsatma" : l.type === 'game' ? "O'yin" : l.dynamic ? 'Moslashuvchan mashq' : l.intro ? 'Yangi tugmalar' : l.test ? 'Sinov' : l.view === 'cards' ? 'Mashq' : 'Matn';
/* Klaviatura xaritasi: o'rganilgan, keyingi va qiyin tugmalar */
function keyMap(lay, c, target) {
  const L = LAYOUTS[lay], learned = new Set(), all = new Set();
  c.lessons.forEach((l, i) => { if (!l.intro) return; l.intro.forEach(k => all.add(k)); if (cleared(c, i)) l.intro.forEach(k => learned.add(k)); });
  const nl = c.lessons.slice(target.n - 1).find(l => l.intro && !l.intro.every(k => learned.has(k)));
  const next = new Set(nl ? nl.intro : []);
  const weak = new Set(Object.entries(Store.data.keys[lay] || {}).filter(([ch, o]) => o.n >= 8 && o.e / o.n >= .12 && L.char[ch]).sort((a, b) => b[1].e / b[1].n - a[1].e / a[1].n).slice(0, 5).map(([ch]) => L.char[ch].code));
  const rows = ROWS.map((row, r) => `<div class="hk-r r${r}">${row.map(k => { const ch = (L.map[k] || [''])[0]; return `<i class="hk ${next.has(k) ? 'nx' : weak.has(k) ? 'wk' : learned.has(k) ? 'on' : ''}" data-c="${k}">${esc(isLetterCh(ch) ? ch.toUpperCase() : ch)}</i>`; }).join('')}</div>`).join('');
  return { html: `<div class="hk-b">${rows}<div class="hk-r r4"><i class="hk sp ${learned.size ? 'on' : ''}" data-c="Space"></i></div></div>`, learned: learned.size, total: all.size, next: nl, weak: weak.size };
}
function home() {
  const lay = S().layout, { c, p, done, st: starSum, nextIdx } = courseState(lay), L = LAYOUTS[lay];
  const last = Store.data.last, total = c.lessons.length;
  let target = nextIdx >= 0 ? c.lessons[nextIdx] : c.lessons[total - 1];
  if (last && last.layout === lay && last.lesson && c.byId[last.lesson] && nextIdx >= 0) { const li = c.lessons.indexOf(c.byId[last.lesson]); if (li > nextIdx && isUnlocked(c, li)) target = c.byId[last.lesson]; }
  const g = PG.state(), [xa, xb] = PG.levelSpan(g.level), goalSec = g.goal * 60, tmin = Math.floor(g.todaySec / 60);
  const hi = done === total ? t('all_done') : t(g.todaySec >= goalSec ? 'hi3' : g.streak && !g.todaySec ? 'hi2' : !done ? 'hi1' : 'hi4');
  const ret = done > 0, xp = Math.round((g.xp - xa) / (xb - xa) * 100), pct = Math.round(done / total * 100);
  const tsi = Math.max(0, c.stages.findIndex(s => s.id === target.stage)), tst = c.stages[tsi];
  const km = keyMap(lay, c, target);
  /* --- 1. asosiy blok: keyingi qadam + klaviatura xaritasi --- */
  const meta = [LTYPE(target), target.goal ? `Maqsad: ${target.goal} so'z/daq` : '', target.text ? `${[...target.text].length} belgi` : ''].filter(Boolean).map(x => `<span>${esc(x)}</span>`).join('');
  const hero = `<section class="hx-hero"><div class="hx-hl">
      <div class="hx-hi"><span class="mw">${mascot('idle', 40)}</span><span>${hi}</span></div>
      ${ret ? `<p class="hx-kick">Keyingi dars · ${tsi + 1}-bosqich: ${esc(tst.title)}</p><h1 class="hx-t">${target.n}. ${esc(target.title)}</h1><div class="hx-meta">${meta}</div>`
        : `<h1 class="hx-t big">${t('h_a')} <span class="gt">${t('h_b')}</span></h1><p class="hx-sub">${t('hero_s2')}</p>`}
      <div class="hx-cta"><a class="btn pri big" href="#/dars/${lay}/${target.id}"><span>${done ? t('cont') : t('start')}</span>${ret ? '' : `<small>${target.n}. ${esc(target.title)}</small>`}</a><a class="btn big" href="#/sinov">${t('m_test')}</a></div>
      ${ret ? '' : `<a class="hx-link" href="#/joylashtirish">Yozishni bilasizmi? Joylashtirish testi darajangizga mos darsni ochadi →</a>`}
      <div class="hx-cp"><div><span>Kurs bo'yicha</span><b>${t('lessons_n', { a: done, b: total })} · ${pct}%</b></div><i class="hx-bar"><u style="width:${pct}%"></u></i></div>
    </div>
    <div class="hx-kb"><div class="hx-kh"><b>Klaviatura xaritasi</b><span>${km.learned} / ${km.total} tugma</span></div>
      ${ret ? '' : `<div class="hx-demo" aria-hidden="true"><span id="dm"></span><i class="caret"></i></div>`}
      ${km.html}
      <div class="hx-lg0"><span><i class="hk on"></i>O'rganilgan</span><span><i class="hk nx"></i>Keyingi</span>${km.weak ? `<span><i class="hk wk"></i>Qiyin</span>` : ''}</div>
    </div></section>`;
  /* --- 2. ko'rsatkichlar --- */
  const days = Store.data.gm.days || {}, wk = Array.from({ length: 7 }, (_, i) => { const d = new Date(); d.setDate(d.getDate() - 6 + i); return `<i class="${days[PG.dayKey(d)] > 0 ? 'on' : ''} ${i === 6 ? 'td' : ''}" title="${PG.dayKey(d)}">${['Ya', 'Du', 'Se', 'Ch', 'Pa', 'Ju', 'Sh'][d.getDay()]}</i>`; }).join('');
  const hs = Store.data.history.slice(-10), avgAcc = hs.length ? Math.round(hs.reduce((a, h) => a + (h.acc || 0), 0) / hs.length) : 0;
  const left = Math.max(0, g.goal - tmin);
  const statsRow = `<section class="hx-stats">
    <div class="hx-s">${ring(g.todaySec / goalSec, 52, 6, tmin >= g.goal ? '✓' : Math.min(99, tmin))}<div><span>${t('daily')}</span><b>${t('goal_min', { a: tmin, b: g.goal })}</b><small>${left ? `Yana ${left} daqiqa` : 'Bugungi maqsad bajarildi'}</small></div></div>
    <a class="hx-s ${g.streak ? '' : 'off'}" href="#/natija"><i class="hx-si">${flame('big')}</i><div><span>${t('streak')}</span><b>${t('day_n', { n: g.streak })}</b><div class="hx-wk">${wk}</div></div></a>
    <a class="hx-s" href="#/daraja"><div class="lv">${g.level}</div><div><span>${t('lvl_n', { n: g.level })}</span><b>${t(PG.rankKey(g.level))}</b><i class="hx-bar"><u style="width:${xp}%"></u></i><small>${g.xp} / ${xb} XP</small></div></a>
    <a class="hx-s" href="#/natija"><div class="hx-wv">${g.best ? fmt(g.best) : '—'}</div><div><span>Eng yaxshi tezlik</span><b>${g.best ? "so'z/daq" : "Hali o'lchanmagan"}</b><small>${hs.length ? `O'rtacha aniqlik ${avgAcc}%` : 'Birinchi darsdan keyin chiqadi'}</small></div></a></section>`;
  /* --- 3. darslar: bosqichlar ro'yxati + tanlangan bosqich --- */
  const sdone = sg => sg.lessons.filter(l => cleared(c, l.n - 1)).length;
  const rail = c.stages.map((sg, si) => { const n = sg.lessons.length, dn = sdone(sg);
    return `<button type="button" class="hx-ri ${dn === n ? 'fin' : ''}" data-si="${si}" style="--sc:${PAL[si % PAL.length]}"><span class="hx-rb">${dn === n ? CHECK : si + 1}</span><span class="hx-rt"><b>${esc(sg.title)}</b><i class="hx-bar"><u style="width:${Math.round(dn / n * 100)}%"></u></i></span><em>${dn}/${n}</em></button>`; }).join('');
  const tile = l => {
    const gi = l.n - 1, un = isUnlocked(c, gi), r = p[l.id], ok = cleared(c, gi), cur = l === target;
    const st = cur ? 'cur' : ok ? 'ok' : un ? 'open' : 'lock', tag = un ? 'a' : 'span';
    const sub = ok && r && r.stars ? `<span class="hx-st">${stars(r.stars)}</span>${r.wpm ? `<i>${Math.round(r.wpm)} so'z/daq</i>` : ''}` : cur ? `<i class="hx-here">${t('you_here')}</i>` : `<i>${l.goal ? `Maqsad: ${l.goal} so'z/daq` : LTYPE(l)}</i>`;
    return `<${tag} class="hx-ls ${st}" ${un ? `href="#/dars/${lay}/${l.id}"` : `title="${t('locked')}"`}${cur ? ' aria-current="step"' : ''}><span class="hx-n">${st === 'lock' ? LOCK : ok && !cur ? CHECK : l.n}</span><span class="hx-lb"><b>${esc(l.title)}</b><small>${sub}</small></span></${tag}>`;
  };
  const drawStage = si => {
    const sg = c.stages[si], n = sg.lessons.length, dn = sdone(sg), det = $('#hx-det');
    const ss = sg.lessons.reduce((a, l) => a + ((p[l.id] || {}).stars || 0), 0), goals = sg.lessons.map(l => l.goal).filter(Boolean);
    det.style.setProperty('--sc', PAL[si % PAL.length]);
    det.innerHTML = `<header class="hx-dh"><span class="hx-db">${dn === n ? CHECK : si + 1}</span><div class="hx-dt"><h3>${esc(sg.title)}</h3><p>${esc(sg.desc)}</p></div>
        <div class="hx-dm"><div><b>${dn}/${n}</b><span>dars</span></div><div><b>${ss}</b><span>yulduz</span></div>${goals.length ? `<div><b>${Math.max(...goals)}</b><span>so'z/daq</span></div>` : ''}</div></header>
      <i class="hx-bar"><u style="width:${Math.round(dn / n * 100)}%"></u></i><div class="hx-lg">${sg.lessons.map(tile).join('')}</div>`;
    app.querySelectorAll('.hx-ri').forEach((b, i) => { b.classList.toggle('on', i === si); b.setAttribute('aria-pressed', String(i === si)); });
  };
  const course = `<section class="hx-course"><div class="hx-ch"><div><h2>Darslar</h2><p>${c.stages.length} bosqich · ${t('lessons_n', { a: done, b: total })} · ${t('stars_n', { n: starSum })}</p></div>
      <form class="hx-jump" id="jump" autocomplete="off"><label for="jn">Darsga o'tish</label><input id="jn" type="number" inputmode="numeric" min="1" max="${total}" placeholder="1–${total}"><button class="btn pri" type="submit">O'tish</button></form>
      <div class="lsel"><button class="chip" id="lsel" aria-haspopup="true" aria-expanded="false" title="${t('layout_t')}">${L.name}<svg viewBox="0 0 24 24"><path d="M6 9l6 6 6-6"/></svg></button>
        <div class="lmenu" id="lmenu" hidden>${Object.values(LAYOUTS).map(X => `<button class="${X.id === lay ? 'on' : ''}" data-lay="${X.id}"><b>${X.name}</b><span>${X.sub}</span></button>`).join('')}</div></div></div>
    <div class="hx-cg"><nav class="hx-rail" aria-label="Bosqichlar">${rail}</nav><div class="hx-det" id="hx-det"></div></div></section>`;
  /* --- 4. boshqa mashq turlari --- */
  const modes = `<section class="hx-modes">${[['#/sinov', ICON.test, t('m_test'), t('m_test_d')], ['#/oyin', ICONG(), t('m_game'), t('m_game_d')], ['#/erkin', ICON.free, t('m_free'), t('m_free_d')], ['#/ielts', '<svg viewBox="0 0 24 24"><path d="M6 3h9l4 4v14H6zM14 3v5h5M9 13h6M9 17h4"/></svg>', t('nav_ielts'), 'Inglizcha IELTS Writing matnlari bilan mashq']]
    .map(([h, ic, a, b]) => `<a class="hx-m" href="${h}"><i>${ic}</i><div><b>${a}</b><span>${b}</span></div></a>`).join('')}</section>
    <p class="hx-foot">${ret ? `<a href="#/joylashtirish">Joylashtirish testi</a>` : ''}<a href="#/qulaylik">${t('nav_a11y')}</a><a href="#/sozlama">${t('nav_set')}</a></p>`;
  app.innerHTML = `<div class="hx"><div id="hx-acc"></div>${hero}${statsRow}${course}${modes}</div>`;
  drawStage(tsi);
  app.querySelectorAll('.hx-ri').forEach(b => b.onclick = () => { drawStage(+b.dataset.si); if (matchMedia('(max-width:959px)').matches) b.scrollIntoView({ inline: 'center', block: 'nearest', behavior: 'smooth' }); });
  { const on = app.querySelector('.hx-ri.on'), rl = app.querySelector('.hx-rail'); if (on && rl) { rl.scrollLeft += on.getBoundingClientRect().left - rl.getBoundingClientRect().left - 4; if (rl.scrollHeight > rl.clientHeight + 4) rl.scrollTop += on.getBoundingClientRect().top - rl.getBoundingClientRect().top - 40; } }
  { const jf = $('#jump'); if (jf) jf.onsubmit = e => { e.preventDefault(); const n = Math.max(1, Math.min(total, parseInt($('#jn').value, 10) || 0)); if (!n) return; const l = c.lessons[n - 1];
      if (isUnlocked(c, n - 1)) { location.hash = `#/dars/${lay}/${l.id}`; return; }
      drawStage(c.stages.findIndex(sg => sg.id === l.stage)); { let e = $('#jnote'); if (!e) { e = document.createElement('p'); e.id = 'jnote'; e.className = 'hx-note'; app.querySelector('.hx-ch').after(e); } e.textContent = `${n}-dars hali qulflangan: oldingi darslarni tugating yoki Sozlamalarda "Barcha darslar ochiq"ni yoqing.`; } } }
  app.querySelectorAll('[data-lay]').forEach(b => b.onclick = () => { Store.setting('layout', b.dataset.lay); leave(); home(); });
  const ls = $('#lsel'), lm = $('#lmenu'), shut = e => { if (!e.target.closest('.lsel')) { lm.hidden = true; ls.setAttribute('aria-expanded', 'false'); } };
  ls.onclick = () => { lm.hidden = !lm.hidden; ls.setAttribute('aria-expanded', String(!lm.hidden)); };
  document.addEventListener('click', shut);
  /* yozish namoyishi (faqat yangi kelgan odamga): matn yoziladi, xaritada tugma yonadi */
  const dm = $('#dm'); let iv = 0;
  if (dm) {
    const mq = L.script === 'en' ? 'The graph illustrates a steady rise in sales.' : convert(MAQOLLAR[Math.floor(Date.now() / 86400000) % MAQOLLAR.length], L.script); let k = 0, hold = 0;
    const flash = ch => { const o = L.char[ch] || L.char[ch.toLowerCase()], el = o && app.querySelector(`.hk[data-c="${o.code}"]`); if (el) { el.classList.add('hit'); setTimeout(() => el.classList.remove('hit'), 220); } };
    if (S().motion === false) dm.textContent = mq;
    else iv = setInterval(() => { if (hold > 0) { hold--; return; } k++; if (k > mq.length) { hold = 16; k = 0; } dm.textContent = mq.slice(0, k); if (k) flash(mq[k - 1]); }, 110);
  }
  const stopCy = startCyber(document.body, S().motion !== false);
  const accBan = () => { const b = $('#hx-acc'); if (!b) return; const u = Cloud.current().user;
    if (!Cloud.enabled || u || S().accHide) { b.innerHTML = ''; return; }
    b.innerHTML = `<div class="hx-ab"><i>${ICON_USER}</i><div><b>Natijalaringizni saqlab qo'ying</b><span>Google bilan kirsangiz, progress boshqa qurilmada ham davom etadi va reytingda qatnashasiz. Kirmasangiz ham mashq qilishingiz mumkin.</span></div><a class="btn pri" href="#/hisob">Kirish</a><button type="button" class="hx-x" aria-label="Yopish" title="Yopish">×</button></div>`;
    b.querySelector('.hx-x').onclick = () => { Store.setting('accHide', true); accBan(); }; };
  accBan(); const offAcc = Cloud.onAuth(accBan);
  cleanup = () => { clearInterval(iv); stopCy(); document.removeEventListener('click', shut); offAcc(); };
}

/* ---------- yozish oynasi uchun umumiy qobiq ---------- */
function shell(layoutId, opts) {
  const A = S().a11y || {}, hmodes = ['both', 'left', 'right'], hl = { both: 'Ikki qo\'l', left: 'Chap qo\'l', right: 'O\'ng qo\'l' };
  app.innerHTML = `<div class="lw ${S().keyboard ? '' : 'nokb'} ${S().hands ? '' : 'nohands'}" id="lw">
    <div class="ltop"><a class="back" href="${opts.back}">← ${t('back')}</a><div class="ltitle">${esc(opts.title)}</div>
      <div class="ltools"><button id="b-rs" title="${t('restart')}">↻</button><button id="b-kb" class="${S().keyboard ? 'on' : ''}" title="${t('s_kb')}">⌨</button><button id="b-hd" class="${S().hands ? 'on' : ''}" title="${t('s_hands')}">✋</button><button id="b-hm" title="Qo'l yo'riqnomasi: ${hl[S().hmode || 'both']}"><small>${{ both: '2', left: 'L', right: 'R' }[S().hmode || 'both']}</small></button><button id="b-sn" class="${S().sound ? 'on' : ''}" title="${t('s_sound')}">♪</button><button id="b-gr" title="Sozlamalar">⚙</button></div></div>
    <div class="gpop" id="gpop" hidden><label class="sw"><input type="checkbox" id="g-bl" ${S().block ? 'checked' : ''}><i></i><span>Xatoda to'xtash</span></label>
      <label class="sw only-m"><input type="checkbox" id="g-sn" ${S().sound ? 'checked' : ''}><i></i><span>${t('s_sound')}</span></label>
      <label class="sw"><input type="checkbox" id="g-vo" ${S().voice ? 'checked' : ''}><i></i><span>Ovozli yo'l-yo'riq</span></label>
      <div class="gks">${KSTYLES.map(([k, n]) => `<button class="gk ${S().kstyle === k ? 'on' : ''}" data-k="${k}">${n}</button>`).join('')}</div></div>
    <div class="goal">${opts.sub || ''}</div>
    <div class="prog"><i id="pg"></i></div>
    <div id="intro"></div><div id="area" class="area"></div>
    <div class="coach" id="coach"><span class="cb" id="cb"></span><div class="mw">${mascot('idle', 76)}</div></div>
    <div class="live"><div><b id="l-w">0</b><span>${t('wpm')}</span></div><div><b id="l-a">100%</b><span>${t('acc')}</span></div><div><b id="l-e">0</b><span>${t('errs')}</span></div><div><b id="l-t">0:00</b><span>${t('time')}</span></div></div>
    <div class="kwrap"><div id="kbd" class="kbd"></div><div id="hnd" class="hnd"></div></div>
    ${opts.nav ? `<div class="lnav"><a class="btn ${opts.nav.prev ? '' : 'dis'}" ${opts.nav.prev ? `href="#/dars/${layoutId}/${opts.nav.prev.id}"` : ''}>← Oldingi</a><span>${esc(opts.nav.label || '')}</span><button class="btn" id="b-sk">${opts.nav.next ? "O'tkazib yuborish →" : ''}</button></div>` : ''}</div>`;
  const kbd = renderKeyboard($('#kbd'), layoutId), hands = renderHands($('#hnd'), $('#kbd'));
  hands.mode(S().hmode || 'both');
  const lw = $('#lw');
  const tog = (id, key, cls) => $(id).onclick = e => { const v = !S()[key]; Store.setting(key, v); e.currentTarget.classList.toggle('on', v); if (cls) lw.classList.toggle(cls, !v); if (key === 'sound' && run) run.sound = v; };
  tog('#b-kb', 'keyboard', 'nokb'); tog('#b-hd', 'hands', 'nohands'); tog('#b-sn', 'sound');
  $('#b-hm').onclick = () => { const m = hmodes[(hmodes.indexOf(S().hmode || 'both') + 1) % 3]; Store.setting('hmode', m); hands.mode(m); $('#b-hm small').textContent = { both: '2', left: 'L', right: 'R' }[m]; $('#b-hm').title = "Qo'l yo'riqnomasi: " + hl[m]; };
  $('#b-gr').onclick = () => { $('#gpop').hidden = !$('#gpop').hidden; };
  $('#g-bl').onchange = e => { Store.setting('block', e.target.checked); if (run) run.sess.block = e.target.checked; };
  $('#g-vo').onchange = e => Store.setting('voice', e.target.checked);
  $('#g-sn').onchange = e => { Store.setting('sound', e.target.checked); $('#b-sn').classList.toggle('on', e.target.checked); if (run) run.sound = e.target.checked; };
  app.querySelectorAll('.gk').forEach(b => b.onclick = () => { Store.setting('kstyle', b.dataset.k); applySettings(); app.querySelectorAll('.gk').forEach(x => x.classList.toggle('on', x === b)); });
  if (opts.nav && opts.nav.next) $('#b-sk').onclick = () => { if (opts.nav.skip) opts.nav.skip(); location.hash = `#/dars/${layoutId}/${opts.nav.next.id}`; };
  return { kbd, hands, lw };
}
function liveUpdater(limit, len) {
  let lastErr = 0, mood = 'idle', mt = 0, lastCb = 0;
  const setMood = (m, ms) => {
    const w = $('#coach .mw'); if (!w) return;
    if (m !== mood) { mood = m; w.innerHTML = mascot(m, 76); }
    clearTimeout(mt); if (m !== 'idle') mt = setTimeout(() => setMood('idle'), ms);
  };
  return (st, s) => {
    $('#l-w').textContent = Math.round(st.wpm); $('#l-a').textContent = Math.round(st.acc) + '%'; $('#l-e').textContent = st.errors;
    $('#l-t').textContent = limit ? mmss(Math.max(0, limit - st.sec)) : mmss(st.sec);
    $('#pg').style.width = (limit ? Math.min(100, st.sec / limit * 100) : st.typed / len * 100) + '%';
    if (st.errors > lastErr) { lastErr = st.errors; lastCb = 0; setMood('sad', 900); }
    let cb = 0; for (let i = s.log.length - 1; i >= 0 && s.log[i].ok; i--) cb++;
    const el = $('#cb'); if (el) { el.textContent = cb >= 5 ? t('combo') + ' ×' + cb : ''; el.classList.toggle('hot', cb >= 25); }
    if (cb && cb % 25 === 0 && cb !== lastCb) { lastCb = cb; setMood('wow', 1300); } else if (cb && cb % 10 === 0 && cb !== lastCb) { lastCb = cb; setMood('happy', 900); }
  };
}
function weakHTML(list) {
  if (!list.length) return `<p class="good">${t('no_err')}</p>`;
  return `<h4>${t('weak_t')}</h4><ul class="weak">${list.map(w => `<li><kbd>${w.ch === ' ' ? '␣' : esc(w.ch)}</kbd><div><b>${w.errors} / ${w.attempts}</b><p>${esc(w.tip)}</p></div></li>`).join('')}</ul>`;
}
function modal(html) { const m = document.createElement('div'); m.className = 'modal'; m.innerHTML = `<div class="card-res">${html}</div>`; $('#lw').appendChild(m); requestAnimationFrame(() => m.classList.add('in')); return m; }

/* ---------- dars ---------- */
function lesson(layoutId, id) {
  const L = LAYOUTS[layoutId], c = buildCourse(layoutId), ls = c.byId[id];
  if (!ls) return home();
  const idx = ls.n - 1;
  if (!isUnlocked(c, idx)) { location.hash = '#/'; return; }
  if (ls.type === 'game') return rain({ ls, layoutId });
  Store.data.last = { layout: layoutId, lesson: id }; Store.save();
  const A = S().a11y || {}, noAnchor = !!(A.one || A.blind);
  const nav = { prev: c.lessons[idx - 1], next: c.lessons[idx + 1], label: `${ls.n} / ${c.lessons.length}`, skip: () => Store.skip(layoutId, ls.id) };
  const sub = [ls.goal ? t('goal', { n: ls.goal }) : '', ls.hint || '', ls.anchor && noAnchor ? "Bu mashq sizning rejimingizda ixtiyoriy: o'tkazib yuborish mumkin." : ''].filter(Boolean).join(' · ');
  const { kbd, hands } = shell(layoutId, { back: '#/', title: `${ls.n}. ${ls.title}`, sub, nav });
  const T = { t0: performance.now(), learn: 0, typ: 0, done: false, li: performance.now() };
  const offs = [];
  const flush = () => {
    if (T.flushed) return; T.flushed = true;
    const tot = Math.min(3600, (performance.now() - T.t0) / 1000); let part = 0;
    if (run && !run.sess.done && run.sess.total > 0) { part = run.sess.elapsed(); Store.addPartial(part); }
    Store.addTime(PG.dayKey(), T.typ + part, T.learn, tot); Store.save(); try { window.speechSynthesis && window.speechSynthesis.cancel(); } catch (e) { /* */ }
  };
  cleanup = () => { offs.forEach(f => f()); flush(); };
  if (ls.anchor && !noAnchor) hands.anchor(ls.anchor);
  if (ls.type === 'guide') return guideLesson(layoutId, ls, T, offs, nav);
  let text = ls.text;
  if (ls.dynamic) { const dt = dynamicText(layoutId, { keys: Store.data.keys[layoutId], pairs: (Store.data.pairs || {})[layoutId] }, Math.floor(Date.now() / 120000)); if (dt) text = dt; }
  const start = () => {
    $('#intro').innerHTML = ''; $('#area').hidden = false;
    if (run) { if (!run.sess.done && run.sess.total > 0) Store.addPartial(run.sess.elapsed()); run.destroy(); }
    $('#pg').style.width = '0%';
    run = new TypingRun({
      el: $('#area'), layoutId, text, view: ls.view, kbd, hands, sound: S().sound, inputMode: S().input, block: S().block || ls.view === 'cards', visual: !!A.deaf,
      onTick: liveUpdater(0, text.length),
      onEnter: e => { if ($('.modal')) { e.preventDefault(); $('.modal .pri').click(); } },
      onEscape: () => { location.hash = '#/'; },
      onFinish: (st, sess) => { T.typ += st.sec; finishLesson(layoutId, ls, st, sess, text); }
    });
  };
  $('#b-rs').onclick = () => { const m = $('.modal'); if (m) m.remove(); start(); };
  if (ls.intro) {
    $('#area').hidden = true;
    const rows = ls.intro.map(code => { const ch = L.map[code][0]; const f = fingerOf(code);
      return `<div class="ik"><kbd>${esc(isLetterCh(ch) ? ch.toUpperCase() : ch)}</kbd><div><b>${FINGER_NAME[f]}</b><span>${ROW_NAME[L.rowOf(code)]}</span></div></div>`; }).join('');
    $('#intro').innerHTML = `<div class="intro"><h2>${t('new_keys')}</h2><div class="iks">${rows}</div><button class="btn pri" id="go">${t('go')}</button><small>${t('go_hint')}</small></div>`;
    kbd.intro(ls.intro); hands.set(ls.intro.map(fingerOf), '', ls.intro);
    speak(ls.intro.map(code => `${L.map[code][0]} harfi: ${FINGER_NAME[fingerOf(code)]} bilan`).join('. '), S().voice);
    const go = () => { document.removeEventListener('keydown', onEnter); T.learn += (performance.now() - T.li) / 1000; start(); };
    const onEnter = e => { if (e.key === 'Enter' && $('#go')) { e.preventDefault(); go(); } };
    document.addEventListener('keydown', onEnter); offs.push(() => document.removeEventListener('keydown', onEnter));
    $('#go').onclick = go;
  } else { speak(ls.hint ? ls.title + '. ' + ls.hint : ls.title, S().voice); start(); }
}
const isLetterCh = c => /\p{L}/u.test(c);

/* Ko'rsatma-dars: rasmli qadamlar, matn subtitr vazifasini bajaradi */
function guideLesson(layoutId, ls, T, offs, nav) {
  $('#area').hidden = true; $('#kbd').hidden = true; $('#hnd').hidden = true; app.querySelector('.live').hidden = true; app.querySelector('.coach').hidden = true; $('#lw').classList.add('gl');
  let i = 0; const n = ls.steps.length;
  const draw = () => {
    const s = ls.steps[i];
    $('#intro').innerHTML = `<div class="guide"><div class="gart-w">${guideArt(s.art)}</div><h2>${esc(s.t)}</h2><p class="gcap" aria-live="polite">${esc(s.d)}</p>
      <div class="gdots">${ls.steps.map((_, k) => `<i class="${k === i ? 'on' : ''}"></i>`).join('')}</div>
      <div class="acts">${i ? '<button class="btn" id="gp">← Orqaga</button>' : ''}<button class="btn pri" id="gn">${i < n - 1 ? 'Davom etish →' : 'Tugatish'}</button></div></div>`;
    $('#pg').style.width = ((i + 1) / n * 100) + '%'; speak(s.t + '. ' + s.d, S().voice);
    if ($('#gp')) $('#gp').onclick = () => { i--; draw(); };
    $('#gn').onclick = () => { if (i < n - 1) { i++; draw(); } else done(); };
  };
  const done = () => {
    T.learn += (performance.now() - T.li) / 1000;
    Store.markDone(layoutId, ls.id);
    const nx = nav.next; location.hash = nx ? `#/dars/${layoutId}/${nx.id}` : '#/';
  };
  $('#b-rs').onclick = () => { i = 0; draw(); };
  const k = e => { if (e.key === 'Enter' && $('#gn')) { e.preventDefault(); $('#gn').click(); } };
  document.addEventListener('keydown', k); offs.push(() => document.removeEventListener('keydown', k));
  draw();
}
const lang = () => document.documentElement.lang || 'uz';
const metric = (v, lab, dec = 0, suf = '') => `<div><b data-to="${v}" data-dec="${dec}" data-suf="${suf}">0</b><span>${lab}</span></div>`;
function rewardHTML(a) {
  const [xa, xb] = PG.levelSpan(a.level), pct = x => Math.max(0, Math.min(100, (x - xa) / (xb - xa) * 100));
  return `<div class="xpbox"><div class="xpt"><b>${t('xp_gain', { n: a.xp })}</b><span>${t('lvl_n', { n: a.level })} · ${t(PG.rankKey(a.level))}</span></div>
    <i class="xb"><u data-from="${a.leveled ? 0 : pct(a.from)}" data-to="${pct(a.to)}"></u></i></div>
    ${a.leveled || a.badges.length ? `<div class="rchips">${a.leveled ? `<span class="rc lu">${t('lvl_up')} <b>${t('lvl_n', { n: a.level })}</b></span>${REWARDS.filter(r => r.lv > PG.levelOf(a.from) && r.lv <= a.level).map(r => `<a class="rc nw" href="#/sozlama" title="${t('lv_use')}">${t('lv_new')}: <b>${r.n[lang()] || r.n.uz}</b></a>`).join('')}` : ''}${a.badges.map(b => `<span class="rc bd" title="${t('b_' + b.id + '_d')}"><i>${b.ic}</i>${t('b_' + b.id)}</span>`).join('')}</div>` : ''}`;
}
function animateCard(m, big) {
  m.querySelectorAll('[data-to]').forEach(el => { if (el.tagName === 'B') countUp(el, +el.dataset.to, 900, +el.dataset.dec, el.dataset.suf); });
  m.querySelectorAll('u[data-to]').forEach(u => { u.style.width = u.dataset.from + '%'; requestAnimationFrame(() => requestAnimationFrame(() => { u.style.width = u.dataset.to + '%'; })); });
  if (big) setTimeout(() => confetti(big), 250);
  hud();
}
function saveAttempt(layoutId, title, sess) {
  const h = Store.data.history[Store.data.history.length - 1]; if (!h) return;
  Store.addAttempt({ ref: h.at, title, text: sess.text, bk: sess.block, lg: sess.log.slice(0, 600).map(x => [x.t, x.ok ? '' : x.got]) });
}
function finishLesson(layoutId, ls, st, sess, text) {
  const stn = starsFor(st, ls.goal, { minAcc: minAccFor(ls.n), len: text.length }), perfect = isPerfect(st, ls.goal);
  Store.lessonResult(layoutId, ls, Object.assign({}, st, { stars: stn }));
  Store.addKeys(layoutId, sess.errMap); Store.addPairs(layoutId, sess.pairMap); saveAttempt(layoutId, ls.title, sess); Store.save();
  const aw = PG.award({ mode: 'dars', sec: st.sec, typed: st.typed, wpm: st.wpm, acc: st.acc, stars: stn, perfect });
  const c = buildCourse(layoutId), nxt = c.lessons[ls.n];
  const weak = analyze(sess, layoutId), passed = stn >= 1;
  const m = modal(`<div class="rh">${mascot(stn >= 3 ? 'happy' : passed ? 'idle' : 'sad', 96, 'float')}<div><h2>${t('res_t')}</h2><p class="verdict ${passed ? 'ok' : 'no'}">${perfect ? 'Mukammal natija!' : passed ? t('pass') : t('failed')}</p></div></div>
    <div class="stars big">${stars(stn)}</div>
    <div class="res r3">${metric(st.wpm, t('wpm'), 1)}${metric(st.acc, t('acc'), 1, '%')}<div><b>${mmss(st.sec)}</b><span>${t('time')}</span></div></div>
    <p class="goalnote">${t('goal', { n: ls.goal })} · 1 yulduz uchun aniqlik ${minAccFor(ls.n)}%+ · 5 yulduz: maqsad va 98%+</p>${rewardHTML(aw)}
    <details class="more"><summary>${t('more_d')}</summary><div class="res r3">${metric(st.errors, t('errs'))}${metric(st.real, 'Tuzatishsiz aniqlik', 1, '%')}<div><b>${Math.round(pts(layoutId))}</b><span>O'rtacha tezlik</span></div></div>
    <h4>${t('speed_curve')}</h4>${curve(timeline(sess.log, st.sec))}${weakHTML(weak)}</details>
    <div class="acts"><button class="btn" id="m-rt">${t('retry')}</button>${nxt ? `<a class="btn ${passed ? 'pri' : ''}" id="m-nx" href="#/dars/${layoutId}/${nxt.id}">${t('next')}</a>` : ''}<a class="btn" href="#/">${t('to_lessons')}</a></div>`);
  const primary = passed && nxt ? $('#m-nx') : $('#m-rt'); if (primary) primary.classList.add('pri');
  $('#m-rt').onclick = () => $('#b-rs').click();
  speak(passed ? `${stn} yulduz. ${Math.round(st.wpm)} so'z daqiqasiga, aniqlik ${Math.round(st.acc)} foiz.` : 'Qayta urinib ko\'ring.', S().voice);
  animateCard(m, stn >= 4 || aw.leveled || perfect ? 1.4 : stn >= 2 ? 0.7 : 0);
}

/* ---------- vaqtli sinov ---------- */
let testCfg = { dur: 60, kind: 'soz', bs: true, alt: 0 };
function test() {
  const lay = S().layout;
  const opt = (arr, cur, key) => arr.map(([v, lab]) => `<button class="chip ${String(v) === String(cur) ? 'on' : ''}" data-${key}="${v}">${lab}</button>`).join('');
  app.innerHTML = `<section class="panel"><h1>${t('test_t')}</h1><p>${t('test_s')}</p>
    <div class="fld"><label>${t('dur')}</label><div class="chips">${opt([[30, t('sec_n', { n: 30 })], [60, t('sec_n', { n: 60 })], [120, '2 daqiqa'], [180, '3 daqiqa'], [300, '5 daqiqa']], testCfg.dur, 'd')}</div></div>
    <div class="fld"><label>${t('kind')}</label><div class="chips">${opt([['soz', t('k_soz')], ['maqol', t('k_maqol')], ['gap', t('k_gap')], ['hikoya', t('k_hikoya')]], testCfg.kind, 'k')}</div></div>
    <div class="fld"><label>Backspace (tuzatish)</label><div class="chips">${opt([[1, 'Ruxsat'], [0, "O'chirilgan (qiyin)"]], testCfg.bs ? 1 : 0, 'b')}</div></div>
    <div class="fld"><label>Matn varianti</label><div class="chips">${opt([[0, 'A'], [1, 'B'], [2, 'C'], [3, 'Har safar yangi']], testCfg.alt, 'v')}</div></div>
    <div class="fld"><label>${t('layout_t')}</label><div class="chips">${Object.values(LAYOUTS).map(L => `<button class="chip ${L.id === lay ? 'on' : ''}" data-l="${L.id}">${L.name}</button>`).join('')}</div></div>
    <p class="muted">Sertifikat: kamida 60 soniya, 95% aniqlik va 20 so'z/daq.</p>
    <button class="btn pri" id="go">${t('start')}</button></section>`;
  app.querySelectorAll('[data-d]').forEach(b => b.onclick = () => { testCfg.dur = +b.dataset.d; test(); });
  app.querySelectorAll('[data-k]').forEach(b => b.onclick = () => { testCfg.kind = b.dataset.k; test(); });
  app.querySelectorAll('[data-b]').forEach(b => b.onclick = () => { testCfg.bs = b.dataset.b === '1'; test(); });
  app.querySelectorAll('[data-v]').forEach(b => b.onclick = () => { testCfg.alt = +b.dataset.v; test(); });
  app.querySelectorAll('[data-l]').forEach(b => b.onclick = () => { Store.setting('layout', b.dataset.l); test(); });
  $('#go').onclick = () => runFree(lay, testText(lay, testCfg.kind, testCfg.alt === 3 ? Date.now() % 100000 : 7000 + testCfg.alt), testCfg.dur, 'sinov', `${t('test_t')} · ${testCfg.dur >= 120 ? testCfg.dur / 60 + ' daq' : testCfg.dur + 's'}`, '#/sinov', { cert: testCfg.dur >= 60 });
}
/* opts: cert (sertifikat berilishi mumkin), onDone (maxsus tugatish: joylashtirish testi) */
function runFree(layoutId, text, limit, mode, title, back, opts = {}) {
  const { kbd, hands } = shell(layoutId, { back, title, sub: '' });
  const T = { t0: performance.now(), typ: 0 };
  cleanup = () => { if (T.f) return; T.f = 1; let part = 0; if (run && !run.sess.done && run.sess.total > 0) { part = run.sess.elapsed(); Store.addPartial(part); } Store.addTime(PG.dayKey(), part + T.typ, 0, Math.min(3600, (performance.now() - T.t0) / 1000)); Store.save(); };
  const bsAllowed = mode === 'sinov' ? testCfg.bs : true;
  const go = () => {
    if (run) run.destroy(); $('#pg').style.width = '0%'; const m = $('.modal'); if (m) m.remove();
    run = new TypingRun({
      el: $('#area'), layoutId, text, view: 'text', limit, kbd, hands, sound: S().sound, inputMode: S().input, block: bsAllowed ? S().block : false, nobs: !bsAllowed, visual: !!(S().a11y || {}).deaf,
      onTick: liveUpdater(limit, text.length),
      onEnter: e => { if ($('.modal')) { e.preventDefault(); $('#m-rt').click(); } }, onEscape: () => { location.hash = back; },
      onFinish: (st, sess) => {
        T.typ += st.sec;
        if (opts.onDone) { Store.addKeys(layoutId, sess.errMap); Store.addPairs(layoutId, sess.pairMap); Store.save(); opts.onDone(st, sess, modal); return; }
        Store.addHistory({ layout: layoutId, mode, title, wpm: st.wpm, acc: st.acc, err: st.errors, sec: st.sec });
        Store.addKeys(layoutId, sess.errMap); Store.addPairs(layoutId, sess.pairMap); saveAttempt(layoutId, title, sess); Store.save();
        const canCert = opts.cert && st.sec >= 55 && st.acc >= 95 && st.wpm >= 20;
        const aw = PG.award({ mode, sec: st.sec, typed: st.typed, wpm: st.wpm, acc: st.acc, stars: 0, cert: canCert });
        const m2 = modal(`<div class="rh">${mascot(st.acc >= 95 ? 'happy' : 'idle', 96, 'float')}<div><h2>${t('res_t')}</h2></div></div><div class="res r3">${metric(st.wpm, t('wpm'), 1)}${metric(st.acc, t('acc'), 1, '%')}<div><b>${mmss(st.sec)}</b><span>${t('time')}</span></div></div>
          ${canCert ? `<div class="newr certb"><b>Sertifikat ochildi: ${certLevel(st.wpm)}</b><button class="btn" id="m-ct">Sertifikatni olish</button></div>` : ''}
          ${rewardHTML(aw)}<details class="more"><summary>${t('more_d')}</summary><div class="res">${metric(st.errors, t('errs'))}${metric(st.real, 'Tuzatishsiz aniqlik', 1, '%')}${metric(st.typed, t('chars'))}<div><b>${Math.round(pts(layoutId))}</b><span>O'rtacha tezlik</span></div></div>
          <h4>${t('speed_curve')}</h4>${curve(timeline(sess.log, st.sec))}${weakHTML(analyze(sess, layoutId))}</details><div class="acts"><button class="btn pri" id="m-rt">${t('retry')}</button><a class="btn" href="${back}">${t('back')}</a></div>`);
        $('#m-rt').onclick = () => $('#b-rs').click();
        if (canCert) $('#m-ct').onclick = () => certDialog({ at: Date.now(), layout: layoutId, wpm: st.wpm, acc: st.acc, title: certLevel(st.wpm), name: S().name || '' }, true);
        animateCard(m2, canCert ? 1.2 : 0);
      }
    });
  };
  $('#b-rs').onclick = go; go();
}

/* ---------- so'z yomg'iri ---------- */
function rain(ctx) {
  const lay = ctx ? ctx.layoutId : S().layout, g = PG.state(), gm = ctx ? ctx.ls.game : (S().game === 'plane' ? 'plane' : 'rain'), gt = t(gm === 'plane' ? 'pl_title' : 'g_title');
  app.innerHTML = `<section class="panel wide rainp"><div class="ltop"><a class="back" href="#/">← ${t('back')}</a><div class="ltitle">${gt}</div><div class="ltools"></div></div>
    <div class="rhud"><div><span>${t('g_score')}</span><b id="rs">0</b></div><div><span>${t('g_lives')}</span><b id="rl" class="hearts">♥♥♥</b></div><div><span>${t('g_best')}</span><b>${g.hi}</b></div></div>
    <div class="rwrap" id="rw"><div class="rstart">${mascot('wow', 120, 'float')}<div class="gpick" ${ctx ? 'hidden' : ''}>${['rain', 'plane'].map(k => `<button class="gp ${gm === k ? 'on' : ''}" data-gm="${k}"><b>${t('gm_' + k)}</b><span>${t('gm_' + k + '_d')}</span></button>`).join('')}</div><p>${t(gm === 'plane' ? 'pl_s' : 'g_s')}</p><div class="chips">${Object.values(LAYOUTS).map(L => `<button class="chip ${L.id === lay ? 'on' : ''}" data-l="${L.id}">${L.name}</button>`).join('')}</div><button class="btn pri big" id="rgo">${t('g_start')}</button></div></div></section>`;
  app.querySelectorAll('[data-l]').forEach(b => b.onclick = () => { Store.setting('layout', b.dataset.l); rain(ctx); });
  app.querySelectorAll('[data-gm]').forEach(b => b.onclick = () => { Store.setting('game', b.dataset.gm); rain(); });
  const go = () => {
    $('#rw').innerHTML = ''; $('#rs').textContent = '0'; $('#rl').textContent = '♥♥♥';
    run = startRain({ el: $('#rw'), layoutId: lay, sound: S().sound, mode: gm,
      onHud: ({ score, lives }) => { $('#rs').textContent = score; $('#rl').textContent = '♥'.repeat(Math.max(0, lives)) + '♡'.repeat(3 - Math.max(0, lives)); },
      onEnd: r => {
        const prev = PG.state().hi;
        let stn = 0, nxt = null; if (ctx) { const nd = ctx.ls.need; stn = r.score >= nd * 2 ? 5 : r.score >= nd * 1.5 ? 4 : r.score >= nd ? 3 : r.score >= nd * 0.6 ? 1 : 0; const cc = buildCourse(lay); nxt = cc.lessons[ctx.ls.n]; if (stn) Store.lessonResult(lay, ctx.ls, { stars: stn, wpm: r.wpm, acc: r.acc, errors: r.miss, sec: r.sec }); }
        const aw = PG.award({ mode: 'oyin', sec: r.sec, typed: r.typed, wpm: r.wpm, acc: r.acc, stars: 0, score: r.score });
        Store.addHistory({ layout: lay, mode: 'oyin', title: gt, wpm: r.wpm, acc: r.acc, err: r.miss, sec: r.sec }); Store.save();
        const rec = r.score > prev && r.score > 0;
        const o = document.createElement('div'); o.className = 'rover';
        o.innerHTML = `${mascot(r.score >= 10 ? 'happy' : 'sad', 100, 'float')}<h2>${rec ? t('g_new_hi') : t('g_over')}</h2><div class="res"><div><b>${r.score}</b><span>${t('g_score')}</span></div><div><b>${fmt(r.wpm)}</b><span>${t('wpm')}</span></div><div><b>${fmt(r.acc)}%</b><span>${t('acc')}</span></div></div>${rewardHTML(aw)}
          ${ctx ? `<div class="stars big">${stars(stn)}</div><p class="muted">Maqsad: ${ctx.ls.need} ball</p>` : ''}<div class="acts"><button class="btn pri" id="rag">${t('g_again')}</button>${nxt && stn ? `<a class="btn pri" href="#/dars/${lay}/${nxt.id}">${t('next')}</a>` : ''}<a class="btn" href="#/">${t('back')}</a></div>`;
        $('#rw').appendChild(o); animateCard(o, rec ? 1.2 : 0); $('#rag').onclick = go;
      } });
  };
  $('#rgo').onclick = go;
}

/* ---------- erkin matn ---------- */
let freeDraft = '';
function free() {
  const lay = S().layout;
  app.innerHTML = `<section class="panel"><h1>${t('free_t')}</h1><p>${t('free_s')}</p>
    <textarea id="ft" placeholder="${t('free_ph')}" rows="7">${esc(freeDraft)}</textarea>
    <label class="chk"><input type="checkbox" id="cv" checked> ${t('convert')}</label>
    <div class="fld"><div class="chips">${Object.values(LAYOUTS).map(L => `<button class="chip ${L.id === lay ? 'on' : ''}" data-l="${L.id}">${L.name}</button>`).join('')}</div></div>
    <p class="warn" id="fw" hidden></p><button class="btn pri" id="go">${t('start')}</button></section>`;
  app.querySelectorAll('[data-l]').forEach(b => b.onclick = () => { freeDraft = $('#ft').value; Store.setting('layout', b.dataset.l); free(); });
  $('#go').onclick = () => {
    freeDraft = $('#ft').value; const L = LAYOUTS[lay];
    let tx = $('#cv').checked ? convert(freeDraft, L.script) : freeDraft;
    const clean = sanitize(L, tx); const skipped = [...tx.replace(/\s+/g, ' ').trim()].length - [...clean].length;
    const fw = $('#fw');
    if (clean.split(' ').length < 3) { fw.hidden = false; fw.textContent = t('free_min'); return; }
    if (skipped > 0) { fw.hidden = false; fw.textContent = t('free_skip', { n: skipped }); }
    runFree(lay, clean, 0, 'erkin', t('free_t'), '#/erkin');
  };
}

/* ---------- natijalar ---------- */
let statTab = 'all';
function stats() {
  const lay = S().layout;
  const badgesHTML = `<h4>${t('badges')}</h4><div class="badges">${PG.BADGES.map(b => `<div class="bdg ${PG.state().badges[b.id] ? '' : 'off'}"><i>${b.ic}</i><div><b>${t('b_' + b.id)}</b><span>${t('b_' + b.id + '_d')}</span></div></div>`).join('')}</div>`;
  app.innerHTML = `<section class="panel wide"><div class="phead"><h1>${t('stats_t')}</h1>
    <div class="chips">${Object.values(LAYOUTS).map(L => `<button class="chip ${L.id === lay ? 'on' : ''}" data-l="${L.id}">${L.name}</button>`).join('')}</div></div>
    <div class="tabs" role="tablist">${[['all', 'st_all'], ['keys', 'st_keys'], ['hist', 'st_hist']].map(([k, n]) => `<button role="tab" aria-selected="${statTab === k}" class="${statTab === k ? 'on' : ''}" data-tab="${k}">${t(n)}</button>`).join('')}</div>
    ${statsHTML(lay, { stars, badgesHTML, tab: statTab })}</section>`;
  app.querySelectorAll('[data-l]').forEach(b => b.onclick = () => { Store.setting('layout', b.dataset.l); stats(); });
  app.querySelectorAll('[data-tab]').forEach(b => b.onclick = () => { statTab = b.dataset.tab; stats(); });
  wireStats(app, lay, at => {
    const a = (Store.data.attempts || []).find(x => x.ref === at); if (!a) return;
    const o = document.createElement('div'); o.className = 'modal in'; o.innerHTML = `<div class="card-res"><h3>${esc(a.title)}</h3>${playbackHTML(a)}</div>`; document.body.appendChild(o);
    const stop = runPlayback(o, a); o.querySelector('#pbx').onclick = () => { stop(); o.remove(); };
  }, at => { const c = (Store.data.certs || []).find(x => x.at === at); if (c) certDialog(c, false); });
}

/* ---------- sertifikat oynasi ---------- */
function certDialog(c, fresh) {
  const o = document.createElement('div'); o.className = 'modal in';
  const render = () => { o.innerHTML = `<div class="card-res certc"><div class="certv">${certSVG(c)}</div>
    <div class="fld"><label>Ismingiz (sertifikatda ko'rinadi)</label><input id="cn" value="${esc(c.name || S().name || '')}" maxlength="40" placeholder="Ism Familiya"></div>
    <div class="acts"><button class="btn pri" id="cd">PNG yuklab olish</button><button class="btn" id="cp">Chop etish</button><button class="btn" id="cx">Yopish</button></div></div>`;
    o.querySelector('#cn').oninput = e => { c.name = e.target.value; Store.setting('name', c.name); o.querySelector('.certv').innerHTML = certSVG(c); };
    o.querySelector('#cd').onclick = () => { saveCert(); downloadCert(c); };
    o.querySelector('#cp').onclick = () => { saveCert(); const w = window.open('', '_blank'); if (w) { w.document.write(`<title>Sertifikat</title><body style="margin:0">${certSVG(c).replace('width="1000" height="700"', 'style="width:100%"')}</body>`); w.document.close(); setTimeout(() => w.print(), 400); } };
    o.querySelector('#cx').onclick = () => { saveCert(); o.remove(); };
  };
  const saveCert = () => { const L = Store.data.certs = Store.data.certs || []; if (!L.find(x => x.at === c.at)) L.push(c); Store.save(); };
  document.body.appendChild(o); render();
}

/* ---------- joylashtirish testi ---------- */
function placement() {
  const lay = S().layout, c = buildCourse(lay);
  app.innerHTML = `<section class="panel"><h1>Joylashtirish testi</h1><p>Qayerdan boshlashni aniqlash uchun 3 ta qisqa mashq. Ko'nikmangizga mos darslar ochiladi (ular uchun yulduz berilmaydi).</p>
    <div class="chips">${Object.values(LAYOUTS).map(L => `<button class="chip ${L.id === lay ? 'on' : ''}" data-l="${L.id}">${L.name}</button>`).join('')}</div>
    <div class="acts"><button class="btn pri" id="go">Boshlash</button><a class="btn" href="#/">← Orqaga</a></div></section>`;
  app.querySelectorAll('[data-l]').forEach(b => b.onclick = () => { Store.setting('layout', b.dataset.l); placement(); });
  const homeCh = c.byId.h1c ? '' : '';
  const steps = [
    { title: '1/3 · Bosh qator', text: c.byId.hr1.text.slice(0, 120) },
    { title: '2/3 · Oddiy so\'zlar', text: c.byId.w2.text.slice(0, 150) },
    { title: '3/3 · Gaplar va katta harflar', text: c.byId.m21 ? c.byId.m21.text.slice(0, 170) : c.byId.w4.text.slice(0, 170) }
  ];
  const res = [];
  const stepRun = i => runFree(lay, steps[i].text, 0, 'joy', 'Joylashtirish · ' + steps[i].title, '#/joylashtirish', { onDone: (st, sess, modal) => {
    res.push(st);
    if (i < 2) { const m = modal(`<h2>${steps[i].title} tugadi</h2><div class="res">${metric(st.wpm, 'Tezlik', 1)}${metric(st.acc, 'Aniqlik', 1, '%')}</div><div class="acts"><button class="btn pri" id="m-rt">Keyingisi</button></div>`); $('#m-rt').onclick = () => { m.remove(); stepRun(i + 1); }; $('.modal .pri').focus(); return; }
    const w = res.reduce((a, x) => a + x.wpm, 0) / 3, a = res.reduce((x, y) => x + y.acc, 0) / 3;
    const at = (id) => c.byId[id] ? c.byId[id].n - 1 : 0;
    let idx = a < 85 ? -1 : w < 10 ? at('hr2') : w < 18 ? at('tr2') : w < 25 ? at('pr2') : w < 32 ? at('w5') : w < 40 ? at('s5') : w < 50 ? at('m1' + 1) + 4 : c.lessons.length - 12;
    idx = Math.max(-1, Math.min(idx, c.lessons.length - 9));
    Store.place(lay, idx);
    const m = modal(`<div class="rh">${mascot('happy', 96, 'float')}<div><h2>Natija</h2><p class="verdict ok">${idx < 0 ? 'Boshidan boshlaymiz' : `${idx + 1}-darsgacha ochildi`}</p></div></div><div class="res">${metric(w, 'Tezlik', 1)}${metric(a, 'Aniqlik', 1, '%')}</div><p class="muted">Ochilgan darslar uchun yulduz berilmaydi. Istasangiz ularni o'zingiz ham o'ynashingiz mumkin.</p><div class="acts"><a class="btn pri" href="#/">Darslarga o'tish</a></div>`);
    $('.modal .pri').classList.add('pri');
  } });
  $('#go').onclick = () => stepRun(0);
}

/* ---------- qulaylik sahifasi ---------- */
function accessibility() {
  app.innerHTML = `<section class="panel"><h1>Qulaylik</h1><p class="muted">Rejimlar sozlamalarni o'zingizga moslab qo'yadi (WCAG ko'rsatmalariga amal qilingan). Istalgan vaqt o'chirish mumkin.</p>${a11yHTML(S())}</section>`;
  app.querySelectorAll('[data-a11]').forEach(b => b.onclick = () => { applyA11y(b.dataset.a11); applySettings(); accessibility(); });
}

/* ---------- sozlamalar ---------- */
let installBtn = null;
window.addEventListener('beforeinstallprompt', e => { e.preventDefault(); installBtn = e; });
function settings() {
  const s = S();
  const sw = (k, lab) => `<label class="sw"><input type="checkbox" data-s="${k}" ${s[k] ? 'checked' : ''}><i></i><span>${lab}</span></label>`;
  const sel = (k, opts) => `<select data-s="${k}">${opts.map(([v, l]) => `<option value="${v}" ${String(s[k]) === String(v) ? 'selected' : ''}>${l}</option>`).join('')}</select>`;
  app.innerHTML = `<section class="panel set"><h1>${t('set_t')}</h1>
    <div class="scard"><h3>${t('g_lang')}</h3>
      <div class="row"><label>${t('s_lang')}</label>${sel('lang', LANGS.map(([v, l]) => [v, l]))}</div>
      <div class="row"><label>${t('s_script')}</label>${sel('layout', Object.values(LAYOUTS).map(L => [L.id, L.name]))}</div>
      <div class="row"><label>${t('s_input')}</label>${sel('input', [['physical', t('in_phys')], ['char', t('in_char')]])}</div>
      <p class="muted">${t('input_note')}</p></div>
    <div class="scard"><h3>${t('look_t')}</h3>
      <div class="row"><label>${t('s_theme')}</label><div class="thseg">${[['dark', t('dark'), ICON_MOON], ['light', t('light'), ICON_SUN], ['auto', t('auto'), '<svg viewBox="0 0 24 24"><rect x="3" y="4.500" width="18" height="12" rx="2.500"/><path d="M8.500 20h7"/></svg>']].map(([v, l, ic]) => `<button data-th="${v}" class="${S().theme === v ? 'on' : ''}">${ic}<span>${l}</span></button>`).join('')}</div></div>
      ${lookHTML()}
      <div class="row col"><label>Klaviatura uslubi</label><div class="ksl">${KSTYLES.map(([k, n]) => `<button class="ks ${S().kstyle === k ? 'on' : ''}" data-ks="${k}" data-kstyle="${k}"><span class="kb mini"><i></i><i></i><i></i><i></i></span><b>${n}</b></button>`).join('')}</div></div>
      <div class="row"><label>${t('s_size')}</label>${sel('size', [['s', 'Kichik'], ['m', 'Oddiy'], ['l', 'Katta'], ['xl', 'Juda katta'], ['xxl', 'Eng katta']])}</div></div>
    <div class="scard"><h3>${t('g_prac')}</h3>
      ${sw('block', "Xatoda to'xtash")}
      <div class="row"><label>${t('goal_set')}</label>${sel('goal', [[3, 3], [5, 5], [10, 10], [15, 15], [20, 20]])}</div>
      ${sw('keyboard', t('s_kb'))}${sw('hands', t('s_hands'))}
      <div class="row"><label>Qo'l yo'riqnomasi</label>${sel('hmode', [['both', "Ikki qo'l"], ['left', "Chap qo'l"], ['right', "O'ng qo'l"]])}</div></div>
    <div class="scard"><h3>${t('g_sound')}</h3>
      ${sw('sound', t('s_sound'))}${sw('voice', "Ovozli yo'l-yo'riq (ko'rsatma va natijalar o'qiladi)")}</div>
    <div class="scard"><h3>${t('s_data')}</h3>
      <div class="row"><label>Ismingiz (sertifikat uchun)</label><input id="nm" value="${esc(S().name || '')}" maxlength="40" placeholder="Ism Familiya"></div>
      <div class="acs"><div><b>Hisob va bulutda saqlash</b><span>Natijalarni boshqa qurilmada davom ettirish, reytingda qatnashish.</span></div><a class="btn pri" href="#/hisob">Hisobim</a></div>
      <p class="muted">Natijalar faqat shu brauzerda saqlanadi. Brauzer tozalansa yoki boshqa qurilmaga o'tsangiz, ularni yo'qotmaslik uchun vaqti-vaqti bilan faylga saqlab qo'ying.</p>
      <div class="acts"><button class="btn" id="exf">Faylga saqlash</button><button class="btn" id="imf">Fayldan tiklash</button>${installBtn ? `<button class="btn" id="inst">${t('install')}</button>` : ''}<button class="btn danger" id="rs">${t('s_reset')}</button><input type="file" id="imfile" accept="application/json,.json" hidden></div></div>
    <div class="scard"><h3>${t('g_more')}</h3>
      ${sw('open', "Barcha darslar ochiq: istalgan darsdan boshlash mumkin")}
      ${sw('unlock', t('s_unlock'))}
      <div class="acts"><a class="btn" href="#/qulaylik">Qulaylik rejimlari</a><a class="btn" href="#/joylashtirish">Joylashtirish testi</a></div></div></section>`;
  app.querySelectorAll('[data-s]').forEach(el => el.onchange = () => {
    const k = el.dataset.s; Store.setting(k, el.type === 'checkbox' ? el.checked : k === 'goal' ? +el.value : el.value); applySettings(); settings();
  });
  lookWire();
  app.querySelectorAll('[data-ks]').forEach(b => b.onclick = () => { Store.setting('kstyle', b.dataset.ks); applySettings(); settings(); });
  if ($('#nm')) $('#nm').onchange = e => Store.setting('name', e.target.value.trim());
  if ($('#inst')) $('#inst').onclick = () => { installBtn.prompt(); installBtn = null; settings(); };
  $('#exf').onclick = () => { const a = document.createElement('a'), d = new Date().toISOString().slice(0, 10); a.href = URL.createObjectURL(new Blob([Store.exportJSON()], { type: 'application/json' })); a.download = `tez-yozish-${d}.json`; document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 4000); };
  $('#imf').onclick = () => $('#imfile').click();
  $('#imfile').onchange = e => { const f = e.target.files[0]; if (!f) return; const r = new FileReader(); r.onload = () => { try { if (!confirm("Joriy natijalar shu fayldagilar bilan almashtiriladi. Davom etasizmi?")) return; Store.importJSON(String(r.result)); applySettings(); settings(); } catch (err) { alert("Fayl formati noto'g'ri"); } }; r.readAsText(f); };
  $('#rs').onclick = () => { if (confirm(t('reset_q'))) { Store.reset(); applySettings(); settings(); } };
}

/* ---------- ko'rinish (rang, fon) ---------- */
function lookHTML() {
  const lv = PG.state().level, lk = x => x.lv > lv && !S().unlock, nm = x => x.n[lang()] || x.n.uz;
  const acc = ACCENTS.map(x => `<button class="acp ${S().accent === x.id ? 'on' : ''} ${lk(x) ? 'lk' : ''}" style="--p:linear-gradient(135deg,${x.a},${x.b})" data-ac="${x.id}" title="${nm(x)}">${lk(x) ? `<small>${t('lv_lock', { n: x.lv })}</small>` : ''}</button>`).join('');
  const scn = SCENES.map(x => `<button class="scn ${x.id === 'aurora' ? 'al' : ''} ${S().scene === x.id ? 'on' : ''} ${lk(x) ? 'lk' : ''}" data-sc="${x.id}">${sceneSVG(x.id)}<b>${nm(x)}</b>${lk(x) ? `<small>${t('lv_lock', { n: x.lv })}</small>` : ''}</button>`).join('');
  const cur = S().look || 'klassik', th = document.documentElement.dataset.theme === 'light' ? 'l' : 'd';
  const card = x => { const r = x.auto ? resolveLook(x.id) : x, pal = r.d ? r[th] : null;
    return `<button class="lkc ${cur === x.id ? 'on' : ''}" data-look="${x.id}" style="${pal ? lookVars(pal) : ''}"><span class="lkp">${r.scene ? sceneSVG(r.scene, 'k' + x.id) : '<i class="lkk"></i>'}<i class="lkd"><u></u><u></u></i></span><b>${x.n}</b><small>${x.auto ? x.sub + ' (' + r.n + ')' : x.sub}</small></button>`; };
  const looks = LOOK_CATS.map(([c, n]) => `<p class="muted">${n}</p><div class="lks">${LOOKS.filter(x => x.cat === c).map(card).join('')}</div>`).join('');
  const own = cur === 'klassik' ? `<p class="muted">${t('s_accent')}</p><div class="sw-row">${acc}</div><p class="muted">${t('s_scene')}</p><div class="scs">${scn}</div>` : `<p class="muted">Rang va fon shu ko'rinishga biriktirilgan. Ularni alohida tanlash uchun "Klassik"ka qayting.</p>`;
  return `${looks}${own}
    <label class="sw"><input type="checkbox" data-s="motion" ${S().motion !== false ? 'checked' : ''}><i></i><span>${t('s_motion')}</span></label>`;
}
function lookWire() {
  const lv = PG.state().level;
  app.querySelectorAll('[data-look]').forEach(b => b.onclick = () => { Store.setting('look', b.dataset.look); applySettings(); settings(); });
  app.querySelectorAll('[data-th]').forEach(b => b.onclick = () => { Store.setting('theme', b.dataset.th); applySettings(); settings(); });
  app.querySelectorAll('[data-ac]').forEach(b => b.onclick = () => { const x = ACCENTS.find(a => a.id === b.dataset.ac); if (x.lv > lv && !S().unlock) return; Store.setting('accent', x.id); applySettings(); settings(); });
  app.querySelectorAll('[data-sc]').forEach(b => b.onclick = () => { const x = SCENES.find(a => a.id === b.dataset.sc); if (x.lv > lv && !S().unlock) return; Store.setting('scene', x.id); applySettings(); settings(); });
}

/* ---------- birinchi kirish ---------- */
function onboard() {
  if (S().ob) return;
  if (Store.data.history.length || Object.keys(Store.data.progress).length) { Store.setting('ob', true); return; }
  const o = document.createElement('div'); o.className = 'ob';
  let lg = detectLang(S().lang), ly = S().layout;
  const draw = () => {
    setLang(lg); document.documentElement.lang = lg;
    o.innerHTML = `<div class="obc">${mascot('happy', 110, 'float')}<h2>${t('ob_t')}</h2><p>${t('ob_s')}</p>
      <h4>${t('ob_lang')}</h4><div class="chips">${LANGS.map(([v, l]) => `<button class="chip ${lg === v ? 'on' : ''}" data-g="${v}">${l}</button>`).join('')}</div>
      <h4>${t('ob_script')}</h4><div class="segs">${Object.values(LAYOUTS).map(X => `<button class="seg ${X.id === ly ? 'on' : ''}" data-y="${X.id}"><b>${X.name}</b><span>${X.sub}</span></button>`).join('')}</div>
      <button class="btn pri big" id="obg">${t('ob_go')}</button></div>`;
    o.querySelectorAll('[data-g]').forEach(b => b.onclick = () => { lg = b.dataset.g; draw(); });
    o.querySelectorAll('[data-y]').forEach(b => b.onclick = () => { ly = b.dataset.y; draw(); });
    $('#obg', o).onclick = () => { Store.setting('lang', lg); Store.setting('layout', ly); Store.setting('ob', true); o.remove(); applySettings(); route(); };
  };
  draw(); document.body.appendChild(o);
}

/* ---------- darajalar ---------- */
function levels() {
  const g = PG.state(), [xa, xb] = PG.levelSpan(g.level), nr = nextReward(g.level), nm = x => x.n[lang()] || x.n.uz;
  const chip = r => r.kind === 'accent'
    ? `<span class="rw"><i class="rsw" style="--p:linear-gradient(135deg,${ACCENTS.find(a => a.id === r.id).a},${ACCENTS.find(a => a.id === r.id).b})"></i>${nm(r)}</span>`
    : `<span class="rw"><i class="rth">${sceneSVG(r.id)}</i>${nm(r)}</span>`;
  const rows = Array.from({ length: 20 }, (_, i) => i + 1).map(lv => {
    const rw = rewardsAt(lv), st = lv < g.level ? 'done' : lv === g.level ? 'cur' : 'lock';
    return `<div class="lr ${st}"><b>${medal(lv, st)}</b><div><strong>${t(PG.rankKey(lv))}</strong><span>${PG.levelSpan(lv)[0]} XP</span></div><div class="rws">${rw.map(chip).join('') || '<em></em>'}</div><u>${st === 'done' ? '✓' : st === 'cur' ? t('lv_you') : ''}</u></div>`;
  }).join('');
  app.innerHTML = `<section class="panel wide"><h1>${t('lv_page')}</h1>
    <div class="lvhero">${mascot('happy', 110, 'float')}<div><div class="lv big">${g.level}</div><h2>${t(PG.rankKey(g.level))}</h2>
      <i class="xb wide"><u style="width:${Math.round((g.xp - xa) / (xb - xa) * 100)}%"></u></i><span class="muted">${g.xp} / ${xb} XP · ${t('lv_xp', { n: xb - g.xp })}</span>
      <p>${nr ? `<b>${t('lv_next')}:</b> ${t('lv_lock', { n: nr.lv })} ${chip(nr)}` : t('lv_all')}</p></div></div>
    <div class="lrows">${rows}</div></section>`;
}

/* ---------- hisob (Firebase) ---------- */
function accountPage() {
  app.innerHTML = `<section class="panel hb"><h1>Hisob</h1><div id="acp"></div></section>`;
  const box = $('#acp');
  if (!Cloud.enabled) { box.innerHTML = `<p class="muted">${t('acc_off')}</p>`; return; }
  let flash = '';
  const draw = ({ user, status }) => {
    if (!document.body.contains(box)) return;
    if (user) {
      const d = Store.data, g = PG.state(), done = Object.values(d.progress).reduce((a, o) => a + Object.values(o).filter(x => x && x.stars > 0).length, 0);
      const nm = (S().name || '').trim() || user.displayName || '', st = { sync: ['sync', 'Sinxronlanmoqda...'], ok: ['ok', 'Bulutga saqlangan'], err: ['err', "Bulutga ulanishda xato. Internetni tekshiring."], idle: ['idle', "Sinxronizatsiya to'xtatilgan"] }[status] || ['idle', ''];
      box.innerHTML = `<div class="hb-me"><div class="hb-av">${user.photoURL ? `<img src="${esc(user.photoURL)}" alt="" referrerpolicy="no-referrer">` : `<i>${esc((nm || user.email || '?').charAt(0).toUpperCase())}</i>`}</div>
          <div class="hb-id"><h2>${esc(nm || 'Foydalanuvchi')}</h2><span>${esc(user.email || '')}</span><em class="hb-st ${st[0]}">${st[1]}</em></div>
          <button class="btn" id="a-out">Chiqish</button></div>
        <div class="hb-stats"><div><b>${g.level}</b><span>daraja</span></div><div><b>${g.xp}</b><span>XP</span></div><div><b>${g.streak}</b><span>kun ketma-ket</span></div><div><b>${done}</b><span>tugatilgan dars</span></div></div>
        <div class="scard"><h3>Ismingiz</h3><p class="muted">Sertifikatda to'liq yoziladi. Reytingda hammaga faqat ism va familiyaning bosh harfi ko'rinadi, masalan: Aziz K.</p>
          <div class="row"><input id="a-nm" value="${esc(S().name || nm)}" maxlength="24" placeholder="Ism Familiya"><button class="btn pri" id="a-sv">Saqlash</button></div></div>
        <div class="scard"><h3>Bulutda nimalar saqlanadi</h3>
          <p class="muted">Faqat mashq natijalaringiz: darslardagi yulduzlar, tezlik, aniqlik, XP, daraja va sozlamalaringiz. Reytingga ism, XP, daraja va seriya chiqadi. Parolingiz bizda saqlanmaydi, kirish Google orqali o'tadi. Reytingdan boshqa ma'lumot boshqalarga ko'rinmaydi.</p>
          <div class="acts"><a class="btn" href="#/reyting">Reytingni ko'rish</a><button class="btn" id="a-dl">Nusxasini yuklab olish</button></div></div>
        <div class="scard dz"><h3>Ma'lumotni o'chirish</h3>
          <p class="muted">Bulutdagi nusxani o'chirsangiz, natijalaringiz shu qurilmada qoladi, lekin boshqa qurilmaga o'tmaydi va reytingdan chiqasiz. Hisobni o'chirsangiz, hisob va saytdagi barcha darslar bo'yicha bulutdagi natijalar butunlay yo'qoladi.</p>
          <div class="acts"><button class="btn danger" id="a-dc">Bulutdagi nusxani o'chirish</button><button class="btn danger" id="a-da">Hisobni butunlay o'chirish</button></div></div>
        <p class="muted" id="a-msg">${flash}</p>`;
      const msg = x => { flash = x; $('#a-msg').textContent = x; };
      const run = f => async () => { try { msg(''); await f(); } catch (e) { msg(t('acc_err')); } };
      $('#a-out').onclick = run(async () => { await Cloud.signOut(); flash = 'Hisobdan chiqdingiz. Natijalaringiz shu qurilmada qoldi.'; });
      $('#a-sv').onclick = run(async () => { const v = $('#a-nm').value.trim(); Store.setting('name', v); await Cloud.syncNow(); hud(); msg('Ism saqlandi.'); });
      $('#a-dl').onclick = () => { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([Store.exportJSON()], { type: 'application/json' })); a.download = 'tez-yozish-natijalar.json'; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 4000); };
      $('#a-dc').onclick = run(async () => { if (!confirm("Bulutdagi nusxa va reyting yozuvi o'chiriladi. Natijalar shu qurilmada qoladi. Davom etamizmi?")) return; await Cloud.deleteCloud(); msg("Bulutdagi nusxa o'chirildi. Sinxronizatsiya to'xtatildi; qayta yoqish uchun chiqib, yana kiring."); });
      $('#a-da').onclick = run(async () => { if (!confirm("Hisob va barcha darslar bo'yicha bulutdagi natijalar BUTUNLAY o'chiriladi. Buni qaytarib bo'lmaydi. Davom etamizmi?")) return; await Cloud.deleteAccount(); flash = "Hisob o'chirildi. Natijalaringiz shu qurilmada qoldi."; });
    } else {
      box.innerHTML = `<div class="hb-hero"><div class="hb-why"><h2>Natijalaringiz yo'qolmasin</h2>
          <p>Kirmasangiz ham mashq qilishingiz mumkin: natijalar shu brauzerda saqlanadi. Kirsangiz yana bir qancha qulaylik paydo bo'ladi:</p>
          <ul class="hb-b"><li><b>Progress yo'qolmaydi.</b><span>Brauzer tozalansa yoki telefon almashsangiz ham qoladi.</span></li>
            <li><b>Istalgan qurilmada davom eting.</b><span>Kompyuterda to'xtagan darsingizdan telefonda boshlaysiz.</span></li>
            <li><b>Reytingda qatnashing.</b><span>Ismingiz va XP ballaringiz eng yaxshilar ro'yxatida chiqadi.</span></li>
            <li><b>Ma'lumot sizniki.</b><span>Faqat mashq natijalari saqlanadi. Istagan vaqtda yuklab olasiz yoki o'chirasiz.</span></li></ul></div>
        <div class="hb-form"><h3>Kirish</h3><button class="btn pri big" id="gg"><svg viewBox="0 0 24 24" width="18" height="18"><path fill="#fff" d="M21.600 12.200c0-.7-.1-1.400-.2-2H12v3.800h5.400a4.600 4.600 0 0 1-2 3v2.500h3.200c1.900-1.700 3-4.300 3-7.300z" opacity=".9"/><path fill="#fff" d="M12 22c2.700 0 5-.9 6.600-2.500l-3.200-2.500c-.9.600-2 1-3.400 1-2.600 0-4.800-1.800-5.600-4.100H3.100v2.600A10 10 0 0 0 12 22z" opacity=".8"/><path fill="#fff" d="M6.400 14c-.2-.6-.3-1.300-.3-2s.1-1.400.3-2V7.400H3.100a10 10 0 0 0 0 9.200z" opacity=".7"/><path fill="#fff" d="M12 5.900c1.500 0 2.800.5 3.800 1.500l2.900-2.900A10 10 0 0 0 3.100 7.400L6.400 10c.8-2.300 3-4.100 5.600-4.100z" opacity=".95"/></svg><span>Google bilan kirish</span></button>
          <p class="muted hb-or">yoki email bilan</p>
          <div class="row"><input id="em" type="email" autocomplete="email" placeholder="${t('acc_email')}"></div>
          <div class="row"><input id="pw" type="password" autocomplete="current-password" placeholder="${t('acc_pass')}"></div>
          <div class="acts"><button class="btn pri" id="li">${t('acc_login')}</button><button class="btn" id="su">${t('acc_new')}</button><button class="btn" id="fp">${t('acc_reset')}</button></div><p class="muted" id="am">${esc(flash)}</p></div></div>`;
      const msg = x => { $('#am').textContent = x; };
      const run = f => async () => { try { msg(''); await f(); } catch (e) { msg(e && e.code === 'auth/popup-closed-by-user' ? '' : t('acc_err')); } };
      $('#gg').onclick = run(() => Cloud.signInGoogle());
      $('#li').onclick = run(() => Cloud.signInEmail($('#em').value.trim(), $('#pw').value, false));
      $('#su').onclick = run(() => Cloud.signInEmail($('#em').value.trim(), $('#pw').value, true));
      $('#fp').onclick = run(async () => { await Cloud.reset($('#em').value.trim()); msg(t('acc_sent')); });
    }
  };
  const off = Cloud.onAuth(draw); cleanup = off;
  Cloud.init(); draw(Cloud.current());
}

/* ---------- reyting ---------- */
async function rank() {
  app.innerHTML = `<section class="panel"><h1>${t('rk_t')}</h1><p class="muted">${t('rk_d')}</p><div id="rk"></div></section>`;
  const box = $('#rk');
  if (!Cloud.enabled) { box.innerHTML = `<div class="emp">${art('podium')}<p class="muted">${t('acc_off')}</p></div>`; return; }
  await Cloud.init();
  const me = Cloud.current().user;
  if (!me) box.innerHTML = `<div class="emp">${art('cloud')}</div><p class="muted">${t('rk_login')}</p><a class="btn pri" href="#/sozlama">${t('rk_go')}</a>`;
  try {
    const rows = await Cloud.top();
    if (!rows.length) { if (me) box.innerHTML = `<p class="muted">${t('rk_empty')}</p>`; return; }
    const list = rows.map((r, i) => `<div class="rk ${me && r.id === me.uid ? 'me' : ''}"><b>${i + 1}</b><span>${String(r.name || '').replace(/</g, '')}${me && r.id === me.uid ? ` · ${t('rk_you')}` : ''}</span><em>${t('lvl_n').replace('{n}', r.level || 1)}</em><strong>${r.xp} XP</strong></div>`).join('');
    box.insertAdjacentHTML('beforeend', `<div class="rklist">${list}</div>`);
  } catch (e) { box.insertAdjacentHTML('beforeend', `<p class="muted">${t('acc_bad')}</p>`); }
}

/* ---------- yo'naltirgich ---------- */
function route() {
  leave();
  const [, p, a, b] = location.hash.split('/');
  document.querySelectorAll('#nav a,#bnav a').forEach(x => x.classList.toggle('on', x.getAttribute('href') === '#/' + (p || '')));
  { const mb = $('#bn-more'); if (mb) mb.classList.toggle('on', ['erkin', 'ielts', 'reyting', 'daraja', 'qulaylik', 'sozlama', 'hisob'].includes(p)); const sh = $('.sheet'); if (sh) sh.remove(); }
  window.scrollTo(0, 0);
  if (p === 'dars' && LAYOUTS[a]) { if (S().layout !== a) Store.setting('layout', a); lesson(a, b); }
  else if (p === 'sinov') test(); else if (p === 'oyin') rain(); else if (p === 'daraja') levels(); else if (p === 'joylashtirish') placement(); else if (p === 'qulaylik') accessibility(); else if (p === 'reyting') rank(); else if (p === 'erkin') free(); else if (p === 'ielts') ielts(app); else if (p === 'natija') stats(); else if (p === 'sozlama') settings(); else if (p === 'hisob') accountPage();
  else home();
}
applySettings();
Cloud.init();
Cloud.onAuth(() => hud());
window.addEventListener('hashchange', route);
{ const fb = document.createElement('button'); fb.id = 'fbtn'; fb.title = 'Fikr-mulohaza'; fb.innerHTML = '<svg viewBox="0 0 24 24"><path d="M4 5h16v11H9l-5 4z"/></svg>'; document.body.appendChild(fb);
  fb.onclick = () => { const o = document.createElement('div'); o.className = 'modal in'; o.innerHTML = `<div class="card-res">${feedbackHTML()}</div>`; document.body.appendChild(o); wireFeedback(o).onclick = () => o.remove(); o.onclick = e => { if (e.target === o) o.remove(); }; }; }
route();
onboard();
