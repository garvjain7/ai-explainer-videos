// The film: shots against the locked voice (all times here are VOICE seconds; film = voice + OFF).
import { W, H, clamp, seg, lerp, E, eo, ez, eio, ei, back, spring, hash, F, txt, tw, rr, cover, pill, mix } from './kit.js';
import * as S from './sites.js';
import { THREE, render3D, page, blob, backdrop, device, bottle, lights, env, loadHDR, hdr } from './stage.js';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import * as V2 from './v2.js';

export const OFF = .33;
export const DUR = 47.0;
const VEND = DUR - OFF;
let IM;
const V3 = (x, y, z) => new THREE.Vector3(x, y, z);
const camera = () => new THREE.PerspectiveCamera(30, W / H, .03, 80);
const look = (cam, p, tg, roll = 0) => { cam.position.copy(p); cam.up.set(Math.sin(roll), Math.cos(roll), 0); cam.lookAt(tg); };
const lv = (a, b, p) => a.clone().lerp(b, p);
const FILL = .96 / Math.tan(15 * Math.PI / 180);   // distance at which a 1.92-unit-tall plane fills the frame

// key voice times
const T = { lekin: 4.94, eg: 9.92, design: 10.94, websites: 12.12, distinct: 14.24, digital: 14.78, ident: 15.30, deti: 15.76,
  striking: 16.66, visuals: 17.12, refined: 17.90, immersive: 19.28, elegant: 20.50, smooth: 21.86, nav: 22.14,
  products: 23.28, services: 24.04, prof: 24.66, ekaise: 25.94, attractive: 27.60, explore: 28.86, easy: 29.66,
  desktop: 30.54, smartphone: 31.40, har: 32.30, seamless: 33.46, kyunki: 34.86, website: 35.42, online: 36.44, nahi: 37.02,
  woh: 37.74, first: 38.84, impression: 39.16, make: 40.14, count: 40.92, with: 41.46 };

// ———————————————————— 3D sets ————————————————————
const SC = {};
export async function init(imgs) {
  IM = imgs;
  await loadHDR('/@film/assets/hdri/photo_studio_loft_hall_2k.hdr'); await V2.initV2(imgs);
  // S1: SHILA mobile page in a limestone void
  { const s = new THREE.Scene(); s.background = new THREE.Color('#D9D2C5');
    const pg = page(1080, 3200); pg.mesh.position.set(0, -1.6, 0); s.add(pg.mesh);
    const fl = new THREE.Mesh(new THREE.PlaneGeometry(40, 40), new THREE.MeshBasicMaterial({ color: '#D3CBBD', toneMapped: false })); fl.rotation.x = -Math.PI / 2; fl.position.y = -3.35; s.add(fl);
    const sh = blob(2.4, .9, .35); sh.position.set(0, -3.34, .05); s.add(sh);
    const bd = backdrop('#D3CBBD', '#E9E3D8', 60, 30); bd.position.set(0, 8, -12); s.add(bd);
    SC.s1 = { s, pg, cam: camera() }; }
  // S2: template on a dark glossy floor
  { const s = new THREE.Scene(); s.background = new THREE.Color('#0D0E11');
    const pg = page(1600, 1000); pg.mat.color = new THREE.Color('#B7BEC8'); pg.mesh.position.set(0, .5, 0); s.add(pg.mesh);
    const rf = new THREE.Mesh(pg.mesh.geometry, pg.mat); rf.scale.y = -1; rf.position.set(0, -.5, 0); s.add(rf);
    const fl = new THREE.Mesh(new THREE.PlaneGeometry(30, 30), new THREE.MeshBasicMaterial({ color: '#0D0E11', transparent: true, opacity: .8, toneMapped: false, depthWrite: false })); fl.rotation.x = -Math.PI / 2; fl.position.y = .0005; s.add(fl);
    const glow = blob(3.2, 1.2, .0); s.add(glow);
    const bd = backdrop('#15171C', '#08090B', 40, 20); bd.position.set(0, 4, -8); s.add(bd);
    SC.s2 = { s, pg, cam: camera() }; }
  // S3: gallery of four sites on a bone floor
  { const s = new THREE.Scene(); s.background = new THREE.Color('#E6E0D5');
    const fy = -.62;
    const fl = new THREE.Mesh(new THREE.PlaneGeometry(60, 60), new THREE.MeshBasicMaterial({ color: '#E2DBCF', toneMapped: false })); fl.rotation.x = -Math.PI / 2; fl.position.y = fy; s.add(fl);
    const bd = backdrop('#E2DBCF', '#EFEBE3', 80, 30); bd.position.set(0, 10, -20); s.add(bd);
    const em = page(1080, 1344); em.mesh.position.set(0, .12, 0); s.add(em.mesh);
    const shE = blob(1.6, .55, .3); shE.position.set(0, fy + .001, .05); s.add(shE);
    const items = [['shila', .7, -2.4, -.22], ['kohra', -.65, -4.8, .22], ['ostra', .7, -7.2, -.22]].map(([k, x, z, ry]) => {
      const p = page(1600, 1000, { res: .8 }); p.mesh.position.set(x, fy + .58, z); p.mesh.rotation.y = ry; s.add(p.mesh);
      const b = blob(2.2, .6, .28); b.position.set(x, fy + .001, z + .1); b.rotation.z = -ry; s.add(b); return [k, p]; });
    SC.s3 = { s, em, items: Object.fromEntries(items), cam: camera(), drawn: false }; }
  // S4b: macro type
  { const s = new THREE.Scene(); s.background = new THREE.Color('#1A0807');
    const pg = page(2400, 1200, { res: 1 }); s.add(pg.mesh);
    SC.type = { s, pg, cam: camera() }; }
  // S4c: SHILA exploded layers
  { const s = new THREE.Scene(); s.background = new THREE.Color('#1B1915');
    const g = new THREE.Group(); s.add(g);
    const L = ['bg', 'img', 'type', 'nav', 'ui'].map((k, i) => { const p = page(1600, 1000, { alpha: i > 0, res: 1 }); p.mesh.renderOrder = i; g.add(p.mesh); return [k, p]; });
    const bd = backdrop('#24211C', '#121110', 40, 30); bd.position.set(0, 0, -8); s.add(bd);
    SC.exp = { s, g, L: Object.fromEntries(L), cam: camera(), drawn: false }; }
  // S4d: OSTRA portrait page + real 3D bottle
  { const s = new THREE.Scene(); s.background = new THREE.Color('#E9E5DC');
    const pg = page(1080, 1920); s.add(pg.mesh);
    const b = bottle(); b.scale.setScalar(1.0); b.position.set(0, -.7, .2); s.add(b);
    const sh = new THREE.Mesh(new THREE.CircleGeometry(.36, 48), new THREE.MeshBasicMaterial({ color: '#000', transparent: true, opacity: .16, toneMapped: false, depthWrite: false }));
    sh.position.set(.07, -.36, .0015); sh.scale.y = .9; s.add(sh);
    const Lt = lights(s, { hemi: .45, gnd: 0x6a6258, keyI: 1.35, kp: [1.8, 2.2, 2.4], rimI: 1.1, rp: [-2.5, 1.5, -1] });
    SC.ost = { s, pg, b, sh, cam: camera() }; }
  // S6: responsive devices on a mist ground
  { const s = new THREE.Scene(); s.background = new THREE.Color('#D5DDD7');
    const fy = 0;
    const fl = new THREE.Mesh(new THREE.PlaneGeometry(60, 60), new THREE.MeshBasicMaterial({ color: '#CDD6CF', toneMapped: false })); fl.rotation.x = -Math.PI / 2; s.add(fl);
    const bd = backdrop('#CDD6CF', '#E4EAE5', 80, 30); bd.position.set(0, 10, -20); s.add(bd);
    lights(s, { hemi: 1.1, keyI: 2.2, kp: [2, 4, 3], rimI: 1.2 });
    const lapScr = page(1600, 1000, { res: .9 });
    const lap = device('laptop', lapScr); lap.scale.setScalar(1); lap.position.set(-.55, 0, -1.4); lap.rotation.y = .32; lap.userData.lid.rotation.x = -.18; s.add(lap);
    const lb = blob(2.6, 1.6, .35); lb.position.set(-.55, .001, -1.0); s.add(lb);
    // the reflowing screen (crop of a 1600×1300 canvas), and the phone body that forms around it
    const rf = page(1600, 1300, { res: .9 }); rf.mesh.geometry = new THREE.PlaneGeometry(1, 1); s.add(rf.mesh);
    const ph = new THREE.Group(); const metal = new THREE.MeshPhysicalMaterial({ color: 0x2a2b2e, metalness: .85, roughness: .32, envMap: env(), envMapIntensity: 1.1, clearcoat: .6, transparent: true, opacity: 0 });
    const glassM = new THREE.MeshPhysicalMaterial({ color: 0x050506, roughness: .15, envMap: env(), envMapIntensity: .9, clearcoat: 1, transparent: true, opacity: 0 });
    const body = new THREE.Mesh(new RoundedBoxGeometry(.64, 1.34, .024, 6, .07), metal); body.position.z = -.0125; ph.add(body);
    const gl = new THREE.Mesh(new RoundedBoxGeometry(.632, 1.332, .002, 4, .065), glassM); gl.position.z = -.0005; ph.add(gl);
    s.add(ph);
    const pb = blob(1.0, .5, 0); s.add(pb);
    const tabScr = page(1100, 1150, { res: .9 });
    const tab = device('tablet', tabScr); tab.position.set(1.05, .62, -.7); tab.rotation.set(-.05, -.42, 0); s.add(tab);
    const tb = blob(1.6, .7, .25); tb.position.set(1.05, .001, -.55); s.add(tb);
    SC.dev = { s, lap, lapScr, rf, ph, metal, glassM, pb, tab, tabScr, cam: camera() }; }
  for (const k of ['dev', 'ost']) if (SC[k]) { SC[k].s.environment = hdr(); SC[k].s.environmentIntensity = .9; }
  // devices: anodised aluminium + gloss glass lit by the studio HDRI
  SC.dev.s.traverse(o => { const m = o.material; if (!m || !m.isMeshPhysicalMaterial) return; m.envMap = hdr();
    if (m.metalness > .5) { m.color.set(m === SC.dev.metal ? 0x6f7177 : 0xa9acb2); m.roughness = .26; m.envMapIntensity = 1.25; m.clearcoat = .3; }
    else { m.envMapIntensity = 1.1; m.roughness = .06; } m.needsUpdate = true; });
}

