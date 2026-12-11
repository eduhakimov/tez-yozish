/* IELTS Writing imtihon rejimi: Task 1 (20 daq, 150 so'z) va Task 2 (40 daq, 250 so'z).
   Kompyuter imtihoniga o'xshash oddiy oyna: taymer, so'z sanagich, nusxa ko'chirishsiz yozish. */
import { add } from './i18n.js';
import { T1_PROMPTS, T2_PROMPTS } from './en-data.js';

add('uz', { nav_ielts: 'IELTS' }); add('en', { nav_ielts: 'IELTS' }); add('ru', { nav_ielts: 'IELTS' });

const KEY = 'tezyozish.ielts';
const TASKS = {
  1: { name: 'Task 1', min: 20, words: 150, desc: "Grafik, jadval yoki diagrammani tavsiflang" },
  2: { name: 'Task 2', min: 40, words: 250, desc: "Berilgan mavzu bo'yicha insho yozing" }
};
const LINKERS = ['however', 'moreover', 'furthermore', 'in addition', 'therefore', 'consequently', 'as a result', 'for example', 'for instance', 'in conclusion', 'to sum up', 'overall', 'nevertheless', 'on the other hand', 'in contrast', 'firstly', 'secondly', 'finally', 'although', 'whereas', 'while', 'by contrast', 'in particular'];
const STOP = new Set('that this with from have they their there which were been will would about into than then them these those what when your also more most some such only other over very much many each both while where after before because'.split(' '));

