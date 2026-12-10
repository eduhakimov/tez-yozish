import { LAYOUTS, FINGER_NAME, ROW_NAME, fingerOf } from './layouts.js';
import { buildCourse, testText, sanitize } from './curriculum.js';
import { analyze, starsFor } from './engine.js';
import { Store } from './store.js';
import { t, setLang, detectLang, LANGS } from './i18n.js';
import { renderKeyboard, renderHands } from './kbd.js';
import { TypingRun } from './run.js';
import { convert } from './words.js';

const $ = (s, r = document) => r.querySelector(s);
const app = $('#app');
const S = () => Store.data.settings;
let run = null, cleanup = null;

/* ---------- umumiy ---------- */
function applySettings() {
  setLang(detectLang(S().lang));
  document.documentElement.dataset.theme = S().theme;
  document.documentElement.dataset.size = S().size;
  $('#nav').innerHTML = [['#/', 'nav_lessons'], ['#/sinov', 'nav_test'], ['#/erkin', 'nav_free'], ['#/natija', 'nav_stats'], ['#/sozlama', 'nav_set']]
    .map(([h, k]) => `<a href="${h}" data-k="${k}">${t(k)}</a>`).join('');
  $('#brand').textContent = t('brand');
  $('#site').textContent = t('main_site');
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
function home() {
  const lay = S().layout, { c, p, done, nextIdx } = courseState(lay);
  const last = Store.data.last;
  let target = nextIdx >= 0 ? c.lessons[nextIdx] : c.lessons[c.lessons.length - 1];
  if (last && last.layout === lay && last.lesson && c.byId[last.lesson] && nextIdx >= 0) { const li = c.lessons.indexOf(c.byId[last.lesson]); if (li > nextIdx && isUnlocked(c, li)) target = c.byId[last.lesson]; }
  const cards = Object.values(LAYOUTS).map(L => {
    const s = courseState(L.id);
    return `<button class="lay ${L.id === lay ? 'sel' : ''}" data-lay="${L.id}">
      <b>${L.name}</b><span>${L.sub}</span>
      <div class="bar"><i style="width:${(s.done / s.c.lessons.length * 100).toFixed(0)}%"></i></div>
      <em>${t('lessons_n', { a: s.done, b: s.c.lessons.length })} · ${t('stars_n', { n: s.st })}</em></button>`;
  }).join('');
  const stages = c.stages.map(sg => `
    <section class="stage"><header><h3>${esc(sg.title)}</h3><p>${esc(sg.desc)}</p></header>
    <div class="tiles">${sg.lessons.map(l => {
      const i = l.n - 1, un = isUnlocked(c, i), r = p[l.id];
      return `<a class="tile ${un ? '' : 'lock'} ${r && r.stars >= 1 ? 'ok' : ''} ${i === (target.n - 1) ? 'cur' : ''}" ${un ? `href="#/dars/${lay}/${l.id}"` : `title="${t('locked')}"`}>
        <span class="num">${l.n}</span><span class="tt">${esc(l.title)}</span>
        <span class="stars">${un ? stars(r ? r.stars : 0) : '<svg class="lk" viewBox="0 0 24 24"><rect x="5" y="11" width="14" height="9" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/></svg>'}</span></a>`;
    }).join('')}</div></section>`).join('');
  app.innerHTML = `
    <section class="hero"><h1>${t('hero_t')}</h1><p>${t('hero_s')}</p>
      <div class="cta"><a class="btn pri" href="#/dars/${lay}/${target.id}">${done ? t('cont') : t('start')} <small>${target.n}. ${esc(target.title)}</small></a>
      <a class="btn" href="#/sinov">${t('nav_test')}</a></div>
      ${done === c.lessons.length ? `<p class="done">${t('all_done')}</p>` : ''}</section>
    <h2 class="sec">${t('layout_t')}</h2><div class="lays">${cards}</div>
    ${stages}`;
  app.querySelectorAll('[data-lay]').forEach(b => b.onclick = () => { Store.setting('layout', b.dataset.lay); home(); });
  const cur = app.querySelector('.tile.cur'); if (cur && Store.data.last.lesson) setTimeout(() => cur.scrollIntoView({ block: 'center', behavior: 'smooth' }), 80);
}

/* ---------- yozish oynasi uchun umumiy qobiq ---------- */
function shell(layoutId, opts) {
  app.innerHTML = `<div class="lw ${S().keyboard ? '' : 'nokb'} ${S().hands ? '' : 'nohands'}" id="lw">
    <div class="ltop"><a class="back" href="${opts.back}">← ${t('back')}</a><div class="ltitle">${esc(opts.title)}</div>
      <div class="ltools"><button id="b-rs" title="${t('restart')}">↻</button><button id="b-kb" class="${S().keyboard ? 'on' : ''}" title="${t('s_kb')}">⌨</button><button id="b-hd" class="${S().hands ? 'on' : ''}" title="${t('s_hands')}">✋</button><button id="b-sn" class="${S().sound ? 'on' : ''}" title="${t('s_sound')}">♪</button></div></div>
    <div class="goal">${opts.sub || ''}</div>
    <div class="prog"><i id="pg"></i></div>
    <div id="intro"></div><div id="area" class="area"></div>
    <div class="live"><div><b id="l-w">0</b><span>${t('wpm')}</span></div><div><b id="l-a">100%</b><span>${t('acc')}</span></div><div><b id="l-e">0</b><span>${t('errs')}</span></div><div><b id="l-t">0:00</b><span>${t('time')}</span></div></div>
    <div id="kbd" class="kbd"></div><div id="hnd" class="hnd"></div></div>`;
  const kbd = renderKeyboard($('#kbd'), layoutId), hands = renderHands($('#hnd'));
  const lw = $('#lw');
  const tog = (id, key, cls) => $(id).onclick = e => { const v = !S()[key]; Store.setting(key, v); e.currentTarget.classList.toggle('on', v); if (cls) lw.classList.toggle(cls, !v); if (key === 'sound' && run) run.sound = v; };
  tog('#b-kb', 'keyboard', 'nokb'); tog('#b-hd', 'hands', 'nohands'); tog('#b-sn', 'sound');
  return { kbd, hands, lw };
}
function liveUpdater(limit, len) {
  return (st, s) => {
    $('#l-w').textContent = Math.round(st.wpm); $('#l-a').textContent = Math.round(st.acc) + '%'; $('#l-e').textContent = st.errors;
    $('#l-t').textContent = limit ? mmss(Math.max(0, limit - st.sec)) : mmss(st.sec);
    $('#pg').style.width = (limit ? Math.min(100, st.sec / limit * 100) : st.typed / len * 100) + '%';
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

function finishLesson(layoutId, ls, st, sess) {
  const stn = starsFor(st, ls.goal);
  Store.lessonResult(layoutId, ls, Object.assign({}, st, { stars: stn }));
  Store.addKeys(layoutId, sess.errMap); Store.save();
  const c = buildCourse(layoutId), nxt = c.lessons[ls.n];
  const weak = analyze(sess, layoutId);
  const passed = stn >= 1;
  const m = modal(`<h2>${t('res_t')}</h2><div class="stars big">${stars(stn)}</div>
    <p class="verdict ${passed ? 'ok' : 'no'}">${passed ? t('pass') : t('failed')}</p>
    <div class="res"><div><b>${fmt(st.wpm)}</b><span>${t('wpm')}</span></div><div><b>${fmt(st.acc)}%</b><span>${t('acc')}</span></div><div><b>${st.errors}</b><span>${t('errs')}</span></div><div><b>${mmss(st.sec)}</b><span>${t('time')}</span></div></div>
    <p class="goalnote">${t('goal', { n: ls.goal })}</p>${weakHTML(weak)}
    <div class="acts"><button class="btn" id="m-rt">${t('retry')}</button>${nxt ? `<a class="btn ${passed ? 'pri' : ''}" id="m-nx" href="#/dars/${layoutId}/${nxt.id}">${t('next')}</a>` : ''}<a class="btn" href="#/">${t('to_lessons')}</a></div>`);
  const primary = passed && nxt ? $('#m-nx') : $('#m-rt'); if (primary) primary.classList.add('pri');
  $('#m-rt').onclick = () => $('#b-rs').click();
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
        const m2 = modal(`<h2>${t('res_t')}</h2><div class="res"><div><b>${fmt(st.wpm)}</b><span>${t('wpm')}</span></div><div><b>${fmt(st.acc)}%</b><span>${t('acc')}</span></div><div><b>${st.errors}</b><span>${t('errs')}</span></div><div><b>${st.typed}</b><span>${t('chars')}</span></div></div>
          ${weakHTML(analyze(sess, layoutId))}<div class="acts"><button class="btn pri" id="m-rt">${t('retry')}</button><a class="btn" href="${back}">${t('back')}</a></div>`);
        $('#m-rt').onclick = () => $('#b-rs').click();
      }
    });
  };
  $('#b-rs').onclick = go; go();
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
    <h4>${t('hist')}</h4>${h.length ? `<div class="hist">${h.slice(-40).reverse().map(x => `<div><span>${new Date(x.at).toLocaleDateString()}</span><span class="ht">${esc(x.title)}</span><b>${fmt(x.wpm)} WPM</b><span>${fmt(x.acc)}%</span><span class="stars sm">${x.mode === 'dars' ? stars(x.stars) : ''}</span></div>`).join('')}</div>` : `<p class="muted">${t('no_hist')}</p>`}</section>`;
  app.querySelectorAll('[data-l]').forEach(b => b.onclick = () => { Store.setting('layout', b.dataset.l); stats(); });
}

/* ---------- sozlamalar ---------- */
function settings() {
  const s = S();
  const sw = (k, lab) => `<label class="sw"><input type="checkbox" data-s="${k}" ${s[k] ? 'checked' : ''}><i></i><span>${lab}</span></label>`;
  const sel = (k, opts) => `<select data-s="${k}">${opts.map(([v, l]) => `<option value="${v}" ${String(s[k]) === String(v) ? 'selected' : ''}>${l}</option>`).join('')}</select>`;
  app.innerHTML = `<section class="panel"><h1>${t('set_t')}</h1>
    <div class="row"><label>${t('s_lang')}</label>${sel('lang', LANGS.map(([v, l]) => [v, l]))}</div>
    <div class="row"><label>${t('s_theme')}</label>${sel('theme', [['dark', t('dark')], ['light', t('light')]])}</div>
    <div class="row"><label>${t('s_size')}</label>${sel('size', [['s', 'S'], ['m', 'M'], ['l', 'L']])}</div>
    <div class="row"><label>${t('s_input')}</label>${sel('input', [['physical', t('in_phys')], ['char', t('in_char')]])}</div>
    <p class="muted">${t('input_note')}</p>
    ${sw('keyboard', t('s_kb'))}${sw('hands', t('s_hands'))}${sw('sound', t('s_sound'))}${sw('unlock', t('s_unlock'))}
    <h4>${t('s_acc')}</h4><p class="muted">${t('acc_soon')}</p>
    <h4>${t('s_data')}</h4><div class="acts"><button class="btn" id="ex">${t('s_exp')}</button><button class="btn" id="im">${t('s_imp')}</button><button class="btn danger" id="rs">${t('s_reset')}</button></div>
    <textarea id="io" rows="3" placeholder="${t('imp_ph')}" hidden></textarea></section>`;
  app.querySelectorAll('[data-s]').forEach(el => el.onchange = () => {
    const k = el.dataset.s; Store.setting(k, el.type === 'checkbox' ? el.checked : el.value); applySettings(); settings();
  });
  $('#ex').onclick = () => { const io = $('#io'); io.hidden = false; io.value = Store.exportJSON(); io.select(); try { navigator.clipboard.writeText(io.value); } catch (e) { /* */ } };
  $('#im').onclick = () => { const io = $('#io'); if (io.hidden || !io.value.trim()) { io.hidden = false; io.value = ''; io.focus(); return; } try { Store.importJSON(io.value); applySettings(); settings(); } catch (e) { alert('Format xato'); } };
  $('#rs').onclick = () => { if (confirm(t('reset_q'))) { Store.reset(); applySettings(); settings(); } };
}

/* ---------- yo'naltirgich ---------- */
function route() {
  leave();
  const [, p, a, b] = location.hash.split('/');
  document.querySelectorAll('#nav a').forEach(x => x.classList.toggle('on', x.getAttribute('href') === '#/' + (p || '')));
  window.scrollTo(0, 0);
  if (p === 'dars' && LAYOUTS[a]) { if (S().layout !== a) Store.setting('layout', a); lesson(a, b); }
  else if (p === 'sinov') test(); else if (p === 'erkin') free(); else if (p === 'natija') stats(); else if (p === 'sozlama') settings();
  else home();
}
applySettings();
window.addEventListener('hashchange', route);
route();