// ———————————————————— helpers ————————————————————
function paper(c, col = '#EFEBE3', seed = 1) {
  c.fillStyle = col; c.fillRect(0, 0, W, H);
  const g = c.createRadialGradient(W * .3, H * .25, 100, W * .5, H * .5, H * .9); g.addColorStop(0, 'rgba(255,255,255,.35)'); g.addColorStop(1, 'rgba(120,100,70,.10)'); c.fillStyle = g; c.fillRect(0, 0, W, H);
}
let GRAIN; function grainTex(c) {
  if (!GRAIN) { GRAIN = document.createElement('canvas'); GRAIN.width = GRAIN.height = 256; const x = GRAIN.getContext('2d'), d = x.createImageData(256, 256);
    for (let i = 0; i < d.data.length; i += 4) { const v = hash(i * .37) * 255; d.data[i] = d.data[i + 1] = d.data[i + 2] = v; d.data[i + 3] = 18; } x.putImageData(d, 0, 0); }
  c.save(); c.fillStyle = c.createPattern(GRAIN, 'repeat'); c.globalCompositeOperation = 'multiply'; c.fillRect(0, 0, W, H); c.restore();
}
function project(v3, cam) { const p = v3.clone().project(cam); return [(p.x + 1) / 2 * W, (1 - p.y) / 2 * H]; }
// draw a whole page canvas into the frame (a 2D "camera": scale s about page point (px,py) placed at screen (sx,sy))
function blitPage(c, fn, pw, ph, sx, sy, s, px, py) { c.save(); c.translate(sx, sy); c.scale(s, s); c.translate(-px, -py); c.beginPath(); c.rect(0, 0, pw, ph); c.clip(); fn(c); c.restore(); }
const PCV = {}; function pc(k, w, h) { let o = PCV[k]; if (!o) { o = PCV[k] = document.createElement('canvas'); o.width = w; o.height = h; } return o; }

// ═══════════ S1 · the door is a website (−0.33 → 4.94) ═══════════
function s1(c, v) {
  const cur = v > 2.38 ? { x: lerp(1060, 948, E(v, 2.38, 1.1, eo)), y: lerp(1900, 1426, E(v, 2.38, 1.1, eo)), a: 1 } : null;
  const press = clamp(1 - Math.abs(v - 3.6) / .12);
  const st = { z: 1.04 + .1 * E(v, -.33, 4.0, eio), nav: E(v, 2.45, .5, eo), head: E(v, 2.75, .9, eo), sub: E(v, 3.25, .5, eo) };
  const drawPage = (x) => { S.shilaM(x, st); if (cur && v < 4.3) S.cursor(x, cur.x, cur.y, 1.5, press); };
  if (v < 3.68) {
    drawPage(c);
    // dust motes drifting in the light shaft
    c.save(); c.globalCompositeOperation = 'screen';
    for (let i = 0; i < 70; i++) { const r = hash(i + 1), r2 = hash(i * 7 + 3), sp = .3 + hash(i * 3) * .6;
      const x = 120 + r * 420 + Math.sin(v * .7 + i) * 30, y = ((r2 * 1700 + v * 40 * sp) % 1700) + 150, a = .15 + .35 * Math.abs(Math.sin(v * 1.3 + i));
      c.fillStyle = `rgba(255,236,200,${a * (1 - st.head * .6)})`; c.beginPath(); c.arc(x, y, 1.2 + r2 * 2.2, 0, 7); c.fill(); }
    c.restore();
    // kicker: what this film is about, before the site appears
    const ka = E(v, -.2, .6, eo) * (1 - E(v, 2.2, .4));
    if (ka > 0) { c.save(); c.globalAlpha = ka; txt(c, 'ELBOW GREASE  ·  STATIC WEBSITE DESIGN', 540, 140, F('DM', 500, 24), 'rgba(255,246,232,.85)', 'center', 4); c.restore(); }
  } else {
    const { s, pg, cam } = SC.s1; pg.draw(drawPage);
    const p = E(v, 3.68, 1.4, eio);
    const r = lerp(FILL, 8.6, p), yaw = lerp(0, -.42, p), pit = lerp(0, .16, p);
    const tg = V3(0, lerp(-.96, -1.75, p), 0);
    look(cam, V3(Math.sin(yaw) * r, tg.y + Math.sin(pit) * r, Math.cos(yaw) * r), tg);
    c.drawImage(render3D(s, cam, { focus: r, aper: lerp(0, 40, p), vig: .12 * p }), 0, 0, W, H);
  }
  const fi = 1 - E(v, -.33, .45, eo); if (fi > 0) { c.fillStyle = `rgba(0,0,0,${fi})`; c.fillRect(0, 0, W, H); }
}

// ═══════════ S2 · does it reflect you? (4.94 → 9.92) ═══════════
function s2(c, v, o = {}) {
  const { s, pg, cam } = SC.s2; pg.draw(x => S.tplD(x));
  const p = E(v, 4.94, 3.8, eio), dn = E(v, 8.35, .5, ei);
  const yaw = lerp(-.38, .14, p), r = lerp(5.6, 5.0, p);
  const ty = lerp(.5, -.25, dn), cy = lerp(.62, -.05, dn) + .0;
  look(cam, V3(Math.sin(yaw) * r, Math.max(.06, cy + lerp(.15, -.1, dn)), Math.cos(yaw) * r), V3(0, ty, 0));
  const lit = 1 - .8 * E(v, 8.35, .4);
  pg.mat.color.setRGB(.72 * lit, .75 * lit, .79 * lit);
  c.drawImage(render3D(s, cam, { focus: r, aper: 30 + 60 * dn, vig: .5 }), 0, 0, W, H);
  // callouts on "actual quality"
  S.TPL_MARKS.forEach(([px, py, lab], i) => {
    const t0 = 7.7 + i * .2, a = o.marks ? 1 : E(v, t0, .25, eo) * (1 - E(v, 8.4, .25)); if (a <= 0) return;
    const [x, y] = project(V3(px / 1000 - .8, 1 - py / 1000, .001), cam);
    const lx = x + (i === 1 ? -20 : 40), ly = y - 150 - i * 30;
    c.save(); c.globalAlpha = a; c.strokeStyle = '#FF5A3C'; c.lineWidth = 3;
    c.beginPath(); c.arc(x, y, 16 + 8 * (1 - a), 0, 7); c.stroke();
    c.beginPath(); c.moveTo(x, y - 16); c.lineTo(x, ly + 8); c.lineTo(lx, ly + 8); c.stroke();
    const f = F('DM', 500, 30), ww = tw(c, lab, f) + 40, bx = Math.min(Math.max(lx - ww / 2, 40), W - 40 - ww);
    pill(c, bx, ly - 44, ww, 56, '#FF5A3C'); txt(c, lab, bx + ww / 2, ly - 6, f, '#fff', 'center');
    c.restore();
  });
  // scan line that wipes to the studio
  if (!o.marks && v > 9.62) { const q = E(v, 9.62, .3, ei), y = q * H; c.fillStyle = 'rgba(255,248,235,.95)'; c.fillRect(0, y - 3, W, 6);
    const g = c.createLinearGradient(0, y - 120, 0, y); g.addColorStop(0, 'rgba(255,240,220,0)'); g.addColorStop(1, 'rgba(255,240,220,.35)'); c.fillStyle = g; c.fillRect(0, y - 120, W, 120); }
}

