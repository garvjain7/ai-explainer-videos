// FSSAI Registration & Licensing: "Shutter up". Page contract: render(t), DUR, EV, TEXTS, READY. Time = voice time (no offset).
// ?nosub=1 hides captions · ?ssaa=1 fast drafts
import * as THREE from 'three';
import { TTFLoader } from 'three/addons/loaders/TTFLoader.js';
import { Font } from 'three/addons/loaders/FontLoader.js';
import { makePost } from '/core/three/post.js';
import * as K from './kit.js';
const { PI, C, clamp, lerp, eio, eo, ei, back, E, mat, grp, at, box, cyl, ball, torus, mesh, label } = K;

const Q = new URLSearchParams(location.search), NOSUB = Q.get('nosub') === '1', SS = +(Q.get('ssaa') ?? 2);
const W = 1080, H = 1920, DUR = 50.53;
const WD = await (await fetch('./vo/words.json')).json();                  // [start, end, word]

// ———————————— renderer, set, lights ————————————
const renderer = new THREE.WebGLRenderer({ antialias: false, preserveDrawingBuffer: true, powerPreference: 'high-performance' });
renderer.setPixelRatio(1); renderer.setSize(W * SS, H * SS, false);
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.toneMapping = THREE.NeutralToneMapping; renderer.outputColorSpace = THREE.SRGBColorSpace;
document.getElementById('stage').appendChild(renderer.domElement);
const X = document.getElementById('ov').getContext('2d');
const scene = new THREE.Scene(); scene.background = new THREE.Color(C.ink); scene.fog = new THREE.Fog(C.ink, 9, 20);
const cam = new THREE.PerspectiveCamera(32, W / H, .05, 80);
const post = makePost(renderer, scene, cam, W, H, { ssaa: SS, ao: true, aoRadius: .16, aoAmt: .6 });
post.vig.uniforms.amt.value = .34; post.bloom.strength = .22;
await Promise.all(['500', '600', '700', '800'].map(w => document.fonts.load(`${w} 40px Poppins`, 'Aa₹≤—')));
const hdr = await K.loadWood(); hdr.mapping = THREE.EquirectangularReflectionMapping; scene.environment = hdr; scene.environmentIntensity = .55;
const font = new Font(await new Promise((res, rej) => new TTFLoader().load('./fonts/Poppins-ExtraBold.ttf', res, undefined, rej)));
const loadImg = src => new Promise((res, rej) => { const im = new Image(); im.onload = () => res(im); im.onerror = () => rej(new Error(src)); im.src = src; });
const IMG = { mono: await loadImg('./brand/eg-monogram.png'), word: await loadImg('./brand/eg-wordmark.png') };
const T3 = (s, size, depth, m) => K.text3d(font, s, size, depth, m);

const floorTex = K.ctex(1024, 1024, g => { const r = g.createRadialGradient(512, 512, 40, 512, 512, 512); r.addColorStop(0, '#2A3A78'); r.addColorStop(.55, '#131E4A'); r.addColorStop(1, '#0A1230'); g.fillStyle = r; g.fillRect(0, 0, 1024, 1024); });
const hemi = new THREE.HemisphereLight('#c9d6ff', '#1a1020', .55); scene.add(hemi);
const key = new THREE.DirectionalLight('#ffe3bd', 2.5); key.castShadow = true; key.shadow.mapSize.set(2048, 2048); key.shadow.bias = -.0003; key.shadow.normalBias = .012; key.shadow.radius = 5;
Object.assign(key.shadow.camera, { left: -4, right: 4, top: 5, bottom: -4, near: .5, far: 24 }); scene.add(key, key.target);
const rim = new THREE.DirectionalLight('#7fa2ff', 1.5); scene.add(rim, rim.target);
const fill = new THREE.PointLight('#FFB45C', 3, 6, 1.6); scene.add(fill);

const SET = {};
function newSet(name, x, floorR = 6) {
  const g = new THREE.Group(); g.position.x = x; scene.add(g);
  const f = new THREE.Mesh(new THREE.PlaneGeometry(floorR * 2, floorR * 2), new THREE.MeshStandardMaterial({ map: floorTex, roughness: .48, metalness: .1, envMapIntensity: .35 }));
  f.rotation.x = -PI / 2; f.receiveShadow = true; g.add(f);
  let s = 7; const r = () => (s = (s * 16807) % 2147483647) / 2147483647;       // soft practicals far behind: depth of field turns them into bokeh
  for (let i = 0; i < 9; i++) g.add(at(ball(.016 + r() * .014, i % 3 ? mat.warm : mat.lamp), -4 + r() * 8, .4 + r() * 4, -7 - r() * 3));
  g.children.forEach(o => { if (o !== f) { o.castShadow = false; } });
  return SET[name] = { g, x };
}

// ———————————— S1: turntable ————————————
const s1 = newSet('s1', 0), turn = grp(); s1.g.add(turn);
s1.g.add(at(cyl(1.62, 1.7, .1, mat.dsteel, 96), 0, .05, 0));
turn.add(at(cyl(1.55, 1.55, .09, mat.wood, 96), 0, .145, 0));
{ const r = at(torus(1.56, .028, mat.brass), 0, .19, 0); r.rotation.x = PI / 2; turn.add(r); }
turn.add(at(cyl(.3, .34, .14, mat.brass), 0, .25, 0));
const wokA = K.wok(), clocheA = K.cloche(), cupA = K.cup();
const tableaux = [
  grp(at(wokA, -.14, 0, 0), at(K.bag(.8), .47, 0, -.12), at(K.bag(.62), .36, 0, .3)),
  grp(at(box(.95, .05, .5, mat.wood, .02), 0, .03, 0), at(K.loaf(1.1), -.14, .05, -.06), at(K.loaf(.75), .3, .05, -.1), at(K.croissant(), .08, .05, .12), at(K.croissant(), -.33, .05, .14)),
  grp(at(cupA, -.05, 0, .08), at(box(.3, .42, .2, mat.dsteel, .05), .36, .21, -.18), at(box(.34, .08, .26, mat.brass, .02), .36, .46, -.16), at(cyl(.05, .04, .09, mat.steel), .36, .33, -.02), at(ball(.045, mat.coffee, 1.3, .8, 1), -.45, .04, .18), at(ball(.045, mat.coffee, 1.3, .8, 1), -.37, .04, .27)),
  grp(at(clocheA, 0, 0, 0), at(box(.035, .012, .42, mat.steel, .005), -.54, .01, .02), at(box(.035, .012, .42, mat.steel, .005), .54, .01, .02)),
];
const spark = [];
for (let i = 0; i < 5; i++) { const s = ball(.02, mat.white); s.material = new THREE.MeshStandardMaterial({ color: '#ffffff', transparent: true, opacity: .16, roughness: 1 }); s.castShadow = false; tableaux[2].add(s); spark.push(s); }
tableaux.forEach((t, i) => { const a = i * PI / 2; t.position.set(Math.sin(a) * .98, .19, Math.cos(a) * .98); t.rotation.y = a; turn.add(t); });

