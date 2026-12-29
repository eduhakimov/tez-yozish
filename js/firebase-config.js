/* Firebase sozlamasi. Firebase konsolida "Web app" yaratib, firebaseConfig qiymatlarini shu yerga qo'ying.
   Bo'sh qoldirilsa, hisob/reyting o'chiq turadi va ilova faqat shu qurilmada ishlaydi.
   Bu kalitlar ochiq bo'lishi normal (xavfsizlikni Firestore qoidalari ta'minlaydi, firestore.rules fayliga qarang). */
export const FIREBASE_CONFIG = {
  apiKey: 'AIzaSyBmRa4x8RlKfgkxCEF96f3ryeZOHPeInRU',
  authDomain: (typeof location !== 'undefined' && location.hostname === 'eduhakimov.uz' && !(window.chrome && window.chrome.webview)) ? 'eduhakimov.uz' : 'tez-yozish.firebaseapp.com',
  projectId: 'tez-yozish',
  appId: '1:561448053482:web:6c62a90c57a264aa984593'
};
