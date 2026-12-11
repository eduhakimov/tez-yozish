/* O'zbekcha matn bazasi va yozuv o'tkazgichlar sinovi */
import test from 'node:test';
import assert from 'node:assert/strict';
import { WORDS, MAQOLLAR, GAPLAR, HIKOYALAR, ISMLAR, MULOQOT, SANALAR, MAVZULAR, toNew, toCyr } from '../js/words.js';
import { LAYOUTS } from '../js/layouts.js';

const all = [...MAQOLLAR, ...GAPLAR, ...HIKOYALAR, ...ISMLAR, ...MULOQOT, ...SANALAR, ...MAVZULAR.map(m => m[1])];

test("so'zlar: takrorsiz, kichik harf, faqat lotin harfi, apostrof va defis", () => {
  assert.ok(WORDS.length > 450, "so'zlar kam: " + WORDS.length);
  assert.equal(new Set(WORDS).size, WORDS.length);
  for (const w of WORDS) assert.match(w, /^[a-z]+(['-][a-z]+)*'?$/, 'noto\'g\'ri so\'z: ' + w);
});

test("matnlar: takrorsiz, bosh harf bilan boshlanadi, tinish belgisi bilan tugaydi, ikki bo'shliq yo'q", () => {
  for (const arr of [MAQOLLAR, GAPLAR, HIKOYALAR, ISMLAR, MULOQOT, SANALAR]) {
    assert.equal(new Set(arr).size, arr.length, 'takror bor');
    for (const t of arr) {
      assert.match(t, /^[A-Z]/, 'bosh harf: ' + t);
      assert.match(t, /[.!?]$/, 'tinish: ' + t);
      assert.ok(!/\s{2}| ,|\.\./.test(t), 'bo\'shliq/tinish xatosi: ' + t);
      assert.ok(!/[ʻʼ‘’`]/.test(t), 'apostrof faqat oddiy bo\'lsin: ' + t);
    }
  }
});

test('lotin -> yangi alifbo: ş ç ö ğ, tutuq saqlanadi', () => {
  assert.equal(toNew("shahar choy o'g'il"), 'şahar çoy öğil');
  assert.equal(toNew("Shoshilmang, CHIROYLI"), 'Şoşilmang, ÇİROYLI'.replace('İ', 'I'));
  assert.equal(toNew("ma'no, ta'lim"), "ma'no, ta'lim");
  assert.equal(toNew("Toshkent O'zbekiston G'ijduvon"), 'Toşkent Özbekiston Ğijduvon');
});

test('lotin -> kirill: asosiy qoidalar', () => {
  const C = {
    "shahar": 'шаҳар', "choy": 'чой', "o'g'il": 'ўғил', "yo'l": 'йўл', "yo'q": 'йўқ', "yoz": 'ёз', "yangi": 'янги',
    "yaxshi": 'яхши', "yulduz": 'юлдуз', "ertaga": 'эртага', "kecha": 'кеча', "ma'no": 'маъно', "ba'zan": 'баъзан',
    "e'lon": 'эълон', "tong": 'тонг', "mehmon": 'меҳмон', "hech": 'ҳеч', "qalam": 'қалам', "xona": 'хона',
    "poyezd": 'поезд', "sayohat": 'саёҳат', "ayol": 'аёл', "g'oya": 'ғоя', "ishchi": 'ишчи', "she'r": 'шеър',
    "Samarqand": 'Самарқанд', "Toshkent": 'Тошкент', "O'zbekiston": 'Ўзбекистон', "Yoqut": 'Ёқут', "tuya": 'туя',
    "universitet": 'университет', "akademiya": 'академия', "oila": 'оила', "ota-ona": 'ота-она', "Navro'z": 'Наврўз'
  };
  for (const [l, c] of Object.entries(C)) assert.equal(toCyr(l), c, l);
});

test("yangi va kirill matnda lotin qoldig'i yo'q", () => {
  for (const t of all) {
    const n = toNew(t), c = toCyr(t);
    assert.ok(!/sh|ch|o'|g'|Sh|Ch|SH|CH|O'|G'/.test(n), 'yangi: ' + n);
    assert.ok(!/[A-Za-z]/.test(c), 'kirill: ' + c);
  }
});

test("barcha matn uch yozuvda ham to'liq yoziladi (tugma bor)", () => {
  for (const id of ['lotin', 'yangi', 'kirill']) {
    const L = LAYOUTS[id];
    for (const t of [...WORDS, ...all]) {
      const x = L.script === 'new' ? toNew(t) : L.script === 'cyr' ? toCyr(t) : t;
      for (const ch of x) assert.ok(ch === ' ' || L.char[ch], `${id}: "${ch}" yozib bo'lmaydi (${t})`);
    }
  }
});
