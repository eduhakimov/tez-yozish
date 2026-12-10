import { LAYOUTS, FINGER_NAME, ROW_NAME, fingerOf } from './layouts.js';
import { buildCourse, testText, sanitize } from './curriculum.js';
import { analyze, starsFor } from './engine.js';
import { Store } from './store.js';
import { t, setLang, detectLang, LANGS } from './i18n.js';
import { renderKeyboard, renderHands } from './kbd.js';
import { TypingRun } from './run.js';
import { convert, MAQOLLAR } from './words.js';
import './strings.js';
import * as PG from './progress.js';
import { mascot, ring, curve, timeline, countUp, confetti, flame } from './fx.js';
import { startRain } from './rain.js';
import * as Cloud from './cloud.js';
import { ACCENTS, SCENES, REWARDS, rewardsAt, nextReward, injectAccents, sceneSVG, applyScene } from './scenes.js';

const $ = (s, r = document) => r.querySelector(s);
const app = $('#app');
const S = () => Store.data.settings;
let run = null, cleanup = null;

/* ---------- umumiy ---------- */
function applySettings() {
  setLang(detectLang(S().lang));
  const th = S().theme === 'auto' ? (matchMedia('(prefers-color-scheme:light)').matches ? 'light' : 'dark') : S().theme, lvNow = PG.state().level;
  document.documentElement.dataset.theme = th;
  injectAccents();
  const ac = ACCENTS.find(x => x.id === S().accent && (x.lv <= lvNow || S().unlock)) || ACCENTS[0], sc = SCENES.find(x => x.id === S().scene && (x.lv <= lvNow || S().unlock)) || SCENES[0];
  document.documentElement.dataset.accent = ac.id; document.documentElement.dataset.motion = S().motion === false ? 'off' : 'on'; applyScene(sc.id);
  document.documentElement.dataset.size = S().size;
  $('#nav').innerHTML = [['#/', 'nav_lessons'], ['#/sinov', 'nav_test'], ['#/oyin', 'nav_game'], ['#/reyting', 'nav_rank'], ['#/erkin', 'nav_free'], ['#/natija', 'nav_stats'], ['#/sozlama', 'nav_set']]
    .map(([h, k]) => `<a href="${h}" data-k="${k}">${t(k)}</a>`).join('');
  $('#brand').textContent = t('brand');
  $('#site').innerHTML = `<svg viewBox="0 0 24 24"><path d="M15 5l-7 7 7 7"/></svg><span>${t('main_site')}</span>`; $('#site').title = t('main_site');
  hud();
}
function hud() {
  const g = PG.state(), [a, b] = PG.levelSpan(g.level);
  $('#hud').innerHTML = `<a class="hs ${g.streak ? 'on' : ''}" href="#/natija" title="${t('streak')}">${flame()}<b>${g.streak}</b></a>
    <a class="hl" href="#/daraja" title="${t(PG.rankKey(g.level))}"><b>${g.level}</b><i><u style="width:${Math.round((g.xp - a) / (b - a) * 100)}%"></u></i></a>`;
}
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const star = on => `<svg class="st ${on ? 'on' : ''}" viewBox="0 0 24 24"><path d="M12 2.5l2.9 6.1 6.6.8-4.9 4.6 1.3 6.6L12 17.3 6.1 20.6l1.3-6.6L2.5 9.4l6.6-.8z"/></svg>`;
const stars = n => Array.from({ length: 5 }, (_, i) => star(i < n)).join('');
const fmt = n => (Math.round(n * 10) / 10).toFixed(n >= 100 ? 0 : 1).replace('.0', '');
const mmss = s => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;

function leave() { if (run) { run.destroy(); run = null; } if (cleanup) { cleanup(); cleanup = null; } }

function isUnlocked(course, i) {
  if (S().unlock || i === 0) return true;
  const p = Store.progressOf(course.layoutId);
  return (p[course.lessons[i - 1].id] || {}).stars >= 1;
}
function courseState(layoutId) {
  const c = buildCourse(layoutId), p = Store.progressOf(layoutId);
  const done = c.lessons.filter(l => (p[l.id] || {}).stars >= 1).length;
  const st = c.lessons.reduce((a, l) => a + ((p[l.id] || {}).stars || 0), 0);
  const nextIdx = c.lessons.findIndex(l => !((p[l.id] || {}).stars >= 1));
  return { c, p, done, st, nextIdx };
}

