import * as THREE from './lib/three.module.js';
import * as T from './toon.js';
import * as P from './paint.js';
import { SHOTS, TOTAL, shotAt, camAt, dofAt, LIGHTS, lightFor, actorsAt, worldAt, fxAt } from './story.js';

const SC = parseFloat(new URLSearchParams(location.hash.slice(1)).get('s') || '1'); const W = Math.round(1080 * SC), H = Math.round(1920 * SC);
const canvas = document.getElementById('c');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: false, preserveDrawingBuffer: true });
renderer.setPixelRatio(1); renderer.setSize(W, H, false);
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.NoToneMapping;

const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(40, W / H, 0.08, 1500);
const rx = (a) => a * Math.PI / 180;

// ---------- materials ----------
const grad = (() => { const d = new Uint8Array([90, 90, 90, 255, 255, 255, 255, 255]); const t = new THREE.DataTexture(d, 2, 1); t.minFilter = t.magFilter = THREE.NearestFilter; t.needsUpdate = true; return t; })();
const toon = (opts) => new THREE.MeshToonMaterial({ gradientMap: grad, ...opts });
const texM = (c, rx_ = 1, ry_ = 1, color = '#ffffff') => toon({ map: P.tex(c, rx_, ry_), color });
const M = {
  plank: texM(P.planks(1), 1, 6), beam: texM(P.beam(2), 1, 2), beamDark: texM(P.beam(3, [28, 36, 30]), 1, 2),
  rot: texM(P.rotten(4), 1, 1), rotB: texM(P.rotten(14), 1, 1),
  stone: texM(P.stone(4), 1, 1), stoneMoss: texM(P.mossy(P.stone(4), 5, 1.2), 1, 1),
  grass: texM(P.grass(6), 40, 40), dirt: texM(P.dirt(7), 6, 30), plaster: texM(P.plaster(8), 1, 1), plaster2: texM(P.plaster(18, 28), 1, 1),
  roof: texM(P.roof(9), 2, 2), marble: texM(P.marble(10), 1, 1), marbleTop: toon({ color: '#ece2cf' }),
  trunk: toon({ color: '#6a4a32' }), cypress: toon({ color: '#3f6b36' }), pine: toon({ color: '#5c8a3c' }), bush: toon({ color: '#6c9a42' }),
  hill: toon({ color: '#7aa64c' }), hillFar: toon({ color: '#86ad60' }), mount: toon({ color: '#8fa7b8' }), snow: toon({ color: '#f4f6fa' }),
  iron: toon({ color: '#5c5a57' }), bronze: toon({ color: '#b08a4a' }), wood: toon({ color: '#7a5434' }), door: toon({ color: '#5a3a24' }),
  window: toon({ color: '#2b2430' }), red: toon({ color: '#b8282b' }),
};
M.banner = new THREE.MeshToonMaterial({ gradientMap: grad, map: P.tex(P.banner()), alphaTest: 0.5, side: THREE.DoubleSide });

// ---------- ink / normal-depth contract ----------
const NOINK = 'noink'; // userData flag: never outlined (cards, fx, water handled specially)
const ndMat = new THREE.ShaderMaterial({
  vertexShader: `varying vec3 vN; varying float vD; void main(){ vN = normalize(normalMatrix*normal); vec4 mv = modelViewMatrix*vec4(position,1.); vD = -mv.z; gl_Position = projectionMatrix*mv; }`,
  fragmentShader: `varying vec3 vN; varying float vD; void main(){ vec3 n = normalize(vN); if(!gl_FrontFacing) n = -n; gl_FragColor = vec4(n*.5+.5, vD); }`,
  side: THREE.DoubleSide,
});
const cardNd = (map) => new THREE.ShaderMaterial({
  uniforms: { map: { value: map } },
  vertexShader: `varying vec2 vUv; varying float vD; void main(){ vUv=uv; vec4 mv = modelViewMatrix*vec4(position,1.); vD=-mv.z; gl_Position=projectionMatrix*mv; }`,
  fragmentShader: `uniform sampler2D map; varying vec2 vUv; varying float vD; void main(){ if(texture2D(map,vUv).a<.5) discard; gl_FragColor=vec4(0.,0.,0.,vD); }`,
  side: THREE.DoubleSide,
});
const waterNd = new THREE.ShaderMaterial({
  vertexShader: `varying float vD; void main(){ vec4 mv = modelViewMatrix*vec4(position,1.); vD=-mv.z; gl_Position=projectionMatrix*mv; }`,
  fragmentShader: `varying float vD; void main(){ gl_FragColor=vec4(.5,1.,.5,vD); }`,
});

