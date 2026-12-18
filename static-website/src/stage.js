// three.js stage: one renderer + post (physical DOF, light bloom, vignette), drawn into the 2D frame as a layer.
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { makePost } from '/core/three/post.js';
export { THREE };

export const W = 1080, H = 1920;
let R, POST, PMREM, ENV;
export function initStage(ssaa = 1.5) {
  R = new THREE.WebGLRenderer({ antialias: false, preserveDrawingBuffer: true, alpha: false, powerPreference: 'high-performance' });
  R.setPixelRatio(ssaa); R.setSize(W, H, false);
  R.toneMapping = THREE.NoToneMapping; R.outputColorSpace = THREE.SRGBColorSpace;
  PMREM = new THREE.PMREMGenerator(R);
  ENV = PMREM.fromScene(new RoomEnvironment(), .04).texture;
  const s0 = new THREE.Scene(), c0 = new THREE.PerspectiveCamera(30, W / H, .05, 60);
  POST = makePost(R, s0, c0, W, H, { ssaa });
  POST.bloom.strength = .12; POST.bloom.threshold = .92; POST.vig.uniforms.amt.value = 0;
  return R;
}
export const env = () => ENV;
export const renderer = () => R;
// studio HDRI (Poly Haven, CC0) for real reflections; shadows on
import { RGBELoader } from 'three/addons/loaders/RGBELoader.js';
let HDR;
export async function loadHDR(url) {
  const t = await new RGBELoader().loadAsync(url); t.mapping = THREE.EquirectangularReflectionMapping;
  HDR = PMREM.fromEquirectangular(t).texture; R.shadowMap.enabled = true; R.shadowMap.type = THREE.PCFSoftShadowMap; return HDR;
}
export const hdr = () => HDR;
export function renderRT(scene, cam, rt) { R.setRenderTarget(rt); R.clear(); R.render(scene, cam); R.setRenderTarget(null); }

// render a scene with DOF; o: { focus, aper, maxCoc, vig, bloom }
export function render3D(scene, cam, o = {}) {
  const d = POST.composer.passes[0];
  d.scene = scene; d.camera = cam; d.focus = o.focus ?? 3; d.aper = o.aper ?? 0; d.maxCoc = o.maxCoc ?? 14;
  POST.vig.uniforms.amt.value = o.vig ?? .18; POST.bloom.strength = o.bloom ?? .1;
  POST.composer.render();
  return R.domElement;
}

// a page = canvas + texture + mesh (1 unit = 1000 px)
export function page(pw, ph, o = {}) {
  const cv = document.createElement('canvas'); const s = o.res ?? 1; cv.width = Math.round(pw * s); cv.height = Math.round(ph * s);
  const ctx = cv.getContext('2d');
  const tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 8; tex.generateMipmaps = true; tex.minFilter = THREE.LinearMipmapLinearFilter;
  const mat = o.lit ? new THREE.MeshStandardMaterial({ map: tex, roughness: .6, transparent: !!o.alpha }) : new THREE.MeshBasicMaterial({ map: tex, transparent: !!o.alpha, toneMapped: false });
  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(pw / 1000, ph / 1000), mat);
  const P = { cv, ctx, tex, mesh, mat, pw, ph, s,
    draw(fn) { ctx.setTransform(s, 0, 0, s, 0, 0); if (o.alpha) ctx.clearRect(0, 0, pw, ph); ctx.save(); fn(ctx); ctx.restore(); tex.needsUpdate = true; } };
  return P;
}
// soft contact shadow under/behind something (a plane with a radial texture)
let SHT;
export function blob(w, h, a = .45) {
  if (!SHT) { const c = document.createElement('canvas'); c.width = c.height = 256; const x = c.getContext('2d'); const g = x.createRadialGradient(128, 128, 0, 128, 128, 128);
    g.addColorStop(0, 'rgba(0,0,0,1)'); g.addColorStop(.5, 'rgba(0,0,0,.45)'); g.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = g; x.fillRect(0, 0, 256, 256); SHT = new THREE.CanvasTexture(c); }
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: SHT, transparent: true, opacity: a, depthWrite: false, toneMapped: false }));
  m.rotation.x = -Math.PI / 2; return m;
}
// a ground with a soft radial falloff (colour → edge colour)
export function ground(col, edge, size = 30) {
  const c = document.createElement('canvas'); c.width = c.height = 512; const x = c.getContext('2d'); const g = x.createRadialGradient(256, 256, 0, 256, 256, 256);
  g.addColorStop(0, col); g.addColorStop(1, edge); x.fillStyle = g; x.fillRect(0, 0, 512, 512);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
  const m = new THREE.Mesh(new THREE.PlaneGeometry(size, size), new THREE.MeshBasicMaterial({ map: t, toneMapped: false })); m.rotation.x = -Math.PI / 2; return m;
}
export function backdrop(col, edge, w = 40, h = 30) {
  const c = document.createElement('canvas'); c.width = 64; c.height = 512; const x = c.getContext('2d'); const g = x.createLinearGradient(0, 0, 0, 512);
  g.addColorStop(0, edge); g.addColorStop(1, col); x.fillStyle = g; x.fillRect(0, 0, 64, 512);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
  return new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: t, toneMapped: false }));
}