// ═══════════ S3 · the studio (9.92 → 16.66) ═══════════
const AB = { x: 90, y: 300, w: 900, h: 1120, s: 900 / 1080 };
function emberBuild(v) {
  const k = (t, d = .3) => E(v, t, d, eo);
  return { nav: k(10.62), h1: k(10.82, .45), h2: k(11.02, .45), sub: k(11.25), img: k(11.4, .6), btn: k(11.85) };
}
function s3a(c, v) {
  paper(c, '#EFEBE3');
  // 12-col grid + baseline
  const gp = E(v, 9.95, .5, eo);
  c.save(); c.strokeStyle = 'rgba(180,83,42,.35)'; c.lineWidth = 2;
  for (let i = 0; i <= 12; i++) { const x = AB.x + i * AB.w / 12, q = clamp(gp * 1.6 - i * .05); c.beginPath(); c.moveTo(x, AB.y - 40); c.lineTo(x, AB.y - 40 + (AB.h + 80) * eo(q)); c.stroke(); }
  c.strokeStyle = 'rgba(28,27,25,.06)'; for (let y = AB.y; y < AB.y + AB.h; y += 24) { c.beginPath(); c.moveTo(AB.x, y); c.lineTo(AB.x + AB.w * gp, y); c.stroke(); }
  c.restore();
  // studio header
  const ha = E(v, 9.95, .4, eo); c.save(); c.globalAlpha = ha;
  const m = IM.mono, mh = 54; c.drawImage(m, 90, 120, m.width * mh / m.height, mh);
  txt(c, 'Elbow Grease — Design Studio', 90 + m.width * mh / m.height + 22, 158, F('MA', 600, 30), '#1C1B19');
  txt(c, 'ARTBOARD 01 / 390 × 844', 990, 158, F('DM', 500, 22), 'rgba(28,27,25,.55)', 'right', 2);
  c.restore();
  // the artboard fills and the page composes, element by element
  const fill = E(v, 10.3, .35, ez);
  if (fill > 0) {
    c.save(); c.beginPath(); c.rect(AB.x, AB.y + AB.h * (1 - fill), AB.w, AB.h * fill); c.clip();
    c.translate(AB.x, AB.y); c.scale(AB.s, AB.s); S.emberM(c, { b: emberBuild(v) }); c.restore();
    // selection box hops to the element being placed
    const sel = [[10.62, 64, 80, 950, 90, 'Nav — Manrope 600'], [10.82, 50, 220, 900, 410, 'Instrument Serif Italic 196'], [11.25, 64, 650, 900, 100, 'Manrope 500 / 30'], [11.4, 64, 800, 952, 520, 'Image — arch mask']];
    let cur = null; for (const e of sel) if (v >= e[0]) cur = e;
    if (cur && v < 12.12) { const [t0, x, y, w, h, lab] = cur, q = E(v, t0, .18, eo);
      const X = AB.x + x * AB.s, Y = AB.y + y * AB.s, Wd = w * AB.s, Hd = h * AB.s;
      c.save(); c.globalAlpha = q * (1 - E(v, 11.95, .15)); c.strokeStyle = '#2E7BFF'; c.lineWidth = 2.5; c.strokeRect(X, Y, Wd, Hd);
      c.fillStyle = '#fff'; [[X, Y], [X + Wd, Y], [X, Y + Hd], [X + Wd, Y + Hd]].forEach(([a, b]) => { c.fillRect(a - 6, b - 6, 12, 12); c.strokeRect(a - 6, b - 6, 12, 12); });
      const f = F('DM', 500, 22), ww = tw(c, lab, f) + 24; pill(c, X, Y + Hd + 10, ww, 38, '#2E7BFF'); txt(c, lab, X + 12, Y + Hd + 36, f, '#fff'); c.restore(); }
  }
}
function s3b(c, v) {
  const { s, em, items, cam } = SC.s3;
  if (!SC.s3.drawn) { SC.s3.drawn = true;
    items.shila.draw(x => S.shilaD(x, 'all')); items.kohra.draw(x => S.kohraR(x, 0)); items.ostra.draw(x => S.ostraD(x, { bottleImg: 1 })); }
  em.draw(x => S.emberM(x, {}));
  const p = E(v, 12.12, .9, eio), q = E(v, 12.7, 1.6, eio);
  const pos = lv(lv(V3(0, .12, 4.299), V3(-.75, .55, 6.0), p), V3(1.05, .42, .9), q);
  const tg = lv(lv(V3(0, .12, 0), V3(0, .05, -2.2), p), V3(-.3, .05, -5.4), q);
  look(cam, pos, tg);
  const fd = pos.distanceTo(tg);
  c.drawImage(render3D(s, cam, { focus: lerp(fd, pos.distanceTo(V3(.7, 0, -2.4)), q), aper: 70 * p, vig: .1 }), 0, 0, W, H);
}
// identity boards
const BOARDS = {
  shila: { bg: '#E8E2D7', ink: '#1C1B19', acc: '#B4532A', sw: ['#E8E2D7', '#1C1B19', '#B4532A', '#CFC6B6'], font: 'Archivo Extra Condensed', desc: 'ARCHITECTURE & INTERIORS',
    mark: (c, p) => { txt(c, 'SHILA', 540, 1000, S.FA(800, 330), '#1C1B19', 'center', 14 * (1 - p)); c.fillStyle = '#B4532A'; c.fillRect(540 - 60, 1060, 120 * eo(p), 14); } },
  ember: { bg: '#2A0E0C', ink: '#F1E6D2', acc: '#E0642B', sw: ['#2A0E0C', '#F1E6D2', '#E0642B', '#4A1D18'], font: 'Instrument Serif Italic', desc: 'WOOD-FIRED DINING ROOM',
    mark: (c, p) => { txt(c, 'Ember', 540, 900, F('ISi', 400, 250), '#F1E6D2', 'center'); txt(c, '& Rye', 540, 1110, F('ISi', 400, 250), '#E0642B', 'center'); } },
  ostra: { bg: '#F2EFE8', ink: '#1E1F24', acc: '#2638C9', sw: ['#F2EFE8', '#A9BDB0', '#2638C9', '#1E1F24'], font: 'Instrument Serif', desc: 'CERAMICS STUDIO',
    mark: (c, p) => { c.beginPath(); c.arc(540, 900, 300 * eo(p), 0, 7); c.fillStyle = '#A9BDB0'; c.fill(); txt(c, 'Ostra', 540, 1000, F('IS', 400, 300), '#2638C9', 'center'); } },
};
function board(c, k, v, t0) {
  const B = BOARDS[k], p = E(v, t0, .5, eo);
  c.fillStyle = B.bg; c.fillRect(0, 0, W, H);
  B.mark(c, p);
  txt(c, B.desc, 540, 1250, F('DM', 500, 26), B.ink, 'center', 6);
  // palette + specimen strip
  B.sw.forEach((col, i) => { const q = E(v, t0 + .05 + i * .04, .3, eo); c.beginPath(); c.arc(330 + i * 140, 1760, 44 * q, 0, 7); c.fillStyle = col; c.fill(); c.strokeStyle = 'rgba(128,128,128,.35)'; c.lineWidth = 2; c.stroke(); });
  txt(c, `Aa — ${B.font}`, 540, 1880 - 20, F('DM', 500, 22), B.ink, 'center', 1);
  txt(c, 'IDENTITY  0' + (['shila', 'ember', 'ostra'].indexOf(k) + 1) + ' / 04', 540, 300, F('DM', 500, 22), B.ink, 'center', 4);
}
function s3c(c, v) {
  const seq = [['shila', T.distinct], ['ember', T.digital], ['ostra', T.ident], ['kohra', T.deti]];
  // each board slides up over the last
  for (let i = 0; i < seq.length; i++) {
    const [k, t0] = seq[i]; if (v < t0) break;
    const nx = seq[i + 1]; const covered = nx && v > nx[0] + .26; if (covered) continue;
    const p = E(v, t0, .26, ez), out = nx ? E(v, nx[0], .26, ez) : 0;
    c.save(); c.beginPath(); c.rect(0, H * (1 - p), W, H * p); c.clip(); c.translate(0, (1 - p) * 300 - out * 220);
    if (k === 'kohra') kohraBoard(c, v, t0); else board(c, k, v, t0);
    c.restore();
  }
}
function kohraBoard(c, v, t0) {
  S.kohraHero(c, { open: 0, nav: 0, t: v });
  const a = 1 - E(v, 16.3, .3);
  if (a > 0) { c.save(); c.globalAlpha = a;
    ['#15231A', '#DCE3DD', '#C9D36A', '#2A3B2F'].forEach((col, i) => { const q = E(v, t0 + .05 + i * .04, .3, eo); c.beginPath(); c.arc(330 + i * 140, 1760, 44 * q, 0, 7); c.fillStyle = col; c.fill(); c.strokeStyle = 'rgba(128,128,128,.35)'; c.lineWidth = 2; c.stroke(); });
    txt(c, 'Aa — Syne ExtraBold', 540, 1860, F('DM', 500, 22), '#DCE3DD', 'center', 1);
    txt(c, 'IDENTITY  04 / 04', 540, 300, F('DM', 500, 22), '#DCE3DD', 'center', 4); c.restore(); }
}