// ---------- helpers ----------
const add = (geo, mat, x = 0, y = 0, z = 0, parent = scene, opts = {}) => {
  const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.castShadow = opts.cast ?? true; m.receiveShadow = true; parent.add(m); return m;
};
const box = (w, h, d) => new THREE.BoxGeometry(w, h, d);
const uvScale = (geo, su, sv) => { const uv = geo.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * su, uv.getY(i) * sv); return geo; };
/** box with world-scaled UVs per face (texel density 1 tile per `t` metres) */
const tbox = (w, h, d, t = 2) => {
  const g = box(w, h, d), uv = g.attributes.uv;
  const dims = [[d, h], [d, h], [w, d], [w, d], [w, h], [w, h]];
  for (let f = 0; f < 6; f++) for (let k = 0; k < 4; k++) { const i = f * 4 + k; uv.setXY(i, uv.getX(i) * dims[f][0] / t, uv.getY(i) * dims[f][1] / t); }
  return g;
};

// ---------- sky ----------
const skyU = { top: { value: new THREE.Color() }, hor: { value: new THREE.Color() }, sunDir: { value: new THREE.Vector3() }, sunCol: { value: new THREE.Color() }, sunSize: { value: 0 } };
const sky = new THREE.Mesh(new THREE.SphereGeometry(1200, 32, 16), new THREE.ShaderMaterial({
  uniforms: skyU, side: THREE.BackSide, depthWrite: false, fog: false,
  vertexShader: `varying vec3 vP; void main(){ vP = normalize(position); gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.); }`,
  fragmentShader: `uniform vec3 top, hor, sunDir, sunCol; uniform float sunSize; varying vec3 vP;
    void main(){ float h = clamp(vP.y,0.,1.); vec3 c = mix(hor, top, pow(h, .55)); if(vP.y<0.) c = hor;
      float s = dot(normalize(vP), normalize(sunDir)); c += sunCol * (smoothstep(1.-sunSize, 1.-sunSize*.6, s) + .35*pow(max(s,0.), 24.)*step(.001,sunSize));
      gl_FragColor = vec4(c,1.); }`,
}));
sky.userData.sky = true; scene.add(sky);

// ---------- lights ----------
const hemi = new THREE.HemisphereLight('#ffffff', '#ffffff', 1); scene.add(hemi);
const sun = new THREE.DirectionalLight('#ffffff', 2); sun.castShadow = true;
sun.shadow.mapSize.set(2048, 2048); sun.shadow.bias = -0.0006; sun.shadow.normalBias = 0.03; sun.shadow.radius = 2;
scene.add(sun); scene.add(sun.target);
scene.fog = new THREE.Fog('#ffffff', 40, 600);

// ---------- world: kampung malam, rumah Budi, kamar, loteng ----------
const DECK = 0;
const waterU = { t: { value: 0 }, deep: { value: new THREE.Color('#2f6f8f') }, shal: { value: new THREE.Color('#5fa8bf') }, glint: { value: new THREE.Color('#e9f6ff') } };
const world = new THREE.Group(); scene.add(world);
const rr = P.rng(23);
M.dirt2 = texM(P.dirt(8), 60, 2); M.tile = texM(P.roof(19), 3, 3); M.winLit = toon({ color: '#2b2430' }); M.warm = new THREE.MeshBasicMaterial({ color: '#ffd27a', fog: false });
M.cream = toon({ color: '#e8dcc0' }); M.blanket = toon({ color: '#5a7fc0' }); M.pillow = toon({ color: '#f4f0e6' }); M.papaya = toon({ color: '#f08a2a' }); M.cardbox = toon({ color: '#b8956a' }); M.dark = toon({ color: '#1b1f2a' });
M.moonM = new THREE.MeshBasicMaterial({ color: '#fff6d8', fog: false }); M.wallR = toon({ color: '#e8dcbc' }); M.ceilR = toon({ color: '#f0e8d4' });
const mkBoard = (lines, bg, fr) => { const t = P.tex(P.board(lines, bg, fr), 1, 1); t.wrapS = t.wrapT = THREE.ClampToEdgeWrapping; return new THREE.MeshToonMaterial({ gradientMap: grad, map: t }); };
M.bdPepaya = mkBoard([{ t: 'PEPAYA', size: 170, col: '#ffd94a' }, { t: 'MILIK BUDI', size: 130 }]);
M.bdCicilan = mkBoard([{ t: 'CICILAN', size: 170, col: '#ff6a5a' }, { t: 'BELUM LUNAS', size: 120 }], '#e8dcc0', '#7a5434');
{ const t = P.tex(P.clockFace('03:00'), 1, 1); t.wrapS = t.wrapT = THREE.ClampToEdgeWrapping; M.clock = new THREE.MeshBasicMaterial({ map: t }); }
const mtx = (x, y, z, ry = 0, sx = 1, sy = 1, sz = 1, rx = 0, rz = 0) => new THREE.Matrix4().compose(new THREE.Vector3(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz)), new THREE.Vector3(sx, sy, sz));
const mergeGeos = (items) => {
  let nv = 0, ni = 0;
  items.forEach((it) => { nv += it.geo.attributes.position.count; ni += it.geo.index ? it.geo.index.count : it.geo.attributes.position.count; });
  const pos = new Float32Array(nv * 3), nor = new Float32Array(nv * 3), uv = new Float32Array(nv * 2), col = new Float32Array(nv * 3), idx = new Uint32Array(ni);
  let vo = 0, io = 0; const v = new THREE.Vector3(), nm = new THREE.Matrix3(), c = new THREE.Color();
  for (const it of items) { const g = it.geo, p = g.attributes.position, n = g.attributes.normal, u = g.attributes.uv; nm.getNormalMatrix(it.m); c.set(it.col || '#ffffff');
    for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i).applyMatrix4(it.m); pos.set([v.x, v.y, v.z], (vo + i) * 3); v.fromBufferAttribute(n, i).applyMatrix3(nm).normalize(); nor.set([v.x, v.y, v.z], (vo + i) * 3); if (u) uv.set([u.getX(i), u.getY(i)], (vo + i) * 2); col.set([c.r, c.g, c.b], (vo + i) * 3); }
    if (g.index) for (let i = 0; i < g.index.count; i++) idx[io + i] = g.index.getX(i) + vo; else for (let i = 0; i < p.count; i++) idx[io + i] = vo + i;
    vo += p.count; io += g.index ? g.index.count : p.count; }
  const out = new THREE.BufferGeometry(); out.setAttribute('position', new THREE.BufferAttribute(pos, 3)); out.setAttribute('normal', new THREE.BufferAttribute(nor, 3)); out.setAttribute('uv', new THREE.BufferAttribute(uv, 2)); out.setAttribute('color', new THREE.BufferAttribute(col, 3)); out.setIndex(new THREE.BufferAttribute(idx, 1)); return out;
};

