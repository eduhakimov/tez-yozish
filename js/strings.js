/* Yangi interfeys matnlari (uz / en / ru). */
import { add } from './i18n.js';

add('uz', {
  nav_game: "O'yin", eyebrow: "3 ta yozuv · o'zbekcha mashq", h_a: 'Tez yoz.', h_b: 'Xatosiz yoz.',
  hero_s2: "Lotin, yangi alifbo va kirilldagi o'zbekcha darslar. Yulduz yig'ing, seriyani saqlang, tezlikni oshiring.",
  streak: 'Seriya', day_n: '{n} kun', level: 'Daraja', xp: 'XP', today: 'Bugun', goal_min: '{a}/{b} daq', best_wpm: 'Eng tez',
  modes: 'Rejimlar', m_test: 'Vaqtli sinov', m_test_d: '30–120 soniyada tezligingizni o\'lchang', m_game: "So'z yomg'iri", m_game_d: "Tushayotgan so'zlarni yerga tushmasdan yozing",
  m_free: 'Erkin matn', m_free_d: "O'z matningiz bilan mashq", m_stats: 'Natijalar', m_stats_d: "Grafik va zaif tugmalar",
  road: "Yo'l xaritasi", you_here: 'Siz shu yerda', st_done: 'tayyor',
  hi1: 'Salom! Bugun 5 daqiqa mashq qilamizmi?', hi2: 'Seriyani uzmaylik!', hi3: "Zo'r ketyapsiz, davom eting!", hi4: 'Yangi rekord uchun tayyormisiz?',
  combo: 'Kombo', xp_gain: '+{n} XP', lvl_up: 'Yangi daraja!', lvl_n: '{n}-daraja', badge_new: 'Yangi nishon', speed_curve: 'Tezlik grafigi',
  rank_1: 'Boshlovchi', rank_2: 'Shogird', rank_3: 'Tezkor', rank_4: 'Usta', rank_5: 'Ustoz', rank_6: 'Afsona',
  b_first: 'Birinchi qadam', b_first_d: 'Birinchi darsni tugatdingiz', b_s5: 'Mukammal', b_s5_d: '5 yulduzli dars', b_w30: 'Tezkor 30', b_w30_d: "Daqiqasiga 30 so'zdan oshdi",
  b_w50: 'Tezkor 50', b_w50_d: "Daqiqasiga 50 so'zdan oshdi", b_w80: 'Chaqmoq', b_w80_d: "Daqiqasiga 80 so'zdan oshdi", b_a100: 'Xatosiz', b_a100_d: "100% aniqlik (kamida 30 belgida)",
  b_st3: 'Seriya 3', b_st3_d: '3 kun ketma-ket', b_st7: 'Seriya 7', b_st7_d: '7 kun ketma-ket', b_l10: '10 dars', b_l10_d: '10 ta dars tugatildi', b_l50: '50 dars', b_l50_d: '50 ta dars tugatildi',
  b_game: "So'z ovchisi", b_game_d: "O'yinda 20 ball", badges: 'Nishonlar', none_yet: "Hali yo'q",
  g_title: "So'z yomg'iri", g_s: "So'zlar tushmoqda: yerga tushishidan oldin yozing. 3 ta jon bor.", g_start: "O'yinni boshlash", g_score: 'Ball', g_lives: 'Jon', g_over: "O'yin tugadi", g_best: 'Rekord', g_again: 'Yana', g_new_hi: 'Yangi rekord!',
  daily: 'Kunlik maqsad', goal_set: 'Maqsad (daqiqa)', install: "Ilovani o'rnatish"
});
add('en', {
  nav_game: 'Game', eyebrow: '3 scripts · Uzbek practice', h_a: 'Type fast.', h_b: 'Type clean.',
  hero_s2: 'Uzbek lessons in Latin, the new alphabet and Cyrillic. Collect stars, keep your streak, raise your speed.',
  streak: 'Streak', day_n: '{n} days', level: 'Level', xp: 'XP', today: 'Today', goal_min: '{a}/{b} min', best_wpm: 'Best',
  modes: 'Modes', m_test: 'Timed test', m_test_d: 'Measure your speed in 30–120 seconds', m_game: 'Word rain', m_game_d: 'Type falling words before they hit the ground',
  m_free: 'Free text', m_free_d: 'Practice with your own text', m_stats: 'Results', m_stats_d: 'Charts and weak keys',
  road: 'Roadmap', you_here: 'You are here', st_done: 'done',
  hi1: 'Hi! Shall we practise for 5 minutes today?', hi2: "Let's keep the streak alive!", hi3: "You're doing great, keep going!", hi4: 'Ready for a new record?',
  combo: 'Combo', xp_gain: '+{n} XP', lvl_up: 'Level up!', lvl_n: 'Level {n}', badge_new: 'New badge', speed_curve: 'Speed curve',
  rank_1: 'Rookie', rank_2: 'Apprentice', rank_3: 'Swift', rank_4: 'Master', rank_5: 'Sensei', rank_6: 'Legend',
  b_first: 'First step', b_first_d: 'Finished your first lesson', b_s5: 'Perfect', b_s5_d: 'A 5-star lesson', b_w30: 'Swift 30', b_w30_d: 'Over 30 WPM',
  b_w50: 'Swift 50', b_w50_d: 'Over 50 WPM', b_w80: 'Lightning', b_w80_d: 'Over 80 WPM', b_a100: 'Flawless', b_a100_d: '100% accuracy (30+ characters)',
  b_st3: 'Streak 3', b_st3_d: '3 days in a row', b_st7: 'Streak 7', b_st7_d: '7 days in a row', b_l10: '10 lessons', b_l10_d: '10 lessons finished', b_l50: '50 lessons', b_l50_d: '50 lessons finished',
  b_game: 'Word hunter', b_game_d: 'Score 20 in the game', badges: 'Badges', none_yet: 'None yet',
  g_title: 'Word rain', g_s: 'Words are falling: type them before they land. You have 3 lives.', g_start: 'Start game', g_score: 'Score', g_lives: 'Lives', g_over: 'Game over', g_best: 'Best', g_again: 'Again', g_new_hi: 'New record!',
  daily: 'Daily goal', goal_set: 'Goal (minutes)', install: 'Install app'
});
add('ru', {
  nav_game: 'Игра', eyebrow: '3 письменности · практика узбекского', h_a: 'Печатай быстро.', h_b: 'Печатай чисто.',
  hero_s2: 'Уроки узбекского на латинице, новом алфавите и кириллице. Собирайте звёзды, держите серию, повышайте скорость.',
  streak: 'Серия', day_n: '{n} дн.', level: 'Уровень', xp: 'XP', today: 'Сегодня', goal_min: '{a}/{b} мин', best_wpm: 'Рекорд',
  modes: 'Режимы', m_test: 'Тест на время', m_test_d: 'Измерьте скорость за 30–120 секунд', m_game: 'Словесный дождь', m_game_d: 'Печатайте падающие слова, пока они не упали',
  m_free: 'Свой текст', m_free_d: 'Тренировка на своём тексте', m_stats: 'Результаты', m_stats_d: 'Графики и слабые клавиши',
  road: 'Карта пути', you_here: 'Вы здесь', st_done: 'готово',
  hi1: 'Привет! Потренируемся сегодня 5 минут?', hi2: 'Не прервём серию!', hi3: 'Отлично получается, продолжайте!', hi4: 'Готовы к новому рекорду?',
  combo: 'Комбо', xp_gain: '+{n} XP', lvl_up: 'Новый уровень!', lvl_n: 'Уровень {n}', badge_new: 'Новый значок', speed_curve: 'График скорости',
  rank_1: 'Новичок', rank_2: 'Ученик', rank_3: 'Быстрый', rank_4: 'Мастер', rank_5: 'Наставник', rank_6: 'Легенда',
  b_first: 'Первый шаг', b_first_d: 'Пройден первый урок', b_s5: 'Идеально', b_s5_d: 'Урок на 5 звёзд', b_w30: 'Быстрый 30', b_w30_d: 'Больше 30 WPM',
  b_w50: 'Быстрый 50', b_w50_d: 'Больше 50 WPM', b_w80: 'Молния', b_w80_d: 'Больше 80 WPM', b_a100: 'Безошибочно', b_a100_d: '100% точность (от 30 знаков)',
  b_st3: 'Серия 3', b_st3_d: '3 дня подряд', b_st7: 'Серия 7', b_st7_d: '7 дней подряд', b_l10: '10 уроков', b_l10_d: 'Пройдено 10 уроков', b_l50: '50 уроков', b_l50_d: 'Пройдено 50 уроков',
  b_game: 'Охотник за словами', b_game_d: '20 очков в игре', badges: 'Значки', none_yet: 'Пока нет',
  g_title: 'Словесный дождь', g_s: 'Слова падают: успейте набрать их. У вас 3 жизни.', g_start: 'Начать игру', g_score: 'Очки', g_lives: 'Жизни', g_over: 'Игра окончена', g_best: 'Рекорд', g_again: 'Ещё', g_new_hi: 'Новый рекорд!',
  daily: 'Цель дня', goal_set: 'Цель (минуты)', install: 'Установить приложение'
});