// ═══════════ S4 · five craft beats (16.66 → 23.28) ═══════════
function s4a(c, v) {
  S.kohraHero(c, { open: E(v, 16.75, .85, eio), nav: E(v, 17.3, .4, eo), head: E(v, 17.35, .6, eo), t: v });
}
function s4b(c, v) {
  const { s, pg, cam } = SC.type; pg.draw(x => S.emberType(x, { marks: E(v, 18.25, .7, eo) }));
  const p = E(v, T.refined, 1.38, (x) => x * .85 + eio(x) * .15);
  // grazing macro across "honest bread." — plane spans x −1.2…1.2
  const x = lerp(-.75, .55, p), y = -.12;
  const pos = V3(x - .32, y - .2, .62), tg = V3(x + .18, y - .1, 0);
  look(cam, pos, tg, .05);
  c.drawImage(render3D(s, cam, { focus: pos.distanceTo(tg), aper: 26, maxCoc: 18, vig: .35, bloom: .08 }), 0, 0, W, H);
}
function s4c(c, v) {
  const { s, g, L, cam } = SC.exp;
  if (!SC.exp.drawn) { SC.exp.drawn = true; for (const k of ['bg', 'img', 'type', 'nav']) L[k].draw(x => { S.shilaD(x, k); if (k !== 'bg') { x.fillStyle = 'rgba(255,255,255,.05)'; x.fillRect(0, 0, 1600, 1000); } x.strokeStyle = 'rgba(255,255,255,.45)'; x.lineWidth = 4; x.strokeRect(2, 2, 1596, 996); }); }
  L.ui.draw(x => S.shilaD(x, 'ui', { rot: v * .9, cur: { x: lerp(1250, 1440, E(v, 19.5, .9, eo)), y: lerp(560, 780, E(v, 19.5, .9, eo)) } }));
  const ex = E(v, 19.3, .8, eo);
  ['bg', 'img', 'type', 'nav', 'ui'].forEach((k, i) => { L[k].mesh.position.z = i * .36 * ex; });
  const p = E(v, T.immersive - .1, 1.4, eio), yaw = lerp(-.45, -1.15, p), r = lerp(5.6, 5.0, p);
  look(cam, V3(Math.sin(yaw) * r, lerp(.5, 1.1, p), Math.cos(yaw) * r + .4), V3(0, 0, .4));
  c.drawImage(render3D(s, cam, { focus: r, aper: 45, vig: .45 }), 0, 0, W, H);
}
function s4d(c, v) {
  const { s, pg, b, cam } = SC.ost; pg.draw(x => S.ostraM(x, { head: E(v, 20.6, .9, eo) }));
  b.rotation.y = v * 1.1 + E(v, 20.5, 1.2, eo) * 1.6;
  b.position.y = -.7 + (1 - E(v, 20.5, .5, eo)) * -.08;
  const p = E(v, T.elegant, 1.4, eio), yaw = lerp(.5, .15, p);
  const tg = V3(0, lerp(-.35, -.05, p), .2), r = lerp(3.4, 4.4, p);
  look(cam, V3(Math.sin(yaw) * r, tg.y + lerp(-.55, -.12, p), Math.cos(yaw) * r), tg);
  c.drawImage(render3D(s, cam, { focus: r, aper: 45, vig: .18 }), 0, 0, W, H);
}
function s4e(c, v) {
  // 2D macro on OSTRA's nav: the Menu pill leans toward the cursor, then opens a full-screen menu
  const cx = lerp(1300, 1500, E(v, 21.9, .45, eo)), cy = lerp(240, 78, E(v, 21.9, .45, eo));
  const near = E(v, 21.95, .35, eo), click = clamp(1 - Math.abs(v - 22.36) / .1);
  const mag = { dx: (cx - 1490) * .32 * near, dy: (cy - 64) * .32 * near, h: near };
  const menu = E(v, 22.4, .55, ez);
  const hov = v > 22.8 ? lerp(0, 1, E(v, 22.8, .3, eo)) : -9;
  const st = { mag, menu, hoverItem: hov, img: E(v, 22.85, .4, eo), cur: { x: v > 22.6 ? lerp(cx, 700, E(v, 22.6, .4, eo)) : cx, y: v > 22.6 ? lerp(cy, 520, E(v, 22.6, .4, eo)) : cy, press: click } };
  const z = lerp(2.5, 1080 / 1600, E(v, 22.3, .75, eio));
  const fx = lerp(1420, 800, E(v, 22.3, .75, eio)), fy = lerp(110, 500, E(v, 22.3, .75, eio));
  c.fillStyle = mix('#F2EFE8', '#2638C9', menu); c.fillRect(0, 0, W, H);
  blitPage(c, x => S.ostraD(x, st), 1600, 1000, 540, 900, z, fx, fy);
  // the page frame dissolves into the menu colour
  if (menu > 0) { c.save(); c.globalAlpha = menu; c.fillStyle = '#2638C9'; c.fillRect(0, 0, W, 900 - fy * z); c.fillRect(0, 900 + (1000 - fy) * z, W, H); c.restore(); }
}