// ===== ground + street + far land =====
add(new THREE.PlaneGeometry(2600, 2600), M.grass, 0, -0.05, 0, world, { cast: false }).rotation.x = -Math.PI / 2; M.grass.map.repeat.set(120, 120);
add(tbox(600, 0.1, 6, 2), M.dirt2, 0, 0.0, 9, world, { cast: false });
{ const hr = P.rng(5); for (let i = 0; i < 30; i++) { const a = hr() * Math.PI * 2, d = 500 + hr() * 700, s = 40 + hr() * 90; add(new THREE.SphereGeometry(1, 14, 8), i % 3 ? M.hillFar : M.hill, Math.cos(a) * d, -s * 0.35, Math.sin(a) * d, world, { cast: false }).scale.set(s * 1.7, s, s * 1.4); }
  for (const [a, d, h] of [[-1.9, 1000, 300], [-1.3, 1100, 230]]) add(new THREE.ConeGeometry(h * 0.85, h, 9), M.mount, Math.cos(a) * d, h / 2 - 8, Math.sin(a) * d, world, { cast: false }); }
// ===== houses =====
const windows = [];
const house = (x, z, w = 8, d = 6.4, rot = 0, tag = null) => {
  const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = rot; world.add(g);
  add(tbox(w, 3.4, d, 2.2), rr() > 0.5 ? M.plaster : M.plaster2, 0, 1.7, 0, g);
  const rf = add(new THREE.ConeGeometry(Math.max(w, d) * 0.82, 2.9, 4), M.tile, 0, 4.85, 0, g); rf.rotation.y = Math.PI / 4; rf.scale.set(w / Math.max(w, d), 1, d / Math.max(w, d));
  add(tbox(1.2, 2.2, 0.14, 1), M.door, 0, 1.1, d / 2 + 0.02, g);
  for (const s of [-1, 1]) windows.push(add(tbox(1.1, 1.0, 0.12, 1), M.winLit, s * (w / 2 - 1.5), 2.0, d / 2 + 0.03, g));
  add(tbox(w + 1.4, 0.22, 2.2, 1), M.cream, 0, 0.11, d / 2 + 1.1, g);
  for (const s of [-1, 1]) add(new THREE.CylinderGeometry(0.12, 0.12, 2.9, 8), M.wood, s * (w / 2 - 0.2), 1.55, d / 2 + 2.0, g);
  add(tbox(w + 1.4, 0.2, 0.3, 1), M.beam, 0, 3.05, d / 2 + 2.05, g);
  return g;
};
const budi = house(0, -2); const rtHouse = house(-15, -2, 7, 6, 0.0); house(16, -3, 8, 6.4); house(-31, -4, 7, 6); house(32, -2, 8, 6.4);
{ // teras Budi: meja + kursi (untuk adegan akhir)
  const t = new THREE.Group(); t.position.set(0, 0, 3.2); world.add(t);
  add(tbox(1.5, 0.08, 0.9, 1), M.wood, 0.9, 0.78, 0.5, t); for (const [x, z] of [[0.3, 0.1], [1.5, 0.1], [0.3, 0.9], [1.5, 0.9]]) add(new THREE.CylinderGeometry(0.05, 0.05, 0.78, 6), M.wood, x, 0.39, z, t);
  add(tbox(0.55, 0.08, 0.55, 1), M.wood, -0.2, 0.5, 0.5, t); add(tbox(0.55, 0.7, 0.08, 1), M.wood, -0.2, 0.85, 0.22, t);
  const bill = new THREE.Mesh(new THREE.PlaneGeometry(0.62, 0.4), M.bdCicilan); bill.position.set(0.9, 0.84, 0.5); bill.rotation.x = -Math.PI / 2 + 0.5; t.add(bill); }