/* ---------- bosh sahifa ---------- */
const PAL = ['#8b7cff', '#22d3ee', '#34d399', '#fbbf24', '#fb923c', '#fb7185', '#f472b6', '#60a5fa', '#a3e635'];
const CHECK = '<svg viewBox="0 0 24 24"><path d="M5 12.5l4.500 4.500L19 7.500"/></svg>';
const LOCK = '<svg viewBox="0 0 24 24"><rect x="5" y="11" width="14" height="9" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/></svg>';
const ICON = {
  test: '<svg viewBox="0 0 24 24"><circle cx="12" cy="13" r="8"/><path d="M12 9v4l3 2M9 2h6"/></svg>',
  game: '<svg viewBox="0 0 24 24"><path d="M7 18a4 4 0 0 1-.5-7.970A5.500 5.500 0 0 1 17 8.500a3.500 3.500 0 0 1 .5 9.500M8 21l1-3M12 21l1-3M16 21l1-3"/></svg>',
  free: '<svg viewBox="0 0 24 24"><path d="M4 20h4L19 9a2.800 2.800 0 0 0-4-4L4 16z"/></svg>',
  stats: '<svg viewBox="0 0 24 24"><path d="M4 20V10M10 20V4M16 20v-8M22 20H2"/></svg>'
};
function home() {
  const lay = S().layout, { c, p, done, nextIdx } = courseState(lay), L = LAYOUTS[lay];
  const last = Store.data.last;
  let target = nextIdx >= 0 ? c.lessons[nextIdx] : c.lessons[c.lessons.length - 1];
  if (last && last.layout === lay && last.lesson && c.byId[last.lesson] && nextIdx >= 0) { const li = c.lessons.indexOf(c.byId[last.lesson]); if (li > nextIdx && isUnlocked(c, li)) target = c.byId[last.lesson]; }
  const g = PG.state(), [xa, xb] = PG.levelSpan(g.level), goalSec = g.goal * 60;
  const hi = t(g.todaySec >= goalSec ? 'hi3' : g.streak && !g.todaySec ? 'hi2' : !done ? 'hi1' : 'hi4');
  const seg = Object.values(LAYOUTS).map(X => `<button class="seg ${X.id === lay ? 'on' : ''}" data-lay="${X.id}"><b>${X.name}</b><span>${X.sub}</span></button>`).join('');
  const bento = `<div class="bento">
    <div class="bc bs">${flame('big')}<div><b>${t('day_n', { n: g.streak })}</b><span>${t('streak')}</span></div></div>
    <a class="bc bl" href="#/daraja"><div class="lv">${g.level}</div><div class="lt"><b>${t(PG.rankKey(g.level))}</b><i class="xb"><u style="width:${Math.round((g.xp - xa) / (xb - xa) * 100)}%"></u></i><span>${g.xp} / ${xb} XP</span></div></a>
    <div class="bc bg">${ring(g.todaySec / goalSec, 62, 8, Math.min(99, Math.floor(g.todaySec / 60)))}<div><b>${t('goal_min', { a: Math.floor(g.todaySec / 60), b: g.goal })}</b><span>${t('daily')}</span></div></div>
    <div class="bc bw"><div class="wv">${g.best ? Math.round(g.best) : '–'}</div><div><b>WPM</b><span>${t('best_wpm')}</span></div></div></div>`;
  const modes = [['#/sinov', 'test', 'm_test'], ['#/oyin', 'game', 'm_game'], ['#/erkin', 'free', 'm_free'], ['#/natija', 'stats', 'm_stats']]
    .map(([h, ic, k]) => `<a class="mode" href="${h}"><i>${ICON[ic]}</i><b>${t(k)}</b><span>${t(k + '_d')}</span></a>`).join('');
  const road = c.stages.map((sg, si) => {
    const col = PAL[si % PAL.length], n = sg.lessons.length, H = 70 + n * 96;
    const pts = sg.lessons.map((l, i) => [50 + Math.sin(i * 0.9) * 30, 52 + i * 96]);
    const path = k => pts.slice(0, k).map((q, i) => { if (!i) return `M${q[0]} ${q[1]}`; const o = pts[i - 1], m = (o[1] + q[1]) / 2; return `C${o[0]} ${m} ${q[0]} ${m} ${q[0]} ${q[1]}`; }).join(' ');
    const dn = sg.lessons.filter(l => (p[l.id] || {}).stars >= 1).length;
    const nodes = sg.lessons.map((l, i) => {
      const gi = l.n - 1, un = isUnlocked(c, gi), r = p[l.id], ok = r && r.stars >= 1, cur = gi === target.n - 1;
      const st = cur ? 'cur' : ok ? 'ok' : un ? 'open' : 'lock', tag = un ? 'a' : 'span';
      return `<${tag} class="node ${st}" style="left:${pts[i][0]}%;top:${pts[i][1]}px" ${un ? `href="#/dars/${lay}/${l.id}"` : `title="${t('locked')}"`}>
        <span class="nc">${st === 'lock' ? LOCK : ok ? CHECK : l.n}</span>${ok ? `<span class="nst">${stars(r.stars)}</span>` : ''}<span class="nl">${esc(l.title)}</span>${cur ? `<span class="here">${t('you_here')}</span>` : ''}</${tag}>`;
    }).join('');
    const prog = path(Math.min(n, dn + 1));
    const open = sg.lessons.some(l => l.n - 1 === target.n - 1) || (dn > 0 && dn < n);
    return `<details class="stage ${dn === n ? 'fin' : ''}" style="--sc:${col}" ${open ? 'open' : ''}><summary><header><span class="sb">${dn === n ? CHECK : si + 1}</span><div><h3>${esc(sg.title)}</h3><p>${esc(sg.desc)}</p><i class="sbar"><u style="width:${Math.round(dn / n * 100)}%"></u></i></div><em>${dn}/${n}</em><svg class="chev" viewBox="0 0 24 24"><path d="M6 9l6 6 6-6"/></svg></header></summary>
      <div class="path" style="height:${H}px"><svg viewBox="0 0 100 ${H}" preserveAspectRatio="none"><path class="p0" d="${path(n)}"/>${dn ? `<path class="p1" d="${prog}"/>` : ''}</svg>${nodes}</div></details>`;
  }).join('');
  app.innerHTML = `
    <section class="hero2"><div class="hl"><span class="eyebrow"><i></i>${t('eyebrow')}</span>
      <h1>${t('h_a')} <span class="gt">${t('h_b')}</span></h1><p>${t('hero_s2')}</p>
      <div class="cta"><a class="btn pri big" href="#/dars/${lay}/${target.id}">${done ? t('cont') : t('start')} <small>${target.n}. ${esc(target.title)}</small></a>
      <a class="btn big" href="#/sinov">${t('m_test')}</a></div>
      <div class="demo" aria-hidden="true"><span id="dm"></span><i class="caret"></i></div>
      ${done === c.lessons.length ? `<p class="done">${t('all_done')}</p>` : ''}</div>
      <div class="hr"><div class="bubble">${hi}</div><div class="mw big">${mascot('idle', 220, 'float')}</div>
        <span class="fk k1">${L.script === 'cyr' ? 'Қ' : L.script === 'new' ? 'Ş' : 'O\u2018'}</span><span class="fk k2">${L.script === 'cyr' ? 'Ў' : L.script === 'new' ? 'Ğ' : 'G\u2018'}</span><span class="fk k3">${L.script === 'cyr' ? 'Ҳ' : L.script === 'new' ? 'Ö' : 'Sh'}</span></div></section>
    ${bento}
    <h2 class="sec">${t('layout_t')}</h2><div class="segs">${seg}</div>
    <div class="chips ulang">${LANGS.map(([v, l]) => `<button class="chip ${document.documentElement.lang === v ? 'on' : ''}" data-ul="${v}">${l}</button>`).join('')}</div>
    <h2 class="sec">${t('modes')}</h2><div class="modes">${modes}</div>
    <h2 class="sec">${t('road')} <small>${t('lessons_n', { a: done, b: c.lessons.length })} · ${t('stars_n', { n: courseState(lay).st })}</small></h2>${road}`;
  app.querySelectorAll('[data-lay]').forEach(b => b.onclick = () => { Store.setting('layout', b.dataset.lay); home(); });
  app.querySelectorAll('[data-ul]').forEach(b => b.onclick = () => { Store.setting('lang', b.dataset.ul); applySettings(); home(); });
  const cur = app.querySelector('.node.cur'); if (cur && Store.data.last.lesson) setTimeout(() => cur.scrollIntoView({ block: 'center', behavior: 'smooth' }), 120);
  /* yozish namoyishi */
  const mq = convert(MAQOLLAR[Math.floor(Date.now() / 86400000) % MAQOLLAR.length], L.script), dm = $('#dm'); let k = 0, hold = 0;
  const iv = setInterval(() => { if (hold > 0) { hold--; return; } k++; if (k > mq.length) { hold = 14; k = 0; } dm.textContent = mq.slice(0, k); }, 70);
  cleanup = () => clearInterval(iv);
}

