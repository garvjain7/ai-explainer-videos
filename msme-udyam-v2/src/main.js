// MSME Udyam v2: "The Opportunity File". Everything is a document on a desk; Udyam opens as a gatefold of opportunities.
// Page contract: render(t), DUR, EV, TEXTS, READY. Story times are VOICE time v = t - OFF (vo/words_final.json).
// ?nosub=1 hides captions · ?ssaa=1 fast drafts · ?cover=1 cover still
import * as THREE from 'three';
import { RGBELoader } from 'three/addons/loaders/RGBELoader.js';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { TTFLoader } from 'three/addons/loaders/TTFLoader.js';
import { Font } from 'three/addons/loaders/FontLoader.js';
import { TextGeometry } from 'three/addons/geometries/TextGeometry.js';
import { makePost } from '/core/three/post.js';

const CAMQ = new URLSearchParams(location.search).get('cam');
const Q = new URLSearchParams(location.search), NOSUB = Q.get('nosub') === '1', SS = +(Q.get('ssaa') ?? 2), COVER = Q.get('cover') === '1';
const W = 1080, H = 1920, OFF = .33, DUR = 58.8, PI = Math.PI;
const C = { desk: '#E9ECF1', navy: '#0E1B47', navy2: '#1C2C66', navy3: '#33447F', paper: '#FBFAF6', yel: '#F5B800', yel2: '#FFD45C', grey: '#B9C0CE', ink: '#0E1B47', mute: '#5D6684', stage: '#0A1536' };
const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x)), lerp = (a, b, t) => a + (b - a) * t, seg = (t, a, b) => clamp((t - a) / (b - a));
const eio = t => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2, eo = t => 1 - Math.pow(1 - t, 3), eo5 = t => 1 - Math.pow(1 - t, 5), ei = t => t * t * t;
const back = (t, s = 1.6) => t >= 1 ? 1 : 1 + (s + 1) * Math.pow(t - 1, 3) + s * Math.pow(t - 1, 2);
const E = (v, a, d, f = eio) => f(clamp((v - a) / d));
const settle = (v, a, d = .6) => { const t = clamp((v - a) / d); return t <= 0 ? 0 : 1 - Math.exp(-5.5 * t) * Math.cos(9 * t) * (1 - t); }; // follow-through
let RS = 7; const rnd = () => (RS = (RS * 16807) % 2147483647) / 2147483647;

