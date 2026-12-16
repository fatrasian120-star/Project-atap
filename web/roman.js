FACE.snore = { eye: ["dash", "dash"], brow: [0, -1], mouth: "o" };
FACE.stubborn = { eye: ["lid", "lid"], brow: [4, -3], mouth: "frown" };
FACE.squint = { eye: ["slit", "slit"], brow: [3, -2], mouth: "dash" };

// ---------------- Roman-era cast (our own designs), built on the Pen / blob / face helpers above ----------------
const STEEL = "#aeb6bf", BRASS = "#d9a845", LEATHER = "#7a4a2a";
export const OUTFITS = {
  budi: { tunic: "#6fa0d8", skin: "#d9a273", hair: "#1b1b1b", brows: "#1b1b1b" },
  rt: { tunic: "#3a7a4a", skin: "#d9a273", cap: "#1b1b1b", moustache: "#2b1a10", stout: true, brows: "#1b1b1b" },
  tani1: { tunic: "#3f6fa0", skin: "#d9a273", caping: "#e6c06a", moustache: "#2b1a10", brows: "#2b1a10" },
  tani2: { tunic: "#d9822b", skin: "#cf9565", caping: "#d4ad5c", stout: true, brows: "#2b1a10" },
  tani3: { tunic: "#4f9a6a", skin: "#e0b085", caping: "#ead59a" },
  tani4: { tunic: "#8a6bb0", skin: "#d9a273", caping: "#e0b868", moustache: "#2b1a10" },
  kades: { tunic: "#8a3b2b", skin: "#d9a273", cap: "#1b1b1b", moustache: "#2b1a10", stout: true, brows: "#1b1b1b" },
  turisA: { tunic: "#e86a8a", skin: "#f5c9a0", hair: "#2b211c", dress: "#e86a8a" },
  turisB: { tunic: "#2f8aa8", skin: "#f1c9a5", hair: "#c9a24a" },
  turisC: { tunic: "#f0c43c", skin: "#e8b88e", cap: "#e0463c", stout: true },
  pemburu: { tunic: "#4d6b3a", skin: "#d9a273", cap: "#3a4d2a", moustache: "#2b1a10" },
  legion: { tunic: "#b8322f", cape: "#8f2228", skin: SKIN, helmet: true, armor: true, spear: true, shield: true },
  old: { tunic: "#9c4a3c", cape: "#6e3330", skin: "#f3d6bb", helmet: "old", armor: true, spear: true, shield: false, beard: "#f4f1ea", brows: "#f4f1ea" },
  toga: { tunic: "#f1ead8", skin: "#f5c9a0", toga: "#6b3c8f", hair: "#3b2a20", stout: true },
  civA: { tunic: "#4f7fb8", skin: "#f5c9a0", hair: "#5a3b2a" },
  civB: { tunic: "#d9a441", skin: SKIN, hair: "#2b211c", dress: "#c25a7a" },
  civC: { tunic: "#5d8a3a", skin: "#c99067", hair: "#1e1714", stout: true },
  workA: { tunic: "#8a5d3b", skin: "#f5c9a0", cap: "#c2733a", apron: "#d8c9a6" },
  workB: { tunic: "#3f6a6f", skin: "#ecd0b6", cap: "#5b4a8a", moustache: "#4a3020" },
};

/** galea: iron bowl, brass brow band, cheek guards, transverse red crest */
const galea = (p, H, cx, hc, light, thick, ow, old, u) => {
  const crest = old ? "#8d4b3f" : "#d2372f", bowl = old ? "#8f8a7e" : STEEL;
  // crest (behind the bowl top)
  const cy0 = hc - H.b * 0.98;
  const cr = ellPts(cx, cy0, 0.66 * 2 * H.a, 0.42 * 2 * H.b, 180, 360, 0, 40);
  cr.push([cx + 0.66 * 2 * H.a * 0.98, cy0 + 4 * u], [cx - 0.66 * 2 * H.a * 0.98, cy0 + 4 * u]);
  const crP = [...ellPts(cx, cy0 + 2 * u, 0.62 * 2 * H.a, 0.36 * 2 * H.b, 180, 360, 0, 40)];
  p.shadedFill(crP, crest, mul(crest, [0.7, 0.62, 0.7]), light, 0.62 * 2 * H.a, 0.3);
  p.clip(crP, () => { for (let i = -9; i <= 9; i++) p.stroke([[cx + i * 7.4 * u, cy0], [cx + i * 9.4 * u, cy0 - 0.62 * H.b * Math.cos(i / 11)]], 1.4 * u, mul(crest, [0.62, 0.55, 0.62])); });
  if (old) p.clip(crP, () => { for (let i = 0; i < 6; i++) p.ell(cx + (i - 3) * 22 * u, cy0 - 18 * u - (i % 2) * 10 * u, 9 * u, 5 * u, "#6f6a5e", 0); });
  p.inkRing(crP, ow * 0.85, thick);
  p.poly(rrect(cx - 10 * u, cy0 - 6 * u, cx + 10 * u, cy0 + 6 * u, 3 * u), BRASS, 2 * u);
  // bowl: upper head cap
  const bandY = hc - H.b * 0.42;
  const bp = ellPts(cx, bandY, H.a * 1.05, H.b * 0.66, 180, 360, 0, 48);
  p.shadedFill(bp, bowl, mul(bowl, [0.62, 0.64, 0.72]), light, H.a, 0.4);
  p.clip(bp, () => {
    p.stroke(ellPts(cx - 20 * u, bandY - 0.3 * H.b, 0.25 * H.a, 0.18 * H.b, 200, 300, 0, 16), 4 * u, "#ffffff55");
    if (old) for (let i = 0; i < 9; i++) p.ell(cx + Math.sin(i * 2.3) * 0.8 * H.a, bandY - (0.08 + 0.5 * ((i * 0.37) % 1)) * H.b, (3 + (i % 3) * 2) * u, (2 + (i % 2)) * u, "#8a4b22", 0);
  });
  p.inkRing(bp, ow * 0.9, thick);
  p.band([[cx - H.a * 1.04, bandY], [cx + H.a * 1.04, bandY]], old ? "#a88a4a" : BRASS, 7 * u, 1.8 * u, "round");
  for (const s of [-1, 1]) p.dot(cx + s * 0.55 * H.a, bandY, 2.2 * u, "#fff3c4");
};
const cheeks = (p, H, cx, hc, light, ow, old, u) => {
  const bowl = old ? "#8f8a7e" : STEEL;
  for (const s of [-1, 1]) {
    const x0 = cx + s * 0.78 * H.a, x1 = cx + s * 1.07 * H.a, y0 = hc - H.b * 0.42, y1 = hc + H.b * 0.48;
    const pts = [[x0, y0], [x1, y0], [x1 - s * 0.04 * H.a, y1 - 0.1 * H.b], [x0 + s * 0.06 * H.a, y1], [x0 - s * 0.05 * H.a, (y0 + y1) / 2]];
    p.shadedFill(pts, bowl, mul(bowl, [0.62, 0.64, 0.72]), light, 0.2 * H.a, 0.3);
    p.poly(pts, null, ow * 0.8);
    p.dot((x0 + x1) / 2, (y0 + y1) / 2 - 0.05 * H.b, 2.2 * u, BRASS);
  }
};
const cobweb = (p, cx, cy, r, u) => {
  const g = p.g; g.save(); g.globalAlpha = 0.8;
  for (let i = 0; i < 7; i++) { const a = -Math.PI * (0.05 + 0.9 * i / 6); p.stroke([[cx, cy], [cx + Math.cos(a) * r, cy + Math.sin(a) * r]], 1.1 * u, "#f2f2f2"); }
  for (let k = 1; k <= 4; k++) { const rr = r * k / 4.3, pts = []; for (let i = 0; i < 7; i++) { const a = -Math.PI * (0.05 + 0.9 * i / 6); pts.push([cx + Math.cos(a) * rr, cy + Math.sin(a) * rr]); } p.stroke(pts, 1 * u, "#f2f2f2"); }
  g.restore();
};


