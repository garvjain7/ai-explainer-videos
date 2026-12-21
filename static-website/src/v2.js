// V2 scenes: real 3D hero room, HDRI-lit devices, phone macro, layout build, domain macro, letterpress + ink-roller close.
import { W, H, clamp, seg, lerp, E, eo, ez, eio, ei, hash, F, txt, tw, rr, cover, pill, mix } from './kit.js';
import * as S from './sites.js';
import { THREE, render3D, renderRT, page, blob, backdrop, hdr, lights } from './stage.js';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';

const V3 = (x, y, z) => new THREE.Vector3(x, y, z);
const lv = (a, b, p) => a.clone().lerp(b, p);
const camera = (fov = 30) => new THREE.PerspectiveCamera(fov, W / H, .02, 80);
const look = (cam, p, tg, roll = 0) => { cam.position.copy(p); cam.up.set(Math.sin(roll), Math.cos(roll), 0); cam.lookAt(tg); };
const FILL = .96 / Math.tan(15 * Math.PI / 180);
let IM; const SC = {};

// ———— procedural board-formed concrete (Ando-like: panels, tie holes, mottling) ————
function concreteTex(seed = 1, w = 1024, h = 1024, panels = [2, 3]) {
  const c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d');
  x.fillStyle = '#9C968C'; x.fillRect(0, 0, w, h);
  const d = x.getImageData(0, 0, w, h), p = d.data;
  for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
    const n = (Math.sin(i * .013 + seed) + Math.sin(j * .017 + seed * 2) + Math.sin((i + j) * .006)) * 4 + (hash(i * 7.1 + j * 13.3 + seed) - .5) * 22;
    const k = (j * w + i) * 4; p[k] += n; p[k + 1] += n; p[k + 2] += n * .95; }
  x.putImageData(d, 0, 0);
  const [nx, ny] = panels, pw = w / nx, ph = h / ny;
  x.strokeStyle = 'rgba(60,56,50,.45)'; x.lineWidth = 2;
  for (let i = 1; i < nx; i++) { x.beginPath(); x.moveTo(i * pw, 0); x.lineTo(i * pw, h); x.stroke(); }
  for (let j = 1; j < ny; j++) { x.beginPath(); x.moveTo(0, j * ph); x.lineTo(w, j * ph); x.stroke(); }
  for (let i = 0; i < nx; i++) for (let j = 0; j < ny; j++) for (const [a, b] of [[.2, .25], [.8, .25], [.2, .75], [.8, .75]]) {
    const cx = (i + a) * pw, cy = (j + b) * ph; const g = x.createRadialGradient(cx, cy, 1, cx, cy, 11); g.addColorStop(0, 'rgba(40,36,32,.85)'); g.addColorStop(.6, 'rgba(60,56,50,.4)'); g.addColorStop(1, 'rgba(60,56,50,0)'); x.fillStyle = g; x.fillRect(cx - 12, cy - 12, 24, 24); }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; t.wrapS = t.wrapT = THREE.RepeatWrapping; return t;
}
function gradTex(stops, w = 8, h = 256) { const c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d'); const g = x.createLinearGradient(0, 0, 0, h); stops.forEach(([o, col]) => g.addColorStop(o, col)); x.fillStyle = g; x.fillRect(0, 0, w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; }
function dotTex() { const c = document.createElement('canvas'); c.width = c.height = 64; const x = c.getContext('2d'); const g = x.createRadialGradient(32, 32, 0, 32, 32, 32); g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(.4, 'rgba(255,255,255,.35)'); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.fillRect(0, 0, 64, 64); return new THREE.CanvasTexture(c); }

// ———— devices with real materials (titanium, glass, HDRI reflections) ————
function glare() { // a soft reflection streak that slides over screen glass
  const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: gradTex([[0, 'rgba(255,255,255,0)'], [.45, 'rgba(255,255,255,.0)'], [.5, 'rgba(255,255,255,.16)'], [.62, 'rgba(255,255,255,.05)'], [1, 'rgba(255,255,255,0)']]), transparent: true, depthWrite: false, toneMapped: false, blending: THREE.AdditiveBlending }));
  return m;
}
export function phone2(scr, col = 0x3b3d42) {
  const g = new THREE.Group(), sw = scr.pw / 1000 * (scr.sc ?? 1), sh = scr.ph / 1000 * (scr.sc ?? 1);
  const bw = sw + .036, bh = sh + .036, r = .07;
  const ti = new THREE.MeshPhysicalMaterial({ color: col, metalness: 1, roughness: .28, envMap: hdr(), envMapIntensity: 1.2 });
  const back = new THREE.MeshPhysicalMaterial({ color: 0x1d1f24, metalness: .2, roughness: .45, envMap: hdr(), envMapIntensity: .8, clearcoat: 1, clearcoatRoughness: .3 });
  const frame = new THREE.Mesh(new RoundedBoxGeometry(bw, bh, .03, 8, r), ti); frame.position.z = -.015; frame.castShadow = true; g.add(frame);
  const bk = new THREE.Mesh(new RoundedBoxGeometry(bw - .006, bh - .006, .002, 6, r * .95), back); bk.position.z = -.0305; g.add(bk);
  const glassM = new THREE.MeshPhysicalMaterial({ color: 0x030304, roughness: .05, metalness: 0, envMap: hdr(), envMapIntensity: 1.0, clearcoat: 1, clearcoatRoughness: .02 });
  const glass = new THREE.Mesh(new RoundedBoxGeometry(bw - .008, bh - .008, .002, 6, r * .92), glassM); glass.position.z = .0005; g.add(glass);
  scr.mesh.position.z = .0018; scr.mesh.scale.set(scr.sc ?? 1, scr.sc ?? 1, 1); g.add(scr.mesh);
  const isl = new THREE.Mesh(new RoundedBoxGeometry(sw * .3, .028, .001, 3, .013), new THREE.MeshBasicMaterial({ color: 0x000000 })); isl.position.set(0, sh / 2 - .03, .0024); g.add(isl);
  for (const [y, h2] of [[.18, .09], [.05, .06], [-.04, .06]]) { const b = new THREE.Mesh(new RoundedBoxGeometry(.006, h2, .012, 2, .003), ti); b.position.set(y > .1 ? bw / 2 + .002 : -bw / 2 - .002, y * bh / .9, -.015); g.add(b); }
  const gl = glare(); gl.scale.set(bw * 1.6, bh, 1); gl.position.z = .003; g.add(gl); g.userData.glare = gl;
  return g;
}
export function laptop2(scr) {
  const g = new THREE.Group(), sw = scr.pw / 1000, sh = scr.ph / 1000, bz = .03;
  const al = new THREE.MeshPhysicalMaterial({ color: 0x9a9da3, metalness: 1, roughness: .32, envMap: hdr(), envMapIntensity: 1.1 });
  const blk = new THREE.MeshPhysicalMaterial({ color: 0x050506, roughness: .08, envMap: hdr(), envMapIntensity: .9, clearcoat: 1 });
  const lid = new THREE.Group();
  const lw = sw + bz * 2, lh = sh + bz * 2.4;
  const shell = new THREE.Mesh(new RoundedBoxGeometry(lw, lh, .014, 6, .02), al); shell.position.set(0, lh / 2, -.008); shell.castShadow = true; lid.add(shell);
  const bezel = new THREE.Mesh(new RoundedBoxGeometry(lw - .004, lh - .004, .002, 6, .018), blk); bezel.position.set(0, lh / 2, .0005); lid.add(bezel);
  scr.mesh.position.set(0, bz * 1.5 + sh / 2, .0018); lid.add(scr.mesh);
  const gl = glare(); gl.scale.set(lw * 1.4, lh, 1); gl.position.set(0, lh / 2, .0025); lid.add(gl); g.userData.glare = gl;
  g.add(lid); g.userData.lid = lid;
  const base = new THREE.Mesh(new RoundedBoxGeometry(lw + .02, .016, sh * .74, 6, .008), al); base.position.set(0, -.008, sh * .37 + .004); base.castShadow = true; g.add(base);
  const kb = new THREE.Mesh(new THREE.PlaneGeometry(lw * .86, sh * .32), new THREE.MeshStandardMaterial({ color: 0x18191c, roughness: .6, metalness: .2 })); kb.rotation.x = -Math.PI / 2; kb.position.set(0, .0005, sh * .2); g.add(kb);
  const tp = new THREE.Mesh(new THREE.PlaneGeometry(sw * .34, sh * .2), new THREE.MeshPhysicalMaterial({ color: 0x8e9197, metalness: .9, roughness: .4, envMap: hdr() })); tp.rotation.x = -Math.PI / 2; tp.position.set(0, .0006, sh * .54); g.add(tp);
  return g;
}