// ═══════════ S5 · products, services, explore (23.28 → 30.54) ═══════════
function s5a(c, v) {
  const top = pc('prod', 1080, 940), bot = pc('serv', 1080, 940);
  const hov = lerp(-.4, 2.2, E(v, 24.35, 1.5, eio));
  const curS = { x: lerp(980, 520, E(v, 24.1, .5, eo)), y: 160 + (hov + .5) * 192 };
  S.ostraProduct(top.getContext('2d'), 1080, 940, { p: E(v, 23.45, .6, eo), sw: lerp(0, 2, E(v, 24.2, .5, eio)), add: clamp(1 - Math.abs(v - 25.0) / .12) + (v > 25.0 ? 1 : 0) });
  S.shilaServices(bot.getContext('2d'), 1080, 940, { p: E(v, 24.0, .8, eo), hover: hov, cur: curS, img: E(v, 24.35, .3, eo) });
  const sp = E(v, 23.28, .6, ez);
  c.fillStyle = '#1C1B19'; c.fillRect(0, 0, W, H);
  c.drawImage(top, 0, 880 - 940 * sp, 1080, 940);
  c.drawImage(bot, 0, 1040 + (1 - sp) * 940, 1080, 940);
  // the menu (cobalt) lifting away
  if (sp < 1) { c.fillStyle = '#2638C9'; c.fillRect(0, 0, W, H * (1 - sp)); }
  c.save(); c.globalAlpha = .9; txt(c, 'PRODUCTS — OSTRA', 40, 960 - 940 * sp - 20 * sp + 36, F('DM', 500, 18), 'rgba(30,31,36,.0)'); c.restore();
}
function s5b(c, v) {
  const sw = E(v, T.ekaise, .55, ez);
  if (sw < 1) { c.save(); c.translate(-sw * 320, 0); s5a(c, v); c.restore(); c.fillStyle = `rgba(0,0,0,${sw * .5})`; c.fillRect(0, 0, W, H); }
  const sc = lerp(0, 560, E(v, 26.3, 1.4, eio)) + lerp(0, 1240, E(v, 29.3, .7, eio));
  const cur = v > 28.5 ? { x: lerp(1100, 330, E(v, 28.5, .55, eo)), y: lerp(1560, 1290, E(v, 28.5, .55, eo)), press: clamp(1 - Math.abs(v - 29.15) / .1) } : null;
  if (cur && v > 29.4) { const q = E(v, 29.55, .35, eo); cur.x = lerp(330, 290, q); cur.y = lerp(1290, 2400 - sc, q); cur.press = clamp(1 - Math.abs(v - 29.95) / .1); }
  const st = { scroll: sc, sweep: v > 27.5 && v < 28.6 ? seg(v, 27.55, 28.5) : -1, press: clamp(1 - Math.abs(v - 29.15) / .1), tab: E(v, 29.95, .4, eio), cur };
  c.save(); c.translate(W * (1 - sw), 0); S.emberM(c, st); c.restore();
}

// ═══════════ S6 · desktop → smartphone → every screen (30.54 → 34.86) ═══════════
function s6(c, v) {
  const D = SC.dev, { s, cam } = D;
  const k = E(v, 31.35, .95, eio), sc = lerp(0, 380, E(v, 33.4, 1.2, eio));
  D.lapScr.draw(x => S.kohraR(x, 0, { scroll: sc * .7 }));
  D.tabScr.draw(x => { x.save(); x.scale(1, 1); S.kohraR(x, .45, { scroll: sc * .9 }); x.restore(); });
  D.rf.draw(x => S.kohraR(x, k, { scroll: sc }));
  const [vw, vh] = S.kohraSize(k);
  D.rf.tex.repeat.set(vw / 1600, vh / 1300); D.rf.tex.offset.set(0, 1 - vh / 1300);
  // the screen leaves the laptop and becomes a phone
  const lift = E(v, 31.2, .9, eio);
  const lap = D.lap, lid = lap.userData.lid;
  lap.updateMatrixWorld(true);
  const scrW = new THREE.Vector3(); D.lapScr.mesh.getWorldPosition(scrW);
  const qLap = new THREE.Quaternion(); D.lapScr.mesh.getWorldQuaternion(qLap);
  const phPos = V3(0, .7, .25), qPh = new THREE.Quaternion().setFromEuler(new THREE.Euler(-.06, .12, 0));
  const show = v > 31.15;
  D.rf.mesh.visible = show;
  D.rf.mesh.position.copy(lv(scrW.clone().add(V3(0, 0, .002)), phPos, lift)); D.rf.mesh.quaternion.copy(qLap.clone().slerp(qPh, lift));
  D.rf.mesh.scale.set(vw / 1000 * lerp(1, .96, k), vh / 1000 * lerp(1, .96, k), 1);
  const bo = E(v, 31.75, .5, eo); D.metal.opacity = bo; D.glassM.opacity = bo; D.ph.visible = bo > 0;
  D.ph.position.copy(D.rf.mesh.position).add(V3(0, 0, -.003).applyQuaternion(D.rf.mesh.quaternion)); D.ph.quaternion.copy(D.rf.mesh.quaternion); D.ph.scale.setScalar(lerp(1.08, 1, bo));
  D.pb.position.set(phPos.x, .001, phPos.z + .15); D.pb.material.opacity = .3 * bo;
  // camera: laptop → follow the screen → pull back to all three
  const a = E(v, 30.54, .9, eio), b = E(v, 31.3, 1.0, eio), d = E(v, 32.3, 1.5, eio);
  let pos = lv(V3(-1.2, 1.1, 2.6), V3(-.7, .95, 3.4), a), tg = lv(V3(-.55, .45, -1.4), V3(-.5, .5, -1.3), a);
  pos = lv(pos, V3(.15, .85, 2.75), b); tg = lv(tg, V3(0, .7, .2), b);
  pos = lv(pos, V3(-.25, 1.25, 4.6), d); tg = lv(tg, V3(.15, .55, -.5), d);
  look(cam, pos, tg);
  c.drawImage(render3D(s, cam, { focus: pos.distanceTo(D.rf.mesh.position), aper: 40, vig: .12 }), 0, 0, W, H);
}

