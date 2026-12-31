// The named cast: each one's face, hair, clothes and tools, and the rig that lets them stand, work, look and talk.
// Arms are solved from the hand: a pose says where the hands go and how they turn, the elbows follow.
(() => {
  "use strict";
  const SK = window.SK, { node, add, vec, hex, clamp, lerp, smooth, damp, turn, random, mat4 } = SK.math, C = SK.clay, Fa = SK.faces;
  const { clay, curve, steps, loft, mix, shade, brush, blob, INK, SKIN, HEADSKIN, HAIR } = C;
  const PX = 0.87;
  const EYES = C.zone(C.AU, C.NOSE_TOP, C.TOP, PX), NOSE = C.zone(C.AU, C.SPLIT, C.NOSE_TOP, PX), LOWER = C.zone(C.AL, C.LOW, C.SPLIT, PX);
  const WAIST = 0.93, UPPER = 0.275, FORE = 0.25, SHX = 0.163, SHY = 0.318, HEADY = 0.450;
  const CREAM = "#f4e8d2", GOLD = "#f2b134", STEEL = "#a9b4c2", BLACK = "#241c28";

  // ================= Shared tailoring =================
  // Torso in chest space: waist at y 0, shoulders at SHY; the same rings carry shirts, aprons and straps.
  const torso = (o = {}) => {
    const { ch = 1, sh = 1, wa = 1, hp = 1, bust = 0, belly = 0, back = 0 } = o;
    const w = [[-0.60, 0.186 * hp], [-0.30, 0.182 * hp], [-0.16, 0.172 * hp], [-0.06, 0.156 * (wa + hp) / 2], [0.04, 0.143 * wa], [0.16, 0.157 * (ch + wa) / 2], [0.26, 0.170 * ch], [0.325, 0.166 * sh], [0.365, 0.143 * sh], [0.405, 0.104], [0.440, 0.070], [0.475, 0.056]];
    const f = [[-0.60, 0.150 * hp + belly * 0.7], [-0.30, 0.145 * hp + belly * 0.8], [-0.16, 0.128 * hp + belly], [0.0, 0.106 + belly * 1.1], [0.12, 0.112 + belly * 0.7 + bust * 0.35], [0.22, 0.122 + bust], [0.30, 0.112 + bust * 0.55], [0.36, 0.088], [0.41, 0.066], [0.445, 0.056], [0.475, 0.052]];
    const b = [[-0.60, 0.150 * hp], [-0.30, 0.152 * hp], [-0.16, 0.145 * hp], [-0.06, 0.128 * hp], [0.03, 0.106], [0.16, 0.112 + back], [0.28, 0.118 + back], [0.36, 0.100 + back], [0.41, 0.074], [0.445, 0.060], [0.475, 0.054]];
    const at = loft({ w, f, b, z: [[-0.2, 0], [0.3, -0.004], [0.475, 0.004]], square: 2.3 });
    // The same rings again, for keeping arms out of the body.
    at.girth = { w: curve(w), f: curve(f), b: curve(b) };
    return at;
  };
  const RINGS = 24;
  const rows = (a, b) => steps(a, b, Math.max(1, Math.round((b - a) / 0.05)));
  const cloth = (c, T, o) => c.surf({ at: o.off ? T.off(o.off) : T, us: steps(o.a0 ?? -Math.PI, o.a1 ?? Math.PI, o.nu || RINGS), vs: o.vs || rows(o.y0 ?? -0.17, o.y1 ?? 0.425), color: o.color, tile: o.tile && { patch: o.tile.patch, per: 6, rows: 4 }, id: o.id, both: o.both, sway: o.sway });
  const neck = (c, skin, k = 1) => {
    const N = loft({ w: [[0.36, 0.075 * k], [0.43, 0.056 * k], [0.50, 0.050 * k], [0.57, 0.052 * k]], f: [[0.36, 0.062], [0.43, 0.052 * k], [0.50, 0.048 * k], [0.57, 0.05]], z: [[0.36, 0], [0.57, 0.014]] });
    c.surf({ at: N, us: steps(-Math.PI, Math.PI, 14), vs: [0.36, 0.40, 0.44, 0.48, 0.53, 0.57], color: skin, id: SKIN });
    return N;
  };
  // A bare V or round neckline: skin laid over the cloth down to `dip`.
  const neckline = (c, T, skin, o) => {
    const wide = o.wide || 0.75, dip = o.dip ?? 0.33, edge = u => lerp(dip, o.high ?? 0.415, Math.pow(Math.abs(u), o.round ? 2.2 : 1.05));
    c.surf({ at: (u, v, out) => T(u * wide * (0.35 + 0.65 * v), lerp(edge(u), 0.435, v), out, 0.0035), us: steps(-1, 1, 10), vs: [0, 0.25, 0.5, 0.75, 1], color: skin, id: SKIN });
    if (o.trim) c.stroke({ at: (u, v, out) => T(u * wide * 0.35, edge(u), out, 0.004), pts: steps(-1, 1, 10).map(u => [u, 0]), w: o.trimW || 0.012, w0: 0.9, w1: 0.9, color: o.trim, id: o.trimId || 61, steps: 2 });
  };
  const collar = (c, o) => {
    const at = (a, v, out) => { const r = lerp(0.0605, o.spread || 0.074, v), k = Math.cos(a); out[0] = Math.sin(a) * r * 1.04; out[1] = lerp(o.high || 0.478, o.low || 0.432, v) - (k > 0 ? k * 0.034 : 0) - v * Math.max(0, Math.cos(a)) * 0.022; out[2] = k * r * 0.98 + 0.002; return out; };
    c.surf({ at, us: steps(o.gap || 0.30, Math.PI * 2 - (o.gap || 0.30), 18), vs: [1, 0.5, 0], color: o.color, both: true, id: o.id || 71 });
  };
  const placket = (c, T, o) => {
    c.stroke({ at: T, pts: rows(o.y0 ?? -0.165, o.y1 ?? 0.40).map(y => [o.a || 0, y]), w: 0.026, w0: 1, w1: 1, color: o.color, id: o.id || 73, steps: 1, lift: 0.003 });
    for (const y of o.buttons || [-0.10, -0.01, 0.08, 0.17, 0.26, 0.345]) { const p = T(o.a || 0, y, [0, 0, 0], 0.006); c.cyl({ r: 0.0062, h: 0.004, sides: 8, at: p, rot: [Math.PI / 2, 0, 0], color: o.button || CREAM, id: 75 }); }
  };
  const fold = (c, T, pts, w = 0.005, color = INK, off = 0) => c.stroke({ at: off ? T.off(off) : T, pts, w, color, id: undefined, lift: 0.003 });
  const pocket = (c, T, a, y, o) => {
    const at = (u, v, out) => T(a + u * 0.23, y + v, out, (o.off || 0) + 0.005);
    c.surf({ at, us: [-1, -0.5, 0, 0.5, 1], vs: [-0.085, -0.075, 0], color: o.color, id: o.id || 77 });
    c.stroke({ at, pts: [[-1, 0], [0, 0.001], [1, 0]], w: 0.012, w0: 1, w1: 1, color: o.trim || shade(o.color, -0.25), id: (o.id || 77) + 1 });
  };
  // Apron: a bib, and a skirt that lies on the hips and hangs from them in soft folds. The bib leans with the chest; the
  // skirt belongs to the hips, so it goes into `T.below` when the body keeps one.
  const apron = (c, T, o) => {
    const wide = curve([[-0.58, 1.28], [-0.2, 1.32], [0.0, 1.42], [0.05, 1.1], [0.14, 0.80], [0.30, 0.66]]), trim = o.trim || shade(o.color || "#888888", -0.3), y0 = o.y0 ?? -0.52, y1 = o.y1 ?? 0.30, base = o.off || 0.012;
    const hang = y => smooth(0.10, 0.45, -y), lift = (u, y) => base + smooth(-0.01, 0.04, -y) * 0.018 + hang(y) * (0.010 + 0.011 * Math.sin(u * 8.5 + 0.7) + 0.005 * Math.sin(u * 15 + 2));
    const at = (u, y, out) => T(u * wide(y), y, out, lift(u, y)), tile = o.tile && { patch: o.tile.patch, per: 6, rows: 4 }, sway = (u, y) => hang(y) * 0.10;
    const part = (g, lo, hi, n) => g.surf({ at, us: steps(-1, 1, n), vs: rows(lo, hi), color: o.color, tile, id: o.id || 80, both: true, sway });
    const skirt = g => {
      part(g, y0, 0.0, 26);
      g.stroke({ at, pts: steps(-1, 1, 12).map(u => [u, y0 + 0.012]), w: 0.007, w0: 1, w1: 1, color: trim, id: 82, lift: 0.003, sway: 0.10 });
      if (!o.pocket) return;
      const P = (k) => (u, y, out) => T(u * 0.62, y, out, lift(u * 0.62 / wide(y), y) + k);
      g.surf({ at: P(0.007), us: steps(-1, 1, 10), vs: [-0.27, -0.2, -0.12], color: o.pocket, id: 86, sway: (u, y) => hang(y) * 0.10 });
      g.stroke({ at: P(0.009), pts: [[-1, -0.12], [0, -0.121], [1, -0.12]], w: 0.012, w0: 1, w1: 1, color: trim, id: 87 }); g.stroke({ at: P(0.008), pts: [[0, -0.265], [0, -0.13]], w: 0.004, w0: 1, w1: 1, color: INK, id: 87 });
    };
    if (y0 < 0) { if (T.below) T.below.push(skirt); else skirt(c); }
    if (y1 > 0.05) {
      part(c, 0, y1, 14);
      c.stroke({ at, pts: steps(-1, 1, 6).map(u => [u, y1 - 0.004]), w: 0.016, w0: 1, w1: 1, color: trim, id: 82, lift: 0.004 });
      for (const m of [-1, 1]) c.stroke({ at: (a, v, out) => { const k = clamp(v); T(m * lerp(0.62, k > 0.5 ? 2.55 : 0.98, k > 0.5 ? (k - 0.5) * 2 : k * 2), k < 0.5 ? lerp(y1 - 0.01, 0.405, k * 2) : lerp(0.405, 0.005, (k - 0.5) * 2), out, 0.009); return out; }, pts: steps(0, 1, 8).map(v => [0, v]), w: 0.022, w0: 1, w1: 1, color: trim, id: 84, steps: 2, center: [m * 0.06, 0], ny: 0.12 });
    }
    if (o.band !== false) c.stroke({ at: T.off(base + 0.012), pts: steps(-Math.PI, Math.PI, 16).map(a => [a, 0.006]), w: 0.034, w0: 1, w1: 1, color: trim, id: 83, steps: 2 });
    return at;
  };
  // An arm's two halves hang down -y from the joint, so one drawing serves both sides.
  const limb = (r, square) => { const f = curve(r); return (a, y, out, off = 0) => { const k = f(y) + off; out[0] = Math.sin(a) * k; out[1] = y; out[2] = Math.cos(a) * k * 0.96; return out; }; };
  const arms = o => {
    // The shoulder is a true ball about the joint, so it meets the body the same way however the arm is raised.
    const k = o.arm || 1, R = 0.0545 * k, ball = (r, n = 4) => steps(0, 1, n).slice(1).map(v => r * Math.sin(v * Math.PI / 2) * 0.9999);
    const round = r => (a, y, out) => { const q = Math.sqrt(Math.max(0, r * r - y * y)); out[0] = Math.sin(a) * q; out[1] = y; out[2] = Math.cos(a) * q; return out; };
    const U = limb([[-UPPER - 0.03, 0.030 * k], [-UPPER, 0.040 * k], [-0.21, 0.0415 * k], [-0.12, 0.049 * k], [-0.045, 0.0545 * k], [0, R]]);
    const L = limb([[-FORE - 0.004, 0.0255 * k], [-0.215, 0.0270 * k], [-0.15, 0.0345 * k], [-0.07, 0.0435 * k], [-0.02, 0.0425 * k], [0.018, 0.036 * k], [0.036, 0.018 * k], [0.041, 0]]);
    const us = steps(-Math.PI, Math.PI, 12), up = clay(), fo = clay(), s = o.sleeve || {};
    const tile = s.tile && { patch: s.tile.patch, per: 6, rows: 4 };
    if (!o.bareHidden) up.surf({ at: U, us, vs: [-UPPER - 0.03, -UPPER - 0.015, -0.21, -0.12, -0.045, 0.0], color: o.skin, id: SKIN });
    fo.surf({ at: L, us, vs: [-FORE - 0.004, -0.215, -0.15, -0.10, -0.05, 0.0, 0.025, 0.036, 0.041], color: o.skin, id: SKIN });
    if (s.len) {
      const to = Math.min(s.len, UPPER + 0.02), loose = s.loose ?? 0.010, top = loose * 0.40 + 0.003, wide = (a, y) => loose * (0.40 + 0.75 * smooth(0, to, -y)) + (s.puff || 0) * Math.sin(Math.PI * clamp(-y / to)) + 0.0035 * Math.sin(a * 3 + y * 40) * smooth(0.03, 0.10, -y);
      const at = (a, y, out) => U(a, y, out, wide(a, y) + 0.003), cap = round(R + top);
      const n = Math.max(3, Math.round(to / 0.045));
      up.surf({ at: (a, y, out) => (y > 0 ? cap : at)(a, y, out), us: steps(-Math.PI, Math.PI, 14), vs: [...steps(-to, 0, n), ...ball(R + top)], color: s.color, tile, id: s.id || 60 });
      if (s.cuff) up.surf({ at: (a, y, out) => U(a, y, out, wide(a, y) + 0.007), us, vs: [-to - 0.002, -to + (s.cuffW || 0.022)], color: s.cuff, id: 63, both: true });
      else up.surf({ at: (a, y, out) => U(a, y, out, lerp(wide(a, -to) + 0.003, 0, clamp((y + to) / 0.02))), us, vs: [-to, -to + 0.02], color: shade(o.skin, -0.45), id: 64 });
      for (const q of s.folds || []) up.stroke({ at, pts: q, w: 0.005, color: s.foldInk || INK, lift: 0.005, id: s.id || 60 });
    }
    if (s.len > UPPER) {
      const to = s.len - UPPER, at = (a, y, out) => L(a, y, out, 0.010 + (s.loose ?? 0.008) * 0.6 * clamp(-y / 0.2));
      fo.surf({ at, us, vs: [...steps(-to, 0.0, Math.max(3, Math.round(to / 0.05))), 0.025, 0.036, 0.041], color: s.color, tile, id: s.id || 60 });
      fo.surf({ at: (a, y, out) => L(a, y, out, 0.013 + (s.loose ?? 0.008) * 0.6 * clamp(-y / 0.2)), us, vs: [-to - 0.003, -to + 0.028], color: s.cuff || shade(s.color, -0.2), id: 63, both: true });
      for (const q of s.elbow || [[[-0.7, -0.02], [0.1, -0.05], [0.8, -0.03]], [[-0.4, -0.055], [0.3, -0.08], [0.9, -0.065]]]) fo.stroke({ at, pts: q, w: 0.005, lift: 0.004, id: s.id || 60 });
    }
    o.fore?.(fo, L);
    return { upper: up.done(), fore: fo.done() };
  };
  const shoe = (c, x, o) => {
    if (o.kind === "sandal") {
      c.box({ size: [0.092, 0.022, 0.25], bevel: 0.03, at: [x, 0.012, 0.045], color: o.color, id: 90 });
      c.ball({ r: 0.05, at: [x, 0.036, 0.06], scale: [0.80, 0.62, 2.0], sides: 10, rings: 6, color: o.skin, id: SKIN });
      c.tube({ path: [[x - 0.044, 0.02, 0.07], [x - 0.02, 0.066, 0.085], [x + 0.02, 0.066, 0.085], [x + 0.044, 0.02, 0.07]], r: 0.010, color: o.color, id: 91 });
    } else {
      c.box({ size: [0.100, 0.034, 0.275], bevel: 0.035, at: [x, 0.017, 0.045], color: o.sole || CREAM, id: 90 });
      c.ball({ r: 0.052, at: [x, 0.045, 0.085], scale: [0.90, 0.86, 1.75], sides: 10, rings: 6, color: o.color, id: 91 });
      c.ball({ r: 0.056, at: [x, 0.062, -0.018], scale: [0.86, 1.10, 1.15], sides: 10, rings: 6, color: o.color, id: 91 });
      if (o.sole !== o.color) c.stroke({ at: (u, v, out) => { out[0] = x + u * 0.03; out[1] = 0.090 - v * 0.7; out[2] = 0.06 + v; return out; }, pts: [[-1, 0], [1, 0.012], [-1, 0.028], [1, 0.042]], w: 0.008, color: o.lace || CREAM, normal: [0, 0.8, 0.6], lift: 0.008, id: 92 });
    }
  };
  // Lower half in ground space (feet at y 0, waist at WAIST).
  const trousers = (c, o) => {
    // Hips and legs are one piece of cloth: the seat closes between the legs and shares their ink number.
    const hip = o.hip || 1, fat = o.fat || 1, id = o.id || 95;
    const H = loft({ w: [[0.685, 0.030], [0.71, 0.075], [0.75, 0.138 * hip], [0.80, 0.166 * hip], [0.88, 0.158 * hip], [0.97, 0.143 * hip]], f: [[0.685, 0.035], [0.71, 0.066], [0.76, 0.092], [0.82, 0.108], [0.97, 0.102]], b: [[0.685, 0.045], [0.71, 0.090], [0.76, 0.116], [0.81, 0.124], [0.89, 0.108], [0.97, 0.090]] });
    c.surf({ at: H, us: steps(-Math.PI, Math.PI, 20), vs: [0.685, 0.70, 0.725, 0.76, 0.80, 0.85, 0.91, 0.97], color: o.color, id });
    const hem = o.hem || 0.065;
    for (const m of [-1, 1]) {
      // One foot a little ahead and turned out: nobody stands like a post.
      const ahead = m > 0 ? 0.030 : -0.012, x = curve([[0, m * 0.108], [0.46, m * 0.096], [0.80, m * 0.080 * hip]]), z = curve([[0, ahead - 0.010], [0.28, ahead * 0.8 - 0.012], [0.47, ahead * 0.8 + 0.016], [0.80, 0]]);
      const r = curve([[0.05, 0.063], [0.12, 0.058], [0.30, 0.0655], [0.42, 0.063], [0.50, 0.067], [0.66, 0.080], [0.78, 0.086], [0.85, 0.070]]);
      const leg = (a, y, out, off = 0) => { const k = (r(y) + off) * fat + 0.003 * Math.sin(a * 2 + y * 30) * (1 - smooth(0.05, 0.22, y)); out[0] = x(y) + Math.sin(a) * k; out[1] = y; out[2] = z(y) + Math.cos(a) * k * 1.06; return out; };
      c.surf({ at: leg, us: steps(-Math.PI, Math.PI, 12), vs: [hem, 0.10, 0.18, 0.30, 0.40, 0.47, 0.56, 0.66, 0.75, 0.82], color: o.color, id });
      for (const q of [[[-0.5 * m, 0.475], [0.2 * m, 0.452], [0.8 * m, 0.468]], [[-0.1 * m, 0.43], [0.6 * m, 0.415]], [[-0.7, 0.125], [0.1, 0.108], [0.8, 0.122]], [[0.2 * m, 0.70], [0.7 * m, 0.735], [1.2 * m, 0.785]]]) c.stroke({ at: leg, pts: q, w: 0.006, center: [m * 0.09, 0], id });
      if (o.seam) c.stroke({ at: leg, pts: [[m * 1.5, 0.76], [m * 1.5, 0.5], [m * 1.5, hem + 0.02]], w: 0.008, w0: 1, w1: 1, center: [m * 0.09, 0], color: o.seam, id: 97, lift: 0.006 });
      c.group({ at: [m * 0.109, 0, ahead], rot: [0, m * (m > 0 ? 0.26 : 0.14), 0] }, g => shoe(g, 0, { ...o.shoe, skin: o.skin }));
    }
  };
  const skirt = (c, o) => {
    // Over the hips, then straight down: the cloth keeps their width and falls in uneven folds.
    const h = o.hip || 1, hem = o.hem ?? 0.24, k = o.flare || 1, b = o.belly || 0, fall = y => smooth(0.80, 0.36, y), S = loft({
      w: [[hem - 0.01, 0.176 * h * k], [0.50, 0.176 * h * (k + 1) / 2], [0.78, 0.174 * h], [0.90, 0.158 * h], [1.0, 0.145 * h]],
      f: [[hem - 0.01, 0.142 * h * k + b * 0.6], [0.50, 0.140 * h + b * 0.7], [0.78, 0.130 * h + b], [1.0, 0.106 + b]],
      b: [[hem - 0.01, 0.144 * h * k], [0.50, 0.148 * h], [0.77, 0.143 * h], [0.89, 0.114 * h], [1.0, 0.092]], square: 2.2,
      fold: (a, y) => (Math.sin(a * 7 + 0.6) * 0.011 + Math.sin(a * 12 + 2.1) * 0.005) * fall(y)
    }), sway = (a, y) => fall(y) * 0.10;
    c.surf({ at: S, us: steps(-Math.PI, Math.PI, 42), vs: rows(hem, 0.99), color: o.color, tile: o.tile && { patch: o.tile.patch, per: 6, rows: 4 }, id: o.id || 60, both: false, sway });
    c.surf({ at: (a, y, out) => S(-a, y, out, -0.004), us: steps(-Math.PI, Math.PI, 18), vs: [hem, hem + 0.1], color: shade(o.lining || o.color || "#5a3a4a", -0.5), id: 98, sway: 0.10 });
    if (o.wrap) c.stroke({ at: S, pts: [[0.75, 0.97], [0.95, 0.7], [1.0, 0.45], [0.85, hem]], w: 0.010, w0: 1, w1: 1, color: o.wrap, id: 99, sway: 0.05 });
    // A line in the hollow of a fold or two, no more.
    for (const [a, up] of [[-0.76, 0.30], [0.14, 0.22], [1.04, 0.34], [2.0, 0.26], [-1.9, 0.28]]) c.stroke({ at: S, pts: [[a, hem + 0.015], [a + 0.01, hem + up * 0.5], [a + 0.05, hem + up]], w: 0.006, w0: 1, w1: 0.05, id: o.id || 60, sway: 0.06 });
    for (const m of [-1, 1]) {
      c.surf({ at: limbAt(m * 0.078, 0.037, 0.047), us: steps(-Math.PI, Math.PI, 10), vs: [0.04, 0.12, 0.2, hem + 0.1], color: o.skin, id: SKIN });
      c.group({ at: [m * 0.080, 0, m > 0 ? 0.018 : 0], rot: [0, m * 0.18, 0] }, g => shoe(g, 0, { ...o.shoe, skin: o.skin }));
    }
    return S;
  };
  const limbAt = (x, r0, r1) => (a, y, out) => { const k = lerp(r0, r1, clamp(y / 0.3)); out[0] = x + Math.sin(a) * k; out[1] = y; out[2] = Math.cos(a) * k - 0.006; return out; };

  // ================= Heads =================
  const wob = (a, b, s = 1) => Math.sin(a * 23.1 * s + b * 7) * 0.5 + Math.sin(a * 11.7 * s - b * 29 * s) * 0.5;
  // Hair as a shell over the skull, from a hairline t(a) to the crown.
  const hair = (c, H, o) => {
    const line = o.line, off = (a, t, v) => o.off * smooth(-0.02, o.edge || 0.10, v) * (o.shape ? o.shape(a, t) : 1) + (o.rough || 0) * wob(a > 3.1415 ? -Math.PI : a, t, o.curl || 1) * smooth(0.02, 0.22, v); // the two edges at the back meet
    const at = (a, v, out) => { const lo = line(a), t = lerp(lo, 1, v); return H(a, t, out, Math.max(0.0012, off(a, t, v)), 0); };
    c.surf({ at, smoothAt: (a, v, out) => { const lo = line(a), t = lerp(lo, 1, v); return H(a, t, out, o.off * smooth(-0.02, 0.1, v), 0); }, us: o.us || steps(-Math.PI, Math.PI, o.nu || 40), vs: o.vs || [0, 0.04, 0.10, 0.2, 0.32, 0.46, 0.6, 0.74, 0.86, 0.94, 0.98, 1], vMax: 1, vMin: 0, color: o.color, id: o.id || HAIR });
    return at;
  };
  const hairline = o => { const f = curve([[0, o.front ?? 0.775], [0.42, o.peak ?? 0.785], [0.78, o.temple ?? 0.745], [0.98, o.temple2 ?? 0.64], [1.22, o.burn ?? 0.50], [1.42, 0.52], [1.62, 0.60], [1.86, 0.52], [2.2, o.back ?? 0.30], [Math.PI, o.nape ?? 0.24]]); return a => f(Math.abs(a)); };
  const wrapLine = o => a => { const k = (Math.cos(a) + 1) / 2, side = Math.sin(a); return lerp(o.back ?? 0.26, o.front ?? 0.76, Math.pow(k, 0.72)) + Math.abs(side) * (o.side ?? 0.02); };
  const ears = (c, skin, o = {}) => {
    for (const m of [-1, 1]) c.group({ at: [m * 0.098, 0.142, -0.012], rot: [0.12, m * -0.35, m * 0.10], scale: o.size || 1 }, g => {
      g.ball({ r: 0.03, scale: [0.42, 1.12, 0.70], sides: 12, rings: 8, color: skin, id: HEADSKIN });
      g.stroke({ at: (u, v, out) => { out[0] = m * 0.0125; out[1] = v; out[2] = u; return out; }, pts: [[0.006, -0.014], [-0.010, -0.004], [-0.011, 0.014], [0.002, 0.023], [0.012, 0.014]], w: 0.0040, normal: [m, 0, 0], lift: 0.0008, color: mix(skin, INK, 0.7), id: HEADSKIN });
      g.stroke({ at: (u, v, out) => { out[0] = m * 0.0125; out[1] = v; out[2] = u; return out; }, pts: [[0.009, 0.004], [-0.001, 0.007], [-0.003, -0.004]], w: 0.0034, normal: [m, 0, 0], lift: 0.001, color: mix(skin, INK, 0.6), id: HEADSKIN });
      o.lobe?.(g, m);
    });
  };
  const band = (c, H, o) => {
    const at = (a, v, out) => H(a, lerp(o.back, o.front, (Math.cos(a) + 1) / 2) + (v - 0.5) * o.width + (o.wave ? Math.sin(a * 2 + o.wave) * 0.012 : 0), out, (o.off ?? 0.006) + (o.bulge ?? 0.01) * Math.sin(Math.PI * v), 0);
    c.surf({ at, us: steps(o.a0 ?? -Math.PI, o.a1 ?? Math.PI, o.nu || 30), vs: o.vs || [0, 0.15, 0.38, 0.62, 0.85, 1], vMin: 0, vMax: 1, color: o.color, tile: o.tile && { patch: o.tile.patch, per: 6, rows: 5 }, id: o.id });
    return at;
  };
  // A cloth laid over the skull and tied at the back, tails hanging.
  const headscarf = (c, H, o) => {
    const line = wrapLine(o), tile = o.tile && { patch: o.tile.patch, per: 6, rows: 5 };
    const at = (a, v, out) => { const t = lerp(line(a), 1, v); return H(a, t, out, (o.off ?? 0.013) * smooth(-0.15, 0.2, v) + 0.0035 * Math.sin(a * 3 + v * 9) * v * (1 - v) * 4 + (o.lift ? o.lift(a, t) * (1 - smooth(0.82, 1, t)) : 0), 0); };
    c.surf({ at, us: steps(-Math.PI, Math.PI, 30), vs: [0, 0.06, 0.16, 0.28, 0.42, 0.56, 0.7, 0.82, 0.92, 0.98, 1], vMin: 0, vMax: 1, color: o.color, tile, id: o.id || 101 });
    c.stroke({ at, pts: steps(-Math.PI, Math.PI, 14).map(a => [a, 0.04]), w: 0.013, w0: 1, w1: 1, color: o.trim, id: 103, steps: 3, lift: 0.002 });
    for (const q of o.folds || [[[-1.4, 0.10], [-1.0, 0.42], [-0.3, 0.72]], [[1.5, 0.08], [1.1, 0.40], [0.5, 0.66]], [[-0.7, 0.10], [-0.5, 0.34], [-0.1, 0.5]], [[2.3, 0.1], [2.0, 0.4], [1.4, 0.7]]]) c.stroke({ at, pts: q, w: 0.0045, w0: 1, w1: 0.05, lift: 0.0025 });
    if (o.tails !== false) {
      const p = H(Math.PI, o.tieAt || 0.33, [0, 0, 0], 0.022);
      c.ball({ r: 0.022, at: p, scale: [1.25, 0.9, 0.9], sides: 9, rings: 6, color: o.color, id: 104 });
      for (const m of [-1, 1]) c.surf({ at: (u, v, out) => { out[0] = p[0] + m * (0.010 + v * 0.055) + u * (0.013 + v * 0.018); out[1] = p[1] - v * (0.15 + m * 0.02) + Math.sin(u * 2) * 0.004; out[2] = p[2] - 0.010 - Math.sin(v * 2.6) * 0.026 - u * m * 0.008; return out; }, us: [-1, 0, 1], vs: [1, 0.75, 0.5, 0.25, 0], color: o.color, both: true, id: 105 + m, sway: (u, v) => v * 0.12 });
    }
    return at;
  };
  const beard = (c, H, o) => {
    const top = curve(o.top), low = o.low ?? 0, wide = o.wide || 1.5;
    const at = (a, v, out) => { const hi = top(Math.abs(a)), t = lerp(low, hi, v), k = smooth(0, 0.25, 1 - v) * (o.even ? 1 : 0.35 + 0.65 * Math.max(0, Math.cos(a))); H(a, t, out, 0.0014 + o.off * k + (o.rough || 0) * wob(a, v * 2, o.curl || 1) * smooth(0, 0.15, 1 - v), 1); out[1] -= (o.drop || 0) * (1 - v) * Math.max(0, Math.cos(a)); out[2] += (o.jut || 0) * (1 - v) * Math.max(0, Math.cos(a)); return out; };
    c.surf({ at, us: steps(-wide, wide, o.nu || 30), vs: [0, 0.12, 0.3, 0.5, 0.7, 0.85, 0.95, 1], vMin: 0, vMax: 1, under: true, smoothAt: (a, v, out) => H(a, lerp(low, top(Math.abs(a)), v), out, 0.01, 0), color: o.color, id: o.id || HAIR });
    return at;
  };
  const specs = (c, H, o) => {
    // `odd` changes the wearer's left lens: { r, flat, color, sides }.
    const y = 0.147 + (o.dy || 0), pz = H(0.41, 0.49, [0, 0, 0])[2] + (o.out || 0.010), wire = o.wire || 0.0026;
    for (const m of [-1, 1]) {
      const q = { ...o, ...(m > 0 ? o.odd : null) }, r = q.r || 0.0285;
      const pts = steps(0, Math.PI * 2, q.sides || 22).map(a => { const x = Math.cos(a), v = Math.sin(a); return [m * 0.0415 + x * r * 1.06, y + v * r * (q.flat || 0.96) + x * m * r * (q.cat || 0), pz - Math.max(0, x * m) * 0.010]; });
      c.tube({ path: pts, r: wire, sides: 5, color: q.color, id: 111 });
      c.tube({ path: [[m * (0.0415 + r * 1.06), y + 0.004, pz - 0.010], [m * 0.100, y + 0.004, pz - 0.045], [m * 0.107, y + 0.002, 0.0]], r: 0.0022, sides: 5, color: q.color, id: 112 });
    }
    const a = 0.0415 - (o.r || 0.0285) * 1.06, b = 0.0415 - (o.odd?.r || o.r || 0.0285) * 1.06;
    c.tube({ path: [[-a, y + 0.003, pz], [0, y + 0.009, pz + 0.004], [b, y + 0.003, pz]], r: wire, sides: 5, color: o.color, id: 112 });
    if (o.bound) for (const x of [-0.006, -0.002, 0.002, 0.006]) c.ring({ r: wire * 1.1, tube: 0.0013, sides: 8, around: 4, at: [x, y + 0.0085, pz + 0.0035], rot: [0, Math.PI / 2, 0.2], color: o.bound, id: 113 });
  };

  // The three moving pictures of a face, and the skull they sit on.
  const eyePaint = () => eyePaint.patch ||= (() => {
    const W = 62, Hh = 56, px = 1.7, p = SK.clay.paint(W * px, Hh * px, c => { c.translate(W * px / 2, Hh * px / 2); c.scale(px, -px); Fa.eyeball(c, 0, 0); });
    return { p, du: (p.u1 - p.u0) / W, dv: (p.v1 - p.v0) / Hh, u: (p.u0 + p.u1) / 2, v: (p.v0 + p.v1) / 2 };
  })();
  const buildHead = s => {
    const f = s.face, H = C.headShape(s.shape), c = clay(), skin = f.skin;
    c.surf({ at: H, smoothAt: H.calm, us: C.COLS, vs: C.ROWS, vMin: 0, vMax: 1, under: true, skip: (a, b, d, e) => C.inLow(a, b, d, e) || C.inEyes(a, b, d, e) || C.inNose(a, b, d, e), color: skin, id: HEADSKIN });
    const nose = C.paintZone(NOSE, skin, q => { Fa.noseArt(q, f); Fa.foldArt(q, f); });
    c.surf({ at: H, smoothAt: H.calm, us: C.EYES_U, vs: C.NOSE_T, uv: C.zoneUv(NOSE, nose), id: HEADSKIN });
    ears(c, skin, s.ear);
    s.head(c, H);
    const panel = (zone, us, vs, set, paint) => {
      const shifts = {}; let first = null;
      for (const k of set) { const p = C.paintZone(zone, skin, q => paint(q, k)); first ||= p; shifts[k] = [p.u0 - first.u0, p.v0 - first.v0]; }
      return { geometry: clay().surf({ at: H, smoothAt: H.calm, us, vs, uv: C.zoneUv(zone, first), id: HEADSKIN }).done(), shifts };
    };
    const looks = s.looks || Object.keys(Fa.LOOKS), mouths = s.mouths || Object.keys(Fa.MOUTHS);
    const eyes = panel(EYES, C.EYES_U, C.EYE_T, looks, (q, k) => Fa.eyeArt(q, f, Fa.LOOKS[k]));
    const lower = panel(LOWER, C.LOW_U, C.LOW_T, mouths, (q, k) => Fa.mouthArt(q, f, Fa.MOUTHS[k]));
    const E = eyePaint(), balls = clay();
    for (const m of [-1, 1]) balls.surf({ at: (a, t, out) => { H(a, t, out); out[2] -= 0.0034; return out; }, smoothAt: H.calm, us: steps(m * 0.41 - 0.23, m * 0.41 + 0.23, 5), vs: steps(0.414, 0.588, 5), uv: (a, t, out) => { out[0] = E.u + (a * 100 - m * Fa.EX) * E.du; out[1] = E.v - (t * 300 - Fa.EY) * E.dv; }, id: HEADSKIN, glow: 0.12 });
    return { still: c.done(), eyes, lower, balls: balls.done(), shape: H };
  };

  // ================= Prints =================
  const prints = {};
  const cloths = {
    // Ghana: concentric suns on indigo.
    suns: () => C.print(150, "#1f3f9e", c => {
      for (const [x, y] of [[25, 25], [75, 75]]) { for (const [r, k] of [[23, "#ffb52e"], [18.5, "#d9342b"], [13, "#fff1d6"], [8.5, "#1f3f9e"], [4.5, "#ffb52e"]]) { c.fillStyle = k; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); } c.strokeStyle = "#fff1d6"; c.lineWidth = 2; for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2; c.beginPath(); c.moveTo(x + Math.cos(a) * 14, y + Math.sin(a) * 14); c.lineTo(x + Math.cos(a) * 18, y + Math.sin(a) * 18); c.stroke(); } }
      c.fillStyle = "#17a398"; for (const [x, y] of [[75, 25], [25, 75]]) for (let i = 0; i < 4; i++) { c.save(); c.translate(x, y); c.rotate(i * Math.PI / 2 + Math.PI / 4); c.beginPath(); c.ellipse(0, 11, 5.5, 10, 0, 0, 7); c.fill(); c.restore(); }
      c.fillStyle = "#fff1d6"; for (const [x, y] of [[75, 25], [25, 75]]) { c.beginPath(); c.arc(x, y, 3.6, 0, 7); c.fill(); }
    }),
    // Capulana: a bold paisley leaf in red, black and gold.
    leaf: () => C.print(150, "#c22a3a", c => {
      for (const [x, y, r] of [[28, 30, 0.5], [78, 80, 0.5 + Math.PI], [78, 30, -0.9], [28, 80, -0.9 + Math.PI]]) { c.save(); c.translate(x, y); c.rotate(r);
        for (const [k, w, h] of [["#241226", 17, 26], ["#ffb52e", 13.5, 21], ["#f4e8d2", 9.5, 15.5], ["#17766f", 6, 10]]) { c.fillStyle = k; c.beginPath(); c.moveTo(0, -h); c.bezierCurveTo(w * 1.3, -h * 0.5, w, h * 0.7, 0, h * 0.8); c.bezierCurveTo(-w, h * 0.7, -w * 0.6, -h * 0.1, 0, -h); c.fill(); } c.restore(); }
      c.fillStyle = "#ffb52e"; for (const [x, y] of [[53, 53], [3, 3], [53, 5], [3, 55]]) { c.beginPath(); c.arc(x, y, 3.2, 0, 7); c.fill(); }
    }),
    // Kitenge: birds' eyes and bars in plum, orange and leaf green.
    eyes: () => C.print(150, "#f0792a", c => {
      c.fillStyle = "#4a1c5c"; for (const y of [0, 50]) c.fillRect(0, y + 38, 100, 12);
      c.fillStyle = "#ffe0a3"; for (const y of [44, 94]) for (let x = 5; x < 100; x += 12.5) { c.beginPath(); c.arc(x + 1, y, 2.6, 0, 7); c.fill(); }
      for (const [x, y] of [[25, 19], [75, 69], [75, 19], [25, 69]]) { const s = x === 25 && y === 19 || x === 75 && y === 69; for (const [k, a, b] of s ? [["#4a1c5c", 20, 13], ["#ffe0a3", 15.5, 9.5], ["#1c8a5a", 10, 8], ["#4a1c5c", 4.5, 4.5]] : [["#1c8a5a", 11, 15], ["#ffe0a3", 7, 10.5], ["#f0792a", 3.6, 6.5]]) { c.fillStyle = k; c.beginPath(); c.ellipse(x, y, a, b, 0, 0, 7); c.fill(); } }
    }),
    // Sunday's shirt: sharp interlocking diamonds.
    diamonds: () => C.print(150, "#5b2a91", c => {
      for (const [x, y] of [[0, 0], [50, 50], [100, 0], [0, 100], [100, 100]]) for (const [k, r] of [["#1d1240", 34], ["#ffb52e", 27], ["#5b2a91", 21], ["#ff4f8b", 14], ["#1d1240", 7]]) { c.fillStyle = k; c.beginPath(); c.moveTo(x, y - r); c.lineTo(x + r * 0.72, y); c.lineTo(x, y + r); c.lineTo(x - r * 0.72, y); c.fill(); }
      c.fillStyle = "#33d1c1"; for (const [x, y] of [[50, 0], [0, 50], [100, 50], [50, 100]]) { c.beginPath(); c.moveTo(x, y - 9); c.lineTo(x + 6.5, y); c.lineTo(x, y + 9); c.lineTo(x - 6.5, y); c.fill(); }
    }),
    // Small print for scarves.
    dots: () => C.print(96, "#e8432e", c => { for (const [x, y, k] of [[25, 25, "#fff1d6"], [75, 75, "#fff1d6"], [75, 25, "#ffb52e"], [25, 75, "#ffb52e"]]) { c.fillStyle = k; c.beginPath(); c.arc(x, y, 10, 0, 7); c.fill(); c.fillStyle = "#7a1430"; c.beginPath(); c.arc(x, y, 4.5, 0, 7); c.fill(); } }),
    waves: () => C.print(96, "#138c8c", c => { c.lineWidth = 7; for (const [y, k] of [[14, "#ffd37a"], [39, "#0b4f5c"], [64, "#ffd37a"], [89, "#0b4f5c"]]) { c.strokeStyle = k; c.beginPath(); for (let x = -5; x <= 105; x += 5) c.lineTo(x, y + Math.sin(x / 50 * Math.PI * 2) * 7); c.stroke(); } })
  };
  const cloth_ = k => prints[k] ||= cloths[k]();

  // ================= At a distance =================
  // Past a few metres a person is six flat colours and a dab of a face. Everybody shares these five shapes; the colours sit
  // in a strip of the sheet, one strip each, so the whole far market is five draws. The same shapes cast the shadows of
  // people who are near, where nobody can see how plain they are.
  const SLOT = 8, FACE = 18, LEFT = { skin: 0, hair: 1, top: 2, front: 3, lower: 4, shoe: 5 };
  let plain = null;
  const swatch = o => SK.clay.paint(SLOT * 6 + FACE, FACE, (c, w, h) => {
    for (const k in LEFT) { c.fillStyle = o[k] || o.top; c.fillRect(LEFT[k] * SLOT, 0, SLOT, h); }
    c.translate(SLOT * 6, 0); c.fillStyle = o.skin; c.fillRect(0, 0, FACE, FACE);
    c.fillStyle = "#fff1dc"; c.fillRect(3.6, 7, 3.8, 2.6); c.fillRect(10.6, 7, 3.8, 2.6);
    c.fillStyle = "#1d1018"; c.fillRect(4.6, 6.8, 2.1, 3); c.fillRect(11.3, 6.8, 2.1, 3); c.fillRect(3.2, 4.3, 4.4, 1.4); c.fillRect(10.4, 4.3, 4.4, 1.4);
    c.fillStyle = "rgba(60,14,20,0.75)"; c.fillRect(6.4, 14, 5.2, 1.5);
    if (o.beard) { c.fillStyle = o.beard; c.fillRect(1, 15.4, 16, 3); c.fillRect(0, 10, 2.4, 8); c.fillRect(15.6, 10, 2.4, 8); }
  });
  const farShapes = first => {
    const at = k => { const u = lerp(first.u0, first.u1, (LEFT[k] + 0.5) * SLOT / first.w), v = (first.v0 + first.v1) / 2; return (a, b, out) => { out[0] = u; out[1] = v; }; };
    const face = (a, t, out) => { const u = clamp((a + 0.95) / 1.9), v = clamp((0.27 - t) / 0.24); out[0] = lerp(first.u0, first.u1, (SLOT * 6 + 0.5 + u * (FACE - 1)) / first.w); out[1] = lerp(first.v0, first.v1, 0.03 + v * 0.94); };
    const ring = n => steps(-Math.PI, Math.PI, n), g = {};
    const egg = (r0, y0, h, z0 = 0) => (a, t, out) => { const q = Math.sqrt(Math.max(0, 1 - Math.pow(t * 2 - 1, 2))) * (1 - 0.12 * (1 - t)); out[0] = Math.sin(a) * r0 * q; out[1] = y0 + t * h; out[2] = z0 + Math.cos(a) * r0 * 1.12 * q; return out; };
    const headOf = (c, big) => {
      const H = egg(0.118, 0.435, 0.335, 0.012), wrap = [-Math.PI, -2.2, -1.5, -0.95, -0.45, 0, 0.45, 0.95, 1.5, 2.2, Math.PI];
      c.surf({ at: H, us: wrap, vs: [0.02, 0.2, 0.45, 0.72], uv: (a, t, out) => face(a, t * 0.335 - 0.005, out), id: HEADSKIN });
      const K = egg(0.127 + big, 0.440 - big * 0.4, 0.345 + big, 0.004); c.surf({ at: K, us: ring(10), vs: [0.10, 0.34, 0.62, 0.84, 1], skip: (a0, v0, a1, v1) => Math.abs((a0 + a1) / 2) < 1.1 && v0 < 0.6, uv: at("hair"), id: HAIR });
      c.surf({ at: loft({ w: [[0.38, 0.056], [0.50, 0.050]], f: [[0.38, 0.056], [0.50, 0.05]] }), us: ring(6), vs: [0.38, 0.5], uv: at("skin"), id: SKIN });
    };
    const trunk = (T, vs) => { const c = clay(), us = ring(10), top = at("top"), front = at("front"); c.surf({ at: T, us, vs, uv: (a, y, out) => (Math.abs(a) < 0.95 && y < 0.24 ? front : top)(a, y, out), id: 60 }); return c; };
    { const c = trunk(torso({ ch: 1.04, sh: 1.04, wa: 1.08, hp: 1.20 }), [-0.21, -0.02, 0.18, 0.33, 0.44]); headOf(c, 0); g.man = c.done(); }
    { const c = trunk(torso({ ch: 0.94, sh: 0.92, wa: 0.96, hp: 1.05, bust: 0.026 }), [-0.14, 0.0, 0.20, 0.32, 0.44]); headOf(c, 0.018); g.woman = c.done(); }
    { const c = clay(), S = loft({ w: [[-0.68, 0.225], [-0.35, 0.200], [-0.12, 0.184], [0.03, 0.158]], f: [[-0.68, 0.180], [-0.35, 0.165], [-0.12, 0.142], [0.03, 0.116]] }); c.surf({ at: S, us: ring(10), vs: [-0.68, -0.35, -0.12, 0.03], uv: (a, y, out) => at("lower")(a, y, out), id: 61 }); g.skirt = c.done(); }
    const boot = c => c.surf({ at: (a, v, out) => { const q = Math.sin(v * Math.PI); out[0] = Math.sin(a) * 0.050 * q; out[1] = -0.795 + Math.cos(v * Math.PI) * -0.042; out[2] = 0.045 + Math.cos(a) * 0.105 * q; return out; }, us: ring(6), vs: [0, 0.3, 0.6, 1], uv: at("shoe"), id: 91 });
    { const c = clay(); c.surf({ at: limb([[-0.80, 0.045], [-0.41, 0.062], [0.0, 0.078], [0.06, 0.06]]), us: ring(7), vs: [-0.79, -0.41, 0.0, 0.06], uv: at("lower"), id: 95 }); boot(c); g.leg = c.done(); }
    { const c = clay(); c.surf({ at: limb([[-0.62, 0.012], [-0.58, 0.036], [-0.51, 0.026], [-0.27, 0.042], [-0.22, 0.054], [0.01, 0.060], [0.045, 0.02]]), us: ring(6), vs: [-0.62, -0.58, -0.50, -0.25, -0.24, 0.01, 0.045], uv: (a, y, out) => (y < -0.245 ? skin_ : top_)(a, y, out), id: 62 }); function skin_(a, y, out) { at("skin")(a, y, out); } function top_(a, y, out) { at("top")(a, y, out); } g.arm = c.done(); }
    { const c = clay(), low = at("lower"); for (const m of [-1, 1]) { c.surf({ at: (a, v, out) => { out[0] = m * 0.10 + Math.sin(a) * 0.080; out[1] = -0.10 + Math.cos(a) * 0.080; out[2] = v * 0.44; return out; }, us: ring(6), vs: [0, 1], uv: low, id: 95 }); c.surf({ at: (a, v, out) => { const r = lerp(0.045, 0.064, v); out[0] = m * 0.10 + Math.sin(a) * r; out[1] = lerp(-0.50, -0.04, v); out[2] = 0.42 + Math.cos(a) * r; return out; }, us: ring(6), vs: [0, 1], uv: low, id: 95 }); c.box({ size: [0.09, 0.06, 0.22], at: [m * 0.10, -0.52, 0.46], color: "#3a2a30", id: 91 }); } g.sit = c.done(); }
    return g;
  };
  // colours: skin, hair, top, front (an apron, or the shirt again), lower, shoe. Returns the parts, hips at the origin.
  const far = o => {
    const p = swatch(o); if (!plain) plain = { first: p, shapes: farShapes(p) };
    const G = plain.shapes, { node, add } = SK.math, shift = [p.u0 - plain.first.u0, p.v0 - plain.first.v0], part = (geometry, position = { x: 0, y: 0, z: 0 }) => node({ geometry, uvShift: shift, ink: o.ink || 0, position });
    const w = o.wide || 1, hips = node(), body = part(o.fem ? G.woman : G.man), arms = [1, -1].map(m => part(G.arm, { x: m * 0.166 * w, y: 0.328, z: 0 }));
    const legs = o.sit ? [part(G.sit)] : o.fem && !o.legs ? [part(G.skirt), ...[1, -1].map(m => part(G.leg, { x: m * 0.072, y: -0.10, z: 0 }))] : [1, -1].map(m => part(G.leg, { x: m * 0.080 * w, y: -0.10, z: 0 }));
    body.scale.x = body.scale.z = w; add(hips, body, ...arms, ...legs);
    const all = [body, ...arms, ...legs], swing = legs.slice(-2);
    let was = 0;
    // mode 0: gone; 1: seen, and casting; 2: only its shadow, a little slimmer than the person it stands in for.
    const show = (mode, cast = true) => { const k = mode * 2 + (cast ? 1 : 0); if (k === was) return; was = k; hips.visible = mode > 0; for (const n of all) n.castShadow = mode === 2 ? "only" : cast; for (const n of body.children) n.castShadow = mode === 2 ? "only" : cast; /* a load on the head */ body.scale.y = mode === 2 ? 0.985 : 1; body.scale.x = body.scale.z = mode === 2 ? w * 0.90 : w; };
    show(1, false);
    return { node: hips, body, arms, legs: swing, show };
  };
  SK.tailor = { far, torso, cloth, rows, neck, neckline, collar, placket, fold, pocket, apron, arms, shoe, trousers, skirt, hair, hairline, wrapLine, ears, band, headscarf, beard, specs, buildHead, eyePaint, print: cloth_, limb, wob, WAIST, UPPER, FORE, SHX, SHY, HEADY, CREAM, GOLD, STEEL, BLACK };
})();
