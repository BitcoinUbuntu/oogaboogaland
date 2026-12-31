// The named cast: who they are to look at, what their hands do all day, and the rig that lets them stand, work, look and
// talk. Arms are solved from the hand: a pose says where the hands go and how they turn, and the elbows follow.
(() => {
  "use strict";
  const SK = window.SK, { node, add, hex, clamp, lerp, smooth, damp, turn, random, mat4, updateWorld } = SK.math, C = SK.clay, T = SK.tailor, Fa = SK.faces;
  const { clay, curve, steps, loft, mix, shade, brush, blob, INK, SKIN, HEADSKIN, HAIR } = C;
  const { WAIST, UPPER, FORE, SHX, SHY, HEADY, CREAM, GOLD, STEEL, BLACK } = T;
  const PI = Math.PI;

  // An open front: waistcoat, cardigan, jacket. `gap` is the angle from the middle to the edge at each height.
  const openFront = (c, B, o) => {
    const gap = curve(o.gap), at = (u, y, out) => { const g = gap(y); return B(lerp(g, PI * 2 - g, u), y, out, (o.off || 0.012) + (o.flare || 0) * Math.max(0, -y)); };
    c.surf({ at, us: steps(0, 1, 26), vs: T.rows(o.y0, o.y1), color: o.color, id: o.id || 120, both: true });
    if (o.trim) for (const u of [0, 1]) c.stroke({ at, pts: T.rows(o.y0, o.y1).map(y => [u, y]), w: o.trimW || 0.012, w0: 1, w1: 1, color: o.trim, id: 122, steps: 2, lift: 0.004 });
    if (o.hem) c.stroke({ at, pts: steps(0, 1, 16).map(u => [u, o.y0 + 0.008]), w: 0.016, w0: 1, w1: 1, color: o.hem, id: 123, steps: 1, lift: 0.004 });
    return at;
  };
  const hoops = (r, color, tube = 0.0022) => g => 0;
  const lobe = (r, color, tube = 0.0024) => (g, m) => { g.ring({ r, tube, sides: 16, around: 5, at: [m * 0.006, -0.030 - r, 0.004], rot: [0, 0.35, 0], color, id: 131 }); };
  const stud = color => (g, m) => { g.ball({ r: 0.0055, at: [m * 0.008, -0.027, 0.006], sides: 8, rings: 5, color, id: 131 }); };
  const beads = (c, B, o) => { for (let i = 0; i < o.n; i++) { const k = i / o.n * PI * 2, y = lerp(o.back || 0.42, o.front, Math.pow((Math.cos(k) + 1) / 2, 1.4)), p = B(k, y, [0, 0, 0], 0.006); c.ball({ r: o.r, at: p, sides: 7, rings: 5, color: o.colors[i % o.colors.length], id: 133 + i % 3 }); } };
  const watch = (y, color, face) => (g, L) => { g.surf({ at: (a, v, out) => L(a, v, out, 0.004), us: steps(-PI, PI, 12), vs: [y, y + 0.018], color, id: 141 }); g.cyl({ r: 0.017, h: 0.010, sides: 12, at: [0, y + 0.009, -0.031], rot: [PI / 2, 0, 0], color: face || GOLD, id: 142 }); };
  const bangles = (list) => (g, L) => list.forEach((k, i) => g.surf({ at: (a, v, out) => L(a, v, out, 0.006), us: steps(-PI, PI, 12), vs: [-0.225 + i * 0.013, -0.215 + i * 0.013], color: k, id: 141 + i % 2 }));
  const grey = "#a7a0a8";

  // ================= Who they are =================
  // Adjoa's hand at four points round her pot.
  // Vusi's hand over each piece of meat, worked out by tools/poses/reach.js.
  const GRILL = [[0.308, -0.198, 0.182, -0.138, -0.252, 0.958, -0.611, -0.778, 0.148, 0.737], [0.157, -0.217, 0.204, -0.268, -0.318, 0.909, -0.948, -0.271, 0.165, 0.873], [0.022, -0.214, 0.272, -0.614, -0.208, 0.761, -0.711, -0.688, 0.145, 0.774]];
  // The upper side of a held thing, turned `a` round its length: how the wrist is kept straight (fitted, see wrists in tools/poses).
  const turned = (z, a) => { const Z = unit3(z), k = Math.abs(Z[1]) < 0.8 ? 1 : 2, Y = unit3(Z.map((v, i) => (i === k ? 1 : 0) - v * Z[k])), X = [Y[1] * Z[2] - Y[2] * Z[1], Y[2] * Z[0] - Y[0] * Z[2], Y[0] * Z[1] - Y[1] * Z[0]]; return Y.map((v, i) => v * Math.cos(a) + X[i] * Math.sin(a)); };
  const square = (v, n) => { const d = v[0] * n[0] + v[1] * n[1] + v[2] * n[2]; return unit3(v.map((x, i) => x - n[i] * d)); };
  const CAST = {
    // Made whole in Blender (js/figure-ziada.js), like Vusi below.
    ziada: {
      tall: 1.66, stall: "ziada", face: { skin: "#7a4a30" }, body: { ch: 0.98 },
      borrowed: { size: 1 },
      stops: [[1.9, 0.9], [0.2, 2.4]],
      holds: { R: "driver", L: "radio" }, tools: { R: "driver", L: "radio" },
      place: [0, 0, -1.15], rests: { R: [-0.12, 0.940, 0.46, 0, 0.3, 0], L: [0.115, 0.943, 0.43, 0, 0.25, 0] },
      // Each tool's own frame, where it was modelled: its middle, z along it, y up when it lies down.
      lie: {
        R: [0.7179, -0.6961, 0.0133, 0, 0.5009, 0.53, 0.6842, 0, -0.4833, -0.4846, 0.7291, 0, -0.4769, 0.8378, 0.1941, 1],
        L: [-0.3553, 0.1577, 0.9214, 0, -0.7772, -0.5976, -0.1975, 0, 0.5194, -0.7862, 0.3349, 0, 0.4631, 0.8292, 0.153, 1]
      },
      // The radio is set down on its edge and tips over flat.
      put(r) { r.set(1, 0.165, -0.309, 0.342, 0.372, 0.095, 0.924, -0.834, 0.437, 0.337, "radio", 1.07); r.set(-1, 0.180, -0.255, 0.373, 0.014, -0.302, 0.953, -0.440, -0.843, -0.310, "driver", 0.44); },
      ways: { put: [[0.10, 0.10, -0.28], [0.10, 0.10, -0.28]], chin: [[0.30, -0.02, 0.12], [0.23, -0.17, 0.23]], crossed: [[0.14, 0.01, 0.13], [0.27, 0.30, 0.08]] },
      poses: {
        hang(r) { r.set(1, 0.281, -0.460, 0.070, 0.02, -0.97, 0.25, -0.94, -0.10, -0.32, "ease", 0.65); r.set(-1, 0.331, -0.462, 0.055, 0, -0.98, 0.21, -0.96, -0.06, -0.29, "ease", 0.70); },
        crossed(r) { r.set(1, -0.066, -0.232, 0.267, -0.934, 0.184, -0.192, -0.063, -0.345, -0.905, "fold", 7.8); r.set(-1, -0.020, -0.155, 0.349, -1.039, 0.218, -0.324, 0.259, -0.317, -0.848, "fold", 4.82); },
        chin(r) { r.set(1, 0.031, 0.036, 0.220, -0.156, 0.891, -0.097, -0.335, -0.312, -0.898, "chin", 0.99); r.set(-1, -0.140, -0.181, 0.221, -1.434, -0.123, -0.008, -0.184, 0.857, -0.459, "rest", 2.47); },
        wave(r, t) { r.set(-1, 0.42, 0.122, 0.204, 0.08 + Math.sin(t * 9) * 0.34, 1, 0.05, 0.05, -0.06, 1, "wave", 0.15); r.set(1, 0.281, -0.460, 0.070, 0.02, -0.97, 0.25, -0.94, -0.10, -0.32, "ease", 0.65); }
      },
      work(r, t) {
        // Six seconds of turning, the hand going round the screwdriver and its tip staying where it is; then out, a look, and back in.
        const k = t % 9, out = smooth(6.0, 6.5, k) * (1 - smooth(8.2, 8.8, k)), th = Math.sin(t * 5) * 0.28 * (1 - smooth(5.4, 5.9, k)) * smooth(0, 0.4, k), c = Math.cos(th), q = Math.sin(th), A = [-0.6894, -0.219, 0.6905];
        const go = (x, y, z) => { const d = (x * A[0] + y * A[1] + z * A[2]) * (1 - c); return [x * c + (A[1] * z - A[2] * y) * q + A[0] * d, y * c + (A[2] * x - A[0] * z) * q + A[1] * d, z * c + (A[0] * y - A[1] * x) * q + A[2] * d]; };
        const w = go(0.0260, 0.0289, 0.0352), f = go(-0.525, -0.561, 0.640), p = go(-0.555, -0.345, -0.758);
        r.set(1, 0.125, -0.204, 0.317, -0.685, 0.291, 0.668, -0.014, 0.911, -0.411, "radio", 1.15);
        r.set(-1, 0.159 + w[0] - 0.0260 - A[0] * 0.045 * out, 0.007 + w[1] - 0.0289 - A[1] * 0.045 * out, 0.238 + w[2] - 0.0352 - A[2] * 0.045 * out, ...f, ...p, "driver", 2.8);
        r.gaze(0.03, 0.46);
      }
    },
    // Made whole in Blender too: twelve years old, a football shirt, a bag of letters. `low` is where a hand goes that has nothing
    // to do: the left one holds the strap, for the bag hangs where that arm would.
    chiso: {
      tall: 1.465, face: { skin: "#8a5534" }, body: { ch: 0.86 },
      borrowed: { size: 1 },
      low: { L: [0.158, -0.248, 0.177, -0.583, 0.714, 0.251, 0.137, -0.498, -1.288, "strap", 0.853] }, // fitted with tools/poses/snug.js
      poses: {
        hang(r) { r.idle(1); r.idle(-1); }, hips(r) { r.idle(1); r.idle(-1); }, hip(r) { r.idle(1); r.idle(-1); }
      },
      // On the last evening: how far the hips come down, where the feet stand, and a hand on each knee.
      onGround: { down: 0.68, knees: 2.5, feet: [[0.13, 0.42], [0.15, 0.36]], hands: [[[0.150, 0.360, 0.230], [-0.15, -0.35, 0.92], [-0.10, -0.92, -0.35], "lap", 1.4], [[-0.150, 0.370, 0.200], [0.15, -0.35, 0.92], [0.10, -0.92, -0.35], "lap", 1.4]] },
      trot: { speed: 1.42, long: 0.25, rate: 9.4 }, // quick light steps: metres a second, half a stride, and how fast the legs go round
      work(r) { r.pose("hang"); }
    },
    // Made whole in Blender too. He sits: `sit` is how far his hips come down and where his feet stand. Alone he plays bao
    // (js/people-bao.js), turned to the board on his right; for PoWBoT he turns round on his stool, hands on his knees.
    kito: {
      tall: 1.70, seated: 0.45, stall: "kito", face: { skin: "#5a3724" }, body: { ch: 0.95 }, lean: 0.17,
      borrowed: { size: 1 },
      sit: { down: 0.335, feet: [[0.150, 0.385], [0.158, 0.350]] },
      place: [0, 0, -Math.PI / 2], near: 4.6, slow: 1.9,
      eyes: 0.14, // the lids of an old man, always a little down
      ways: { chin: [[0.10, -0.06, 0.14], [0.07, 0.13, 0.10]], heart: [[0.08, 0, 0.12], [0.07, 0.13, 0.10]], count: [[0.05, 0, 0.08], [0.08, 0.13, 0.10]], hold: [[0.08, 0.13, 0.10], [0.08, 0.13, 0.10]], crossed: [[0.14, 0.01, 0.16], [0.27, 0.30, 0.10]] },
      poses: {
        hang(r) { r.plant(1, SK.bao.KNEE[0]); r.plant(-1, SK.bao.KNEE[1]); },
        hip(r) { r.pose("hang"); }, hips(r) { r.pose("hang"); },
        crossed(r) { r.set(1, -0.054, -0.207, 0.275, -0.957, 0.174, -0.16, 0.015, -0.258, -0.962, "fold", 7); r.set(-1, -0.041, -0.128, 0.369, -0.983, 0.19, -0.281, 0.106, -0.251, -0.952, "fold", 5.98); },
        open(r, t) { const b = Math.sin(t * 4.2) * 0.018; r.set(1, 0.265, -0.165 + b, 0.330, 0.32, 0.26, 0.9, -0.15, 0.97, -0.22, "open", 0.6); r.plant(-1, SK.bao.KNEE[1]); },
        both(r, t) { const b = Math.sin(t * 4.0) * 0.016; for (const m of [1, -1]) r.set(m, 0.260, -0.175 + b * m, 0.330, 0.35, 0.20, 0.9, -0.2, 0.95, -0.2, "open", 0.7); },
        // Fingers in his beard.
        chin(r, t) { r.plant(-1, SK.bao.KNEE[1]); r.set(1, 0.050, 0.022 + Math.sin(t * 1.6) * 0.008, 0.270, -0.30, 0.86, -0.12, -0.62, -0.25, -0.70, "chin", 0.5); },
        wave(r, t) { r.set(-1, 0.42, 0.122, 0.230, 0.08 + Math.sin(t * 7) * 0.30, 1, 0.05, 0.05, -0.06, 1, "wave", 0.15); r.plant(1, SK.bao.KNEE[0]); }
      },
      put(r, t) { r.pose("hang", t); r.at = "put"; SK.bao.one.stop(r, t); },
      work(r, t) { SK.bao.one.play(r, t); }
    },
    // Made whole in Blender, like the other traders. She rubs a tomato till it shines, holds it up and looks it over.
    njeri: {
      tall: 1.67, stall: "njeri", face: { skin: "#94593a" }, body: { ch: 0.94 },
      borrowed: { size: 1 },
      trot: { long: 0.15 }, // a skirt makes for shorter steps
      holds: { R: "tomato", L: "rag" }, tools: { R: "tomato", L: "rag" },
      place: [0, 0, -1.15], stoop: 0.35, rests: { R: [-0.113, 0.955, 0.403, 0, 2.348, 0], L: [0.133, 0.946, 0.423, 0, 0.666, 0] },
      over: { R: [0, 0.028, 0, -0.007, 0.032, 0.778], L: [0, 0.037, 0, 0.313, -0.25, 0.376] }, // how the hand comes down there
      lie: {
        R: [-0.2397, -0.3227, -0.9157, 0, 0.9053, -0.4149, -0.0908, 0, -0.3507, -0.8507, 0.3916, 0, -0.4648, 0.8418, 0.1392, 1],
        L: [0.0139, 0.2946, 0.9555, 0, -0.8495, -0.5006, 0.1667, 0, 0.5275, -0.814, 0.2433, 0, 0.4699, 0.8445, 0.1399, 1]
      },
      ways: { work: [[0.04, 0.08, -0.04], [0.04, 0.08, -0.04]], put: [[0.14, 0.17, -0.22], [0.10, 0.15, -0.28]], chin: [[0.24, -0.12, 0.10], [0.23, -0.17, 0.32]], crossed: [[0.14, 0.01, 0.13], [0.27, 0.30, 0.08]] },
      poses: {
        hang(r) { r.idle(1); r.idle(-1); },
        crossed(r) { r.set(1, -0.065, -0.234, 0.267, -0.942, 0.176, -0.238, -0.069, -0.344, -0.908, "fold", 7.83); r.set(-1, -0.02, -0.155, 0.35, -1.043, 0.26, -0.336, 0.253, -0.303, -0.749, "fold", 4.87); },
        chin(r) { r.set(1, 0.033, 0.037, 0.223, -0.156, 0.874, -0.081, -0.333, -0.285, -0.901, "chin", 0.99); r.set(-1, -0.138, -0.183, 0.22, -1.434, -0.126, -0.01, -0.189, 0.833, -0.476, "rest", 2.48); }
      },
      work(r, t) {
        // Rubbed for four seconds, then up into the light and turned, while the cloth waits below.
        const k = t % 7.5, up = smooth(4.0, 4.7, k) * (1 - smooth(6.7, 7.4, k)), a = t * 7, c = Math.cos(a) * 0.012 * (1 - up), q = Math.sin(a) * 0.012 * (1 - up), roll = Math.sin(t * 1.6) * 0.5 * up;
        const T = [lerp(-0.037, -0.107, up), lerp(1.136, 1.296, up), 0.316], Z = [0.6, 0.401, 0.461], n = unit3([0.829, 0.937, 0.221]), under = n.map(v => -v);
        r.wield(-1, T, Z, turned(Z, roll + 1.602), "tomato", 0.519);
        const off = 0.0662 + 0.10 * up; r.wield(1, [T[0] + n[0] * off + c, lerp(T[1] + n[1] * off, 1.10, up) + q * 0.6, T[2] + n[2] * off + q], turned(under, 0.953), under, "rag", 0.714);
        r.gaze(lerp(0, -0.18, up), lerp(0.46, 0.20, up));
      }
    },
    // Made whole in Blender (js/figure-vusi.js): head, clothes, tongs and all. Here only where his hands go.
    vusi: {
      tall: 1.80, stall: "vusi", face: { skin: "#6b412a" }, body: { ch: 1.10 },
      borrowed: { size: 1 },
      holds: { R: "tongs" }, tools: { R: "tongs" },
      place: [2.860, -1.552, -0.45], via: [[1.25, -1.35], [1.9, -1.85]], rests: { R: [-0.44, 0.939, 0.52, 0, -0.29, 0] },
      // The tongs' own frame, where they were modelled: middle of the tongs, z to the tips.
      lie: [-0.394, 0.4556, 0.7983, 0, -0.7403, 0.3575, -0.5694, 0, -0.5448, -0.8153, 0.1964, 0, -0.5947, 0.8269, 0.1831, 1],
      put(r) { r.set(-1, 0.54, -0.434, 0.412, 0.17, -0.005, 0.985, -0.033, -0.999, 0.012, "tongs", 1.529); BORROWED.hip({ set: (m, ...v) => m > 0 && r.set(m, ...v) }); },
      poses: {
        hang(r) { r.set(1, 0.286, -0.460, 0.072, 0.02, -0.97, 0.25, -0.94, -0.10, -0.32, "ease", 0.65); r.set(-1, 0.310, -0.463, 0.056, 0, -0.98, 0.21, -0.96, -0.06, -0.29, "ease", 0.70); },
// These two were settled on his own skin with `settle` in tools/poses/sheet.js.
        crossed(r) { r.set(1, -0.058, -0.209, 0.249, -1.037, 0.177, -0.204, 0.018, -0.205, -0.928, "fold", 8.28); r.set(-1, -0.034, -0.127, 0.33, -0.92, 0.236, -0.244, 0.251, -0.269, -0.939, "fold", 5.38); },
        chin(r) { r.set(1, 0.054, 0.034, 0.2, -0.086, 0.911, -0.072, -0.394, -0.268, -0.904, "chin", 0.29); r.set(-1, -0.072, -0.259, 0.244, -0.943, 0.077, -0.033, -0.036, 0.912, -0.194, "rest", 1.39); },
        wave(r, t) { r.set(-1, 0.42, 0.122, 0.204, 0.08 + Math.sin(t * 9) * 0.34, 1, 0.05, 0.05, -0.06, 1, "wave", 0.15); r.set(1, 0.286, -0.460, 0.072, 0.02, -0.97, 0.25, -0.94, -0.10, -0.32, "ease", 0.65); }
      },
      work(r, t) {
        // Along the near row, piece by piece: down to it, take hold, up, over, back on the coals, let go, and on to the next.
        const k = t % 5.5, n = Math.floor(t / 5.5), a = GRILL[n % 3], b = GRILL[(n + 1) % 3], go = smooth(3.4, 5.0, k), over = Math.sin(smooth(1.0, 2.3, k) * PI) * 0.8;
        const y = 0.06 * (1 - smooth(0.1, 0.6, k)) + 0.10 * smooth(0.9, 1.4, k) * (1 - smooth(1.9, 2.4, k)) + 0.06 * smooth(2.7, 3.2, k), v = a.map((x, i) => lerp(x, b[i], go));
        const [, , , fx, fy, fz, px, py, pz] = v, c = Math.cos(over), q = Math.sin(over);
        r.set(-1, v[0], v[1] + y, v[2], fx, fy, fz, px * c + (fy * pz - fz * py) * q, py * c + (fz * px - fx * pz) * q, pz * c + (fx * py - fy * px) * q, "tongs", v[9]);
        BORROWED.hip({ set: (m, ...v) => m > 0 && r.set(m, ...v) });
        r.turn = { i: n % 3, hold: smooth(0.75, 0.9, k) * (1 - smooth(2.4, 2.55, k)), over: smooth(1.1, 2.1, k) };
        r.gaze(lerp([-0.40, 0.02, 0.42][n % 3], [-0.40, 0.02, 0.42][(n + 1) % 3], go), 0.55);
      }
    },
    // Made whole in Blender. The spoon goes round her pot; the other hand rests on her hip.
    adjoa: {
      tall: 1.63, stall: "adjoa", face: { skin: "#5f3826" }, body: { ch: 1.16 },
      borrowed: { size: 1 },
      trot: { long: 0.15 }, // a skirt makes for shorter steps
      holds: { R: "spoon" }, tools: { R: "spoon" },
      place: [0, 0, -1.15], stoop: 0.4, rests: { R: [-0.157, 1.007, 0.505, 1.422, 2.02, 2.015] },
      // The spoon is left standing in the pot, against its rim.
      lie: {
        R: [-0.072, -0.9906, 0.1164, 0, 0.9211, -0.1107, -0.3731, 0, 0.3825, 0.0802, 0.9204, 0, -0.4687, 0.8182, 0.1459, 1]
      },
      ways: { chin: [[0.34, -0.10, 0.05], [0.24, -0.10, 0.20]], count: [[0.32, 0.02, 0.20], [0.24, 0.03, 0.08]], put: [[0, 0, 0], [0.10, 0.10, -0.12]] }, // up and back off the table before the hands go down
      poses: {
        hang(r) { r.idle(1); r.idle(-1); },
        crossed(r) { r.pose("hips"); },
        chin(r) { r.set(1, 0.027, 0.036, 0.224, -0.185, 0.933, -0.002, -0.341, -0.301, -0.881, "chin", 0.96); r.idle(-1); }
      },
      work(r, t) {
        // Round and round the pot, the spoon well down in it.
        const a = t * 1.7, Z = unit3([0.562, -0.89, -0.05]), x = -0.035 + Math.cos(a) * 0.045, z = 0.455 + Math.sin(a) * 0.045;
        r.wield(-1, [x - Z[0] * 0.265, 0.774 - Z[1] * 0.265, z - Z[2] * 0.265], Z, turned(Z, -2.076), "spoon", 3.05); BORROWED.hip({ set: (m, ...v) => m > 0 && r.set(m, ...v) });
        r.gaze(0, 0.55);
      }
    },
    // Made whole in Blender. Between customers he brushes the hair out of his clippers.
    sunday: {
      tall: 1.77, stall: "sunday", face: { skin: "#7d4a2f" }, body: { ch: 1.02 },
      borrowed: { size: 1 },
      holds: { R: "brush", L: "clippers" }, tools: { R: "brush", L: "clippers" },
      place: [0, 0, -1.15], stoop: 0.3, rests: { R: [-0.152, 0.940, 0.486, 0, 0.638, 0], L: [0.09, 0.946, 0.399, 0, 0.205, 0] },
      over: { R: [0, 0.018, 0, -0.017, 0.061, 0.767], L: [0, 0.043, 0, 0.578, 0.044, 0.776] }, // how the hand comes down there
      lie: {
        R: [-0.72, -0.6464, 0.2526, 0, 0.1509, -0.5012, -0.8521, 0, 0.6774, -0.5753, 0.4584, 0, -0.5303, 0.8779, 0.161, 1],
        L: [-0.0728, 0.3846, 0.9202, 0, -0.984, -0.1782, -0.0033, 0, 0.1628, -0.9057, 0.3914, 0, 0.5406, 0.8453, 0.1486, 1]
      },
      ways: { work: [[0.04, 0.08, -0.04], [0.04, 0.08, -0.04]], put: [[0.15, 0.15, -0.20], [0.10, 0.12, -0.28]] }, // up and back off the table before the hands go down
      poses: {
        hang(r) { r.idle(1); r.idle(-1); },
        crossed(r) { r.set(1, -0.058, -0.209, 0.249, -1.037, 0.177, -0.204, 0.018, -0.205, -0.928, "fold", 8.28); r.set(-1, -0.034, -0.127, 0.33, -0.92, 0.236, -0.244, 0.251, -0.269, -0.939, "fold", 5.38); },
        chin(r) { r.set(1, 0.059, 0.033, 0.201, -0.068, 0.914, -0.069, -0.374, -0.259, -0.893, "chin", 0.25); r.idle(-1); }
      },
      work(r, t) {
        // Short strokes up over the teeth; then a look along the blade.
        const k = t % 7, look = smooth(4.4, 5.0, k) * (1 - smooth(6.3, 6.9, k)), s = (Math.sin(t * 9) * 0.5 + 0.5) * (1 - look), X = unit3([-0.378, 0.97, -0.09 - look * 0.25]), C = [0.075, lerp(1.110, 1.185, look), 0.330];
        const y = square([-0.634, -0.17, -0.773], X), z = [X[1] * y[2] - X[2] * y[1], X[2] * y[0] - X[0] * y[2], X[0] * y[1] - X[1] * y[0]]; r.wield(1, C, z, y, "clippers", 0.5);
        const Z = unit3([0.746, 0.302, -0.142]), T = [0, 1, 2].map(i => C[i] + X[i] * (0.074 + s * 0.026) + y[i] * (0.0125 + look * 0.09)); r.wield(-1, T.map((v, i) => v - Z[i] * 0.094 - (i === 1 ? look * 0.08 : 0)), Z, turned(Z, 2.755), "brush", 2.7);
        r.gaze(0.03, lerp(0.42, 0.30, look));
      }
    },
    // Made whole in Blender. She marks a piece of cloth with tailor's chalk.
    graca: {
      tall: 1.7, stall: "graca", face: { skin: "#a86c48" }, body: { ch: 0.92 },
      borrowed: { size: 1 },
      trot: { long: 0.15 }, // a skirt makes for shorter steps
      holds: { R: "chalk", L: "piece" }, tools: { R: "chalk", L: "piece" },
      place: [0, 0, -1.15], stoop: 0.3, rests: { R: [-0.132, 0.932, 0.491, 0, 1.231, 0], L: [0.122, 1.080, 0.517, 0, -PI / 2, 0] },
      over: { R: [0, 0.019, 0, -0.008, 0.013, 0.789], L: [0, 0.035, 0, 0.103, -0.1, 0.806] }, // how the hand comes down there
      lie: {
        R: [-0.8437, -0.3094, -0.4387, 0, 0.5365, -0.5157, -0.668, 0, -0.0196, -0.7989, 0.6011, 0, -0.4674, 0.8739, 0.1766, 1],
        L: [-0.4239, 0.5964, 0.6815, 0, -0.8125, -0.583, 0.0046, 0, 0.4001, -0.5518, 0.7318, 0, 0.4766, 0.86, 0.1459, 1]
      },
      ways: { work: [[0.04, 0.08, -0.04], [0.04, 0.08, -0.04]], put: [[-0.12, 0.24, -0.08], [0.10, 0.10, -0.28]], chin: [[0.30, -0.02, 0.12], [0.23, -0.17, 0.23]], crossed: [[0.14, 0.01, 0.13], [0.27, 0.30, 0.08]] },
      poses: {
        hang(r) { r.idle(1); r.idle(-1); },
        crossed(r) { r.set(1, -0.061, -0.238, 0.267, -0.921, 0.132, -0.176, -0.053, -0.321, -0.934, "fold", 7.53); r.set(-1, -0.02, -0.15, 0.347, -1.026, 0.234, -0.309, 0.263, -0.319, -0.817, "fold", 4.8); },
        chin(r) { r.set(1, 0.022, 0.032, 0.227, -0.156, 0.883, -0.014, -0.361, -0.278, -0.898, "chin", 1.13); r.set(-1, -0.112, -0.193, 0.225, -1.439, -0.198, -0.051, -0.159, 0.931, -0.49, "rest", 3.86); }
      },
      work(r, t) {
        // Three lines along the cloth with the chalk, then she holds it off and looks.
        const k = t % 8, n = Math.min(2, Math.floor(k / 1.8)), u = k - n * 1.8, away = smooth(5.4, 6.0, k) * (1 - smooth(7.3, 7.9, k)), go = smooth(0.35, 1.25, u), lift = Math.max(1 - smooth(0.15, 0.35, u), smooth(1.25, 1.45, u), away) * 0.022;
        const C = [0.067, lerp(1.117, 1.147, away), lerp(0.304, 0.314, away)], y = unit3([0.12, 0.95, -0.291 - away * 0.35]), z = square([-0.270, 0.02, 0.963], y); r.wield(1, C, z, y, "piece", 0.715);
        const x = [y[1] * z[2] - y[2] * z[1], y[2] * z[0] - y[0] * z[2], y[0] * z[1] - y[1] * z[0]], Z = unit3([0.629, -0.86, 0.078]), at = lerp(-0.030, 0.034, k < 5.4 ? go : 1), side = -0.022 + n * 0.022;
        const T = [0, 1, 2].map(i => C[i] + x[i] * side + z[i] * at + y[i] * (0.0085 + lift)); r.wield(-1, [T[0] - Z[0] * 0.016 - away * 0.10, T[1] - Z[1] * 0.016 + away * 0.01, T[2] - Z[2] * 0.016], Z, turned(Z, -0.682), "chalk", 4.34);
        r.gaze(0.03, lerp(0.48, 0.36, away));
      }
    },
    // Made whole in Blender. A radio's board in one hand, the soldering iron in the other.
    mulenga: {
      tall: 1.8, stall: "mulenga", face: { skin: "#4f3022" }, body: { ch: 0.93 },
      borrowed: { size: 1 },
      holds: { R: "iron", L: "board" }, tools: { R: "iron", L: "board" },
      place: [0, 0, -1.15], stoop: 0.4, rests: { R: [-0.179, 0.942, 0.447, 0, 0.885, 0], L: [0.106, 0.936, 0.5, 0, 0.608, 0] },
      over: { R: [0, 0.021, 0, 0.008, -0.046, 1.019], L: [0, 0.05, 0, 0.628, -0.44, 0.336] }, // how the hand comes down there
      lie: {
        R: [-0.7313, -0.6346, 0.2501, 0, 0.0891, -0.4524, -0.8874, 0, 0.6762, -0.6267, 0.3874, 0, -0.5383, 0.9027, 0.1646, 1],
        L: [-0.2279, 0.1253, 0.9656, 0, -0.7496, -0.6555, -0.0919, 0, 0.6214, -0.7448, 0.2434, 0, 0.5483, 0.8931, 0.1412, 1]
      },
      ways: { work: [[0.04, 0.08, -0.04], [0.04, 0.08, -0.04]], put: [[0.12, 0.18, -0.26], [0.10, 0.12, -0.28]] }, // up and back off the table before the hands go down
      poses: {
        hang(r) { r.idle(1); r.idle(-1); },
        crossed(r) { r.set(1, -0.058, -0.209, 0.249, -1.037, 0.177, -0.204, 0.018, -0.205, -0.928, "fold", 8.28); r.set(-1, -0.034, -0.127, 0.33, -0.92, 0.236, -0.244, 0.251, -0.269, -0.939, "fold", 5.38); },
        chin(r) { r.set(1, 0.054, 0.034, 0.2, -0.086, 0.911, -0.072, -0.394, -0.268, -0.904, "chin", 0.29); r.set(-1, -0.072, -0.259, 0.244, -0.943, 0.077, -0.033, -0.036, 0.912, -0.194, "rest", 1.39); }
      },
      work(r, t) {
        // A touch of the iron here, and here, and here; then the board up to the light.
        const k = t % 8, n = Math.min(2, Math.floor(k / 1.7)), u = k - n * 1.7, away = smooth(5.1, 5.7, k) * (1 - smooth(7.2, 7.9, k)), lift = Math.max(1 - smooth(0.25, 0.5, u), smooth(1.25, 1.5, u), away) * 0.03;
        const C = [0.055, lerp(1.170, 1.235, away), 0.345], z = unit3([-0.80, 0.12, 0.58]), y = unit3([0.24, 0.94, 0.05 - away * 0.45]); r.wield(1, C, z, y, "board", 0.8);
        const x = [y[1] * z[2] - y[2] * z[1], y[2] * z[0] - y[0] * z[2], y[0] * z[1] - y[1] * z[0]], Z = unit3([0.78, -0.92, -0.336]), S = [[0.002, 0.043], [0.004, 0.008], [0.006, -0.033]][n];
        const T = [0, 1, 2].map(i => C[i] + x[i] * S[0] + z[i] * S[1] + y[i] * (0.0055 + lift)); r.wield(-1, [T[0] - Z[0] * 0.116 - away * 0.09, T[1] - Z[1] * 0.116 + away * 0.02, T[2] - Z[2] * 0.116], Z, turned(Z, PI + 0.281), "iron", 5.4);
        r.gaze(0.03, lerp(0.45, 0.32, away));
      }
    },
    // Made whole in Blender. She sorts coffee on a flat basket, bean by bean.
    speciose: {
      tall: 1.83, stall: "speciose", face: { skin: "#6e432d" }, body: { ch: 0.98 },
      borrowed: { size: 1 },
      trot: { long: 0.16 }, // a skirt makes for shorter steps
      holds: { R: "bean" }, tools: { R: "bean" },
      place: [0, 0, -1.15], stoop: 0.4, rests: { R: [0.003, 1.036, 0.498, 0, 2.085, 0] },
      over: { R: [0, 0.022, 0, -0.028, -0.025, 0.799] }, // how the hand comes down there
      lie: {
        R: [-0.9528, -0.0464, -0.3002, 0, 0.1731, -0.8951, -0.4109, 0, -0.2496, -0.4435, 0.8608, 0, -0.5027, 0.9516, 0.1902, 1]
      },
      ways: { work: [[0.08, 0.13, -0.30], [0.04, 0.10, -0.08]], put: [[0.12, 0.18, -0.26], [0.10, 0.22, -0.28]], chin: [[0.30, -0.02, 0.12], [0.23, -0.17, 0.32]], crossed: [[0.14, 0.01, 0.13], [0.27, 0.30, 0.08]] },
      poses: {
        hang(r) { r.idle(1); r.idle(-1); },
        crossed(r) { r.set(1, -0.066, -0.238, 0.262, -0.96, 0.139, -0.213, -0.009, -0.327, -0.845, "fold", 7.76); r.set(-1, -0.019, -0.146, 0.356, -1.045, 0.236, -0.262, 0.257, -0.3, -0.829, "fold", 5.16); },
        heart(r) { r.set(1, 0.050, -0.160, 0.245, -0.92, 0.36, 0.02, -0.02, 0, -1, "flat", 1.8); r.idle(-1); },
        chin(r) { r.set(1, 0.027, 0.029, 0.215, -0.307, 0.83, -0.047, -0.34, -0.238, -0.865, "chin", 1.12); r.set(-1, -0.096, -0.189, 0.216, -1.291, -0.297, 0.104, -0.11, 0.769, -0.404, "rest", 3.8); }
      },
      work(r, t) {
        // Down for a bean, over to the cup, let go, and back for the next.
        const k = t % 2.4, n = Math.floor(t / 2.4), P = [[0.03, 0.40], [-0.035, 0.44], [0.055, 0.45], [-0.01, 0.39], [0.02, 0.47]], a = P[n % 5], b = P[(n + 1) % 5], go = smooth(0.35, 0.95, k), back = smooth(1.45, 2.05, k);
        const x = lerp(lerp(a[0], -0.215, go), b[0], back), z = lerp(lerp(a[1], 0.40, go), b[1], back), y = 1.036 + 0.075 * smooth(0.25, 0.6, k) * (1 - 0.25 * smooth(0.95, 1.2, k) * (1 - back)) * (1 - smooth(1.85, 2.2, k)) ;
        r.bow = 0.20; r.wield(-1, [x, y, z], [0.625, -0.90, -0.225], turned([0.625, -0.90, -0.225], -0.617), "bean", 4.3);
        r.plant(1, [[0.235, 1.096, 0.330], [-0.45, -0.28, 0.85], [-0.15, -0.95, -0.30], "lap", 0.8]);
        r.gaze(0, 0.62);
      }
    },
    // Dr Goodwill, of the orange robot: the Professor again, bald and shaved, with a chin paler than his cheeks, in a corn-coloured suit.
    // Made whole in Blender too, down to the cane he leans on and the black hat in his bag. `hat: true` puts it on once Graça has named him.
    professor: {
      tall: 1.82, hidden: true, stall: "professor", face: { skin: "#8f5a3a" }, body: { ch: 1.04 },
      borrowed: { size: 1 },
      holds: { R: "cane" }, tools: { R: "cane" },
      lie: {
        R: [0.2267, 0.2991, 0.9269, 0, -0.5778, -0.7248, 0.3752, 0, 0.784, -0.6206, 0.0086, 0, -0.5373, 0.9138, 0.1362, 1]
      },
      rest: "cane", keep: true, hat: { x: 0.40, z: 0.16, yaw: -0.25 }, // where the bag stands, from where he does
      poses: {
        hang(r) { r.idle(1); r.idle(-1); },
        cane(r) { const Z = [-0.143, -1, -0.104]; r.wield(-1, [-0.146, 0.857, 0.236], Z, turned(Z, 0.617), "cane", 0.646); r.idle(1); }, // its foot stays on the ground
        // The right hand never leaves the cane, so these are for the left one.
        crossed(r, t) { r.pose("hips", t); },
        heart(r) { r.set(1, 0.030, -0.160, 0.240, -0.92, 0.36, 0.02, -0.02, 0, -1, "flat", 1.8); r.idle(-1); },
        chin(r) { r.set(1, 0.059, 0.032, 0.208, -0.05, 0.903, -0.004, -0.393, -0.239, -0.896, "chin", 0.09); }
      },
      work(r, t) { r.pose("cane", t); }
    }
  };

  // ================= Poses =================
  // set(side, hand x outward, y, z; fingers point x y z; palm faces x y z; shape; how far the elbow swings out)
  const POSES = {
    hang(r, t) { r.set(1, 0.222 + r.wide, -0.158, 0.050, 0.02, -1, 0.16, -0.9, 0, -0.35, "relax", 0.5); r.set(-1, 0.226 + r.wide, -0.150, 0.066, 0.02, -1, 0.22, -0.9, 0, -0.35, "relax", 0.5); },
    hip(r, t) { r.set(1, 0.190 + r.wide, 0.000, 0.045, -0.62, -0.50, 0.55, -0.70, 0.1, -0.70, "relax", 1.7); r.set(-1, 0.226 + r.wide, -0.150, 0.062, 0.02, -1, 0.2, -0.9, 0, -0.35, "relax", 0.5); },
    hips(r, t) { for (const m of [1, -1]) r.set(m, 0.190 + r.wide, 0.000, 0.045, -0.62, -0.50, 0.55, -0.70, 0.1, -0.70, "relax", 1.7); },
    clasp(r, t) { r.set(1, 0.045, 0.010, 0.215, -0.88, -0.40, 0.15, -0.12, -0.15, -0.97, "relax", 0.8); r.set(-1, 0.060, 0.022, 0.185, -0.88, -0.40, 0.15, -0.12, -0.15, -0.97, "relax", 0.8); },
    knees(r, t) { for (const m of [1, -1]) r.set(m, 0.155, -0.035, 0.30, -0.05, -0.15, 0.95, -0.1, -0.98, 0, "relax", 0.6); },
    cane(r, t) { r.set(-1, 0.235, 0.0, 0.17, -0.1, -0.30, 0.95, -0.98, 0.0, -0.1, "grip", 0.7); r.set(1, 0.235 + r.wide, -0.14, 0.06, 0.02, -1, 0.2, -0.9, 0, -0.35, "relax", 0.6); },
    open(r, t) { const b = Math.sin(t * 4.2) * 0.018; r.set(1, 0.235, 0.13 + b, 0.265, 0.32, 0.22, 0.9, -0.15, 0.97, -0.18, "open", 0.5); },
    both(r, t) { const b = Math.sin(t * 4.0) * 0.016; for (const m of [1, -1]) r.set(m, 0.220, 0.12 + b, 0.27, 0.35, 0.15, 0.9, -0.2, 0.95, -0.15, "open", 0.6); },
    explain(r, t) { const b = Math.sin(t * 5.2) * 0.022; r.set(1, 0.130, 0.18 + b, 0.285, -0.18, 0.50, 0.80, -0.95, 0, -0.1, "flat", 0.6); r.set(-1, 0.130, 0.14 - b, 0.285, -0.18, 0.30, 0.90, -0.95, 0, -0.1, "flat", 0.6); },
    point(r, t) { const b = Math.max(0, Math.sin(t * 5.0)) * 0.03; r.set(1, 0.19, 0.28 + b, 0.24, -0.08, 0.95, 0.25, -0.35, 0.2, 0.9, "point", 0.5); },
    there(r, t) { r.set(1, 0.28, 0.22, 0.30, 0.55, 0.12, 0.8, -0.2, -0.9, 0.1, "point", 0.4); },
    count(r, t) { const b = Math.max(0, Math.sin(t * 6)) * 0.02; r.set(1, 0.110, 0.13, 0.255, -0.50, 0.25, 0.65, 0, 0.8, -0.55, "open", 0.6); r.set(-1, 0.055, 0.225 - b, 0.300, -0.62, -0.30, 0.60, -0.3, -0.85, -0.2, "point", 0.9); },
    heart(r, t) { r.set(1, 0.010, 0.215, 0.150, -0.92, 0.36, 0.02, -0.02, 0, -1, "flat", 0.7); },
    // A loose fist under the chin, its elbow resting in the other hand.
    chin(r, t) { r.set(1, 0.040, 0.352 + Math.sin(t * 0.9) * 0.004, 0.185, -0.12, 0.92, -0.30, -0.45, -0.25, -0.85, "chin", 0.30); r.set(-1, -0.085, 0.060, 0.185, -0.93, 0.05, 0.05, -0.1, 0.55, -0.75, "relax", 0.7); },
    shrug(r, t) { for (const m of [1, -1]) r.set(m, 0.295, 0.17, 0.19, 0.60, 0.30, 0.55, -0.2, 0.95, 0.2, "open", 0.4); r.rise = 0.022; },
    // One forearm above the other: this hand lies on the far arm, that one is tucked away under the near one.
    crossed(r, t) { r.set(-1, -0.095, 0.178, 0.190, -0.95, 0.20, -0.28, -0.25, -0.05, -0.95, "flat", 0.9); r.set(1, -0.105, 0.098, 0.165, -0.90, 0.22, -0.40, -0.3, 0.0, -0.95, "flat", 0.9); },
    wave(r, t) { r.set(1, 0.27, 0.44, 0.12, 0.05 + Math.sin(t * 9) * 0.42, 1, 0.08, 0, -0.05, 1, "open", 0.6); },
    fist(r, t) { const b = Math.max(0, Math.sin(t * 7)) * 0.04; r.set(1, 0.17, 0.17 - b, 0.29, -0.15, 0.35, 0.85, -0.95, 0.1, -0.1, "grip", 0.6); },
    droop(r, t) { r.set(1, 0.05, -0.015, 0.20, -0.75, -0.58, 0.15, -0.2, -0.2, -0.95, "relax", 0.6); r.set(-1, 0.065, 0.0, 0.17, -0.75, -0.58, 0.15, -0.2, -0.2, -0.95, "relax", 0.6); }
  };
  // The same for borrowed bodies, and fewer of them. Here a hand's place is measured from between the shoulders, in shares of
  // the arm (0.52 is an arm's length). Poses where flesh meets flesh are worked loose by tools/poses, never by eye.
  const down = (r, m) => r.low2 ? r.plant(m, r.low2.hands[m > 0 ? 0 : 1]) : r.sits ? r.plant(m, SK.bao.KNEE[m > 0 ? 0 : 1]) : r.low?.[m > 0 ? "L" : "R"] ? r.snug(m, ...r.low[m > 0 ? "L" : "R"]) : r.set(m, 0.300, -0.495, m > 0 ? 0.045 : 0.070, 0.04, -1, 0.20, -1, 0, -0.30, "relax", 0.5);
  const BORROWED = {
    hang(r) { down(r, 1); down(r, -1); },
    hip(r) { r.set(1, 0.215, -0.335, 0.045, -0.50, -0.66, 0.50, -0.86, 0.12, -0.50, "rest", 2.4); down(r, -1); },
    crossed(r) { r.set(1, -0.098, -0.263, 0.188, -0.808, 0.142, -0.430, 0.395, 0.056, -0.817, "tuck", 1.52); r.set(-1, -0.019, -0.114, 0.321, -0.872, 0.128, -0.190, 0.015, -0.319, -0.968, "hug", 2.26); },
    // The elbow rests in the other palm.
    chin(r) { r.set(1, 0.045, 0.030, 0.200, -0.12, 0.92, -0.18, -0.45, -0.25, -0.85, "chin", 0.1); r.set(-1, -0.080, -0.256, 0.250, -0.95, 0.05, 0, -0.1, 0.95, -0.25, "rest", 1.4); },
    open(r, t) { const b = Math.sin(t * 4.2) * 0.018; r.set(1, 0.250, -0.225 + b, 0.310, 0.32, 0.22, 0.9, -0.15, 0.97, -0.18, "open", 0.6); down(r, -1); },
    both(r, t) { const b = Math.sin(t * 4.0) * 0.016; for (const m of [1, -1]) r.set(m, 0.235, -0.245 + b * m, 0.315, 0.35, 0.15, 0.9, -0.2, 0.95, -0.15, "open", 0.7); },
    point(r, t) { const b = Math.max(0, Math.sin(t * 5.0)) * 0.03; r.set(1, 0.205, -0.080 + b, 0.280, -0.08, 0.95, 0.25, -0.35, 0.2, 0.9, "point", 0.6); down(r, -1); },
    count(r, t) { const b = Math.max(0, Math.sin(t * 6)) * 0.018; r.set(1, 0.108, -0.272, 0.278, -0.5, 0.309, 0.634, -0.004, 0.801, -0.541, "open", 0.62); r.set(-1, 0.094, -0.096 - b, 0.396, -0.563, -0.257, 0.644, -0.284, -0.863, -0.183, "point", 0.98); },
    heart(r) { r.set(1, 0.030, -0.160, 0.225, -0.92, 0.36, 0.02, -0.02, 0, -1, "flat", 0.9); down(r, -1); },
    wave(r, t) { r.set(1, 0.290, 0.075, 0.170, 0.05 + Math.sin(t * 9) * 0.42, 1, 0.08, 0, -0.05, 1, "open", 0.6); down(r, -1); },
    // Something small between finger and thumb, held up to be looked at.
    hold(r) { down(r, 1); r.set(-1, 0.255, -0.085, 0.290, -0.22, 0.95, 0.10, -0.75, -0.05, 0.62, "show", 0.5); }
  };
  const SAME = { hips: "hip", there: "point", fist: "point", explain: "both", shrug: "both", droop: "hang", clasp: "hang" };
  for (const name in SAME) BORROWED[name] = BORROWED[SAME[name]];
  // The way in and out, where the straight way would cut through an arm: left hand, then right.
  const VIA = { crossed: [[0.24, -0.12, 0.13], [0.24, 0.24, 0.08]], chin: [[0.22, -0.09, -0.06], [0.14, -0.16, 0.19]], count: [[0.21, -0.06, 0.12], [0.24, 0.03, 0.08]], work: [[0.21, -0.15, -0.09], [0.22, 0.24, 0.07]], heart: [[0.10, -0.08, 0.06], [0, 0, 0]] };
  // Which gestures suit each mood when the words come.
  const SAYS = { neutral: ["open", "explain", "count"], happy: ["both", "open", "heart"], busy: ["open", "there"], wary: ["crossed", "point", "hips"], angry: ["point", "fist", "there"], sad: ["heart", "droop", "open"], thinking: ["chin", "count", "chin"], laugh: ["both", "heart"], proud: ["heart", "hips", "both"] };
  const STAND = { wary: "crossed", angry: "hips", sad: "droop", thinking: "chin", proud: "hips" };
  // How a mood sits on the body: head down, head tilted, chest leaned, shoulders lifted.
  const BEARING = { neutral: [0, 0, 0, 0], happy: [-0.05, 0.05, -0.01, 0.004], busy: [0.02, 0, 0.03, 0], wary: [0.05, -0.07, -0.05, 0.004], angry: [0.08, 0.02, 0.07, 0.008], sad: [0.16, 0.07, 0.05, -0.012], thinking: [-0.04, 0.12, 0, 0], laugh: [-0.16, 0.05, -0.06, 0.012], proud: [-0.11, -0.03, -0.05, 0.006] };
  const EYES_FOR = { neutral: "neutral", happy: "happy", busy: "neutral", wary: "wary", angry: "angry", sad: "sad", thinking: "thinking", laugh: "laugh", proud: "happy" };
  const MOUTH_FOR = { neutral: "neutral", happy: "smile", busy: "neutral", wary: "tight", angry: "frown", sad: "frown", thinking: "tight", laugh: "grin", proud: "smirk" };

  // ================= The rig =================
  const first0 = set => { for (const k in set) return k; };
  const S0 = [0, 0, 0], D = [0, 0, 0], E0 = [0, 0, 0];
  const aim = (n, x, y, z) => { const l = 1 / (Math.hypot(x, y, z) || 1); n.rotation.x = -Math.acos(clamp(-y * l, -1, 1)); n.rotation.y = Math.hypot(x, z) * l < 1e-3 ? 0 : Math.atan2(x, z); n.rotation.z = 0; };
  // A hand's turn from where its fingers point and its palm faces.
  const unit3 = v => { const l = Math.hypot(v[0], v[1], v[2]) || 1; return [v[0] / l, v[1] / l, v[2] / l]; };
  const turnHand = (n, m, fx, fy, fz, px, py, pz) => {
    let l = 1 / (Math.hypot(fx, fy, fz) || 1); const yx = -fx * l, yy = -fy * l, yz = -fz * l;
    let xx = -px * m, xy = -py * m, xz = -pz * m; const d = xx * yx + xy * yy + xz * yz;
    xx -= d * yx; xy -= d * yy; xz -= d * yz; l = Math.hypot(xx, xy, xz);
    if (l < 1e-4) { xx = 1; xy = 0; xz = 0; l = 1; }
    xx /= l; xy /= l; xz /= l;
    const zx = xy * yz - xz * yy, zy = xz * yx - xx * yz, zz = xx * yy - xy * yx;
    n.rotation.x = Math.asin(clamp(-zy, -1, 1)); n.rotation.y = Math.atan2(zx, zz); n.rotation.z = Math.atan2(xy, yy);
  };
  const gear = {};
  const hold = (s, out) => { if (s.tool) for (const k of ["L", "R"]) if (s.tool[k]) { const g = clay(); s.tool[k](g); out["tool" + k] = g.done(); } return out; };
  const build = (id, s) => {
    if (SK.figures?.[id]) return {};
    if (s.borrowed) return hold(s, { head: T.buildHead(s) });
    const skin = s.face.skin, sleeve = { ...s.sleeve };
    if (sleeve.tileName) { sleeve.tile = T.print(sleeve.tileName); sleeve.color = sleeve.color || "#ffffff"; }
    const B = T.torso(s.body), chest = clay();
    T.neck(chest, skin, s.body.sh > 1.05 ? 1.10 : (s.arm || 1) < 0.9 ? 0.92 : 1);
    T.below = []; s.dress(chest, B, { skin });
    const limbs = T.arms({ skin, arm: s.arm, sleeve, fore: s.fore }), out = { torso: chest.done(), upper: limbs.upper, fore: limbs.fore, head: T.buildHead(s), skin: hex(skin) };
    if (s.lower) { const l = clay(); s.lower(l); for (const hang of T.below) l.group({ at: [0, WAIST, 0] }, hang); out.lower = l.done(); }
    T.below = null; out.girth = B.girth;
    if (s.legs) {
      const l = s.legs, hip = clay(), th = clay(), sh = clay();
      hip.surf({ at: loft({ w: [[-0.17, 0.13], [-0.12, 0.158], [0.04, 0.146]], f: [[-0.17, 0.09], [-0.1, 0.112], [0.04, 0.10]], b: [[-0.17, 0.095], [-0.1, 0.12], [0.04, 0.10]] }), us: steps(-PI, PI, 16), vs: [-0.17, -0.12, -0.04, 0.04], color: l.color, id: 95 });
      const Lt = T.limb([[-0.40, 0.040], [-0.30, 0.044], [-0.15, 0.056], [0, 0.066], [0.06, 0.05], [0.08, 0]]), Ls = T.limb([[-0.36, 0.028], [-0.25, 0.034], [-0.12, 0.043], [0, 0.041], [0.03, 0.03], [0.04, 0]]);
      th.surf({ at: Lt, us: steps(-PI, PI, 12), vs: [-0.40, -0.35, -0.28], color: l.skin, id: SKIN });
      th.surf({ at: (a, y, o) => Lt(a, y, o, 0.022 - y * 0.06), us: steps(-PI, PI, 12), vs: [-0.31, -0.2, -0.1, 0, 0.06, 0.08], color: l.color, id: 96 });
      th.stroke({ at: (a, y, o) => Lt(a, y, o, 0.022 - y * 0.06), pts: steps(-PI, PI, 12).map(a => [a, -0.30]), w: 0.014, w0: 1, w1: 1, color: GOLD, id: 97, steps: 1 });
      sh.surf({ at: Ls, us: steps(-PI, PI, 12), vs: [-0.36, -0.25, -0.12, -0.05, 0, 0.03, 0.04], color: l.skin, id: SKIN });
      sh.surf({ at: (a, y, o) => Ls(a, y, o, 0.005), us: steps(-PI, PI, 12), vs: [-0.36, -0.28, -0.24], color: l.sock, id: 98, both: true });
      sh.group({ at: [0, -0.43, 0] }, g => T.shoe(g, 0, l.shoe));
      out.hips = hip.done(); out.thigh = th.done(); out.shin = sh.done();
    }
    hold(s, out);
    if (s.extraL) { const g = clay(); s.extraL(g); out.extraL = g.done(); }
    return out;
  };
  const SHAPES = Object.keys(C.HANDS);

  // What a face made in Blender does in each mood; brows and mouth can be worried apart, and a brow worried backwards is a cross one.
  const FACES = {
    neutral: { smile: 0.30 }, happy: { smile: 1, brows_up: 0.3 }, busy: { smile: 0.20, blink: 0.08 }, wary: { worry_brow: -0.5, worry_mouth: 0.6, blink: 0.28 }, angry: { worry_brow: -1.1, worry_mouth: 1, blink: 0.18, brows_up: -0.35 },
    sad: { worry_brow: 1, worry_mouth: 1, blink: 0.22 }, thinking: { worry_brow: 0.5, brows_up: 0.45, worry_mouth: 0.35 }, laugh: { smile: 1, talk: 0.75, blink: 1, brows_up: 0.4 }, proud: { smile: 0.85, brows_up: 0.15 }
  };
  // The same people from across the market: six colours each.
  const FAR = {
    ziada: { fem: true, legs: true, hair: "#17a398", top: "#f6c23a", front: "#3f7fc0", lower: "#3f7fc0", shoe: "#2b1f29" },
    chiso: { legs: true, hair: "#2b1f29", top: "#1b9a5f", front: "#1fa869", lower: "#22315e", shoe: "#e8432e" },
    kito: { sit: true, hair: "#a8324a", top: "#f4ead8", front: "#8a4a2a", lower: "#4a5162", shoe: "#3a2a30", beard: "#f1ebe2" },
    njeri: { fem: true, hair: "#c93a34", top: "#ffd9a0", front: "#1f9a5b", lower: "#7a2f6b", shoe: "#5a2f22" },
    vusi: { hair: "#241820", top: "#1e9aa8", front: "#c9342b", lower: "#39405a", shoe: "#f4e8d2" },
    adjoa: { fem: true, hair: "#ffb52e", top: "#4a55a0", front: "#4a55a0", lower: "#e8dcc4", shoe: "#7a2f1f" },
    sunday: { hair: "#2b1c22", top: "#8a4fa0", front: "#7a4594", lower: "#2a2436", shoe: "#6b2f1f" },
    graca: { fem: true, hair: "#2b1d26", top: "#fff1dc", front: "#fff1dc", lower: "#c22a3a", shoe: "#241226" },
    mulenga: { hair: "#20161d", top: "#bfe0ea", front: "#bfe0ea", lower: "#6b5a48", shoe: "#3a3440" },
    speciose: { fem: true, hair: "#b9b2bb", top: "#8f2748", front: "#d9702e", lower: "#d9702e", shoe: "#4a2c22" },
    professor: { hair: "#8f5a3a", top: "#f5c233", front: "#6a2a9a", lower: "#f2bd30", shoe: "#f3d983" }
  };
  // Metres from the eye: full detail, full detail in the shadow as well, and gone. Only a phone saves work here: on a computer
  // everybody is their real self at any distance, so nobody is ever seen to change.
  const [NEAR, CLOSE, GONE] = SK.math.PHONE ? [13, 6, 58] : [Infinity, Infinity, Infinity];
  let stoolShape = null, seatOf = null;
  // Kito's stool: three legs and a round seat, 0.45 m high.
  const seatShape = () => seatOf ||= (() => { const c = C.clay().cyl({ r: 0.170, top: 0.178, h: 0.045, sides: 16, at: [0, 0.4275, 0], color: "#a8623a", id: 180 }); for (let i = 0; i < 3; i++) { const a = i / 3 * PI * 2 + 0.5; c.tube({ path: [[Math.cos(a) * 0.105, 0.41, Math.sin(a) * 0.105], [Math.cos(a) * 0.165, 0, Math.sin(a) * 0.165]], r: [0.022, 0.017], color: "#7a4228", id: 181 }); } return c.done(); })();
  // An old leather bag, open at the top: something can be taken out of it.
  let bagOf = null;
  const bagShape = () => bagOf ||= (() => {
    const W = [[0, 0.200, 0.095], [0.10, 0.222, 0.112], [0.55, 0.212, 0.104], [1, 0.186, 0.072]], w = (v, k) => { let i = 0; while (i < 2 && v > W[i + 1][0]) i++; return lerp(W[i][k], W[i + 1][k], smooth(W[i][0], W[i + 1][0], v)); }, p = (v, e) => v < 0 ? -Math.pow(-v, e) : Math.pow(v, e);
    const wall = (inn, low) => (u, v, o) => { o[0] = p(Math.sin(u), 0.55) * (w(v, 1) - inn); o[1] = low + v * (0.44 - low); o[2] = p(Math.cos(u), 0.55) * (w(v, 2) - inn); }, c = C.clay();
    c.surf({ at: wall(0, 0.012), nu: 28, nv: 7, color: "#4a2a26", id: 182 }).surf({ at: (u, v, o) => wall(0.012, 0.03)(-u, v, o), nu: 28, nv: 2, color: "#1c1016", id: 183 });
    for (const m of [1, -1]) {
      c.tube({ path: [[-0.186, 0.442, m * 0.012], [-0.150, 0.446, m * 0.066], [0.150, 0.446, m * 0.066], [0.186, 0.442, m * 0.012]], r: 0.009, color: "#ffb52e", id: 184 });
      c.tube({ path: [[-0.075, 0.41, m * 0.082], [-0.070, 0.48, m * 0.105], [0, 0.505, m * 0.118], [0.070, 0.48, m * 0.105], [0.075, 0.41, m * 0.082]], r: 0.010, color: "#2b1820", id: 185 });
    }
    return c.done();
  })();
  const person = (id, s, place) => {
    const g = gear[id] ||= build(id, s), rand = random(id.length * 977 + id.charCodeAt(0) * 31 + id.charCodeAt(1));
    const flesh = s.borrowed ? SK.body.rig(id, s.trim) : null, own = !!flesh?.own, size = s.borrowed ? s.borrowed.size : s.tall / 1.72, root = node({ position: { x: place.x, y: place.y || 0, z: place.z }, rotation: { x: 0, y: place.yaw || 0, z: 0 }, scale: { x: size, y: size, z: size } });
    const sits = own && s.sit ? { ...s.sit, step: 0, pace: 0 } : null, sunk = s.seated ? s.seated / size + 0.13 - WAIST : 0, drop = sits ? 0 : sunk, still = { castShadow: false };
    const body = node({ position: { x: 0, y: drop, z: 0 } }), chest = node({ geometry: g.torso, position: { x: 0, y: WAIST, z: 0 } }), hs = (s.headSize || 1) * 1.18;
    const head = node({ geometry: own ? null : g.head.still, position: { x: 0, y: HEADY - (s.headDown || 0), z: 0.012 }, scale: { x: hs, y: hs, z: hs } });
    const eyes = node({ geometry: own ? null : g.head.eyes.geometry, uvShift: [0, 0], ...still }), lower = node({ geometry: own ? null : g.head.lower.geometry, uvShift: [0, 0], ...still }), balls = node({ geometry: own ? null : g.head.balls, uvShift: [0, 0], ...still });
    add(head, eyes, lower, balls); add(chest, head); add(body, chest); add(root, body);
    if (flesh) { chest.geometry = null; chest.position.y = 0; chest.matrix = flesh.neckAt; head.position.y = 0; const k = hs * 0.95; head.scale.x = head.scale.y = head.scale.z = k; add(body, node({ geometry: flesh.geometry, bones: flesh.bones })); if (own) add(body, node({ geometry: flesh.model.pieces.face.geometry, bones: flesh.bones })); }
    if (g.lower) add(body, node({ geometry: g.lower }));
    const stool = sits ? node({ geometry: seatShape() }) : null; if (stool) add(root, stool);
    // A hat that comes out of a bag. Worn, it goes with the head; on the way there it has a place of its own (`loose`).
    const don = own && s.hat && flesh.model.pieces.hat ? (() => {
      const g = flesh.model.pieces.hat.geometry, worn = node({ geometry: g, bones: flesh.bones, visible: false }), loose = node({ geometry: { ...g, skin: null }, matrix: mat4.create(), visible: false }), at = [-9, 0, 0];
      for (let v = 0; v < g.data.length; v += SK.kit.FLOATS) if (g.data[v] > at[0]) for (let i = 0; i < 3; i++) at[i] = g.data[v + i]; // the brim's left edge: that is where he takes it
      add(body, add(node(), worn, loose)); add(root, node({ geometry: bagShape(), position: { x: s.hat.x, y: 0, z: s.hat.z }, rotation: { x: 0, y: s.hat.yaw, z: 0 } }));
      return { worn, loose, at, on: false, t: -1, bag: mat4.create(), head: mat4.create() };
    })() : null;
    let legs = null;
    if (g.thigh) {
      const hips = node({ geometry: g.hips, position: { x: 0, y: WAIST, z: 0 } }); add(body, hips);
      legs = [1, -1].map(m => { const th = node({ geometry: g.thigh, position: { x: m * 0.078, y: WAIST - 0.11, z: 0 } }), sh = node({ geometry: g.shin, position: { x: 0, y: -0.39, z: 0 } }); add(th, sh); add(body, th); return { th, sh }; });
    }
    const arm = [1, -1].map((m, i) => {
      if (flesh) {
        const hand = node({ matrix: flesh.arms[i].matrix }), k = m > 0 ? "L" : "R", shape = own ? flesh.model.pieces[(s.tools || {})[k]]?.geometry : g["tool" + k], tool = shape ? node({ geometry: shape, ...(own ? { bones: flesh.bones } : {}) }) : null;
        add(body, hand); if (tool) add(own ? body : hand, tool); // a figure's tools bend with the hand that holds them
        return { m, hand, tool, now: new Float32Array(10), want: new Float32Array(10), firm: 0, sure: 0, snug: 0, close: 0, shape: "relax", held: (s.holds || {})[m > 0 ? "L" : "R"] };
      }
      const up = node({ geometry: g.upper, position: { x: m * SHX * (s.body.sh || 1), y: SHY, z: -0.006 } }), fore = node({ geometry: g.fore }), hand = node({ geometry: C.hand("relax", m), tint: g.skin, scale: { x: 0.94 * Math.sqrt(s.arm || 1), y: 0.94, z: 0.94 * Math.sqrt(s.arm || 1) } });
      add(chest, up, fore, hand);
      const tool = g["tool" + (m > 0 ? "L" : "R")] ? node({ geometry: g["tool" + (m > 0 ? "L" : "R")] }) : null;
      if (tool) add(hand, tool);
      if (m > 0 && g.extraL) add(fore, node({ geometry: g.extraL }));
      return { m, up, fore, hand, tool, now: new Float32Array(10), want: new Float32Array(10), shape: "relax", was: "relax", swing: 0 };
    });
    const r = {
      sits: !!sits, low: s.low, idle: m => down(r, m), wide: (s.wideArm || 0) + ((s.body?.hp || 1) - 1) * 0.10, rise: 0, at: "", gx: 0, gp: 0, gazing: false, lock: false, turn: null,
      set(m, x, y, z, fx, fy, fz, px, py, pz, shape, out) { if (r.lock && m < 0) return; const a = arm[m > 0 ? 0 : 1], w = a.want; w[0] = x * m; w[1] = y; w[2] = z; w[3] = fx * m; w[4] = fy; w[5] = fz; w[6] = px * m; w[7] = py; w[8] = pz; w[9] = out; a.shape = shape; a.key = r.at; a.sure = 0; a.snug = 0; },
      snug(m, ...v) { r.set(m, ...v); arm[m > 0 ? 0 : 1].snug = 1; }, // the same, for a hand fitted to touch the clothes
      gaze(x, p) { r.gx = x; r.gp = p; r.gazing = true; },
      after: null, sink: 0, bow: 0, twist: 0, // how much further forward the work bends them, and turns their right shoulder in
      // A hand set on something real, whatever the chest is doing: wrist, fingers and palm in metres from where they stand (x to their left).
      plant(m, [p, f, q, shape, out], tips) { const v = flesh.ask(m > 0 ? 0 : 1, p, f, q, tips); r.set(m, v[0] * m, v[1], v[2], v[3] * m, v[4], v[5], v[6] * m, v[7], v[8], shape, out); },
      touch(m, p, f, q, shape, out) { r.plant(m, [p, f, q, shape, out], true); arm[m > 0 ? 0 : 1].sure = 1; }, // the same for the tips of thumb and first finger, and with no lag once there
      // What a hand holds, set where it is wanted: its middle, the way it points (z) and its upper side (y), in metres from where
      // they stand. The hand goes wherever that puts it.
      wield(m, p, z, y, shape, out) {
        const i = m > 0 ? 0 : 1, L = s.lie[i ? "R" : "L"] || s.lie, H = flesh.model.heads, w = H[flesh.at("wrist." + (i ? "R" : "L"))], k = H[flesh.at("finger3-1." + (i ? "R" : "L"))], dot = (a, o) => a[0] * L[o] + a[1] * L[o + 1] + a[2] * L[o + 2];
        const Z = unit3(z), d = y[0] * Z[0] + y[1] * Z[1] + y[2] * Z[2], Y = unit3([y[0] - Z[0] * d, y[1] - Z[1] * d, y[2] - Z[2] * d]), X = [Y[1] * Z[2] - Y[2] * Z[1], Y[2] * Z[0] - Y[0] * Z[2], Y[0] * Z[1] - Y[1] * Z[0]];
        const go = v => { const a = dot(v, 0), b = dot(v, 4), c = dot(v, 8); return [0, 1, 2].map(n => X[n] * a + Y[n] * b + Z[n] * c); };
        r.plant(m, [go([w[0] - L[12], w[1] - L[13], w[2] - L[14]]).map((v, n) => v + p[n]), go([k[0] - w[0], k[1] - w[1], k[2] - w[2]]), go(flesh.arms[i].palm), shape, out]);
      },
      // Each tool held just above the place where it lies, `over` metres up unless the cast says otherwise.
      setDown() { r.bow = s.stoop ?? 0.2; for (const a of kit.tools) { const k = a.m > 0 ? "L" : "R", [x, y, z, rx, ry, rz] = s.rests[k], M = mat4.compose(mat4.create(), { x, y, z }, { x: rx, y: ry, z: rz }, { x: 1, y: 1, z: 1 }), o = s.over?.[k] || [0, 0.004, 0]; r.wield(a.m, [x + o[0], y + o[1], z + o[2]], [M[8], M[9], M[10]], [M[4] + (o[3] || 0), M[5], M[6] + (o[4] || 0)], a.held, o[5] ?? 0.8); } },
      pinch: m => flesh?.own ? flesh.pinch(m > 0 ? 0 : 1) : null,
      // The left hand goes down into the bag, comes up with the hat by its brim, and sets it on the head.
      putOn(t) {
        const down = smooth(0, 0.5, t) * (1 - smooth(1.4, 2.2, t)), u = smooth(1.65, 2.75, t), M = don.loose.matrix, a = don.at;
        r.at = "hat"; r.bow = 1.22 * down; r.sink = 0.055 * down; r.gaze(0.75 * down, 0.5 * down - 0.10 * u);
        const P = i => M[i] * a[0] + M[4 + i] * a[1] + M[8 + i] * a[2] + M[12 + i], k = 1 - u;
        r.touch(1, [P(0), P(1), P(2)], unit3([-0.62 * u, -1 * k + 0.72 * u, 0.12 * k + 0.12 * u]), unit3([-0.9 * k - 0.62 * u, -0.6 * u, -0.25 * k - 0.45 * u]), "pinch", 0.75);
      },
      pose(name, t) { r.at = name; (s.poses?.[name] || s.poses?.[SAME[name]] || (flesh ? BORROWED : POSES)[name])(r, t); }
    };
    let mood = "neutral", talking = false, gesture = null, gestureT = 0, beat = 0, said = null, blinkAt = 1 + rand() * 3, blink = 0, syllable = 0, mouth = "neutral", look = null, engaged = false, wander = 0, wanderAt = 0, glance = 0, walk = 0, pace = 0, still2 = 0;
    const seen = { x: 0, y: 0, z: 0 }, b = new Float32Array(4), h = { yaw: 0, pitch: 0, roll: 0, ex: 0, ey: 0 };
    let mends = false, peers = 0, hooked = false, unseen = own, spoken = 0, lids = 0, sunk2 = 0, bowed = 0, twisted = 0, faced = place.yaw || 0;
    // Tools are never simply gone. Whoever works with one has a place to work (`place`: where the feet go and which way they
    // turn, from where they talk) and a spot there for each tool (`rests`). `out` is how far a tool is from the hand (0) to its spot (1).
    const kit = s.place ? { tools: arm.filter(a => a.tool), ask: false, down: false, going: 0, t: 0, out: 0, wait: s.wait ?? (s.put ? 0.5 : 1.35) /* seconds till the hand is right there */, node: node() } : null;
    if (kit) {
      const c = Math.cos(place.yaw || 0), q = Math.sin(place.yaw || 0), [x, z, yaw] = s.place, M = mat4.compose(mat4.create(), { x: place.x + x * c + z * q, y: place.y || 0, z: place.z - x * q + z * c }, { x: 0, y: (place.yaw || 0) + yaw, z: 0 }, { x: 1, y: 1, z: 1 });
      for (const a of kit.tools) {
        const [px, py, pz, rx, ry, rz] = s.rests[a.m > 0 ? "L" : "R"], k = own ? 1 : size * (a.hand.scale.x || 1);
        a.grip = mat4.create(); a.spot = mat4.mul(mat4.create(), M, mat4.compose(mat4.create(), { x: px, y: py, z: pz }, { x: rx, y: ry, z: rz }, { x: k, y: k, z: k }));
        if (own) { const f = s.lie[a.m > 0 ? "L" : "R"] || s.lie, inv = mat4.create(); mat4.invert(inv, Float32Array.from(f)); mat4.mul(a.spot, Float32Array.from(a.spot), inv); }
        a.lay = node({ geometry: own ? { ...a.tool.geometry, skin: null } : a.tool.geometry /* the card keeps bones with the shape, so lying down needs a stiff one of its own */, matrix: Float32Array.from(a.spot), visible: false }); add(kit.node, a.lay);
      }
    }
    // Between hand and spot a tool goes straight, turning as it goes.
    const between = (o, A, B, u) => {
      for (let i = 0; i < 16; i++) o[i] = A[i] + (B[i] - A[i]) * u;
      const k = Math.hypot(B[0], B[1], B[2]); let l = k / (Math.hypot(o[8], o[9], o[10]) || 1); o[8] *= l; o[9] *= l; o[10] *= l;
      const d = (o[0] * o[8] + o[1] * o[9] + o[2] * o[10]) / (k * k); o[0] -= d * o[8]; o[1] -= d * o[9]; o[2] -= d * o[10]; l = k / (Math.hypot(o[0], o[1], o[2]) || 1); o[0] *= l; o[1] *= l; o[2] *= l;
      o[4] = (o[9] * o[2] - o[10] * o[1]) / k; o[5] = (o[10] * o[0] - o[8] * o[2]) / k; o[6] = (o[8] * o[1] - o[9] * o[0]) / k;
    };
    const held = a => { if (own) { const b = flesh.bones, i = flesh.at("wrist." + (a.m > 0 ? "L" : "R")) * 12, H = a.held4 ||= mat4.create(); for (let q = 0; q < 3; q++) for (let j = 0; j < 4; j++) H[j * 4 + q] = b[i + q * 4 + j]; mat4.mul(a.grip, body.world, H); } else mat4.mul(a.grip, a.hand.world, a.tool.local); };
    const lay = near => {
      const u = near ? smooth(0, 1, kit.out) : 1;
      if (u > 0 && u < 1) updateWorld(root);
      for (const a of kit.tools) {
        a.tool.visible = u === 0; a.lay.visible = u > 0; a.lay.castShadow = detail === 2;
        if (u === 1) a.lay.matrix.set(a.spot);
        else if (u > 0) { held(a); between(a.lay.matrix, a.grip, a.spot, u); }
      }
    };
    const HAT = 3.1, putting = dt => {
      don.t += dt; const H = don.head, b = flesh.bones, i = flesh.at("head") * 12, out = smooth(1.35, 1.85, don.t), u = smooth(1.65, 2.4, don.t), side = smooth(1.95, 2.62, don.t), M = don.loose.matrix, B = don.bag, a = don.at, c = Math.cos(s.hat.yaw), q0 = Math.sin(s.hat.yaw);
      for (let q = 0; q < 3; q++) for (let j = 0; j < 4; j++) H[j * 4 + q] = b[i + q * 4 + j];
      // In the bag it stands on the edge of its brim, crown forward. It comes straight up, then turns on its way to the head.
      mat4.compose(B, { x: 0, y: 0, z: 0 }, { x: 0, y: s.hat.yaw + PI / 2, z: PI / 2 }, { x: 1, y: 1, z: 1 }); between(M, B, H, u);
      // Up beside the head first, then over it and down, so it never goes through his face.
      const bulge = Math.sin(PI * side), over = 0.17 * u * (1 - smooth(2.45, 2.78, don.t)), from = [s.hat.x - q0 * 0.055, 0.535 + 0.36 * out, s.hat.z - c * 0.055];
      for (let q = 0; q < 3; q++) M[12 + q] = lerp(from[q], H[q] * a[0] + H[4 + q] * a[1] + H[8 + q] * a[2] + H[12 + q], q === 1 ? u : side) + [0.05, 0, 0.06][q] * bulge + (q === 1 ? over : 0) - (M[q] * a[0] + M[4 + q] * a[1] + M[8 + q] * a[2]);
      don.loose.visible = don.t > 1.1 && don.t < 2.8; if (don.t >= 2.8) { don.on = true; don.worn.visible = true; }
      if (don.t > HAT) don.t = -1;
    };
    const now = { smile: 0, talk: 0, blink: 0, worry_brow: 0, worry_mouth: 0, brows_up: 0 }, all = {}; // a Blender face as it is now
    // A borrowed body's own bookkeeping: how it stands, and hands easing from pose to pose, round whatever is in the way.
    const stand = { lean: 0, turn: 0, tip: 0, shift: 0, sink: 0, roll: 0, hipTurn: 0, nod: 0, look: 0, rise: 0, pace: 0, go: 0, long: s.trot?.long || 0.21 }, life = { free: 0, thrust: 0, v: 0, side: 1, lean: 0 }, shown = [new Float32Array(10), new Float32Array(10)], shapes = ["relax", "relax"];
    if (flesh) arm.forEach(a => { a.goal = new Float32Array(10); a.last = new Float32Array(10); a.since = 9; a.was = a.from = null; });
    const route = k => s.ways?.[k] || VIA[k]; // somebody's own way in and out of a pose, or everybody's
    const glide = (a, i, dt) => {
      a.firm = a.sure ? Math.min(1, a.firm + dt / 0.8) : 0; if (own) flesh.arms[a.m > 0 ? 0 : 1].close = a.close = a.snug ? Math.min(1, a.close + dt / 0.5) : Math.max(0, a.close - dt / 0.35);
      const n = a.now, w = a.want, k = damp(8.5 + 90 * a.firm * a.firm * a.firm, dt);
      if (a.key !== a.was) { a.from = route(a.was)?.[i]; a.was = a.key; a.last.set(a.goal); a.since = 0; } a.goal.set(w); a.since += dt;
      const away = a.from && a.since < 0.22, v = away ? a.from : route(a.key)?.[i], to = away ? a.last : w, d = Math.hypot(n[0] - w[0], n[1] - w[1], n[2] - w[2]), q = !v ? 0 : away ? 1 : smooth(0.05, 0.20, d) * (1 - smooth(0.40, 0.75, a.since));
      const cap = s.slow ? Math.min(1, 1.5 * dt / Math.max(1e-6, k * Math.hypot(to[0] - n[0], to[1] - n[1], to[2] - n[2]))) : 1; // an old man's hands don't dart
      for (let j = 0; j < 10; j++) n[j] += (to[j] + (j < 3 && v ? v[j] * q * (j ? 1 : a.m) : 0) - n[j]) * k * cap;
    };
    const lips = s.lips || MOUTH_FOR, face = (n, set, k) => { const v = set[k] || set[first0(set)]; n.uvShift[0] = v[0]; n.uvShift[1] = v[1]; };
    // Flesh against cloth: how far out a point must be scaled from the body's middle to clear it by `room`. 1 is clear.
    const girth = g.girth, sq = 2.3, clear = (x, y, z, room) => {
      if (y > 0.40) return 1;
      const u = Math.abs(x) / (girth.w(y) + room), v = Math.abs(z) / ((z > 0 ? girth.f(y) : girth.b(y)) + room), q = Math.pow(u, sq) + Math.pow(v, sq);
      return q >= 1 || q < 1e-4 ? 1 : Math.pow(q, -1 / sq);
    };
    const thick = 0.034 * Math.sqrt(s.arm || 1) + 0.012, SW = [0, 0.3, -0.3, 0.6, 0.9, 1.2];
    const solve = (a, dt) => {
      const k = damp(8.5, dt), n = a.now, w = a.want, m = a.m;
      for (let i = 0; i < 10; i++) n[i] += (w[i] - n[i]) * k;
      if (a.shape !== a.was) { a.was = a.shape; a.hand.geometry = C.hand(a.shape, m); }
      const sx = a.up.position.x, sy = a.up.position.y, sz = a.up.position.z, fl = 0.075 / (Math.hypot(n[3], n[4], n[5]) || 1);
      let hx = n[0], hy = n[1], hz = n[2], ex = 0, ey = 0, ez = 0;
      for (let pass = 0; pass < 3; pass++) {
        // The wrist and the palm stay off the cloth.
        let q = clear(hx, hy, hz, 0.036); hx *= q; hz *= q;
        const px = hx + n[3] * fl, py = hy + n[4] * fl, pz = hz + n[5] * fl; q = clear(px, py, pz, 0.026) - 1; hx += px * q; hz += pz * q;
        let dx = hx - sx, dy = hy - sy, dz = hz - sz, l = Math.hypot(dx, dy, dz) || 1e-3;
        const len = clamp(l, 0.10, UPPER + FORE - 0.004);
        dx /= l; dy /= l; dz /= l; hx = sx + dx * len; hy = sy + dy * len; hz = sz + dz * len;
        const along = (UPPER * UPPER - FORE * FORE + len * len) / (2 * len), up = Math.sqrt(Math.max(0, UPPER * UPPER - along * along));
        // The elbow hangs on a circle about the line from shoulder to hand: p points where the pose wants it, o turns it outward.
        let bx = m * n[9], by = -1, bz = -0.55; const d = bx * dx + by * dy + bz * dz;
        bx -= d * dx; by -= d * dy; bz -= d * dz; l = 1 / (Math.hypot(bx, by, bz) || 1); bx *= l; by *= l; bz *= l;
        let ox = dy * bz - dz * by, oy = dz * bx - dx * bz, oz = dx * by - dy * bx; if (ox * m < 0) { ox = -ox; oy = -oy; oz = -oz; }
        const cut = turn => {
          const c = Math.cos(turn), i = Math.sin(turn);
          ex = sx + dx * along + (bx * c + ox * i) * up; ey = sy + dy * along + (by * c + oy * i) * up; ez = sz + dz * along + (bz * c + oz * i) * up;
          return Math.max(clear(ex, ey, ez, thick), clear(lerp(ex, hx, 0.35), lerp(ey, hy, 0.35), lerp(ez, hz, 0.35), thick), clear(lerp(ex, hx, 0.7), lerp(ey, hy, 0.7), lerp(ez, hz, 0.7), thick - 0.006));
        };
        if (!pass) {
          let best = 9, pick = 0;
          for (const turn of SW) { const v = cut(turn) + Math.abs(turn) * 0.01; if (v < best - 1e-4) { best = v; pick = turn; } }
          a.swing += (pick - a.swing) * (hooked ? damp(7, dt) : 1);
        }
        cut(a.swing);
        // Whatever of the forearm still cuts in, the hand carries out.
        if (pass < 2) for (const f of [0.7, 0.4]) { const x = lerp(ex, hx, f), y = lerp(ey, hy, f), z = lerp(ez, hz, f), v = clear(x, y, z, thick - 0.004) - 1; if (v > 0) { hx += x * v / f; hz += z * v / f; } }
      }
      aim(a.up, ex - sx, ey - sy, ez - sz); aim(a.fore, hx - ex, hy - ey, hz - ez);
      a.fore.position.x = ex; a.fore.position.y = ey; a.fore.position.z = ez;
      a.hand.position.x = hx; a.hand.position.y = hy; a.hand.position.z = hz;
      turnHand(a.hand, m, n[3], n[4], n[5], n[6], n[7], n[8]);
    };
    // Detail by distance: a plain figure stands in for the shadow when near, and for the whole person further off.
    const L = FAR[id], far = T.far({ skin: s.face.skin, wide: Math.min(1.12, s.body?.ch || 1), ...L }), rig = [], had = [];
    far.node.position.y = WAIST; add(body, far.node);
    if (own) { const k = s.tall / 1.72 / size; far.node.scale.x = far.node.scale.y = far.node.scale.z = k; far.node.position.y = WAIST * k + (sits ? sunk : 0); } // the plain figure is drawn 1.72 m tall
    if (s.seated) { stoolShape ||= C.clay().cyl({ r: 0.19, h: 0.06, sides: 9, at: [0, 0, 0], color: "#8a4b2a", id: 1 }).cyl({ r: 0.13, top: 0.05, h: 0.44, sides: 5, at: [0, -0.24, 0], color: "#5a2c18", id: 2 }).done(); add(far.node, node({ geometry: stoolShape, position: { x: 0, y: -0.17, z: 0 } })); }
    { const walk = n => { if (n === far.node) return; if (n.geometry) { rig.push(n); had.push(n.castShadow); } for (const k of n.children) walk(k); }; walk(body); }
    const parts = body.children.filter(n => n !== far.node);
    let detail = -1;
    const show = d => {
      const want = d < CLOSE ? 2 : d < (detail > 0 ? NEAR + 0.8 : NEAR - 0.8) ? 1 : d < GONE ? 0 : -2;
      if (want === detail) return; detail = want;
      for (const n of parts) n.visible = want > 0;
      far.show(want === 2 ? 0 : want === 1 ? 2 : want === 0 ? 1 : 0);
      for (let i = 0; i < rig.length; i++) rig[i].castShadow = want === 2 && had[i];
    };
    const me = {
      node: root, id, x: place.x, z: place.z, headY: (own ? flesh.chin + 0.14 - (sits ? sits.down : 0) : flesh ? flesh.chin + 0.145 * head.scale.y : HEADY + WAIST + drop + 0.145 * hs) * size, home: place, person: true, flesh, arm,
      get mood() { return mood; }, load: null, body,
      setMood(m) { if (BEARING[m]) mood = m; },
      setTalking(on) { if (on && !talking) { beat = 0; said = null; } talking = !!on; },
      lookAt(x, y, z) { if (x === null || x === undefined) look = null; else { seen.x = x; seen.y = y; seen.z = z; look = seen; } },
      gesture(name) { if (name === null) { gestureT = 0; return; } if (name === "talk" || !(flesh ? BORROWED : POSES)[name]) { const list = SAYS[mood]; name = list[Math.floor(rand() * list.length)]; } gesture = name; gestureT = 1.9; },
      setWalk(v) { walk = v; },
      // The hat out of the bag: `slowly` when somebody is watching him do it.
      wear(on, slowly) { if (!don || on && (don.on || don.t >= 0)) return; don.loose.visible = false; if (on && slowly) don.t = 0; else { don.t = -1; don.on = don.worn.visible = !!on; } },
      // Where the middle of a sole is in the market: 0 is the left one.
      foot: s.seated ? null : flesh?.model.at["foot.L"] !== undefined ? (i, out) => {
        const M = flesh.model, k = M.at["foot." + "LR"[i]], a = M.heads[k], c = M.heads[M.at["toe." + "LR"[i]]] || a, b = flesh.bones, m = body.world, x = (a[0] + c[0]) / 2, z = (a[2] + c[2]) / 2, o = k * 12;
        const X = b[o] * x + b[o + 2] * z + b[o + 3], Y = b[o + 4] * x + b[o + 6] * z + b[o + 7], Z = b[o + 8] * x + b[o + 10] * z + b[o + 11];
        for (let q = 0; q < 3; q++) out[q] = m[q] * X + m[4 + q] * Y + m[8 + q] * Z + m[12 + q];
      } : legs ? (i, out) => { const m = legs[i].sh.world; for (let q = 0; q < 3; q++) out[q] = m[4 + q] * -0.40 + m[8 + q] * 0.04 + m[12 + q]; } : null,
      // While PoWBoT is talking with somebody they do nothing else.
      attend(on) { engaged = !!on; },
      // Down on the ground, or up again: `onGround` in the cast says how.
      ground(on) { const g = s.onGround; if (!g || !!r.low2 === !!on) return; r.low2 = on ? { ...g, step: 0, pace: 0 } : null; me.headY += (on ? -1 : 1) * g.down * size; unseen = true; },
      get engaged() { return engaged; },
      // `tend(true)`: at the place of work, pick the tools up. `tend(false)`: put them down; `free` says when that is done.
      tend(on) { if (kit) kit.ask = !!on; },
      // For the dream (js/dream.js): at work where they stand, on whoever is looking; and bent forward to look into something, 0 to 1.
      mend(on) { if (kit) { mends = !!on; kit.going = 0; kit.down = !on; kit.out = on ? 0 : 1; hooked = false; } }, peer(v) { peers = v; },
      get free() { return !kit || kit.down; }, tools: kit?.node, get turn() { return kit && !kit.down && !kit.going ? r.turn : null; },
      // eyeD: metres to PoWBoT, whose eye is `bot`; d: metres to the camera.
      update(dt, t, eyeD, bot, d = 0) {
        if (own && Math.abs(me.x - root.position.x) + Math.abs(me.z - root.position.z) > 3) unseen = true;
        me.x = root.position.x; me.z = root.position.z;
        show(d);
        // Only a small figure till now, or set down somewhere else: a second goes by before anybody looks, so the hands are already where they belong.
        if (unseen && (detail > 0 || talking)) { unseen = false; for (let i = 0; i < 10; i++) me.update(0.1, t, eyeD, bot, d); }
        if (kit) {
          // Carried off somewhere else, or only a small figure far away: the tools are lying at the stall.
          const here = Math.abs(root.position.x - place.x) + Math.abs(root.position.z - place.z) < 6, want = mends || kit.ask && !engaged && !talking && here;
          if (!here) { kit.going = 0; kit.down = true; kit.out = 1; }
          else if (detail < 1) { kit.going = 0; kit.down = !want; kit.out = want ? 0 : 1; }
          else if (!kit.going && want === kit.down) { kit.going = want ? 1 : -1; kit.t = 0; }
          if (kit.going) {
            kit.t += dt; if (kit.t > kit.wait) kit.out = clamp(kit.out - kit.going * dt * 4);
            if (kit.t > kit.wait + 0.45) { kit.down = kit.going < 0; kit.going = 0; kit.out = kit.down ? 1 : 0; }
          }
          if (detail < 1 && !talking) lay(false);
        }
        if (detail < 1 && !talking) {
          unseen = own;
          far.body.rotation.z = Math.sin(t * 0.43 + place.z) * 0.03; far.body.rotation.y = Math.sin(t * 0.6 + place.x) * 0.12;
          pace += dt * walk * 5.4;
          for (let i = 0; i < 2; i++) { const sw = Math.sin(pace + i * PI) * walk; far.arms[i].rotation.x = s.seated ? -0.55 : legs || flesh ? sw * 0.5 : -0.75 + Math.sin(t * 1.7 + i * 2 + place.x) * 0.12; far.arms[i].rotation.z = (i ? -1 : 1) * 0.10; if ((legs || flesh) && far.legs?.[i]) far.legs[i].rotation.x = -sw * 0.5; }
          return;
        }
        r.rise = 0; r.bow = 0; r.twist = 0; r.sink = 0; r.gazing = false; r.fixed = false;
        // Hands: a gesture asked for, words, the mood's stance, or the day's work.
        gestureT -= dt;
        if (gestureT <= 0) gesture = null;
        if (talking && !gesture) {
          beat -= dt;
          if (beat <= 0) { const list = SAYS[mood], c = Math.floor(rand() * (list.length + 1)); said = c < list.length ? list[c] : null; beat = 1.3 + rand() * 1.6; life.v += 0.55 + beat * 0.12; life.side = -life.side; }
        } else if (!talking) said = null;
        // Called away from the stall, nobody stirs a pot that is not there.
        const at = s.seated && !sits || Math.abs(me.x - place.x) + Math.abs(me.z - place.z) < 6;
        const busy = kit ? !kit.down && !kit.going : at && !engaged && !look && !talking && mood === "neutral", stance = busy ? null : gesture || said;
        if (don?.t >= 0) { r.pose(s.rest, t); r.lock = true; if (don.t < 2.8) r.putOn(don.t); r.lock = false; }
        else if (kit?.going) { r.pose("hang", t); r.at = "put"; if (s.put) s.put(r, t); else r.setDown(); }
        else if (busy && walk < 0.05) { r.at = "work"; s.work(r, t + place.x + 60); /* everybody at their own point in the work, and never before its beginning */ }
        else { r.pose(s.keep ? s.rest : STAND[mood] || s.rest || "hang", t); r.lock = !!s.keep; if (stance || s.keep && STAND[mood]) r.pose(stance || STAND[mood], t); r.lock = false; }
        if (peers > 0) r.bow = 0.80 * peers;
        if (me.load) { r.lock = false; r.at = "load"; me.load(r, t, talking); } // something they carry about: a tin, a roll of banknotes
        // A stick stays in its hand; everything else is in the hand, on its way, or lying where it belongs.
        if (kit) for (const a of arm) if (a.tool && busy) a.shape = a.held || "grip";
        if (!hooked) { hooked = true; for (const a of arm) a.now.set(a.want); }
        // Body: breath, weight from foot to foot, how the mood sits.
        const w = BEARING[mood], ease = damp(5, dt), breath = Math.sin(t * 1.55 + place.x), sway = Math.sin(t * 0.43 + place.z);
        for (let i = 0; i < 4; i++) b[i] += (w[i] - b[i]) * ease;
        const laugh = mood === "laugh" ? Math.abs(Math.sin(t * 8.5)) * 0.010 : 0;
        chest.position.y = WAIST + breath * 0.0028 + laugh; bowed += (r.bow - bowed) * damp(4, dt); chest.rotation.x = (s.lean || 0) + b[2] + breath * 0.007 + bowed + (busy || kit?.going ? 0.05 : 0); twisted += (r.twist - twisted) * damp(4, dt); chest.rotation.y = twisted + (busy ? Math.sin(t * 0.6) * (r.twist ? 0.02 : 0.06) : sway * 0.03); chest.rotation.z = s.seated ? sway * 0.015 : sway * 0.022;
        if (!s.seated) { body.position.x = sway * 0.012; body.rotation.z = -sway * 0.010; }
        const lift = b[3] + r.rise + breath * 0.0022;
        if (!flesh) for (const a of arm) { a.up.position.y += (SHY + lift - a.up.position.y) * damp(10, dt); solve(a, dt); }
        // Head and eyes: who is being looked at, else the work, else round the market.
        let yaw = 0, pitch = 0;
        const target = r.fixed ? null : look || (bot && eyeD < 5.5 && glance > 0 ? bot : null);
        wanderAt -= dt;
        if (wanderAt <= 0) { wanderAt = 1.6 + rand() * 3.4; wander = (rand() - 0.5) * 1.2; glance = rand() < 0.45 ? 1 : 0; }
        if (target) {
          const dx = target.x - root.position.x, dz = target.z - root.position.z, dy = target.y - root.position.y - me.headY;
          yaw = clamp(turn(Math.atan2(dx, dz) - root.rotation.y - chest.rotation.y), -1.25, 1.25); pitch = clamp(-Math.atan2(dy, Math.hypot(dx, dz)), -0.55, 0.6);
          if (Math.abs(yaw) > 1.2) yaw = 0;
        } else if (r.gazing) { yaw = r.gx - twisted; pitch = r.gp; }
        else { yaw = wander; pitch = 0.03; }
        if (mood === "thinking" && !talking) { yaw += 0.35; pitch -= 0.22; }
        const nod = talking ? Math.sin(t * 5.1) * 0.035 + Math.sin(t * 3.3) * 0.02 : 0, hk = damp(6.5, dt), ek = damp(16, dt);
        const hy = yaw * 0.72, hp = pitch * 0.72;
        h.yaw += (hy - h.yaw) * hk; h.pitch += (hp + b[0] + nod - chest.rotation.x * 0.7 - h.pitch) * hk; h.roll += (b[1] + (talking ? Math.sin(t * 1.9) * 0.035 : 0) - h.roll) * hk;
        head.rotation.y = h.yaw; head.rotation.x = h.pitch; head.rotation.z = h.roll - chest.rotation.z;
        const E = T.eyeMove;
        h.ex += (clamp((yaw - h.yaw) * 13, -5, 5) - h.ex) * ek; h.ey += (clamp(-(pitch + b[0] - h.pitch - chest.rotation.x * 0.7) * 11, -3.2, 2.6) - h.ey) * ek;
        balls.uvShift[0] = -h.ex * E.du; balls.uvShift[1] = h.ey * E.dv;
        if (flesh) {
          still2 += (walk - still2) * damp(6, dt); pace += dt * (s.trot?.rate || 5.6) * (walk > 0.02 ? 0.55 + 0.45 * walk : 0);
          stand.lean = chest.rotation.x; stand.turn = chest.rotation.y - Math.sin(pace) * 0.10 * still2; stand.tip = chest.rotation.z - Math.sin(pace) * 0.018 * still2; stand.shift = sway * 0.016 * (1 - still2) + Math.sin(pace) * 0.012 * still2; stand.roll = sway * -0.018 * (1 - still2) + Math.sin(pace) * 0.035 * still2; stand.sink = 0.007 + (0.026 - Math.abs(Math.sin(pace)) * 0.020) * still2 - breath * 0.0008; stand.hipTurn = Math.sin(pace) * 0.10 * still2;
          stand.nod = h.pitch; stand.look = h.yaw; stand.tilt = h.roll; stand.rise = (b[3] + r.rise) * 6 + breath * 0.008; stand.pace = pace; stand.go = still2;
          { // Between jobs the whole body lives: weight goes from one foot to the other and stays a while, a point is made with the chest, a listener nods.
            const L = life, D = SK.move.drift, own = place.x * 3.1 + place.z; L.free += ((busy || kit?.going ? 0 : s.seated ? 0.45 : 1) - L.free) * damp(2.5, dt);
            L.v += (-46 * L.thrust - 8.5 * L.v) * dt; L.thrust += L.v * dt; L.lean += (clamp(D(t * 0.16, own) * 2.6, -1, 1) - L.lean) * damp(1.7, dt);
            const on = L.free, still = on * (1 - still2), words = on * (talking ? 1 : 0.35), side = L.lean, sideways = D(t * 0.31, own + 7), turned = (sideways * 0.055 + L.side * L.thrust * 0.9 * (talking ? 1 : 0)) * still, heard = engaged && !talking ? Math.max(0, Math.sin(t * 5.2)) * smooth(0.1, 0.5, D(t * 0.6, own + 3)) * 0.075 * on : 0;
            stand.shift += side * 0.022 * still; stand.roll -= side * 0.040 * still; stand.hipTurn += side * 0.05 * still; stand.tip += side * 0.026 * still; stand.sink += Math.abs(side) * 0.004 * still;
            stand.turn += turned; stand.look -= turned * 0.8; stand.lean += (L.thrust * 0.75 + D(t * 0.4, own + 11) * 0.018) * words; stand.nod += L.thrust * 0.9 * words + heard - side * 0.01; stand.tilt += (D(t * 0.5, own + 5) * 0.045 - side * 0.02) * on; stand.rise += D(t * 0.27, own + 13) * 0.05 * words;
          }
          for (let i = 0; i < 2; i++) {
            const a = arm[i], n = shown[i]; glide(a, i, dt); n.set(a.now); shapes[i] = a.shape;
            if (still2 > 0.02 && a.key === "hang" && !a.snug) { const sw = Math.sin(pace - 0.30 + (i ? 0 : PI)), late = Math.sin(pace - 0.95 + (i ? 0 : PI)); n[2] += (sw * 0.17 - 0.02) * still2; n[1] += (Math.max(0, late) * 0.055 + Math.max(0, -sw) * 0.018) * still2; n[0] += a.m * (0.03 - Math.max(0, late) * 0.035) * still2; n[5] += late * 0.25 * still2; }
          }
          if (r.low2) stand.sit = r.low2; else if (!sits) stand.sit = null;
          if (sits) { // he turns on his stool with small steps, and the stool stays as it is
            stand.sit = sits; stand.shift *= 0.3; stand.roll *= 0.3; const turned = Math.abs(turn(root.rotation.y - faced)) / Math.max(dt, 1e-3); faced = root.rotation.y;
            sits.step += (clamp(turned * 0.9) - sits.step) * damp(8, dt); sits.pace += dt * 10; if (stool) stool.rotation.y = (place.yaw || 0) - root.rotation.y;
          }
          sunk2 += (r.sink - sunk2) * damp(5, dt); stand.sink += sunk2; flesh.drive(stand, shown, shapes, dt); if (don?.t >= 0) putting(dt); if (r.after) { r.after(); r.after = null; }
        }
        if (kit) { lay(true); if (r.turn) { r.turn.at = null; if (busy && s.lie && detail === 2) { updateWorld(root); const a = kit.tools[0]; held(a); const F = s.lie, G = a.grip, x = F[12] + F[8] * 0.15, y = F[13] + F[9] * 0.15, z = F[14] + F[10] * 0.15; r.turn.at = [0, 1, 2].map(i => G[i] * x + G[4 + i] * y + G[8 + i] * z + G[12 + i]); } } }
        // Lids and lips.
        blinkAt -= dt; blink -= dt;
        if (blinkAt <= 0) { blinkAt = rand() < 0.2 ? 0.25 : 1.8 + rand() * 3.6; blink = 0.12; }
        const ek2 = s.eyesFor?.[mood] || EYES_FOR[mood];
        if (!own) face(eyes, g.head.eyes.shifts, blink > 0 && ek2 !== "laugh" ? "blink" : ek2);
        if (talking) { syllable -= dt; if (syllable <= 0) { syllable = 0.07 + rand() * 0.09; const c = rand(); mouth = c < 0.40 ? "talkA" : c < 0.70 ? "talkB" : lips[mood] || MOUTH_FOR[mood]; } }
        else mouth = lips[mood] || MOUTH_FOR[mood];
        if (!own) face(lower, g.head.lower.shifts, mouth);
        else {
          const want = FACES[mood], quick = damp(28, dt), slow = damp(9, dt), say = !talking ? 0 : mouth === "talkA" ? 0.95 : mouth === "talkB" ? 0.45 : 0.08;
          for (const k in now) now[k] += ((want[k] || 0) * (k === "smile" && talking ? 0.65 : 1) - now[k]) * slow;
          spoken += (say - spoken) * damp(20, dt); lids += ((blink > 0 ? 1 : 0) - lids) * quick;
          for (const k in now) all[k] = now[k];
          all.talk = Math.min(1, now.talk + spoken); all.blink = Math.max(now.blink, lids, s.eyes || 0);
          all.look_left = Math.max(0, h.ex / 5); all.look_right = Math.max(0, -h.ex / 5); all.look_up = Math.max(0, h.ey / 3.2); all.look_down = Math.max(0, -h.ey / 3.2);
          flesh.face(all);
        }
        if (legs) {
          pace += dt * walk * 5.4;
          still2 += ((walk > 0.05 ? 1 : 0) - still2) * damp(8, dt);
          for (let i = 0; i < 2; i++) { const p = pace + i * PI, sw = Math.sin(p) * 0.62 * still2; legs[i].th.rotation.x = -sw - 0.05 * still2; legs[i].sh.rotation.x = (0.08 + Math.max(0, Math.cos(p)) * 0.95) * still2; }
          body.position.y = drop + Math.abs(Math.cos(pace)) * 0.022 * still2 - 0.012 * still2;
          if (still2 > 0.1) for (const a of arm) { const sw = Math.sin(pace + (a.m > 0 ? PI : 0)); if (!stance) { a.want[2] = 0.05 + sw * 0.16 * still2; a.want[1] = -0.15 + Math.max(0, sw) * 0.04; } }
        }
      }
    };
    if (s.hidden) root.visible = false;
    return me;
  };
  // Filled when the first head is made.
  Object.defineProperty(T, "eyeMove", { get: () => T.eyePaint() });
  SK.cast = { CAST, person, POSES, BORROWED, VIA, BEARING, EYES_FOR, MOUTH_FOR, aim, turnHand };
})();
