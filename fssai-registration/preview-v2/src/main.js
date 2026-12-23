// FSSAI v2 motion previews (not the final film): three representative scenes that combine photographic plates with dimensional graphics.
//  A  shutter rolls up through the real photo, a 3D licence flies in and mounts on the facade
//  B  "turnover tube": liquid level crosses two thresholds, the licence plate flips, the matching business card steps forward
//  C  documents -> folder -> authority-review gate -> licence, over a softened photo
import * as THREE from 'three';
import { makePost } from '/core/three/post.js';
import * as K from './kit.js';
const { PI, C, clamp, lerp, eio, eo, ei, back, E, mat, grp, at, box, cyl, torus, label } = K;

const Q = new URLSearchParams(location.search), SS = +(Q.get('ssaa') ?? 2);
const W = 1080, H = 1920, DUR = 14.6, TA = 4.6, TB_ = 10.0;
const renderer = new THREE.WebGLRenderer({ antialias: false, preserveDrawingBuffer: true, powerPreference: 'high-performance' });
renderer.setPixelRatio(1); renderer.setSize(W * SS, H * SS, false);
renderer.toneMapping = THREE.NeutralToneMapping; renderer.outputColorSpace = THREE.SRGBColorSpace;
document.getElementById('stage').appendChild(renderer.domElement);
const X = document.getElementById('ov').getContext('2d');
const scene = new THREE.Scene(); scene.background = new THREE.Color(C.ink);
const cam = new THREE.PerspectiveCamera(32, W / H, .05, 80);
const post = makePost(renderer, scene, cam, W, H, { ssaa: SS, ao: false });
post.vig.uniforms.amt.value = .3; post.bloom.strength = .28;
await Promise.all(['500', '600', '700', '800'].map(w => document.fonts.load(`${w} 40px Poppins`, 'Aa₹≤—✓')));
const hdr = await K.loadWood(); hdr.mapping = THREE.EquirectangularReflectionMapping; scene.environment = hdr; scene.environmentIntensity = .6;
scene.add(new THREE.HemisphereLight('#c9d6ff', '#1a1020', .7));
const key = new THREE.DirectionalLight('#ffe3bd', 2.2); key.position.set(-3, 5, 7); scene.add(key);
const rim = new THREE.DirectionalLight('#7fa2ff', 1.2); rim.position.set(4, 3, -3); scene.add(rim);

// ———— photographic plates ————
const tl = new THREE.TextureLoader();
const ptex = async f => { const t = await tl.loadAsync(f); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; };
const TX = {}; for (const n of ['shop_open', 'shop_closed', 'shop_blur', 'cart', 'shop', 'factory']) TX[n] = await ptex(`./assets/${n}.jpg`);
function photoMat(map, mode = 0) {
  return new THREE.ShaderMaterial({
    uniforms: { map: { value: map }, mode: { value: mode }, edge: { value: 0 }, tint: { value: new THREE.Color(1, 1, 1) }, alpha: { value: 1 } },
    vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
    fragmentShader: `varying vec2 vUv; uniform sampler2D map; uniform int mode; uniform float edge, alpha; uniform vec3 tint;
      void main(){ vec4 c = texture2D(map, vUv); float a = 1.;
        if (mode == 1) { float d = vUv.y - edge; a = smoothstep(-.003, .003, d);
          if (d > 0. && d < .07) { float sl = step(.5, fract(vUv.y * 170.)); c.rgb *= .8 + .2 * sl; c.rgb += vec3(.6, .4, .12) * smoothstep(.014, 0., d) * .55; } }
        gl_FragColor = vec4(c.rgb * tint, a * alpha);
        #include <colorspace_fragment>
      }`, transparent: true });
}
const PW = 4.5, PH = 8;
const plate = (m, z = 0) => { const p = new THREE.Mesh(new THREE.PlaneGeometry(PW, PH), m); p.position.z = z; return p; };

