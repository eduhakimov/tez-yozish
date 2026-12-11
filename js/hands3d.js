/* 3D qo'llar: haqiqiy inson qo'li modeli (WebXR generic-hand, MIT), suyaklari bilan.
   kbd.js dagi 2D qo'l hisoblagan manzillar (barmoq uchi qaysi tugmada, qo'l qancha surilgan) shu yerda
   suyaklarni bukish orqali bajariladi: har barmoq uchi kerakli tugmaga tushguncha bo'g'imlar bukiladi (IK).
   Model yuklanmasa yoki WebGL bo'lmasa create() null qaytaradi va 2D qo'l qoladi. */
import * as THREE from '../vendor/three/three.module.min.js';
import { GLTFLoader } from '../vendor/three/GLTFLoader.js';

const FN = { th: 'thumb', i: 'index', m: 'middle', r: 'ring', p: 'pinky' };
const KEY_M = .019;                      // haqiqiy tugma qadami, metrda: model shu o'lchamga keltiriladi
const YAW = .2, PITCH = .36, BACK = 2.75; // qo'l qiyaligi, bilak ko'tarilishi, bo'g'imlar bosh qatordan qancha orqada (tugma qadamida)
const CURL = [.55, 1, .6];               // bo'g'imlar birga bukiladi: asosiy, o'rta, uchki
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const load = url => new Promise((res, rej) => new GLTFLoader().load(url, res, undefined, rej));

function build(gltf, side) {
  const scene = gltf.scene, B = {}; let mesh = null;
  scene.updateMatrixWorld(true);
  scene.traverse(o => { if (o.name) B[o.name] = o; if (o.isSkinnedMesh) mesh = o; });
  const P = n => B[n].getWorldPosition(new THREE.Vector3());
  /* model o'qlarini qo'l o'qlariga keltirish: x = bosh barmoq tomon (chap qo'lda o'ngga), y = barmoqlar yo'nalishi, z = qo'l usti (kameraga) */
  const fwd = P('middle-finger-phalanx-proximal').sub(P('wrist')).normalize();
  const x = P('index-finger-phalanx-proximal').sub(P('pinky-finger-phalanx-proximal')).multiplyScalar(side === 'l' ? 1 : -1);
  x.sub(fwd.clone().multiplyScalar(x.dot(fwd))).normalize();
  const z = new THREE.Vector3().crossVectors(x, fwd);
  const cen = ['index', 'middle', 'ring', 'pinky'].reduce((a, n) => a.add(P(n + '-finger-phalanx-proximal')), new THREE.Vector3()).multiplyScalar(.25);
  const orient = new THREE.Group();
  orient.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(x, fwd, z)).invert();
  orient.position.copy(cen).applyQuaternion(orient.quaternion).negate();
  orient.add(scene);
  /* suyaklar modelda bir tekis ro'yxat: zanjirga ulaymiz (bilak -> kaft suyagi -> falangalar -> uch) */
  const chain = {};
  for (const k in FN) {
    const n = FN[k], names = k === 'th' ? ['thumb-metacarpal', 'thumb-phalanx-proximal', 'thumb-phalanx-distal', 'thumb-tip']
      : ['metacarpal', 'phalanx-proximal', 'phalanx-intermediate', 'phalanx-distal', 'tip'].map(s => `${n}-finger-${s}`);
    const ch = names.map(s => B[s]); let par = B.wrist;
    ch.forEach(b => { par.attach(b); par = b; });
    chain[k] = ch;
  }
  orient.updateMatrixWorld(true);
  const fingers = {}, up = new THREE.Vector3(0, 0, 1), v = new THREE.Vector3(), q = new THREE.Quaternion(), q2 = new THREE.Quaternion();
  for (const k in FN) {
    const ch = chain[k], tip = ch[ch.length - 1], js = ch.slice(1, -1);
    const d = tip.getWorldPosition(new THREE.Vector3()).sub(js[0].getWorldPosition(new THREE.Vector3())).normalize();
    const ax = new THREE.Vector3().crossVectors(d, up).normalize();
    const j = js.map(b => { const pq = b.parent.getWorldQuaternion(new THREE.Quaternion()).invert(); return { bone: b, rest: b.quaternion.clone(), ax: ax.clone().applyQuaternion(pq), sp: up.clone().applyQuaternion(pq) }; });
    const F = { j, tip, sgn: 1, c: .9, a: 0 };
    F.pose = (c, a) => { j.forEach((J, i) => { q.setFromAxisAngle(J.ax, F.sgn * c * CURL[i]); if (!i && a) q.premultiply(q2.setFromAxisAngle(J.sp, a)); J.bone.quaternion.copy(q).multiply(J.rest); }); };
    F.at = (c, a) => { F.pose(c, a); tip.updateWorldMatrix(true, false); v.setFromMatrixPosition(tip.matrixWorld); return [v.x, -v.y, v.z]; };
    const z0 = F.at(0, 0)[2]; if (F.at(.3, 0)[2] > z0) F.sgn = -1;      // bukilganda barmoq uchi kaft tomonga (pastga) borishi kerak
    F.pose(F.c, 0);
    fingers[k] = F;
  }
  /* har uchi (vertex) qaysi barmoqqa tegishli: rang berish uchun */
  const g = mesh.geometry, n = g.attributes.position.count, si = g.attributes.skinIndex, sw = g.attributes.skinWeight;
  const owner = mesh.skeleton.bones.map(b => { for (const k in FN) if (chain[k].indexOf(b) > 0) return 'th,i,m,r,p'.split(',').indexOf(k); return -1; });
  const wf = new Float32Array(n * 5);
  for (let i = 0; i < n; i++) for (let c = 0; c < 4; c++) { const o = owner[si.getComponent(i, c)]; if (o >= 0) wf[i * 5 + o] += sw.getComponent(i, c); }
  g.setAttribute('color', new THREE.BufferAttribute(new Float32Array(n * 3), 3));
  mesh.material = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .62, metalness: 0 });
  mesh.frustumCulled = false;
  const root = new THREE.Group(); root.add(orient);
  return { root, fingers, mesh, wf, n, s: side === 'l' ? 1 : -1 };
}