export async function initV2(imgs) {
  IM = imgs;
  // ═══ hook room: board-formed concrete corner, sun through two slits (projected light cookie) ═══
  { const s = new THREE.Scene(); s.background = new THREE.Color('#0d0b09');
    const wallT = concreteTex(1, 1024, 1024, [2, 3]); wallT.repeat.set(2.4, 1.6);
    const mat = new THREE.MeshStandardMaterial({ map: wallT, roughness: .9, color: '#d6cfc3' });
    const floorT = concreteTex(5, 1024, 1024, [1, 1]); floorT.repeat.set(3, 3);
    const floorM = new THREE.MeshPhysicalMaterial({ map: floorT, roughness: .38, clearcoat: .35, clearcoatRoughness: .3, envMap: hdr(), envMapIntensity: .15, color: '#b9b0a2' });
    const add = (geo, m, p) => { const o = new THREE.Mesh(geo, m); o.position.set(...p); o.receiveShadow = true; o.castShadow = true; s.add(o); return o; };
    add(new THREE.BoxGeometry(14, .1, 14), floorM, [0, -.05, -2]);
    add(new THREE.BoxGeometry(8, 6, .3), mat, [0, 3, -3.15]);          // back wall
    add(new THREE.BoxGeometry(.3, 6, 8), mat, [-2.65, 3, 0]).castShadow = false; // left wall: the cookie stands in for its slits
    const ben = add(new THREE.BoxGeometry(1.8, .42, .5), new THREE.MeshStandardMaterial({ color: '#a59d90', roughness: .9 }), [.9, .21, -2.75]); // a low concrete bench for scale and shadow
    // sun: spotlight with a two-slit cookie, warm, crisp
    const ck = document.createElement('canvas'); ck.width = ck.height = 512; const x = ck.getContext('2d'); x.fillStyle = '#000'; x.fillRect(0, 0, 512, 512);
    x.filter = 'blur(2px)'; x.fillStyle = '#fff'; x.fillRect(205, 30, 16, 452); x.fillRect(300, 30, 7, 452); x.filter = 'none';
    const cookie = new THREE.CanvasTexture(ck); cookie.colorSpace = THREE.SRGBColorSpace;
    const sun = new THREE.SpotLight('#ffd6a2', 340, 30, .55, .05, 1.2); sun.position.set(-6, 6.5, 2.6); sun.target.position.set(.2, .7, -2.2); s.add(sun.target);
    sun.map = location.search.includes('nomap') ? null : cookie; sun.castShadow = !location.search.includes('nosh'); sun.shadow.mapSize.set(2048, 2048); sun.shadow.bias = -.0003; sun.shadow.camera.near = 2; sun.shadow.camera.far = 25; s.add(sun);
    s.add(new THREE.HemisphereLight('#9d8f7b', '#2b241c', .22));
    const bounce = new THREE.PointLight('#ffb878', 1.2, 5, 1.6); bounce.position.set(-.6, 1.6, -2.4); s.add(bounce);
    const slitZ = -2.6;
    const n = 900, pos = new Float32Array(n * 3); for (let i = 0; i < n; i++) { pos[i * 3] = -2 + hash(i) * 3.2; pos[i * 3 + 1] = hash(i * 3.1) * 4; pos[i * 3 + 2] = -2.6 + hash(i * 7.7) * 4.5; }
    const pg = new THREE.BufferGeometry(); pg.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    const dust = new THREE.Points(pg, new THREE.PointsMaterial({ size: .014, map: dotTex(), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, color: '#ffe2bb', opacity: .7, toneMapped: false })); s.add(dust);
    const rt = new THREE.WebGLRenderTarget(1080, 1920, { samples: 4, type: THREE.HalfFloatType }); rt.texture.colorSpace = THREE.SRGBColorSpace;
    SC.room = { s, cam: camera(34), dust, pos: pos.slice(), rt };
    // the page that turns out to hold the room as its hero
    const ps = new THREE.Scene(); ps.background = new THREE.Color('#D9D2C5');
    const hero = new THREE.Mesh(new THREE.PlaneGeometry(1.08, 1.92), new THREE.MeshBasicMaterial({ map: rt.texture, toneMapped: false })); hero.position.set(0, -.96, 0); ps.add(hero);
    const ui = page(1080, 3200, { alpha: true }); ui.mesh.position.set(0, -1.6, .001); ps.add(ui.mesh);
    const fl = new THREE.Mesh(new THREE.PlaneGeometry(40, 40), new THREE.MeshBasicMaterial({ color: '#D3CBBD', toneMapped: false })); fl.rotation.x = -Math.PI / 2; fl.position.y = -3.35; ps.add(fl);
    const sh = blob(2.4, .9, .35); sh.position.set(0, -3.34, .05); ps.add(sh);
    SC.pageS = { s: ps, ui, cam: camera() }; }

  // ═══ Ember & Rye on a real phone, warm dark set ═══
  { const s = new THREE.Scene(); s.background = new THREE.Color('#140605'); s.environment = hdr();
    const scr = page(1080, 2340); scr.sc = .62 * .52 / .62; // screen ≈ 0.56 × 1.22 units
    scr.mesh.geometry = new THREE.PlaneGeometry(1.08, 2.34); scr.sc = .52;
    const ph = phone2(scr, 0x4a3a30); s.add(ph);
    const fl = new THREE.Mesh(new THREE.PlaneGeometry(30, 30), new THREE.MeshPhysicalMaterial({ color: '#1d0b09', roughness: .25, metalness: 0, clearcoat: .6, envMap: hdr(), envMapIntensity: .15 })); fl.rotation.x = -Math.PI / 2; fl.position.y = -.64; fl.receiveShadow = true; s.add(fl);
    const k = new THREE.SpotLight('#ffb27a', 40, 12, .5, .8, 1.6); k.position.set(1.8, 2.6, 2.2); k.target = ph; k.castShadow = true; k.shadow.mapSize.set(1024, 1024); s.add(k);
    const rim = new THREE.DirectionalLight('#ff7a3a', 2.2); rim.position.set(-2, 1.2, -1.5); s.add(rim);
    s.add(new THREE.HemisphereLight('#6b3b2b', '#120504', .4));
    const bd = backdrop('#1a0806', '#3a120c', 40, 20); bd.position.set(0, 3, -6); s.add(bd);
    SC.emb = { s, scr, ph, cam: camera(28) }; }

  // ═══ domain: macro on a laptop's address bar ═══
  { const s = new THREE.Scene(); s.background = new THREE.Color('#0b0c0f'); s.environment = hdr();
    const scr = page(1600, 1000);
    const lap = laptop2(scr); lap.userData.lid.rotation.x = -.12; s.add(lap);
    const fl = new THREE.Mesh(new THREE.PlaneGeometry(30, 30), new THREE.MeshPhysicalMaterial({ color: '#111216', roughness: .35, clearcoat: .5, envMap: hdr(), envMapIntensity: .2 })); fl.rotation.x = -Math.PI / 2; fl.position.y = -.0165; fl.receiveShadow = true; s.add(fl);
    
    const k = new THREE.DirectionalLight('#ffffff', 1.2); k.position.set(2, 3, 2); k.castShadow = true; s.add(k);
    SC.dom = { s, scr, lap, cam: camera(26) }; }

  // ═══ SHILA layout build: macro glide over a page whose parts animate on their own ═══
  { const s = new THREE.Scene(); s.background = new THREE.Color('#1B1915');
    const pg = page(1600, 1000, { res: 1.2 }); s.add(pg.mesh);
    const bd = backdrop('#24211C', '#121110', 40, 30); bd.position.set(0, 0, -6); s.add(bd);
    SC.lay = { s, pg, cam: camera(30) }; }
}