add('uz', { nav_rank: 'Reyting', acc_off: "Bulutga saqlash hali ulanmagan (Firebase sozlanmagan).", acc_in: 'Google bilan kirish', acc_or: 'yoki email bilan', acc_email: 'Email', acc_pass: 'Parol (kamida 6 belgi)', acc_login: 'Kirish', acc_new: "Ro'yxatdan o'tish", acc_out: 'Chiqish', acc_reset: 'Parolni tiklash', acc_sent: 'Tiklash xati yuborildi', acc_err: 'Xatolik: ma\u2019lumotlarni tekshiring', acc_hi: 'Salom', acc_sync: 'Saqlanmoqda...', acc_ok: 'Bulutga saqlandi', acc_bad: 'Ulanishda xato', rk_t: 'Reyting', rk_d: 'Eng ko\u2019p XP yig\u2019ganlar', rk_login: 'Reytingda qatnashish uchun hisobga kiring', rk_empty: "Hali hech kim yo'q. Birinchi bo'ling!", rk_you: 'Siz', rk_go: 'Hisobga kirish' });
add('en', { nav_rank: 'Ranking', acc_off: 'Cloud sync is not connected yet (Firebase not configured).', acc_in: 'Sign in with Google', acc_or: 'or with email', acc_email: 'Email', acc_pass: 'Password (6+ chars)', acc_login: 'Sign in', acc_new: 'Sign up', acc_out: 'Sign out', acc_reset: 'Reset password', acc_sent: 'Reset email sent', acc_err: 'Error: check your details', acc_hi: 'Hi', acc_sync: 'Saving...', acc_ok: 'Saved to cloud', acc_bad: 'Connection error', rk_t: 'Leaderboard', rk_d: 'Top XP earners', rk_login: 'Sign in to join the leaderboard', rk_empty: 'Nobody yet. Be the first!', rk_you: 'You', rk_go: 'Sign in' });
add('ru', { nav_rank: 'Рейтинг', acc_off: 'Облако пока не подключено (Firebase не настроен).', acc_in: 'Войти через Google', acc_or: 'или по email', acc_email: 'Email', acc_pass: 'Пароль (от 6 символов)', acc_login: 'Войти', acc_new: 'Регистрация', acc_out: 'Выйти', acc_reset: 'Сбросить пароль', acc_sent: 'Письмо отправлено', acc_err: 'Ошибка: проверьте данные', acc_hi: 'Привет', acc_sync: 'Сохранение...', acc_ok: 'Сохранено в облаке', acc_bad: 'Ошибка соединения', rk_t: 'Рейтинг', rk_d: 'Лидеры по XP', rk_login: 'Войдите, чтобы участвовать в рейтинге', rk_empty: 'Пока никого. Будьте первым!', rk_you: 'Вы', rk_go: 'Войти' });