export async function create(el) {
  let renderer;
  try { renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true, powerPreference: 'low-power' }); } catch (e) { return null; }
  const [gl, gr] = await Promise.all([load('vendor/hand/left.glb'), load('vendor/hand/right.glb')]);
  const H = { l: build(gl, 'l'), r: build(gr, 'r') };
  const scene = new THREE.Scene(), cam = new THREE.OrthographicCamera(0, 1, 0, -1, .1, 6000);
  cam.position.z = 3000;
  scene.add(new THREE.HemisphereLight(0xffffff, 0x10121c, .75));
  const sun = new THREE.DirectionalLight(0xffffff, 2.5); sun.position.set(-1, .9, .75); scene.add(sun);
  const rim = new THREE.DirectionalLight(0x9fb4ff, .9); rim.position.set(1, -.6, .5); scene.add(rim);
  scene.add(H.l.root, H.r.root);
  const cv = renderer.domElement; cv.className = 'h3'; cv.setAttribute('aria-hidden', 'true'); el.appendChild(cv);
  const api = { dead: false };
  cv.addEventListener('webglcontextlost', () => { api.dead = true; el.classList.remove('h3d'); cv.remove(); });
  let W = 0, Ht = 0, ckey = '', pal = null;
  const qy = new THREE.Quaternion(), qp = new THREE.Quaternion(), X = new THREE.Vector3(1, 0, 0), Z = new THREE.Vector3(0, 0, 1);
  const col = (cs, v, fb) => { const c = new THREE.Color(); try { c.setStyle((cs.getPropertyValue(v) || '').trim() || fb); } catch (e) { c.setStyle(fb); } return c; };
  function palette() {
    const de = document.documentElement, k = [de.dataset.theme, de.dataset.look, de.dataset.accent, de.dataset.a11y].join('|');
    if (k === ckey && pal) return pal; ckey = k;
    const cs = getComputedStyle(de), light = de.dataset.theme === 'light';
    const base = light ? new THREE.Color('#aeb4c8') : new THREE.Color('#d9dcec');
    return pal = { base, on: col(cs, '--acc2', '#22d3ee'), hold: col(cs, '--warn', '#fbbf24'), anc: col(cs, '--ok', '#34d399') };
  }
  /* barmoq uchini (tx,ty) ekran nuqtasiga keltiradigan bukilish va yoyilishni topadi */
  function solve(F, tx, ty, amax = .5) {
    let c = F.c, a = F.a;
    for (let it = 0; it < 6; it++) {
      const p0 = F.at(c, a), ex = tx - p0[0], ey = ty - p0[1]; if (ex * ex + ey * ey < .04) break;
      const d = .03, p1 = F.at(c + d, a), p2 = F.at(c, a + d);
      const j11 = (p1[0] - p0[0]) / d, j21 = (p1[1] - p0[1]) / d, j12 = (p2[0] - p0[0]) / d, j22 = (p2[1] - p0[1]) / d, lm = 40;
      const A = j11 * j11 + j21 * j21 + lm, Bq = j11 * j12 + j21 * j22, D = j12 * j12 + j22 * j22 + lm, g1 = j11 * ex + j21 * ey, g2 = j12 * ex + j22 * ey, det = A * D - Bq * Bq || 1;
      c = clamp(c + clamp((D * g1 - Bq * g2) / det, -.35, .35), -.1, 1.75); a = clamp(a + clamp((A * g2 - Bq * g1) / det, -.25, .25), -amax, amax);
    }
    F.c = c; F.a = a; F.pose(c, a);
  }
  api.paint = (G, st) => {
    if (api.dead || !G) return;
    if (G.W !== W || G.H !== Ht) { W = G.W; Ht = G.H; renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2)); renderer.setSize(W, Ht, false); cam.right = W; cam.bottom = -Ht; cam.updateProjectionMatrix(); }
    const pl = palette(), S = G.p / KEY_M;
    for (const h of ['l', 'r']) {
      const M = H[h], g = G.hands[h], ids = h === 'l' ? ['lp', 'lr', 'lm', 'li'] : ['rp', 'rr', 'rm', 'ri'], yaw = -M.s * YAW;
      let hx = 0, hy = 0; ids.forEach(f => { hx += g.fs[f].home[0] / 4; hy += g.fs[f].home[1] / 4; });
      M.root.scale.setScalar(S);
      M.root.quaternion.copy(qy.setFromAxisAngle(Z, yaw)).multiply(qp.setFromAxisAngle(X, -PITCH));
      M.root.position.set(hx + g.off[0] + Math.sin(yaw) * BACK * G.p, -(hy + g.off[1]) - Math.cos(yaw) * BACK * G.p, 0);
      ids.forEach(f => solve(M.fingers[f[1]], g.fs[f].tip[0], g.fs[f].tip[1]));
      solve(M.fingers.th, g.th.tip[0], g.th.tip[1], 1.3);
      /* ranglar: navbatdagi barmoq urg'u rangida, ushlab turadigani sariq, langar yashil; bosilganda to'qroq */
      const tint = ['th'].concat(h === 'l' ? ['li', 'lm', 'lr', 'lp'] : ['ri', 'rm', 'rr', 'rp']).map(f => {
        const c = st.hold === f ? pl.hold : st.fingers.includes(f) ? pl.on : st.anc === f ? pl.anc : null;
        return c ? [c, st.dn[f] ? 1 : .86] : st.dn[f] ? [pl.on, .45] : null;
      });
      const ca = M.mesh.geometry.attributes.color, arr = ca.array, b = pl.base;
      for (let i = 0; i < M.n; i++) {
        let r = b.r, gg = b.g, bl = b.b;
        for (let k = 0; k < 5; k++) { const t = tint[k]; if (!t) continue; const w = Math.min(1, M.wf[i * 5 + k] * 1.15) * t[1]; if (w > 0) { r += (t[0].r - r) * w; gg += (t[0].g - gg) * w; bl += (t[0].b - bl) * w; } }
        arr[i * 3] = r; arr[i * 3 + 1] = gg; arr[i * 3 + 2] = bl;
      }
      ca.needsUpdate = true;
      const dim = el.classList.contains(h === 'l' ? 'hm-right' : 'hm-left'), m = M.mesh.material;
      if (m.transparent !== dim) { m.transparent = dim; m.opacity = dim ? .22 : 1; m.needsUpdate = true; }
    }
    renderer.render(scene, cam);
  };
  return api;
}