// devices: body + screen page in front. kind: 'phone' | 'tablet' | 'laptop'
export function device(kind, scr) {
  const g = new THREE.Group();
  const metal = new THREE.MeshPhysicalMaterial({ color: 0x2a2b2e, metalness: .85, roughness: .32, envMap: ENV, envMapIntensity: 1.1, clearcoat: .6, clearcoatRoughness: .2 });
  const black = new THREE.MeshPhysicalMaterial({ color: 0x050506, roughness: .15, metalness: 0, envMap: ENV, envMapIntensity: .9, clearcoat: 1 });
  const sw = scr.pw / 1000, sh = scr.ph / 1000;
  if (kind === 'laptop') {
    const lid = new THREE.Group(), bz = .045;
    const back = new THREE.Mesh(new RoundedBoxGeometry(sw + bz * 2, sh + bz * 2.6, .025, 4, .018), metal); back.position.set(0, (sh + bz * 2.6) / 2, -.014); lid.add(back);
    const bezel = new THREE.Mesh(new THREE.PlaneGeometry(sw + bz * 2, sh + bz * 2.6), black); bezel.position.set(0, (sh + bz * 2.6) / 2, .0005); lid.add(bezel);
    scr.mesh.position.set(0, bz * 1.6 + sh / 2, .001); lid.add(scr.mesh);
    g.add(lid); g.userData.lid = lid;
    const base = new THREE.Mesh(new RoundedBoxGeometry(sw + bz * 2.4, .022, sh * .78, 4, .01), metal); base.position.set(0, -.011, sh * .39); g.add(base);
    const deck = new THREE.Mesh(new THREE.PlaneGeometry(sw * .92, sh * .5), new THREE.MeshStandardMaterial({ color: 0x1c1d20, roughness: .7, metalness: .3 })); deck.rotation.x = -Math.PI / 2; deck.position.set(0, .0005, sh * .3); g.add(deck);
  } else {
    const bz = kind === 'phone' ? .018 : .03, r = kind === 'phone' ? .06 : .045, d = kind === 'phone' ? .024 : .016;
    const body = new THREE.Mesh(new RoundedBoxGeometry(sw + bz * 2, sh + bz * 2, d, 6, r), metal); body.position.z = -d / 2; g.add(body);
    const glass = new THREE.Mesh(new RoundedBoxGeometry(sw + bz * 1.6, sh + bz * 1.6, .002, 4, r * .85), black); glass.position.z = .0005; g.add(glass);
    scr.mesh.position.z = .0018; g.add(scr.mesh);
    if (kind === 'phone') { const isl = new THREE.Mesh(new RoundedBoxGeometry(.1, .03, .002, 3, .014), new THREE.MeshBasicMaterial({ color: 0x000000 })); isl.position.set(0, sh / 2 - .03, .0032); g.add(isl); }
  }
  return g;
}

// a thrown-and-glazed stoneware bottle (lathe), celadon with clearcoat
export function bottle() {
  const pts = []; const prof = [[0, 0], [.12, 0], [.16, .025], [.178, .11], [.174, .24], [.148, .33], [.09, .405], [.046, .45], [.034, .55], [.038, .66], [.05, .68], [.046, .695], [.0, .695]];
  for (const [x, y] of prof) pts.push(new THREE.Vector2(x, y));
  // smooth via Catmull-Rom
  const curve = new THREE.SplineCurve(pts); const sp = curve.getPoints(220);
  const geo = new THREE.LatheGeometry(sp, 160);
  // glaze pooling: vertex colours darker near the foot, lighter on the shoulder, with throwing rings
  const col = [], pos = geo.attributes.position; const a = new THREE.Color('#86A893'), b = new THREE.Color('#C5D6C9'), foot = new THREE.Color('#B89A7A');
  for (let i = 0; i < pos.count; i++) { const y = pos.getY(i), ang = Math.atan2(pos.getZ(i), pos.getX(i)); let cc = a.clone().lerp(b, Math.min(1, Math.max(0, (y - .1) / .35)) * .55 + Math.sin(y * 90 + ang * .5) * .012);
    if (y < .035) cc = foot.clone(); col.push(cc.r, cc.g, cc.b); }
  geo.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
  const mat = new THREE.MeshPhysicalMaterial({ vertexColors: true, roughness: .32, metalness: 0, clearcoat: 1, clearcoatRoughness: .12, envMap: ENV, envMapIntensity: 1, sheen: .3 });
  const m = new THREE.Mesh(geo, mat); return m;
}
export function lights(scene, o = {}) {
  scene.add(new THREE.HemisphereLight(o.sky ?? 0xffffff, o.gnd ?? 0x8a8070, o.hemi ?? .9));
  const k = new THREE.DirectionalLight(o.key ?? 0xfff4e6, o.keyI ?? 2.2); k.position.set(...(o.kp ?? [2, 3, 2.5])); scene.add(k);
  const r = new THREE.DirectionalLight(o.rim ?? 0xd8e6ff, o.rimI ?? 1.2); r.position.set(...(o.rp ?? [-3, 1.5, -2])); scene.add(r);
  return { k, r };
}
