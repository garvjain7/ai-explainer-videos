// MSME Udyam: "The Gateway". Dimensional Editorial (three.js world + tracked 2D overlay). Page contract: render(t), DUR, EV, TEXTS, READY.
// All story times are VOICE time v = t - OFF (vo/words_final.json). ?nosub=1 hides captions · ?ssaa=1 fast drafts.
import * as THREE from 'three';
import { RGBELoader } from 'three/addons/loaders/RGBELoader.js';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { TTFLoader } from 'three/addons/loaders/TTFLoader.js';
import { Font } from 'three/addons/loaders/FontLoader.js';
import { TextGeometry } from 'three/addons/geometries/TextGeometry.js';
import { makePost } from '/core/three/post.js';

const Q = new URLSearchParams(location.search), COVER = Q.get('cover') === '1', NOSUB = Q.get('nosub') === '1', SS = +(Q.get('ssaa') ?? 2);
const W = 1080, H = 1920, OFF = .33, DUR = 58.8;
const C = { bg: '#E7EAF0', floor: '#E9ECF2', navy: '#0E1B47', navy2: '#1F3170', navy3: '#3A4C8C', paper: '#F7F5EF', yel: '#F5B800', grey: '#C9CED8', grey2: '#AEB4C2', ink: '#0E1B47', mute: '#6B7390' };
const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x)), lerp = (a, b, t) => a + (b - a) * t, seg = (t, a, b) => clamp((t - a) / (b - a));
const eio = t => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2, eo = t => 1 - Math.pow(1 - t, 3);
const back = t => { const c = 1.7; return 1 + (c + 1) * Math.pow(t - 1, 3) + c * Math.pow(t - 1, 2); };
const pop = (v, t0, d = .45) => back(seg(v, t0, t0 + d)), ease = (v, a, b) => eio(seg(v, a, b));
let R = 1; const rnd = () => (R = (R * 16807) % 2147483647) / 2147483647;