// road lamp + palms
{ const lp = new THREE.Group(); lp.position.set(7, 0, 6.8); world.add(lp); add(new THREE.CylinderGeometry(0.08, 0.1, 5, 8), M.iron, 0, 2.5, 0, lp); add(new THREE.SphereGeometry(0.3, 10, 8), M.warm, 0, 5.1, 0, lp); }
{ const items = [], trunk = new THREE.CylinderGeometry(0.16, 0.24, 1, 7), frond = new THREE.ConeGeometry(0.34, 3.2, 4), rp = P.rng(31);
  const palm = (x, z, h) => { items.push({ geo: trunk, m: mtx(x, h / 2, z, 0, 1, h, 1, 0, (rp() - 0.5) * 0.12), col: '#7a5a3a' });
    for (let k = 0; k < 8; k++) { const a = k / 8 * Math.PI * 2 + rp(); items.push({ geo: frond, m: mtx(x + Math.cos(a) * 1.2, h + 0.1, z + Math.sin(a) * 1.2, -a + Math.PI / 2, 1, 1, 0.5, 0, 1.15), col: ['#3f7a34', '#4f8a3a', '#356a2c'][k % 3] }); } };
  for (let i = 0; i < 40; i++) { const x = (i % 2 ? 1 : -1) * (24 + rp() * 120); palm(x, -8 + rp() * 14 - 20 * (i % 3 === 0), 7 + rp() * 4); }
  [[-7, -8], [8, -9], [-24, -9], [22, -9]].forEach(([x, z]) => palm(x, z, 8));
  const m = new THREE.Mesh(mergeGeos(items), toon({ vertexColors: true, side: THREE.DoubleSide })); m.castShadow = true; m.frustumCulled = false; world.add(m); }
// moon + stars
const moonDisc = add(new THREE.CircleGeometry(22, 40), M.moonM, -50, 120, -330, world, { cast: false }); moonDisc.userData.ndSkip = true; moonDisc.lookAt(0, 20, 60);
const stars = (() => { const items = [], sr = P.rng(77), q = new THREE.PlaneGeometry(1, 1);
  for (let i = 0; i < 260; i++) { const a = sr() * Math.PI * 2, e = 0.12 + sr() * 1.3, d = 1000, s = 2.2 + sr() * 3.2; items.push({ geo: q, m: new THREE.Matrix4().compose(new THREE.Vector3(Math.cos(a) * Math.cos(e) * d, Math.sin(e) * d, Math.sin(a) * Math.cos(e) * d), new THREE.Quaternion(), new THREE.Vector3(s, s, s)) }); }
  const m = new THREE.Mesh(mergeGeos(items), new THREE.MeshBasicMaterial({ color: '#fffbe6', fog: false, side: THREE.DoubleSide })); m.userData.ndSkip = true; m.frustumCulled = false; m.visible = true; scene.add(m); return m; })();

// ===== KAMAR / RUANG (x 96..104, z -3..3), loteng di atasnya =====
const RX = 100;
const room = new THREE.Group(); world.add(room);
add(tbox(8, 0.12, 6, 1.5), M.plank, RX, 0.0, 0, room);                                  // lantai
add(tbox(8, 3.2, 0.2, 2), M.wallR, RX, 1.6, -3, room);                                // dinding belakang
add(tbox(0.2, 3.2, 6, 2), M.wallR, RX - 4, 1.6, 0, room); add(tbox(0.2, 3.2, 6, 2), M.wallR, RX + 4, 1.6, 0, room);
// plafon dengan lubang di (RX+2, -0.2), ukuran 1.1
const HX = RX + 2.0, HZ = -0.2, HS = 1.1;
add(tbox(5.45, 0.16, 3.35, 1.5), M.ceilR, RX - 1.275, 3.28, -1.325, room);   // kiri hingga lubang
add(tbox(1.45, 0.16, 3.35, 1.5), M.ceilR, RX + 3.275, 3.28, -1.325, room);   // kanan lubang
add(tbox(HS, 0.16, 2.25, 1.5), M.ceilR, HX, 3.28, -1.875, room);     // belakang lubang

