// Materials, builders and props. All geometry is procedural (no third-party models).
import * as THREE from 'three';
import { RGBELoader } from 'three/addons/loaders/RGBELoader.js';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { TextGeometry } from 'three/addons/geometries/TextGeometry.js';

export const PI = Math.PI;
export const C = { ink: '#0A1230', navy: '#16245A', gold: '#F5B800', cream: '#F4EEE2', red: '#E5432F', steel: '#C9D0DA', kraft: '#C69A63', mute: '#AAB4D4' };
export const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
export const lerp = (a, b, t) => a + (b - a) * t;
export const eio = t => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
export const eo = t => 1 - Math.pow(1 - t, 3);
export const ei = t => t * t * t;
export const back = (t, s = 1.7) => t <= 0 ? 0 : t >= 1 ? 1 : 1 + (s + 1) * Math.pow(t - 1, 3) + s * Math.pow(t - 1, 2);
export const E = (t, a, d, f = eio) => f(clamp((t - a) / d));

const M = (color, o = {}) => new THREE.MeshStandardMaterial({ color, roughness: .55, metalness: 0, ...o });
export const mat = {
  brass: M('#D9A441', { metalness: .92, roughness: .27 }), gold: M(C.gold, { metalness: .55, roughness: .3 }),
  steel: M('#D3D9E2', { metalness: .9, roughness: .3 }), dsteel: M('#59627A', { metalness: .85, roughness: .42 }),
  cream: M(C.cream, { roughness: .35 }), white: M('#FFFFFF', { roughness: .45 }), navy: M(C.navy, { roughness: .42, metalness: .15 }),
  ink: M('#0C1434', { roughness: .5 }), red: M(C.red, { roughness: .4 }), kraft: M(C.kraft, { roughness: .9 }), kraft2: M('#AE834F', { roughness: .92 }),
  bread: M('#C9863C', { roughness: .7 }), crust: M('#E7B66A', { roughness: .75 }), coffee: M('#3A2115', { roughness: .25 }),
  leaf: M('#4E8A45', { roughness: .6 }), tomato: M('#D9412F', { roughness: .35 }), stone: M('#8D7F72', { roughness: .85 }),
  flame: M('#FF9A2E', { emissive: '#FF7A12', emissiveIntensity: 3.2 }), warm: M('#FFD9A0', { emissive: '#FFB357', emissiveIntensity: .9 }),
  lamp: M('#FFE7A8', { emissive: '#FFC93C', emissiveIntensity: 2.2 }),
};
export const glowMat = (c, k = 1.6) => M(c, { emissive: c, emissiveIntensity: k });

export async function loadWood() {
  const tl = new THREE.TextureLoader(), get = async f => { const t = await tl.loadAsync('/core/assets/polyhaven/' + f); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 8; return t; };
  const map = await get('walnut_diff.jpg'); map.colorSpace = THREE.SRGBColorSpace;
  mat.wood = new THREE.MeshStandardMaterial({ map, normalMap: await get('walnut_nor.jpg'), roughnessMap: await get('walnut_rough.jpg') });
  return (await new RGBELoader().loadAsync('/core/assets/polyhaven/photo_studio_loft_hall_2k.hdr'));
}

export const sh = o => { o.traverse(m => { if (m.isMesh) { m.castShadow = true; m.receiveShadow = true; } }); return o; };
export const grp = (...ch) => { const g = new THREE.Group(); ch.forEach(c => c && g.add(c)); return g; };
export const at = (o, x = 0, y = 0, z = 0) => { o.position.set(x, y, z); return o; };
export const mesh = (geo, m) => sh(new THREE.Mesh(geo, m));
export const box = (w, h, d, m, r = .02) => mesh(new RoundedBoxGeometry(w, h, d, 3, Math.min(r, w / 2.01, h / 2.01, d / 2.01)), m);
export const cyl = (rt, rb, h, m, n = 48) => mesh(new THREE.CylinderGeometry(rt, rb, h, n), m);
export const ball = (r, m, sx = 1, sy = 1, sz = 1) => { const o = mesh(new THREE.SphereGeometry(r, 32, 20), m); o.scale.set(sx, sy, sz); return o; };
export const torus = (r, t, m, arc = PI * 2) => mesh(new THREE.TorusGeometry(r, t, 16, 56, arc), m);
export const lathe = (pts, m, n = 48) => mesh(new THREE.LatheGeometry(pts.map(p => new THREE.Vector2(p[0], p[1])), n), m.clone ? Object.assign(m.clone(), { side: THREE.DoubleSide }) : m);