/* ---------- yozish oynasi uchun umumiy qobiq ---------- */
function shell(layoutId, opts) {
  app.innerHTML = `<div class="lw ${S().keyboard ? '' : 'nokb'} ${S().hands ? '' : 'nohands'}" id="lw">
    <div class="ltop"><a class="back" href="${opts.back}">← ${t('back')}</a><div class="ltitle">${esc(opts.title)}</div>
      <div class="ltools"><button id="b-rs" title="${t('restart')}">↻</button><button id="b-kb" class="${S().keyboard ? 'on' : ''}" title="${t('s_kb')}">⌨</button><button id="b-hd" class="${S().hands ? 'on' : ''}" title="${t('s_hands')}">✋</button><button id="b-sn" class="${S().sound ? 'on' : ''}" title="${t('s_sound')}">♪</button></div></div>
    <div class="goal">${opts.sub || ''}</div>
    <div class="prog"><i id="pg"></i></div>
    <div id="intro"></div><div id="area" class="area"></div>
    <div class="coach" id="coach"><span class="cb" id="cb"></span><div class="mw">${mascot('idle', 76)}</div></div>
    <div class="live"><div><b id="l-w">0</b><span>${t('wpm')}</span></div><div><b id="l-a">100%</b><span>${t('acc')}</span></div><div><b id="l-e">0</b><span>${t('errs')}</span></div><div><b id="l-t">0:00</b><span>${t('time')}</span></div></div>
    <div id="kbd" class="kbd"></div><div id="hnd" class="hnd"></div></div>`;
  const kbd = renderKeyboard($('#kbd'), layoutId), hands = renderHands($('#hnd'));
  const lw = $('#lw');
  const tog = (id, key, cls) => $(id).onclick = e => { const v = !S()[key]; Store.setting(key, v); e.currentTarget.classList.toggle('on', v); if (cls) lw.classList.toggle(cls, !v); if (key === 'sound' && run) run.sound = v; };
  tog('#b-kb', 'keyboard', 'nokb'); tog('#b-hd', 'hands', 'nohands'); tog('#b-sn', 'sound');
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
  Store.data.last = { layout: layoutId, lesson: id }; Store.save();
  const { kbd, hands } = shell(layoutId, { back: '#/', title: `${ls.n}. ${ls.title}`, sub: t('goal', { n: ls.goal }) });
  const start = () => {
    $('#intro').innerHTML = ''; $('#area').hidden = false;
    if (run) run.destroy();
    $('#pg').style.width = '0%';
    run = new TypingRun({
      el: $('#area'), layoutId, text: ls.text, view: ls.view, kbd, hands, sound: S().sound, inputMode: S().input,
      onTick: liveUpdater(0, ls.text.length),
      onEnter: e => { if ($('.modal')) { e.preventDefault(); $('.modal .pri').click(); } },
      onEscape: () => { location.hash = '#/'; },
      onFinish: (st, sess) => finishLesson(layoutId, ls, st, sess)
    });
  };
  $('#b-rs').onclick = () => { const m = $('.modal'); if (m) m.remove(); start(); };
  if (ls.intro) {
    $('#area').hidden = true;
    const rows = ls.intro.map(code => { const ch = L.map[code][0]; const f = fingerOf(code);
      return `<div class="ik"><kbd>${esc(isLetterCh(ch) ? ch.toUpperCase() : ch)}</kbd><div><b>${FINGER_NAME[f]}</b><span>${ROW_NAME[L.rowOf(code)]}</span></div></div>`; }).join('');
    $('#intro').innerHTML = `<div class="intro"><h2>${t('new_keys')}</h2><div class="iks">${rows}</div><button class="btn pri" id="go">${t('go')}</button><small>${t('go_hint')}</small></div>`;
    kbd.intro(ls.intro); hands.set(ls.intro.map(fingerOf));
    const onEnter = e => { if (e.key === 'Enter' && $('#go')) { e.preventDefault(); $('#go').click(); } };
    document.addEventListener('keydown', onEnter); cleanup = () => document.removeEventListener('keydown', onEnter);
    $('#go').onclick = () => { document.removeEventListener('keydown', onEnter); cleanup = null; start(); };
  } else start();
}
const isLetterCh = c => /\p{L}/u.test(c);