// ———————————— S2 / S9: the service window ————————————
const s2 = newSet('s2', 20), WIN = { x: -.3, y0: .78, y1: 2.12, w: 1.34 };
{ const g = s2.g, l = WIN.x - WIN.w / 2, r = WIN.x + WIN.w / 2;
  g.add(at(box(l + 2.2, 3.4, .22, mat.navy), (l - 2.2) / 2, 1.7, -.11), at(box(2.2 - r, 3.4, .22, mat.navy), (2.2 + r) / 2, 1.7, -.11));
  g.add(at(box(WIN.w, WIN.y0, .22, mat.navy), WIN.x, WIN.y0 / 2, -.11), at(box(WIN.w, 3.4 - WIN.y1, .22, mat.navy), WIN.x, (3.4 + WIN.y1) / 2, -.11));
  g.add(at(box(WIN.w + .3, .09, 1.05, mat.wood, .03), WIN.x, WIN.y0 - .02, .4));
  [[0, WIN.y1 + .02, WIN.w + .1, .06], [-WIN.w / 2 - .02, (WIN.y0 + WIN.y1) / 2, .05, WIN.y1 - WIN.y0], [WIN.w / 2 + .02, (WIN.y0 + WIN.y1) / 2, .05, WIN.y1 - WIN.y0]].forEach(([dx, y, w, h]) => g.add(at(box(w, h, .08, mat.brass, .015), WIN.x + dx, y, .03)));
  g.add(at(box(WIN.w + .16, .2, .24, mat.dsteel, .06), WIN.x, WIN.y1 + .15, .04));
  g.add(at(box(2.2, 2.1, .1, mat.ink), WIN.x, 1.5, -1.1), at(box(1.5, .04, .25, mat.wood), WIN.x, 1.5, -.95));
  [-.42, -.1, .24].forEach((dx, i) => g.add(at(cyl(.09, .09, .24, i === 1 ? mat.brass : mat.cream), WIN.x + dx, 1.64, -.95)));
  }
const slats = []; for (let i = 0; i < 10; i++) { const s = box(WIN.w - .02, .128, .045, mat.steel, .02); s2.g.add(s); slats.push(s); }
const bags2 = [K.bag(1), K.bag(.85)]; bags2.forEach(b => s2.g.add(b));
const holder = grp(); holder.position.set(.78, 1.5, .02); s2.g.add(holder);
[[0, .39, .56, .024], [0, -.39, .56, .024], [-.28, 0, .024, .8], [.28, 0, .024, .8]].forEach(([x, y, w, h]) => holder.add(at(box(w, h, .03, mat.gold, .008), x, y, .02)));
const holderTag = at(label(.5, .26, [['FSSAI licence', 44, C.gold], ['not displayed', 30, C.mute, 600]]), 0, 0, .02); holder.add(holderTag);
const plate9 = K.plate(.48, .68); s2.g.add(plate9);
const tapeTex = K.ctex(1200, 120, g => { g.fillStyle = C.red; g.fillRect(0, 0, 1200, 120); K.font2d(g, 800, 62); g.fillStyle = '#fff'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('NO LICENCE  •  LEGAL RISK  •  NO LICENCE', 600, 64); });
const tapes = [0, 1].map(i => { const t = new THREE.Mesh(new THREE.PlaneGeometry(1.75, .15), new THREE.MeshStandardMaterial({ map: tapeTex, roughness: .5, side: THREE.DoubleSide })); t.castShadow = true; s2.g.add(t); return t; });
const riskWord = T3('LEGAL RISK', .25, .1, mat.red); s2.g.add(riskWord);
const openLamp = at(ball(.05, mat.lamp), WIN.x + .55, WIN.y1 + .15, .2); s2.g.add(openLamp);

// ———————————— S3: what goes wrong ————————————
const s3 = newSet('s3', 40);
s3.g.add(at(cyl(.62, .7, .7, mat.navy), 0, .35, 0), at(cyl(.66, .66, .05, mat.brass), 0, .72, 0));
s3.g.add(at(K.hexRing(.46, .31, .13, mat.brass), 0, .75, 0), at(K.hexRing(.31, 0, .02, mat.ink), 0, .745, 0));
s3.g.add(at(label(.7, .18, [['CATEGORY SLOT', 44, C.gold]]), 0, .45, .7));
const wrongTok = grp(box(.52, .2, .52, mat.tomato, .03), (() => { const l = label(.42, .14, [['WRONG', 50, '#fff', 800]]); l.position.z = .262; return l; })()); s3.g.add(wrongTok);
const fold3 = K.folderSet(); fold3.position.set(2.3, 1.25, 0); s3.g.add(fold3);
s3.g.add(at(box(.9, .1, .4, mat.brass, .03), 2.3, .5, 0), at(box(.2, .5, .2, mat.navy), 2.3, .25, 0));
const gate = grp(); gate.position.set(5.6, 0, 0); s3.g.add(gate);
gate.add(at(box(.22, 1.9, .5, mat.dsteel, .05), -.02, .95, -.55), at(box(.22, 1.9, .5, mat.dsteel, .05), -.02, .95, .55), at(box(.26, .34, 1.6, mat.navy, .05), -.02, 2.05, 0));
const gateSign = at(label(1.05, .24, [['APPLICATION', 62, C.gold, 800]], { bg: '#0C1434' }), -.17, 2.05, 0); gateSign.rotation.y = -PI / 2; gate.add(gateSign);
const gateSign2 = at(label(.9, .2, [['APPLICATION', 56, C.gold, 800]], { bg: '#0C1434' }), 0, 2.05, .81); gate.add(gateSign2);
const stopBar = at(box(.08, .09, 1.1, mat.red, .02), -.1, .95, 0); gate.add(stopBar);
s3.g.add(at(box(2.6, .06, .3, mat.brass, .02), 4.5, .5, 0));
const file3 = K.folderSet(); file3.scale.setScalar(.68); s3.g.add(file3);
const qs = [0, 1, 2].map(() => { const q = T3('?', .34, .1, mat.gold); s3.g.add(q); return q; });
const cal = grp(); cal.position.set(4.05, .27, 1.05); s3.g.add(cal);
cal.add(box(.5, .46, .06, mat.cream, .02), at(box(.52, .1, .08, mat.red, .02), 0, .24, 0));
const calTex = K.ctex(256, 200); const calFace = new THREE.Mesh(new THREE.PlaneGeometry(.44, .34), new THREE.MeshStandardMaterial({ map: calTex, roughness: .6 })); calFace.position.set(0, -.02, .032); cal.add(calFace);
const leaves = [0, 1, 2].map(() => { const l = box(.46, .34, .008, mat.white, .004); cal.add(l); return l; });
let calDay = -1; const setDay = d => { if (d === calDay) return; calDay = d; const g = calTex.g; g.fillStyle = '#F4EEE2'; g.fillRect(0, 0, 256, 200); g.fillStyle = C.navy; g.textAlign = 'center'; K.font2d(g, 600, 34); g.fillText('DAY', 128, 56); K.font2d(g, 800, 110); g.fillText(String(d), 128, 165); calTex.needsUpdate = true; };

// ———————————— S4: what decides the licence ————————————
const s4 = newSet('s4', 60);
const shelves = [3.05, 1.52, -.02].map(y => { const g = grp(at(box(2.0, .08, .8, mat.wood, .02), 0, y, 0), at(box(2.02, .025, .02, mat.brass), 0, y + .03, .41)); s4.g.add(g); return g; });
s4.g.add(at(box(.07, 4.3, .07, mat.brass), -1.05, 2.1, -.35), at(box(.07, 4.3, .07, mat.brass), 1.05, 2.1, -.35));
const drum = grp(); drum.position.set(0, 3.09, -.05); s4.g.add(drum);
drum.add(at(cyl(.5, .5, .06, mat.brass), 0, .03, 0));
[K.cup(), K.loaf(.8), K.cloche(), K.bag(.7)].forEach((o, i) => { const a = i * PI / 2; o.scale.multiplyScalar(.72); o.position.set(Math.sin(a) * .34, .06, Math.cos(a) * .34); drum.add(o); });
const pointer = mesh(new THREE.ConeGeometry(.06, .14, 4), mat.gold); pointer.rotation.x = PI; pointer.position.set(0, 3.66, .3); s4.g.add(pointer);
const dial = grp(); dial.position.set(0, 1.98, 0); s4.g.add(dial);
{ const rimD = cyl(.42, .42, .09, mat.brass, 72); rimD.rotation.x = PI / 2; dial.add(rimD);
  const f = K.ctex(512, 512, g => { g.fillStyle = '#F4EEE2'; g.fillRect(0, 0, 512, 512); g.lineWidth = 36; [['#8FA2D8', PI, PI * 1.33], ['#E3B24A', PI * 1.34, PI * 1.66], ['#16245A', PI * 1.67, PI * 2]].forEach(([c, a, b]) => { g.strokeStyle = c; g.beginPath(); g.arc(256, 290, 180, a, b); g.stroke(); }); g.fillStyle = C.navy; g.textAlign = 'center'; K.font2d(g, 800, 92); g.fillText('₹', 256, 420); });
  const face = new THREE.Mesh(new THREE.CircleGeometry(.375, 72), new THREE.MeshStandardMaterial({ map: f, roughness: .5, envMapIntensity: .4 })); face.position.z = .047; dial.add(face); }