// licence document, built once and reused
function makeLicence(w, h) {
  const g = grp(), px = 760;
  const t = K.ctex(Math.round(w * px), Math.round(h * px), (c, cw, ch) => {
    c.fillStyle = '#F4EEE2'; c.fillRect(0, 0, cw, ch);
    c.fillStyle = '#16245A'; c.fillRect(0, 0, cw, ch * .24);
    c.fillStyle = '#fff'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = `800 ${cw * .2}px Poppins`; c.fillText('FSSAI', cw / 2, ch * .125);
    c.fillStyle = '#16245A'; c.font = `700 ${cw * .09}px Poppins`; c.fillText('LICENCE', cw / 2, ch * .33);
    c.fillStyle = '#F5B800'; c.fillRect(cw * .3, ch * .385, cw * .4, 4);
    c.fillStyle = '#7C86A6'; c.font = `500 ${cw * .05}px Poppins`; c.fillText('14-digit licence number', cw / 2, ch * .45);
    c.fillStyle = '#16245A'; for (let i = 0; i < 14; i++) { c.beginPath(); c.arc(cw * (.2 + i * .046), ch * .51, cw * .012, 0, 7); c.fill(); }
    c.fillStyle = '#C9D0E6'; [.6, .66, .72].forEach((y, i) => c.fillRect(cw * .18, ch * y, cw * (i == 2 ? .4 : .64), ch * .014));
    c.strokeStyle = '#D9A441'; c.lineWidth = cw * .02; c.beginPath(); c.arc(cw / 2, ch * .86, cw * .09, 0, 7); c.stroke();
    c.lineWidth = cw * .008; c.beginPath(); c.arc(cw / 2, ch * .86, cw * .06, 0, 7); c.stroke();
  });
  const face = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshStandardMaterial({ map: t, roughness: .4 })); face.position.z = .03;
  const fr = box(w + .07, h + .07, .05, mat.brass, .01);
  const gl = K.ctex(256, 256, (c, a, b) => { const q = c.createLinearGradient(0, 0, a, 0); q.addColorStop(0, 'rgba(255,240,200,0)'); q.addColorStop(.5, 'rgba(255,240,200,.85)'); q.addColorStop(1, 'rgba(255,240,200,0)'); c.fillStyle = q; c.fillRect(0, 0, a, b); });
  const glint = new THREE.Mesh(new THREE.PlaneGeometry(w * .3, h), new THREE.MeshBasicMaterial({ map: gl, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false })); glint.position.z = .045; glint.visible = false;
  g.add(fr, face, glint); g.glint = glint; g.w = w; g.h = h; return g;
}

// ============ A: shutter ============
const gA = new THREE.Group(); scene.add(gA);
const openP = plate(photoMat(TX.shop_open)), closedM = photoMat(TX.shop_closed, 1), closedP = plate(closedM, .002);
gA.add(openP, closedP);
const licA = makeLicence(.4, .56); gA.add(licA);
const ringA = torus(.2, .008, K.glowMat(C.gold, 3)); ringA.position.set(1.82, -.24, .08); gA.add(ringA);
function sceneA(t) {
  closedM.uniforms.edge.value = lerp(.29, .63, E(t, 1.05, 1.4, eio));
  const m = E(t, 3.1, 1.3, eio), d = lerp(lerp(13.2, 12.3, E(t, 0, 3, eio)), 7.5, m), tx = lerp(0, 1.05, m), ty = lerp(0, -.25, m), sw = Math.sin(t * 1.1) * .1 * (1 - m);
  cam.position.set(tx + sw, ty + sw * .4, d); cam.lookAt(tx, ty, 0);
  const f = E(t, 2.35, .9, eio), p = eo(f);
  licA.visible = t > 2.3; licA.position.set(lerp(-.2, 1.82, p), lerp(.2, -.24, p) + Math.sin(f * PI) * .9, lerp(7.5, .06, p));
  const s = lerp(3.6, 1, p); licA.scale.set(s, s, s); licA.rotation.set((1 - p) * .35, (1 - p) * -.7, (1 - p) * .22);
  const gq = E(t, 3.35, .9, eio); licA.glint.visible = gq > 0 && gq < 1; licA.glint.position.x = lerp(-.17, .17, gq);
  const rg = E(t, 3.2, .7, eo); ringA.visible = rg > 0 && rg < 1; ringA.scale.setScalar(.3 + rg * 1.7); ringA.material.emissiveIntensity = 3 * (1 - rg);
  post.dof.aper = 0; post.dof.focus = d;
}

