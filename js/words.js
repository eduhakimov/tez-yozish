/* O'zbekcha matn bazasi (asl nusxa lotin yozuvida; boshqa yozuvlarga avtomatik o'tkaziladi).
   Hamma matn original. Apostrof ' = o' g' va tutuq belgisi. */

export const WORDS = `ota ona aka uka opa singil bola qiz o'g'il bobo buvi do'st qo'shni odam inson hayot vaqt kun tun soat hafta oy yil bahor yoz kuz qish
kitob daftar qalam maktab o'qituvchi talaba dars bilim ilm so'z gap til yozuv harf savol javob xato to'g'ri mashq natija
uy xona eshik deraza stol stul divan non suv choy osh go'sht sut qatiq meva olma nok uzum anor anjir shaftoli o'rik qovun tarvuz sabzi piyoz kartoshka pomidor bodring
gul daraxt bog' tog' daryo ko'l dengiz yo'l ko'cha shahar qishloq vatan yurt xalq dala bahor osmon yulduz quyosh bulut yomg'ir qor shamol havo yer tosh qum
katta kichik yaxshi yomon chiroyli tez sekin baland past uzun qisqa yangi eski oq qora qizil yashil sariq ko'k kuchli yengil og'ir issiq sovuq toza shirin
mehnat ish ishchi shifokor haydovchi dehqon muhandis dasturchi usta tabib sartarosh o'quvchi rassom shoir yozuvchi
kompyuter klaviatura sichqoncha ekran telefon internet dastur fayl papka tarmoq xabar rasm musiqa kino o'yin sport futbol shaxmat sayohat mehmon bayram
tinchlik do'stlik sevgi quvonch sabr haqiqat adolat odob hurmat mehr g'urur orzu maqsad g'oya fikr kuch kuchsiz imkon tajriba
o'qimoq yozmoq aytmoq kelmoq bormoq ketmoq bermoq olmoq qilmoq bilmoq ko'rmoq eshitmoq turmoq o'tirmoq yurmoq yugurmoq o'ylamoq o'rganmoq o'rgatmoq yashamoq ishlamoq dam
qanday nima kim qayerda qachon nega qancha bitta ikkita uchta to'rtta beshta oltita yettita sakkizta to'qqizta o'nta
men sen u biz siz ular mening sening uning bizning sizning ularning bu shu o'sha har hech ham yoki lekin va bilan uchun kabi
ko'p oz hamma barcha biroz yana juda endi hozir bugun ertaga kecha doim ba'zan hech qachon
tez-tez yozish klaviatura barmoq harakat ritm aniqlik tezlik takror sinov mashqlar yutuq g'alaba o'sish
qo'l ko'z quloq burun og'iz tish bosh yurak oyoq soch yuz
tong kech tush erta oqshom sahar tonggi kechki bahor shahar qadam yo'lak bekat poyezd mashina velosiped samolyot
shokolad qand tuz yog' guruch un tuxum baliq tovuq kabob somsa lagmon manti palov chuchvara
bozor do'kon narx pul sotmoq sotib olmoq arzon qimmat savdo tijorat kasb hunar
sinf kutubxona maydon stadion shifoxona bolalar bog'chasi universitet institut akademiya fan olim
tabiat o'simlik hayvon qush ot sigir qo'y echki tuya it mushuk quyon bo'ri tulki sher ayiq maymun fil
sariq jigarrang binafsha pushti kulrang zangori havorang`.split(/\s+/).filter((w, i, a) => w && a.indexOf(w) === i); // takrorlar olib tashlanadi

export const MAQOLLAR = [
  "Ona yurt - oltin beshik.",
  "Oz-oz o'rganib dono bo'lur, qatra-qatra yig'ilib daryo bo'lur.",
  "Mehnatning tagi - rohat.",
  "Yaxshi so'z jon ozig'i, yomon so'z bosh qozig'i.",
  "Birlashgan o'zar, birlashmagan to'zar.",
  "Sabr tagi - sariq oltin.",
  "Nima eksang, shuni o'rasan.",
  "Yaxshi bilan yursang yetarsan murodga, yomon bilan yursang qolarsan uyatga.",
  "Ilm - cheksiz dengiz.",
  "Do'st achitib gapirar, dushman kuldirib.",
  "Bilgan bilan bilmagan teng bo'lmas.",
  "Ish qilsang, ishlab qilgin, tinchlik yo'qolmasin.",
  "Vaqt - eng qimmat boylik.",
  "Kitob - bilim manbai.",
  "Bir yigitga yetmish hunar ham oz.",
  "Ko'rgan ko'zdan ko'rmagan quloq yaxshi emas.",
  "Tinchlik bo'lsa, hamma narsa bor.",
  "Yaxshilik qilsang, yaxshilik topasan."
];