// pintu plafon (engsel di sisi belakang lubang)
const hatch = new THREE.Group(); hatch.position.set(HX, 3.3, HZ - HS / 2); room.add(hatch);
add(tbox(HS + 0.1, 0.07, HS + 0.1, 1), M.wood, 0, 0, (HS + 0.1) / 2, hatch);
// jendela (rembulan)
for (const [w, h, x, y] of [[1.9, 0.08, 0, 0.74], [1.9, 0.08, 0, -0.74], [0.08, 1.5, 0.94, 0], [0.08, 1.5, -0.94, 0], [0.06, 1.4, 0, 0]]) add(tbox(w, h, 0.1, 1), M.wood, RX - 1.4 + x, 1.9 + y, -2.84, room);
const win = new THREE.Mesh(new THREE.PlaneGeometry(1.76, 1.36), new THREE.MeshBasicMaterial({ color: '#a8c4ff', fog: false })); win.position.set(RX - 1.4, 1.9, -2.87); win.userData.ndSkip = false; room.add(win);
// ranjang
add(tbox(2.5, 0.4, 1.5, 1.2), M.wood, RX - 2.7, 0.22, -2.2, room); add(tbox(2.4, 0.2, 1.4, 1.2), M.pillow, RX - 2.7, 0.52, -2.2, room); add(tbox(0.12, 1.1, 1.6, 1.2), M.wood, RX - 3.95, 0.7, -2.2, room); add(tbox(0.5, 0.18, 0.9, 1), M.pillow, RX - 3.55, 0.7, -2.2, room);
const blanket = add(tbox(1.5, 0.3, 1.3, 1.2), M.blanket, RX - 2.0, 0.66, -1.95, room);
// meja samping + jam digital + lampu
add(tbox(0.7, 0.55, 0.6, 1), M.wood, RX - 0.7, 0.28, -2.55, room); const clk = new THREE.Mesh(new THREE.PlaneGeometry(0.5, 0.25), M.clock); clk.position.set(RX - 0.7, 0.72, -2.24); room.add(clk);
add(new THREE.CylinderGeometry(0.05, 0.07, 0.35, 8), M.wood, RX - 0.45, 0.72, -2.7, room); add(new THREE.SphereGeometry(0.2, 10, 8), M.warm, RX - 0.45, 1.0, -2.7, room);
// lemari + karpet
add(tbox(1.5, 2.3, 0.7, 1.3), M.wood, RX + 3.2, 1.15, -2.55, room); add(tbox(2.4, 0.04, 1.6, 1), toon({ color: '#a84a3a' }), RX + 0.3, 0.07, 0.4, room);
// tangga bambu miring ke lubang plafon
const ladder = new THREE.Group(); room.add(ladder);
{ const top = [HX, 3.2, HZ + HS / 2 + 0.05], bot = [HX, 0.05, 1.9], L = Math.hypot(top[1] - bot[1], top[2] - bot[2]), ang = Math.atan2(bot[2] - top[2], top[1] - bot[1]);
  for (const s of [-0.28, 0.28]) { const rail = add(new THREE.CylinderGeometry(0.05, 0.05, L, 6), M.wood, HX + s, (top[1] + bot[1]) / 2, (top[2] + bot[2]) / 2, ladder); rail.rotation.x = ang; }
  for (let i = 1; i <= 8; i++) { const k = i / 9, rung = add(new THREE.CylinderGeometry(0.035, 0.035, 0.62, 6), M.beam, HX, bot[1] + (top[1] - bot[1]) * k, bot[2] + (top[2] - bot[2]) * k, ladder); rung.rotation.z = Math.PI / 2; } }
// ===== LOTENG (lantai y=3.36) =====
const attic = new THREE.Group(); world.add(attic);
const AY = 3.36;
for (const s of [-1, 1]) { const rf = add(tbox(5.0, 0.1, 6.2, 1.5), M.plank, RX + s * 2.1, AY + 1.5, 0, attic); rf.rotation.z = -s * 0.52; }
add(tbox(8.4, 3.2, 0.2, 2), M.beamDark, RX, AY + 1.6, -3.05, attic);
for (let i = -2; i <= 2; i++) for (const s of [-1, 1]) { const r = add(tbox(0.14, 0.16, 5.0, 1), M.beam, RX + s * 2.0 + 0.0, AY + 1.3, i * 1.2, attic); r.rotation.z = -s * 0.52; r.scale.set(1, 1, 1); r.rotation.x = Math.PI / 2; r.rotation.y = 0; }
add(tbox(0.2, 0.2, 6.2, 1), M.beam, RX, AY + 2.95, 0, attic);
// barang loteng: peti pepaya, kardus, kursi rusak
const crate = new THREE.Group(); crate.position.set(RX - 1.2, AY + 0.0, -1.6); attic.add(crate);
add(tbox(1.0, 0.5, 0.7, 1), M.cardbox, 0, 0.25, 0, crate); for (let i = 0; i < 6; i++) { const pp = add(new THREE.SphereGeometry(1, 10, 8), M.papaya, -0.3 + (i % 3) * 0.3, 0.62 + (i > 2 ? 0.12 : 0), -0.1 + (i > 2 ? 0.2 : 0), crate); pp.scale.set(0.15, 0.24, 0.15); }
{ const lb = new THREE.Mesh(new THREE.PlaneGeometry(0.9, 0.56), M.bdPepaya); lb.position.set(0, 0.28, 0.36); crate.add(lb); }
add(tbox(0.9, 0.8, 0.9, 1), M.cardbox, RX - 2.8, AY + 0.4, -1.8, attic); add(tbox(0.7, 0.6, 0.7, 1), M.cardbox, RX - 2.6, AY + 0.3, -0.7, attic);
add(tbox(0.6, 0.06, 0.6, 1), M.wood, RX - 0.6, AY + 0.45, -2.3, attic); for (const [x, z] of [[-0.25, -0.25], [0.25, -0.25], [-0.25, 0.25]]) add(new THREE.CylinderGeometry(0.03, 0.03, 0.45, 5), M.wood, RX - 0.6 + x, AY + 0.22, -2.3 + z, attic);
// sorot senter (kerucut transparan)
const beamMat = new THREE.MeshBasicMaterial({ color: '#fff3b0', transparent: true, opacity: 0.22, fog: false, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending });
const beam = new THREE.Mesh(new THREE.ConeGeometry(0.7, 1, 24, 1, true), beamMat); beam.userData.ndSkip = true; beam.visible = false; world.add(beam);
const setBeam = (b) => { if (!b) { beam.visible = false; return; } const a = new THREE.Vector3(...b.from), c = new THREE.Vector3(...b.to), d = c.clone().sub(a), L = d.length(); beam.visible = true; beam.position.copy(a.clone().add(c).multiplyScalar(0.5)); beam.scale.set(b.w || 1, L, b.w || 1); beam.quaternion.setFromUnitVectors(new THREE.Vector3(0, -1, 0), d.normalize()); };