// ———————————— words / captions ————————————
const WD = await (await fetch('./vo/words_final.json')).json();          // [token, start, end]
const at = (tok, n = 1) => { let k = 0; for (const w of WD) if (w[0].replace(/[^\w"]/g, '') === tok && ++k === n) return w[1]; throw new Error('no word ' + tok + n); };
const K = {
  aapka: at('Aapka'), business1: at('business'), grow: at('grow'), msme1: at('MSME'), benefits1: at('benefits'), poora: at('poora'), fayda: at('fayda'),
  msme2: at('MSME', 2), udyam: at('Udyam'), certificate: at('certificate'), nahi: at('nahi'), growth: at('growth'), opps1: at('opportunities'), gateway: at('gateway'),
  bizloans: at('Business'), loans: at('loans'), credit: at('credit'), government: at('government'), tender: at('tender'), eligible1: at('eligible'), available1: at('available'),
  revised: at('Revised'), investment: at('investment'), turnover: at('turnover'), limits: at('limits'), qualify: at('qualify'), eligibility1: at('eligibility'), scheme1: at('scheme'),
  elbow1: at('Elbow'), eligibility2: at('eligibility', 2), requirements: at('requirements'), funding: at('funding'), available2: at('available', 2), benefits3: at('benefits', 3),
  professional: at('professional'), consultancy: at('consultancy'), give: at('Give'), advantage: at('advantage'), deserves: at('deserves'),
  explore: at('explore'), neeche: at('neeche'), comment: at('comment'), msme3: at('"MSME"'), elbow2: at('Elbow', 2), end: WD.at(-1)[2],
};
const KEYW = new Set(['MSME', 'Udyam', 'Registration', 'certificate', 'gateway', 'loans', 'credit', 'guarantee', 'government', 'incentives', 'tender', 'Revised', 'investment', 'turnover', 'limits', 'qualify', 'eligibility', 'scheme', 'Elbow', 'Grease', 'consultancy', 'advantage', 'comment', '"MSME"']);
const PHI = await (await fetch('./vo/phrases.json')).json();
const PH = PHI.map(([a, b]) => ({ a: WD[a][1], words: WD.slice(a, b + 1).map((w, k) => (a + k === b && w[0] === 'hain' && WD[b + 1]?.[0] === 'lekin') ? [w[0] + '—', w[1], w[2]] : w) }));
PH.forEach((p, i) => p.e = PH[i + 1] ? PH[i + 1].a - .02 : p.words.at(-1)[2] + .5);
const CAP_END = K.elbow2 - .1;   // captions hide under the end panel

// ———————————— renderer ————————————
const renderer = new THREE.WebGLRenderer({ antialias: false, preserveDrawingBuffer: true, powerPreference: 'high-performance' });
renderer.setPixelRatio(1); renderer.setSize(W * SS, H * SS, false);
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.toneMapping = THREE.NeutralToneMapping; renderer.outputColorSpace = THREE.SRGBColorSpace;
document.getElementById('stage').appendChild(renderer.domElement);
const ov = document.getElementById('ov'), X = ov.getContext('2d');
const scene = new THREE.Scene(); scene.background = new THREE.Color(C.bg); scene.fog = new THREE.Fog(C.bg, 16, 42);
const cam = new THREE.PerspectiveCamera(44, W / H, .05, 80);
const post = makePost(renderer, scene, cam, W, H, { ssaa: SS, ao: true, aoRadius: .35, aoAmt: .7 });
post.vig.uniforms.amt.value = .22; post.bloom.strength = .12;

await Promise.all(['500', '600', '700', '800'].map(w => document.fonts.load(`${w} 40px Poppins`, 'Aa₹≤')));
const hdr = await new RGBELoader().loadAsync('/core/assets/polyhaven/photo_studio_loft_hall_2k.hdr'); hdr.mapping = THREE.EquirectangularReflectionMapping;
scene.environment = hdr; scene.environmentIntensity = .55;
const font = new Font(await new Promise((res, rej) => new TTFLoader().load('./fonts/Poppins-ExtraBold.ttf', res, undefined, rej)));
const loadImg = src => new Promise((res, rej) => { const im = new Image(); im.onload = () => res(im); im.onerror = () => rej(new Error(src)); im.src = src; });
const IMG = { mono: await loadImg('./brand/eg-monogram.png'), word: await loadImg('./brand/eg-wordmark.png') };

// lights
const hemi = new THREE.HemisphereLight('#ffffff', '#c9cfdc', .55); scene.add(hemi);
const key = new THREE.DirectionalLight('#fff3e2', 2.4); key.castShadow = true; key.shadow.mapSize.set(2048, 2048); key.shadow.bias = -.0004; key.shadow.normalBias = .02;
Object.assign(key.shadow.camera, { left: -7, right: 7, top: 7, bottom: -7, near: .5, far: 40 }); scene.add(key, key.target);
const spot = new THREE.SpotLight('#ffe7b0', 0, 14, .42, .6, 1.2); spot.castShadow = true; spot.shadow.mapSize.set(1024, 1024); spot.position.set(0, 6.5, -26.5); spot.target.position.set(0, 0, -28); scene.add(spot, spot.target);

// materials
const M = (color, o = {}) => new THREE.MeshStandardMaterial({ color, roughness: .6, metalness: 0, ...o });
const mNavy = M(C.navy, { roughness: .5 }), mNavy2 = M(C.navy2, { roughness: .55 }), mNavy3 = M(C.navy3, { roughness: .6 }), mPaper = M(C.paper, { roughness: .85 }),
  mYel = M(C.yel, { roughness: .42 }), mGrey = M(C.grey, { roughness: .7 }), mDim = M('#D8D4C6', { roughness: .8 });
const floorMat = M(C.floor, { roughness: .92 });
const floor = new THREE.Mesh(new THREE.PlaneGeometry(220, 220), floorMat); floor.rotation.x = -Math.PI / 2; floor.receiveShadow = true; scene.add(floor);
const sh = o => { o.traverse(m => { if (m.isMesh) { m.castShadow = true; m.receiveShadow = true; } }); return o; };
const rbox = (w, h, d, mat, r = .04) => sh(new THREE.Mesh(new RoundedBoxGeometry(w, h, d, 3, Math.min(r, w / 2, h / 2, d / 2)), mat));
const add = (o, x = 0, y = 0, z = 0) => { o.position.set(x, y, z); scene.add(o); return o; };
function canvasTex(w, h, draw) { const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d'); draw(g, w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; }
function text3d(s, size, depth, mat) { const g = new TextGeometry(s, { font, size, depth, curveSegments: 6, bevelEnabled: true, bevelThickness: depth * .15, bevelSize: size * .012, bevelSegments: 2 }); g.computeBoundingBox(); const b = g.boundingBox; g.translate(-(b.max.x + b.min.x) / 2, 0, -depth / 2); return sh(new THREE.Mesh(g, mat)); }
// a scaled "rise" group: pivot at the floor
const riser = () => { const g = new THREE.Group(); scene.add(g); return g; };

// ———————————— A · growth staircase (z 0) ————————————
const A = { steps: [], tiles: [] };
for (let i = 0; i < 6; i++) { const h = .3 * (i + 1), g = riser(); g.position.set(-1.25 + i * .5, 0, 0); const b = rbox(.44, h, .6, i === 5 ? mNavy2 : mNavy, .03); b.position.y = h / 2; g.add(b); A.steps.push(g); }
for (let i = 0; i < 5; i++) { const g = riser(); g.position.set(-1.6 + i * .8, 0, 1.15 + (i % 2) * .18); const m = new THREE.MeshStandardMaterial({ color: '#D9D3BF', roughness: .55, emissive: C.yel, emissiveIntensity: 0 }); const b = rbox(.56, .06, .56, m, .02); b.position.y = .03; g.add(b); g.userData.m = m; A.tiles.push(g); }

// ———————————— B · the certificate → gateway (z -5) ————————————
const CW = 1.5, CH = 2.1, CT = .07;
const certTex = canvasTex(900, 1260, (g, w, h) => {
  g.fillStyle = '#F7F5EF'; g.fillRect(0, 0, w, h); g.strokeStyle = C.navy; g.lineWidth = 6; g.strokeRect(36, 36, w - 72, h - 72); g.lineWidth = 2; g.strokeRect(52, 52, w - 104, h - 104);
  g.fillStyle = C.navy; g.textAlign = 'center'; g.font = '800 92px Poppins'; g.fillText('MSME', w / 2, 250); g.font = '600 46px Poppins'; g.fillText('Udyam Registration', w / 2, 330);
  g.font = '500 34px Poppins'; g.fillStyle = C.mute; g.fillText('Certificate', w / 2, 392);
  g.fillStyle = C.yel; g.fillRect(w / 2 - 70, 430, 140, 8);
  g.fillStyle = '#D9DCE5'; for (let i = 0; i < 7; i++) { const y = 540 + i * 70; g.fillRect(140, y, w - 280 - (i % 3) * 120, 18); }
  g.fillStyle = C.mute; g.font = '500 24px Poppins'; g.fillText('Illustrative', w / 2, h - 90);
});
const B = { pivot: new THREE.Group(), halves: [] };
add(B.pivot, 0, 0, -5);
for (let s = 0; s < 2; s++) {                       // two halves = two doors, hinged at the outer edges
  const hinge = new THREE.Group(); hinge.position.x = s ? CW / 2 : -CW / 2; B.pivot.add(hinge);
  const t = certTex.clone(); t.needsUpdate = true; t.repeat.set(.5, 1); t.offset.set(s ? .5 : 0, 0);
  const face = new THREE.MeshStandardMaterial({ map: t, roughness: .8 }), edge = M('#E9E5DA', { roughness: .8 });
  const m = sh(new THREE.Mesh(new THREE.BoxGeometry(CW / 2, CH, CT), [edge, edge, edge, edge, face, edge]));
  m.position.set(s ? -CW / 4 : CW / 4, CH / 2, 0); hinge.add(m); B.halves.push(hinge);
}
const seal = sh(new THREE.Mesh(new THREE.CylinderGeometry(.2, .2, .05, 48), mYel)); seal.rotation.x = Math.PI / 2; seal.rotation.y = Math.PI / 2; seal.position.set(0, .48, CT / 2 + .03); B.pivot.add(seal);
const sealTex = canvasTex(256, 256, (g, w) => { g.fillStyle = C.yel; g.fillRect(0, 0, w, w); g.strokeStyle = C.navy; g.lineWidth = 8; g.beginPath(); g.arc(128, 128, 104, 0, 7); g.stroke(); g.fillStyle = C.navy; g.font = '800 58px Poppins'; g.textAlign = 'center'; g.fillText('MSME', 128, 148); });
seal.material = [M(C.yel, { roughness: .4 }), new THREE.MeshStandardMaterial({ map: sealTex, roughness: .4 }), M(C.yel)];
const glow = new THREE.Mesh(new THREE.PlaneGeometry(CW * .98, CH * .98), new THREE.MeshBasicMaterial({ color: '#FFE7A3', transparent: true, opacity: 0, toneMapped: false }));
glow.position.set(0, CH / 2, -CT); B.pivot.add(glow);
// a light-frame threshold that stays as the "gateway"
const frameM = M(C.navy, { roughness: .45 }); const fr = new THREE.Group(); B.pivot.add(fr);
[[-CW / 2 - .06, CH / 2 + .03, .1, CH + .06], [CW / 2 + .06, CH / 2 + .03, .1, CH + .06], [0, CH + .09, CW + .22, .1]].forEach(([x, y, w, h]) => { const b = rbox(w, h, .16, frameM, .02); b.position.set(x, y, 0); fr.add(b); });

// ———————————— C · four benefit monuments (z -9) ————————————
const CX = [-2.1, -.7, .7, 2.1], MON = [];
{ // 1 loans: a bridge span between two piers
  const g = riser(); g.position.set(CX[0], 0, -10.5); [-.42, .42].forEach(x => { const p = rbox(.22, .9, .4, mNavy, .03); p.position.set(x, .45, 0); g.add(p); });
  const span = new THREE.Group(); span.position.set(-.53, .96, 0); g.add(span); const s = rbox(1.06, .12, .44, mYel, .03); s.position.x = .53; span.add(s); g.userData.span = span; MON.push(g); }
{ // 2 credit guarantee: a block with a shield plate that locks on
  const g = riser(); g.position.set(CX[1], 0, -10.5); const b = rbox(.8, 1.05, .55, mNavy, .04); b.position.y = .525; g.add(b);
  const shp = new THREE.Shape(); shp.moveTo(0, .34); shp.quadraticCurveTo(.2, .3, .26, .24); shp.lineTo(.24, -.02); shp.quadraticCurveTo(.18, -.24, 0, -.34); shp.quadraticCurveTo(-.18, -.24, -.24, -.02); shp.lineTo(-.26, .24); shp.quadraticCurveTo(-.2, .3, 0, .34);
  const shield = sh(new THREE.Mesh(new THREE.ExtrudeGeometry(shp, { depth: .08, bevelEnabled: true, bevelThickness: .02, bevelSize: .015, bevelSegments: 2 }), mYel)); shield.position.set(0, .56, .3); g.add(shield);
  const tick = new THREE.Mesh(new THREE.TorusGeometry(.09, .022, 8, 24, Math.PI * 1.1), mNavy); tick.position.set(0, .56, .41); tick.rotation.z = -2.2; tick.visible = false; g.userData.shield = shield; g.userData.tick = tick; MON.push(g); }
{ // 3 government incentives: a stepped plinth with a seal on top
  const g = riser(); g.position.set(CX[2], 0, -10.5); [[.9, .22], [.7, .22], [.5, .22]].forEach(([w, h], i) => { const b = rbox(w, h, w * .7, i === 2 ? mNavy2 : mNavy, .03); b.position.y = h / 2 + i * h; g.add(b); });
  const s = sh(new THREE.Mesh(new THREE.CylinderGeometry(.18, .18, .07, 48), mYel)); s.position.y = .7; g.add(s); g.userData.seal = s; MON.push(g); }
{ // 4 tenders: a document stack and a file whose cover opens
  const g = riser(); g.position.set(CX[3], 0, -10.5); for (let i = 0; i < 5; i++) { const d = rbox(.62, .035, .8, i % 2 ? mPaper : M('#EFEBE0', { roughness: .85 }), .01); d.position.set((rnd() - .5) * .04, .02 + i * .04, (rnd() - .5) * .04); g.add(d); }
  const base = rbox(.7, .05, .86, mNavy, .015); base.position.y = .23; g.add(base);
  const hinge = new THREE.Group(); hinge.position.set(-.35, .26, 0); g.add(hinge); const cover = rbox(.7, .03, .86, mYel, .012); cover.position.x = .35; hinge.add(cover);
  const tab = rbox(.22, .03, .14, mYel, .01); tab.position.set(.5, 0, -.48); hinge.add(tab); g.userData.cover = hinge; MON.push(g); }

// ———————————— D · revised limits: concentric terraces (z -16) ————————————
const rT = T => .35 + .85 * Math.log10(T);     // ring radius from turnover limit (₹ cr), log scale, diagram only
const LIM = [{ n: 'Medium', inv: [50, 125], to: [250, 500], h: .14, m: mNavy3 }, { n: 'Small', inv: [10, 25], to: [50, 100], h: .28, m: mNavy2 }, { n: 'Micro', inv: [1, 2.5], to: [5, 10], h: .42, m: mNavy }];
const D = { rings: [], olds: [], cubes: [] };
LIM.forEach(L => { const m = sh(new THREE.Mesh(new THREE.CylinderGeometry(1, 1, L.h, 96), L.m)); add(m, 0, L.h / 2, -16); m.userData.L = L; D.rings.push(m);
  const o = new THREE.Mesh(new THREE.TorusGeometry(rT(L.to[0]), .012, 6, 160), new THREE.MeshBasicMaterial({ color: '#6B7390', transparent: true, opacity: 0 })); o.rotation.x = Math.PI / 2; add(o, 0, L.h + .005, -16); D.olds.push(o); });
for (let i = 0; i < 46; i++) {               // businesses: log-uniform turnover ₹2–800 cr, placed at the radius of their turnover
  const T = Math.pow(10, .3 + rnd() * 2.6), a = rnd() * Math.PI * 2, r = rT(T) + (rnd() - .5) * .08;
  const ring = LIM.find(L => T <= L.to[1]) || null, h = ring ? ring.h : 0, newly = T > 250 && T <= 500;
  const m = new THREE.MeshStandardMaterial({ color: C.grey2, roughness: .6, emissive: C.yel, emissiveIntensity: 0 });
  const c = rbox(.1, .1, .1, m, .015); add(c, Math.cos(a) * r, h + .05, -16 + Math.sin(a) * r); c.userData = { T, newly, m, h, r };
  if (r < .25) { c.visible = false; } D.cubes.push(c); }

// ———————————— E/F · the fork and Elbow Grease (z -20.5…-24.5) ————————————
const E = { routes: [], peds: [], plates: [] };
const cube = rbox(.34, .34, .34, mNavy, .05); add(cube, 0, .17, -20.5);
const PX = [-2.3, -1.4, -.5, .5, 1.4, 2.3], PICK = 3;
PX.forEach((x, i) => { const z = -24.2 - (i % 2) * .5; const p = rbox(.42, .32 + (i % 3) * .1, .42, mGrey, .04); add(p, x, (.32 + (i % 3) * .1) / 2, z); E.peds.push(p);
  const len = Math.hypot(x, z + 20.5) - .3, m = new THREE.MeshStandardMaterial({ color: '#CDD2DD', roughness: .7, emissive: C.yel, emissiveIntensity: 0 });
  const r = new THREE.Mesh(new THREE.BoxGeometry(.07, .012, 1), m); r.receiveShadow = true; const g = new THREE.Group(); g.position.set(0, .006, -20.5); g.rotation.y = Math.atan2(-x, -(z + 20.5)) ; scene.add(g); r.position.z = -(len / 2 + .22); r.scale.z = len; g.add(r); r.userData = { m, len }; E.routes.push(r); });
E.peds.forEach((p, i) => p.material = new THREE.MeshStandardMaterial({ color: C.grey, roughness: .65, emissive: C.yel, emissiveIntensity: 0 }));
const egTex = canvasTex(512, 512, (g, w) => { g.fillStyle = C.navy; g.fillRect(0, 0, w, w); const im = IMG.mono, s = 330 / Math.max(im.width, im.height); g.drawImage(im, (w - im.width * s) / 2, (w - im.height * s) / 2 - 10, im.width * s, im.height * s); });
const eg = new THREE.Group(); add(eg, -1.25, 0, -21.0);
{ const body = rbox(.7, 1.5, .26, mNavy, .05); body.position.y = .75; eg.add(body); const cap = rbox(.72, .08, .28, mYel, .03); cap.position.y = 1.52; eg.add(cap);
  const face = new THREE.Mesh(new THREE.PlaneGeometry(.6, .6), new THREE.MeshStandardMaterial({ map: egTex, roughness: .5 })); face.position.set(0, 1.0, .132); eg.add(face); }
const scan = new THREE.Mesh(new THREE.PlaneGeometry(.9, .9), new THREE.MeshBasicMaterial({ color: C.yel, transparent: true, opacity: 0, side: THREE.DoubleSide, toneMapped: false })); scan.rotation.x = -Math.PI / 2; add(scan, 0, 0, -20.5);
const plateTex = canvasTex(320, 220, (g) => { g.fillStyle = '#FFFFFF'; g.fillRect(0, 0, 320, 220); g.fillStyle = C.yel; g.beginPath(); g.arc(50, 60, 22, 0, 7); g.fill(); g.strokeStyle = C.navy; g.lineWidth = 7; g.beginPath(); g.moveTo(39, 60); g.lineTo(48, 70); g.lineTo(63, 50); g.stroke(); g.fillStyle = '#D4D8E2'; for (let i = 0; i < 3; i++) g.fillRect(90, 46 + i * 50, 190 - i * 40, 16); });
for (let i = 0; i < 3; i++) { const p = sh(new THREE.Mesh(new THREE.BoxGeometry(.5, .02, .34), [mPaper, mPaper, new THREE.MeshStandardMaterial({ map: plateTex, roughness: .8 }), mPaper, mPaper, mPaper])); add(p, .62, .02 + i * .03, -20.3); p.rotation.y = -.25 + i * .12; E.plates.push(p); }
const stamp = sh(new THREE.Mesh(new THREE.CylinderGeometry(.22, .22, .06, 48), [M(C.yel), new THREE.MeshStandardMaterial({ map: egTex, roughness: .5 }), M(C.yel)])); add(stamp, 0, 3, -20.5);

// ———————————— G · the advantage (z -28) ————————————
const plinth = rbox(1.3, .5, 1.3, mYel, .05); add(plinth, 0, .25, -28);
const hero = rbox(.5, .5, .5, mNavy, .06); add(hero, 0, .25, -28);
const adv = text3d('ADVANTAGE', .29, .14, mNavy); add(adv, 0, 1.12, -30.0);
const advYel = new THREE.MeshStandardMaterial({ color: C.yel, roughness: .4, emissive: C.yel, emissiveIntensity: 0 });

// ———————————— H · comment CTA (z -33) ————————————
const bub = new THREE.Group(); add(bub, 0, 1.55, -33);
{ const s = new THREE.Shape(), w = 2.2, h = 1.25, r = .32; s.moveTo(-w / 2 + r, -h / 2); s.lineTo(-.25, -h / 2); s.lineTo(-.55, -h / 2 - .38); s.lineTo(-.55, -h / 2); s.lineTo(w / 2 - r, -h / 2); s.quadraticCurveTo(w / 2, -h / 2, w / 2, -h / 2 + r); s.lineTo(w / 2, h / 2 - r); s.quadraticCurveTo(w / 2, h / 2, w / 2 - r, h / 2); s.lineTo(-w / 2 + r, h / 2); s.quadraticCurveTo(-w / 2, h / 2, -w / 2, h / 2 - r); s.lineTo(-w / 2, -h / 2 + r); s.quadraticCurveTo(-w / 2, -h / 2, -w / 2 + r, -h / 2);
  const m = sh(new THREE.Mesh(new THREE.ExtrudeGeometry(s, { depth: .22, bevelEnabled: true, bevelThickness: .06, bevelSize: .05, bevelSegments: 4, curveSegments: 16 }), M('#FFFFFF', { roughness: .45 }))); m.position.z = -.11; bub.add(m); }
const KEYS = [], DOTS = [];
'MSME'.split('').forEach((ch, i) => { const t = canvasTex(256, 256, g => { g.fillStyle = C.yel; g.fillRect(0, 0, 256, 256); g.fillStyle = C.navy; g.font = '800 170px Poppins'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(ch, 128, 140); });
  const k = sh(new THREE.Mesh(new RoundedBoxGeometry(.4, .4, .16, 4, .06), [mYel, mYel, mYel, mYel, new THREE.MeshStandardMaterial({ map: t, roughness: .45 }), mYel])); k.position.set(-.72 + i * .48, 0, .2); bub.add(k); KEYS.push(k); });
for (let i = 0; i < 3; i++) { const d = sh(new THREE.Mesh(new THREE.SphereGeometry(.07, 24, 16), mNavy)); d.position.set(-.22 + i * .22, 0, .18); bub.add(d); DOTS.push(d); }
const arrow = new THREE.Group(); add(arrow, 1.45, .55, -32.6);
{ const s = new THREE.Shape(); s.moveTo(-.09, .4); s.lineTo(.09, .4); s.lineTo(.09, 0); s.lineTo(.22, 0); s.lineTo(0, -.3); s.lineTo(-.22, 0); s.lineTo(-.09, 0); s.lineTo(-.09, .4);
  arrow.add(sh(new THREE.Mesh(new THREE.ExtrudeGeometry(s, { depth: .1, bevelEnabled: true, bevelThickness: .02, bevelSize: .02, bevelSegments: 2 }), mYel))); }

// ———————————— camera (voice time) · Catmull-Rom on time, never stops ————————————
const CK = [
  [-.3, [-1.7, .45, 2.0], [-1.1, .35, 0]], [1.5, [-.4, 1.2, 3.0], [.0, .85, 0]], [3.4, [.5, 2.3, 4.4], [.1, .55, .5]], [5.1, [.2, 3.6, 2.6], [0, .2, -2.4]],
  [6.3, [0, 3.7, -2.5], [0, 0, -5.2]], [7.7, [.55, 2.6, -1.9], [0, .3, -5.1]], [9.2, [.15, 1.35, -1.2], [0, 1.05, -5]], [11.4, [0, 1.15, -2.45], [0, 1.05, -5]],
  [12.75, [0, 1.15, -3.2], [0, 1.05, -6]], [13.5, [-1.6, 1.2, -6.2], [-1.9, .7, -10.5]], [14.4, [-.9, 1.25, -6.3], [-.7, .7, -10.5]], [15.7, [.5, 1.25, -6.3], [.7, .65, -10.5]],
  [17.0, [1.8, 1.25, -6.3], [2.1, .55, -10.5]], [18.8, [.5, 2.6, -5.6], [0, .45, -10.5]], [20.4, [0, 4.6, -6.6], [0, .2, -12.5]],
  [21.7, [0, 9.5, -7.8], [0, -.6, -15.5]], [24.4, [.9, 11.4, -8.2], [0, -3.1, -16]], [27.2, [-.6, 11.8, -8.0], [0, -3.1, -16]],
  [29.0, [0, 6.0, -13.6], [0, -.4, -21]], [31.9, [1.1, 3.4, -16.4], [0, -.1, -22.2]], [34.4, [-.3, 2.3, -16.9], [-.6, .45, -21.2]], [36.9, [.5, 1.6, -17.7], [.1, .15, -20.8]],
  [39.1, [1.3, 3.6, -16.8], [.4, -.4, -22.4]], [42.0, [0, 2.6, -17.2], [-.2, .35, -21.3]], [43.7, [0, 1.6, -20.6], [0, .9, -27]],
  [44.6, [0, 1.45, -24.2], [0, .75, -28.6]], [46.4, [0, 1.75, -24.6], [0, .8, -29.2]], [47.6, [-.5, 1.8, -28.2], [0, 1.3, -33]], [49.6, [0, 1.6, -29.0], [0, 1.4, -33]],
  [51.6, [0, 1.7, -29.3], [0, 1.45, -33]], [53.4, [0, 1.3, -28.8], [0, .45, -33]], [59.5, [0, 1.35, -29.0], [0, .5, -33]],
];
const ZF = [1.9, 1.9, 1.7, 1.5, 1.35, 1.5, 1.55, 1.45, 1.25, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1.15, 1.4, 1.5, 1.6, 1.3, 1.45, 1, 1.25, 1.3, 1.25, 1.3, 1.3, 1.45, 1.45];
CK.forEach((k, i) => { const f = ZF[i] ?? 1; k[1] = k[1].map((p, c) => k[2][c] + (p - k[2][c]) * f); });
function hermite(keys, v, idx) {
  let i = 0; while (i < keys.length - 2 && v > keys[i + 1][0]) i++;
  const k0 = keys[Math.max(0, i - 1)], k1 = keys[i], k2 = keys[i + 1], k3 = keys[Math.min(keys.length - 1, i + 2)];
  const t0 = k1[0], t1 = k2[0], u = clamp((v - t0) / (t1 - t0)), d = t1 - t0, u2 = u * u, u3 = u2 * u;
  return [0, 1, 2].map(c => { const p1 = k1[idx][c], p2 = k2[idx][c];
    const m1 = k0 === k1 ? 0 : (p2 - k0[idx][c]) / (t1 - k0[0]) * d, m2 = k3 === k2 ? 0 : (k3[idx][c] - p1) / (k3[0] - t0) * d;
    return (2 * u3 - 3 * u2 + 1) * p1 + (u3 - 2 * u2 + u) * m1 + (-2 * u3 + 3 * u2) * p2 + (u3 - u2) * m2; });
}

// ———————————— overlay helpers ————————————
const V3 = new THREE.Vector3();
const proj = (x, y, z) => { V3.set(x, y, z).project(cam); return [(V3.x + 1) / 2 * W, (1 - V3.y) / 2 * H, V3.z < 1]; };
function font2(w, s) { X.font = `${w} ${s}px Poppins`; }
function rrect(x, y, w, h, r) { X.beginPath(); X.roundRect(x, y, w, h, r); }
function label(anchor, dx, dy, title, sub, p, out, dark = 0) {          // pill label with a leader line from a 3D point
  if (p <= 0) return; const [ax, ay, ok] = proj(...anchor); if (!ok) return;
  const x = ax + dx, y = clamp(ay + dy, 150, 1300); font2(600, 30); const tw = X.measureText(title).width; font2(500, 22); const sw = sub ? X.measureText(sub).width : 0;
  const w = Math.max(tw, sw) + 56, h = sub ? 88 : 60, e = eo(p);
  X.save(); X.globalAlpha = clamp(p * 2);
  X.strokeStyle = dark ? 'rgba(255,255,255,.7)' : 'rgba(14,27,71,.55)'; X.lineWidth = 2; X.beginPath(); X.moveTo(ax, ay); X.lineTo(lerp(ax, x, e), lerp(ay, y + h / 2, e)); X.stroke();
  X.fillStyle = C.yel; X.beginPath(); X.arc(ax, ay, 7, 0, 7); X.fill();
  const bx = clamp(dx < 0 ? x - w : x, 40, W - 40 - w); X.save(); rrect(bx, y, w * e, h, 18); X.clip();
  X.shadowColor = 'rgba(14,27,71,.18)'; X.shadowBlur = 24; X.shadowOffsetY = 8; X.fillStyle = dark ? 'rgba(255,255,255,.96)' : '#FFFFFF'; rrect(bx, y, w, h, 18); X.fill(); X.shadowColor = 'transparent';
  X.fillStyle = C.yel; X.fillRect(bx, y, 8, h); X.fillStyle = C.ink; font2(600, 30); X.fillText(title, bx + 30, y + 41); if (sub) { X.fillStyle = C.mute; font2(500, 22); X.fillText(sub, bx + 30, y + 72); }
  X.restore(); X.restore(); out && out.push({ id: title, text: title + (sub ? ' ' + sub : ''), x0: bx, y0: y, x1: bx + w, y1: y + h });
}
function tag(s, x, y, p, out, size = 26, col = C.ink) { if (p <= 0) return; X.save(); X.globalAlpha = clamp(p * 1.5); font2(600, size); X.fillStyle = col; X.fillText(s, x, y + (1 - eo(p)) * 20); X.restore(); out && out.push({ id: s, text: s, x0: x, y0: y - size, x1: x + X.measureText(s).width, y1: y + 6 }); }

// limits table (screen space, top third)
function limitsTable(v, out) {
  const p = ease(v, K.revised - .1, K.revised + .4), q = ease(v, K.eligibility1 - .6, K.eligibility1 - .1); if (p <= 0 || q >= 1) return;
  const x = 64, y = 170 - q * 60, w = W - 128, h = 470; X.save(); X.globalAlpha = (1 - q); X.translate(0, (1 - eo(p)) * -40);
  X.shadowColor = 'rgba(14,27,71,.16)'; X.shadowBlur = 40; X.shadowOffsetY = 14; X.fillStyle = 'rgba(255,255,255,.97)'; rrect(x, y, w, h, 28); X.fill(); X.shadowColor = 'transparent';
  X.fillStyle = C.yel; X.fillRect(x, y + 28, 10, 64);
  font2(700, 40); X.fillStyle = C.ink; X.fillText('Revised MSME limits', x + 40, y + 74); font2(500, 24); X.fillStyle = C.mute; X.fillText('w.e.f. 1 April 2025 · upper limits, ₹ crore', x + 40, y + 110);
  const cx = [x + 40, x + 330, x + 620], hy = y + 168; font2(600, 22); X.fillStyle = C.mute; X.fillText('CATEGORY', cx[0], hy); X.fillText('INVESTMENT', cx[1], hy); X.fillText('TURNOVER', cx[2], hy);
  const rows = [['Micro', 2.5, 1, 10, 5], ['Small', 25, 10, 100, 50], ['Medium', 125, 50, 500, 250]];
  rows.forEach(([n, i1, i0, t1, t0], r) => { const ry = hy + 70 + r * 78; X.fillStyle = '#E3E6EE'; X.fillRect(cx[0], ry - 46, w - 80, 1.5);
    font2(700, 32); X.fillStyle = C.ink; X.fillText(n, cx[0], ry);
    [[i1, i0, K.investment + r * .12, cx[1]], [t1, t0, K.turnover + r * .12, cx[2]]].forEach(([nv, ov, t, xx]) => { const s = ease(v, t, t + .35);
      font2(500, 24); X.fillStyle = C.grey2; const os = `₹${ov} cr`; X.fillText(os, xx, ry - (s > 0 ? 0 : 0)); const ow = X.measureText(os).width;
      if (s > 0) { X.fillStyle = C.grey2; X.fillRect(xx - 2, ry - 9, (ow + 4) * s, 2.5);
        font2(800, 36); X.fillStyle = C.ink; X.save(); X.beginPath(); X.rect(xx + ow + 16, ry - 44, 260, 56); X.clip(); X.fillText(`≤ ₹${nv} cr`, xx + ow + 16, ry + (1 - eo(s)) * 50); X.restore(); } }); });
  font2(500, 18); X.fillStyle = C.mute; X.fillText('Investment in plant & machinery or equipment · Source: udyamregistration.gov.in', x + 40, y + h - 26);
  X.restore(); out && out.push({ id: 'table', text: 'Revised MSME limits w.e.f. 1 April 2025 Micro ≤ ₹2.5 cr ≤ ₹10 cr Small ≤ ₹25 cr ≤ ₹100 cr Medium ≤ ₹125 cr ≤ ₹500 cr', x0: x, y0: y, x1: x + w, y1: y + h });
}

// captions: fixed, centred, Poppins SemiBold 44, keywords accented
function captions(v, out, dark) {
  if (NOSUB || v >= CAP_END) return; const p = PH.find(p => v >= p.a - .12 && v < p.e); if (!p) return;
  const size = 44, y = 1500; font2(600, size); const sp = X.measureText(' ').width;
  const ws = p.words.map(w => { const k = KEYW.has(w[0].replace(/[,.?:]/g, '')); font2(k ? 700 : 600, size); return { s: w[0], t: w[1], k, w: X.measureText(w[0]).width }; });
  const lines = [[]]; let lw = 0; ws.forEach(w => { if (lw + w.w > 900 && lines.at(-1).length) { lines.push([]); lw = 0; } lines.at(-1).push(w); lw += w.w + sp; });
  lines.forEach((l, i) => { const tot = l.reduce((s, w) => s + w.w, 0) + sp * (l.length - 1); let x = (W - tot) / 2; const yy = y + i * 60;
    l.forEach(w => { const a = clamp((v - w.t + .12) / .12); X.save(); X.globalAlpha = .35 + .65 * a; font2(w.k ? 700 : 600, size);
      X.lineWidth = 7; X.lineJoin = 'round'; X.strokeStyle = dark ? 'rgba(6,12,34,.55)' : 'rgba(255,255,255,.85)'; X.strokeText(w.s, x, yy);
      X.fillStyle = w.k ? (dark ? C.yel : '#C98F00') : (dark ? '#FFFFFF' : C.ink); X.fillText(w.s, x, yy); X.restore(); x += w.w + sp; });
    out && out.push({ id: 'cap' + i, text: l.map(w => w.s).join(' '), x0: (W - tot) / 2, y0: yy - size, x1: (W + tot) / 2, y1: yy + 12 }); });
}

// end panel (navy) rising under the 3D comment bubble
function endPanel(v, out) {
  const p = ease(v, K.elbow2 - .3, K.elbow2 + .45); if (p <= 0) return; const top = lerp(H, 1000, p);
  X.save(); X.fillStyle = C.navy; rrect(0, top, W, H - top + 40, 44); X.fill(); X.fillStyle = C.yel; X.fillRect(0, top, W * eo(p), 6);
  const a = k => ease(v, K.elbow2 + .2 + k * .14, K.elbow2 + .6 + k * .14), Y = top - 1000;
  const mo = IMG.mono, mh = 96, mw = mo.width * mh / mo.height;
  X.globalAlpha = a(0); X.drawImage(tintW(mo), 72, Y + 1080, mw, mh); const ww = 330, wh = IMG.word.height * ww / IMG.word.width; X.drawImage(tintW(IMG.word), 72 + mw + 24, Y + 1080 + (mh - wh) / 2, ww, wh);
  X.globalAlpha = a(1); font2(800, 60); X.fillStyle = '#FFFFFF'; X.fillText('Comment', 72, Y + 1290); const cw = X.measureText('Comment ').width;
  X.fillStyle = C.yel; rrect(72 + cw, Y + 1232, 250, 78, 39); X.fill(); X.fillStyle = C.navy; X.fillText('MSME', 72 + cw + 30, Y + 1292);
  X.globalAlpha = a(1.6); font2(500, 30); X.fillStyle = 'rgba(255,255,255,.85)'; X.fillText('Our team will connect with you.', 72, Y + 1356);
  [['T', '+91 72400 22271'], ['E', 'connect@elbowgrease.in'], ['W', 'www.elbowgrease.in']].forEach(([k, s], i) => { X.globalAlpha = a(2.4 + i * .5); const yy = Y + 1450 + i * 64;
    X.fillStyle = 'rgba(255,255,255,.18)'; X.fillRect(72, yy - 44, 720, 1); font2(700, 26); X.fillStyle = C.yel; X.fillText(k, 72, yy); font2(600, 34); X.fillStyle = '#FFFFFF'; X.fillText(s, 128, yy); });
  X.globalAlpha = a(4.2); font2(500, 24); X.fillStyle = 'rgba(255,255,255,.72)'; X.fillText('Elbow Grease Business Solutions Pvt. Ltd.', 72, Y + 1680);
  font2(500, 26); X.fillStyle = '#FFFFFF'; X.fillText('Benefits are subject to applicable eligibility', 72, Y + 1736); X.fillText('and scheme conditions.', 72, Y + 1772);
  X.restore();
  if (p > .9 && out) out.push({ id: 'cta', text: 'Comment MSME', x0: 72, y0: Y + 1230, x1: 700, y1: Y + 1312, pass: true }, { id: 'disc', text: 'Benefits are subject to applicable eligibility and scheme conditions.', x0: 72, y0: Y + 1710, x1: 700, y1: Y + 1780 });
}
const tints = new Map(); function tintW(im) { if (tints.has(im)) return tints.get(im); const c = document.createElement('canvas'); c.width = im.width; c.height = im.height; const g = c.getContext('2d'); g.drawImage(im, 0, 0); g.globalCompositeOperation = 'source-in'; g.fillStyle = '#fff'; g.fillRect(0, 0, c.width, c.height); tints.set(im, c); return c; }

// ———————————— animate the world at voice time v ————————————
const cBg = new THREE.Color(C.bg), cDark = new THREE.Color('#070D24'), cFloorD = new THREE.Color('#0B1434'), cFloor = new THREE.Color(C.floor);
function world(v) {
  // A — steps rise on the first six words; tiles appear on "benefits", one lights on "poora fayda"
  const stepT = [K.aapka, K.business1, K.grow, K.grow + .22, K.grow + .4, K.grow + .62];
  A.steps.forEach((g, i) => { const s = pop(v, stepT[i] - .05, .5); g.scale.set(1, Math.max(.001, s), 1); g.visible = s > .001; });
  A.tiles.forEach((g, i) => { const s = pop(v, K.benefits1 - .2 + i * .08, .4); g.scale.setScalar(Math.max(.001, s)); g.visible = s > .001;
    g.userData.m.emissiveIntensity = i === 1 ? .9 * ease(v, K.poora, K.fayda + .2) : 0; g.userData.m.color.set(i === 1 && v > K.poora ? C.yel : '#D9D3BF'); });
  const sA = 1 - ease(v, K.msme2 + .4, K.certificate);
  A.steps.forEach(g => { g.scale.y *= sA; g.visible = g.visible && sA > .01; }); A.tiles.forEach(g => { g.scale.multiplyScalar(Math.max(.001, sA)); g.visible = g.visible && sA > .01; });
  // B — drop flat, tip upright on "nahi", light leaks, doors open on "gateway"
  const drop = ease(v, K.msme2 - .25, K.msme2 + .35), tip = eio(seg(v, K.nahi - .05, K.nahi + .55));
  B.pivot.visible = v > K.msme2 - .3 && cam.position.z > -5.6; B.pivot.position.y = (1 - drop) * 2.2; B.pivot.rotation.x = -Math.PI / 2 * (1 - tip);
  seal.scale.setScalar(Math.max(.001, pop(v, K.udyam, .45)));
  const crack = ease(v, K.opps1 - .1, K.opps1 + .6) * .06 + eio(seg(v, K.gateway - .15, K.gateway + .55)) * 1.45;
  B.halves[0].rotation.y = -crack; B.halves[1].rotation.y = crack; seal.visible = crack < .05;
  glow.visible = cam.position.z > -4.9; glow.material.opacity = clamp(ease(v, K.growth, K.opps1 + .3) * .55) * (1 - ease(v, K.gateway - .1, K.gateway + .35)); fr.visible = tip > .9;
  fr.scale.setScalar(Math.max(.001, pop(v, K.gateway - .3, .5)));
  // C — monuments rise on their words
  const mT = [K.loans - .2, K.credit, K.government, K.tender];
  MON.forEach((g, i) => { const s = pop(v, mT[i] - .1, .5); g.scale.set(1, Math.max(.001, s), 1); g.visible = s > .001; });
  const sink = 1 - ease(v, K.available1, K.revised + .2); MON.forEach(g => { g.scale.y *= sink; g.visible = g.visible && sink > .01; });
  MON[0].userData.span.scale.x = Math.max(.001, ease(v, K.loans, K.loans + .5));
  MON[1].userData.shield.position.z = .3 + (1 - eo(seg(v, K.credit + .25, K.credit + .65))) * .9; 
  MON[2].userData.seal.position.y = .7 + (1 - eo(seg(v, K.government + .3, K.government + .7))) * .8;
  MON[3].userData.cover.rotation.z = eio(seg(v, K.tender + .3, K.tender + .9)) * 1.9;
  // D — rings expand on turnover; old outlines remain; newly eligible cubes light on "qualify"
  const ex = eio(seg(v, K.turnover, K.turnover + .9)), riseD = ease(v, K.revised - .6, K.revised + .3) * (1 - ease(v, K.eligibility1 - .7, K.eligibility1 + .2));
  D.rings.forEach((m, i) => { m.visible = riseD > 0; const L = m.userData.L, r = lerp(rT(L.to[0]), rT(L.to[1]), ex); m.scale.set(r * riseD + .001, 1, r * riseD + .001); });
  D.olds.forEach(o => { o.material.opacity = .9 * seg(v, K.turnover, K.turnover + .3); o.visible = o.material.opacity > .01 && riseD > .3; });
  D.cubes.forEach((c, i) => { const u = c.userData, s = pop(v, K.revised + i * .015, .4); c.scale.setScalar(Math.max(.001, s)); c.visible = s > .001 && u.r > .25;
    c.scale.multiplyScalar(Math.max(.001, riseD)); c.visible = c.visible && riseD > .01;
    const inNow = u.T <= (v > K.turnover + .5 ? 500 : 250); c.position.y = (inNow ? (LIM.find(L => u.T <= (v > K.turnover + .5 ? L.to[1] : L.to[0]))?.h ?? 0) : 0) + .05;
    const q = u.newly ? ease(v, K.qualify - .1 + (i % 5) * .06, K.qualify + .3 + (i % 5) * .06) : 0;
    u.m.color.set(u.newly && q > .5 ? C.yel : (inNow ? '#FFFFFF' : C.grey2)); u.m.emissiveIntensity = q * .45; c.position.y += q * .06 * Math.sin(q * Math.PI); });
  // E — routes appear on "eligibility", flicker for "scheme"; F — EG marker, scan, plates, one route, glow, stamp
  E.routes.forEach((r, i) => { const s = ease(v, K.eligibility1 - .3 + i * .06, K.eligibility1 + .3 + i * .06); r.visible = s > 0; r.scale.z = Math.max(.001, r.userData.len * s); r.position.z = -(r.userData.len * s / 2 + .22);
    const pick = i === PICK, lit = pick ? ease(v, K.funding - .1, K.funding + .7) : 0, fl = v > K.scheme1 - .1 && v < K.elbow1 - .3 ? .25 * (.5 + .5 * Math.sin(v * 9 + i * 1.7)) : 0;
    r.userData.m.emissiveIntensity = lit * 1.1 + fl; r.userData.m.color.set(lit > .3 ? C.yel : '#CDD2DD'); });
  E.peds.forEach((p, i) => { const s = pop(v, K.eligibility1 + i * .07, .4); p.scale.set(1, Math.max(.001, s), 1); p.visible = s > .001;
    const g = i === PICK ? ease(v, K.available2 - .2, K.available2 + .3) : (i === 1 || i === 4) ? ease(v, K.benefits3 - .1, K.benefits3 + .4) * .6 : 0;
    p.material.emissiveIntensity = g * .6; p.material.color.set(g > .3 ? C.yel : C.grey); });
  const sE = 1 - ease(v, K.give - 1.3, K.give - .4);
  E.peds.forEach(p => { p.scale.y *= sE; p.visible = p.visible && sE > .01; }); E.routes.forEach(r => { r.visible = r.visible && sE > .01; r.scale.x = Math.max(.001, sE); });
  const egIn = ease(v, K.elbow1 - .35, K.elbow1 + .25) * sE; eg.position.y = (1 - egIn) * 3.4; eg.visible = egIn > 0; eg.rotation.y = .35 * (1 - egIn) + .25;
  const sc = seg(v, K.eligibility2 - .1, K.eligibility2 + .8); scan.material.opacity = Math.sin(sc * Math.PI) * .5; scan.position.y = .02 + sc * .5;
  E.plates.forEach((p, i) => { const s = ease(v, K.requirements - .1 + i * .22, K.requirements + .25 + i * .22); p.position.y = .02 + i * .03 + (1 - s) * 1.4; p.visible = s > 0 && sE > .01; p.scale.setScalar(Math.max(.001, sE)); });
  const cIn = pop(v, K.eligibility1 - .5, .45); cube.scale.setScalar(Math.max(.001, sE * cIn)); cube.visible = sE * cIn > .01; stamp.scale.setScalar(Math.max(.001, sE));
  const st = seg(v, K.consultancy - .35, K.consultancy + .05); stamp.position.set(.0, lerp(2.4, .36, eio(st)), -20.5); stamp.visible = v > K.consultancy - .6;
  cube.scale.y *= 1 - .12 * Math.sin(seg(v, K.consultancy + .02, K.consultancy + .3) * Math.PI);
  // G — advantage
  const up = ease(v, K.give - .1, K.advantage + .2); hero.position.y = .25 + up * .5; plinth.scale.set(1, Math.max(.001, pop(v, K.give - .4, .5)), 1); plinth.position.y = .25 * plinth.scale.y; plinth.visible = v > K.give - .45; hero.visible = v > K.give - .6;
  const ad = pop(v, K.advantage - .05, .5); const gone = 1 - ease(v, K.deserves + .55, K.deserves + 1.05); adv.scale.set(1, Math.max(.001, ad * gone), 1); adv.position.y = 1.12 - (1 - gone) * .5; adv.visible = ad * gone > .001; plinth.scale.y *= gone; hero.scale.setScalar(Math.max(.001, gone)); plinth.visible = plinth.visible && gone > .01; hero.visible = hero.visible && gone > .01; adv.material = v > K.deserves - .1 ? advYel : mNavy; advYel.emissiveIntensity = .5 * ease(v, K.deserves - .1, K.deserves + .4);
  // H — bubble inflates on "explore", arrow pulses on "neeche", dots type on "comment", keys land on "MSME"
  const bi = pop(v, K.explore - .3, .6); bub.scale.setScalar(Math.max(.001, bi)); bub.rotation.y = (1 - eo(seg(v, K.explore - .3, K.explore + .5))) * -.6;
  arrow.visible = v > K.neeche - .1; arrow.position.y = .55 - .12 * Math.abs(Math.sin((v - K.neeche) * 4)); arrow.scale.setScalar(Math.max(.001, pop(v, K.neeche - .1, .4)));
  const keysOn = v > K.msme3 - .15; DOTS.forEach((d, i) => { d.visible = !keysOn && v > K.comment - .1; d.position.y = .08 * Math.max(0, Math.sin((v - K.comment) * 9 - i * 1.1)); });
  KEYS.forEach((k, i) => { const s = seg(v, K.msme3 - .12 + i * .16, K.msme3 + .2 + i * .16); k.visible = s > 0; k.position.y = (1 - eo(s)) * 1.2; k.position.z = .2 - (s > .8 ? .05 * Math.sin((s - .8) * 5 * Math.PI) : 0); });
  // keynote dark beat
  const dk = ease(v, K.give - .45, K.give + .1) * (1 - ease(v, K.deserves + .55, K.explore - .4));
  scene.background.copy(cBg).lerp(cDark, dk); scene.fog.color.copy(scene.background); floorMat.color.copy(cFloor).lerp(cFloorD, dk);
  hemi.intensity = .55 * (1 - .85 * dk); key.intensity = 2.4 * (1 - .8 * dk); scene.environmentIntensity = .55 * (1 - .7 * dk); spot.intensity = 260 * dk;
  return dk;
}

// ———————————— frame ————————————
function frame(v, out) {
  const p = hermite(CK, v, 1), tg = hermite(CK, v, 2);
  if (COVER) { p[0] = 1.1; p[1] = .6; p[2] = .9; tg[0] = 0; tg[1] = 1.75; tg[2] = -5.2; }
  cam.position.set(...p); cam.lookAt(...tg); cam.updateMatrixWorld();
  key.position.set(tg[0] + 4, 9, tg[2] + 5); key.target.position.set(tg[0], 0, tg[2]);
  const dk = world(v);
  const f = Math.hypot(p[0] - tg[0], p[1] - tg[1], p[2] - tg[2]); post.dof.focus = f; post.dof.aper = 7 * f; post.dof.maxCoc = 12;
  post.composer.render();
  X.clearRect(0, 0, W, H); if (COVER) return;
  // labels
  label([-1.6 + .8, .07, 1.3], 60, -330, 'MSME benefits', 'are you using all of them?', ease(v, K.benefits1 + .1, K.benefits1 + .5) * (1 - ease(v, K.msme2 - .5, K.msme2 - .1)), out);
  label([0, .1, -5], -40, -520, 'Udyam Registration', 'more than a certificate', ease(v, K.certificate, K.certificate + .4) * (1 - ease(v, K.nahi + .3, K.nahi + .6)), out);
  label([0, 2.25, -5], 0, -260, 'A gateway', 'to new opportunities', ease(v, K.gateway - .1, K.gateway + .3) * (1 - ease(v, K.bizloans - .2, K.bizloans + .1)), out);
  const ML = [['Business loans', K.loans, [CX[0], 1.05, -10.5]], ['Credit guarantee', K.credit + .1, [CX[1], 1.1, -10.5]], ['Government incentives', K.government + .1, [CX[2], .78, -10.5]], ['Tender opportunities', K.tender + .1, [CX[3], .3, -10.5]]];
  ML.forEach(([s, t, a], i) => label(a, i % 2 ? 40 : -40, -300 - (i % 2) * 120, s, i === 1 ? 'schemes' : '', ease(v, t, t + .4) * (1 - ease(v, K.revised - .6, K.revised - .2)), out));
  tag('For eligible enterprises', 72, 330, ease(v, K.eligible1, K.eligible1 + .4) * (1 - ease(v, K.revised - .6, K.revised - .2)), out, 34);
  tag('Subject to scheme conditions', 72, 372, ease(v, K.eligible1 + .3, K.eligible1 + .7) * (1 - ease(v, K.revised - .6, K.revised - .2)), out, 24, C.mute);
  limitsTable(v, out);
  label([rT(500) * .72, .1, -16 + rT(500) * .69], 40, 60, 'More businesses qualify', 'within the revised limits', ease(v, K.qualify, K.qualify + .4) * (1 - ease(v, K.eligibility1 - .6, K.eligibility1 - .2)), out);
  label([0, .36, -20.5], 30, -420, 'Which scheme fits?', 'eligibility decides', ease(v, K.eligibility1 + .2, K.eligibility1 + .6) * (1 - ease(v, K.elbow1 - .4, K.elbow1)), out);
  const FL = [['Elbow Grease', 'professional consultancy', K.elbow1 + .1, [-1.25, 1.6, -21], 40, -300], ['Eligibility & requirements', 'understood first', K.eligibility2 + .1, [.62, .1, -20.3], 40, -300],
    ['Suitable funding schemes', 'and available benefits', K.funding, [PX[PICK], .5, -24.7], 20, -320]];
  FL.forEach(([s, sub, t, a, dx, dy], i) => label(a, dx, dy, s, sub, ease(v, t, t + .4) * (1 - ease(v, (FL[i + 1] ? FL[i + 1][2] : K.give - .5) - .4, (FL[i + 1] ? FL[i + 1][2] : K.give - .5))), out));
  // advantage line (keynote)
  { const a = ease(v, K.give, K.give + .4) * (1 - ease(v, K.deserves + .45, K.deserves + .85)); if (a > 0) { X.save(); X.globalAlpha = a; font2(700, 52); X.fillStyle = '#FFFFFF'; X.textAlign = 'center';
    X.fillText('Give your business', W / 2, 330); X.fillStyle = C.yel; font2(800, 64); X.fillText('the advantage it deserves.', W / 2, 410); X.restore(); out && out.push({ id: 'adv', text: 'Give your business the advantage it deserves.', x0: 100, y0: 280, x1: 980, y1: 420 }); } }
  // CTA title above the bubble
  { const a = ease(v, K.comment - .2, K.comment + .2) * (1 - ease(v, K.elbow2 - .4, K.elbow2)); if (a > 0) { X.save(); X.globalAlpha = a; X.textAlign = 'center'; font2(600, 34); X.fillStyle = C.mute; X.fillText('Explore the right opportunities', W / 2, 250 + (1 - eo(a)) * 20);
    font2(800, 76); X.fillStyle = C.ink; X.fillText('Comment “MSME”', W / 2, 340 + (1 - eo(a)) * 20); X.restore(); out && out.push({ id: 'cta1', text: 'Explore the right opportunities Comment “MSME”', x0: 140, y0: 210, x1: 940, y1: 360 }); } }
  captions(v, out, dk > .15 || (v > K.revised + .5 && v < K.eligibility1 - .2));
  endPanel(v, out);
}

window.DUR = DUR;
window.render = t => frame(t - OFF);
window.TEXTS = t => { const out = []; frame(t - OFF, out); return out; };
// sound events (film time)
window.EV = (() => { const ev = [], e = (v, type, o = {}) => ev.push({ t: +(v + OFF).toFixed(3), type, ...o });
  [K.aapka, K.business1, K.grow, K.grow + .22, K.grow + .4, K.grow + .62].forEach((t, i) => e(t, 'block', { i }));
  for (let i = 0; i < 5; i++) e(K.benefits1 - .2 + i * .08, 'tile', { i }); e(K.poora, 'chime');
  e(K.msme2 - .25, 'whoosh', { d: .5 }); e(K.msme2 + .3, 'paper'); e(K.udyam, 'seal'); e(K.nahi, 'tip'); e(K.growth, 'shimmer', { d: K.gateway - K.growth });
  e(K.gateway - .1, 'door'); e(K.gateway + .2, 'whoosh', { d: .9 });
  [K.loans - .2, K.credit, K.government, K.tender].forEach((t, i) => e(t - .1, 'rise', { i })); e(K.credit + .55, 'lock'); e(K.government + .65, 'seal'); e(K.tender + .4, 'paper');
  e(K.revised - .5, 'whoosh', { d: .9 }); e(K.investment, 'tick'); e(K.turnover, 'expand', { d: .9 }); e(K.qualify, 'chime'); e(K.qualify + .15, 'chime', { hi: 1 });
  e(K.eligibility1 - .3, 'lines', { d: .6 }); e(K.elbow1 - .1, 'thud'); e(K.eligibility2, 'scan', { d: .8 }); [0, 1, 2].forEach(i => e(K.requirements + .22 * i + .2, 'plate', { i }));
  e(K.funding, 'route', { d: .7 }); e(K.available2, 'chime'); e(K.consultancy - .02, 'stamp');
  e(K.give - .4, 'drop'); e(K.advantage, 'hit'); e(K.explore - .3, 'pop'); e(K.neeche, 'tick'); e(K.comment, 'type', { d: .6 });
  [0, 1, 2, 3].forEach(i => e(K.msme3 + .2 + i * .16, 'key', { i })); e(K.elbow2 - .3, 'whoosh', { d: .7 }); e(K.end + .3, 'end');
  return ev; })();
window.render(0); window.READY = true;
