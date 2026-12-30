// The eight businesses that matter. Each builder gets a stage `S` whose origin is where the trader stands, facing +z;
// the stall wraps behind and beside them, and the ground in front stays clear for a customer and the camera.
// S.k collects one-off parts, S.i the ones indoors (which catch some light even at noon), S.put places a prop, S.solid and S.round keep feet out, S.light and S.smoke do as they say.
(() => {
  "use strict";
  const SK = window.SK = window.SK || {};
  const { TAU } = SK.math, PI = Math.PI;
  const G = SK.marketProps, { C } = G;

  // A painted board on its frame. `legs` drops two posts of that length behind it.
  const sign = (S, name, w, x, y, z, { yaw = 0, rx = 0, frame = C.ink, legs = 0 } = {}) => {
    const p = SK.marketPaint()[name], h = w / p.aspect, k = SK.kit.mesh();
    k.box({ size: [w + 0.14, h + 0.14, 0.1], color: frame }).picture({ patch: p, w, at: [0, 0, 0.056] });
    if (legs) for (const s of [-1, 1]) k.box({ size: [0.1, legs + h, 0.1], at: [s * w * 0.4, -legs / 2, -0.1], color: C.bark });
    S.put(k.done(), x, y, z, yaw, 1, { rx, glow: 0.3 });
  };
  const screen = (S, name, x, z, yaw, kind = 0) => {
    const k = SK.kit.mesh(), p = SK.marketPaint()[name], w = 1.7, h = w / p.aspect, y = 1.62;
    if (kind === 0) { // a sheet laced into a frame
      for (const s of [-1, 1]) k.box({ size: [0.09, 2.5, 0.09], at: [s * (w / 2 + 0.12), 1.25, 0], color: C.wood }).box({ size: [0.1, 0.08, 0.8], at: [s * (w / 2 + 0.12), 0.04, 0], color: C.bark });
      k.box({ size: [w + 0.42, 0.09, 0.09], at: [0, 2.4, 0], color: C.wood }).box({ size: [w + 0.3, 0.07, 0.07], at: [0, 0.92, 0], color: C.wood }).box({ size: [w + 0.06, h + 0.06, 0.03], at: [0, y, 0], color: C.cream });
      for (let i = 0; i < 5; i++) for (const s of [-1, 1]) k.box({ size: [0.03, 0.16, 0.02], at: [(i - 2) * 0.38, y + s * (h / 2 + 0.1), 0], color: C.ink });
    } else { // an old set on a cabinet
      k.box({ size: [w + 0.3, h + 0.34, 0.5], at: [0, y - 0.02, -0.16], bevel: 0.07, color: kind === 1 ? "#8a4b2a" : C.plum }).box({ size: [w + 0.05, h + 0.06, 0.04], at: [0, y, 0.09], color: C.ink }).box({ size: [w + 0.1, 0.92, 0.56], at: [0, 0.46, -0.16], color: kind === 1 ? C.teal : C.orange }).box({ size: [w - 0.2, 0.62, 0.03], at: [0, 0.46, 0.13], color: kind === 1 ? C.deep : C.brick });
      for (const s of [-1, 1]) k.tube({ path: [[0, y + h / 2 + 0.15, -0.2], [s * 0.5, y + h / 2 + 0.95, -0.25]], r: 0.012, sides: 4, color: C.steel });
      k.ball({ r: 0.07, at: [0, y + h / 2 + 0.17, -0.2], sides: 7, rings: 4, color: C.ink });
    }
    k.picture({ patch: p, w, at: [0, y, kind ? 0.115 : 0.02], glow: 0.35 });
    S.put(k.done(), x, 0, z, yaw); S.screen(x, z, yaw, y, w); S.solid(x, z, 1.05, 0.3, yaw); S.light(x + Math.sin(yaw) * 0.9, y, z + Math.cos(yaw) * 0.9, 3.6, 0.42, 0.55, 0.7);
  };
  const post = (k, x, z, h, c = C.wood, r = 0.07) => k.cyl({ r, top: r * 0.85, h, at: [x, h / 2, z], sides: 7, color: c });
  const bracket = (S, x, y, z, dx) => { S.k.tube({ path: [[x, y - 0.3, z], [x + dx * 0.55, y + 0.05, z], [x + dx, y, z]], r: 0.028, sides: 5, color: C.ink }).tube({ path: [[x, y, z], [x + dx, y, z]], r: 0.022, sides: 5, color: C.ink }); S.lantern(x + dx, y, z); };

  const build = {
    // Kenya. Tiers of vegetables under two great umbrellas, a green kiosk behind.
    njeri(S) {
      const k = S.k, n = S.i;
      k.box({ size: [4.4, 2.6, 1.7], at: [0, 1.3, -3.6], color: "#1f8f57" }).box({ size: [4.44, 0.5, 1.74], at: [0, 0.25, -3.6], color: "#0f5a3a" });
      for (let i = 0; i < 9; i++) k.box({ size: [0.05, 2.5, 0.04], at: [-2 + i * 0.5, 1.3, -2.73], color: "#17764a" });
      n.box({ size: [2.7, 1.3, 0.06], at: [0, 1.75, -2.71], color: "#5a3a5e" }).box({ size: [2.8, 0.09, 0.5], at: [0, 1.06, -2.5], color: C.plank });
      for (let r = 0; r < 2; r++) { n.box({ size: [2.6, 0.05, 0.2], at: [0, 1.55 + r * 0.42, -2.62], color: C.plank }); for (let i = 0; i < 9; i++) n.cyl({ r: 0.085, h: 0.24, at: [-1.12 + i * 0.28, 1.70 + r * 0.42, -2.6], sides: 7, color: [C.red, C.yellow, C.cream, C.sky, C.orange][(i * 2 + r) % 5] }); }
      S.put(G.iron(5.2, 2.6, "#5fb58a", "#2f8a63", 0.2, 3), 0, 2.74, -3.4, 0, 1, { rx: 0.13 });
      sign(S, "njeri", 4.6, 0, 3.55, -2.35, { frame: C.yellow, legs: 0.5 });
      // Counter with the honest scale.
      k.box({ size: [2.9, 0.86, 0.7], at: [0, 0.43, -1.35], color: C.yellow }).box({ size: [3.05, 0.08, 0.86], at: [0, 0.9, -1.35], color: C.plank }).box({ size: [2.92, 0.14, 0.72], at: [0, 0.16, -1.35], color: C.red });
      for (let i = 0; i < 6; i++) k.plate({ outline: [[-0.22, -0.24], [0.22, -0.24], [0, 0.24]], depth: 0.02, at: [-1.2 + i * 0.48, 0.55, -0.99], color: i % 2 ? C.red : "#1f8f57" });
      k.box({ size: [0.4, 0.1, 0.34], at: [1.05, 0.99, -1.3], color: C.red }).cyl({ r: 0.2, h: 0.09, at: [1.05, 1.28, -1.36], rot: [PI / 2, 0, 0], sides: 14, color: C.cream }).box({ size: [0.02, 0.15, 0.02], at: [1.08, 1.32, -1.3], rot: [0, 0, -0.5], color: C.red }).box({ size: [0.07, 0.3, 0.07], at: [1.05, 1.15, -1.4], color: C.red }).lathe({ points: [[0.1, 0], [0.26, 0.06], [0.24, 0.06], [0, 0.02]], at: [1.05, 1.5, -1.36], sides: 12, color: C.steel });
      S.put(G.heap(4, 0.09, ["#e8432e", "#f05a34", "#d8362a"], 1), -1.0, 0.94, -1.35); S.put(G.heap(3, 0.095, ["#7b2f6b", "#92407e"], 2), -0.3, 0.94, -1.4); S.put(G.heap(3, 0.08, ["#a9cf46", "#8fbf3a"], 3), 0.35, 0.94, -1.3);
      S.solid(0, -1.4, 1.55, 0.45); S.solid(0, -3.6, 2.3, 0.95);
      // Stepped racks either side, each tier its own colour.
      const rack = (x, z, yaw, tiers) => {
        const r = SK.kit.mesh();
        tiers.forEach((row, t) => { const y = 0.35 + t * 0.36, zz = 0.55 - t * 0.5; r.box({ size: [2.1, 0.06, 0.52], at: [0, y, zz], rot: [0.22, 0, 0], color: C.plank }).box({ size: [2.1, 0.13, 0.04], at: [0, y - 0.01, zz + 0.27], color: C.bark }); for (const s of [-0.95, 0.95]) r.box({ size: [0.07, y, 0.07], at: [s, y / 2, zz], color: C.bark }); row.forEach((g, i) => r.add(g[0], { at: [-1.05 + (i + 0.5) * 2.1 / row.length, y + 0.04, zz], rot: [0.12, 0, 0], scale: g[1] || 1 })); });
        S.put(r.done(), x, 0, z, yaw); S.solid(x, z, 1.1, 0.75, yaw);
      };
      const T = G.heap(4, 0.075, ["#e8432e", "#f0573a"], 4), O = G.heap(3, 0.085, ["#f28c28", "#ffab3d"], 5), GR = G.heap(3, 0.085, ["#4f9d3a", "#8fc24a"], 6), leaf = G.clump(0.24, 0.62, "#4f9d3a", "#22643a", 2, 8), leaf2 = G.clump(0.22, 0.62, "#93c84b", "#4c8a35", 3, 8), P = G.heap(3, 0.09, ["#7b2f6b", "#5a2f86"], 7), Y = G.heap(3, 0.09, ["#ffc233", "#ffd95a"], 8);
      rack(-3.0, -0.55, 0.5, [[[T], [T], [T]], [[leaf], [leaf2], [leaf], [leaf2]], [[O], [GR], [Y]]]);
      rack(3.05, -0.75, -0.5, [[[leaf], [leaf], [leaf2], [leaf]], [[P], [T], [GR]], [[Y], [O], [T]]]);
      // Maize: a stook of it, and cobs on a mat.
      for (let i = 0; i < 9; i++) { const a = i * 0.7, x = 1.75 + Math.cos(a) * 0.2, z = -2.2 + Math.sin(a) * 0.16; k.tube({ path: [[x, 0, z], [x * 1.0 + Math.cos(a) * 0.1, 1.2, z + Math.sin(a) * 0.1], [x + Math.cos(a) * 0.42, 1.9 + (i % 3) * 0.14, z + Math.sin(a) * 0.4]], r: [0.035, 0.03, 0.008], sides: 4, color: i % 2 ? C.lime : C.leaf }); if (i % 2) k.lathe({ points: [[0, 0], [0.055, 0.06], [0.05, 0.2], [0, 0.28]], at: [x + Math.cos(a) * 0.1, 1.15, z + Math.sin(a) * 0.1], sides: 6, color: C.yellow }); }
      for (let i = 0; i < 12; i++) k.lathe({ points: [[0, 0], [0.05, 0.05], [0.05, 0.2], [0, 0.29]], at: [-1.95 + (i % 6) * 0.13, 0.98 + (i / 6 | 0) * 0.08, -1.3], rot: [PI / 2, 0, 0], sides: 6, color: i % 4 ? C.yellow : C.lime });
      S.put(G.umbrella(2.35, 2.95, [C.red, C.yellow]), -2.7, 0, -1.6, 0.2); S.put(G.umbrella(1.9, 2.45, ["#1f8f57", C.cream]), 3.0, 0, -1.9, 0.1, 1);
      S.put(G.crate(C.yellow), -1.9, 0, 0.75, 0.3, 1.1); S.put(G.sack("#e2c08a", "#d9a45a", C.red), 1.9, 0, 0.55, 0, 1); S.put(G.basket("#d99b4e", C.brick, 0.3, 0.4), 2.45, 0, 0.75);
      S.round(-1.9, 0.75, 0.35); S.round(2.1, 0.62, 0.5);
      sign(S, "veg", 0.62, -1.62, 1.28, -1.6, { rx: -0.08, frame: C.wood });
      screen(S, "scrKE", 4.7, 0.5, -0.75, 0);
      post(k, -1.75, -2.4, 3.0, C.bark, 0.05); bracket(S, -1.75, 2.62, -2.4, 0.75);
      S.pennant(2.3, 3.0, -3.2); S.sats(1.35, 2.2, -2.45, -0.1);
      S.light(0, 2.4, -1.2, 6.5, 1.0, 0.66, 0.3); S.light(-3, 2.2, 0, 5, 1.0, 0.5, 0.22); S.light(3, 2.0, 0, 5, 0.9, 0.62, 0.3);
    },

    // South Africa. A block-built spaza with bars on the hatch, a wall-sized advert, and the drum braai going.
    vusi(S) {
      const k = S.k, n = S.i, W = 5.2;
      k.box({ size: [W, 3.1, 3], at: [-0.3, 1.55, -3.9], color: "#f0e6d0" }).box({ size: [W + 0.05, 1.0, 3.05], at: [-0.3, 0.5, -3.9], color: C.cobalt }).box({ size: [W + 0.08, 0.12, 3.08], at: [-0.3, 1.04, -3.9], color: C.yellow });
      // The hatch: lit shelves behind burglar bars.
      k.box({ size: [2.5, 1.35, 0.1], at: [-0.4, 1.9, -2.38], color: C.red }).box({ size: [2.25, 1.12, 0.08], at: [-0.4, 1.9, -2.35], color: "#4a2d55" });
      for (let r = 0; r < 2; r++) for (let i = 0; i < 10; i++) n.box({ size: [0.15, 0.26 + (i % 3) * 0.05, 0.05], at: [-1.38 + i * 0.218, 1.56 + r * 0.52, -2.29], color: [C.yellow, C.sky, C.pink, C.cream, C.orange, C.lime][(i * 5 + r * 3) % 6] });
      for (let i = 0; i < 9; i++) k.box({ size: [0.03, 1.12, 0.03], at: [-1.4 + i * 0.25, 1.9, -2.2], color: C.cream, ink: i % 2 === 0 });
      for (const y of [1.62, 2.18]) k.box({ size: [2.25, 0.03, 0.03], at: [-0.4, y, -2.19], color: C.cream });
      k.box({ size: [2.8, 0.08, 0.55], at: [-0.4, 1.2, -2.15], color: C.plank }).box({ size: [0.95, 2.1, 0.08], at: [1.6, 1.05, -2.38], color: C.red });
      for (let i = 0; i < 4; i++) k.box({ size: [0.03, 2.0, 0.03], at: [1.27 + i * 0.22, 1.05, -2.3], color: C.ink });
      const P = SK.marketPaint();
      k.picture({ patch: P.spazaAd, w: 2.9, at: [2.33, 1.62, -3.9], rot: [0, PI / 2, 0] }).picture({ patch: P.spazaAd, w: 2.9, at: [-2.93, 1.62, -3.9], rot: [0, -PI / 2, 0] });
      S.put(G.iron(6.2, 4.2, "#c6d0d2", "#8c9fab", 0.45, 5), -0.3, 3.32, -3.7, 0, 1, { rx: 0.09 });
      S.put(G.tyre(), -2.2, 3.35, -3.2, 0, 1, { rx: 0.09 }); S.put(G.tyre(), 1.6, 3.42, -4.0); S.put(G.dish(0.6), 1.9, 3.3, -3.3, 0.3); for (const [x, z] of [[-0.9, -2.5], [0.4, -2.4], [-1.6, -4.6]]) S.put(G.clump(0.2, 0.6, "#b7a58f", "#8b7f8c", 4, 7), x, 3.3, z);
      sign(S, "vusi", 5.0, -0.3, 4.15, -2.75, { frame: C.yellow, legs: 0.6 });
      S.put(G.awning(3.2, 1.0, 0.35, [C.cobalt, C.cream], 0.26), -0.4, 2.86, -2.35);
      S.solid(-0.3, -3.9, 2.65, 1.6);
      // Drum braai: half a drum on angle iron, coals showing, supper on.
      const b = SK.kit.mesh();
      b.lathe({ points: [[0, -0.62], [0.36, -0.62], [0.36, 0.62], [0, 0.62]], sides: 12, sharp: true, arc: PI, rot: [0, 0, PI / 2], color: "#3d3345" });
      b.box({ size: [1.2, 0.05, 0.66], at: [0, -0.06, 0], color: "#ff7a1f", glow: 0.9 });
      for (let i = 0; i < 9; i++) b.box({ size: [1.24, 0.02, 0.02], at: [0, 0.03, -0.32 + i * 0.08], color: C.steel, ink: i % 3 === 0 });
      for (let i = 0; i < 4; i++) b.ring({ r: 0.11, tube: 0.035, at: [-0.4 + i * 0.27, 0.08, 0.08], rot: [PI / 2, 0, 0], sides: 10, around: 5, color: i % 2 ? "#a8432a" : "#8f3522" });
      for (let i = 0; i < 5; i++) b.box({ size: [0.17, 0.05, 0.13], at: [-0.45 + i * 0.22, 0.08, -0.2], rot: [0, i, 0], color: i % 2 ? "#7a3322" : "#c0633a" });
      for (const x of [-0.5, 0.5]) for (const z of [-0.26, 0.26]) b.box({ size: [0.05, 0.92, 0.05], at: [x, -0.42, z], color: C.ink });
      b.lathe({ points: [[0.37, -0.62], [0.37, 0.62]], sides: 8, arc: PI * 0.9, from: PI * 1.05, rot: [-0.9, 0, PI / 2], at: [0, 0.12, -0.3], color: C.red });
      b.box({ size: [0.8, 0.05, 0.5], at: [1.1, 0.0, 0], color: C.plank }).box({ size: [0.36, 0.05, 0.26], at: [1.15, 0.05, 0], color: C.cream }).tube({ path: [[0.85, 0.05, 0.2], [1.35, 0.05, 0.28]], r: 0.015, sides: 4, color: C.steel });
      S.put(b.done(), 2.75, 0.9, -0.75, -0.45); S.solid(3.0, -0.8, 1.0, 0.5, -0.45); S.smoke(2.7, 1.2, -0.8, 1.15); S.light(2.7, 1.4, -0.5, 4.5, 1.0, 0.42, 0.14, true);
      // The sound system he once rented out.
      S.put(G.speaker(0.95, 1.7), -3.55, 0, -1.75, 0.35); S.put(G.speaker(0.7, 0.7), -3.55, 1.7, -1.75, 0.45); S.solid(-3.55, -1.75, 0.55, 0.4, 0.35);
      S.put(G.kiosk(C.cream, C.cobalt, "k3"), 4.2, 0, -2.9, -0.6, 0.92); S.solid(4.2, -2.9, 0.8, 0.8, -0.6);
      for (const [x, y, z, c] of [[-2.0, 0, -1.9, C.red], [-2.0, 0.42, -1.9, C.cobalt], [-2.0, 0.84, -1.9, C.red], [-1.5, 0, -1.8, C.yellow], [-1.5, 0.42, -1.8, C.red]]) S.put(G.soda(c), x, y, z, 0.1);
      S.solid(-1.75, -1.85, 0.55, 0.3);
      S.put(G.table(0.9, 0.9, 0.74, C.white, C.white), -3.4, 0, 1.0, 0.2); S.put(G.chair(C.red), -4.2, 0, 1.0, 1.6); S.put(G.chair(C.white), -3.4, 0, 0.2, 0.1); S.put(G.umbrella(1.55, 2.45, [C.cobalt, C.cream, C.red, C.cream]), -3.4, 0, 1.0); S.round(-3.4, 1.0, 0.75); S.round(-4.2, 1, 0.35);
      screen(S, "scrZA", 4.75, 0.55, -0.8, 2);
      bracket(S, 2.3, 2.9, -2.35, 0.7); S.pennant(-2.7, 3.6, -3.4); S.sats(1.6, 2.5, -2.28, 0);
      S.light(-0.4, 2.4, -1.4, 6.5, 0.95, 0.72, 0.42); S.light(-3.4, 2.1, 1.0, 4.5, 0.6, 0.6, 0.85);
    },

    // Ghana. A raffia roof you can see across the market, black pots on the fire, benches that have seated three generations.
    adjoa(S) {
      const k = S.k, n = S.i;
      for (const [x, z] of [[-3, -1.2], [3, -1.2], [-3, -4.8], [3, -4.8]]) { post(k, x, z, 2.9, "#8c3f24", 0.12); for (let i = 0; i < 3; i++) k.cyl({ r: 0.128, h: 0.13, at: [x, 0.9 + i * 0.26, z], sides: 7, open: true, color: [C.yellow, "#14703f", C.red][i] }); }
      // Thatch in four ragged skirts.
      for (let i = 0; i < 5; i++) { const t = i / 5, r0 = 5.3 * (1 - t * 0.86), y = 2.55 + i * 0.52, n = 36, straw = ["#e0b25a", "#c9963f"][i % 2]; S.put(G.sheet({ nu: n, nv: 2, flip: true, ink: j => i * 40 + 1 + (j % 3), color: (u, v) => v < 0.4 ? straw : ["#eec672", "#d6a54a"][i % 2], sway: (u, v) => (1 - v) * 0.12, f: (u, v) => { const a = u * TAU + PI / 4, q = Math.pow(Math.pow(Math.abs(Math.cos(a)), 6) + Math.pow(Math.abs(Math.sin(a)), 6), -1 / 6), r = r0 * (1 - v * 0.24) * q * 0.86, rag = v < 0.1 ? Math.sin(u * n * PI) * 0.13 + Math.sin(u * 61) * 0.08 : 0; return [Math.cos(a) * r, y + v * 0.72 - rag, Math.sin(a) * r * 0.72]; } }), 0, 0, -3); }
      k.add(G.jar(0.34, 0.8, C.clay, C.yellow), { at: [0, 5.35, -3] });
      const strip = G.sheet({ nu: 24, nv: 2, patch: SK.marketPaint().weave, tile: [12, 1], sway: (u, v) => (1 - v) * 0.15, f: (u, v) => [-3.1 + 6.2 * u, 2.05 + v * 0.5, Math.sin(u * 40) * 0.02] }); S.put(strip, 0, 0, -1.08);
      sign(S, "adjoa", 4.9, 0, 3.35, 0.0, { frame: "#14703f", rx: -0.06 }); for (const x of [-1.7, 1.7]) k.tube({ path: [[x, 3.0, -0.05], [x, 2.75, -1.2]], r: 0.04, sides: 5, color: C.bark });
      // Back wall of split bamboo, a dresser of bowls against it.
      for (let i = 0; i < 24; i++) n.box({ size: [0.245, 1.7, 0.06], at: [-2.88 + i * 0.25, 0.85, -4.8], color: i % 2 ? "#d8a95a" : "#c08a42", ink: i % 3 === 0 });
      n.box({ size: [4.4, 1.0, 0.65], at: [-0.2, 0.5, -2.3], color: "#c5372a" }).box({ size: [4.6, 0.09, 0.8], at: [-0.2, 1.03, -2.3], color: C.plank }).box({ size: [4.42, 0.2, 0.67], at: [-0.2, 0.68, -2.3], color: C.yellow }).box({ size: [4.43, 0.12, 0.68], at: [-0.2, 0.52, -2.3], color: "#14703f" });
      S.solid(-0.2, -2.3, 2.3, 0.45); S.solid(0, -4.8, 3.1, 0.25);
      for (let i = 0; i < 4; i++) S.put(G.pot(0.26 + (i % 2) * 0.05, ["#c4d2d8", "#e4ecee"][i % 2], i % 2 ? C.steel : "#dfe8ea"), -1.95 + i * 0.68, 1.07, -2.3, 0, 1, { glow: 0.25 });
      for (let i = 0; i < 4; i++) k.lathe({ points: [[0.07, 0], [0.16, 0.08], [0.15, 0.08], [0, 0.03]], at: [1.15, 1.08 + i * 0.05, -2.35], sides: 10, color: [C.cream, C.sky, C.cream, C.pink][i] }).lathe({ points: [[0.07, 0], [0.16, 0.08], [0.15, 0.08], [0, 0.03]], at: [1.55, 1.08 + i * 0.05, -2.25], sides: 10, color: [C.yellow, C.cream, C.teal, C.cream][i] });
      n.box({ size: [2.6, 0.05, 0.3], at: [0.4, 1.95, -4.6], color: C.plank }); for (let i = 0; i < 7; i++) n.add(G.basin(C.white, [C.cobalt, C.red, C.forest][i % 3]), { at: [-0.75 + i * 0.38, 2.14, -4.55], rot: [1.35, 0, 0], scale: 0.5 });
      // Three fires on three stones each.
      for (const [x, z, r] of [[-3.55, 0.15, 0.5], [-3.9, -1.15, 0.62], [-2.55, -0.45, 0.38]]) {
        for (let i = 0; i < 3; i++) { const a = TAU * i / 3 + 0.5; k.add(G.clump(0.17, 0.8, "#8b7f8c", "#5d5365", 3, 7), { at: [x + Math.cos(a) * r * 0.75, 0.12, z + Math.sin(a) * r * 0.75] }); }
        for (let i = 0; i < 4; i++) { const a = i * 1.6; k.tube({ path: [[x + Math.cos(a) * r * 1.5, 0.05, z + Math.sin(a) * r * 1.5], [x, 0.14, z]], r: 0.045, sides: 5, color: i % 2 ? "#5a3324" : "#7a4a35" }); }
        for (let i = 0; i < 6; i++) { const a = i * 1.05; k.lathe({ points: [[0.07, 0], [0.09, 0.09], [0, 0.32]], at: [x + Math.cos(a) * r * 0.5, 0.05, z + Math.sin(a) * r * 0.5], sides: 5, color: i % 2 ? "#ffb52e" : "#ff6a2a", glow: 1, ink: false }); }
        S.put(G.pot(r, "#33262f", x < -3.7 ? "#4a3b47" : null), x, 0.24, z); S.round(x, z, r + 0.2); S.smoke(x, 0.5 + r * 1.3, z, r * 1.5); S.light(x, 0.7, z + 0.5, 4.2, 1.0, 0.40, 0.12, true);
      }
      k.tube({ path: [[-3.55, 0.75, 0.15], [-3.3, 1.55, 0.3]], r: 0.022, sides: 5, color: C.plank });
      // Fufu mortar and its two pestles.
      k.lathe({ points: [[0.24, 0], [0.2, 0.2], [0.34, 0.5], [0.36, 0.62], [0.29, 0.62], [0.2, 0.4], [0, 0.36]], at: [2.35, 0, 0.1], sides: 12, color: "#8a4b2a" }).ball({ r: 0.2, squash: 0.6, at: [2.35, 0.5, 0.1], sides: 9, rings: 4, color: "#f7ecd4" });
      k.tube({ path: [[2.38, 0.55, 0.1], [2.75, 2.35, -0.2]], r: [0.06, 0.04], sides: 6, color: C.plank }).tube({ path: [[2.3, 0.6, 0.05], [1.95, 0.0, 0.62]], r: 0.001, sides: 3, color: C.plank }).tube({ path: [[2.95, 0, 0.05], [2.95, 1.95, -0.95]], r: [0.065, 0.04], sides: 6, color: C.wood }); S.round(2.45, 0.1, 0.5);
      // Long tables to the side.
      S.put(G.table(2.2, 0.75, 0.76, C.plank, C.bark, "weave"), 4.9, 0, -0.9, -0.5); S.put(G.bench(2.1, C.red), 5.2, 0, -0.15, -0.5); S.put(G.bench(2.1, "#14703f"), 4.6, 0, -1.65, -0.5); S.solid(4.9, -0.9, 1.15, 0.95, -0.5);
      S.put(G.basin(C.white, C.red, ["#f7ecd4", "#efd9b8"], 4), 4.6, 0.78, -0.95, 0, 0.7); S.seat(5.6, 0.1, -0.5 + PI, 0.46); S.seat(4.9, -0.3, -0.5 + PI, 0.46); S.seat(4.2, -1.55, -0.5, 0.46);
      S.put(G.sack("#e2c08a", "#f0dcae", C.cobalt), -1.6, 0, -1.4); S.put(G.jar(0.32, 0.75, "#a84a2c", C.cream), 1.95, 0, -1.45); S.put(G.basket("#d99b4e", "#14703f", 0.32, 0.36), -2.25, 0, -1.5); S.put(G.drum(C.sky), 2.75, 0, -1.85, 0, 0.9);
      sign(S, "menu", 0.8, 1.75, 1.75, -1.95, { frame: C.wood });
      // Her tally slate: everything twice.
      k.box({ size: [0.5, 0.66, 0.05], at: [-2.75, 1.7, -1.03], color: C.bark }).box({ size: [0.42, 0.57, 0.03], at: [-2.75, 1.7, -1.0], color: "#2b2030" }); for (let r = 0; r < 4; r++) for (let i = 0; i < 5; i++) k.box({ size: [0.014, 0.08, 0.01], at: [-2.9 + (i % 5) * 0.05 + (r % 2) * 0.03, 1.88 - r * 0.12, -0.98], rot: [0, 0, i === 4 ? 1.1 : 0], color: C.cream, ink: false }).box({ size: [0.014, 0.08, 0.01], at: [-2.7 + (i % 4) * 0.045, 1.88 - r * 0.12, -0.98], color: C.yellow, ink: false });
      screen(S, "scrGH", -5.4, 0.9, 0.7, 1);
      bracket(S, 3, 2.45, -1.2, -0.7); S.pennant(3.1, 4.0, -2.2); S.sats(-1.3, 2.62, -0.98, 0);
      S.light(0, 2.3, -1.6, 6.5, 1.0, 0.62, 0.26); S.light(4.9, 1.9, -0.4, 4.5, 1.0, 0.6, 0.3);
    },

    // Nigeria. Two storeys of front, twin poles, a mirror ringed with bulbs, and nine haircuts to argue about.
    sunday(S) {
      const k = S.k, n = S.i, z0 = -2.1, W = 5;
      n.box({ size: [W, 3.2, 0.2], at: [0, 1.6, -5], color: "#d94a86" }).box({ size: [W, 0.16, 3], at: [0, 0.08, -3.5], color: "#2b2140" });
      for (let i = 0; i < 5; i++) for (let j = 0; j < 3; j++) if ((i + j) % 2) n.box({ size: [1, 0.02, 1], at: [-2 + i, 0.165, -4.5 + j], color: C.cream, ink: false });
      for (const s of [-1, 1]) k.box({ size: [0.24, 3.2, 3], at: [s * W / 2, 1.6, -3.5], color: C.violet });
      k.box({ size: [W + 0.24, 0.2, 3], at: [0, 3.2, -3.5], color: C.plum });
      // Upper front, all show.
      k.box({ size: [W + 0.24, 2.3, 0.3], at: [0, 4.3, z0], color: C.violet }).plate({ outline: [[-2.62, 0], [2.62, 0], [2.62, 0.4], [1.8, 0.4], [1.8, 0.85], [0.9, 0.85], [0.75, 1.35], [-0.75, 1.35], [-0.9, 0.85], [-1.8, 0.85], [-1.8, 0.4], [-2.62, 0.4]], depth: 0.3, at: [0, 5.45, z0], color: C.violet });
      for (let i = 0; i < 9; i++) { const a = PI * (0.08 + 0.84 * i / 8); k.plate({ outline: [[-0.09, 0.34], [0.09, 0.34], [0.2, 0.85], [-0.2, 0.85]], depth: 0.04, at: [0, 5.45, z0 + 0.17], rot: [0, 0, a - PI / 2], color: [C.yellow, C.pink, C.cream][i % 3] }); }
      k.cyl({ r: 0.32, h: 0.08, at: [0, 5.5, z0 + 0.18], rot: [PI / 2, 0, 0], sides: 14, color: C.yellow }).box({ size: [W + 0.4, 0.16, 0.42], at: [0, 5.42, z0], color: C.pink }).box({ size: [W + 0.4, 0.16, 0.42], at: [0, 3.2, z0], color: C.pink });
      sign(S, "sunday", 4.8, 0, 4.3, z0 + 0.24, { frame: C.pink });
      for (let i = 0; i < 13; i++) for (const y of [3.52, 5.08]) k.ball({ r: 0.065, at: [-2.4 + i * 0.4, y, z0 + 0.24], sides: 6, rings: 4, color: i % 2 ? "#fff0b8" : "#ffd35c", glow: 2 });
      // The working wall: two mirrors, bulbs all round, a shelf of bottles.
      for (const x of [-1.2, 1.2]) { n.box({ size: [1.5, 1.45, 0.08], at: [x, 1.95, -4.86], color: C.yellow }).box({ size: [1.25, 1.2, 0.05], at: [x, 1.95, -4.81], color: "#9fe0e6" }).face({ points: [[x - 0.5, 1.5, -4.78], [x - 0.2, 1.5, -4.78], [x + 0.35, 2.45, -4.78], [x + 0.05, 2.45, -4.78]], color: "#dff6f2", ink: false }); for (let i = 0; i < 5; i++) { for (const s of [-1, 1]) n.ball({ r: 0.05, at: [x + s * 0.69, 1.4 + i * 0.28, -4.8], sides: 5, rings: 3, color: "#fff0b8", glow: 1 }); n.ball({ r: 0.05, at: [x - 0.56 + i * 0.28, 2.62, -4.8], sides: 5, rings: 3, color: "#fff0b8", glow: 1 }); } }
      n.box({ size: [4.4, 0.08, 0.42], at: [0, 1.1, -4.68], color: C.plank }); for (let i = 0; i < 14; i++) n.cyl({ r: 0.05, top: i % 3 ? 0.05 : 0.02, h: 0.2 + (i % 4) * 0.04, at: [-2 + i * 0.3, 1.25, -4.65], sides: 6, color: [C.teal, C.pink, C.yellow, C.cream, C.sky][i % 5] });
      // The chair.
      const c = SK.kit.mesh(); c.cyl({ r: 0.36, h: 0.07, at: [0, 0.2, 0], sides: 12, color: C.steel }).cyl({ r: 0.07, h: 0.34, at: [0, 0.4, 0], sides: 8, color: C.steel }).box({ size: [0.62, 0.16, 0.6], at: [0, 0.64, 0], bevel: 0.06, color: C.red }).box({ size: [0.6, 0.74, 0.14], at: [0, 1.08, -0.3], rot: [-0.18, 0, 0], color: C.red }).box({ size: [0.3, 0.2, 0.1], at: [0, 1.56, -0.4], color: C.red }).box({ size: [0.44, 0.05, 0.3], at: [0, 0.32, 0.5], rot: [0.3, 0, 0], color: C.steel }); for (const s of [-1, 1]) c.box({ size: [0.1, 0.07, 0.5], at: [s * 0.36, 0.9, 0], color: C.cream }).box({ size: [0.06, 0.26, 0.06], at: [s * 0.36, 0.76, 0.1], color: C.steel });
      S.put(c.done(), 1.25, 0.05, -3.3, -0.4, 1, { glow: 0.3 }); S.put(c.done(), -1.2, 0.05, -3.5, 0.3, 1, { glow: 0.3 });
      S.solid(-W / 2, -3.5, 0.2, 1.6); S.solid(W / 2, -3.5, 0.2, 1.6); S.solid(0, -4.8, 2.6, 0.4); S.round(1.25, -3.3, 0.5); S.round(-1.2, -3.5, 0.5);
      S.put(G.barberPole(2.7), -2.95, 0, -1.55); S.put(G.barberPole(2.7), 2.95, 0, -1.55); S.round(-2.95, -1.55, 0.28); S.round(2.95, -1.55, 0.28);
      // Style board on an easel, angled at the customer.
      const e = SK.kit.mesh(), P = SK.marketPaint(); e.box({ size: [1.9, 1.98, 0.07], at: [0, 1.4, 0], color: C.red }).picture({ patch: P.heads, w: 1.8, at: [0, 1.4, 0.045] }); for (const s of [-1, 1]) e.box({ size: [0.08, 2.5, 0.08], at: [s * 0.7, 1.2, -0.08], color: C.bark }); e.tube({ path: [[0, 2.2, -0.1], [0, 0, -0.8]], r: 0.04, sides: 5, color: C.bark });
      S.put(e.done(), -4.15, 0, -0.5, 0.45); S.solid(-4.15, -0.6, 1, 0.35, 0.45);
      S.put(G.bench(1.9, C.yellow, C.violet), 3.9, 0, -0.9, -0.6); S.solid(3.9, -0.9, 1, 0.25, -0.6); S.seat(3.6, -1.1, -0.6, 0.46); S.seat(4.25, -0.65, -0.6, 0.46);
      S.put(G.radio(C.teal, 0.5, 0.3, 1), 1.9, 1.14, -4.6, -0.2); S.put(G.can(C.pink, C.leaf, 1, 3), 2.2, 0, -1.8); S.put(G.can(C.yellow, C.leaf, 0, 4), -2.2, 0, -1.8);
      sign(S, "cuts", 0.62, 1.72, 2.62, -1.93, { frame: C.pink }); k.tube({ path: [[1.72, 3.2, -1.95], [1.72, 3.0, -1.95]], r: 0.02, sides: 4, color: C.ink });
      k.tube({ path: [[-2.4, 2.75, -2.9], [0, 2.62, -2.9], [2.4, 2.75, -2.9]], r: 0.012, sides: 3, color: C.ink }); for (let i = 0; i < 6; i++) n.box({ size: [0.42, 0.55, 0.02], at: [-1.9 + i * 0.75, 2.38, -2.9], sway: 0.15, color: [C.cream, C.pink, C.teal][i % 3] });
      screen(S, "scrNG", 5.9, 0.7, -0.75, 2);
      bracket(S, -2.5, 2.75, z0 + 0.1, 0.72); S.pennant(0, 6.6, z0); S.sats(-1.55, 2.62, z0 + 0.2, 0);
      S.light(0, 2.4, -3.4, 5.5, 1.0, 0.55, 0.72); S.light(0, 3.2, -0.9, 6, 0.95, 0.5, 0.75); S.light(-4, 2.4, 0.5, 4, 1.0, 0.7, 0.4);
    },

    // Mozambique. Walls, roof and flags of printed cloth; the treadle machine by the light.
    graca(S) {
      const k = S.k, n = S.i, H = 3.5;
      for (const [x, z] of [[-3, -0.9], [3, -0.9], [-3, -4.2], [0, -4.2], [3, -4.2]]) { post(k, x, z, H, "#7a3b52", 0.085); S.round(x, z, 0.14); }
      for (const z of [-0.9, -4.2]) k.box({ size: [6.3, 0.11, 0.11], at: [0, H, z], color: "#7a3b52" }); for (const x of [-3, 0, 3]) k.box({ size: [0.09, 0.09, 3.3], at: [x, H + 0.08, -2.55], color: C.bark });
      const back = ["suns", "leaves", "discs", "blocks", "fans"]; back.forEach((n, i) => S.put(G.drape(n, 1.2, 3.0, 3, 0.25), -2.42 + i * 1.21, H - 0.1, -4.1, 0, 1, { glow: 0.3 }));
      ["lattice", "chevron"].forEach((n, i) => S.put(G.drape(n, 1.5, 2.9, 2, 0.25), -2.95, H - 0.1, -3.3 + i * 1.6, PI / 2, 1, { glow: 0.25 })); ["discs", "suns"].forEach((n, i) => S.put(G.drape(n, 1.5, 2.9, 2, 0.25), 2.95, H - 0.1, -3.3 + i * 1.6, -PI / 2, 1, { glow: 0.25 }));
      // Roof of long cloths, sagging between the beams.
      for (let i = 0; i < 5; i++) { const n = ["blocks", "suns", "lattice", "leaves", "chevron"][i]; S.put(G.sheet({ nu: 4, nv: 12, patch: SK.marketPaint()[n], tile: [1, 3], flip: true, sway: (u, v) => 0.4 * Math.sin(v * PI), ink: i * 9 + 1, f: (u, v) => [(u - 0.5) * 1.22, H + 0.2 - 0.38 * Math.sin(((v * 2) % 1) * PI) * 0.7 - v * 0.05, -4.3 + v * 4.1] }), -2.44 + i * 1.22, 0, 0); }
      sign(S, "graca", 5.0, 0, 4.3, -0.75, { frame: C.teal, legs: 0.5 });
      for (const s of [-1, 1]) { post(k, s * 3.6, -0.6, 6.2, C.cream, 0.05); S.put(G.sheet({ nu: 4, nv: 12, patch: SK.marketPaint()[s < 0 ? "suns" : "lattice"], tile: [1, 4], sway: (u, v) => 0.7 * u, f: (u, v) => [u * 0.85, 2.7 + v * 3.3, Math.sin(v * 7) * 0.05 * u] }), s * 3.6 + 0.03, 0, -0.6, s < 0 ? 0 : 0.25); S.round(s * 3.6, -0.6, 0.12); }
      // The machine: table, iron treadle, wheel, a capulana half fed through.
      const m = SK.kit.mesh(); m.box({ size: [1.25, 0.07, 0.62], at: [0, 0.78, 0], color: "#9a5230" }); for (const s of [-1, 1]) { m.tube({ path: [[s * 0.5, 0.76, -0.22], [s * 0.42, 0.4, 0], [s * 0.52, 0, 0.24]], r: 0.03, sides: 5, color: C.ink }).tube({ path: [[s * 0.5, 0.76, 0.22], [s * 0.42, 0.4, 0], [s * 0.52, 0, -0.24]], r: 0.03, sides: 5, color: C.ink }); } m.box({ size: [0.5, 0.03, 0.3], at: [0, 0.12, 0.02], rot: [0.2, 0, 0], color: C.ink }).ring({ r: 0.24, tube: 0.022, at: [0.4, 0.42, 0], rot: [0, PI / 2, 0], sides: 14, around: 4, color: C.brick });
      m.box({ size: [0.62, 0.05, 0.2], at: [0, 0.84, 0], color: C.ink }).box({ size: [0.13, 0.32, 0.14], at: [0.23, 1.0, 0], color: C.ink }).box({ size: [0.52, 0.11, 0.13], at: [0.02, 1.17, 0], bevel: 0.03, color: C.ink }).box({ size: [0.1, 0.24, 0.1], at: [-0.21, 1.03, 0], color: C.ink }).cyl({ r: 0.1, h: 0.04, at: [0.33, 1.13, 0], rot: [0, 0, PI / 2], sides: 12, color: C.steel }).box({ size: [0.3, 0.02, 0.135], at: [0.02, 1.18, 0], color: C.yellow }).cyl({ r: 0.03, h: 0.09, at: [0.1, 1.27, 0], sides: 6, color: C.pink });
      m.add(G.sheet({ nu: 6, nv: 6, patch: SK.marketPaint().discs, tile: [1, 1], flip: true, f: (u, v) => [-0.55 + u * 0.65, 0.87 - Math.pow(Math.max(0, v - 0.4), 1) * 1.1 + Math.sin(u * 9) * 0.01, -0.15 + Math.min(v, 0.45) * 1.05 + Math.max(0, v - 0.45) * 0.14] }));
      S.put(m.done(), -2.05, 0, -1.35, 0.45, 1.08); S.put(G.stool(C.wood, C.teal), -2.35, 0, -2.1); S.solid(-2.1, -1.5, 0.75, 0.55, 0.45);
      // Counter of folded stock, bolts behind it, a dummy in half a jacket.
      n.box({ size: [2.4, 0.9, 0.62], at: [0.9, 0.45, -2.55], color: C.teal }).box({ size: [2.55, 0.08, 0.76], at: [0.9, 0.93, -2.55], color: C.plank }); S.solid(0.9, -2.55, 1.3, 0.4);
      for (let i = 0; i < 6; i++) S.put(G.folded([[C.red, C.yellow, C.violet, C.cream, C.teal, C.pink], [C.orange, C.cobalt, C.cream, C.lime], [C.pink, C.plum, C.yellow, C.red, C.cream]][i % 3], 0.34, 0.42), -0.05 + i * 0.38, 0.97, -2.55, 0, 1, { glow: 0.3 }); 
      n.box({ size: [2.4, 0.05, 0.4], at: [0.9, 1.75, -3.8], color: C.plank }).box({ size: [2.4, 0.05, 0.4], at: [0.9, 1.25, -3.8], color: C.plank }); ["leaves", "suns", "fans", "blocks", "lattice", "discs"].forEach((n, i) => S.put(G.bolt(n, 1.05, 0.11), 0.35 + (i % 2) * 1.1, i < 2 ? 1.28 : i < 4 ? 1.78 : 1.98, -3.75, 0, 1, { glow: 0.3 }));
      const d = SK.kit.mesh(); d.cyl({ r: 0.22, h: 0.05, at: [0, 0.03, 0], sides: 10, color: C.bark }).cyl({ r: 0.03, h: 0.85, at: [0, 0.45, 0], sides: 6, color: C.bark }).lathe({ points: [[0.2, 0.82], [0.17, 1.02], [0.23, 1.28], [0.2, 1.42], [0.06, 1.5], [0.06, 1.58], [0, 1.6]], sides: 12, color: "#e6c79c" }).lathe({ points: [[0.25, 0.75], [0.2, 1.02], [0.255, 1.28], [0.225, 1.43]], sides: 12, from: 0.55, arc: TAU - 2.0, color: C.white }).tube({ path: [[0.2, 1.4, 0.1], [0.05, 1.2, 0.28], [0.1, 0.9, 0.27]], r: 0.014, sides: 4, color: C.yellow });
      S.put(d.done(), 2.35, 0, -1.35, 0.9); S.round(2.35, -1.35, 0.3);
      S.put(G.basket("#efcf8f", C.violet, 0.34, 0.42), 1.75, 0, -1.65); for (let i = 0; i < 3; i++) S.put(G.bolt(["chevron", "fans", "suns"][i], 0.95, 0.07), 1.65 + i * 0.1, 0.75, -1.65 + i * 0.05, 0.4 * i, 1, { rz: 1.35 });
      S.put(G.table(1.5, 0.7, 0.7, C.plank, C.bark, "suns"), 4.7, 0, -1.3, -0.5); S.put(G.folded([C.red, C.yellow, C.violet, C.cream, C.teal, C.pink]), 4.4, 0.74, -1.15, -0.5); S.put(G.folded([C.lime, C.pink, C.cobalt, C.cream]), 5.0, 0.74, -1.45, -0.5); S.solid(4.7, -1.3, 0.8, 0.4, -0.5);
      screen(S, "scrMZ", -4.9, 0.2, 0.65, 0);
      bracket(S, 3, 3.1, -0.9, -0.75); S.pennant(0, 4.7, -4.2); S.sats(-1.9, 2.98, -0.8, 0);
      S.light(0, 2.7, -2, 6.5, 1.0, 0.6, 0.36); S.light(-2, 2.0, -0.6, 4.2, 1.0, 0.74, 0.4); S.light(4.2, 2.2, 0, 4.5, 0.95, 0.4, 0.6);
    },

    // Zambia. Forty radios, a roof bristling with aerials, and a turbine wheel nobody is allowed to sell.
    mulenga(S) {
      const k = S.k, n = S.i, W = 5.6;
      n.box({ size: [W, 3.0, 0.16], at: [0, 1.5, -4.4], color: "#2f8f92" }).box({ size: [W, 0.12, 3.1], at: [0, 0.06, -2.95], color: "#7a4a35" });
      for (const s of [-1, 1]) n.box({ size: [0.16, 3.0, 2.4], at: [s * W / 2, 1.5, -3.2], color: "#3aa39c" });
      for (const s of [-1, 1]) post(k, s * W / 2, -1.6, 3.15, C.orange, 0.09);
      S.put(G.iron(6.6, 4.0, "#c98a5a", "#a8623a", 0.3, 7), 0, 3.28, -2.9, 0, 1, { rx: 0.10 });
      S.solid(0, -4.4, 2.9, 0.3); S.solid(-W / 2, -3.2, 0.2, 1.3); S.solid(W / 2, -3.2, 0.2, 1.3); S.round(-W / 2, -1.6, 0.15); S.round(W / 2, -1.6, 0.15);
      sign(S, "mulenga", 5.3, 0, 3.95, -1.35, { frame: C.orange, legs: 0.45 });
      // The wall of radios.
      const cols = [C.red, C.cream, C.teal, C.yellow, "#8a4b2a", C.pink, C.steel, C.orange, C.cobalt];
      for (let r = 0; r < 4; r++) { n.box({ size: [5.2, 0.05, 0.3], at: [0, 1.12 + r * 0.46, -4.18], color: C.plank }); for (let i = 0; i < 10; i++) { const w = 0.36 + ((i * 7 + r * 3) % 4) * 0.035; S.put(G.radio(cols[(i * 4 + r * 5) % 9], w, 0.25 + ((i + r) % 3) * 0.035, (i + r * 2) % 3), -2.34 + i * 0.52, 1.145 + r * 0.46, -4.12, ((i * 13 + r * 5) % 5 - 2) * 0.05, 1, { glow: 0.36 }); } }
      // Bench: a gooseneck lamp, a patient with its back off, trays of parts.
      n.box({ size: [3.3, 0.9, 0.72], at: [0.2, 0.45, -1.95], color: C.orange }).box({ size: [3.45, 0.08, 0.86], at: [0.2, 0.93, -1.95], color: C.plank }).box({ size: [3.32, 0.18, 0.74], at: [0.2, 0.2, -1.95], color: C.brick }); S.solid(0.2, -1.95, 1.75, 0.48);
      S.put(G.radio(C.cream, 0.55, 0.34, 1), -0.95, 0.97, -1.95, 0.2); S.put(G.radio(C.red, 0.46, 0.28, 2), 1.55, 0.97, -2.0, -0.3); k.tube({ path: [[1.05, 0.97, -2.15], [1.0, 1.55, -2.2], [0.75, 1.72, -1.95]], r: 0.022, sides: 5, color: C.ink }).lathe({ points: [[0.17, -0.12], [0.06, 0.03], [0, 0.05]], at: [0.72, 1.68, -1.92], sides: 9, color: C.yellow }).ball({ r: 0.07, at: [0.72, 1.6, -1.92], sides: 6, rings: 4, color: "#fff0b8", glow: 1 });
      for (let i = 0; i < 8; i++) k.box({ size: [0.09, 0.022, 0.18], at: [0.0 + (i % 4) * 0.16, 0.985, -1.75 - (i / 4 | 0) * 0.24], rot: [0, (i % 3 - 1) * 0.2, 0], color: [C.ink, C.steel, C.cobalt, C.pink][i % 4] }); k.box({ size: [0.4, 0.1, 0.26], at: [-0.35, 1.01, -2.15], color: C.sky });
      // Roof works.
      const mast = (x, z, h, bars, yaw) => { const a = SK.kit.mesh(); a.cyl({ r: 0.03, h, at: [0, h / 2, 0], sides: 5, color: C.steel }).tube({ path: [[-0.75, h - 0.1, 0], [0.75, h - 0.1, 0]], r: 0.018, sides: 4, color: C.steel }); for (let i = 0; i < bars; i++) { const x1 = -0.7 + i * 1.4 / (bars - 1), l = 0.3 + 0.32 * (1 - i / bars); a.tube({ path: [[x1, h - 0.1, -l], [x1, h - 0.1, l]], r: 0.013, sides: 3, color: C.steel }); } S.put(a.done(), x, 3.3, z, yaw); };
      mast(-2.5, -3.6, 2.4, 6, 0.3); mast(-0.9, -4.1, 3.3, 7, -0.5); mast(1.0, -3.7, 2.0, 5, 0.9); mast(2.7, -4.0, 2.8, 6, 0.1);
      S.put(G.dish(0.85, "#ffe0a0"), 1.9, 3.25, -2.6, 0.35, 1.1); S.put(G.dish(0.6), -1.7, 3.28, -3.0, -0.5, 1.1); S.put(G.solar(1.7, 1.1), 0.2, 3.75, -3.4, 0, 1, { rx: 0.45 });
      // The wheel from the hydro station.
      const t = SK.kit.mesh(); t.cyl({ r: 0.68, h: 0.16, rot: [PI / 2, 0, 0], sides: 24, color: "#c98a3a" }).cyl({ r: 0.2, h: 0.3, rot: [PI / 2, 0, 0], sides: 12, color: C.brick }).ring({ r: 0.5, tube: 0.03, at: [0, 0, 0.09], sides: 24, around: 4, color: "#e0a94e" });
      for (let i = 0; i < 16; i++) { const a = TAU * i / 16; for (const s of [-1, 1]) t.ball({ r: 0.13, squash: 0.75, at: [Math.cos(a) * 0.84, Math.sin(a) * 0.84, s * 0.09], rot: [0, 0, a], sides: 7, rings: 4, color: i % 2 ? "#e0a94e" : "#cf9340", ink: s < 0 }); if (i % 4 === 0) t.cyl({ r: 0.05, h: 0.2, at: [Math.cos(a) * 0.35, Math.sin(a) * 0.35, 0], rot: [PI / 2, 0, 0], sides: 7, color: C.ink }); }
      S.put(t.done(), -3.95, 1.35, -0.75, 0.35, 1.18); for (const s of [-1, 1]) k.tube({ path: [[-3.95 + s * 0.6, 0, -0.75 - s * 0.22], [-3.95, 1.35, -0.75 + 0.2 * -1]], r: 0.05, sides: 5, color: C.ink }); k.box({ size: [1.5, 0.14, 0.8], at: [-3.95, 0.07, -0.8], rot: [0, 0.35, 0], color: C.rust }); S.solid(-3.95, -0.8, 0.85, 0.5, 0.35);
      // Stacked sets, batteries, cable everywhere.
      for (const [x, y, z, s, c, ya] of [[3.6, 0, -1.6, 1.9, "#8a4b2a", -0.4], [3.65, 0.62, -1.62, 1.6, C.plum, -0.3], [3.55, 1.14, -1.6, 1.25, C.red, -0.55], [4.45, 0, -1.25, 1.7, C.deep, -0.6]]) S.put(G.radio(c, 0.42, 0.32, 2), x, y, z, ya, s); S.solid(3.95, -1.5, 0.95, 0.4, -0.45);
      for (let i = 0; i < 3; i++) k.box({ size: [0.36, 0.3, 0.24], at: [2.2 + i * 0.0, 0.27 + i * 0.31, -2.6], color: i % 2 ? C.ink : C.cobalt }); for (const [a, b, s] of [[-2.7, -0.6, 0.5], [-0.6, 1.4, 0.35], [1.4, 2.7, 0.55], [-2.2, 0.8, 0.75]]) k.tube({ path: Array.from({ length: 7 }, (_, i) => [a + (b - a) * i / 6, 2.98 - 4 * s * (i / 6) * (1 - i / 6), -1.7]), r: 0.018, sides: 4, color: [C.ink, C.red, C.cobalt, C.yellow][Math.round(s * 10) % 4] });
      S.put(G.stool(C.wood, C.yellow), -2.2, 0, -1.6); sign(S, "repairs", 0.8, 3.3, 1.9, -1.55, { frame: C.orange, yaw: -0.2 });
      screen(S, "scrZM", 5.6, 0.5, -0.7, 1);
      bracket(S, 2.8, 2.75, -1.6, -0.72); S.pennant(2.2, 3.9, -1.5); S.sats(1.45, 2.72, -1.45, 0);
      S.light(0.7, 1.9, -1.2, 5.5, 1.0, 0.72, 0.4); S.light(0, 2.7, -3.2, 5.5, 0.5, 0.75, 0.8); S.light(-3.6, 2.3, 0.2, 4.5, 1.0, 0.6, 0.28);
    },

    // Burundi. A tiled veranda up its own steps: the roasting drum, the raised beds, and the box nobody opens alone.
    speciose(S) {
      const k = S.k, n = S.i, W = 9;
      n.box({ size: [W, 3.6, 2.6], at: [0, 1.8, -5.2], color: "#e9d3ac" }).box({ size: [W + 0.05, 0.9, 2.65], at: [0, 0.45, -5.2], color: C.clay });
      // Three arches of shadow, a door in the middle one.
      for (const x of [-2.9, 0, 2.9]) { const o = [[-0.85, 0], [0.85, 0], [0.85, 1.75]]; for (let i = 1; i < 8; i++) { const a = PI * i / 8; o.push([Math.cos(a) * 0.85, 1.75 + Math.sin(a) * 0.7]); } o.push([-0.85, 1.75]); n.plate({ outline: o.map(p => [p[0] * 1.14, p[1] * 1.05]), depth: 0.1, at: [x, 0, -3.87], color: C.cream }).plate({ outline: o, depth: 0.1, at: [x, 0.02, -3.82], color: x ? "#5b2f3a" : "#17807a" }); if (x) for (let r = 0; r < 3; r++) { n.box({ size: [1.5, 0.05, 0.12], at: [x, 0.7 + r * 0.55, -3.74], color: C.plank }); for (let i = 0; i < 5; i++) n.cyl({ r: 0.1, h: 0.28, at: [x - 0.56 + i * 0.28, 0.87 + r * 0.55, -3.7], sides: 7, color: [C.red, C.cream, "#a3522d", C.yellow][(i + r) % 4], ink: true }); } }
      // Tiled roof, reaching out over four turned posts.
      const roof = SK.kit.mesh(); for (let r = 0; r < 6; r++) for (let i = 0; i < 26; i++) roof.box({ size: [0.375, 0.07, 0.95], at: [-4.72 + i * 0.378, 0.06 - r * 0.0 + ((i + r) % 2) * 0.03, -2.2 + r * 0.86], rot: [0.07, 0, 0], color: ["#c8573a", "#b8482f", "#d9694a"][(i * 5 + r * 3) % 3], ink: (i + r) % 2 === 0 });
      S.put(roof.done(), 0, 4.15, -3.6, 0, 1, { rx: 0.27 });
      for (const x of [-4.2, -1.45, 1.45, 4.2]) { k.lathe({ points: [[0.17, 0], [0.17, 0.3], [0.1, 0.4], [0.13, 1.4], [0.09, 2.6], [0.15, 2.75], [0.15, 3.1]], at: [x, 0, -2.2], sides: 10, color: "#17807a" }); S.round(x, -2.2, 0.2); } k.box({ size: [9.2, 0.16, 0.16], at: [0, 3.14, -2.2], color: "#17807a" });
      S.solid(0, -5.2, 4.6, 1.45);
      sign(S, "speciose", 5.0, 0, 3.78, -0.88, { frame: C.teal, rx: -0.05 }); for (const x of [-2, 2]) k.tube({ path: [[x, 3.3, -0.96], [x, 3.12, -2.2]], r: 0.04, sides: 5, color: C.ink });
      // Counter: the box with three padlocks, front and centre right, cups, a scale.
      n.box({ size: [3.6, 0.92, 0.7], at: [0.1, 0.46, -1.7], color: "#7a3b2a" }).box({ size: [3.8, 0.09, 0.86], at: [0.1, 0.96, -1.7], color: C.plank }); for (let i = 0; i < 6; i++) n.box({ size: [0.5, 0.62, 0.03], at: [-1.38 + i * 0.59, 0.48, -1.34], color: i % 2 ? "#17807a" : C.clay }); S.solid(0.1, -1.7, 1.95, 0.5);
      const b = SK.kit.mesh(); b.box({ size: [0.78, 0.36, 0.46], at: [0, 0.18, 0], color: "#2f6f5a" }).box({ size: [0.82, 0.12, 0.5], at: [0, 0.42, 0], color: "#3c8a70" }); for (const x of [-0.36, 0.36]) b.box({ size: [0.05, 0.5, 0.52], at: [x, 0.25, 0], color: C.yellow }); for (let i = 0; i < 3; i++) { const x = -0.22 + i * 0.22; b.box({ size: [0.07, 0.15, 0.03], at: [x, 0.37, 0.25], color: C.steel }).box({ size: [0.14, 0.13, 0.06], at: [x, 0.23, 0.275], color: [C.yellow, C.red, C.sky][i] }).ring({ r: 0.045, tube: 0.013, at: [x, 0.3, 0.275], sides: 8, around: 4, arc: PI, color: C.steel }).box({ size: [0.02, 0.05, 0.01], at: [x, 0.23, 0.31], color: C.ink }); }
      S.put(b.done(), 1.15, 1.0, -1.62, -0.12, 1.2, { glow: 0.3 });
      for (let i = 0; i < 6; i++) k.lathe({ points: [[0.035, 0], [0.06, 0.09], [0.05, 0.09], [0, 0.03]], at: [-1.55 + (i % 3) * 0.16, 1.01, -1.55 - (i / 3 | 0) * 0.17], sides: 8, color: i % 2 ? C.cream : C.teal }); S.put(G.jar(0.14, 0.36, "#3d3345", C.brick), -0.95, 1.0, -1.7); S.put(G.sack("#d9b27c", "#6b3a24"), -0.35, 1.0, -1.8, 0, 0.6);
      // Roaster: a drum on its side over a firebox, crank and chimney.
      const r = SK.kit.mesh(); r.box({ size: [1.3, 0.62, 0.75], at: [0, 0.31, 0], color: "#8f3f2a" }).box({ size: [0.5, 0.3, 0.05], at: [0, 0.27, 0.37], color: "#ff8a2a", glow: 0.9 }).lathe({ points: [[0, -0.55], [0.36, -0.55], [0.36, 0.55], [0, 0.55]], sharp: true, sides: 14, rot: [0, 0, PI / 2], at: [0, 0.98, 0], color: "#4a3b47" }).cyl({ r: 0.375, h: 0.09, rot: [0, 0, PI / 2], at: [-0.3, 0.98, 0], sides: 14, open: true, color: C.yellow }).cyl({ r: 0.375, h: 0.09, rot: [0, 0, PI / 2], at: [0.3, 0.98, 0], sides: 14, open: true, color: C.yellow }).tube({ path: [[0.55, 0.98, 0], [0.8, 0.98, 0], [0.8, 1.26, 0], [1.0, 1.26, 0]], r: 0.025, sides: 5, color: C.steel }).tube({ path: [[-0.5, 0.6, -0.28], [-0.5, 1.9, -0.35], [-0.5, 2.45, -0.35]], r: 0.085, sides: 8, color: C.iron }).lathe({ points: [[0.17, 0], [0, 0.14]], at: [-0.5, 2.5, -0.35], sides: 8, color: C.ink });
      S.put(r.done(), 3.2, 0, -0.95, -0.4); S.solid(3.2, -0.95, 0.8, 0.5, -0.4); S.smoke(2.6, 2.7, -1.1, 0.95); S.light(3.1, 0.7, -0.2, 4, 1.0, 0.42, 0.14, true);
      // The drum: carved trunk, hide laced to pegs, painted once and never retouched.
      k.lathe({ points: [[0.24, 0], [0.2, 0.18], [0.36, 0.55], [0.4, 0.95], [0.38, 1.02], [0, 1.03]], at: [-2.55, 0, -1.0], sides: 14, color: "#8a4b2a" }).lathe({ points: [[0.405, 0.8], [0.4, 1.0], [0.37, 1.035], [0, 1.04]], at: [-2.55, 0, -1.0], sides: 14, color: "#f0dcb4" }).lathe({ points: [[0.31, 0.42], [0.375, 0.6]], at: [-2.55, 0, -1.0], sides: 14, color: C.red }); for (let i = 0; i < 10; i++) { const a = TAU * i / 10; k.tube({ path: [[-2.55 + Math.cos(a) * 0.36, 0.76, -1 + Math.sin(a) * 0.36], [-2.55 + Math.cos(a) * 0.48, 0.8, -1 + Math.sin(a) * 0.48]], r: 0.025, sides: 4, color: C.bark }); } for (const s of [-1, 1]) k.tube({ path: [[-2.55 + s * 0.05, 1.07, -1.15], [-2.4 + s * 0.12, 1.08, -0.7]], r: 0.02, sides: 4, color: C.plank }); S.round(-2.55, -1, 0.5);
      for (const [x, y, z, l] of [[-3.7, 0, -1.6, 0], [-3.7, 0, -1.0, 0], [-3.75, 0.45, -1.3, 1], [-4.3, 0, -1.4, 0]]) S.put(l ? G.lying("#d9b27c", "#17807a") : G.sack("#d9b27c", null, "#17807a"), x, y + (l ? 0.2 : 0), z, l ? 1.5 : x, l ? 1.1 : 1); S.solid(-3.95, -1.3, 0.75, 0.65);
      screen(S, "scrBI", 5.35, 0.1, -0.65, 0);
      bracket(S, 1.45, 2.85, -2.2, -0.75); S.pennant(-3.9, 4.3, -3.2); S.sats(-1.45, 2.55, -1.98, 0);
      S.light(0, 2.7, -1.2, 6.5, 1.0, 0.64, 0.34); S.light(-2.9, 2.0, -3, 4.2, 1.0, 0.6, 0.3); S.light(2.9, 2.0, -3, 4.2, 1.0, 0.6, 0.3);
    },

    // Tanzania. Ziada's lean-to: if it ever turned, buzzed or folded, some of it is here.
    ziada(S) {
      const k = S.k, n = S.i, W = 6;
      for (const [x, z, h] of [[-3, -4.2, 2.9], [3, -4.2, 2.9], [-3, -1.3, 3.3], [3, -1.3, 3.3], [0, -4.2, 2.9]]) { post(k, x, z, h, C.bark, 0.08); S.round(x, z, 0.14); }
      S.put(G.iron(W, 2.7, "#b9c6cb", "#8298a6", 0.6, 11), 0, 1.4, -4.3, 0, 1, { rx: PI / 2, glow: 0.2 }); S.put(G.iron(2.9, 2.6, "#e0a94e", "#c98a3a", 0.5, 12), -3.1, 1.35, -2.8, PI / 2, 1, { rx: PI / 2 });
      S.put(G.iron(7, 3.9, "#c6d0d2", "#8c9fab", 0.7, 13), 0, 3.22, -2.7, 0, 1, { rx: -0.12 });
      S.solid(0, -4.3, 3.1, 0.25); S.solid(-3.1, -2.8, 0.2, 1.5);
      sign(S, "ziada", 4.6, 0, 4.0, -0.95, { frame: C.ink, legs: 0.5 });
      // Tool wall: every tool has its painted ghost.
      n.box({ size: [3.4, 1.55, 0.06], at: [0.6, 1.95, -4.08], color: C.teal });
      for (let i = 0; i < 9; i++) { const x = -0.85 + i * 0.36, l = 0.34 + (i % 3) * 0.12; n.box({ size: [0.055, l, 0.04], at: [x, 2.35 - l / 2 + 0.12, -4.02], color: i % 2 ? C.red : C.yellow }).box({ size: [0.14, 0.12, 0.05], at: [x, 2.5, -4.02], color: C.steel }); if (i % 2) n.ring({ r: 0.1, tube: 0.022, at: [x, 1.6, -4.02], sides: 9, around: 4, color: C.steel }); else n.box({ size: [0.2, 0.07, 0.04], at: [x, 1.62, -4.02], rot: [0, 0, 0.7], color: C.orange }); }
      // Shelf of the nearly working.
      for (const y of [1.35, 1.95]) n.box({ size: [1.7, 0.05, 0.34], at: [-2.05, y, -4.05], color: C.plank }); S.put(G.radio(C.red, 0.42, 0.28, 0), -2.5, 1.38, -4.0, 0.1, 1, { glow: 0.3 }); S.put(G.radio(C.cream, 0.44, 0.3, 1), -1.95, 1.38, -4.0, -0.1, 1, { glow: 0.3 }); S.put(G.radio(C.teal, 0.36, 0.3, 2), -1.45, 1.38, -4.0, 0.1, 1, { glow: 0.3 }); S.put(G.pot(0.15, C.steel, C.red), -2.55, 1.98, -4.0, 0, 1, { glow: 0.3 }); S.put(G.jerry(C.yellow), -1.5, 1.98, -4.0, 0, 0.9, { glow: 0.3 });
      n.cyl({ r: 0.2, h: 0.08, at: [-2.02, 2.2, -4.0], rot: [PI / 2, 0, 0], sides: 14, color: C.yellow }).cyl({ r: 0.155, h: 0.09, at: [-2.02, 2.2, -3.99], rot: [PI / 2, 0, 0], sides: 14, color: C.cream }).box({ size: [0.02, 0.12, 0.02], at: [-2.02, 2.25, -3.93], color: C.ink }).box({ size: [0.09, 0.02, 0.02], at: [-1.98, 2.2, -3.93], color: C.ink });
      // The bench you wake on.
      n.box({ size: [2.7, 0.1, 0.95], at: [-0.9, 0.82, -1.75], color: "#b06a3a" }).box({ size: [2.5, 0.05, 0.75], at: [-0.9, 0.3, -1.75], color: C.wood }); for (const x of [-2.1, 0.3]) for (const z of [-2.1, -1.4]) k.box({ size: [0.11, 0.8, 0.11], at: [x, 0.4, z], color: C.bark }); k.box({ size: [1.35, 0.03, 0.8], at: [-0.75, 0.885, -1.75], color: C.cobalt }); S.solid(-0.9, -1.75, 1.4, 0.55);
      k.box({ size: [0.26, 0.2, 0.2], at: [-1.95, 0.97, -1.6], color: C.red }).box({ size: [0.2, 0.07, 0.3], at: [-1.95, 1.1, -1.6], color: C.steel }).tube({ path: [[-1.95, 1.0, -1.45], [-1.95, 1.0, -1.3]], r: 0.02, sides: 5, color: C.steel });
      k.tube({ path: [[0.25, 0.87, -2.1], [0.2, 1.6, -2.15], [-0.25, 1.85, -1.9]], r: 0.025, sides: 5, color: C.ink }).lathe({ points: [[0.2, -0.14], [0.07, 0.03], [0, 0.05]], at: [-0.28, 1.8, -1.88], sides: 9, color: C.red }).ball({ r: 0.08, at: [-0.28, 1.71, -1.88], sides: 6, rings: 4, color: "#fff0b8", glow: 1 });
      // Hanging from the rafters: wheels, a fan, a kettle, chains.
      for (const [x, y, z, t] of [[-2.2, 2.55, -1.9, 0], [1.4, 2.5, -1.7, 0], [2.2, 2.6, -2.4, 0], [0.6, 2.62, -2.2, 1], [-1.1, 2.62, -2.8, 2], [2.65, 2.35, -1.4, 2]]) { k.tube({ path: [[x, 3.1, z], [x, y, z]], r: 0.012, sides: 3, color: C.ink }); if (t === 0) { const wm = SK.kit.mesh(); G.wheel(wm, 0.3, 0, 0, 0, C.steel, 8); k.add(wm.done(), { at: [x, y - 0.3, z], rot: [0, x, 0] }); } else if (t === 1) { k.ball({ r: 0.09, at: [x, y, z], sides: 7, rings: 4, color: C.cream }); for (let i = 0; i < 4; i++) k.box({ size: [0.36, 0.02, 0.13], at: [x + Math.cos(i * PI / 2) * 0.25, y, z + Math.sin(i * PI / 2) * 0.25], rot: [0.2, -i * PI / 2, 0], color: C.sky }); } else k.add(G.pot(0.13, C.red), { at: [x, y - 0.26, z] }); }
      // Scrap: crates of it, tyres, a stack of dead screens, half a bicycle.
      const box = (x, z, y, c, seed) => { S.put(G.crate(c), x, y, z, seed * 0.4, 1.35); const m = SK.kit.mesh(); for (let i = 0; i < 7; i++) { const a = i * 2.1 + seed, u = Math.cos(a) * 0.2, v = Math.sin(a) * 0.14; if (i % 3 === 0) m.ring({ r: 0.1, tube: 0.03, at: [u, 0.12, v], rot: [a, a, 0], sides: 8, around: 4, color: C.rust }); else if (i % 3 === 1) m.tube({ path: [[u, 0, v], [u * 1.8, 0.42, v * 1.6]], r: 0.025, sides: 5, color: C.steel }); else m.box({ size: [0.18, 0.12, 0.12], at: [u, 0.07, v], rot: [0, a, 0.3], color: [C.teal, C.yellow, C.red][i % 3] }); } S.put(m.done(), x, y + 0.42, z, 0, 1.1); };
      box(1.75, -1.55, 0, C.plank, 1); box(2.35, -2.3, 0, C.yellow, 2); box(1.7, -2.5, 0, C.teal, 3); S.solid(2.0, -2.1, 0.75, 0.85);
      S.put(G.stackTyres(4), -3.6, 0, -0.6); S.put(G.stackTyres(2), -4.2, 0, -1.1); S.solid(-3.85, -0.8, 0.7, 0.55, 0.6); S.put(G.drum(C.orange, C.ink), 3.7, 0, -1.6); S.put(G.drum(C.cobalt), 4.25, 0, -2.2); S.solid(4.0, -1.9, 0.65, 0.6, 0.8); S.put(G.radio("#8a4b2a", 0.42, 0.32, 2), 3.7, 0.89, -1.6, -0.3, 1.4);
      S.put(G.bicycle(C.pink), -4.6, 0, -2.9, 1.2, 1, { rz: 0 }); S.put(G.jerry(C.red), 2.5, 0, -0.9); S.put(G.speaker(0.6, 1.0, C.brick), -2.35, 0, -3.5, 0.5);
      screen(S, "scrTZ", 5.2, 0.3, -0.75, 2);
      bracket(S, 3, 2.9, -1.3, -0.75); S.pennant(-2.6, 3.5, -2.2); S.sats(1.8, 2.85, -1.2, 0);
      S.light(-0.4, 2.0, -1.2, 5.5, 1.0, 0.74, 0.42); S.light(2, 2.4, -0.4, 5, 1.0, 0.6, 0.28);
    }
  };

  SK.marketStalls = { build, sign };
})();