add('uz', { look_t: "Ko'rinish", s_accent: 'Rang uslubi', s_scene: 'Fon sahnasi', s_motion: 'Harakatli animatsiyalar', auto: 'Avto', lv_lock: '{n}-daraja', ob_t: 'Xush kelibsiz!', ob_s: 'Interfeys tili va yozuv turini tanlang. Keyin istalgan vaqtda o\u2019zgartirish mumkin.', ob_lang: 'Interfeys tili', ob_script: 'Qaysi alifboda yozasiz?', ob_go: 'Boshlash', lv_page: 'Darajalar', lv_next: 'Keyingi mukofot', lv_reward: 'Mukofot', lv_you: 'Siz shu yerdasiz', lv_xp: '{n} XP kerak', lv_all: 'Barcha mukofotlar ochilgan', lv_open: 'Ochildi', lv_new: 'Yangi mukofot ochildi', lv_use: "Sozlamalarda yoqing", gm_rain: "So'z yomg'iri", gm_plane: 'Samolyot', gm_rain_d: "So'zlar tepadan tushadi", gm_plane_d: 'Dushman dronlar sizga uchib keladi', pl_s: "Dronlar uchib kelmoqda: samolyotga yetmasdan so'zni yozib urib tushiring. 3 ta jon bor.", pl_title: 'Samolyot', pick_game: "O'yinni tanlang", st_done: 'Tugallandi', st_open: "Ochish", st_soon: 'Keyinroq', site_back: 'Asosiy sayt' });
add('en', { look_t: 'Appearance', s_accent: 'Accent color', s_scene: 'Background scene', s_motion: 'Motion animations', auto: 'Auto', lv_lock: 'Level {n}', ob_t: 'Welcome!', ob_s: 'Pick your interface language and writing system. You can change them any time.', ob_lang: 'Interface language', ob_script: 'Which alphabet do you type in?', ob_go: 'Start', lv_page: 'Levels', lv_next: 'Next reward', lv_reward: 'Reward', lv_you: 'You are here', lv_xp: '{n} XP needed', lv_all: 'All rewards unlocked', lv_open: 'Unlocked', lv_new: 'New reward unlocked', lv_use: 'Turn it on in Settings', gm_rain: 'Word rain', gm_plane: 'Airplane', gm_rain_d: 'Words fall from the sky', gm_plane_d: 'Enemy drones fly at you', pl_s: 'Drones are incoming: shoot them down by typing their word before they reach your plane. You have 3 lives.', pl_title: 'Airplane', pick_game: 'Choose a game', st_done: 'Completed', st_open: 'Open', st_soon: 'Later', site_back: 'Main site' });
add('ru', { look_t: 'Оформление', s_accent: 'Цвет', s_scene: 'Фон', s_motion: 'Анимации движения', auto: 'Авто', lv_lock: 'Ур. {n}', ob_t: 'Добро пожаловать!', ob_s: 'Выберите язык интерфейса и алфавит. Потом можно изменить.', ob_lang: 'Язык интерфейса', ob_script: 'На каком алфавите печатаете?', ob_go: 'Начать', lv_page: 'Уровни', lv_next: 'Следующая награда', lv_reward: 'Награда', lv_you: 'Вы здесь', lv_xp: 'Нужно {n} XP', lv_all: 'Все награды открыты', lv_open: 'Открыто', lv_new: 'Новая награда', lv_use: 'Включите в настройках', gm_rain: 'Словесный дождь', gm_plane: 'Самолёт', gm_rain_d: 'Слова падают сверху', gm_plane_d: 'Вражеские дроны летят на вас', pl_s: 'Дроны летят: сбивайте их, печатая слово, пока они не долетели. 3 жизни.', pl_title: 'Самолёт', pick_game: 'Выберите игру', st_done: 'Пройден', st_open: 'Открыть', st_soon: 'Позже', site_back: 'Главный сайт' });