const needle = grp(at(box(.29, .025, .012, mat.red, .006), .12, 0, 0), cyl(.035, .035, .03, mat.ink)); needle.children[1].rotation.x = PI / 2; needle.position.set(0, -.02, .072); dial.add(needle);
const scaleObjs = [at(K.cart(), -.66, .03, .05), at(K.shop(), -.05, .03, 0), at(K.plant(1.05), .65, .03, -.04)]; scaleObjs.forEach(o => s4.g.add(o));

// ———————————— S5: three pathways ————————————
const s5 = newSet('s5', 80);
const TIER = [{ x: -.55, y: .52, z: 1.15 }, { x: .5, y: 1.08, z: .05 }, { x: -.45, y: 1.86, z: -1.05 }];
const tierB = [K.cart(), K.shop(), K.plant()], lamps5 = [];
TIER.forEach((p, i) => { s5.g.add(at(box(1.02, p.y, .8, mat.navy, .04), p.x, p.y / 2, p.z), at(box(1.06, .05, .84, mat.brass, .015), p.x, p.y, p.z)); tierB[i].scale.setScalar([1.15, 1.1, 1.05][i]); tierB[i].position.set(p.x, p.y + .03, p.z); s5.g.add(tierB[i]);
  const l = at(box(.86, .035, .02, mat.lamp), p.x, p.y - .06, p.z + .41); s5.g.add(l); lamps5.push(l); });
const route = i => new THREE.CatmullRomCurve3([new THREE.Vector3(.1, .03, 2.4), new THREE.Vector3(.1, .03, 1.95), new THREE.Vector3(TIER[i].x, .03, TIER[i].z + .62), new THREE.Vector3(TIER[i].x, TIER[i].y + .04, TIER[i].z + .44)]);
const tracks = [0, 1, 2].map(i => { const m = mesh(new THREE.TubeGeometry(route(i), 60, .026, 8), mat.gold); s5.g.add(m); return m; });
const token5 = ball(.085, mat.lamp); s5.g.add(token5);

// ———————————— S6: Elbow Grease ————————————
const s6 = newSet('s6', 100);
const med = K.medallion(IMG.mono); s6.g.add(med);
s6.g.add(at(cyl(.75, .85, .18, mat.navy), 0, .09, 0), at(cyl(.77, .77, .03, mat.brass), 0, .19, 0));
const loose = [K.paperCard(.34, .44, 'Identity'), K.paperCard(.34, .44, 'Premises'), K.hexRing(.2, 0, .1, mat.gold), K.paperCard(.34, .44, 'Category'), K.plate(.28, .36), K.paperCard(.34, .44, 'Filing'), K.paperCard(.34, .44, 'Declaration'), K.hexRing(.14, .08, .08, mat.brass)];
loose.forEach(o => s6.g.add(o));

// ———————————— S7: the process ————————————
const s7 = newSet('s7', 120, 9), SX7 = [0, 1.9, 3.8, 5.7];
s7.g.add(at(box(7.2, .08, .5, mat.dsteel, .02), 2.85, .06, .15), at(box(7.2, .02, .05, mat.brass), 2.85, .11, .4), at(box(7.2, .02, .05, mat.brass), 2.85, .11, -.1));
SX7.forEach((x, i) => s7.g.add(at(box(1.1, .5, .8, mat.navy, .06), x, .25, 0), at(box(1.14, .04, .84, mat.brass, .012), x, .51, 0), at(label(.3, .2, [[String(i + 1), 62, C.gold, 800]]), x, .27, .41)));
s7.g.add(at(K.hexRing(.42, .29, .12, mat.brass), 0, .53, 0));
const goodTok = grp(at(K.hexRing(.28, 0, .2, mat.gold), 0, -.1, 0)); s7.g.add(goodTok);
const fold7 = K.folderSet(); fold7.scale.setScalar(.78); fold7.position.set(SX7[1], 1.1, -.1); s7.g.add(fold7);
const tube = new THREE.Mesh(new THREE.CylinderGeometry(.3, .3, 1.7, 40, 1, true), new THREE.MeshPhysicalMaterial({ color: '#cfe0ff', transparent: true, opacity: .22, roughness: .08, metalness: 0, side: THREE.DoubleSide, depthWrite: false })); tube.position.set(SX7[2], 1.4, 0); s7.g.add(tube);
[.55, 1.4, 2.25].forEach(y => { const r = at(torus(.31, .028, mat.brass), SX7[2], y, 0); r.rotation.x = PI / 2; s7.g.add(r); });
const capsule = grp(at(cyl(.17, .17, .46, mat.navy), 0, 0, 0), at(cyl(.185, .185, .07, mat.gold), 0, .23, 0), at(cyl(.185, .185, .07, mat.gold), 0, -.23, 0)); s7.g.add(capsule);
s7.g.add(at(box(.14, 1.5, .34, mat.dsteel, .04), SX7[3] - .6, 1.25, 0), at(box(.14, 1.5, .34, mat.dsteel, .04), SX7[3] + .6, 1.25, 0), at(box(1.36, .3, .38, mat.navy, .05), SX7[3], 1.9, 0));
s7.g.add(at(label(1.24, .2, [['AUTHORITY REVIEW', 50, C.gold, 800]]), SX7[3], 1.9, .2));
const scan = at(box(1.06, .025, .03, mat.lamp), SX7[3], 1.2, .08); s7.g.add(scan);
const plate7 = K.plate(.66, .86); s7.g.add(plate7);

// ———————————— S8: new · renew · upgrade ————————————
const s8 = newSet('s8', 140);
const ped = [at(cyl(.9, 1.0, .24, mat.navy, 72), 0, .12, 0), at(cyl(.72, .78, .22, mat.brass, 72), 0, .35, 0), at(cyl(.56, .6, .2, mat.gold, 72), 0, .56, 0)]; ped.forEach(p => s8.g.add(p));
const plate8 = K.plate(.86, 1.1); s8.g.add(plate8);
const ring = []; for (let i = 0; i < 12; i++) { const a = PI / 2 - i * PI / 6; const s = box(.13, .2, .05, mat.dsteel, .02); s.position.set(Math.cos(a) * .9, Math.sin(a) * .9, 0); s.rotation.z = a - PI / 2; s8.g.add(s); ring.push(s); }
const fee = grp((() => { const c = cyl(.16, .16, .05, mat.gold); c.rotation.x = PI / 2; return c; })(), at(label(.26, .2, [['₹', 74, C.navy, 800]]), 0, 0, .028)); s8.g.add(fee);
const bigFrame = [box(1, .09, .09, mat.gold, .02), box(1, .09, .09, mat.gold, .02), box(.09, 1, .09, mat.gold, .02), box(.09, 1, .09, mat.gold, .02)]; bigFrame.forEach(b => s8.g.add(b));
const med8 = K.medallion(IMG.mono); med8.scale.setScalar(.46); s8.g.add(med8);

