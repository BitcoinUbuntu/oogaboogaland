// PoWBoT, and the cheap copy of him that did the damage. PoWBoT is the mascot himself: his real model, his own phone grip, wave
// and faces, from js/bot-model.js (tools/mascot.mjs makes it). Nothing is added to him and nothing is redrawn; only his driving
// is worked out here. The Other One is the same shape after somebody in a hurry copied it, minus the wheels.
//
// His rig keeps Blender's own numbers: z is up, he faces -y, he is 11.3 tall, angles are degrees. `frame` turns that into metres.
(() => {
  "use strict";
  const SK = window.SK, { node, add, clamp, lerp, smooth, damp, turn, random, hex, mat4 } = SK.math, A = SK.arms, PI = Math.PI;
  // A child's height, a head below the traders he looks up to. The box and the tape deck of the copy were made for a 1.45 m one.
  const TALL = 1.2, FIT = TALL / 1.45, SIZE = TALL / 11.3, HUB = 0.64, TYRE = 0.98 * SIZE, FLOATS = SK.kit.FLOATS, M = SK.mascot;

  // ---------- Matrices, written in place ----------
  const spin = (m, axis, degrees) => {
    const c = Math.cos(degrees * PI / 180), s = Math.sin(degrees * PI / 180), a = axis === 0 ? 4 : axis === 1 ? 8 : 0, b = axis === 0 ? 8 : axis === 1 ? 0 : 4;
    for (let i = 0; i < 3; i++) { const p = m[a + i], q = m[b + i]; m[a + i] = p * c + q * s; m[b + i] = q * c - p * s; }
    return m;
  };
  const shift = (m, x, y, z) => { for (let i = 0; i < 3; i++) m[12 + i] += m[i] * x + m[4 + i] * y + m[8 + i] * z; return m; };
  const times = (() => { const t = mat4.create(); return (out, a, b) => { mat4.mul(t, a, b); out.set(t); return out; }; })();
  const between = (t, a, b, c, d) => smooth(a, b, t) - smooth(c, d, t);   // 0, up to 1, back to 0

  // ---------- The model ----------
  const bytes = (() => { let all = null; return () => all ||= Uint8Array.from(atob(M.data), c => c.charCodeAt(0)); })();
  const view = (Type, at, n) => { const b = bytes(); return new Type(b.buffer.slice(at, at + n * Type.BYTES_PER_ELEMENT)); };
  const ink = (() => { let n = 0; return () => 1 + (n = (n + 37) % 251); })();
  // One mesh of his as one drawable. `paint(tone, x, y, z)` says what colour a point is; without it, his own.
  const COLOURS = M.tones.map(t => hex(t[1])), NAMES = M.tones.map(t => t[0]), FACE = /^(Coin|Symbol|Tongue|Screen)/, INKED = /^(Drawn line|Black)$/, GLARE = /glare$/, SHINES = { "Coin": -2, "Ear metal": -3 };   // his lines are drawn already; his reflections come from the light (js/ink.js)
  const build = (m, paint) => {
    const P = view(Int16Array, m.points, m.n * 3), N = view(Int8Array, m.normals, m.n * 3), T = view(Uint8Array, m.tones, m.n), I = view(Uint16Array, m.index, m.corners), W = m.middles && view(Int16Array, m.middles, m.n * 3), U = m.under && view(Uint8Array, m.under, m.n), d = new Float32Array(m.n * FLOATS), k = M.scale / 32767;
    const lo = [99, 99, 99], hi = [-99, -99, -99];
    let at = 0;
    const shown = [];
    for (const [corners, line] of m.parts) {
      const base = ink();
      if (GLARE.test(NAMES[T[I[at]]])) { at += corners; continue; }
      for (const end = at + corners; at < end; at++) {
        const v = I[at], o = v * FLOATS, name = NAMES[T[v]], c = paint && paint(NAMES[T[v]], P[v * 3] * k, P[v * 3 + 1] * k, P[v * 3 + 2] * k) || COLOURS[T[v]];
        for (let a = 0; a < 3; a++) { const p = P[v * 3 + a] * k; d[o + a] = p; d[o + 3 + a] = N[v * 3 + a] / 127; d[o + 6 + a] = c[a]; lo[a] = Math.min(lo[a], p); hi[a] = Math.max(hi[a], p); }
        if (FACE.test(NAMES[T[v]])) d[o + 9] = 0.35;   // a coin shines a little, in any shade
        d[o + 10] = INKED.test(name) ? 255 : 1 + (base + T[v] * 7) % 253; d[o + 12] = paint ? -1 : SHINES[name] || -1.2; d[o + 13] = -1; shown.push(v);
        // His own lines, and the skin beside a painted band: the way to the middle in place of a colour, and the colour underneath packed behind it (js/ink.js).
        if (U && U[v] < 255) {
          const c = paint && paint(NAMES[U[v]], P[v * 3] * k, P[v * 3 + 1] * k, P[v * 3 + 2] * k) || COLOURS[U[v]], b = i => Math.round(Math.sqrt(clamp(c[i])) * 255);
          for (let a = 0; a < 3; a++) d[o + 6 + a] = W[v * 3 + a] * k;
          d[o + 13] = -2 - (b(0) * 65536 + b(1) * 256 + b(2)); if (line) d[o + 12] = -1.4;
        }
      }
    }
    const g = { data: d, index: Uint32Array.from(shown), count: shown.length, x: (lo[0] + hi[0]) / 2, y: (lo[1] + hi[1]) / 2, z: (lo[2] + hi[2]) / 2, r: Math.hypot(hi[0] - lo[0], hi[1] - lo[1], hi[2] - lo[2]) / 2 + 0.2, version: 0 };
    if (m.shapes) { g.rest = Float32Array.from(P, v => v * k); g.shapes = Object.fromEntries(Object.entries(m.shapes).map(([n, a]) => [n, Float32Array.from(view(Int16Array, a, m.n * 3), (v, i) => v * k - g.rest[i])])); g.now = Object.fromEntries(Object.keys(m.shapes).map(n => [n, 0])); }
    return g;
  };
  // Blends a face or a hand between the shapes Blender gave it; `want` holds a weight by name.
  const reshape = (g, want) => {
    let moved = false;
    for (const n in g.shapes) { const w = want[n] || 0; if (Math.abs(w - g.now[n]) > 0.004) moved = true; }
    if (!moved) return;
    const d = g.data;
    for (let i = 0, o = 0, p = 0; o < d.length; i += 3, o += FLOATS, p += 3) { d[o] = g.rest[p]; d[o + 1] = g.rest[p + 1]; d[o + 2] = g.rest[p + 2]; }
    for (const n in g.shapes) {
      const w = g.now[n] = want[n] || 0, s = g.shapes[n];
      if (w) for (let o = 0, p = 0; o < d.length; o += FLOATS, p += 3) { d[o] += s[p] * w; d[o + 1] += s[p + 1] * w; d[o + 2] += s[p + 2] * w; }
    }
    g.version++;
  };
  // Bends a hose along its path: points along the middle, and a sideways direction at each that never spins.
  const SIDE = new Float32Array(48 * 3);
  // `side` starts that direction off; without it, one is picked that suits a hose that never swings.
  const bend = (g, row, from, n, side) => {
    if (!g.straight) { g.straight = g.data.slice(); g.x = g.y = 0; g.z = 2; g.r = 5; }
    const S = g.straight, d = g.data; let sx = 0, sy = 0, sz = 0;
    for (let i = 0; i < n; i++) {
      const a = from + Math.max(0, i - 1) * 3, b = from + Math.min(n - 1, i + 1) * 3; let x = row[b] - row[a], y = row[b + 1] - row[a + 1], z = row[b + 2] - row[a + 2]; const l = 1 / Math.hypot(x, y, z); x *= l; y *= l; z *= l;
      if (!i) { if (side !== undefined) { sx = row[side]; sy = row[side + 1]; sz = row[side + 2]; } else if (Math.abs(x) < 0.7) { sx = 0; sy = z; sz = -y; } else { sx = -z; sy = 0; sz = x; } }
      const q = sx * x + sy * y + sz * z; sx -= q * x; sy -= q * y; sz -= q * z; const k = 1 / Math.hypot(sx, sy, sz); sx *= k; sy *= k; sz *= k;
      SIDE[i * 3] = sx; SIDE[i * 3 + 1] = sy; SIDE[i * 3 + 2] = sz;
    }
    for (let o = 0; o < d.length; o += FLOATS) {
      const at = clamp(S[o + 2] / 3) * (n - 1), i = Math.min(Math.floor(at), n - 2), t = at - i, p = from + i * 3, s = i * 3, h = i > 0 ? 3 : 0, f = i < n - 2 ? 6 : 3;
      let ax = lerp(row[p + 3] - row[p - h], row[p + f] - row[p], t), ay = lerp(row[p + 4] - row[p + 1 - h], row[p + 1 + f] - row[p + 1], t), az = lerp(row[p + 5] - row[p + 2 - h], row[p + 2 + f] - row[p + 2], t); let l = 1 / Math.hypot(ax, ay, az); ax *= l; ay *= l; az *= l;
      let x = lerp(SIDE[s], SIDE[s + 3], t), y = lerp(SIDE[s + 1], SIDE[s + 4], t), z = lerp(SIDE[s + 2], SIDE[s + 5], t); const q = x * ax + y * ay + z * az; x -= q * ax; y -= q * ay; z -= q * az; l = 1 / Math.hypot(x, y, z); x *= l; y *= l; z *= l;
      const ux = ay * z - az * y, uy = az * x - ax * z, uz = ax * y - ay * x, u = S[o], v = S[o + 1], nu = S[o + 3], nv = S[o + 4], nw = S[o + 5];
      d[o] = lerp(row[p], row[p + 3], t) + u * x + v * ux; d[o + 1] = lerp(row[p + 1], row[p + 4], t) + u * y + v * uy; d[o + 2] = lerp(row[p + 2], row[p + 5], t) + u * z + v * uz;
      if (S[o + 13] < -1.5) { const a = S[o + 6], b = S[o + 7], c = S[o + 8] / 3 * (n - 1) * Math.hypot(row[p + 3] - row[p], row[p + 4] - row[p + 1], row[p + 5] - row[p + 2]); d[o + 6] = a * x + b * ux + c * ax; d[o + 7] = a * y + b * uy + c * ay; d[o + 8] = a * z + b * uz + c * az; }
      d[o + 3] = nu * x + nv * ux + nw * ax; d[o + 4] = nu * y + nv * uy + nw * ay; d[o + 5] = nu * z + nv * uz + nw * az;
    }
    g.version++;
  };

  // ---------- The rig ----------
  const JOINTS = ["Robot", "Wheel", "Torso", "Neck", "Head", "Eyes", "Antenna left", "Antenna right", "Shoulder joint left", "Forearm left", "Hand left", "Shoulder joint right", "Forearm right", "Hand right", "Phone"];
  const ARM = ["Shoulder joint", "Forearm", "Hand"], PATHS = 48, POINTS = 17;   // an arm in one row: three joints, then the two hoses
  const rig = (stance, paint, skip) => {
    const S = M.stances[stance], at = Object.fromEntries(JOINTS.map(j => [j, mat4.create()])), root = node(), frame = node({ rotation: { x: -PI / 2, y: 0, z: 0 }, scale: { x: SIZE, y: SIZE, z: SIZE } }), geometry = {}, wheel = [mat4.create(), mat4.create()];
    const held = [];
    add(root, frame);
    for (const m of M.meshes) {
      if (skip && skip(m) || m.joint === "Phone" && !S.phone) continue;
      const matrix = m.joint === "hose" ? at.Torso : m.name.startsWith("Eye") ? at.Eyes : m.joint === "Wheel" ? wheel[m.name === "Wheel left" ? 0 : 1] : at[m.joint];
      const part = node({ geometry: geometry[m.name] = build(m, paint), matrix, castShadow: m.joint !== "Phone" }); add(frame, part); if (m.joint === "Phone") held.push(part);   // as on his own page, the phone never darkens his face
    }
    let W, frames, phone;
    const arm = { left: new Float32Array(S.arms.left.length), right: new Float32Array(S.arms.right.length) }, shown = { left: -1, right: -1 }, open = { Open: 0 };
    const hoses = side => { bend(geometry[`Upper arm ${side}`], arm[side], PATHS, POINTS); bend(geometry[`Wrist ${side}`], arm[side], PATHS + POINTS * 3, POINTS); };
    const fingers = ["Finger left 1", "Finger left 2", "Finger left 3", "Thumb left"].map(n => geometry[n]);
    // The left arm at any moment of the wave made in Blender; before it and after it, he has hold of his phone.
    const wave = t => {
      const f = clamp(t * W.fps, 0, W.rows - 1);
      if (f === shown.left) return;
      shown.left = f;
      const i = Math.min(Math.floor(f), W.rows - 2), k = f - i, a = i * W.wide, b = a + W.wide, row = arm.left;
      open.Open = lerp(frames[a], frames[b], k) / 3000;
      for (let j = 0; j < row.length; j++) row[j] = lerp(frames[a + 1 + j], frames[b + 1 + j], k) / 3000;
      hoses("left"); for (const g of fingers) reshape(g, open);
    };
    // Everything that rides on the torso, once the torso and head are placed.
    const ride = () => { for (const side of ["left", "right"]) for (let j = 0; j < 3; j++) times(at[`${ARM[j]} ${side}`], at.Torso, arm[side].subarray(j * 16, j * 16 + 16)); if (phone) times(at.Phone, at.Torso, phone); };
    // An arm in any pose (js/people-arms.js); its hoses are only bent again once it has moved more than the eye can see.
    const drawn = { left: new Float32Array(A.SIZE).fill(9), right: new Float32Array(A.SIZE).fill(9) }, long = { left: [0, 0], right: [0, 0] };
    const lay = (side, o) => {
      const was = drawn[side]; let moved = false; for (let i = 0; i < A.SIZE; i++) if (Math.abs(o[i] - was[i]) > 0.0015) { moved = true; break; } if (!moved) return;
      was.set(o); const row = arm[side]; A.lay(side, o, row, long[side]); bend(geometry[`Upper arm ${side}`], row, PATHS, POINTS, 0); bend(geometry[`Wrist ${side}`], row, PATHS + POINTS * 3, POINTS, 16);
    };
    // The pose of the left arm at a moment of a wave, and how far its fingers are open.
    const read = new Float32Array(PATHS + POINTS * 6), waved = (name, t, o) => {
      const V = M.waves[name], F = V.frames ||= view(Int16Array, V.at, V.rows * V.wide), f = clamp(t * V.fps, 0, V.rows - 1), i = Math.min(Math.floor(f), V.rows - 2), k = f - i, a = i * V.wide, b = a + V.wide;
      for (let j = 0; j < PATHS; j++) read[j] = lerp(F[a + 1 + j], F[b + 1 + j], k) / 3000; A.read("left", read, o); return lerp(F[a], F[b], k) / 3000;
    };
    const spread = k => { open.Open = k; for (const g of fingers) reshape(g, open); };
    const R = { root, frame, at, wheel, geometry, wave, ride, lay, waved, spread, long, arm, held, carry(m) { phone = m; }, joints: null, seconds: 0, up: 0, down: 0,
      // The same body in another of the stances Blender gave him: how his arms hang, and whether his phone is in them.
      take(name) {
        const T = M.stances[name];
        W = M.waves[name]; frames = view(Int16Array, W.at, W.rows * W.wide); phone = T.phone; shown.left = -1;
        arm.left.set(T.arms.left); arm.right.set(T.arms.right); hoses("left"); hoses("right");
        R.joints = T.joints; R.seconds = (W.rows - 1) / W.fps; R.up = W.up / W.fps; R.down = W.down / W.fps;
        for (const n of held) n.visible = !!phone;
      } };
    R.take(stance);
    return R;
  };
  const SQUARE = mat4.create();
  // Square again after mixing two turns.
  const square = m => {
    const unit = c => { const l = 1 / Math.hypot(m[c], m[c + 1], m[c + 2]); m[c] *= l; m[c + 1] *= l; m[c + 2] *= l; };
    unit(8); const q = m[0] * m[8] + m[1] * m[9] + m[2] * m[10]; m[0] -= q * m[8]; m[1] -= q * m[9]; m[2] -= q * m[10]; unit(0);
    m[4] = m[9] * m[2] - m[10] * m[1]; m[5] = m[10] * m[0] - m[8] * m[2]; m[6] = m[8] * m[1] - m[9] * m[0];
  };

  // How he moves. He rolls, so nothing here is a step: his weight tips him, and his arms are weights on springs that answer to what he really
  // does. Angles in radians unless they say degrees; speed is 1 at a walk and 2.1 at a run; `quick` and `calm` as in js/people-arms.js.
  const MOVES = {
    lean: { quick: 12.5, calm: 0.6, start: 0.27, stop: 0.32, going: 0.055, most: 0.34 },   // into a start, back at a stop, and a little while he goes
    bend: { quick: 9, calm: 0.7, by: 0.045, most: 0.17 },
    arm: { quick: 7.6, calm: 0.34, lag: 0.105, hang: 0.55, trail: 0.05, bend: 0.055, spin: 0.055, most: 0.75, inward: 0.05 },
    elbow: { quick: 6.4, calm: 0.36, lag: 0.05, follow: 0.55, bent: 0.10, most: 0.7, inward: 0.04 },
    wrist: { quick: 9.5, calm: 0.32, follow: 0.5, most: 0.45, inward: 0.08 },
    sway: { arm: 0.13, out: 0.05, elbow: 0.09, body: 0.018, twist: 2.4, slow: 2.5, fast: 4.4 }        // the easy swing while he rolls along
  };
  // How the phone is turned (x across it from the edge he holds, y out of its screen, z up it) and where the cap of his right hand is then; the
  // rest as in A.reach. `first` is how the arm swings to begin with, as in A.swing.
  const PHONES = {
    belly: { inside: [0, -1.1, 1.2], over: [0, 0, 0], first: [0.17, [0.55, 0.3, 0.35, 0]], taken: [[1, -0.1, 0.08], [0.1, 1, 0.12], [-1.69, -2.49, 0.72]], along: [0.68, -0.7, -0.15], leave: [-0.85, -0.35, -0.4], takes: 0.36, by: [], done: 0.92 },
    hip: {
      inside: [0, 0, 1.7], over: [0.3, 0.9, 1.1], first: [0.18, [-0.6, 0.3, -0.1, 0]], taken: [[-0.2, 0.45, -0.85], [-0.6, -0.75, 0.25], [-2.6, 2.0, 1.0]], along: [0.25, 0.75, -0.6], leave: [-0.8, 0.5, -0.35], takes: 0.38, done: 1.2,
      by: [[0.62, [-0.5, -0.85, 0], [0, 0, 1], [-3.8, -1.6, 0.5], [-0.3, -0.45, -0.8], [-0.95, 0, -0.3]], [0.86, [0.6, -0.8, 0], [0.1, 0.35, 0.95], [-2.75, -2.35, 0.8], [0.2, -0.65, -0.65], [-0.9, -0.25, -0.35]]]
    },
    lift: [-0.1, 0.05, 0.6, -0.08],   // how his left arm starts up, as in A.swing: close to him, or his hand sweeps through whatever stands beside him at a stall
    join: [1, 0.45, -1.7]   // his left hand comes to it from here, fingers open
  };
  // What he does when he is left standing: the same movements as on his own web page, less the ones meant for a visitor there. Each changes `s`
  // for a while; `t` is seconds since it began. Degrees, and his own units; `whirl` turns all of him, wheels too, and `aside` is how far he turns for us to see what he does.
  const LOOK_X = 0.09, LOOK_Z = 0.07, LENS_AT = [-0.81, -0.26, 1.25];   // the last: where the flash is on his phone
  const giggle = (s, t, from, to) => { const on = between(t, from, from + 0.1, to - 0.3, to); s.bob += 0.035 * on * Math.sin(t * 30); s.nod += 1.1 * on * Math.sin(t * 30 - 0.7); s.arms += 0.1 * on; };
  // Shakes his head clear: winds up to one side, whips from side to side, dies away; body, arms and antennas drag behind.
  const shakeOff = (s, t) => {
    if (t < 0 || t > 1.75) return;
    const wind = between(t, 0, 0.18, 0.18, 0.32), on = between(t, 0.16, 0.28, 0.75, 1.55), u = Math.max(0, t - 0.16), a = 2 * PI * (3.2 * u - 0.45 * u * u);
    s.yaw += -15 * wind + on * (4 + 27 * Math.sin(a)); s.nod += 7 * wind + 5 * on * Math.cos(2 * a); s.tilt -= 6 * on * Math.sin(a - 0.7); s.turn -= 3 * on * Math.sin(a - 0.5); s.lean += 1.6 * on * Math.sin(a - 0.9);
    s.bob -= 0.1 * wind + 0.05 * on; s.wagLeft -= 15 * on * Math.sin(a - 1.1); s.wagRight -= 15 * on * Math.sin(a - 1.3); s.arms += 0.12 * on;
  };
  const ACTS = {
    antennas: { time: 5.2, run(s, t) {   // one antenna twitches, then the other, then both go wild until he shakes his head
      const first = between(t, 0.2, 0.3, 0.7, 0.85), second = between(t, 1.15, 1.25, 1.65, 1.8), both = between(t, 2.05, 2.3, 2.95, 3.15), high = between(t, 0.3, 0.55, 2.8, 3);
      s.wagRight = 20 * (first + both) * Math.sin(t * 34); s.wagLeft = 20 * second * Math.sin(t * 34) + 20 * both * Math.sin(t * 38);
      s.eyeZ += LOOK_Z * high; s.eyeX += LOOK_X * (between(t, 1.1, 1.3, 2, 2.2) - between(t, 0.3, 0.45, 1.1, 1.3)); s.tilt += 4 * between(t, 1.1, 1.4, 1.9, 2.2) - 4 * between(t, 0.3, 0.6, 1, 1.3); s.nod -= 5 * high;
      shakeOff(s, t - 2.9); s.blink = between(t, 4.5, 4.56, 4.6, 4.7); s.face = t < 0.3 ? null : t < 1.9 ? "plain" : t < 2.9 ? "surprised" : t < 4.2 ? "squeeze" : "smile";
    } },
    dance: { time: 4, big: true, run(s, t) {
      const on = between(t, 0, 0.4, 3.5, 4), beat = 2 * PI * t;
      s.lean += 2.6 * on * Math.sin(beat); s.tilt += 9 * on * Math.sin(beat - 0.5); s.bob += 0.09 * on * (Math.abs(Math.cos(beat)) - 0.6); s.elbows += 0.55 * on; s.pump += 0.3 * on * Math.sin(beat - 0.3); s.arms += 0.08 * on; s.face = "smile";
    } },
    hop: { time: 1.9, big: true, run(s, t) {   // startled into a little jump, then laughs about it
      const air = clamp((t - 0.2) / 0.46);
      s.bob -= 0.14 * (between(t, 0, 0.16, 0.16, 0.3) + between(t, 0.62, 0.72, 0.74, 1)); s.hop = 3 * air * (1 - air); s.nod += 7 * between(t, 0.62, 0.74, 0.76, 1) - 7 * between(t, 0.15, 0.3, 0.5, 0.66); s.arms += 0.4 * between(t, 0.15, 0.35, 0.5, 0.9);
      giggle(s, t, 0.95, 1.8); s.face = t < 0.85 ? "surprised" : "laugh";
    } },
    twirl: { time: 2.7, big: true, run(s, t) {   // winds up, spins once all the way round, and is pleased with himself
      s.whirl = 360 * smooth(0.3, 1.4, t) - 16 * between(t, 0, 0.32, 0.32, 0.6) + 7 * between(t, 1.2, 1.45, 1.45, 1.85); s.bob -= 0.12 * between(t, 0, 0.32, 0.32, 0.6); s.lean += 2 * between(t, 0.3, 0.7, 1, 1.4);
      giggle(s, t, 1.45, 2.4); s.face = t < 0.35 ? "smile" : t < 1.2 ? "surprised" : "laugh";
    } },
    doze: { time: 6.4, run(s, t) {   // his head droops, he catches himself, nods off properly, then wakes with a start and a small jump
      const down = 0.6 * between(t, 0.2, 1.35, 1.5, 1.66) + between(t, 1.95, 3.3, 4.55, 4.73), asleep = between(t, 2.6, 3.3, 4.45, 4.55), air = clamp((t - 4.59) / 0.31), breath = Math.sin((t - 2.6) * PI);
      s.nod += 11 * down - 1.5 * asleep * breath - 6 * between(t, 4.6, 4.75, 5.05, 5.55); s.tilt += 7 * down; s.bob += 0.05 * asleep * breath - 0.08 * between(t, 4.87, 4.95, 4.97, 5.17); s.hop = 1.4 * air * (1 - air); s.arms += 0.25 * between(t, 4.55, 4.7, 4.8, 5.3);
      s.blink = 0.55 * between(t, 0.2, 0.7, 2.2, 2.4) + between(t, 5.3, 5.36, 5.4, 5.5) + between(t, 5.56, 5.62, 5.66, 5.76); s.face = t > 0.8 && t < 1.52 || t > 2.3 && t < 4.55 ? "sleep" : t >= 4.55 && t < 5.25 ? "surprised" : "smile";
    } },
    // He turns a little for these: from behind his big head would hide the joke, and from in front the phone would hide his laugh.
    funny: { time: 8.2, phone: [0, 6.7], run(s, t, aside) {   // takes out his phone, reads something, and it is funny
      s.whirl = aside * between(t, 0.6, 1.6, 5.9, 6.8); giggle(s, t, 3, 4.3); giggle(s, t, 4.7, 5.8); s.nod -= 7 * between(t, 3, 3.3, 3.8, 4.4) + 4 * between(t, 4.7, 4.9, 5.3, 5.8); s.tilt += 4 * between(t, 3, 3.4, 5.4, 5.9);
      s.face = t < 1.2 ? null : t < 2.2 ? "plain" : t < 3 ? "smile" : t < 5.9 ? "laugh" : "smile";
    } },
    photo: { time: 8.8, phone: [0, 7.2], run(s, t, aside) {   // takes a picture of the view, and likes it
      const aim = between(t, 1.2, 1.9, 3.7, 4.4), kick = between(t, 3, 3.05, 3.07, 3.35);
      s.scan = aim; s.flash = t >= 3; s.whirl = aside * between(t, 0.6, 1.4, 6.3, 7.3); s.bob -= 0.07 * aim + 0.05 * kick; s.nod -= 3 * kick; s.tilt += 4 * between(t, 1.8, 2.2, 2.6, 3); giggle(s, t, 5, 6.2);
      s.face = t < 1.4 ? null : t < 3 ? "aim" : t < 3.8 ? "laugh" : t < 5 ? "smile" : t < 6.3 ? "laugh" : "smile";
    } }
  };
  const HOP = { crouch: 0.07, air: 0.46, high: 1.7, over: 0.9 };   // the hop he does when asked: seconds down, seconds up, how high (his units), and when it is all done
  const SMALL = ["left", "right", "tip", "rock", "swing", "fingers"];   // the quiet ones, `fidget` 1 to 6
  // The shape of his left eye, his right eye and his mouth.
  const FACES = { plain: ["", "", ""], smile: ["", "", "Smile"], laugh: ["Happy", "Happy", "Laugh"], surprised: ["Wide", "Wide", "Surprised"], squeeze: ["Shut", "Shut", "Smile"], sleep: ["Shut", "Shut", "Smile"], aim: ["Shut", "", "Smile"] };
  const create = () => {
    const R = rig("phone"), { root, at, geometry: G } = R, rand = random(77), { spring } = A;
    // Where his nose points at rest, which way the phone's camera looks, both in degrees round from straight ahead.
    const heading = m => Math.atan2(-m[4], m[5]) * 180 / PI, rest = mat4.create(), LIMITS = { phone: [-24, 34], standing: [-30, 42] }, MASTS = ["left", "right"].map(s => `Antenna ${s}`);
    const stances = Object.fromEntries(Object.keys(LIMITS).map(name => {
      const S = M.stances[name], J = S.joints; times(rest, J.Torso, J.Head); const HEAD = heading(rest); let LENS = 0; if (S.phone) { times(rest, J.Torso, S.phone); LENS = heading(rest); }
      return [name, { J, HEAD, LENS, LO: LIMITS[name][0], HI: LIMITS[name][1], neck: [-Math.asin(J.Neck[9]) * 180 / PI, Math.asin(J.Neck[8]) * 180 / PI], arms: { left: A.read("left", S.arms.left), right: A.read("right", S.arms.right) } }];
    }));
    // How he holds himself, anywhere between the two: `up` is 0 with his arms loose and 1 with his phone before his face.
    const J = Object.fromEntries(["Torso", "Neck", "Head", ...MASTS].map(n => [n, mat4.create()])), masts = MASTS.map(n => ({ m: J[n], turn: mat4.create(), at: at[n] })), neck = [0, 0], loose = stances.standing, reading = stances.phone;
    let HEAD = 0, LENS = 0, LO = 0, HI = 0, held = -1;
    const holdHimself = k => {
      if (k === held) return; held = k;
      for (const n in J) { const a = loose.J[n], b = reading.J[n], m = J[n]; for (let i = 0; i < 16; i++) m[i] = lerp(a[i], b[i], k); if (k > 0 && k < 1) square(m); }
      for (const a of masts) { a.turn.set(a.m); a.turn[12] = a.turn[13] = a.turn[14] = 0; }
      HEAD = lerp(loose.HEAD, reading.HEAD, k); LENS = lerp(loose.LENS, reading.LENS, k); LO = lerp(loose.LO, reading.LO, k); HI = lerp(loose.HI, reading.HI, k); for (let i = 0; i < 2; i++) neck[i] = lerp(loose.neck[i], reading.neck[i], k);
    };
    holdHimself(0);
    // His phone. It lives inside his body, and comes out on whichever side of him is turned away from us: in front of his belly when we are
    // behind him, behind his hip when we see his face. There his right hand takes it and brings it up, and his left hand comes to meet it.
    const PHONE = Float32Array.from(M.stances.phone.phone), grip = mat4.create(), ungrip = mat4.create(), inHand = mat4.create();
    const undo = (o, m) => { for (let c = 0; c < 3; c++) for (let r = 0; r < 3; r++) o[c * 4 + r] = m[r * 4 + c]; for (let r = 0; r < 3; r++) o[12 + r] = -(m[r * 4] * m[12] + m[r * 4 + 1] * m[13] + m[r * 4 + 2] * m[14]); o[3] = o[7] = o[11] = 0; o[15] = 1; return o; };
    { const h = M.stances.phone.arms.right.slice(32, 48), i = undo(mat4.create(), h); times(grip, i, PHONE); undo(ungrip, grip); }
    const handFor = phone => times(mat4.create(), phone, ungrip), frameOf = (x, y, at) => /* the phone, when the cap of the hand that has it is at `at` */ { const l = v => { const k = 1 / Math.hypot(...v); return v.map(a => a * k); }, X = l(x), q = X[0] * y[0] + X[1] * y[1] + X[2] * y[2], Y = l(y.map((v, i) => v - q * X[i])); return Float32Array.from([...X, 0, ...Y, 0, X[1] * Y[2] - X[2] * Y[1], X[2] * Y[0] - X[0] * Y[2], X[0] * Y[1] - X[1] * Y[0], 0, ...at.map((v, i) => v + 1.45 * X[i] - 0.6 * Y[i] + 0.59 * (X[(i + 1) % 3] * Y[(i + 2) % 3] - X[(i + 2) % 3] * Y[(i + 1) % 3])), 1]); };
    // For each way out: where the phone waits inside him, where the hand takes it, the hand's way up, and how long it all takes (seconds).
    const swung = (side, [arm, armOut, elbow, elbowOut]) => A.swing(side, loose.arms[side].slice(), { arm, armOut, elbow, elbowOut, wrist: 0, wristOut: 0 });
    const outOf = ({ inside, over, taken, along, leave, first, takes, by, done }) => { const D = frameOf(...taken); return { inside, over, takes, done, keys: A.align([[0, A.pose(), 0], [first[0], swung("right", first[1]), 1], [takes, A.reach("right", handFor(D), along, leave), 0.35], ...by.map(([t, x, y, at, al, lv]) => [t, A.reach("right", handFor(frameOf(x, y, at)), al, lv), 1]), [done, reading.arms.right.slice(), 0]].map(k => (A.loosen("right", k[1]), k))) }; };
    const WAYS = {
      belly: outOf(PHONES.belly), hip: outOf(PHONES.hip)
    };
    const joins = (done, late) => { const near = A.pose(); near.set(reading.arms.left); PHONES.join.forEach((v, i) => { near[3 + i] += v; near[10 + i] += v; }); return A.align([[0, A.pose(), 0], [late, A.pose(), 0], [(late + done - 0.24) / 2, swung("left", PHONES.lift), 1], [done - 0.24, near, 0.8], [done, reading.arms.left.slice(), 0]].map(k => (A.loosen("left", k[1]), k))); };
    for (const n in WAYS) WAYS[n].left = joins(WAYS[n].done, WAYS[n].done - 0.62);
    let wantPhone = false, dig = 0, digging = 0, way = WAYS.belly, up = 0;
    const wheels = { nodes: ["Wheel left", "Wheel right"].map(n => R.frame.children.find(p => p.geometry === G[n])), at: [[1.48, 0, HUB], [-1.48, 0, HUB]], r: 1, half: 0.69 };
    let humour = null, flashT = 9, hopT = 9, again = false, air = 0; const lamp = node({ matrix: mat4.create() }), flash = { node: lamp, t: 0 }; add(R.frame, lamp);
    const eyes = [["Eye left", "Eye shine left"], ["Eye right", "Eye shine right"]].map(p => ({ parts: p.map(n => G[n]), Happy: 0, Wide: 0, Shut: 0, closed: 0, open: 0 })), mouth = { parts: [G.Mouth, G.Tongue], Smile: 0, Laugh: 0, Surprised: 0, Talk: 0 };
    let speed = 0, want = 0, drive = 0, waveT = 9, nodT = 0, scanT = 0, happy = 0, idleT = 4, fidget = 0, fidgetT = 0, blinkAt = 2, talking = false, syl = 0, lips = "Smile", hold = 0, last = null, spinning = 0, rolled = [0, 0];
    let yaw = 0, nod = 0, tilt = 0, twist = 0, pivot = 0, eyeX = 0, eyeZ = 0, scan = 0, beat = 0, going = 0, peer = 0, act = null, actT = 0, stood = 0, aside = 0, whirled = 0, bag = [], did = null, lately = null;
    const s0 = { yaw: 0, nod: 0, tilt: 0, bob: 0, lean: 0, turn: 0, hop: 0, whirl: 0, wagLeft: 0, wagRight: 0, blink: 0, eyeX: 0, eyeZ: 0, scan: 0, arms: 0, elbows: 0, pump: 0 }, S0 = { ...s0, face: null }, shownS = { ...s0 }, left = { ...s0 };
    const weight = () => ({ x: 0, v: 0 }), pitch = weight(), roll = weight(), mast = [weight(), weight()], spot = { x: 0, y: 0, z: 0 }; let look = null;
    // Each arm: springs at the shoulder, the elbow and the wrist, forward and outward, and the angles they come to.
    const arms = ["left", "right"].map((side, i) => ({ side, sign: i ? -1 : 1, pose: A.pose(), arm: weight(), armOut: weight(), elbow: weight(), elbowOut: weight(), wrist: weight(), wristOut: weight(), s: { arm: 0, armOut: 0, elbow: 0, elbowOut: 0, wrist: 0, wristOut: 0 } }));
    const clear = (x, most) => x < 0 ? -most * Math.tanh(-x / most) : x;   // outward as far as it likes, inward only till it would touch his side
    const soft = (x, most) => most * Math.tanh(x / most);   // as far as `most`, and slowing down towards it
    const bot = {
      node: root, headY: TALL * 0.72, rig: R, moves: MOVES, pitch, roll, arms,
      // How fast he goes, and how much faster he is trying to go (or slower, below 0): he leans before he rolls.
      setMove(s, push = 0) { want = s || 0; drive = push; },
      wave() { const W = dig ? M.waves.phone : M.waves.standing; if ((dig === 0 || dig === way.done) && waveT >= (W.rows - 1) / W.fps) waveT = 0; }, nod() { nodT = 0.9; }, scan(on = true) { scanT = on === true ? 3.2 : on || 0; }, cheer() { happy = 2.2; },
      setTalking(on) { talking = !!on; },
      // Takes out his phone and reads it, or puts it away again. `eye` is where we are looking from.
      phone(on, eye) {
        wantPhone = !!on; if (!eye) return;
        // How far he turns for us to see him with his phone, settled before a movement begins.
        if (!act) { const a = turn(Math.atan2(eye.x - root.position.x, eye.z - root.position.z) - root.rotation.y); const side = Math.sign(a) || 1; aside = Math.abs(a) > 1.75 ? side * 58 : side * 34; }
        if (dig > 0 && dig < way.done) return;
        const a = root.rotation.y + whirled * PI / 180, x = eye.x - root.position.x, z = eye.z - root.position.z; way = (x * Math.sin(a) + z * Math.cos(a)) / Math.hypot(x, z) > 0.1 ? WAYS.hip : WAYS.belly; if (dig) dig = way.done;
      },
      get holds() { return dig; },
      get act() { return act; },
      // A hop, standing or rolling. Asked for just before he lands, the next follows at once.
      hop() { if (hopT >= HOP.crouch + HOP.air) { hopT = 0; again = false; } else again = hopT > HOP.air * 0.7; },
      get air() { return air * SIZE; },   // metres off the ground
      // What he stands on, for the renderer: his wheels, and nothing when he isn't in the picture.
      get wheels() { return root.visible ? wheels : null; },
      // His phone's flash while it lasts, for the renderer; nothing when he isn't in the picture.
      get flash() { if (flashT >= 0.6 || dig <= way.takes || !root.visible) return null; flash.t = flashT; return flash; },
      // Starts one of the movements for standing about, by name (for looking at them; he picks his own).
      play(name) { if (ACTS[name]) { act = name; actT = 0; fidgetT = 0; } else { act = null; fidget = 1 + SMALL.indexOf(name); fidgetT = 2.6; } },
      calm: false,   // for whoever asks for less motion: only the quiet ones
      // The face he keeps when he isn't speaking: "Smile", "Laugh" or "Surprised"; nothing is his own business again.
      feel(name) { humour = name || null; },
      look(x, y, z) { if (x === null || x === undefined) { look = null; return; } spot.x = x; spot.y = y; spot.z = z; look = spot; hold = 0.4; },
      // Where his reflections fall, for somebody looking from `eye`: straight on, they lie as they do in his picture.
      shine(eye, coin, ear) {
        const H = at.Head, a = root.rotation.y, c = Math.cos(a), s = Math.sin(a), wx = eye.x - root.position.x, wy = eye.y - root.position.y - bot.headY, wz = eye.z - root.position.z, l = 1 / Math.hypot(wx, wy, wz);
        const x = (wx * c - wz * s) * l, y = -(wx * s + wz * c) * l, z = wy * l, on = i => H[i] * x + H[i + 1] * y + H[i + 2] * z;
        const lean = clamp(Math.atan2(H[2], H[10]), -0.35, 0.35), across = on(0) / 0.45, high = on(8) / 0.45, C = Math.cos(lean), S = Math.sin(lean);
        coin[0] = across * C - high * S; coin[1] = across * S + high * C; coin[2] = C; coin[3] = S;
        for (let i = 0; i < 3; i++) ear[i] = (on(i * 4) + H[i * 4 + 2]) * 0.7;
      },
      update(dt, t) {
        const step = Math.max(dt, 1e-3), still = want < 0.06 && drive < 0.06, free = still && !wantPhone && !talking && scanT <= 0 && !(look && hold > 0) && hopT >= HOP.over;
        // Left standing, he finds something to do: a quiet thing first, then anything he hasn't done lately. He dozes only once he has stood a while.
        stood = free ? stood + dt : 0; if (act && (!free || actT > ACTS[act].time)) { act = null; idleT = 4 + rand() * 5; } actT += dt;
        const s = S0; for (const k in s0) s[k] = 0; s.face = null; const lit = s.flash; s.flash = false; if (act) ACTS[act].run(s, actT, aside);
        flashT += dt; if (s.flash && !lit) flashT = 0;
        // Cut short, what is left of a movement fades instead of jumping; a spin finishes the short way round.
        if (act !== did) { for (const k in s0) left[k] = shownS[k] - s[k]; left.whirl = (left.whirl % 360 + 540) % 360 - 180; did = act; }
        for (const k in s0) { left[k] *= Math.exp(-dt / (k === "whirl" ? 0.2 : 0.13)); if (Math.abs(left[k]) < 1e-4) left[k] = 0; s[k] += left[k]; shownS[k] = s[k]; }
        { const H = hopT += dt, up = HOP.crouch, down = up + HOP.air, k = clamp((H - up) / HOP.air); air = 4 * HOP.high * k * (1 - k);
          if (H < HOP.over) {
            s.hop += air; s.bob -= 0.14 * (between(H, 0, up * 0.8, up, up + 0.08) + between(H, down, down + 0.07, down + 0.09, down + 0.32)); s.arms += 0.5 * between(H, up, up + 0.16, down - 0.12, down + 0.25);
            s.nod += 6 * between(H, down, down + 0.09, down + 0.11, HOP.over) - 6 * between(H, up, up + 0.14, down - 0.12, down); s.face = "laugh"; if (again && H >= down) bot.hop();
          } }
        const turning = ((s.whirl - whirled + 540) % 360 - 180) * PI / 180 / step; whirled = s.whirl;
        const L1 = MOVES.lean, B1 = MOVES.bend, was = speed; speed = want;
        // What his weight feels: gathering speed or losing it, and coming round. A turn too sudden to be one is a cut to somewhere else.
        const push = clamp((speed - was) / step, -9, 9), round = last === null ? 0 : turn(root.rotation.y - last), rate = Math.abs(round) > 0.7 ? 0 : clamp(round / step + turning, -7, 7); last = root.rotation.y;
        const before = spinning; spinning += (rate - spinning) * damp(10, dt); const wring = clamp((spinning - before) / step, -40, 40), pace = Math.min(1, speed);
        // With nothing to do he looks one way, the other, tips his head, rocks on his wheels, swings his arms, or looks at his own fingers.
        const rock = fidgetT > 0 && fidget === 4 && speed < 0.06 && !dig ? 0.075 * between(2.6 - fidgetT, 0, 0.5, 2, 2.6) * Math.sin((2.6 - fidgetT) * 5.2) : 0;
        const lead = soft(drive > 0 ? drive * L1.start : drive * L1.stop, L1.most) + speed * L1.going;
        spring(pitch, lead + rock, L1.quick, L1.calm, dt);
        beat += dt * lerp(MOVES.sway.slow, MOVES.sway.fast, clamp(speed / 2.1)); going += (pace - going) * damp(3, dt);
        spring(roll, clamp(spinning * speed * B1.by, -B1.most, B1.most) + MOVES.sway.body * going * Math.sin(beat), B1.quick, B1.calm, dt);
        for (let i = 0; i < 2; i++) rolled[i] = (rolled[i] + (speed * 5.4 * dt / TYRE + (i ? -1 : 1) * spinning * dt * 0.99) * 180 / PI) % 360;
        // What he is about.
        waveT += dt; nodT -= dt; scanT -= dt; happy -= dt; fidgetT -= dt; hold -= dt;
        const W = dig > 0 ? M.waves.phone : M.waves.standing, waving = waveT < (W.rows - 1) / W.fps;
        if (!free) idleT = 3.5; else if (!waving && !act && !dig && fidgetT <= 0 && (idleT -= dt) <= 0) {
          if (!bag.length) { bag = [...SMALL, ...Object.keys(ACTS), "antennas", "funny"]; for (let i = bag.length - 1; i > 0; i--) { const j = Math.floor(rand() * (i + 1)); [bag[i], bag[j]] = [bag[j], bag[i]]; } bag.splice(1, 0, bag.splice(bag.indexOf("antennas"), 1)[0]); }
          const fits = n => n !== lately && (!ACTS[n] || !bot.calm && (n !== "doze" || stood > 40) && (!ACTS[n].big && !ACTS[n].phone || stood > 8)), i = bag.findIndex(fits), n = i < 0 ? SMALL[Math.floor(rand() * 6)] : bag.splice(i, 1)[0];
          if (i < 0) bag = []; lately = n; bot.play(n); idleT = 3 + rand() * 5;
        }
        const idle = free && fidgetT > 0, F = 2.6 - fidgetT, on = idle ? between(F, 0.1, 0.6, 1.9, 2.5) : 0;
        scan += ((scanT > 0 ? 1 : 0) - scan) * damp(6, dt);
        // His phone: out, up, and back the way it came, from any moment of it. A wave is finished first, quickly.
        const P = act && ACTS[act].phone, asks = wantPhone || scanT > 0 || !!P && actT >= P[0] && actT < P[1], waits = waving && (asks !== dig > 0);
        if (waits) waveT += dt * 1.5; digging += ((waits ? 0 : asks ? 1 : -1) - digging) * damp(14, dt); dig = clamp(dig + digging * dt, 0, way.done); if (dig === 0 || dig === way.done) digging *= 0.5; if (asks && dig < way.done) scanT += scanT > 0 ? dt : 0;
        up = smooth(way.takes, way.done, dig); holdHimself(up);
        // Where he looks: at whom he was told, else where he is going. His head goes first, then his waist makes up the rest.
        let face = HEAD + spinning * 8, dip = 0, wantX = 0, wantZ = 0, lean = 0;
        if (look && hold > 0) { const dx = look.x - root.position.x, dz = look.z - root.position.z, dy = look.y - root.position.y - bot.headY; face = clamp(turn(Math.atan2(dx, dz) - root.rotation.y) * 180 / PI, -70, 70); dip = clamp(-Math.atan2(dy, Math.hypot(dx, dz)) * 180 / PI, -12, 12); lean = 4; }
        else if (up > 0) { dip = 5 * up; face -= 4 * up; wantZ = 0.05 * up * ((t * 0.7 % 1) * -2 + 0.6); wantX = 0.03 * up * Math.sin(t * 5); lean = 0; }   // reads it
        else if (idle) { const way = fidget === 1 ? 1 : -1; if (fidget < 3) { face += 22 * way * on; wantX = 0.09 * way * on; dip = -4 * on; } else if (fidget === 3) lean = 8 * on; else if (fidget === 6) { face += 16 * on; dip = 10 * on; wantX = 0.07 * on; wantZ = -0.04 * on; } }
        const turnTo = clamp(face - HEAD, LO, HI), more = clamp(face - HEAD - turnTo, -30, 30);
        yaw += (turnTo - yaw) * damp(7, dt); twist += (more - twist) * damp(5, dt); pivot += (-LENS * Math.max(scan, s.scan) - pivot) * damp(9, dt);
        nod += (dip - pitch.x * 40 - nod) * damp(9, dt); tilt += (lean + (waving ? 3 : 0) - tilt) * damp(5, dt); eyeX += (wantX - eyeX) * damp(14, dt); eyeZ += (wantZ - eyeZ) * damp(14, dt);
        const breathe = 1 - pace, w = t * PI / 2, laughs = happy > 0 ? Math.sin(t * 30) : 0, hop = (happy > 1.6 ? Math.sin((2.2 - happy) / 0.6 * PI) * 0.75 : 0) + s.hop;
        const Y = clamp(yaw + s.yaw, LO, HI), D = clamp(s.nod + clamp(nod + 1.2 * breathe * Math.sin(2 * w) + (nodT > 0 ? Math.sin((0.9 - nodT) / 0.9 * PI * 4) * 9 : 0) + laughs * 1.1, -12, 12), lerp(-20, -12, up), lerp(17, 12, up)), L = clamp(s.tilt + clamp(tilt + 2.5 * breathe * Math.sin(w - 0.5) + (talking ? Math.sin(t * 2.6) * 2.5 : 0), -8, 8), lerp(-14, -8, up), lerp(14, 8, up));
        // His tyres reach 0.37 below his own zero, and leaning over dips the outer one: stand him on the ground, not in it. The painted sand lies a finger high.
        R.frame.position.y = (0.37 + 1.25 * Math.abs(Math.sin(roll.x))) * SIZE + (root.position.y < 0.01 ? 0.011 : 0);
        // Placed in the order Blender hangs them.
        const all = at.Robot; all.set(SQUARE); shift(all, 0, 0, HUB + hop); spin(all, 2, s.whirl); spin(all, 1, roll.x * 180 / PI);
        for (let i = 0; i < 2; i++) { const m = R.wheel[i]; m.set(all); spin(m, 0, rolled[i]); shift(m, 0, 0, -HUB); }
        spin(all, 0, pitch.x * 180 / PI); spin(all, 2, pivot); shift(all, 0, 0, -HUB);
        const torso = at.Torso, sway = MOVES.sway.twist * going * Math.sin(beat + 0.6); torso.set(all); shift(torso, 0, 0, 0.06 * breathe * Math.sin(2 * w) + 0.03 * Math.sin(t * 21) * pace + laughs * 0.035 + s.bob); times(torso, torso, J.Torso); spin(torso, 2, twist + Y * 0.1 + sway + s.turn); spin(torso, 1, 1.2 * breathe * Math.sin(w) + s.lean);
        times(at.Head, torso, J.Head); spin(at.Head, 2, Y - sway); spin(at.Head, 1, L); spin(at.Head, 0, D);
        // The neck leans half as far as the head, but never so far that it touches the rim of the body.
        times(at.Neck, torso, J.Neck); spin(at.Neck, 2, Y / 2); const room = clamp((8.5 - Math.hypot(neck[0], neck[1])) / Math.max(0.01, Math.hypot(D, L) / 2)); spin(at.Neck, 1, L / 2 * room); spin(at.Neck, 0, D / 2 * room);
        // Antennas: two springs that lag behind his head and every push.
        const px = D - pitch.x * 60 - push * 6 - hop * 9, py = L - (Y + twist) * 0.35 - spinning * 5;
        spring(mast[0], px, 16.1, 0.34, dt); spring(mast[1], py, 16.1, 0.34, dt);
        for (const a of masts) { a.at.set(at.Head); shift(a.at, a.m[12], a.m[13], a.m[14]); spin(a.at, 1, clamp((mast[1].x - py) * 1.5 + (a === masts[0] ? s.wagLeft : s.wagRight), -20, 20)); spin(a.at, 0, clamp((mast[0].x - px) * 1.5, -20, 20)); times(a.at, a.at, a.turn); }
        // His eyes slide over the coin, pressed flat enough to pass behind the bitcoin sign.
        at.Eyes.set(at.Head); shift(at.Eyes, eyeX + s.eyeX, -2.39 * 0.6, eyeZ + s.eyeZ); for (let i = 4; i < 7; i++) at.Eyes[i] *= 0.4;
        // His arms. They stay behind when he sets off and run on when he stops, hang straight down however he leans, are flung outward in a bend
        // and wrung round when he turns on the spot. The forearm follows the arm, and the hand the forearm, each a little later.
        const X = MOVES.arm, E = MOVES.elbow, H = MOVES.wrist, S = MOVES.sway, side = -spinning * speed;
        const glee = happy > 0 ? smooth(0, 0.4, happy) : 0, loosen = idle && fidget === 5 ? on * 0.42 : 0; peer += ((idle && fidget === 6 ? on : 0) - peer) * damp(12, dt); if (peer < 0.001) peer = 0;
        for (const a of arms) {
          const l = a.sign > 0, q = a.s, one = Math.sin(beat + (l ? 0 : 2.7)), two = Math.sin(beat * (l ? 0.57 : 0.66) + (l ? 1 : 4));
          const back = -push * X.lag - pitch.x * X.hang - speed * X.trail + a.sign * wring * X.spin * 0.12, away = a.sign * side * X.bend + Math.min(0.2, spinning * spinning * 0.012);
          q.arm = soft(spring(a.arm, back + going * S.arm * (one + 0.45 * two) + 0.02 * breathe * Math.sin(w + a.sign) + loosen * Math.sin(F * 4.8 + (l ? 0 : 0.5)) + 0.25 * glee + s.pump * a.sign, X.quick * (l ? 1 : 1.06), X.calm, dt), X.most);
          q.armOut = clear(spring(a.armOut, away - a.sign * roll.x * 0.5 + going * S.out * (1 + (l ? Math.sin(beat * 0.93 + 0.9) : Math.sin(beat * 0.85 + 3.4))) + 0.012 * breathe * Math.sin(2 * w) + 0.4 * glee + s.arms, X.quick, X.calm + 0.1, dt), X.inward);
          q.elbow = soft(spring(a.elbow, -push * E.lag - a.arm.v * 0.05 * E.follow + E.bent * going + going * S.elbow * (l ? Math.sin(beat - 0.8) : Math.sin(beat + 1.9)) + 0.4 * glee + s.elbows + (talking ? 0.16 + 0.13 * Math.sin(t * 3.1 + (l ? 0 : 2.2)) : 0), E.quick * (l ? 1 : 1.05), E.calm, dt), E.most);
          q.elbowOut = clear(spring(a.elbowOut, away * 0.6 - a.armOut.v * 0.03, E.quick, E.calm + 0.1, dt), E.inward);
          q.wrist = soft(spring(a.wrist, -(a.arm.v + a.elbow.v) * 0.05 * H.follow, H.quick, H.calm, dt), H.most); q.wristOut = clear(spring(a.wristOut, -(a.armOut.v + a.elbowOut.v) * 0.03, H.quick, H.calm, dt), H.inward);
          if (l && peer) { q.arm += 0.45 * peer; q.elbow += 0.85 * peer; }
          let loosely = 1 - smooth(0, way.takes, dig), wide = 0;
          a.pose.set(loose.arms[a.side]);
          if (dig > 0) { const keys = l ? way.left : way.keys, first = keys[0][1]; A.loosen(a.side, a.pose); first.set(a.pose); if (l) keys[1][1].set(a.pose); const from = l ? keys[1][0] : 0; A.fasten(a.side, A.track(a.pose, keys, dig), smooth(from, from + 0.18, dig) * (1 - smooth(way.done - 0.25, way.done, dig)) * 0.75); if (l) { const T = way.done; loosely = 1 - smooth(keys[1][0], T - 0.3, dig); wide = smooth(keys[1][0], T - 0.4, dig) * (1 - smooth(T - 0.22, T, dig)); } }
          else if (l && peer) wide = peer * (0.5 - 0.5 * Math.cos(clamp(F - 0.6, 0, 1.3) / 1.3 * PI * 4));
          if (l && waving && dig === way.done) wide = R.waved("phone", waveT, a.pose);
          else if (l && waving && dig === 0) { wide = R.waved("standing", waveT, a.pose); loosely = 1 - 0.8 * between(waveT, 0.05, 0.6, (W.rows - 1) / W.fps - 0.6, (W.rows - 1) / W.fps); }
          if (loosely < 1) for (const n in q) q[n] *= loosely;
          A.swing(a.side, a.pose, q); R.lay(a.side, a.pose); if (l) R.spread(wide);
        }
        // The phone: hidden inside him, on its way to his hand, or in it.
        const shown = dig > way.takes * 0.45; for (const n of R.held) n.visible = shown;
        if (shown) {
          times(inHand, R.arm.right.subarray(32, 48), grip);
          // It slides into the hand from the open side, wherever the hand is by then.
          if (dig < way.takes) { const k = smooth(way.takes * 0.45, way.takes, dig), j = 1 - k; for (let i = 0; i < 3; i++) inHand[12 + i] = j * j * way.inside[i] + 2 * j * k * (inHand[12 + i] + inHand[i] * 1.5 + way.over[i]) + k * k * inHand[12 + i]; }
          R.carry(inHand); times(lamp.matrix, at.Torso, inHand); shift(lamp.matrix, ...LENS_AT);
        }
        R.ride();
        // Face.
        if (t > blinkAt + 0.3) blinkAt = t + 2.2 + rand() * 3.3;
        const laugh = happy > 0 || waving && waveT > 0.5 && waveT < W.down / W.fps + 0.2, shut = between(t - blinkAt, 0, 0.08, 0.12, 0.25), k = damp(18, dt);
        const mask = !laugh && s.face ? FACES[s.face] : null;
        eyes.forEach((e, i) => { const n = laugh ? "Happy" : mask ? mask[i] : ""; e.Happy += ((n === "Happy" ? 1 : 0) - e.Happy) * k; e.open += ((n === "Wide" ? 1 : 0) - e.open) * k; e.closed += ((n === "Shut" ? 1 : 0) - e.closed) * k; const h = Math.min(1, e.Happy + e.closed), wink = Math.max(shut * (mask && s.face === "aim" ? 0 : 1), clamp(s.blink)) * (1 - h); e.Shut = e.closed + wink; e.Wide = e.open * (1 - wink); for (const g of e.parts) reshape(g, e); });
        if (talking) { syl -= dt; if (syl <= 0) { syl = 0.08 + rand() * 0.09; const c = rand(); lips = c < 0.45 ? "Talk" : c < 0.7 ? "Laugh" : c < 0.85 ? "" : "Smile"; } } else lips = laugh ? "Laugh" : mask ? mask[2] : humour || (still ? "" : "Smile");
        for (const n of ["Smile", "Laugh", "Surprised", "Talk"]) mouth[n] += ((lips === n ? 1 : 0) - mouth[n]) * k;
        for (const g of mouth.parts) reshape(g, mouth);
      }
    };
    R.take("standing");
    return bot;
  };

  // ---------- The Other One ----------
  // The same mould, run by somebody in a hurry: dull green paint that missed the corners, a flat coin, a box where the wheels go,
  // a tape deck in the chest, and one arm that waves whether or not anybody is there.
  const createOther = place => {
    const GREEN = hex("#5da84c"), DARK = hex("#4a8f42"), BARE = hex("#eae5da"), TIN = hex("#8b8f8c"), BRASS = hex("#d9a441"), DULL = hex("#e2ac45"), MUD = hex("#5a4a40");
    const missed = (x, y, z) => Math.sin(x * 2.7 + 1.3) * Math.sin(y * 2.3 + z * 1.1) + Math.sin(z * 2.9 + x * 1.7 + 0.6) * 0.7 > 1.12;
    const COAT = { "Shell": (x, y, z) => missed(x, y, z) ? BARE : GREEN, "Blue metal": () => TIN, "Pale blue": () => TIN, "Ear metal": () => TIN, "Ear glare": () => TIN, "Ear centre": () => MUD, "Coin": () => DULL, "Coin glare": () => DULL, "Coin rim": () => BRASS, "Symbol": () => BARE, "Palm": () => DARK, "Hose metal": () => DARK };
    const R = rig("standing", (tone, x, y, z) => COAT[tone]?.(x, y, z), m => m.joint === "Wheel" || m.name === "Frame"), { root, at, joints: J, geometry: G } = R, size = 0.98;
    Object.assign(root.position, { x: place.x, y: place.y || 0, z: place.z }); root.rotation.y = place.yaw || 0; Object.assign(root.scale, { x: size, y: size, z: size }); root.visible = false;
    // The box he stands on, and the deck.
    const c = SK.clay.clay();
    c.box({ size: [0.36, 0.17, 0.30], at: [0, 0.135, 0], color: "#eae5da", id: 203 }).box({ size: [0.46, 0.05, 0.38], at: [0, 0.025, 0], color: "#6b4a34", id: 204 });
    c.tube({ path: [[0.14, 0.14, -0.15], [0.20, 0.10, -0.24], [0.14, 0.02, -0.34], [0.26, 0.02, -0.55]], r: 0.009, sides: 5, color: "#2a2430", id: 218 });
    add(root, node({ geometry: c.done(), scale: { x: FIT, y: FIT, z: FIT } }));
    const d = SK.clay.clay();
    d.box({ size: [0.235, 0.165, 0.03], at: [0, 0, 0], color: "#4a8f42", id: 207 }).box({ size: [0.165, 0.070, 0.012], at: [0, 0.022, 0.016], color: "#2a2430", id: 208 });
    for (const m of [-1, 1]) d.cyl({ r: 0.022, h: 0.010, sides: 10, at: [m * 0.042, 0.022, 0.024], rot: [PI / 2, 0, 0], color: "#d8cfb8", id: 209 }).cyl({ r: 0.008, h: 0.013, sides: 6, at: [m * 0.042, 0.022, 0.025], rot: [PI / 2, 0, 0], color: "#5a4a40", id: 210 });
    for (let i = 0; i < 5; i++) d.box({ size: [0.026, 0.016, 0.018], at: [-0.070 + i * 0.035, -0.052, 0.020], color: i === 1 ? "#b3202f" : "#8b8f8c", id: 211 + i % 2 });
    const deck = node({ position: { x: 0, y: -1.94, z: 1.65 }, rotation: { x: PI / 2, y: 0, z: 0 }, scale: { x: FIT / SIZE, y: FIT / SIZE, z: FIT / SIZE } }), chest = node({ matrix: at.Torso }); add(deck, node({ geometry: d.done() })); add(chest, deck); add(R.frame, chest);
    const smile = { Smile: 1 }, wide = { Wide: 0.7 }; reshape(G.Mouth, smile); reshape(G.Tongue, smile); for (const n of ["Eye left", "Eye shine left", "Eye right", "Eye shine right"]) reshape(G[n], wide);
    const masts = ["left", "right"].map((s, i) => [at[`Antenna ${s}`], J[`Antenna ${s}`], i ? 24 : -6]), flat = Float32Array.from(J.Torso); for (const i of [1, 2, 4, 6, 8, 9]) flat[i] = 0; flat[0] = flat[5] = flat[10] = 1;
    let talking = false, arm = 0;
    return {
      node: root, id: "other", x: place.x, z: place.z, headY: TALL * 0.72 * size, mood: "neutral",
      setMood() {}, setTalking(on) { talking = !!on; }, lookAt() {}, gesture() {},
      update(dt, t) {
        // Clockwork: it turns in jerks, and buzzes when the tape runs.
        const step = Math.floor(t * 1.4), k = smooth(0, 0.16, t * 1.4 - step), a = i => ((i * 7919) % 5 - 2) * 6;
        at.Robot.set(flat); at.Robot[12] = at.Robot[13] = at.Robot[14] = 0; at.Torso.set(flat); spin(at.Torso, 1, talking ? Math.sin(t * 52) * 0.25 : 0);
        times(at.Head, at.Torso, J.Head); spin(at.Head, 2, lerp(a(step), a(step + 1), k)); spin(at.Head, 1, 5); shift(at.Head, 0, 0, talking ? Math.abs(Math.sin(t * 17)) * 0.08 : 0);
        times(at.Neck, at.Torso, J.Neck);
        for (const [m, rest, bent] of masts) { times(m, at.Head, rest); spin(m, 1, bent); }
        at.Eyes.set(at.Head); shift(at.Eyes, 0.05, -2.39 * 0.6, 0); for (let i = 4; i < 7; i++) at.Eyes[i] *= 0.4;
        // It waves, sticks, and waves again.
        const c2 = t % 5.2, to = R.up + (c2 < 3.4 ? Math.round((R.down - R.up) * (c2 / 3.4) * 9) / 9 : R.down - R.up); arm += (to - arm) * Math.min(1, dt * 14);
        R.wave(arm); R.ride();
      }
    };
  };
  SK.bot = { create, createOther };
})();
