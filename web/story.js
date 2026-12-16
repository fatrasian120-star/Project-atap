// "Suara Langkah di Atap" (horor komedi) — ikut voice.mp3 (81.95 s, 30 fps, 2459 frame). Timing kata: work/phrases.json
import { camFromKeys, M, idle, blinkAt, q } from './motion.js';
export const FPS = 30, TOTAL = 2459, DECK = 0;
const RX = 100, HX = 102, AY = 3.36;
export const SHOTS = [
  { id: 'ext', a: 0, b: 44, light: 'night' }, { id: 'roof', a: 45, b: 105, light: 'night' }, { id: 'alone', a: 106, b: 166, light: 'room' },
  { id: 'tuk', a: 167, b: 248, light: 'room' }, { id: 'pelan', a: 249, b: 332, light: 'room' }, { id: 'gender', a: 333, b: 408, light: 'room' },
  { id: 'kunti', a: 409, b: 503, light: 'room' }, { id: 'brak', a: 504, b: 557, light: 'room' }, { id: 'doa', a: 558, b: 629, light: 'room' },
  { id: 'lagu', a: 630, b: 678, light: 'room' }, { id: 'rumus', a: 679, b: 735, light: 'room' }, { id: 'gagal', a: 736, b: 795, light: 'room' },
  { id: 'telp', a: 796, b: 856, light: 'night' }, { id: 'datang', a: 857, b: 943, light: 'night' }, { id: 'bambu', a: 944, b: 1082, light: 'night' },
  { id: 'tangga', a: 1083, b: 1198, light: 'room' }, { id: 'duluan', a: 1199, b: 1237, light: 'room' }, { id: 'naik', a: 1238, b: 1302, light: 'room' },
  { id: 'plafon', a: 1303, b: 1378, light: 'room' }, { id: 'hitung', a: 1379, b: 1449, light: 'room' }, { id: 'buka', a: 1450, b: 1522, light: 'room' },
  { id: 'mata', a: 1523, b: 1604, light: 'attic' }, { id: 'jerit', a: 1605, b: 1660, light: 'room' }, { id: 'lempar', a: 1661, b: 1772, light: 'room' },
  { id: 'musang', a: 1773, b: 1826, light: 'attic' }, { id: 'malam', a: 1827, b: 1928, light: 'attic' }, { id: 'pepaya', a: 1929, b: 2026, light: 'attic' },
  { id: 'toleh', a: 2027, b: 2110, light: 'attic' }, { id: 'berisik', a: 2111, b: 2177, light: 'attic' }, { id: 'pagi', a: 2178, b: 2310, light: 'dawn' },
  { id: 'cicilan', a: 2311, b: 2458, light: 'dawn' },
];
export const shotAt = (f) => SHOTS.find((s) => f >= s.a && f <= s.b) || SHOTS[SHOTS.length - 1];
const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
export const smooth = (t) => { t = clamp(t); return t * t * t * (t * (t * 6 - 15) + 10); };
const lerp = (a, b, t) => a + (b - a) * t;
const ramp = (f, a, b) => clamp((f - a) / (b - a));
const hex = (s) => [1, 3, 5].map((i) => parseInt(s.slice(i, i + 2), 16));
const mixHex = (a, b, t) => '#' + hex(a).map((v, i) => Math.round(lerp(v, hex(b)[i], t)).toString(16).padStart(2, '0')).join('');

export const LIGHTS = {
  night: { az: 100, el: 34, sky: '#6a82c4', ground: '#34406a', hemi: 1.3, sun: '#c0d4ff', sunI: 2.1, fog: '#22346a', fogNear: 30, fogFar: 420, skyTop: '#0a1636', skyHor: '#34498c', sat: 1.0, gain: '#e8f0ff', waterDeep: '#1c3a5c', waterShal: '#3a6a8c', glint: '#bcd8ff', vig: 0.3, shadowExt: 18 },
  room: { az: 70, el: 60, sky: '#fff0d8', ground: '#a08a70', hemi: 2.0, sun: '#c8d4ff', sunI: 0.9, fog: '#2a2433', fogNear: 25, fogFar: 200, skyTop: '#101830', skyHor: '#2a2e50', sat: 1.08, gain: '#fff0dc', waterDeep: '#1c3a5c', waterShal: '#3a6a8c', glint: '#bcd8ff', vig: 0.3, shadowExt: 8 },
  attic: { az: 70, el: 60, sky: '#aab8e8', ground: '#5a4a44', hemi: 0.85, sun: '#9aa8e0', sunI: 0.5, fog: '#0c0e16', fogNear: 6, fogFar: 70, skyTop: '#05060c', skyHor: '#10121c', sat: 0.95, gain: '#e6ecff', waterDeep: '#1c3a5c', waterShal: '#3a6a8c', glint: '#bcd8ff', vig: 0.5, shadowExt: 6 },
  dawn: { az: 100, el: 9, sky: '#d0b8e0', ground: '#8a6a5a', hemi: 1.15, sun: '#ffb878', sunI: 2.6, fog: '#f0c4a4', fogNear: 50, fogFar: 600, skyTop: '#6a7ac8', skyHor: '#ffc890', sunDisc: '#fff0c8', sunSize: 0.0, sat: 1.12, gain: '#fff2e2', waterDeep: '#3d5a86', waterShal: '#d99a6e', glint: '#ffe2a8', vig: 0.24, shadowExt: 20 },
};
export const lightFor = (S, f) => ({ ...LIGHTS[S.light] });

