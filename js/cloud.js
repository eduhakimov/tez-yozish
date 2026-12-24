/* Bulut: Firebase Auth (Google + email) + Firestore sinxronizatsiya + reyting.
   Firebase SDK faqat sozlama to'ldirilganda, kerak bo'lganda yuklanadi (kutubxonasiz sayt tezligi saqlanadi). */
import { FIREBASE_CONFIG } from './firebase-config.js';
import { Store } from './store.js';
import { levelOf } from './progress.js';

const V = '11.0.2';
const CDN = `https://www.gstatic.com/firebasejs/${V}/`;
export const enabled = !!(FIREBASE_CONFIG.apiKey && FIREBASE_CONFIG.projectId);

let fb = null, user = null, ready = null, pushT = 0, status = 'idle', paused = false;
const subs = new Set();
const emit = () => subs.forEach(f => f({ user, status }));
export const onAuth = f => { subs.add(f); return () => subs.delete(f); };
export const current = () => ({ user, status });

async function load() {
  if (fb) return fb;
  const [app, auth, fs] = await Promise.all([
    import(CDN + 'firebase-app.js'), import(CDN + 'firebase-auth.js'), import(CDN + 'firebase-firestore.js')]);
  const a = app.initializeApp(FIREBASE_CONFIG);
  fb = { app, auth, fs, a, au: auth.getAuth(a), db: fs.getFirestore(a) };
  return fb;
}

/* Boshlash: ilova ochilganda chaqiriladi. Sozlama bo'lmasa hech narsa qilmaydi. */
export function init() {
  if (!enabled || ready) return ready;
  ready = load().then(f => {
    f.auth.onAuthStateChanged(f.au, async u => {
      user = u; paused = false; status = u ? 'sync' : 'idle'; emit();
      if (u) { try { await pull(); status = 'ok'; } catch (e) { status = 'err'; } emit(); }
    });
    Store.on(() => { if (user) { clearTimeout(pushT); pushT = setTimeout(() => push().catch(() => { status = 'err'; emit(); }), 2500); } });
  }).catch(() => { status = 'err'; emit(); });
  return ready;
}

async function pull() {
  const { fs, db } = fb;
  const snap = await fs.getDoc(fs.doc(db, 'users', user.uid));
  if (snap.exists() && snap.data().json) { try { Store.merge(JSON.parse(snap.data().json)); } catch (e) { /* buzilgan */ } }
  await push();
}

/* Reyting hammaga ochiq: to'liq familiya va email chiqmaydi, faqat ism va familiyaning bosh harfi */
export function ochiqIsm(s) {
  const p = String(s || '').split('@')[0].trim().split(/\s+/).filter(Boolean);
  return ((p[0] || 'Foydalanuvchi').slice(0, 20) + (p[1] ? ' ' + Array.from(p[1])[0].toUpperCase() + '.' : ''));
}

async function push() {
  if (!user || !fb || paused) return;
  const { fs, db } = fb, d = Store.data, xp = d.gm.xp || 0;
  const name = ochiqIsm((d.settings.name || '').trim() || user.displayName);
  await Promise.all([
    fs.setDoc(fs.doc(db, 'users', user.uid), { json: Store.exportJSON(), updated: Date.now() }),
    fs.setDoc(fs.doc(db, 'lb', user.uid), { name, xp, level: levelOf(xp), streak: d.gm.streak || 0, at: Date.now() })
  ]);
  status = 'ok'; emit();
}

export async function signInGoogle() { await init(); const { auth, au } = fb; await auth.signInWithPopup(au, new auth.GoogleAuthProvider()); }
export async function signInEmail(email, pass, create) {
  await init(); const { auth, au } = fb;
  if (create) await auth.createUserWithEmailAndPassword(au, email, pass); else await auth.signInWithEmailAndPassword(au, email, pass);
}
export async function reset(email) { await init(); await fb.auth.sendPasswordResetEmail(fb.au, email); }
/* Ismni o'zgartirgach reytingdagi nomni ham darhol yangilash */
export async function syncNow() { if (user && fb) { await push(); } }
/* Bulutdagi nusxani o'chirish: progress hujjati va reyting yozuvi. Sinxronizatsiya to'xtaydi (qayta kirgunча). */
export async function deleteCloud() {
  await init(); if (!user) return; paused = true; clearTimeout(pushT);
  const { fs, db } = fb;
  await Promise.all([fs.deleteDoc(fs.doc(db, 'users', user.uid)), fs.deleteDoc(fs.doc(db, 'lb', user.uid))]);
  status = 'idle'; emit();
}
/* Hisobni butunlay o'chirish: bulutdagi ma'lumot va Firebase hisobi. Xavfsizlik uchun kerak bo'lsa Google bilan qayta tasdiqlanadi. */
export async function deleteAccount() {
  await init(); if (!user) return; const { auth } = fb, u = user;
  const { fs, db } = fb;
  /* boshqa darslardagi natijalar ham (sso.js: users/{uid}/sites) */
  const sites = await fs.getDocs(fs.collection(db, 'users', u.uid, 'sites'));
  await Promise.all(sites.docs.map(x => fs.deleteDoc(x.ref)));
  await deleteCloud();
  try { await u.delete(); }
  catch (e) { if (e && e.code === 'auth/requires-recent-login') { await auth.reauthenticateWithPopup(u, new auth.GoogleAuthProvider()); await u.delete(); } else throw e; }
}
export async function signOut() { await init(); await fb.auth.signOut(fb.au); }

/* Reyting: eng yuqori 25 ta XP */
export async function top() {
  await init(); const { fs, db } = fb;
  const q = fs.query(fs.collection(db, 'lb'), fs.orderBy('xp', 'desc'), fs.limit(25));
  const s = await fs.getDocs(q);
  return s.docs.map(d => ({ id: d.id, ...d.data(), name: ochiqIsm(d.data().name) }));
}