// ============ B: turnover tube ============
const gB = new THREE.Group(); scene.add(gB);
{ const bgT = K.ctex(512, 1024, (c, w, h) => { const r = c.createRadialGradient(w / 2, h * .5, 20, w / 2, h * .5, h * .62); r.addColorStop(0, '#1F2D6E'); r.addColorStop(.55, '#101A44'); r.addColorStop(1, '#070D26'); c.fillStyle = r; c.fillRect(0, 0, w, h); });
  const bg = new THREE.Mesh(new THREE.PlaneGeometry(24, 42), new THREE.MeshBasicMaterial({ map: bgT, toneMapped: false })); bg.position.z = -5; gB.add(bg); }
const TXp = -1.25, TBt = -3.0, TH = 4.6, RING = [.33, .70];
const tube = grp(); gB.add(tube);
tube.add(new THREE.Mesh(new THREE.CylinderGeometry(.34, .34, TH, 48, 1, true), new THREE.MeshPhysicalMaterial({ color: '#bcd0ff', transparent: true, opacity: .16, roughness: .05, side: THREE.DoubleSide, depthWrite: false, envMapIntensity: 1.6 })));
tube.children[0].position.set(TXp, TBt + TH / 2, 0);
tube.add(at(cyl(.42, .45, .14, mat.brass), TXp, TBt - .07, 0), at(torus(.35, .03, mat.brass), TXp, TBt + TH, 0));
tube.children[2].rotation.x = PI / 2;
const liquid = new THREE.Mesh(new THREE.CylinderGeometry(.29, .29, 1, 40), new THREE.MeshStandardMaterial({ color: '#F5B800', emissive: '#F5B800', emissiveIntensity: .55, roughness: .25, metalness: .6 }));
liquid.position.x = TXp; tube.add(liquid);
const ringM = RING.map(L => { const m = new THREE.MeshStandardMaterial({ color: '#D9A441', metalness: .9, roughness: .28, emissive: '#F5B800', emissiveIntensity: 0 }); const r = new THREE.Mesh(new THREE.TorusGeometry(.4, .028, 14, 56), m); r.rotation.x = PI / 2; r.position.set(TXp, TBt + TH * L, 0); tube.add(r); return m; });
const ringLab = [['₹1.5 cr', RING[0]], ['₹50 cr', RING[1]]].map(([s, L]) => { const l = label(.9, .28, [[s, 92, C.gold, 800]], { bg: 'rgba(8,13,38,.88)', r: 12 }); l.position.set(-.4, TBt + TH * L, .1); tube.add(l); return l; });
const COINS = Array.from({ length: 18 }, (_, k) => { const c = cyl(.17, .17, .05, K.glowMat('#F5B800', .9), 24); c.rotation.x = PI / 2; c.s = .45 + k * .2; gB.add(c); return c; });
const cardsB = [['cart', -2.45], ['shop', -.85], ['factory', .75]].map(([n, y]) => {
  const g = grp(), pm = photoMat(TX[n]); g.pm = pm;
  const glow = box(2.0, 1.53, .04, K.glowMat(C.gold, 1.4), .06); glow.position.z = -.045; g.glow = glow;
  g.add(glow, box(1.9, 1.43, .06, mat.navy, .06)); const ph = new THREE.Mesh(new THREE.PlaneGeometry(1.8, 1.35), pm); ph.position.z = .04; g.add(ph);
  g.base = new THREE.Vector3(.95, y, 0); gB.add(g); return g;
});
const PLATE_TXT = [['BASIC REGISTRATION', 'up to ₹1.5 crore'], ['STATE LICENCE', '₹1.5 cr to ₹50 cr'], ['CENTRAL LICENCE', 'above ₹50 crore']];
const plateB = grp(); plateB.position.set(.85, 1.95, .2); gB.add(plateB);
plateB.add(at(box(2.3, .82, .1, mat.brass, .04), 0, 0, -.02), at(box(2.22, .74, .12, mat.navy, .035), 0, 0, 0));
const plateLab = PLATE_TXT.map(([a, b]) => { const l = label(2.1, .66, [[a, 84, '#fff', 800], [b, 62, C.gold, 600]]); l.position.z = .07; l.visible = false; plateB.add(l); return l; });
const beam = box(1, .035, .035, K.glowMat(C.gold, 2.6), .01); gB.add(beam);
const Lfn = u => .28 * E(u, .4, 1.1, eio) + .24 * E(u, 1.5, .9, eio) + .40 * E(u, 2.45, 1.1, eio);
function sceneB(u) {
  const L = Lfn(u), sy = TBt + TH * L;
  liquid.scale.y = Math.max(.001, L * TH); liquid.position.y = TBt + L * TH / 2;
  RING.forEach((th, i) => { ringM[i].emissiveIntensity = lerp(0, 2.4, clamp((L - th + .01) / .03)) * (1 - .25 * clamp((L - th - .1) / .1)); });
  const p1 = clamp((L - (RING[0] - .03)) / .07), p2 = clamp((L - (RING[1] - .03)) / .07);
  plateB.rotation.x = (p1 + p2) * PI * 2;
  const st = p2 > .5 ? 2 : p1 > .5 ? 1 : 0; plateLab.forEach((l, i) => l.visible = i === st);
  const ap = E(u, 0, .6, back); plateB.position.y = 1.95 + (1 - ap) * 1.4; plateB.scale.setScalar(Math.max(.001, ap));
  tube.scale.setScalar(Math.max(.001, E(u, 0, .55, back)));
  tube.position.set(TXp * (1 - tube.scale.x), 0, 0);   // keep the tube anchored while it scales
  COINS.forEach(c => { const k = (u - c.s) / .42; c.visible = k > 0 && k < 1; c.position.set(TXp + Math.sin(c.s * 9) * .08, lerp(2.6, TBt + TH * Lfn(c.s + .42), ei(clamp(k))), 0); c.rotation.z = u * 9 + c.s; });
  cardsB.forEach((g, i) => {
    const arr = E(u, .1 + i * .15, .55, eo), act = i === st; g.act = lerp(g.act ?? 0, act ? 1 : 0, .35);
    const lift = act ? 1 : 0; g.position.set(g.base.x + (1 - arr) * 3 - lift * .12, g.base.y, lift * .55 + .0);
    g.rotation.y = -.28 + lift * .1; const s = 1 + lift * .07; g.scale.setScalar(s);
    g.pm.uniforms.tint.value.setScalar(act ? 1 : .32); g.glow.visible = act;
  });
  const a = cardsB[st], bx = a.position.x - 1.0, by = a.position.y;
  const dx = bx - (TXp + .34), dy = by - sy, len = Math.hypot(dx, dy); beam.visible = L > .02; beam.scale.x = len; beam.position.set(TXp + .34 + dx / 2, sy + dy / 2, .05); beam.rotation.z = Math.atan2(dy, dx);
  const m = E(u, 0, 5.4, eio); cam.position.set(Math.sin(u * .7) * .15, -.2, lerp(13.8, 12.9, m)); cam.lookAt(0, -.25, 0);
  post.dof.aper = 1.6 * 13.3; post.dof.focus = 13.3; post.dof.maxCoc = 7;
}