// ═══════════ HOOK (−0.33 → 4.94) ═══════════
export function hook(c, v, drawUI, o = {}) {
  const R = SC.room, cam = R.cam;
  // dolly toward the light, low and slow, a slight drift
  const p = clamp((v + .33) / 5.3);
  const q = eio(p) * .8 + p * .2;
  look(cam, V3(lerp(1.5, .9, q), lerp(.32, 1.1, q), lerp(2.6, 1.0, q)), V3(lerp(-.5, -.35, q), lerp(.45, 1.25, q), -3), lerp(.035, 0, q));
  // dust drift
  const a = R.dust.geometry.attributes.position.array;
  for (let i = 0; i < a.length / 3; i++) { a[i * 3 + 1] = (R.pos[i * 3 + 1] + v * (.05 + hash(i) * .08)) % 4; a[i * 3] = R.pos[i * 3] + Math.sin(v * .5 + i) * .05; }
  R.dust.geometry.attributes.position.needsUpdate = true;
  const uiA = E(v, 2.4, .5, eo);
  if (v < 3.68) {
    c.drawImage(render3D(R.s, cam, { focus: 4.0, aper: 22, vig: .5, bloom: .22 }), 0, 0, W, H);
    if (uiA > 0 || o.ui) { const ov = overlay(drawUI); c.drawImage(ov, 0, 0); }
    const ka = o.noKicker ? 0 : E(v, -.25, .5, eo) * (1 - E(v, 2.2, .4));
    if (ka > 0) { c.save(); c.globalAlpha = ka; txt(c, 'ELBOW GREASE  ·  STATIC WEBSITE DESIGN', 540, 150, F('DM', 500, 24), 'rgba(255,246,232,.9)', 'center', 4); c.restore(); }
  } else {
    renderRT(R.s, cam, R.rt);
    const P = SC.pageS; P.ui.draw(drawUI);
    const q = E(v, 3.68, 1.4, eio), r = lerp(FILL, 8.6, q), yaw = lerp(0, -.42, q), pit = lerp(0, .16, q);
    const tg = V3(0, lerp(-.96, -1.75, q), 0);
    look(P.cam, V3(Math.sin(yaw) * r, tg.y + Math.sin(pit) * r, Math.cos(yaw) * r), tg);
    c.drawImage(render3D(P.s, P.cam, { focus: r, aper: lerp(0, 40, q), vig: .12 * q }), 0, 0, W, H);
  }
  const DQ = new URLSearchParams(location.search).get('dbg'); if (DQ) { const q = DQ.split(',').map(Number); look(cam, V3(q[0], q[1], q[2]), V3(q[3], q[4], q[5])); c.drawImage(render3D(R.s, cam, {}), 0, 0, W, H); return; }
  const fi = o.noFade ? 0 : 1 - E(v, -.33, .35, eo); if (fi > 0) { c.fillStyle = `rgba(0,0,0,${fi})`; c.fillRect(0, 0, W, H); }
}
let UIC; function overlay(fn) { if (!UIC) { UIC = document.createElement('canvas'); UIC.width = W; UIC.height = H; } const x = UIC.getContext('2d'); x.clearRect(0, 0, W, H); fn(x); return UIC; }