/** caping (conical straw field hat): woven rings, brim shadow, chin strap */
const capingHat = (p, H, cx, hc, light, thick, ow, u, col) => {
  const by = hc - H.b * 0.30, wA = H.a * 1.72, apex = hc - H.b * 2.0;
  const arc = ellPts(cx, by, wA, H.b * 0.26, 0, 180, 0, 28);            // lower brim edge (front)
  const poly = [[cx - wA, by], [cx - wA * 0.5, by - (by - apex) * 0.55], [cx, apex], [cx + wA * 0.5, by - (by - apex) * 0.55], [cx + wA, by], ...arc.reverse()];
  for (const s of [-1, 1]) p.stroke([[cx + s * H.a * 0.9, by + 6 * u], [cx + s * H.a * 0.72, hc + H.b * 0.78]], 2.2 * u, "#6d4a2e");
  p.shadedFill(poly, col, mul(col, [0.74, 0.62, 0.46]), light, wA, 0.4);
  p.clip(poly, () => {
    for (let i = 1; i <= 5; i++) { const t = i / 6, y = by - (by - apex) * t * 0.92, w = wA * (1 - t) * 1.02; p.stroke(ellPts(cx, y, w, 0.2 * H.b * (1 - t * 0.5), 0, 180, 0, 18), 1.6 * u, mul(col, [0.6, 0.5, 0.32])); }
    for (let i = -4; i <= 4; i++) p.stroke([[cx + i * 0.04 * wA, apex + 6 * u], [cx + i * 0.22 * wA, by + 8 * u]], 1.1 * u, mul(col, [0.66, 0.55, 0.36]));
    p.stroke(ellPts(cx - wA * 0.35, by - (by - apex) * 0.38, wA * 0.3, H.b * 0.5, 215, 290, 0, 12), 5 * u, "#ffffff55");
  });
  p.inkRing(poly, ow, thick);
  p.poly([[cx - 4 * u, apex + 2 * u], [cx, apex - 10 * u], [cx + 4 * u, apex + 2 * u]], mul(col, [0.8, 0.66, 0.4]), 1.2 * u);
};

