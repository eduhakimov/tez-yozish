/* Avtomatik sinovlar: node --test tests/  (brauzersiz, faqat sof modullar) */
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
import { LAYOUTS } from '../js/layouts.js';
import { buildCourse, testText, dynamicText } from '../js/curriculum.js';
import { Session, starsFor } from '../js/engine.js';

const IDS = Object.keys(LAYOUTS);
const typable = (L, ch) => ch === ' ' || ch === '\n' || !!L.char[ch];

test('tartiblar: har bir belgi uchun tugma bor', () => {
  for (const id of IDS) {
    const L = LAYOUTS[id];
    assert.ok(Object.keys(L.char).length > 30, id + ': belgilar kam');
    for (const [ch, o] of Object.entries(L.char)) assert.ok(o.code, `${id}: "${ch}" kodsiz`);
  }
});

for (const id of IDS) {
  test(`kurs (${id}): butunlik`, () => {
    const c = buildCourse(id), L = LAYOUTS[id];
    assert.ok(c.lessons.length > 60, 'darslar kam');
    const ids = new Set();
    for (const l of c.lessons) {
      assert.ok(!ids.has(l.id), 'takroriy id: ' + l.id); ids.add(l.id);
      assert.ok(l.title && l.type, 'sarlavhasiz dars: ' + l.id);
      if (l.type === 'game' || l.type === 'guide') continue;
      if (l.dynamic) continue;
      assert.ok(l.text && l.text.length >= 10, `${l.id}: matn juda qisqa`);
      assert.ok(!/\s{2,}/.test(l.text) && l.text === l.text.trim(), `${l.id}: ortiqcha bo'shliq`);
      for (const ch of l.text) assert.ok(typable(L, ch), `${id}/${l.id}: "${ch}" (U+${ch.codePointAt(0).toString(16)}) yozib bo'lmaydi`);
      assert.ok(l.goal > 0, `${l.id}: maqsad yo'q`);
    }
  });
  test(`kurs (${id}): bir xil natija (urug'langan)`, () => {
    const a = buildCourse(id).lessons.map(l => l.text).join('|');
    assert.equal(a, buildCourse(id).lessons.map(l => l.text).join('|'));
  });
  for (const kind of ['soz', 'maqol', 'gap', 'hikoya']) {
    test(`sinov matni (${id}/${kind})`, () => {
      const L = LAYOUTS[id], t = testText(id, kind, 7001);
      assert.ok(t.length > 300, 'qisqa');
      for (const ch of t) assert.ok(typable(L, ch), `"${ch}" yozib bo'lmaydi`);
    });
  }
}

test('dinamik matn: tarixsiz null, tarix bilan yozilishi mumkin matn', () => {
  assert.equal(dynamicText('lotin', { keys: {}, pairs: {} }), null);
  const keys = { a: { n: 20, e: 8, ms: 9000, c: 12 }, s: { n: 20, e: 1, ms: 3000, c: 19 } };
  const t = dynamicText('lotin', { keys, pairs: { as: { n: 10, e: 5, ms: 4000, c: 5 } } });
  assert.ok(t && t.length > 10);
  for (const ch of t) assert.ok(typable(LAYOUTS.lotin, ch));
});

test('Session: tezlik va aniqlik', () => {
  const s = new Session('salom dunyo');
  let t = 1000; for (const ch of 'salom dunyo') s.type(ch, (t += 200));
  const r = s.stats(t);
  assert.ok(s.done); assert.equal(r.errors, 0); assert.equal(Math.round(r.acc), 100);
  assert.ok(r.wpm > 20 && r.wpm < 80, 'wpm=' + r.wpm);
});

test('Session: xatoda to\'xtash va xato hisobi', () => {
  const s = new Session('abc');
  assert.equal(s.type('x', 10).ok, false); assert.equal(s.pos, 0); assert.equal(s.errors, 1);
  s.type('a', 20); assert.equal(s.pos, 1);
  assert.ok(s.stats(30).real < 100);
});

test('Session: Backspace rejimi', () => {
  const s = new Session('abc', { block: false });
  s.type('a', 10); s.type('x', 20); assert.equal(s.pos, 2);
  assert.ok(s.back()); s.type('b', 30); s.type('c', 40);
  assert.ok(s.done); assert.equal(s.stats(50).fixes, 1);
});

test('Session: vaqt chegarasi', () => {
  const s = new Session('a'.repeat(500), { limit: 30 });
  s.type('a', 1000); assert.ok(!s.tick(20000)); assert.ok(s.tick(32000));
  assert.ok(s.elapsed(99999) <= 30);
});

test('yulduz: xatosiz tez natija ko\'proq yulduz oladi', () => {
  const mk = (gap, wrong) => { const s = new Session('a'.repeat(60)); let t = 0; for (let i = 0; i < 60; i++) s.type(i < wrong ? 'z' : 'a', (t += gap)); while (!s.done) s.type('a', (t += gap)); return s; };
  assert.ok(starsFor(mk(100, 0), 20, { len: 60 }) >= starsFor(mk(100, 12), 20, { len: 60 }));
  assert.ok(starsFor(mk(100, 0), 20, { len: 60 }) >= starsFor(mk(1500, 0), 20, { len: 60 }));
});

test('oflayn kesh: sw.js dagi barcha fayllar mavjud', () => {
  const sw = readFileSync(new URL('../sw.js', import.meta.url), 'utf8');
  const files = [...sw.matchAll(/'([^']+\.(?:js|css|html|svg|webmanifest|png))'/g)].map(m => m[1]);
  assert.ok(files.length > 15);
  for (const f of files) assert.ok(existsSync(new URL('../' + f, import.meta.url)), 'yo\'q: ' + f);
});

test('js/ dagi har bir modul sw.js keshida', () => {
  const sw = readFileSync(new URL('../sw.js', import.meta.url), 'utf8');
  for (const f of ['app', 'pro', 'store', 'engine', 'run', 'kbd', 'curriculum', 'layouts', 'words', 'progress', 'strings', 'i18n', 'fx', 'scenes', 'rain', 'cloud', 'firebase-config'])
    assert.ok(sw.includes(`js/${f}.js`), f + '.js keshda emas');
});