// ============ C: documents -> folder -> authority review -> licence ============
const gC = new THREE.Group(); scene.add(gC);
const bgM = photoMat(TX.shop_blur); bgM.uniforms.tint.value.setScalar(.5); { const bp = plate(bgM, -4); bp.scale.setScalar(1.7); gC.add(bp); }
const docCard = (title, lines) => {
  const g = grp(), px = 360, w = 1.25, h = 1.65;
  const t = K.ctex(w * px, h * px, (c, cw, ch) => { c.fillStyle = '#F4EEE2'; c.fillRect(0, 0, cw, ch); c.fillStyle = '#16245A'; c.fillRect(0, 0, cw, ch * .045); c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = `800 ${cw * .125}px Poppins`; c.fillText(title, cw / 2, ch * .2);
    c.fillStyle = '#C9D0E6'; [.36, .44, .52, .6].forEach((y, i) => c.fillRect(cw * .14, ch * y, cw * (i == 3 ? .4 : .72), ch * .028)); c.strokeStyle = '#D9A441'; c.lineWidth = 5; c.beginPath(); c.arc(cw * .74, ch * .83, cw * .09, 0, 7); c.stroke(); });
  g.add(box(w, h, .035, mat.cream, .03)); const f = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshStandardMaterial({ map: t, roughness: .5 })); f.position.z = .02; g.add(f);
  const chk = label(.36, .36, [['✓', 36, C.ink, 800]], { bg: C.gold, r: 180 }); chk.position.set(w / 2 - .12, h / 2 - .12, .06); chk.visible = false; g.add(chk); g.chk = chk; return g;
};
const docs = [docCard('Identity'), docCard('Premises'), docCard('Declaration')]; docs.forEach(d => gC.add(d));
const slotX = [-1.45, 0, 1.45], docT = [.15, .5, 1.05];
const gapT = K.ctex(256, 340, (c, w, h) => { c.strokeStyle = 'rgba(245,184,0,.9)'; c.lineWidth = 6; c.setLineDash([22, 16]); c.strokeRect(8, 8, w - 16, h - 16); c.setLineDash([]); c.fillStyle = 'rgba(245,184,0,.9)'; c.font = '800 120px Poppins'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('?', w / 2, h / 2); });
const gap = new THREE.Mesh(new THREE.PlaneGeometry(1.25, 1.65), new THREE.MeshBasicMaterial({ map: gapT, transparent: true, depthWrite: false })); gap.position.set(slotX[2], 1.0, -.1); gC.add(gap);
const folder = grp(box(1.9, 1.35, .12, mat.navy, .05), at(box(.8, .2, .1, mat.gold, .05), -.5, .75, 0)); const fl = label(.75, .17, [['APPLICATION', 24, C.ink, 800]]); fl.position.set(-.5, .75, .06); folder.add(fl); gC.add(folder);
const gate = grp(); gC.add(gate); gate.position.set(0, 0, 0);
{ const R = 1.3, CY = -1.7;
  [-R, R].forEach(x => { gate.add(at(box(.26, 1.7, .5, mat.navy, .05), x, CY - .85, 0), at(box(.06, 1.7, .06, mat.brass, .02), x + (x < 0 ? .16 : -.16), CY - .85, .26)); });
  const ar = torus(R, .13, mat.navy, PI); ar.position.set(0, CY, 0); ar.scale.z = 2.2; gate.add(ar);
  const ar2 = torus(R - .13, .035, mat.brass, PI); ar2.position.set(0, CY, .28); gate.add(ar2);
  gate.add(at(box(3.0, .1, 1.1, mat.brass, .03), 0, -3.42, .05));
  const pl = grp(at(box(3.1, .62, .22, mat.navy, .05), 0, 0, 0), at(box(3.22, .06, .26, mat.brass, .02), 0, .34, 0), at(box(3.22, .06, .26, mat.brass, .02), 0, -.34, 0));
  const gl2 = label(3.0, .5, [['AUTHORITY REVIEW', 76, C.gold, 800]]); gl2.position.set(0, 0, .12); pl.add(gl2); pl.position.set(0, .35, 0); gate.add(pl); }