// ═══════════ S7 · not just an address (34.86 → 40.14) ═══════════
function s7a(c, v) {
  c.fillStyle = '#F4F3EF'; c.fillRect(0, 0, W, H);
  const dive = E(v, 37.32, .45, ei);
  const z = lerp(1, 1.08, E(v, 34.86, 2.4, eio)) * (1 + Math.pow(dive, 2) * 40);
  const url = 'yourbrand.in', n = Math.floor(clamp((v - 35.35) / 1.0) * url.length + .001), typed = url.slice(0, n);
  const f = F('MA', 600, 92);
  c.save(); c.translate(540, 900); c.scale(z, z);
  // the address bar
  const bw = 940, bh = 176; pill(c, -bw / 2, -bh / 2, bw, bh, '#FFFFFF'); c.save(); c.shadowColor = 'rgba(0,0,0,.08)'; c.shadowBlur = 40; c.shadowOffsetY = 12; pill(c, -bw / 2, -bh / 2, bw, bh, null, 'rgba(0,0,0,.08)'); c.restore();
  // lock
  c.save(); c.translate(-bw / 2 + 80, 0); c.strokeStyle = '#1E1F24'; c.lineWidth = 6; rr(c, -20, -6, 40, 32, 6); c.stroke(); c.beginPath(); c.arc(0, -8, 13, Math.PI, 0); c.stroke(); c.restore();
  const x0 = -bw / 2 + 140, tw0 = tw(c, typed, f);
  txt(c, typed, x0, 32, f, '#1E1F24');
  const caretX = x0 + tw0 + 6;
  if (Math.floor(v * 2.4) % 2 === 0 || (v > 35.3 && v < 36.4)) { c.fillStyle = '#2E7BFF'; c.fillRect(caretX, -46, 6, 92); }
  // "online address" — underline, then struck through on "nahi"
  const ul = E(v, 36.44, .4, eo); if (ul > 0) { c.fillStyle = 'rgba(46,123,255,.9)'; c.fillRect(x0, 52, tw0 * ul, 5); }
  const st = E(v, 37.0, .3, ez); if (st > 0) { c.fillStyle = '#E2462C'; c.fillRect(x0 - 8, -4, (tw0 + 16) * st, 7); }
  c.restore();
  // label above
  const la = E(v, 34.95, .4, eo) * (1 - dive); c.save(); c.globalAlpha = la; txt(c, 'YOUR WEBSITE IS NOT JUST', 540, 700, F('DM', 500, 28), 'rgba(30,31,36,.55)', 'center', 6); txt(c, 'AN ADDRESS.', 540, 744, F('DM', 500, 28), 'rgba(30,31,36,.55)', 'center', 6); c.restore();
  if (dive > .6) { c.fillStyle = `rgba(14,14,16,${seg(dive, .6, 1)})`; c.fillRect(0, 0, W, H); }
}
const HEROES = [
  (c, v) => S.shilaM(c, { z: 1.08 }),
  (c, v) => S.emberM(c, { scroll: 120 }),
  (c, v) => S.kohraHero(c, { open: 1, head: 1, t: v }),
  (c, v) => S.ostraM(c, { bottleImg: 1 }),
];
function s7b(c, v) {
  const cuts = [37.74, 38.06, 38.38, 38.70, T.impression];
  let i = 0; while (i < 3 && v >= cuts[i + 1]) i++;
  const p = seg(v, cuts[i], cuts[i + 1]), z = lerp(1.22, 1.0, eo(p)) * lerp(1, .92, seg(v, 37.74, 39.16));
  c.fillStyle = '#0E0E10'; c.fillRect(0, 0, W, H);
  c.save(); c.translate(540, 960); c.scale(z, z); c.translate(-540, -960); HEROES[i](c, v); c.restore();
  // a light flash on each cut
  const fl = 1 - clamp((v - cuts[i]) / .12); if (fl > 0) { c.fillStyle = `rgba(255,255,255,${fl * .35})`; c.fillRect(0, 0, W, H); }
}
// letterpress: words pressed into paper under raking light
function pressText(c, s, x, y, font, depth, tone = '#DCD1BF') {
  c.save(); c.font = font; c.textAlign = 'center'; c.textBaseline = 'alphabetic';
  c.fillStyle = tone; c.fillText(s, x, y);
  // inner shadow (top-left edge, light from upper right), and a highlight on the lower edge
  const o = pc('press', W, 400), ox = o.getContext('2d'); ox.clearRect(0, 0, W, 400);
  ox.font = font; ox.textAlign = 'center'; ox.textBaseline = 'alphabetic';
  ox.fillStyle = '#000'; ox.fillText(s, x, 300); ox.globalCompositeOperation = 'source-in';
  ox.shadowColor = `rgba(60,40,20,${.55 * depth})`; ox.shadowBlur = 6; ox.shadowOffsetX = -4 * depth; ox.shadowOffsetY = 5 * depth;
  ox.fillStyle = 'rgba(0,0,0,0)'; ox.globalCompositeOperation = 'source-atop';
  // draw an "outside" frame offset to create inner shadow
  ox.save(); ox.beginPath(); ox.rect(-50, -50, W + 100, 500); ox.font = font; ox.fillStyle = 'rgba(80,60,40,1)';
  ox.shadowColor = `rgba(70,50,30,${.6 * depth})`; ox.shadowBlur = 8; ox.shadowOffsetX = -5 * depth; ox.shadowOffsetY = 6 * depth;
  ox.globalCompositeOperation = 'source-atop'; ox.restore();
  ox.globalCompositeOperation = 'source-over';
  // simpler stable approach: dark offset copy clipped by the glyphs
  ox.clearRect(0, 0, W, 400);
  ox.fillStyle = '#000'; ox.fillText(s, x, 300); ox.globalCompositeOperation = 'source-in';
  ox.fillStyle = `rgba(70,50,28,${.95 * depth})`; ox.fillRect(0, 0, W, 400);
  ox.globalCompositeOperation = 'destination-out'; ox.fillStyle = '#000'; ox.fillText(s, x - 5 * depth, 300 + 6 * depth);
  ox.globalCompositeOperation = 'source-over';
  c.drawImage(o, 0, y - 300);
  // lower-right lip highlight
  ox.clearRect(0, 0, W, 400); ox.fillStyle = '#000'; ox.fillText(s, x + 3 * depth, 300 + 3 * depth); ox.globalCompositeOperation = 'destination-out'; ox.fillText(s, x, 300); ox.globalCompositeOperation = 'source-in'; ox.fillStyle = `rgba(255,255,255,${.7 * depth})`; ox.fillRect(0, 0, W, 400); ox.globalCompositeOperation = 'source-over';
  c.drawImage(o, 0, y - 300);
  c.restore();
}
function paperFull(c, v) {
  paper(c, '#F1ECE3'); grainTex(c);
  const lx = lerp(-200, 400, seg(v, 39.1, 42)); const g = c.createLinearGradient(lx, 0, lx + 1400, H); g.addColorStop(0, 'rgba(255,250,240,.35)'); g.addColorStop(1, 'rgba(90,70,40,.12)'); c.fillStyle = g; c.fillRect(0, 0, W, H);
}
function s7c(c, v) {
  paperFull(c, v);
  const pr = E(v, T.impression, .18, ei), rel = E(v, T.impression + .18, .5, eo);
  const d = pr > 0 ? lerp(pr * 1.4, 1, rel) : 0;
  const sc = 1 + (1 - pr) * .06 + seg(v, T.impression, 42.2) * .06;
  c.save(); c.translate(540, 900); c.scale(sc, sc); c.translate(-540, -900);
  if (pr > 0) { pressText(c, 'First', 540, 840, F('IS', 400, 250), d); pressText(c, 'impression.', 540, 1060, F('ISi', 400, 230), d); }
  c.restore();
  const la = E(v, 39.5, .5, eo); c.save(); c.globalAlpha = la; txt(c, 'LETTERPRESS  ·  NO. 01', 540, 1220, F('DM', 500, 22), 'rgba(90,70,50,.6)', 'center', 6); c.restore();
}

// ═══════════ S8 · end card (40.14 → end) ═══════════
// four showcase sites as phone cards: they carry the warm palette into the navy close
let THUMBS; function thumbs() {
  if (THUMBS) return THUMBS;
  const mk = fn => { const o = document.createElement('canvas'); o.width = 1080; o.height = 1920; const x = o.getContext('2d'); fn(x); return o; };
  THUMBS = [mk(x => S.shilaM(x, {})), mk(x => S.emberM(x, {})), mk(x => S.kohraHero(x, { open: 1, head: 1, t: 1 })), mk(x => S.ostraM(x, { head: 1, bottleImg: 1 }))];
  return THUMBS;
}
function endCard(c, v) {
  const NAVY = '#0E1B47', Y = '#F5B800';
  c.fillStyle = NAVY; c.fillRect(0, 0, W, H);
  // warm handoff: the letterpress paper's ember glow cools into brand navy
  const wa = lerp(.34, .1, E(v, 40.2, 1.6, eio));
  const gw = c.createRadialGradient(540, 430, 40, 540, 430, 900); gw.addColorStop(0, `rgba(232,150,90,${wa})`); gw.addColorStop(1, 'rgba(232,150,90,0)'); c.fillStyle = gw; c.fillRect(0, 0, W, H);
  const g = c.createRadialGradient(540, 1000, 50, 540, 1000, 1100); g.addColorStop(0, 'rgba(60,80,150,.32)'); g.addColorStop(1, 'rgba(14,27,71,0)'); c.fillStyle = g; c.fillRect(0, 0, W, H);
  const k = t => E(v, t, .55, eo);
  // showcase fan
  const TH = thumbs(), cw = 172, ch = cw * 16 / 9;
  TH.forEach((im, i) => { const a = E(v, 40.15 + i * .09, .7, eo); if (a <= 0) return; const o = i - 1.5;
    c.save(); c.globalAlpha = Math.min(1, a * 1.4); c.translate(540 + o * 196, 420 + Math.abs(o) * 22 + (1 - a) * 420); c.rotate(o * .07 * a + (1 - a) * o * .3);
    c.shadowColor = 'rgba(0,0,0,.5)'; c.shadowBlur = 40; c.shadowOffsetY = 18; rr(c, -cw / 2 - 7, -ch / 2 - 7, cw + 14, ch + 14, 24); c.fillStyle = '#15161A'; c.fill(); c.shadowColor = 'transparent';
    rr(c, -cw / 2, -ch / 2, cw, ch, 18); c.clip(); c.drawImage(im, -cw / 2, -ch / 2, cw, ch); c.restore(); });
  // logo
  const a1 = k(40.6); c.save(); c.globalAlpha = a1; const mh = 104, m = IM.monoW ?? IM.mono; c.drawImage(m, 540 - m.width * mh / m.height / 2, 652 + (1 - a1) * 30, m.width * mh / m.height, mh);
  const wd = IM.wordW, wh = 56, ww = wd.width * wh / wd.height; c.drawImage(wd, 540 - Math.min(ww, 700) / 2, 778 + (1 - a1) * 30, Math.min(ww, 700), wh * Math.min(1, 700 / ww)); c.restore();
  // closing line
  const a2 = k(40.25); c.save(); c.globalAlpha = a2; txt(c, 'Make that', 540, 940 + (1 - a2) * 30, F('IS', 400, 84), '#FFFFFF', 'center'); txt(c, 'impression count.', 540, 1028 + (1 - a2) * 30, F('ISi', 400, 84), Y, 'center'); c.restore();
  // CTA
  const a3 = k(41.0); c.save(); c.globalAlpha = a3; const bw = 660, bh = 100, by = 1080 + (1 - a3) * 30; pill(c, 540 - bw / 2, by, bw, bh, Y);
  txt(c, 'Get your website designed', 540, by + 63, F('IN', 700, 36), NAVY, 'center'); c.restore();
  // contact rows
  const rows = [['phone', '+91 72400 22271'], ['mail', 'connect@elbowgrease.in'], ['web', 'www.elbowgrease.in']];
  rows.forEach(([ic, s], i) => { const a = k(41.3 + i * .15), y = 1250 + i * 84 + (1 - a) * 24; c.save(); c.globalAlpha = a;
    const x = 262; c.beginPath(); c.arc(x, y, 31, 0, 7); c.fillStyle = Y; c.fill(); icon(c, ic, x, y, NAVY);
    txt(c, s, x + 60, y + 13, F('IN', 600, 38), '#FFFFFF'); c.restore(); });
  const a4 = k(41.9); c.save(); c.globalAlpha = a4;
  txt(c, 'Elbow Grease Business Solutions Pvt. Ltd.', 540, 1506, F('IN', 600, 30), 'rgba(255,255,255,.9)', 'center');
  txt(c, 'Website concepts shown are fictional demonstrations.', 540, 1552, F('IN', 500, 25), 'rgba(255,255,255,.62)', 'center'); c.restore();
}
function icon(c, k, x, y, col) {
  c.save(); c.translate(x, y); c.strokeStyle = col; c.fillStyle = col; c.lineWidth = 3.4; c.lineCap = 'round'; c.lineJoin = 'round';
  if (k === 'phone') { c.beginPath(); c.moveTo(-11, -14); c.quadraticCurveTo(-14, 4, 4, 14); c.lineTo(10, 9); c.lineTo(4, 2); c.lineTo(-1, 5); c.quadraticCurveTo(-6, 0, -5, -6); c.lineTo(-2, -10); c.lineTo(-7, -16); c.closePath(); c.fill(); }
  if (k === 'mail') { rr(c, -15, -11, 30, 22, 3); c.stroke(); c.beginPath(); c.moveTo(-14, -9); c.lineTo(0, 3); c.lineTo(14, -9); c.stroke(); }
  if (k === 'web') { c.beginPath(); c.arc(0, 0, 14, 0, 7); c.stroke(); c.beginPath(); c.ellipse(0, 0, 6, 14, 0, 0, 7); c.stroke(); c.beginPath(); c.moveTo(-14, 0); c.lineTo(14, 0); c.stroke(); }
  c.restore();
}
function s8(c, v) {
  const lift = E(v, 41.4, .75, eio);
  if (lift < 1) {
    endCard(c, v);
    c.save(); c.translate(0, -lift * H * 1.05); c.rotate(-lift * .05);
    c.shadowColor = 'rgba(0,0,0,.45)'; c.shadowBlur = 80; c.shadowOffsetY = 40; c.fillStyle = '#F1ECE3'; c.fillRect(0, 0, W, H); c.shadowColor = 'transparent';
    s7c(c, v); c.restore();
  } else endCard(c, v);
}