export function ctex(w, h, draw) {
  const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d'); draw && draw(g, w, h);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; t.g = g; t.c = c; return t;
}
export const font2d = (g, w, s) => g.font = `${w} ${s}px Poppins`;
export function label(w, h, lines, o = {}) {       // flat printed label plane, world size w × h
  const px = 420, t = ctex(Math.round(w * px), Math.round(h * px), (g, cw, ch) => {
    if (o.bg) { g.fillStyle = o.bg; g.beginPath(); g.roundRect(0, 0, cw, ch, o.r ?? 14); g.fill(); }
    g.textAlign = 'center'; g.textBaseline = 'middle'; const n = lines.length;
    lines.forEach(([s, size, col, weight], i) => { let fs = size; font2d(g, weight || 700, fs); while (g.measureText(s).width > cw - 24 && fs > 12) font2d(g, weight || 700, --fs); g.fillStyle = col; g.fillText(s, cw / 2, ch * (i + 1) / (n + 1) + (i - (n - 1) / 2) * 4); });
  });
  return new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshStandardMaterial({ map: t, transparent: true, roughness: .6, alphaTest: .02 }));
}
export function text3d(font, s, size, depth, m) {
  const geo = new TextGeometry(s, { font, size, depth, curveSegments: 6, bevelEnabled: true, bevelThickness: size * .04, bevelSize: size * .025, bevelSegments: 3 });
  geo.computeBoundingBox(); const b = geo.boundingBox; geo.translate(-(b.max.x + b.min.x) / 2, -(b.max.y + b.min.y) / 2, -depth / 2);
  return mesh(geo, m);
}
export function hexRing(R, r, h, m) {
  const hex = (rad, path) => { for (let i = 0; i <= 6; i++) { const a = i * PI / 3; const x = Math.cos(a) * rad, y = Math.sin(a) * rad; i ? path.lineTo(x, y) : path.moveTo(x, y); } return path; };
  const s = hex(R, new THREE.Shape()); if (r) s.holes.push(hex(r, new THREE.Path()));
  const g = new THREE.ExtrudeGeometry(s, { depth: h, bevelEnabled: true, bevelSize: .012, bevelThickness: .012, bevelSegments: 2 });
  g.rotateX(-PI / 2); return mesh(g, m);
}