/** front-facing Roman-era character. opts: expr, blink, look, facing, seed, L/R arm poses, tilt, headTilt, bob, nohelmet, light */
export const romanFront = (p, key, opts = {}) => {
  const O = typeof key === "string" ? OUTFITS[key] : key;
  const { expr = "neutral", blink = 0, look = 0, facing = 0, seed = 3, L = "hang", R = O.spear ? "spear" : "hang", tilt = 0, headTilt = 0,
    bob = 0, nohelmet = false, light = rad(-120), web = false, step = 0 } = opts;
  const lid = lidOf(blink), skin = O.skin ?? SKIN;
  const H = headBlob(seed, 118, facing), W = 2 * H.a, HH = 2 * H.b, u = W / 100;
  const torsoL = O.stout ? 1.12 : 1.08, legsL = 1.38, sole = 975;
  const torsoBot = sole - legsL * HH - bob * HH, chin = torsoBot - torsoL * HH, hc = chin - H.b, hipY = torsoBot - 0.12 * HH;
  const thick = thickAngle(light), ow = 5 * u, cx = 300;
  const legCol = mix(O.tunic, INK, 0.62), armCol = mix(O.tunic, INK, 0.5);
  const helmet = !!O.helmet && !nohelmet, old = O.helmet === "old";
  p.rot = null;
  // ---- cape behind everything ----
  if (O.cape) {
    const cp = [[cx - 0.48 * W, chin + 0.08 * HH], [cx + 0.48 * W, chin + 0.08 * HH], [cx + 0.62 * W, sole - 0.55 * HH], [cx + 0.2 * W, sole - 0.45 * HH], [cx - 0.2 * W, sole - 0.5 * HH], [cx - 0.62 * W, sole - 0.55 * HH]];
    p.gradFill(cp, O.cape, mul(O.cape, [0.6, 0.6, 0.7]), light); p.inkRing(cp, ow * 0.8, thick);
  }
  // ---- legs ----
  const dress = !!O.dress;
  for (const side of [-1, 1]) {
    const up = Math.max(0, Math.sin(Math.PI * 2 * (step + (side > 0 ? 0.5 : 0)))) * 30 * (step ? 1 : 0);
    const hx = cx + side * 16 * u, fx = cx + side * 22 * u, fy = sole - 4 * u - up;
    p.stroke(curve([hx, hipY], [(hx + fx) / 2 + side * 2 * u, (hipY + fy) / 2], [fx, fy]), 5.8 * u, legCol);
    const sandal = O.helmet ? LEATHER : "#5a3b2a";
    p.stroke([[fx - side * 3 * u, fy], [fx + side * 13 * u, fy + 0.5 * u]], 7.5 * u + 3, INK);
    p.stroke([[fx - side * 3 * u, fy], [fx + side * 13 * u, fy + 0.5 * u]], 7.5 * u, sandal);
    if (O.helmet) for (let k = 1; k <= 3; k++) p.stroke([[fx - 4 * u, fy - k * 0.07 * HH], [fx + 4 * u, fy - k * 0.07 * HH - 2 * u]], 2 * u, LEATHER);
  }
  // ---- upper body ----
  p.rot = tilt ? [rad(tilt), cx, hipY] : null;
  const T = { a: (0.4 * W) / 1.06 * (O.stout ? 1.12 : 1), b: 0.5 * (torsoBot - (chin - 0.25 * HH)), nTop: 2.2, nBot: 2.6, egg: O.stout ? 0.17 : 0.12, asym: 0.04 * facing, rot: 0, noise: 0.006, seed: seed + 7 };
  const tcx = cx + 3 * u * facing, tcy = torsoBot - T.b, tp = blobPts(tcx, tcy, T);
  const S = (side) => [tcx + side * 0.85 * T.a, chin + 0.12 * HH];
  const arm = (side, pose) => {
    const s = S(side), X = (k) => tcx + side * (T.a * 1.1 + k * u);
    switch (pose) {
      case "spear": return { pts: [s, [X(6), s[1] + 0.42 * HH], [X(10), s[1] + 0.2 * HH]], front: false };
      case "point": return { pts: [s, [X(28), s[1] - 0.02 * HH], [X(62), s[1] - 0.1 * HH]], front: false, finger: true };
      case "up": return { pts: [s, [X(14), s[1] - 0.3 * HH], [X(22), s[1] - 0.75 * HH]], front: false };
      case "wave": return { pts: [s, [X(16), s[1] - 0.2 * HH], [X(30 + 10 * Math.sin(opts.wv || 0)), s[1] - 0.62 * HH]], front: false };
      case "hip": return { pts: [s, [X(22), s[1] + 0.3 * HH], [tcx + side * T.a * 0.95, torsoBot - 0.3 * HH]], front: false };
      case "belly": return { pts: [s, [X(8), s[1] + 0.45 * HH], [tcx + side * 0.25 * T.a, torsoBot - 0.35 * HH]], front: true };
      case "temple": return { pts: [s, [X(26), s[1] + 0.05 * HH], [cx + side * (H.a + 16 * u), hc - 0.1 * HH]], front: false, swirl: true };
      case "lift": return { pts: [s, [X(20), s[1] - 0.25 * HH], [X(4), s[1] - 0.82 * HH]], front: false };
      case "shield": return { pts: [s, [X(4), s[1] + 0.4 * HH], [tcx + side * 0.6 * T.a, torsoBot - 0.1 * HH]], front: true };
      case "cross": return { pts: [s, [X(2), s[1] + 0.38 * HH], [tcx - side * 0.45 * T.a, s[1] + 0.32 * HH]], front: true };
      case "reach": { const lf = (opts.lift || 0) * 0.62 * HH; return { pts: [s, [X(42), s[1] - 0.12 * HH - lf * 0.6], [X(82), s[1] - 0.5 * HH - lf]], front: false }; }
      case "cheek": return { pts: [s, [X(16), s[1] + 0.05 * HH], [cx + side * (H.a + 2 * u), hc + 0.25 * H.b]], front: false };
      case "thumb": return { pts: [s, [X(20), s[1] + 0.12 * HH], [X(44), s[1] - 0.12 * HH]], front: false, thumb: true };
      default: return { pts: [s, [X(4), s[1] + 0.48 * HH], [X(3), chin + 1.04 * HH]], front: false };
    }
  };
  const arms = [arm(-1, L), arm(1, R)];
  const drawArm = (a) => {
    p.stroke(curve(a.pts[0], a.pts[1], a.pts[2]), 5.2 * u, armCol);
    const [hx, hy] = a.pts[2];
    p.dot(hx, hy, 5.5 * u);
    if (a.finger) { const dx = a.pts[2][0] - a.pts[1][0], dy = a.pts[2][1] - a.pts[1][1], l = Math.hypot(dx, dy); p.stroke([[hx, hy], [hx + dx / l * 14 * u, hy + dy / l * 14 * u]], 2.6 * u); }
    if (a.thumb) p.stroke([[hx, hy], [hx + Math.sign(hx - cx) * 6 * u, hy - 12 * u]], 2.6 * u);
  };
  // spear behind
  if (O.spear && R === "spear") {
    const [hx, hy] = arms[1].pts[2], s0 = [hx + 2 * u, sole - 2 * u], s1 = [hx - 3 * u, 70];
    p.band([s0, s1], old ? "#6d5236" : "#8a5a34", 4.2 * u, 1.4 * u, "round");
    const tip = [[s1[0] - 7 * u, s1[1] + 6 * u], [s1[0], s1[1] - 34 * u], [s1[0] + 7 * u, s1[1] + 6 * u], [s1[0], s1[1] + 14 * u]];
    p.poly(tip, old ? "#8b7c6a" : "#c9cfd6", 2 * u);
    if (web) cobweb(p, s1[0] - 2 * u, s1[1] + 60 * u, 70 * u, u);
  }
  for (const a of arms) if (!a.front) drawArm(a);
  // torso
  if (dress) {
    const D = { a: 0.5 * W * 0.98, b: 0.5 * ((sole - 0.35 * HH) - (chin - 0.2 * HH)), nTop: 2.0, nBot: 3.0, egg: 0.35, asym: 0, rot: 0, noise: 0.006, seed: seed + 9 };
    const dp = blobPts(cx, sole - 0.35 * HH - D.b, D);
    p.gradFill(dp, O.dress, mul(O.dress, SH_CLOTH), light); p.inkRing(dp, ow, thick);
  }
  // skirt / pteruges below the torso
  if (!dress) {
    const sk = [[tcx - 0.92 * T.a, torsoBot - 0.2 * HH], [tcx + 0.92 * T.a, torsoBot - 0.2 * HH], [tcx + 1.0 * T.a, torsoBot + 0.3 * HH], [tcx - 1.0 * T.a, torsoBot + 0.3 * HH]];
    p.gradFill(sk, O.tunic, mul(O.tunic, SH_CLOTH), light); p.poly(sk, null, ow * 0.8);
    if (O.armor) for (let i = -3; i <= 3; i++) { const x = tcx + i * 0.27 * T.a, st = [[x - 9 * u, torsoBot - 0.05 * HH], [x + 9 * u, torsoBot - 0.05 * HH], [x + 9 * u, torsoBot + 0.22 * HH], [x - 9 * u, torsoBot + 0.22 * HH]]; p.poly(st, old ? "#5e4632" : LEATHER, 1.6 * u); }
  }
  p.gradFill(tp, O.tunic, mul(O.tunic, SH_CLOTH), light);
  p.clip(tp, () => {
    if (O.armor) {
      const top = chin - 0.1 * HH, bot = torsoBot - 0.25 * HH, n = 5;
      for (let i = 0; i < n; i++) {
        const y0 = top + (bot - top) * i / n, y1 = top + (bot - top) * (i + 1) / n;
        const c = old ? (i % 2 ? "#8d8679" : "#9a9384") : (i % 2 ? "#a7b0ba" : "#bcc4cc");
        p.poly([[tcx - 1.5 * T.a, y0], [tcx + 1.5 * T.a, y0 + 3 * u], [tcx + 1.5 * T.a, y1 + 3 * u], [tcx - 1.5 * T.a, y1]], c, 1.8 * u);
      }
      p.band([[tcx - 1.4 * T.a, torsoBot - 0.2 * HH], [tcx + 1.4 * T.a, torsoBot - 0.2 * HH]], LEATHER, 0.08 * HH, 1.5 * u);
      for (let i = -2; i <= 2; i++) p.dot(tcx + i * 0.3 * T.a, torsoBot - 0.2 * HH, 2.4 * u, BRASS);
      if (old) for (let i = 0; i < 5; i++) p.ell(tcx + Math.sin(i * 1.7) * 0.7 * T.a, top + (bot - top) * ((i * 0.31) % 1), 6 * u, 3 * u, "#8a4b22", 0);
    } else {
      p.band([[tcx - 1.4 * T.a, torsoBot - 0.24 * HH], [tcx + 1.4 * T.a, torsoBot - 0.24 * HH]], O.apron ? "#5a3b2a" : "#e2c27a", 0.05 * HH, 1.2 * u);
      if (O.toga) p.band([[tcx - 1.0 * T.a, chin - 0.1 * HH], [tcx + 1.1 * T.a, torsoBot - 0.1 * HH]], O.toga, 0.16 * HH, 1.6 * u);
      if (O.apron) p.poly([[tcx - 0.55 * T.a, torsoBot - 0.2 * HH], [tcx + 0.55 * T.a, torsoBot - 0.2 * HH], [tcx + 0.6 * T.a, torsoBot + 0.2 * HH], [tcx - 0.6 * T.a, torsoBot + 0.2 * HH]], O.apron, 1.6 * u);
      p.stroke([[tcx - 0.2 * T.a, chin + 0.02 * HH], [tcx, chin + 0.16 * HH], [tcx + 0.2 * T.a, chin + 0.02 * HH]], 2 * u);
    }
  });
  p.inkRing(tp, ow, thick);
  if (O.armor) for (const s of [-1, 1]) { // shoulder plates
    const sp = ellPts(tcx + s * 0.72 * T.a, chin + 0.1 * HH, 0.42 * T.a, 0.13 * HH, 180, 360, s * 8, 20);
    p.poly(sp, old ? "#9a9384" : "#c5ccd3", 1.8 * u);
  }
  if (O.moss) {/* reserved */}
  for (const a of arms) if (a.front) drawArm(a);
  // shield in front, held by the left hand
  if (O.shield && L === "shield") {
    const sx = tcx - 0.55 * T.a, sy = torsoBot + 0.05 * HH, sw = 0.36 * W, sh = 0.78 * HH;
    const sp = rrect(sx - sw, sy - sh, sx + sw, sy + sh, 8 * u);
    p.gradFill(sp, "#c0302c", "#7d1d22", light);
    p.clip(sp, () => {
      p.band([[sx - sw, sy], [sx + sw, sy]], BRASS, 6 * u, 1.2 * u);
      p.band([[sx, sy - sh], [sx, sy + sh]], BRASS, 6 * u, 1.2 * u);
      for (const s of [-1, 1]) { p.stroke([[sx + s * 12 * u, sy - 14 * u], [sx + s * 34 * u, sy - 46 * u], [sx + s * 22 * u, sy - 44 * u], [sx + s * 46 * u, sy - 74 * u]], 3.5 * u, BRASS); p.stroke([[sx + s * 12 * u, sy + 14 * u], [sx + s * 34 * u, sy + 46 * u], [sx + s * 22 * u, sy + 44 * u], [sx + s * 46 * u, sy + 74 * u]], 3.5 * u, BRASS); }
      p.stroke(ellPts(sx - sw * 0.5, sy - sh * 0.7, sw * 0.3, sh * 0.1, 200, 320, 0, 10), 3 * u, "#ffffff44");
    });
    p.ell(sx, sy, 13 * u, 13 * u, "#e6c068", 2.2 * u);
    p.inkRing(sp, ow, thick);
  }
  // ---- head ----
  const [cpx, cpy] = rotAbout([cx, chin], rad(tilt), [cx, hipY]);
  const Ah = tilt + headTilt;
  p.rot = Ah ? [rad(Ah), cx, chin, cpx - cx, cpy - chin] : null;
  if (helmet) galea(p, H, cx, hc, light, thick, ow, old, u);
  const hp = blobPts(cx, hc, H);
  if (O.hair && !helmet) { const hb = blobPts(cx, hc - 0.03 * HH, { ...H, a: H.a * 1.04, b: H.b * 1.05 }); p.poly(hb, O.hair, 0); }
  p.shadedFill(hp, skin, mul(skin, SH_SKIN), light, H.a);
  p.inkRing(hp, ow, thick);
  if (helmet) {
    const bandY = hc - H.b * 0.42, bp = ellPts(cx, bandY, H.a * 1.05, H.b * 0.66, 180, 360, 0, 48);
    p.shadedFill(bp, old ? "#8f8a7e" : STEEL, mul(old ? "#8f8a7e" : STEEL, [0.62, 0.64, 0.72]), light, H.a, 0.4);
    p.clip(bp, () => { p.stroke(ellPts(cx - 20 * u, bandY - 0.3 * H.b, 0.25 * H.a, 0.18 * H.b, 200, 300, 0, 16), 5 * u, "#ffffff66");
      if (old) for (let i = 0; i < 9; i++) p.ell(cx + Math.sin(i * 2.3) * 0.8 * H.a, bandY - (0.08 + 0.5 * ((i * 0.37) % 1)) * H.b, (4 + (i % 3) * 2) * u, (2.5 + (i % 2)) * u, "#8a4b22", 0); });
    p.poly(bp, null, ow * 0.9);
    p.band([[cx - H.a * 1.05, bandY], [cx + H.a * 1.05, bandY]], old ? "#a88a4a" : BRASS, 7 * u, 1.8 * u, "round");
    p.poly(rrect(cx - 4 * u, bandY - 0.55 * H.b, cx + 4 * u, bandY - 3 * u, 2 * u), old ? "#a88a4a" : BRASS, 1.5 * u);
    cheeks(p, H, cx, hc, light, ow, old, u);
  } else if (O.caping) capingHat(p, H, cx, hc, light, thick, ow, u, O.caping);
  else if (O.cap) hatOn(p, { hat: "cap", cap: O.cap, jacket: O.tunic }, hp, H, cx, hc, light, seed, facing, false);
  else if (O.hair) hatOn(p, { hat: "hair", hair: O.hair, jacket: O.tunic }, hp, H, cx, hc, light, seed, facing, false);
  else if (O.helmet && nohelmet) { // bald old head with white side tufts
    for (const s of [-1, 1]) p.ell(cx + s * 0.9 * H.a, hc - 0.1 * H.b, 0.22 * H.a, 0.3 * H.b, "#f4f1ea", 3 * u);
  }
  if (O.beard) {
    const bd = blobPts(cx + 6 * u * facing, hc + 0.85 * H.b, { a: 0.62 * H.a, b: 0.75 * H.b, nTop: 2.4, nBot: 1.6, egg: -0.35, asym: 0, rot: 0, noise: 0.02, seed: seed + 4 });
    p.shadedFill(bd, O.beard, mul(O.beard, [0.86, 0.86, 0.92]), light, 0.6 * H.a, 0.3);
    p.clip(bd, () => { for (let i = -3; i <= 3; i++) p.stroke([[cx + i * 9 * u, hc + 0.45 * H.b], [cx + i * 7 * u, hc + 1.35 * H.b]], 1.2 * u, "#c9c4bb"); });
    p.inkRing(bd, ow * 0.8, thick);
  }
  faceFront(p, cx, hc, W, expr, facing, look, lid, helmet, skin, O.beard ? O.beard : O.moustache, !!O.stout);
  if (O.brows) for (const s of [-1, 1]) p.ell(cx + 7 * u * facing + s * 14 * u, hc - 20 * u, 11 * u, 5 * u, O.brows, 2 * u);
  if (O.beard) { // re-draw the mouth over the beard for open mouths
    if (expr === "shock" || expr === "snore") p.ell(cx + 8 * u * facing, hc + 22 * u, 6 * u, 7 * u, "#5a1e28", 2 * u);
  }
  p.rot = null;
  if (arms.some((a) => a.swirl)) { // cuckoo swirl next to the temple
    const a = arms.find((x) => x.swirl), [hx, hy] = a.pts[2], ph = opts.swirl || 0, pts = [];
    for (let i = 0; i < 40; i++) { const t = i / 40 * Math.PI * 4 + ph, r = (4 + i * 0.7) * u; pts.push([hx + Math.cos(t) * r, hy - 40 * u + Math.sin(t) * r]); }
    p.stroke(pts, 3 * u, "#ffffff"); p.stroke(pts, 1.4 * u, INK);
  }
};

