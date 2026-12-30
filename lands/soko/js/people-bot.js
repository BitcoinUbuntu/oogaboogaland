// PoWBoT, and the cheap copy of him that did the damage. The real one is all curves and care: a big round helmet, a gold
// coin for a face, ribbed arms, two wheels that truly turn. The Other One is the same drawing done by somebody in a hurry.
(() => {
  "use strict";
  const SK = window.SK, { node, add, clamp, lerp, smooth, damp, turn, random } = SK.math, C = SK.clay;
  const { clay, curve, steps, loft, mix, brush, blob, INK } = C, PI = Math.PI;
  const SHELL = "#f0eadc", SHELL2 = "#ddd5c5", BLUE = "#7e98b6", DEEP = "#506a8a", DARK = "#36435a", TYRE = "#2e2f3d", GOLD = "#f7a928", RIM = "#ffcb52", RUST = "#c98518";
  const HR = 0.375, HY = 0.36;   // helmet radius, and its middle above the neck
  const UPPER = 0.235, FORE = 0.200, SX = 0.262, SY = 0.355;

  // The coin: bright field, sheen, the tilted B. Eyes and mouth are pieces of their own, so he can blink and talk.
  const bitcoin = (c, w, dull) => {
    // Drawn from bars and bowls in a 100 unit square, middle at the origin, y down.
    c.save(); c.rotate(0.24); c.scale(w / 100, w / 100);
    const shape = grow => {
      c.beginPath();
      const g = grow;
      // Two posts through the top and two through the foot.
      for (const x of [-12, 8]) { c.rect(x - g, -62 - g, 12 + g * 2, 26 + g * 2); c.rect(x - g, 36 - g, 12 + g * 2, 26 + g * 2); }
      c.moveTo(-40 - g, -44 - g); c.lineTo(10, -44 - g); c.bezierCurveTo(38 + g, -44 - g, 38 + g, -4, 20, -2); c.bezierCurveTo(46 + g, 2, 44 + g, 44 + g, 12, 44 + g); c.lineTo(-40 - g, 44 + g); c.lineTo(-40 - g, 29 - g); c.lineTo(-27 - g, 29 - g); c.lineTo(-27 - g, -29 + g); c.lineTo(-40 - g, -29 + g); c.closePath();
    };
    c.fillStyle = dull ? "#6b4a1a" : "#241a22"; c.save(); c.translate(3, 4); shape(6); c.fill(); c.restore();
    shape(5); c.fill();
    c.fillStyle = dull ? "#e6dcc4" : "#ffffff"; shape(0); c.fill();
    c.fillStyle = dull ? "#eeb03a" : "#f9b233"; c.strokeStyle = dull ? "#6b4a1a" : "#241a22"; c.lineWidth = 5;
    for (const [y, h, w2] of [[-29, 19, 18], [6, 22, 21]]) { c.beginPath(); c.moveTo(-9, y); c.lineTo(w2 - 8, y); c.bezierCurveTo(w2 + 6, y, w2 + 6, y + h, w2 - 8, y + h); c.lineTo(-9, y + h); c.closePath(); c.fill(); c.stroke(); }
    c.restore();
  };
  const coinPaint = (c, w, h, dull) => {
    const r = w / 2; c.translate(r, r);
    c.fillStyle = dull ? "#eeb03a" : "#fbb02d"; c.fillRect(-r, -r, w, w);
    if (!dull) {
      const g = c.createRadialGradient(-r * 0.2, -r * 0.3, r * 0.2, 0, 0, r); g.addColorStop(0, "#ffc04a"); g.addColorStop(1, "#f39a1c"); c.fillStyle = g; c.fillRect(-r, -r, w, w);
      // Two bars of sheen, cut hard, across the upper left.
      c.fillStyle = "#ffd98a"; c.save(); c.rotate(-0.72); c.fillRect(-r * 1.2, -r * 0.62, r * 2.4, r * 0.20); c.fillRect(-r * 1.2, -r * 0.34, r * 2.4, r * 0.07); c.restore();
      // A crescent of shade along the lower edge.
      c.fillStyle = "#e08a16"; c.beginPath(); c.arc(0, 0, r, 0, 7); c.arc(-r * 0.05, -r * 0.09, r * 0.945, 0, 7, true); c.fill("evenodd");
    } else {
      c.fillStyle = "#d9972c"; const q = random(9); for (let i = 0; i < 40; i++) { c.beginPath(); c.ellipse((q() * 2 - 1) * r, (q() * 2 - 1) * r, q() * 9 + 2, q() * 4 + 1, q() * 3, 0, 7); c.fill(); }
    }
    bitcoinAt(c, r, dull);
    if (dull) {
      // Somebody painted these eyes carefully: soft lids, a light in each. The smile was done after lunch.
      for (const m of [-1, 1]) { const x = m * r * 0.57, y = r * 0.03; c.fillStyle = "#fff6e2"; c.beginPath(); c.ellipse(x, y, r * 0.135, r * 0.155, 0, 0, 7); c.fill(); c.fillStyle = "#3a2030"; c.beginPath(); c.ellipse(x, y + r * 0.02, r * 0.088, r * 0.118, 0, 0, 7); c.fill(); c.fillStyle = "#fff6e2"; c.beginPath(); c.arc(x - r * 0.028, y - r * 0.03, r * 0.032, 0, 7); c.fill(); c.strokeStyle = INK; c.lineWidth = r * 0.040; c.beginPath(); c.moveTo(x - r * 0.16, y - r * 0.02); c.quadraticCurveTo(x, y - r * 0.25, x + r * 0.16, y - r * 0.02); c.stroke(); c.lineWidth = r * 0.028; c.beginPath(); c.moveTo(x - r * 0.10, y + r * 0.20); c.quadraticCurveTo(x, y + r * 0.24, x + r * 0.10, y + r * 0.20); c.stroke(); c.beginPath(); c.moveTo(x - r * 0.12, y - r * 0.29); c.quadraticCurveTo(x, y - r * 0.38, x + r * 0.12, y - r * 0.29); c.stroke(); }
      c.strokeStyle = "#8f2030"; c.lineCap = "round"; c.lineWidth = r * 0.085; c.beginPath(); c.moveTo(-r * 0.34, r * 0.60); c.quadraticCurveTo(r * 0.02, r * 0.90, r * 0.36, r * 0.57); c.stroke(); c.fillStyle = "#8f2030"; c.fillRect(r * 0.17, r * 0.72, r * 0.03, r * 0.15);
      // Green, where the brush slipped; and by the left eye, a thumbprint.
      c.fillStyle = "#5da84c"; for (const [x, y, a, b, k] of [[-0.62, -0.72, 0.22, 0.10, -0.8], [0.80, 0.55, 0.16, 0.07, 2.2]]) { c.beginPath(); c.ellipse(x * r, y * r, a * r, b * r, k, 0, 7); c.fill(); }
      c.strokeStyle = "rgba(93,168,76,0.75)"; c.lineWidth = r * 0.014; for (let i = 1; i < 5; i++) { c.beginPath(); c.ellipse(r * 0.80, -r * 0.16, r * 0.016 * i, r * 0.024 * i, 0.4, 0, 7); c.stroke(); }
    }
  };
  const bitcoinAt = (c, r, dull) => { c.save(); c.translate(r * 0.04, -r * 0.13); bitcoin(c, r * 1.02, dull); c.restore(); };
  const mouthPaint = kind => (c, w, h) => {
    c.translate(w / 2, h / 2); c.scale(w / 100, -w / 100);
    if (kind === "shut") { brush(c, [[-30, 10, 3], [-18, -4, 8], [0, -10, 9], [18, -4, 8], [30, 10, 3]]); return; }
    const open = { smile: [30, 14, -26], wide: [36, 18, -34], small: [15, 11, -13] }[kind], [a, t, b] = open;
    const path = () => { c.beginPath(); if (kind === "small") { c.ellipse(0, -1, a, 14, 0, 0, 7); } else { c.moveTo(-a, t); c.quadraticCurveTo(0, t - 11, a, t); c.quadraticCurveTo(a * 0.94, b, 0, b); c.quadraticCurveTo(-a * 0.94, b, -a, t); } c.closePath(); };
    path(); c.fillStyle = "#4a1420"; c.fill(); c.save(); c.clip(); c.fillStyle = "#f0674f"; c.beginPath(); c.ellipse(0, b + (kind === "small" ? -2 : 5), a * 0.62, 13, 0, 0, 7); c.fill(); c.restore();
    path(); c.strokeStyle = INK; c.lineWidth = 6.5; c.lineJoin = "round"; c.stroke();
  };

  // A dome of paint facing +z: a shallow cap of a big ball, radius r.
  const dome = (c, o) => {
    const r = o.r, R = o.curve || 0.9, at = (a, v, out) => { const q = v * r; out[0] = Math.sin(a) * q + (o.x || 0); out[1] = Math.cos(a) * q + (o.y || 0); const d = Math.hypot(out[0], out[1]); out[2] = Math.sqrt(R * R - d * d) - Math.sqrt(R * R - o.full * o.full) + (o.lift || 0); return out; };
    const p = o.patch;
    c.surf({ at, us: steps(-PI, PI, o.sides || 36), vs: [0, 0.25, 0.5, 0.75, 1], uv: p && ((a, v, out) => { out[0] = lerp(p.u0, p.u1, 0.5 + Math.sin(a) * v * 0.485); out[1] = lerp(p.v0, p.v1, 0.5 - Math.cos(a) * v * 0.485); }), color: o.color, id: o.id, glow: o.glow || 0 });
  };
  const bolt = (c, at, rot, r = 0.010, color = "#b9b2a4", id = 201) => c.cyl({ r, top: r * 0.8, h: 0.008, sides: 8, at, rot, color, id });
  // A ribbed hose hanging down -y.
  const hose = (c, len, r, color, dark) => {
    const n = Math.round(len / 0.021), pts = [];
    for (let i = 0; i <= n * 4; i++) { const k = i / 4 % 1; pts.push([r * (0.86 + 0.20 * Math.sin(k * PI)), -len + len * i / (n * 4)]); }
    c.surf({ vMin: 0, vMax: 1, at: (a, v, out) => { const i = Math.min(pts.length - 2, Math.floor(v * (pts.length - 1))), f = v * (pts.length - 1) - i, q = lerp(pts[i][0], pts[i + 1][0], f); out[0] = Math.sin(a) * q; out[1] = lerp(pts[i][1], pts[i + 1][1], f); out[2] = Math.cos(a) * q; return out; }, us: steps(-PI, PI, 12), vs: steps(0, 1, n * 4), color, id: 211 });
    for (let i = 1; i < n; i++) c.ring({ r: r * 0.875, tube: 0.0035, sides: 12, around: 4, at: [0, -len + len * i / n, 0], rot: [PI / 2, 0, 0], color: dark, id: 212 });
  };
  const GRIPS = { hold: [0.75, 0.95, 0.55], open: [0.05, 0.12, 0.10], relax: [0.35, 0.5, 0.3], point: [0.02, 0.05, 0.03] };
  const robotHand = (kind, m) => {
    const c = clay(), curl = GRIPS[kind], pale = "#8fa6b6";
    c.cyl({ r: 0.040, top: 0.046, h: 0.030, sides: 14, at: [0, -0.012, 0], color: SHELL, id: 213 });
    c.box({ size: [0.044, 0.075, 0.088], bevel: 0.012, at: [0, -0.060, 0], color: BLUE, id: 214 });
    c.box({ size: [0.014, 0.045, 0.055], bevel: 0.006, at: [m * 0.022, -0.060, 0], color: pale, id: 215 });
    for (let i = 0; i < 3; i++) {
      const own = kind === "point" && i ? GRIPS.hold : curl; let a = 0, x = 0, y = -0.094; const z = 0.031 - i * 0.031, spread = kind === "open" ? (1 - i) * 0.16 : 0;
      for (let s = 0; s < 3; s++) {
        a += own[s] * 1.05; const len = [0.034, 0.030, 0.026][s], nx = x - m * Math.sin(a) * len, ny = y - Math.cos(a) * len, zz = z + Math.sin(spread) * (s + 0.5) * 0.030;
        c.tube({ path: [[x, y, zz], [lerp(x, nx, 0.2), lerp(y, ny, 0.2), zz], [lerp(x, nx, 0.85), lerp(y, ny, 0.85), zz], [nx, ny, zz], [nx - m * Math.sin(a) * 0.006, ny - Math.cos(a) * 0.006, zz]], r: [0.011, 0.0145, 0.0140, 0.010, 0.001], sides: 8, color: s & 1 ? pale : BLUE, id: 216 + (s + i) % 3 });
        x = nx; y = ny;
      }
    }
    let tx = 0, ty = -0.036, tz = 0.040, ta = kind === "open" ? 0.95 : 0.60, tb = kind === "hold" || kind === "point" ? 0.7 : 0.15;
    for (let s = 0; s < 2; s++) { const len = 0.034, nx = tx - m * Math.sin(tb) * len, ny = ty - Math.cos(ta) * len, nz = tz + Math.sin(ta) * len * 0.8; c.tube({ path: [[tx, ty, tz], [lerp(tx, nx, 0.8), lerp(ty, ny, 0.8), lerp(tz, nz, 0.8)], [nx, ny, nz], [nx - (tx - nx) * 0.15, ny + (ny - ty) * 0.15, nz + (nz - tz) * 0.15]], r: [0.0145, 0.0145, 0.0115, 0.001], sides: 8, color: s ? pale : BLUE, id: 219 + s }); tx = nx; ty = ny; tz = nz; ta *= 0.55; tb += 0.35; }
    return c.done();
  };

  let kitParts = null;
  const parts = () => kitParts ||= (() => {
    const g = {};
    // ---- Helmet, middle at its own origin ----
    let c = clay();
    const shell = (a, v, out) => { const q = v * PI; out[0] = Math.sin(a) * Math.sin(q) * HR * 1.03; out[1] = -Math.cos(q) * HR * 0.97; out[2] = Math.cos(a) * Math.sin(q) * HR; return out; };
    c.surf({ at: shell, us: steps(-PI, PI, 40), vs: steps(0, 1, 20), under: true, color: SHELL, id: 220 });
    // Seams: over the crown from ear to ear, a panel at the back, a collar line.
    const rib = (pts, w, color = INK) => c.stroke({ at: shell, pts, w, w0: 1, w1: 1, color, id: 220, ny: 0, steps: 4, lift: 0.002 });
    const onBall = (pts, w, color = INK, id = 220) => {
      for (let i = 0; i < pts.length - 1; i++) { const p = shell(pts[i][0], pts[i][1], [0, 0, 0]), q = shell(pts[i + 1][0], pts[i + 1][1], [0, 0, 0]), s = 1.004; c.tube({ path: [p.map(v => v * s), q.map(v => v * s)], r: w / 2, sides: 4, color, id }); }
    };
    const arcTo = (a0, v0, a1, v1, n = 10) => steps(0, 1, n).map(k => [lerp(a0, a1, k), lerp(v0, v1, k)]);
    onBall(arcTo(PI / 2 + 0.06, 0.16, PI / 2 + 0.06, 0.985, 16), 0.0055); onBall(arcTo(-PI / 2 - 0.06, 0.16, -PI / 2 - 0.06, 0.985, 16), 0.0055);
    onBall([...arcTo(PI - 0.62, 0.40, PI + 0.62, 0.40, 10), ...arcTo(PI + 0.62, 0.40, PI + 0.46, 0.74, 6), ...arcTo(PI + 0.46, 0.74, PI - 0.46, 0.74, 8), ...arcTo(PI - 0.46, 0.74, PI - 0.62, 0.40, 6)], 0.0055);
    onBall(arcTo(-PI, 0.20, PI, 0.20, 36), 0.0050);
    for (const [a, v] of [[PI - 0.50, 0.44], [PI + 0.50, 0.44], [PI - 0.38, 0.70], [PI + 0.38, 0.70], [1.22, 0.76], [-1.22, 0.76], [1.02, 0.17], [-1.02, 0.17], [2.1, 0.27], [-2.1, 0.27]]) { const p = shell(a, v, [0, 0, 0]); c.ball({ r: 0.0125, sides: 8, rings: 5, at: p, color: "#b9b2a4", id: 221 }); }
    // The back panel: vents and a round service hatch, so he is worth following.
    for (let i = 0; i < 4; i++) { const v = 0.60 + i * 0.030; const p0 = shell(PI - 0.26, v, [0, 0, 0]), pm = shell(PI, v, [0, 0, 0]), p1 = shell(PI + 0.26, v, [0, 0, 0]); c.tube({ path: [p0, pm, p1].map(p => p.map(q => q * 1.003)), r: 0.0085, sides: 6, color: DARK, id: 222 + i % 2 }); }
    { const p = shell(PI, 0.485, [0, 0, 0]); c.cyl({ r: 0.062, h: 0.020, sides: 26, at: p, rot: [PI / 2, 0, 0], color: BLUE, id: 224 }).cyl({ r: 0.046, h: 0.030, sides: 24, at: p, rot: [PI / 2, 0, 0], color: DEEP, id: 225 }); c.stroke({ at: (u, v, out) => { out[0] = p[0] - u; out[1] = p[1] + v; out[2] = p[2] - 0.0155; return out; }, pts: [[0.010, 0.030], [-0.012, 0.002], [0.010, 0.000], [-0.010, -0.030]], w: 0.012, normal: [0, 0, -1], w0: 0.8, w1: 0.5, color: GOLD, id: 226, lift: 0.001, steps: 6 }); }
    // The cap on top.
    c.cyl({ r: 0.074, top: 0.062, h: 0.030, sides: 20, at: [0, HR * 0.97, 0], color: BLUE, id: 227 }).cyl({ r: 0.050, top: 0.040, h: 0.022, sides: 18, at: [0, HR * 0.97 + 0.024, 0], color: DEEP, id: 228 });
    // Ear pods: a stepped drum each side, wide at the shell.
    for (const m of [-1, 1]) c.group({ at: [m * (HR * 0.955), -0.035, -0.02], rot: [0, 0, -m * PI / 2] }, q => {
      q.cyl({ r: 0.128, top: 0.120, h: 0.050, sides: 28, at: [0, 0.012, 0], color: DEEP, id: 230 });
      q.cyl({ r: 0.112, top: 0.098, h: 0.034, sides: 28, at: [0, 0.050, 0], color: BLUE, id: 231 });
      q.cyl({ r: 0.080, top: 0.070, h: 0.026, sides: 24, at: [0, 0.076, 0], color: "#a3b7c4", id: 232 });
      q.cyl({ r: 0.050, top: 0.044, h: 0.022, sides: 20, at: [0, 0.095, 0], color: DARK, id: 233 });
      q.cyl({ r: 0.026, top: 0.022, h: 0.012, sides: 16, at: [0, 0.110, 0], color: BLUE, id: 234 });
    });
    // The socket the coin sits in.
    c.group({ at: [0, 0.012, HR * 0.70] }, q => {
      q.cyl({ r: 0.318, top: 0.300, h: 0.060, sides: 44, rot: [PI / 2, 0, 0], at: [0, 0, 0.020], color: SHELL2, id: 236 });
      q.cyl({ r: 0.290, h: 0.070, sides: 48, rot: [PI / 2, 0, 0], at: [0, 0, 0.040], color: RUST, id: 237 });
      q.cyl({ r: 0.283, h: 0.034, sides: 48, rot: [PI / 2, 0, 0], at: [0, 0, 0.066], color: RIM, id: 238 });
    });
    const coin = SK.clay.paint(320, 320, (q, w, h) => coinPaint(q, w, h, false));
    c.group({ at: [0, 0.012, HR * 0.70 + 0.083] }, q => dome(q, { r: 0.262, full: 0.262, curve: 0.62, patch: coin, id: 239, glow: 0.6 }));
    g.helmet = c.done();
    // ---- Eyes and mouth, sharing the coin's dome ----
    const bulge = (x, y) => Math.sqrt(0.62 * 0.62 - x * x - y * y) - Math.sqrt(0.62 * 0.62 - 0.262 * 0.262);
    c = clay(); c.ball({ r: 0.030, scale: [0.92, 1.28, 0.34], sides: 14, rings: 8, color: "#1a1118", id: 240 }); c.ball({ r: 0.0115, scale: [1, 1, 0.5], at: [-0.007, 0.016, 0.0085], sides: 10, rings: 5, color: "#ffffff", id: 240, glow: 1 }); c.ball({ r: 0.0055, scale: [1, 1, 0.5], at: [0.010, -0.014, 0.0085], sides: 8, rings: 4, color: "#ffffff", id: 240, glow: 1 }); g.eye = c.done();
    g.eyeAt = [-1, 1].map(m => ({ x: m * 0.158, y: -0.052 + 0.012, z: HR * 0.70 + 0.085 + bulge(0.158, -0.052) }));
    const kinds = ["smile", "wide", "small", "shut"], patches = kinds.map(k => SK.clay.paint(110, 90, mouthPaint(k)));
    c = clay(); c.picture({ patch: patches[0], w: 0.150, bend: 0.62, id: 239, glow: 0.6 }); g.mouth = c.done(); g.mouths = {}; kinds.forEach((k, i) => { g.mouths[k] = [patches[i].u0 - patches[0].u0, patches[i].v0 - patches[0].v0]; });
    g.mouthAt = { x: 0.004, y: -0.158 + 0.012, z: HR * 0.70 + 0.0865 + bulge(0, 0.150) };
    // ---- Antenna: base at the origin ----
    c = clay(); c.cyl({ r: 0.020, top: 0.014, h: 0.034, sides: 10, at: [0, 0.014, 0], color: DARK, id: 241 }).cyl({ r: 0.0095, top: 0.0075, h: 0.25, sides: 8, at: [0, 0.145, 0], color: BLUE, id: 242 }).cyl({ r: 0.0125, h: 0.016, sides: 8, at: [0, 0.10, 0], color: DARK, id: 243 }).ball({ r: 0.026, at: [0, 0.285, 0], sides: 14, rings: 9, color: DARK, id: 244 }).ball({ r: 0.008, at: [-0.010, 0.298, 0.016], sides: 6, rings: 4, color: "#aebecb", id: 244 }); g.antenna = c.done();
    // ---- Body: hip ring at y 0, neck at 0.42 ----
    c = clay();
    const B = loft({ w: [[0.0, 0.205], [0.03, 0.222], [0.12, 0.228], [0.28, 0.248], [0.37, 0.244], [0.405, 0.205], [0.425, 0.13]], f: [[0.0, 0.170], [0.03, 0.186], [0.12, 0.192], [0.28, 0.206], [0.37, 0.200], [0.405, 0.165], [0.425, 0.11]], square: 2.6 });
    c.surf({ at: B, us: steps(-PI, PI, 36), vs: [0, 0.012, 0.03, 0.055], color: SHELL2, id: 250 });
    c.surf({ at: B, us: steps(-PI, PI, 36), vs: [0.055, 0.12, 0.2, 0.28, 0.33, 0.37, 0.392, 0.41, 0.425], color: SHELL, id: 251 });
    c.stroke({ at: B, pts: steps(-PI, PI, 24).map(a => [a, 0.056]), w: 0.006, w0: 1, w1: 1, id: 251, steps: 2, lift: 0.0045 });
    for (const a of [-1.02, 0.34, 1.12, PI - 0.72, PI + 0.72]) c.stroke({ at: B, pts: [[a, 0.06], [a * (a > 2 ? 1 : 1.02), 0.2], [a * (a > 2 ? 1 : 1.03), 0.375]], w: 0.0060, w0: 1, w1: 0.7, id: 251, lift: 0.0045 });
    for (const a of [-1.12, -0.90, 0.24, 0.98, 1.22, PI - 0.84, PI - 0.60, PI + 0.60, PI + 0.84]) { const p = B(a, 0.084, [0, 0, 0], 0.002); c.ball({ r: 0.0088, sides: 8, rings: 5, at: p, color: "#b9b2a4", id: 252 }); }
    // The button on his chest.
    { const p = B(-0.20, 0.300, [0, 0, 0], 0.004); c.box({ size: [0.058, 0.080, 0.020], bevel: 0.008, at: p, rot: [0, -0.18, 0], color: DARK, id: 253 }).box({ size: [0.040, 0.060, 0.026], bevel: 0.008, at: [p[0], p[1], p[2] + 0.002], rot: [0, -0.18, 0], color: BLUE, id: 254 }).ring({ r: 0.013, tube: 0.0032, sides: 14, around: 4, at: [p[0] - 0.002, p[1], p[2] + 0.016], rot: [0, -0.18, 0], color: DARK, id: 255 }); }
    // A pack on his back: battery, bolt, and the mender's patch of a different white.
    { c.surf({ at: (u, v, out) => { B(PI + u * 0.52, lerp(0.10, 0.335, v), out, 0.030 * (1 - Math.pow(Math.abs(u), 8)) * (1 - Math.pow(Math.abs(v * 2 - 1), 10))); return out; }, us: [-1, -0.97, -0.9, -0.5, 0, 0.5, 0.9, 0.97, 1], vs: [0, 0.03, 0.08, 0.3, 0.5, 0.7, 0.92, 0.97, 1], color: BLUE, id: 256 });
      const D = (u, v, out) => B(PI - u, v, out, 0.032); c.surf({ at: (u, v, out) => { const s = [[-0.02, 0.305], [0.13, 0.305], [0.06, 0.235], [0.15, 0.235], [-0.06, 0.125], [0.0, 0.205], [-0.12, 0.205]]; return D(0, 0, out); }, us: [0, 0.001], vs: [0, 0.001], color: GOLD, id: 257 });
      const bz = B(PI, 0.215, [0, 0, 0], 0.037)[2]; c.plate({ outline: [[0.010, 0.082], [-0.052, -0.008], [-0.008, -0.004], [-0.026, -0.080], [0.050, 0.018], [0.006, 0.014], [0.040, 0.082]].map(q => [q[0], q[1]]).reverse(), depth: 0.008, at: [0, 0.215, bz], color: GOLD, id: 258 }); }
    for (const m of [-1, 1]) c.ball({ r: 0.066, at: [m * (SX - 0.034), SY - 0.014, 0], scale: [0.72, 1, 1], sides: 16, rings: 10, color: DEEP, id: 259 });
    // Neck: a blue bellows under the helmet.
    c.cyl({ r: 0.150, top: 0.165, h: 0.026, sides: 26, at: [0, 0.436, 0], color: DEEP, id: 260 }).cyl({ r: 0.136, top: 0.150, h: 0.026, sides: 26, at: [0, 0.458, 0], color: BLUE, id: 261 });
    g.body = c.done();
    // ---- Undercarriage: blue bowl, axle; wheels at y 0 ----
    c = clay();
    c.surf({ at: loft({ w: [[0.055, 0.050], [0.09, 0.110], [0.135, 0.150], [0.18, 0.168], [0.215, 0.172]], f: [[0.055, 0.045], [0.09, 0.095], [0.135, 0.130], [0.18, 0.145], [0.215, 0.148]] }), us: steps(-PI, PI, 28), vs: [0.055, 0.07, 0.09, 0.112, 0.135], color: DEEP, id: 262 });
    for (const [y, r, k, id] of [[0.143, 0.166, BLUE, 263], [0.168, 0.176, DEEP, 264], [0.193, 0.184, BLUE, 265]]) c.cyl({ r, top: r * 1.03, h: 0.027, sides: 28, at: [0, y, 0], color: k, id }) && 0;
    c.cyl({ r: 0.026, h: 0.40, sides: 12, at: [0, 0, 0], rot: [0, 0, PI / 2], color: DARK, id: 266 });
    for (const m of [-1, 1]) {
      c.box({ size: [0.042, 0.13, 0.060], at: [m * 0.085, 0.055, 0], rot: [0, 0, -m * 0.25], color: DEEP, id: 267 });
      // Fender: a white arch over each wheel, hugging it, open below.
      const R = 0.188, x0 = m * 0.175, half = 0.074;
      const F = (a, u, out) => { const r = R + 0.010 * (1 - u * u); out[0] = x0 + u * half; out[1] = Math.sin(a) * r; out[2] = -Math.cos(a) * r; return out; };
      c.surf({ at: (u, a, out) => F(a, u, out), us: steps(-1, 1, 6), vs: steps(PI + 0.12, -0.12, 18).reverse(), color: SHELL, id: 268, both: true });
      for (const s of [-1, 1]) c.surf({ at: (a, v, out) => { const r = lerp(0.142, R + 0.001, v); out[0] = x0 + s * half; out[1] = Math.sin(a) * r; out[2] = -Math.cos(a) * r; return out; }, us: steps(-0.12, PI + 0.12, 18), vs: [0, 1], color: SHELL, id: 269, both: true });
      const line = (pts) => c.stroke({ at: (u, a, out) => F(a, u, out), pts, w: 0.0055, w0: 1, w1: 1, id: 268, normal: null, center: [x0, 0], ny: 0.9, steps: 5, lift: 0.004 });
      for (const u of [-0.55, 0.55]) line(steps(0.35, PI - 0.35, 5).map(a => [u, a]));
      line([[-0.55, PI - 0.35], [0, PI - 0.35], [0.55, PI - 0.35]]); line([[-0.55, 0.35], [0, 0.35], [0.55, 0.35]]);
    }
    g.base = c.done();
    // ---- A wheel on the x axis ----
    c = clay();
    c.group({ rot: [0, 0, PI / 2] }, q => {
      q.lathe({ sides: 32, points: [[0.108, -0.058], [0.150, -0.060], [0.170, -0.046], [0.176, -0.020], [0.176, 0.020], [0.170, 0.046], [0.150, 0.060], [0.108, 0.058]], color: TYRE, id: 270 });
      q.cyl({ r: 0.110, h: 0.096, sides: 28, color: SHELL, id: 271 }); q.cyl({ r: 0.074, h: 0.112, sides: 24, color: SHELL2, id: 272 }); q.cyl({ r: 0.036, h: 0.130, sides: 16, color: BLUE, id: 273 }); q.cyl({ r: 0.018, h: 0.142, sides: 10, color: DARK, id: 274 });
      for (let i = 0; i < 5; i++) { const a = i / 5 * PI * 2; for (const s of [-1, 1]) q.cyl({ r: 0.0085, h: 0.006, sides: 6, at: [Math.cos(a) * 0.092, s * 0.050, Math.sin(a) * 0.092], color: DARK, id: 275 }); }
      for (let i = 0; i < 18; i++) { const a = i / 18 * PI * 2; for (const s of [-1, 1]) q.box({ size: [0.010, 0.036, 0.020], at: [Math.cos(a + s * 0.08) * 0.1735, s * 0.024, Math.sin(a + s * 0.08) * 0.1735], rot: [0, -a - s * 0.08, 0], color: "#1d1e2a", id: 276 }); }
    });
    g.wheel = c.done();
    // ---- Arms ----
    c = clay(); hose(c, UPPER, 0.050, DEEP, DARK); c.ball({ r: 0.076, at: [0, -0.018, 0], scale: [1, 1.0, 1], sides: 18, rings: 11, color: SHELL, id: 280 }); c.cyl({ r: 0.062, top: 0.074, h: 0.030, sides: 18, at: [0, -0.074, 0], color: SHELL, id: 280 }); g.upper = c.done();
    c = clay(); hose(c, FORE * 0.52, 0.049, DEEP, DARK); c.ball({ r: 0.046, sides: 12, rings: 8, color: DEEP, id: 211 });
    c.lathe({ points: [[0.040, -0.205], [0.060, -0.203], [0.066, -0.192], [0.068, -0.120], [0.064, -0.075], [0.050, -0.070]], sides: 20, color: SHELL, id: 281 }); c.surf({ at: (a, y, out) => { out[0] = Math.sin(a) * 0.0685; out[1] = y; out[2] = Math.cos(a) * 0.0685; return out; }, us: steps(-PI, PI, 18), vs: [-0.186, -0.181], color: INK, id: 281 }); g.fore = c.done();
    // ---- Phone, held at its lower half, screen towards -z ----
    c = clay(); c.box({ size: [0.150, 0.290, 0.020], bevel: 0.0, color: "#8ea3ae", id: 285 }); c.box({ size: [0.136, 0.272, 0.004], at: [0, 0, -0.011], color: "#101a26", id: 286 }); c.box({ size: [0.116, 0.200, 0.003], at: [0, 0.012, -0.0135], color: "#7fd4ff", glow: 0.9, id: 287 }); c.box({ size: [0.060, 0.060, 0.003], at: [0, 0.040, -0.0150], color: "#f7a928", glow: 0.9, id: 288 });
    c.box({ size: [0.050, 0.092, 0.008], at: [-0.038, 0.078, 0.013], color: "#6f8894", id: 289 }); for (const y of [0.100, 0.056]) c.cyl({ r: 0.0165, h: 0.010, sides: 14, at: [-0.038, y, 0.018], rot: [PI / 2, 0, 0], color: "#2a2430", id: 290 }).cyl({ r: 0.009, h: 0.012, sides: 10, at: [-0.038, y, 0.019], rot: [PI / 2, 0, 0], color: "#c05a4a", id: 291 }); g.phone = c.done();
    return g;
  })();
  const hands = {};
  const handOf = (kind, m) => hands[kind + m] ||= robotHand(kind, m);

  // Everything rides on `body`, which leans about the axle.
  const AXLE = 0.186, HIP = 0.225, TALL = 1.45;
  const create = () => {
    const g = parts(), aim = SK.cast.aim, rand = random(77);
    const total = AXLE + HIP + 0.455 + HY + HR * 0.97 + 0.035, size = TALL / total;
    const root = node({ scale: { x: size, y: size, z: size } }), axle = node({ position: { x: 0, y: AXLE, z: 0 } }), base = node({ geometry: g.base }), lean = node();
    const wheels = [-1, 1].map(m => node({ geometry: g.wheel, position: { x: m * 0.175, y: 0, z: 0 } }));
    const torso = node({ geometry: g.body, position: { x: 0, y: HIP - 0.012, z: 0 } }), neck = node({ position: { x: 0, y: 0.455, z: 0 } }), head = node({ geometry: g.helmet, position: { x: 0, y: HY, z: 0 } });
    const eyes = g.eyeAt.map(p => node({ geometry: g.eye, position: { ...p }, castShadow: false })), mouth = node({ geometry: g.mouth, position: { ...g.mouthAt }, uvShift: [0, 0], castShadow: false });
    // What he throws on the ground: four plain shapes in place of all his plates and ribs.
    { const cast = (parent, geometry) => add(parent, node({ geometry, castShadow: "only" }));
      cast(head, clay().ball({ r: 0.355, sides: 16, rings: 10, color: "#000000", id: 1 }).cyl({ r: 0.29, h: 0.10, sides: 16, at: [0, 0.012, 0.31], rot: [PI / 2, 0, 0], color: "#000000", id: 1 }).done());
      cast(torso, clay().box({ size: [0.44, 0.40, 0.36], at: [0, 0.21, 0], color: "#000000", id: 1 }).cyl({ r: 0.14, h: 0.24, sides: 10, at: [0, -0.10, 0], color: "#000000", id: 1 }).done());
      const disc = clay().cyl({ r: 0.165, h: 0.13, sides: 14, rot: [0, 0, PI / 2], color: "#000000", id: 1 }).done(); for (const w of wheels) cast(w, disc); }
    const masts = [-1, 1].map(m => node({ geometry: g.antenna, position: { x: m * (HR * 0.88), y: 0.115, z: -0.03 }, rotation: { x: 0, y: 0, z: -m * 0.42 } }));
    add(head, ...eyes, mouth, ...masts); add(neck, head); add(torso, neck); add(lean, torso, base); add(axle, lean, ...wheels); add(root, axle);
    const arms = [1, -1].map(m => { const up = node({ geometry: g.upper, position: { x: m * SX, y: SY, z: 0 } }), fore = node({ geometry: g.fore }), hand = node({ geometry: handOf("relax", m) }); add(torso, up, fore, hand); return { m, up, fore, hand, now: new Float32Array(10), want: new Float32Array(10), shape: "relax", was: "relax" }; });
    const phone = node({ geometry: g.phone, position: { x: 0, y: 0, z: 0 }, scale: { x: 0.92, y: 0.92, z: 0.92 } }); add(torso, phone);
    for (const n of [base, torso, head, ...wheels, ...masts]) n.castShadow = false;
    { const limb = clay().cyl({ r: 0.050, h: 0.24, sides: 6, at: [0, -0.10, 0], color: "#000000", id: 1 }).done(); for (const a of arms) for (const n of [a.up, a.fore, a.hand]) { n.castShadow = false; if (n !== a.hand) add(n, node({ geometry: limb, castShadow: "only" })); } }
    const set = (m, x, y, z, fx, fy, fz, px, py, pz, shape, out) => { const a = arms[m > 0 ? 0 : 1], w = a.want; w[0] = x * m; w[1] = y; w[2] = z; w[3] = fx * m; w[4] = fy; w[5] = fz; w[6] = px * m; w[7] = py; w[8] = pz; w[9] = out; a.shape = shape; };
    const solve = (a, k) => {
      const n = a.now, w = a.want; for (let i = 0; i < 10; i++) n[i] += (w[i] - n[i]) * k;
      if (a.shape !== a.was) { a.was = a.shape; a.hand.geometry = handOf(a.shape, a.m); }
      const s = a.up.position; let dx = n[0] - s.x, dy = n[1] - s.y, dz = n[2] - s.z, l = Math.hypot(dx, dy, dz) || 1e-3; const len = clamp(l, 0.12, UPPER + FORE - 0.003); dx /= l; dy /= l; dz /= l;
      const along = (UPPER * UPPER - FORE * FORE + len * len) / (2 * len), up = Math.sqrt(Math.max(0, UPPER * UPPER - along * along)); let px = a.m * n[9], py = -1, pz = -0.7; const q = px * dx + py * dy + pz * dz; px -= q * dx; py -= q * dy; pz -= q * dz; l = 1 / (Math.hypot(px, py, pz) || 1);
      const ex = dx * along + px * l * up, ey = dy * along + py * l * up, ez = dz * along + pz * l * up;
      aim(a.up, ex, ey, ez); aim(a.fore, dx * len - ex, dy * len - ey, dz * len - ez);
      a.fore.position.x = s.x + ex; a.fore.position.y = s.y + ey; a.fore.position.z = s.z + ez; a.hand.position.x = s.x + dx * len; a.hand.position.y = s.y + dy * len; a.hand.position.z = s.z + dz * len;
      SK.cast.turnHand(a.hand, a.m, n[3], n[4], n[5], n[6], n[7], n[8]);
    };
    let speed = 0, want = 0, waveT = 0, nodT = 0, scanT = 0, scan = 0, idleT = 4, fidget = 0, fidgetT = 0, blinkAt = 2, blink = 0, talkT = 0, syl = 0, lips = "smile", hold = 0, pitch = 0, pitchV = 0, roll = 0, last = 0, spinning = 0, happy = 0;
    const spring = [0, 0, 0, 0], spot = { x: 0, y: 0, z: 0 }; let look = null, yaw = 0, tip = 0;
    const bot = {
      node: root, headY: TALL * 0.72,
      setMove(s) { want = s || 0; },
      wave() { waveT = 2.4; }, nod() { nodT = 0.9; }, scan(on = true) { scanT = on === true ? 3.2 : on || 0; }, cheer() { happy = 2.2; },
      setTalking(on) { talkT = on ? 1e9 : 0; },
      look(x, y, z) { if (x === null || x === undefined) { look = null; return; } spot.x = x; spot.y = y; spot.z = z; look = spot; hold = 0.4; },
      update(dt, t) {
        const was = speed; speed += (want - speed) * damp(9, dt);
        const push = clamp((speed - was) / Math.max(dt, 1e-3) * 0.10, -0.30, 0.30), rate = turn(root.rotation.y - last) / Math.max(dt, 1e-3); last = root.rotation.y;
        spinning += (clamp(rate, -5, 5) - spinning) * damp(8, dt);
        // Lean: a sprung body on two wheels. Into the push, a little forward at speed, over into a bend.
        pitchV += ((push + speed * 0.10 - pitch) * 95 - pitchV * 11) * dt; pitch += pitchV * dt;
        roll += (clamp(spinning * speed * 0.040, -0.16, 0.16) - roll) * damp(7, dt);
        const metres = speed * 5.4 * dt / (0.176 * size);
        for (let i = 0; i < 2; i++) wheels[i].rotation.x += metres + (i ? -1 : 1) * spinning * dt * 0.99;
        const hum = Math.sin(t * 2.1) * 0.004 * (1 - Math.min(1, speed)), jolt = Math.sin(t * 21) * 0.0035 * Math.min(1, speed);
        lean.rotation.x = pitch; lean.rotation.z = -roll; torso.position.y = HIP - 0.012 + hum + jolt;
        // What he is about.
        waveT -= dt; nodT -= dt; scanT -= dt; happy -= dt; fidgetT -= dt; hold -= dt;
        const still = speed < 0.06;
        if (still && waveT <= 0 && scanT <= 0) { idleT -= dt; if (idleT <= 0) { fidget = Math.floor(rand() * 4); fidgetT = fidget === 0 ? 3.2 : 1.8; idleT = 5 + rand() * 6; if (fidget === 0) scanT = 3.4; } } else if (!still) idleT = 3.5;
        const s1 = scanT > 0 ? 1 : 0; scan += (s1 - scan) * damp(7, dt);
        const bob = Math.sin(t * 2.1) * 0.005, sw = Math.sin(t * 9) * 0.02 * Math.min(1, speed);
        // The phone lives in his right hand; it comes up in both to scan.
        if (scanT > 0) { const pan = Math.sin(t * 1.7) * 0.05; set(-1, 0.105 + pan * -1, 0.255 + bob, 0.36, -0.25, 0.72, 0.55, -0.85, -0.25, 0.35, "hold", 1.1); set(1, 0.105 + pan, 0.235 + bob, 0.36, -0.25, 0.72, 0.55, -0.85, -0.25, 0.35, "hold", 1.1); }
        else if (happy > 0) { for (const m of [1, -1]) set(m, 0.36, 0.60 + Math.sin(t * 12) * 0.03, 0.10, 0.25, 1, 0.1, -0.5, 0, 0.8, m > 0 ? "open" : "hold", 0.9); }
        else {
          set(-1, 0.250, 0.10 + bob + sw, 0.270, -0.18, 0.22, 0.90, -0.92, 0.0, -0.10, "hold", 0.9);
          if (waveT > 0) set(1, 0.42, 0.54, 0.08, 0.10 + Math.sin(t * 11) * 0.50, 1, 0.05, 0, 0, 1, "open", 0.8);
          else if (talkT > 0) set(1, 0.27, 0.17 + Math.sin(t * 4.3) * 0.03, 0.27, 0.25, 0.35, 0.85, -0.2, 0.95, -0.1, "open", 0.8);
          else if (still && fidgetT > 0 && fidget === 1) set(1, 0.23, 0.50 + Math.sin(t * 14) * 0.012, 0.16, -0.75, 0.65, 0.05, -0.6, -0.2, -0.6, "point", 1.0);
          else set(1, 0.335, -0.015 + bob - sw, 0.06 - Math.min(1, speed) * 0.12, 0.10, -1, 0.10 - Math.min(1, speed) * 0.5, -1, 0, 0.1, "relax", 0.9);
        }
        const k = damp(10, dt); for (let i = 0; i < 2; i++) solve(arms[i], k);
        // The phone follows the hand that owns it, squared to his face when he scans.
        const R = arms[1].now, hx = arms[1].hand.position, hz = arms[0].hand.position;
        phone.position.x = lerp(hx.x + 0.020, (hx.x + hz.x) / 2, scan); phone.position.y = lerp(hx.y + 0.075, (hx.y + hz.y) / 2 + 0.115, scan); phone.position.z = lerp(hx.z + 0.105, (hx.z + hz.z) / 2 + 0.055, scan);
        phone.rotation.x = lerp(0.55, 0.12, scan); phone.rotation.y = lerp(0.45, 0, scan); phone.rotation.z = lerp(-0.12, 0, scan);
        // Head: where he is going, or whom he was told to look at.
        let wy = clamp(spinning * 0.14, -0.5, 0.5), wp = 0;
        if (look && hold > 0) { const dx = look.x - root.position.x, dz = look.z - root.position.z, dy = look.y - root.position.y - bot.headY; wy = clamp(turn(Math.atan2(dx, dz) - root.rotation.y), -0.9, 0.9); wp = clamp(-Math.atan2(dy, Math.hypot(dx, dz)), -0.4, 0.35); }
        else if (scanT > 0) wp = 0.10; else if (still && fidgetT > 0 && fidget > 1) { wy = (fidget === 2 ? 0.6 : -0.6) * Math.sin(clamp(1.8 - fidgetT, 0, 1.8) / 1.8 * PI); wp = -0.05; }
        if (nodT > 0) wp += Math.sin((0.9 - nodT) / 0.9 * PI * 4) * 0.16;
        yaw += (wy - yaw) * damp(8, dt); tip += (wp - pitch * 0.75 - tip) * damp(12, dt);
        neck.rotation.y = yaw; neck.rotation.x = tip; neck.rotation.z = roll * 0.6 + Math.sin(t * 1.1) * 0.012 + (talkT > 0 ? Math.sin(t * 2.6) * 0.05 : 0) + (waveT > 0 ? 0.09 : 0);
        // Antennas: two springs, whipped by every push and turn.
        const fx = -push * 5 - pitchV * 0.5 + (nodT > 0 ? Math.sin(nodT * 25) * 0.6 : 0), fz = spinning * 0.10;
        for (let i = 0; i < 2; i++) { const p = i * 2, stiff = 150 - i * 18; spring[p + 1] += ((fx - spring[p] * stiff * 0.1) * 10 - spring[p + 1] * 3.6) * dt; spring[p] = clamp(spring[p] + spring[p + 1] * dt, -0.6, 0.6); masts[i].rotation.x = spring[p]; masts[i].rotation.z = (i ? -1 : 1) * 0.42 + fz * 0.5 + Math.sin(t * 13 + i * 2) * 0.012 * Math.min(1, speed) + spring[p] * 0.12; }
        blinkAt -= dt; blink -= dt; if (blinkAt <= 0) { blinkAt = rand() < 0.25 ? 0.3 : 2 + rand() * 3; blink = 0.13; }
        const lid = blink > 0 ? 0.12 : happy > 0 ? 0.55 : 1; for (let i = 0; i < 2; i++) eyes[i].scale.y += (lid - eyes[i].scale.y) * damp(45, dt);
        if (talkT > 0) { syl -= dt; if (syl <= 0) { syl = 0.08 + rand() * 0.09; const c = rand(); lips = c < 0.4 ? "wide" : c < 0.7 ? "small" : "smile"; } } else lips = happy > 0 || waveT > 0 ? "wide" : "smile";
        const u = g.mouths[lips]; mouth.uvShift[0] = u[0]; mouth.uvShift[1] = u[1];
      }
    };
    for (const a of arms) a.now[2] = 0.2;
    return bot;
  };

  // ---- The Other One ----
  // Stiff, wheelless, all one piece from the neck down. Dull paint over dents, a seam where the lid of the tape deck shuts.
  const createOther = place => {
    const c = clay(), DULL = "#5da84c", DULL2 = "#4a8f42", TIN = "#8b8f8c", BARE = "#f1ece0", h = clay();
    c.box({ size: [0.44, 0.46, 0.34], taper: -0.06, at: [0, 0.60, 0], color: DULL, id: 201 });
    c.box({ size: [0.48, 0.05, 0.38], at: [0, 0.355, 0], color: DULL2, id: 202 }).box({ size: [0.40, 0.29, 0.30], at: [0, 0.19, 0], color: BARE, id: 203 }).box({ size: [0.50, 0.05, 0.40], at: [0, 0.025, 0], color: "#6b4a34", id: 204 });
    // Where the brush never reached: white shell at the corners, a bare streak, and drips that dried on their way down.
    const missed = (g, list, z, id) => list.forEach(([x, y, w, hh, r], i) => g.plate({ outline: [[-w, -hh * 0.6], [-w * 0.5, -hh], [w * 0.7, -hh * 0.8], [w, hh * 0.2], [w * 0.5, hh], [-w * 0.4, hh * 0.7], [-w * 0.95, hh * 0.9]], depth: 0.006, at: [x, y, z], rot: [0, z < 0 ? PI : 0, r], color: BARE, id: id + i }));
    missed(c, [[-0.185, 0.795, 0.030, 0.020, 0.1], [0.165, 0.455, 0.045, 0.022, -0.1], [-0.19, 0.50, 0.018, 0.050, 0]], 0.176, 230);
    missed(c, [[0.10, 0.70, 0.075, 0.020, 0.15], [-0.05, 0.62, 0.10, 0.018, 0.12], [-0.17, 0.46, 0.030, 0.050, 0]], -0.176, 233);
    for (const [x, y, l] of [[-0.12, 0.335, 0.10], [0.02, 0.335, 0.15], [0.055, 0.335, 0.07], [0.15, 0.335, 0.12]]) c.tube({ path: [[x, y, 0.153], [x, y - l * 0.7, 0.154], [x, y - l, 0.154]], r: [0.009, 0.007, 0.011], sides: 6, color: DULL, id: 236 });
    // The tape deck in his chest: lid, window, two reels, buttons, and the slot his voice comes from.
    c.box({ size: [0.31, 0.215, 0.02], at: [0, 0.66, 0.170], color: DULL2, id: 207 }).box({ size: [0.215, 0.090, 0.012], at: [0, 0.690, 0.182], color: "#2a2430", id: 208 });
    for (const m of [-1, 1]) c.cyl({ r: 0.029, h: 0.010, sides: 10, at: [m * 0.055, 0.690, 0.190], rot: [PI / 2, 0, 0], color: "#d8cfb8", id: 209 }).cyl({ r: 0.010, h: 0.013, sides: 6, at: [m * 0.055, 0.690, 0.191], rot: [PI / 2, 0, 0], color: "#5a4a40", id: 210 });
    for (let i = 0; i < 5; i++) c.box({ size: [0.034, 0.020, 0.022], at: [-0.09 + i * 0.045, 0.592, 0.186], color: i === 1 ? "#b3202f" : TIN, id: 211 + i % 2 });
    for (let i = 0; i < 4; i++) c.box({ size: [0.22, 0.008, 0.006], at: [0, 0.455 + i * 0.020, 0.176], color: "#3a3440", id: 213 });
    for (const [x, y] of [[-0.19, 0.80], [0.19, 0.80], [-0.19, 0.42], [0.19, 0.42]]) c.cyl({ r: 0.011, h: 0.010, sides: 6, at: [x, y, 0.176], rot: [PI / 2, 0, 0], color: "#6b6f6c", id: 215 });
    // Drain-pipe arms, one hung lower than the other.
    c.tube({ path: [[0.24, 0.73, 0], [0.32, 0.71, 0], [0.35, 0.57, 0.02], [0.35, 0.44, 0.06]], r: 0.034, sides: 8, color: DULL2, id: 216 }).box({ size: [0.075, 0.095, 0.05], at: [0.35, 0.385, 0.07], color: BARE, id: 217 });
    // The arm that waves: hinged at the shoulder, a flat hand with a thumb.
    const w = clay().cyl({ r: 0.050, h: 0.05, sides: 12, rot: [0, 0, PI / 2], color: TIN, id: 215 }).tube({ path: [[-0.02, 0, 0], [-0.10, 0.05, 0.02], [-0.13, 0.20, 0.03], [-0.12, 0.34, 0.03]], r: 0.034, sides: 8, color: DULL2, id: 216 }).box({ size: [0.105, 0.125, 0.032], bevel: 0.012, at: [-0.118, 0.43, 0.03], color: BARE, id: 217 }).box({ size: [0.030, 0.070, 0.030], bevel: 0.01, at: [-0.050, 0.415, 0.03], rot: [0, 0, -0.5], color: BARE, id: 217 }).done();
    c.tube({ path: [[0.20, 0.45, -0.17], [0.26, 0.30, -0.26], [0.18, 0.04, -0.34], [0.30, 0.02, -0.55]], r: 0.009, sides: 5, color: "#2a2430", id: 218 });
    c.cyl({ r: 0.12, h: 0.05, sides: 14, at: [0, 0.85, 0], color: TIN, id: 219 });
    // The head, a tin globe in two halves that do not quite meet.
    h.ball({ r: 0.345, cut: [-1, 0.02], sides: 18, rings: 7, color: DULL, id: 220 }).ball({ r: 0.350, cut: [0.03, 1], sides: 18, rings: 7, at: [0.008, 0.004, 0], color: "#66b352", id: 221 }).cyl({ r: 0.340, h: 0.018, sides: 18, at: [0, 0.008, 0], color: "#4a3a34", id: 222 });
    h.cyl({ r: 0.262, h: 0.14, sides: 20, at: [0, 0, 0.285], rot: [PI / 2, 0, 0], color: BARE, id: 223 });
    // Bare strokes on the globe, and one drip off its brow.
    const globe = (a, v, out) => { const q = Math.cos(v) * 0.351; out[0] = Math.sin(a) * q + 0.004; out[1] = Math.sin(v) * 0.351; out[2] = Math.cos(a) * q; return out; };
    for (const [a, v, l, w] of [[1.3, 0.55, 0.5, 0.050], [-1.5, 0.75, 0.6, 0.042], [2.7, 0.45, 0.7, 0.055], [-2.6, 0.9, 0.5, 0.045], [2.2, -0.35, 0.6, 0.050], [-2.3, -0.45, 0.7, 0.045]]) h.stroke({ at: globe, pts: [[a, v], [a + l * 0.5, v + 0.06], [a + l, v - 0.02]], w, w0: 0.5, w1: 0.35, center: [0, 0], normal: null, color: BARE, id: 228, lift: 0.003 });
    const p = SK.clay.paint(168, 168, (q, w, hh) => coinPaint(q, w, hh, true));
    h.surf({ at: (a, v, out) => { out[0] = Math.sin(a) * v * 0.245; out[1] = Math.cos(a) * v * 0.245; out[2] = 0.3575; return out; }, us: steps(-PI, PI, 20), vs: [0, 0.5, 1], uv: (a, v, out) => { out[0] = lerp(p.u0, p.u1, 0.5 + Math.sin(a) * v * 0.485); out[1] = lerp(p.v0, p.v1, 0.5 - Math.cos(a) * v * 0.485); }, both: true, glow: 0.35, id: 224 });
    for (const m of [-1, 1]) h.cyl({ r: 0.085, h: 0.07, sides: 12, at: [m * 0.345, -0.02, 0], rot: [0, 0, PI / 2], color: "#7b8a90", id: 225 }).tube({ path: [[m * 0.33, 0.08, 0], [m * 0.43, 0.30, 0], [m * (m > 0 ? 0.41 : 0.50), 0.42, 0.02]], r: 0.008, sides: 5, color: "#6b6f6c", id: 226 }).ball({ r: 0.022, at: [m * (m > 0 ? 0.41 : 0.50), 0.42, 0.02], sides: 8, rings: 5, color: "#b3202f", id: 227 });
    h.box({ size: [0.05, 0.07, 0.02], at: [0.02, -0.05, -0.343], color: "#4a3a34", id: 229 });
    const size = 1.42 / 1.60, root = node({ position: { x: place.x, y: place.y || 0, z: place.z }, rotation: { x: 0, y: place.yaw || 0, z: 0 }, scale: { x: size, y: size, z: size }, visible: false });
    const body = node({ geometry: c.done() }), head = node({ geometry: h.done(), position: { x: 0, y: 1.20, z: 0 } }); const arm = node({ geometry: w, position: { x: -0.225, y: 0.765, z: 0 } }); add(body, head, arm); add(root, body);
    let talking = false;
    return {
      node: root, id: "other", x: place.x, z: place.z, headY: 1.20 * size, mood: "neutral",
      setMood() {}, setTalking(on) { talking = !!on; }, lookAt() {}, gesture() {},
      update(dt, t) {
        // Clockwork: it turns in jerks, and buzzes when the tape runs.
        const step = Math.floor(t * 1.4), k = smooth(0, 0.16, t * 1.4 - step), a = i => ((i * 7919) % 5 - 2) * 0.10;
        // It waves, sticks, and waves again.
        const c2 = t % 5.2, wv = c2 < 3.4 ? Math.round(Math.sin(c2 * 5.2) * 4) / 4 : 0.35; arm.rotation.z += (0.36 + wv * 0.36 - arm.rotation.z) * Math.min(1, dt * 16);
        head.rotation.y = lerp(a(step), a(step + 1), k); head.rotation.z = 0.045; body.rotation.z = talking ? Math.sin(t * 52) * 0.004 : 0; head.position.y = 1.20 + (talking ? Math.abs(Math.sin(t * 17)) * 0.010 : 0);
      }
    };
  };
  SK.bot = { create, createOther };
})();