// ———————————————————— the cut ————————————————————
// ═══════════ V2 routing ═══════════
function s1v2(c, v) {
  const cur = v > 2.38 ? { x: lerp(1060, 948, E(v, 2.38, 1.1, eo)), y: lerp(1900, 1426, E(v, 2.38, 1.1, eo)) } : null;
  const press = clamp(1 - Math.abs(v - 3.6) / .12);
  const st = { noHero: true, nav: E(v, 2.45, .5, eo), head: E(v, 2.75, .9, eo), sub: E(v, 3.25, .5, eo) };
  V2.hook(c, v, x => { S.shilaM(x, st); if (cur && v < 4.3) S.cursor(x, cur.x, cur.y, 1.5, press); });
}
// ═══════════ V3 hook: frame 0 is the template audit, a scan bar snaps it into SHILA, carrying the STATIC WEBSITE chip ═══════════
let HB; const hb = () => { if (!HB) { HB = document.createElement('canvas'); HB.width = W; HB.height = H; } return HB; };
const WIPE0 = 930, WIPE1 = 840;
export function wipeY(v) { const d = E(v, -.33, .95, eo), s = E(v, .55, .62, eio); return lerp(lerp(WIPE0, WIPE1, d), -40, s); }
function staticChip(c, y, a, sub) {
  if (a <= 0) return; c.save(); c.globalAlpha = a;
  const f = F('IN', 700, 40), lab = 'STATIC WEBSITE', w0 = tw(c, lab, f) + 64;
  c.shadowColor = 'rgba(0,0,0,.35)'; c.shadowBlur = 24; c.shadowOffsetY = 8; pill(c, 540 - w0 / 2, y - 38, w0, 76, '#F5B800'); c.shadowColor = 'transparent';
  txt(c, lab, 540, y + 14, f, '#0E1B47', 'center', 3);
  if (sub > 0) { c.globalAlpha = a * sub; const f2 = F('IN', 600, 30), s2t = 'Pre-built pages  ·  no plugins  ·  no database', w2 = tw(c, s2t, f2) + 52;
    rr(c, 540 - w2 / 2, y + 58, w2, 56, 28); c.fillStyle = 'rgba(16,13,10,.62)'; c.fill(); txt(c, s2t, 540, y + 96, f2, '#FFF6E8', 'center'); }
  c.restore();
}
function s1v3(c, v) {
  const cur = v > 2.38 ? { x: lerp(1060, 948, E(v, 2.38, 1.1, eo)), y: lerp(1900, 1426, E(v, 2.38, 1.1, eo)) } : null;
  const press = clamp(1 - Math.abs(v - 3.6) / .12);
  // SHILA is already rising at frame 0
  const st = { noHero: true, nav: 1, head: E(v, -.62, 1.0, eo), sub: E(v, .9, .5, eo) };
  V2.hook(c, v, x => { S.shilaM(x, st); if (cur && v < 4.3) S.cursor(x, cur.x, cur.y, 1.5, press); }, { noKicker: 1, noFade: 1, ui: 1 });
  const yw = wipeY(v);
  if (yw > 0) {
    // the before: the generic template under audit (red marks fully up on frame 0)
    const b = hb().getContext('2d'); b.save(); s2(b, 8.05 + clamp((v + .33) / 1.3) * .25, { marks: 1 }); b.restore();
    c.save(); c.beginPath(); c.rect(0, 0, W, yw); c.clip(); c.drawImage(HB, 0, -230); 
    c.fillStyle = 'rgba(14,14,18,.18)'; c.fillRect(0, 0, W, yw);
    const tf = F('IN', 700, 30), tl = tw(c, 'TEMPLATE SITE', tf) + 56; pill(c, 1016 - tl, 214, tl, 60, '#FF5A3C'); txt(c, 'TEMPLATE SITE', 1016 - tl / 2, 255, tf, '#fff', 'center', 2);
    c.restore();
    // scan bar
    const g = c.createLinearGradient(0, yw, 0, yw + 160); g.addColorStop(0, 'rgba(255,214,120,.45)'); g.addColorStop(1, 'rgba(255,214,120,0)'); c.fillStyle = g; c.fillRect(0, yw, W, 160);
    c.fillStyle = '#FFE7A8'; c.fillRect(0, yw - 3, W, 6); c.fillStyle = 'rgba(255,255,255,.9)'; c.fillRect(0, yw - 1, W, 2);
  }
  // the chip lands under the headline on frame 0, then lifts between the nav and the headline
  const cy = lerp(1340, 560, E(v, .7, .6, eio)), ca = 1 - E(v, 3.4, .3);
  staticChip(c, cy, ca, E(v, 1.25, .4, eo) * ca);
}
// ═══════════ V3 static-site spec card over "har screen par ek seamless experience" ═══════════
function check(c, x, y, s, col) { c.save(); c.strokeStyle = col; c.lineWidth = 4.2; c.lineCap = 'round'; c.lineJoin = 'round'; c.beginPath(); c.moveTo(x - s * .45, y); c.lineTo(x - s * .12, y + s * .32); c.lineTo(x + s * .48, y - s * .36); c.stroke(); c.restore(); }
function specCard(c, v) {
  const a = E(v, 31.95, .45, eo) * (1 - E(v, 34.55, .3)); if (a <= 0) return;
  const x = 110, y = 250 + (1 - a) * -30, w = 860, h = 360;
  c.save(); c.globalAlpha = a;
  c.shadowColor = 'rgba(0,0,0,.28)'; c.shadowBlur = 50; c.shadowOffsetY = 18; rr(c, x, y, w, h, 34); c.fillStyle = 'rgba(14,27,71,.92)'; c.fill(); c.shadowColor = 'transparent';
  const f = F('IN', 700, 28), lab = 'STATIC WEBSITE', lw = tw(c, lab, f) + 44; pill(c, x + 40, y + 36, lw, 52, '#F5B800'); txt(c, lab, x + 40 + lw / 2, y + 71, f, '#0E1B47', 'center', 3);
  // load bar: snaps full, no spinner
  const lb = E(v, 32.3, .55, eo); rr(c, x + 70 + lw, y + 56, w - 110 - lw, 12, 6); c.fillStyle = 'rgba(255,255,255,.14)'; c.fill();
  if (lb > 0) { rr(c, x + 70 + lw, y + 56, (w - 110 - lw) * lb, 12, 6); c.fillStyle = '#F5B800'; c.fill(); }
  const rows = ['Pre-built pages, served as they are', 'No database, no plugin bloat', 'Light pages on every screen'];
  rows.forEach((r, i) => { const ra = E(v, 32.55 + i * .3, .35, eo); if (ra <= 0) return; c.save(); c.globalAlpha = a * ra;
    const yy = y + 150 + i * 72 + (1 - ra) * 14; c.beginPath(); c.arc(x + 62, yy - 11, 20, 0, 7); c.fillStyle = 'rgba(245,184,0,.18)'; c.fill(); check(c, x + 62, yy - 11, 22 * ra, '#F5B800');
    txt(c, r, x + 104, yy, F('IN', 600, 36), '#FFFFFF'); c.restore(); });
  c.restore();
}
function s6v3(c, v) { s6(c, v); specCard(c, v); }
function s2v2(c, v) { if (v < 8.75) return s2(c, v); V2.realRoom(c, v); }
function s7cv2(c, v) { V2.letterpress(c, v, T); }
function s8v2(c, v) { V2.inkClose(c, v, T, endCard); }
function s5bv2(c, v) { const sw = E(v, T.ekaise, .5, ez); if (sw < 1) { s5a(c, v); c.fillStyle = `rgba(20,6,5,${sw})`; c.fillRect(0, 0, W, H); if (sw < .6) return; c.save(); c.globalAlpha = seg(sw, .6, 1); V2.emberPhone(c, v); c.restore(); return; } V2.emberPhone(c, v); }