const lang = () => document.documentElement.lang || 'uz';
const metric = (v, lab, dec = 0, suf = '') => `<div><b data-to="${v}" data-dec="${dec}" data-suf="${suf}">0</b><span>${lab}</span></div>`;
function rewardHTML(a) {
  const [xa, xb] = PG.levelSpan(a.level), pct = x => Math.max(0, Math.min(100, (x - xa) / (xb - xa) * 100));
  return `<div class="xpbox"><div class="xpt"><b>${t('xp_gain', { n: a.xp })}</b><span>${t('lvl_n', { n: a.level })} · ${t(PG.rankKey(a.level))}</span></div>
    <i class="xb"><u data-from="${a.leveled ? 0 : pct(a.from)}" data-to="${pct(a.to)}"></u></i></div>
    ${a.leveled ? `<div class="lvlup">${t('lvl_up')} <b>${t('lvl_n', { n: a.level })}</b></div>${REWARDS.filter(r => r.lv > PG.levelOf(a.from) && r.lv <= a.level).map(r => `<a class="newr" href="#/sozlama"><b>${t('lv_new')}: ${r.n[lang()] || r.n.uz}</b><span>${t('lv_use')}</span></a>`).join('')}` : ''}
    ${a.badges.length ? `<div class="newb"><h4>${t('badge_new')}</h4>${a.badges.map(b => `<div class="bdg"><i>${b.ic}</i><div><b>${t('b_' + b.id)}</b><span>${t('b_' + b.id + '_d')}</span></div></div>`).join('')}</div>` : ''}`;
}
function animateCard(m, big) {
  m.querySelectorAll('[data-to]').forEach(el => { if (el.tagName === 'B') countUp(el, +el.dataset.to, 900, +el.dataset.dec, el.dataset.suf); });
  m.querySelectorAll('u[data-to]').forEach(u => { u.style.width = u.dataset.from + '%'; requestAnimationFrame(() => requestAnimationFrame(() => { u.style.width = u.dataset.to + '%'; })); });
  if (big) setTimeout(() => confetti(big), 250);
  hud();
}
function finishLesson(layoutId, ls, st, sess) {
  const stn = starsFor(st, ls.goal);
  Store.lessonResult(layoutId, ls, Object.assign({}, st, { stars: stn }));
  Store.addKeys(layoutId, sess.errMap); Store.save();
  const aw = PG.award({ mode: 'dars', sec: st.sec, typed: st.typed, wpm: st.wpm, acc: st.acc, stars: stn });
  const c = buildCourse(layoutId), nxt = c.lessons[ls.n];
  const weak = analyze(sess, layoutId), passed = stn >= 1;
  const m = modal(`<div class="rh">${mascot(stn >= 3 ? 'happy' : passed ? 'idle' : 'sad', 96, 'float')}<div><h2>${t('res_t')}</h2><p class="verdict ${passed ? 'ok' : 'no'}">${passed ? t('pass') : t('failed')}</p></div></div>
    <div class="stars big">${stars(stn)}</div>
    <div class="res">${metric(st.wpm, t('wpm'), 1)}${metric(st.acc, t('acc'), 1, '%')}${metric(st.errors, t('errs'))}<div><b>${mmss(st.sec)}</b><span>${t('time')}</span></div></div>
    <p class="goalnote">${t('goal', { n: ls.goal })}</p>${rewardHTML(aw)}
    <h4>${t('speed_curve')}</h4>${curve(timeline(sess.log, st.sec))}${weakHTML(weak)}
    <div class="acts"><button class="btn" id="m-rt">${t('retry')}</button>${nxt ? `<a class="btn ${passed ? 'pri' : ''}" id="m-nx" href="#/dars/${layoutId}/${nxt.id}">${t('next')}</a>` : ''}<a class="btn" href="#/">${t('to_lessons')}</a></div>`);
  const primary = passed && nxt ? $('#m-nx') : $('#m-rt'); if (primary) primary.classList.add('pri');
  $('#m-rt').onclick = () => $('#b-rs').click();
  animateCard(m, stn >= 4 || aw.leveled ? 1.4 : stn >= 2 ? 0.7 : 0);
}