/** loose helmet prop card (lifted off the old soldier) */
export const helmetCard = (p) => {
  const H = headBlob(3, 118, 0), u = 2 * H.a / 100, hc = 560, light = rad(-120), thick = thickAngle(light), ow = 5 * u;
  galea(p, H, 300, hc, light, thick, ow, true, u);
  const bandY = hc - H.b * 0.42, bp = ellPts(300, bandY, H.a * 1.05, H.b * 0.66, 180, 360, 0, 48);
  // dark inside visible from below
  p.ell(300, bandY, H.a * 1.05, 0.12 * H.b, "#2a221e", 0);
  p.shadedFill(bp, "#8f8a7e", mul("#8f8a7e", [0.62, 0.64, 0.72]), light, H.a, 0.4);
  p.clip(bp, () => { for (let i = 0; i < 9; i++) p.ell(300 + Math.sin(i * 2.3) * 0.8 * H.a, bandY - (0.08 + 0.5 * ((i * 0.37) % 1)) * H.b, (4 + (i % 3) * 2) * u, (2.5 + (i % 2)) * u, "#8a4b22", 0); });
  p.poly(bp, null, ow * 0.9);
  p.band([[300 - H.a * 1.05, bandY], [300 + H.a * 1.05, bandY]], "#a88a4a", 7 * u, 1.8 * u, "round");
  cheeks(p, H, 300, hc, light, ow, true, u);
};

/** ZZZ for the sleeping guard */
export const fxZ = (p, t) => {
  const g = p.g; g.save(); g.font = "900 120px Arial Black, Arial"; g.lineJoin = "round";
  for (let i = 0; i < 3; i++) {
    const k = (t + i / 3) % 1, x = 220 + i * 70 + Math.sin(k * 6) * 20, y = 700 - k * 500, s = 0.5 + k * 0.7;
    g.save(); g.translate(x, y); g.scale(s, s); g.globalAlpha = Math.min(1, (1 - k) * 2.5);
    g.lineWidth = 16; g.strokeStyle = INK; g.strokeText("Z", 0, 0); g.fillStyle = "#ffffff"; g.fillText("Z", 0, 0); g.restore();
  }
  g.restore();
};
/** falling leaf */
export const fxLeaf = (p, col) => { p.poly([[300, 380], [420, 470], [300, 620], [180, 470]], col, 14); p.stroke([[300, 400], [300, 600]], 8); };
/** dust cloud puff (k 0..1 growth) */
export const fxDust = (p, k, col = "#e8dcc4") => {
  const g = p.g; g.save(); g.globalAlpha = Math.max(0, 1 - k * k);
  for (let i = 0; i < 7; i++) { const a = i / 7 * Math.PI * 2, r = 90 + 150 * k; p.ell(300 + Math.cos(a) * r, 520 + Math.sin(a) * r * 0.6, 120 + 60 * k, 100 + 50 * k, col, 12); }
  p.ell(300, 520, 170 + 110 * k, 140 + 80 * k, col, 0);
  g.restore();
};
export const fxDrip = (p) => p.ell(300, 500, 40, 64, "#9fd4ff", 10);
export const fxWood = (p, seed) => { p.poly([[200, 420], [400, 400], [420, 560], [230, 600]], "#5b3d22", 14); p.stroke([[240, 450], [380, 440]], 6, "#3a2614"); p.ell(330, 520, 26, 18, "#4d7a32", 0); };

export const headCenter = (seed = 3) => { const H = headBlob(seed, 118, 0), HH = 2 * H.b; return 975 - 1.38 * HH - 1.08 * HH - H.b; };

// ======================= Animals & props for "Burung Hantu Satpam Sawah" =======================
const heartPts = (cx, cy, k) => { const out = []; for (let i = 0; i < 64; i++) { const t = i / 64 * Math.PI * 2; out.push([cx + k * 16 * Math.sin(t) ** 3, cy - k * (13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t))]); } return out; };

