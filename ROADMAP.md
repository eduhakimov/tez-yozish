# Tez yozish: jonli sayt uchun yo'l xaritasi

## Zarur mahorat va ularning holati
| Soha | Nima kerak | Holat |
|---|---|---|
| Sifat nazorati | Avtomatik sinovlar, CI | `tests/` (27 sinov), `.github/workflows/test.yml` |
| Ishonchlilik | Xatolik xabari, ma'lumotni zaxiralash | Xato paneli, faylga saqlash/tiklash |
| SEO va ulashish | Meta, OG rasm, sitemap, JSON-LD, 404 | Tayyor |
| O'rnatish (PWA) | PNG belgilar, maskable, oflayn kesh | Tayyor (kesh `tez-v6`) |
| Qulaylik | Klaviatura, past ko'rish, disleksiya | Qulaylik sahifasi bor |
| Kontent sifati | O'zbek tili mutaxassisi tekshiruvi | Kerak (matnlarni filolog o'qib chiqsin) |
| Haqiqiy foydalanuvchi sinovi | 5-10 o'quvchi bilan kuzatuv | Kerak |
| Hisob va reyting | Firebase kalitlari | Kalit kutilmoqda |

## Keyingi qadamlar (ustuvorlik bo'yicha)
1. Firebase kalitlarini `js/firebase-config.js` ga kiritish (hisob, bulut sinxronizatsiya, reyting).
2. Telefonlarda yozish uchun ekran klaviaturasi rejimi (hozir faqat jismoniy klaviatura).
3. Matnlarni o'zbek tili o'qituvchisi tekshiruvi; xatolar GitHub issues orqali yig'iladi.
4. O'qituvchi paneli (sinf, o'quvchilar natijalari): server talab qiladi.
5. Shriftlarni o'z domenidan berish (Google Fonts'ga bog'liqlikni olib tashlash).

## Tekshirish
`node --test tests/*.test.mjs` — kurs butunligi (har bir matn yozib bo'ladimi), dvigatel hisobi, oflayn kesh ro'yxati.
Belgilar: `python tools/make-assets.py`.