// ———————————— timeline ————————————
const CUT = [0, 3.14, 9.36, 16.02, 20.46, 25.36, 32.12, 37.46, 43.96, DUR];
const SEQ = ['s1', 's2', 's3', 's4', 's5', 's6', 's7', 's8', 's2'];
// camera keys per shot: [t, px, py, pz, tx, ty, tz]
const CAM = [
  [[0, .35, 1.95, 5.3, 0, .62, .8], [1.1, -.2, 2.15, 5.55, 0, .6, .8], [2.3, .22, 2.3, 5.7, 0, .6, .8], [3.14, 0, 2.55, 6.2, 0, .62, .7]],
  [[3.14, -.35, 1.85, 7.3, -.05, 1.42, 0], [4.55, .55, 1.7, 5.7, .36, 1.45, 0], [6.3, -.15, 1.75, 7.1, 0, 1.45, 0], [7.9, -.25, 1.75, 7.6, 0, 1.55, 0], [9.36, 0, 1.6, 7.0, -.05, 1.55, 0]],
  [[9.36, .5, 2.2, 5.5, 0, .76, 0], [11.0, -.2, 2.0, 5.8, .02, .8, 0], [11.7, 2.1, 1.7, 4.8, 2.3, 1.18, 0], [12.9, 2.6, 1.7, 4.9, 2.4, 1.18, 0], [13.6, 4.55, 2.1, 7.3, 4.98, 1.05, 0], [16.02, 5.2, 1.9, 7.0, 4.96, 1.02, 0]],
  [[16.02, .5, 3.6, 5.3, 0, 3.3, 0], [17.4, -.3, 3.5, 5.5, 0, 3.28, 0], [18.05, .2, 2.3, 5.3, 0, 1.98, 0], [18.6, -.15, 2.2, 5.4, 0, 1.96, 0], [19.1, .3, .9, 6.4, 0, .45, 0], [19.55, .15, .95, 6.6, 0, .55, 0], [20.1, 0, 2.3, 11.6, 0, 1.95, 0], [20.46, 0, 2.3, 11.3, 0, 1.9, 0]],
  [[20.46, .9, 2.7, 9.4, -.1, .95, .3], [22.3, .5, 3.2, 9.8, 0, 1.15, 0], [23.6, -.2, 3.6, 10.0, -.05, 1.2, -.1], [25.36, .15, 3.4, 10.3, 0, 1.2, 0]],
  [[25.36, .4, 1.55, 4.4, 0, 1.45, 0], [27.3, -.35, 1.7, 5.4, 0, 1.4, 0], [29.5, .25, 1.85, 6.4, 0, 1.3, 0], [32.12, 0, 1.7, 6.0, .1, 1.15, 0]],
  [[32.12, -0.35, 1.62, 4.8, 0, 0.72, 0], [33.5, 0.3, 1.57, 5, 0.2, 0.74, 0], [34.3, 1.9, 1.47, 5, 1.9, 0.8, 0], [34.9, 2.1, 1.47, 5, 1.95, 0.82, 0], [35.35, 3.7, 1.52, 5.3, 3.8, 1.12, 0], [35.9, 3.95, 1.57, 5.4, 3.9, 1.17, 0], [36.55, 5.6, 1.62, 5.2, 5.7, 1.27, 0], [37.46, 5.75, 1.47, 4.7, 5.7, 1.22, 0]],
  [[37.46, .1, 1.5, 4.5, 0, 1.18, 0], [39.6, -.7, 1.6, 5.3, 0, 1.18, 0], [41.0, .45, 1.55, 5.8, 0, 1.12, 0], [42.0, .2, 1.8, 6.1, 0, 1.38, 0], [43.96, -.25, 1.85, 6.5, 0, 1.38, 0]],
  [[43.96, .6, 1.7, 5.8, .25, 1.45, 0], [45.2, -.15, 1.7, 7.3, .1, 1.45, 0], [46.8, 0, 1.6, 7.0, .08, 1.3, 0], [DUR, -.1, 1.5, 6.3, 0, 1.3, 0]],
];
function herm(keys, t) {
  const n = keys.length; let i = 0; while (i < n - 2 && t >= keys[i + 1][0]) i++;
  const a = keys[i], b = keys[i + 1], d = b[0] - a[0], u = clamp((t - a[0]) / d), u2 = u * u, u3 = u2 * u;
  const slope = (k, c) => { if (k <= 0) return (keys[1][c] - keys[0][c]) / (keys[1][0] - keys[0][0]) * 1.4; if (k >= n - 1) return (keys[n - 1][c] - keys[n - 2][c]) / (keys[n - 1][0] - keys[n - 2][0]) * .6;
    const l = (keys[k][c] - keys[k - 1][c]) / (keys[k][0] - keys[k - 1][0]), r = (keys[k + 1][c] - keys[k][c]) / (keys[k + 1][0] - keys[k][0]); return l * r <= 0 ? 0 : (l + r) / 2; };
  return [1, 2, 3, 4, 5, 6].map(c => (2 * u3 - 3 * u2 + 1) * a[c] + (u3 - 2 * u2 + u) * d * slope(i, c) + (-2 * u3 + 3 * u2) * b[c] + (u3 - u2) * d * slope(i + 1, c));
}
const V = new THREE.Vector3();
const P2S = (x, y, z) => { V.set(x, y, z).project(cam); return [(V.x + 1) / 2 * W, (1 - V.y) / 2 * H]; };
const pop = (o, t, a, d = .4, k = 1) => { const p = back(clamp((t - a) / d)); o.visible = p > 0; o.scale.setScalar(Math.max(.001, p * k)); };
const fall = (t, a, d, h) => { const u = clamp((t - a) / d); if (u < 1) return h * (1 - u * u); const v = t - a - d; return Math.abs(Math.sin(v * 16)) * h * .07 * Math.exp(-v * 7); };