// ═══════════ IMMERSIVE LAYOUTS (19.28 → 20.50): independent UI animations ═══════════
export function layouts(c, v) {
  const L = SC.lay, t0 = 19.28;
  L.pg.draw(x => S.shilaBuild(x, v - t0));
  const p = E(v, t0, 1.3, eio);
  const pos = V3(lerp(-.9, .35, p), lerp(-.05, -.15, p), lerp(1.3, 3.3, p)), tg = V3(lerp(-.45, 0, p), lerp(.12, 0, p), 0);
  look(L.cam, pos, tg, lerp(.08, 0, p));
  c.drawImage(render3D(L.s, L.cam, { focus: pos.distanceTo(tg), aper: 40, vig: .4 }), 0, 0, W, H);
}

// ═══════════ EMBER on a phone (25.94 → 30.54) ═══════════
export function emberPhone(c, v) {
  const P = SC.emb, sc = lerp(0, 560, E(v, 26.3, 1.4, eio)) + lerp(0, 1240, E(v, 29.3, .7, eio));
  const tap1 = clamp(1 - Math.abs(v - 29.15) / .12), tap2 = clamp(1 - Math.abs(v - 29.95) / .12);
  P.scr.draw(x => { S.emberM(x, { scroll: sc, sweep: v > 27.5 && v < 28.6 ? seg(v, 27.55, 28.5) : -1, press: tap1, tab: E(v, 29.95, .4, eio) });
    // touch ripples (a phone is tapped, not clicked)
    const ripple = (tx, ty, t1) => { const q = seg(v, t1 - .1, t1 + .45); if (q <= 0 || q >= 1) return; x.save(); x.globalAlpha = 1 - q; x.strokeStyle = '#fff'; x.lineWidth = 4; x.beginPath(); x.arc(tx, ty, 30 + q * 80, 0, 7); x.stroke(); x.fillStyle = 'rgba(255,255,255,.35)'; x.beginPath(); x.arc(tx, ty, 34 * (1 - q * .5), 0, 7); x.fill(); x.restore(); };
    ripple(330, 1290, 29.15); ripple(290, 2400 - sc, 29.95); });
  // camera: start in macro on the glass, pull out to a 3/4 hero, settle
  const a = E(v, 25.94, 2.0, eio), b = E(v, 28.2, 2.2, eio);
  const ph = P.ph; ph.rotation.set(-.08, lerp(-.5, -.22, a) + lerp(0, .1, b), lerp(.06, 0, a)); ph.position.set(0, 0, 0);
  const gl = ph.userData.glare; gl.position.x = lerp(.9, -.9, seg(v, 25.94, 30.5)); gl.rotation.z = .35; gl.material.opacity = .25;
  let pos = lv(V3(.12, .3, 1.0), V3(.9, .18, 3.3), a); pos = lv(pos, V3(.35, .08, 3.9), b);
  const tg = lv(V3(.02, .2, 0), V3(.0, .02, 0), a);
  look(P.cam, pos, tg, lerp(-.08, 0, a));
  c.drawImage(render3D(P.s, P.cam, { focus: pos.distanceTo(V3(0, .1, 0)), aper: lerp(60, 22, a), vig: .45, bloom: .15 }), 0, 0, W, H);
}