const scan = new THREE.Mesh(new THREE.PlaneGeometry(.1, 2.6), new THREE.MeshBasicMaterial({ color: '#FFD76A', transparent: true, opacity: .95, blending: THREE.AdditiveBlending, depthWrite: false })); scan.position.set(0, -1.9, .1); gC.add(scan);
const flash = new THREE.Mesh(new THREE.PlaneGeometry(3.0, 3.0), new THREE.MeshBasicMaterial({ map: K.ctex(256, 256, (c, w, h) => { const q = c.createRadialGradient(w / 2, h / 2, 2, w / 2, h / 2, w / 2); q.addColorStop(0, 'rgba(255,236,170,1)'); q.addColorStop(.4, 'rgba(255,214,110,.45)'); q.addColorStop(1, 'rgba(255,200,80,0)'); c.fillStyle = q; c.fillRect(0, 0, w, h); }), transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false })); flash.position.set(0, -1.9, -.2); gC.add(flash);
const licC = makeLicence(1.3, 1.8); gC.add(licC);
function sceneC(u) {
  docs.forEach((d, i) => {
    const k = E(u, docT[i], .55, eo), toF = E(u, 1.55, .45, eio) * 1;
    const fx = lerp(slotX[i], 0, toF), fy = lerp(1.0, .2, toF), fz = toF * .05;
    d.position.set(fx, lerp(6.5, fy, k), fz + (i === 2 ? .05 : 0)); d.rotation.set(0, (1 - k) * -.8 + (1 - toF) * (i - 1) * -.06, (1 - k) * (i - 1) * .6);
    d.visible = u > docT[i] - .01 && u < 1.95; d.scale.setScalar(lerp(1, .74, toF)); d.chk.visible = u > 1.3 && u < 1.6;
  });
  gap.visible = u < docT[2] + .15; gap.material.opacity = .55 + .45 * Math.sin(u * 8);
  const fi = E(u, 1.5, .45, back), mv = E(u, 2.0, .6, eio), thr = E(u, 2.55, .35, ei);
  folder.visible = u > 1.45 && u < 2.9; folder.position.set(0, lerp(.2, -1.9, mv), lerp(0, -1.7, thr)); folder.scale.setScalar(Math.max(.001, fi) * lerp(1, .6, mv) * lerp(1, .35, thr));
  const gp = E(u, 0, .6, eo); gate.position.y = (1 - gp) * -4;
  const sc = E(u, 2.35, .55, eio); scan.visible = sc > 0 && sc < 1; scan.position.x = lerp(-1.2, 1.2, sc);
  const fl = clamp(1 - Math.abs(u - 2.9) / .26); flash.material.opacity = fl * .9; flash.scale.setScalar(.35 + fl * .55);
  const lp = E(u, 2.9, 1.0, eio), q = eo(lp);
  licC.visible = u > 2.88; licC.position.set(0, lerp(-1.9, .1, q), lerp(-1.7, 2.2, q)); const s = lerp(.3, .96, q); licC.scale.set(s, s, s); licC.rotation.set(0, (1 - q) * PI * 1.2 + Math.sin(u * 1.2) * .08 * q, 0);
  const gq = E(u, 3.8, .8, eio); licC.glint.visible = gq > 0 && gq < 1; licC.glint.position.x = lerp(-.5, .5, gq);
  const m = E(u, 0, 4.6, eio); cam.position.set(Math.sin(u * .6) * .18, .15, lerp(13.8, 12.6, m)); cam.lookAt(0, -.3, 0);
  post.dof.aper = 0; post.dof.focus = 13;
}