// ---------- cameras ----------
const BED = [RX - 3.0, 1.35, -2.1];
const CAMS = {
  ext: [{ f: 0, pos: [7, 10, 24], look: [0, 4, -2], fov: 46 }, { f: 44, pos: [3.5, 6, 18], look: [0, 3.6, -2], fov: 42 }],
  roof: [{ f: 45, pos: [6, 6.4, 9.5], look: [0, 5.2, -1], fov: 38 }, { f: 105, pos: [3.4, 6.0, 7.2], look: [0, 5.0, -1], fov: 34 }],
  alone: [{ f: 106, pos: [RX + 0.6, 1.5, 2.9], look: [RX - 2.0, 0.9, -2.2], fov: 52 }, { f: 166, pos: [RX + 0.4, 1.5, 2.6], look: [RX - 2.2, 1.0, -2.2], fov: 48 }],
  tuk: [{ f: 167, pos: [RX - 2.4, 1.55, 0.7], look: BED, fov: 32 }, { f: 248, pos: [RX - 2.6, 1.55, 0.2], look: BED, fov: 28 }],
  pelan: [{ f: 249, pos: [RX - 1.2, 0.9, 1.0], look: [RX - 3.2, 2.5, -1.5], fov: 62 }, { f: 332, pos: [RX - 1.2, 0.9, 1.0], look: [RX + 1.2, 2.6, -1.5], fov: 62 }],
  gender: [{ f: 333, pos: [RX - 2.2, 1.6, 1.0], look: [RX - 2.6, 1.6, -2.1], fov: 40 }, { f: 408, pos: [RX - 2.4, 1.6, 0.4], look: [RX - 2.6, 1.7, -2.1], fov: 36 }],
  kunti: [{ f: 409, pos: [RX - 2.2, 1.6, 1.0], look: [RX - 2.6, 1.6, -2.1], fov: 40 }, { f: 503, pos: [RX - 2.4, 1.55, 0.6], look: [RX - 2.6, 1.7, -2.1], fov: 36 }],
  brak: [{ f: 504, pos: [RX + 0.8, 1.3, 2.4], look: [HX - 0.2, 2.9, -0.2], fov: 46 }, { f: 557, pos: [RX + 1.0, 1.3, 2.2], look: [HX - 0.2, 3.0, -0.2], fov: 42 }],
  doa: [{ f: 558, pos: [RX - 2.4, 1.5, 0.8], look: BED, fov: 30 }, { f: 629, pos: [RX - 2.6, 1.5, 0.4], look: BED, fov: 27 }],
  lagu: [{ f: 630, pos: [RX - 1.4, 1.5, 1.6], look: [RX - 2.8, 1.5, -2.1], fov: 42 }, { f: 678, pos: [RX - 1.8, 1.5, 1.2], look: [RX - 2.8, 1.5, -2.1], fov: 38 }],
  rumus: [{ f: 679, pos: [RX - 1.2, 1.5, 1.6], look: [RX - 2.6, 1.6, -2.1], fov: 44 }, { f: 735, pos: [RX - 1.6, 1.5, 1.2], look: [RX - 2.6, 1.6, -2.1], fov: 40 }],
  gagal: [{ f: 736, pos: [RX + 0.4, 1.45, 2.8], look: [RX - 2.2, 1.0, -2.2], fov: 50 }, { f: 795, pos: [RX - 0.4, 1.4, 2.4], look: [RX - 2.8, 1.1, -2.2], fov: 40 }],
  telp: [{ f: 796, pos: [-10.5, 1.7, 9.5], look: [-15, 1.3, 2.4], fov: 40 }, { f: 856, pos: [-11.5, 1.6, 7.5], look: [-15, 1.3, 2.4], fov: 34 }],
  datang: [{ f: 857, pos: [-9, 1.4, 12.5], look: [-10, 1.2, 7.4], fov: 46 }, { f: 943, pos: [-1.0, 1.5, 12.5], look: [-2.0, 1.2, 6.5], fov: 44 }],
  bambu: [{ f: 944, pos: [1.4, 1.6, 8.0], look: [1.4, 1.4, 2.8], fov: 36 }, { f: 1082, pos: [1.6, 1.5, 6.4], look: [1.5, 1.4, 2.8], fov: 30 }],
  tangga: [{ f: 1083, pos: [RX - 0.2, 1.6, 3.9], look: [HX, 1.5, 1.4], fov: 58 }, { f: 1198, pos: [RX + 0.4, 1.6, 4.0], look: [HX, 1.5, 1.4], fov: 52 }],
  duluan: [{ f: 1199, pos: [HX + 0.3, 1.5, 4.6], look: [HX + 0.15, 1.3, 2.4], fov: 40 }, { f: 1237, pos: [HX + 0.3, 1.5, 4.4], look: [HX + 0.15, 1.3, 2.4], fov: 36 }],
  naik: [{ f: 1238, pos: [RX + 0.4, 1.1, 3.8], look: [HX, 1.0, 1.8], fov: 54 }, { f: 1302, pos: [RX + 0.6, 2.4, 3.2], look: [HX, 3.1, 0.6], fov: 50 }],
  plafon: [{ f: 1303, pos: [HX - 1.6, 2.1, 3.9], look: [HX, 3.1, 0.6], fov: 48 }, { f: 1378, pos: [HX - 1.3, 2.2, 3.5], look: [HX, 3.2, 0.5], fov: 42 }],
  hitung: [{ f: 1379, pos: [HX - 1.3, 2.2, 3.5], look: [HX, 3.3, 0.5], fov: 42 }, { f: 1449, pos: [HX - 1.0, 2.3, 3.0], look: [HX, 3.5, 0.4], fov: 36 }],
  buka: [{ f: 1450, pos: [HX - 1.0, 2.3, 3.0], look: [HX, 3.5, 0.4], fov: 38 }, { f: 1522, pos: [HX - 0.8, 2.4, 2.6], look: [HX, 3.9, 0.2], fov: 42 }],
  mata: [{ f: 1523, pos: [HX + 0.2, 3.9, 0.8], look: [RX - 0.35, AY + 0.4, -1.5], fov: 50 }, { f: 1604, pos: [HX - 0.3, 3.85, 0.2], look: [RX - 0.35, AY + 0.4, -1.5], fov: 34 }],
  jerit: [{ f: 1605, pos: [HX - 0.8, 3.4, 1.7], look: [HX, 3.1, 0.5], fov: 32 }, { f: 1660, pos: [HX - 0.7, 3.4, 1.5], look: [HX, 3.1, 0.5], fov: 26 }],
  lempar: [{ f: 1661, pos: [RX + 0.4, 2.0, 3.6], look: [HX, 1.9, 1.0], fov: 56 }, { f: 1772, pos: [RX + 0.6, 2.0, 3.4], look: [HX, 1.9, 1.0], fov: 52 }],
  musang: [{ f: 1773, pos: [HX - 0.2, 3.9, 0.3], look: [RX - 0.35, AY + 0.4, -1.5], fov: 36 }, { f: 1826, pos: [HX - 0.7, 3.9, -0.4], look: [RX - 0.35, AY + 0.4, -1.5], fov: 26 }],
  malam: [{ f: 1827, pos: [HX + 0.3, 4.0, 0.6], look: [RX - 1.6, AY + 0.6, -1.9], fov: 56 }, { f: 1928, pos: [HX - 0.2, 4.2, 0.2], look: [RX - 1.0, AY + 0.5, -1.8], fov: 50 }],
  pepaya: [{ f: 1929, pos: [RX + 0.5, AY + 0.8, 0.0], look: [RX - 0.7, AY + 0.45, -1.5], fov: 40 }, { f: 2026, pos: [RX + 0.2, AY + 0.7, -0.4], look: [RX - 0.6, AY + 0.45, -1.5], fov: 32 }],
  toleh: [{ f: 2027, pos: [RX + 0.2, AY + 0.7, -0.4], look: [RX - 0.4, AY + 0.45, -1.5], fov: 32 }, { f: 2110, pos: [RX - 0.0, AY + 0.65, -0.7], look: [RX - 0.4, AY + 0.45, -1.5], fov: 24 }],
  berisik: [{ f: 2111, pos: [RX - 1.2, AY + 0.9, -1.6], look: [RX + 0.9, AY + 0.6, 0.3], fov: 56 }, { f: 2177, pos: [RX - 1.0, AY + 0.9, -1.6], look: [RX + 0.6, AY + 0.6, 0.3], fov: 50 }],
  pagi: [{ f: 2178, pos: [4.6, 1.6, 11], look: [0.4, 1.3, 3.8], fov: 42 }, { f: 2310, pos: [2.4, 1.7, 8.6], look: [0.2, 1.3, 3.8], fov: 36 }],
  cicilan: [{ f: 2311, pos: [1.2, 1.6, 6.6], look: [0.9, 0.9, 3.8], fov: 32 }, { f: 2380, pos: [1.2, 1.7, 7.0], look: [0.6, 1.0, 3.8], fov: 34 }, { f: 2458, pos: [0.8, 3.4, 13], look: [0.6, 3.4, 0.5], fov: 48 }],
};
const KICKS = { brak: [{ f: 504, a: 0.4 }], jerit: [{ f: 1610, a: 0.35 }], lempar: [{ f: 1700, a: 0.3 }], kunti: [{ f: 488, a: 0.35 }], mata: [{ f: 1525, a: 0.25 }] };
export const camAt = (f) => {
  const S = shotAt(f), c = camFromKeys(CAMS[S.id], f, { kicks: KICKS[S.id] || [], creep: 0.0006 });
  c.shadowAt = c.look;
  c.flash = (f - S.a >= 0 && f - S.a < 5 && f > 0 && ['pagi', 'cicilan'].includes(S.id)) ? 0.85 * (1 - (f - S.a) / 5) : 0;
  if (f >= 1523 && f < 1527) c.flash = Math.max(c.flash, 0.5);
  return c;
};
export const dofAt = (f) => { const C = camAt(f), d = Math.hypot(C.look[0] - C.pos[0], C.look[1] - C.pos[1], C.look[2] - C.pos[2]); return { focus: d, cinf: C.fov < 33 ? 12 : C.fov < 44 ? 5 : 0, near: 1 }; };