function world(t, shot) {
  // S1
  const rot = [.0, .86, 1.5, 2.18]; let a = 0; for (let i = 1; i < 4; i++) a += back(clamp((t - rot[i]) / .36), 1.1); turn.rotation.y = -a * PI / 2 + lerp(-.16, .08, clamp(t / 3.1));
  wokA.userData.flames.children.forEach((f, i) => f.scale.y = .85 + .35 * Math.sin(t * 23 + i * 2.1));
  wokA.userData.food.position.y = Math.max(0, Math.sin((t - .1) * 9)) * .09 * (t < .9 ? 1 : .3);
  clocheA.userData.lid.position.y = E(t, 2.4, .45, back) * .42; clocheA.userData.lid.rotation.z = -E(t, 2.4, .45) * .22;
  spark.forEach((s, i) => { const u = (t * .7 + i / 5) % 1; s.position.set(-.05 + Math.sin(u * 7 + i) * .05, .33 + u * .42, .08); s.scale.setScalar(1 + u * 2.4); s.material.opacity = .2 * (1 - u); });
  // S2 and S9
  const s9 = t >= CUT[8];
  const slam = E(t, 7.98, .24, ei);
  let close = s9 ? 1 - E(t, 45.15, .8, eio) * .93 : lerp(.56, .06, E(t, 6.35, .9, eio)) + slam * .64 + E(t, 8.34, .1, ei) * .12;
  const bagZ = s9 ? lerp(.02, .72, E(t, 45.95, 1.0, eio)) : lerp(-.3, .1, E(t, 6.55, 1.35, eio));
  const squash = s9 ? 1 : 1 - .42 * E(t, 8.14, .2, ei);
  slats.forEach((s, i) => { const y = WIN.y1 - .066 - i * .134 + (1 - close) * 1.34; s.position.set(WIN.x, y, .0); s.visible = y < WIN.y1 + .02; });
  const hop = t > 8.14 && t < 9 && !s9 ? Math.abs(Math.sin((t - 8.14) * 14)) * .03 * Math.exp(-(t - 8.14) * 5) : 0;
  bags2[0].position.set(WIN.x - .1, WIN.y0 + .03 + hop, bagZ); bags2[0].scale.set(1 + (1 - squash) * .5, squash, 1 + (1 - squash) * .4);
  bags2[1].position.set(WIN.x + .42, WIN.y0 + .03, s9 ? lerp(.02, .5, E(t, 46.3, 1.0)) : lerp(-.3, .34, E(t, 6.95, 1.0, eio))); bags2[1].visible = s9 ? t > 46.3 : t > 6.9;
  openLamp.visible = s9 ? t > 45.9 : t > 6.9 && t < 8.1;
  const miss = E(t, 4.05, .3, back);
  holderTag.visible = !s9 ? miss > 0 : t < 44.45; holder.scale.setScalar(!s9 ? 1 + .08 * Math.max(0, Math.sin((t - 4.1) * 9)) * (t > 4.1 && t < 5.5 ? 1 : 0) : 1);
  const pf = E(t, 44.12, .68, eio);
  plate9.visible = s9; plate9.position.set(lerp(-.2, .78, pf), lerp(1.7, 1.5, pf) + Math.sin(pf * PI) * .35, lerp(2.3, .09, pf)); plate9.rotation.y = (1 - pf) * -1.1; plate9.scale.setScalar(lerp(1.15, 1, pf));
  tapes.forEach((tp, i) => { const k = s9 ? 1 : back(clamp((t - 8.5 - i * .12) / .22), 1.2); const away = s9 ? E(t, 44.8, .45, ei) : 0; const sg = i ? -1 : 1;
    tp.visible = k > 0 && away < 1; tp.position.set(WIN.x + sg * (1 - k) * 2.2 + sg * away * 2.4, 1.42 - away * .9, .1 + i * .012); tp.rotation.z = sg * .5 + sg * away * 1.4; });
  riskWord.visible = !s9 && t > 8.08; riskWord.position.set(0, 2.6 + fall(t, 8.08, .26, 1.4), .24); riskWord.rotation.x = (1 - E(t, 8.08, .3, eo)) * -.8;
  // S3
  const wd = fall(t, 9.55, .5, 1.3) + (t > 10.45 && t < 10.78 ? Math.sin((t - 10.45) / .33 * PI) * .38 : 0); const jam = E(t, 10.05, .2, eo);
  wrongTok.position.set(0, .98 + wd + (t > 10.05 ? .04 : 0), 0); wrongTok.rotation.set(jam * .2, .5 + (1 - clamp((t - 9.55) / .5)) * 1.4 + (t > 10.05 && t < 10.9 ? Math.sin((t - 10.05) * 34) * .1 * Math.exp(-(t - 10.05) * 4) : 0), jam * -.16);
  fold3.userData.cards.forEach((c, i) => { const [x, y] = fold3.userData.slots[i]; const p = E(t, 11.0 + i * .26, .42, eo); c.position.set(x + (1 - p) * (i % 2 ? 1.4 : -1.4), y + (1 - p) * .5, .055 + (1 - p) * .6); c.rotation.z = (1 - p) * (i % 2 ? -.7 : .7); c.visible = i < 3 && p > 0; });
  fold3.userData.frame.visible = t > 11.6; fold3.userData.frame.scale.setScalar(1 + .06 * Math.sin((t - 11.6) * 9));
  file3.userData.cards[3].visible = false; file3.userData.frame.scale.setScalar(1);
  const go = E(t, 13.0, .95, eio), bk = E(t, 14.02, .42, eo);
  file3.position.set(lerp(3.3, 5.15, go) - bk * .85, .92 + Math.sin(bk * PI) * .25, 0); file3.rotation.z = Math.sin(bk * PI) * .35 - bk * .06;
  stopBar.position.y = lerp(1.9, .95, E(t, 13.7, .22, ei));
  qs.forEach((q, i) => { pop(q, t, 14.0 + i * .14, .34, [1, .8, .65][i]); q.position.set(4.45 + [-.4, .05, .42][i], 1.45 + [.05, .34, .1][i] + Math.sin(t * 5 + i * 2) * .04, .1); q.rotation.y = Math.sin(t * 3 + i) * .5; });
  pop(cal, t, 14.55, .35); const flips = clamp((t - 14.8) / .95) * 9; setDay(1 + Math.floor(flips) * 4);
  leaves.forEach((l, i) => { const u = (flips * .999 + i / 3) % 1; l.visible = t > 14.8 && t < 15.75; l.position.set(0, -.02 + u * .3, .05 + Math.sin(u * PI) * .18); l.rotation.x = -u * 2.3; });
  // S4
  let dr = 0; [16.2, 16.5, 16.8].forEach(x => dr += back(clamp((t - x) / .24), 1.4)); drum.rotation.y = -dr * PI / 2;
  pointer.position.y = 3.66 + Math.abs(Math.sin(t * 8)) * .03;
  const nd = E(t, 17.75, .75, back); needle.rotation.z = PI - nd * PI * .72 + (t > 18.5 ? Math.sin(t * 7) * .025 : 0);
  scaleObjs.forEach((o, i) => { const p = back(clamp((t - 18.68 - i * .24) / .36)); o.visible = p > 0; o.scale.setScalar(Math.max(.001, p * [1, 1, 1.05][i])); });
  const all = t > 19.55, v0 = t < 17.85 || all, v1 = (t > 17.45 && t < 18.85) || all;
  shelves[0].visible = drum.visible = pointer.visible = v0; shelves[1].visible = dial.visible = v1; shelves[2].visible = t > 18.55; scaleObjs.forEach(o => o.visible = o.visible && t > 18.55);
  // S5
  const lit = [20.62, 21.98, 23.14];
  tierB.forEach((o, i) => { const p = back(clamp((t - lit[i] + .12) / .42)); o.visible = p > 0; o.scale.setScalar(Math.max(.001, p * [1.15, 1.1, 1.05][i])); lamps5[i].visible = t >= lit[i]; });
  tracks.forEach((tr, i) => { const p = E(t, lit[i] - .45, .55, eio); tr.visible = p > 0; tr.geometry.setDrawRange(0, Math.floor(p * 60) * 48); });
  let ti = t < 21.55 ? 0 : t < 22.75 ? 1 : 2; const tp = E(t, lit[ti] - .42, .62, eio); route(ti).getPoint(tp, token5.position); token5.position.y += .09;
  // S6
  const mp = E(t, 25.36, .6, eo); med.position.set(0, lerp(2.9, 1.42, mp), 0); med.rotation.y = (1 - E(t, 25.36, 1.1, eo)) * PI * 3 + Math.sin(t * 1.3) * .12;
  const gather = E(t, 28.3, 1.1, eio), line = E(t, 30.4, .8, eio);
  loose.forEach((o, i) => { const a0 = i / 8 * PI * 2 + t * (.5 - gather * .5);
    const chaos = [Math.cos(a0) * (1.0 + (i % 3) * .14), 1.5 + Math.sin(a0) * 1.15 + Math.sin(t * 2 + i) * .07, -.35 + Math.sin(i * 2.3) * .4];
    const b = i / 8 * PI * 2 - PI / 2; const ordered = [Math.cos(b) * .8, 1.42 + Math.sin(b) * .78, -.12];
    const row = [(i % 4 - 1.5) * .38, .55 + Math.floor(i / 4) * .06, .55 + Math.floor(i / 4) * -.12];
    const p = chaos.map((c, k) => lerp(lerp(c, ordered[k], gather), row[k], E(t, 30.4 + i * .05, .5)));
    const ap = back(clamp((t - 26.5 - i * .09) / .4)); o.visible = ap > 0; o.position.set(...p); o.scale.setScalar(Math.max(.001, ap * lerp(1, .82, line)));
    o.rotation.set((1 - gather) * Math.sin(i * 3 + t) * .8, (1 - gather) * Math.cos(i + t * .8) * 1.1, (1 - gather) * Math.sin(i * 5) * .7); });
  // S7
  goodTok.position.set(0, .66 + .05 + fall(t, 32.3, .55, 1.2), 0); goodTok.rotation.y = (1 - E(t, 32.3, .7, eo)) * 2.4;
  fold7.userData.cards.forEach((c, i) => { const [x, y] = fold7.userData.slots[i]; if (i < 3) { c.visible = true; c.position.set(x, y, .055); return; } const p = E(t, 34.1, .55, eo); c.visible = p > 0; c.position.set(x + (1 - p) * 1.0, y - (1 - p) * .2, .055 + (1 - p) * .7); c.rotation.z = -(1 - p) * .8; });
  fold7.userData.frame.visible = t < 34.55;
  const up = E(t, 35.2, .7, ei); capsule.position.set(SX7[2], lerp(.82, 3.4, up), 0); capsule.visible = t > 34.9; capsule.rotation.y = t * 3;
  scan.position.y = 1.25 + Math.sin((t - 36.2) * 7) * .55; scan.visible = t > 36.2 && t < 36.95;
  const out = E(t, 36.75, .55, back); plate7.visible = t > 36.75; plate7.position.set(SX7[3], lerp(1.9, 1.16, out), lerp(-.1, .28, out)); plate7.scale.setScalar(Math.max(.001, lerp(.3, 1, out)));
  // S8
  plate8.userData.draw(t < CUT[7] ? 1 : clamp((t - 37.62) / 1.7));
  const upg = E(t, 41.75, .8, back), ren = E(t, 40.0, .4, back) * (1 - E(t, 41.6, .3));
  const py = 1.3 + upg * .34; plate8.position.set(0, py, 0); plate8.rotation.y = t < 39.6 ? (1 - E(t, 37.46, .9, eo)) * -1.0 : Math.sin((t - 39.6) * 1.2) * .14; plate8.scale.setScalar(lerp(1, .82, ren));
  ped[1].position.y = .35 * E(t, 41.7, .4, back) + .0; ped[1].visible = t > 41.7; ped[2].position.y = lerp(.1, .56, E(t, 41.95, .45, back)); ped[2].visible = t > 41.95;
  if (t < 41.7) plate8.position.y = 1.02 + E(t, 37.46, .5, eo) * .1 + ren * .16;
  ring.forEach((s, i) => { s.visible = ren > 0; s.scale.setScalar(Math.max(.001, ren)); s.position.z = -.05; s.position.y = plate8.position.y + Math.sin(PI / 2 - i * PI / 6) * .82; s.position.x = Math.cos(PI / 2 - i * PI / 6) * .72; s.material = t > 40.1 + i * .09 ? mat.lamp : mat.dsteel; });
  fee.visible = t > 40.55 && t < 41.65; const fp = clamp((t - 40.55) / .5); fee.position.set(.62 * (1 - ei(fp)), lerp(2.2, .55, ei(fp)), lerp(.9, .72, fp)); fee.rotation.y = fp * PI * 4;
  const fw = lerp(.96, 1.3, upg), fh = lerp(1.2, 1.54, upg);
  bigFrame.forEach((b, i) => { b.visible = t > 41.75; const hz = i < 2; b.scale.set(hz ? fw + .09 : 1, hz ? 1 : fh + .09, 1); b.position.set(hz ? 0 : (i === 2 ? -fw / 2 : fw / 2), hz ? plate8.position.y + (i === 0 ? fh / 2 : -fh / 2) : plate8.position.y, .02); });
  const mi = E(t, 42.9, .55, back); med8.visible = t > 42.9; med8.position.set(lerp(1.8, .62, mi), .62, .95); med8.rotation.y = (1 - mi) * 2.5 - .15;
}