const clouds = [];
{ const r = P.rng(90);
  for (let i = 0; i < 14; i++) {
    const c = document.createElement('canvas'); c.width = 600; c.height = 400; const pen = new T.Pen(c.getContext('2d')); pen.ol = 0;
    pen.g.translate(300, 200); pen.g.scale(1.4, 1.2); pen.g.translate(-300, -200); T.fxCloud(pen, i + 1);
    const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 0.667), new THREE.MeshBasicMaterial({ map: P.tex(c), transparent: true, fog: false, depthWrite: false }));
    const a = r() * Math.PI * 2, d = 650 + r() * 250; m.position.set(Math.cos(a) * d, 120 + r() * 160, Math.sin(a) * d); m.scale.setScalar(160 + r() * 140);
    m.userData.ndSkip = true; m.renderOrder = -1; scene.add(m); clouds.push(m);
  } }

// ---------- cards ----------
const CW = 1200, CH = 2000, CM = 2.25; // canvas px, card height in metres (design 600x1000 -> 2.25 m)
const cardGeo = new THREE.PlaneGeometry(CM * 0.6, CM); cardGeo.translate(0, CM / 2 - CM * 0.025, 0);
const blobTex = P.tex(P.radial('20,14,30', 0.6));
class Card {
  constructor(scale = 1) {
    [this.c, this.g] = (() => { const c = document.createElement('canvas'); c.width = CW; c.height = CH; return [c, c.getContext('2d')]; })();
    this.t = new THREE.CanvasTexture(this.c); this.t.colorSpace = THREE.SRGBColorSpace; this.t.anisotropy = 4;
    this.mat = new THREE.MeshBasicMaterial({ map: this.t, transparent: true, alphaTest: 0.02, side: THREE.DoubleSide, fog: true });
    this.mesh = new THREE.Mesh(cardGeo, this.mat); this.mesh.userData.nd = cardNd(this.t); this.mesh.castShadow = true;
    this.mesh.customDepthMaterial = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, map: this.t, alphaTest: 0.5 });
    this.blob = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: blobTex, transparent: true, depthWrite: false, fog: true }));
    this.blob.rotation.x = -Math.PI / 2; this.blob.userData.ndSkip = true; this.blob.renderOrder = 1;
    scene.add(this.mesh); scene.add(this.blob); this.key = ''; this.mesh.visible = this.blob.visible = false;
  }
  draw(key, fn) {
    if (key === this.key) return; this.key = key;
    const g = this.g; g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, CW, CH); g.setTransform(CW / 600, 0, 0, CH / 1000, 0, 0);
    const p = new T.Pen(g); fn(p); this.t.needsUpdate = true;
  }
}
const cards = []; const getCard = (i) => cards[i] || (cards[i] = new Card());

// ---------- render targets & post ----------
const rtColor = new THREE.WebGLRenderTarget(W, H, { samples: 4, type: THREE.HalfFloatType });
const rtNd = new THREE.WebGLRenderTarget(W, H, { type: THREE.HalfFloatType, minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter });
const rtInk = new THREE.WebGLRenderTarget(W, H, { type: THREE.HalfFloatType });
const fsCam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1), fsGeo = new THREE.PlaneGeometry(2, 2);
const fs = (mat) => { const s = new THREE.Scene(); s.add(new THREE.Mesh(fsGeo, mat)); return s; };
const inkU = { col: { value: rtColor.texture }, nd: { value: rtNd.texture }, res: { value: new THREE.Vector2(W, H) }, px: { value: 1.6 }, fogCol: { value: new THREE.Color() },
  sat: { value: 1.08 }, lift: { value: new THREE.Color(0, 0, 0) }, gain: { value: new THREE.Color(1, 1, 1) }, vig: { value: 0.22 }, flash: { value: 0 } };