/** barn owl (serak jawa), front view, perched. o: blink look wing(0..1 flap spread) turn back glow cap open sleepy tilt bob fly */
export const owlFront = (p, o = {}) => {
  const { blink = 0, look = 0, wing = 0, back = 0, glow = 0, cap = false, open = 0, sleepy = 0, tilt = 0, bob = 0, fly = false, turn = 0, wide = 0 } = o;
  const light = rad(-120), thick = thickAngle(light), cx = 300, sole = 975 - bob * 140, OW = 5;
  const BODY = "#c9965a", BODY2 = "#7e4f2a", BELLY = "#f7eedb", FACE = "#fff8ec";
  p.rot = tilt ? [rad(tilt), cx, sole - 120] : null;
  // feet
  for (const s of [-1, 1]) { const fx = cx + s * 46; for (const k of [-1, 0, 1]) p.stroke([[fx, sole - 18], [fx + k * 22 + s * 6, sole + 2]], 11, INK), p.stroke([[fx, sole - 18], [fx + k * 22 + s * 6, sole + 2]], 7, "#f0a43a"); }
  // spread wings (flying) behind the body
  if (fly) for (const s of [-1, 1]) {
    const f = Math.sin(wing * Math.PI * 2) * 0.5 + 0.5, up = -150 * f + 40 * (1 - f);
    const w = [[cx + s * 70, sole - 330], [cx + s * 230, sole - 330 + up - 60], [cx + s * 330, sole - 300 + up], [cx + s * 300, sole - 250 + up * 0.8], [cx + s * 235, sole - 255 + up * 0.5], [cx + s * 180, sole - 215], [cx + s * 80, sole - 190]];
    p.shadedFill(w, BODY, mul(BODY, [0.66, 0.56, 0.5]), light, 260, 0.4);
    p.clip(w, () => { for (let i = 0; i < 7; i++) p.stroke([[cx + s * (110 + i * 30), sole - 320 + up * (0.2 + i * 0.12)], [cx + s * (120 + i * 30), sole - 215 + up * (0.1 + i * 0.08)]], 3, BODY2); });
    p.inkRing(w, OW, thick);
  }
  // body
  const B = { a: 112, b: 158, nTop: 2.1, nBot: 2.0, egg: -0.08, asym: 0, rot: 0, noise: 0.01, seed: 5 };
  const bodyCY = sole - 168, bp = blobPts(cx, bodyCY, B);
  p.shadedFill(bp, BODY, mul(BODY, [0.7, 0.58, 0.5]), light, 112);
  p.clip(bp, () => {
    const bellyP = blobPts(cx, bodyCY + 22, { ...B, a: 78, b: 124, seed: 8 }); p.poly(bellyP, BELLY, 0);
    for (let i = 0; i < 26; i++) p.dot(cx + Math.sin(i * 2.7) * 62, bodyCY - 80 + (i * 37) % 200, 3.2, "#b07a42");
  });
  p.inkRing(bp, OW, thick);
  // folded wings on the flanks
  if (!fly) for (const s of [-1, 1]) {
    const lift = wing * 40, wp = [[cx + s * 78, bodyCY - 90 - lift], [cx + s * 130, bodyCY - 10 - lift * 1.4], [cx + s * 108, bodyCY + 120], [cx + s * 62, bodyCY + 96], [cx + s * 52, bodyCY - 30]];
    p.shadedFill(wp, BODY, mul(BODY, [0.64, 0.54, 0.46]), light, 90, 0.4);
    p.clip(wp, () => { for (let i = 0; i < 5; i++) p.stroke([[cx + s * (60 + i * 12), bodyCY - 60 + i * 14], [cx + s * (66 + i * 12), bodyCY + 100]], 2.4, BODY2); });
    p.inkRing(wp, OW * 0.9, thick);
  }
  // head
  const hy = sole - 360, hx = cx + turn * 26;
  const HB = { a: 132, b: 116, nTop: 1.9, nBot: 2.2, egg: 0.05, asym: 0, rot: 0, noise: 0.008, seed: 3 };
  const hp = blobPts(hx, hy, HB);
  p.shadedFill(hp, BODY, mul(BODY, [0.7, 0.58, 0.5]), light, 132);
  p.inkRing(hp, OW, thick);
  if (back) { // back of the head (neck-turn gag): feathered, no face
    p.clip(hp, () => { for (let i = -5; i <= 5; i++) p.stroke([[hx + i * 20, hy - 100], [hx + i * 15, hy + 90]], 2.4, BODY2); });
  } else {
    const fp = heartPts(hx, hy + 8, 7.4); p.poly(fp, FACE, 4);
    if (glow > 0) for (const s of [-1, 1]) { p.ell(hx + s * 50 + look * 3, hy - 4, 58 + glow * 28, 58 + glow * 28, `rgba(255,236,120,${0.18 * glow})`, 0); p.ell(hx + s * 50 + look * 3, hy - 4, 46 + glow * 18, 46 + glow * 18, `rgba(255,244,170,${0.30 * glow})`, 0); }
    for (const s of [-1, 1]) {
      const ex = hx + s * 50, ey = hy - 4, R = 38 + wide * 6;
      p.ell(ex, ey, R, R, "#ffffff", 4);
      p.ell(ex + look * 12, ey + 2, 21 + wide * 3, 21 + wide * 3, "#16121c", 0);
      p.dot(ex + look * 12 - 7, ey - 7, 6, "#ffffff");
      const lid = Math.max(blink, sleepy);
      if (lid > 0) { const lp = ellPts(ex, ey - R * (1 - lid * 1.0), R + 3, R * lid * 1.0 + 3, 180, 360, 0, 20); lp.push([ex + R + 3, ey - R * (1 - lid)], [ex - R - 3, ey - R * (1 - lid)]); p.poly(ellPts(ex, ey, R + 2, R + 2, 180 + 0, 360, 0, 24).map(([x, y]) => [x, Math.min(y + 2 * R * lid, ey + R)]), FACE, 3.5); }
      p.stroke([[ex - 42, ey - 50 + (sleepy ? 18 : 0)], [ex + 42, ey - 58 + (s > 0 ? 6 : 6)]], 4, "#8a5a30");
    }
    // beak
    const bk = [[hx - 16, hy + 36], [hx + 16, hy + 36], [hx, hy + 70 + open * 14]];
    p.poly(bk, "#f0a43a", 3.5); if (open > 0) p.poly([[hx - 12, hy + 52], [hx + 12, hy + 52], [hx, hy + 52 + open * 26]], "#5a1e28", 2.5);
  }
  // satpam cap
  if (cap) {
    const ty = hy - 112, cp = [[hx - 108, ty + 36], [hx - 92, ty - 14], [hx, ty - 44], [hx + 92, ty - 14], [hx + 108, ty + 36], [hx + 90, ty + 52], [hx - 90, ty + 52]];
    p.shadedFill(cp, "#243a6b", "#14234a", light, 108, 0.4); p.inkRing(cp, OW * 0.9, thick);
    p.poly([[hx - 96, ty + 40], [hx + 96, ty + 40], [hx + 118, ty + 62], [hx - 118, ty + 62]], "#16264d", 3.5);
    p.poly(ellPts(hx, ty + 6, 24, 26, 0, 360, 0, 5).map(([x, y], i) => { const a = i / 5 * Math.PI * 2 - Math.PI / 2, r = i % 2 ? 11 : 26; return [hx + Math.cos(a) * r, ty + 6 + Math.sin(a) * r]; }), "#f4cf4d", 2.4);
  }
  p.rot = null;
};

/** a row/grid of small owls on perch beams (for "27 owls") */
export const owlFlock = (p, n = 27, o = {}) => {
  const per = 9, rows = Math.ceil(n / per);
  for (let r = 0; r < rows; r++) {
    const y = 330 + r * 250;
    p.band([[20, y + 70], [580, y + 70]], "#7a4f2a", 22, 4, "round");
    for (let i = 0; i < per; i++) {
      const k = r * per + i; if (k >= n) break;
      p.g.save(); p.g.translate(40 + i * 62, y + 50); p.g.scale(0.22, 0.22); p.g.translate(-300, -975);
      owlFront(p, { blink: (k + (o.f || 0)) % 23 < 2 ? 1 : 0, look: Math.sin(k + (o.f || 0) * 0.05) * 0.8, tilt: Math.sin(k * 2 + (o.f || 0) * 0.08) * 4 });
      p.g.restore();
    }
  }
};

