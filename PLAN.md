# Tez yozish: jarayon va interfeys rejasi

Bu hujjat keyingi ishlarni bajaruvchi (Claude Sonnet yoki odam) uchun yozilgan. Har bir vazifa mustaqil: nima qilinadi, qaysi faylda, qachon "tayyor" hisoblanadi. Tartib bo'yicha bajaring, har bosqichdan keyin push qiling.

Asos: 2026-12-11 dagi ko'rik. Sayt 1280×800 va 390×844 o'lchamda suratga olinib ko'rildi (bosh sahifa, ko'rsatma-dars, yozish darsi, natija oynasi, Natijalar, Sozlamalar, Sinov, telefonda dars). O'yinlar, Reyting, Erkin matn, Mundarija, Qulaylik, joylashtirish testi va yorug' mavzu suratda ko'rilmagan: ularni tegishli bosqichda birinchi marta ko'rib chiqing.

**Holat (11.12.2026):** 1.1, 1.2, 2.1, 2.2, 2.3, 2.4 bajarildi (natija oynasi, telefonda ekran tugmalari bilan yozish, telefon sarlavhasi, pastki menyu). M3 (3.1–3.4) va 1.8 ham bajarildi: qaytgan o'quvchiga yon karta ("Davom etish", maqsad, seriya, daraja), yozuv chipi, darslar katakchalar to'rida. M4 (4.1–4.5) va 1.4, 1.5, 1.7, 1.9 ham bajarildi: Sozlamalar olti kartada, Natijalar uch bo'limda. M5 dan 5.2–5.5 va 1.3 ham bajarildi (ko'rsatma rasmlari, store sinovlari, fokus halqasi, Lighthouse: qulaylik 98, SEO 100). 5.1 ham bajarildi: shriftlar `fonts/` da (8 ta woff2, 124 KB), Google Fonts havolasi olib tashlandi. Qolganlari: 1.6, 2.5, M6.

---

## 1. Ish jarayoni (har vazifa uchun bir xil)

1. **O'qing:** vazifadagi fayl va funksiyani oching. `js/app.js` sahifalar (`home`, `lesson`, `guideLesson`, `finishLesson`, `test`, `runFree`, `stats`, `settings`, `outline`, `placement`), `js/pro.js` statistika va sertifikat, `js/run.js` yozish jarayoni (`TypingRun`), `js/kbd.js` ekran klaviaturasi, `css/app.css` barcha uslub.
2. **O'zgartiring:** faqat shu vazifaga tegishli joyni. Yangi kutubxona qo'shilmaydi (sof HTML/CSS/JS).
3. **Sinov:** `node --test tests/` — hammasi o'tishi shart. Sof mantiq o'zgarsa (`engine`, `curriculum`, `store`), shu faylga sinov qo'shing.
4. **Ko'z bilan tekshiring:** mahalliy server `python -m http.server 8790 --bind 127.0.0.1` (loyiha papkasidan), keyin surat oling: **1366×768** (eng ko'p uchraydigan noutbuk) va **390×844** (telefon). Suratni o'zingiz oching va qarang; DOM tekshiruvi yetarli emas.
5. **Push:** `sw.js` dagi `V` raqamini oshiring, commit, `git push origin main`, so'ng jonli saytda `sw.js` yangi versiyani berayotganini `curl` bilan tekshiring.

### Bilib qo'yish kerak bo'lgan tuzoqlar
- **Git muallifi sozlanmagan.** Har commit: `git -c user.name="Bahtiyorjon Hakimov" -c user.email="..." commit -m "..."`. Hech qachon `--amend` ishlatmang: oldingi safar u pushed commitni o'zgartirib yubordi.
- **Brauzer keshi.** `python http.server` da CSS/JS eskisi qolib ketadi. Tekshirishdan oldin `fetch(fayl, {cache:'reload'})` qiling yoki manzilga `?r=N` qo'shing.
- **Qulflangan darslar.** Dars manziliga to'g'ridan-to'g'ri o'tish uchun `localStorage['tezyozish.v1'].settings.unlock = true` qiling.
- **Tugma bosishni taqlid qilish:** `document.activeElement.dispatchEvent(new KeyboardEvent('keydown', {code:'KeyF', key:'f', bubbles:true}))`. Dars matni: `(await import('./js/curriculum.js')).buildCourse('lotin').byId.h1a.text`.
- **Playwright suratlari** loyiha papkasiga emas, ota papkaga (`Saytlar/`) tushadi. Ishdan keyin `_shots/` va `.playwright-mcp/` ni o'chiring, repoga qo'shmang.
- **`hidden` atributi.** `css/app.css` oxirida `[hidden]{display:none!important}` bor. Uni olib tashlamang: usiz `display` berilgan har qanday yashirin element ko'rinib qoladi.