// ———————————— overlay ————————————
const F = (w, s) => X.font = `${w} ${s}px Poppins`;
function words(s, x, y, size, col, weight, align = 'center', out, id) {
  F(weight, size); while (X.measureText(s).width > 960 && size > 20) F(weight, --size);
  X.textAlign = align; X.fillStyle = col; X.fillText(s, x, y); const w = X.measureText(s).width;
  out && out.push({ id: id || s, text: s, x0: align === 'center' ? x - w / 2 : x, y0: y - size, x1: align === 'center' ? x + w / 2 : x + w, y1: y + size * .25 });
}
// headline: kicker + lines, each wiping up from a mask
function head(t, a, b, kicker, lines, out) {
  if (t < a || t >= b) return; const fade = 1 - E(t, b - .14, .14);
  X.save(); X.globalAlpha = fade; X.shadowColor = 'rgba(0,0,0,.45)'; X.shadowBlur = 24; X.shadowOffsetY = 4;
  if (kicker) { const p = E(t, a, .25, eo); X.globalAlpha = fade * p; X.letterSpacing = '6px'; words(kicker, W / 2, 190, 27, C.gold, 700, 'center', out); X.letterSpacing = '0px'; }
  let y = kicker ? 262 : 302;
  lines.forEach(([s, size, col, when], i) => { const st = when ?? a + i * .08, p = E(t, st, .28, eo); y += size * (i ? 1.06 : .55);
    if (p <= 0) return; X.save(); X.beginPath(); X.rect(0, y - size * 1.05, W, size * 1.4); X.clip(); X.globalAlpha = fade * clamp(p * 1.6); words(s, W / 2, y + (1 - p) * size * .9, size, col, 800, 'center', p > .95 ? out : null); X.restore(); });
  X.restore();
}
function card(t, when, x, y, title, sub, out, o = {}) {            // label pinned to a 3D point
  const p = E(t, when, .3, eo); if (p <= 0) return; F(800, o.size ?? 38); let w = X.measureText(title).width; F(600, 27); w = Math.max(w, X.measureText(sub || '').width) + 48;
  const h = sub ? 104 : 68, lx = clamp(x - w / 2, 36, W - 36 - w);
  X.save(); X.globalAlpha = p; X.translate(0, (1 - p) * 20); X.fillStyle = 'rgba(8,14,40,.88)'; X.beginPath(); X.roundRect(lx, y, w, h, 16); X.fill(); X.fillStyle = o.accent ?? C.gold; X.fillRect(lx + 20, y, 54, 5);
  words(title, lx + 24, y + 48, o.size ?? 38, '#fff', 800, 'left', out); if (sub) words(sub, lx + 24, y + 86, 27, C.gold, 600, 'left', out); X.restore();
}
function note(t, a, b, s, y, out, col = C.mute) { if (t < a || t >= b) return; X.save(); X.globalAlpha = E(t, a, .25) * (1 - E(t, b - .15, .15)); F(600, 28); const w = X.measureText(s).width + 44; X.fillStyle = 'rgba(8,14,40,.82)'; X.beginPath(); X.roundRect(W / 2 - w / 2, y - 36, w, 52, 26); X.fill(); words(s, W / 2, y, 28, col, 600, 'center', out); X.restore(); }