const SHOTS = [
  [-1, T.lekin, s1v3], [T.lekin, T.eg, s2v2], [T.eg, T.websites, s3a], [T.websites, T.distinct, s3b], [T.distinct, T.striking, s3c],
  [T.striking, T.refined, s4a], [T.refined, T.immersive, s4b], [T.immersive, T.elegant, V2.layouts], [T.elegant, T.smooth, s4d], [T.smooth, T.products, s4e],
  [T.products, T.ekaise, s5a], [T.ekaise, T.desktop, s5bv2], [T.desktop, T.kyunki, s6v3], [T.kyunki, T.woh, V2.domain], [T.woh, T.impression, s7b], [T.impression, 40.0, s7cv2], [40.0, 99, s8v2],
];
export function draw(c, v) {
  const sh = SHOTS.find(([a, b]) => v >= a && v < b) ?? SHOTS.at(-1);
  // the scan line from S2 reveals S3 behind it
  if (v >= 9.62 && v < T.eg) { s2v2(c, v); const y = E(v, 9.62, .3, ei) * H; c.save(); c.beginPath(); c.rect(0, 0, W, y - 3); c.clip(); s3a(c, v); c.restore(); return; }
  // identity boards slide over the gallery
  if (v >= T.distinct && v < T.distinct + .26) { s3b(c, v); s3c(c, v); return; }
  sh[2](c, v);
}

// caption style per ground
export function capStyle(v) {
  const L = (accent, ink) => ({ dark: false, accent, ink }), D = accent => ({ dark: true, accent });
  if (v >= 40.45) return { hide: true };   // end card covers from here
  if (v < T.lekin) return D('#F3B27E');
  if (v < T.eg) return D('#FF7A5C');
  if (v < T.distinct) return L('#B4532A');
  if (v < T.digital) return L('#B4532A');
  if (v < T.ident) return D('#F08A55');
  if (v < T.deti) return L('#2638C9');
  if (v < T.refined) return D('#D7E07A');
  if (v < T.immersive) return D('#FFB98A');
  if (v < T.elegant) return L('#B4532A');
  if (v < 22.45) return L('#2638C9');
  if (v < T.products + .3) return D('#BFE3D0');
  if (v < T.ekaise + .3) return { ...D('#F3B27E'), y: 975 };
  if (v < T.desktop) return D('#F08A55');
  if (v < T.kyunki) return L('#2F6B3F');
  if (v < 35.6) return D('#8FB3FF');
  if (v < T.woh) return L('#2E63D6');
  if (v < T.impression) return D('#F5D08A');
  return L('#A4471F');
}

// sound events (voice time)
export function events() {
  const e = [], add = (t, type, o = {}) => e.push({ t, type, ...o });
  add(-.33, 'mark'); add(-.2, 'mark'); add(.55, 'scan'); add(.75, 'tick', { g: .7 }); add(1.25, 'tick', { g: .5 });
  add(31.95, 'swish', { g: .5 }); add(32.3, 'glide'); [32.55, 32.85, 33.15].forEach(t => add(t, 'tick', { g: .55 }));
  [40.15, 40.24, 40.33, 40.42].forEach(t => add(t, 'snap', { g: .5 }));
  add(-.3, 'air', { dur: 4.6 }); add(10.3, 'swish', { g: .6 });
  add(2.4, 'glide'); add(2.75, 'tick'); add(2.95, 'tick', { g: .6 }); add(3.15, 'tick', { g: .5 }); add(3.6, 'tap'); add(3.68, 'whoosh', { dur: 1.2 });
  add(T.lekin, 'low', { dur: 4.6 });
  [7.7, 7.95, 8.2].forEach(t => add(t, 'mark'));
  add(9.6, 'scan');
  add(9.95, 'paper'); [10.62, 10.82, 11.02, 11.25, 11.4].forEach(t => add(t, 'snap'));
  add(12.12, 'lift'); [T.distinct, T.digital, T.ident, T.deti].forEach((t, i) => add(t, 'flip', { i }));
  add(16.75, 'open', { dur: .9 }); add(T.refined, 'glass', { i: 0 }); add(18.25, 'tick'); add(T.immersive, 'glass', { i: 1 }); add(19.36, 'spread');
  add(T.elegant, 'glass', { i: 2 }); add(20.55, 'turn'); add(21.95, 'glide'); add(22.36, 'tap'); add(22.4, 'swish'); add(22.85, 'tick', { g: .6 });
  add(T.products, 'swish', { g: .7 }); add(24.2, 'tick'); add(24.35, 'tick', { g: .5 }); [24.6, 25.1, 25.6].forEach(t => add(t, 'tick', { g: .45 })); add(25.0, 'tap');
  add(T.ekaise, 'swipe'); add(26.3, 'scroll', { dur: 1.4 }); add(27.55, 'shine'); add(29.15, 'tap'); add(29.3, 'scroll', { dur: .7 }); add(29.95, 'tap'); add(29.95, 'tick', { g: .5 });
  add(T.desktop, 'glide'); add(31.2, 'lift'); add(31.35, 'reflow', { dur: .95 }); add(31.8, 'click'); add(32.3, 'whoosh', { dur: 1.4 }); add(33.4, 'scroll', { dur: 1.2 });
  for (let i = 0; i < 12; i++) add(35.35 + i / 12, 'key', { i });
  add(36.44, 'tick', { g: .5 }); add(37.0, 'strike'); add(37.32, 'dive');
  [37.74, 38.06, 38.38, 38.70].forEach((t, i) => add(t, 'cut', { i }));
  add(T.impression, 'press'); add(40.0, 'paperlift'); add(40.3, 'chime'); add(41.0, 'tick', { g: .5 });
  return e.sort((a, b) => a.t - b.t);
}