---

## 2. Dizayn qoidalari

Hozirgi uslub saqlanadi; maqsad uni izchil qilish, qayta chizish emas.

| Narsa | Qiymat |
|---|---|
| Fon | `#0a0c14`, ustida bitta yumshoq rangli tuman (sahna) |
| Urg'u gradienti | `#a78bfa → #6d8bff → #22d3ee` (`--grad`) |
| Shrift | Manrope (matn), JetBrains Mono (yoziladigan matn va raqamlar) |
| Burchak | karta 18–20px, tugma 12–14px, chip to'liq yumaloq |
| Bo'shliq | 4 / 8 / 12 / 16 / 24 / 32 / 48 px. Boshqa qiymat ishlatilmaydi |

1. **Bir ekranda bitta gradientli tugma.** U ekranning asosiy harakati. Qolganlari kulrang.
2. **Asosiy harakat doim ko'rinadi.** Hech bir oynada "Keyingi" tugmasi uchun aylantirish kerak bo'lmasin.
3. **O'quvchi tili.** Auditoriya maktab o'quvchisi. Atama emas, oddiy so'z: 5-bo'limdagi lug'atga qarang. Qavs ichida inglizcha yozilmaydi.
4. **Bir ekranda ko'pi bilan uchta katta raqam.** Qolgani "Batafsil" ostida.
5. **Bo'sh holat ham dizayn.** Ma'lumot yo'q joyda bir jumla va bitta tugma turadi ("Birinchi darsni boshlash").
6. **Sana:** `11.12.2026`. Tezlik birligi o'zbekchada: `so'z/daq`.

---

## 3. Bosqichlar

### M1. Ko'zga tashlanadigan xatolar (1 kun)

| # | Muammo | Yechim | Tayyor belgisi |
|---|---|---|---|
| 1.1 | **Natija oynasi ekranga sig'maydi.** 800px balandlikda yulduzlar, 6 ta raqam, XP, daraja, mukofot va nishonlar ustma-ust; "Keyingi dars" tugmasi pastda ko'rinmaydi. | `finishLesson` (app.js:282) va `runFree` dagi oyna: tepada maskot + yulduzlar; **3 ta raqam** (Tezlik, Aniqlik, Vaqt); XP chizig'i; yangi daraja/mukofot/nishon bitta qatorli chiplar; `<details>Batafsil</details>` ichida xato soni, birinchi urinishdagi aniqlik, o'rtacha tezlik, zaif tugmalar. Tugmalar qatori oynaning pastiga yopishgan (`position:sticky; bottom:0`), oyna `max-height: calc(100dvh - 32px)`, ichi aylanadi. | 1366×768 da oyna ochilganda "Keyingi dars" ko'rinadi; Enter uni bosadi. |
| 1.2 | **Atamalar:** "WPM (ATS)", "Profil (PTS)", "Real aniqlik", "Xatoda to'xtash (block on error)", "(Keyboard Mastery)", "(Finger Mastery)". | 5-bo'limdagi lug'at bo'yicha almashtiring: `app.js`, `pro.js`, `strings.js`. Natijalar sahifasidagi ATS/PTS izohi o'chiriladi. | Saytda `ATS`, `PTS`, `block on error`, `Mastery` so'zlari qolmaydi (`grep`). |
| 1.3 | **Ko'rsatma-darsda keraksiz narsalar:** "0 WPM / 100% / 0 xato" qatori va klaviatura turibdi, garchi hech narsa yozilmasa ham. | `guideLesson` (app.js:241) da statistika qatori, klaviatura, qo'llar va asboblar paneli yashiriladi. Faqat rasm, matn, nuqtalar, "Davom etish". | `#/dars/lotin/g1` da klaviatura va raqamlar yo'q. |
| 1.4 | **Natijalar sahifasida kartalar ichki bo'shliqsiz:** "33.7" chap chetga yopishgan. | Shu kartalar sinfiga `padding:16px` (natija oynasidagi `.res` kartalari bilan bir xil ko'rinish). | Raqam chetdan 16px ichkarida. |
| 1.5 | **Sana amerikacha:** `12/11/2026`. | `pro.js` ga `fmtDate(ts)` → `dd.mm.yyyy`; barcha `toLocaleDateString()` shunga almashtiriladi. | Tarix va rekordlarda `11.12.2026`. |
| 1.6 | **Bo'sh joy tugmasi** yoritilganda kulrang, boshqa tugmalar rangli. | `.key[data-code=Space]` yoritilganda ham `--acc` ishlatsin. | Navbat bo'sh joyga kelganda u gradient rangda. |
| 1.7 | **"Eng sekin harflar"** ikki harf bilan ham chiqadi va chalg'itadi. | Kamida 6 ta harfda ma'lumot bo'lganda ko'rsatiladi, aks holda bo'sh holat matni. | Birinchi darsdan keyin bo'lim yo'q. |
| 1.8 | **Bosh sahifadagi bo'sh quti** (tugmalar ostida, ichida faqat kursor). | `home()` da nima ekanini aniqlang. Demo yozuv bo'lsa, harakat o'chiq bo'lganda ham tayyor matn ko'rinsin; ishlamasa olib tashlang. | Quti yo matn ko'rsatadi, yo yo'q. |
| 1.9 | **Faoliyat ustunlari** (Natijalar, 14 kun) sarlavhasiz. | "Oxirgi 14 kun" sarlavhasi, ustun ustida daqiqa (`title`). | Sarlavha bor. |