// ═══════════ DOMAIN (34.86 → 37.74) ═══════════
function browserPage(x, v) {
  const w = 1600, h = 1000; x.fillStyle = '#F4F3EF'; x.fillRect(0, 0, w, h);
  x.fillStyle = '#E4E2DC'; x.fillRect(0, 0, w, 120);
  [['#FF5F57', 40], ['#FEBC2E', 72], ['#28C840', 104]].forEach(([c2, cx]) => { x.beginPath(); x.arc(cx, 60, 11, 0, 7); x.fillStyle = c2; x.fill(); });
  pill(x, 200, 26, 1200, 68, '#FFFFFF');
  x.save(); x.translate(240, 60); x.strokeStyle = '#1E1F24'; x.lineWidth = 3.5; rr(x, -11, -4, 22, 18, 4); x.stroke(); x.beginPath(); x.arc(0, -5, 7, Math.PI, 0); x.stroke(); x.restore();
  const url = 'yourbrand.in', n = Math.floor(clamp((v - 35.35) / 1.0) * url.length + .001), typed = url.slice(0, n), f = F('MA', 600, 40);
  txt(x, typed, 280, 74, f, '#1E1F24'); const tw0 = tw(x, typed, f);
  if (Math.floor(v * 2.4) % 2 === 0 || (v > 35.3 && v < 36.4)) { x.fillStyle = '#2E7BFF'; x.fillRect(284 + tw0, 38, 3.5, 46); }
  const ul = E(v, 36.44, .4, eo); if (ul > 0) { x.fillStyle = '#2E7BFF'; x.fillRect(280, 90, tw0 * ul, 4); }
  const st = E(v, 37.0, .3, ez); if (st > 0) { x.fillStyle = '#E2462C'; x.fillRect(272, 58, (tw0 + 16) * st, 5); }
  // the page below stays empty: an address alone isn't an impression
  x.fillStyle = 'rgba(30,31,36,.06)'; for (let i = 0; i < 4; i++) x.fillRect(200, 260 + i * 120, [900, 700, 1000, 500][i], 34);
}
export function domain(c, v) {
  const D = SC.dom; D.scr.draw(x => browserPage(x, v));
  const lid = D.lap.userData.lid; D.lap.updateMatrixWorld(true);
  // target: the address bar on the screen (page px 480,60 → lid local)
  const L = (x, y, z) => lid.localToWorld(V3(x, y, z));
  const bar = L(-.2, .985, .002);
  const a = E(v, 34.86, 2.2, eio), dive = E(v, 37.28, .46, ei);
  let pos = lv(L(.5, .2, 5.2), L(-.38, .93, 1.2), a); pos = lv(pos, L(-.4, .985, .05), dive);
  look(D.cam, pos, lv(L(0, .45, 0), L(-.4, .975, 0), a), lerp(.06, 0, a));
  D.lap.userData.glare.position.x = lerp(.5, -.4, seg(v, 34.86, 37.7));
  D.scr.mat.color.setScalar(.82); c.drawImage(render3D(D.s, D.cam, { focus: pos.distanceTo(L(-.4, .985, 0)), aper: lerp(26, 10, dive), vig: .45, bloom: .04 }), 0, 0, W, H);
  if (dive > .55) { c.fillStyle = `rgba(14,14,16,${seg(dive, .55, 1)})`; c.fillRect(0, 0, W, H); }
}

