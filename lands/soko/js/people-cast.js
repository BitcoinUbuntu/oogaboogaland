// The named cast: who they are to look at, what their hands do all day, and the rig that lets them stand, work, look and
// talk. Arms are solved from the hand: a pose says where the hands go and how they turn, and the elbows follow.
(() => {
  "use strict";
  const SK = window.SK, { node, add, hex, clamp, lerp, smooth, damp, turn, random } = SK.math, C = SK.clay, T = SK.tailor, Fa = SK.faces;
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
  const CAST = {
    ziada: {
      tall: 1.66, stall: "ziada",
      shape: { jaw: 0.99, cheek: 1.07, noseW: 1.04, noseH: 0.92, chin: 0.96, lip: 1.0, brow: 0.6 },
      face: { skin: "#7a4a30", age: 0.62, brow: { color: "#a39aa4", thick: 3.6, arch: 3.2, y: 17 }, eye: { w: 15.6, tilt: 0.2, open: 1.0, lash: 0.7 }, nose: { w: 1.02 }, lip: { full: 1.0, color: "#93453c" } },
      ear: { lobe: lobe(0.012, GOLD) },
      head(c, H) {
        T.hair(c, H, { line: T.hairline({ front: 0.80, temple: 0.72, burn: 0.47 }), off: 0.006, rough: 0.0012, color: grey });
        T.headscarf(c, H, { tile: T.print("waves"), color: "#138c8c", trim: "#ffd37a", front: 0.79, back: 0.30 });
        // Spectacles of her own making: two lenses from two different lives, the bridge bound in red wire.
        T.specs(c, H, { color: "#d08a2e", r: 0.0305, wire: 0.0030, dy: 0.001, out: 0.010, odd: { r: 0.0275, sides: 8, flat: 1.0, color: "#2b7f8c" }, bound: "#e8432e" });
        // A flat pencil pushed through the wrap over one ear.
        const e = H(1.12, 0.74, [0, 0, 0], 0.024);
        c.group({ at: e, rot: [1.18, 0.10, 0.10] }, g => g.cyl({ r: 0.0068, h: 0.135, sides: 6, color: "#e8432e", id: 107 }).cyl({ r: 0.0066, top: 0.0012, h: 0.022, sides: 6, at: [0, 0.078, 0], color: "#ffe3b0", id: 108 }).cyl({ r: 0.0072, h: 0.014, sides: 6, at: [0, -0.066, 0], color: STEEL, id: 109 }));
      },
      // A borrowed body (js/people-body.js) in clothes cut by tools/body.mjs; here only the small hard things on them.
      borrowed: { size: 0.945 },
      trim({ on, bone, tie }) {
        const brass = "#e0a43a", bib = bone("spine01")[1] - 0.012;
        tie("spine01", c => {
          for (const m of [-1, 1]) { const p = on(m * 0.073, bib - 0.012); c.cyl({ r: 0.0125, h: 0.008, sides: 12, at: p.at, rot: [PI / 2 + p.rot[0], p.rot[1], 0], color: brass, id: 88 }); }
          // A pencil and a pen, clipped in the pocket.
          const a = on(0.030, bib - 0.046).at, b = on(-0.022, bib - 0.046).at;
          c.group({ at: [a[0], a[1] + 0.014, a[2] + 0.002], rot: [-0.06, 0, -0.06] }, g => g.cyl({ r: 0.0066, h: 0.062, sides: 8, color: "#e8432e", id: 89 }).box({ size: [0.004, 0.040, 0.004], at: [0, 0.008, 0.008], color: STEEL, id: 92 }));
          c.group({ at: [b[0], b[1] + 0.016, b[2] + 0.002], rot: [-0.06, 0, 0.07] }, g => g.cyl({ r: 0.0050, h: 0.070, sides: 6, color: "#f7c948", id: 90 }).cyl({ r: 0.0050, top: 0.0008, h: 0.016, sides: 6, at: [0, 0.043, 0], color: CREAM, id: 91 }));
        });
        // Her watch, on the left.
        { const w = bone("wrist.L"), e = bone("lowerarm01.L"), k = 0.13, d = [0, 1, 2].map(i => w[i] - e[i]), l = Math.hypot(...d);
          tie("lowerarm02.L", c => c.group({ at: d.map((v, i) => w[i] - v * k), rot: [-Math.acos(clamp(-d[1] / l, -1, 1)), Math.atan2(d[0], d[2]), 0] }, g => { g.lathe({ points: [[0.0315, -0.009], [0.0345, -0.009], [0.0345, 0.009], [0.0315, 0.009]], sharp: true, sides: 16, color: "#5a3a2a", id: 141 }); g.group({ rot: [0, 0.5, 0] }, f => f.cyl({ r: 0.0185, h: 0.010, sides: 14, at: [0, 0, 0.035], rot: [PI / 2, 0, 0], color: STEEL, id: 142 }).cyl({ r: 0.0145, h: 0.012, sides: 14, at: [0, 0, 0.035], rot: [PI / 2, 0, 0], color: CREAM, id: 143 })); })); }
        // Work shoes.
        for (const [s, m] of [["L", 1], ["R", -1]]) { const f = bone("foot." + s); tie("foot." + s, c => c.group({ at: [f[0], 0, f[2] - 0.030], rot: [0, m * 0.12, 0], scale: 1.06 }, g => T.shoe(g, 0, { color: "#4a332c", sole: "#2a2028", lace: GOLD }))); }
        // A rag hanging out of the back pocket.
        const q = on(-0.085, bone("root")[1] + 0.045, -1);
        if (q) tie("root", c => c.surf({ at: (u, v, o) => { o[0] = q.at[0] - u * (0.026 + 0.012 * v); o[1] = q.at[1] - v * 0.19; o[2] = q.at[2] - 0.010 - 0.010 * v - Math.sin(u * 3 + v * 2) * 0.006; return o; }, us: steps(-1, 1, 6), vs: [0, 0.2, 0.4, 0.6, 0.76, 0.77, 0.9, 0.91, 1], color: (u, v) => v > 0.765 && v < 0.905 ? "#ffd9a0" : "#c93a34", both: true, id: 93 }));
      },
      tool: {
        R: c => c.cyl({ r: 0.0145, top: 0.012, h: 0.090, sides: 8, at: [0.030, -0.082, 0.005], rot: [PI / 2, 0, 0], color: "#e8432e", id: 150 }).cyl({ r: 0.0042, h: 0.105, sides: 6, at: [0.030, -0.082, 0.100], rot: [PI / 2, 0, 0], color: STEEL, id: 151 }),
        // Whatever she is mending: the inside of a small radio.
        L: c => c.box({ size: [0.034, 0.080, 0.118], bevel: 0.006, at: [-0.036, -0.088, 0.004], color: "#1f8f86", id: 152 }).box({ size: [0.006, 0.066, 0.100], at: [-0.054, -0.088, 0.004], color: "#2b2430", id: 153 }).cyl({ r: 0.021, h: 0.010, sides: 14, at: [-0.057, -0.088, 0.026], rot: [0, 0, PI / 2], color: STEEL, id: 154 }).box({ size: [0.008, 0.030, 0.026], at: [-0.058, -0.088, -0.026], color: "#f2b134", id: 155 })
      },
      holds: { L: "cup" },
      work(r, t) {
        const k = t % 9, tw = k < 6 ? Math.sin(t * 5) * 0.45 : 0;
        r.set(1, 0.038, -0.318, 0.337, -0.706, 0.143, 0.637, -0.054, 0.947, -0.22, "cup", 0.70); r.set(-1, 0.114, -0.147 + Math.sin(t * 5) * 0.003, 0.298, -0.435, -0.513, 0.524, -0.731 + tw * 0.3, -0.507, tw, "grip", 1.11);
        r.gaze(0.03, 0.46);
      }
    },
    chiso: {
      tall: 1.42, headSize: 1.14, headDown: 0.030,
      shape: { jaw: 0.90, chin: 0.92, cheek: 1.02, noseW: 0.95, noseH: 0.78, brow: 0.5, temple: 1.02 },
      face: { skin: "#8a5534", age: 0, brow: { color: "#2b1c22", thick: 4.0, arch: 3.0, y: 17.5 }, eye: { w: 16.4, tilt: 0.8, open: 1.08 }, nose: { w: 0.92 }, lip: { full: 0.95 }, mouthW: 0.95, gap: true },
      head(c, H) {
        T.hair(c, H, { line: T.hairline({ front: 0.76, temple: 0.74 }), off: 0.0025, color: mix("#8a5534", "#1d1220", 0.72), id: HAIR });
        const at = T.hair(c, H, { line: a => 0.80 - 0.10 * smooth(0.9, 2.6, Math.abs(a)), off: 0.020, rough: 0.0042, curl: 1.4, edge: 0.05, color: "#2b1f29", id: HAIR + 1 });
        for (const [a, v] of [[-0.6, 0.3], [0.2, 0.42], [0.9, 0.3], [-0.2, 0.7], [1.7, 0.4], [-1.6, 0.4], [2.6, 0.4], [-2.5, 0.5]]) c.stroke({ at, pts: [[a, v], [a + 0.12, v + 0.05], [a + 0.24, v]], w: 0.004, color: "#5b4654", lift: 0.004, id: HAIR + 1 });
      },
      body: { ch: 0.94, sh: 0.90, wa: 1.0, hp: 0.98 }, arm: 0.84,
      sleeve: { len: 0.235, loose: 0.030, color: "#f6b52b", cuff: "#127a4b", cuffW: 0.028, folds: [[[-0.7, -0.10], [0, -0.13], [0.7, -0.09]]] },
      fore: bangles(["#e8432e", "#f6b52b", "#127a4b"]),
      dress(c, B, s) {
        const F = B.off((a, y) => 0.014 * clamp((0.43 - y) * 12) + Math.max(0, 0.25 - y) * 0.07 + Math.sin(a * 5) * 0.004 * clamp(0.2 - y));
        const stripe = a => (Math.floor((a + PI * 4) / (PI / 6)) & 1) ? "#127a4b" : "#1b9a5f";
        for (let i = 0; i < 12; i++) c.surf({ at: F, us: steps(-PI + i * PI / 6, -PI + (i + 1) * PI / 6, 3), vs: T.rows(-0.26, 0.42), color: i & 1 ? "#127a4b" : "#1fa869", id: 60 });
        c.stroke({ at: F, pts: steps(-PI, PI, 14).map(a => [a, -0.25]), w: 0.026, w0: 1, w1: 1, color: "#f6b52b", id: 61, steps: 2 });
        T.neckline(c, B, s.skin, { dip: 0.352, wide: 0.75, trim: "#f6b52b", trimW: 0.024 });
        const p = SK.clay.paint(96, 96, (q, w, h) => SK.kit.letter(q, "10", 2, 6, w - 4, h - 10, { color: "#fff6e0", edge: "#10402c", line: 0.16 }));
        c.surf({ at: (a, y, out) => F(a, y, out).map((v, i) => i === 2 ? out[2] = v + 0.004 : v), us: steps(-0.52, 0.52, 8), vs: steps(0.05, 0.24, 4), uv: (a, y, out) => { out[0] = lerp(p.u0, p.u1, (a + 0.52) / 1.04); out[1] = lerp(p.v1, p.v0, (y - 0.05) / 0.19); }, id: 60 });
        c.surf({ at: (a, y, out) => { F(a, y, out); out[2] -= 0.005; return out; }, us: steps(PI - 0.62, PI + 0.62, 8), vs: steps(0.0, 0.26, 4), uv: (a, y, out) => { out[0] = lerp(p.u0, p.u1, (a - PI + 0.62) / 1.24); out[1] = lerp(p.v1, p.v0, y / 0.26); }, id: 60 });
        // Messenger bag: a strap across, and the bag on the hip.
        const S = (u, v, out) => { const a = lerp(-0.95, 1.55, u), k = u; B(a, lerp(0.395, -0.09, Math.pow(k, 0.9)), out, 0.026 + 0.02 * k); return out; };
        const S2 = (u, v, out) => { B(lerp(-0.95, -PI - 1.55 + PI * 0 , u), lerp(0.395, -0.09, u), out, 0.024 + 0.02 * u); return out; };
        c.stroke({ at: S, pts: steps(0, 1, 6).map(u => [u, 0]), w: 0.032, w0: 1, w1: 1, color: "#6b3a22", id: 160, lift: 0.004 });
        c.stroke({ at: S2, pts: steps(0, 1, 6).map(u => [u, 0]), w: 0.032, w0: 1, w1: 1, color: "#6b3a22", id: 160, lift: 0.004 });
        c.box({ size: [0.085, 0.19, 0.25], bevel: 0.02, at: [0.235, -0.175, 0.0], rot: [0, 0.05, 0.08], color: "#c9702c", id: 161 });
        c.box({ size: [0.020, 0.115, 0.262], at: [0.283, -0.135, 0.0], rot: [0, 0.05, 0.08], color: "#e08a3c", id: 162 });
        c.box({ size: [0.012, 0.035, 0.04], at: [0.292, -0.185, 0.0], rot: [0, 0.05, 0.08], color: GOLD, id: 163 });
        c.box({ size: [0.05, 0.07, 0.10], at: [0.23, -0.06, 0.05], rot: [0.2, 0, 0.08], color: CREAM, id: 164 }).box({ size: [0.03, 0.07, 0.08], at: [0.24, -0.055, -0.04], rot: [-0.15, 0, 0.1], color: "#ff7d6b", id: 165 });
      },
      legs: { color: "#22315e", skin: "#8a5534", hem: 0.43, sock: "#fff1d6", shoe: { color: "#e8432e", sole: "#fff6e6", lace: "#fff6e6" } },
      rest: "bag",
      work(r, t) { r.set(1, 0.16, -0.02, 0.16, -0.25, -0.75, 0.4, -0.8, 0, -0.3, "grip", 0.7); r.set(-1, 0.24, -0.15 + Math.sin(t * 1.3) * 0.01, 0.06, 0, -1, 0.15, -1, 0, 0.1, "relax", 0.4); }
    },
    kito: {
      tall: 1.70, seated: 0.45,
      shape: { wide: 0.97, jaw: 0.96, cheek: 1.05, temple: 1.0, noseW: 1.12, noseH: 1.1, chinOut: 0.002, crown: 0.97 },
      face: { skin: "#5a3724", age: 1, brow: { color: "#efe8e0", thick: 6.6, arch: 2.2, bushy: true, y: 15.5 }, eye: { w: 14.4, tilt: -1.1, open: 0.84 }, nose: { w: 1.14 }, lip: { full: 0.72 },
        beardArt(c, l, m) { const w = "#f1ebe2"; c.fillStyle = w; c.beginPath(); c.moveTo(-70, 90); c.lineTo(-60, 88); c.quadraticCurveTo(-46, 84, -36, 70); c.quadraticCurveTo(-28, 58, -29, 48); c.quadraticCurveTo(-24, 34, 0, 33); c.quadraticCurveTo(24, 34, 29, 48); c.quadraticCurveTo(28, 58, 36, 70); c.quadraticCurveTo(46, 84, 60, 88); c.lineTo(70, 90); c.lineTo(70, 0); c.lineTo(-70, 0); c.fill(); blob(c, [[-33, 62], [-22, 74], [-7, 79], [0, 76], [7, 79], [22, 74], [33, 62], [26, 60], [12, 66], [0, 67], [-12, 66], [-26, 60]], w); blob(c, [[-7, 45], [0, 47], [7, 45], [4, 34], [0, 31], [-4, 34]], w); } },
      head(c, H) {
        T.hair(c, H, { line: a => lerp(0.79, 0.24, smooth(0.95, 2.5, Math.abs(a))) - 0.2 * smooth(0.85, 1.1, Math.abs(a)) * (1 - smooth(1.2, 1.6, Math.abs(a))), off: 0.007, rough: 0.0018, color: "#efe8e0", shape: (a, t) => lerp(1, 0.0, smooth(0.74, 0.86, t)) });
        // The bare crown.
        c.surf({ at: H.off(0.0024), us: steps(-PI, PI, 24), vs: [0.80, 0.85, 0.9, 0.94, 0.97, 0.99, 1], vMin: 0, vMax: 1, color: "#5a3724", id: HEADSKIN });
        // An embroidered cap, worn a little back.
        const K = (a, v, out) => { H(a, 0.80 - 0.05 * Math.cos(a + PI) + 0.0, out, 0.010, 0); const y0 = out[1], x = out[0], z = out[2]; out[0] = x * lerp(1, 0.93, v); out[2] = (z + 0.008) * lerp(1, 0.93, v) - 0.008; out[1] = y0 + v * 0.062; return out; };
        c.surf({ at: K, us: steps(-PI, PI, 28), vs: [0, 0.3, 0.7, 1], color: (a, v) => "#9c2f3f", id: 170 });
        c.surf({ at: (a, v, out) => { K(a, 1, out); const k = 1 - v; out[0] *= k; out[2] = (out[2] + 0.008) * k - 0.008; out[1] = lerp(out[1], H.long * 0.3 * 0.80 + 0.012 + 0.062, v) + Math.sin(k * PI / 2) * 0 + (1 - k * k) * 0.007; return out; }, us: steps(-PI, PI, 28), vs: [0, 0.35, 0.7, 1], color: "#b23a48", id: 171 });
        for (let i = 0; i < 18; i++) { const a = i / 18 * PI * 2; c.stroke({ at: K, pts: [[a - 0.13, 0.28], [a, 0.74], [a + 0.13, 0.28]], w: 0.0055, w0: 1, w1: 1, color: GOLD, id: 172, steps: 3 }); }
        for (const v of [0.12, 0.90]) c.stroke({ at: K, pts: steps(-PI, PI, 14).map(a => [a, v]), w: 0.006, w0: 1, w1: 1, color: "#fff1d6", id: 173, steps: 2 });
        const at = T.beard(c, H, { top: [[0, 0.075], [0.36, 0.10], [0.50, 0.24], [0.62, 0.285], [0.9, 0.33], [1.2, 0.44], [1.45, 0.52]], off: 0.021, rough: 0.0034, drop: 0.030, jut: 0.012, wide: 1.42, color: "#f1ebe2" });
        for (const a of [-0.9, -0.55, -0.22, 0.12, 0.45, 0.8]) c.stroke({ at, pts: [[a, 0.85], [a * 0.9 + 0.04, 0.5], [a * 0.8, 0.15]], w: 0.004, color: "#a89fae", lift: 0.0025, id: HAIR });
        T.specs(c, H, { color: "#3a2a30", r: 0.0300, wire: 0.0027, dy: 0.002, out: 0.010, flat: 0.98 });
      },
      body: { ch: 0.95, sh: 0.95, wa: 0.98, back: 0.016, belly: 0.010 }, arm: 0.88, lean: 0.14,
      sleeve: { len: UPPER + 0.225, loose: 0.013, color: "#f6efe0", cuff: "#ffffff" },
      dress(c, B, s) {
        T.cloth(c, B, { color: "#f6efe0", id: 60, y0: -0.16 });
        T.placket(c, B, { color: "#fffaf0", buttons: [0.30, 0.355], y0: 0.2 });
        T.collar(c, { color: "#fffaf0", gap: 0.22 });
        const at = openFront(c, B, { gap: [[-0.17, 0.05], [0.10, 0.06], [0.22, 0.26], [0.33, 0.62], [0.41, 1.0]], y0: -0.17, y1: 0.405, off: 0.013, color: "#8a4a2c", trim: "#6b3420", hem: "#6b3420" });
        for (const y of [-0.10, -0.03, 0.04, 0.10]) c.cyl({ r: 0.008, h: 0.006, sides: 9, at: B(0.10, y, [0, 0, 0], 0.017), rot: [PI / 2, 0, 0], color: GOLD, id: 88 });
        c.stroke({ at: B.off(0.013), pts: [[0.42, 0.02], [0.62, 0.025], [0.84, 0.02]], w: 0.014, w0: 1, w1: 1, color: "#6b3420", id: 124, lift: 0.004 });
        c.tube({ path: steps(0, 1, 8).map(k => { const p = B(lerp(0.10, 0.60, k), 0.045 - Math.sin(k * PI) * 0.045, [0, 0, 0], 0.022); return p; }), r: 0.0030, sides: 5, color: GOLD, id: 125 });
      },
      lower: c => {
        // Seated: thighs along the stool, shins to the ground 0.80 below the hips' own height.
        const drop = WAIST - 0.13 - 0.45, col = "#4b4f63", skin = "#5a3724";
        c.surf({ at: loft({ w: [[0.74, 0.165], [0.82, 0.172], [0.97, 0.150]], f: [[0.74, 0.13], [0.84, 0.13], [0.97, 0.115]], b: [[0.74, 0.13], [0.84, 0.128], [0.97, 0.10]] }), us: steps(-PI, PI, 18), vs: [0.74, 0.79, 0.85, 0.91, 0.97], color: col, id: 95 });
        for (const m of [-1, 1]) {
          c.tube({ path: [[m * 0.085, 0.815, 0.02], [m * 0.115, 0.822, 0.20], [m * 0.135, 0.835, 0.36], [m * 0.137, 0.825, 0.415], [m * 0.137, 0.785, 0.44]], r: [0.086, 0.080, 0.070, 0.064, 0.055], sides: 12, color: col, id: 96 });
          c.tube({ path: [[m * 0.137, 0.830, 0.40], [m * 0.137, 0.76, 0.425], [m * 0.137, drop + 0.26, 0.40], [m * 0.137, drop + 0.09, 0.385]], r: [0.045, 0.064, 0.060, 0.062], sides: 12, color: col, id: 96 });
          c.group({ at: [m * 0.137, drop, 0.40] }, g => T.shoe(g, 0, { color: "#3a2620", sole: "#1f1820", lace: "#8a5a3a" }));
        }
        c.cyl({ r: 0.17, top: 0.18, h: 0.05, sides: 18, at: [0, 0.725, 0], color: "#a8623a", id: 180 });
        for (let i = 0; i < 3; i++) { const a = i / 3 * PI * 2 + 0.5; c.tube({ path: [[Math.cos(a) * 0.11, 0.71, Math.sin(a) * 0.11], [Math.cos(a) * 0.17, drop, Math.sin(a) * 0.17]], r: [0.022, 0.018], color: "#7a4228", id: 181 }); }
      },
      rest: "knees",
      work(r, t) {
        const k = t % 7, reach = smooth(1, 1.8, k) * (1 - smooth(4.6, 5.4, k)), hop = reach * (Math.floor(k * 2.4) % 3) * 0.07;
        r.set(1, 0.16, -0.10, 0.30, -0.4, -0.35, 0.8, -0.2, -0.9, 0, "relax", 0.5);
        r.set(-1, lerp(0.17, 0.02 + hop, reach), lerp(-0.09, -0.02 + Math.sin(k * 7.5) * 0.02 * reach, reach), lerp(0.28, 0.44, reach), -0.1, -0.75, 0.6, -0.1, -0.5, -0.8, reach > 0.3 ? "pinch" : "relax", 0.6);
        r.gaze(0.05 - hop, 0.50);
      }
    },
    njeri: {
      tall: 1.67, stall: "njeri",
      shape: { jaw: 0.93, chin: 0.88, cheek: 1.05, noseW: 0.98, noseH: 0.95, brow: 0.6, lip: 1.05 },
      face: { skin: "#94593a", age: 0.12, brow: { color: "#2b1a20", thick: 4.0, arch: 4.0, y: 16.5 }, eye: { w: 16.2, tilt: 1.7, open: 1.06, lash: 1 }, nose: { w: 0.96 }, lip: { full: 1.0, color: "#a8433f" } },
      ear: { lobe: lobe(0.019, GOLD) },
      head(c, H) {
        T.hair(c, H, { line: T.hairline({ front: 0.775, temple: 0.72, burn: 0.50 }), off: 0.004, color: "#2b1c25" });
        T.headscarf(c, H, { tile: T.print("dots"), color: "#e8432e", trim: "#ffb52e", front: 0.80, back: 0.30, lift: (a, t) => 0.030 * smooth(1.2, 3, Math.abs(a)) * smooth(0.45, 0.8, t) });
      },
      body: { ch: 0.94, sh: 0.92, wa: 0.96, hp: 1.06, bust: 0.026 }, arm: 0.93,
      sleeve: { len: 0.225, loose: 0.013, color: "#ffd9a0", cuff: "#fff1d6", cuffW: 0.034, folds: [[[-0.7, -0.09], [0, -0.115], [0.6, -0.10]], [[-0.3, -0.15], [0.3, -0.165], [0.9, -0.15]]] },
      fore: bangles([GOLD, "#e8432e", GOLD]),
      dress(c, B, s) {
        T.cloth(c, B, { color: "#ffd9a0", id: 60, y0: -0.04 });
        T.neckline(c, B, s.skin, { dip: 0.335, wide: 0.8 });
        T.collar(c, { color: "#fff1d6", gap: 0.55, low: 0.415, spread: 0.082 });
        T.apron(c, B, { color: "#1f9a5b", trim: "#12693f", pocket: "#27b56d" });
        T.fold(c, B, [[1.15, 0.05], [1.3, 0.12], [1.5, 0.2]]); T.fold(c, B, [[-1.2, 0.06], [-1.35, 0.13], [-1.5, 0.2]]);
        beads(c, B, { n: 44, front: 0.360, back: 0.43, r: 0.0060, colors: ["#e8432e", "#fff1d6", "#1f9a5b"] });
        // Notebook and pen in the apron pocket.
        const p = B(-0.34, -0.10, [0, 0, 0], 0.036); c.box({ size: [0.055, 0.08, 0.012], at: p, rot: [0.1, -0.3, 0.12], color: "#ffe9b8", id: 88 }).cyl({ r: 0.0045, h: 0.09, sides: 6, at: [p[0] + 0.045, p[1], p[2] + 0.004], rot: [0, 0, -0.1], color: "#2a4fd0", id: 89 });
      },
      lower: c => T.skirt(c, { color: "#7a2f6b", hip: 1.06, skin: "#94593a", hem: 0.30, shoe: { kind: "sandal", color: "#5a2f22" } }),
      rest: "hip",
      work(r, t) {
        // Weigh in one hand, bag in the other.
        const k = t % 6.4, a = smooth(0.2, 0.9, k) * (1 - smooth(2.0, 2.7, k)), b = smooth(2.6, 3.2, k) * (1 - smooth(4.4, 5.2, k)), bob = Math.sin(t * 5.5) * 0.012 * a * (1 - b);
        r.set(-1, lerp(lerp(0.22, 0.27, a), 0.03, b), lerp(lerp(0.02, 0.20 + bob, a), 0.16, b), lerp(0.30, 0.28, a), lerp(0.1, -0.5, b), lerp(-0.4, 0.05, Math.max(a, b)), 0.9, 0, lerp(-0.6, 0.98, a), lerp(-0.4, 0, a), k > 0.4 && k < 5 ? "relax" : "flat", 0.7);
        r.set(1, 0.09, 0.03 + b * 0.02, 0.27, -0.6, 0.0, 0.7, -0.4, -0.1, -0.8, "grip", 0.8);
        r.gaze(lerp(-0.25, 0.05, b), 0.36);
      }
    },
    vusi: {
      tall: 1.80, stall: "vusi",
      shape: { jaw: 1.10, chin: 1.12, cheek: 1.0, wide: 1.02, noseW: 1.12, lip: 1.0, brow: 1.2 },
      face: { skin: "#6b412a", age: 0.12, brow: { color: "#1f141b", thick: 6.0, arch: 1.4 }, eye: { w: 15.4, tilt: 0.3, open: 0.98 }, nose: { w: 1.12 }, lip: { full: 1.0 },
        beardArt(c, l, m) { const k = mix("#6b412a", "#1d1220", 0.80); blob(c, [[-30, 60], [-24, 73], [-8, 79.5], [0, 77], [8, 79.5], [24, 73], [30, 60], [33, 40], [22, 22], [70, 10], [70, -10], [-70, -10], [-70, 10], [-22, 22], [-33, 40]], k); blob(c, [[-24, 60], [-15, 70], [0, 71.5], [15, 70], [24, 60], [21, 48], [10, 42], [0, 41], [-10, 42], [-21, 48]], "#6b412a"); blob(c, [[-6, 43], [0, 45], [6, 43], [5, 30], [-5, 30]], k); } },
      ear: { lobe: stud(STEEL) },
      head(c, H) {
        T.hair(c, H, { line: T.hairline({ front: 0.77 }), off: 0.004, color: "#241820" });
        T.beard(c, H, { top: [[0, 0.075], [0.45, 0.08], [0.62, 0.155], [0.9, 0.22], [1.2, 0.36], [1.42, 0.50]], off: 0.0075, rough: 0.0014, wide: 1.40, color: "#2b1d26" });
        // Bucket hat.
        const crown = (a, v, out) => { H(a, 0.80 - 0.035 * Math.cos(a), out, 0.013, 0); const y = out[1]; const k = lerp(1.02, 0.86, v); out[0] *= k; out[2] = (out[2] + 0.006) * k - 0.006; out[1] = y + v * 0.082 - 0.006; return out; };
        c.surf({ at: crown, us: steps(-PI, PI, 26), vs: [0, 0.2, 0.5, 0.8, 0.95, 1], color: "#f0a62b", id: 170 });
        c.surf({ at: (a, v, out) => { crown(a, 1, out); const k = 1 - v; out[0] *= k; out[2] = (out[2] + 0.006) * k - 0.006; out[1] += (1 - k * k) * 0.010; return out; }, us: steps(-PI, PI, 26), vs: [0, 0.4, 0.8, 1], color: "#f7bb4a", id: 171 });
        const brim = (a, v, out) => { crown(a, 0, out); const r = 1 + v * 0.42; out[0] *= r; out[2] = (out[2] + 0.006) * r - 0.006; out[1] += 0.004 - v * 0.040 - v * v * 0.006; return out; };
        c.surf({ at: brim, us: steps(-PI, PI, 28), vs: [1, 0.5, 0], color: "#f0a62b", both: true, id: 172 });
        for (const v of [0.35, 0.68]) c.stroke({ at: brim, pts: steps(-PI, PI, 14).map(a => [a, v]), w: 0.0032, w0: 1, w1: 1, color: "#a86512", normal: [0, 1, 0], lift: 0.003, id: 172, steps: 2 });
        c.stroke({ at: crown, pts: steps(-PI, PI, 14).map(a => [a, 0.10]), w: 0.022, w0: 1, w1: 1, color: "#7a2f1f", id: 173, steps: 2 });
      },
      body: { ch: 1.10, sh: 1.10, wa: 1.12, hp: 1.02, belly: 0.014 }, arm: 1.16,
      sleeve: { len: 0.185, loose: 0.016, color: "#1e9aa8", cuff: "#157885", folds: [[[-0.7, -0.07], [0, -0.095], [0.7, -0.08]]] },
      fore: watch(-0.215, "#2b2530", "#e9e4da"),
      dress(c, B, s) {
        T.cloth(c, B, { color: "#1e9aa8", id: 60 });
        T.neckline(c, B, s.skin, { dip: 0.350, wide: 0.6 });
        T.collar(c, { color: "#157885", gap: 0.42, low: 0.418, spread: 0.086 });
        T.apron(c, B, { color: "#c9342b", trim: "#2b2228", pocket: "#e04a3c" });
        const at = T.apron ? B.off(0.020) : 0;
        c.stroke({ at, pts: [[-0.34, 0.20], [-0.14, 0.235], [0.10, 0.19], [0.34, 0.225]], w: 0.012, color: "#ffb52e", id: 88 }); c.stroke({ at, pts: [[-0.30, 0.165], [-0.10, 0.20], [0.12, 0.155], [0.30, 0.185]], w: 0.010, color: "#fff1d6", id: 89 });
        const p = B(0.98, 0.0, [0, 0, 0], 0.03); c.surf({ at: (u, v, out) => { out[0] = p[0] + u * 0.05 + 0.01 * v; out[1] = 0.02 - v * 0.24; out[2] = p[2] - u * 0.03 + Math.sin(u * 4) * 0.008; return out; }, us: steps(-1, 1, 5), vs: [1, 0.5, 0], color: CREAM, both: true, id: 90, sway: (u, v) => v * 0.05 });
      },
      lower: c => T.trousers(c, { color: "#39405a", hip: 1.05, fat: 1.06, skin: "#6b412a", shoe: { color: "#f4e8d2", sole: "#ffffff", lace: "#c9342b" } }),
      rest: "hang",
      tool: { R: c => { for (const m of [-1, 1]) c.tube({ path: [[0.026 + m * 0.004, -0.070, -0.05], [0.026 + m * 0.016, -0.070, 0.06], [0.026 + m * 0.020, -0.070, 0.18], [0.026 + m * 0.006, -0.070, 0.27]], r: [0.007, 0.0055, 0.005, 0.0075], sides: 6, color: "#c3ccd6", id: 150 + (m > 0 ? 1 : 0) }); } },
      work(r, t) {
        const k = t % 5.5, turnIt = smooth(0.4, 0.9, k) * (1 - smooth(2.6, 3.4, k)), roll = Math.sin(clamp((k - 1) / 0.7) * PI) * 1.6, along = Math.floor(t / 5.5) % 3 * 0.09 - 0.09;
        r.set(-1, 0.12 + along, lerp(0.05, 0.06, turnIt) + Math.sin(clamp((k - 1) / 0.7) * PI) * 0.07, 0.33, -0.6, -0.1, 0.75, -0.6, 0.2 - roll * 0.4, -0.6 + roll * 0.2, "grip", 0.9);
        r.set(1, 0.26, 0.02, 0.24, 0.05, -0.25, 0.95, -0.2, -0.95, 0, "flat", 0.8);
        r.gaze(-0.1 - along, 0.45);
      }
    },
    adjoa: {
      tall: 1.63, stall: "adjoa",
      shape: { wide: 1.07, jaw: 1.10, cheek: 1.10, chin: 1.0, jowl: 0.004, noseW: 1.14, noseH: 0.95, lip: 1.05, brow: 0.6 },
      face: { skin: "#5f3826", age: 0.60, brow: { color: "#3a2a30", thick: 4.0, arch: 3.4, y: 17 }, eye: { w: 15.6, tilt: 0.4, open: 0.96, lash: 0.6 }, nose: { w: 1.14 }, lip: { full: 1.0, color: "#8c3335" } },
      ear: { lobe: (g, m) => { g.ball({ r: 0.010, at: [m * 0.009, -0.034, 0.006], sides: 10, rings: 6, color: GOLD, id: 131 }); g.ball({ r: 0.0075, at: [m * 0.010, -0.051, 0.006], sides: 9, rings: 6, color: "#e8432e", id: 132 }); } },
      head(c, H) {
        T.hair(c, H, { line: T.hairline({ front: 0.775, temple: 0.70, burn: 0.46 }), off: 0.004, color: "#55495a" });
        // A tall gele: wrapped bands climbing, then a great folded fan.
        const suns = T.print("suns"), base = (o) => T.band(c, H, o);
        base({ front: 0.80, back: 0.44, width: 0.155, off: 0.012, bulge: 0.016, tile: suns, id: 170 });
        base({ front: 0.90, back: 0.56, width: 0.16, off: 0.016, bulge: 0.020, color: "#ffb52e", id: 171, wave: 0.7 });
        const tower = (a, v, out) => { const s = Math.sin(a), k = Math.cos(a), wide = lerp(0.098, 0.150, smooth(0, 0.85, v)) * (1 - 0.18 * smooth(0.85, 1, v)), deep = lerp(0.108, 0.092, v), ruf = 0.008 * Math.sin(a * 7 + v * 5) * smooth(0.1, 0.6, v); out[0] = s * (wide + ruf); out[1] = 0.225 + v * 0.165 + k * -0.018 + Math.abs(s) * 0.030 * v + Math.sin(a * 7) * 0.006 * v; out[2] = -0.030 + k * (deep + ruf) - v * 0.040; return out; };
        c.surf({ at: tower, us: steps(-PI, PI, 36), vs: steps(0, 1, 8), tile: { patch: suns.patch, per: 6, rows: 4 }, id: 172 });
        c.surf({ at: (a, v, out) => { tower(a, 1, out); const q = 1 - v; out[0] *= q; out[2] = (out[2] + 0.070) * q - 0.070; out[1] -= Math.sin(v * PI / 2) * 0.030; return out; }, us: steps(-PI, PI, 30), vs: [0, 0.3, 0.6, 1], color: "#16306f", id: 173 });
        for (const a of [-2.4, -1.5, -0.9, -0.25, 0.4, 1.05, 1.7, 2.6]) c.stroke({ at: tower, pts: [[a - 0.22, 0.06], [a, 0.45], [a + 0.06, 0.95]], w: 0.006, center: [0, -0.03], w0: 0.2, w1: 0.7, lift: 0.003 });
        c.stroke({ at: tower, pts: steps(-PI, PI, 24).map(a => [a, 0.975]), w: 0.010, w0: 1, w1: 1, color: "#ffb52e", id: 174, steps: 2, center: [0, -0.07] });
        // The tuck at the front.
        c.group({ at: [0.030, 0.258, 0.098], rot: [-0.25, 0.25, -0.5] }, g => { g.ball({ r: 0.030, scale: [1.35, 0.80, 0.55], sides: 12, rings: 8, color: "#ffb52e", id: 175 }); g.stroke({ at: (u, v, out) => { out[0] = u; out[1] = v; out[2] = 0.017 - u * u * 6; return out; }, pts: [[-0.030, -0.006], [0, 0.004], [0.030, -0.004]], w: 0.004, normal: [0, 0, 1] }); });
      },
      body: { ch: 1.16, sh: 1.04, wa: 1.34, hp: 1.26, bust: 0.046, belly: 0.026, back: 0.012 }, arm: 1.22, wideArm: 0.02,
      sleeve: { len: 0.215, loose: 0.016, puff: 0.026, tileName: "suns", id: 60, cuff: "#ffb52e", cuffW: 0.018 },
      fore: bangles([GOLD, "#1f3f9e", GOLD, "#d9342b"]),
      dress(c, B, s) {
        T.cloth(c, B, { tile: T.print("suns"), id: 60, y0: -0.02 });
        T.neckline(c, B, s.skin, { dip: 0.335, wide: 1.0, round: true, trim: "#ffb52e", trimW: 0.016 });
        beads(c, B, { n: 30, front: 0.345, back: 0.43, r: 0.0088, colors: ["#d9342b", GOLD, "#17a398"] });
        T.apron(c, B, { color: "#fff1d6", trim: "#d9342b", y1: 0.02, y0: -0.50, off: 0.020, pocket: "#f7dfb4", id: 80 });
        const cl = B(0.95, 0.0, [0, 0, 0], 0.03); c.surf({ at: (u, v, out) => { out[0] = cl[0] + u * 0.05; out[1] = 0.02 - v * 0.22; out[2] = cl[2] - u * 0.03 + Math.sin(u * 4) * 0.008; return out; }, us: steps(-1, 1, 4), vs: [1, 0.5, 0], color: "#17a398", both: true, id: 90, sway: (u, v) => v * 0.05 });
      },
      bib: false,
      lower: c => T.skirt(c, { tile: T.print("suns"), color: "#1f3f9e", hip: 1.26, belly: 0.028, hem: 0.16, skin: "#5f3826", shoe: { kind: "sandal", color: "#7a2f1f" } }),
      rest: "hip",
      tool: { R: c => c.cyl({ r: 0.0085, h: 0.36, sides: 7, at: [0.026, -0.070, -0.06], rot: [PI / 2, 0, 0], color: "#b5713a", id: 150 }).ball({ r: 0.042, cut: [-1, 0.1], sides: 12, rings: 6, at: [0.026, -0.052, -0.265], rot: [0.2, 0, 0], color: "#8a4f27", id: 151 }).cyl({ r: 0.040, h: 0.004, sides: 12, at: [0.026, -0.049, -0.265], rot: [0.2, 0, 0], color: "#d9622b", id: 152 }) },
      work(r, t) {
        const a = t * 1.9, taste = smooth(8, 8.6, t % 12) * (1 - smooth(10, 10.8, t % 12));
        r.set(-1, lerp(0.05 + Math.cos(a) * 0.055, 0.10, taste), lerp(0.17, 0.24, taste), lerp(0.33 + Math.sin(a) * 0.05, 0.28, taste), -0.45, 0.1, 0.8, -0.8, 0.0, -0.5, "grip", 0.9);
        r.set(1, 0.20, -0.02, 0.17, -0.7, -0.3, 0.6, -0.5, 0.0, -0.8, "relax", 1.0);
        r.gaze(0, lerp(0.42, 0.1, taste));
      }
    },
    sunday: {
      tall: 1.77, stall: "sunday",
      shape: { jaw: 0.98, chin: 0.94, cheek: 1.04, noseW: 1.04, chinOut: 0.004, brow: 1.0 },
      face: { skin: "#7d4a2f", age: 0.32, brow: { color: "#1d1219", thick: 4.8, arch: 3.6, out: 63 }, eye: { w: 15.8, tilt: 1.2, open: 0.96 }, nose: { w: 1.04 }, lip: { full: 0.95 },
        beardArt(c, l, m) {
          const k = "#231720";
          // A chin strap and moustache cut to a razor edge.
          blob(c, [[-70, 40], [-46, 34], [-30, 27], [-15, 38], [-9, 42], [0, 41], [9, 42], [15, 38], [30, 27], [46, 34], [70, 40], [70, -20], [-70, -20]], k);
          c.fillStyle = k; c.beginPath(); c.moveTo(-32, 57); c.lineTo(-26, 70); c.lineTo(-7, 78); c.lineTo(0, 74.5); c.lineTo(7, 78); c.lineTo(26, 70); c.lineTo(32, 57); c.lineTo(31, 32); c.lineTo(25, 32); c.lineTo(26.5, 57); c.lineTo(21, 66.5); c.lineTo(7, 71.5); c.lineTo(0, 69.5); c.lineTo(-7, 71.5); c.lineTo(-21, 66.5); c.lineTo(-26.5, 57); c.lineTo(-25, 32); c.lineTo(-31, 32); c.closePath(); c.fill();
          blob(c, [[-5, 45], [0, 46], [5, 45], [4, 36], [-4, 36]], k);
        } },
      ear: { lobe: stud(GOLD) },
      head(c, H) {
        const dark = "#251821", skin = "#7d4a2f";
        // A fade in three steps, and a sharp flat line at the front.
        T.hair(c, H, { line: T.hairline({ front: 0.765, peak: 0.765, temple: 0.755, temple2: 0.66, burn: 0.46, nape: 0.30, back: 0.36 }), off: 0.0016, color: mix(skin, dark, 0.45), id: HAIR });
        T.hair(c, H, { line: a => lerp(0.768, 0.60, smooth(0.85, 1.2, Math.abs(a))) - 0.06 * smooth(1.8, 3, Math.abs(a)), off: 0.0045, color: mix(skin, dark, 0.78), id: HAIR });
        const at = T.hair(c, H, { line: a => lerp(0.770, 0.715, smooth(0.8, 1.1, Math.abs(a))) - 0.02 * smooth(1.8, 3, Math.abs(a)), off: 0.011, rough: 0.0008, curl: 2, edge: 0.34, shape: (a, t) => 1 + 0.9 * smooth(0.8, 1, t) * Math.max(0, Math.cos(a)), color: dark, id: HAIR + 1 });
        c.stroke({ at, pts: [[-0.72, 0.03], [-0.78, 0.3], [-1.0, 0.62]], w: 0.0045, w0: 1, w1: 0.2, color: skin, id: HAIR + 1 });
        T.beard(c, H, { top: [[0, 0.07], [0.45, 0.075], [0.60, 0.105], [0.9, 0.165], [1.18, 0.30], [1.40, 0.50]], off: 0.0085, even: false, wide: 1.38, jut: 0.006, drop: 0.008, color: "#251821" });
      },
      body: { ch: 1.02, sh: 1.04, wa: 1.02, hp: 0.98, belly: 0.006 }, arm: 1.0,
      sleeve: { len: 0.215, loose: 0.018, tileName: "diamonds", id: 60, cuff: "#1d1240", cuffW: 0.014 },
      fore: watch(-0.218, GOLD, GOLD),
      dress(c, B, s) {
        T.cloth(c, B, { tile: T.print("diamonds"), id: 60, y0: -0.18 });
        T.neckline(c, B, s.skin, { dip: 0.315, wide: 0.66 });
        T.collar(c, { color: "#1d1240", gap: 0.45, low: 0.410, spread: 0.090 });
        T.placket(c, B, { color: "#1d1240", y1: 0.305, button: GOLD, buttons: [-0.12, -0.03, 0.06, 0.15, 0.24] });
        beads(c, B, { n: 30, front: 0.340, back: 0.43, r: 0.0042, colors: [GOLD] });
        // Barber's cape folded over one shoulder.
        const cape = (u, v, out) => { const front = v < 0.5; const k = Math.abs(v - 0.5) * 2, a = front ? lerp(0.98, 0.72 + u * 0.40, smooth(0, 0.6, k)) : lerp(2.2, 2.45 - u * 0.40, smooth(0, 0.6, k)), y = lerp(0.392, front ? -0.02 - u * 0.03 : 0.02, Math.pow(k, 1.15)); B(k < 0.001 ? 1.57 : a, y, out, 0.026 + Math.sin(u * 7) * 0.004); if (k < 0.25) { out[0] = lerp(0.112 + u * 0.045, out[0], k * 4); out[1] = lerp(0.418 - u * 0.016, out[1], k * 4); out[2] = lerp(0, out[2], k * 4); } return out; };
        c.surf({ at: cape, us: steps(-1, 1, 6), vs: steps(0, 1, 16), color: "#b3202f", both: true, id: 176 });
        c.stroke({ at: cape, pts: steps(-1, 1, 5).map(u => [u, 0.03]), w: 0.012, w0: 1, w1: 1, color: "#fff1d6", id: 177 });
        T.pocket(c, B, -0.62, 0.235, { color: "#1d1240", trim: "#ffb52e" });
        const p = B(-0.62, 0.262, [0, 0, 0], 0.012); c.box({ size: [0.016, 0.075, 0.004], at: [p[0], p[1], p[2]], rot: [0, -0.5, 0.06], color: "#fff1d6", id: 178 });
      },
      lower: c => T.trousers(c, { color: "#2a2436", skin: "#7d4a2f", shoe: { color: "#6b2f1f", sole: "#2a1a1a", lace: "#2a1a1a" } }),
      rest: "hang",
      tool: {
        R: c => { for (const m of [-1, 1]) { c.tube({ path: [[0.026, -0.078, 0.04], [0.026 + m * 0.004, -0.078, 0.09], [0.026, -0.078, 0.165]], r: [0.0045, 0.0045, 0.0012], sides: 5, color: "#d5dde6", id: 150 + (m > 0 ? 1 : 0) }); c.ring({ r: 0.013, tube: 0.0035, sides: 12, around: 5, at: [0.026 + m * 0.014, -0.078, 0.018], rot: [PI / 2, 0, 0], color: "#2b2530", id: 152 }); } },
        L: c => c.box({ size: [0.004, 0.022, 0.15], at: [-0.026, -0.076, 0.05], color: "#fff1d6", id: 153 }).box({ size: [0.0045, 0.006, 0.152], at: [-0.026, -0.066, 0.05], color: "#d9342b", id: 154 })
      },
      work(r, t) {
        const k = t % 4.5, go = smooth(0.1, 0.5, k) * (1 - smooth(3.0, 3.6, k)), snip = go * Math.max(0, Math.sin(t * 13)) * 0.012;
        r.set(-1, 0.15, lerp(0.10, 0.27, go) + snip, 0.27, -0.35, 0.35, 0.75, -0.7, 0.0, -0.4 - snip * 9, "grip", 0.9);
        r.set(1, lerp(0.20, 0.10, go), lerp(0.10, 0.24, go) - snip, 0.27, -0.4, 0.25, 0.8, -0.8, 0.0, -0.3, "grip", 0.8);
        r.gaze(Math.sin(t * 0.7) * 0.2, 0.12);
      }
    },
    graca: {
      tall: 1.70, stall: "graca",
      shape: { wide: 0.95, jaw: 0.90, chin: 0.88, cheek: 1.08, noseW: 0.90, noseH: 1.08, brow: 0.6, lip: 0.95 },
      face: { skin: "#a86c48", age: 0.38, brow: { color: "#33222a", thick: 3.2, arch: 4.8, y: 17.5, out: 63 }, eye: { w: 16, tilt: 1.8, open: 0.96, lash: 1 }, lid: mix("#a86c48", "#6b2a4a", 0.35), nose: { w: 0.90 }, lip: { full: 0.95, color: "#8f1f3f" }, mark(c) { c.fillStyle = "#3a1d1a"; c.beginPath(); c.arc(44, 124.5, 1.5, 0, 7); c.fill(); } },
      ear: { lobe: (g, m) => { g.ball({ r: 0.0075, at: [m * 0.009, -0.033, 0.006], sides: 10, rings: 6, color: "#fff6e6", id: 131 }); } },
      head(c, H) {
        const dark = "#2b1d26", at = T.hair(c, H, { line: T.hairline({ front: 0.79, peak: 0.80, temple: 0.76, temple2: 0.66, burn: 0.50, nape: 0.30 }), off: 0.013, edge: 0.18, color: dark, us: steps(-PI, PI, 34) });
        // Combed back, with one white streak.
        for (const [a, k] of [[-0.75, 0], [-0.40, 0], [0.05, 0], [0.80, 0], [1.2, 0], [-1.2, 0], [1.7, 0], [-1.7, 0]]) c.stroke({ at, pts: [[a, 0.04], [a * 1.15, 0.42], [a * 1.3 + Math.sign(a) * 0.2, 0.75]], w: 0.0038, color: "#5b4654", w0: 0.6, id: HAIR });
        c.stroke({ at, pts: [[0.36, 0.02], [0.46, 0.35], [0.66, 0.68], [1.4, 0.9]], w: 0.022, w0: 0.8, w1: 0.2, color: "#d9d2d6", id: HAIR + 1 });
        c.group({ at: [0, 0.185, -0.148], rot: [0.35, 0, 0] }, g => { g.ball({ r: 0.050, scale: [1.12, 1, 0.80], sides: 16, rings: 10, color: dark, id: HAIR + 2 }); g.ring({ r: 0.026, tube: 0.006, sides: 18, around: 5, at: [0, 0, -0.034], color: "#5b4654", id: HAIR + 2 }); g.cyl({ r: 0.0028, h: 0.17, sides: 5, at: [0, 0.004, -0.02], rot: [0, 0.2, 1.15], color: GOLD, id: 131 }); });
        T.specs(c, H, { color: "#c9342b", r: 0.0310, wire: 0.0032, dy: 0.001, out: 0.012, flat: 0.80, cat: 0.14 });
      },
      body: { ch: 0.92, sh: 0.92, wa: 0.88, hp: 1.02, bust: 0.022 }, arm: 0.86,
      sleeve: { len: UPPER + 0.09, loose: 0.013, color: "#fff1dc", cuff: "#ffffff" },
      fore: (g, L) => { bangles([GOLD, GOLD])(g, L); },
      extraL(c) { c.surf({ at: (a, v, out) => { const r = 0.030; out[0] = Math.sin(a) * r; out[1] = v; out[2] = Math.cos(a) * r; return out; }, us: steps(-PI, PI, 12), vs: [-0.200, -0.186], color: "#2b1d26", id: 143 }); c.ball({ r: 0.021, at: [0.030, -0.193, 0], scale: [0.7, 1, 1], sides: 10, rings: 6, color: "#d9342b", id: 144 }); for (const [y, z] of [[0.006, 0.006], [-0.008, 0.0], [0.003, -0.010]]) c.ball({ r: 0.0040, at: [0.047, -0.193 + y, z], sides: 6, rings: 4, color: y > 0.005 ? "#fff6e6" : GOLD, id: 145 }); },
      dress(c, B, s) {
        T.cloth(c, B, { color: "#fff1dc", id: 60, y0: -0.035 });
        T.neckline(c, B, s.skin, { dip: 0.30, wide: 0.62 });
        T.collar(c, { color: "#ffffff", gap: 0.50, low: 0.408, spread: 0.088 });
        T.placket(c, B, { color: "#fff8ea", y1: 0.29, button: "#8f1f3f", buttons: [0.05, 0.13, 0.21] });
        c.stroke({ at: B.off(0.014), pts: steps(-PI, PI, 16).map(a => [a, -0.005]), w: 0.05, w0: 1, w1: 1, color: "#241226", id: 85, steps: 2 });
        c.box({ size: [0.05, 0.045, 0.012], at: B(0, -0.005, [0, 0, 0], 0.020), color: GOLD, id: 86 });
        for (const q of [[[0.75, 0.08], [0.95, 0.16], [1.25, 0.2]], [[-0.75, 0.08], [-0.95, 0.16], [-1.25, 0.2]], [[0.5, 0.05], [0.6, 0.12], [0.75, 0.16]]]) T.fold(c, B, q, 0.004);
        // Tape measure round the neck, both ends hanging, ticks and all.
        for (const m of [-1, 1]) {
          const end = m > 0 ? -0.02 : 0.05, at = (u, v, out) => { if (v < 0.3) { const a = lerp(PI, 1.35, v / 0.3) * m; out[0] = Math.sin(a) * 0.088; out[1] = 0.440 - 0.012 * Math.cos(a); out[2] = Math.cos(a) * 0.080 + 0.002; } else { const k = (v - 0.3) / 0.7; B(m * lerp(1.0, 0.50, smooth(0, 0.8, k)), lerp(0.412, end, k), out, 0.014); if (k < 0.25) { const q = k * 4; out[0] = lerp(m * 0.086, out[0], q); out[1] = lerp(0.437, out[1], q); out[2] = lerp(0.020, out[2], q); } } return out; };
          c.stroke({ at, pts: steps(0, 1, 14).map(v => [0, v]), w: 0.021, w0: 1, w1: 1, color: "#ffd23a", id: 180, lift: 0.005, steps: 3, ny: 0.15 });
          for (let v = 0.42; v < 0.99; v += 0.045) { const p = at(0, v, [0, 0, 0]), l = Math.hypot(p[0], p[2]); c.box({ size: [Math.round(v * 100) % 3 ? 0.007 : 0.013, 0.0022, 0.002], at: [p[0] * (1 + 0.0068 / l) + m * 0.002, p[1], p[2] * (1 + 0.0068 / l)], rot: [0, Math.atan2(p[0], p[2]), 0], color: INK, id: 180 }); }
        }
        // The chain her glasses hang from.
        for (const m of [-1, 1]) c.tube({ path: [[m * 0.100, 0.620, 0.012], [m * 0.108, 0.545, 0.002], [m * 0.094, 0.475, -0.035], [m * 0.04, 0.452, -0.078]], r: 0.0022, sides: 4, color: GOLD, id: 181 });
      },
      lower: c => T.skirt(c, { tile: T.print("leaf"), color: "#c22a3a", hip: 1.0, hem: 0.20, flare: 0.95, wrap: "#241226", skin: "#a86c48", shoe: { kind: "shoe", color: "#241226", sole: "#c22a3a", lace: "#241226" } }),
      rest: "clasp",
      work(r, t) {
        const k = t % 7, pull = smooth(0.5, 2.2, k) * (1 - smooth(3.6, 4.4, k)), pin = smooth(4.6, 5, k) * (1 - smooth(6.2, 6.8, k));
        r.set(1, lerp(0.12, 0.30, pull), 0.05, 0.31, -0.25, -0.2, 0.9, -0.2, -0.95, 0, pin > 0.3 ? "flat" : "pinch", 0.7);
        r.set(-1, lerp(0.10, 0.22, pull) - pin * 0.12, 0.06 + pin * 0.03 + Math.sin(t * 6) * 0.008 * pin, 0.31, -0.35, -0.45, 0.75, -0.3, -0.8, -0.2, "pinch", 0.8);
        r.gaze(lerp(0, 0.18, pull), 0.44);
      }
    },
    mulenga: {
      tall: 1.80, stall: "mulenga",
      shape: { wide: 0.92, jaw: 0.90, chin: 0.92, cheek: 1.02, long: 1.05, noseW: 1.0, noseH: 1.12, chinOut: 0.002, lip: 0.95 },
      face: { skin: "#4f3022", age: 0.30, brow: { color: "#170f14", thick: 4.6, arch: 1.2, y: 15 }, eye: { w: 15, tilt: -0.2, open: 0.92 }, nose: { w: 1.0 }, lip: { full: 0.95 },
        beardArt(c, l, m) { const k = mix("#4f3022", "#1d1220", 0.38); blob(c, [[-70, 40], [-46, 44], [-33, 58], [-24, 74], [0, 78], [24, 74], [33, 58], [46, 44], [70, 40], [70, -10], [-70, -10]], k); blob(c, [[-25, 60], [-16, 68], [0, 69], [16, 68], [25, 60], [18, 47], [0, 43], [-18, 47]], "#4f3022"); } },
      head(c, H) {
        const at = T.hair(c, H, { line: T.hairline({ front: 0.785, temple: 0.76, temple2: 0.70, burn: 0.52 }), off: 0.010, rough: 0.0014, curl: 2, color: "#20161d" });
        T.band(c, H, { front: 0.775, back: 0.50, width: 0.070, off: 0.013, bulge: 0.003, color: "#e8432e", id: 170 });
        c.group({ at: H(0, 0.785, [0, 0, 0], 0.026), rot: [-0.18, 0, 0] }, g => {
          g.box({ size: [0.062, 0.050, 0.018], bevel: 0.008, color: "#3b3f4e", id: 171 }); g.cyl({ r: 0.0215, top: 0.0245, h: 0.026, sides: 18, at: [0, 0, 0.018], rot: [PI / 2, 0, 0], color: STEEL, id: 172 }); g.cyl({ r: 0.0195, h: 0.004, sides: 18, at: [0, 0, 0.031], rot: [PI / 2, 0, 0], color: "#fff3c4", glow: 2, id: 173 });
        });
      },
      body: { ch: 0.93, sh: 0.98, wa: 0.86, hp: 0.90 }, arm: 0.86, lean: 0.05,
      sleeve: { len: 0.205, loose: 0.022, color: "#bfe0ea", cuff: "#a5cddb", cuffW: 0.018, folds: [[[-0.7, -0.08], [0, -0.11], [0.7, -0.085]], [[-0.2, -0.14], [0.4, -0.155], [0.9, -0.14]]] },
      fore: watch(-0.215, "#2b2530", "#9fe6b8"),
      dress(c, B, s) {
        T.cloth(c, B, { color: "#bfe0ea", id: 60, y0: -0.03 });
        T.neckline(c, B, s.skin, { dip: 0.355, wide: 0.55 });
        T.collar(c, { color: "#d8eef4", gap: 0.40, low: 0.416, spread: 0.084 });
        T.placket(c, B, { color: "#d8eef4", y0: -0.02, y1: 0.345, button: "#39607a", buttons: [0.08, 0.17, 0.26] });
        for (const m of [-1, 1]) T.pocket(c, B, m * 0.60, 0.245, { color: "#a9d2e0", trim: "#8fbfd1" });
        [["#e8432e", 0.52], ["#2a4fd0", 0.60], ["#1d1220", 0.68]].forEach(([k, a], i) => { const p = B(a, 0.262, [0, 0, 0], 0.012); c.cyl({ r: 0.0045, h: 0.065, sides: 6, at: [p[0], p[1] - 0.004 * i, p[2]], rot: [0, 0, 0.04 * (i - 1)], color: k, id: 181 + i }); });
        for (const q of [[[0.7, -0.02], [0.9, 0.05], [1.2, 0.1]], [[-0.6, -0.04], [-0.85, 0.03], [-1.15, 0.07]], [[0.35, 0.02], [0.5, 0.07], [0.62, 0.13]]]) T.fold(c, B, q, 0.0045);
        c.box({ size: [0.045, 0.040, 0.010], at: B(0, -0.004, [0, 0, 0], 0.030), color: GOLD, id: 86 });
        c.stroke({ at: B.off(0.022), pts: steps(-PI, PI, 16).map(a => [a, -0.004]), w: 0.034, w0: 1, w1: 1, color: "#4a2f22", id: 85, steps: 2 });
      },
      lower: c => T.trousers(c, { color: "#6b5a48", hip: 0.92, fat: 0.9, skin: "#4f3022", shoe: { color: "#3a3440", sole: "#d8cdb8", lace: "#e8432e" } }),
      rest: "hang",
      tool: { R: c => c.cyl({ r: 0.0115, top: 0.009, h: 0.11, sides: 9, at: [0.026, -0.074, -0.005], rot: [PI / 2, 0, 0], color: "#2f7fd0", id: 150 }).cyl({ r: 0.0045, top: 0.0015, h: 0.075, sides: 6, at: [0.026, -0.074, 0.085], rot: [PI / 2, 0, 0], color: "#d5dde6", id: 151 }).ball({ r: 0.0035, at: [0.026, -0.074, 0.123], sides: 6, rings: 4, color: "#ff8a3a", glow: 1, id: 152 }),
        L: c => c.box({ size: [0.004, 0.075, 0.10], at: [-0.020, -0.12, 0.025], color: "#1c8a5a", id: 153 }).box({ size: [0.012, 0.022, 0.026], at: [-0.026, -0.12, 0.02], color: "#241c28", id: 154 }).box({ size: [0.010, 0.012, 0.018], at: [-0.025, -0.135, 0.055], color: GOLD, id: 155 }) },
      work(r, t) {
        const k = t % 6, dab = Math.max(0, Math.sin(t * 2.2)) * 0.02 * (k < 4.5 ? 1 : 0);
        r.set(1, 0.10, 0.10, 0.26, -0.45, 0.10, 0.8, 0.2, 0.9, -0.2, "relax", 0.7);
        r.set(-1, 0.13, 0.20 - dab, 0.23, -0.35, -0.35, 0.75, -0.6, -0.5, 0.1, "grip", 0.9);
        r.gaze(0.03, 0.42);
      }
    },
    speciose: {
      tall: 1.83, stall: "speciose",
      shape: { wide: 0.96, jaw: 0.88, chin: 0.88, cheek: 1.09, long: 1.04, noseW: 0.94, noseH: 1.0, lip: 1.0, brow: 0.5 },
      face: { skin: "#6e432d", age: 0.55, brow: { color: "#77707c", thick: 3.2, arch: 4.2, y: 17.5 }, eye: { w: 16, tilt: 1.2, open: 0.96, lash: 0.8 }, nose: { w: 0.94 }, lip: { full: 1.0, color: "#9a3f45" } },
      ear: { lobe: (g, m) => { g.ball({ r: 0.006, at: [m * 0.008, -0.030, 0.006], sides: 8, rings: 5, color: GOLD, id: 131 }); g.ball({ r: 0.0105, scale: [0.6, 1.7, 1], at: [m * 0.010, -0.056, 0.006], sides: 8, rings: 6, color: "#1c8a5a", id: 132 }); } },
      head(c, H) {
        // Short, natural, silver.
        const at = T.hair(c, H, { line: T.hairline({ front: 0.775, temple: 0.735, burn: 0.50, nape: 0.28 }), off: 0.021, rough: 0.0046, curl: 1.5, edge: 0.32, color: "#b9b2bb" });
        for (let i = 0; i < 26; i++) { const a = -PI + i * 2.4 % (PI * 2), v = 0.16 + (i * 0.37 % 1) * 0.62; c.stroke({ at, pts: [[a, v], [a + 0.09, v + 0.045], [a + 0.18, v]], w: 0.0042, color: i % 3 ? "#8b838f" : "#dcd6dc", lift: 0.004, id: HAIR }); }
      },
      body: { ch: 0.98, sh: 1.0, wa: 1.02, hp: 1.06, bust: 0.022 }, arm: 0.96,
      sleeve: { len: UPPER + 0.20, loose: 0.014, color: "#8f2748", cuff: "#6b1a36", id: 120 },
      dress(c, B, s) {
        T.cloth(c, B, { tile: T.print("eyes"), id: 60, y0: -0.1 });
        T.neckline(c, B, s.skin, { dip: 0.350, wide: 0.85, round: true, trim: "#4a1c5c" });
        const at = openFront(c, B, { gap: [[-0.32, 0.62], [0.0, 0.52], [0.25, 0.50], [0.36, 0.72], [0.415, 1.1]], y0: -0.30, y1: 0.41, off: 0.016, flare: 0.05, color: "#8f2748", trim: "#6b1a36", trimW: 0.020, hem: "#6b1a36" });
        for (const y of [-0.2, -0.1, 0.0, 0.1, 0.2]) c.ball({ r: 0.0085, at: at(0, y, [0, 0, 0]).map((v, i) => v * (i === 1 ? 1 : 1.045)), sides: 8, rings: 5, color: GOLD, id: 124 });
        // Keys on a cord: she never takes them off.
        c.tube({ path: steps(-1, 1, 14).map(u => { const p = B(u * 1.05, lerp(0.165, 0.408, Math.pow(Math.abs(u), 1.15)), [0, 0, 0], 0.020); return p; }), r: 0.0040, sides: 5, color: "#ffd37a", id: 125 });
        const k = B(0, 0.150, [0, 0, 0], 0.026);
        c.ring({ r: 0.016, tube: 0.0028, sides: 14, around: 5, at: k, color: STEEL, id: 126 });
        [[-0.30, GOLD], [0.05, "#d5dde6"], [0.42, "#c9702c"]].forEach(([a, col], i) => c.group({ at: [k[0], k[1] - 0.012, k[2] + 0.004 + i * 0.003], rot: [0, 0, a] }, g => { g.ring({ r: 0.010, tube: 0.0034, sides: 10, around: 4, at: [0, -0.012, 0], color: col, id: 127 + i }); g.box({ size: [0.006, 0.046, 0.004], at: [0, -0.043, 0], color: col, id: 127 + i }); g.box({ size: [0.014, 0.006, 0.004], at: [0.006, -0.058, 0], color: col, id: 127 + i }); g.box({ size: [0.011, 0.006, 0.004], at: [0.005, -0.047, 0], color: col, id: 127 + i }); }));
        T.fold(c, B, [[1.1, 0.02], [1.3, 0.08], [1.55, 0.12]], 0.0045, INK, 0.018); T.fold(c, B, [[-1.1, 0.0], [-1.3, 0.06], [-1.5, 0.1]], 0.0045, INK, 0.018);
      },
      lower: c => T.skirt(c, { tile: T.print("eyes"), color: "#f0792a", hip: 1.05, hem: 0.18, skin: "#6e432d", shoe: { kind: "sandal", color: "#4a2c22" } }),
      rest: "clasp",
      work(r, t) {
        // Sorting beans: good to the left, bad flicked away.
        const k = t * 1.1 % 1, side = Math.floor(t * 1.1) % 3 ? 1 : -1;
        r.set(-1, 0.05 + 0.09 * smooth(0.35, 0.8, k) * (1 - smooth(0.85, 1, k)) * side, 0.0 + Math.sin(k * PI) * 0.035, 0.34, -0.2, -0.7, 0.65, -0.1, -0.6, -0.7, k > 0.2 && k < 0.75 ? "pinch" : "relax", 0.7);
        r.set(1, 0.17, 0.0, 0.32, -0.4, -0.25, 0.8, -0.2, -0.95, 0, "flat", 0.6);
        r.gaze(0.02, 0.46);
      }
    },
    // Dr Goodwill, of the green robot: the Professor again, in a corn-coloured suit and a new beard.
    professor: {
      tall: 1.82, hidden: true, stall: "professor",
      shape: { jaw: 1.02, chin: 0.94, cheek: 1.02, long: 1.03, noseW: 0.94, noseH: 1.12, chinOut: 0.005, temple: 0.98 },
      face: { skin: "#8f5a3a", age: 0.42, brow: { color: "#241722", thick: 4.0, arch: 6.0, y: 17, out: 64 }, eye: { w: 15.6, tilt: 1.0, open: 0.90 }, nose: { w: 0.94 }, lip: { full: 0.75 }, mouthW: 1.14, teeth: true,
        beardArt(c, l, m) { const k = "#241722", y = m.top + 7.5 * m.full; for (const s of [-1, 1]) brush(c, [[s * 2, y + 3.5, 1.4], [s * 12, y + 5, 4.0], [s * 23, y + 0.5, 3.0], [s * 31, y + 3, 0.5]], k); blob(c, [[-30, 62], [-24, 70], [-26, 44], [-14, 33], [0, 31], [14, 33], [26, 44], [24, 70], [30, 62], [33, 40], [70, 24], [70, -10], [-70, -10], [-70, 24], [-33, 40]], k); } },
      looks: ["neutral", "happy", "wary", "angry", "laugh", "blink"], mouths: ["smirk", "smile", "grin", "frown", "talkA", "talkB"], lips: { neutral: "smirk", happy: "grin", wary: "smile", busy: "smirk", thinking: "smirk", proud: "grin" }, eyesFor: { thinking: "wary", sad: "neutral" },
      ear: { lobe: stud("#fff6e6") },
      head(c, H) {
        // The new beard: full, combed, and a shade too black to be true.
        T.beard(c, H, { top: [[0, 0.080], [0.45, 0.085], [0.62, 0.17], [0.9, 0.235], [1.2, 0.37], [1.45, 0.52]], off: 0.017, rough: 0.0022, drop: 0.030, jut: 0.012, wide: 1.43, color: "#1f1420" });
        const at = T.hair(c, H, { line: T.hairline({ front: 0.78, temple: 0.74, burn: 0.46 }), off: 0.008, color: "#33242f" });
        for (const m of [-1, 1]) c.stroke({ at, pts: [[m * 1.15, 0.03], [m * 1.5, 0.10], [m * 2.0, 0.08]], w: 0.020, color: "#d9d2d6", id: HAIR });
        // The wonderful hat.
        const P = [0, 0, 0], tilt = (out) => { const y = out[1] - 0.25, z = out[2]; out[1] = 0.25 + y * 0.985 - z * 0.10 + out[0] * 0.10; out[2] = z + y * 0.12; return out; };
        const crown = (a, v, out) => { H(a, 0.80, out, 0.011, 0); const k = lerp(1.0, 0.86, v), dent = v > 0.75 ? smooth(0.75, 1, v) * 0.018 * Math.max(0, Math.cos(a)) : 0; out[0] *= k * (1 - dent * 4); out[2] = (out[2] + 0.005) * k - 0.005; out[1] = 0.248 + v * (0.115 + 0.012 * Math.cos(a)); return tilt(out); };
        c.surf({ at: crown, us: steps(-PI, PI, 28), vs: [0, 0.25, 0.5, 0.75, 0.92, 1], color: "#f3d983", id: 170 });
        c.surf({ at: (a, v, out) => { crown(a, 1, out); const k = 1 - v; out[0] *= k; out[2] = (out[2] - 0.010) * k + 0.010; out[1] += -Math.sin(v * PI) * 0.006 - v * 0.020; return out; }, us: steps(-PI, PI, 28), vs: [0, 0.3, 0.65, 1], color: "#dfbe62", id: 171 });
        const brim = (a, v, out) => { H(a, 0.80, out, 0.011, 0); const r = 1 + v * (0.62 + 0.06 * Math.cos(a)); out[0] *= r; out[2] = (out[2] + 0.005) * r - 0.005; out[1] = 0.250 + v * v * (0.034 * Math.pow(Math.abs(Math.sin(a)), 2) - 0.020 * Math.pow(Math.max(0, Math.cos(a)), 2)); return tilt(out); };
        c.surf({ at: brim, us: steps(-PI, PI, 36), vs: [1, 0.7, 0.35, 0], color: "#f3d983", both: true, id: 172 });
        c.stroke({ at: brim, pts: steps(-PI, PI, 18).map(a => [a, 0.97]), w: 0.007, w0: 1, w1: 1, color: "#7a1f8a", normal: [0, 1, 0], lift: 0.003, id: 173, steps: 2 });
        c.surf({ at: (a, v, out) => { crown(a, 0.02 + v * 0.26, out); out[0] *= 1.03; out[2] *= 1.03; return out; }, us: steps(-PI, PI, 28), vs: [0, 0.5, 1], color: "#7a1f8a", id: 174 });
        const f = crown(1.75, 0.12, [0, 0, 0]);
        c.surf({ at: (u, v, out) => { const w = Math.sin(Math.min(1, v * 1.15 + 0.06) * PI) * 0.036; out[0] = f[0] + 0.008 + Math.sin(v * 1.6) * 0.055 + u * w * 0.95; out[1] = f[1] + v * 0.19 - v * v * 0.03; out[2] = f[2] - v * 0.07 + u * w * 0.6; return out; }, us: [-1, -0.5, 0, 0.5, 1], vs: steps(0, 1, 9), color: "#ff4fa3", both: true, id: 175 });
        c.tube({ path: steps(0, 1, 6).map(v => [f[0] + 0.009 + Math.sin(v * 1.6) * 0.055, f[1] + v * 0.19 - v * v * 0.03, f[2] - v * 0.07]), r: 0.0028, sides: 4, color: "#ffd37a", id: 176 });
      },
      body: { ch: 1.04, sh: 1.10, wa: 1.0, hp: 0.98, belly: 0.010 }, arm: 1.02,
      sleeve: { len: UPPER + 0.225, loose: 0.016, color: "#f3d983", cuff: "#f3d983", id: 120 },
      dress(c, B, s) {
        const corn = "#f3d983", grey2 = "#cfa74a";
        T.cloth(c, B, { color: "#6a2a9a", id: 60 });
        T.collar(c, { color: "#7d38b0", gap: 0.16, low: 0.425 });
        c.stroke({ at: B.off(0.006), pts: [[0, 0.405], [0, 0.30], [0, 0.14]], w: 0.052, w0: 0.45, w1: 0.8, color: GOLD, id: 125 });
        c.ball({ r: 0.017, at: B(0, 0.408, [0, 0, 0], 0.010), scale: [1, 0.9, 0.6], sides: 8, rings: 5, color: "#ffc95a", id: 126 });
        for (const y of [0.35, 0.30, 0.25, 0.20]) c.stroke({ at: B.off(0.0085), pts: [[-0.10, y - 0.012], [0.10, y + 0.014]], w: 0.007, w0: 1, w1: 1, color: "#b3202f", id: 125 });
        const at = openFront(c, B, { gap: [[-0.30, 0.42], [-0.10, 0.10], [0.03, 0.035], [0.12, 0.16], [0.26, 0.42], [0.36, 0.66], [0.415, 1.0]], y0: -0.30, y1: 0.415, off: 0.016, flare: 0.05, color: corn });
        // Peaked lapels.
        for (const m of [-1, 1]) {
          const L = (u, v, out) => { const y = lerp(0.055, 0.405, v), g = lerp(0.05, 0.62, Math.pow(v, 1.2)), w = v < 0.72 ? lerp(0.02, 0.52, v / 0.72) : lerp(0.36, 0.20, (v - 0.72) / 0.28); return B(m * (g + u * w), y + (v > 0.66 && v < 0.76 ? u * 0.016 : 0), out, 0.024); };
          c.surf({ at: (u, v, out) => L(m > 0 ? u : 1 - u, v, out), us: [0, 0.5, 1], vs: [0, 0.2, 0.4, 0.6, 0.71, 0.73, 0.85, 1], color: corn, both: true, id: 127 });
        }
        for (const y of [0.0, -0.075]) c.cyl({ r: 0.0095, h: 0.006, sides: 10, at: B(-0.10, y, [0, 0, 0], 0.020), rot: [PI / 2, 0, 0], color: GOLD, id: 88 });
        const p = B(0.66, 0.265, [0, 0, 0], 0.022); c.plate({ outline: [[-0.022, 0], [0.022, 0], [0.016, 0.026], [0.004, 0.012], [-0.006, 0.030], [-0.018, 0.014]], depth: 0.004, at: p, rot: [0, 0.62, 0], color: "#ff4fa3", id: 128 });
        c.stroke({ at: B.off(0.0165), pts: [[0.48, 0.262], [0.66, 0.264], [0.84, 0.262]], w: 0.008, w0: 1, w1: 1, color: grey2, id: 129, lift: 0.004 });
        for (const m of [-1, 1]) c.stroke({ at: B.off(0.020), pts: [[m * 0.55, -0.10], [m * 0.8, -0.098], [m * 1.05, -0.10]], w: 0.014, w0: 1, w1: 1, color: grey2, id: 130, lift: 0.004 });
        for (const q of [[[0.75, 0.05], [0.95, 0.10], [1.3, 0.12]], [[-0.75, 0.05], [-0.95, 0.10], [-1.3, 0.12]]]) T.fold(c, B, q, 0.004, INK, 0.018);
        c.tube({ path: steps(0, 1, 8).map(k => B(lerp(-0.05, -0.5, k), 0.05 - Math.sin(k * PI) * 0.03, [0, 0, 0], 0.024)), r: 0.0028, sides: 4, color: GOLD, id: 131 });
      },
      lower: c => T.trousers(c, { color: "#f0d47a", seam: "#7a1f8a", skin: "#8f5a3a", shoe: { color: "#f3d983", sole: "#6b3a22", lace: "#7a1f8a" } }),
      rest: "cane",
      tool: { R: c => c.cyl({ r: 0.0085, h: 0.86, sides: 8, at: [0.026, -0.072, -0.40], rot: [PI / 2, 0, 0], color: "#2b1820", id: 150 }).ball({ r: 0.026, at: [0.026, -0.072, 0.045], sides: 12, rings: 8, color: GOLD, id: 151 }) },
      caneRest: true,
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
    bag(r, t) { CAST.chiso.work(r, t); },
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
  const down = (r, m) => r.set(m, 0.300, -0.495, m > 0 ? 0.045 : 0.070, 0.04, -1, 0.20, -1, 0, -0.30, "relax", 0.5);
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
  for (const [name, as] of [["hips", "hip"], ["there", "point"], ["fist", "point"], ["explain", "both"], ["shrug", "both"], ["droop", "hang"], ["clasp", "hang"]]) BORROWED[name] = BORROWED[as];
  // The way in and out, where the straight way would cut through an arm: left hand, then right.
  const VIA = { crossed: [[0.24, -0.12, 0.13], [0.24, 0.24, 0.08]], chin: [[0.22, -0.09, -0.06], [0.14, -0.16, 0.19]], count: [[0.21, -0.06, 0.12], [0.24, 0.03, 0.08]], work: [[0.21, -0.15, -0.09], [0.22, 0.24, 0.07]], heart: [[0.10, -0.08, 0.06], [0, 0, 0]] };
  // Poses with no room for what the working hand was holding.
  const FULL = new Set(["crossed", "chin", "count", "hips", "clasp", "droop", "explain", "both", "shrug"]);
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
    professor: { hair: "#f3d983", top: "#f3d983", front: "#6a2a9a", lower: "#f0d47a", shoe: "#f3d983", beard: "#1f1420" }
  };
  const NEAR = 13, CLOSE = 6; // metres from the eye: full detail, and full detail in the shadow as well
  let stoolShape = null;
  const person = (id, s, place) => {
    const g = gear[id] ||= build(id, s), rand = random(id.length * 977 + id.charCodeAt(0) * 31 + id.charCodeAt(1));
    const flesh = s.borrowed ? SK.body.rig(id, s.trim) : null, size = s.borrowed ? s.borrowed.size : s.tall / 1.72, root = node({ position: { x: place.x, y: place.y || 0, z: place.z }, rotation: { x: 0, y: place.yaw || 0, z: 0 }, scale: { x: size, y: size, z: size } });
    const drop = s.seated ? s.seated / size + 0.13 - WAIST : 0, still = { castShadow: false };
    const body = node({ position: { x: 0, y: drop, z: 0 } }), chest = node({ geometry: g.torso, position: { x: 0, y: WAIST, z: 0 } }), hs = (s.headSize || 1) * 1.18;
    const head = node({ geometry: g.head.still, position: { x: 0, y: HEADY - (s.headDown || 0), z: 0.012 }, scale: { x: hs, y: hs, z: hs } });
    const eyes = node({ geometry: g.head.eyes.geometry, uvShift: [0, 0], ...still }), lower = node({ geometry: g.head.lower.geometry, uvShift: [0, 0], ...still }), balls = node({ geometry: g.head.balls, uvShift: [0, 0], ...still });
    add(head, eyes, lower, balls); add(chest, head); add(body, chest); add(root, body);
    if (flesh) { chest.geometry = null; chest.position.y = 0; chest.matrix = flesh.neckAt; head.position.y = 0; const k = hs * 0.95; head.scale.x = head.scale.y = head.scale.z = k; add(body, node({ geometry: flesh.geometry, bones: flesh.bones })); }
    if (g.lower) add(body, node({ geometry: g.lower }));
    let legs = null;
    if (g.thigh) {
      const hips = node({ geometry: g.hips, position: { x: 0, y: WAIST, z: 0 } }); add(body, hips);
      legs = [1, -1].map(m => { const th = node({ geometry: g.thigh, position: { x: m * 0.078, y: WAIST - 0.11, z: 0 } }), sh = node({ geometry: g.shin, position: { x: 0, y: -0.39, z: 0 } }); add(th, sh); add(body, th); return { th, sh }; });
    }
    const arm = [1, -1].map((m, i) => {
      if (flesh) {
        const hand = node({ matrix: flesh.arms[i].matrix }), shape = g["tool" + (m > 0 ? "L" : "R")], tool = shape ? node({ geometry: shape }) : null;
        add(body, hand); if (tool) add(hand, tool);
        return { m, hand, tool, now: new Float32Array(10), want: new Float32Array(10), shape: "relax", held: (s.holds || {})[m > 0 ? "L" : "R"] };
      }
      const up = node({ geometry: g.upper, position: { x: m * SHX * (s.body.sh || 1), y: SHY, z: -0.006 } }), fore = node({ geometry: g.fore }), hand = node({ geometry: C.hand("relax", m), tint: g.skin, scale: { x: 0.94 * Math.sqrt(s.arm || 1), y: 0.94, z: 0.94 * Math.sqrt(s.arm || 1) } });
      add(chest, up, fore, hand);
      const tool = g["tool" + (m > 0 ? "L" : "R")] ? node({ geometry: g["tool" + (m > 0 ? "L" : "R")] }) : null;
      if (tool) add(hand, tool);
      if (m > 0 && g.extraL) add(fore, node({ geometry: g.extraL }));
      return { m, up, fore, hand, tool, now: new Float32Array(10), want: new Float32Array(10), shape: "relax", was: "relax", swing: 0 };
    });
    const r = {
      wide: (s.wideArm || 0) + ((s.body?.hp || 1) - 1) * 0.10, rise: 0, at: "", gx: 0, gp: 0, gazing: false,
      set(m, x, y, z, fx, fy, fz, px, py, pz, shape, out) { const a = arm[m > 0 ? 0 : 1], w = a.want; w[0] = x * m; w[1] = y; w[2] = z; w[3] = fx * m; w[4] = fy; w[5] = fz; w[6] = px * m; w[7] = py; w[8] = pz; w[9] = out; a.shape = shape; a.key = r.at; },
      gaze(x, p) { r.gx = x; r.gp = p; r.gazing = true; },
      pose(name, t) { r.at = name; (flesh ? BORROWED[name] : POSES[name])(r, t); }
    };
    let mood = "neutral", talking = false, gesture = null, gestureT = 0, beat = 0, said = null, blinkAt = 1 + rand() * 3, blink = 0, syllable = 0, mouth = "neutral", look = null, wander = 0, wanderAt = 0, glance = 0, walk = 0, pace = 0, still2 = 0;
    const seen = { x: 0, y: 0, z: 0 }, b = new Float32Array(4), h = { yaw: 0, pitch: 0, roll: 0, ex: 0, ey: 0 };
    let hooked = false;
    // A borrowed body's own bookkeeping: how it stands, and hands easing from pose to pose, round whatever is in the way.
    const stand = { lean: 0, turn: 0, tip: 0, shift: 0, sink: 0, roll: 0, hipTurn: 0, nod: 0, look: 0, rise: 0, pace: 0, go: 0, long: 0.21 }, shown = [new Float32Array(10), new Float32Array(10)], shapes = ["relax", "relax"];
    if (flesh) arm.forEach(a => { a.goal = new Float32Array(10); a.last = new Float32Array(10); a.since = 9; a.was = a.from = null; });
    const glide = (a, i, dt) => {
      const n = a.now, w = a.want, k = damp(8.5, dt);
      if (a.key !== a.was) { a.from = VIA[a.was]?.[i]; a.was = a.key; a.last.set(a.goal); a.since = 0; } a.goal.set(w); a.since += dt;
      const away = a.from && a.since < 0.22, v = away ? a.from : VIA[a.key]?.[i], to = away ? a.last : w, d = Math.hypot(n[0] - w[0], n[1] - w[1], n[2] - w[2]), q = !v ? 0 : away ? 1 : smooth(0.05, 0.20, d) * (1 - smooth(0.40, 0.75, a.since));
      for (let j = 0; j < 10; j++) n[j] += (to[j] + (j < 3 && v ? v[j] * q * (j ? 1 : a.m) : 0) - n[j]) * k;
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
    if (s.seated) { stoolShape ||= C.clay().cyl({ r: 0.19, h: 0.06, sides: 9, at: [0, 0, 0], color: "#8a4b2a", id: 1 }).cyl({ r: 0.13, top: 0.05, h: 0.44, sides: 5, at: [0, -0.24, 0], color: "#5a2c18", id: 2 }).done(); add(far.node, node({ geometry: stoolShape, position: { x: 0, y: -0.17, z: 0 } })); }
    { const walk = n => { if (n === far.node) return; if (n.geometry) { rig.push(n); had.push(n.castShadow); } for (const k of n.children) walk(k); }; walk(body); }
    const parts = body.children.filter(n => n !== far.node);
    let detail = -1;
    const show = d => {
      const want = d < CLOSE ? 2 : d < (detail > 0 ? NEAR + 0.8 : NEAR - 0.8) ? 1 : d < 58 ? 0 : -2;
      if (want === detail) return; detail = want;
      for (const n of parts) n.visible = want > 0;
      far.show(want === 2 ? 0 : want === 1 ? 2 : want === 0 ? 1 : 0);
      for (let i = 0; i < rig.length; i++) rig[i].castShadow = want === 2 && had[i];
    };
    const me = {
      node: root, id, x: place.x, z: place.z, headY: (flesh ? flesh.chin + 0.145 * head.scale.y : HEADY + WAIST + drop + 0.145 * hs) * size, home: place, person: true, flesh, arm,
      get mood() { return mood; },
      setMood(m) { if (BEARING[m]) mood = m; },
      setTalking(on) { if (on && !talking) { beat = 0; said = null; } talking = !!on; },
      lookAt(x, y, z) { if (x === null || x === undefined) look = null; else { seen.x = x; seen.y = y; seen.z = z; look = seen; } },
      gesture(name) { if (name === null) { gestureT = 0; return; } if (name === "talk" || !(flesh ? BORROWED : POSES)[name]) { const list = SAYS[mood]; name = list[Math.floor(rand() * list.length)]; } gesture = name; gestureT = 1.9; },
      setWalk(v) { walk = v; },
      // eyeD: metres to PoWBoT, whose eye is `bot`; d: metres to the camera.
      update(dt, t, eyeD, bot, d = 0) {
        me.x = root.position.x; me.z = root.position.z;
        show(d);
        if (detail < 1 && !talking) {
          far.body.rotation.z = Math.sin(t * 0.43 + place.z) * 0.03; far.body.rotation.y = Math.sin(t * 0.6 + place.x) * 0.12;
          pace += dt * walk * 5.4;
          for (let i = 0; i < 2; i++) { const sw = Math.sin(pace + i * PI) * walk; far.arms[i].rotation.x = s.seated ? -0.55 : legs || flesh ? sw * 0.5 : -0.75 + Math.sin(t * 1.7 + i * 2 + place.x) * 0.12; far.arms[i].rotation.z = (i ? -1 : 1) * 0.10; if (legs || flesh) far.legs[i].rotation.x = -sw * 0.5; }
          return;
        }
        r.rise = 0; r.gazing = false;
        // Hands: a gesture asked for, words, the mood's stance, or the day's work.
        gestureT -= dt;
        if (gestureT <= 0) gesture = null;
        if (talking && !gesture && mood !== "busy") {
          beat -= dt;
          if (beat <= 0) { const list = SAYS[mood], c = Math.floor(rand() * (list.length + 1)); said = c < list.length ? list[c] : null; beat = 1.3 + rand() * 1.6; }
        } else if (!talking) said = null;
        // Called away from the stall, nobody stirs a pot that is not there.
        const at = s.seated || Math.abs(me.x - place.x) + Math.abs(me.z - place.z) < 6;
        const busy = at && (!look && !talking && mood === "neutral" || mood === "busy"), stance = gesture || said;
        if (busy && !stance && walk < 0.05) { r.at = "work"; s.work(r, t + place.x); }
        else { r.pose(STAND[mood] || s.rest || "hang", t); if (stance) r.pose(stance, t); }
        for (const a of arm) if (a.tool) { const on = !(stance && a.m > 0 && a.shape !== "grip") && !(flesh && FULL.has(r.at)); a.tool.visible = on && (busy || a.m > 0 || !FULL.has(r.at)) && (at || id === "professor") && (busy || a.m < 0 || !g.toolR); if (a.tool.visible) a.shape = a.held || "grip"; }
        if (!hooked) { hooked = true; for (const a of arm) a.now.set(a.want); }
        // Body: breath, weight from foot to foot, how the mood sits.
        const w = BEARING[mood], ease = damp(5, dt), breath = Math.sin(t * 1.55 + place.x), sway = Math.sin(t * 0.43 + place.z);
        for (let i = 0; i < 4; i++) b[i] += (w[i] - b[i]) * ease;
        const laugh = mood === "laugh" ? Math.abs(Math.sin(t * 8.5)) * 0.010 : 0;
        chest.position.y = WAIST + breath * 0.0028 + laugh; chest.rotation.x = (s.lean || 0) + b[2] + breath * 0.007 + (busy ? 0.05 : 0); chest.rotation.y = (busy ? Math.sin(t * 0.6) * 0.06 : sway * 0.03); chest.rotation.z = s.seated ? sway * 0.015 : sway * 0.022;
        if (!s.seated) { body.position.x = sway * 0.012; body.rotation.z = -sway * 0.010; }
        const lift = b[3] + r.rise + breath * 0.0022;
        if (!flesh) for (const a of arm) { a.up.position.y += (SHY + lift - a.up.position.y) * damp(10, dt); solve(a, dt); }
        // Head and eyes: who is being looked at, else the work, else round the market.
        let yaw = 0, pitch = 0;
        const target = look || (bot && eyeD < 5.5 && glance > 0 ? bot : null);
        wanderAt -= dt;
        if (wanderAt <= 0) { wanderAt = 1.6 + rand() * 3.4; wander = (rand() - 0.5) * 1.2; glance = rand() < 0.45 ? 1 : 0; }
        if (target) {
          const dx = target.x - root.position.x, dz = target.z - root.position.z, dy = target.y - root.position.y - me.headY;
          yaw = clamp(turn(Math.atan2(dx, dz) - root.rotation.y - chest.rotation.y), -1.25, 1.25); pitch = clamp(-Math.atan2(dy, Math.hypot(dx, dz)), -0.55, 0.6);
          if (Math.abs(yaw) > 1.2) yaw = 0;
        } else if (r.gazing) { yaw = r.gx; pitch = r.gp; }
        else { yaw = wander; pitch = 0.03; }
        if (mood === "busy" && talking) { const peek = Math.sin(t * 0.9) > 0.2; if (!peek && r.gazing) { yaw = r.gx; pitch = r.gp; } }
        if (mood === "thinking" && !talking) { yaw += 0.35; pitch -= 0.22; }
        const nod = talking ? Math.sin(t * 5.1) * 0.035 + Math.sin(t * 3.3) * 0.02 : 0, hk = damp(6.5, dt), ek = damp(16, dt);
        const hy = yaw * 0.72, hp = pitch * 0.72;
        h.yaw += (hy - h.yaw) * hk; h.pitch += (hp + b[0] + nod - chest.rotation.x * 0.7 - h.pitch) * hk; h.roll += (b[1] + (talking ? Math.sin(t * 1.9) * 0.035 : 0) - h.roll) * hk;
        head.rotation.y = h.yaw; head.rotation.x = h.pitch; head.rotation.z = h.roll - chest.rotation.z;
        const E = T.eyeMove;
        h.ex += (clamp((yaw - h.yaw) * 13, -5, 5) - h.ex) * ek; h.ey += (clamp(-(pitch + b[0] - h.pitch - chest.rotation.x * 0.7) * 11, -3.2, 2.6) - h.ey) * ek;
        balls.uvShift[0] = -h.ex * E.du; balls.uvShift[1] = h.ey * E.dv;
        if (flesh) {
          still2 += (walk - still2) * damp(6, dt); pace += dt * 5.6 * (walk > 0.02 ? 0.55 + 0.45 * walk : 0);
          stand.lean = chest.rotation.x; stand.turn = chest.rotation.y - Math.sin(pace) * 0.10 * still2; stand.tip = chest.rotation.z; stand.shift = sway * 0.016 * (1 - still2) + Math.sin(pace) * 0.012 * still2; stand.roll = sway * -0.018 * (1 - still2) + Math.sin(pace) * 0.035 * still2; stand.sink = 0.007 + (0.026 - Math.abs(Math.sin(pace)) * 0.020) * still2 - breath * 0.0008; stand.hipTurn = Math.sin(pace) * 0.10 * still2;
          stand.nod = h.pitch; stand.look = h.yaw; stand.rise = (b[3] + r.rise) * 6 + breath * 0.008; stand.pace = pace; stand.go = still2;
          for (let i = 0; i < 2; i++) {
            const a = arm[i], n = shown[i]; glide(a, i, dt); n.set(a.now); shapes[i] = a.shape;
            if (still2 > 0.02 && a.key === "hang") { const sw = Math.sin(pace + (i ? 0 : PI)); n[2] += (sw * 0.17 - 0.02) * still2; n[1] += Math.abs(sw) * 0.02 * still2; n[0] += a.m * 0.03 * still2; n[5] += sw * 0.25 * still2; }
          }
          flesh.drive(stand, shown, shapes, dt);
        }
        // Lids and lips.
        blinkAt -= dt; blink -= dt;
        if (blinkAt <= 0) { blinkAt = rand() < 0.2 ? 0.25 : 1.8 + rand() * 3.6; blink = 0.12; }
        const ek2 = s.eyesFor?.[mood] || EYES_FOR[mood];
        face(eyes, g.head.eyes.shifts, blink > 0 && ek2 !== "laugh" ? "blink" : ek2);
        if (talking) { syllable -= dt; if (syllable <= 0) { syllable = 0.07 + rand() * 0.09; const c = rand(); mouth = c < 0.40 ? "talkA" : c < 0.70 ? "talkB" : lips[mood] || MOUTH_FOR[mood]; } }
        else mouth = lips[mood] || MOUTH_FOR[mood];
        face(lower, g.head.lower.shifts, mouth);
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
