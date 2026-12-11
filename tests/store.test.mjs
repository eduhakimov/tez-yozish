/* store.js sinovlari: localStorage o'rniga soxta obyekt (brauzersiz). */
import test from 'node:test';
import assert from 'node:assert/strict';

const KEY = 'tezyozish.v1';
const mem = {};
globalThis.localStorage = { getItem: k => (k in mem ? mem[k] : null), setItem: (k, v) => { mem[k] = String(v); }, removeItem: k => { delete mem[k]; } };
/* modul yuklanishidan oldin eski (to'liq bo'lmagan) ma'lumot qo'yiladi */
mem[KEY] = JSON.stringify({ v: 1, settings: { layout: 'kirill', a11y: { low: true } }, progress: { kirill: { h1a: { stars: 3, wpm: 20, acc: 95, tries: 1 } } }, gm: { xp: 40 } });
const { Store } = await import('../js/store.js');
const L = id => ({ id, title: id });

test('eski ma\'lumot ochiladi va yetishmagan maydonlar to\'ldiriladi', () => {
  const d = Store.data;
  assert.equal(d.settings.layout, 'kirill');
  assert.equal(d.settings.goal, 5, 'yangi sozlama standart qiymat oladi');
  assert.equal(d.settings.a11y.low, true); assert.equal(d.settings.a11y.dys, false);
  assert.equal(d.gm.xp, 40); assert.equal(d.gm.streak, 0);
  assert.deepEqual(d.history, []); assert.deepEqual(d.attempts, []);
  assert.equal(Store.progressOf('kirill').h1a.stars, 3);
  assert.deepEqual(Store.progressOf('lotin'), {});
});

test('dars natijasi: eng yaxshisi saqlanadi, urinishlar sanaladi', () => {
  Store.lessonResult('lotin', L('a1'), { stars: 3, wpm: 22.44, acc: 96.26, errors: 2, sec: 40 });
  Store.lessonResult('lotin', L('a1'), { stars: 2, wpm: 30, acc: 90, errors: 5, sec: 30 });
  let r = Store.progressOf('lotin').a1;
  assert.equal(r.stars, 3); assert.equal(r.wpm, 22.4); assert.equal(r.acc, 96.3); assert.equal(r.tries, 2);
  Store.lessonResult('lotin', L('a1'), { stars: 3, wpm: 25, acc: 97, errors: 1, sec: 35 });
  assert.equal(Store.progressOf('lotin').a1.wpm, 25, 'yulduz teng bo\'lsa tezroq natija olinadi');
  Store.lessonResult('lotin', L('a1'), { stars: 5, wpm: 18, acc: 100, errors: 0, sec: 50 });
  r = Store.progressOf('lotin').a1;
  assert.equal(r.stars, 5); assert.equal(r.wpm, 18); assert.equal(r.tries, 4);
  assert.equal(Store.data.history.length, 4);
  assert.deepEqual(Store.data.last, { layout: 'lotin', lesson: 'a1' });
  assert.equal(JSON.parse(mem[KEY]).progress.lotin.a1.stars, 5, 'localStorage ga yozilgan');
});

test('tarix 300 ta, urinishlar 10 ta bilan cheklanadi', () => {
  for (let i = 0; i < 320; i++) Store.addHistory({ layout: 'lotin', mode: 'sinov', wpm: i, acc: 99, sec: 10 });
  assert.equal(Store.data.history.length, 300);
  assert.equal(Store.data.history.at(-1).wpm, 319);
  for (let i = 0; i < 14; i++) Store.addAttempt({ ref: i });
  assert.equal(Store.data.attempts.length, 10); assert.equal(Store.data.attempts[0].ref, 4);
});