// ---------- world state ----------
export const worldAt = (f) => {
  const S = shotAt(f), W = { hatch: 0, lit: true, stars: true, beam: null, blanket: true };
  if (f < 1450) W.hatch = f > 1379 && f < 1450 ? 0.02 * Math.sin(f * 1.3) : (f > 504 && f < 557 ? 0.04 * Math.sin(f * 1.7) : 0);
  if (f >= 1450) W.hatch = smooth(ramp(f, 1450, 1490));
  if (S.id === 'pagi' || S.id === 'cicilan') { W.stars = false; W.lit = false; }
  if (f >= 1450 && f < 2178) W.beam = f < 1523 ? { from: [HX - 0.1, 3.2, 1.0], to: [HX, 3.9, -0.3], w: 0.5 } : { from: [HX - 0.2, 3.65, 0.6], to: [RX - 0.4, AY + 0.4, -1.5], w: 0.55 };
  return W;
};

// ---------- actors ----------
const R = (T, who, o, pos, extra = {}) => ({ key: who + JSON.stringify(o), draw: (p) => T.romanFront(p, who, o), x: pos[0], y: pos[1], z: pos[2], s: 0.8, ...extra });
const MUS = (T, o, pos, extra = {}) => ({ key: 'mus' + JSON.stringify(o), draw: (p) => T.musangFront(p, o), x: pos[0], y: pos[1], z: pos[2], s: 0.5, ...extra });
const PROP = (T, fn, pos, s, extra = {}) => ({ key: 'prop' + fn + Math.round(s * 100), draw: (p) => T[fn](p), x: pos[0], y: pos[1], z: pos[2], s, blob: false, shadow: false, order: 5, ...extra });
const tintFor = (S) => ({ night: '#a8b8ec', room: '#ffe6c4', attic: '#7c86a8', dawn: '#ffe0c8' }[S.light] || '#ffffff');
const bl = blinkAt;
export const actorsAt = (f, T) => {
  const S = shotAt(f), out = [], tint = tintFor(S), t = f / 30;
  const id = (seed) => idle(f, seed);
  const man = (who, seed, o, pos, extra = {}) => { const i = id(seed); out.push(R(T, who, { seed, blink: bl(f, seed), bob: q(i.bob, 3), tilt: q(i.tilt, 1), headTilt: q(i.headTilt, 1), facing: 1, ...o }, pos, { tint, ...extra })); };
  const budi = (o, pos = [RX - 3.0, -0.15, -2.1], extra = {}) => man('budi', 3, o, pos, { blob: false, ...extra });
  switch (S.id) {
    case 'roof': { const x = -2.6 + ((f - 45) * 0.1) % 5.4; out.push(MUS(T, { walk: q(((f - 45) / 14) % 1, 2), tail: q(((f - 45) / 30) % 1, 2) }, [x, 4.55, 0.4], { s: 0.46, blob: false, tint: '#1a1f30' })); break; }
    case 'alone': budi({ expr: 'neutral', look: 0, L: 'hang', R: 'hang' }); break;
    case 'tuk': { const surprise = f > 217; budi({ expr: surprise ? 'nervous' : 'neutral', look: q(-0.3 * ramp(f, 210, 225), 1), L: 'belly', R: 'belly' }); break; }
    case 'pelan': budi({ expr: 'nervous', look: q(Math.sin((f - 249) * 0.08) * 0.9, 1), headTilt: q(Math.sin((f - 249) * 0.08) * 6, 1), L: 'belly', R: 'belly' }, [RX - 3.0, -0.15, -2.1], { s: 0.8 }); break;
    case 'gender': budi({ expr: 'shock', L: 'belly', R: 'belly' }); break;
    case 'kunti': budi({ expr: f > 486 ? 'shock' : 'nervous', L: 'belly', R: 'belly' }); break;
    case 'brak': budi({ expr: 'shock', L: 'cheek', R: 'cheek', look: q(-0.3, 1) }); break;
    case 'doa': budi({ expr: 'pained', L: 'belly', R: 'belly', headTilt: q(Math.sin(f * 0.4) * 3, 1) }); break;
    case 'lagu': budi({ expr: 'stern', L: 'temple', R: 'hang' }); break;
    case 'rumus': budi({ expr: 'dazed', L: 'cheek', R: 'hang' }); break;
    case 'gagal': budi({ expr: 'pained', L: 'hang', R: 'hang', tilt: q(3 + ramp(f, 740, 770) * 5, 1), look: q(Math.sin(f * 0.1) * 0.4, 1) }); break;
    case 'telp': { const wake = f > 838; man('rt', 11, { expr: wake ? 'shock' : 'snore', blink: wake ? 0 : 1, L: wake ? 'cheek' : 'belly', R: 'belly', tilt: wake ? 0 : 4 }, [-15, 0.2, 2.3], { s: 0.86 }); if (!wake) out.push(PROP(T, 'propHp', [-14.3, 1.0, 2.5], 0.16, { y: 0.95 + Math.sin(f * 1.4) * 0.03 })); break; }
    case 'datang': { const k = ramp(f, 857, 943), x = lerp(-11, -2.0, k); man('rt', 12, { expr: 'stubborn', L: 'hang', R: 'hang', step: q(((f - 857) / 18) % 1, 2), facing: 1 }, [x, 0, 7.4], { s: 0.86 }); out.push(PROP(T, 'propBambu', [x + 0.7, 0.0, 7.4], 0.78)); out.push(PROP(T, 'propSenter', [x - 0.45, 0.75, 7.5], 0.2)); budi({ expr: 'relief', R: 'wave', wv: q(f * 0.3, 1), L: 'hang' }, [0.2, 0.15, 2.4], { blob: true }); break; }
    case 'bambu': { man('rt', 13, { expr: f > 1000 ? 'grin' : 'stubborn', L: 'hip', R: 'up', facing: -1 }, [1.5, 0.0, 3.0], { s: 0.9 }); out.push(PROP(T, 'propBambu', [2.2, 0, 3.0], 0.85)); budi({ expr: 'nervous', facing: 1 }, [0.1, 0.15, 2.3], { blob: true }); break; }
    case 'tangga': { man('rt', 14, { expr: 'stubborn', L: 'hip', R: 'hip', facing: 1 }, [HX + 0.95, 0, 2.5], { s: 0.86 }); out.push(PROP(T, 'propBambu', [HX + 1.55, 0, 2.5], 0.82)); budi({ expr: 'nervous', facing: -1 }, [HX - 0.3, 0, 2.4], { blob: true }); break; }
    case 'duluan': { const push = f > 1215 ? 1 : 0; man('rt', 15, { expr: push ? 'grin' : 'stubborn', L: 'point', R: 'hip', facing: -1 }, [HX + 0.65, 0, 2.5], { s: 0.9 }); budi({ expr: 'pained', facing: 1, tilt: q(push * -6, 1) }, [HX - 0.35 - push * 0.1, 0, 2.4], { blob: true, s: 0.82 }); break; }
    case 'naik': { const k = ramp(f, 1244, 1298), z = (kk) => 1.9 - 1.55 * kk, y = (kk) => 0.05 + 3.15 * kk; man('rt', 16, { expr: 'nervous', R: 'reach', L: 'hang', facing: 1 }, [HX, y(Math.max(0, k - 0.28)) + 0, z(Math.max(0, k - 0.28)) + 0.55], { s: 0.8, blob: false }); budi({ expr: 'nervous', R: 'reach', L: 'hang', facing: 1 }, [HX, y(k) + 0.0, z(k) + 0.55], { blob: false, s: 0.8 }); break; }
    case 'plafon': { man('rt', 17, { expr: 'nervous', R: 'reach', facing: 1 }, [HX, 1.5, 1.2], { s: 0.8, blob: false }); budi({ expr: 'shock', R: 'lift', L: 'hang', look: 0 }, [HX, 2.9, 0.62], { s: 0.8, blob: false }); break; }
    case 'hitung': { man('rt', 18, { expr: 'nervous', R: 'reach', facing: 1 }, [HX, 1.5, 1.2], { s: 0.8, blob: false }); budi({ expr: 'nervous', R: 'lift', L: 'hang' }, [HX, 2.9, 0.62], { s: 0.8, blob: false }); break; }
    case 'buka': { man('rt', 19, { expr: 'shock', R: 'reach', facing: 1 }, [HX, 1.5, 1.2], { s: 0.8, blob: false }); budi({ expr: 'shock', R: 'hang', L: 'hang' }, [HX, 2.9, 0.62], { s: 0.8, blob: false }); break; }
    case 'mata': out.push(MUS(T, { glow: 1, look: 0, papaya: false }, [RX - 0.35, AY + 0.02, -1.5], { s: 0.7, tint: '#5a6080', blob: false })); break;
    case 'jerit': budi({ expr: 'shock', R: 'up', L: 'up', headTilt: q(Math.sin(f * 1.2) * 5, 1) }, [HX, 2.9, 0.62], { s: 0.85, blob: false }); break;
    case 'lempar': { const th = f > 1700; const k = ramp(f, 1700, 1730); man('rt', 20, { expr: 'shock', L: 'up', R: th ? 'up' : 'up', headTilt: q(Math.sin(f * 1.5) * 6, 1), facing: 1 }, [HX, 1.5, 1.2], { s: 0.85, blob: false });
      budi({ expr: f > 1728 ? 'dazed' : 'shock', L: 'up', R: 'up', tilt: q(f > 1728 ? 6 : 0, 1), headTilt: q(Math.sin(f * 1.3) * 5, 1) }, [HX, 2.9, 0.62], { s: 0.85, blob: false });
      if (th && f < 1735) out.push(PROP(T, 'propBambu', [lerp(HX, HX, k), lerp(1.7, 3.3, k) + Math.sin(k * 3.14) * 0.6, lerp(1.4, 0.66, k)], 0.7, { roll: q(k * 6, 2) }));
      if (f >= 1730 && f < 1772) out.push(PROP(T, 'fxIcon', [HX, 4.4, 0.7], 0.5, { key: 'star' + ((f / 4) | 0), draw: (p) => T.fxIcon(p, 'star', f / 30), order: 8 }));
      break; }
    case 'musang': { const k = ramp(f, 1773, 1790); out.push(MUS(T, { glow: q(1 - k, 1), look: 0.5, papaya: true, eat: q((f / 9) % 1, 1) }, [RX - 0.35, AY + 0.02, -1.5], { s: 0.7, tint: k > 0.4 ? '#e0e4f4' : '#5a6080', blob: false })); break; }
    case 'malam': { const x = lerp(RX - 3.0, RX - 0.35, ramp(f, 1830, 1920)); out.push(MUS(T, { walk: q(((f - 1830) / 14) % 1, 2), tail: q(((f - 1830) / 30) % 1, 2), look: 0.3 }, [x, AY + 0.02, -2.0], { s: 0.7, tint: '#e0e4f4' })); break; }
    case 'pepaya': out.push(MUS(T, { papaya: true, eat: q((f / 8) % 1, 1), look: 0, blink: bl(f, 5) ? 1 : 0 }, [RX - 0.35, AY + 0.02, -1.5], { s: 0.7, tint: '#e0e4f4', blob: false })); break;
    case 'toleh': { const k = ramp(f, 2040, 2062); out.push(MUS(T, { papaya: true, eat: f < 2040 ? q((f / 8) % 1, 1) : 0, look: q(k, 1), annoyed: q(ramp(f, 2070, 2100), 1) }, [RX - 0.35, AY + 0.02, -1.5], { s: 0.7, tint: '#e0e4f4', blob: false })); break; }
    case 'berisik': { out.push(MUS(T, { papaya: true, annoyed: 1, look: 1, eat: 0 }, [RX - 0.35, AY + 0.02, -1.5], { s: 0.7, tint: '#e0e4f4', blob: false })); man('rt', 21, { expr: 'nervous', facing: -1, headTilt: q(Math.sin(f * 0.8) * 3, 1) }, [HX + 0.55, 2.05, 0.5], { s: 0.8, blob: false }); budi({ expr: 'pained', facing: -1 }, [HX + 0.0, 2.0, 0.25], { s: 0.8, blob: false }); break; }
    case 'pagi': budi({ expr: 'smile', L: 'belly', R: 'hang' }, [-0.1, 0, 4.4], { blob: true, s: 0.82 }); out.push(MUS(T, { papaya: true, look: 0 }, [1.8, 5.0, 0.6], { s: 0.4, blob: false, flip: true })); break;
    case 'cicilan': { const late = ramp(f, 2380, 2400); budi({ expr: f < 2330 ? 'pained' : 'pained', L: 'cheek', R: 'hang', tilt: q(2, 1) }, [-0.1, 0, 4.4], { blob: true, s: 0.82 }); if (f >= 2330) out.push(MUS(T, { papaya: true, wave: q(0.5 + 0.5 * Math.sin(f * 0.25), 1), look: 1, eat: 0 }, [1.8, 5.0, 0.6], { s: 0.4, blob: false, flip: true })); break; }
  }
  return out;
};

