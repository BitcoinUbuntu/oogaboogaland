// Borrowed bodies: a real figure's skin and bones (js/body-model.js) wearing our clothes, with our heads on top. This file
// works out where every bone is once a frame; the graphics card bends the skin over them (`BENT` in ink.js).
// Hands lead, as with everybody else: a pose says where they go, and shoulders, elbows and twists follow. Feet stay planted.
// Two kinds come here: `SK.bodies` (tools/body.mjs, with a head drawn by code) and `SK.figures`, whole people made in Blender, head
// and all (js/figure-*.js, written by the 3D studio's to_game.py). A figure brings its own list of bones.
// Turns are quaternions [x, y, z, w] kept in flat arrays, and nothing here allocates once a person is made.
(() => {
  "use strict";
  const SK = window.SK, { hex, clamp, lerp, smooth, damp, mat4 } = SK.math, C = SK.clay, F = SK.kit.FLOATS, PI = Math.PI;

  // ---------- Turns ----------
  const mul = (o, i, a, j, b, k) => { const ax = a[j], ay = a[j + 1], az = a[j + 2], aw = a[j + 3], bx = b[k], by = b[k + 1], bz = b[k + 2], bw = b[k + 3]; o[i] = aw * bx + ax * bw + ay * bz - az * by; o[i + 1] = aw * by - ax * bz + ay * bw + az * bx; o[i + 2] = aw * bz + ax * by - ay * bx + az * bw; o[i + 3] = aw * bw - ax * bx - ay * by - az * bz; };
  const about = (o, i, x, y, z, t) => { const s = Math.sin(t / 2) / (Math.hypot(x, y, z) || 1); o[i] = x * s; o[i + 1] = y * s; o[i + 2] = z * s; o[i + 3] = Math.cos(t / 2); };
  const turnBy = (o, q, i, x, y, z) => { const a = q[i], b = q[i + 1], c = q[i + 2], w = q[i + 3], tx = 2 * (b * z - c * y), ty = 2 * (c * x - a * z), tz = 2 * (a * y - b * x); o[0] = x + w * tx + b * tz - c * ty; o[1] = y + w * ty + c * tx - a * tz; o[2] = z + w * tz + a * ty - b * tx; return o; };
  // The turn whose x axis is d and whose z axis is square to d and a.
  const frame = (o, i, dx, dy, dz, ax, ay, az) => {
    let l = 1 / (Math.hypot(dx, dy, dz) || 1); dx *= l; dy *= l; dz *= l;
    let zx = dy * az - dz * ay, zy = dz * ax - dx * az, zz = dx * ay - dy * ax; l = 1 / (Math.hypot(zx, zy, zz) || 1); zx *= l; zy *= l; zz *= l;
    const yx = zy * dz - zz * dy, yy = zz * dx - zx * dz, yz = zx * dy - zy * dx, t = dx + yy + zz; let s;
    if (t > 0) { s = Math.sqrt(t + 1) * 2; o[i] = (yz - zy) / s; o[i + 1] = (zx - dz) / s; o[i + 2] = (dy - yx) / s; o[i + 3] = s / 4; }
    else if (dx > yy && dx > zz) { s = Math.sqrt(1 + dx - yy - zz) * 2; o[i] = s / 4; o[i + 1] = (yx + dy) / s; o[i + 2] = (zx + dz) / s; o[i + 3] = (yz - zy) / s; }
    else if (yy > zz) { s = Math.sqrt(1 + yy - dx - zz) * 2; o[i] = (yx + dy) / s; o[i + 1] = s / 4; o[i + 2] = (zy + yz) / s; o[i + 3] = (zx - dz) / s; }
    else { s = Math.sqrt(1 + zz - dx - yy) * 2; o[i] = (zx + dz) / s; o[i + 1] = (zy + yz) / s; o[i + 2] = s / 4; o[i + 3] = (dy - yx) / s; }
  };
  const undo = (o, i, a, j) => { o[i] = -a[j]; o[i + 1] = -a[j + 1]; o[i + 2] = -a[j + 2]; o[i + 3] = a[j + 3]; };
  const shortest = (o, i, ax, ay, az, bx, by, bz) => { const cx = ay * bz - az * by, cy = az * bx - ax * bz, cz = ax * by - ay * bx, w = 1 + ax * bx + ay * by + az * bz, l = 1 / (Math.hypot(cx, cy, cz, w) || 1); o[i] = cx * l; o[i + 1] = cy * l; o[i + 2] = cz * l; o[i + 3] = w * l; };
  // How far a turn goes round an axis, leaving out how far it tips it.
  const twist = (q, i, x, y, z) => { const a = 2 * Math.atan2(q[i] * x + q[i + 1] * y + q[i + 2] * z, q[i + 3]); return a > PI ? a - PI * 2 : a < -PI ? a + PI * 2 : a; };
  const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], unit = a => { const l = Math.hypot(...a) || 1; return a.map(v => v / l); };

  // ---------- The model ----------
  const BONES = 54; // what the graphics card has room for
  const listed = bones => { const names = bones.map(b => b[0]); return { names, parent: bones.map(b => b[1]), at: Object.fromEntries(names.map((n, i) => [n, i])) }; };
  const bytes = text => { const s = atob(text), all = new Uint8Array(s.length); for (let i = 0; i < s.length; i++) all[i] = s.charCodeAt(i); return all; };
  const open = id => {
    const m = SK.bodies.people[id], all = bytes(m.data);
    const n = m.points, P = new Int16Array(all.buffer, 0, n * 3), index = new Uint16Array(all.buffer, n * 6, m.corners); let o = n * 6 + m.corners * 2;
    for (let i = 3; i < P.length; i++) P[i] += P[i - 3];
    const N = new Int8Array(all.buffer, o, n * 3), tone = all.subarray(o += n * 3, o += n), ink = all.subarray(o, o += n), bone = all.subarray(o, o += n * 4), weight = all.subarray(o, o + n * 4), tones = m.tones.map(hex);
    const data = new Float32Array(n * F), skin = new Uint8Array(n * 8);
    for (let v = 0, k = 0; v < n; v++, k += F) { const c = tones[tone[v]]; for (let a = 0; a < 3; a++) { data[k + a] = P[v * 3 + a] / 10000; data[k + 3 + a] = N[v * 3 + a] / 127; data[k + 6 + a] = c[a]; } data[k + 10] = ink[v]; data[k + 12] = data[k + 13] = -1; for (let a = 0; a < 4; a++) { skin[v * 8 + a] = bone[v * 4 + a]; skin[v * 8 + 4 + a] = weight[v * 4 + a]; } }
    return { data, skin, index, heads: m.heads, tips: m.tips, chin: m.chin, ...listed(SK.bodies.bones) };
  };
  // A figure from Blender. An index says how far behind the newest point it lies; 0 is a new point, told as what it differs by from
  // the points its triangle already has. Each face movement is a list of the points it moves, how far, and how they then face.
  const unpack = id => {
    const m = SK.figures[id], all = bytes(m.data), tones = m.tones.map(hex), pieces = {}; let o = 0;
    for (const [name, q] of Object.entries(m.pieces)) {
      const n = q.points, D = new Int16Array(all.buffer, o, n * 3), back = new Uint16Array(all.buffer, o += n * 6, q.corners), N = new Int8Array(all.buffer, o += q.corners * 2, n * 3), one = all.subarray(o += n * 3, o += n * 2), K = all.subarray(o, o += n * 8);
      const data = new Float32Array(n * F), skin = new Uint8Array(n * 8), index = new Uint32Array(q.corners), P = new Int32Array(n * 3), S = new Int32Array(n * 3), T = new Uint8Array(n * 2); let next = 0;
      for (let c = 0; c < q.corners; c++) {
        if (back[c]) { index[c] = next - back[c]; continue; }
        const v = next++, k = v * F, know = c % 3, a = know ? index[c - 1] : Math.max(0, v - 1); index[c] = v;
        for (let i = 0; i < 3; i++) {
          const mean = (X, more) => Math.floor((X[a * 3 + i] + (know > 1 ? X[index[c - 2] * 3 + i] : 0)) / Math.max(1, know)) + more;
          P[v * 3 + i] = v ? mean(P, D[n * i + v]) : D[n * i]; S[v * 3 + i] = v ? (mean(S, N[n * i + v]) + 128 & 255) - 128 : N[n * i];
          data[k + i] = P[v * 3 + i] / 10000; data[k + 3 + i] = S[v * 3 + i] / 63;
        }
        for (let i = 0; i < 2; i++) T[v * 2 + i] = one[n * i + v] + (v ? T[a * 2 + i] : 0);
        for (let i = 0; i < 8; i++) skin[v * 8 + i] = K[n * i + v] + (v ? skin[a * 8 + i] : 0);
        const tone = tones[T[v * 2]]; for (let i = 0; i < 3; i++) data[k + 6 + i] = tone[i]; data[k + 10] = T[v * 2 + 1]; data[k + 12] = data[k + 13] = -1;
      }
      o += o & 1; const keys = {};
      for (const [key, [n, big]] of Object.entries(q.keys)) {
        const gap = new Uint16Array(all.buffer, o, n), d = new Int8Array(all.buffer, o += n * 2, n * 6), to = new Uint32Array(n), by = new Float32Array(n * 6); o += n * 6; let v = 0;
        for (let i = 0; i < n; i++) { to[i] = (v += gap[i]) * F; for (let c = 0; c < 6; c++) by[i * 6 + c] = d[n * c + i] / 127 * (c < 3 ? big : 2); }
        keys[key] = { to, by };
      }
      pieces[name] = { geometry: { data, skin, index, count: q.corners, version: 0, x: 0, y: 0.95, z: 0, r: 1.25 }, keys, parts: q.parts, rest: data.slice() };
    }
    return { own: true, heads: m.heads, tips: m.tips, chin: m.chin, ...listed(m.bones), pieces, geometry: pieces.body.geometry, cloth: pieces.body.geometry };
  };
  // Small hard things (buttons, a watch, shoes) are clay, set where they sit at rest and tied to one bone each.
  const dress = (id, trim) => {
    const m = open(id), sets = [[m.data, m.skin, m.index]];
    // The front (or, with side -1, the back) of the clothes at x, y: how far out it is, and which way it faces.
    const on = (x, y, side = 1) => {
      let best = -9, out = null; const D = m.data, I = m.index;
      for (let i = 0; i < I.length; i += 3) {
        const a = I[i] * F, b = I[i + 1] * F, c = I[i + 2] * F, d = (D[b + 1] - D[c + 1]) * (D[a] - D[c]) + (D[c] - D[b]) * (D[a + 1] - D[c + 1]); if (Math.abs(d) < 1e-12) continue;
        const u = ((D[b + 1] - D[c + 1]) * (x - D[c]) + (D[c] - D[b]) * (y - D[c + 1])) / d, v = ((D[c + 1] - D[a + 1]) * (x - D[c]) + (D[a] - D[c]) * (y - D[c + 1])) / d, w = 1 - u - v; if (u < 0 || v < 0 || w < 0) continue;
        const z = (D[a + 2] * u + D[b + 2] * v + D[c + 2] * w) * side; if (z > best) { best = z; const nx = D[a + 3] * u + D[b + 3] * v + D[c + 3] * w, ny = D[a + 4] * u + D[b + 4] * v + D[c + 4] * w, nz = D[a + 5] * u + D[b + 5] * v + D[c + 5] * w; out = { at: [x, y, z * side], rot: [-Math.atan2(ny, Math.hypot(nx, nz)), Math.atan2(nx, nz), 0] }; }
      }
      return out;
    };
    trim?.({ on, bone: n => m.heads[m.at[n]], tie(name, fn) { const { at } = m, c = C.clay(); fn(c); const g = c.done(), n = g.data.length / F, s = new Uint8Array(n * 8); for (let v = 0; v < n; v++) { s[v * 8] = at[name]; s[v * 8 + 4] = 255; } sets.push([g.data, s, g.index]); } });
    let points = 0, corners = 0; for (const [d, , i] of sets) { points += d.length / F; corners += i.length; }
    const data = new Float32Array(points * F), skin = new Uint8Array(points * 8), index = new Uint32Array(corners); let p = 0, q = 0;
    for (const [d, s, i] of sets) { data.set(d, p * F); skin.set(s, p * 8); for (let k = 0; k < i.length; k++) index[q + k] = i[k] + p; p += d.length / F; q += i.length; }
    return { ...m, geometry: { data, skin, index, count: corners, x: 0, y: 0.95, z: 0, r: 1.25 }, cloth: m };
  };

  // Hand shapes of their own, beside the ones everybody has.
  Object.assign(C.HANDS, { hug: { f: [[0.30, 0.36, 0.24], [0.32, 0.38, 0.25], [0.34, 0.40, 0.26], [0.36, 0.40, 0.28]], s: 0.15, thumb: 0.1 }, tuck: { f: [[0.20, 0.25, 0.20], [0.20, 0.25, 0.20], [0.20, 0.25, 0.20], [0.20, 0.25, 0.20]], s: 0.17, thumb: 1.0 }, rest: { f: [[0.35, 0.45, 0.35], [0.38, 0.48, 0.35], [0.40, 0.50, 0.35], [0.42, 0.50, 0.35]], s: 0.14, thumb: 0.2 }, show: { f: [[0.75, 0.55, 0.30], [0.95, 0.95, 0.55], [1.10, 1.10, 0.60], [1.20, 1.15, 0.60]], s: 0.03, thumb: 0.45 }, cup: { f: [[0.62, 0.55, 0.40], [0.66, 0.58, 0.40], [0.70, 0.60, 0.42], [0.74, 0.62, 0.45]], s: 0.03, thumb: 0.35 } });
  // For figures from Blender, whose fingers are nearly straight at rest.
  Object.assign(C.HANDS, { ease: { f: [[0.26, 0.44, 0.29], [0.31, 0.50, 0.35], [0.37, 0.55, 0.40], [0.42, 0.61, 0.46]], s: 0, thumb: 0.2 }, fold: { f: [[0.26, 0.38, 0.23], [0.31, 0.44, 0.28], [0.36, 0.49, 0.34], [0.42, 0.55, 0.39]], s: 0, thumb: 0.15 }, wave: { f: [[0.05, 0.09, 0.05], [0.05, 0.09, 0.05], [0.09, 0.13, 0.07], [0.13, 0.17, 0.09]], s: 0.02, thumb: -0.1 }, spread: { f: [[0.07, 0.11, 0.07], [0.13, 0.17, 0.13], [0.18, 0.22, 0.18], [0.24, 0.28, 0.24]], s: 0, thumb: 0 }, tongs: { f: [[0.70, 0.66, 0.33], [0.85, 0.77, 0.40], [0.99, 0.88, 0.48], [1.10, 0.92, 0.51]], s: 0, thumb: 0.45 }, driver: { f: [[1.316, 1.117, 0.671], [1.423, 1.096, 0.656], [1.489, 1.077, 0.625], [1.522, 1.117, 0.672]], s: 0.276, thumb: -0.359 }, radio: { f: [[0.118, 0.275, 0.183], [0.049, 0.225, 0.119], [0.047, 0.246, 0.151], [0.039, 0.270, 0.153]], s: 0.016, thumb: -0.235 }, seed: { f: [[0.62, 0.62, 0.30], [0.90, 0.82, 0.42], [1.20, 1.05, 0.55], [1.32, 1.15, 0.60]], s: 0.02, thumb: 0.30 }, reach: { f: [[0.50, 0.48, 0.24], [0.76, 0.68, 0.36], [1.05, 0.92, 0.50], [1.20, 1.05, 0.55]], s: 0.04, thumb: 0.02 }, strap: { f: [[0.517, 1.511, 0.899], [0.538, 1.607, 0.641], [0.613, 1.512, 1.437], [0.664, 1.432, 0.786]], s: 0.097, thumb: 0.566 }, lap: { f: [[0.15, 0.26, 0.18], [0.20, 0.30, 0.22], [0.25, 0.36, 0.28], [0.31, 0.42, 0.34]], s: 0.10, thumb: 0.10 } });
  // What the traders hold, each fitted to the tool in that hand (tools/poses/fit.js).
  Object.assign(C.HANDS, {
    tomato: { f: [[0.1197, 0.5454, 0.3297], [0.1465, 0.5674, 0.3335], [0.2916, 0.6608, 0.3976], [0.3409, 0.6686, 0.399]], s: 0.072, thumb: -0.302 },
    rag: { f: [[0.089, 0.6357, 0.3776], [0.1517, 0.641, 0.3887], [0.2838, 0.7339, 0.4443], [0.3336, 0.7731, 0.4589]], s: 0.044, thumb: -0.3 },
    spoon: { f: [[0.7872, 1.029, 0.6213], [0.9083, 1.0756, 0.6498], [1.0678, 1.2799, 0.7684], [0.9941, 1.2295, 0.768]], s: 0.042, thumb: -0.283 },
    brush: { f: [[1.0085, 0.7957, 0.4762], [1.051, 0.8235, 0.4959], [1.1049, 0.8523, 0.5155], [1.155, 0.8768, 0.5258]], s: -0.014, thumb: -0.331 },
    iron: { f: [[0.831, 0.7927, 0.4765], [0.8888, 0.8252, 0.4939], [0.9449, 0.8586, 0.5162], [0.9953, 0.8883, 0.5335]], s: 0.005, thumb: -0.411 },
    clippers: { f: [[0.1301, 0.7047, 0.4174], [0.2708, 0.6473, 0.4017], [0.123, 0.4235, 0.1935], [0.4211, 0.545, 0.3296]], s: 0.002, thumb: 0.443 },
    board: { f: [[0.0108, 0.27, 0.1689], [0.1155, 0.2923, 0.1724], [0.1665, 0.3236, 0.1954], [0.1893, 0.3325, 0.1921]], s: -0.071, thumb: -0.232 },
    piece: { f: [[-0.0003, 0.4173, 0.242], [-0.0007, 0.4412, 0.2339], [0.0984, 0.5255, 0.3217], [0.1436, 0.5591, 0.3272]], s: -0.011, thumb: -0.124 },
    chalk: { f: [[0.6153, 1.075, 0.6478], [0.6669, 1.1019, 0.6623], [0.7185, 1.1279, 0.6773], [0.7686, 1.1542, 0.6909]], s: -0.025, thumb: -0.309 },
    bean: { f: [[1.2221, 1.1213, 0.6775], [1.2655, 1.142, 0.6842], [1.2985, 1.1662, 0.7028], [1.3411, 1.1962, 0.7204]], s: -0.088, thumb: -0.321 },
    cane: { f: [[0.6909, 1.0544, 0.6457], [0.6964, 1.0771, 0.618], [0.7171, 1.1624, 0.703], [0.7088, 1.156, 0.6813]], s: 0.251, thumb: -0.551 }
  });
  // How the turn of an arm is shared along it (upper arm, its lower half, forearm, its lower half), and how far fingers are bent at rest.
  const SHARE = [0.45, 0.9, 0.15, 0.6], SHARE_OWN = [0.55, 0, 0.30, 0.75];
  const THUMB = { grip: 0.9, point: 0.8, pinch: 0.62, chin: 0.5, relax: 0.25 };

  const models = {};
  // One person's bones. `drive` places them all; `bones` is what the card reads: three rows for every bone.
  const rig = (id, trim) => {
    const M = models[id] ||= SK.figures?.[id] ? unpack(id) : dress(id, trim), { names, parent, at } = M, COUNT = names.length, H = M.heads, Q = new Float32Array(BONES * 4), S = new Float32Array(BONES * 3), bones = new Float32Array(BONES * 12), T = new Float32Array(64), V = [0, 0, 0], U = [0, 0, 0];
    for (let i = 0; i < COUNT; i++) Q[i * 4 + 3] = 1;
    const B = n => at[n], root = B("root"), waist = B("spine04"), belly = B("spine02"), chest = B("spine01"), neck = B("neck01"), head = B("head");
    const mid = [0, (H[B("upperarm01.L")][1] + H[B("upperarm01.R")][1]) / 2, (H[B("upperarm01.L")][2] + H[B("upperarm01.R")][2]) / 2], axisZ = H[belly][2];
    const place = i => { const p = parent[i]; turnBy(V, Q, p * 4, H[i][0] - H[p][0], H[i][1] - H[p][1], H[i][2] - H[p][2]); for (let c = 0; c < 3; c++) S[i * 3 + c] = S[p * 3 + c] + V[c]; };

    // ---- What a sleeve must keep off: how far out the clothes come, by height and direction ----
    const ROWS = 34, COLS = 32, y0 = H[root][1] - 0.36, step = (H[neck][1] - 0.02 - y0) / (ROWS - 1), girth = new Float32Array(ROWS * COLS);
    { const D = M.cloth.data, K = M.cloth.skin, limb = names.map(n => /arm|wrist|finger/.test(n));
      for (let v = 0; v < D.length / F; v++) {
        let w = 0; for (let a = 0; a < 4; a++) if (limb[K[v * 8 + a]]) w += K[v * 8 + 4 + a]; if (w > 90) continue;
        const x = D[v * F], y = D[v * F + 1], z = D[v * F + 2] - axisZ, r = Math.hypot(x, z), a = (Math.atan2(x, z) / (PI * 2) + 1) * COLS, k = (y - y0) / step;
        for (let j = Math.floor(k - 0.35); j <= Math.ceil(k + 0.35); j++) for (let i = Math.floor(a); i <= Math.floor(a) + 1; i++) if (j >= 0 && j < ROWS) { const o = j * COLS + i % COLS; girth[o] = Math.max(girth[o], r); }
      }
      for (let pass = 0; pass < 4; pass++) for (let j = 0; j < ROWS; j++) for (let i = 0; i < COLS; i++) if (!girth[j * COLS + i]) girth[j * COLS + i] = (girth[j * COLS + (i + 1) % COLS] + girth[j * COLS + (i + COLS - 1) % COLS]) / 2; }
    const out = (x, y, z) => { const k = (y - y0) / step; if (k < 0 || k > ROWS - 1) return 0; const a = (Math.atan2(x, z) / (PI * 2) + 1) * COLS, j = Math.min(ROWS - 2, Math.floor(k)), i = Math.floor(a), f = a - i, g = k - j, A = i % COLS, E = (i + 1) % COLS, r = j * COLS; return lerp(lerp(girth[r + A], girth[r + E], f), lerp(girth[r + COLS + A], girth[r + COLS + E], f), g); };
    // How much further out a point (at rest, about the spine) has to go to clear the clothes by `room`.
    const short = (x, y, z, room) => { const r = Math.hypot(x, z - axisZ), w = out(x, y, z - axisZ); return w ? Math.max(0, w + room - r) : 0; };

    // ---- Limbs at rest ----
    const kit = (a, b, c) => { const u = sub(H[b], H[a]), f = sub(H[c], H[b]); return { u: unit(u), f: unit(f), up: Math.hypot(...u), fore: Math.hypot(...f) }; };
    const arms = [["L", 1], ["R", -1]].map(([s, m]) => {
      const n = x => B(`${x}.${s}`), k = kit(n("upperarm01"), n("lowerarm01"), n("wrist")), d = unit(sub(H[n("finger3-1")], H[n("wrist")])), hinge = cross(k.u, k.f), palm = unit(cross(d, sub(H[n("finger2-1")], H[n("finger5-1")]))).map(v => v * m);
      const rest = new Float32Array(16); frame(T, 0, ...k.u, ...hinge); undo(rest, 0, T, 0); frame(T, 0, ...k.f, ...hinge); undo(rest, 4, T, 0); frame(T, 0, ...d, ...palm); undo(rest, 8, T, 0);
      // How a held thing sits: fingers along -y, the palm along -x (left) or +x (right).
      frame(rest, 12, ...palm.map(v => -v * m), ...d.map(v => -v));
      const fingers = [2, 3, 4, 5].map(f => { const dir = sub(H[n(`finger${f}-2`)], H[n(`finger${f}-1`)]); return { b: [1, 2, 3].map(j => n(`finger${f}-${j}`)), axis: unit(cross(dir, palm)), side: 3.35 - f }; });
      const fwd = d.map(v => v * m), ax = unit(fwd.map((v, i) => v + palm[i] * 0.25 * m)), bend = unit(cross(sub(M.tips[s][0], H[n("finger1-2")]), palm));
      return { m, ...k, rest, palm, fingers, thumb: { b: [1, 2, 3].map(j => n(`finger1-${j}`)), ax, bend }, cl: n("clavicle"), u1: n("upperarm01"), u2: n("upperarm02"), f1: n("lowerarm01"), f2: n("lowerarm02"), wrist: n("wrist"), curl: new Float32Array(14), fresh: true, swing: 0, ox: 0, oz: 0, matrix: mat4.create() };
    });
    const legs = [["L", 1], ["R", -1]].map(([s, m]) => { const n = x => B(`${x}.${s}`), k = kit(n("upperleg01"), n("lowerleg01"), n("foot")), rest = new Float32Array(8); frame(T, 0, ...k.u, 1, 0, 0); undo(rest, 0, T, 0); frame(T, 0, ...k.f, 1, 0, 0); undo(rest, 4, T, 0); return { m, ...k, rest, th: n("upperleg01"), sh: n("lowerleg01"), foot: n("foot"), toe: n("toe") }; });
    const TW = M.own ? SHARE_OWN : SHARE, FLAT = M.own ? 0 : -0.20;
    const share = (arms[0].up + arms[0].fore) / 0.52;

    // ---- An arm: from the hand back to the shoulder ----
    // `n` is the pose: hand x y z from between the shoulders, fingers x y z, palm x y z, how far the elbow swings out.
    const SW = [0, 0.3, -0.3, 0.6, 0.9, 1.2], E = [0, 0, 0], W = [0, 0, 0];
    // How far a point in the person's own frame is into the clothes, going by the chest above the waist and the hips below it,
    // which sway on their own.
    const inside = (x, y, z, room) => {
      const b = y > S[waist * 3 + 1] ? chest : root; undo(T, 48, Q, b * 4);
      turnBy(V, T, 48, x - S[b * 3], y - S[b * 3 + 1], z - S[b * 3 + 2]); return short(V[0] + H[b][0], V[1] + H[b][1], V[2] + H[b][2], room);
    };
    // `close` (0 to 1) is for a hand fitted to the real clothes, touching them: it stays where it was put.
    // The hand is tried where the pose wants it. If any finger is then in the clothes, the whole hand moves out by that much.
    const reach = (a, n, shape, rise, dt) => {
      a.ox = a.oz = 0; const fresh = a.fresh;
      for (let go = 0; go < 4; go++) {
        a.fresh = fresh; bendArm(a, n, shape, rise, go ? 0 : dt);
        let worst = 0.0008, wx = 0, wz = 0;
        for (let f = 0; f < 5; f++) {
          const b = f < 4 ? a.fingers[f].b : a.thumb.b, k = b[2] * 3, j = b[1] * 3;
          for (let t = 0; t < 4; t++) {
            const u = t === 3 ? 0 : t === 2 ? 0.5 : t === 1 ? 1 : 1.75, x = lerp(S[j], S[k], u), y = lerp(S[j + 1], S[k + 1], u), z = lerp(S[j + 2], S[k + 2], u), v = inside(x, y, z, 0.0175) * (1 - (a.close || 0));
            if (v > worst) { worst = v; const b0 = y > S[waist * 3 + 1] ? chest : root, l = Math.hypot(x - S[b0 * 3], z - S[b0 * 3 + 2]) || 1; wx = (x - S[b0 * 3]) / l * v; wz = (z - S[b0 * 3 + 2]) / l * v; }
          }
        }
        if (!wx && !wz) break;
        undo(T, 48, Q, chest * 4); turnBy(V, T, 48, wx, 0, wz); a.ox += V[0] * 1.1; a.oz += V[2] * 1.1;
      }
    };
    const bendArm = (a, n, shape, rise, dt) => {
      const m = a.m, cl = a.cl, L = a.up + a.fore - 0.003;
      // A hand above the shoulder lifts the shoulder.
      const lift = rise + 0.20 * smooth(-0.06, 0.16, n[1]); about(T, 0, 0, 0, 1, m * lift); mul(Q, cl * 4, Q, parent[cl] * 4, T, 0); place(cl); place(a.u1);
      // Worked out in the chest's own frame, where the clothes are measured.
      undo(T, 4, Q, chest * 4); turnBy(V, T, 4, S[a.u1 * 3] - S[chest * 3], S[a.u1 * 3 + 1] - S[chest * 3 + 1], S[a.u1 * 3 + 2] - S[chest * 3 + 2]);
      const sx = V[0] + H[chest][0], sy = V[1] + H[chest][1], sz = V[2] + H[chest][2], fl = 0.075 / (Math.hypot(n[3], n[4], n[5]) || 1);
      let hx = mid[0] + n[0] * share + a.ox, hy = mid[1] + n[1] * share, hz = mid[2] + n[2] * share + a.oz, ex = 0, ey = 0, ez = 0;
      // Below the waist it is the hips that are in the way, and they sway on their own.
      const over = (x, y, z, room) => {
        if (y > H[waist][1]) return short(x, y, z, room);
        turnBy(V, Q, chest * 4, x - H[chest][0], y - H[chest][1], z - H[chest][2]); undo(T, 48, Q, root * 4);
        turnBy(V, T, 48, V[0] + S[chest * 3] - S[root * 3], V[1] + S[chest * 3 + 1] - S[root * 3 + 1], V[2] + S[chest * 3 + 2] - S[root * 3 + 2]); return short(V[0] + H[root][0], V[1] + H[root][1], V[2] + H[root][2], room);
      };
      const push = (x, y, z, room, k) => { const v = over(x, y, z, room) * k * (1 - (a.close || 0)), r = Math.hypot(x, z - axisZ) || 1; hx += x / r * v; hz += (z - axisZ) / r * v; };
      for (let pass = 0; pass < 3; pass++) {
        push(hx, hy, hz, 0.024, 1); push(hx + n[3] * fl, hy + n[4] * fl, hz + n[5] * fl, 0.018, 1);
        let dx = hx - sx, dy = hy - sy, dz = hz - sz, l = Math.hypot(dx, dy, dz) || 1e-3; const len = clamp(l, 0.12, L);
        dx /= l; dy /= l; dz /= l; hx = sx + dx * len; hy = sy + dy * len; hz = sz + dz * len;
        const along = (a.up * a.up - a.fore * a.fore + len * len) / (2 * len), high = Math.sqrt(Math.max(0, a.up * a.up - along * along));
        let bx = m * n[9], by = -1, bz = -0.55; const d = bx * dx + by * dy + bz * dz; bx -= d * dx; by -= d * dy; bz -= d * dz; l = 1 / (Math.hypot(bx, by, bz) || 1); bx *= l; by *= l; bz *= l;
        let ox = dy * bz - dz * by, oy = dz * bx - dx * bz, oz = dx * by - dy * bx; if (ox * m < 0) { ox = -ox; oy = -oy; oz = -oz; }
        const cut = turn => { const c = Math.cos(turn), i = Math.sin(turn); ex = sx + dx * along + (bx * c + ox * i) * high; ey = sy + dy * along + (by * c + oy * i) * high; ez = sz + dz * along + (bz * c + oz * i) * high; return Math.max(over(ex, ey, ez, 0.040), over(lerp(ex, hx, 0.35), lerp(ey, hy, 0.35), lerp(ez, hz, 0.35), 0.038), over(lerp(ex, hx, 0.7), lerp(ey, hy, 0.7), lerp(ez, hz, 0.7), 0.030)); };
        // A pose that swings the elbow right out (over 3) was worked out to the millimetre in Blender: leave its elbow there.
        if (!pass) { let best = 9, pick = 0; if (n[9] < 3) for (const t of SW) { const v = cut(t) + Math.abs(t) * 0.0012; if (v < best - 1e-5) { best = v; pick = t; } } a.swing += (pick - a.swing) * (a.fresh ? 1 : damp(7, dt)); }
        cut(a.swing);
        if (pass < 2) { push(lerp(ex, hx, 0.7), lerp(ey, hy, 0.7), lerp(ez, hz, 0.7), 0.028, 1.35); push(lerp(ex, hx, 0.4), lerp(ey, hy, 0.4), lerp(ez, hz, 0.4), 0.036, 1.8); }
      }
      // Back to the person's frame, as three turns.
      const c4 = chest * 4, u4 = a.u1 * 4, f4 = a.f1 * 4, w4 = a.wrist * 4;
      turnBy(E, Q, c4, ex - sx, ey - sy, ez - sz); turnBy(W, Q, c4, hx - ex, hy - ey, hz - ez);
      let kx = E[1] * W[2] - E[2] * W[1], ky = E[2] * W[0] - E[0] * W[2], kz = E[0] * W[1] - E[1] * W[0]; if (Math.hypot(kx, ky, kz) < 1e-5) { kx = 1; ky = kz = 0; }
      frame(T, 8, E[0], E[1], E[2], kx, ky, kz); mul(T, 12, T, 8, a.rest, 0);
      frame(T, 8, W[0], W[1], W[2], kx, ky, kz); mul(T, 16, T, 8, a.rest, 4);
      turnBy(V, Q, c4, n[3], n[4], n[5]); turnBy(U, Q, c4, n[6], n[7], n[8]); frame(T, 8, V[0], V[1], V[2], U[0], U[1], U[2]); mul(Q, w4, T, 8, a.rest, 8);
      let l = 1 / Math.hypot(E[0], E[1], E[2]); const ux = E[0] * l, uy = E[1] * l, uz = E[2] * l; l = 1 / Math.hypot(W[0], W[1], W[2]); const fx = W[0] * l, fy = W[1] * l, fz = W[2] * l;
      // Turning is shared along the arm, as flesh does it: the shoulder hardly turns, the wrist fully.
      turnBy(V, Q, cl * 4, a.u[0], a.u[1], a.u[2]); shortest(T, 20, V[0], V[1], V[2], ux, uy, uz); mul(T, 24, T, 20, Q, cl * 4);
      undo(T, 28, T, 24); mul(T, 32, T, 12, T, 28); const t0 = twist(T, 32, ux, uy, uz); undo(T, 28, T, 16); mul(T, 32, Q, w4, T, 28); const t1 = twist(T, 32, fx, fy, fz);
      about(T, 28, ux, uy, uz, t0 * TW[0]); mul(Q, u4, T, 28, T, 24); if (a.u2 !== undefined) { about(T, 28, ux, uy, uz, t0 * TW[1]); mul(Q, a.u2 * 4, T, 28, T, 24); place(a.u2); }
      about(T, 28, fx, fy, fz, t1 * TW[2]); mul(Q, f4, T, 28, T, 16); about(T, 28, fx, fy, fz, t1 * TW[3]); mul(Q, a.f2 * 4, T, 28, T, 16);
      place(a.f1); place(a.f2); place(a.wrist);
      // Fingers ease from one shape to the next.
      const h = C.HANDS[shape], k = a.fresh ? 1 : damp(11, dt), g = a.curl; a.fresh = false;
      for (let f = 0; f < 4; f++) for (let j = 0; j < 3; j++) g[f * 3 + j] += (h.f[f][j] - g[f * 3 + j]) * k;
      g[12] += (h.s - g[12]) * k; g[13] += ((h.thumb ?? THUMB[shape] ?? 0) - g[13]) * k;
      for (let f = 0; f < 4; f++) { const q = a.fingers[f]; let bend = FLAT; about(T, 36, a.palm[0], a.palm[1], a.palm[2], -m * g[12] * q.side * 0.8); for (let j = 0; j < 3; j++) { bend += g[f * 3 + j] * 0.95; about(T, 40, q.axis[0], q.axis[1], q.axis[2], bend); mul(T, 44, T, 40, T, 36); mul(Q, q.b[j] * 4, Q, w4, T, 44); place(q.b[j]); } }
      { const q = a.thumb, t = g[13]; about(T, 36, q.ax[0], q.ax[1], q.ax[2], -t * 0.75); mul(Q, q.b[0] * 4, Q, w4, T, 36); place(q.b[0]); for (let j = 1; j < 3; j++) { about(T, 40, q.bend[0], q.bend[1], q.bend[2], t * (j < 2 ? 0.35 : 0.75)); mul(T, 44, T, 36, T, 40); mul(Q, q.b[j] * 4, Q, w4, T, 44); place(q.b[j]); } }
      mul(T, 48, Q, w4, a.rest, 12); toMatrix(a.matrix, T, 48, S[a.wrist * 3], S[a.wrist * 3 + 1], S[a.wrist * 3 + 2]);
    };
    const toMatrix = (o, q, i, px, py, pz) => { const x = q[i], y = q[i + 1], z = q[i + 2], w = q[i + 3]; o[0] = 1 - 2 * (y * y + z * z); o[1] = 2 * (x * y + z * w); o[2] = 2 * (x * z - y * w); o[4] = 2 * (x * y - z * w); o[5] = 1 - 2 * (x * x + z * z); o[6] = 2 * (y * z + x * w); o[8] = 2 * (x * z + y * w); o[9] = 2 * (y * z - x * w); o[10] = 1 - 2 * (x * x + y * y); o[12] = px; o[13] = py; o[14] = pz; };

    // ---- A leg: planted, or stepping. `pace` counts steps, `go` is 0 standing and 1 walking, `long` half a stride ----
    const HEEL = [0, 0, H[B("foot.L")][2] - 0.045];
    const step1 = (g, i, pace, go, long, sit) => {
      const u = ((pace / (PI * 2) + i * 0.5) % 1 + 1) % 1, stance = u < 0.5, t = stance ? u * 2 : u * 2 - 1;
      const z = (stance ? 1 - 2 * t : -1 + 2 * smooth(0, 1, t)) * long * go, tip = (stance ? 0.55 * smooth(0.62, 1, t) - 0.26 * (1 - smooth(0, 0.22, t)) : lerp(0.55, -0.26, smooth(0, 0.8, t))) * go;
      const up = (stance ? 0.065 * smooth(0.62, 1, t) : lerp(0.065, 0, t) + Math.sin(t * PI) * 0.045) * go;
      // With toes, the foot rolls over its heel and then its ball, and whichever it rolls over stays where it was put.
      let oy = up, oz = 0; if (g.toe !== undefined) { const b = tip > 0 ? H[g.toe] : HEEL, y = b[1] - H[g.foot][1] - (tip > 0 ? 0.009 : 0), z = b[2] - H[g.foot][2], c = Math.cos(tip), n = Math.sin(tip); oy = y - (y * c - z * n) + (stance ? 0 : Math.sin(t * PI) * 0.045 * go); oz = z - (y * n + z * c); }
      const ax = S[g.th * 3], ay = S[g.th * 3 + 1], az = S[g.th * 3 + 2], F0 = H[g.foot];
      let dx = (sit ? g.m * sit.feet[i][0] : F0[0] * lerp(0.90, 0.72, go)) - ax, dy = F0[1] + oy + (sit ? sit.step * 0.05 * Math.max(0, Math.sin(sit.pace + i * PI)) : 0) - ay, dz = (sit ? sit.feet[i][1] : F0[2] + z + oz + (1 - go) * (i ? -0.030 : 0.022)) - az, l = Math.hypot(dx, dy, dz); const len = Math.min(l, g.up + g.fore - 0.0008); dx /= l; dy /= l; dz /= l;
      const along = (g.up * g.up - g.fore * g.fore + len * len) / (2 * len), high = Math.sqrt(Math.max(0, g.up * g.up - along * along));
      let bx = g.m * (sit ? 0.26 : 0.16), by = sit?.knees || 0, bz = 1; const d = bx * dx + by * dy + bz * dz; bx -= d * dx; by -= d * dy; bz -= d * dz; l = 1 / Math.hypot(bx, by, bz); bx *= l; by *= l; bz *= l;
      const ex = dx * along + bx * high, ey = dy * along + by * high, ez = dz * along + bz * high, kx = by * dz - bz * dy, ky = bz * dx - bx * dz, kz = bx * dy - by * dx;
      frame(T, 0, ex, ey, ez, kx, ky, kz); mul(Q, g.th * 4, T, 0, g.rest, 0); frame(T, 0, dx * len - ex, dy * len - ey, dz * len - ez, kx, ky, kz); mul(Q, g.sh * 4, T, 0, g.rest, 4);
      place(g.sh); about(T, 0, 1, 0, 0, tip); about(T, 4, 0, 1, 0, sit ? g.m * 0.26 : (1 - go) * g.m * (i ? 0.16 : 0.05)); mul(Q, g.foot * 4, T, 4, T, 0); place(g.foot);
      if (g.toe !== undefined) { about(T, 0, 1, 0, 0, tip > 0 ? tip * (stance ? 0 : smooth(0, 0.6, t)) : tip); mul(Q, g.toe * 4, T, 4, T, 0); place(g.toe); }
    };

    const SPINE = [waist, belly, chest], BEND = [0.35, 0.72, 1], neckAt = mat4.create(), skull = [0, M.chin, H[head][2] - 0.045];
    // The face: how much of each movement there is now. Only a change is sent to the card.
    const shown = {}; const face = want => {
      const p = M.pieces.face, { data } = p.geometry; let news = false;
      for (const k in p.keys) { const w = want[k] || 0; if (Math.abs(w - (shown[k] || 0)) > 0.004 || !w && shown[k]) { news = true; shown[k] = w; } }
      if (!news) return; data.set(p.rest); p.geometry.version++;
      for (const k in p.keys) { const w = shown[k]; if (!w) continue; const { to, by } = p.keys[k]; for (let i = 0; i < to.length; i++) for (let c = 0; c < 6; c++) data[to[i] + c] += by[i * 6 + c] * w; }
    };
    // For a hand that must reach a real place: `ask` turns a wrist, fingers and palm in the person's own metres into a pose, and
    // `pinch` tells where thumb and first finger meet. A place for the fingertips (`tips`) goes by how that hand is bent now.
    const pinch = i => { const s = i ? "R" : "L", out = [0, 0, 0]; for (const [k, b] of [[0, "finger1-3."], [1, "finger2-3."]]) { const j = B(b + s), t = M.tips[s][k]; turnBy(V, Q, j * 4, t[0] - H[j][0], t[1] - H[j][1], t[2] - H[j][2]); for (let c = 0; c < 3; c++) out[c] += (S[j * 3 + c] + V[c]) / 2; } return out; };
    const ask = (i, p, f, q, tips) => {
      const a = arms[i], w = [...p];
      if (tips) { const g = pinch(i), k = a.wrist * 3; undo(T, 48, Q, a.wrist * 4); turnBy(V, T, 48, g[0] - S[k], g[1] - S[k + 1], g[2] - S[k + 2]); const o = [...V]; frame(T, 8, ...f, ...q); mul(T, 52, T, 8, a.rest, 8); turnBy(V, T, 52, ...o); for (let c = 0; c < 3; c++) w[c] -= V[c]; }
      undo(T, 48, Q, chest * 4); turnBy(V, T, 48, w[0] - S[chest * 3], w[1] - S[chest * 3 + 1], w[2] - S[chest * 3 + 2]); const out = V.map((v, c) => (v + H[chest][c] - mid[c]) / share);
      turnBy(V, T, 48, ...f); out.push(...V); turnBy(V, T, 48, ...q); out.push(...V); return out;
    };
    return {
      ask, pinch, model: M, own: !!M.own, geometry: M.geometry, bones, face, arms, neckAt, S, Q, at: B, mid, share, chin: M.chin, short,
      // o: { lean, turn, tip: the chest; shift, sink, roll: the hips; nod, look, tilt: the head on the chest; rise, pace, go, long }
      drive(o, now, shapes, dt) {
        about(T, 0, 0, 1, 0, o.hipTurn || 0); about(T, 4, 0, 0, 1, o.roll); mul(Q, root * 4, T, 0, T, 4);
        S[root * 3] = H[root][0] + o.shift; S[root * 3 + 1] = H[root][1] - o.sink - (o.sit ? o.sit.down : 0); S[root * 3 + 2] = H[root][2];
        about(T, 0, 0, 1, 0, o.turn); about(T, 4, 1, 0, 0, o.lean); mul(T, 8, T, 0, T, 4); about(T, 4, 0, 0, 1, o.tip); mul(T, 12, T, 8, T, 4);
        // The back bends along its length: a little at the waist, all of it by the chest.
        for (let j = 0; j < 3; j++) { const b = SPINE[j], k = BEND[j], w = lerp(1, T[15], k), x = T[12] * k, y = T[13] * k, z = T[14] * k, l = 1 / Math.hypot(x, y, z, w); Q[b * 4] = x * l; Q[b * 4 + 1] = y * l; Q[b * 4 + 2] = z * l; Q[b * 4 + 3] = w * l; place(b); }
        for (let i = 0; i < 2; i++) { place(legs[i].th); step1(legs[i], i, o.pace, o.go, o.long, o.sit); }
        about(T, 0, 0, 1, 0, o.look * 0.45); about(T, 4, 1, 0, 0, o.nod * 0.40); mul(T, 8, T, 0, T, 4); mul(Q, neck * 4, Q, chest * 4, T, 8); place(neck);
        const all = M.own ? 1 : 0.8; about(T, 0, 0, 1, 0, o.look * all); about(T, 4, 1, 0, 0, o.nod * all); mul(T, 8, T, 0, T, 4); if (M.own) { about(T, 0, 0, 0, 1, o.tilt || 0); mul(T, 12, T, 8, T, 0); for (let i = 0; i < 4; i++) T[8 + i] = T[12 + i]; } mul(Q, head * 4, Q, chest * 4, T, 8); place(head);
        // Our own head turns about the top of the neck.
        turnBy(V, Q, neck * 4, skull[0] - H[neck][0], skull[1] - H[neck][1], skull[2] - H[neck][2]); toMatrix(neckAt, Q, chest * 4, S[neck * 3] + V[0], S[neck * 3 + 1] + V[1], S[neck * 3 + 2] + V[2]);
        for (let i = 0; i < 2; i++) reach(arms[i], now[i], shapes[i], o.rise, dt);
        for (let i = 0; i < COUNT; i++) {
          const x = Q[i * 4], y = Q[i * 4 + 1], z = Q[i * 4 + 2], w = Q[i * 4 + 3], h = H[i], k = i * 12, a = 1 - 2 * (y * y + z * z), b = 2 * (x * y - z * w), c = 2 * (x * z + y * w), d = 2 * (x * y + z * w), e = 1 - 2 * (x * x + z * z), f = 2 * (y * z - x * w), g = 2 * (x * z - y * w), p = 2 * (y * z + x * w), q = 1 - 2 * (x * x + y * y);
          bones[k] = a; bones[k + 1] = b; bones[k + 2] = c; bones[k + 3] = S[i * 3] - a * h[0] - b * h[1] - c * h[2];
          bones[k + 4] = d; bones[k + 5] = e; bones[k + 6] = f; bones[k + 7] = S[i * 3 + 1] - d * h[0] - e * h[1] - f * h[2];
          bones[k + 8] = g; bones[k + 9] = p; bones[k + 10] = q; bones[k + 11] = S[i * 3 + 2] - g * h[0] - p * h[1] - q * h[2];
        }
      }
    };
  };
  SK.body = { rig, has: id => !!(SK.figures?.[id] || SK.bodies?.people[id]), BONES };
})();
