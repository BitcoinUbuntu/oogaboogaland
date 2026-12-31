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
    const flag = SK.marketPaint()[name.replace("scr", "back")]; k.picture({ patch: flag, w: Math.min(w, h * flag.aspect), at: [0, y, kind ? -0.417 : -0.022], rot: [0, PI, 0], glow: 0.2 }); // the country's flag on the back
    S.put(k.done(), x, 0, z, yaw); S.screen(x, z, yaw, y, w); S.solid(x, z, 1.05, 0.3, yaw); S.light(x + Math.sin(yaw) * 0.9, y, z + Math.cos(yaw) * 0.9, 3.6, 0.42, 0.55, 0.7);
  };
  const post = (k, x, z, h, c = C.wood, r = 0.07) => k.cyl({ r, top: r * 0.85, h, at: [x, h / 2, z], sides: 7, color: c });

  // Where a trader works and lays the tools down: a small table at the right hand, turned the way they turn to it.
  // Only the people made in Blender (`place` in people-cast.js) work at one; the others would have it in their way.
  const tabled = () => !!SK.cast?.CAST.njeri?.place;
  const bench = (S, top, leg, h = 0.92, cloth = null, more = null) => {
    if (!tabled()) return;
    const k = SK.kit.mesh(), A = -1.15, x = Math.sin(A) * 0.46, z = Math.cos(A) * 0.46;
    k.box({ size: [0.62, 0.04, 0.34], at: [0, h - 0.02, 0], color: top }).box({ size: [0.54, 0.03, 0.26], at: [0, h * 0.35, 0], color: leg });
    for (const a of [-0.27, 0.27]) for (const b of [-0.13, 0.13]) k.box({ size: [0.04, h - 0.04, 0.04], at: [a, h / 2 - 0.02, b], color: leg });
    if (cloth) k.box({ size: [0.30, 0.012, 0.35], at: [0, h - 0.002, 0], color: cloth });
    more?.(k, h);
    S.put(k.done(), x, 0, z, A); S.round(x, z, 0.3);
  };

  // The trader's own name on two legs beside the shop, `x` to the side and `z` back: the light box goes on its corner, and the
  // sign that this place takes sats hangs under it.
  const named = (S, id, w, x, z, y, frame) => {
    const h = w / SK.marketPaint()[id].aspect; sign(S, id, w, x, y, z, { frame, legs: y - h / 2 }); for (const s of [-1, 1]) S.round(x + s * w * 0.4, z - 0.1, 0.12);
    S.box(x + w * 0.5 + 0.3, y + h * 0.5 + 0.12, z + 0.09, 0.8, -0.16); S.sats(x, y - h / 2 - 0.12, z + 0.02, 0);
  };

  const build = {
    // Kenya. Tiers of vegetables under two great umbrellas, a green kiosk behind.
    njeri(S) {
      const k = S.k;
      // Tomatoes waiting for a rub.
      bench(S, C.plank, C.bark, 0.92, "#fff1d6", (k, h) => { for (const [x, z, y] of [[-0.02, 0.09, 0], [0.055, 0.10, 0], [0.018, 0.035, 0], [0.02, 0.075, 0.055], [-0.235, 0.10, 0]]) k.ball({ r: 0.036, squash: 0.84, at: [x, h + 0.034 + y, z], sides: 9, rings: 6, color: "#e23a28" }).cyl({ r: 0.012, h: 0.004, at: [x, h + 0.066 + y, z], sides: 5, color: "#2f7d3a" }); });
      named(S, "njeri", 3.1, -4.85, -2.3, 3.05, C.yellow);
      // The shop, the scale and what she sells are ours: world-ours.js.
      screen(S, "scrKE", 4.7, 0.5, -0.75, 0);
      S.stick(1.98, 1.55, -2.79, 0.42, 0.16);
      S.light(-0.8, 2.2, -1.9, 6.5, 1.0, 0.66, 0.3); S.light(-4.4, 2.2, 0, 5, 1.0, 0.5, 0.22); S.light(3, 2.0, 0, 5, 0.9, 0.62, 0.3);
    },

    // South Africa. A block-built spaza with bars on the hatch, a wall-sized advert, and the drum braai going.
    vusi(S) {
      // The shop is ours: world-ours.js.
      named(S, "vusi", 3.1, -6.1, -2.3, 3.0, C.yellow);
      // Drum braai: half a drum on angle iron, open, coals showing, supper on. His hands and the meat are seen from the front.
      const b = SK.kit.mesh();
      b.lathe({ points: [[0, -0.62], [0.36, -0.62], [0.36, 0.62], [0, 0.62]], sides: 12, sharp: true, arc: PI, from: PI / 2, rot: [0, 0, PI / 2], color: "#3d3345" });
      for (const q of [-1, 1]) b.box({ size: [1.27, 0.035, 0.035], at: [0, 0.005, q * 0.355], color: "#5a4a60" }).box({ size: [0.035, 0.035, 0.74], at: [q * 0.62, 0.005, 0], color: "#5a4a60" });
      b.box({ size: [1.2, 0.05, 0.66], at: [0, -0.06, 0], color: "#ff7a1f", glow: 0.9 });
      for (let i = 0; i < 9; i++) b.box({ size: [1.24, 0.02, 0.02], at: [0, 0.03, -0.32 + i * 0.08], color: C.steel, ink: i % 3 === 0 });
      // Boerewors: one long sausage wound into a flat coil, its end left out.
      for (let i = 0; i < 3; i++) { const p = []; for (let j = 0; j <= 34; j++) { const a = j / 34 * TAU * 2.6 + i * 2, r = 0.022 + 0.108 * j / 34; p.push([-0.34 + i * 0.32 + Math.cos(a) * r, 0.055, 0.13 + Math.sin(a) * r]); } b.tube({ path: p, r: 0.0185, sides: 6, color: i % 2 ? "#a8432a" : "#8f3522" }); }
      // The near row is his to turn (js/people.js does it); the far one stays put.
      const chop = (m, at, a, c) => { // meat with its rim of fat, and the bone along one side
        const O = [[-0.085, -0.03], [-0.045, -0.062], [0.03, -0.066], [0.085, -0.035], [0.092, 0.02], [0.05, 0.05], [0.0, 0.034], [-0.05, 0.05], [-0.09, 0.025]], q = k => O.map(([x, y]) => [x * k, y * k]);
        const y = Math.cos(a), z = Math.sin(a); m.plate({ outline: q(1), depth: 0.034, at, rot: [PI / 2, 0, a], color: "#e6b98a" }).plate({ outline: q(0.84), depth: 0.046, at, rot: [PI / 2, 0, a], color: c });
        m.tube({ path: [[at[0] + 0.02 * y - 0.03 * z, at[1], at[2] + 0.02 * z + 0.03 * y], [at[0] - 0.115 * y - 0.045 * z, at[1], at[2] - 0.115 * z + 0.045 * y]], r: 0.0125, sides: 5, color: "#fff1d6" }); return m; };
      for (let i = 0; i < 5; i++) { const at = [-0.45 + i * 0.22, 0.072, -0.2], c = i % 2 ? "#7a3322" : "#a14a2c", a = [0.3, -0.35, 0.15, 2.9, -0.2][i]; if (i < 3) S.meat(chop(SK.kit.mesh(), [0, 0, 0], a, c).done(), 2.75, 0.9, -0.75, -0.45, at); else chop(b, at, a, c); }
      // A board at the tongs' end.
      b.box({ size: [0.42, 0.05, 0.7], at: [-0.82, 0, -0.1], color: C.plank }).tube({ path: [[-0.62, -0.2, 0.15], [-0.98, -0.02, 0.15]], r: 0.014, sides: 4, color: C.ink }).tube({ path: [[-0.62, -0.2, -0.15], [-0.98, -0.02, -0.15]], r: 0.014, sides: 4, color: C.ink });
      for (const x of [-0.5, 0.5]) for (const z of [-0.26, 0.26]) b.box({ size: [0.05, 0.86, 0.05], at: [x, -0.46, z], color: C.ink });
      b.box({ size: [0.8, 0.05, 0.5], at: [1.1, 0.0, 0], color: C.plank }).box({ size: [0.36, 0.05, 0.26], at: [1.15, 0.05, 0], color: C.cream }).tube({ path: [[0.85, 0.05, 0.2], [1.35, 0.05, 0.28]], r: 0.015, sides: 4, color: C.steel });
      S.put(b.done(), 2.75, 0.9, -0.75, -0.45); S.solid(2.86, -0.8, 1.18, 0.5, -0.45); S.smoke(3.15, 1.15, -0.6, 0.55); S.light(2.7, 1.4, -0.5, 4.5, 1.0, 0.42, 0.14, true);
      screen(S, "scrZA", 4.75, 0.55, -0.8, 2);
      S.stick(-3.1, 1.2, -2.93, 0.42, -0.14);
      S.light(-1.6, 2.4, -1.4, 6.5, 0.95, 0.72, 0.42); S.light(1.7, 1.9, -3.3, 4.5, 1.0, 0.5, 0.2, true); S.light(-3.4, 2.1, 1.0, 4.5, 0.6, 0.6, 0.85);
    },

    // Ghana. A raffia roof you can see across the market, black pots on the fire, benches that have seated three generations.
    adjoa(S) {
      const k = S.k;
      // The pot she is minding, on a clay coal stove at her right hand.
      if (tabled()) { const c = SK.kit.mesh(), x = Math.sin(-1.15) * 0.43, z = Math.cos(-1.15) * 0.43;
        c.lathe({ points: [[0, 0], [0.17, 0], [0.13, 0.12], [0.12, 0.34], [0.19, 0.50], [0.19, 0.55], [0.16, 0.55], [0.13, 0.48], [0, 0.48]], sides: 12, color: "#b5603a" }).cyl({ r: 0.145, h: 0.03, at: [0, 0.505, 0], sides: 10, color: "#ff7a1f", glow: 0.9 });
        for (let i = 0; i < 3; i++) c.box({ size: [0.05, 0.07, 0.05], at: [Math.cos(i * 2.1) * 0.15, 0.565, Math.sin(i * 2.1) * 0.15], color: "#8a4527" });
        S.put(c.done(), x, 0, z, 0.4); S.put(G.pot(0.18, "#33262f"), x, 0.59, z); S.round(x, z, 0.28); S.smoke(x, 0.95, z, 0.35); S.light(x, 0.7, z + 0.3, 2.2, 1.0, 0.42, 0.14, true); }
      // The chop bar itself is ours: her name covers the plain one.
      sign(S, "adjoa", 3.3, 0, 2.47, -0.78, { frame: "#14703f" });
      // Three fires on three stones each.
      for (const [x, z, r] of [[-3.5, 0.45, 0.5], [-4.75, -0.75, 0.62], [-2.5, 0.0, 0.38]]) {
        for (let i = 0; i < 3; i++) { const a = TAU * i / 3 + 0.5; k.add(G.clump(0.17, 0.8, "#8b7f8c", "#5d5365", 3, 7), { at: [x + Math.cos(a) * r * 0.75, 0.12, z + Math.sin(a) * r * 0.75] }); }
        for (let i = 0; i < 4; i++) { const a = i * 1.6; k.tube({ path: [[x + Math.cos(a) * r * 1.5, 0.05, z + Math.sin(a) * r * 1.5], [x, 0.14, z]], r: 0.045, sides: 5, color: i % 2 ? "#5a3324" : "#7a4a35" }); }
        for (let i = 0; i < 6; i++) { const a = i * 1.05; k.lathe({ points: [[0.07, 0], [0.09, 0.09], [0, 0.32]], at: [x + Math.cos(a) * r * 0.5, 0.05, z + Math.sin(a) * r * 0.5], sides: 5, color: i % 2 ? "#ffb52e" : "#ff6a2a", glow: 1, ink: false }); }
        S.put(G.pot(r, "#33262f", x < -3.7 ? "#4a3b47" : null), x, 0.24, z); S.round(x, z, r + 0.2); S.smoke(x, 0.5 + r * 1.3, z, r * 1.5); S.light(x, 0.7, z + 0.5, 4.2, 1.0, 0.40, 0.12, true);
      }
      k.tube({ path: [[-3.5, 0.75, 0.45], [-3.25, 1.55, 0.6]], r: 0.022, sides: 5, color: C.plank });
      // Fufu mortar and its two pestles.
      k.lathe({ points: [[0.24, 0], [0.2, 0.2], [0.34, 0.5], [0.36, 0.62], [0.29, 0.62], [0.2, 0.4], [0, 0.36]], at: [2.35, 0, 0.1], sides: 12, color: "#8a4b2a" }).ball({ r: 0.2, squash: 0.6, at: [2.35, 0.5, 0.1], sides: 9, rings: 4, color: "#f7ecd4" });
      k.tube({ path: [[2.38, 0.55, 0.1], [2.75, 2.35, -0.2]], r: [0.06, 0.04], sides: 6, color: C.plank }).tube({ path: [[2.3, 0.6, 0.05], [1.95, 0.0, 0.62]], r: 0.001, sides: 3, color: C.plank }).tube({ path: [[2.95, 0, 0.05], [2.95, 1.95, -0.95]], r: [0.065, 0.04], sides: 6, color: C.wood }); S.round(2.45, 0.1, 0.5);
      // The table at the side is ours; these sit at it.
      S.seat(4.22, -0.21, 2.64, 0.45); S.seat(4.91, 0.16, 2.64, 0.45); S.seat(5.59, -1.29, -0.5, 0.45); 
      sign(S, "menu", 0.8, 3.75, 1.2, -1.35, { yaw: -0.3, frame: C.wood, legs: 0.8 });
      // Her tally slate: everything twice.
      k.box({ size: [0.07, 1.4, 0.05], at: [-2.75, 0.7, -1.06], color: C.bark }).box({ size: [0.5, 0.66, 0.05], at: [-2.75, 1.7, -1.03], color: C.bark }).box({ size: [0.42, 0.57, 0.03], at: [-2.75, 1.7, -1.0], color: "#2b2030" }); for (let r = 0; r < 4; r++) for (let i = 0; i < 5; i++) k.box({ size: [0.014, 0.08, 0.01], at: [-2.9 + (i % 5) * 0.05 + (r % 2) * 0.03, 1.88 - r * 0.12, -0.98], rot: [0, 0, i === 4 ? 1.1 : 0], color: C.cream, ink: false }).box({ size: [0.014, 0.08, 0.01], at: [-2.7 + (i % 4) * 0.045, 1.88 - r * 0.12, -0.98], color: C.yellow, ink: false });
      screen(S, "scrGH", -5.4, 0.9, 0.7, 1);
      S.box(-2.0, 3.12, -1.34, 0.8, -0.2); S.stick(1.72, 2.5, -1.34, 0.5, -0.12); S.sats(0, 2.12, -1.4, 0);
      S.light(0, 2.3, -1.6, 6.5, 1.0, 0.62, 0.26); S.light(4.9, 1.9, -0.4, 4.5, 1.0, 0.6, 0.3);
    },

    // Nigeria. Two storeys of front, twin poles, a mirror ringed with bulbs, and nine haircuts to argue about.
    sunday(S) {
      const z0 = -2.1;
      bench(S, C.cream, C.violet, 0.92, C.teal);
      // The barbershop, its chair and its mirror are ours; his name stands on the roof.
      sign(S, "sunday", 4.2, 0, 4.62, z0 + 0.1, { frame: C.pink, legs: 0.7 });
      S.put(G.barberPole(2.7), -2.95, 0, -1.55); S.put(G.barberPole(2.7), 2.95, 0, -1.55); S.round(-2.95, -1.55, 0.28); S.round(2.95, -1.55, 0.28);
      // Style board on an easel, angled at the customer.
      const e = SK.kit.mesh(), P = SK.marketPaint(); e.box({ size: [1.9, 1.98, 0.07], at: [0, 1.4, 0], color: C.red }).picture({ patch: P.heads, w: 1.8, at: [0, 1.4, 0.045] }); for (const s of [-1, 1]) e.box({ size: [0.08, 2.5, 0.08], at: [s * 0.7, 1.2, -0.08], color: C.bark }); e.tube({ path: [[0, 2.2, -0.1], [0, 0, -0.8]], r: 0.04, sides: 5, color: C.bark });
      S.put(e.done(), -4.15, 0, -0.5, 0.45); S.solid(-4.15, -0.6, 1, 0.35, 0.45);
      S.put(G.bench(1.9, C.yellow, C.violet), 3.9, 0, -0.9, -0.6); S.solid(3.9, -0.9, 1, 0.25, -0.6); S.seat(3.6, -1.1, -0.6, 0.46); S.seat(4.25, -0.65, -0.6, 0.46);
      S.put(G.can(C.pink, C.leaf, 1, 3), 2.35, 0, -1.6);
      sign(S, "cuts", 0.62, 3.55, 1.05, -1.75, { frame: C.pink, yaw: -0.25, legs: 0.71 });
      screen(S, "scrNG", 5.9, 0.7, -0.75, 2);
      S.box(2.1, 5.0, z0 + 0.18, 0.85, -0.18); S.stick(1.86, 0.52, z0 + 0.06, 0.46, 0.14); S.sats(-1.5, 2.76, z0 + 0.2, 0);
      S.light(0.2, 2.5, -3.4, 5, 1.0, 0.72, 0.45); S.light(0, 3.0, -0.9, 6, 1.0, 0.62, 0.42); S.light(-4, 2.4, 0.5, 4, 1.0, 0.7, 0.4);
    },

    // Mozambique. Walls, roof and flags of printed cloth; the treadle machine by the light.
    graca(S) {
      const k = S.k, n = S.i, H = 3.5;
      // Folded lengths of cloth, with room on top for the piece in her hand, and a saucer of chalk.
      bench(S, "#9a5230", C.ink, 0.92, null, (k, h) => { ["#17a398", "#ffc233", "#7b2f6b", "#f1ebe2", "#e2612b"].forEach((c, i) => k.box({ size: [0.17 - i % 2 * 0.008, 0.028, 0.13 - i % 2 * 0.004], at: [0.145 + i % 3 * 0.003, h + 0.014 + i * 0.028, 0.075], color: c })); k.cyl({ r: 0.045, top: 0.055, h: 0.016, at: [-0.235, h + 0.008, 0.10], sides: 10, color: C.cream }).box({ size: [0.03, 0.007, 0.026], at: [-0.24, h + 0.019, 0.095], rot: [0, 0.5, 0], color: "#ffd0e0" }); });
      for (const [x, z] of [[-3, -0.9], [3, -0.9], [-3, -4.2], [0, -4.2], [3, -4.2]]) { post(k, x, z, H, "#7a3b52", 0.085); S.round(x, z, 0.14); }
      for (const z of [-0.9, -4.2]) k.box({ size: [6.3, 0.11, 0.11], at: [0, H, z], color: "#7a3b52" }); for (const x of [-3, 0, 3]) k.box({ size: [0.09, 0.09, 3.3], at: [x, H + 0.08, -2.55], color: C.bark });
      const back = ["suns", "leaves", "discs", "blocks", "fans"]; back.forEach((n, i) => S.put(G.drape(n, 1.2, 3.0, 3, 0.25), -2.42 + i * 1.21, H - 0.1, -4.1, 0, 1, { glow: 0.3 }));
      ["lattice", "chevron"].forEach((n, i) => S.put(G.drape(n, 1.5, 2.9, 2, 0.25), -2.95, H - 0.1, -3.3 + i * 1.6, PI / 2, 1, { glow: 0.25 })); ["discs", "suns"].forEach((n, i) => S.put(G.drape(n, 1.5, 2.9, 2, 0.25), 2.95, H - 0.1, -3.3 + i * 1.6, -PI / 2, 1, { glow: 0.25 }));
      // Roof of long cloths, sagging between the beams.
      for (let i = 0; i < 5; i++) { const n = ["blocks", "suns", "lattice", "leaves", "chevron"][i]; S.put(G.sheet({ nu: 4, nv: 12, patch: SK.marketPaint()[n], tile: [1, 3], flip: true, sway: (u, v) => 0.4 * Math.sin(v * PI), ink: i * 9 + 1, f: (u, v) => [(u - 0.5) * 1.22, H + 0.2 - 0.38 * Math.sin(((v * 2) % 1) * PI) * 0.7 - v * 0.05, -4.3 + v * 4.1] }), -2.44 + i * 1.22, 0, 0); }
      sign(S, "graca", 5.0, 0, 4.3, -0.75, { frame: C.teal, legs: 0.5 });
      for (const s of [-1, 1]) { post(k, s * 3.6, -0.6, 6.2, C.cream, 0.05); S.put(G.sheet({ nu: 4, nv: 12, patch: SK.marketPaint()[s < 0 ? "suns" : "lattice"], tile: [1, 4], sway: (u, v) => 0.7 * u, f: (u, v) => [u * 0.85, 2.7 + v * 3.3, Math.sin(v * 7) * 0.05 * u] }), s * 3.6 + 0.03, 0, -0.6, s < 0 ? 0 : 0.25); S.round(s * 3.6, -0.6, 0.12); }
      // Counter of folded stock, bolts behind it. The machine, the dress and the cloth to buy are ours.
      n.box({ size: [2.4, 0.9, 0.62], at: [0.9, 0.45, -2.55], color: C.teal }).box({ size: [2.55, 0.08, 0.76], at: [0.9, 0.93, -2.55], color: C.plank }); S.solid(0.9, -2.55, 1.3, 0.4);
      n.box({ size: [2.4, 0.05, 0.4], at: [0.9, 1.75, -3.8], color: C.plank }).box({ size: [2.4, 0.05, 0.4], at: [0.9, 1.25, -3.8], color: C.plank }); ["leaves", "suns", "fans", "blocks", "lattice", "discs"].forEach((n, i) => S.put(G.bolt(n, 1.05, 0.11), 0.35 + (i % 2) * 1.1, i < 2 ? 1.28 : i < 4 ? 1.78 : 1.98, -3.75, 0, 1, { glow: 0.3 }));
      screen(S, "scrMZ", -4.9, 0.2, 0.65, 0);
      S.box(2.72, 4.95, -0.67, 0.9, 0.18); S.stick(0.1, 0.48, -2.22, 0.56, 0.14); S.sats(-1.9, 2.98, -0.8, 0);
      S.light(0, 2.7, -2, 6.5, 1.0, 0.6, 0.36); S.light(-2, 2.0, -0.6, 4.2, 1.0, 0.74, 0.4); S.light(4.2, 2.2, 0, 4.5, 0.95, 0.4, 0.6);
    },

    // Zambia. Forty radios, a roof bristling with aerials, and a turbine wheel nobody is allowed to sell.
    mulenga(S) {
      const k = S.k;
      bench(S, C.yellow, C.bark, 0.92, "#2f6f86");
      // The shop, its shelves and the wheel from the hydro station are ours: world-ours.js.
      named(S, "mulenga", 3.4, -5.1, -2.2, 3.05, C.orange);
      screen(S, "scrZM", 5.6, 0.5, -0.7, 1);
      S.stick(0.95, 0.62, -3.23, 0.4, -0.14);
      S.light(0, 2.5, -1.2, 5.5, 1.0, 0.72, 0.4); S.light(0, 2.3, -4.0, 5.5, 0.6, 0.78, 0.8); S.light(-3.6, 2.3, 0.2, 4.5, 1.0, 0.6, 0.28);
    },

    // Burundi. A tiled veranda up its own steps: the roasting drum, the raised beds, and the box nobody opens alone.
    speciose(S) {
      const k = S.k;
      // The basket she sorts coffee on, and a cup for the bad ones.
      bench(S, C.plank, C.bark, 1.0, null, (k, h) => {
        k.lathe({ points: [[0, 0], [0.13, 0], [0.165, 0.030], [0.172, 0.030], [0.172, 0.036], [0.158, 0.036], [0.128, 0.012], [0, 0.012]], at: [0.03, h, -0.005], sides: 20, color: "#d9a95c" });
        for (let i = 0; i < 46; i++) { const a = i * 2.39996, r = 0.118 * Math.sqrt((i + 0.5) / 46); k.ball({ r: 0.0085, squash: 0.7, at: [0.03 + Math.cos(a) * r, h + 0.017 + (i < 14 ? 0.006 : 0), -0.005 + Math.sin(a) * r], rot: [0, a * 1.7, 0], sides: 5, rings: 3, color: ["#8fae6e", "#a3b878", "#7f9c62"][i % 3] }); }
        k.lathe({ points: [[0, 0], [0.030, 0], [0.044, 0.050], [0.038, 0.050], [0.026, 0.008], [0, 0.008]], at: [-0.215, h, -0.06], sides: 12, color: C.teal }).cyl({ r: 0.030, h: 0.004, at: [-0.215, h + 0.022, -0.06], sides: 8, color: "#5a3a24" });
      });
      // The co-operative, the box with three locks, the cups, the sacks and the roasting drum are ours: world-ours.js.
      named(S, "speciose", 3.1, 5.2, -2.3, 3.45, C.teal);
      S.smoke(-3.7, 1.05, -1.1, 0.6); S.light(-3.7, 0.5, -0.5, 4, 1.0, 0.42, 0.14, true);
      // The drum: carved trunk, hide laced to pegs, painted once and never retouched.
      k.lathe({ points: [[0.24, 0], [0.2, 0.18], [0.36, 0.55], [0.4, 0.95], [0.38, 1.02], [0, 1.03]], at: [-5.1, 0, -0.7], sides: 14, color: "#8a4b2a" }).lathe({ points: [[0.405, 0.8], [0.4, 1.0], [0.37, 1.035], [0, 1.04]], at: [-5.1, 0, -0.7], sides: 14, color: "#f0dcb4" }).lathe({ points: [[0.31, 0.42], [0.375, 0.6]], at: [-5.1, 0, -0.7], sides: 14, color: C.red }); for (let i = 0; i < 10; i++) { const a = TAU * i / 10; k.tube({ path: [[-5.1 + Math.cos(a) * 0.36, 0.76, -0.7 + Math.sin(a) * 0.36], [-5.1 + Math.cos(a) * 0.48, 0.8, -0.7 + Math.sin(a) * 0.48]], r: 0.025, sides: 4, color: C.bark }); } for (const s of [-1, 1]) k.tube({ path: [[-5.1 + s * 0.05, 1.07, -0.85], [-4.95 + s * 0.12, 1.08, -0.4]], r: 0.02, sides: 4, color: C.plank }); S.round(-5.1, -0.7, 0.5);
      screen(S, "scrBI", 5.35, 0.1, -0.65, 0);
      S.stick(-0.75, 1.5, -2.9, 0.42, -0.12);
      S.light(0, 2.5, -1.5, 6.5, 1.0, 0.64, 0.34); S.light(-2.1, 2.3, -3.4, 4.2, 1.0, 0.6, 0.3); S.light(2.1, 2.3, -3.4, 4.2, 1.0, 0.6, 0.3);
    },

    // Tanzania. Ziada's lean-to: if it ever turned, buzzed or folded, some of it is here.
    ziada(S) {
            bench(S, "#b06a3a", C.bark, 0.92, "#17805a");
      // The workshop and the bench you wake on are ours: world-ours.js.
      named(S, "ziada", 2.9, -6.0, -1.6, 3.0, C.ink);
      screen(S, "scrTZ", 5.2, 0.3, -0.75, 2);
      S.light(-2.0, 2.2, -1.9, 5.5, 1.0, 0.74, 0.42); S.light(-0.2, 2.3, -4.0, 4.5, 1.0, 0.74, 0.42); S.light(2, 2.4, -0.4, 5, 1.0, 0.6, 0.28);
    }
  };

  SK.marketStalls = { build, sign };
})();