// ---------- 2D effects ----------
const FX = (key, draw, pos, s, extra = {}) => ({ key, draw, x: pos[0], y: pos[1] - 1.0 * s, z: pos[2], s, blob: false, shadow: false, order: 6, ...extra });
const HUD = (T, text, C, d = 3.0, dy = 0.4, size = 190, col = '#ffd94a') => { const dir = [C.look[0] - C.pos[0], C.look[1] - C.pos[1], C.look[2] - C.pos[2]], n = Math.hypot(...dir); return FX('hud' + text, (p) => T.fxText(p, text, size, col), [C.pos[0] + dir[0] / n * d, C.pos[1] + dir[1] / n * d + dy, C.pos[2] + dir[2] / n * d], 0.5 * d / 3.0, { order: 8 }); };
const ICON = (T, kind, pos, s, f, extra = {}) => FX('ic' + kind + ((f / 6) | 0), (p) => T.fxIcon(p, kind, f / 30), pos, s, { order: 7, ...extra });
export const fxAt = (f, T) => {
  const S = shotAt(f), out = [], C = camAt(f);
  if (S.id === 'ext' && f >= 6) out.push(HUD(T, '03.00', C, 5.0, 2.2, 210));
  if (S.id === 'roof') for (let k = 0; k < 6; k++) { const a = 52 + k * 9; if (f >= a && f < a + 8) { const x = -2.6 + ((a - 45) * 0.1) % 5.4; out.push(ICON(T, 'dust', [x, 4.6, 0.6], 0.34, f)); } }
  if (S.id === 'tuk') { for (const a of [217, 230]) if (f >= a && f < a + 14) out.push(FX('tk' + a + ((f - a) / 3 | 0), (p) => T.fxText(p, 'TUK', 220, '#ffd94a'), [RX - 2.6, 2.9, -1.9], 0.46, { order: 8 })); for (const a of [217, 230]) if (f >= a && f < a + 16) out.push(ICON(T, 'dust', [RX - 2.8, 3.0, -1.9], 0.3, f)); }
  if (S.id === 'pelan') for (let k = 0; k < 8; k++) { const a = 255 + k * 10; if (f >= a && f < a + 9) { const x = lerp(RX - 3.2, RX + 1.2, ramp(a, 255, 330)); out.push(ICON(T, 'dust', [x, 3.0, -1.5], 0.34, f)); } }
  if (S.id === 'gender') out.push(FX('thg' + ((f / 4) | 0), (p) => T.fxThought(p, 'genderuwo', f / 30), [RX - 2.3, 2.5, -1.9], 0.5, { order: 7 }));
  if (S.id === 'kunti') { if (f < 488) out.push(FX('thk' + ((f / 4) | 0), (p) => T.fxThought(p, 'kunti', f / 30), [RX - 2.3, 2.5, -1.9], 0.5, { order: 7 })); else out.push(ICON(T, 'exclaim', [RX - 2.3, 2.4, -1.9], 0.5, f)); }
  if (S.id === 'brak') { out.push(ICON(T, 'dust', [HX, 3.1, -0.2], 0.9, f)); if (f < 540) out.push(FX('bk', (p) => T.fxText(p, 'BRAK!', 200, '#ff6a4a'), [HX - 0.2, 2.5, 0.0], 0.6, { order: 8 })); }
  if (S.id === 'doa') { out.push(ICON(T, 'sweat', [RX - 2.2, 1.9, -1.9], 0.4, f)); const t = ((f - 558) / 40) % 1; out.push(FX('pr' + ((f / 5) | 0), (p) => T.fxSparkle(p, t), [RX - 3.0, 2.2 + t * 0.2, -1.9], 0.5)); }
  if (S.id === 'lagu') { out.push(FX('flag' + ((f / 5) | 0), (p) => T.fxIcon(p, 'flag', f / 30), [RX - 1.7, 0.5, -1.9], 0.6, { order: 7 })); out.push(ICON(T, 'notes', [RX - 4.0 + 0.0, 2.0, -1.9], 0.5, f)); }
  if (S.id === 'rumus') out.push(FX('fm', (p) => T.fxIcon(p, 'formula'), [RX - 2.3, 2.1, -1.9], 0.48, { order: 7 }));
  if (S.id === 'gagal') { for (const a of [752, 770, 788]) if (f >= a && f < a + 10) out.push(ICON(T, 'dust', [RX - 2.8, 3.1, -1.9], 0.3, f)); }
  if (S.id === 'telp') { if (f < 838) out.push(FX('ring' + ((f / 6) | 0), (p) => T.fxText(p, '♪ KRING ♪', 150, '#79d8ff'), [-14.3, 2.6, 2.5], 0.55, { order: 8 })); }
  if (S.id === 'bambu') { for (const [a, kind, x] of [[1000, 'ghost', -0.1], [1030, 'thief', 1.5], [1060, 'chicken', 3.1]]) if (f >= a) { const k = ramp(f, a, a + 8); if (kind === 'chicken') out.push(FX('q' + ((f / 5) | 0), (p) => T.fxQuestion(p, f / 30), [x, 3.2, 3.0], 0.4 * k, { order: 8 })); else out.push(FX('th' + kind + ((f / 5) | 0), (p) => T.fxThought(p, kind === 'ghost' ? 'ghost' : 'thief', f / 30), [x, 3.0 + 0.0, 3.0], 0.34 * k, { order: 8 })); } }
  if (S.id === 'duluan' && f > 1215) out.push(ICON(T, 'sweat', [HX - 0.4, 2.0, 2.3], 0.4, f));
  if (S.id === 'plafon') out.push(ICON(T, 'sweat', [HX + 0.1, 4.1, 0.6], 0.45, f));
  if (S.id === 'hitung') for (const [a, n] of [[1379, '1'], [1406, '2'], [1428, '3']]) if (f >= a && f < a + 20) out.push(HUD(T, n, C, 2.2, 0.2, 260));
  if (S.id === 'buka' && f >= 1470) out.push(ICON(T, 'dust', [HX, 3.6, 0.2], 0.6, f));
  if (S.id === 'jerit') out.push(FX('sc' + ((f / 3) | 0), (p) => T.fxText(p, 'AAAA!', 200, '#ff6a4a'), [HX + 0.3, 4.1, 0.6], 0.55, { order: 8 }));
  if (S.id === 'lempar' && f >= 1661) { if (f < 1710) out.push(FX('sc2' + ((f / 3) | 0), (p) => T.fxText(p, 'AAAAAA!!', 230, '#ff4a3a'), [HX + 0.9, 3.3, 1.2], 0.6, { order: 8 })); }
  if (S.id === 'musang' && f >= 1776 && f < 1812) { const t = q(ramp(f, 1776, 1812), 2); out.push(FX('sp' + t, (p) => T.fxSparkle(p, t), [RX - 0.7, AY + 1.1, -1.5], 0.5)); }
  if (S.id === 'pepaya' && f >= 1990) out.push(FX('mm' + ((f / 7) | 0), (p) => T.fxText(p, 'NYAM', 160, '#ffb84a'), [RX - 0.6, AY + 1.3, -1.5], 0.34, { order: 8 }));
  if (S.id === 'berisik') out.push(ICON(T, 'sweat', [HX, AY + 1.0, 0.4], 0.5, f));
  return out;
};