/** field rat facing right (flip with the actor). o: eat(0..1 chew phase) fat panic run stalk sit surprised sad */
export const ratFront = (p, o = {}) => {
  const { eat = 0, fat = 0, panic = 0, run = 0, stalk = false, tail = 0, blink = 0, surprised = 0, dizzy = 0 } = o;
  const light = rad(-120), thick = thickAngle(light), sole = 975, OW = 4.2, GR = "#a3a1a8", PINK = "#f2a7b0";
  const k = 1 + fat * 0.28, cx = 290, cy = sole - 70 * k;
  // tail
  const wag = Math.sin(tail * Math.PI * 2) * 14;
  p.stroke(curve([cx - 100 * k, cy + 20], [cx - 190 * k, cy + 58 + wag], [cx - 250 * k, cy - 20 + wag * 0.5]), 9, INK); p.stroke(curve([cx - 100 * k, cy + 20], [cx - 190 * k, cy + 58 + wag], [cx - 250 * k, cy - 20 + wag * 0.5]), 5.4, PINK);
  // back legs (run cycle)
  for (const s of [-1, 1]) { const ph = run ? Math.sin((run + (s > 0 ? 0.5 : 0)) * Math.PI * 2) : 0; const fx = cx - 54 * k + s * 24 + ph * 26, fy = sole - 5 - Math.max(0, ph) * 22; p.stroke([[cx - 50 * k + s * 10, cy + 24], [fx, fy]], 15, INK); p.stroke([[cx - 50 * k + s * 10, cy + 24], [fx, fy]], 10, GR); p.stroke([[fx - 4, fy], [fx + 28, fy]], 11, INK); p.stroke([[fx - 3, fy], [fx + 26, fy]], 7, PINK); }
  // body
  const bp = blobPts(cx, cy, { a: 118 * k, b: 66 * k, nTop: 2.0, nBot: 2.0, egg: -0.1, asym: 0, rot: 0, noise: 0.01, seed: 11 });
  p.shadedFill(bp, GR, mul(GR, [0.66, 0.64, 0.74]), light, 118 * k); p.inkRing(bp, OW, thick);
  p.clip(bp, () => p.poly(blobPts(cx + 6, cy + 26 * k, { a: 84 * k, b: 38 * k, nTop: 2, nBot: 2, egg: 0, asym: 0, rot: 0, noise: 0.01, seed: 4 }), "#e9e3dc", 0));
  // head
  const hx = cx + 112 * k, hy = cy - 20 * k - panic * 8, jaw = eat ? Math.abs(Math.sin(eat * Math.PI * 2)) * 10 : 0;
  const ears = [[hx - 24, hy - 52]];
  for (const e of ears) { p.ell(e[0], e[1], 30, 36, GR, OW * 0.9); p.ell(e[0] + 2, e[1] + 2, 18, 24, PINK, 0); }
  p.ell(hx - 62, hy - 40, 26, 32, mul(GR, [0.8, 0.78, 0.86]), OW * 0.9); p.ell(hx - 62, hy - 38, 15, 21, PINK, 0);
  const hp = blobPts(hx, hy, { a: 70, b: 56, nTop: 2.0, nBot: 2.3, egg: 0.0, asym: 0.06, rot: 0, noise: 0.01, seed: 14 });
  p.shadedFill(hp, GR, mul(GR, [0.66, 0.64, 0.74]), light, 70); p.inkRing(hp, OW, thick);
  p.poly([[hx + 50, hy - 12], [hx + 108, hy + 10 + jaw * 0.2], [hx + 50, hy + 30 + jaw]], GR, OW * 0.9); // snout
  p.dot(hx + 106, hy + 10 + jaw * 0.2, 9, "#e86a8a");
  if (jaw > 3 || surprised) for (const s of [-1, 1]) p.poly([[hx + 62 + s * 7, hy + 22 + jaw], [hx + 62 + s * 7 + 9, hy + 22 + jaw], [hx + 62 + s * 7 + 9, hy + 40 + jaw], [hx + 62 + s * 7, hy + 40 + jaw]], "#fffdf0", 2.2);
  for (const s of [-1, 1]) p.stroke([[hx + 82, hy + 16], [hx + 140 + s * 0, hy + 16 + s * 20]], 1.8, INK);
  const er = surprised ? 18 : 14;
  p.ell(hx + 24, hy - 12, er + 6, er + 6, "#ffffff", 3); p.ell(hx + 30, hy - 10, er * 0.5, er * 0.5, "#16121c", 0);
  if (blink) p.poly([[hx + 2, hy - 12], [hx + 46, hy - 12], [hx + 46, hy - 4], [hx + 2, hy - 4]], GR, 3);
  if (dizzy) { p.stroke(ellPts(hx + 24, hy - 12, 20, 20, 0, 300, 0, 18), 3, INK); }
  // arms / stalk
  const ax = hx + 36, ay = hy + 58;
  if (stalk) { p.stroke([[ax - 20, ay + 70], [ax + 40, ay - 36]], 6, "#7a5b2a"); for (let i = 0; i < 5; i++) p.ell(ax + 22 + i * 7, ay - 18 - i * 15, 9, 15, "#e8c14f", 2.4, 0, 360, -26); }
  for (const s of [0, 1]) { const px = ax - 6 + s * 20, py = ay + 6 + (panic ? -44 - s * 6 : 4); p.stroke([[hx + 10 + s * 16, cy - 2], [px, py]], 11, INK); p.stroke([[hx + 10 + s * 16, cy - 2], [px, py]], 7, GR); p.dot(px, py, 8, PINK); }
  if (panic) for (const s of [-1, 1]) p.ell(hx + 10 - s * 40, hy - 78 - s * 10, 7, 11, "#9fd4ff", 2.4);
};

export const fxQuestion = (p, t = 0) => { const g = p.g; g.save(); g.translate(300, 520 - 30 * Math.sin(t * 6)); g.rotate(Math.sin(t * 5) * 0.12); g.font = "900 420px Impact, 'Arial Black', sans-serif"; g.textAlign = "center"; g.lineJoin = "round"; g.lineWidth = 56; g.strokeStyle = INK; g.strokeText("?", 0, 0); g.fillStyle = "#ffd94a"; g.fillText("?", 0, 0); g.restore(); };
export const fxSparkle = (p, t = 0) => { const a = Math.min(1, t * 4) * Math.max(0, 1 - t); const r = 150 * a; p.poly([[300, 500 - r], [300 + r * 0.22, 500 - r * 0.22], [300 + r, 500], [300 + r * 0.22, 500 + r * 0.22], [300, 500 + r], [300 - r * 0.22, 500 + r * 0.22], [300 - r, 500], [300 - r * 0.22, 500 - r * 0.22]], "#fff7b0", 8); };
export const fxFeather = (p, col = "#d9a96a") => { p.poly([[300, 380], [372, 470], [330, 640], [300, 700], [270, 640], [228, 470]], col, 12); p.stroke([[300, 400], [300, 690]], 8); };
export const fxGlint = (p, t = 0) => { const r = 120 * Math.sin(Math.min(1, t) * Math.PI); p.stroke([[300 - r, 500], [300 + r, 500]], 12, "#fff6b8"); p.stroke([[300, 500 - r], [300, 500 + r]], 12, "#fff6b8"); };
export const fxCoin = (p) => { p.ell(300, 500, 70, 70, "#f2c438", 12); p.ell(300, 500, 40, 40, "#ffe27a", 0); };
export const fxText = (p, str, size = 160, col = "#ffffff") => { const g = p.g; g.save(); g.translate(300, 520); g.font = `900 ${size}px Impact, 'Arial Black', sans-serif`; g.textAlign = "center"; g.lineJoin = "round"; g.lineWidth = size * 0.16; g.strokeStyle = INK; g.strokeText(str, 0, 0); g.fillStyle = col; g.fillText(str, 0, 0); g.restore(); };
export const propKetapel = (p) => { p.stroke([[300, 900], [300, 700]], 18, INK); p.stroke([[300, 900], [300, 700]], 11, "#7a4f2a"); p.stroke([[300, 710], [230, 560]], 18, INK); p.stroke([[300, 710], [230, 560]], 11, "#7a4f2a"); p.stroke([[300, 710], [370, 560]], 18, INK); p.stroke([[300, 710], [370, 560]], 11, "#7a4f2a"); p.stroke([[230, 560], [300, 600], [370, 560]], 5, "#c9302c"); };
export const fxCageBars = (p) => { for (let i = 0; i < 9; i++) p.stroke([[60 + i * 60, 300], [60 + i * 60, 940]], 6, "#6a6f78"); p.stroke([[40, 300], [560, 300]], 10, "#4a4f58"); p.stroke([[40, 940], [560, 940]], 10, "#4a4f58"); };