test('tugma statistikasi, mashq vaqti, o\'tkazib yuborish, joylashtirish', () => {
  Store.addKeys('lotin', { f: { n: 10, e: 1, ms: 2000, c: 9 } }); Store.addKeys('lotin', { f: { n: 5, e: 0, ms: 900, c: 5 } });
  assert.deepEqual(Store.data.keys.lotin.f, { n: 15, e: 1, ms: 2900, c: 14 });
  Store.addTime('2026-12-11', 60, 20, 90); Store.addTime('2026-12-11', 30, 0, 40);
  assert.deepEqual(Store.data.practice['2026-12-11'], { typ: 90, learn: 20, tot: 130 });
  Store.addPartial(12); assert.equal(Store.data.partial.n, 1);
  assert.equal(Store.isSkipped('lotin', 'x'), false); Store.skip('lotin', 'x'); assert.equal(Store.isSkipped('lotin', 'x'), true);
  assert.equal(Store.placedIdx('lotin'), undefined); Store.place('lotin', 7); assert.equal(Store.placedIdx('lotin'), 7);
  Store.markDone('lotin', 'g1'); assert.equal(Store.progressOf('lotin').g1.stars, 1);
});

test('eksport va import: ma\'lumot aynan qaytadi, noto\'g\'ri format rad etiladi', () => {
  const txt = Store.exportJSON(), before = JSON.parse(txt);
  Store.reset();
  assert.deepEqual(Store.progressOf('lotin'), {}); assert.equal(Store.data.settings.layout, 'lotin');
  Store.importJSON(txt);
  assert.deepEqual(Store.data.progress, before.progress);
  assert.equal(Store.data.history.length, 300); assert.equal(Store.data.settings.layout, 'kirill');
  assert.throws(() => Store.importJSON('{"v":2}')); assert.throws(() => Store.importJSON('yaroqsiz'));
  assert.throws(() => Store.importJSON('null'));
  assert.equal(Store.data.settings.layout, 'kirill', 'xato importdan keyin ma\'lumot buzilmaydi');
  Store.importJSON(JSON.stringify({ v: 1, settings: { theme: 'light' } }));
  assert.equal(Store.data.settings.theme, 'light'); assert.equal(Store.data.settings.keyboard, true); assert.deepEqual(Store.data.history, []);
});

test('birlashtirish (bulut): har dars bo\'yicha eng yaxshisi, tarix takrorlanmaydi', () => {
  Store.reset();
  Store.lessonResult('lotin', L('a1'), { stars: 3, wpm: 20, acc: 95, errors: 1, sec: 30 });
  const at = Store.data.history[0].at;
  Store.merge({ progress: { lotin: { a1: { stars: 4, wpm: 15, acc: 98, tries: 1 }, a2: { stars: 2, wpm: 12, acc: 90, tries: 1 } } },
    gm: { xp: 500, best: 33, last: '2026-12-10', streak: 4, badges: { first: 1 }, days: { '2026-12-10': 300 } },
    history: [{ at, layout: 'lotin', wpm: 20 }, { at: at - 5000, layout: 'lotin', wpm: 11 }] });
  assert.equal(Store.progressOf('lotin').a1.stars, 4); assert.equal(Store.progressOf('lotin').a2.stars, 2);
  assert.equal(Store.data.gm.xp, 500); assert.equal(Store.data.gm.streak, 4); assert.equal(Store.data.gm.badges.first, 1);
  assert.equal(Store.data.history.length, 2); assert.equal(Store.data.history[0].wpm, 11, 'vaqt bo\'yicha tartiblangan');
  Store.merge({ progress: { lotin: { a1: { stars: 1, wpm: 99 } } }, gm: { xp: 3 } });
  assert.equal(Store.progressOf('lotin').a1.stars, 4, 'yomonroq natija ustidan yozmaydi'); assert.equal(Store.data.gm.xp, 500);
  Store.merge(null);
});

test('obunachilar saqlashda chaqiriladi', () => {
  let n = 0; const off = Store.on(() => n++);
  Store.setting('goal', 10); assert.equal(n, 1); assert.equal(Store.data.settings.goal, 10);
  off(); Store.setting('goal', 15); assert.equal(n, 1);
});