export const GAPLAR = [
  "Tez yozish uchun avval barmoqlarni to'g'ri qo'yishni o'rganing.",
  "Klaviaturaga qaramasdan yozish tajriba bilan keladi.",
  "Har kuni o'n daqiqa mashq qilsangiz, natija tez ko'rinadi.",
  "Avval aniq yozing, tezlik o'z-o'zidan oshadi.",
  "Ekranga qarang, qo'llaringiz o'zi to'g'ri tugmani topadi.",
  "To'g'ri o'tirish va dam olish ham mashqning bir qismi.",
  "Toshkent O'zbekistonning poytaxti hisoblanadi.",
  "Registon Samarqandda joylashgan mashhur me'moriy majmuadir.",
  "Alisher Navoiy o'zbek adabiyotining buyuk namoyandasi bo'lgan.",
  "Mirzo Ulug'bek Samarqandda mashhur rasadxona qurdirgan.",
  "Al-Xorazmiy algebra fanining asoschilaridan biri hisoblanadi.",
  "Amir Temur Shahrisabzda tug'ilgan.",
  "Yer Quyosh atrofida bir yilda bir marta to'liq aylanadi.",
  "Quyosh tizimida sakkizta sayyora bor.",
  "Suv yuz daraja issiqlikda qaynaydi.",
  "Daraxtlar havoni toza qiladi va soya beradi.",
  "Kompyuter ma'lumotlarni tez va aniq qayta ishlaydi.",
  "Internet orqali butun dunyodan bilim olish mumkin.",
  "Dasturchi kod yozadi, dizayner esa chiroyli ko'rinish yaratadi.",
  "Sog'lom ovqatlanish va harakat salomatlikni mustahkamlaydi.",
  "Kuz kelganda daraxtlarning barglari sarg'ayadi.",
  "Bahorda tabiat uyg'onadi va gullar ochiladi.",
  "Bolalar bog'da o'ynab, yangi do'stlar orttirishdi.",
  "Kutubxonada jim o'tirib kitob o'qish juda yoqimli.",
  "Mening do'stim har kuni ertalab sport bilan shug'ullanadi."
];

export const HIKOYALAR = [
  "Bir bor ekan, bir yo'q ekan, olis qishloqda mehnatkash dehqon yashagan ekan. U har kuni tong saharda dalaga chiqib, yerga mehr bilan qarar ekan. Kuz kelganda uning hosili butun qishloqqa yetarli bo'libdi.",
  "Biz ertalab erta turib, maktabga yo'l oldik. Yo'lda yomg'ir yog'a boshladi, lekin hech kim xafa bo'lmadi. Sinfga kirganimizda o'qituvchimiz bizni xushchaqchaq kutib oldi.",
  "Kutubxona shahar markazida joylashgan. U yerda minglab kitoblar saqlanadi. Har kuni ko'plab o'quvchilar kelib, o'zlariga kerakli kitobni topadi va jimgina o'qiydi.",
  "Klaviaturada tez yozish - zamonaviy kasblarning eng foydali ko'nikmalaridan biri. Muntazam mashq qilgan odam o'z fikrini tez va xatosiz bayon qila oladi, bu esa vaqtni tejaydi.",
  "Samarqand - dunyodagi eng qadimiy shaharlardan biri. Bu yerga turli mamlakatlardan sayyohlar kelib, tarixiy binolarni tomosha qilishadi va xotira uchun suratga tushishadi.",
  "Ilm olish hech qachon kech emas. Kim har kuni oz bo'lsa ham yangi narsa o'rgansa, bir yildan keyin o'zini butunlay boshqacha his qiladi. Sabr va mashq har qanday maqsadga olib boradi."
];

/* ---- Yozuv o'tkazgichlar ---- */
export function toNew(s) {
  return s.replace(/sh/g, 'ş').replace(/Sh|SH/g, m => m === 'SH' ? 'Ş' : 'Ş')
          .replace(/ch/g, 'ç').replace(/Ch|CH/g, 'Ç')
          .replace(/o'/g, 'ö').replace(/O'/g, 'Ö')
          .replace(/g'/g, 'ğ').replace(/G'/g, 'Ğ');
}

const CMAP = { a:'а',b:'б',d:'д',f:'ф',g:'г',h:'ҳ',i:'и',j:'ж',k:'к',l:'л',m:'м',n:'н',o:'о',p:'п',q:'қ',r:'р',s:'с',t:'т',u:'у',v:'в',x:'х',z:'з',"'":'ъ',c:'ц' };
const VOW = 'aeiou';
export function toCyr(src) {
  const isUp = ch => ch !== ch.toLowerCase();
  let out = '';
  const s = src;
  for (let i = 0; i < s.length; ) {
    const ch = s[i], lo = ch.toLowerCase(), nx = (s[i + 1] || '').toLowerCase(), n2 = s[i + 2] || '';
    const up = isUp(ch);
    const put = (c) => { out += up ? c.toUpperCase() : c; };
    const prev = (s[i - 1] || '').toLowerCase();
    if ((lo === 's' || lo === 'c') && nx === 'h') { put(lo === 's' ? 'ш' : 'ч'); i += 2; continue; }
    if ((lo === 'o' || lo === 'g') && (s[i + 1] === "'" || s[i + 1] === 'ʻ')) { put(lo === 'o' ? 'ў' : 'ғ'); i += 2; continue; }
    if (lo === 'n' && nx === 'g') { put('нг'); i += 2; continue; }
    if (lo === 'y' && 'aou'.includes(nx) && !(nx === 'o' && (n2 === "'" || n2 === 'ʻ'))) {
      put(nx === 'a' ? 'я' : nx === 'o' ? 'ё' : 'ю'); i += 2; continue;
    }
    if (lo === 'y' && nx === 'e') { put('е'); i += 2; continue; }
    if (lo === 'y') { put('й'); i++; continue; }
    if (lo === 'e') { put(i === 0 || !/[a-z'ʻ]/i.test(s[i - 1]) || VOW.includes(prev) ? 'э' : 'е'); i++; continue; }
    if (lo === 'c') { put('ц'); i++; continue; }
    if (CMAP[lo]) { put(CMAP[lo]); i++; continue; }
    out += ch; i++;
  }
  return out;
}

export function convert(text, script) {
  if (script === 'en') return text;
  return script === 'new' ? toNew(text) : script === 'cyr' ? toCyr(text) : text;
}
