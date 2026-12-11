/* Klaviatura tartiblari. Har tartib: tugma kodi (event.code) -> [oddiy, shift] belgi.
   Tugma o'rni bo'yicha (fizik) ishlaydi: foydalanuvchi qaysi tilda yozayotgan bo'lmasin,
   tartib shu jadvaldan olinadi, shuning uchun tizimga alohida klaviatura o'rnatish shart emas. */

// Qatorlar: [kod, ...] (QWERTY jismoniy joylashuvi)
export const ROWS = [
  ['Backquote','Digit1','Digit2','Digit3','Digit4','Digit5','Digit6','Digit7','Digit8','Digit9','Digit0','Minus','Equal'],
  ['KeyQ','KeyW','KeyE','KeyR','KeyT','KeyY','KeyU','KeyI','KeyO','KeyP','BracketLeft','BracketRight','Backslash'],
  ['KeyA','KeyS','KeyD','KeyF','KeyG','KeyH','KeyJ','KeyK','KeyL','Semicolon','Quote'],
  ['KeyZ','KeyX','KeyC','KeyV','KeyB','KeyN','KeyM','Comma','Period','Slash']
];

// Barmoqlar: lp,lr,lm,li (chap kichik, nomsiz, o'rta, ko'rsatkich), ri,rm,rr,rp (o'ng), th (bosh barmoq)
const F = {
  Backquote:'lp',Digit1:'lp',Digit2:'lr',Digit3:'lm',Digit4:'li',Digit5:'li',Digit6:'ri',Digit7:'ri',Digit8:'rm',Digit9:'rr',Digit0:'rp',Minus:'rp',Equal:'rp',
  KeyQ:'lp',KeyW:'lr',KeyE:'lm',KeyR:'li',KeyT:'li',KeyY:'ri',KeyU:'ri',KeyI:'rm',KeyO:'rr',KeyP:'rp',BracketLeft:'rp',BracketRight:'rp',Backslash:'rp',
  KeyA:'lp',KeyS:'lr',KeyD:'lm',KeyF:'li',KeyG:'li',KeyH:'ri',KeyJ:'ri',KeyK:'rm',KeyL:'rr',Semicolon:'rp',Quote:'rp',
  KeyZ:'lp',KeyX:'lr',KeyC:'lm',KeyV:'li',KeyB:'li',KeyN:'ri',KeyM:'ri',Comma:'rm',Period:'rr',Slash:'rp',
  Space:'th'
};
export const FINGER_NAME = {
  lp:'chap kichik barmoq', lr:'chap nomsiz barmoq', lm:'chap o\'rta barmoq', li:'chap ko\'rsatkich barmoq',
  ri:'o\'ng ko\'rsatkich barmoq', rm:'o\'ng o\'rta barmoq', rr:'o\'ng nomsiz barmoq', rp:'o\'ng kichik barmoq', th:'bosh barmoq'
};
export const ROW_NAME = ['raqamlar qatori','yuqori qator','bosh qator','pastki qator'];

// Qator satrlari (har belgi = bitta tugma): oddiy / shift
function build(base, shift, extra) {
  const map = {};
  ROWS.forEach((row, r) => row.forEach((code, i) => {
    if (code === 'Backslash' && r === 1) return;
    map[code] = [base[r][i] || '', shift[r][i] || ''];
  }));
  if (extra) Object.assign(map, extra);
  map.Space = [' ', ' '];
  return map;
}

// ---- 1) Lotin (hozirgi): QWERTY; o' va g' = harf + apostrof ----
const LAT = build(
  ['`1234567890-=', 'qwertyuiop[]', "asdfghjkl;'", 'zxcvbnm,./'],
  ['~!@#$%^&*()_+', 'QWERTYUIOP{}', 'ASDFGHJKL:"', 'ZXCVBNM<>?'],
  { Backslash: ['\\', '|'] }
);

// ---- 2) Yangi alifbo (2026): sh=ş, ch=ç, o'=ö, g'=ğ ----
const NEW = build(
  ['`1234567890-=', 'qwertyuiopğ]', "asdfghjklş'", 'zxcvbnmöç.'],
  ['~!@#$%^&*()_+', 'QWERTYUIOPĞ}', 'ASDFGHJKLŞ"', 'ZXCVBNMÖÇ,'],
  { Backslash: ['?', '/'] }
);

// ---- 3) Kirill: ЙЦУКЕН + ў қ ғ ҳ ----
const CYR = build(
  ['ғ1234567890-=', 'йцукенгшўзхъ', 'фқвапролджэ', 'ячсмитҳбю.'],
  ['Ғ!"№;%:?*()_+', 'ЙЦУКЕНГШЎЗХЪ', 'ФҚВАПРОЛДЖЭ', 'ЯЧСМИТҲБЮ,'],
  { Backslash: ['ё', 'Ё'] }
);

export const LAYOUTS = {
  lotin:  { id: 'lotin',  name: 'Lotin',        sub: "o' va g' apostrof bilan",   map: LAT, script: 'lat' },
  yangi:  { id: 'yangi',  name: 'Yangi alifbo', sub: 'ş ç ö ğ (2026)',            map: NEW, script: 'new' },
  english:{ id: 'english',name: 'English',      sub: 'IELTS Writing uchun',       map: LAT, script: 'en' },
  kirill: { id: 'kirill', name: 'Кирилл',       sub: 'ў қ ғ ҳ',                   map: CYR, script: 'cyr' }
};

// Qo'shimcha ma'lumotlar: kod bo'yicha va belgi bo'yicha qidirish jadvallari
for (const L of Object.values(LAYOUTS)) {
  L.char = {};            // belgi -> {code, shift}
  L.fingerOf = code => F[code] || 'th';
  for (const [code, [b, s]] of Object.entries(L.map)) {
    if (b && !L.char[b]) L.char[b] = { code, shift: false };
    if (s && s !== b && !L.char[s]) L.char[s] = { code, shift: true };
  }
  L.rowOf = code => ROWS.findIndex(r => r.includes(code));
}
export function fingerOf(code) { return F[code] || 'th'; }