// ———————————— words ————————————
const WD = await (await fetch('./vo/words_final.json')).json();          // [token, start, end]
const at = (tok, n = 1) => { let k = 0; for (const w of WD) if (w[0].replace(/[^\w"]/g, '') === tok && ++k === n) return w[1]; throw new Error('no word ' + tok + n); };
const K = {
  aapka: at('Aapka'), business1: at('business'), grow: at('grow'), lekin1: at('lekin'), msme1: at('MSME'), benefits1: at('benefits'), poora: at('poora'), fayda: at('fayda'),
  msme2: at('MSME', 2), udyam: at('Udyam'), certificate: at('certificate'), nahi: at('nahi'), balki: at('balki'), growth: at('growth'), naye: at('naye'), gateway: at('gateway'),
  bizloans: at('Business'), loans: at('loans'), credit: at('credit'), government: at('government'), tender: at('tender'), benefits2: at('benefits', 2), eligible1: at('eligible'),
  revised: at('Revised'), investment: at('investment'), turnover: at('turnover'), ab: at('ab'), businesses: at('businesses'), qualify: at('qualify'),
  lekin2: at('lekin', 2), eligibility1: at('eligibility'), suitable1: at('suitable'), scheme1: at('scheme'), zaroori: at('zaroori'),
  yahi: at('Yahi'), elbow1: at('Elbow'), hum: at('hum'), eligibility2: at('eligibility', 2), requirements: at('requirements'), suitable2: at('suitable', 2), funding: at('funding'),
  available2: at('available', 2), benefits3: at('benefits', 3), professional: at('professional'), consultancy: at('consultancy'),
  give: at('Give'), advantage: at('advantage'), deserves: at('deserves'), apne: at('Apne'), explore: at('explore'), neeche: at('neeche'), comment: at('comment'), msme3: at('"MSME"'),
  elbow2: at('Elbow', 2), team: at('team'), connect: at('connect'), end: WD.at(-1)[2],
};
const KEYW = new Set(['MSME', 'Udyam', 'Registration', 'certificate', 'gateway', 'loans', 'credit', 'guarantee', 'government', 'incentives', 'tender', 'Revised', 'investment', 'turnover', 'limits', 'qualify', 'eligibility', 'suitable', 'scheme', 'Elbow', 'Grease', 'funding', 'consultancy', 'advantage', 'comment', '"MSME"', 'eligible']);
const PHI = await (await fetch('./vo/phrases.json')).json();
const PH = PHI.map(([a, b]) => ({ a: WD[a][1], words: WD.slice(a, b + 1).map((w, k) => (a + k === b && w[0] === 'hain' && WD[b + 1]?.[0] === 'lekin') ? [w[0] + '—', w[1], w[2]] : w) }));
PH.forEach((p, i) => p.e = PH[i + 1] ? PH[i + 1].a - .02 : p.words.at(-1)[2] + .5);

// ———————————— renderer ————————————
const renderer = new THREE.WebGLRenderer({ antialias: false, preserveDrawingBuffer: true, powerPreference: 'high-performance' });
renderer.setPixelRatio(1); renderer.setSize(W * SS, H * SS, false);
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.toneMapping = THREE.NeutralToneMapping; renderer.outputColorSpace = THREE.SRGBColorSpace;
document.getElementById('stage').appendChild(renderer.domElement);
const ov = document.getElementById('ov'), X = ov.getContext('2d');
const scene = new THREE.Scene(); scene.background = new THREE.Color(C.desk);
const cam = new THREE.PerspectiveCamera(36, W / H, .03, 60);
const post = makePost(renderer, scene, cam, W, H, { ssaa: SS, ao: true, aoRadius: .18, aoAmt: .65 });
post.vig.uniforms.amt.value = .2; post.bloom.strength = .1;

await Promise.all(['500', '600', '700', '800'].map(w => document.fonts.load(`${w} 40px Poppins`, 'Aa₹≤×')));
const hdr = await new RGBELoader().loadAsync('/core/assets/polyhaven/photo_studio_loft_hall_2k.hdr'); hdr.mapping = THREE.EquirectangularReflectionMapping;
scene.environment = hdr; scene.environmentIntensity = .5;
const font = new Font(await new Promise((res, rej) => new TTFLoader().load('./fonts/Poppins-ExtraBold.ttf', res, undefined, rej)));
const loadImg = src => new Promise((res, rej) => { const im = new Image(); im.onload = () => res(im); im.onerror = () => rej(new Error(src)); im.src = src; });
const IMG = { mono: await loadImg('./brand/eg-monogram.png'), word: await loadImg('./brand/eg-wordmark.png') };
const tints = new Map(); function tintIm(im, col) { const k = im.src + col; if (tints.has(k)) return tints.get(k); const c = document.createElement('canvas'); c.width = im.width; c.height = im.height; const g = c.getContext('2d'); g.drawImage(im, 0, 0); g.globalCompositeOperation = 'source-in'; g.fillStyle = col; g.fillRect(0, 0, c.width, c.height); tints.set(k, c); return c; }

// lights
const hemi = new THREE.HemisphereLight('#ffffff', '#c3cad8', .6); scene.add(hemi);
const key = new THREE.DirectionalLight('#fff4e6', 2.3); key.castShadow = true; key.shadow.mapSize.set(2048, 2048); key.shadow.bias = -.0003; key.shadow.normalBias = .015; key.shadow.radius = 4;
Object.assign(key.shadow.camera, { left: -3.2, right: 3.2, top: 3.2, bottom: -3.2, near: .5, far: 30 }); scene.add(key, key.target);
const rim = new THREE.DirectionalLight('#cfe0ff', .6); scene.add(rim, rim.target);
const glow = new THREE.PointLight('#FFC94A', 0, 3.2, 1.6); scene.add(glow);
const spot = new THREE.SpotLight('#fff1d0', 0, 12, .36, .55, 1.2); spot.castShadow = true; spot.shadow.mapSize.set(1024, 1024); scene.add(spot, spot.target);
function setLights(cx, cz, o = {}) {
  key.position.set(cx - 2.6, 6.5, cz + 3.4); key.target.position.set(cx, 0, cz); key.intensity = o.key ?? 2.3; key.color.set(o.keyCol ?? '#fff4e6');
  rim.position.set(cx + 3, 3, cz - 4); rim.target.position.set(cx, 0, cz); rim.intensity = o.rim ?? .6;
  hemi.intensity = o.hemi ?? .6; scene.environmentIntensity = o.env ?? .5;
}

// ———————————— materials, textures, builders ————————————
const M = (color, o = {}) => new THREE.MeshStandardMaterial({ color, roughness: .6, metalness: 0, ...o });
const mPaper = M(C.paper, { roughness: .86 }), mNavy = new THREE.MeshPhysicalMaterial({ color: C.navy, roughness: .52, sheen: .4, sheenColor: new THREE.Color('#4a5a9a'), sheenRoughness: .6 }),
  mNavy2 = M(C.navy2, { roughness: .55 }), mWhite = M('#F4F5F8', { roughness: .5 }), mFoil = M(C.yel, { metalness: .65, roughness: .3 }), mGold = M('#E8B23A', { metalness: .9, roughness: .28 }),
  mYel = M(C.yel, { roughness: .45 }), mEdge = M('#E6E3DA', { roughness: .9 });
const sh = o => { o.traverse(m => { if (m.isMesh) { m.castShadow = true; m.receiveShadow = true; } }); return o; };
const rbox = (w, h, d, mat, r = .02, seg = 3) => sh(new THREE.Mesh(new RoundedBoxGeometry(w, h, d, seg, Math.min(r, w / 2.01, h / 2.01, d / 2.01)), mat));
const grp = (...ch) => { const g = new THREE.Group(); ch.forEach(c => c && g.add(c)); return g; };
const at3 = (o, x = 0, y = 0, z = 0) => { o.position.set(x, y, z); return o; };
function ctex(w, h, draw) { const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d'); draw && draw(g, w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; t.g = g; t.c = c; return t; }
const f2 = (g, w, s) => g.font = `${w} ${s}px Poppins`;
function tx(g, s, x, y, size, weight = 600, col = C.ink, align = 'left', ls = 0) { f2(g, weight, size); g.fillStyle = col; g.textAlign = align; g.textBaseline = 'alphabetic'; if (ls) { g.letterSpacing = ls + 'px'; } g.fillText(s, x, y); g.letterSpacing = '0px'; return g.measureText(s).width; }
function rr(g, x, y, w, h, r) { g.beginPath(); g.roundRect(x, y, w, h, r); }
function tick(g, x, y, s, col, lw = s * .16, p = 1) { if (p <= 0) return; g.save(); g.strokeStyle = col; g.lineWidth = lw; g.lineCap = 'round'; g.lineJoin = 'round'; const pts = [[x - s * .42, y], [x - s * .12, y + s * .3], [x + s * .45, y - s * .34]];
  const L1 = Math.hypot(pts[1][0] - pts[0][0], pts[1][1] - pts[0][1]), L2 = Math.hypot(pts[2][0] - pts[1][0], pts[2][1] - pts[1][1]), d = (L1 + L2) * p; g.beginPath(); g.moveTo(...pts[0]);
  if (d <= L1) g.lineTo(lerp(pts[0][0], pts[1][0], d / L1), lerp(pts[0][1], pts[1][1], d / L1)); else { g.lineTo(...pts[1]); const q = (d - L1) / L2; g.lineTo(lerp(pts[1][0], pts[2][0], q), lerp(pts[1][1], pts[2][1], q)); } g.stroke(); g.restore(); }
function lines(g, x, y, w, n, gap = 26, col = 'rgba(14,27,71,.12)', h = 9) { for (let i = 0; i < n; i++) { g.fillStyle = col; rr(g, x, y + i * gap, w * (i % 3 === 2 ? .62 : i % 2 ? .86 : 1), h, h / 2); g.fill(); } }
function grain(g, w, h, a = .035, s = 1) { const d = g.getImageData(0, 0, w, h), p = d.data; for (let i = 0; i < p.length; i += 4) { const n = (rnd() - .5) * 255 * a * s; p[i] += n; p[i + 1] += n; p[i + 2] += n; } g.putImageData(d, 0, 0); }
function text3d(s, size, depth, mat, align = 'center') { const g = new TextGeometry(s, { font, size, depth, curveSegments: 8, bevelEnabled: true, bevelThickness: depth * .18, bevelSize: size * .014, bevelSegments: 3 }); g.computeBoundingBox(); const b = g.boundingBox; g.translate(align === 'center' ? -(b.max.x + b.min.x) / 2 : -b.min.x, 0, -depth / 2); return sh(new THREE.Mesh(g, mat)); }
// sheet with a printed top face (lies flat; text top towards -z)
function sheet(w, d, t, tex, side = mEdge, bottom) { const m = new THREE.Mesh(new THREE.BoxGeometry(w, t, d), [side, side, new THREE.MeshStandardMaterial({ map: tex, roughness: .82 }), bottom ?? side, side, side]); return sh(m); }
const extr = (shape, depth, mat, bev = .01, segs = 3) => { const g = new THREE.ExtrudeGeometry(shape, { depth, bevelEnabled: bev > 0, bevelThickness: bev, bevelSize: bev * .8, bevelSegments: segs, curveSegments: 24 }); g.center(); return sh(new THREE.Mesh(g, mat)); };
function scallop(r, n = 24, amp = .07) { const s = new THREE.Shape(); for (let i = 0; i <= n * 8; i++) { const a = i / (n * 8) * PI * 2, rr2 = r * (1 + amp * Math.cos(a * n)); const x = Math.cos(a) * rr2, y = Math.sin(a) * rr2; i ? s.lineTo(x, y) : s.moveTo(x, y); } return s; }
const circle = r => { const s = new THREE.Shape(); s.absarc(0, 0, r, 0, PI * 2, false); return s; };

// desk surfaces (one per set)
const deskTex = ctex(1024, 1024, (g, w, h) => { g.fillStyle = '#EEF0F4'; g.fillRect(0, 0, w, h); grain(g, w, h, .02); }); deskTex.wrapS = deskTex.wrapT = THREE.RepeatWrapping; deskTex.repeat.set(6, 6);
const deskMat = new THREE.MeshStandardMaterial({ map: deskTex, roughness: .9 });
const stageMat = M(C.stage, { roughness: .7 });
const FLOORS = []; function floor(cx, mat = deskMat) { const f = new THREE.Mesh(new THREE.PlaneGeometry(26, 26), mat); f.rotation.x = -PI / 2; f.position.set(cx, 0, 0); f.receiveShadow = true; scene.add(f); FLOORS.push(f); return f; }
const SETS = {};
const set = (name, cx) => { const g = new THREE.Group(); g.position.x = cx; scene.add(g); SETS[name] = g; return g; };

// ═════════════ A · the hook: invoices stacking + the half-used MSME benefits wallet (x 0) ═════════════
floor(0);
const A = set('A', 0);
const invTex = [0, 1, 2, 3].map(k => ctex(600, 850, (g, w, h) => {
  g.fillStyle = '#FFFFFF'; g.fillRect(0, 0, w, h);
  g.fillStyle = C.navy; g.fillRect(0, 0, w, 14);
  tx(g, 'TAX INVOICE', 48, 96, 40, 800, C.navy); tx(g, `No. INV-${2400 + k * 37}`, w - 48, 92, 22, 600, C.mute, 'right');
  tx(g, 'Bill to', 48, 168, 20, 600, C.mute); lines(g, 48, 184, 230, 3, 24);
  tx(g, 'Date', 360, 168, 20, 600, C.mute); lines(g, 360, 184, 190, 2, 24);
  g.fillStyle = 'rgba(14,27,71,.06)'; g.fillRect(48, 300, w - 96, 44); tx(g, 'Item', 64, 330, 20, 700, C.navy); tx(g, 'Amount', w - 64, 330, 20, 700, C.navy, 'right');
  for (let i = 0; i < 6; i++) { lines(g, 64, 370 + i * 52, 260, 1, 0, 'rgba(14,27,71,.14)'); tx(g, ['12,400', '8,750', '22,000', '4,300', '16,900', '9,600'][(i + k) % 6], w - 64, 382 + i * 52, 22, 600, 'rgba(14,27,71,.7)', 'right'); }
  g.fillStyle = C.navy; g.fillRect(48, 700, w - 96, 3);
  tx(g, 'Total', 64, 760, 30, 700, C.navy); tx(g, ['₹ 73,950', '₹ 1,18,400', '₹ 48,500', '₹ 2,06,000'][k], w - 64, 762, 40, 800, C.navy, 'right');
  if (k % 2 === 0) { g.save(); g.translate(430, 620); g.rotate(-.2); g.strokeStyle = 'rgba(32,150,90,.75)'; g.lineWidth = 6; rr(g, -90, -34, 180, 68, 10); g.stroke(); tx(g, 'PAID', 0, 16, 40, 800, 'rgba(32,150,90,.75)', 'center'); g.restore(); }
  grain(g, w, h, .02);
}));
const SHEETS = [], NSH = 16;
const sheetT = [-3, -2.7, -2.4, -2.1, -1.8, -1.5, -1.2, -.9, -.6, -.36, .07, .46, .85, 1.08, 1.24, 1.48];
for (let i = 0; i < NSH; i++) { const s = sheet(.84, 1.19, .011, invTex[i % 4]); A.add(s); SHEETS.push({ m: s, t: sheetT[i], rz: (rnd() - .5) * .14, dx: (rnd() - .5) * .05, dz: (rnd() - .5) * .05, r0: (rnd() - .5) * .9 }); }
// wallet: navy leather folder with a pocket, four benefit cards
const WAL = grp(); A.add(at3(WAL, 1.42, 0, .05)); WAL.rotation.y = -.12;
WAL.add(at3(rbox(1.08, .04, 1.42, mNavy, .03), 0, .02, 0));
const pocketTex = ctex(1080, 520, (g, w, h) => { g.fillStyle = C.navy; g.fillRect(0, 0, w, h); grain(g, w, h, .05);
  g.strokeStyle = 'rgba(245,184,0,.55)'; g.setLineDash([10, 10]); g.lineWidth = 4; rr(g, 26, 26, w - 52, h - 52, 30); g.stroke(); g.setLineDash([]);
  tx(g, 'MSME', 70, 200, 92, 800, C.yel); tx(g, 'BENEFITS', 70, 300, 70, 800, '#FFFFFF', 'left', 6); tx(g, 'Are you using all of them?', 70, 400, 36, 500, 'rgba(255,255,255,.7)'); });
const pocket = sheet(1.08, .52, .03, pocketTex, mNavy); WAL.add(at3(pocket, 0, .085, .44));
const CARDS = [['Business loans', 'bank'], ['Credit guarantee', 'shield'], ['Govt. incentives', 'rosette'], ['Tender opportunities', 'tender']].map(([name, ic], i) => {
  const tex = ctex(860, 560, (g, w, h) => { g.fillStyle = i === 0 ? C.yel : '#FFFFFF'; rr(g, 0, 0, w, h, 34); g.fill();
    g.fillStyle = i === 0 ? C.navy : 'rgba(14,27,71,.08)'; g.beginPath(); g.arc(96, 92, 54, 0, 7); g.fill(); icon(g, ic, 96, 92, 50, i === 0 ? C.yel : C.navy);
    tx(g, name, 176, 112, 56, 800, C.navy); tx(g, i === 0 ? 'In use' : 'Not explored', 176, 170, 32, 600, i === 0 ? C.navy : C.mute);
    lines(g, 50, 260, w - 100, 6, 40, i === 0 ? 'rgba(14,27,71,.16)' : 'rgba(14,27,71,.08)', 12);
    if (i) { g.strokeStyle = 'rgba(14,27,71,.4)'; g.lineWidth = 7; rr(g, w - 128, 82, 66, 52, 10); g.stroke(); g.beginPath(); g.arc(w - 95, 82, 20, PI, 0); g.stroke(); }
    else tick(g, w - 95, 100, 70, C.navy, 12); });
  const m = sheet(.86, .56, .008, tex, mWhite); const piv = grp(m); m.position.z = -.28; WAL.add(at3(piv, (i - 1.5) * .015, .09 + i * .004, .1 - i * .13)); return { piv, m, i };
});
function icon(g, k, x, y, s, col) {
  g.save(); g.translate(x, y); g.fillStyle = col; g.strokeStyle = col; g.lineWidth = s * .09; g.lineJoin = 'round'; g.lineCap = 'round'; const u = s / 2;
  if (k === 'bank') { g.beginPath(); g.moveTo(-u, -u * .35); g.lineTo(0, -u); g.lineTo(u, -u * .35); g.closePath(); g.fill(); for (let i = -2; i <= 2; i++) if (i) g.fillRect(i * u * .36 - u * .07, -u * .25, u * .14, u * .9); g.fillRect(-u, u * .7, u * 2, u * .22); }
  if (k === 'shield') { g.beginPath(); g.moveTo(0, -u); g.lineTo(u * .8, -u * .65); g.lineTo(u * .7, u * .2); g.quadraticCurveTo(u * .4, u * .8, 0, u); g.quadraticCurveTo(-u * .4, u * .8, -u * .7, u * .2); g.lineTo(-u * .8, -u * .65); g.closePath(); g.fill(); }
  if (k === 'rosette') { g.beginPath(); g.arc(0, -u * .2, u * .62, 0, 7); g.fill(); g.beginPath(); g.moveTo(-u * .45, u * .2); g.lineTo(-u * .6, u); g.lineTo(-u * .25, u * .8); g.lineTo(-u * .05, u * .3); g.fill(); g.beginPath(); g.moveTo(u * .45, u * .2); g.lineTo(u * .6, u); g.lineTo(u * .25, u * .8); g.lineTo(u * .05, u * .3); g.fill(); }
  if (k === 'tender') { g.strokeRect(-u * .85, -u * .55, u * 1.7, u * 1.2); g.beginPath(); g.moveTo(-u * .85, -u * .55); g.lineTo(0, u * .15); g.lineTo(u * .85, -u * .55); g.stroke(); }
  g.restore();
}

// ═════════════ B/C · the Udyam certificate: a gatefold whose inside is a pop-up of opportunities (x 20) ═════════════
floor(20);
const B = set('B', 20);
const CW = 1.6, CD = 2.2, CT = .014;
const certTex = ctex(1024, 1408, (g, w, h) => {
  g.fillStyle = '#FBF8EF'; g.fillRect(0, 0, w, h);
  // guilloche border
  g.strokeStyle = 'rgba(14,27,71,.85)'; g.lineWidth = 10; g.strokeRect(34, 34, w - 68, h - 68);
  g.lineWidth = 1.4; for (let k = 0; k < 2; k++) { g.strokeStyle = k ? 'rgba(245,184,0,.7)' : 'rgba(14,27,71,.35)'; g.beginPath();
    for (let i = 0; i <= 2400; i++) { const t = i / 2400, per = 2 * (w + h - 200); let d = t * per, x, y; if (d < w - 100) { x = 50 + d; y = 56; } else if ((d -= w - 100) < h - 100) { x = w - 56; y = 50 + d; } else if ((d -= h - 100) < w - 100) { x = w - 50 - d; y = h - 56; } else { d -= w - 100; x = 56; y = h - 50 - d; }
      const o = Math.sin(t * 360 + k * PI) * 7; const nx = (y === 56 || y === h - 56) ? 0 : o, ny = (y === 56 || y === h - 56) ? o : 0; i ? g.lineTo(x + nx, y + ny) : g.moveTo(x + nx, y + ny); } g.stroke(); }
  // rosette guilloche behind title
  g.save(); g.translate(w / 2, 330); g.strokeStyle = 'rgba(14,27,71,.07)'; g.lineWidth = 1.2; for (let i = 0; i < 48; i++) { g.rotate(PI / 24); g.beginPath(); g.ellipse(0, 0, 230, 70, 0, 0, 7); g.stroke(); } g.restore();
  tx(g, 'GOVERNMENT OF INDIA · MINISTRY OF MSME', w / 2, 170, 24, 700, C.mute, 'center', 3);
  tx(g, 'UDYAM', w / 2, 300, 120, 800, C.navy, 'center', 10);
  tx(g, 'REGISTRATION CERTIFICATE', w / 2, 368, 44, 700, C.navy, 'center', 4);
  g.fillStyle = C.yel; g.fillRect(w / 2 - 90, 404, 180, 7);
  const F = [['Udyam Registration No.', 'UDYAM-XX-00-0000000'], ['Name of Enterprise', 'Your Enterprise'], ['Type of Enterprise', 'Micro'], ['Major Activity', 'Manufacturing'], ['Date of Registration', 'DD/MM/YYYY']];
  F.forEach(([a, b], i) => { const y = 520 + i * 118; tx(g, a, 110, y, 26, 600, C.mute); tx(g, b, 110, y + 48, 40, 700, C.navy); g.fillStyle = 'rgba(14,27,71,.12)'; g.fillRect(110, y + 70, w - 220, 2); });
  tx(g, 'Illustrative specimen', 110, h - 130, 22, 600, 'rgba(14,27,71,.45)');
  grain(g, w, h, .025);
});
const innerTex = ctex(1024, 1408, (g, w, h) => {
  const gr = g.createRadialGradient(w / 2, h / 2, 60, w / 2, h / 2, 900); gr.addColorStop(0, '#FFF6DA'); gr.addColorStop(1, '#F6F1E4'); g.fillStyle = gr; g.fillRect(0, 0, w, h);
  g.strokeStyle = 'rgba(14,27,71,.18)'; g.lineWidth = 3; g.setLineDash([14, 12]); g.beginPath(); g.moveTo(w / 2, 40); g.lineTo(w / 2, h - 40); g.moveTo(40, h * .5 - 40); g.lineTo(w - 40, h * .5 - 40); g.stroke(); g.setLineDash([]);
  const L = [['Business loans', 256, 590], ['Credit guarantee', 768, 590], ['Govt. incentives', 256, 1270], ['Tender opportunities', 768, 1270]];
  L.forEach(([s, x, y]) => { f2(g, 800, 44); const ww = g.measureText(s).width + 56; g.fillStyle = C.navy; rr(g, x - ww / 2, y - 52, ww, 74, 37); g.fill(); tx(g, s, x, y - 2, 44, 800, '#FFFFFF', 'center'); });
  tx(g, 'NEW OPPORTUNITIES', w / 2, 92, 30, 800, 'rgba(14,27,71,.55)', 'center', 8);
  grain(g, w, h, .02);
});
const doorInTex = ctex(512, 1408, (g, w, h) => { g.fillStyle = C.navy; g.fillRect(0, 0, w, h); grain(g, w, h, .05); g.strokeStyle = 'rgba(245,184,0,.5)'; g.lineWidth = 3; g.strokeRect(30, 30, w - 60, h - 60); });
const CERT = grp(); B.add(CERT);
const panel = sheet(CW, CD, CT, innerTex, mEdge); at3(panel, 0, CT / 2, 0); CERT.add(panel);
const doorTex = [0, 1].map(k => { const t = certTex.clone(); t.repeat.set(.5, 1); t.offset.set(k * .5, 0); t.needsUpdate = true; return t; });
const DOORS = [0, 1].map(k => { const piv = grp(); at3(piv, k ? CW / 2 : -CW / 2, CT + .006, 0); const m = sheet(CW / 2, CD, .012, doorTex[k], mEdge, new THREE.MeshStandardMaterial({ map: doorInTex, roughness: .6 })); m.position.x = k ? -CW / 4 : CW / 4; piv.add(m); CERT.add(piv); return { piv, m }; });
// foil seal on the right door
const SEAL = grp(); { const base = extr(scallop(.19, 28, .06), .02, mFoil, .008); base.rotation.x = -PI / 2; SEAL.add(base);
  const ring = new THREE.Mesh(new THREE.TorusGeometry(.13, .008, 8, 64), mFoil); ring.rotation.x = PI / 2; ring.position.y = .016; SEAL.add(sh(ring));
  const t = text3d('MSME', .055, .012, mFoil); t.rotation.x = -PI / 2; t.position.set(0, .016, .022); SEAL.add(t);
  const r1 = extr((() => { const s = new THREE.Shape(); s.moveTo(-.05, 0); s.lineTo(.05, 0); s.lineTo(.06, -.26); s.lineTo(0, -.21); s.lineTo(-.06, -.26); s.closePath(); return s; })(), .004, mNavy2, .002); r1.rotation.x = -PI / 2; r1.position.set(-.06, -.004, .2); r1.rotation.z = .25; SEAL.add(r1);
  const r2 = r1.clone(); r2.position.x = .06; r2.rotation.z = -.25; SEAL.add(r2); }
DOORS[1].m.add(SEAL); SEAL.position.set(.08, .014, .7); // lower right of the front
// sleeve the certificate slides out of
const SLEEVE = grp(rbox(CW + .12, .09, CD + .06, mNavy, .02)); B.add(at3(SLEEVE, 0, .045, -2.0));
{ const st = new THREE.Mesh(new THREE.PlaneGeometry(CW + .12, .05), mYel); st.rotation.x = -PI / 2; st.position.set(0, .092, CD / 2 - .1); SLEEVE.add(st); }
// warm crease light
const crease = new THREE.Mesh(new THREE.PlaneGeometry(.012, CD * .96), new THREE.MeshBasicMaterial({ color: '#FFD45C', transparent: true, opacity: 0, toneMapped: false })); crease.rotation.x = -PI / 2; crease.position.y = CT + .02; CERT.add(crease);

// pop-ups (each pivots up from the inner page)
const POP = [];
function popup(obj, x, z) { const piv = grp(obj); at3(piv, x, CT, z); CERT.add(piv); piv.visible = false; POP.push(piv); return piv; }
// 1 · bank + coins (business loans)
const coinTex = ctex(256, 256, (g, w, h) => { g.fillStyle = '#E8B23A'; g.fillRect(0, 0, w, h); g.strokeStyle = 'rgba(120,80,0,.45)'; g.lineWidth = 8; g.beginPath(); g.arc(128, 128, 104, 0, 7); g.stroke(); tx(g, '₹', 128, 172, 130, 800, 'rgba(120,80,0,.55)', 'center'); });
const mCoinTop = new THREE.MeshStandardMaterial({ map: coinTex, metalness: .85, roughness: .3 });
const BANK = grp(); { const S = BANK;
  S.add(at3(rbox(.6, .035, .34, mWhite, .008), 0, .0175, 0)); S.add(at3(rbox(.54, .03, .3, mWhite, .008), 0, .05, 0));
  for (let i = 0; i < 4; i++) { const c = sh(new THREE.Mesh(new THREE.CylinderGeometry(.022, .026, .26, 20), mWhite)); c.position.set(-.18 + i * .12, .195, .06); S.add(c); S.add(at3(rbox(.07, .016, .07, mWhite, .004), -.18 + i * .12, .33, .06)); }
  S.add(at3(rbox(.46, .2, .03, M('#DCE0EA', { roughness: .8 }), .004), 0, .165, -.06));
  S.add(at3(rbox(.56, .045, .3, mNavy, .008), 0, .36, 0));
  const ped = new THREE.Shape(); ped.moveTo(-.29, 0); ped.lineTo(.29, 0); ped.lineTo(0, .15); ped.closePath(); const p = extr(ped, .26, mNavy, .008); p.position.set(0, .458, 0); S.add(p);
  const disc = sh(new THREE.Mesh(new THREE.CylinderGeometry(.04, .04, .012, 32), [mGold, mCoinTop, mGold])); disc.rotation.x = PI / 2; disc.position.set(0, .45, .14); S.add(disc);
}
const COINS = []; const coinG = grp(); for (let i = 0; i < 7; i++) { const c = sh(new THREE.Mesh(new THREE.CylinderGeometry(.075, .075, .022, 40), [mGold, mCoinTop, mGold])); c.position.set((rnd() - .5) * .01, .011 + i * .023, (rnd() - .5) * .01); c.rotation.y = rnd() * 6; coinG.add(c); COINS.push(c); }
const P1 = popup(grp(at3(BANK, -.06, 0, 0), at3(coinG, .3, 0, .18)), -.4, -.5);
// 2 · shield over a loan sheet (credit guarantee)
const loanTex = ctex(400, 520, (g, w, h) => { g.fillStyle = '#fff'; g.fillRect(0, 0, w, h); g.fillStyle = C.navy; g.fillRect(0, 0, w, 60); tx(g, 'LOAN', 30, 44, 34, 800, '#fff', 'left', 4); lines(g, 30, 100, 340, 9, 36); tx(g, '₹', 30, 470, 44, 800, C.navy); lines(g, 80, 445, 200, 1); });
const shieldS = (() => { const s = new THREE.Shape(), u = 1; s.moveTo(0, u); s.lineTo(.82 * u, .72 * u); s.lineTo(.74 * u, -.1 * u); s.quadraticCurveTo(.5 * u, -.75 * u, 0, -1 * u); s.quadraticCurveTo(-.5 * u, -.75 * u, -.74 * u, -.1 * u); s.lineTo(-.82 * u, .72 * u); s.closePath(); return s; })();
const SHIELD = grp(); { const o = extr(shieldS, .05, mNavy, .02); o.scale.set(.19, .21, 1); SHIELD.add(o); const i2 = extr(shieldS, .02, mFoil, .006); i2.scale.set(.15, .17, 1); i2.position.z = .035; SHIELD.add(i2);
  const ck = new THREE.Shape(); ck.moveTo(-.07, .0); ck.lineTo(-.02, -.05); ck.lineTo(.08, .06); ck.lineTo(.06, .08); ck.lineTo(-.02, -.01); ck.lineTo(-.05, .02); ck.closePath(); const c = extr(ck, .02, mNavy, .004); c.position.set(0, .0, .055); SHIELD.add(c); }
const LOANDOC = grp(sheet(.34, .44, .006, loanTex, mWhite)); LOANDOC.children[0].rotation.x = PI / 2 - .25; LOANDOC.position.set(0, .23, -.12);
const P2 = popup(grp(LOANDOC, at3(SHIELD, 0, .25, .05)), .4, -.5);
// 3 · rosette with % (government incentives)
const ROS = grp(); { const d = extr(scallop(.17, 18, .09), .03, mFoil, .008); ROS.add(d); const n = sh(new THREE.Mesh(new THREE.CylinderGeometry(.11, .11, .03, 48), mNavy)); n.rotation.x = PI / 2; n.position.z = .02; ROS.add(n);
  const pc = text3d('%', .11, .02, mWhite); pc.position.set(0, -.055, .04); ROS.add(pc);
  const tail = new THREE.Shape(); tail.moveTo(-.04, 0); tail.lineTo(.04, 0); tail.lineTo(.045, -.24); tail.lineTo(0, -.2); tail.lineTo(-.045, -.24); tail.closePath();
  [-1, 1].forEach(s => { const t = extr(tail, .01, mNavy2, .003); t.position.set(s * .07, -.16, -.02); t.rotation.z = s * .3; ROS.add(t); }); }
const ROSG = grp(at3(ROS, 0, .4, 0), at3(rbox(.08, .02, .14, mNavy, .006), 0, .01, -.02), at3(new THREE.Mesh(new THREE.CylinderGeometry(.012, .012, .26, 12), mGold), 0, .14, -.04));
const P3 = popup(ROSG, -.4, .5);
// 4 · tender envelope with wax seal, document slides out
const tdocTex = ctex(420, 560, (g, w, h) => { g.fillStyle = '#fff'; g.fillRect(0, 0, w, h); tx(g, 'TENDER', 34, 70, 52, 800, C.navy, 'left', 4); g.fillStyle = C.yel; g.fillRect(34, 88, 90, 8); lines(g, 34, 130, 350, 10, 34); });
const ENV = grp(); const envBody = rbox(.5, .34, .02, mNavy, .01); ENV.add(at3(envBody, 0, .17, 0));
const TDOC = grp(at3(sheet(.42, .3, .004, tdocTex, mWhite), 0, 0, 0)); TDOC.children[0].rotation.x = PI / 2; ENV.add(at3(TDOC, 0, .2, -.006));
const flapS = new THREE.Shape(); flapS.moveTo(-.25, 0); flapS.lineTo(.25, 0); flapS.lineTo(0, -.2); flapS.closePath();
const FLAP = grp(at3(extr(flapS, .008, mNavy2, .003), 0, -.1, 0)); FLAP.children[0].position.y = -.1; at3(FLAP, 0, .34, .016); ENV.add(FLAP);
const wax = extr(scallop(.045, 12, .12), .015, mFoil, .005); wax.position.set(0, -.19, .01); FLAP.add(wax);
const ENVBACK = rbox(.5, .34, .012, mNavy2, .01); ENV.add(at3(ENVBACK, 0, .17, -.014));
const P4 = popup(ENV, .4, .55);

// ═════════════ D · revised limits: three tiers, two measures, the bars push from old to new (x 40) ═════════════
const FD = floor(40, stageMat);
const D = set('D', 40);
const TIERS = [['MICRO', 1, 2.5, 5, 10, .1], ['SMALL', 10, 25, 50, 100, .16], ['MEDIUM', 50, 125, 250, 500, .22]];
const BX0 = -.95, L0 = .78, mBar = M('#E7EBF5', { roughness: .45 }), mGhost = new THREE.MeshStandardMaterial({ color: '#8EA2E0', transparent: true, opacity: .22, roughness: .3, depthWrite: false });
const mMark = M('#3B4A82', { roughness: .5 }), mMarkOn = M('#FFFFFF', { roughness: .4, emissive: '#F5B800', emissiveIntensity: 0 });
const ROWS = TIERS.map(([name, i0, i1, t0, t1, hgt], r) => {
  const z = 1.25 - r * 1.25, row = grp(); D.add(at3(row, 0, 0, z));
  const lab = text3d(name, .15, .03, mWhite, 'left'); lab.rotation.x = -PI / 2; lab.position.set(BX0, .001, -.52); row.add(lab);
  const plate = rbox(2.75, .02, 1.02, M('#13214F', { roughness: .6 }), .02); plate.position.set(.42, .01, -.05); row.add(plate);
  const mk = (dz, k) => { const g = new THREE.BoxGeometry(1, hgt, .2); g.translate(.5, hgt / 2, 0); const base = sh(new THREE.Mesh(g, mBar)); base.position.set(BX0, .02, dz); base.scale.x = L0;
    const ext = sh(new THREE.Mesh(g, M(C.yel, { roughness: .4, emissive: C.yel, emissiveIntensity: .08 }))); ext.position.set(BX0 + L0, .02, dz); ext.scale.x = .001;
    const ghost = new THREE.Mesh(g, mGhost); ghost.position.copy(base.position); ghost.scale.x = L0; ghost.scale.y = 1.001;
    const cap = sh(new THREE.Mesh(new THREE.BoxGeometry(.012, hgt + .05, .26), M('#FFFFFF', { emissive: '#ffffff', emissiveIntensity: .4 }))); cap.position.set(BX0 + L0, .02 + (hgt + .05) / 2, dz);
    row.add(base, ext, ghost, cap); return { base, ext, ghost, cap, k, dz }; };
  const inv = mk(-.2, 2.5), tov = mk(.2, 2.0);
  // enterprises in the gap between old and new limits
  const fac = new THREE.Shape(); fac.moveTo(-.07, 0); fac.lineTo(.07, 0); fac.lineTo(.07, .07); fac.lineTo(.035, .05); fac.lineTo(.035, .08); fac.lineTo(0, .06); fac.lineTo(0, .09); fac.lineTo(-.035, .07); fac.lineTo(-.035, .11); fac.lineTo(-.07, .11); fac.closePath();
  const marks = [.18, .55, .95].map((x, j) => { const m = new THREE.Mesh(new THREE.ExtrudeGeometry(fac, { depth: .07, bevelEnabled: true, bevelThickness: .006, bevelSize: .005, bevelSegments: 2 }), mMark); sh(m); m.position.set(BX0 + L0 + x, .02, -.44); m.scale.setScalar(1.7); row.add(m); return { m, x }; });
  return { row, z, inv, tov, marks, name, i0, i1, t0, t1, hgt };
});
const rowMatOn = ROWS.map(() => mMarkOn.clone());

// ═════════════ E · the desk: profile card, scheme index, the Elbow Grease assessment (x 60) ═════════════
floor(60);
const Edesk = set('E', 60);
// profile card (dynamic)
const profTex = ctex(1000, 640);
const PROF = sheet(1.1, .7, .012, profTex, mWhite); Edesk.add(at3(PROF, -.05, .006, .55));
const FIELDS = [['Category', 'Micro'], ['Investment', 'Within limit'], ['Turnover', 'Within limit'], ['Sector', 'Manufacturing']];
function drawProfile(g, w, h) { g.fillStyle = '#FFFFFF'; rr(g, 0, 0, w, h, 30); g.fill(); g.fillStyle = C.navy; g.fillRect(0, 0, w, 110);
  tx(g, 'YOUR BUSINESS', 50, 72, 40, 800, '#FFFFFF', 'left', 4); tx(g, 'Profile', w - 50, 72, 30, 600, 'rgba(255,255,255,.7)', 'right');
  FIELDS.forEach(([a], i) => { const y = 190 + i * 112; tx(g, a, 50, y + 18, 38, 600, C.mute); g.fillStyle = 'rgba(14,27,71,.06)'; rr(g, 420, y - 30, 520, 76, 16); g.fill(); tx(g, '?', 680, y + 22, 50, 800, 'rgba(14,27,71,.35)', 'center'); }); }
drawProfile(profTex.g, 1000, 640); profTex.needsUpdate = true;
// index box with scheme cards
const SCH = ['Credit-linked', 'Collateral-free', 'Capital subsidy', 'Interest support', 'Technology upgrade', 'Market access', 'Export support', 'Public procurement'];
const PICK = [1, 2, 7]; // shortlisted (generic categories only)
const TRAY = grp(); Edesk.add(at3(TRAY, .05, 0, -1.45));
{ const t = TRAY, mT = mNavy; t.add(at3(rbox(1.1, .03, .86, mT, .01), 0, .015, 0)); t.add(at3(rbox(1.1, .2, .03, mT, .01), 0, .1, .43)); t.add(at3(rbox(1.1, .26, .03, mT, .01), 0, .13, -.43)); t.add(at3(rbox(.03, .22, .86, mT, .01), -.55, .11, 0)); t.add(at3(rbox(.03, .22, .86, mT, .01), .55, .11, 0));
  const lb = ctex(600, 120, (g, w, h) => { g.fillStyle = C.navy; g.fillRect(0, 0, w, h); tx(g, 'SCHEMES', w / 2, 80, 56, 800, C.yel, 'center', 10); }); const lp = new THREE.Mesh(new THREE.PlaneGeometry(.6, .12), new THREE.MeshStandardMaterial({ map: lb, roughness: .6 })); lp.position.set(0, .1, .447); t.add(lp); }
const SCARDS = SCH.map((s, i) => {
  const tex = ctex(640, 420, (g, w, h) => { const pk = PICK.includes(i); g.fillStyle = '#FFFFFF'; g.fillRect(0, 0, w, h); g.fillStyle = pk ? C.yel : '#DDE2EC'; rr(g, 30 + (i % 4) * 120, 18, 260, 80, 14); g.fill();
    tx(g, `0${i + 1}`, 52 + (i % 4) * 120, 72, 34, 800, C.navy); tx(g, s, 40, 190, 54, 800, C.navy); lines(g, 40, 240, 560, 4, 34); });
  const m = sheet(.6, .4, .006, tex, mWhite); m.rotation.x = PI / 2; // standing, face towards +z
  const g = grp(m); TRAY.add(at3(g, 0, .2, -.3 + i * .085)); return { g, m, i, tex };
});
// clipboard: the Elbow Grease assessment (dynamic page)
const pageTex = ctex(1000, 1360);
const CLIP = grp(); Edesk.add(CLIP);
CLIP.add(at3(rbox(1.24, .025, 1.66, M('#2A2F3A', { roughness: .45 }), .03), 0, .0125, 0));
const PAGE = sheet(1.14, 1.55, .004, pageTex, mWhite); CLIP.add(at3(PAGE, 0, .028, .04));
const clipPlateTex = ctex(512, 160, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#C9CED8'); gr.addColorStop(1, '#8F96A6'); g.fillStyle = gr; rr(g, 0, 0, w, h, 30); g.fill(); g.drawImage(tintIm(IMG.mono, C.navy), 30, 26, 108 * IMG.mono.width / IMG.mono.height, 108); tx(g, 'ELBOW GREASE', 170, 96, 40, 800, C.navy, 'left', 3); });
CLIP.add(at3(sheet(.5, .16, .04, clipPlateTex, M('#A9AFBC', { metalness: .8, roughness: .3 })), 0, .045, -.8));
function drawPage(g, w, h, v) {
  g.fillStyle = '#FFFFFF'; g.fillRect(0, 0, w, h);
  tx(g, 'ELIGIBILITY ASSESSMENT', 60, 200, 46, 800, C.navy, 'left', 2); tx(g, 'Elbow Grease · Business consultancy', 60, 248, 28, 600, C.mute);
  g.fillStyle = C.yel; g.fillRect(60, 272, 120, 8);
  const sec = (n, s, y, on) => { g.fillStyle = on ? C.navy : '#D5DAE4'; g.beginPath(); g.arc(80, y - 12, 26, 0, 7); g.fill(); tx(g, n, 80, y - 1, 26, 800, on ? C.yel : '#fff', 'center'); tx(g, s, 124, y, 36, 800, on ? C.navy : '#A7AFC0'); };
  const pe = E(v, K.eligibility2 - .15, .3, eo), pr = E(v, K.requirements - .1, .3, eo), ps = E(v, K.suitable2 - .1, .3, eo), pb = E(v, K.available2 - .1, .3, eo);
  sec('1', 'Eligibility', 350, pe > 0);
  FIELDS.forEach(([a, b], i) => { const y = 418 + i * 62, p = E(v, K.eligibility2 + .05 + i * .14, .3, eo); tx(g, a, 124, y, 30, 600, C.mute);
    if (p > 0) { g.globalAlpha = p; tx(g, b, 520, y, 30, 700, C.navy); g.globalAlpha = 1; tick(g, 900, y - 10, 34, '#1F9D62', 6, p); } else tx(g, '?', 520, y, 30, 800, 'rgba(14,27,71,.3)'); });
  sec('2', 'Requirements', 700, pr > 0);
  ['Udyam registration', 'Documents & records', 'Scheme criteria'].forEach((s, i) => { const y = 768 + i * 58, p = E(v, K.requirements + .1 + i * .2, .3, eo);
    g.strokeStyle = p > 0 ? '#1F9D62' : '#C8CFDB'; g.lineWidth = 4; rr(g, 124, y - 30, 36, 36, 8); g.stroke(); tick(g, 142, y - 12, 26, '#1F9D62', 5, p); tx(g, s, 184, y, 30, 600, p > 0 ? C.navy : C.mute); });
  sec('3', 'Suitable schemes', 990, ps > 0);
  for (let i = 0; i < 3; i++) { g.strokeStyle = 'rgba(14,27,71,.2)'; g.setLineDash([10, 8]); g.lineWidth = 3; rr(g, 70 + i * 300, 1020, 270, 170, 16); g.stroke(); g.setLineDash([]); }
  sec('4', 'Available benefits', 1270, pb > 0);
  ['Loans', 'Guarantee', 'Incentives'].forEach((s, i) => { const p = E(v, K.available2 + .1 + i * .15, .3, back); if (p <= 0) return; g.save(); g.globalAlpha = clamp(p); f2(g, 700, 28); const ww = g.measureText(s).width + 40, x = 124 + i * 250;
    g.fillStyle = C.yel; rr(g, x, 1296, ww, 50, 25); g.fill(); tx(g, s, x + 20, 1331, 28, 700, C.navy); g.restore(); });
  const st = E(v, K.consultancy - .05, .22, eo); if (st > 0) { g.save(); g.translate(770, 190); g.rotate(-.16); const sc = 1 + 1.2 * (1 - st); g.scale(sc, sc); g.globalAlpha = st * .9;
    g.strokeStyle = '#1F9D62'; g.lineWidth = 7; rr(g, -150, -56, 300, 112, 14); g.stroke(); tx(g, 'ASSESSED', 0, -2, 46, 800, '#1F9D62', 'center', 4); tx(g, 'Elbow Grease', 0, 38, 24, 700, '#1F9D62', 'center'); g.restore(); }
}
// slots on the page (local to CLIP) for the shortlisted cards: page canvas (70+i*300+135, 1105) → board coords
const slotPos = i => { const px = 70 + i * 300 + 135, py = 1105; return [(px / 1000 - .5) * 1.14, .036, .04 + (py / 1360 - .5) * 1.55]; };

// ═════════════ H · CTA: a dimensional comment card (x 80) ═════════════
floor(80, stageMat);
const Hs = set('H', 80);
const cmtTex = ctex(1000, 1240);
const CMT = grp(); Hs.add(CMT);
CMT.add(rbox(1.46, 1.82, .06, new THREE.MeshPhysicalMaterial({ color: '#ffffff', roughness: .2, clearcoat: 1, clearcoatRoughness: .1 }), .07));
const cmtFace = new THREE.Mesh(new THREE.PlaneGeometry(1.38, 1.71), new THREE.MeshStandardMaterial({ map: cmtTex, roughness: .35, transparent: true })); cmtFace.position.z = .032; CMT.add(cmtFace);
function drawComments(g, w, h, v) {
  g.clearRect(0, 0, w, h); g.save(); rr(g, 0, 0, w, h, 50); g.clip();
  // the post underneath: Elbow Grease reel preview; the comments sheet slides up over it on "explore"
  const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#1C2C66'); gr.addColorStop(1, C.navy); g.fillStyle = gr; g.fillRect(0, 0, w, h);
  { const mi = tintIm(IMG.mono, '#FFFFFF'), mh = 150; g.drawImage(mi, w / 2 - mi.width * mh / mi.height / 2, 260, mi.width * mh / mi.height, mh);
    tx(g, 'MSME Udyam', w / 2, 540, 70, 800, '#FFFFFF', 'center'); tx(g, 'Explore the right opportunities', w / 2, 610, 36, 600, C.yel, 'center');
    g.fillStyle = 'rgba(255,255,255,.18)'; g.beginPath(); g.arc(w - 90, 780, 40, 0, 7); g.fill(); g.beginPath(); g.arc(w - 90, 890, 40, 0, 7); g.fill(); }
  const so = (1 - E(v, K.explore - .15, .6, eo5)) * h * .92; g.translate(0, so); g.shadowColor = 'rgba(0,0,0,.35)'; g.shadowBlur = 40;
  g.fillStyle = '#FFFFFF'; rr(g, 0, 0, w, h, 50); g.fill(); g.shadowColor = 'transparent';
  g.fillStyle = '#D9DDE6'; rr(g, w / 2 - 60, 26, 120, 12, 6); g.fill(); tx(g, 'Comments', w / 2, 110, 44, 800, C.navy, 'center');
  g.fillStyle = 'rgba(14,27,71,.08)'; g.fillRect(0, 150, w, 2);
  const typed = Math.floor(clamp((v - K.msme3 + .04) / .32) * 4.999), word = 'MSME'.slice(0, typed), sent = E(v, K.msme3 + .5, .35, eo), rep = E(v, K.elbow2 + .1, .4, eo), dots = v > K.elbow2 - .3 && v < K.elbow2 + .2;
  // posted comment
  if (sent > 0) { g.save(); g.globalAlpha = sent; const y = 230 + (1 - sent) * 700; g.fillStyle = '#C7CDD9'; g.beginPath(); g.arc(90, y + 20, 40, 0, 7); g.fill(); tx(g, 'You', 150, y, 30, 700, C.mute);
    g.fillStyle = C.yel; rr(g, 150, y + 20, 250, 92, 46); g.fill(); tx(g, 'MSME', 275, y + 84, 56, 800, C.navy, 'center'); tx(g, 'just now', 150, y + 150, 24, 600, 'rgba(14,27,71,.4)'); g.restore(); }
  if (dots && sent > .9) { for (let i = 0; i < 3; i++) { g.fillStyle = `rgba(14,27,71,${.25 + .5 * Math.max(0, Math.sin(v * 12 - i))})`; g.beginPath(); g.arc(200 + i * 34, 520, 10, 0, 7); g.fill(); } }
  if (rep > 0) { g.save(); g.globalAlpha = rep; const y = 470 + (1 - rep) * 40; g.fillStyle = C.navy; g.beginPath(); g.arc(90, y + 20, 40, 0, 7); g.fill(); const mi = tintIm(IMG.mono, '#FFFFFF'), mh = 44; g.drawImage(mi, 90 - mi.width * mh / mi.height / 2, y - 2, mi.width * mh / mi.height, mh);
    tx(g, 'Elbow Grease Business Solutions', 150, y, 30, 700, C.navy); g.fillStyle = '#F1F3F8'; rr(g, 150, y + 22, 780, 110, 30); g.fill(); tx(g, 'Our team will connect with you.', 180, y + 92, 38, 600, C.navy);
    tick(g, 920, y - 10, 26, '#1F9D62', 5, rep); g.restore(); }
  // composer
  const focus = E(v, K.comment - .1, .3, eo), y0 = h - 190; g.fillStyle = 'rgba(14,27,71,.08)'; g.fillRect(0, y0 - 40, w, 2);
  g.fillStyle = '#C7CDD9'; g.beginPath(); g.arc(90, y0 + 60, 44, 0, 7); g.fill();
  g.strokeStyle = `rgba(245,184,0,${focus})`; g.lineWidth = 6; g.fillStyle = '#F3F5F9'; rr(g, 160, y0, 640, 120, 60); g.fill(); if (focus > 0) g.stroke();
  const showWord = sent < .05 && word.length; if (showWord) tx(g, word, 210, y0 + 82, 60, 800, C.navy); else tx(g, 'Add a comment…', 210, y0 + 76, 38, 500, '#9AA2B5');
  if (focus > 0 && sent < .05 && Math.floor(v * 3) % 2 === 0) { f2(g, 800, 60); const cx = 214 + (showWord ? g.measureText(word).width : 0); g.fillStyle = C.navy; g.fillRect(cx, y0 + 30, 5, 64); }
  const press = 1 - .12 * Math.max(0, 1 - Math.abs(v - K.msme3 - .45) / .1), full = typed >= 4 || sent > 0; g.save(); g.translate(880, y0 + 60); g.scale(press, press); g.fillStyle = full ? C.yel : '#E3E7EF'; g.beginPath(); g.arc(0, 0, 56, 0, 7); g.fill();
  g.strokeStyle = C.navy; g.lineWidth = 9; g.lineCap = 'round'; g.lineJoin = 'round'; g.beginPath(); g.moveTo(0, 24); g.lineTo(0, -22); g.moveTo(-20, -4); g.lineTo(0, -24); g.lineTo(20, -4); g.stroke(); g.restore();
  g.restore();
}

// ———————————— shots: [from, to, set, camera keys [v, pos, target]] (positions relative to the set) ————————————
// camera keys: [v, cx, cy, cz, r, az°, el°, ny] — frame a sphere (centre, radius r) from azimuth/elevation; ny = where its centre sits on screen (NDC, − = lower)
const SHOTS = [
  { a: -1, b: K.msme2 - .08, s: 'A', keys: [[-.33, 0, .12, .02, .5, -32, 30, -.2], [1.6, .05, .12, 0, .66, -18, 40, -.2], [K.lekin1 + .4, .8, .14, 0, .98, -4, 42, -.2], [3.3, 1.38, .2, -.05, .86, 2, 46, -.18], [K.poora, 1.4, .24, -.1, .78, 6, 44, -.18], [K.msme2, 1.42, .28, -.15, .66, 16, 42, -.16]] },
  { a: K.msme2 - .08, b: K.gateway + .62, s: 'B', keys: [[K.msme2 - .1, .45, .05, .25, .34, 24, 20, -.12], [K.udyam + .3, .1, 0, .2, .85, 12, 46, -.12], [K.certificate, 0, 0, .02, 1.02, 2, 60, -.12], [K.nahi + .3, 0, 0, 0, 1.0, -5, 62, -.12], [K.growth, 0, .1, 0, 1.05, 0, 48, -.14], [K.gateway - .2, 0, .3, -.2, .95, 0, 14, -.1], [K.gateway + .62, -.4, .22, -.5, .5, 0, 20, -.15]] },
  { a: K.gateway + .62, b: K.revised - .1, s: 'B', keys: [[K.gateway + .62, -.4, .22, -.5, .5, 0, 20, -.15], [K.loans + .3, -.38, .24, -.5, .5, 14, 20, -.15], [K.credit + .4, .38, .24, -.5, .48, -12, 20, -.15], [K.government + .3, -.4, .24, .5, .48, 14, 20, -.15], [K.tender + .4, .4, .22, .55, .48, -12, 22, -.15], [K.benefits2 + .4, 0, .12, .02, 1.08, -16, 54, -.14], [K.revised, 0, .1, 0, 1.3, 14, 66, -.14]] },
  { a: K.revised - .1, b: K.lekin2 - .05, s: 'D', keys: [[K.revised - .1, -.1, .1, .9, 1.0, -22, 34, -.12], [K.investment, .05, .05, .6, 1.25, -10, 46, -.1], [K.turnover + .3, .25, 0, .05, 1.62, -4, 52, -.13], [K.businesses, .25, 0, 0, 1.58, 8, 54, -.13], [K.qualify + .2, .35, 0, -.1, 1.45, -6, 50, -.13], [K.lekin2, .35, 0, -.1, 1.5, -12, 50, -.13]] },
  { a: K.lekin2 - .05, b: K.give - .2, s: 'E', keys: [[K.lekin2 - .05, -.05, 0, .55, .64, -10, 46, -.16], [K.eligibility1 + .5, -.05, 0, .55, .6, 0, 52, -.16], [K.suitable1, .05, .22, -1.4, .62, 0, 24, -.16], [K.zaroori, .05, .2, -1.35, .66, 0, 30, -.16], [K.elbow1 + .3, 0, 0, .15, .92, 0, 64, -.12], [K.eligibility2 + .1, 0, 0, -.2, .72, 0, 62, -.16], [K.requirements + .4, 0, 0, .05, .74, 0, 64, -.16], [K.suitable2 + .3, 0, .1, -1.0, 1.35, 0, 50, -.12], [K.available2 + .3, 0, 0, .35, .78, 0, 66, -.16], [K.consultancy, 0, 0, .05, 1.0, -6, 62, -.16], [K.give, .05, 0, .1, .82, 8, 70, -.12]] },
  { a: K.give - .2, b: K.apne - .35, s: 'E', keys: [[K.give - .2, .05, 0, .1, .82, 8, 70, -.12], [K.deserves + .4, 0, 0, .05, 1.3, -18, 80, -.16], [K.apne, 0, 0, .05, 1.38, -24, 82, -.16]] },
  { a: K.apne - .35, b: 99, s: 'H', keys: [[K.apne - .35, 0, .8, 0, 1.4, 34, 6, .0], [K.explore, 0, .82, 0, 1.16, 14, 6, .03], [K.comment, 0, .82, 0, 1.1, 6, 6, .03], [K.msme3 + .3, 0, .82, 0, 1.07, 3, 6, .03], [K.elbow2 + .3, 0, .82, 0, 1.1, 2, 4, .03], [K.elbow2 + 1.1, 0, .9, 0, 1.0, 0, 4, .38], [62, 0, .9, 0, 1.1, -6, 6, .38]] },
];
SHOTS.forEach(S => S.keys = S.keys.map(k => [k[0], k.slice(1)]));
function hermite(keys, v) {
  let i = 0; while (i < keys.length - 2 && v > keys[i + 1][0]) i++;
  const k0 = keys[Math.max(0, i - 1)], k1 = keys[i], k2 = keys[i + 1], k3 = keys[Math.min(keys.length - 1, i + 2)];
  const t0 = k1[0], t1 = k2[0], u = clamp((v - t0) / (t1 - t0)), d = t1 - t0, u2 = u * u, u3 = u2 * u;
  return k1[1].map((p1, c) => { const p2 = k2[1][c];
    const m1 = k0 === k1 ? 0 : (p2 - k0[1][c]) / (t1 - k0[0]) * d, m2 = k3 === k2 ? 0 : (k3[1][c] - p1) / (k3[0] - t0) * d;
    return (2 * u3 - 3 * u2 + 1) * p1 + (u3 - 2 * u2 + u) * m1 + (-2 * u3 + 3 * u2) * p2 + (u3 - u2) * m2; });
}
const TV = Math.tan(cam.fov / 2 * PI / 180), TH = TV * W / H;
function fitCam([cx, cy, cz, r, az, el, ny]) {
  const d = r / (TH * .86), A = az * PI / 180, L = el * PI / 180;
  const dir = [Math.sin(A) * Math.cos(L), Math.sin(L), Math.cos(A) * Math.cos(L)];
  const pos = [cx + dir[0] * d, cy + dir[1] * d, cz + dir[2] * d];
  // camera up vector ≈ world up projected; shift the aim so the centre lands at ny
  const k = -ny * d * TV, up = [-Math.sin(L) * Math.sin(A), Math.cos(L), -Math.sin(L) * Math.cos(A)];
  return { pos, tg: [cx + up[0] * k, cy + up[1] * k, cz + up[2] * k] };
}
const SX = { A: 0, B: 20, D: 40, E: 60, H: 80 };

// ———————————— animate the world ————————————
const v3 = new THREE.Vector3();
function world(v, s) {
  for (const k in SETS) SETS[k].visible = k === s; FLOORS.forEach(f => f.visible = f.position.x === SX[s]);
  // A · invoices + wallet
  SHEETS.forEach((S, i) => { const p = clamp((v - S.t + .42) / .42), land = settle(v, S.t, .5); const fall = 1 - eo(p);
    S.m.position.set(S.dx * (1 - .3 * land), .006 + i * .0115 + fall * 1.1, S.dz + fall * .25); S.m.rotation.set(fall * .5, S.rz + fall * S.r0, fall * .2); S.m.visible = p > 0; });
  CARDS.forEach(c => { const up = E(v, K.benefits1 - .15 + c.i * .09, .45, back) * (c.i ? 1 - .55 * E(v, K.poora + .25 + c.i * .1, .5, eio) : 1), act = c.i === 0 ? E(v, K.poora - .1, .35, eo) : 0;
    c.piv.position.y = .09 + c.i * .004 + up * (.2 + .06 * c.i) + act * .09; c.piv.rotation.x = .62 * up;
    c.m.material[2].color.setScalar(c.i === 0 ? lerp(.82, 1, act) : lerp(1, .7, E(v, K.poora, .4))); });
  // B · certificate
  const slide = E(v, K.msme2 - .1, 1.0, eo5); CERT.position.z = lerp(-1.75, 0, slide); SLEEVE.position.z = lerp(-2.0, -9, E(v, K.msme2 + .35, 1.1, ei)); SLEEVE.visible = v < K.msme2 + 1.45;
  const open = E(v, K.balki, .25, eo) * .06 + E(v, K.growth - .3, K.gateway - K.growth + .3, eio) * .5 + E(v, K.gateway + .05, 1.0, eio) * .44;
  DOORS[0].piv.rotation.z = open * PI; DOORS[1].piv.rotation.z = -open * PI;
  crease.material.opacity = E(v, K.nahi - .05, .25, eo) * (1 - E(v, K.growth, .6)); crease.visible = crease.material.opacity > .01;
  glow.intensity = s === 'B' ? 2.4 * E(v, K.balki, 2.5) * (1 - .6 * E(v, K.bizloans, 2)) : 0; glow.position.set(20, .35, 0);
  const pops = [[P1, K.loans - .35], [P2, K.credit - .1], [P3, K.government - .1], [P4, K.tender - .15]];
  pops.forEach(([P, t]) => { const p = settle(v, t, .7); P.visible = v > t; P.rotation.x = -PI / 2 * (1 - p); });
  COINS.forEach((c, i) => { const t = K.loans + .05 + i * .07, p = E(v, t, .25, ei); c.position.y = .011 + i * .023 + (1 - p) * .5; c.visible = v > t - .25; });
  { const p = settle(v, K.credit + .25, .55); SHIELD.position.z = .05 + (1 - p) * .25; SHIELD.rotation.x = -(1 - p) * .9; SHIELD.position.y = .25 + (1 - p) * .1; }
  ROS.rotation.z = Math.sin(v * 1.3) * .05; ROS.rotation.y = (1 - settle(v, K.government + .2, .8)) * 1.6;
  { const fo = E(v, K.tender + .2, .4, eo), up = E(v, K.tender + .45, .5, back); FLAP.rotation.x = -fo * 2.6; TDOC.position.y = .2 + up * .3; }
  // D · limits
  ROWS.forEach((R, r) => {
    const rise = E(v, K.revised - .3 + r * .1, .5, back); R.row.position.y = (1 - clamp(rise)) * -.3; R.row.visible = v > K.revised - .1;
    [[R.inv, K.investment + .05 + r * .08], [R.tov, K.turnover + .05 + r * .08]].forEach(([b, t]) => { const g = settle(v, t, .75); b.ext.scale.x = Math.max(.001, L0 * (b.k - 1) * g); b.ext.visible = g > .001;
      b.cap.position.x = BX0 + L0 + L0 * (b.k - 1) * g; b.ghost.visible = g > .02; });
    R.marks.forEach((M2, j) => { const app = E(v, K.businesses - .3 + r * .08 + j * .06, .45, back), on = E(v, K.qualify - .05 + r * .07 + j * .05, .3, eo);
      M2.m.position.y = .02 + (1 - clamp(app)) * .4 + Math.sin(clamp(on) * PI) * .08; M2.m.visible = app > 0; M2.m.material = on > .5 ? rowMatOn[r] : mMark; });
    rowMatOn[r].emissiveIntensity = .7 * E(v, K.qualify, .4) ;
  });
  // E · desk
  { const inn = E(v, K.elbow1 - .2, .75, eo5), land = settle(v, K.elbow1 - .2, .9); CLIP.position.set(lerp(2.4, -.02, inn), .004 + (1 - land) * .04, lerp(.4, .18, inn)); CLIP.rotation.y = lerp(-.5, -.03, inn); CLIP.visible = inn > 0;
    PROF.position.x = -.05 - E(v, K.elbow1 - .1, .7, eio) * 2.2; TRAY.position.z = -1.45 + 1.0 * (1 - E(v, K.suitable1 - 1.4, .8, eo5)); TRAY.position.x = .05 + 2.8 * ((1 - E(v, K.suitable1 - 1.4, .8, eo5)) + E(v, K.elbow1 - .3, .8, eio) - E(v, K.funding - 1.0, .6, eo) + E(v, K.available2 - .2, .7, eio)); PROF.rotation.y = -.04 * E(v, K.lekin2, .7); }
  SCARDS.forEach(c => { const i = c.i, ph = (v - (K.suitable1 - .9)) * 5.2 - (7 - i), wave = (v > K.suitable1 - 1 && v < K.zaroori + .6) ? Math.max(0, 1 - Math.abs(ph - .5) / 1.1) : 0;
    const hes = i === 4 ? E(v, K.scheme1 - .1, .25, eo) * (1 - E(v, K.scheme1 + .35, .35, eio)) : 0;
    const pk = PICK.indexOf(i), go = pk >= 0 ? E(v, K.funding - .25 + pk * .16, .75, eio) : 0, dim = pk < 0 ? E(v, K.funding, .5) : 0;
    c.m.material[2].color.setScalar(1 - .35 * dim);
    if (go <= 0) { c.g.position.set(0, .2 + hes * .22 + wave * .05, -.3 + i * .085); c.g.rotation.set(-.12 + eio(wave) * .75, 0, 0); c.g.scale.setScalar(1); return; }
    // arc from the tray into its slot on the clipboard page
    Edesk.updateMatrixWorld(true); const sp = slotPos(pk); v3.set(...sp); CLIP.localToWorld(v3); TRAY.worldToLocal(v3);
    const a0 = [0, .2, -.3 + i * .085]; c.g.position.set(lerp(a0[0], v3.x, go), lerp(a0[1], v3.y + .004, go) + Math.sin(go * PI) * .55, lerp(a0[2], v3.z, go));
    c.g.rotation.set(lerp(-.12, -PI / 2, go), lerp(0, CLIP.rotation.y, go), 0); c.g.scale.setScalar(lerp(1, .45, go)); });
  // H · comment card
  { const sw = settle(v, K.apne - .35, 1.1); CMT.position.set(lerp(2.6, 0, sw), .8 + Math.sin(v * 1.1) * .015, 0); CMT.rotation.set(-.08, lerp(.9, .14, sw) + Math.sin(v * .7) * .02, lerp(.08, 0, sw)); }
}

// ———————————— overlay: headline band, data labels, captions, end panel ————————————
const hlFont = (w, s) => X.font = `${w} ${s}px Poppins`;
function rrX(x, y, w, h, r) { X.beginPath(); X.roundRect(x, y, w, h, r); }
// headline: kicker pill + lines; [[text, hi?], ...] per line; hi words get a sweeping yellow highlight
function headline(v, a, b, kicker, lines, o = {}) {
  const pin = clamp((v - a) / .45), pout = clamp((b - v) / .28); if (pin <= 0 || pout <= 0) return;
  const dark = o.dark, x0 = o.x ?? 72, y0 = o.y ?? 250, size = o.size ?? 74, lh = size * 1.14, col = dark ? '#FFFFFF' : C.ink;
  X.save(); X.globalAlpha = eo(pout);
  if (kicker) { const kp = eo(clamp((v - a) / .35)); hlFont(700, 24); X.letterSpacing = '3px'; const kw = X.measureText(kicker).width + 40; X.globalAlpha = kp * eo(pout);
    X.fillStyle = dark ? 'rgba(255,255,255,.12)' : C.navy; rrX(x0, y0 - 60, kw, 44, 22); X.fill(); X.fillStyle = dark ? C.yel : '#FFFFFF'; X.fillText(kicker, x0 + 20, y0 - 30); X.letterSpacing = '0px'; X.globalAlpha = eo(pout); }
  lines.forEach((ln, i) => { const lp = eo5(clamp((v - a - .08 - i * .09) / .5)); if (lp <= 0) return; const y = y0 + 40 + i * lh + size * .78;
    X.save(); X.beginPath(); X.rect(0, y - size * 1.0, W, size * 1.32); X.clip(); X.translate(0, (1 - lp) * size * 1.1);
    let x = x0; (Array.isArray(ln) ? ln : [[ln]]).forEach(([s, hi, ht]) => { hlFont(800, size); const w = X.measureText(s).width;
      if (hi) { const hp = eo(clamp((v - (ht ?? a + .35 + i * .09)) / .35)); X.fillStyle = C.yel; X.fillRect(x - 8, y - size * .72, (w + 16) * hp, size * .92); X.fillStyle = hp > .5 ? C.navy : col; } else X.fillStyle = col;
      X.fillText(s, x, y); x += w + X.measureText(' ').width * 0; });
    X.restore(); });
  X.restore();
}
const P2S = (x, y, z) => { v3.set(x, y, z).project(cam); return [(v3.x + 1) / 2 * W, (1 - v3.y) / 2 * H, v3.z]; };
function limitLabels(v, out) {
  if (v < K.revised || v > K.lekin2 + .1) return; const fade = 1 - E(v, K.lekin2 - .25, .3);
  ROWS.forEach((R, r) => {
    [[R.inv, R.i0, R.i1, K.investment, 'Investment'], [R.tov, R.t0, R.t1, K.turnover, 'Turnover']].forEach(([b, o, n, t, nm]) => {
      const g = settle(v, t + .05 + r * .08, .75), wx = 40 + BX0 + L0 * (1 + (b.k - 1) * g), z = R.z + b.dz + R.row.position.z * 0;
      const [x, y] = P2S(wx, .02 + R.hgt + R.row.position.y, z), [xo, yo] = P2S(40 + BX0 + L0, .02 + R.hgt + R.row.position.y, z), [xl, yl] = P2S(40 + BX0, .02 + R.row.position.y, z);
      const ap = E(v, K.revised + .25 + r * .12, .4, eo) * fade; if (ap <= 0) return;
      X.save(); X.globalAlpha = ap; const [xs, ys] = P2S(40 + BX0 + .04, .02 + R.hgt + R.row.position.y, z); hlFont(700, 22); X.fillStyle = C.navy; X.textAlign = 'left'; X.fillText(nm, xs, ys + 22);
      const val = g > .55 ? n : o, nv = `₹${val} cr`; hlFont(800, 34); const tw = X.measureText(nv).width;
      const lx = Math.min(x + 14, W - 24 - tw); X.fillStyle = g > .55 ? C.yel : '#FFFFFF'; X.fillText(nv, lx, y + 12);
      if (g > .55) { hlFont(600, 22); const ow = X.measureText(`₹${o} cr`).width; X.fillStyle = 'rgba(255,255,255,.55)'; X.fillText(`₹${o} cr`, xo - ow / 2, yo - 22); X.fillRect(xo - ow / 2 - 3, yo - 29, ow + 6, 2); }
      X.restore(); out && out.push({ id: R.name + nm, text: nv, x0: lx, y0: y - 22, x1: lx + tw, y1: y + 14 }); });
  });
  // the multipliers
  const big = (s, sub, t, x, y) => { const p = E(v, t, .45, back) * fade; if (p <= 0) return; X.save(); X.globalAlpha = clamp(p); hlFont(800, 120); X.fillStyle = C.yel; X.textAlign = 'left'; X.fillText(s, x, y + (1 - clamp(p)) * 30);
    hlFont(600, 30); X.fillStyle = '#FFFFFF'; X.fillText(sub, x, y + 46); X.restore(); out && out.push({ id: s, text: s + ' ' + sub, x0: x, y0: y - 100, x1: x + 330, y1: y + 56 }); };
  big('2.5×', 'investment limit', K.investment + .3, 72, 470); big('2×', 'turnover limit', K.turnover + .3, 560, 470);
  { const p = E(v, K.revised + .5, .4) * fade; X.save(); X.globalAlpha = p * .7; hlFont(500, 22); X.fillStyle = '#FFFFFF'; X.fillText('Source: udyamregistration.gov.in · S.O. 1364(E)', 72, 350); X.restore(); }
  { const p = E(v, K.qualify, .4, eo) * fade; if (p > 0) { X.save(); X.globalAlpha = p; hlFont(700, 30); const s = 'More businesses now qualify', w = X.measureText(s).width + 70;
    X.fillStyle = C.yel; rrX(72, 572, w, 62, 31); X.fill(); X.fillStyle = C.navy; X.beginPath(); X.arc(100, 603, 9, 0, 7); X.fill(); X.fillText(s, 122, 614); X.restore(); } }
}
// step tracker for the consultancy
function steps(v, out) {
  const a = K.elbow1 - .2, b = K.give - .15; const pin = E(v, a + .5, .4, eo), pout = 1 - E(v, b - .2, .25); if (pin <= 0 || pout <= 0) return;
  const S = [['Eligibility', K.eligibility2], ['Requirements', K.requirements], ['Suitable schemes', K.suitable2], ['Benefits', K.available2]];
  X.save(); X.globalAlpha = pin * pout; const y = lerp(470, 200, E(v, K.suitable2 - .25, .45));
  S.forEach(([s, t], i) => { const x = 72 + i * 236, on = E(v, t - .1, .3, eo), done = i < 3 ? E(v, S[i + 1][1] - .1, .3) : E(v, K.consultancy, .3);
    X.fillStyle = 'rgba(14,27,71,.12)'; X.fillRect(x, y, 220, 6); X.fillStyle = C.yel; X.fillRect(x, y, 220 * on, 6);
    hlFont(700, 22); X.fillStyle = on > .5 ? C.navy : '#8A93AC'; X.fillText(`0${i + 1}`, x, y + 44); hlFont(600, 24); X.fillText(s, x, y + 76); });
  X.restore();
}
// captions: frosted backing, fixed, centred, safe area
const BK = document.createElement('canvas'); BK.width = W; BK.height = 420; const bk = BK.getContext('2d');
const capLayout = new Map();
function captions(v, out, dark) {
  if (NOSUB || v >= K.elbow2 + .2) return; const p = PH.find(p => v >= p.a - .1 && v < p.e); if (!p) return;
  const size = 44, CY = 1490, LH = 58, MAX = 800;
  let L = capLayout.get(p); if (!L) { X.font = `600 ${size}px Poppins`; const sp = X.measureText(' ').width;
    const ws = p.words.map(w => { const k = KEYW.has(w[0].replace(/[,.?:—]/g, '')); X.font = `${k ? 700 : 600} ${size}px Poppins`; return { s: w[0], t: w[1], k, w: X.measureText(w[0]).width }; });
    const lay = m => { const ls = [[]]; let lw = 0; ws.forEach(w => { if (lw + w.w > m && ls.at(-1).length) { ls.push([]); lw = 0; } ls.at(-1).push(w); lw += w.w + sp; }); return ls; };
    let ls = lay(MAX); if (ls.length > 1) { const tot = ws.reduce((s, w) => s + w.w + sp, 0); for (let m = tot / ls.length; m <= MAX; m += 20) { const b2 = lay(m); if (b2.length === ls.length) { ls = b2; break; } } }
    L = ls.map(l => ({ l, w: l.reduce((s, w) => s + w.w, 0) + sp * (l.length - 1) })); L.sp = sp; capLayout.set(p, L); }
  const a = Math.min(clamp((v - p.a + .1) / .14), clamp((p.e - v) / .1));
  const mw = Math.max(...L.map(l => l.w)), bw = mw + 64, bh = L.length * LH + 34, y0 = CY - (L.length - 1) * LH / 2, bx = W / 2 - bw / 2, by = y0 - 44 - 17;
  bk.clearRect(0, 0, W, 420); bk.filter = 'blur(18px)'; bk.drawImage(renderer.domElement, 0, (by - 60) * SS, W * SS, (bh + 120) * SS, 0, 0, W, bh + 120); bk.drawImage(ov, 0, by - 60, W, bh + 120, 0, 0, W, bh + 120); bk.filter = 'none';
  X.save(); X.globalAlpha = a; rrX(bx, by, bw, bh, 26); X.save(); X.clip(); X.drawImage(BK, 0, 60, W, bh, 0, by, W, bh); X.fillStyle = dark ? 'rgba(8,14,38,.6)' : 'rgba(252,252,250,.82)'; X.fillRect(bx, by, bw, bh); X.restore();
  X.lineWidth = 1; X.strokeStyle = dark ? 'rgba(255,255,255,.14)' : 'rgba(14,27,71,.08)'; X.stroke();
  L.forEach(({ l, w }, i) => { let x = W / 2 - w / 2; const y = y0 + i * LH; l.forEach(wd => { X.font = `${wd.k ? 700 : 600} ${size}px Poppins`; X.fillStyle = wd.k ? (dark ? C.yel : '#B07D00') : (dark ? '#FFFFFF' : C.ink); X.fillText(wd.s, x, y); x += wd.w + L.sp; });
    out && out.push({ id: 'cap' + i, text: l.map(w => w.s).join(' '), x0: W / 2 - w / 2, y0: y - size, x1: W / 2 + w / 2, y1: y + 12 }); });
  X.restore();
}
function endPanel(v, out) {
  const p = E(v, K.elbow2 + .55, .7, eio); if (p <= 0) return; const top = lerp(H + 40, 900, p), Y = top - 900;
  X.save(); X.fillStyle = C.navy; rrX(0, top, W, H - top + 60, 48); X.fill(); X.fillStyle = C.yel; X.fillRect(0, top, W * eo(p), 6);
  const a = k => E(v, K.elbow2 + .9 + k * .12, .45, eo);
  const mo = tintIm(IMG.mono, '#FFFFFF'), mh = 92, mw = mo.width * mh / mo.height; X.globalAlpha = a(0); X.drawImage(mo, 72, Y + 970, mw, mh); const wd = tintIm(IMG.word, '#FFFFFF'), ww = 340, wh = IMG.word.height * ww / IMG.word.width; X.drawImage(wd, 72 + mw + 26, Y + 970 + (mh - wh) / 2, ww, wh);
  X.globalAlpha = a(1); hlFont(800, 66); X.fillStyle = '#FFFFFF'; X.fillText('Comment', 72, Y + 1170); const cw = X.measureText('Comment ').width; X.fillStyle = C.yel; rrX(72 + cw, Y + 1104, 262, 88, 44); X.fill(); X.fillStyle = C.navy; X.fillText('MSME', 72 + cw + 30, Y + 1172);
  X.globalAlpha = a(1.6); hlFont(500, 32); X.fillStyle = 'rgba(255,255,255,.85)'; X.fillText('Our team will connect with you.', 72, Y + 1240);
  [['T', '+91 72400 22271'], ['E', 'connect@elbowgrease.in'], ['W', 'www.elbowgrease.in']].forEach(([k, s], i) => { X.globalAlpha = a(2.4 + i * .5); const yy = Y + 1326 + i * 62;
    X.fillStyle = 'rgba(255,255,255,.16)'; X.fillRect(72, yy - 42, 760, 1); hlFont(700, 26); X.fillStyle = C.yel; X.fillText(k, 72, yy); hlFont(600, 34); X.fillStyle = '#FFFFFF'; X.fillText(s, 124, yy); });
  X.globalAlpha = a(4.2); hlFont(500, 24); X.fillStyle = 'rgba(255,255,255,.72)'; X.fillText('Elbow Grease Business Solutions Pvt. Ltd.', 72, Y + 1500);
  hlFont(500, 26); X.fillStyle = '#FFFFFF'; X.fillText('Benefits are subject to applicable eligibility', 72, Y + 1548); X.fillText('and scheme conditions.', 72, Y + 1584);
  X.restore();
  if (p > .9 && out) out.push({ id: 'cta', text: 'Comment MSME', x0: 72, y0: Y + 1100, x1: 700, y1: Y + 1194, pass: true }, { id: 'disc', text: 'Benefits are subject to applicable eligibility and scheme conditions.', x0: 72, y0: Y + 1520, x1: 700, y1: Y + 1590 });
}

// ———————————— frame ————————————
const STFOG = new THREE.Fog(C.stage, 5, 12);
const BG = { A: C.desk, B: '#EDEFF3', D: C.stage, E: C.desk, H: C.stage };
function frame(v, out) {
  const S = SHOTS.find(s => v >= s.a && v < s.b) ?? SHOTS.at(-1), cx = SX[S.s];
  const { pos: p, tg } = fitCam(COVER ? [0, .3, -.35, .7, 0, 16, -.12] : hermite(S.keys, v));
  cam.position.set(p[0] + cx, p[1], p[2]); cam.lookAt(tg[0] + cx, tg[1], tg[2]); cam.updateMatrixWorld(); cam.updateProjectionMatrix();
  // light & mood per set
  const adv = S.s === 'E' ? E(v, K.give - .25, .5) * (1 - E(v, K.apne - .6, .3)) : 0;
  if (S.s === 'D') setLights(40, 0, { key: 1.6, keyCol: '#dfe7ff', rim: 1.4, hemi: .35, env: .35 });
  else if (S.s === 'H') setLights(80, 0, { key: 1.8, rim: 1.2, hemi: .4, env: .45 });
  else setLights(cx, S.s === 'E' ? -.2 : 0, { key: lerp(2.3, .25, adv), hemi: lerp(.6, .08, adv), env: lerp(.5, .06, adv), rim: lerp(.6, .1, adv) });
  spot.intensity = adv * 60; spot.position.set(60 - .6, 4.2, .9); spot.target.position.set(60, 0, .1);
  scene.background.set(BG[S.s]); scene.fog = (S.s === 'D' || S.s === 'H') ? STFOG : null; if (S.s === 'E') scene.background.lerp(new THREE.Color('#05091A'), adv); deskMat.color.setScalar(lerp(1, .35, adv));
  world(v, S.s);
  if (S.s === 'E') { drawPage(pageTex.g, 1000, 1360, v); pageTex.needsUpdate = true; }
  if (S.s === 'H') { drawComments(cmtTex.g, 1000, 1240, v); cmtTex.needsUpdate = true; }
  const f = Math.hypot(p[0] - tg[0], p[1] - tg[1], p[2] - tg[2]); STFOG.near = f + 2.5; STFOG.far = f + 10; post.dof.focus = f; post.dof.aper = 3.2 * f; post.dof.maxCoc = 10;
  post.vig.uniforms.amt.value = .2 + adv * .45;
  post.composer.render();
  X.clearRect(0, 0, W, H); if (COVER) return;
  const dark = S.s === 'D' || S.s === 'H' || adv > .3;
  // headlines per beat
  headline(v, -2, K.lekin1 - .05, null, ['Growing.'], { size: 120, y: 230 });
  headline(v, K.lekin1, K.msme2 - .12, null, ['But using', [['every', 1, K.poora - .1], [' MSME']], 'benefit?'], { size: 92, y: 230 });
  headline(v, K.balki, K.gateway + .55, null, ['Not just a', 'certificate.', [['A ', 0], ['gateway.', 1, K.gateway - .15]]], { size: 92, y: 230 });
  headline(v, K.gateway + .75, K.benefits2 - .1, 'WHAT IT CAN OPEN', ['Opportunities', 'for growth'], { size: 80, y: 250 });
  headline(v, K.benefits2, K.revised - .15, null, ['Benefits for', [['eligible', 1, K.eligible1 - .1], [' enterprises']]], { size: 80, y: 250 });
  headline(v, K.revised - .05, K.lekin2 - .1, 'EFFECTIVE 1 APRIL 2025', ['Revised MSME limits'], { size: 70, y: 220, dark: true });
  headline(v, K.lekin2, K.elbow1 - .25, null, ['Which scheme', [['fits', 1, K.suitable1 - .1], [' your business?']]], { size: 76, y: 196 });
  headline(v, K.elbow1 - .2, K.suitable2 - .15, 'ELBOW GREASE · CONSULTANCY', ['Assessed,', [['not guessed.', 1, K.eligibility2 - .1]]], { size: 78, y: 230 });
  headline(v, K.give - .1, K.apne - .4, null, ['Give your business', [['the advantage', 1, K.advantage - .05]], 'it deserves.'], { size: 80, y: 260, dark: true });
  headline(v, K.apne - .3, K.elbow2 + .5, 'EXPLORE THE RIGHT OPPORTUNITIES', [[['Comment ', 0], ['“MSME”', 1, K.msme3 - .05]]], { size: 96, y: 230, dark: true });
  limitLabels(v, out); steps(v, out);
  captions(v, out, dark);
  endPanel(v, out);
}

window.DUR = DUR;
window.render = t => frame(t - OFF);
window.TEXTS = t => { const out = []; frame(t - OFF, out); return out; };
window.EV = (() => { const ev = [], e = (v, type, o = {}) => ev.push({ t: +(v + OFF).toFixed(3), type, ...o });
  sheetT.filter(t => t > -.4).forEach((t, i) => e(Math.max(0, t), 'paper', { i }));
  [0, 1, 2, 3].forEach(i => e(K.benefits1 - .15 + i * .09, 'tile', { i })); e(K.poora, 'chime');
  e(K.msme2 - .1, 'whoosh', { d: .6 }); e(K.msme2 + .4, 'paper'); e(K.nahi, 'tick'); e(K.balki, 'door'); e(K.growth, 'shimmer', { d: K.gateway - K.growth }); e(K.gateway - .1, 'door'); e(K.gateway + .1, 'whoosh', { d: .8 });
  [K.loans - .35, K.credit - .1, K.government - .1, K.tender - .15].forEach((t, i) => e(t, 'rise', { i })); e(K.credit + .55, 'lock'); e(K.government + .4, 'seal'); e(K.tender + .45, 'paper');
  for (let i = 0; i < 7; i++) e(K.loans + .3 + i * .07, 'tick');
  e(K.revised - .2, 'whoosh', { d: .6 }); [0, 1, 2].forEach(i => e(K.revised + i * .12 + .2, 'block', { i })); e(K.investment + .05, 'expand', { d: .7 }); e(K.turnover + .05, 'expand', { d: .7 }); e(K.businesses - .2, 'tile'); e(K.qualify, 'chime'); e(K.qualify + .15, 'chime', { hi: 1 });
  e(K.lekin2 - .1, 'paper'); e(K.suitable1 - .5, 'lines', { d: .6 }); e(K.scheme1, 'tick');
  e(K.elbow1 - .2, 'thud'); [0, 1, 2, 3].forEach(i => e(K.eligibility2 + .05 + i * .14 + .2, 'tick')); [0, 1, 2].forEach(i => e(K.requirements + .1 + i * .2 + .2, 'plate', { i }));
  [0, 1, 2].forEach(i => e(K.funding - .25 + i * .16 + .7, 'paper')); e(K.funding - .2, 'route', { d: .8 }); e(K.available2, 'chime'); e(K.consultancy, 'stamp');
  e(K.give - .3, 'drop'); e(K.advantage, 'hit'); e(K.apne - .3, 'whoosh', { d: .7 }); e(K.explore - .15, 'whoosh', { d: .45 }); e(K.comment, 'pop'); [0, 1, 2, 3].forEach(i => e(K.msme3 + i * .08, 'key', { i })); e(K.msme3 + .45, 'tick'); e(K.msme3 + .5, 'whoosh', { d: .4 });
  e(K.elbow2 + .1, 'chime'); e(K.elbow2 + .5, 'whoosh', { d: .7 }); e(K.end + .3, 'end');
  return ev.sort((a, b) => a.t - b.t); })();
window.render(0); window.READY = true;