const inkScene = fs(new THREE.ShaderMaterial({ uniforms: inkU, vertexShader: `varying vec2 vUv; void main(){ vUv=uv; gl_Position=vec4(position.xy,0.,1.); }`,
  fragmentShader: `uniform sampler2D col, nd; uniform vec2 res; uniform float px, sat, vig, flash; uniform vec3 fogCol, lift, gain; varying vec2 vUv;
  float edgeAt(vec2 uv, float r){
    vec4 c = texture2D(nd, uv); if (dot(c.rgb,c.rgb) < .01) return 0.; float d = c.a; vec3 n = c.rgb*2.-1.;
    float e = 0.; float rr = r * clamp(7./d, .62, 1.25);
    for (int i=0;i<16;i++){ float a = float(i)*.785398 + (i>7 ? .39 : 0.); float k = i>7 ? .5 : 1.;
      vec2 o = vec2(cos(a), sin(a))*rr*k/res; vec4 s = texture2D(nd, uv+o);
      float ds = s.a; bool card = dot(s.rgb,s.rgb) < .01;
      if (card && ds > 0.) continue;            // character cards: never outlined by the world ink
      if (card) ds = 1e4;                        // sky
      vec3 ns = s.rgb*2.-1.;
      e = max(e, smoothstep(.006, .02, (ds - d)/d));                           // depth jump, near side only
      if (!card && abs(ds-d)/d < .06) e = max(e, smoothstep(.88, .72, dot(n, ns)) * .9); // crease
    }
    return e * (1. - smoothstep(140., 520., d)*.8);
  }
  void main(){
    vec3 c = texture2D(col, vUv).rgb;
    float e = edgeAt(vUv, px);
    c = mix(c, vec3(.012,.01,.014), e);
    if (flash < -0.5) c = vec3(e);
    float l = dot(c, vec3(.299,.587,.114)); c = mix(vec3(l), c, sat);
    c = c*gain + lift;
    vec2 q = vUv-.5; c *= 1. - vig*dot(q*vec2(1.,.75), q*vec2(1.,.75))*2.2;
    c = mix(c, vec3(1.), flash);
    gl_FragColor = vec4(c,1.); }` }));
const dofU = { src: { value: rtInk.texture }, nd: { value: rtNd.texture }, res: { value: new THREE.Vector2(W, H) }, focus: { value: 5 }, cinf: { value: 0 }, near: { value: 1 } };
const dofScene = fs(new THREE.ShaderMaterial({ uniforms: dofU, vertexShader: `varying vec2 vUv; void main(){ vUv=uv; gl_Position=vec4(position.xy,0.,1.); }`,
  fragmentShader: `uniform sampler2D src, nd; uniform vec2 res; uniform float focus, cinf, near; varying vec2 vUv;
  float coc(vec2 uv){ float d = texture2D(nd, uv).a; if (d <= 0.) d = 2000.; float k = 1. - focus/d; return k > 0. ? cinf*k : min(-k*cinf*near, cinf*1.4); }
  void main(){
    float c0 = coc(vUv);
    if (cinf < .5 || c0 < .6) { gl_FragColor = linearToOutputTexel(vec4(texture2D(src, vUv).rgb, 1.)); return; }
    vec3 acc = vec3(0.); float wsum = 0.;
    for (int i=0;i<48;i++){ float fi = float(i); float r = sqrt((fi+.5)/48.); float a = fi*2.39996;
      vec2 o = vec2(cos(a), sin(a))*r*c0/res; float cs = coc(vUv+o);
      float w = smoothstep(r*c0-1.5, r*c0+.5, cs + .5);
      acc += texture2D(src, vUv+o).rgb*w; wsum += w; }
    gl_FragColor = linearToOutputTexel(vec4(acc/max(wsum,1e-3), 1.)); }` }));
// final copy with sRGB handled by the renderer output (we render to screen with linear->sRGB in the shader chunk)
dofScene.children[0].material.toneMapped = false;

// ---------- per-frame state ----------
const tmpV = new THREE.Vector3();
function applyLight(L, f) {
  hemi.color.set(L.sky); hemi.groundColor.set(L.ground); hemi.intensity = L.hemi;
  sun.color.set(L.sun); sun.intensity = L.sunI;
  scene.fog.color.set(L.fog); scene.fog.near = L.fogNear; scene.fog.far = L.fogFar;
  skyU.top.value.set(L.skyTop); skyU.hor.value.set(L.skyHor); skyU.sunCol.value.set(L.sunDisc || '#000'); skyU.sunSize.value = L.sunSize || 0;
  inkU.sat.value = L.sat; inkU.gain.value.set(L.gain || '#ffffff'); inkU.lift.value.set(L.lift || '#000000');
  waterU.deep.value.set(L.waterDeep); waterU.shal.value.set(L.waterShal); waterU.glint.value.set(L.glint);
}
function placeSun(L, focus) {
  // sun direction from azimuth/elevation in world space
  const az = rx(L.az), el = rx(L.el); tmpV.set(Math.cos(el) * Math.cos(az), Math.sin(el), Math.cos(el) * Math.sin(az));
  skyU.sunDir.value.copy(tmpV);
  sun.position.copy(focus).addScaledVector(tmpV, 80); sun.target.position.copy(focus);
  const ext = L.shadowExt || 30, sc = sun.shadow.camera; sc.left = -ext; sc.right = ext; sc.top = ext; sc.bottom = -ext; sc.near = 1; sc.far = 200; sc.updateProjectionMatrix();
}