// ═══════════ LETTERPRESS + INK-ROLLER CLOSE ═══════════
let PC; function pc() { if (!PC) { PC = document.createElement('canvas'); PC.width = W; PC.height = 400; } return PC; }
function pressInk(c, s, x, y, font, depth, ink) {
  // ink in a debossed bite: a light lip below-right, a shadow inside top-left, solid ink
  const o = pc(), ox = o.getContext('2d');
  c.save(); c.font = font; c.textAlign = 'center';
  c.fillStyle = `rgba(255,255,255,${.7 * depth})`; c.fillText(s, x + 2.5 * depth, y + 3 * depth);
  c.fillStyle = ink; c.fillText(s, x, y); c.restore();
  ox.clearRect(0, 0, W, 400); ox.font = font; ox.textAlign = 'center'; ox.fillStyle = '#000'; ox.fillText(s, x, 300);
  ox.globalCompositeOperation = 'source-in'; ox.fillStyle = `rgba(0,0,0,${.45 * depth})`; ox.fillRect(0, 0, W, 400);
  ox.globalCompositeOperation = 'destination-out'; ox.fillText(s, x + 3 * depth, 300 + 4 * depth); ox.globalCompositeOperation = 'source-over';
  c.drawImage(o, 0, y - 300);
}
function paperBG(c, v) {
  c.fillStyle = '#F1ECE3'; c.fillRect(0, 0, W, H);
  const lx = lerp(-200, 400, seg(v, 39.1, 42)); const g = c.createLinearGradient(lx, 0, lx + 1400, H); g.addColorStop(0, 'rgba(255,250,240,.45)'); g.addColorStop(1, 'rgba(90,70,40,.14)'); c.fillStyle = g; c.fillRect(0, 0, W, H);
}
export function letterpress(c, v, T) {
  paperBG(c, v);
  const pr = E(v, T.impression, .16, ei), rel = E(v, T.impression + .16, .5, eo), d = pr > 0 ? lerp(pr * 1.5, 1, rel) : 0;
  const sc = 1 + (1 - pr) * .07 + seg(v, T.impression, 42.2) * .06;
  c.save(); c.translate(540, 880); c.scale(sc, sc); c.translate(-540, -880);
  if (pr > 0) { pressInk(c, 'First', 540, 820, F('IS', 400, 260), d, '#1D1A16'); pressInk(c, 'impression.', 540, 1050, F('ISi', 400, 236), d, '#A4471F'); }
  c.restore();
}
export function inkClose(c, v, T, endCard) {
  // a navy ink roller crosses the sheet: everything under it turns navy, the pressed words stay as a blind deboss
  const p = E(v, 40.0, .85, eio), ry = lerp(-140, H + 160, p);
  if (p >= 1) { endCard(c, v); return; }
  letterpress(c, v, T);
  c.save(); c.beginPath(); c.rect(0, 0, W, ry); c.clip();
  endCard(c, v);
  // blind-debossed words on the inked part, fading as the card resolves
  const a = 1 - E(v, 40.6, .6); if (a > 0) { c.globalAlpha = a; c.font = F('IS', 400, 260); c.textAlign = 'center'; c.fillStyle = 'rgba(0,0,0,.25)'; c.fillText('First', 537, 817); c.fillStyle = 'rgba(255,255,255,.06)'; c.fillText('First', 542, 823);
    c.font = F('ISi', 400, 236); c.fillStyle = 'rgba(0,0,0,.25)'; c.fillText('impression.', 537, 1047); c.fillStyle = 'rgba(255,255,255,.06)'; c.fillText('impression.', 542, 1053); c.globalAlpha = 1; }
  c.restore();
  // the roller: a navy cylinder with a specular line and a wet ink edge
  const g = c.createLinearGradient(0, ry - 70, 0, ry + 70);
  g.addColorStop(0, '#0B1538'); g.addColorStop(.35, '#22357A'); g.addColorStop(.5, '#5A6FB8'); g.addColorStop(.62, '#1A2A66'); g.addColorStop(1, '#070E28');
  c.save(); c.shadowColor = 'rgba(0,0,0,.45)'; c.shadowBlur = 40; c.shadowOffsetY = 26; c.fillStyle = g; c.fillRect(-20, ry - 70, W + 40, 140); c.restore();
  c.fillStyle = 'rgba(255,255,255,.35)'; c.fillRect(0, ry - 6, W, 3);
}

