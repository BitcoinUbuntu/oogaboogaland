// The market's other people: some sixty of them, cut from two dozen shared shapes and told apart by skin, cloth, hair,
// age and errand, so they draw as instances. They walk the world's paths, browse, chat, sit, push, pedal and carry. And
// the animals, who were here first.
(() => {
  "use strict";
  const SK = window.SK, { node, add, hex, clamp, lerp, smooth, damp, turn, random } = SK.math, C = SK.clay, T = SK.tailor, F = SK.faces;
  const { clay, curve, steps, loft, mix, shade, SKIN, HEADSKIN, HAIR, INK } = C, PI = Math.PI;
  // Metres from the eye: where the detail ends, where people do, their shadows, what they push and ride, and the animals.
  // Only a phone saves work here: on a computer nobody and nothing changes or vanishes for being far away.
  const WAIST = 0.93, [NEAR, GONE, SHADE, THINGS, BEASTS] = SK.math.PHONE ? [13, 58, 36, 45, 30] : Array(5).fill(Infinity);

  // ================= Shapes =================
  const SKINS = ["#8d5535", "#5c3725", "#7a472e", "#a36a45", "#4a2d20", "#6b3f2a", "#935b3c"];
  let shapes = null;
  const build = () => {
    const g = {}, W = C.zone(C.AU, C.LOW, C.TOP, 0.62);
    // Faces: one painting each, skin and all, so a head's colour is a place on the sheet.
    const lipOf = (s, k) => mix(s, k, 0.45);
    g.faces = [];
    SKINS.forEach((skin, i) => {
      const m = { skin, whole: true, age: [0, 0.2, 0.7, 0.1, 0.35, 0.85, 0.15][i], brow: { color: [2, 5].includes(i) ? "#8d8590" : "#22161d", thick: 5 + i % 3 * 0.6, arch: 1.6 }, eye: { w: 15.6, tilt: i % 2 ? 0.2 : 0.9 }, nose: { w: 1.02 + (i % 3) * 0.05 }, lip: { full: 0.95 } };
      if (i === 1 || i === 3 || i === 5) { const k = i === 5 ? "#cfc7cf" : mix(skin, "#1d1220", 0.8); m.beardArt = (c, l, q) => { C.blob(c, [[-68, 74], [-44, 48], [-26, 32], [0, 38], [26, 32], [44, 48], [68, 74], [70, 0], [-70, 0]], k); C.blob(c, [[-28, 60], [-20, 72], [0, 77], [20, 72], [28, 60], [14, 66], [0, 68], [-14, 66]], k); }; }
      const w = { skin, whole: true, age: [0, 0.1, 0.55, 0, 0.3, 0.75, 0.1][i], brow: { color: [2, 5].includes(i) ? "#77707c" : "#2b1a20", thick: 3.6, arch: 3.8, y: 17 }, eye: { w: 16.2, tilt: 1.5, open: 1.04, lash: 1 }, nose: { w: 0.96 }, lip: { full: 1, color: lipOf(skin, ["#b0323f", "#8c2f3c", "#93453c", "#c2493f", "#8f1f3f", "#7e3838", "#a8433f"][i]) } };
      for (const [f, look, mouth] of [[m, ["neutral", "happy", "neutral", "happy", "wary", "neutral", "happy"][i], ["neutral", "smile", "neutral", "smirk", "neutral", "neutral", "smile"][i]], [w, ["happy", "neutral", "neutral", "happy", "neutral", "happy", "wary"][i], ["smile", "neutral", "smirk", "smirk", "neutral", "smile", "neutral"][i]]]) g.faces.push({ skin: hex(skin), p: C.paintZone(W, skin, q => F.wholeFace(q, f, look, mouth)) });
    });
    const face0 = g.faces[0].p, uv = C.zoneUv(W, face0);
    for (const f of g.faces) f.shift = [f.p.u0 - face0.u0, f.p.v0 - face0.v0];
    const half = [0.07, 0.15, 0.25, 0.40, 0.55, C.AU, 1.05, 1.5, 2.1, 2.7, PI], us = [...half.map(v => -v).reverse(), 0, ...half], vs = [0, 0.02, C.LOW, 0.12, 0.17, 0.215, C.SPLIT, 0.325, 0.35, 0.40, 0.47, 0.53, 0.58, 0.64, C.TOP, 0.80, 0.88, 0.95, 0.985, 1];
    const head = s => { const H = C.headShape(s), c = clay(); c.surf({ at: H, smoothAt: H.calm, us, vs, vMin: 0, vMax: 1, under: true, uv, id: HEADSKIN }); for (const m of [-1, 1]) c.surf({ at: (a, v, out) => { const q = v * PI; out[0] = m * 0.100 + Math.sin(a) * Math.sin(q) * 0.012; out[1] = 0.142 - Math.cos(q) * 0.033; out[2] = -0.012 + Math.cos(a) * Math.sin(q) * 0.021; return out; }, nu: 7, nv: 5, vMin: 0, vMax: 1, uv: (a, v, out) => uv(3, 0.5, out), id: HEADSKIN }); c.surf({ at: loft({ w: [[-0.09, 0.062], [0.05, 0.049]], f: [[-0.09, 0.058], [0.05, 0.048]], z: [[-0.09, -0.012], [0.05, -0.004]] }), nu: 10, vs: [-0.09, -0.03, 0.05], uv: (a, v, out) => uv(3, 0.5, out), id: SKIN }); return { H, geometry: c.done() }; };
    const hm = head({ jaw: 1.02, noseW: 1.05 }), hf = head({ jaw: 0.90, chin: 0.88, cheek: 1.06, noseW: 0.96, noseH: 0.92, brow: 0.6 });
    g.headM = hm.geometry; g.headF = hf.geometry;
    const H = hm.H, HV = [0, 0.08, 0.2, 0.36, 0.55, 0.74, 0.9, 0.97, 1], HU = steps(-PI, PI, 24);
    const cap = (o) => { const c = clay(); T.hair(c, H, { us: HU, vs: HV, color: "#ffffff", ...o }); return c; };
    g.hair = {
      crop: cap({ line: T.hairline({}), off: 0.009, rough: 0.001 }).done(),
      afro: cap({ line: T.hairline({ front: 0.79 }), off: 0.050, rough: 0.0055, curl: 0.8, edge: 0.30 }).done()
    };
    { const c = cap({ line: T.hairline({ front: 0.79 }), off: 0.010 }); for (let i = 0; i < 9; i++) { const a = lerp(1.25, PI * 2 - 1.25, i / 8), p = H(a, 0.42, [0, 0, 0], 0.008); c.tube({ path: [p, [p[0] * 1.12, p[1] - 0.09, p[2] * 1.10 - 0.012], [p[0] * 1.10, p[1] - 0.22, p[2] * 1.06 - 0.020]], r: [0.013, 0.013, 0.008], sides: 5, color: "#ffffff", id: 30 + i % 3 }); } g.hair.braids = c.done(); }
    { const c = cap({ line: T.hairline({ front: 0.79 }), off: 0.010 }); c.ball({ r: 0.055, at: [0, 0.325, -0.045], scale: [1, 0.9, 1], sides: 12, rings: 7, color: "#ffffff", id: 31 }); g.hair.bun = c.done(); }
    g.wear = {};
    { const c = clay(); T.headscarf(c, H, { color: "#ffffff", trim: "#c9c2c9", front: 0.78, back: 0.28, folds: [[[-1.2, 0.1], [-0.8, 0.42], [-0.2, 0.7]], [[1.3, 0.08], [0.9, 0.4], [0.4, 0.66]]] }); g.wear.scarf = c.done(); }
    { const c = clay(); T.band(c, H, { front: 0.82, back: 0.44, width: 0.17, off: 0.012, bulge: 0.018, color: "#ffffff", nu: 22, id: 101 }); T.band(c, H, { front: 0.92, back: 0.58, width: 0.16, off: 0.016, bulge: 0.020, color: "#d8d0d8", nu: 22, id: 102 }); c.surf({ at: (a, v, out) => { const k = lerp(0.092, 0.135, v); out[0] = Math.sin(a) * (k + Math.sin(a * 6) * 0.008 * v); out[1] = 0.235 + v * 0.13 + Math.abs(Math.sin(a)) * 0.02 * v; out[2] = -0.030 + Math.cos(a) * k * 0.72 - v * 0.03; return out; }, nu: 24, nv: 3, color: "#ffffff", id: 103 }); c.surf({ at: (a, v, out) => { const q = 1 - v; out[0] = Math.sin(a) * (0.135 + Math.sin(a * 6) * 0.008) * q; out[1] = 0.365 + Math.abs(Math.sin(a)) * 0.02 * q - v * 0.03; out[2] = -0.060 + Math.cos(a) * 0.097 * q; return out; }, nu: 18, nv: 2, color: "#a49ca6", id: 104 }); g.wear.wrap = c.done(); }
    { const c = clay(), K = (a, v, out) => { H(a, 0.755 + 0.03 * Math.cos(a), out, 0.011, 0); const k = lerp(1, 0.94, v); out[0] *= k; out[2] *= k; out[1] += v * 0.07; return out; }; c.surf({ at: K, us: steps(-PI, PI, 20), vs: [0, 0.5, 1], color: "#ffffff", id: 105 }); c.surf({ at: (a, v, out) => { K(a, 1, out); const q = Math.cos(v * PI / 2); out[0] *= q; out[2] *= q; out[1] += Math.sin(v * PI / 2) * 0.035; return out; }, us: steps(-PI, PI, 20), vs: [0, 0.35, 0.7, 1], color: "#ffffff", id: 105 });
      c.surf({ at: (a, v, out) => { K(a, 0.05, out); out[0] *= 1 + v * 0.10; out[2] += v * 0.085; out[1] -= v * 0.020 + v * Math.abs(a) * 0.012; return out; }, us: steps(-1.15, 1.15, 8), vs: [1, 0.5, 0], color: "#e2dbe0", both: true, id: 106 }); g.wear.cap = c.done(); }
    { const c = clay(), K = (a, v, out) => { H(a, 0.79, out, 0.013, 0); const k = lerp(1, 0.84, v); out[0] *= k; out[2] *= k; out[1] += v * 0.085; return out; }; c.surf({ at: K, us: steps(-PI, PI, 20), vs: [0, 0.6, 1], color: "#ffffff", id: 107 }); c.surf({ at: (a, v, out) => { K(a, 1, out); out[0] *= 1 - v; out[2] *= 1 - v; out[1] += 0.010 * v; return out; }, us: steps(-PI, PI, 20), vs: [0, 0.6, 1], color: "#ffffff", id: 107 }); c.surf({ at: (a, v, out) => { K(a, 0, out); const r = 1 + v * 0.75; out[0] *= r; out[2] *= r; out[1] -= v * 0.012; return out; }, us: steps(-PI, PI, 24), vs: [1, 0.5, 0], color: "#ffffff", both: true, id: 108 }); c.stroke({ at: K, pts: steps(-PI, PI, 12).map(a => [a, 0.14]), w: 0.026, w0: 1, w1: 1, color: "#5a3040", id: 109, steps: 1 }); g.wear.straw = c.done(); }
    // A long scarf over head and shoulders.
    { const c = clay(), hood = (a, v, out) => { const lo = v < 0.5; if (!lo) { const q = (v - 0.5) * 2; H(a, lerp(0.30, 1, q), out, 0.016, 0); } else { const q = 1 - v * 2, k = Math.cos(a); H(a, 0.30, out, 0.016, 0); const x = Math.sin(a) * 0.20, z = k * 0.145; out[0] = lerp(out[0], x, smooth(0, 1, q)); out[2] = lerp(out[2], z, smooth(0, 1, q)); out[1] = lerp(0.09, -0.145 + Math.abs(Math.sin(a)) * 0.05, q); } return out; };
      const open = a => Math.abs(a) < 0.80; c.surf({ at: (a, v, out) => { hood(a, v, out); return out; }, us: steps(-PI, PI, 32).map(v => v), vs: [0, 0.15, 0.3, 0.42, 0.5, 0.58, 0.68, 0.78, 0.86, 0.93, 0.98, 1], vMin: 0, vMax: 1, skip: (a, v0, b, v1) => open((a + b) / 2) && v0 > 0.41 && v1 < 0.87, color: "#ffffff", both: true, id: 110 }); g.wear.hood = c.done(); }

    // ---- Cloth: eight prints of one size; a tint colours the pale parts ----
    const P = 92, tiles = [];
    const print = d => tiles.push(C.print(P, "#ffffff", d));
    print(() => {});
    print(c => { c.fillStyle = "#4a4458"; for (const x of [0, 50]) c.fillRect(x + 10, 0, 16, 100); c.fillStyle = "#e8b04a"; for (const x of [0, 50]) c.fillRect(x + 32, 0, 5, 100); });
    print(c => { c.fillStyle = "rgba(40,24,60,0.42)"; for (const x of [0, 50]) { c.fillRect(x, 0, 24, 100); c.fillRect(0, x, 100, 24); } });
    print(c => { for (const [x, y] of [[25, 25], [75, 75]]) { c.fillStyle = "#2b1d40"; c.beginPath(); c.arc(x, y, 21, 0, 7); c.fill(); c.fillStyle = "#ffd25a"; for (let i = 0; i < 6; i++) { const a = i / 6 * PI * 2; c.beginPath(); c.arc(x + Math.cos(a) * 11, y + Math.sin(a) * 11, 6, 0, 7); c.fill(); } c.fillStyle = "#e8432e"; c.beginPath(); c.arc(x, y, 6, 0, 7); c.fill(); } c.fillStyle = "#2b1d40"; for (const [x, y] of [[75, 25], [25, 75]]) { c.beginPath(); c.arc(x, y, 5, 0, 7); c.fill(); } });
    print(c => { c.lineWidth = 9; for (const [y, k] of [[12, "#2b1d40"], [37, "#ffd25a"], [62, "#2b1d40"], [87, "#e8432e"]]) { c.strokeStyle = k; c.beginPath(); for (let x = -25; x <= 125; x += 12.5) c.lineTo(x, y + (Math.round(x / 12.5) & 1 ? 9 : -9)); c.stroke(); } });
    print(c => { for (const [x, y] of [[25, 25], [75, 75], [75, 25], [25, 75]]) { c.fillStyle = x === y ? "#33214a" : "#f0a02e"; c.beginPath(); c.moveTo(x, y - 20); c.quadraticCurveTo(x + 17, y, x, y + 20); c.quadraticCurveTo(x - 17, y, x, y - 20); c.fill(); c.fillStyle = "#ffffff"; c.fillRect(x - 1.5, y - 13, 3, 26); } });
    print(c => { c.fillStyle = "#33214a"; for (const [x, y] of [[0, 0], [50, 50], [100, 0], [0, 100], [100, 100]]) { c.beginPath(); c.arc(x, y, 17, 0, 7); c.fill(); } c.fillStyle = "#ffffff"; for (const [x, y] of [[0, 0], [50, 50], [100, 0], [0, 100], [100, 100]]) { c.beginPath(); c.arc(x, y, 9, 0, 7); c.fill(); } });
    print(c => { c.fillStyle = "#2b1d40"; for (const y of [0, 50]) c.fillRect(0, y + 6, 100, 7); c.fillStyle = "#e8432e"; for (const y of [0, 50]) for (const x of [0, 25, 50, 75]) { c.beginPath(); c.moveTo(x + 2, y + 40); c.lineTo(x + 12.5, y + 19); c.lineTo(x + 23, y + 40); c.fill(); } });
    g.prints = tiles.map(t => [t.patch.u0 - tiles[0].patch.u0, t.patch.v0 - tiles[0].patch.v0]);
    const tile = tiles[0], TT = { patch: tile.patch, per: 5, rows: 4 };
    // The hem hangs clear of the thighs: a knee that comes forward stays under it.
    const hem = B => (a, y, out) => { B(a, y, out); out[2] *= 1 + 0.20 * smooth(-0.06, -0.21, y); return out; };
    const dress = (B, from = -0.21) => { const c = clay(); c.surf({ at: B, us: steps(-PI, PI, 20), vs: [-0.21, -0.12, -0.03, 0.06, 0.15, 0.24, 0.31, 0.37, 0.41, 0.44].filter(y => y >= from), tile: TT, id: 60 }); return c.done(); };
    const small = (o) => T.torso(o);
    g.shirt = dress(hem((a, y, out) => small.m ? small.m(a, y, out) : (small.m = T.torso({ ch: 1.04, sh: 1.04, wa: 1.08, hp: 1.20 }))(a, y, out)));
    const fB = T.torso({ ch: 0.94, sh: 0.92, wa: 1.0, hp: 1.05, bust: 0.026 }); g.blouse = dress(hem((a, y, out) => fB(a, y, out)));
    // Under a skirt the blouse is tucked in: from the waist down it draws in, so it can't come through the cloth.
    g.tucked = dress((a, y, out) => { fB(a, y, out); const k = lerp(1, 0.80, smooth(0.05, -0.06, y)); out[0] *= k; out[2] *= k; return out; }, -0.05);
    const mB = T.torso({ ch: 1.04, sh: 1.04, wa: 1.08, hp: 1.20 });
    // An apron, a jacket front and a collar: trim that goes over either top.
    { const c = clay(); T.apron(c, T.torso({ ch: 1.06, sh: 1.0, wa: 1.08, hp: 1.12, bust: 0.022 }), { color: "#ffffff", trim: "#8d8790", y0: -0.42, off: 0.016 }); g.apron = c.done(); }
    { const c = clay(); T.collar(c, { color: "#ffffff", gap: 0.3 }); T.placket(c, mB, { color: "#efe9ee", buttons: [0.0, 0.12, 0.24, 0.345], y0: -0.2, button: "#3a3040" }); c.group({ at: [0, -0.02, 0] }, q => 0); g.collar = c.done(); }
    { const S = loft({ w: [[-0.70, 0.232], [-0.43, 0.205], [-0.12, 0.182], [0.055, 0.153]], f: [[-0.70, 0.208], [-0.43, 0.167], [-0.12, 0.142], [0.055, 0.120]], b: [[-0.70, 0.212], [-0.43, 0.176], [-0.12, 0.156], [0.055, 0.119]], fold: (a, y) => Math.sin(a * 7) * 0.011 * clamp(-y * 2.2 - 0.2) }), c = clay(), cloth = { patch: tile.patch, per: 5, rows: 3 };
      const band = c => c.surf({ at: (a, v, out) => S(a, lerp(0.026, 0.060, v), out, v > 0 && v < 1 ? 0.006 : -0.012), us: steps(-PI, PI, 24), vs: [0, 0.2, 0.8, 1], color: "#c9bfc6", id: 62 });
      c.surf({ at: S, us: steps(-PI, PI, 30), vs: steps(-0.68, 0.055, 12), tile: cloth, id: 61 }); band(c); g.skirt = c.done();
      // Sitting: over the lap to the knees, then down. Each ring is a middle [y, z], half its width, half its depth, and how far it is tipped forward.
      const L = [[0.055, 0, 0.153, 0.1195, 0], [-0.03, 0, 0.170, 0.135, 0.12], [-0.075, 0.055, 0.180, 0.142, 0.75], [-0.100, 0.17, 0.182, 0.105, 1.45], [-0.112, 0.30, 0.180, 0.096, 1.52], [-0.122, 0.405, 0.176, 0.092, 1.40], [-0.160, 0.455, 0.172, 0.088, 0.75], [-0.235, 0.468, 0.170, 0.088, 0.12], [-0.33, 0.466, 0.176, 0.092, 0], [-0.43, 0.462, 0.184, 0.098, 0]], l = clay();
      const lap = (a, i, out) => { const [y, z, w, d, tip] = L[Math.round(i)], k = Math.cos(a) * d + Math.sin(a * 5 + 1) * 0.005 * clamp(i / 3 - 1); out[0] = Math.sin(a) * w; out[1] = y + Math.sin(tip) * k; out[2] = z + Math.cos(tip) * k; return out; };
      l.surf({ at: (a, v, out) => lap(a, L.length - 1 - v, out), us: steps(-PI, PI, 24), vs: L.map((_, i) => i), tile: cloth, id: 61 }); band(l); g.lap = l.done(); }
    { const U = T.limb([[-0.285, 0.050], [-0.20, 0.058], [-0.08, 0.063], [0, 0.060], [0.03, 0.045], [0.046, 0]]), c = clay(); c.surf({ at: U, us: steps(-PI, PI, 10), vs: [-0.258, -0.12, -0.03, 0.024, 0.046], tile: { patch: tile.patch, per: 5, rows: 4 }, id: 60 }); g.sleeve = c.done(); }
    // A forearm with its hand, left and right: at rest, closed round something that runs forward, over a bar that runs across, and flat behind a phone.
    g.fore = Object.fromEntries(["rest", "fist", "bar", "phone"].map(kind => [kind, [1, -1].map(m => {
      const c = clay(), L = T.limb([[-0.25, 0.026], [-0.10, 0.040], [0, 0.044], [0.026, 0.036], [0.045, 0]]), tube = (path, r, id) => c.tube({ path, r, sides: 5, color: "#ffffff", id }), bar = kind === "bar", fist = kind === "fist", phone = kind === "phone";
      c.surf({ at: L, us: steps(-PI, PI, 9), vs: [-0.25, -0.10, 0, 0.026, 0.045], color: "#ffffff", id: SKIN });
      c.ball({ r: 0.040, at: [0, -0.293, bar ? 0.006 : 0.002], scale: bar ? [0.95, 1.15, 0.45] : [0.45, 1.15, 0.95], sides: 8, rings: 5, color: "#ffffff", id: SKIN });
      for (let i = 0; i < 4; i++) {
        const w = (1.5 - i) * 0.0185, d = Math.abs(i - 1.3) * 0.006;
        if (bar) tube([[w, -0.316, 0.010], [w, -0.345, 0.004], [w, -0.352, -0.024], [w, -0.330, -0.042], [w, -0.318, -0.040]], [0.0115, 0.0112, 0.0105, 0.0095, 0.002], SKIN + 1 + i);
        else if (fist) tube([[0, -0.316, w], [-m * 0.008, -0.345, w], [-m * 0.034, -0.348, w], [-m * 0.046, -0.324, w], [-m * 0.040, -0.312, w]], [0.0115, 0.0112, 0.0105, 0.0095, 0.002], SKIN + 1 + i);
        else if (phone) tube([[0, -0.316, w], [m * 0.002, -0.344, w * 0.98], [m * 0.001, -0.366 + d, w * 0.94], [-m * 0.007, -0.384 + d, w * 0.88]], [0.0115, 0.0110, 0.0100, 0.003], SKIN + 1 + i);
        else tube([[0, -0.318, w], [-m * 0.004, -0.346, w * 1.02], [-m * 0.016, -0.370 + d, w], [-m * 0.031, -0.382 + d, w * 0.96]], [0.0115, 0.0110, 0.0095, 0.003], SKIN + 1 + i);
      }
      if (bar) tube([[-m * 0.026, -0.280, 0.004], [-m * 0.042, -0.306, -0.012], [-m * 0.036, -0.326, -0.036]], [0.013, 0.0125, 0.003], SKIN + 5);
      else if (fist) tube([[-m * 0.004, -0.278, 0.026], [-m * 0.024, -0.306, 0.040], [-m * 0.044, -0.330, 0.030]], [0.013, 0.0125, 0.003], SKIN + 5);
      else if (phone) tube([[0, -0.268, 0.024], [-m * 0.012, -0.292, 0.047], [-m * 0.031, -0.318, 0.044], [-m * 0.041, -0.328, 0.024]], [0.013, 0.0125, 0.0115, 0.003], SKIN + 5);
      else tube([[0, -0.275, 0.026], [-m * 0.008, -0.310, 0.046], [-m * 0.018, -0.336, 0.046]], [0.013, 0.0125, 0.003], SKIN + 5);
      return c.done();
    })]));
    { const c = clay(); c.surf({ at: T.limb([[-0.46, 0.063], [-0.25, 0.069], [-0.13, 0.056], [-0.05, 0.050], [0.08, 0.045], [0.12, 0]]), us: steps(-PI, PI, 10), vs: [-0.42, -0.25, -0.13, -0.05, 0.08, 0.12], color: "#ffffff", id: 95 }); g.thigh = c.done(); }
    // Shoes are shapes of their own, so that a foot can bend at the ankle: that is where they begin.
    const foot = (c, k, sole) => { c.ball({ r: 0.052, at: [0, -0.020, 0.075], scale: [0.88, 0.78, 1.75], sides: 8, rings: 5, color: k, id: 91 }); c.box({ size: [0.095, 0.028, 0.255], bevel: 0.03, at: [0, -0.049, 0.04], color: sole, id: 90 }); };
    { const c = clay(); c.surf({ at: T.limb([[-0.36, 0.058], [-0.15, 0.062], [0, 0.063], [0.05, 0.055], [0.07, 0]]), us: steps(-PI, PI, 10), vs: [-0.355, -0.15, 0, 0.05, 0.07], color: "#ffffff", id: 95 }); g.shin = c.done(); }
    { const c = clay(); foot(c, "#4a3a44", "#c9c0b8"); g.shoe = c.done(); }
    { const c = clay(); c.surf({ at: T.limb([[-0.38, 0.030], [-0.12, 0.046], [0, 0.045], [0.05, 0]]), us: steps(-PI, PI, 9), vs: [-0.38, -0.25, -0.12, 0, 0.05], color: "#ffffff", id: SKIN }); g.bare = c.done(); }
    { const c = clay(); foot(c, "#ffffff", "#5a4038"); c.tube({ path: [[-0.043, -0.035, 0.09], [0, 0.019, 0.10], [0.043, -0.035, 0.09]], r: 0.009, sides: 4, color: "#5a4038", id: 92 }); g.sandal = c.done(); }

    // ---- Things carried and driven ----
    const fruit = (c, n, r, y, R, cols, seed) => { const q = random(seed); for (let i = 0; i < n; i++) { const a = i * 2.4, d = R * Math.sqrt((i + 0.5) / n); c.ball({ r: r * (0.9 + q() * 0.25), at: [Math.cos(a) * d, y + (1 - d / R) * r * 1.5, Math.sin(a) * d], sides: 7, rings: 5, color: cols[i % cols.length], id: 180 + i % 9 }); } };
    { const c = clay(); c.ring({ r: 0.065, tube: 0.026, sides: 14, around: 6, at: [0, 0.018, 0], rot: [PI / 2, 0, 0], color: "#e8432e", id: 170 }); c.lathe({ points: [[0, 0.035], [0.15, 0.035], [0.235, 0.145], [0.252, 0.150], [0.250, 0.162], [0.228, 0.155], [0.150, 0.06], [0, 0.055]], sides: 20, color: "#2f7fd0", id: 171 }); fruit(c, 13, 0.058, 0.155, 0.17, ["#f0a02e", "#e8432e", "#f6c23a"], 3); g.basin = c.done(); }
    { const c = clay(); for (let i = 0; i < 3; i++) for (const s of [-1, 1]) { c.box({ size: [0.46, 0.058, 0.016], at: [0, 0.05 + i * 0.075, s * 0.16], color: "#c98a4a", id: 172 + i % 2 }); c.box({ size: [0.016, 0.058, 0.30], at: [s * 0.222, 0.05 + i * 0.075, 0], color: "#b5743a", id: 174 + i % 2 }); } c.box({ size: [0.45, 0.02, 0.31], at: [0, 0.012, 0], color: "#a5662f", id: 176 }); fruit(c, 12, 0.055, 0.19, 0.17, ["#7cb342", "#4c9a3a", "#9ccc52"], 5); g.crate = c.done(); }
    { const c = clay(); c.lathe({ points: [[0, 0], [0.15, 0.01], [0.235, 0.14], [0.12, 0.23], [0, 0.26]], sides: 9, color: "#2f7fd0", id: 171 }); c.lathe({ points: [[0.215, 0.146], [0.12, 0.235], [0, 0.265]], sides: 9, color: "#f0a02e", id: 172 }); g.basinFar = c.done(); }
    { const c = clay(); c.box({ size: [0.44, 0.20, 0.32], at: [0, 0.10, 0], color: "#c98a4a", id: 171 }).box({ size: [0.38, 0.08, 0.27], at: [0, 0.23, 0], color: "#7cb342", id: 172 }); g.crateFar = c.done(); }
    { const c = clay(); c.lathe({ points: [[0, -0.30], [0.105, -0.30], [0.135, -0.20], [0.125, -0.11], [0.118, -0.11], [0.12, -0.19], [0, -0.20]], sides: 14, color: "#ffffff", id: 177 }); c.tube({ path: [[0, -0.12, 0.12], [0, -0.02, 0.07], [0, 0.0, 0], [0, -0.02, -0.07], [0, -0.12, -0.12]], r: 0.010, sides: 5, color: "#b9a68a", id: 178 }); c.stroke({ at: (a, y, out) => { out[0] = Math.sin(a) * 0.137; out[1] = y; out[2] = Math.cos(a) * 0.137; return out; }, pts: steps(-PI, PI, 12).map(a => [a, -0.20]), w: 0.028, w0: 1, w1: 1, color: "#e8432e", steps: 1, id: 179 }); g.basket = c.done(); }
    // Bosco's onion, half of it peeled, with the peel hanging down; and his knife, held in a fist.
    { const c = clay(), O = (a, v, out) => { const f = (v - 0.5) * PI, q = Math.cos(f) * (1 + 0.012 * Math.cos(a * 9)); out[0] = Math.sin(a) * q * 0.047; out[1] = Math.sin(f) * 0.041 + Math.max(0, v - 0.86) * 0.10; out[2] = Math.cos(a) * q * 0.047; return out; };
      c.surf({ at: O, us: steps(-PI, 0.35, 10), vs: steps(0, 1, 9), color: "#b4563a", id: 190 }); c.surf({ at: O, us: steps(0.35, PI, 6), vs: steps(0, 1, 9), color: "#f6e8cf", id: 191 });
      c.tube({ path: [[0, 0.050, 0], [0.003, 0.066, 0.002], [0.008, 0.078, 0]], r: [0.007, 0.005, 0.003], color: "#d9a05c", id: 192 }); g.onion = c.done(); }
    { const c = clay(), path = []; for (let i = 0; i <= 12; i++) { const a = i / 12 * 5.2; path.push([Math.sin(a) * 0.016, -i * 0.0105, Math.cos(a) * 0.016]); } c.tube({ path, r: path.map((q, i) => 0.0075 - i * 0.0004), sides: 4, color: "#c96a48", id: 193 }); g.peel = c.done(); }
    { const c = clay(); c.box({ size: [0.017, 0.022, 0.110], at: [0, 0, 0], color: "#6b3f2a", id: 194 }); c.plate({ outline: [[0.050, -0.010], [0.150, -0.008], [0.172, 0.006], [0.140, 0.013], [0.050, 0.013]], depth: 0.004, at: [0, 0, 0], rot: [0, -PI / 2, 0], color: "#d3dde2", id: 195 }); g.knife = c.done(); }
    /* In the right palm. The screen shows on one side only and is nowhere level with the case, or the two flash. */ { const c = clay(); c.box({ size: [0.011, 0.136, 0.068], at: [0.0255, -0.345, 0], color: "#1d1a28", id: 182 }).box({ size: [0.005, 0.114, 0.054], at: [0.0312, -0.345, 0], color: "#9fe0ff", glow: 0.8, id: 183 }); g.phone = c.done(); }
    const wheel = (r, tube, spokes, c, k = "#2a2733") => { c.ring({ r, tube, sides: 22, around: 6, rot: [0, PI / 2, 0], color: k, id: 190 }); c.ring({ r: r - tube * 1.3, tube: tube * 0.35, sides: 22, around: 4, rot: [0, PI / 2, 0], color: "#c3ccd6", id: 191 }); for (let i = 0; i < spokes; i++) { const a = i / spokes * PI; c.tube({ path: [[0, Math.cos(a) * r * 0.93, Math.sin(a) * r * 0.93], [0, -Math.cos(a) * r * 0.93, -Math.sin(a) * r * 0.93]], r: 0.0042, sides: 3, color: "#c3ccd6", id: 192 }); } c.cyl({ r: 0.026, h: 0.07, sides: 8, rot: [0, 0, PI / 2], color: "#5b6372", id: 193 }); };
    { const c = clay(); wheel(0.315, 0.020, 6, c); g.wheel = c.done(); }
    { const c = clay(), k = "#e8432e", r = 0.0165; const L = (p, q, w = r, col = k, id = 194) => c.tube({ path: [p, q], r: w, sides: 6, color: col, id }); // wheels at z -.52 and .56, r .335; saddle at y .93
      L([0, 0.30, -0.02], [0, 0.88, -0.16]); L([0, 0.30, -0.02], [0, 0.80, 0.40]); L([0, 0.83, -0.14], [0, 0.84, 0.39]); L([0, 0.335, -0.52], [0, 0.80, -0.13], 0.011); L([0, 0.335, -0.52], [0, 0.30, -0.02], 0.011); L([0, 0.92, 0.37], [0, 0.335, 0.56], 0.015);
      c.box({ size: [0.13, 0.05, 0.25], taper: 0.3, at: [0, 0.915, -0.17], color: "#3a2a30", id: 195 }); c.tube({ path: [[-0.25, 1.02, 0.22], [-0.22, 1.03, 0.30], [0, 0.99, 0.36], [0.22, 1.03, 0.30], [0.25, 1.02, 0.22]], r: 0.012, sides: 6, color: "#c3ccd6", id: 196 }); L([0, 0.90, 0.37], [0, 1.0, 0.355], 0.013, "#c3ccd6", 196);
      c.box({ size: [0.20, 0.016, 0.34], at: [0, 0.74, -0.52], color: "#5b6372", id: 197 }); for (const s of [-1, 1]) L([s * 0.08, 0.335, -0.52], [s * 0.08, 0.73, -0.55], 0.007, "#5b6372", 197); c.box({ size: [0.36, 0.24, 0.32], at: [0, 0.87, -0.53], color: "#f0a02e", id: 198 }); c.box({ size: [0.38, 0.03, 0.34], at: [0, 1.0, -0.53], color: "#d9822a", id: 199 }); c.cyl({ r: 0.085, h: 0.012, sides: 16, at: [0.045, 0.30, -0.02], rot: [0, 0, PI / 2], color: "#c3ccd6", id: 200 }); for (const [z, y] of [[-0.52, 0.335], [0.56, 0.335]]) c.tube({ path: steps(0.5, 2.6, 7).map(a => [0, y + Math.sin(a) * 0.36, z + Math.cos(a) * 0.36]), r: 0.012, sides: 4, color: "#c3ccd6", id: 201 }); g.bicycle = c.done(); }
    { const c = clay(), M = SK.move.BIKE; for (const m of [1, -1]) { c.tube({ path: [[0, 0, 0], [m * 0.055, 0, 0], [m * 0.060, m * M.round, 0]], r: 0.010, sides: 5, color: "#c3ccd6", id: 202 }); c.box({ size: [0.085, 0.020, 0.060], at: [m * M.wide, m * M.round, 0], color: "#2a2733", id: 203 }); } g.crank = c.done(); }
    { const c = clay(); c.cyl({ r: 0.5, h: 1, sides: 8, rot: [0, 0, PI / 2], color: "#000000", id: 1 }); g.plank = c.done(); }
    { // Handcart: two wheels, a slatted bed, sacks and pineapples; the handles reach back to z 0.36.
      const c = clay(); c.box({ size: [0.76, 0.05, 1.10], at: [0, 0.56, 1.10], color: "#b5743a", id: 200 }); for (const s of [-1, 1]) { c.box({ size: [0.04, 0.17, 1.10], at: [s * 0.37, 0.67, 1.10], color: "#1fa0a0", id: 201 }); c.tube({ path: [[s * 0.30, 0.56, 1.0], [s * 0.30, 0.66, 0.60], [s * 0.28, 0.86, 0.36]], r: 0.022, sides: 6, color: "#8a4f27", id: 202 }); c.group({ at: [s * 0.45, 0.34, 1.12] }, q => wheel(0.31, 0.030, 4, q)); c.box({ size: [0.045, 0.40, 0.045], at: [s * 0.30, 0.30, 0.68], color: "#8a4f27", id: 203 }); } c.box({ size: [0.76, 0.17, 0.04], at: [0, 0.67, 1.64], color: "#f0a02e", id: 204 }); c.tube({ path: [[-0.285, 0.87, 0.35], [0.285, 0.87, 0.35]], r: 0.017, sides: 6, color: "#8a4f27", id: 202 });
      for (const [x, z, y, r] of [[-0.18, 0.86, 0.72, 0.1], [0.17, 0.92, 0.72, -0.2], [-0.02, 0.88, 0.93, 0.5]]) c.ball({ r: 0.20, at: [x, y, z], rot: [0, r, 0], scale: [0.95, 0.62, 1.35], sides: 10, rings: 7, color: r === 0.5 ? "#e6cf9f" : "#d9bd88", id: 205 + Math.round(r * 10 + 3) }); fruit(c, 0, 1, 1, 1, ["#fff"], 1); for (let i = 0; i < 9; i++) { const x = -0.24 + i % 3 * 0.24, z = 1.26 + Math.floor(i / 3) * 0.15; c.ball({ r: 0.075, at: [x, 0.70, z], scale: [1, 1.35, 1], sides: 8, rings: 6, color: i % 2 ? "#e0a02e" : "#c98a2a", id: 215 + i % 4 }); for (const s of [-1, 0, 1]) c.cyl({ r: 0.018, top: 0.001, h: 0.12, sides: 4, at: [x + s * 0.02, 0.84, z], rot: [0, 0, -s * 0.45], color: "#3f9a4a", id: 219 + (s & 1) }); }
      g.cart = c.done(); }
    { // Boda: a small motorbike on its stand, long seat, front basket of nothing.
      const c = clay(), k = "#d9342b"; for (const z of [-0.62, 0.66]) c.group({ at: [0, 0.31, z] }, q => { wheel(0.265, 0.045, 5, q); }); c.box({ size: [0.20, 0.17, 0.44], taper: 0.2, at: [0, 0.80, 0.16], color: k, id: 200 }); c.ball({ r: 0.16, at: [0, 0.83, 0.14], scale: [0.75, 0.62, 1.55], sides: 12, rings: 7, color: k, id: 200 }); c.box({ size: [0.24, 0.085, 0.80], bevel: 0.05, at: [0, 0.80, -0.38], color: "#2b2530", id: 202 }); c.box({ size: [0.22, 0.26, 0.32], at: [0, 0.47, 0.06], color: "#8b93a0", id: 203 }); for (let i = 0; i < 4; i++) c.box({ size: [0.25, 0.018, 0.27], at: [0, 0.50 + i * 0.045, 0.16], color: "#5b6372", id: 204 + i % 2 }); c.box({ size: [0.13, 0.10, 0.34], at: [0, 0.68, -0.60], color: k, id: 206 }); c.tube({ path: [[-0.27, 0.320, 0.03], [0.27, 0.320, 0.03]], r: 0.014, sides: 6, color: "#5b6372", id: 212 }); c.tube({ path: [[0.12, 0.42, 0.20], [0.16, 0.30, 0.05], [0.17, 0.33, -0.65]], r: [0.028, 0.030, 0.042], sides: 8, color: "#c3ccd6", id: 207 }); for (const s of [-1, 1]) { c.tube({ path: [[s * 0.08, 0.31, 0.66], [s * 0.07, 0.72, 0.50], [s * 0.05, 0.98, 0.40]], r: 0.022, sides: 6, color: "#c3ccd6", id: 208 }); c.tube({ path: [[s * 0.05, 0.98, 0.40], [s * 0.20, 1.05, 0.38], [s * 0.34, 1.02, 0.27]], r: 0.016, sides: 6, color: "#2b2530", id: 209 }); c.tube({ path: [[s * 0.22, 1.04, 0.36], [s * 0.28, 1.20, 0.38]], r: 0.007, sides: 4, color: "#2b2530", id: 210 }); c.ball({ r: 0.050, at: [s * 0.29, 1.22, 0.38], scale: [1.2, 0.8, 0.3], sides: 8, rings: 5, color: "#b9d6e8", id: 211 }); } c.cyl({ r: 0.085, top: 0.075, h: 0.10, sides: 14, at: [0, 0.94, 0.52], rot: [PI / 2, 0, 0], color: "#c3ccd6", id: 212 }).cyl({ r: 0.070, h: 0.01, sides: 14, at: [0, 0.94, 0.575], rot: [PI / 2, 0, 0], color: "#fff3c4", glow: 2, id: 213 }); c.box({ size: [0.16, 0.02, 0.40], at: [0, 0.62, 0.68], color: k, id: 214 }); c.tube({ path: [[-0.10, 0.36, -0.05], [-0.26, 0.02, -0.02]], r: 0.014, sides: 5, color: "#5b6372", id: 215 }); g.boda = c.done(); }

    // ---- Animals ----
    { // Hen: head is part of a second shape so it can peck.
      const c = clay(); c.ball({ r: 0.10, at: [0, 0.17, 0], scale: [0.82, 0.85, 1.25], sides: 10, rings: 7, color: "#ffffff", id: 220 }); for (const [a, y] of [[-0.35, 0.02], [0, 0.05], [0.35, 0.02]]) c.tube({ path: [[a * 0.05, 0.19, -0.09], [a * 0.12, 0.27 + y, -0.17], [a * 0.18, 0.29 + y, -0.24]], r: [0.030, 0.026, 0.004], sides: 5, color: "#4a3a48", id: 221 + (a > 0 ? 1 : 0) }); for (const m of [-1, 1]) { c.ball({ r: 0.065, at: [m * 0.070, 0.18, -0.01], scale: [0.35, 0.75, 1.25], sides: 8, rings: 5, color: "#e2d8d0", id: 223 }); c.tube({ path: [[m * 0.035, 0.10, 0.01], [m * 0.038, 0.02, 0.005], [m * 0.038, 0.008, 0.045]], r: 0.008, sides: 4, color: "#f0a02e", id: 224 }); } g.hen = c.done();
      const h = clay(); h.tube({ path: [[0, 0, 0], [0, 0.06, 0.035], [0, 0.115, 0.045]], r: [0.052, 0.034, 0.030], sides: 8, color: "#ffffff", id: 220 }); h.ball({ r: 0.035, at: [0, 0.125, 0.050], sides: 8, rings: 6, color: "#ffffff", id: 220 }); h.cyl({ r: 0.014, top: 0.001, h: 0.036, sides: 5, at: [0, 0.120, 0.095], rot: [PI / 2, 0, 0], color: "#f0a02e", id: 225 }); for (const [y, z] of [[0.165, 0.062], [0.172, 0.045], [0.160, 0.028]]) h.ball({ r: 0.014, at: [0, y, z], scale: [0.5, 1, 1], sides: 6, rings: 4, color: "#d9342b", id: 226 }); h.ball({ r: 0.012, at: [0, 0.095, 0.075], scale: [0.6, 1.3, 0.8], sides: 6, rings: 4, color: "#d9342b", id: 226 }); for (const m of [-1, 1]) h.ball({ r: 0.0065, at: [m * 0.030, 0.132, 0.062], sides: 5, rings: 4, color: "#120c14", id: 227 }); g.henHead = h.done(); }
    { const c = clay(); c.ball({ r: 0.19, at: [0, 0.52, 0], scale: [0.74, 0.80, 1.60], sides: 14, rings: 9, color: "#ffffff", id: 230 }); c.ball({ r: 0.13, at: [0, 0.60, 0.20], scale: [0.78, 1, 1], sides: 10, rings: 7, color: "#ffffff", id: 230 }); c.tube({ path: [[0, 0.60, -0.28], [0, 0.68, -0.33], [0, 0.72, -0.31]], r: [0.030, 0.026, 0.006], sides: 6, color: "#ffffff", id: 231 }); c.ball({ r: 0.10, at: [0.075, 0.53, -0.08], scale: [0.7, 0.8, 1.1], sides: 8, rings: 6, color: "#7a4a32", id: 230 }); g.goat = c.done();
      const h = clay(); h.tube({ path: [[0, 0, 0], [0, 0.12, 0.06], [0, 0.20, 0.10]], r: [0.085, 0.062, 0.056], sides: 9, color: "#ffffff", id: 230 }); h.ball({ r: 0.066, at: [0, 0.235, 0.135], scale: [0.85, 0.95, 1.1], sides: 10, rings: 7, color: "#ffffff", id: 230 }); h.ball({ r: 0.045, at: [0, 0.195, 0.215], scale: [0.85, 0.85, 1.3], sides: 9, rings: 6, color: "#f2e4d8", id: 232 }); h.tube({ path: [[0, 0.165, 0.215], [0, 0.10, 0.215], [0, 0.075, 0.205]], r: [0.018, 0.012, 0.002], sides: 5, color: "#e6d8cc", id: 233 }); for (const m of [-1, 1]) { h.tube({ path: [[m * 0.025, 0.285, 0.115], [m * 0.040, 0.350, 0.075], [m * 0.058, 0.375, 0.010]], r: [0.014, 0.011, 0.002], sides: 5, color: "#8a7a6a", id: 234 }); h.ball({ r: 0.040, at: [m * 0.092, 0.245, 0.095], rot: [0, 0, m * 0.5], scale: [1.35, 0.42, 0.65], sides: 8, rings: 5, color: "#d8c4b4", id: 235 }); h.ball({ r: 0.0125, at: [m * 0.053, 0.255, 0.170], scale: [0.6, 1, 1], sides: 6, rings: 4, color: "#120c14", id: 236 }); } g.goatHead = h.done();
      const l = clay(); l.tube({ path: [[0, 0.03, 0], [0, -0.17, 0.012], [0, -0.36, 0]], r: [0.042, 0.026, 0.021], sides: 7, color: "#ffffff", id: 230 }); l.cyl({ r: 0.026, h: 0.045, sides: 7, at: [0, -0.378, 0.004], color: "#3a2f36", id: 237 }); g.goatLeg = l.done(); }
    { // The dog, asleep on its side of the world, nose on paws.
      const c = clay(), k = "#c98a4f"; c.ball({ r: 0.17, at: [0, 0.115, 0], scale: [1.0, 0.70, 1.45], sides: 14, rings: 8, color: k, id: 240 }); c.ball({ r: 0.115, at: [0.085, 0.095, -0.17], scale: [0.9, 0.8, 1.1], sides: 10, rings: 7, color: k, id: 241 }); c.ball({ r: 0.085, at: [0.02, 0.105, 0.30], scale: [0.90, 0.85, 1.05], sides: 10, rings: 7, color: k, id: 242 }); c.ball({ r: 0.048, at: [0.03, 0.075, 0.385], scale: [0.85, 0.75, 1.4], sides: 8, rings: 6, color: "#f0d6b0", id: 243 }); c.ball({ r: 0.016, at: [0.035, 0.092, 0.445], sides: 6, rings: 4, color: "#241a22", id: 244 }); for (const m of [-1, 1]) { c.ball({ r: 0.045, at: [0.02 + m * 0.068, 0.120, 0.265], rot: [0.5, 0, m * 0.7], scale: [0.45, 1.25, 0.85], sides: 7, rings: 5, color: "#8a5630", id: 245 }); c.tube({ path: [[0.03 + m * 0.045, 0.045, 0.16], [0.04 + m * 0.055, 0.032, 0.32], [0.04 + m * 0.055, 0.030, 0.42]], r: [0.036, 0.028, 0.026], sides: 7, color: m > 0 ? k : "#f0d6b0", id: 246 + (m > 0 ? 1 : 0) }); c.stroke({ at: (u, v, out) => { out[0] = 0.02 + m * 0.045 + u; out[1] = 0.140 + v; out[2] = 0.372 - Math.abs(m * 0.045 + u) * 0.4; return out; }, pts: [[-0.016, 0.003], [0, -0.004], [0.016, 0.003]], w: 0.007, normal: [m * 0.3, 0.6, 0.74], lift: 0.004, id: 242 }); } c.tube({ path: [[0.02, 0.07, -0.24], [-0.10, 0.045, -0.31], [-0.20, 0.035, -0.22], [-0.21, 0.03, -0.10]], r: [0.034, 0.026, 0.020, 0.006], sides: 6, color: k, id: 248 }); g.dog = c.done(); }
    { const c = clay(); c.ball({ r: 0.062, at: [0, 0.085, 0], rot: [-0.2, 0, 0], scale: [0.80, 0.80, 1.5], sides: 9, rings: 6, color: "#8b93a8", id: 250 }); c.ball({ r: 0.040, at: [0, 0.125, 0.058], scale: [0.85, 1.05, 0.9], sides: 7, rings: 5, color: "#3f8a7a", id: 251 }); c.ball({ r: 0.030, at: [0, 0.168, 0.075], sides: 7, rings: 5, color: "#6b7390", id: 252 }); c.cyl({ r: 0.009, top: 0.001, h: 0.028, sides: 4, at: [0, 0.164, 0.110], rot: [PI / 2, 0, 0], color: "#e6d8cc", id: 253 }); c.box({ size: [0.055, 0.012, 0.09], at: [0, 0.085, -0.115], rot: [0.12, 0, 0], color: "#4b5268", id: 254 }); for (const m of [-1, 1]) { c.ball({ r: 0.0055, at: [m * 0.027, 0.174, 0.083], sides: 5, rings: 4, color: "#f08a2e", id: 255 }); c.cyl({ r: 0.005, h: 0.045, sides: 4, at: [m * 0.018, 0.022, 0.005], color: "#e8705a", id: 256 }); } g.pigeon = c.done();
      const w = clay(); w.plate({ outline: [[0, 0.055], [0.10, 0.060], [0.21, 0.010], [0.13, -0.045], [0, -0.055]].reverse(), depth: 0.010, rot: [PI / 2, 0, 0], color: "#a5adc2", id: 257 }); g.wing = w.done(); }
    return g;
  };

  // ================= People =================
  const CLOTHS = ["#e8432e", "#f0a02e", "#1fa0a0", "#2f63ad", "#e0628f", "#5fae4a", "#f4e8d2", "#7a3f9a", "#f6c23a", "#d9622b", "#39b0c8", "#a8324a"], LEGS = ["#2f3a5e", "#4a4458", "#6b5a48", "#8a7a5e", "#22315e", "#3a3440"], DARKS = ["#2b1c25", "#241820", "#33222a", "#3a2630"], GREY = "#b9b2bb", SHOES = ["#8a7f86", "#a5826a", "#6f6a7c", "#c9a07c", "#77706c", "#d8cfca"];

  const create = ({ world, bot, crowd = 100 }) => {
    const count = Math.round(64 * crowd / 100); let rand = random(20260);
    const G = shapes ||= build(), root = node(), people = [], pick = l => l[Math.floor(rand() * l.length)];
    const spot = { x: 0, z: 0 }, tints = new Map(), tint = c => { let v = tints.get(c); if (!v) tints.set(c, v = hex(c)); return v; };
    const mk = (geometry, o) => node({ geometry, ...o });
    const person = o => {
      const fem = o.fem, kid = o.kid, fi = o.face ?? Math.floor(rand() * 7), face = G.faces[fi * 2 + (fem ? 1 : 0)], old = fi === 2 || fi === 5, skin = face.skin, size = (kid ? 0.70 : fem ? 0.96 : 1.02) * (0.96 + rand() * 0.08), wide = kid ? 0.95 : 0.94 + rand() * 0.20;
      const cloth = tint(o.cloth || pick(CLOTHS)), printN = o.print ?? (rand() < (fem ? 0.72 : 0.38) ? 1 + Math.floor(rand() * 7) : 0), shift = G.prints[printN], under = fem && rand() < 0.72 && !o.legs;
      const ink = Math.floor(rand() * 200), body = node({ position: { x: 0, y: WAIST, z: 0 } }), n = node({ scale: { x: size, y: size, z: size } });
      const p = { node: n, body, ink, fem, kid, size, seed: rand() * 100 };
      const put = (parent, geometry, extra) => { const q = mk(geometry, { ink, ...extra, castShadow: false }); add(parent, q); return q; }; // far figures cast everybody's shadow
      p.torso = put(body, under ? G.tucked : fem ? G.blouse : G.shirt, { tint: printN && !o.cloth && rand() < 0.35 ? tint("#fff3e0") : cloth, uvShift: shift, scale: { x: wide, y: 1, z: wide } });
      const hs = (kid ? 1.30 : 1.12);
      p.head = put(p.torso, fem ? G.headF : G.headM, { uvShift: face.shift, position: { x: 0, y: 0.450, z: 0.012 }, scale: { x: hs / wide, y: hs, z: hs / wide } });
      // Hair or headwear.
      const hairTint = tint(old ? GREY : pick(DARKS)), roll = o.wear || (fem ? pick(["scarf", "wrap", "hood", "braids", "bun", "afro", "scarf", "braids"]) : pick(["crop", "crop", "cap", "straw", "crop", "cap", "afro"]));
      if (G.wear[roll]) { put(p.head, G.wear[roll], { tint: roll === "straw" ? tint("#e6bf73") : printN || roll === "hood" ? tint(pick(CLOTHS)) : cloth, castShadow: roll !== "scarf" }); if (roll !== "hood") put(p.head, G.hair.crop, { tint: hairTint, castShadow: false, scale: { x: 0.985, y: 0.985, z: 0.985 } }); }
      else put(p.head, G.hair[roll], { tint: hairTint, castShadow: roll === "afro" });
      if (o.apron) put(p.torso, G.apron, { tint: tint(o.apron) }); else if (!fem && rand() < 0.5) put(p.torso, G.collar, { tint: cloth, castShadow: false });
      p.arm = [1, -1].map(m => { const up = put(body, G.sleeve, { tint: p.torso.tint, uvShift: shift, position: { x: m * 0.164 * wide, y: 0.332, z: 0 } }), fore = put(up, G.fore.rest[m > 0 ? 0 : 1], { tint: skin, position: { x: 0, y: -0.272, z: 0 } }); return { up, fore, m, wide: 0.164 * wide }; });
      p.girth = wide * (o.apron ? 1.12 : 1.02);
      const legTint = tint(pick(LEGS)), lw = Math.min(1.08, wide);
      if (under) p.skirt = put(body, o.sit ? G.lap : G.skirt, { tint: printN && rand() < 0.7 ? p.torso.tint : tint(pick(CLOTHS)), uvShift: rand() < 0.6 ? shift : G.prints[Math.floor(rand() * 8)], scale: { x: wide, y: 1, z: wide } }), p.skirt.wide = wide;
      p.leg = [1, -1].map(m => { const th = node({ position: { x: m * (under ? 0.072 : 0.080) * lw, y: -0.10, z: 0 }, ink }); if (!under) { th.geometry = G.thigh; th.tint = legTint; th.castShadow = false; } add(body, th); const sh = put(th, under || kid ? G.bare : G.shin, { tint: under || kid ? skin : legTint, position: { x: 0, y: -0.415, z: 0 } }), ft = put(sh, under || kid ? G.sandal : G.shoe, { tint: under || kid ? skin : tint(SHOES[Math.floor(p.seed) % SHOES.length]), position: { x: 0, y: -0.355, z: 0 } }); return { th, sh, ft }; });
      {
        const css = v => "#" + [0, 1, 2].map(i => Math.round(clamp(v[i]) * 255).toString(16).padStart(2, "0")).join(""), dye = (v, k) => k ? css([v[0] * 0.80 + 0.03, v[1] * 0.76 + 0.02, v[2] * 0.76 + 0.03]) : css(v);
        const top = dye(p.torso.tint, printN), worn = p.head.children[0].tint;
        p.far = T.far({ fem, sit: o.sit, legs: !under, ink, wide, skin: css(skin), hair: css(worn), top, front: o.apron || top, lower: p.skirt ? dye(p.skirt.tint, 1) : css(legTint), shoe: "#4a3a44" });
      }
      add(n, body, p.far.node); add(root, n); people.push(p);
      Object.assign(p, { land: o.land || world, seen: 1, x: 0, z: 0, yaw: 0, px: 0, pz: 0, speed: 0, go: 0, phase: rand() * 6, act: "stand", talk: 0, ox: 0, oz: 0, look: 0, lookAt: 0, order: rand(), away: 0, slow: 0, wait: 0, tick: Math.floor(rand() * 8), rate: 1 });
      SK.move.make(p, { fem, kid, old, sit: o.sit });
      return p;
    };

    // ---- Where they go ----
    const track = pts => { const n = pts.length, at = new Float32Array(n + 1); for (let i = 0; i < n; i++) { const a = pts[i], b = pts[(i + 1) % n]; at[i + 1] = at[i] + Math.hypot(b[0] - a[0], b[1] - a[1]); } return { pts, at, len: at[n], n, share: at[n] }; }, walks = (world.walkways || []).map(track).filter(w => w.len > 4);
    // The avenue and the plaza (the first four loops) are the busy ones.
    walks.forEach((w, i) => { w.share = w.len * (i < 4 ? 1.9 : 0.7); });
    const total = walks.reduce((a, w) => a + w.share, 0);
    const where = { x: 0, z: 0, dx: 0, dz: 1 };
    const along = (w, s, out) => { s = ((s % w.len) + w.len) % w.len; let i = 0; while (i < w.n - 1 && w.at[i + 1] < s) i++; const a = w.pts[i], b = w.pts[(i + 1) % w.n], k = (s - w.at[i]) / (w.at[i + 1] - w.at[i] || 1); out.x = lerp(a[0], b[0], k); out.z = lerp(a[1], b[1], k); const l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; out.dx = (b[0] - a[0]) / l; out.dz = (b[1] - a[1]) / l; return out; };
    const place = (p, x, z, yaw, keep) => { if (!keep && p.land.resolve) { p.land.resolve(x, z, 0.32, spot); x = spot.x; z = spot.z; } p.x = p.px = x; p.z = p.pz = z; p.yaw = yaw; p.node.position.x = x; p.node.position.z = z; p.node.position.y = p.land.groundAt(x, z); p.node.rotation.y = yaw; };
    const walkers = [], grip = (p, kind, i) => { for (const j of i === undefined ? [0, 1] : [i]) p.arm[j].fore.geometry = G.fore[kind][j]; };
    const basket = (p, i, colour) => { grip(p, "fist", i); add(p.arm[i].fore, p.basket = mk(G.basket, { castShadow: false, ink: p.ink, tint: tint(colour), position: { x: i ? 0.022 : -0.022, y: -0.328, z: 0 } })); p.bag = i; };
    const peeler = p => {
      p.peels = 1; p.peeling = 0; grip(p, "fist"); const L = p.arm[0].fore, R = p.arm[1].fore;
      p.onion = mk(G.onion, { castShadow: false, position: { x: -0.040, y: -0.352, z: 0.012 } }); p.peel = mk(G.peel, { castShadow: false, position: { x: 0.030, y: -0.020, z: 0.030 } }); p.knife = mk(G.knife, { castShadow: false, position: { x: 0.022, y: -0.330, z: 0.020 } });
      add(p.onion, p.peel); add(L, p.onion); add(R, p.knife);
    };
    const carry = (p, load) => { p.load = load; add(p.head, mk(G[load], { ink: p.ink, castShadow: false, position: { x: 0, y: 0.305, z: -0.012 }, scale: { x: 0.92, y: 0.92, z: 0.92 } })); add(p.far.body, mk(G[load + "Far"], { ink: p.ink, position: { x: 0, y: 0.80, z: 0 } })); };
    const onWalk = (p, i, m) => { if (!walks.length) return; let s = (i + 0.35 * rand()) / m * total, w = walks[0]; for (w of walks) { if (s < w.share) break; s -= w.share; } setOff(p, w, s / w.share * w.len, 0.35, 0.55); };
    const setOff = (p, w, s, side, more) => { p.walk = w; p.s = s; p.dir = rand() < 0.5 ? 1 : -1; p.lane = side + rand() * more; p.act = "walk"; p.veer = 0; p.go = p.pace = p.kid ? 1.0 + rand() * 0.35 : (p.skirt ? 0.80 : 0.95) + rand() * (p.skirt ? 0.25 : 0.40); along(w, p.s, where); place(p, where.x + where.dz * p.lane * p.dir, where.z - where.dx * p.lane * p.dir, Math.atan2(where.dx * p.dir, where.dz * p.dir)); walkers.push(p); };
    let left = count;
    const elder = world.stalls?.kito, seats = (world.seats || []).filter(s => !elder || Math.hypot(s.x - elder.x, s.z - elder.z) > 1.9).slice(0, Math.round(9 * Math.min(1, crowd / 80))); // nobody sits in front of Mzee Kito
    seats.forEach((s, i) => { const p = person({ fem: i % 2 === 0, sit: true }); p.act = "sit"; p.home = s; left--; place(p, s.x, s.z, s.yaw || 0, true); p.node.position.y = world.groundAt(s.x, s.z); p.seat = s.h ?? 0.45; if (i % 3 === 1) grip(p, "phone", 1), add(p.arm[1].fore, mk(G.phone, { castShadow: false })), p.reads = true; const a = s.yaw || 0, tx = s.x + Math.sin(a) * 0.65, tz = s.z + Math.cos(a) * 0.65; world.resolve(tx, tz, 0.05, spot); p.table = Math.hypot(spot.x - tx, spot.z - tz) > 0.01; });
    const nWalk = Math.round(36 * crowd / 100);
    for (let i = 0; i < nWalk; i++) {
      const load = i % 5 === 1 ? "basin" : i % 5 === 3 ? "crate" : null, p = person({ fem: load === "basin" || i % 2 === 0, kid: !load && i % 7 === 2, wear: load === "basin" ? "scarf" : undefined });
      onWalk(p, i, nWalk); left--;
      if (load) carry(p, load);
      else if (i % 5 === 0 || i % 5 === 4) { basket(p, i & 1, pick(["#e6bf73", "#f4e8d2", "#d9a35a", "#7ec4b0"])); }
    }
    // One pushes a handcart, one rides a bicycle, one waits on a motorbike.
    const pusher = person({ wear: "cap", cloth: "#f6c23a" }), cart = mk(G.cart); onWalk(pusher, 0.5, 3); pusher.act = "push"; pusher.pace = pusher.go = 0.85; pusher.lane = 0.15; add(pusher.node, cart); grip(pusher, "bar"); left--;
    const rider = person({ wear: "straw", cloth: "#f4e8d2", print: 1, legs: true }), bike = node({ geometry: G.bicycle }), spin = [node({ geometry: G.wheel, position: { x: 0, y: 0.335, z: -0.52 } }), node({ geometry: G.wheel, position: { x: 0, y: 0.335, z: 0.56 } })]; onWalk(rider, 1.6, 3); rider.act = "ride"; rider.pace = rider.go = 2.5; rider.lane = 0.05; grip(rider, "bar"); rider.wheels = spin; rider.crank = mk(G.crank, { castShadow: false, position: { x: 0, y: SK.move.BIKE.crank[0], z: SK.move.BIKE.crank[1] } }); add(bike, ...spin, rider.crank); add(rider.node, bike); left--;
    const boda = person({ sit: true, wear: "cap", cloth: "#1fa0a0", print: 0 }), moto = node({ geometry: G.boda }); left--;
    { const s = world.spawn || { x: 0, z: 40, yaw: PI }; place(boda, s.x + 5.5, s.z - 5, -2.2); boda.act = "boda"; grip(boda, "bar"); add(boda.node, moto); }
    // Browsers beside the stalls, away from the screen and from where the player stands to talk.
    const stalls = Object.entries(world.stalls || {}).filter(([id]) => id !== "professor" && id !== "ziada" && id !== "kito");
    stalls.forEach(([id, s], i) => { if (left < 1 || !s.front) return; const dx = Math.cos(s.yaw || 0), dz = -Math.sin(s.yaw || 0), side = s.screen && (s.screen.x - s.x) * dx + (s.screen.z - s.z) * dz > 0 ? -1 : 1, p = person({ fem: i % 3 !== 0 }); left--; place(p, s.front.x + dx * side * 1.7, s.front.z + dz * side * 1.7, (s.yaw || 0) + PI - side * 0.35); p.act = "browse"; if (i % 2) basket(p, 0, "#e6bf73"); });
    // On top of the crowd: somebody behind each of our stalls and, on a computer, some more about the shops.
    for (const s of SK.ours?.sellers || []) { const p = person({ fem: s.fem, wear: s.wear }); p.sells = true; place(p, s.x, s.z, s.yaw, true); }
    if (!SK.math.PHONE) (SK.ours?.folk || []).forEach((s, i) => { const p = person({ fem: i % 3 !== 1, kid: s.kid }); place(p, s.x, s.z, s.yaw); p.act = s.act; });
    // Two who stand face to face have something to say to each other.
    { const all = people.filter(p => p.act === "stand" && !p.sells), faces = (p, q) => Math.abs(turn(Math.atan2(q.x - p.x, q.z - p.z) - p.yaw)) < 0.7; for (const p of all) for (const q of all) if (p !== q && !p.other && !q.other && Math.hypot(p.x - q.x, p.z - q.z) < 1.6 && faces(p, q) && faces(q, p)) { p.act = q.act = "chat"; p.other = q; q.other = p; p.turnOf = 0; q.turnOf = 1; } }
    // Pairs with something to say to each other.
    for (let i = 0; left > 1 && walks.length; i++) {
      const w = walks[i % walks.length]; along(w, w.len * (0.17 + i * 0.29), where); const side = i & 1 ? 1 : -1, cx = where.x + where.dz * side * 2.1, cz = where.z - where.dx * side * 2.1, a = rand() * PI, d = 0.46;
      const p = person({ fem: i % 2 === 0 }), q = person({ fem: i % 3 !== 0 }); left -= 2;
      world.resolve?.(cx, cz, 0.9, spot); const x = spot.x ?? cx, z = spot.z ?? cz;
      place(p, x + Math.sin(a) * d, z + Math.cos(a) * d, a + PI); place(q, x - Math.sin(a) * d, z - Math.cos(a) * d, a);
      p.act = q.act = "chat"; p.other = q; q.other = p; p.turnOf = 0; q.turnOf = 1;
    }
    // Outside the walls, for whoever looks through a fence. They draw their looks from a hat of their own, so that nobody inside changes. A phone has a third.
    { const out = SK.ours?.outside, inside = rand, few = SK.math.PHONE ? 1 / 3 : 1; rand = random(4711);
      for (const { many, side, road, pts, yard } of [...(out?.walks || []), ...SK.station.walks.map(w => ({ ...w, yard: true }))]) {
        const w = track(pts), m = Math.ceil(many * few); w.cross = road;
        for (let i = 0; i < m; i++) {
          const load = i % 5 === 1 ? "basin" : i % 5 === 3 ? "crate" : null, p = person({ land: yard ? SK.station.land : road ? out.road : out.flat, fem: load === "basin" || i % 2 === 0, kid: !load && i % 7 === 2, wear: load === "basin" ? "scarf" : undefined }); setOff(p, w, (i + rand() * 0.6) / m * w.len, ...side);
          if (load) carry(p, load); else if (i % 5 === 0) basket(p, i & 1, pick(["#e6bf73", "#f4e8d2", "#d9a35a", "#7ec4b0"]));
        }
      }
      (out?.pairs || []).forEach(([x, z, u, v], i) => { const p = person({ land: out.flat, fem: i % 2 === 0 }), q = person({ land: out.flat, fem: i % 3 !== 0 }), a = Math.atan2(u - x, v - z); place(p, x, z, a); place(q, u, v, a + PI); p.act = q.act = "chat"; p.other = q; q.other = p; p.turnOf = 0; q.turnOf = 1; });
      (out?.stand || []).forEach(([x, z, yaw, kid], i) => { const p = person({ land: out.flat, fem: i % 2 === 1, kid }); place(p, x, z, yaw); });
      for (let i = 0; i < SK.train.COUNT; i++) { const p = person({ land: SK.train.LAND, fem: i % 2 === (i >> 2) }), [x, z, yaw] = SK.train.start(i); place(p, x, z, yaw); SK.train.passenger(p, i, track); walkers.push(p); if (i % 4 === 1 || i === 6) basket(p, i & 1, pick(["#e6bf73", "#7ec4b0", "#d9a35a"])); }
      (out?.platform || []).forEach(([x, z, yaw, kid], i) => { const p = person({ land: out.raised, fem: i % 2 === 0, kid }); place(p, x, z, yaw); });
      rand = inside; }
    // The last evening's crowd (js/evening.js): out of sight till then, and never thinned out for a talk. They have a hat of their own as well.
    const evening = [];
    { const inside = rand; rand = random(1907);
      for (const s of SK.evening.FOLK) { const p = person(s); place(p, s.x, s.z, s.yaw, true); p.act = s.act; if (s.sit) { p.seat = s.seat; p.node.position.y = s.up || 0; } p.step = s.step; if (s.peels) peeler(p); p.out = !!s.out; p.first = s.first; p.late = s.late; p.leaves = !!s.leaves; p.from = [s.x, s.z, s.yaw]; p.evening = true; p.node.visible = false; evening.push(p); }
      rand = inside; }
    // Whoever walks round by the stage at other times is one of them then.
    const passers = walkers.filter(p => p.walk === walks[6] || p.walk === walks[7]);
    const ranked = people.filter(p => !p.evening).sort((a, b) => a.order - b.order), n = ranked.length;
    // Their shadows are cast by a plank on wheels.
    const plank = (y, z, w, h, l) => mk(G.plank, { castShadow: "only", position: { x: 0, y, z }, scale: { x: w, y: h, z: l } });
    add(cart, plank(0.62, 1.1, 0.8, 0.2, 1.1), plank(0.32, 1.12, 0.9, 0.5, 0.5)); add(bike, plank(0.33, -0.52, 0.05, 0.6, 0.6), plank(0.33, 0.56, 0.05, 0.6, 0.6), plank(0.80, 0, 0.12, 0.2, 0.9)); add(moto, plank(0.3, -0.62, 0.12, 0.6, 0.6), plank(0.3, 0.66, 0.12, 0.6, 0.6), plank(0.68, 0, 0.24, 0.45, 1.3));
    for (const n of [cart, bike, moto, ...spin]) n.castShadow = false;
    const things = [{ thing: cart, owner: pusher }, { thing: bike, owner: rider }, { thing: moto, owner: boda }];
    let busy = 1, stands = false, joined = null;
    const lane = { on: false, x: 0, z: 0 };
    const setBusy = k => { busy = clamp(k); const show = Math.ceil(busy * n); for (let i = 0; i < n; i++) ranked[i].node.visible = i < show || !!ranked[i].trip; if (stands) for (const p of joined || passers) p.node.visible = false; for (const p of people) if (p.other && !p.other.node.visible) p.node.visible = false; };
    const setEvening = on => { stands = on; for (const p of evening) p.node.visible = on && !p.out && (!p.late || !!joined); setBusy(busy); };
    const hide = (p, out) => { p.out = out; p.node.visible = stands && !out && (!p.late || !!joined); };
    // The longest queue has taken up everybody who was walking about, and nobody else stands where it goes.
    const setLong = places => { joined = places && new Set(ranked.filter(p => !p.trip && p.land === world && (p.walk || places.some(([x, z]) => Math.hypot(x - p.x, z - p.z) < 1)))); if (stands) setEvening(true); };

    // ---- One person's frame ----
    const mind = { moved: 0, turned: 0, look: 0, nod: 0, talk: 0, hears: 0, reach: 0, lift: 0, high: 0, stoop: 0, sells: false };
    // From one place to another and no further: into the queue, and back.
    const trek = (p, dt) => {
      const k = p.trek; if ((k.wait -= dt) > 0) return;
      while (k.by.length && Math.hypot(k.by[0][0] - p.x, k.by[0][1] - p.z) < 0.4) k.by.shift();
      const [x, z, yaw = 0] = k.by[0] || k.to;
      const dx = x - p.x, dz = z - p.z, d = Math.hypot(dx, dz), off = turn((d > 0.2 ? Math.atan2(dx, dz) : yaw) - p.yaw), on = k.by.length > 0, want = d > 0.03 ? Math.min(1.05, on ? 9 : 0.12 + d * 1.6) * clamp(Math.cos(off), on ? 0.3 : 0) * (k.room ?? 1) : 0;
      p.speed += ((d > 0.2 ? want : Math.min(want, 0.3)) - p.speed) * damp(5, dt); p.yaw = turn(p.yaw + clamp(off * 4, -2.4, 2.4) * dt);
      if (d > 1e-3) {
        const go = Math.min(d, p.speed * dt); k.room = 1; let ax = dx / d, az = dz / d, aside = 0;
        // Round whoever stands in the way, on the side that is nearer, and round the stalls.
        if (d > 0.9 || on) for (const q of evening) { if (q === p || !q.node.visible) continue; const u = q.x - p.x, v = q.z - p.z, f = u * ax + v * az, l = u * az - v * ax; if (q.trek && q.trek.wait <= 0 && q.trek.turn < k.turn && f > 0 && f < 1.1 && Math.abs(l) < 0.6) k.room = Math.min(k.room, clamp((f - 0.5) / 0.6, 0.1)); // whoever set off later stays off the other's heels
          else if (f > -0.2 && f < 1.3 && Math.abs(l) < 0.75) aside += (l > 0 ? -1 : 1) * (0.75 - Math.abs(l)) * 2.2; }
        aside = clamp(aside, -1.4, 1.4); const bx = ax + az * aside, bz = az - ax * aside, m = Math.hypot(bx, bz); p.x += bx / m * go; p.z += bz / m * go;
        if (d > 0.9) { world.resolve(p.x, p.z, 0.3, spot); const e = damp(8, dt); p.x += (spot.x - p.x) * e; p.z += (spot.z - p.z) * e; }
      }
      p.node.position.x = p.x; p.node.position.z = p.z; p.node.rotation.y = p.yaw;
      if (d < 0.03 && Math.abs(off) < 0.02) { p.trek = null; p.speed = 0; }
    };
    const step = (p, dt, t, px, pz) => {
      if (p.trip) SK.train.plan(p, dt); if (p.trek) trek(p, dt); const pos = p.node.position, wx = p.x, wz = p.z, wy = p.yaw;
      if (p.walk) {
        // Slow for whoever is in the way; stop now and then to look at something.
        let want = p.go;
        if (p.act === "walk") { p.wait -= dt; if (p.wait < -14 - p.order * 26) { p.wait = 2 + p.order * 4; } if (p.wait > 0) want = 0; }
        const dx = px - p.x, dz = pz - p.z, d = Math.hypot(dx, dz), ahead = (dx * Math.sin(p.yaw) + dz * Math.cos(p.yaw)), reach = p.act === "push" ? 3.4 : p.act === "ride" ? 3.6 : 1.9;
        let ax = 0, az = 0;
        if (d < reach && ahead > -0.4) { const side = dx * Math.cos(p.yaw) - dz * Math.sin(p.yaw) > 0 ? -1 : 1, push = (1 - d / reach) * 1.5; ax += Math.cos(p.yaw) * side * push; az -= Math.sin(p.yaw) * side * push; if (d < reach * 0.55 && Math.abs(dx * Math.cos(p.yaw) - dz * Math.sin(p.yaw)) < 0.7) want *= p.act === "walk" ? 0.35 : 0; }
        if (p.block) { ax += p.bx; az += p.bz; want *= p.block; }
        if (p.walk.cross) want = SK.train.pace(p, want);
        p.ox += (ax - p.ox) * damp(3, dt); p.oz += (az - p.oz) * damp(3, dt);
        p.speed += (want - p.speed) * damp(4, dt);
        // They walk where they face and turn no faster than people do, slowing into a bend. Their mark on the path keeps a step ahead of them.
        const [ahead2, quick] = p.act === "ride" ? [2.0, 1.5] : p.act === "push" ? [1.2, 1.3] : [0.85, 3.0];
        along(p.walk, p.s + p.dir * ahead2, where);
        let x = where.x + where.dz * p.lane * p.dir + p.ox, z = where.z - where.dx * p.lane * p.dir + p.oz;
        if (Math.abs(p.ox) + Math.abs(p.oz) > 0.15) { p.land.resolve(x, z, 0.30, spot); x = spot.x; z = spot.z; }
        const mx = x - p.x, mz = z - p.z, l = Math.hypot(mx, mz) || 1e-3, off = turn(Math.atan2(mx, mz) - p.yaw), go = p.speed * lerp(1, 0.4, smooth(0.35, 1.5, Math.abs(off))) * dt;
        p.veer += (clamp(off * 3.4, -quick, quick) * clamp(p.speed * 2.5) - p.veer) * damp(9, dt); p.yaw = turn(p.yaw + p.veer * dt);
        const hx = Math.sin(p.yaw) + mx / l * 0.6, hz = Math.cos(p.yaw) + mz / l * 0.6, hl = Math.hypot(hx, hz) || 1; p.x += hx / hl * go; p.z += hz / hl * go;
        p.s += go * p.dir * clamp(1 + (ahead2 - l) * 1.6, 0.35, 2);
        p.land.resolve(p.x, p.z, 0.28, spot); p.x += (spot.x - p.x) * damp(8, dt); p.z += (spot.z - p.z) * damp(8, dt);
        pos.x = p.x; pos.z = p.z; pos.y += (p.land.groundAt(p.x, p.z) - pos.y) * damp(10, dt); p.node.rotation.y = p.yaw;
      }
      // Where they look: a glance, a while, another glance; at a friend, at the goods, at a robot rolling by.
      const E = p.eye, M = mind, q = p.style.r, go = Math.hypot(p.x - wx, p.z - wz), stops = p.speed < 0.3; E.t -= dt;
      if (E.t <= 0) {
        const far = q(), side = q() < 0.5 ? -1 : 1; E.t = 1.1 + q() * (stops ? 3.6 : 2.6);
        if (p.act === "browse") { E.x = (q() - 0.5) * 0.8; E.y = 0.22 + q() * 0.20; if (far > 0.8) { E.x = side * 0.7; E.y = 0.02; } }
        else if (p.act === "watch") { E.x = far > 0.78 ? side * (0.35 + q() * 0.45) : (q() - 0.5) * 0.24; E.y = far > 0.78 ? 0.02 : -0.09; } // the stage is higher than they are
        else if (p.act === "chat") { E.x = far > 0.72 ? side * (0.3 + q() * 0.4) : (q() - 0.5) * 0.1; E.y = far > 0.72 ? q() * 0.18 : 0.01; }
        else { E.x = stops ? side * far * 0.95 : far > 0.6 ? side * (0.25 + q() * 0.6) : (q() - 0.5) * 0.12; E.y = (q() - 0.35) * 0.16; }
      }
      M.moved = go < 0.5 ? go : 0; M.turned = turn(p.yaw - wy); M.look = E.x; M.nod = E.y; M.talk = M.hears = M.reach = M.lift = M.high = 0; M.sells = !!p.sells;
      if (p.act === "chat" && p.other) {
        // They take turns, for as long as it takes, and sometimes nobody says anything.
        const pair = Math.min(p.seed, p.other.seed), now = SK.move.drift(t * 0.55, pair) * (p.turnOf ? -1 : 1); M.talk = smooth(0.04, 0.24, now); M.hears = smooth(0.04, 0.24, -now);
        M.nod += M.hears * Math.max(0, Math.sin(t * 5.1 + p.seed)) * 0.11 * smooth(0.1, 0.4, SK.move.drift(t * 0.7, p.seed));
      } else if (p.act === "browse") {
        // Picks something up, looks it over, puts it back; not every time.
        const every = 9 + p.seed % 4, c = t + p.seed * 3, n = Math.floor(c / every), u = c - n * every; if (Math.sin(n * 12.9 + p.seed) > -0.35) { M.reach = smooth(1.0, 1.9, u) * (1 - smooth(2.3, 3.1, u)) + smooth(5.6, 6.3, u) * (1 - smooth(6.6, 7.4, u)); M.lift = smooth(2.2, 2.9, u) * (1 - smooth(6.5, 7.2, u)); }
      }
      const dx = px - p.x, dz = pz - p.z, d = Math.hypot(dx, dz);
      if (d < 4.2 && d > 0.3 && p.act !== "browse") { const off = turn(Math.atan2(dx, dz) - p.node.rotation.y); if (Math.abs(off) < 1.35) { M.look = clamp(off, -0.95, 0.95); M.nod = p.kid ? 0 : 0.08; } }
      if (p.peels && !p.eyes && M.nod !== 0.08) { const up = smooth(0.35, 0.6, SK.move.drift(t * 0.3, p.seed)) * (p.peeling); M.look *= up; M.nod = lerp(0.50, 0, up); } // his eyes are on the knife, and up from it now and then
      if (p.touches) { M.reach = M.high = 1; M.look = -0.25; M.nod = 0.12; } // her own name, on the blackboard
      if (p.eyes) { M.look = clamp(turn(Math.atan2(p.eyes[0] - p.x, p.eyes[1] - p.z) - p.node.rotation.y), -1.1, 1.1); M.nod = 0.03; }
      if (p.load) { M.look *= 0.4; M.nod = 0; }
      M.stoop = p.stoop || 0; if (M.stoop) M.look *= 1 - M.stoop;
      SK.move.pose(p, dt, t, M); if (p.after) p.after(p, dt);
    };

    // The far figure takes its stance from the near one.
    const stand = p => {
      const F = p.far, b = p.body, f = F.node, tr = p.torso.rotation;
      f.position.y = b.position.y; f.position.z = b.position.z; f.position.x = b.position.x; f.rotation.y = b.rotation.y; f.rotation.z = b.rotation.z; F.body.rotation.x = tr.x; F.body.rotation.y = tr.y; F.body.rotation.z = tr.z;
      for (let i = 0; i < 2; i++) { const a = p.arm[i], r = F.arms[i].rotation; r.x = a.up.rotation.x + a.fore.rotation.x * 0.5; r.y = a.up.rotation.y; r.z = a.up.rotation.z; if (F.legs.length === 2) F.legs[i].rotation.x = p.leg[i].th.rotation.x + p.leg[i].sh.rotation.x * 0.25; }
    };

    // ---- Animals ----
    const home = (() => { const w = walks[0]; if (!w) return () => ({ x: 4 + rand() * 6, z: 4 + rand() * 6 }); return (i, m, off) => { const w2 = walks[i % walks.length]; along(w2, w2.len * (i + 0.6) / m, where); world.resolve(where.x + where.dz * off, where.z - where.dx * off, 0.5, spot); return { x: spot.x, z: spot.z }; }; })();
    const beasts = [], HENS = ["#f4e8d8", "#c9703a", "#f4e8d8", "#6b4a42", "#e0a05a", "#c9703a", "#4a3a42", "#f4e8d8", "#d98a4a"];
    HENS.forEach((k, i) => { const h = home(Math.floor(i / 3), 3, 2.6), body = mk(G.hen, { tint: tint(k), castShadow: false, ink: i * 23 }), head = mk(G.henHead, { tint: tint(k), castShadow: false, ink: i * 23, position: { x: 0, y: 0.20, z: 0.085 } }); add(body, head); add(root, body); beasts.push({ kind: "hen", node: body, head, hx: h.x, hz: h.z, x: h.x + rand() * 1.6 - 0.8, z: h.z + rand() * 1.6 - 0.8, yaw: rand() * 6, t: rand() * 3, go: 0, peck: 0, r: 2.2, run: 1.0, seed: rand() * 9 }); });
    ["#f4ece2", "#8a6248"].forEach((k, i) => { const h = home(1 + i, 4, -3.0), body = mk(G.goat, { tint: tint(k), ink: 40 + i * 60 }), head = mk(G.goatHead, { tint: tint(k), ink: 40 + i * 60, position: { x: 0, y: 0.62, z: 0.27 } }), legs = [[1, 1], [-1, 1], [1, -1], [-1, -1]].map(([a, b]) => mk(G.goatLeg, { tint: tint(k), ink: 40 + i * 60, position: { x: a * 0.080, y: 0.40, z: b * 0.19 } })); add(body, head, ...legs); add(root, body); beasts.push({ kind: "goat", node: body, head, legs, hx: h.x, hz: h.z, x: h.x, z: h.z, yaw: rand() * 6, t: 2 + rand() * 4, go: 0, peck: 0, r: 2.6, run: 0.75, seed: rand() * 9, ph: 0 }); });
    const dog = mk(G.dog); { const s = seats[0] || { x: 3, z: 8, yaw: 0 }; world.resolve(s.x + 1.3, s.z + 0.7, 0.45, spot); dog.position.x = spot.x; dog.position.z = spot.z; dog.position.y = world.groundAt(spot.x, spot.z); dog.rotation.y = 0.9; add(root, dog); }
    const birds = []; for (let i = 0; i < 14; i++) { const h = home(Math.floor(i / 7) * 2, 4, 1.2), body = mk(G.pigeon, { castShadow: false, ink: i * 17, tint: tint(["#ffffff", "#e8dccc", "#cfd6e8"][i % 3]) }), wings = [0, 1].map(m => mk(G.wing, { castShadow: false, visible: false, ink: i * 17, position: { x: m ? -0.03 : 0.03, y: 0.105, z: 0 }, rotation: { x: 0, y: m ? PI : 0, z: 0 } })); add(body, ...wings); add(root, body); birds.push({ node: body, wings, x: h.x + rand() * 2.4 - 1.2, z: h.z + rand() * 2.4 - 1.2, y: 0, yaw: rand() * 6, t: rand() * 2, fly: 0, fx: 0, fz: 0, tx: 0, tz: 0, hop: 0, seed: rand() * 9, flock: Math.floor(i / 7) }); }
    const roost = [0, 1, 2, 3, 4, 5].map(i => home(i, 6, i & 1 ? 1.4 : -1.4)), at = [0, 2];
    for (const b of birds) { const r = roost[at[b.flock] % roost.length]; b.x = r.x + rand() * 2.4 - 1.2; b.z = r.z + rand() * 2.4 - 1.2; }

    const animals = (dt, t, px, pz, eye) => {
      for (const b of beasts) {
        b.node.visible = Math.hypot(b.x - eye.x, b.z - eye.z) < BEASTS;
        const dx = b.x - px, dz = b.z - pz, d = Math.hypot(dx, dz); b.t -= dt;
        const scare = d < (b.kind === "hen" ? 1.7 : 1.2);
        if (scare) { b.go = b.run * (b.kind === "hen" ? 2.4 : 1.6); b.yaw = turn(b.yaw + turn(Math.atan2(dx, dz) - b.yaw) * damp(9, dt)); b.t = 0.7; }
        else if (b.t <= 0) { const q = random(Math.floor(t * 60) + Math.floor(b.seed * 1000))(); if (q < 0.42) { b.go = b.run * 0.5; b.t = 0.6 + q * 3; b.want = Math.hypot(b.x - b.hx, b.z - b.hz) > b.r ? Math.atan2(b.hx - b.x, b.hz - b.z) : b.yaw + (q - 0.21) * 7; } else { b.go = 0; b.t = 1 + q * 2.4; b.want = b.yaw; } }
        if (b.go > 0) { if (!scare && b.want !== undefined) b.yaw = turn(b.yaw + turn(b.want - b.yaw) * damp(4, dt)); world.resolve(b.x + Math.sin(b.yaw) * b.go * dt, b.z + Math.cos(b.yaw) * b.go * dt, b.kind === "hen" ? 0.12 : 0.35, spot); b.x = spot.x; b.z = spot.z; }
        const N = b.node; N.position.x = b.x; N.position.z = b.z; N.rotation.y = b.yaw;
        const y = world.groundAt(b.x, b.z);
        if (b.kind === "hen") { const still = b.go < 0.01, p = still ? Math.max(0, Math.sin(t * 7 + b.seed)) * (Math.sin(t * 0.8 + b.seed) > 0 ? 1 : 0) : 0; b.peck += (p - b.peck) * damp(18, dt); b.head.rotation.x = b.peck * 1.9; b.head.position.z = 0.085 + (still ? 0 : Math.sin(t * 22) * 0.012); N.rotation.x = b.peck * 0.30; N.rotation.z = still ? 0 : Math.sin(t * 20 + b.seed) * 0.07; N.position.y = y; }
        else { b.ph += b.go * dt * 7; for (let i = 0; i < 4; i++) b.legs[i].rotation.x = Math.sin(b.ph + (i === 0 || i === 3 ? 0 : PI)) * 0.42 * clamp(b.go * 2); const graze = b.go < 0.01 && Math.sin(t * 0.35 + b.seed) > -0.1 ? 1 : 0; b.peck += (graze - b.peck) * damp(3, dt); b.head.rotation.x = b.peck * 1.65 + Math.sin(t * 6) * 0.03 * b.peck; b.head.rotation.y = (1 - b.peck) * Math.sin(t * 0.5 + b.seed) * 0.5; N.position.y = y; }
      }
      dog.scale.y = 1 + Math.sin(t * 1.9) * 0.035;
      for (let f = 0; f < 2; f++) { let near = false; for (const b of birds) if (b.flock === f && b.fly <= 0 && Math.hypot(b.x - px, b.z - pz) < 2.6) near = true; if (near) { let best = at[f], far = -1; for (let i = 0; i < roost.length; i++) { const d = Math.hypot(roost[i].x - px, roost[i].z - pz); if (i !== at[1 - f] && d > far && d < 34) { far = d; best = i; } } at[f] = best; for (const b of birds) if (b.flock === f && b.fly <= 0) { b.fly = 1; b.wait = (b.seed % 1) * 0.35; b.fx = b.x; b.fz = b.z; const a = b.seed * 5; b.tx = roost[best].x + Math.cos(a) * 1.4; b.tz = roost[best].z + Math.sin(a) * 1.4; b.dur = 2.2 + Math.hypot(b.tx - b.x, b.tz - b.z) * 0.10 + (b.seed % 0.7); } } }
      for (const b of birds) {
        const N = b.node; N.visible = Math.hypot(N.position.x - eye.x, N.position.z - eye.z) < BEASTS;
        if (b.fly > 0) {
          if (b.wait > 0) { b.wait -= dt; continue; }
          b.fly -= dt / b.dur; const k = 1 - Math.max(0, b.fly), e = k * k * (3 - 2 * k), up = Math.sin(Math.min(1, k * 1.02) * PI), s = Math.sin(k * PI * 2 + b.seed) * 1.6 * up;
          N.position.x = lerp(b.fx, b.tx, e) + s; N.position.z = lerp(b.fz, b.tz, e) + s * 0.6; N.position.y = lerp(world.groundAt(b.fx, b.fz), world.groundAt(b.tx, b.tz), e) + up * (4.2 + b.seed * 0.25); N.rotation.y = Math.atan2(b.tx - b.fx, b.tz - b.fz); N.rotation.x = -0.4 * (0.5 - k);
          const flap = Math.sin(t * 34 + b.seed) * 0.95; for (let i = 0; i < 2; i++) { b.wings[i].visible = true; b.wings[i].rotation.z = flap; }
          if (b.fly <= 0) { b.x = b.tx; b.z = b.tz; b.yaw = N.rotation.y; N.rotation.x = 0; b.wings[0].visible = b.wings[1].visible = false; }
        } else { b.t -= dt; if (b.t <= 0) { b.t = 0.5 + (Math.sin(t * 13 + b.seed * 9) + 1) * 0.8; b.go = Math.sin(t * 7 + b.seed * 3) > 0 ? 0.35 : 0; b.yaw += Math.sin(t * 31 + b.seed) * 1.2; } if (b.go) { b.x += Math.sin(b.yaw) * b.go * dt; b.z += Math.cos(b.yaw) * b.go * dt; } N.position.x = b.x; N.position.z = b.z; N.position.y = world.groundAt(b.x, b.z); N.rotation.y = b.yaw; N.rotation.x = b.go ? Math.sin(t * 16 + b.seed) * 0.06 : Math.max(0, Math.sin(t * 6 + b.seed)) * 0.45; }
      }
    };

    // ---- Frame ----
    let frame = 0; const last = { x: 1e9, z: 1e9 };
    const update = (dt, t, eye) => {
      frame++;
      const px = bot.node.position.x, pz = bot.node.position.z, own = Math.hypot(eye.x - px, eye.z - pz) < 0.6;
      // The picture jumped to somewhere else: nobody is halfway there.
      const cut = Math.hypot(eye.x - last.x, eye.z - last.z) > 1.5; last.x = eye.x; last.z = eye.z;
      // Walkers give way to each other: a few pairs are looked at each frame.
      for (let i = frame % 4; i < walkers.length; i += 4) {
        const p = walkers[i]; p.block = 0; p.bx = p.bz = 0; const sx = Math.sin(p.yaw), sz = Math.cos(p.yaw);
        for (const q of people) { if (q === p || !q.node.visible) continue; const dx = q.x - p.x, dz = q.z - p.z, a = dx * sx + dz * sz; if (a < 0 || a > 1.8) continue; const l = dx * sz - dz * sx; if (Math.abs(l) > 0.62) continue; const k = 1 - a / 1.8, s = l > 0 ? -1 : 1; p.bx += sz * s * k * 0.75; p.bz -= sx * s * k * 0.75; p.block = Math.max(0.35, a / 1.8); }
      }
      for (const p of people) {
        if (!p.node.visible) continue;
        // Nobody walks between the camera and two people talking.
        if (lane.on && !p.peels && !p.touches && !p.leaves) { const vx = eye.x - lane.x, vz = eye.z - lane.z, k = ((p.x - lane.x) * vx + (p.z - lane.z) * vz) / (vx * vx + vz * vz || 1); p.aside = k > -0.1 && k < 1.5 && Math.hypot(p.x - lane.x - vx * k, p.z - lane.z - vz * k) < 1.3; } else p.aside = false;
        const d = Math.hypot(p.x - eye.x, p.z - eye.z), every = !SK.math.PHONE ? 1 : d > 60 ? 6 : d > 34 ? 3 : 1, rest = p.node.away ? 4 : every; // nobody sees them: every fourth picture is enough
        p.slow += dt;
        // Near: every part, and a plain figure for the shadow. Further off: the plain figure alone. Past that, nobody.
        const near = d < (p.near ? NEAR + 0.8 : NEAR - 0.8); p.near = near;
        // Somebody right in front of the lens would fill the picture: they fade as they come, and are back when they have passed.
        // Through PoWBoT's own eyes they may come much closer. A phone simply leaves them out.
        const want = p.aside ? 0 : SK.math.PHONE ? +(d > 1.7) : own ? smooth(0.35, 0.75, d) : smooth(1.2, 2.3, d);
        p.seen = cut || SK.math.PHONE ? want : Math.min(p.seen + clamp(want - p.seen, -dt * 6, dt * 4), own ? 1 : smooth(0.5, 1.4, d));
        p.body.fade = p.seen;
        const hid = p.trip && SK.train.gone(p) || (p.land === SK.station.land || p.trip) && !SK.station.seen(eye, p.x - 0.6, p.x + 0.6, p.z - 0.6, p.z + 0.6); // behind the north shops
        p.body.visible = near && p.seen > 0 && !hid; p.far.show(hid ? 0 : p.seen < 0.3 && p.aside ? 0 : near ? 2 : d < GONE ? 1 : 0, d < SHADE);
        if ((frame + p.tick) % rest && !p.trip) continue;
        if (d > GONE && !p.walk && !p.trip) { p.slow = 0; continue; }
        step(p, Math.min(p.slow, 0.12), t, px, pz); stand(p); p.slow = 0;
      }
      for (const { thing, owner } of things) { const d = Math.hypot(owner.x - eye.x, owner.z - eye.z); thing.fade = owner.seen; thing.visible = owner.node.visible && d < THINGS && owner.seen > 0; }
      animals(dt, t, px, pz, eye);
    };
    for (const p of people) { p.slow = 0; for (let i = 0; i < 12; i++) step(p, 0.05, i * 0.05, 1e4, 1e4); stand(p); }
    SK.train.crowd(people);
    return { root, people, update, setBusy, setEvening, setLong, hide, shapes: G, evening, place, grip, lane, birds, beasts };
  };
  SK.crowd = { create };
})();