/* ---------- vaqtli sinov ---------- */
let testCfg = { dur: 60, kind: 'soz' };
function test() {
  const lay = S().layout;
  const opt = (arr, cur, key) => arr.map(([v, lab]) => `<button class="chip ${v === cur ? 'on' : ''}" data-${key}="${v}">${lab}</button>`).join('');
  app.innerHTML = `<section class="panel"><h1>${t('test_t')}</h1><p>${t('test_s')}</p>
    <div class="fld"><label>${t('dur')}</label><div class="chips">${opt([[30, t('sec_n', { n: 30 })], [60, t('sec_n', { n: 60 })], [120, t('sec_n', { n: 120 })]], testCfg.dur, 'd')}</div></div>
    <div class="fld"><label>${t('kind')}</label><div class="chips">${opt([['soz', t('k_soz')], ['maqol', t('k_maqol')], ['gap', t('k_gap')], ['hikoya', t('k_hikoya')]], testCfg.kind, 'k')}</div></div>
    <div class="fld"><label>${t('layout_t')}</label><div class="chips">${Object.values(LAYOUTS).map(L => `<button class="chip ${L.id === lay ? 'on' : ''}" data-l="${L.id}">${L.name}</button>`).join('')}</div></div>
    <button class="btn pri" id="go">${t('start')}</button></section>`;
  app.querySelectorAll('[data-d]').forEach(b => b.onclick = () => { testCfg.dur = +b.dataset.d; test(); });
  app.querySelectorAll('[data-k]').forEach(b => b.onclick = () => { testCfg.kind = b.dataset.k; test(); });
  app.querySelectorAll('[data-l]').forEach(b => b.onclick = () => { Store.setting('layout', b.dataset.l); test(); });
  $('#go').onclick = () => runFree(lay, testText(lay, testCfg.kind, Date.now() % 100000), testCfg.dur, 'sinov', `${t('test_t')} · ${testCfg.dur}s`, '#/sinov');
}
function runFree(layoutId, text, limit, mode, title, back) {
  const { kbd, hands } = shell(layoutId, { back, title, sub: '' });
  const go = () => {
    if (run) run.destroy(); $('#pg').style.width = '0%'; const m = $('.modal'); if (m) m.remove();
    run = new TypingRun({
      el: $('#area'), layoutId, text, view: 'text', limit, kbd, hands, sound: S().sound, inputMode: S().input,
      onTick: liveUpdater(limit, text.length),
      onEnter: e => { if ($('.modal')) { e.preventDefault(); $('#m-rt').click(); } }, onEscape: () => { location.hash = back; },
      onFinish: (st, sess) => {
        Store.addHistory({ layout: layoutId, mode, title, wpm: st.wpm, acc: st.acc, err: st.errors, sec: st.sec });
        Store.addKeys(layoutId, sess.errMap); Store.save();
        const aw = PG.award({ mode, sec: st.sec, typed: st.typed, wpm: st.wpm, acc: st.acc, stars: 0 });
        const m2 = modal(`<div class="rh">${mascot(st.acc >= 95 ? 'happy' : 'idle', 96, 'float')}<div><h2>${t('res_t')}</h2></div></div><div class="res">${metric(st.wpm, t('wpm'), 1)}${metric(st.acc, t('acc'), 1, '%')}${metric(st.errors, t('errs'))}${metric(st.typed, t('chars'))}</div>
          ${rewardHTML(aw)}<h4>${t('speed_curve')}</h4>${curve(timeline(sess.log, st.sec))}${weakHTML(analyze(sess, layoutId))}<div class="acts"><button class="btn pri" id="m-rt">${t('retry')}</button><a class="btn" href="${back}">${t('back')}</a></div>`);
        $('#m-rt').onclick = () => $('#b-rs').click();
      }
    });
  };
  $('#b-rs').onclick = go; go();
}