// ———— overlay ————
const F = (w, s) => X.font = `${w} ${s}px Poppins`;
function txt(s, x, y, size, col, weight = 800, align = 'center', alpha = 1, sp = 0) {
  X.save(); X.globalAlpha = alpha; F(weight, size); X.textAlign = align; X.textBaseline = 'alphabetic'; if (sp) X.letterSpacing = sp + 'px';
  X.fillStyle = 'rgba(0,0,0,.45)'; X.fillText(s, x + 3, y + 4); X.fillStyle = col; X.fillText(s, x, y); X.restore();
}
function topScrim(a = .75, h = 560) { const g = X.createLinearGradient(0, 0, 0, h); g.addColorStop(0, `rgba(4,8,28,${a})`); g.addColorStop(1, 'rgba(4,8,28,0)'); X.fillStyle = g; X.fillRect(0, 0, W, h); }
function head(kick, l1, l2, a, y = 120) { txt(kick, W / 2, y, 34, C.gold, 700, 'center', a, 5); txt(l1, W / 2, y + 90, 80, '#fff', 800, 'center', a); if (l2) txt(l2, W / 2, y + 180, 80, C.gold, 800, 'center', a); }
function overlayA(t) {
  topScrim();
  const a1 = E(t, .05, .3, eo) * (1 - E(t, 1.75, .3, eo)), a2 = E(t, 2.0, .4, eo) * (1 - E(t, 3.15, .3, eo));
  if (a1 > 0) { head('BINA SAHI LICENCE', 'Business par', null, a1); const p = back(clamp((t - .35) / .35)), q = 1 - E(t, 1.25, .4, ei);
    if (p > 0) { X.save(); X.translate(W / 2, 395 - E(t, 1.2, .5, ei) * 90); X.rotate(-.045); X.scale(p, p); X.globalAlpha = a1 * q; F(800, 172); X.textAlign = 'center'; X.fillStyle = 'rgba(0,0,0,.5)'; X.fillText('LEGAL RISK', 5, 6); X.fillStyle = '#E8473A'; X.fillText('LEGAL RISK', 0, 0); X.restore(); } }
  if (a2 > 0) head('APNE FOOD BUSINESS KE LIYE', 'Shutter uthaiye,', 'sahi licence ke saath', a2);
  const a3 = E(t, 3.5, .5, eo); if (a3 > 0) txt('FSSAI licence', W / 2, 1540, 60, '#fff', 800, 'center', a3);
}
function overlayB(u) {
  topScrim(.6, 480); head('TURNOVER KE HISAAB SE', 'Teen pathways', null, E(u, .05, .4, eo), 110);
  const a = E(u, 3.5, .5, eo); if (a > 0) { const y = 1560 + (1 - a) * 40; X.save(); X.globalAlpha = a; X.fillStyle = 'rgba(8,13,38,.92)'; X.beginPath(); X.roundRect(90, y - 60, 900, 190, 28); X.fill(); X.strokeStyle = C.gold; X.lineWidth = 3; X.stroke(); X.restore();
    txt('Importers aur e-commerce:', W / 2, y + 8, 40, '#fff', 800, 'center', a); txt('Central licence, kisi bhi turnover par', W / 2, y + 58, 38, C.gold, 700, 'center', a); txt('Kind of business ke hisaab se criteria badal sakte hain', W / 2, y + 104, 28, C.mute, 500, 'center', a); }
}
function overlayC(u) {
  topScrim(.7, 520); head('PROCESS HANDLE KARTA HAI', 'Documents se', 'licence tak', E(u, .05, .4, eo), 110);
  const a = E(u, 3.3, .5, eo); if (a > 0) txt('Approval authority ke review par', W / 2, 1600, 40, '#fff', 700, 'center', a);
}
function wipe(t, t0) {   // brand transition: shutter bands sweep across and release
  const n = 10, bh = H / n; X.save(); X.fillStyle = '#12214F';
  for (let i = 0; i < n; i++) { const c = E(t, t0 + i * .018, .2, eio), r = E(t, t0 + .26 + i * .018, .2, eio); if (c <= 0) continue; const x0 = r * W, x1 = c * W; if (x1 > x0) { X.fillRect(x0, i * bh, x1 - x0 + 1, bh + 1); X.fillStyle = C.gold; X.fillRect(x0, i * bh + bh - 5, x1 - x0, 5); X.fillStyle = '#12214F'; } }
  X.restore();
}
function frame(t) {
  t = clamp(t, 0, DUR - .001);
  const sc = t < TA ? 0 : t < TB_ ? 1 : 2; gA.visible = sc === 0; gB.visible = sc === 1; gC.visible = sc === 2;
  if (sc === 0) sceneA(t); else if (sc === 1) sceneB(t - TA); else sceneC(t - TB_);
  post.composer.render(); X.clearRect(0, 0, W, H);
  if (sc === 0) overlayA(t); else if (sc === 1) overlayB(t - TA); else overlayC(t - TB_);
  wipe(t, TA - .27); wipe(t, TB_ - .27);
  txt('MOTION PREVIEW · ' + 'ABC'[sc], 48, 1880, 22, 'rgba(255,255,255,.5)', 600, 'left');
}
window.DUR = DUR; window.render = t => frame(t); window.TEXTS = () => []; window.EV = [];
window.render(0); window.READY = true;