// ======================= Musang + hantu imajinasi + properti (horor komedi "Suara Langkah di Atap") =======================
/** musang luwak (palm civet), menghadap kanan. o: eat glow papaya look(0..1 ke kamera) wave peek annoyed tail walk sleepy blink */
export const musangFront = (p, o = {}) => {
  const { eat = 0, glow = 0, papaya = false, look = 0, wave = 0, peek = 0, annoyed = 0, tail = 0, walk = 0, blink = 0, shock = 0 } = o;
  const light = rad(-120), thick = thickAngle(light), OW = 5, GR = "#8a7a6a", DK = "#2a2420", sole = 975;
  if (peek) { // hanya kepala + kaki depan di tepi (mengintip dari lubang)
    const hx = 300, hy = 760;
    const hp = blobPts(hx, hy, { a: 150, b: 120, nTop: 2, nBot: 2.2, egg: 0.05, asym: 0, rot: 0, noise: 0.01, seed: 6 });
    p.shadedFill(hp, GR, mul(GR, [0.6, 0.58, 0.58]), light, 150); p.inkRing(hp, OW, thick);
    p.clip(hp, () => { p.poly(blobPts(hx, hy + 18, { a: 130, b: 52, nTop: 2, nBot: 2, egg: 0, asym: 0, rot: 0, noise: 0.01, seed: 2 }), DK, 0); });
    for (const s of [-1, 1]) { p.ell(hx + s * 60, hy - 18, 50, 40, "#f4f0e6", 3); p.ell(hx + s * 60, hy - 14, 24, 24, "#16121c", 0); p.dot(hx + s * 60 - 6, hy - 22, 7, "#fff"); p.ell(hx + s * 118, hy - 112, 34, 38, DK, OW * 0.9); }
    p.ell(hx, hy + 50, 40, 26, "#1b1417", 4); for (const s of [-1, 1]) p.stroke([[hx + s * 44, hy + 58], [hx + s * 150, hy + 52 + s * 14]], 2.4, INK);
    p.poly([[hx - 40, hy + 88], [hx + 40, hy + 88], [hx, hy + 120]], "#7a1e28", 3);
    return;
  }
  const cx = 280, cy = sole - 78;
  const wag = Math.sin(tail * Math.PI * 2) * 22;
  // ekor panjang bergelang
  const tl = curve([cx - 120, cy + 6], [cx - 250, cy - 40 + wag], [cx - 270, cy - 200 + wag * 1.4]);
  p.stroke(tl, 34, INK); p.stroke(tl, 26, "#6d5f52");
  for (let i = 2; i < tl.length - 2; i += 5) p.dot(tl[i][0], tl[i][1], 12, "#2a2420");
  // kaki
  for (const [lx, ph] of [[-80, 0], [-30, 0.5], [60, 0.25], [118, 0.75]]) { const sw = walk ? Math.sin((walk + ph) * Math.PI * 2) * 22 : 0; const fx = cx + lx + sw; p.stroke([[cx + lx * 0.8, cy + 22], [fx, sole - 8]], 26, INK); p.stroke([[cx + lx * 0.8, cy + 22], [fx, sole - 8]], 19, "#4a3f36"); p.ell(fx + 10, sole - 6, 24, 10, "#4a3f36", 3); }
  // badan
  const bp = blobPts(cx, cy, { a: 168, b: 78, nTop: 2.1, nBot: 2.1, egg: -0.05, asym: 0, rot: 0, noise: 0.01, seed: 9 });
  p.shadedFill(bp, GR, mul(GR, [0.64, 0.6, 0.6]), light, 168); p.inkRing(bp, OW, thick);
  p.clip(bp, () => { for (const [x, y] of [[-70, -34], [-20, -40], [30, -36], [80, -30], [-110, -10], [0, -6]]) p.dot(cx + x, cy + y, 11, DK); p.poly(blobPts(cx + 10, cy + 40, { a: 120, b: 30, nTop: 2, nBot: 2, egg: 0, asym: 0, rot: 0, noise: 0.01, seed: 3 }), "#b5a592", 0); });
  // kepala
  const hx = cx + 170, hy = cy - 34 - shock * 8;
  p.ell(hx - 34, hy - 70, 24, 28, DK, OW * 0.8); p.ell(hx + 28, hy - 70, 24, 28, DK, OW * 0.8);
  const hp = blobPts(hx, hy, { a: 86, b: 68, nTop: 2, nBot: 2.2, egg: 0.04, asym: 0.04, rot: 0, noise: 0.01, seed: 4 });
  p.shadedFill(hp, GR, mul(GR, [0.64, 0.6, 0.6]), light, 86); p.inkRing(hp, OW, thick);
  p.clip(hp, () => { p.poly(blobPts(hx + 6, hy - 6, { a: 70, b: 26, nTop: 2, nBot: 2, egg: 0, asym: 0, rot: 0, noise: 0.01, seed: 8 }), DK, 0); p.poly([[hx - 4, hy - 70], [hx + 12, hy - 70], [hx + 10, hy - 36], [hx - 2, hy - 36]], "#efe9de", 0); });
  p.poly([[hx + 58, hy - 6], [hx + 128, hy + 18], [hx + 58, hy + 34]], "#6d5f52", OW * 0.9);
  p.dot(hx + 126, hy + 17, 11, "#1b1417");
  const jaw = eat ? Math.abs(Math.sin(eat * Math.PI * 2)) * 12 : 0; if (jaw > 2) p.poly([[hx + 62, hy + 30], [hx + 108, hy + 28 + jaw], [hx + 60, hy + 40 + jaw]], "#7a1e28", 3);
  for (const s of [-1, 1]) p.stroke([[hx + 90, hy + 18], [hx + 152, hy + 18 + s * 16]], 2.2, INK);
  // mata (menyala saat glow)
  const ex = hx + 26, ey = hy - 12, er = 17 + shock * 6;
  if (glow) { p.ell(ex, ey, er + 16, er + 16, `rgba(255,230,90,${0.32 * glow})`, 0); p.ell(ex, ey, er + 6, er + 6, `rgba(255,240,140,${0.5 * glow})`, 0); }
  p.ell(ex, ey, er, er, glow ? "#fff4a0" : "#ffffff", 3.5); p.ell(ex + 4 + look * 6, ey + 1, er * 0.5, er * 0.5, "#16121c", 0); p.dot(ex + look * 6, ey - 5, 4, "#ffffff");
  if (blink) p.poly([[ex - er - 2, ey - er], [ex + er + 2, ey - er], [ex + er + 2, ey + 2], [ex - er - 2, ey + 2]], GR, 3);
  p.stroke([[ex - 26, ey - 24 - annoyed * 4], [ex + 22, ey - 18 + annoyed * 14]], 5, INK);
  // pepaya di tangan
  if (papaya) { const px = hx + 46, py = hy + 78; p.ell(px, py, 62, 44, "#f08a2a", 5); p.ell(px, py - 2, 34, 20, "#f8b05a", 0); for (let i = 0; i < 6; i++) p.dot(px - 22 + i * 9, py - 4 + (i % 2) * 6, 4, "#1b1417"); }
  // tangan depan
  const px2 = hx + 20, py2 = hy + 84 - wave * 120;
  p.stroke([[cx + 120, cy + 10], [px2, py2]], 22, INK); p.stroke([[cx + 120, cy + 10], [px2, py2]], 15, "#4a3f36"); p.dot(px2, py2, 13, "#4a3f36");
};