// ———— props (origin at the base) ————
export function bag(k = 1) {
  const body = at(box(.44, .5, .3, mat.kraft, .02), 0, .25, 0), fold = at(box(.45, .09, .31, mat.kraft2, .015), 0, .52, 0);
  const handle = at(torus(.1, .014, mat.kraft2, PI), 0, .56, .09), handle2 = at(torus(.1, .014, mat.kraft2, PI), 0, .56, -.09);
  const seal = at(cyl(.08, .08, .012, mat.gold), 0, .28, .157); seal.rotation.x = PI / 2;
  const g = grp(body, fold, handle, handle2, seal); g.scale.setScalar(k); return g;
}
export function cup() {
  const saucer = lathe([[0, 0], [.3, .005], [.36, .045], [.35, .06], [.28, .035], [0, .03]], mat.cream);
  const body = lathe([[0, .035], [.11, .04], [.17, .12], [.2, .3], [.185, .31], [.16, .13], [0, .09]], mat.cream);
  const coffee = at(cyl(.172, .172, .01, mat.coffee), 0, .265, 0);
  const foam = at(torus(.06, .012, mat.crust), 0, .273, 0); foam.rotation.x = PI / 2;
  const h = at(torus(.075, .022, mat.cream), .235, .18, 0);
  return grp(saucer, body, coffee, foam, h);
}
export function loaf(k = 1) {
  const g = grp(at(ball(.2, mat.bread, 1.55, .78, .92), 0, .15, 0));
  for (let i = -1; i <= 1; i++) { const c = box(.04, .03, .25, mat.crust, .012); c.position.set(i * .14, .296 - Math.abs(i) * .016, 0); c.rotation.y = .45; g.add(c); }
  g.scale.setScalar(k); return g;
}
export function croissant() {
  const g = grp();
  for (let i = -3; i <= 3; i++) { const a = i * .28, r = .1 - Math.abs(i) * .022; const s = ball(r, i % 2 ? mat.bread : mat.crust, 1, .85, 1.1); s.position.set(Math.sin(a) * .28, r * .85, .28 - Math.cos(a) * .28); s.rotation.y = a; g.add(s); }
  return g;
}
export function wok() {
  const base = at(box(.66, .2, .56, mat.dsteel, .04), 0, .1, 0);
  const ring = at(torus(.19, .03, mat.ink), 0, .215, 0); ring.rotation.x = PI / 2;
  const pan = lathe([[0, .3], [.15, .31], [.27, .39], [.33, .48], [.315, .485], [.25, .4], [0, .34]], mat.dsteel);
  const handle = at(box(.34, .045, .06, mat.wood, .02), .48, .46, 0); handle.rotation.z = .2;
  const flames = grp(); for (let i = 0; i < 9; i++) { const f = mesh(new THREE.ConeGeometry(.03, .11, 10), mat.flame); const a = i / 9 * PI * 2; f.position.set(Math.cos(a) * .15, .265, Math.sin(a) * .15); flames.add(f); }
  const food = grp(); [[.1, .44, .04, mat.tomato], [-.08, .45, .08, mat.leaf], [.02, .47, -.06, mat.crust], [-.12, .43, -.05, mat.tomato], [.13, .45, -.08, mat.leaf], [0, .5, .06, mat.crust]].forEach(([x, y, z, m]) => food.add(at(ball(.045, m), x, y, z)));
  const g = grp(base, ring, pan, handle, flames, food); g.userData = { flames, food }; return g;
}
export function cloche() {
  const plate = lathe([[0, 0], [.34, .005], [.44, .05], [.43, .065], [.33, .035], [0, .03]], mat.cream);
  const dish = grp(at(ball(.14, mat.crust, 1.2, .55, 1), 0, .08, 0), at(ball(.05, mat.tomato), .12, .1, .08), at(ball(.04, mat.leaf, 1.4, .6, 1), -.1, .13, .07), at(ball(.04, mat.leaf, 1.4, .6, 1), .04, .16, -.03));
  const lid = grp(lathe([[.37, .06], [.36, .2], [.28, .34], [.13, .42], [0, .44]], mat.steel), at(ball(.045, mat.brass), 0, .475, 0));
  const g = grp(plate, dish, lid); g.userData = { lid }; return g;
}
export function paperCard(w, h, title, o = {}) {
  const slab = box(w, h, .03, mat.cream, .012), face = at(label(w * .92, h * .9, [[title, o.size ?? 40, C.navy, 700], ['━━━━━━', 26, '#B9BFD0'], ['━━━━━━', 26, '#B9BFD0']]), 0, 0, .019);
  return grp(slab, face);
}
export function folderSet(missingFilled) {
  const back = box(1.16, 1.3, .05, mat.navy, .03), tab = at(box(.42, .12, .05, mat.navy, .02), -.32, .69, 0);
  const slots = [[-.27, .3], [.27, .3], [-.27, -.3], [.27, -.3]], names = ['Identity', 'Premises', 'Declaration', 'Document'];
  const cards = slots.map(([x, y], i) => { const c = paperCard(.48, .54, names[i], { size: 34 }); c.position.set(x, y, .055); return c; });
  const frame = grp(at(box(.5, .022, .022, mat.red), 0, .27, 0), at(box(.5, .022, .022, mat.red), 0, -.27, 0), at(box(.022, .56, .022, mat.red), -.25, 0, 0), at(box(.022, .56, .022, mat.red), .25, 0, 0), at(label(.34, .2, [['?', 70, C.red, 800]]), 0, 0, 0));
  frame.position.set(.27, -.3, .05);
  const g = grp(back, tab, ...cards, frame); g.userData = { cards, frame, slots }; return g;
}
export function cart() {
  const g = grp(at(box(.42, .2, .28, mat.wood, .02), 0, .2, 0), at(box(.5, .06, .34, mat.gold, .02), 0, .55, 0));
  [-.18, .18].forEach(x => { g.add(at(cyl(.012, .012, .24, mat.steel), x, .42, 0)); const w = at(cyl(.08, .08, .04, mat.ink), x, .08, .16); w.rotation.x = PI / 2; g.add(w); });
  return g;
}
export function shop(k = 1) {
  const g = grp(at(box(.52, .46, .34, mat.cream, .02), 0, .23, 0), at(box(.58, .08, .4, mat.navy, .02), 0, .52, 0), at(box(.16, .26, .02, mat.warm), -.12, .14, .175), at(box(.18, .15, .02, mat.warm), .13, .22, .175));
  for (let i = 0; i < 5; i++) g.add(at(box(.104, .05, .12, i % 2 ? mat.white : mat.tomato, .012), -.208 + i * .104, .42, .22));
  g.scale.setScalar(k); return g;
}
export function plant(k = 1) {
  const g = grp(at(box(.62, .42, .36, mat.steel, .02), 0, .21, 0));
  for (let i = 0; i < 3; i++) { const r = box(.17, .13, .36, mat.dsteel, .02); r.position.set(-.2 + i * .2, .47, 0); g.add(r); }
  g.add(at(cyl(.05, .065, .5, mat.brass), .24, .7, -.08), at(cyl(.04, .055, .36, mat.brass), .11, .63, -.08));
  for (let i = 0; i < 4; i++) g.add(at(box(.08, .11, .02, mat.warm), -.21 + i * .14, .17, .185));
  g.scale.setScalar(k); return g;
}
export function medallion(img) {
  const t = ctex(512, 512, g => { g.fillStyle = '#FBFAF6'; g.beginPath(); g.arc(256, 256, 256, 0, 7); g.fill(); const w = 390, h = img.height * w / img.width; g.drawImage(img, 256 - w / 2, 256 - h / 2, w, h); });
  const rim = cyl(.56, .56, .13, mat.brass, 72); rim.rotation.x = PI / 2;
  const face = new THREE.Mesh(new THREE.CircleGeometry(.49, 72), new THREE.MeshStandardMaterial({ map: t, roughness: .45, envMapIntensity: .5 })); face.position.z = .068;
  return grp(rim, face, at(torus(.515, .024, mat.gold), 0, 0, .066));
}
// licence plate: engraving progress p 0..1 is redrawn on demand
export function plate(w = .9, h = 1.16) {
  const t = ctex(720, 928);
  let last = -1;
  const draw = p => {
    const k = Math.round(p * 200); if (k === last) return; last = k; const g = t.g;
    g.fillStyle = '#F7F1E4'; g.fillRect(0, 0, 720, 928); g.strokeStyle = '#C99A3A'; g.lineWidth = 8; g.strokeRect(30, 30, 660, 868);
    g.save(); g.beginPath(); g.rect(0, 0, 720, 928 * p + 1); g.clip(); g.textAlign = 'center'; g.fillStyle = C.navy;
    font2d(g, 800, 150); g.fillText('FSSAI', 360, 250); font2d(g, 700, 56); g.fillText('LICENCE', 360, 330);
    g.fillStyle = '#C99A3A'; g.fillRect(180, 372, 360, 6);
    g.fillStyle = '#8A8FA3'; font2d(g, 600, 34); g.fillText('14-digit licence number', 360, 470);
    g.fillStyle = C.navy; for (let i = 0; i < 14; i++) { g.beginPath(); g.arc(152 + i * 32, 530, 9, 0, 7); g.fill(); }
    g.fillStyle = '#B9BFD0'; [620, 670, 720].forEach((y, i) => g.fillRect(140, y, 440 - i * 70, 16));
    g.strokeStyle = '#C99A3A'; g.lineWidth = 10; g.beginPath(); g.arc(360, 820, 52, 0, 7); g.stroke(); g.restore();
    if (p > 0 && p < 1) { g.fillStyle = 'rgba(255,190,40,.9)'; g.fillRect(36, 928 * p - 6, 648, 12); }
    t.needsUpdate = true;
  };
  draw(1);
  const frame = box(w + .09, h + .09, .06, mat.brass, .025), face = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshStandardMaterial({ map: t, roughness: .55, envMapIntensity: .35 })); face.position.z = .032;
  const g = grp(frame, face); g.userData = { draw }; return g;
}