function overlay(t, out) {
  { const g = X.createLinearGradient(0, 0, 0, 560); g.addColorStop(0, 'rgba(5,9,28,.82)'); g.addColorStop(.6, 'rgba(5,9,28,.5)'); g.addColorStop(1, 'rgba(5,9,28,0)'); X.fillStyle = g; X.fillRect(0, 0, W, 560); }
  // S1 categories, one per spoken word
  const cats = [[0, 'CLOUD KITCHEN'], [1.02, 'BAKERY'], [1.66, 'CAFE'], [2.34, 'RESTAURANT']];
  cats.forEach(([a, s], i) => head(t, a, i < 3 ? cats[i + 1][0] : CUT[1], 'FOOD BUSINESS?', [[s, 104, '#fff', a]], out));
  head(t, CUT[1], 7.98, 'BEFORE YOU OPEN', [['Sahi FSSAI licence', 76, '#fff', 3.6], ['ke bina?', 76, C.gold, 4.1]], out);
  head(t, 7.98, CUT[2], 'BINA SAHI LICENCE', [['Business par', 66, '#fff', 8.0]], out);
  head(t, CUT[2], 10.98, 'APPLICATION PROBLEM 1', [['Galat category', 80, '#fff', 9.7]], out);
  head(t, 10.98, 13.15, 'APPLICATION PROBLEM 2', [['Adhoore documents', 76, '#fff', 11.0]], out);
  head(t, 13.15, CUT[3], 'RESULT', [['Queries', 92, '#fff', 14.0], ['aur delays', 92, C.gold, 14.8]], out);
  head(t, CUT[3], 17.8, 'LICENCE DEPENDS ON · 1', [['Business category', 74, '#fff', 16.2]], out);
  head(t, 17.8, 18.72, 'LICENCE DEPENDS ON · 2', [['Annual turnover', 80, '#fff', 17.82]], out);
  head(t, 18.72, 19.62, 'LICENCE DEPENDS ON · 3', [['Operating scale', 80, '#fff', 18.74]], out);
  head(t, 19.62, CUT[4], 'KAUNSA LICENCE?', [['Teeno ke hisaab se', 72, '#fff', 19.64]], out);
  head(t, CUT[4], 23.9, 'TURNOVER BANDS · 1 APRIL 2026 SE', [['Teen pathways', 82, '#fff', 20.55]], out);
  if (t >= CUT[4] && t < CUT[5]) {
    const L = [[20.9, 0, 'Basic Registration', 'Turnover up to ₹1.5 crore'], [22.3, 1, 'State Licence', 'Above ₹1.5 cr up to ₹50 cr'], [23.5, 2, 'Central Licence', 'Turnover above ₹50 crore']];
    L.forEach(([a, i, s, sub]) => { const p = TIER[i], [x, y] = P2S(SET.s5.x + p.x, p.y, p.z + .42); card(t, a, x, y + (i ? 22 : -26), s, sub, out, { size: 36 }); });
    note(t, 23.9, CUT[5], 'Importers, e-commerce: Central, any turnover', 250, out, '#fff');
    note(t, 24.2, CUT[5], 'Kind of business se criteria badal sakte hain', 318, out, '#F5B800');
  }
  if (t >= CUT[5] && t < CUT[6]) {
    const p = E(t, 25.55, .4, eo), q = 1 - E(t, 28.12, .16);
    X.save(); X.globalAlpha = p * q; const ww = 620, wh = IMG.word.height * ww / IMG.word.width; X.fillStyle = 'rgba(250,248,242,.97)'; X.beginPath(); X.roundRect(W / 2 - ww / 2 - 36, 150 + (1 - p) * 30, ww + 72, wh + 56, 26); X.fill(); X.drawImage(IMG.word, W / 2 - ww / 2, 178 + (1 - p) * 30, ww, wh); X.restore();
    note(t, 27.1, 28.3, 'Aapke food business ke liye', 440, out, '#fff');
    head(t, 28.3, CUT[6], null, [['Complete FSSAI', 68, '#fff', 28.34], ['registration & licensing', 58, C.gold, 29.0]], out);
  }
  if (t >= CUT[6] && t < CUT[7]) {
    const steps = [['Category', 32.2], ['Documents', 34.0], ['Filing', 35.1], ['Licence', 35.9]];
    steps.forEach(([s, a], i) => { const x = 72 + i * 240, on = t >= a; X.fillStyle = on ? C.gold : 'rgba(255,255,255,.18)'; X.fillRect(x, 176, 216, 8); words(s, x, 226, 30, on ? '#fff' : '#7F8AB4', 700, 'left', out); });
    head(t, CUT[6], 34.0, null, [['Sahi category', 76, '#fff', 32.3]], out);
    head(t, 34.0, 35.1, null, [['Documentation', 76, '#fff', 34.1]], out);
    head(t, 35.1, 35.95, null, [['Filing', 84, '#fff', 35.14]], out);
    head(t, 35.95, CUT[7], null, [['Licence tak', 80, '#fff', 36.0]], out);
    note(t, 36.2, CUT[7], 'Approval authority ke review par', 1370, out, '#fff');
  }
  head(t, CUT[7], 39.96, 'NAYA LICENCE', [['Banwana ho', 84, '#fff', 37.65]], out);
  head(t, 39.96, 41.62, 'EXISTING LICENCE', [['Active rakhna ho', 76, '#fff', 40.05]], out);
  note(t, 40.3, 41.62, 'April 2026 se renewal nahi: licence perpetual', 1345, out, '#fff');
  note(t, 40.6, 41.62, 'Annual fee time par bharna zaroori', 1408, out, C.gold);
  head(t, 41.62, 42.9, 'BUSINESS BADA HUA?', [['Upgrade', 100, C.gold, 41.66]], out);
  head(t, 42.9, CUT[8], 'NAYA · EXISTING · UPGRADE', [['Humse connect karein', 66, '#fff', 42.95]], out);
  head(t, CUT[8], 47.3, 'APNE FOOD BUSINESS KE LIYE', [['Shutter uthaiye,', 76, '#fff', 44.2], ['sahi licence ke saath', 66, C.gold, 45.3]], out);
  endCard(t, out);
}
function endCard(t, out) {
  const p = E(t, 47.25, .6, eio); if (p <= 0) return;
  X.save(); const g = X.createLinearGradient(0, 0, 0, H); g.addColorStop(0, 'rgba(8,13,36,.96)'); g.addColorStop(1, 'rgba(10,18,48,.98)');
  X.globalAlpha = p; X.fillStyle = g; X.fillRect(0, 0, W, H);
  const a = d => E(t, 47.3 + d, .35, eo), rise = d => (1 - a(d)) * 34;
  X.globalAlpha = a(.05); X.fillStyle = '#FBFAF6'; X.beginPath(); X.roundRect(150, 250 + rise(.05), 780, 420, 36); X.fill();
  { const u = (t - 48.9) / 1.1; if (u > 0 && u < 1) { X.save(); X.beginPath(); X.roundRect(150, 250, 780, 420, 36); X.clip(); const gx = 150 + u * 1000 - 110, sg = X.createLinearGradient(gx, 0, gx + 220, 0); sg.addColorStop(0, 'rgba(245,184,0,0)'); sg.addColorStop(.5, 'rgba(245,184,0,.28)'); sg.addColorStop(1, 'rgba(245,184,0,0)'); X.fillStyle = sg; X.fillRect(gx, 250, 220, 420); X.restore(); } }
  const mw = 280, mh = IMG.mono.height * mw / IMG.mono.width; X.drawImage(IMG.mono, W / 2 - mw / 2, 285 + rise(.05), mw, mh);
  const ww = 640, wh = IMG.word.height * ww / IMG.word.width; X.drawImage(IMG.word, W / 2 - ww / 2, 650 - wh - 20 + rise(.05), ww, wh);
  X.globalAlpha = a(.2); words('FSSAI Registration & Licensing', W / 2, 775 + rise(.2), 50, '#fff', 800, 'center', out);
  const c = back(clamp((t - 48.4) / .4));
  if (c > 0) { X.globalAlpha = clamp(c); X.save(); X.translate(W / 2, 930); const br = .85 + .15 * c + (t > 49 ? .028 * Math.sin((t - 49) * 7) : 0); X.scale(br, br); X.fillStyle = C.gold; X.beginPath(); X.roundRect(-400, -88, 800, 176, 88); X.fill(); F(800, 74); X.textAlign = 'left';
    const s1w = X.measureText('Comment ').width, s2 = '“FSSAI”', s2w = X.measureText(s2).width, x0 = -(s1w + s2w) / 2; X.fillStyle = C.ink; X.fillText('Comment ', x0, 26); X.globalAlpha = t > 49.42 ? 1 : .28; X.fillText(s2, x0 + s1w, 26); X.restore();
    out && out.push({ id: 'cta', text: 'Comment FSSAI', x0: 140, y0: 842, x1: 940, y1: 1018, pass: true }); }
  [['+91 72400 22271', .5], ['connect@elbowgrease.in', .65], ['www.elbowgrease.in', .8]].forEach(([s, d], i) => { X.globalAlpha = a(d); words(s, W / 2, 1115 + i * 70 + rise(d), 42, '#fff', 600, 'center', out); });
  X.globalAlpha = a(.9); words('Private consultancy, not FSSAI or a government body.', W / 2, 1345, 26, C.mute, 500, 'center', out);
  words('Licence approval is decided by the licensing authority.', W / 2, 1383, 26, C.mute, 500, 'center', out);
  X.restore();
}