// ═══════════ the real thing: after the template falls away (8.75 → 9.92) ═══════════
export function realRoom(c, v) {
  const R = SC.room, cam = R.cam, p = E(v, 8.75, 1.2, eio);
  // low, close on the sun patch and the slit — material, light, depth
  look(cam, V3(lerp(1.9, 1.5, p), lerp(.22, .3, p), lerp(1.4, .6, p)), V3(lerp(-.7, -.5, p), lerp(.5, .8, p), -3), lerp(-.04, .0, p));
  const a = R.dust.geometry.attributes.position.array;
  for (let i = 0; i < a.length / 3; i++) { a[i * 3 + 1] = (R.pos[i * 3 + 1] + v * (.05 + hash(i) * .08)) % 4; }
  R.dust.geometry.attributes.position.needsUpdate = true;
  c.drawImage(render3D(R.s, cam, { focus: 2.4, aper: 45, vig: .55, bloom: .3 }), 0, 0, W, H);
  const fi = 1 - E(v, 8.75, .25, eo); if (fi > 0) { c.fillStyle = `rgba(0,0,0,${fi})`; c.fillRect(0, 0, W, H); }
  if (v > 9.62) { const q = E(v, 9.62, .3, ei), y = q * H; c.fillStyle = 'rgba(255,248,235,.95)'; c.fillRect(0, y - 3, W, 6); }
}