add('uz', { b_perfect: 'Mukammal tezlik', b_perfect_d: 'Maqsaddan 2,5 baravar tez va deyarli xatosiz', b_cert: 'Sertifikat egasi', b_cert_d: 'Yozish sinovidan sertifikat oldingiz' });
add('en', { b_perfect: 'Perfect speed', b_perfect_d: '2.5x the goal, nearly flawless', b_cert: 'Certified', b_cert_d: 'Earned a typing certificate' });
add('ru', { b_perfect: 'Идеальная скорость', b_perfect_d: 'В 2,5 раза быстрее цели без ошибок', b_cert: 'Сертификат', b_cert_d: 'Получен сертификат' });

add('uz', { nav_more: 'Yana', more_d: 'Batafsil', nav_a11y: 'Qulaylik', mob_note: 'Telefonda ekran tugmalarini bosib mashq qilasiz. Tez yozishni o\u2018rganish uchun kompyuter klaviaturasi kerak.' });
add('en', { nav_more: 'More', more_d: 'Details', nav_a11y: 'Accessibility', mob_note: 'On a phone you practise by tapping the on-screen keys. To learn fast typing you need a computer keyboard.' });
add('ru', { nav_more: 'Ещё', more_d: 'Подробнее', nav_a11y: 'Доступность', mob_note: 'На телефоне вы тренируетесь, нажимая клавиши на экране. Для быстрой печати нужна клавиатура компьютера.' });

add('uz', { st_all: 'Umumiy', st_keys: 'Klaviatura', st_hist: 'Tarix', st_14: 'Oxirgi 14 kun', st_none: "Hali natija yo'q. Bir dars yozing, natijalar shu yerda paydo bo'ladi.", st_go: 'Darsni boshlash', u_wpm: "so'z/daq", g_lang: 'Til va yozuv', g_prac: 'Mashq', g_sound: 'Ovoz', g_more: "Qo'shimcha", s_script: 'Yozuv' });
add('en', { st_all: 'Overview', st_keys: 'Keyboard', st_hist: 'History', st_14: 'Last 14 days', st_none: 'No results yet. Finish a lesson and they will appear here.', st_go: 'Start a lesson', u_wpm: 'WPM', g_lang: 'Language and script', g_prac: 'Practice', g_sound: 'Sound', g_more: 'More', s_script: 'Script' });
add('ru', { st_all: 'Общее', st_keys: 'Клавиатура', st_hist: 'История', st_14: 'Последние 14 дней', st_none: 'Результатов пока нет. Пройдите урок, и они появятся здесь.', st_go: 'Начать урок', u_wpm: 'сл/мин', g_lang: 'Язык и письменность', g_prac: 'Практика', g_sound: 'Звук', g_more: 'Дополнительно', s_script: 'Письменность' });