// ———————————— captions: exact word times ————————————
const PST = await (await fetch('./vo/phrases.json')).json();            // start time of each caption phrase
const PHR = []; WD.forEach(w => { if (PST.includes(w[0])) PHR.push([]); PHR.at(-1).push(w); });
const PHS = PHR.map((ws, i) => ({ ws, a: ws[0][0], e: PHR[i + 1] ? Math.min(PHR[i + 1][0][0] - .02, ws.at(-1)[1] + .5) : DUR }));
function captions(t, out) {
  if (NOSUB) return; const p = PHS.find(p => t >= p.a - .06 && t < p.e); if (!p || t > 47.25 && t >= p.e) return;
  const end = t >= 47.25, size = 44, CY = end ? 1530 : 1530, LH = 60;
  F(700, size); const sp = X.measureText(' ').width, lines = [[]]; let lw = 0;
  p.ws.forEach(w => { const ww = X.measureText(w[2]).width; if (lw + ww > 830 && lines.at(-1).length) { lines.push([]); lw = 0; } lines.at(-1).push({ w, ww }); lw += ww + sp; });
  const bw = Math.max(...lines.map(l => l.reduce((s, x) => s + x.ww, 0) + sp * (l.length - 1))) + 60, bh = lines.length * LH + 30, by = CY - bh / 2;
  X.save(); X.globalAlpha = E(t, p.a - .06, .1); X.fillStyle = 'rgba(5,9,26,.78)'; X.beginPath(); X.roundRect(W / 2 - bw / 2, by, bw, bh, 24); X.fill();
  lines.forEach((l, i) => { const tw = l.reduce((s, x) => s + x.ww, 0) + sp * (l.length - 1); let x = W / 2 - tw / 2; const y = by + 58 + i * LH;
    l.forEach(({ w, ww }) => { F(700, size); X.textAlign = 'left'; X.fillStyle = t >= w[0] - .02 ? (t <= w[1] + .06 ? C.gold : '#FFFFFF') : 'rgba(255,255,255,.38)'; X.fillText(w[2], x, y); x += ww + sp; });
    out && out.push({ id: 'cap' + i, text: l.map(x => x.w[2]).join(' '), x0: W / 2 - tw / 2, y0: y - size, x1: W / 2 + tw / 2, y1: y + 12 }); });
  X.restore();
}

// ———————————— frame ————————————
function frame(t, out) {
  t = clamp(t, 0, DUR - .001);
  let i = 0; while (i < CUT.length - 2 && t >= CUT[i + 1]) i++;
  const S = SET[SEQ[i]]; Object.values(SET).forEach(s => s.g.visible = s === S);
  world(t, i);
  const k = herm(CAM[i], t);
  // momentum across cuts: push in while leaving, settle back while arriving
  const punch = 1 - (i < CUT.length - 2 ? E(t, CUT[i + 1] - .22, .22, ei) * .16 : 0) + (i > 0 ? (1 - E(t, CUT[i], .34, eo)) * .2 : 0);
  cam.position.set(S.x + k[3] + (k[0] - k[3]) * punch, k[4] + (k[1] - k[4]) * punch, k[5] + (k[2] - k[5]) * punch); cam.lookAt(S.x + k[3], k[4], k[5]); cam.updateMatrixWorld();
  const f = cam.position.distanceTo(V.set(S.x + k[3], k[4], k[5]));
  key.position.set(S.x + k[3] - 2.8, 6, 4.2); key.target.position.set(S.x + k[3], 0, 0); rim.position.set(S.x + k[3] + 3, 3.5, -3.5); rim.target.position.set(S.x + k[3], .8, 0); fill.position.set(S.x + k[3] + 1.3, 1.7, 1.7);
  scene.fog.near = f + 1.5; scene.fog.far = f + 11;
  post.dof.focus = f; post.dof.aper = 2.6 * f; post.dof.maxCoc = 9;
  post.composer.render();
  X.clearRect(0, 0, W, H); X.textBaseline = 'alphabetic';
  overlay(t, out); captions(t, out);
}
window.DUR = DUR;
window.render = t => frame(t);
window.TEXTS = t => { const out = []; frame(t, out); return out; };
window.EV = (() => { const ev = [], e = (t, type) => ev.push({ t, type });
  CUT.slice(1, -1).forEach(t => e(t - .16, 'whoosh'));
  [.02, .9, 1.52, 2.2].forEach(t => e(t, 'snap')); e(.3, 'ping'); e(2.45, 'lift');
  e(4.1, 'tick'); e(6.35, 'slice'); e(7.98, 'fall'); e(8.2, 'slam'); e(8.5, 'slice'); e(8.62, 'snap'); e(8.34, 'thunk');
  e(10.02, 'thunk'); e(10.08, 'break'); [11.3, 11.56, 11.82].forEach(t => e(t, 'paper')); e(11.65, 'ping'); e(13.0, 'belt'); e(13.9, 'thud'); e(14.04, 'break'); [14.0, 14.14, 14.28].forEach(t => e(t, 'snap')); for (let t = 14.82; t < 15.7; t += .11) e(+t.toFixed(2), 'tick');
  [16.2, 16.5, 16.8].forEach(t => e(t + .1, 'snap')); e(17.78, 'count'); [18.7, 18.94, 19.18].forEach(t => e(t, 'rise'));
  [20.62, 21.98, 23.14].forEach(t => { e(t - .4, 'slice'); e(t, 'power'); });
  e(25.45, 'brand'); [26.6, 26.9, 27.2].forEach(t => e(t, 'paper')); e(28.35, 'lift'); e(29.35, 'check'); [30.45, 30.6, 30.75].forEach(t => e(t, 'snap'));
  e(32.85, 'stamp'); e(34.6, 'paper'); e(34.66, 'check'); e(35.25, 'lift'); e(36.25, 'count'); e(36.8, 'thud');
  e(37.65, 'slice'); e(39.35, 'check'); for (let i = 0; i < 12; i += 2) e(40.1 + i * .09, 'tick'); e(41.02, 'coin'); e(41.8, 'rise'); e(42.05, 'thunk'); e(43.0, 'ping');
  e(44.8, 'stamp'); e(44.9, 'break'); e(45.2, 'belt'); e(45.95, 'power'); e(46.0, 'slice'); e(47.3, 'brand'); e(48.45, 'snap'); e(49.46, 'ping');
  return ev.sort((a, b) => a.t - b.t); })();
window.render(0); window.READY = true;