### M2. Dars ekrani va telefon (2–3 kun)

| # | Muammo | Yechim | Tayyor belgisi |
|---|---|---|---|
| 2.1 | **Dars 768px balandlikka sig'maydi:** qo'llar ekrandan pastda, har darsda aylantirish kerak. | To'rtta katta raqam kartasi o'rniga sarlavha ostida bitta ixcham qator (tezlik · aniqlik · xato · vaqt). Klaviatura o'lchami balandlikka bog'lanadi: `--u: clamp(30px, (100dvh - 420px) / 6, 46px)`. | 1366×768 da sarlavha, matn, klaviatura va qo'llar aylantirishsiz ko'rinadi. |
| 2.2 | **Telefonda yozib bo'lmaydi:** klaviatura yashirin, faqat matn va raqamlar turibdi. | Sensorli qurilmada (`pointer:coarse`) ekran klaviaturasi **bosiladigan** bo'ladi. `kbd.js`: har `.key` ga `pointerdown` → `TypingRun.process(belgi, kod)` (run.js:41 dagi yo'l bilan bir xil). Shift tugmasi bir bosishlik almashtirgich. Tugma eni: `--u: calc((100vw - 16px) / 14.6)`, balandligi kamida 40px. Yon holatda (landscape) klaviatura butun eniga yoyiladi. Qo'llar rasmi telefonda ko'rsatilmaydi. `index.html` dagi "jismoniy klaviatura kerak" eslatmasi "Telefonda ekran tugmalarini bosib mashq qilasiz; tez yozish uchun kompyuter klaviaturasi kerak" ga o'zgaradi. | 390×844 da darsni ekran tugmalari bilan oxirigacha yozib, natija oynasini ko'rish mumkin. |
| 2.3 | **Telefonda dars sarlavhasi "5. …"** ga qisqarib qolgan, 6 ta asbob tugmasi joy olgan. | 600px dan torroqda: sarlavha to'liq, ikkinchi qatorda; asboblardan faqat "qayta" va "sozlama" qoladi, qolganlari sozlama oynasi ichiga. | Sarlavha to'liq o'qiladi. |
| 2.4 | **Telefonda menyu** yon tomonga aylanadi, "O'yin" yarmi kesilgan. | 700px dan torroqda pastki panel: Darslar · Sinov · O'yin · Natijalar · Yana. Yuqorida faqat logotip, seriya va daraja. Fikr tugmasi (`#fbtn`) panel ustiga ko'tariladi. | Pastki panel 5 ta belgi bilan, hech narsa kesilmaydi. |
| 2.5 | **Yuqori menyu 7 ta band.** | Kompyuterda: Darslar · Sinov · O'yin · Natijalar, o'ngda "Yana" (Erkin matn, Mundarija, Qulaylik) va sozlama belgisi. "Reyting" Firebase ulanmaguncha yashirin. | Menyuda 4 band + "Yana". |

### M3. Bosh sahifa (1–2 kun)

Hozir bosh sahifada yo'l xaritasigacha 5 ta bo'lim bor, xaritaning o'zi esa 1280px ekranda 640px tor ustunda turibdi.

- **3.1 Qaytgan o'quvchi uchun ixcham tepa qism.** Kamida bitta dars tugatilgan bo'lsa, reklama sarlavhasi ("Tez yoz. Xatosiz yoz.") o'rniga: "Davom etish: 5. Takror: F va J" katta tugmasi, yonida kunlik maqsad halqasi va seriya. Yangi kelgan odamga hozirgi katta sarlavha qoladi.
- **3.2 Yozuv va til tanlovi sahifadan olinadi.** U bir marta tanlanadi (birinchi kirish oynasi) va Sozlamalarda bor. Sarlavhada faqat joriy yozuv chipi qoladi ("Lotin ▾"), bosilganda almashtirish menyusi.
- **3.3 "Rejimlar" to'rtta kartasi olib tashlanadi:** ular menyuni takrorlaydi.
- **3.4 Yo'l xaritasi keng.** 1100px dan keng ekranda ikki ustun: chapda yopishib turadigan kartada daraja, seriya, kunlik maqsad, "Joylashtirish testi"; o'ngda bosqichlar butun eniga. Ochiq bosqichda darslar ilon izi emas, **katakchalar to'ri** (har qatorda 6–8 ta dumaloq): raqam, yulduzlar, qulf. Hozirgi ilon izida yozuvlar bog'lovchi chiziq ustiga tushib qolgan.
- **Tayyor belgisi:** 1366×768 da qaytgan o'quvchi birinchi ekranda "Davom etish" tugmasi va joriy bosqich darslarini ko'radi.

### M4. Sozlamalar va Natijalar (1–2 kun)

- **4.1 Sozlamalar guruhlanadi.** Hozir 20 ta band bitta uzun ro'yxatda. Kartalar: **Til va yozuv** (interfeys tili, yozuv, kiritish usuli) · **Ko'rinish** (mavzu, rang, fon, animatsiya, klaviatura uslubi, matn o'lchami) · **Mashq** (xatoda to'xtash, kunlik maqsad, ekran klaviaturasi, qo'llar, qo'l rejimi) · **Ovoz** (tovush, ovozli yo'l-yo'riq) · **Ma'lumotlar** (ism, faylga saqlash, fayldan tiklash, hammasini o'chirish, ilovani o'rnatish) · **Qo'shimcha** (barcha darslarni ochish, qulaylik rejimlari, joylashtirish testi).
- **4.2 Zaxira tugmalari birlashtiriladi.** "Nusxa olish" va "Tiklash" (matn maydoni orqali) olib tashlanadi; "Faylga saqlash" va "Fayldan tiklash" qoladi.
- **4.3 Natijalar uchta bo'limga:** *Umumiy* (3 ta raqam, taraqqiyot grafigi, 14 kun, nishonlar) · *Klaviatura* (issiqlik xaritasi, barmoqlar, sekin harflar) · *Tarix* (rekordlar, urinishlar, sertifikatlar). Sahifa tepasida chiplar bilan almashtiriladi.
- **4.4 Mashq vaqti:** oltita katta karta o'rniga bitta qator: "Bugun 4 daq · 7 kunda 26 daq · Jami 3 soat".
- **4.5 Bo'sh holatlar:** grafik, tarix va sertifikat bo'limlarida bir jumla + "Darsni boshlash" tugmasi.

### M5. Sifat va mustaqillik (1–2 kun)

- **5.1 Shriftlar o'z domenimizdan.** Manrope (500–800) va JetBrains Mono (500–700) `woff2` fayllari `fonts/` ga, `@font-face` bilan, `sw.js` keshiga. Google Fonts havolasi olib tashlanadi. *Fayl yuklab olish uchun egasidan ruxsat so'rang.*
- **5.2 Ko'rsatma rasmlari.** Hozirgi tayoqcha odam juda sodda. Uchta rasm bir uslubda qayta chiziladi (`pro.js` → `guideArt`): 2.5px yumaloq chiziq, bitta gradientli urg'u, stol va monitor bilan; qo'l joylashuvi rasmida F va J tugmalari yoritilgan.
- **5.3 Sinovlar:** `store.js` uchun (`localStorage` o'rniga soxta obyekt bilan): import/eksport, eski ma'lumotni ochish, eng yaxshi natijani saqlash.
- **5.4 O'lchov:** Chrome Lighthouse — Tezlik ≥ 90, Qulaylik ≥ 95, SEO = 100. Klaviatura bilan butun sayt bo'ylab yurib chiqish (Tab, Enter, Esc): fokus halqasi hamma joyda ko'rinsin.
- **5.5 Yorug' mavzu va boshqa sahnalar** suratda ko'rib chiqiladi; kontrast yetmagan joylar tuzatiladi.

### M6. Odamlar bilan sinov (egasi bajaradi)

- 5–10 o'quvchi, har biri 15 daqiqa, yordamsiz. Kuzatiladi: birinchi darsni topdimi, natija oynasidan keyin nima qildi, qayerda to'xtab qoldi.
- O'zbek tili o'qituvchisi `js/words.js` dagi so'z, maqol va hikoyalarni o'qib chiqadi.
- Firebase kalitlari `js/firebase-config.js` ga kiritiladi; shundan keyin "Reyting" menyuga qaytadi.

---

## 4. Ataylab qilinmaydigan ishlar

- `app.js` ni ko'p faylga bo'lish: foyda kam, sindirish xavfi katta. Faqat yangi katta qism (masalan sensorli klaviatura) alohida faylga yoziladi.
- Freymvork yoki yig'uvchi (React, Vite). Sayt 240 KB va tez; bu afzallik.
- O'qituvchi paneli, Dvorak/Colemak, video darslar: server yoki alohida kontent kerak, hozir emas.

---

## 5. Lug'at (interfeys matni)

| Hozir | Bo'lishi kerak |
|---|---|
| WPM, WPM (ATS) | Tezlik, birligi `so'z/daq` (en: WPM, ru: сл/мин) |
| Profil (PTS), Profil tezligi | O'rtacha tezlik |
| Real aniqlik | Birinchi urinishdagi aniqlik |
| Xatoda to'xtash (block on error) | Xatoda to'xtash |
| Klaviatura xaritasi (Keyboard Mastery) | Tugmalar xaritasi |
| Barmoqlar bo'yicha (Finger Mastery) | Barmoqlar |
| Klaviatura qamrovi | O'zlashtirilgan tugmalar |
| Yarim tashlangan | Tugatilmagan urinishlar |
| O'tkazish | O'tkazib yuborish |
| Dinamik mashq | Zaif joylar mashqi |

---

## 6. Qabul ro'yxati (har bosqich oxirida)

- [ ] `node --test tests/` o'tdi
- [ ] 1366×768 va 390×844 suratlari ko'rildi, yon tomonga aylanish yo'q
- [ ] Konsolda xato yo'q
- [ ] Yangi matnlar uch tilda (`strings.js`: uz, en, ru)
- [ ] Bir ekranda bitta gradientli tugma
- [ ] `sw.js` versiyasi oshirildi, jonli saytda yangi versiya ko'rindi