function worldState(S, f) {
  hatch.rotation.x = -(S.hatch ?? 0) * 1.75;
  M.winLit.color.set(S.lit ? '#ffd27a' : '#2b2430');
  stars.visible = S.stars !== false; moonDisc.visible = S.stars !== false;
  setBeam(S.beam);
  blanket.visible = S.blanket !== false;
  waterU.t.value = f / 30;
}

function drawActors(list, cam) {
  cards.forEach((c) => { c.mesh.visible = c.blob.visible = false; });
  list.forEach((a, i) => {
    const c = getCard(i);
    c.draw(a.key, a.draw);
    c.mesh.visible = true; c.mesh.position.set(a.x, a.y, a.z);
    const s = a.s || 1; c.mesh.scale.set(s * (a.flip ? -1 : 1), s, s);
    c.mesh.rotation.set(0, Math.atan2(cam.position.x - a.x, cam.position.z - a.z) + (a.yaw || 0), a.roll || 0);
    c.mat.color.set(a.tint || '#ffffff'); c.mat.opacity = a.alpha ?? 1;
    c.mesh.castShadow = a.shadow !== false;
    c.mesh.renderOrder = a.order || 2;
    if (a.blob !== false && a.y < DECK + 0.5) { c.blob.visible = true; c.blob.position.set(a.x, (a.ground ?? DECK) + 0.02, a.z); c.blob.scale.set(0.95 * s, 0.6 * s, 1); }
  });
}


const swapForNd = (on) => {
  scene.traverse((o) => {
    if (!o.isMesh) return;
    if (on) {
      o.userData.mat0 = o.material;
      if (o.userData.ndSkip) { o.userData.vis0 = o.visible; o.visible = false; return; }
      if (o === sky || o.userData.sky) { o.userData.vis0 = o.visible; o.visible = false; return; }
      o.material = o.userData.nd || ndMat;
    } else {
      o.material = o.userData.mat0; if (o.userData.vis0 !== undefined) { o.visible = o.userData.vis0; delete o.userData.vis0; }
    }
  });
};

window.renderFrame = (f) => {
  const S = shotAt(f), L = lightFor(S, f), C = camAt(f);
  applyLight(L, f);
  camera.position.set(...C.pos); camera.up.set(0, 1, 0); camera.lookAt(...C.look); camera.rotateZ(rx(C.roll || 0));
  camera.fov = C.fov; camera.updateProjectionMatrix(); camera.updateMatrixWorld();
  const W_ = worldAt(f); worldState(W_, f);
  placeSun(L, new THREE.Vector3(...(C.shadowAt || C.look)));
  drawActors([...actorsAt(f, T), ...fxAt(f, T)], camera);
  sky.position.copy(camera.position);
  for (const c of clouds) c.quaternion.copy(camera.quaternion);
  // pass A: colour
  renderer.setRenderTarget(rtColor); renderer.setClearColor(0x000000, 1); renderer.clear(); renderer.render(scene, camera);
  // pass B: normal + depth
  const fog = scene.fog; scene.fog = null; const sm = renderer.shadowMap.enabled; renderer.shadowMap.enabled = false; renderer.shadowMap.autoUpdate = false;
  swapForNd(true); renderer.setRenderTarget(rtNd); renderer.setClearColor(0x000000, 0); renderer.clear(); renderer.render(scene, camera); swapForNd(false);
  scene.fog = fog; renderer.shadowMap.enabled = sm; renderer.shadowMap.autoUpdate = true;
  if (window.DEBUG_ND) { const dm = new THREE.MeshBasicMaterial({ map: rtNd.texture }); const ds = fs(dm); renderer.setRenderTarget(null); renderer.render(ds, fsCam); return true; }
  // ink + grade
  const D = dofAt(f);
  inkU.px.value = 2.5; inkU.flash.value = window.DEBUG_E ? -1 : (C.flash || 0); inkU.vig.value = L.vig ?? 0.22;
  renderer.setRenderTarget(rtInk); renderer.render(inkScene, fsCam);
  // lens
  dofU.focus.value = D.focus; dofU.cinf.value = D.cinf; dofU.near.value = D.near ?? 1;
  renderer.setRenderTarget(null); renderer.render(dofScene, fsCam);
  return true;
};
window.TOTAL = TOTAL;
window.ready = true;