/** gelembung pikiran dengan hantu lucu: kind genderuwo | kunti | ghost | thief */
export const fxThought = (p, kind = "genderuwo", t = 0) => {
  const g = p.g, cxm = 300, cym = 470, bob = Math.sin(t * 6) * 6;
  for (const [x, y, r] of [[170, 800, 26], [215, 740, 40]]) p.ell(x, y, r, r, "#ffffff", 8);
  const cloud = []; for (let i = 0; i < 80; i++) { const a = i / 80 * Math.PI * 2, rr = 250 + 18 * Math.sin(a * 7); cloud.push([cxm + Math.cos(a) * rr, cym + Math.sin(a) * rr * 0.86]); }
  p.poly(cloud, "#f3f6ff", 9);
  p.g.save(); p.g.translate(0, bob);
  if (kind === "genderuwo") { // makhluk besar berbulu, mata merah
    p.poly(blobPts(cxm, cym + 20, { a: 150, b: 190, nTop: 2, nBot: 2, egg: 0, asym: 0, rot: 0, noise: 0.03, seed: 5 }), "#3b2a24", 9);
    for (let i = -6; i <= 6; i++) p.stroke([[cxm + i * 20, cym - 120], [cxm + i * 26, cym - 170 - (i % 2) * 20]], 8, "#3b2a24");
    for (const s of [-1, 1]) { p.ell(cxm + s * 52, cym - 40, 24, 24, "#ff2b2b", 4); p.dot(cxm + s * 52, cym - 40, 8, "#1b1417"); p.stroke([[cxm + s * 90, cym - 80], [cxm + s * 24, cym - 62]], 10, INK); }
    p.poly([[cxm - 70, cym + 30], [cxm + 70, cym + 30], [cxm + 50, cym + 100], [cxm - 50, cym + 100]], "#1b1417", 5); for (const s of [-1, 1]) p.poly([[cxm + s * 40, cym + 30], [cxm + s * 24, cym + 30], [cxm + s * 32, cym + 76]], "#ffffff", 3);
  } else if (kind === "kunti") { // kuntilanak membawa clipboard + meteran
    p.poly([[cxm - 70, cym - 90], [cxm + 70, cym - 90], [cxm + 120, cym + 190], [cxm - 120, cym + 190]], "#ffffff", 8);
    p.poly(blobPts(cxm, cym - 130, { a: 60, b: 70, nTop: 2, nBot: 2, egg: 0, asym: 0, rot: 0, noise: 0.01, seed: 2 }), "#f1ece3", 7);
    p.poly([[cxm - 72, cym - 150], [cxm + 72, cym - 150], [cxm + 92, cym + 70], [cxm + 60, cym - 20], [cxm - 60, cym - 20], [cxm - 92, cym + 70]], "#16121c", 6);
    p.poly(blobPts(cxm, cym - 120, { a: 52, b: 62, nTop: 2, nBot: 2, egg: 0, asym: 0, rot: 0, noise: 0.01, seed: 2 }), "#f1ece3", 6);
    for (const s of [-1, 1]) { p.ell(cxm + s * 22, cym - 130, 11, 16, "#16121c", 0); }
    p.poly([[cxm - 22, cym - 78], [cxm + 22, cym - 78], [cxm, cym - 60]], "#8a1e28", 3);
    p.poly([[cxm + 70, cym - 10], [cxm + 150, cym - 10], [cxm + 150, cym + 100], [cxm + 70, cym + 100]], "#e8c878", 6); p.stroke([[cxm + 84, cym + 14], [cxm + 136, cym + 14]], 5, INK); p.stroke([[cxm + 84, cym + 40], [cxm + 120, cym + 40]], 5, INK);
    p.stroke([[cxm - 150, cym + 100], [cxm - 60, cym + 40]], 12, "#f2c438");
  } else if (kind === "ghost") { // hantu seprai putih
    p.poly([[cxm - 120, cym + 180], [cxm - 130, cym - 40], [cxm - 70, cym - 150], [cxm, cym - 180], [cxm + 70, cym - 150], [cxm + 130, cym - 40], [cxm + 120, cym + 180], [cxm + 70, cym + 140], [cxm + 20, cym + 190], [cxm - 40, cym + 140], [cxm - 80, cym + 190]], "#ffffff", 9);
    for (const s of [-1, 1]) p.ell(cxm + s * 40, cym - 60, 20, 28, "#16121c", 0); p.ell(cxm, cym + 10, 22, 30, "#16121c", 0);
  } else { // maling bertopeng + karung
    p.poly(blobPts(cxm, cym + 30, { a: 110, b: 150, nTop: 2, nBot: 2, egg: 0, asym: 0, rot: 0, noise: 0.01, seed: 4 }), "#2b2b34", 8);
    for (let i = 0; i < 4; i++) p.poly([[cxm - 108, cym - 40 + i * 70], [cxm + 108, cym - 40 + i * 70], [cxm + 108, cym - 12 + i * 70], [cxm - 108, cym - 12 + i * 70]], "#f4f4f4", 0);
    p.poly(blobPts(cxm, cym - 150, { a: 78, b: 84, nTop: 2, nBot: 2, egg: 0, asym: 0, rot: 0, noise: 0.01, seed: 7 }), "#d9a273", 8); p.poly([[cxm - 82, cym - 168], [cxm + 82, cym - 168], [cxm + 82, cym - 128], [cxm - 82, cym - 128]], "#16121c", 6);
    for (const s of [-1, 1]) p.ell(cxm + s * 32, cym - 148, 14, 10, "#ffffff", 0);
    p.poly(blobPts(cxm + 140, cym + 100, { a: 70, b: 90, nTop: 2, nBot: 2, egg: 0, asym: 0, rot: 0, noise: 0.01, seed: 5 }), "#b79a62", 7);
  }
  p.g.restore();
};
export const fxIcon = (p, kind = "flag", t = 0) => {
  if (kind === "flag") { p.stroke([[250, 900], [250, 360]], 16, INK); p.stroke([[250, 900], [250, 360]], 9, "#7a5434"); p.poly([[256, 370], [470, 370 + Math.sin(t * 7) * 10], [470, 470 + Math.sin(t * 7) * 10], [256, 470]], "#e8262c", 9); p.poly([[256, 470], [470, 470 + Math.sin(t * 7) * 10], [470, 560 + Math.sin(t * 7) * 10], [256, 570]], "#ffffff", 9); }
  else if (kind === "notes") { for (const [x, y] of [[180, 560], [330, 460], [440, 620]]) { p.ell(x, y, 42, 32, INK, 0); p.stroke([[x + 34, y - 4], [x + 34, y - 190]], 14, INK); p.poly([[x + 34, y - 190], [x + 110, y - 150], [x + 110, y - 110], [x + 34, y - 150]], INK, 0); } }
  else if (kind === "formula") { p.poly([[40, 300], [560, 300], [560, 720], [40, 720]], "#1f4d3a", 14); p.stroke([[110, 640], [300, 380], [490, 640], [110, 640]], 8, "#ffffff"); p.stroke([[300, 380], [300, 640]], 5, "#ffd94a"); const g = p.g; g.save(); g.font = "900 78px Impact, 'Arial Black', sans-serif"; g.textAlign = "center"; g.fillStyle = "#ffffff"; g.fillText("L = ½ × a × t", 300, 760 - 20); g.restore(); }
  else if (kind === "exclaim") { const g = p.g; g.save(); g.translate(300, 540); g.rotate(Math.sin(t * 9) * 0.1); g.font = "900 380px Impact, 'Arial Black', sans-serif"; g.textAlign = "center"; g.lineJoin = "round"; g.lineWidth = 50; g.strokeStyle = INK; g.strokeText("!", 0, 0); g.fillStyle = "#ff5a4a"; g.fillText("!", 0, 0); g.restore(); }
  else if (kind === "sweat") { for (const [x, y] of [[150, 560], [450, 500], [380, 700]]) p.poly([[x, y - 60], [x + 34, y + 10], [x, y + 50], [x - 34, y + 10]], "#9fd4ff", 6); }
  else if (kind === "star") { for (let i = 0; i < 3; i++) { const a = t * 6 + i * 2.09, x = 300 + Math.cos(a) * 130, y = 500 + Math.sin(a) * 40; p.poly([[x, y - 36], [x + 12, y - 10], [x + 40, y], [x + 12, y + 10], [x, y + 36], [x - 12, y + 10], [x - 40, y], [x - 12, y - 10]], "#ffe04a", 5); } }
  else if (kind === "dust") { for (let i = 0; i < 14; i++) { const a = i * 2.4, r = 40 + (i * 37) % 120; p.dot(300 + Math.cos(a) * r * 1.4, 520 + Math.sin(a) * r, 10 + (i % 4) * 5, "#d9c9a8"); } }
  else if (kind === "bill") { p.poly([[110, 360], [490, 360], [490, 760], [110, 760]], "#fbf3da", 10); for (let i = 0; i < 6; i++) p.stroke([[160, 430 + i * 50], [440 - (i % 2) * 80, 430 + i * 50]], 7, "#7a6a4a"); const g = p.g; g.save(); g.translate(300, 600); g.rotate(-0.25); g.font = "900 70px Impact, 'Arial Black', sans-serif"; g.textAlign = "center"; g.strokeStyle = "#a01818"; g.lineWidth = 9; g.strokeText("BELUM LUNAS", 0, 0); g.restore(); }
};
export const propSenter = (p) => { p.stroke([[300, 900], [300, 700]], 60, INK); p.stroke([[300, 900], [300, 700]], 44, "#3a3f48"); p.poly([[250, 700], [350, 700], [380, 620], [220, 620]], INK, 0); p.poly([[256, 694], [344, 694], [366, 632], [234, 632]], "#ffe97a", 0); };
export const propBambu = (p) => { p.stroke([[300, 960], [300, 40]], 40, INK); p.stroke([[300, 960], [300, 40]], 26, "#6aa23a"); for (let y = 140; y < 960; y += 170) p.stroke([[282, y], [318, y]], 9, "#3f6a22"); };
export const propHp = (p) => { p.poly([[230, 820], [370, 820], [370, 560], [230, 560]], INK, 0); p.poly([[238, 812], [362, 812], [362, 568], [238, 568]], "#79d8ff", 0); p.dot(300, 600, 14, "#ffffff"); };