const load = () => { try { return JSON.parse(localStorage.getItem(KEY)) || { runs: [] }; } catch (e) { return { runs: [] }; } };
const save = d => { try { localStorage.setItem(KEY, JSON.stringify(d)); } catch (e) { /* to'lgan xotira */ } };
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const wordsOf = s => (s.match(/[A-Za-z0-9][A-Za-z0-9'-]*/g) || []);
const fmt = sec => { sec = Math.max(0, Math.round(sec)); return String(Math.floor(sec / 60)).padStart(2, '0') + ':' + String(sec % 60).padStart(2, '0'); };

let timer = 0;
function stop() { clearInterval(timer); timer = 0; }
window.addEventListener('hashchange', () => { if (!location.hash.startsWith('#/ielts')) stop(); });

function injectCSS() {
  if (document.getElementById('ielts-css')) return;
  const s = document.createElement('style'); s.id = 'ielts-css';
  s.textContent = `
.iel{max-width:1040px;margin:0 auto;padding:6px 0 40px}
.iel h1{margin:0 0 4px;font-size:28px;letter-spacing:-.02em} .iel>p{margin:0 0 22px;color:var(--mut)}
.iel .i-tk{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:14px}
.iel .i-tc{display:flex;flex-direction:column;gap:8px;text-align:left;padding:20px;border-radius:20px;border:1px solid var(--line);background:var(--surf);color:inherit;transition:.2s;cursor:pointer}
.iel .i-tc:hover{background:var(--surf2);transform:translateY(-2px)} .iel .i-tc.on{border-color:var(--acc);box-shadow:0 0 0 1px var(--acc) inset}
.iel .i-tc b{font-size:20px} .iel .i-tc span{color:var(--mut);font-size:14px} .iel .i-tc em{font-style:normal;font-weight:700;font-size:13px;color:var(--acc)}
.iel .i-row{display:flex;gap:12px;flex-wrap:wrap;align-items:center;margin:18px 0}
.iel .i-chk{display:flex;gap:8px;align-items:center;color:var(--mut);font-size:14px}
.iel .i-hist{margin-top:28px;display:grid;gap:8px} .iel .i-hist h3{margin:0 0 4px;font-size:15px;color:var(--mut);text-transform:uppercase;letter-spacing:.06em}
.iel .i-hr{display:flex;justify-content:space-between;gap:12px;padding:12px 16px;border-radius:14px;background:var(--surf);font-size:14px} .iel .i-hr b{font-weight:800} .iel .i-hr span{color:var(--mut)}
.iel .i-bar{display:flex;align-items:center;justify-content:space-between;gap:12px;padding:12px 16px;border-radius:16px;background:var(--surf);border:1px solid var(--line);margin-bottom:14px}
.iel .i-bar .i-tm{font:800 26px var(--fm);letter-spacing:.02em} .iel .i-bar .i-tm.warn{color:var(--warn,#f5b83d)} .iel .i-bar .i-tm.bad{color:var(--bad,#fb7185)}
.iel .i-bar .i-wc{display:flex;flex-direction:column;align-items:flex-end;gap:6px;min-width:150px} .iel .i-bar .i-wc b{font-size:15px}
.iel .i-pb{height:6px;width:150px;border-radius:6px;background:var(--surf2);overflow:hidden} .iel .i-pb u{display:block;height:100%;width:0;background:var(--grad);transition:width .2s}
.iel .i-ex{display:grid;grid-template-columns:minmax(0,5fr) minmax(0,7fr);gap:14px;align-items:start}
.iel .i-pr{padding:18px;border-radius:18px;background:var(--surf);border:1px solid var(--line);line-height:1.6;font-size:15px}
.iel .i-pr h3{margin:0 0 8px;font-size:16px} .iel .i-pr ul{margin:10px 0 0;padding-left:18px;color:var(--mut);font-size:14px}
.iel textarea{min-height:420px;width:100%;padding:16px;border-radius:18px;border:1px solid var(--line);background:var(--surf);color:var(--fg);font:500 17px/1.6 var(--fb);resize:vertical}
.iel textarea:focus{outline:2px solid color-mix(in srgb,var(--acc) 55%,transparent);outline-offset:0}
.iel .i-fo{display:flex;justify-content:space-between;align-items:center;margin-top:12px;gap:12px;flex-wrap:wrap} .iel .i-fo small{color:var(--mut)}
.iel .i-res{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:12px;margin:18px 0}
.iel .i-st{padding:16px;border-radius:16px;background:var(--surf);border:1px solid var(--line);text-align:center} .iel .i-st b{display:block;font:800 28px var(--fb)} .iel .i-st span{color:var(--mut);font-size:12px;text-transform:uppercase;letter-spacing:.06em;font-weight:700}
.iel .i-st.ok b{color:var(--ok,#34d399)} .iel .i-st.no b{color:var(--bad,#fb7185)}
.iel .i-tips{display:grid;gap:8px;margin:0;padding:0;list-style:none} .iel .i-tips li{padding:12px 16px;border-radius:14px;background:var(--surf);font-size:14.5px;line-height:1.5}
.iel .i-txt{margin:16px 0;padding:16px;border-radius:16px;background:var(--surf);border:1px solid var(--line);white-space:pre-wrap;line-height:1.7;color:var(--mut);font-size:15px;max-height:260px;overflow:auto}
@media(max-width:820px){.iel .i-tk{grid-template-columns:1fr}.iel .i-ex{grid-template-columns:1fr}.iel .i-res{grid-template-columns:repeat(2,minmax(0,1fr))}.iel textarea{min-height:300px}.iel .i-bar{flex-wrap:wrap}}`;
  document.head.appendChild(s);
}

function promptHTML(task, idx) {
  if (task === 1) {
    const p = T1_PROMPTS[idx], k = p.data.indexOf(': '), head = p.data.slice(0, k), items = p.data.slice(k + 2).split(' | ');
    return `<h3>${esc(p.title)}</h3><p style="margin:0">${esc(p.task)}</p><p style="margin:12px 0 0;font-weight:700;font-size:13px">${esc(head)}</p><ul>${items.map(i => `<li>${esc(i)}</li>`).join('')}</ul>`;
  }
  return `<h3>Task 2</h3><p style="margin:0">${esc(T2_PROMPTS[idx])}</p><ul><li>Fikrlaringizni dalillar va misollar bilan asoslang.</li><li>Kamida 250 so'z yozing.</li></ul>`;
}

export function ielts(app) {
  stop(); injectCSS();
  const data = load();
  let task = 2, pi = 0, strict = true;
  const draft = data.draft && data.draft.end > Date.now() ? data.draft : null;
  if (draft) return exam(app, data, draft.task, draft.pi, draft.strict, draft);
  const view = () => {
    app.innerHTML = `<section class="iel"><h1>IELTS Writing</h1><p>Kompyuterda topshiriladigan imtihon sharoitida yozing: taymer, so'z sanagich, nusxa ko'chirishsiz.</p>
      <div class="i-tk">${[1, 2].map(n => `<button class="i-tc ${task === n ? 'on' : ''}" data-t="${n}"><b>${TASKS[n].name}</b><span>${TASKS[n].desc}</span><em>${TASKS[n].min} daqiqa · kamida ${TASKS[n].words} so'z</em></button>`).join('')}</div>
      <div class="i-row"><label class="i-chk"><input type="checkbox" id="st" ${strict ? 'checked' : ''}> Imtihon sharoiti: nusxa qo'yish va imlo tekshiruvi o'chiq</label></div>
      <button class="btn pri" id="go">Boshlash · ${TASKS[task].min} daqiqa</button>
      ${data.runs.length ? `<div class="i-hist"><h3>Oxirgi urinishlar</h3>${data.runs.slice(-5).reverse().map(r => `<div class="i-hr"><b>${r.task === 1 ? 'Task 1' : 'Task 2'}</b><span>${r.words} so'z · ${r.wpm} so'z/daq · ${r.ok ? 'normadan yuqori' : 'norma yetmadi'}</span><span>${new Date(r.at).toLocaleDateString()}</span></div>`).join('')}</div>` : ''}</section>`;
    app.querySelectorAll('[data-t]').forEach(b => b.onclick = () => { task = +b.dataset.t; view(); });
    app.querySelector('#st').onchange = e => { strict = e.target.checked; };
    app.querySelector('#go').onclick = () => {
      const n = task === 1 ? T1_PROMPTS.length : T2_PROMPTS.length; pi = Math.floor(Math.random() * n);
      const d = { task, pi, strict, start: Date.now(), end: Date.now() + TASKS[task].min * 60000, text: '' };
      data.draft = d; save(data); exam(app, data, task, pi, strict, d);
    };
  };
  view();
}

function exam(app, data, task, pi, strict, d) {
  const T = TASKS[task];
  app.innerHTML = `<section class="iel"><div class="i-bar"><div><b>IELTS Writing · ${T.name}</b><div style="color:var(--mut);font-size:13px">Kamida ${T.words} so'z</div></div>
    <div class="i-tm" id="tm">${fmt((d.end - Date.now()) / 1000)}</div>
    <div class="i-wc"><b id="wc">0 / ${T.words} so'z</b><div class="i-pb"><u id="pb"></u></div></div></div>
    <div class="i-ex"><div class="i-pr">${promptHTML(task, pi)}</div><div><textarea id="ta" ${strict ? 'spellcheck="false" autocorrect="off" autocapitalize="off"' : ''} placeholder="Javobingizni shu yerga yozing..." aria-label="Javob"></textarea>
    <div class="i-fo"><small>${strict ? 'Nusxa qo\'yish o\'chiq: matnni o\'zingiz yozing.' : 'Imtihon sharoiti o\'chiq.'}</small><button class="btn pri" id="sub">Topshirish</button></div></div></div></section>`;
  const ta = app.querySelector('#ta'), tm = app.querySelector('#tm'), wc = app.querySelector('#wc'), pb = app.querySelector('#pb');
  ta.value = d.text || ''; ta.focus();
  let first = d.first || 0, lastSave = 0;
  const upd = () => { const n = wordsOf(ta.value).length; wc.textContent = n + ' / ' + T.words + ' so\'z'; pb.style.width = Math.min(100, n / T.words * 100) + '%'; return n; };
  upd();
  if (strict) ['paste', 'drop'].forEach(ev => ta.addEventListener(ev, e => e.preventDefault()));
  ta.addEventListener('input', () => {
    if (!first && ta.value.trim()) first = Date.now();
    upd(); const now = Date.now();
    if (now - lastSave > 800) { lastSave = now; d.text = ta.value; d.first = first; data.draft = d; save(data); }
  });
  let done = false;
  const finish = auto => {
    if (done) return; done = true; stop();
    const text = ta.value, now = Math.min(Date.now(), d.end), used = (now - d.start) / 1000, typed = first ? Math.max(5, (now - first) / 1000) : used;
    const n = wordsOf(text).length, run = { task, words: n, secs: Math.round(used), wpm: Math.round(n / (typed / 60)), ok: n >= T.words, at: Date.now() };
    data.runs.push(run); data.runs = data.runs.slice(-30); delete data.draft; save(data);
    result(app, data, task, text, run, auto);
  };
  app.querySelector('#sub').onclick = () => { if (!ta.value.trim() || confirm('Javobni topshirasizmi?')) finish(false); };
  const tick = () => {
    const left = (d.end - Date.now()) / 1000; tm.textContent = fmt(left);
    tm.className = 'i-tm' + (left < 60 ? ' bad' : left < 300 ? ' warn' : '');
    if (left <= 0) finish(true);
  };
  timer = setInterval(tick, 500); tick();
}

function result(app, data, task, text, run, auto) {
  const T = TASKS[task], ws = wordsOf(text), n = ws.length;
  const sents = (text.match(/[^.!?]+[.!?]+/g) || (text.trim() ? [text] : [])).length || 1;
  const low = text.toLowerCase(); const used = LINKERS.filter(l => new RegExp('\\b' + l + '\\b').test(low));
  const freq = {}; ws.map(w => w.toLowerCase()).filter(w => w.length > 4 && !STOP.has(w)).forEach(w => freq[w] = (freq[w] || 0) + 1);
  const rep = Object.entries(freq).filter(([, c]) => c >= 4).sort((a, b) => b[1] - a[1]).slice(0, 4);
  const tips = [];
  tips.push(n >= T.words ? `So'z soni normada: ${n} (kerak: ${T.words}).` : `So'z yetmadi: ${n} ta, kamida ${T.words} ta kerak. Yana ${T.words - n} so'z qo'shing.`);
  tips.push(used.length >= 4 ? `Bog'lovchi so'zlar yaxshi ishlatilgan (${used.length} xil): ${used.slice(0, 6).join(', ')}.` : `Bog'lovchi so'zlar kam (${used.length}). Moreover, However, As a result kabilarni ko'proq ishlating.`);
  const avg = n / sents; tips.push(avg > 28 ? `Gaplar uzun (o'rtacha ${avg.toFixed(0)} so'z). Qisqaroq gaplar o'qishni yengillashtiradi.` : avg < 10 ? `Gaplar juda qisqa (o'rtacha ${avg.toFixed(0)} so'z). Murakkabroq gaplar qo'shing.` : `Gap uzunligi yaxshi: o'rtacha ${avg.toFixed(0)} so'z.`);
  if (rep.length) tips.push(`Takrorlangan so'zlar: ${rep.map(([w, c]) => w + ' (' + c + ')').join(', ')}. Sinonimlar ishlating.`);
  if (task === 2 && !/\bin conclusion\b|\bto sum up\b|\boverall\b/.test(low)) tips.push(`Xulosa belgisi topilmadi. Oxirgi xatboshini "In conclusion, ..." bilan boshlang.`);
  if (task === 1 && !/\boverall\b/.test(low)) tips.push(`Task 1 da umumiy xulosa ("Overall, ...") bo'lishi shart.`);
  app.innerHTML = `<section class="iel"><h1>${T.name}: natija</h1><p>${auto ? 'Vaqt tugadi, javob avtomatik topshirildi.' : 'Javob topshirildi.'}</p>
    <div class="i-res"><div class="i-st ${run.ok ? 'ok' : 'no'}"><b>${n}</b><span>so'z (kerak ${T.words})</span></div><div class="i-st"><b>${fmt(run.secs)}</b><span>sarflangan vaqt</span></div><div class="i-st"><b>${run.wpm}</b><span>so'z/daqiqa</span></div><div class="i-st"><b>${sents}</b><span>gap</span></div></div>
    <ul class="i-tips">${tips.map(x => `<li>${esc(x)}</li>`).join('')}</ul>
    <div class="i-txt">${esc(text) || '(javob yozilmadi)'}</div>
    <div class="i-row"><button class="btn pri" id="again">Yana urinish</button><a class="btn" href="#/">Darslarga</a></div></section>`;
  app.querySelector('#again').onclick = () => ielts(app);
}