/* ---------- so'z yomg'iri ---------- */
function rain() {
  const lay = S().layout, g = PG.state(), gm = S().game === 'plane' ? 'plane' : 'rain', gt = t(gm === 'plane' ? 'pl_title' : 'g_title');
  app.innerHTML = `<section class="panel wide rainp"><div class="ltop"><a class="back" href="#/">← ${t('back')}</a><div class="ltitle">${gt}</div><div class="ltools"></div></div>
    <div class="rhud"><div><span>${t('g_score')}</span><b id="rs">0</b></div><div><span>${t('g_lives')}</span><b id="rl" class="hearts">♥♥♥</b></div><div><span>${t('g_best')}</span><b>${g.hi}</b></div></div>
    <div class="rwrap" id="rw"><div class="rstart">${mascot('wow', 120, 'float')}<div class="gpick">${['rain', 'plane'].map(k => `<button class="gp ${gm === k ? 'on' : ''}" data-gm="${k}"><b>${t('gm_' + k)}</b><span>${t('gm_' + k + '_d')}</span></button>`).join('')}</div><p>${t(gm === 'plane' ? 'pl_s' : 'g_s')}</p><div class="chips">${Object.values(LAYOUTS).map(L => `<button class="chip ${L.id === lay ? 'on' : ''}" data-l="${L.id}">${L.name}</button>`).join('')}</div><button class="btn pri big" id="rgo">${t('g_start')}</button></div></div></section>`;
  app.querySelectorAll('[data-l]').forEach(b => b.onclick = () => { Store.setting('layout', b.dataset.l); rain(); });
  app.querySelectorAll('[data-gm]').forEach(b => b.onclick = () => { Store.setting('game', b.dataset.gm); rain(); });
  const go = () => {
    $('#rw').innerHTML = ''; $('#rs').textContent = '0'; $('#rl').textContent = '♥♥♥';
    run = startRain({ el: $('#rw'), layoutId: lay, sound: S().sound, mode: gm,
      onHud: ({ score, lives }) => { $('#rs').textContent = score; $('#rl').textContent = '♥'.repeat(Math.max(0, lives)) + '♡'.repeat(3 - Math.max(0, lives)); },
      onEnd: r => {
        const prev = PG.state().hi;
        const aw = PG.award({ mode: 'oyin', sec: r.sec, typed: r.typed, wpm: r.wpm, acc: r.acc, stars: 0, score: r.score });
        Store.addHistory({ layout: lay, mode: 'oyin', title: gt, wpm: r.wpm, acc: r.acc, err: r.miss, sec: r.sec }); Store.save();
        const rec = r.score > prev && r.score > 0;
        const o = document.createElement('div'); o.className = 'rover';
        o.innerHTML = `${mascot(r.score >= 10 ? 'happy' : 'sad', 100, 'float')}<h2>${rec ? t('g_new_hi') : t('g_over')}</h2><div class="res"><div><b>${r.score}</b><span>${t('g_score')}</span></div><div><b>${fmt(r.wpm)}</b><span>${t('wpm')}</span></div><div><b>${fmt(r.acc)}%</b><span>${t('acc')}</span></div></div>${rewardHTML(aw)}
          <div class="acts"><button class="btn pri" id="rag">${t('g_again')}</button><a class="btn" href="#/">${t('back')}</a></div>`;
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
function stats() {
  const lay = S().layout, h = Store.data.history.filter(x => x.layout === lay);
  const last10 = h.slice(-10), avg = last10.length ? last10.reduce((a, x) => a + x.wpm, 0) / last10.length : 0;
  const best = h.reduce((a, x) => Math.max(a, x.wpm), 0), secs = h.reduce((a, x) => a + x.sec, 0);
  const keys = Object.entries(Store.data.keys[lay] || {}).filter(([, r]) => r.n >= 5 && r.e > 0).sort((a, b) => b[1].e / b[1].n - a[1].e / a[1].n).slice(0, 8);
  const pts = h.slice(-30).map(x => x.wpm), mx = Math.max(10, ...pts);
  const spark = pts.length > 1 ? `<svg class="spark" viewBox="0 0 300 70" preserveAspectRatio="none"><polyline points="${pts.map((v, i) => `${(i / (pts.length - 1) * 296 + 2).toFixed(1)},${(66 - v / mx * 60).toFixed(1)}`).join(' ')}"/></svg>` : '';
  app.innerHTML = `<section class="panel wide"><h1>${t('stats_t')}</h1>
    <div class="chips">${Object.values(LAYOUTS).map(L => `<button class="chip ${L.id === lay ? 'on' : ''}" data-l="${L.id}">${L.name}</button>`).join('')}</div>
    <div class="res big"><div><b>${fmt(best)}</b><span>${t('best')} WPM</span></div><div><b>${fmt(avg)}</b><span>${t('avg')}</span></div><div><b>${h.length}</b><span>${t('sessions')}</span></div><div><b>${mmss(secs)}</b><span>${t('total_time')}</span></div></div>
    ${spark}
    ${keys.length ? `<h4>${t('weak_all')}</h4><div class="wk">${keys.map(([ch, r]) => `<div><kbd>${ch === ' ' ? '␣' : esc(ch)}</kbd><span>${Math.round(r.e / r.n * 100)}%</span></div>`).join('')}</div>` : ''}
    <h4>${t('badges')}</h4><div class="badges">${PG.BADGES.map(b => `<div class="bdg ${PG.state().badges[b.id] ? '' : 'off'}"><i>${b.ic}</i><div><b>${t('b_' + b.id)}</b><span>${t('b_' + b.id + '_d')}</span></div></div>`).join('')}</div>
    <h4>${t('hist')}</h4>${h.length ? `<div class="hist">${h.slice(-40).reverse().map(x => `<div><span>${new Date(x.at).toLocaleDateString()}</span><span class="ht">${esc(x.title)}</span><b>${fmt(x.wpm)} WPM</b><span>${fmt(x.acc)}%</span><span class="stars sm">${x.mode === 'dars' ? stars(x.stars) : ''}</span></div>`).join('')}</div>` : `<p class="muted">${t('no_hist')}</p>`}</section>`;
  app.querySelectorAll('[data-l]').forEach(b => b.onclick = () => { Store.setting('layout', b.dataset.l); stats(); });
}

/* ---------- sozlamalar ---------- */
let installBtn = null;
window.addEventListener('beforeinstallprompt', e => { e.preventDefault(); installBtn = e; });
function settings() {
  const s = S();
  const sw = (k, lab) => `<label class="sw"><input type="checkbox" data-s="${k}" ${s[k] ? 'checked' : ''}><i></i><span>${lab}</span></label>`;
  const sel = (k, opts) => `<select data-s="${k}">${opts.map(([v, l]) => `<option value="${v}" ${String(s[k]) === String(v) ? 'selected' : ''}>${l}</option>`).join('')}</select>`;
  app.innerHTML = `<section class="panel"><h1>${t('set_t')}</h1>
    <div class="row"><label>${t('s_lang')}</label>${sel('lang', LANGS.map(([v, l]) => [v, l]))}</div>
    <div class="row"><label>${t('s_theme')}</label>${sel('theme', [['dark', t('dark')], ['light', t('light')], ['auto', t('auto')]])}</div>
    <h4>${t('look_t')}</h4>${lookHTML()}
    <div class="row"><label>${t('s_size')}</label>${sel('size', [['s', 'S'], ['m', 'M'], ['l', 'L']])}</div>
    <div class="row"><label>${t('s_input')}</label>${sel('input', [['physical', t('in_phys')], ['char', t('in_char')]])}</div>
    <p class="muted">${t('input_note')}</p>
    <div class="row"><label>${t('goal_set')}</label>${sel('goal', [[3, 3], [5, 5], [10, 10], [15, 15], [20, 20]])}</div>
    ${installBtn ? `<div class="row"><label>${t('install')}</label><button class="btn pri" id="inst">${t('install')}</button></div>` : ''}
    ${sw('keyboard', t('s_kb'))}${sw('hands', t('s_hands'))}${sw('sound', t('s_sound'))}${sw('unlock', t('s_unlock'))}
    <h4>${t('s_acc')}</h4><div id="acc"></div>
    <h4>${t('s_data')}</h4><div class="acts"><button class="btn" id="ex">${t('s_exp')}</button><button class="btn" id="im">${t('s_imp')}</button><button class="btn danger" id="rs">${t('s_reset')}</button></div>
    <textarea id="io" rows="3" placeholder="${t('imp_ph')}" hidden></textarea></section>`;
  app.querySelectorAll('[data-s]').forEach(el => el.onchange = () => {
    const k = el.dataset.s; Store.setting(k, el.type === 'checkbox' ? el.checked : k === 'goal' ? +el.value : el.value); applySettings(); settings();
  });
  account(); lookWire();
  if ($('#inst')) $('#inst').onclick = () => { installBtn.prompt(); installBtn = null; settings(); };
  $('#ex').onclick = () => { const io = $('#io'); io.hidden = false; io.value = Store.exportJSON(); io.select(); try { navigator.clipboard.writeText(io.value); } catch (e) { /* */ } };
  $('#im').onclick = () => { const io = $('#io'); if (io.hidden || !io.value.trim()) { io.hidden = false; io.value = ''; io.focus(); return; } try { Store.importJSON(io.value); applySettings(); settings(); } catch (e) { alert('Format xato'); } };
  $('#rs').onclick = () => { if (confirm(t('reset_q'))) { Store.reset(); applySettings(); settings(); } };
}

/* ---------- ko'rinish (rang, fon) ---------- */
function lookHTML() {
  const lv = PG.state().level, lk = x => x.lv > lv && !S().unlock, nm = x => x.n[lang()] || x.n.uz;
  const acc = ACCENTS.map(x => `<button class="acp ${S().accent === x.id ? 'on' : ''} ${lk(x) ? 'lk' : ''}" style="--p:linear-gradient(135deg,${x.a},${x.b})" data-ac="${x.id}" title="${nm(x)}">${lk(x) ? `<small>${t('lv_lock', { n: x.lv })}</small>` : ''}</button>`).join('');
  const scn = SCENES.map(x => `<button class="scn ${x.id === 'aurora' ? 'al' : ''} ${S().scene === x.id ? 'on' : ''} ${lk(x) ? 'lk' : ''}" data-sc="${x.id}">${sceneSVG(x.id)}<b>${nm(x)}</b>${lk(x) ? `<small>${t('lv_lock', { n: x.lv })}</small>` : ''}</button>`).join('');
  return `<p class="muted">${t('s_accent')}</p><div class="sw-row">${acc}</div><p class="muted">${t('s_scene')}</p><div class="scs">${scn}</div>
    <label class="sw"><input type="checkbox" data-s="motion" ${S().motion !== false ? 'checked' : ''}><i></i><span>${t('s_motion')}</span></label>`;
}
function lookWire() {
  const lv = PG.state().level;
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
    return `<div class="lr ${st}"><b>${lv}</b><div><strong>${t(PG.rankKey(lv))}</strong><span>${PG.levelSpan(lv)[0]} XP</span></div><div class="rws">${rw.map(chip).join('') || '<em></em>'}</div><u>${st === 'done' ? '✓' : st === 'cur' ? t('lv_you') : ''}</u></div>`;
  }).join('');
  app.innerHTML = `<section class="panel wide"><h1>${t('lv_page')}</h1>
    <div class="lvhero">${mascot('happy', 110, 'float')}<div><div class="lv big">${g.level}</div><h2>${t(PG.rankKey(g.level))}</h2>
      <i class="xb wide"><u style="width:${Math.round((g.xp - xa) / (xb - xa) * 100)}%"></u></i><span class="muted">${g.xp} / ${xb} XP · ${t('lv_xp', { n: xb - g.xp })}</span>
      <p>${nr ? `<b>${t('lv_next')}:</b> ${t('lv_lock', { n: nr.lv })} ${chip(nr)}` : t('lv_all')}</p></div></div>
    <div class="lrows">${rows}</div></section>`;
}

/* ---------- hisob (Firebase) ---------- */
function account() {
  const box = $('#acc'); if (!box) return;
  if (!Cloud.enabled) { box.innerHTML = `<p class="muted">${t('acc_off')}</p>`; return; }
  const draw = ({ user, status }) => {
    if (!document.body.contains(box)) { off(); return; }
    if (user) {
      const st = { sync: t('acc_sync'), ok: t('acc_ok'), err: t('acc_bad'), idle: '' }[status] || '';
      box.innerHTML = `<p>${t('acc_hi')}, <b>${(user.displayName || user.email || '').replace(/</g, '')}</b></p><p class="muted">${st}</p><div class="acts"><a class="btn" href="#/reyting">${t('nav_rank')}</a><button class="btn danger" id="so">${t('acc_out')}</button></div>`;
      $('#so').onclick = () => Cloud.signOut();
    } else {
      box.innerHTML = `<div class="acts"><button class="btn pri" id="gg">${t('acc_in')}</button></div><p class="muted">${t('acc_or')}</p>
        <div class="row"><input id="em" type="email" autocomplete="email" placeholder="${t('acc_email')}"></div>
        <div class="row"><input id="pw" type="password" autocomplete="current-password" placeholder="${t('acc_pass')}"></div>
        <div class="acts"><button class="btn pri" id="li">${t('acc_login')}</button><button class="btn" id="su">${t('acc_new')}</button><button class="btn" id="fp">${t('acc_reset')}</button></div><p class="muted" id="am"></p>`;
      const msg = x => { $('#am').textContent = x; };
      const run = f => async () => { try { msg(''); await f(); } catch (e) { msg(t('acc_err')); } };
      $('#gg').onclick = run(() => Cloud.signInGoogle());
      $('#li').onclick = run(() => Cloud.signInEmail($('#em').value.trim(), $('#pw').value, false));
      $('#su').onclick = run(() => Cloud.signInEmail($('#em').value.trim(), $('#pw').value, true));
      $('#fp').onclick = run(async () => { await Cloud.reset($('#em').value.trim()); msg(t('acc_sent')); });
    }
  };
  const off = Cloud.onAuth(draw);
  Cloud.init(); draw(Cloud.current());
}

/* ---------- reyting ---------- */
async function rank() {
  app.innerHTML = `<section class="panel"><h1>${t('rk_t')}</h1><p class="muted">${t('rk_d')}</p><div id="rk"></div></section>`;
  const box = $('#rk');
  if (!Cloud.enabled) { box.innerHTML = `<p class="muted">${t('acc_off')}</p>`; return; }
  await Cloud.init();
  const me = Cloud.current().user;
  if (!me) box.innerHTML = `<p class="muted">${t('rk_login')}</p><a class="btn pri" href="#/sozlama">${t('rk_go')}</a>`;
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
  document.querySelectorAll('#nav a').forEach(x => x.classList.toggle('on', x.getAttribute('href') === '#/' + (p || '')));
  window.scrollTo(0, 0);
  if (p === 'dars' && LAYOUTS[a]) { if (S().layout !== a) Store.setting('layout', a); lesson(a, b); }
  else if (p === 'sinov') test(); else if (p === 'oyin') rain(); else if (p === 'daraja') levels(); else if (p === 'reyting') rank(); else if (p === 'erkin') free(); else if (p === 'natija') stats(); else if (p === 'sozlama') settings();
  else home();
}
applySettings();
Cloud.init();
window.addEventListener('hashchange', route);
route();
onboard();
