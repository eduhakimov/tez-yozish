/* Interfeys tillari. Mashq matnlari har doim o'zbekcha; bu yerda faqat tugma va izohlar. */
const D = {
uz: {
  brand: 'Tez yozish', nav_lessons: 'Darslar', nav_test: 'Sinov', nav_free: 'Erkin matn', nav_stats: 'Natijalar', nav_set: 'Sozlamalar',
  hero_t: 'Klaviaturada tez va xatosiz yozishni o\'rganing', hero_s: "O'zbek tilida mashq: lotin, yangi alifbo va kirill. Bosqichma-bosqich darslar, yulduzlar va xatolar tahlili.",
  cont: 'Davom etish', start: 'Boshlash', layout_t: 'Yozuv va tartibni tanlang', lessons_n: '{a}/{b} dars', stars_n: '{n} yulduz',
  locked: 'Oldingi darsni tugating', unlock_hint: 'Davom etish uchun oldingi darsdan kamida 1 yulduz oling.',
  back: 'Orqaga', restart: 'Qayta boshlash', press_any: 'Boshlash uchun bosing', focus_hint: "Yozish uchun shu yerni bosing",
  new_keys: 'Yangi tugmalar', go: 'Boshlash', go_hint: 'Enter yoki tugmani bosing',
  wpm: "so'z/daq", acc: 'Aniqlik', errs: 'Xato', time: 'Vaqt', speed: 'Tezlik', chars: 'Belgi',
  res_t: 'Natija', retry: 'Qayta urinish', next: 'Keyingi dars', to_lessons: 'Darslar', goal: "Maqsad: {n} so'z/daq",
  weak_t: "Eng ko'p xato qilingan belgilar", tips_t: 'Maslahat', no_err: "Xatosiz! Ajoyib.", failed: "Aniqlik 80% dan past: qayta urinib ko'ring.",
  pass: "O'tdi", test_t: 'Vaqtli sinov', test_s: 'Vaqt tugaguncha yozing: tezlik va aniqlik hisoblanadi.', dur: 'Davomiyligi', kind: 'Matn turi',
  k_soz: "So'zlar", k_maqol: 'Maqollar', k_gap: 'Gaplar', k_hikoya: 'Hikoyalar', sec_n: '{n} soniya',
  free_t: 'Erkin matn', free_s: "O'z matningizni kiriting va shu bilan mashq qiling.", free_ph: 'Matnni shu yerga yozing yoki joylashtiring…', convert: "Lotin matnni tanlangan yozuvga o'tkazish",
  free_skip: '{n} ta belgi tanlangan klaviaturada yozib bo\'lmagani uchun olib tashlandi.', free_min: 'Kamida bir nechta so\'z kiriting.',
  stats_t: 'Natijalar', best: 'Eng yaxshi', avg: "O'rtacha (oxirgi 10)", total_time: 'Jami vaqt', sessions: 'Mashqlar', hist: 'Tarix', weak_all: 'Zaif tugmalar', no_hist: "Hali natija yo'q. Birinchi darsni boshlang!",
  set_t: 'Sozlamalar', s_lang: 'Interfeys tili', s_theme: 'Mavzu', dark: "Qorong'i", light: "Yorug'", s_kb: 'Ekran klaviaturasi', s_hands: "Qo'l ko'rsatmasi", s_sound: 'Tovush', s_size: 'Matn o\'lchami',
  s_input: 'Kiritish usuli', in_phys: "Tugma o'rni bo'yicha (tavsiya)", in_char: 'Belgi bo\'yicha (tizim klaviaturasi)', s_unlock: 'Barcha darslarni ochish',
  s_data: "Ma'lumotlar", s_exp: 'Nusxa olish', s_imp: 'Tiklash', s_reset: "Hammasini o'chirish", reset_q: "Barcha natijalar o'chiriladi. Davom etasizmi?", imp_ph: 'Saqlangan matnni shu yerga joylashtiring',
  s_acc: 'Hisob', acc_soon: "Ro'yxatdan o'tish va bulutda saqlash tez orada qo'shiladi. Hozir natijalar shu qurilmada saqlanadi.",
  caps: 'Caps Lock yoqilgan', input_note: "Kiritish tugma o'rniga qarab hisoblanadi: tizimda boshqa til bo'lsa ham bu tartibda yozasiz.",
  home: 'Bosh sahifa', sound_on: 'Tovush', all_done: "Hamma darslar tugadi! Tabriklaymiz.", main_site: 'Asosiy sayt',
  hand_l: "Chap qo'l", hand_r: "O'ng qo'l"
},
en: {
  brand: 'Touch Typing UZ', nav_lessons: 'Lessons', nav_test: 'Test', nav_free: 'Free text', nav_stats: 'Results', nav_set: 'Settings',
  hero_t: 'Learn to type fast and accurately', hero_s: 'Practice in Uzbek: Latin, the new alphabet and Cyrillic. Step-by-step lessons, stars and mistake analysis.',
  cont: 'Continue', start: 'Start', layout_t: 'Choose script and layout', lessons_n: '{a}/{b} lessons', stars_n: '{n} stars',
  locked: 'Finish the previous lesson', unlock_hint: 'Earn at least 1 star in the previous lesson to continue.',
  back: 'Back', restart: 'Restart', press_any: 'Press any key to start', focus_hint: 'Click here to type',
  new_keys: 'New keys', go: 'Start', go_hint: 'Press Enter or the button',
  wpm: 'WPM', acc: 'Accuracy', errs: 'Errors', time: 'Time', speed: 'Speed', chars: 'Chars',
  res_t: 'Result', retry: 'Try again', next: 'Next lesson', to_lessons: 'Lessons', goal: 'Goal: {n} WPM',
  weak_t: 'Most missed characters', tips_t: 'Tips', no_err: 'No mistakes! Great.', failed: 'Accuracy below 80%: try again.', pass: 'Passed',
  test_t: 'Timed test', test_s: 'Type until time runs out: speed and accuracy are measured.', dur: 'Duration', kind: 'Text type',
  k_soz: 'Words', k_maqol: 'Proverbs', k_gap: 'Sentences', k_hikoya: 'Stories', sec_n: '{n} seconds',
  free_t: 'Free text', free_s: 'Paste your own text and practice with it.', free_ph: 'Type or paste text here…', convert: 'Convert Latin text to the selected script',
  free_skip: '{n} characters were removed because they cannot be typed on this layout.', free_min: 'Enter a few words at least.',
  stats_t: 'Results', best: 'Best', avg: 'Average (last 10)', total_time: 'Total time', sessions: 'Sessions', hist: 'History', weak_all: 'Weak keys', no_hist: 'No results yet. Start the first lesson!',
  set_t: 'Settings', s_lang: 'Interface language', s_theme: 'Theme', dark: 'Dark', light: 'Light', s_kb: 'On-screen keyboard', s_hands: 'Hand guide', s_sound: 'Sound', s_size: 'Text size',
  s_input: 'Input method', in_phys: 'By key position (recommended)', in_char: 'By character (system keyboard)', s_unlock: 'Unlock all lessons',
  s_data: 'Data', s_exp: 'Export', s_imp: 'Import', s_reset: 'Erase everything', reset_q: 'All results will be erased. Continue?', imp_ph: 'Paste exported text here',
  s_acc: 'Account', acc_soon: 'Sign-up and cloud sync are coming soon. For now results are stored on this device.',
  caps: 'Caps Lock is on', input_note: 'Input follows key position, so you type in this layout even if your system uses another language.',
  home: 'Home', sound_on: 'Sound', all_done: 'All lessons complete! Congratulations.', main_site: 'Main site', hand_l: 'Left hand', hand_r: 'Right hand'
},
ru: {
  brand: 'Быстрая печать', nav_lessons: 'Уроки', nav_test: 'Тест', nav_free: 'Свой текст', nav_stats: 'Результаты', nav_set: 'Настройки',
  hero_t: 'Научитесь быстро и без ошибок печатать', hero_s: 'Тренировка на узбекском: латиница, новый алфавит и кириллица. Уроки по шагам, звёзды и разбор ошибок.',
  cont: 'Продолжить', start: 'Начать', layout_t: 'Выберите письменность и раскладку', lessons_n: '{a}/{b} уроков', stars_n: '{n} звёзд',
  locked: 'Завершите предыдущий урок', unlock_hint: 'Получите хотя бы 1 звезду в предыдущем уроке.',
  back: 'Назад', restart: 'Заново', press_any: 'Нажмите любую клавишу', focus_hint: 'Нажмите здесь, чтобы печатать',
  new_keys: 'Новые клавиши', go: 'Начать', go_hint: 'Нажмите Enter или кнопку',
  wpm: 'WPM', acc: 'Точность', errs: 'Ошибки', time: 'Время', speed: 'Скорость', chars: 'Знаки',
  res_t: 'Результат', retry: 'Ещё раз', next: 'Следующий урок', to_lessons: 'Уроки', goal: 'Цель: {n} WPM',
  weak_t: 'Чаще всего ошибались в', tips_t: 'Совет', no_err: 'Без ошибок! Отлично.', failed: 'Точность ниже 80%: попробуйте ещё раз.', pass: 'Пройдено',
  test_t: 'Тест на время', test_s: 'Печатайте, пока не истечёт время.', dur: 'Длительность', kind: 'Тип текста',
  k_soz: 'Слова', k_maqol: 'Пословицы', k_gap: 'Предложения', k_hikoya: 'Рассказы', sec_n: '{n} сек.',
  free_t: 'Свой текст', free_s: 'Вставьте свой текст и тренируйтесь на нём.', free_ph: 'Введите или вставьте текст…', convert: 'Преобразовать латиницу в выбранную письменность',
  free_skip: 'Удалено знаков: {n} (их нельзя набрать в этой раскладке).', free_min: 'Введите хотя бы несколько слов.',
  stats_t: 'Результаты', best: 'Лучший', avg: 'Средний (последние 10)', total_time: 'Всего времени', sessions: 'Занятий', hist: 'История', weak_all: 'Слабые клавиши', no_hist: 'Пока нет результатов. Начните первый урок!',
  set_t: 'Настройки', s_lang: 'Язык интерфейса', s_theme: 'Тема', dark: 'Тёмная', light: 'Светлая', s_kb: 'Экранная клавиатура', s_hands: 'Подсказка рук', s_sound: 'Звук', s_size: 'Размер текста',
  s_input: 'Способ ввода', in_phys: 'По положению клавиши (рекомендуется)', in_char: 'По символу (системная раскладка)', s_unlock: 'Открыть все уроки',
  s_data: 'Данные', s_exp: 'Экспорт', s_imp: 'Импорт', s_reset: 'Стереть всё', reset_q: 'Все результаты будут удалены. Продолжить?', imp_ph: 'Вставьте сюда сохранённый текст',
  s_acc: 'Аккаунт', acc_soon: 'Регистрация и облачное сохранение скоро появятся. Пока результаты хранятся на этом устройстве.',
  caps: 'Включён Caps Lock', input_note: 'Ввод определяется положением клавиши: вы печатаете в этой раскладке, даже если в системе другой язык.',
  home: 'Главная', sound_on: 'Звук', all_done: 'Все уроки пройдены! Поздравляем.', main_site: 'Основной сайт', hand_l: 'Левая рука', hand_r: 'Правая рука'
}
};
let lang = 'uz';
export function setLang(l) { lang = D[l] ? l : 'uz'; document.documentElement.lang = lang; }
export function detectLang(saved) {
  if (saved && D[saved]) return saved;
  try { const s = localStorage.getItem('eduhakimov.lang'); if (s && D[s]) return s; } catch (e) { /* */ }
  return 'uz';
}
export const LANGS = [['uz', "O'zbekcha"], ['en', 'English'], ['ru', 'Русский']];
export function t(k, v) {
  let s = (D[lang] && D[lang][k]) || D.uz[k] || k;
  if (v) for (const x in v) s = s.replace('{' + x + '}', v[x]);
  return s;
}
export function add(lang, obj) { Object.assign(D[lang], obj); }
