// The market's prop store: raw surfaces the kit has no builder for, a merger that bakes many placed props into one
// drawable, and the props themselves. Every prop is built once, stands on y = 0 and faces +z, and is placed with `put`.
(() => {
  "use strict";
  const SK = window.SK = window.SK || {};
  const { hex, TAU, mat4, random, clamp, lerp, smooth } = SK.math;
  const K = SK.kit, F = K.FLOATS, PI = Math.PI, M = () => K.mesh();
  const C = {
    teal: "#17a69b", deep: "#0f7f86", plum: "#3a1f63", violet: "#5a2f86", red: "#e8432e", brick: "#b8452c", cream: "#fff1d6", yellow: "#ffc233", orange: "#f28c28", pink: "#ff5d8f",
    leaf: "#4f9d3a", lime: "#a9cf46", forest: "#2c7a4b", bark: "#6b3a24", wood: "#a45c30", plank: "#cf8a4c", ink: "#2b1a33", sky: "#3aa7d8", cobalt: "#2457c5", rust: "#b5522f", iron: "#8ca3b5", steel: "#c4d2d8",
    clay: "#c8643a", sand: "#e6b878", tyre: "#2e2636", white: "#f6f0e0"
  };

  // Raw geometry: points and triangles straight into the kit's layout.
  const bounds = (data, index) => {
    const g = { data, index, count: index.length, x: 0, y: 0, z: 0, r: 0 };
    let lx = 1e9, ly = 1e9, lz = 1e9, hx = -1e9, hy = -1e9, hz = -1e9;
    for (let i = 0; i < data.length; i += F) { const x = data[i], y = data[i + 1], z = data[i + 2]; if (x < lx) lx = x; if (x > hx) hx = x; if (y < ly) ly = y; if (y > hy) hy = y; if (z < lz) lz = z; if (z > hz) hz = z; }
    g.x = (lx + hx) / 2; g.y = (ly + hy) / 2; g.z = (lz + hz) / 2; g.r = Math.hypot(hx - lx, hy - ly, hz - lz) / 2;
    return g;
  };
  const raw = () => {
    const d = [], ix = [];
    let n = 0;
    const api = {
      v(x, y, z, nx, ny, nz, c, ink = 1, sway = 0, u = -1, w = -1, glow = 0) { d.push(x, y, z, nx, ny, nz, c[0], c[1], c[2], glow, ink, sway, u, w); return n++; },
      tri(a, b, c) { ix.push(a, b, c); },
      quad(a, b, c, e) { ix.push(a, b, c, a, c, e); },
      // A flat patch of ground: star-shaped outline [[x, z], ...] at height y.
      flat(pts, y, c, ink = 1, cx = null, cz = null) {
        if (cx === null) { cx = cz = 0; for (const p of pts) { cx += p[0] / pts.length; cz += p[1] / pts.length; } }
        let area = 0;
        for (let i = 0; i < pts.length; i++) { const p = pts[i], q = pts[(i + 1) % pts.length]; area += p[0] * q[1] - q[0] * p[1]; }
        const m = api.v(cx, y, cz, 0, 1, 0, c, ink), first = n;
        for (const p of pts) api.v(p[0], y, p[1], 0, 1, 0, c, ink);
        for (let i = 0; i < pts.length; i++) { const j = (i + 1) % pts.length; area > 0 ? ix.push(m, first + j, first + i) : ix.push(m, first + i, first + j); }
      },
      done: () => bounds(new Float32Array(d), new Uint32Array(ix))
    };
    return api;
  };
  // A curved sheet `f(u, v)` -> [x, y, z]. `color` a value or (middle of column, v) -> value; `ink` a number or (i) -> number per column;
  // `sway` a number or (u, v) -> number; `patch` with `tile` [across, down] lays a painted pattern over it.
  const sheet = o => {
    const g = raw(), nu = o.nu, nv = o.nv, f = o.f, e = 2e-3, t = o.patch, tile = o.tile || [1, 1], fixed = typeof o.color === "function" ? null : hex(o.color || "#ffffff"), P = o.flip ? -1 : 1;
    const inset = t ? 1.5 / 4096 : 0;
    for (const side of o.both === false ? [1] : [1, -1]) for (let i = 0; i < nu; i++) {
      const ink = typeof o.ink === "function" ? o.ink(i) : o.ink || 1, at = [];
      for (let j = 0; j < nv; j++) {
        // Shared points where nothing breaks; painted tiles need their own corners.
        const own = !!t;
        const make = (a, b) => {
          const u = (i + a) / nu, v = (j + b) / nv, p = f(u, v), q = f(Math.min(1, u + e), v), q0 = f(Math.max(0, u - e), v), w = f(u, Math.min(1, v + e)), w0 = f(u, Math.max(0, v - e));
          const ax = q[0] - q0[0], ay = q[1] - q0[1], az = q[2] - q0[2], bx = w[0] - w0[0], by = w[1] - w0[1], bz = w[2] - w0[2];
          let nx = (ay * bz - az * by) * side * P, ny = (az * bx - ax * bz) * side * P, nz = (ax * by - ay * bx) * side * P;
          const l = 1 / (Math.hypot(nx, ny, nz) || 1); nx *= l; ny *= l; nz *= l;
          let tu = -1, tv = -1;
          if (t) {
            const cu = tile[0] / nu, cv = tile[1] / nv, fu = (i * cu) % 1 + a * cu, fv = (j * cv) % 1 + b * cv;
            tu = lerp(t.u0 + inset, t.u1 - inset, Math.min(1, fu)); tv = lerp(t.v1 - inset * 2, t.v0 + inset * 2, Math.min(1, fv));
          }
          return g.v(p[0], p[1], p[2], nx, ny, nz, fixed || hex(o.color((i + 0.5) / nu, v)), ink, typeof o.sway === "function" ? o.sway(u, v) : o.sway || 0, tu, tv, o.glow || 0);
        };
        let a, b;
        if (own || !j) { a = make(0, 0); b = make(1, 0); } else { a = at[0]; b = at[1]; }
        const c = make(1, 1), d = make(0, 1);
        side * P > 0 ? g.quad(a, b, c, d) : g.quad(a, d, c, b);
        at[0] = d; at[1] = c;
      }
    }
    return g.done();
  };

  // Bakes a list of placed geometries into one. Items: { g, m, ink, tint, glow }.
  const merge = items => {
    let nv = 0, ni = 0;
    for (const it of items) { nv += it.g.data.length; ni += it.g.index.length; }
    const data = new Float32Array(nv), index = new Uint32Array(ni);
    let o = 0, q = 0;
    for (const { g, m, ink, tint, glow } of items) {
      const d = g.data, base = o / F, sx = 1 / (m[0] * m[0] + m[1] * m[1] + m[2] * m[2]), sy = 1 / (m[4] * m[4] + m[5] * m[5] + m[6] * m[6]), sz = 1 / (m[8] * m[8] + m[9] * m[9] + m[10] * m[10]);
      const mirrored = m[0] * (m[5] * m[10] - m[6] * m[9]) - m[4] * (m[1] * m[10] - m[2] * m[9]) + m[8] * (m[1] * m[6] - m[2] * m[5]) < 0;
      for (let i = 0; i < d.length; i += F, o += F) {
        const x = d[i], y = d[i + 1], z = d[i + 2], a = d[i + 3] * sx, b = d[i + 4] * sy, c = d[i + 5] * sz;
        data[o] = m[0] * x + m[4] * y + m[8] * z + m[12]; data[o + 1] = m[1] * x + m[5] * y + m[9] * z + m[13]; data[o + 2] = m[2] * x + m[6] * y + m[10] * z + m[14];
        const nx = m[0] * a + m[4] * b + m[8] * c, ny = m[1] * a + m[5] * b + m[9] * c, nz = m[2] * a + m[6] * b + m[10] * c, l = 1 / (Math.sqrt(nx * nx + ny * ny + nz * nz) || 1);
        data[o + 3] = nx * l; data[o + 4] = ny * l; data[o + 5] = nz * l;
        data[o + 6] = tint ? d[i + 6] * tint[0] : d[i + 6]; data[o + 7] = tint ? d[i + 7] * tint[1] : d[i + 7]; data[o + 8] = tint ? d[i + 8] * tint[2] : d[i + 8];
        data[o + 9] = glow ? Math.max(glow, d[i + 9]) : d[i + 9]; data[o + 10] = 1 + (d[i + 10] + ink) % 254; data[o + 11] = d[i + 11]; data[o + 12] = d[i + 12]; data[o + 13] = d[i + 13];
      }
      const ix = g.index;
      for (let i = 0; i < ix.length; i += 3) { index[q++] = base + ix[i]; index[q++] = base + ix[mirrored ? i + 2 : i + 1]; index[q++] = base + ix[mirrored ? i + 1 : i + 2]; }
    }
    return bounds(data, index);
  };
  let inkAt = 0;
  const place = (g, x, y, z, yaw = 0, s = 1, o = null) => {
    const m = mat4.create(), sc = typeof s === "number" ? { x: s, y: s, z: s } : { x: s[0], y: s[1], z: s[2] };
    mat4.compose(m, { x, y, z }, { x: o?.rx || 0, y: yaw, z: o?.rz || 0 }, sc);
    return { g, m, ink: o?.ink ?? (inkAt = (inkAt + 53) % 254), tint: o?.tint ? hex(o.tint) : null, glow: o?.glow };
  };

  const memo = new Map();
  const once = fn => (...a) => { const k = fn.name + JSON.stringify(a); let g = memo.get(k); if (!g) memo.set(k, g = fn(...a)); return g; };
  const circle = (r, n, jag = 0, rnd = null, from = 0, arc = TAU) => Array.from({ length: n }, (_, i) => { const a = from + arc * i / n, q = r * (1 + (rnd ? (rnd() - 0.5) * jag : 0)); return [Math.cos(a) * q, Math.sin(a) * q]; });

  // ---- surfaces and cloth -------------------------------------------------------------------------------------------
  // Corrugated iron, flat on its back: x across the ridges, z down the slope, the front edge at +z.
  const iron = once(function iron(w, l, a = "#b9c6cb", b = "#8298a6", rust = 0.25, seed = 1) {
    const g = raw(), n = Math.round(w / 0.16), r = random(seed * 91 + n), A = hex(a), B = hex(b), R = hex("#b8623a"), R2 = hex("#8f452e"), panel = Math.max(3, Math.round(n / Math.max(1, Math.round(w / 1.3))));
    let ink = 1, rusty = false;
    for (let i = 0; i < n; i++) {
      if (i % panel === 0) { ink++; rusty = r() < rust; }
      const x0 = -w / 2 + w * i / n, x1 = x0 + w / n, y0 = i & 1 ? 0.035 : 0, y1 = i & 1 ? 0 : 0.035, c = rusty ? (i & 1 ? R : R2) : i & 1 ? A : B;
      const over = (i % (panel * 2) < panel ? 0.05 : 0), cut = l * (0.55 + r() * 0.35), edge = !rusty && r() < rust ? cut : l;
      const strip = (z0, z1, col) => { g.quad(g.v(x0, y0, z1, 0, 1, 0, col, ink), g.v(x1, y1, z1, 0, 1, 0, col, ink), g.v(x1, y1, z0, 0, 1, 0, col, ink), g.v(x0, y0, z0, 0, 1, 0, col, ink)); g.quad(g.v(x0, y0 - 0.012, z0, 0, -1, 0, B, ink), g.v(x1, y1 - 0.012, z0, 0, -1, 0, B, ink), g.v(x1, y1 - 0.012, z1, 0, -1, 0, B, ink), g.v(x0, y0 - 0.012, z1, 0, -1, 0, B, ink)); };
      strip(-l / 2, -l / 2 + edge + (edge === l ? over : 0), c);
      if (edge < l) strip(-l / 2 + edge, l / 2 + over, i & 1 ? R : R2);
      // The cut end, so the wave shows as a line.
      g.quad(g.v(x0, y0 - 0.02, l / 2 + over, 0, 0, 1, R2, ink), g.v(x1, y1 - 0.02, l / 2 + over, 0, 0, 1, R2, ink), g.v(x1, y1, l / 2 + over, 0, 0, 1, R2, ink), g.v(x0, y0, l / 2 + over, 0, 0, 1, R2, ink));
    }
    return g.done();
  });
  // A shop awning: hangs from its back edge at y = 0, z = 0, comes out `out` and down `drop`, with a scalloped skirt.
  const awning = once(function awning(w, out, drop, stripes, skirt = 0.32) {
    const n = Math.round(w / 0.42), k = M();
    k.add(sheet({ nu: n, nv: 3, f: (u, v) => [-w / 2 + w * u, -drop * v - Math.sin(v * PI) * 0.06, out * v], flip: true, color: u => stripes[Math.min(n - 1, Math.floor(u * n)) % stripes.length], ink: i => i + 1, sway: (u, v) => v * 0.12 }));
    const g = raw();
    for (let i = 0; i < n; i++) {
      const x0 = -w / 2 + w * i / n, x1 = x0 + w / n, xm = (x0 + x1) / 2, c = hex(stripes[i % stripes.length]), ink = i % 2 + 20 + i;
      const pts = [[x0, 0], [x1, 0], [x1, -skirt * 0.6], [xm + w / n * 0.25, -skirt * 0.93], [xm, -skirt], [xm - w / n * 0.25, -skirt * 0.93], [x0, -skirt * 0.6]];
      for (const s of [1, -1]) { const f = pts.map(p => g.v(p[0], p[1] - drop, out + s * 0.004, 0, 0, s, c, ink, 0.12 + 0.3 * -p[1] / skirt)); for (let q = 1; q < f.length - 1; q++) s > 0 ? g.tri(f[0], f[q + 1], f[q]) : g.tri(f[0], f[q], f[q + 1]); }
    }
    return k.add(g.done()).done();
  });
  // A length of printed cloth hanging from y = 0, `w` wide, `h` long, gathered in folds.
  const drape = once(function drape(name, w, h, tiles = 1, sway = 0.5, folds = 3) {
    const t = SK.marketPaint()[name], tw = Math.max(1, Math.round(w / h * tiles)), nu = tw * 4;
    return sheet({ nu, nv: Math.max(3, tiles * 2), patch: t, tile: [tw, tiles], f: (u, v) => [-w / 2 + w * u, -h * (1 - v), Math.sin(u * folds * TAU) * 0.05 * (1.2 - v)], sway: (u, v) => (1 - v) * sway });
  });
  const flagLine = once(function flagLine(len, sag, cols, size = 0.34) {
    const g = raw(), n = Math.round(len / (size * 1.25)), y = u => -4 * sag * u * (1 - u);
    for (let i = 0; i < n; i++) { const u = (i + 0.1) / n, w = (i + 0.9) / n, c = hex(cols[i % cols.length]), x0 = u * len, x1 = w * len; for (const s of [1, -1]) { const a = g.v(x0, y(u), s * 0.003, 0, 0, s, c, i + 1, 0.12), b = g.v(x1, y(w), s * 0.003, 0, 0, s, c, i + 1, 0.12), d = g.v((x0 + x1) / 2, y((u + w) / 2) - size, s * 0.003, 0, 0, s, c, i + 1, 0.55); s > 0 ? g.tri(a, d, b) : g.tri(a, b, d); } }
    const k = M().add(g.done());
    k.tube({ path: Array.from({ length: 9 }, (_, i) => [len * i / 8, y(i / 8), 0]), r: 0.012, sides: 3, color: C.ink });
    return k.done();
  });
  const umbrella = once(function umbrella(r, h, cols, tilt = 0) {
    const k = M(), n = 8, rim = 0.32 * r;
    k.cyl({ r: 0.035, h, at: [0, h / 2, 0], sides: 6, color: C.cream }).cyl({ r: 0.26, top: 0.2, h: 0.16, at: [0, 0.08, 0], sides: 8, color: "#8b7f8c" });
    const g = raw();
    for (const s of [1, -1]) for (let i = 0; i < n; i++) {
      const c = hex(cols[i % cols.length]), a0 = TAU * i / n, a1 = TAU * (i + 1) / n, am = (a0 + a1) / 2, P = (a, q) => [Math.cos(a) * r * q * (a === am ? 0.985 : 1), h + rim * (1 - Math.pow(q, 1.7)) - (a === am ? 0 : 0) - (s < 0 ? 0.012 : 0), Math.sin(a) * r * q];
      const N = a => [Math.cos(a) * 0.5 * s, 0.86 * s, Math.sin(a) * 0.5 * s], rows = [0.02, 0.45, 0.78, 1].map(q => [a0, am, a1].map(a => { const p = P(a, q), m = N(am); return g.v(p[0], p[1] - (a === am && q === 1 ? -0.07 : 0), p[2], m[0], m[1], m[2], c, i + 1, 0.1 * q); }));
      for (let j = 0; j < 3; j++) for (let q = 0; q < 2; q++) { const A = rows[j][q], B = rows[j][q + 1], D = rows[j + 1][q + 1], E = rows[j + 1][q]; s > 0 ? g.quad(A, B, D, E) : g.quad(A, E, D, B); }
      const p0 = P(a0, 1), pm = P(am, 1), p1 = P(a1, 1), m = [Math.cos(am) * s, 0, Math.sin(am) * s], f = [[p0, 0], [pm, 0.07], [p1, 0], [p1, -0.2], [pm, -0.22], [p0, -0.2]].map(([p, dy]) => g.v(p[0], p[1] + dy, p[2], m[0], m[1], m[2], c, i + 9, 0.25));
      for (let q = 1; q < 5; q++) s > 0 ? g.tri(f[0], f[q], f[q + 1]) : g.tri(f[0], f[q + 1], f[q]);
    }
    k.add(g.done(), { at: [0, 0, 0] }).ball({ r: 0.07, at: [0, h + rim, 0], sides: 6, rings: 4, color: cols[0] });
    return tilt ? M().add(k.done(), { rot: [0, 0, tilt] }).done() : k.done();
  });

  // ---- small goods --------------------------------------------------------------------------------------------------
  const bit = (k, r, x, y, z, color, o = {}) => k.ball({ r, at: [x, y, z], color, sides: o.sides || 7, rings: o.rings || 4, squash: o.squash });
  const crate = once(function crate(c = C.plank, dark = C.bark) {
    const k = M().box({ size: [0.52, 0.32, 0.38], at: [0, 0.16, 0], color: dark });
    for (const y of [0.05, 0.16, 0.27]) k.box({ size: [0.56, 0.075, 0.42], at: [0, y, 0], color: c });
    for (const x of [-0.27, 0.27]) for (const z of [-0.2, 0.2]) k.box({ size: [0.05, 0.34, 0.05], at: [x, 0.17, z], color: c });
    return k.done();
  });
  const soda = once(function soda(c = C.red, bottle = "#5a2a1a", cap = C.yellow) {
    const k = M().box({ size: [0.46, 0.24, 0.34], at: [0, 0.12, 0], color: c }).box({ size: [0.2, 0.06, 0.35], at: [0, 0.17, 0], color: C.cream });
    for (let i = 0; i < 12; i++) { const x = -0.165 + (i % 4) * 0.11, z = -0.1 + (i / 4 | 0) * 0.1; k.lathe({ points: [[0.036, 0.04], [0.036, 0.1], [0.014, 0.18]], at: [x, 0.2, z], sides: 5, color: bottle }).lathe({ points: [[0.02, 0], [0.02, 0.025], [0, 0.025]], at: [x, 0.38, z], sides: 5, color: cap }); }
    return k.done();
  });
  const sack = once(function sack(c = "#d9b27c", top = null, band = null) {
    const k = M().lathe({ points: [[0.2, 0], [0.29, 0.1], [0.3, 0.32], [0.25, 0.52], ...(top ? [[0.29, 0.6], [0.25, 0.6]] : [[0.08, 0.64], [0.13, 0.76], [0, 0.72]])], sides: 9, color: c });
    if (band) k.cyl({ r: 0.306, top: 0.29, h: 0.13, at: [0, 0.3, 0], sides: 9, open: true, color: band });
    if (top) k.lathe({ points: [[0.25, 0.56], [0.14, 0.7], [0, 0.78]], sides: 9, color: top });
    return k.done();
  });
  const lying = once(function lying(c = "#d9b27c", band = C.red) { return M().add(sack(c, null, band), { at: [-0.36, 0.24, 0], rot: [0, 0, -PI / 2], scale: [0.85, 1, 1.15] }).done(); });
  const heap = once(function heap(n, r, cols, seed = 1) {
    const k = M(), rnd = random(seed * 7 + n);
    for (let l = 0; l < n; l++) { const m = n - l; for (let i = 0; i < m; i++) for (let j = 0; j < m; j++) if (m < 3 || !i || !j || i === m - 1 || j === m - 1) bit(k, r, (i - (m - 1) / 2) * r * 1.92, r + l * r * 1.5, (j - (m - 1) / 2) * r * 1.92, cols[Math.floor(rnd() * cols.length)], { sides: 6, rings: 3 }); }
    return k.done();
  });
  const basin = once(function basin(c = C.white, rim = C.cobalt, cols = null, seed = 1, r = 0.085) {
    const k = M().lathe({ points: [[0.2, 0], [0.34, 0.17], [0.37, 0.18], [0.33, 0.165], [0.2, 0.04], [0, 0.04]], sides: 10, color: c }).ring({ r: 0.355, tube: 0.018, at: [0, 0.18, 0], rot: [PI / 2, 0, 0], sides: 10, around: 3, color: rim });
    if (cols) { const rnd = random(seed); for (let i = 0; i < 13; i++) { const q = i < 8 ? 0.22 : i < 12 ? 0.11 : 0, a = i < 8 ? i / 8 * TAU : i / 4 * TAU + 0.4; bit(k, r * (0.92 + rnd() * 0.16), Math.cos(a) * q, 0.18 + (i < 8 ? 0 : i < 12 ? r * 1.1 : r * 2.1), Math.sin(a) * q, cols[Math.floor(rnd() * cols.length)], { sides: 6, rings: 3 }); } }
    return k.done();
  });
  const cone = once(function cone(c, r = 0.26, h = 0.36) { return M().lathe({ points: [[r, 0], [r * 0.62, h * 0.5], [0, h]], sides: 10, color: c }).done(); });
  const bucket = once(function bucket(c = C.sky) { return M().lathe({ points: [[0, 0.01], [0.13, 0], [0.18, 0.3], [0.2, 0.31], [0.2, 0.33], [0.16, 0.32], [0.12, 0.06]], sides: 10, color: c }).ring({ r: 0.18, tube: 0.01, at: [0, 0.32, 0], rot: [0, 0, 0], arc: PI, sides: 8, around: 3, color: C.ink }).done(); });
  const stackBuckets = once(function stackBuckets(cols) { const k = M(); cols.forEach((c, i) => k.lathe({ points: [[0.14, 0], [0.2, 0.3], [0.225, 0.3], [0.225, 0.34], [0, 0.33]], at: [0, i * 0.11, 0], sides: 10, color: c })); return k.done(); });
  const jerry = once(function jerry(c = C.yellow) { return M().box({ size: [0.3, 0.36, 0.18], at: [0, 0.18, 0], bevel: 0.04, color: c }).box({ size: [0.14, 0.04, 0.06], at: [-0.05, 0.43, 0], color: c }).box({ size: [0.03, 0.08, 0.06], at: [-0.1, 0.39, 0], color: c, ink: false }).cyl({ r: 0.035, h: 0.07, at: [0.1, 0.4, 0], sides: 6, color: C.red }).box({ size: [0.2, 0.03, 0.19], at: [0, 0.18, 0], color: "#d99a1c" }).done(); });
  const drum = once(function drum(c = C.sky, lid = null) { const k = M().lathe({ points: [[0, 0], [0.29, 0], [0.29, 0.28], [0.31, 0.3], [0.29, 0.32], [0.29, 0.57], [0.31, 0.59], [0.29, 0.61], [0.29, 0.88], [0.27, 0.88], [0.27, 0.85], [0, 0.85]], sides: 14, sharp: true, color: c }); if (lid) k.cyl({ r: 0.2, h: 0.03, at: [0, 0.87, 0], sides: 10, color: lid }); return k.done(); });
  const tyre = once(function tyre(c = C.tyre) { return M().ring({ r: 0.25, tube: 0.1, at: [0, 0.1, 0], rot: [PI / 2, 0, 0], sides: 14, around: 6, color: c }).done(); });
  const stackTyres = once(function stackTyres(n, c = C.tyre) { const k = M(); for (let i = 0; i < n; i++) k.ring({ r: 0.25, tube: 0.1, at: [(i % 2) * 0.03, 0.1 + i * 0.185, 0], rot: [PI / 2, 0, 0], sides: 14, around: 6, color: i % 3 === 1 ? "#463a50" : c }); return k.done(); });
  const pot = once(function pot(r = 0.3, c = "#33262f", lid = null) { const k = M().lathe({ points: [[0, 0], [r * 0.55, 0.01], [r * 0.95, r * 0.35], [r, r * 0.7], [r * 0.82, r * 1.12], [r * 0.9, r * 1.2], [r * 0.8, r * 1.2], [r * 0.72, r * 1.05], [0, r * 1.05]], sides: 12, color: c }); if (lid) k.lathe({ points: [[r * 0.92, r * 1.2], [r * 0.5, r * 1.4], [0, r * 1.46]], sides: 12, color: lid }).cyl({ r: r * 0.12, h: r * 0.14, at: [0, r * 1.5, 0], sides: 6, color: C.ink }); else k.cyl({ r: r * 0.74, h: 0.01, at: [0, r * 1.1, 0], sides: 12, color: "#c5521f" }); return k.done(); });
  const jar = once(function jar(r = 0.24, h = 0.6, c = C.clay, band = C.cream) { return M().lathe({ points: [[r * 0.45, 0], [r, h * 0.42], [r * 0.9, h * 0.65], [r * 0.4, h * 0.85], [r * 0.52, h], [r * 0.36, h]], sides: 12, color: c }).lathe({ points: [[r * 1.005, h * 0.44], [r * 0.93, h * 0.62]], sides: 12, color: band }).done(); });
  const basket = once(function basket(c = "#d99b4e", c2 = C.brick, r = 0.28, h = 0.34) { const k = M(), n = 4; for (let i = 0; i < n; i++) { const a = i / n, b = (i + 1) / n, R = t => r * (0.68 + 0.32 * Math.sin(t * PI * 0.62)); k.lathe({ points: [[R(a), h * a], [R(b), h * b]], sides: 11, color: i % 2 ? c2 : c }); } k.cyl({ r: r * 0.9, h: 0.02, at: [0, h * 0.94, 0], sides: 11, color: "#7a4326" }); return k.done(); });
  const stool = once(function stool(c = C.wood, seat = null) { const k = M().cyl({ r: 0.19, h: 0.06, at: [0, 0.42, 0], sides: 10, color: seat || c }); for (let i = 0; i < 3; i++) { const a = TAU * i / 3; k.tube({ path: [[Math.cos(a) * 0.1, 0.4, Math.sin(a) * 0.1], [Math.cos(a) * 0.2, 0, Math.sin(a) * 0.2]], r: 0.028, sides: 5, color: c }); } return k.done(); });
  const chair = once(function chair(c = C.white) {
    const k = M().box({ size: [0.44, 0.04, 0.42], at: [0, 0.42, 0], color: c });
    for (const x of [-0.2, 0.2]) for (const z of [-0.19, 0.19]) k.box({ size: [0.05, 0.42, 0.05], at: [x, 0.21, z], color: c, ink: false });
    for (let i = -2; i <= 2; i++) k.box({ size: [0.055, 0.36, 0.03], at: [i * 0.088, 0.63, -0.21], rot: [-0.14, 0, 0], color: c });
    k.box({ size: [0.46, 0.09, 0.04], at: [0, 0.84, -0.24], color: c });
    for (const x of [-0.23, 0.23]) k.box({ size: [0.05, 0.03, 0.42], at: [x, 0.62, -0.02], color: c }).box({ size: [0.04, 0.2, 0.04], at: [x, 0.52, 0.17], color: c, ink: false });
    return k.done();
  });
  const bench = once(function bench(l = 1.6, c = C.plank, leg = C.bark) { const k = M().box({ size: [l, 0.06, 0.32], at: [0, 0.43, 0], color: c }); for (const x of [-l / 2 + 0.16, l / 2 - 0.16]) k.box({ size: [0.07, 0.41, 0.28], at: [x, 0.2, 0], color: leg }); k.box({ size: [l - 0.3, 0.05, 0.04], at: [0, 0.2, 0], color: leg }); return k.done(); });
  const table = once(function table(w = 1.4, d = 0.7, h = 0.78, top = C.plank, leg = C.bark, cloth = null) {
    const k = M().box({ size: [w, 0.06, d], at: [0, h - 0.03, 0], color: top });
    for (const x of [-w / 2 + 0.07, w / 2 - 0.07]) for (const z of [-d / 2 + 0.07, d / 2 - 0.07]) k.box({ size: [0.07, h - 0.06, 0.07], at: [x, h / 2 - 0.03, z], color: leg });
    if (cloth) { const t = Math.max(1, Math.round(w / 0.6)); k.box({ size: [w + 0.05, 0.03, d + 0.05], at: [0, h + 0.005, 0], color: C.cream }); k.add(sheet({ nu: t * 2, nv: 2, patch: SK.marketPaint()[cloth], tile: [t, 1], f: (u, v) => [(u - 0.5) * (w + 0.05), h + 0.01 - 0.6 * (1 - v), d / 2 + 0.03 + Math.sin(u * 20) * 0.02 * (1 - v)], sway: (u, v) => (1 - v) * 0.12, both: false })); }
    return k.done();
  });
  const radio = once(function radio(c = C.red, w = 0.42, h = 0.26, kind = 0) {
    const k = M().box({ size: [w, h, 0.13], at: [0, h / 2, 0], color: c });
    if (kind === 1) { for (const x of [-1, 1]) k.cyl({ r: h * 0.34, h: 0.03, at: [x * w * 0.3, h * 0.46, 0.07], rot: [PI / 2, 0, 0], sides: 10, color: C.ink }).cyl({ r: h * 0.15, h: 0.04, at: [x * w * 0.3, h * 0.46, 0.075], rot: [PI / 2, 0, 0], sides: 8, color: C.steel }); k.box({ size: [w * 0.2, h * 0.34, 0.02], at: [0, h * 0.55, 0.066], color: C.cream }); }
    else if (kind === 2) { k.box({ size: [w * 0.66, h * 0.72, 0.03], at: [-w * 0.1, h * 0.5, 0.065], color: "#5b7f86" }); for (const y of [0.3, 0.5, 0.7]) k.box({ size: [0.05, 0.03, 0.02], at: [w * 0.37, h * y, 0.07], color: C.cream }); }
    else { k.box({ size: [w * 0.5, h * 0.62, 0.02], at: [-w * 0.18, h * 0.44, 0.066], color: C.ink }).cyl({ r: h * 0.17, h: 0.03, at: [w * 0.3, h * 0.62, 0.07], rot: [PI / 2, 0, 0], sides: 8, color: C.cream }).cyl({ r: h * 0.09, h: 0.03, at: [w * 0.3, h * 0.25, 0.07], rot: [PI / 2, 0, 0], sides: 6, color: C.yellow }); }
    k.tube({ path: [[w * 0.4, h, -0.03], [w * 0.62, h * 2.3, -0.05]], r: 0.007, sides: 3, color: C.steel });
    return k.done();
  });
  const bolt = once(function boltOfCloth(name, l = 0.9, r = 0.1) { return sheet({ nu: 8, nv: 3, patch: SK.marketPaint()[name], tile: [2, 3], both: false, flip: true, f: (u, v) => [(0.5 - v) * l, r + Math.cos(u * TAU) * r, Math.sin(u * TAU) * r] }); });
  const folded = once(function folded(cols, w = 0.36, d = 0.3) { const k = M(); cols.forEach((c, i) => k.box({ size: [w - (i % 2) * 0.02, 0.055, d], at: [(i % 3 - 1) * 0.008, 0.028 + i * 0.056, 0], color: c })); return k.done(); });
  const broom = once(function broom(c = C.yellow) { return M().cyl({ r: 0.016, h: 1.2, at: [0, 0.85, 0], sides: 5, color: C.wood }).lathe({ points: [[0.12, 0], [0.09, 0.2], [0.03, 0.32]], sides: 7, color: c }).done(); });
  const can = once(function tinPlant(c = C.red, leaf = C.leaf, kind = 0, seed = 1) {
    const k = M().cyl({ r: 0.15, top: 0.17, h: 0.3, at: [0, 0.15, 0], sides: 10, color: c }).cyl({ r: 0.176, h: 0.05, at: [0, 0.24, 0], sides: 10, open: true, color: C.cream }), rnd = random(seed * 13);
    for (let i = 0; i < 9; i++) { const a = i * 2.4, t = kind ? 0.55 : 0.3 + (i % 3) * 0.16, h = kind ? 0.75 - (i % 3) * 0.1 : 0.55 - (i % 3) * 0.12; k.face({ both: true, color: i % 3 ? leaf : "#7fc24a", sway: 0.12, points: [[0, 0.28, 0], [Math.cos(a - 0.28) * t * 0.6, 0.3 + h * 0.7, Math.sin(a - 0.28) * t * 0.6], [Math.cos(a) * t, 0.3 + h * (0.85 + rnd() * 0.3), Math.sin(a) * t], [Math.cos(a + 0.28) * t * 0.6, 0.3 + h * 0.7, Math.sin(a + 0.28) * t * 0.6]] }); }
    if (!kind) for (let i = 0; i < 4; i++) bit(k, 0.055, Math.cos(i * 1.9) * 0.2, 0.72 + rnd() * 0.12, Math.sin(i * 1.9) * 0.2, [C.pink, C.yellow, C.red][seed % 3], { sides: 5, rings: 3 });
    return k.done();
  });
  const speaker = once(function speaker(w = 0.8, h = 1.5, c = C.ink) { const k = M().box({ size: [w, h, 0.6], at: [0, h / 2, 0], color: c }).box({ size: [w * 0.9, h * 0.94, 0.03], at: [0, h / 2, 0.31], color: "#4a3a5c" }); for (const [y, r] of [[h * 0.3, w * 0.36], [h * 0.68, w * 0.27], [h * 0.89, w * 0.1]]) k.lathe({ points: [[r * 1.12, 0], [r, 0.05], [r * 0.9, 0.03], [r * 0.35, -0.0], [0, 0.0]], rot: [PI / 2, 0, 0], at: [0, y, 0.33], sides: 14, color: y < h * 0.5 ? C.orange : C.cream }).ball({ r: r * 0.34, at: [0, y, 0.32], sides: 8, rings: 4, color: C.ink }); return k.done(); });
  const dish = once(function dish(r = 0.55, c = "#dfe8e4") { return M().tube({ path: [[0, 0, 0], [0, 0.45, 0], [0, 0.55, 0.12]], r: 0.03, sides: 5, color: C.iron }).lathe({ points: [[0, 0], [r * 0.5, 0.05], [r, 0.22]], sides: 14, rot: [1.0, 0, 0], at: [0, 0.6, 0.15], color: c }).lathe({ points: [[r, 0.215], [r * 0.5, 0.035], [0, -0.012]].reverse().map(p => [p[0], p[1] - 0.02]).reverse(), sides: 14, rot: [1.0, 0, 0], at: [0, 0.6, 0.15], color: "#a8b8b8" }).tube({ path: [[0, 0.35, 0.3], [0, 0.95, 0.75]], r: 0.014, sides: 3, color: C.ink }).ball({ r: 0.055, at: [0, 0.95, 0.75], sides: 6, rings: 4, color: C.red }).done(); });
  const solar = once(function solar(w = 1.1, d = 0.75) { const k = M().box({ size: [w, 0.05, d], color: C.steel }); for (let i = 0; i < 4; i++) for (let j = 0; j < 2; j++) k.box({ size: [w / 4 - 0.03, 0.02, d / 2 - 0.035], at: [-w / 2 + (i + 0.5) * w / 4, 0.026, (j - 0.5) * d / 2], color: "#24408f" }); return k.done(); });
  const tank = once(function tank(c = "#2a2f45", r = 0.6, h = 1.2) { const p = [[r, 0]]; for (let i = 0; i < 3; i++) p.push([r, h * (i + 0.7) / 3.3], [r * 0.94, h * (i + 0.85) / 3.3], [r, h * (i + 1) / 3.3]); p.push([r * 0.35, h * 1.1], [r * 0.35, h * 1.18], [0, h * 1.18]); return M().lathe({ points: p, sides: 14, color: c }).done(); });
  const lantern = once(function lantern(lit = 1) {
    const k = M().tube({ path: [[0, 0, 0], [0, -0.14, 0]], r: 0.01, sides: 4, color: C.ink }).ring({ r: 0.055, tube: 0.01, at: [0, -0.16, 0], sides: 8, around: 3, color: C.ink }).lathe({ points: [[0.19, -0.33], [0.12, -0.24], [0, -0.21]], sides: 8, color: "#c5521f" }).lathe({ points: [[0.17, -0.7], [0.2, -0.66], [0.17, -0.62], [0, -0.62]].slice(0, 3), sides: 8, color: "#c5521f" }).cyl({ r: 0.17, h: 0.03, at: [0, -0.71, 0], sides: 8, color: C.ink });
    k.lathe({ points: [[0.12, -0.63], [0.165, -0.48], [0.13, -0.33]], sides: 8, color: "#ffd35c", glow: lit });
    for (let i = 0; i < 4; i++) { const a = TAU * i / 4 + 0.39; k.tube({ path: [[Math.cos(a) * 0.15, -0.64, Math.sin(a) * 0.15], [Math.cos(a) * 0.18, -0.48, Math.sin(a) * 0.18], [Math.cos(a) * 0.15, -0.32, Math.sin(a) * 0.15]], r: 0.012, sides: 3, color: C.ink }); }
    return k.done();
  });

  // ---- vehicles -----------------------------------------------------------------------------------------------------
  const wheel = (k, r, x, y, z, rim, spokes = 6, w = 0.022) => { k.ring({ r, tube: w, at: [x, y, z], sides: 16, around: 4, color: C.tyre }).cyl({ r: r * 0.12, h: 0.09, at: [x, y, z], rot: [PI / 2, 0, 0], sides: 6, color: rim }); for (let i = 0; i < spokes; i++) { const a = TAU * i / spokes; k.tube({ path: [[x, y, z], [x + Math.cos(a) * r, y + Math.sin(a) * r, z]], r: 0.007, sides: 3, color: rim, ink: i === 0 }); } return k; };
  // Travels along +x, leans on its stand.
  const bicycle = once(function bicycle(c = C.red, load = 0) {
    const k = M(), t = (path, r = 0.018) => k.tube({ path, r, sides: 5, color: c, ink: false });
    wheel(k, 0.33, -0.52, 0.35, 0, C.steel); wheel(k, 0.33, 0.55, 0.35, 0, C.steel);
    k.tube({ path: [[-0.52, 0.35, 0], [-0.18, 0.85, 0], [0.38, 0.82, 0], [0.55, 0.35, 0]], r: 0.02, sides: 5, color: c }); t([[-0.52, 0.35, 0], [0, 0.33, 0], [0.38, 0.8, 0]]); t([[0, 0.33, 0], [-0.2, 0.95, 0]]); t([[0.38, 0.8, 0], [0.33, 1.05, 0]]);
    k.box({ size: [0.24, 0.06, 0.15], at: [-0.2, 0.98, 0], color: C.ink }).tube({ path: [[0.2, 1.04, -0.26], [0.33, 1.08, -0.1], [0.33, 1.08, 0.1], [0.2, 1.04, 0.26]], r: 0.016, sides: 4, color: C.steel });
    k.box({ size: [0.5, 0.03, 0.2], at: [-0.58, 0.78, 0], color: C.steel }).ring({ r: 0.09, tube: 0.012, at: [0, 0.33, 0.03], sides: 8, around: 3, color: C.steel });
    if (load === 1) for (let i = 0; i < 3; i++) k.add(crate([C.plank, C.yellow, C.teal][i]), { at: [-0.6, 0.8 + i * 0.33, 0], scale: 1 });
    if (load === 2) { for (const s of [-1, 1]) k.add(sack("#4a3f52", null, C.red), { at: [-0.62, 0.15, s * 0.3], scale: 1.05 }); k.add(sack("#4a3f52", null, C.yellow), { at: [-0.6, 0.8, 0], scale: 1.1 }); }
    if (load === 3) for (let i = 0; i < 5; i++) for (let j = 0; j < 2; j++) k.add(jerry(i % 2 ? C.yellow : "#ffd95a"), { at: [-0.62 + (i % 2) * 0.02, 0.62 + (i % 3) * 0.4, (j - 0.5) * 0.44], scale: 0.95 });
    if (load === 4) for (let i = 0; i < 9; i++) { const a = i * 2.4, q = 0.2 + (i % 3) * 0.09; k.tube({ path: [[-0.6, 0.95 + (i % 3) * 0.2, 0], [-0.6 + Math.cos(a) * q, 1.0 + (i % 3) * 0.24, Math.sin(a) * q], [-0.6 + Math.cos(a) * q * 1.3, 0.86 + (i % 3) * 0.24, Math.sin(a) * q * 1.3]], r: [0.05, 0.055, 0.02], sides: 5, color: i % 2 ? C.leaf : C.lime }); }
    return k.done();
  });
  const handcart = once(function handcart(c = C.teal, load = 1) {
    const k = M().box({ size: [1.9, 0.08, 1.05], at: [0, 0.68, 0], color: C.plank });
    for (const z of [-0.5, 0.5]) { k.box({ size: [1.9, 0.26, 0.05], at: [0, 0.83, z], color: c }); wheel(k, 0.36, 0.1, 0.38, z * 1.25, C.red, 6, 0.045); k.tube({ path: [[-0.9, 0.66, z * 0.8], [-1.9, 0.86, z * 0.8]], r: 0.035, sides: 5, color: C.wood }); }
    k.box({ size: [0.06, 0.05, 0.9], at: [-1.86, 0.86, 0], color: C.wood }).box({ size: [0.05, 0.26, 1.05], at: [0.95, 0.83, 0], color: c }).box({ size: [0.07, 0.6, 0.07], at: [-0.8, 0.34, 0], color: C.wood });
    if (load === 1) { for (const [x, z] of [[-0.55, -0.22], [-0.55, 0.25], [0.05, -0.2], [0.05, 0.26], [0.62, 0]]) k.add(sack("#e2c08a", null, x > 0.3 ? C.cobalt : C.red), { at: [x, 0.72, z], scale: 0.95 }); k.add(lying("#e2c08a"), { at: [-0.2, 1.35, 0], scale: 1 }); }
    if (load === 2) { for (let i = 0; i < 5; i++) k.box({ size: [2.7, 0.05, 0.2], at: [0.1, 0.76 + (i % 3) * 0.06, -0.38 + i * 0.19], color: i % 2 ? "#e0a566" : C.plank }); }
    if (load === 3) for (let i = 0; i < 6; i++) k.add(jerry(i % 3 ? C.yellow : C.sky), { at: [-0.7 + (i % 3) * 0.5, 0.72, i < 3 ? -0.2 : 0.24], scale: 1.15 });
    return k.done();
  });
  const minibus = once(function minibus(body = C.white, stripe = C.red, slogan = "bus1") {
    const k = M(), L = 4.7, side = [[-L / 2, 0.42], [L / 2 - 0.06, 0.42], [L / 2, 0.95], [L / 2 - 0.42, 1.2], [L / 2 - 1.05, 2.05], [L / 2 - 1.2, 2.14], [-L / 2 + 0.12, 2.14], [-L / 2, 1.95]];
    k.plate({ outline: side, depth: 1.8, color: body }).box({ size: [L + 0.02, 0.2, 1.83], at: [0, 1.02, 0], color: stripe }).box({ size: [L + 0.1, 0.16, 1.86], at: [0, 0.46, 0], color: C.ink });
    for (const z of [-0.905, 0.905]) {
      for (let i = 0; i < 3; i++) k.box({ size: [0.88, 0.56, 0.03], at: [-1.75 + i * 1.02, 1.58, z], color: i % 2 ? "#5b8fa6" : "#476f8c" });
      k.plate({ outline: [[0.78, 1.3], [1.7, 1.3], [1.22, 1.88], [0.78, 1.88]], depth: 0.03, at: [0.1, 0, z], color: "#5b8fa6" }).box({ size: [0.03, 1.5, 0.02], at: [0.73, 1.2, z], color: C.ink }).box({ size: [0.16, 0.04, 0.04], at: [0.9, 1.18, z], color: C.steel });
      k.picture({ patch: SK.marketPaint()[slogan], w: 2.7, at: [-0.95, 0.75, z + Math.sign(z) * 0.03], rot: [0, z < 0 ? PI : 0, 0] });
      for (const x of [-1.45, 1.4]) k.cyl({ r: 0.37, h: 0.24, at: [x, 0.37, z * 0.9], rot: [PI / 2, 0, 0], sides: 14, color: C.tyre }).cyl({ r: 0.2, h: 0.26, at: [x, 0.37, z * 0.9], rot: [PI / 2, 0, 0], sides: 10, color: C.steel });
      k.cyl({ r: 0.13, h: 0.06, at: [L / 2 - 0.02, 0.8, z * 0.74], rot: [0, 0, PI / 2], sides: 10, color: "#ffe9a8", glow: 2 }).box({ size: [0.04, 0.24, 0.16], at: [-L / 2, 0.85, z * 0.86], color: C.red }).box({ size: [0.1, 0.2, 0.05], at: [1.55, 1.45, z * 1.14], color: C.ink });
    }
    k.face({ points: [[L / 2 - 0.41, 1.23, 0.78], [L / 2 - 0.41, 1.23, -0.78], [L / 2 - 1.0, 2.0, -0.72], [L / 2 - 1.0, 2.0, 0.72]].map(p => [p[0] + 0.02, p[1] + 0.01, p[2]]), color: "#6aa3b8" }).box({ size: [0.05, 0.2, 0.9], at: [L / 2 - 0.02, 0.8, 0], color: C.ink });
    k.box({ size: [0.02, 0.6, 1.3], at: [-L / 2 - 0.01, 1.62, 0], color: "#476f8c" });
    k.box({ size: [2.9, 0.05, 1.5], at: [-0.7, 2.24, 0], color: C.steel });
    for (const [g, x, z, s] of [[crate(), -1.7, -0.3, 1.1], [crate(C.teal), -1.1, 0.3, 1], [lying(), -0.3, -0.25, 1.1], [stackBuckets([C.pink, C.sky, C.yellow, C.lime]), 0.3, 0.35, 1], [basket(), 0.35, -0.35, 1.1], [stackTyres(2), -1.75, 0.4, 0.9]]) k.add(g, { at: [x, 2.26, z], scale: s });
    k.add(bicycle(C.cobalt), { at: [-0.5, 2.28, 0.1], rot: [-1.35, 0.2, 0], scale: 0.9 });
    return k.done();
  });

  // ---- growing things -----------------------------------------------------------------------------------------------
  // A cut-paper clump of leaves: a bumpy cushion with a darker belly.
  const clump = once(function clump(r, squash, c, under, seed = 1, sides = 13) {
    const rnd = random(seed * 71), ph = [rnd() * 6, rnd() * 6, rnd() * 6], shape = (q, k, top) => sheet({ nu: sides, nv: Math.ceil((squash > 0.55 && sides > 9 ? 7 : 4) * top), both: false, flip: true, ink: q, color: q === 1 ? c : under, sway: 0.18, f: (u, w0) => { const v = w0 * top, a = u * TAU, e = (v - 0.5) * PI * 0.998, w = Math.cos(e), soft = squash > 0.55 ? 0.62 : 1, R = r * k * (1 + soft * (0.13 * Math.sin(a * 3 + ph[0]) + 0.09 * Math.sin(a * 5 + ph[1]) + 0.07 * Math.sin(a * 2 + v * 7 + ph[2]))); return [Math.cos(a) * w * R, Math.sin(e) * R * squash, Math.sin(a) * w * R]; } });
    return M().add(shape(1, 1, 1)).add(shape(2, 0.97, 0.6), { at: [0, -r * squash * 0.33, 0] }).done();
  });
  const acacia = once(function acacia(h = 6, c = "#6fae45", under = "#3c7a3f", seed = 1) {
    const k = M(), rnd = random(seed * 5), n = 5;
    k.tube({ path: [[0, 0, 0], [0.12, h * 0.25, 0], [0, h * 0.5, 0.08]], r: [h * 0.045, h * 0.032, h * 0.028], sides: 7, color: "#7a4a35" });
    for (let i = 0; i < n; i++) { const a = TAU * i / n + rnd(), q = h * (0.32 + rnd() * 0.14), y = h * (0.82 + rnd() * 0.12); k.tube({ path: [[0, h * 0.47, 0.06], [Math.cos(a) * q * 0.5, h * 0.7, Math.sin(a) * q * 0.5], [Math.cos(a) * q, y, Math.sin(a) * q]], r: [h * 0.02, h * 0.014, h * 0.007], sides: 5, color: "#7a4a35" }).add(clump(h * 0.27, 0.27, c, under, seed + i, 11), { at: [Math.cos(a) * q, y + h * 0.04, Math.sin(a) * q], scale: 0.85 + rnd() * 0.35 }); }
    k.add(clump(h * 0.3, 0.26, c, under, seed + 9, 11), { at: [0, h * 0.98, 0] });
    return k.done();
  });
  const mango = once(function mango(h = 5, c = "#3f9148", under = "#23603f", fruit = null, seed = 1) {
    const k = M(), rnd = random(seed * 3 + 1);
    k.tube({ path: [[0, 0, 0], [0.07, h * 0.3, 0], [-0.03, h * 0.62, 0]], r: [h * 0.052, h * 0.04, h * 0.034], sides: 8, color: "#6d4636" });
    for (let i = 0; i < 6; i++) { const a = TAU * i / 5, q = i === 5 ? 0 : h * 0.24, y = h * (i === 5 ? 0.92 : 0.7 + rnd() * 0.1); k.add(clump(h * 0.23, 0.8, c, under, seed + i, 12), { at: [Math.cos(a) * q, y, Math.sin(a) * q] }); if (fruit && i < 5) for (let j = 0; j < 4; j++) { const b = a + (j - 1.5) * 0.4; bit(k, h * 0.022, Math.cos(b) * h * 0.44, y - h * 0.1 + rnd() * h * 0.2, Math.sin(b) * h * 0.44, fruit, { sides: 6 }); } }
    return k.done();
  });
  const frond = (k, x, y, z, a, len, droop, w, c, sway = 0.35) => { const n = 5, P = t => [x + Math.cos(a) * len * t, y + len * (0.55 * t - droop * t * t), z + Math.sin(a) * len * t], sx = -Math.sin(a), sz = Math.cos(a), g = raw(), col = hex(c), dk = hex(c).map(v => v * 0.8); for (const s of [1, -1]) for (const q of [-1, 1]) { let p = null; for (let i = 0; i <= n; i++) { const t = i / n, o = P(t), W = w * Math.sin(Math.min(1, t * 1.15 + 0.08) * PI) * q, m = g.v(o[0], o[1], o[2], 0, s, 0, q > 0 ? col : dk, q > 0 ? 1 : 2, sway * t), e = g.v(o[0] + sx * W, o[1] - Math.abs(W) * 0.5, o[2] + sz * W, 0, s, 0, q > 0 ? col : dk, q > 0 ? 1 : 2, sway * t); if (p) (q * s > 0) ? g.quad(p[0], p[1], e, m) : g.quad(p[0], m, e, p[1]); p = [m, e]; } } k.add(g.done()); };
  const palm = once(function palm(h = 7, seed = 1) { const k = M(), rnd = random(seed), lean = (rnd() - 0.5) * 1.6; k.tube({ path: [0, 0.3, 0.6, 1].map(t => [lean * t * t, h * t, 0]), r: [0.24, 0.17, 0.14, 0.13], sides: 7, color: "#9a6a48" }); for (let i = 0; i < 9; i++) frond(k, lean, h, 0, TAU * i / 9 + rnd() * 0.3, 2.3 + rnd() * 0.7, 0.75 + rnd() * 0.4, 0.42, i % 2 ? "#4f9d3a" : "#7ab542"); for (let i = 0; i < 4; i++) bit(k, 0.13, lean + Math.cos(i * 1.6) * 0.2, h - 0.15, Math.sin(i * 1.6) * 0.2, C.orange); return k.done(); });
  const banana = once(function banana(h = 2.6, seed = 1) { const k = M(), rnd = random(seed * 9); k.tube({ path: [[0, 0, 0], [0.05, h * 0.6, 0]], r: [0.16, 0.1], sides: 7, color: "#9bbf55" }); for (let i = 0; i < 7; i++) frond(k, 0.05, h * 0.55, 0, i * 0.9 + rnd() * 0.4, 1.1 + rnd() * 0.5, 0.35 + rnd() * 0.45, 0.26, i % 2 ? "#5fb548" : "#8ccf4d", 0.25); return k.done(); });
  const rock = once(function rock(c = "#c9a58c") { return M().ball({ r: 0.12, squash: 0.6, at: [0, 0.03, 0], sides: 5, rings: 3, color: c }).done(); });
  const tuft = once(function tuft(c = "#8fae3f") { const k = M(); for (let i = 0; i < 5; i++) { const a = i * 1.26 + 0.3, h = 0.26 + (i % 3) * 0.1, w = 0.055, x = Math.cos(a), z = Math.sin(a); k.face({ both: true, color: i % 2 ? c : "#c4cc5a", ink: i === 0, sway: 0.1, points: [[-z * w, 0, x * w], [z * w, 0, -x * w], [x * 0.12 + z * w * 0.7, h * 0.6, z * 0.12 - x * w * 0.7], [x * 0.24, h, z * 0.24], [x * 0.12 - z * w * 0.7, h * 0.6, z * 0.12 + x * w * 0.7]] }); } return k.done(); });

  // ---- market furniture ---------------------------------------------------------------------------------------------
  const pole = once(function pole(h = 5, c = C.bark, band = C.yellow) { return M().cyl({ r: 0.09, top: 0.065, h, at: [0, h / 2, 0], sides: 7, color: c }).cyl({ r: 0.093, h: 0.5, at: [0, 1.1, 0], sides: 7, open: true, color: band }).cyl({ r: 0.094, h: 0.16, at: [0, 1.1, 0], sides: 7, open: true, color: C.red }).ball({ r: 0.1, at: [0, h, 0], sides: 7, rings: 4, color: band }).cyl({ r: 0.22, top: 0.16, h: 0.18, at: [0, 0.09, 0], sides: 8, color: "#b7a58f" }).done(); });
  const utility = once(function utility(h = 8) { const k = M().cyl({ r: 0.13, top: 0.09, h, at: [0, h / 2, 0], sides: 7, color: "#7d5742" }); for (const y of [h - 0.35, h - 1.0]) { k.box({ size: [1.7, 0.1, 0.1], at: [0, y, 0], color: C.bark }); for (const x of [-0.75, -0.3, 0.3, 0.75]) k.cyl({ r: 0.05, top: 0.03, h: 0.14, at: [x, y + 0.12, 0], sides: 6, color: C.cream }); } k.cyl({ r: 0.26, h: 0.7, at: [0.32, h - 1.9, 0], sides: 10, color: C.iron }).tube({ path: [[0.3, h - 1.5, 0], [0.5, h - 1.2, 0.1], [0.3, h - 0.9, 0]], r: 0.015, sides: 3, color: C.ink }).box({ size: [0.3, 0.42, 0.16], at: [0, 1.7, 0.14], color: C.iron }); return k.done(); });
  const kiosk = once(function kiosk(c = C.yellow, c2 = C.red, sign = "k1") {
    const k = M().box({ size: [1.5, 2.1, 1.2], at: [0, 1.05, 0], color: c }).box({ size: [1.54, 0.5, 1.24], at: [0, 0.25, 0], color: c2 }).box({ size: [1.16, 0.78, 0.05], at: [0, 1.42, 0.59], color: "#3b2440" }).box({ size: [1.34, 0.06, 0.4], at: [0, 1.0, 0.76], color: C.plank });
    k.box({ size: [1.8, 0.08, 1.7], at: [0, 2.2, 0.12], rot: [0.12, 0, 0], color: c2 }).picture({ patch: SK.marketPaint()[sign], w: 1.5, at: [0, 2.56, 0.7] }).box({ size: [1.54, 0.67, 0.05], at: [0, 2.56, 0.66], color: C.ink });
    for (let i = 0; i < 5; i++) k.box({ size: [0.16, 0.24, 0.02], at: [-0.44 + i * 0.22, 1.62, 0.63], color: [C.pink, C.cream, C.teal, C.yellow, C.red][i] });
    for (let i = 0; i < 3; i++) k.box({ size: [0.09, 0.02, 0.17], at: [-0.4 + i * 0.32, 1.04, 0.8], color: C.ink });
    return k.done();
  });
  const barrow = once(function barrow(c = C.teal) { const k = M().box({ size: [0.7, 0.3, 0.55], at: [0, 0.5, 0], taper: -0.25, color: c }); wheel(k, 0.17, 0.5, 0.2, 0, C.red, 4, 0.04); for (const z of [-0.24, 0.24]) k.tube({ path: [[0.5, 0.2, z * 0.4], [-0.1, 0.42, z], [-0.95, 0.62, z]], r: 0.022, sides: 4, color: C.steel }).tube({ path: [[-0.3, 0.45, z], [-0.34, 0, z]], r: 0.02, sides: 4, color: C.steel }); return k.done(); });
  const pump = once(function pump() { const k = M().cyl({ r: 1.5, h: 0.18, at: [0, 0.09, 0], sides: 18, color: "#c9b79c" }).cyl({ r: 0.12, h: 1.2, at: [0, 0.7, 0], sides: 9, color: C.cobalt }).box({ size: [0.3, 0.42, 0.24], at: [0, 1.42, 0], color: C.cobalt }).tube({ path: [[0, 1.5, 0], [-0.6, 1.66, 0], [-1.3, 1.25, 0]], r: 0.04, sides: 6, color: C.steel }).tube({ path: [[0.1, 1.05, 0], [0.45, 1.05, 0], [0.5, 0.88, 0]], r: 0.05, sides: 6, color: C.cobalt }).cyl({ r: 1.52, h: 0.05, at: [0, 0.16, 0], sides: 18, open: true, color: C.teal }); k.add(jerry(), { at: [0.52, 0.18, 0], scale: 1.05 }); return k.done(); });
  const barberPole = once(function barberPole(h = 2.6) { const k = M().cyl({ r: 0.2, h: 0.14, at: [0, 0.07, 0], sides: 10, color: C.ink }).cyl({ r: 0.05, h: h - 0.9, at: [0, (h - 0.9) / 2, 0], sides: 6, color: C.steel }), n = 9, cols = [C.red, C.cream, C.cobalt, C.cream]; for (let s = 0; s < 4; s++) k.add(sheet({ nu: 1, nv: 14, both: false, flip: true, ink: s + 1, color: cols[s], f: (u, v) => { const a = (s + u) / 4 * TAU + v * 7; return [Math.cos(a) * 0.15, h - 1 + v * 0.9, Math.sin(a) * 0.15]; } })); k.cyl({ r: 0.19, h: 0.1, at: [0, h - 1.02, 0], sides: 10, color: C.yellow }).cyl({ r: 0.19, h: 0.1, at: [0, h - 0.08, 0], sides: 10, color: C.yellow }).ball({ r: 0.14, at: [0, h + 0.08, 0], sides: 9, rings: 5, color: "#fff0b8", glow: 2 }); return k.done(); });
  const stringOfClothes = once(function stringOfClothes(len, seed = 1) {
    const k = M(), rnd = random(seed * 17), cols = [C.red, C.cream, C.teal, C.yellow, C.pink, C.cobalt, C.lime, C.violet, C.orange], y = u => -0.22 * 4 * u * (1 - u);
    k.tube({ path: Array.from({ length: 7 }, (_, i) => [len * i / 6, y(i / 6), 0]), r: 0.01, sides: 3, color: C.ink });
    for (let x = 0.3; x < len - 0.5;) {
      const kind = Math.floor(rnd() * 3), c = cols[Math.floor(rnd() * cols.length)], at = [x + 0.3, y((x + 0.3) / len), 0];
      const o = kind === 0 ? [[-0.24, 0], [-0.38, -0.2], [-0.28, -0.28], [-0.2, -0.2], [-0.21, -0.62], [0.21, -0.62], [0.2, -0.2], [0.28, -0.28], [0.38, -0.2], [0.24, 0]] : kind === 1 ? [[-0.2, 0], [-0.24, -0.75], [-0.04, -0.75], [0, -0.3], [0.04, -0.75], [0.24, -0.75], [0.2, 0]] : [[-0.32, 0], [-0.32, -0.85], [0.32, -0.85], [0.32, 0]];
      const g = raw(), H = hex(c); for (const s of [1, -1]) { const mid = g.v(0, -0.12, s * 0.004, 0, 0, s, H, 1, 0.15), f = o.map(p => g.v(p[0], p[1], s * 0.004, 0, 0, s, H, 1, -p[1] * 0.6)); f.forEach((a, i) => { const b = f[(i + 1) % f.length]; s > 0 ? g.tri(mid, a, b) : g.tri(mid, b, a); }); }
      k.add(g.done(), { at }); x += 0.62 + rnd() * 0.3;
    }
    return k.done();
  });
  // A trader's stand: table, four poles, cover, goods by kind. About 2.2 across.
  const GOODS = ["fruit", "shoes", "pans", "spice", "beans", "plastic", "clothes", "baskets", "pots", "bread", "greens", "cloth"];
  const stand = once(function stand(kind, stripes, roof = 0, seed = 1) {
    const k = M(), rnd = random(seed * 31), w = 2.3, d = 1.1, h = 0.78, top = roof === 2 ? 0 : 2.35, post = ["#d98a4a", C.teal, C.cream, C.orange][seed % 4];
    const cloths = ["discs", "chevron", "fans", "suns", "lattice", "leaves", "blocks", "weave"];
    k.add(table(w, d, h, C.plank, C.wood, seed % 2 ? cloths[seed % 8] : null)); if (seed % 2 === 0) k.box({ size: [w - 0.1, 0.44, 0.04], at: [0, h - 0.29, d / 2 - 0.02], color: stripes[0] });
    if (top) for (const x of [-w / 2, w / 2]) { k.box({ size: [0.08, top + 0.35, 0.08], at: [x, (top + 0.35) / 2, -d / 2], color: post }); k.box({ size: [0.08, top - 0.1, 0.08], at: [x, (top - 0.1) / 2, d / 2 + 0.1], color: post }); }
    if (roof === 0) k.add(awning(w + 0.5, d + 0.9, 0.55, stripes), { at: [0, top + 0.42, -d / 2 - 0.15] });
    if (roof === 1) k.add(iron(w + 0.5, d + 0.8, "#b9c6cb", "#8298a6", 0.5, seed), { at: [0, top + 0.18, 0.1], rot: [0.2, 0, 0] }).add(stackTyres(1), { at: [-0.5, top + 0.24, 0], rot: [0.2, 0, 0], scale: 0.8 });
    if (roof === 2) k.add(umbrella(1.75, 2.5, stripes), { at: [0.1, 0, -d / 2 - 0.2] });
    const on = (g, x, z, s = 1, y = h, ry = 0, rx = 0) => k.add(g, { at: [x, y, z], rot: [rx, ry, 0], scale: s });
    if (kind === "fruit") { on(heap(4, 0.085, ["#f28c28", "#ffab3d"], seed), -0.75, 0, 1); on(heap(4, 0.08, ["#4f9d3a", "#a9cf46"], seed), 0, 0); on(heap(3, 0.12, ["#e8432e", "#ffc233"], seed), 0.75, 0); on(basin(C.white, C.red, ["#7b2f6b", "#5a2f86"], 3, 0.07), -0.5, 1.15, 1, 0); }
    if (kind === "greens") for (let i = 0; i < 14; i++) on(clump(0.19, 0.7, i % 3 ? "#4f9d3a" : "#8fc24a", "#2c6a3a", 1 + i % 3, 7), -0.95 + (i % 7) * 0.32, i < 7 ? -0.22 : 0.2, 1, h + 0.1);
    if (kind === "shoes") { k.box({ size: [w, 0.05, 0.4], at: [0, h + 0.36, -0.4], color: C.plank }); for (let i = 0; i < 16; i++) { const c = [C.red, C.ink, C.cream, C.cobalt, C.yellow, C.brick][Math.floor(rnd() * 6)], x = -1.02 + (i % 8) * 0.29, up = i > 7; k.box({ size: [0.1, 0.035, 0.28], at: [x, h + (up ? 0.4 : 0.02), up ? -0.38 : 0.2], color: C.cream }).box({ size: [0.095, 0.08, 0.16], at: [x, h + (up ? 0.455 : 0.075), up ? -0.44 : 0.14], taper: 0.2, color: c }).box({ size: [0.095, 0.05, 0.12], at: [x, h + (up ? 0.44 : 0.06), up ? -0.31 : 0.27], color: c, ink: false }); } }
    if (kind === "pans") { for (let i = 0; i < 6; i++) on(pot(0.16 + (i % 3) * 0.04, i % 2 ? "#c4d2d8" : "#9fb0ba", i % 2 ? "#e4ecee" : null), -0.9 + i * 0.36, (i % 2) * 0.3 - 0.15); for (let i = 0; i < 5; i++) k.lathe({ points: [[0, 0], [0.15, 0.01], [0.19, 0.05]], at: [-0.9 + i * 0.45, top - 0.3, d / 2 + 0.1], rot: [PI / 2, 0, 0], sides: 10, color: C.steel }).box({ size: [0.03, 0.26, 0.02], at: [-0.9 + i * 0.45, top - 0.02, d / 2 + 0.1], color: C.ink }); }
    if (kind === "spice") for (let i = 0; i < 8; i++) { const c = ["#e2572b", "#ffc233", "#8f2f1f", "#c98a3a", "#6b8f3a", "#d8281f", "#f0dcae", "#7b3f6b"][i], x = -0.87 + (i % 4) * 0.58, z = i < 4 ? -0.24 : 0.24; on(basin(C.white, [C.cobalt, C.red][i % 2]), x, z, 0.72); on(cone(c, 0.22, 0.3), x, z, 1, h + 0.1); }
    if (kind === "beans") { for (let i = 0; i < 4; i++) k.add(sack("#e2c08a", ["#8f2f1f", "#f0dcae", "#c98a3a", "#4a2a26"][i]), { at: [-0.85 + i * 0.57, 0, 0.86], scale: 0.95 }); for (let i = 0; i < 5; i++) on(cone(["#f0dcae", "#8f2f1f", "#ffd98a", "#6b4a3a", "#e9c46a"][i], 0.19, 0.24), -0.9 + i * 0.45, 0); }
    if (kind === "plastic") { for (let i = 0; i < 4; i++) on(stackBuckets([[C.pink, C.sky, C.yellow, C.lime, C.red], [C.cobalt, C.orange, C.cream, C.teal]][i % 2]), -0.85 + i * 0.57, -0.1); for (let i = 0; i < 3; i++) k.add(basin([C.pink, C.lime, C.sky][i], C.cream), { at: [-0.7 + i * 0.7, 0.25 + i * 0.02, 0.85], rot: [1.15, 0, 0] }); for (let i = 0; i < 3; i++) on(broom([C.lime, C.pink, C.yellow][i]), 1.05 + i * 0.1, 0.7, 1, 0, 0, -0.1); }
    if (kind === "clothes") { k.tube({ path: [[-w / 2, 2.0, d / 2 + 0.1], [w / 2, 2.0, d / 2 + 0.1]], r: 0.02, sides: 4, color: C.steel }); k.add(stringOfClothes(w, seed), { at: [-w / 2, 2.05, d / 2 + 0.12] }); for (let i = 0; i < 5; i++) on(folded([[C.red, C.cream, C.teal, C.pink], [C.cobalt, C.yellow, C.violet], [C.lime, C.orange, C.cream, C.ink, C.pink]][i % 3]), -0.9 + i * 0.45, 0); }
    if (kind === "baskets") { for (let i = 0; i < 7; i++) on(basket(["#d99b4e", "#efcf8f"][i % 2], [C.brick, C.violet, C.forest][i % 3], 0.17 + (i % 3) * 0.03, 0.24), -0.92 + i * 0.31, (i % 2) * 0.3 - 0.15); for (let i = 0; i < 3; i++) k.add(basket("#d99b4e", [C.pink, C.teal, C.brick][i], 0.3, 0.44), { at: [-0.75 + i * 0.75, 0, 0.92] }); }
    if (kind === "pots") { for (let i = 0; i < 6; i++) on(jar(0.13 + (i % 3) * 0.03, 0.34 + (i % 2) * 0.12, [C.clay, "#a84a2c", "#dd8650"][i % 3], [C.cream, C.ink][i % 2]), -0.9 + i * 0.36, (i % 2) * 0.24 - 0.1); for (let i = 0; i < 3; i++) k.add(jar(0.27, 0.62, [C.clay, "#8f3f2a", "#dd8650"][i], [C.cream, C.yellow, C.ink][i]), { at: [-0.75 + i * 0.75, 0, 0.92] }); }
    if (kind === "bread") { k.box({ size: [w - 0.2, 0.5, 0.06], at: [0, h + 0.25, -0.4], color: C.cream }); for (let i = 0; i < 15; i++) k.ball({ r: 0.12, squash: 0.62, at: [-0.88 + (i % 5) * 0.44, h + 0.06 + (i > 9 ? 0.15 : 0), i > 9 ? 0 : i < 5 ? -0.16 : 0.24], scale: [1.35, 1, 0.9], sides: 7, rings: 4, color: i % 2 ? "#d98b3e" : "#efb05e" }); }
    if (kind === "cloth") { for (let i = 0; i < 6; i++) on(folded([[C.red, C.yellow, C.teal, C.pink, C.cobalt], [C.violet, C.orange, C.cream, C.lime]][i % 2], 0.32, 0.36), -0.92 + i * 0.37, 0.1); for (let i = 0; i < 3; i++) k.add(drape(cloths[(seed + i) % 8], 0.7, 1.3, 2, 0.15), { at: [-0.75 + i * 0.75, 2.2, -d / 2 + 0.02] }); }
    return k.done();
  });

  // Somebody selling off a cloth on the ground, under whatever shade they brought.
  const mat = once(function mat(kind, cloth, shade, seed = 1) {
    const k = M(), S2 = 0.62, white = [C.cobalt, C.red, C.forest];
    k.add(sheet({ nu: 6, nv: 4, both: false, patch: SK.marketPaint()[cloth], tile: [3, 2], f: (u, v) => [(u - 0.5) * 2, 0.035 + Math.sin(u * 9 + v * 5) * 0.012, (0.5 - v) * 1.35] }));
    for (let i = 0; i < 6; i++) { const x = -S2 + (i % 3) * S2, z = i < 3 ? -0.32 : 0.32; if (kind === 0) k.add(basin(C.white, white[i % 3], [["#e8432e", "#f0573a"], ["#ffc233", "#ffab3d"], ["#4f9d3a", "#a9cf46"]][(i + seed) % 3], i % 3, 0.085), { at: [x, 0.04, z], scale: 0.8 }); else if (kind === 1) k.add(heap(2, 0.115, [["#e8432e", "#f0573a"], ["#7b2f6b", "#92407e"], ["#f28c28", "#ffab3d"], ["#a9cf46", "#8fbf3a"]][(i + seed) % 4], i % 4), { at: [x, 0.05, z] }); else if (kind === 2) k.add(cone(["#c98a3a", "#e2572b", "#f0dcae", "#ffc233", "#8f2f1f", "#6b8f3a"][i], 0.24, 0.26), { at: [x, 0.05, z] }); else k.add(jar(0.17, 0.4 + (i % 2) * 0.12, [C.clay, "#a84a2c", "#dd8650"][i % 3], [C.cream, C.ink, C.yellow][(i + seed) % 3]), { at: [x, 0.04, z] }); }
    k.add(stool(C.wood, C.teal), { at: [0.3, 0, -1.05] }).add(crate(C.yellow), { at: [-0.7, 0, -1.1] }).add(sack("#e2c08a", null, C.red), { at: [-1.2, 0, -0.9], scale: 0.9 });
    if (shade) k.add(umbrella(1.5, 2.3, shade), { at: [0.75, 0, -0.95] });
    return k.done();
  });

  // ---- buildings ----------------------------------------------------------------------------------------------------
  // Faces +z with its front at z = 0. Options pick what hangs on it.
  const house = o => {
    const k = M(), { w, h, d = 5, a, b, c, seed = 1 } = o, rnd = random(seed * 101), P = SK.marketPaint(), two = h > 5, f1 = 0;
    k.box({ size: [w, h, d], at: [0, h / 2, -d / 2], color: a }).box({ size: [w + 0.05, 1.0, d + 0.05], at: [0, 0.5, -d / 2], color: b });
    if (o.roof === "step") { const q = w / 2 + 0.08; k.plate({ outline: [[-q, 0], [q, 0], [q, 0.45], [q * 0.72, 0.45], [q * 0.72, 0.85], [q * 0.4, 0.85], [q * 0.4, 1.3], [-q * 0.4, 1.3], [-q * 0.4, 0.85], [-q * 0.72, 0.85], [-q * 0.72, 0.45], [-q, 0.45]], depth: 0.25, at: [0, h, -0.1], color: a }).cyl({ r: 0.3, h: 0.3, at: [0, h + 0.72, -0.08], rot: [PI / 2, 0, 0], sides: 12, color: c }); }
    else if (o.roof === "tin") k.add(iron(w + 0.7, d + 1.2, o.tin || "#b9c6cb", o.tin2 || "#8298a6", 0.35, seed), { at: [0, h + 0.28, -d / 2 + 0.3], rot: [0.1, 0, 0] });
    else k.box({ size: [w + 0.25, 0.28, d + 0.25], at: [0, h + 0.05, -d / 2], color: c }).box({ size: [w - 0.1, 0.3, d - 0.1], at: [0, h + 0.3, -d / 2], color: a });
    if (two) k.box({ size: [w + 0.12, 0.16, 0.2], at: [0, 3.15, 0], color: c });
    const top = h + 0.42;
    if (o.roof !== "tin" && o.roof !== "step") {
      if (o.tank) { for (const x of [-0.45, 0.45]) for (const z of [-0.45, 0.45]) k.box({ size: [0.09, 1, 0.09], at: [w * 0.2 + x, top + 0.5, -1.6 + z], color: C.rust }); k.add(tank(rnd() < 0.5 ? "#2a2f45" : "#2f6fae"), { at: [w * 0.2, top + 1, -1.6] }); }
      if (o.dish) k.add(dish(0.6), { at: [-w * 0.28, top, -0.7], rot: [0, 0.4, 0] });
      if (o.solar) for (let i = 0; i < 2; i++) k.add(solar(1.4, 0.95), { at: [-w * 0.2 + i * 1.6, top + 0.5, -1.7], rot: [0.5, 0, 0] });
      if (o.wash) { for (const x of [-w * 0.42, w * 0.42]) k.cyl({ r: 0.04, h: 1.7, at: [x, top + 0.85, -0.5], sides: 5, color: C.bark }); k.add(stringOfClothes(w * 0.84, seed), { at: [-w * 0.42, top + 1.62, -0.5] }); }
    }
    const win = (x, y, open) => { k.box({ size: [1.0, 1.05, 0.08], at: [x, y, 0.02], color: c }).box({ size: [0.8, 0.85, 0.06], at: [x, y, 0.045], color: rnd() < 0.55 ? "#ffcf6b" : "#4a3560", glow: rnd() < 0.6 ? 2 : 0 }); for (let i = -1; i <= 1; i += 2) k.box({ size: [0.035, 0.85, 0.03], at: [x + i * 0.14, y, 0.09], color: C.ink }); k.box({ size: [0.8, 0.035, 0.03], at: [x, y, 0.1], color: C.ink, ink: false }).box({ size: [1.15, 0.09, 0.22], at: [x, y - 0.57, 0.08], color: c }); if (open) for (const s of [-1, 1]) k.box({ size: [0.46, 0.95, 0.05], at: [x + s * 0.74, y, 0.1], rot: [0, s * 0.35, 0], color: o.door || C.teal }); };
    const door = x => { k.box({ size: [1.25, 2.35, 0.1], at: [x, 1.17, 0.02], color: c }).box({ size: [1.0, 2.15, 0.08], at: [x, 1.08, 0.055], color: o.door || C.teal }); for (const y of [0.62, 1.55]) for (const s of [-1, 1]) k.box({ size: [0.36, 0.68, 0.04], at: [x + s * 0.23, y, 0.095], color: b }); k.ball({ r: 0.045, at: [x + 0.4, 1.05, 0.13], sides: 6, rings: 4, color: C.yellow }).box({ size: [1.5, 0.14, 0.5], at: [x, 0.07, 0.25], color: "#c9b79c" }); };
    const shutter = (x, ww) => { k.box({ size: [ww + 0.2, 2.35, 0.08], at: [x, 1.17, 0.02], color: c }); const n = 7; for (let i = 0; i < n; i++) k.box({ size: [ww, 2.1 / n - 0.02, 0.08], at: [x, 0.12 + (i + 0.5) * 2.1 / n, 0.06], color: i % 2 ? o.door || C.teal : b, ink: i % 2 === 0 }); };
    const n = Math.max(2, Math.round(w / 2.1)), at = i => -w / 2 + (i + 0.5) * w / n, dAt = o.shop ? 0 : Math.floor(rnd() * n);
    for (let i = 0; i < n; i++) { if (o.mural) continue; if (i === dAt && !o.shop) door(at(i)); else if (o.shop && i === Math.min(1, n - 1)) shutter(at(i), w / n - 0.35); else if (o.shop && i === 0) door(at(i)); else win(at(i), 1.75, !o.shop); }
    if (two) for (let i = 0; i < n; i++) { if (o.balcony && i === n - 1) { const x = at(i); k.box({ size: [2, 0.12, 0.95], at: [x, 3.3, 0.5], color: c }); for (let q = 0; q < 7; q++) k.box({ size: [0.05, 0.75, 0.05], at: [x - 0.9 + q * 0.3, 3.75, 0.92], color: C.ink }); k.box({ size: [2, 0.07, 0.09], at: [x, 4.14, 0.92], color: o.door || C.teal }).box({ size: [0.95, 1.9, 0.06], at: [x, 4.3, 0.03], color: "#4a3560" }).add(can(C.red, C.leaf, 0, seed), { at: [x - 0.7, 3.36, 0.62] }).add(drape(["discs", "fans", "suns", "lattice", "blocks", "chevron"][seed % 6], 0.9, 0.85, 1, 0.2), { at: [x + 0.4, 4.16, 0.98] }); } else win(at(i), 4.45, seed % 2 === i % 2); }
    if (o.sign) { const sy = two ? 2.98 : Math.min(h - 0.5, 2.98), sw = Math.min(w - 0.5, 3.3), p = P[o.sign], sh = sw / p.aspect; k.box({ size: [sw + 0.1, sh + 0.1, 0.1], at: [0, sy, 0.13], color: C.ink }).picture({ patch: p, w: sw, at: [0, sy, 0.19] }); }
    if (o.awning) k.add(awning(w - 0.6, 1.5, 0.55, o.awning), { at: [0, two ? 2.62 : Math.min(h - 0.9, 2.62), 0.05] });
    if (o.mural) { const p = P[o.mural], mw = w - 0.5; k.picture({ patch: p, w: mw, at: [0, mw / p.aspect / 2 + 0.5, 0.06] }); }
    if (o.poster) { const p = P["poster" + (1 + seed % 3)]; k.picture({ patch: p, w: 0.8, at: [w / 2 - 0.62, 1.55, 0.12], rot: [0, 0, (rnd() - 0.5) * 0.14] }); if (seed % 2) k.picture({ patch: P["poster" + (1 + (seed + 1) % 3)], w: 0.8, at: [w / 2 - 1.42, 1.5, 0.115], rot: [0, 0, (rnd() - 0.5) * 0.14] }); }
    if (o.ac) k.box({ size: [0.75, 0.5, 0.34], at: [w / 2 - 0.7, h - 0.7, 0.18], color: C.steel }).cyl({ r: 0.18, h: 0.03, at: [w / 2 - 0.8, h - 0.7, 0.36], rot: [PI / 2, 0, 0], sides: 10, color: C.ink });
    k.tube({ path: [[-w / 2 + 0.12, h, 0.07], [-w / 2 + 0.12, 0.2, 0.07], [-w / 2 + 0.12, 0.08, 0.2]], r: 0.045, sides: 5, color: C.iron });
    return k.done();
  };

  // ---- the great baobab ---------------------------------------------------------------------------------------------
  const baobab = () => {
    const wood = M(), leaf = M(), rnd = random(77), R = 2.55, H = 7.2, lobes = 11;
    const cols = ["#b98a7c", "#ad7c72", "#c4968a"];
    // The trunk swells and pinches like something breathing; each fold of bark is its own inked shape.
    const f = (u, v) => {
      const a = u * TAU, y = v * H, foot = Math.pow(1 - v, 5), L = u * lobes, l = Math.abs(Math.sin(L * PI)), wob = 0.10 * Math.sin(a * 2 + 1) + 0.06 * Math.sin(a * 3 + y * 0.5);
      const r = R * (0.92 + 0.10 * Math.sin(v * PI * 1.15 + 0.5) - 0.18 * v * v + wob) * (0.90 + 0.15 * l) + foot * (0.55 + 1.35 * Math.pow(l, 1.5) * (0.6 + 0.4 * Math.sin(a * 4 + 2)));
      return [Math.cos(a) * r, y, Math.sin(a) * r];
    };
    wood.add(sheet({ nu: lobes * 6, nv: 12, both: false, flip: true, f, ink: i => 1 + Math.floor(i / 6), color: u => cols[Math.floor(u * lobes) % 3] }));
    // Roots run out over the plaza.
    for (let i = 0; i < 9; i++) { const a = TAU * i / 9 + 0.2 + rnd() * 0.3; if (Math.abs(Math.cos(a) * 3 - 1.9) + Math.abs(Math.sin(a) * 3 - 3) < 1.6) continue; const q = 3.9 + rnd() * 1.1, b = a + (rnd() - 0.5) * 0.6; wood.tube({ path: [[Math.cos(a) * 2.2, 0.75, Math.sin(a) * 2.2], [Math.cos(a) * 3.1, 0.22, Math.sin(a) * 3.1], [Math.cos(b) * q, 0.05, Math.sin(b) * q], [Math.cos(b) * (q + 0.7), -0.12, Math.sin(b) * (q + 0.7)]], r: [0.5, 0.3, 0.17, 0.05], sides: 7, color: cols[i % 3] }); }
    const tips = [];
    const limb = (x, y, z, a, up, len, r, depth) => {
      const mx = x + Math.cos(a) * len * 0.5, mz = z + Math.sin(a) * len * 0.5, my = y + up * len * 0.35, ex = x + Math.cos(a) * len, ez = z + Math.sin(a) * len, ey = y + up * len;
      wood.tube({ path: [[x - Math.cos(a) * r, y - r * 0.5, z - Math.sin(a) * r], [mx, my, mz], [ex, ey, ez]], r: [r, r * 0.72, r * 0.5], sides: 8, color: cols[depth % 3], ink: depth === 0 });
      if (depth === 2) { tips.push([ex, ey, ez, 1.35 + rnd() * 0.5]); return; }
      const n = depth ? 2 : 3;
      for (let i = 0; i < n; i++) limb(ex, ey, ez, a + (i - (n - 1) / 2) * (0.95 - depth * 0.15) + (rnd() - 0.5) * 0.35, 0.42 + rnd() * 0.55, len * (0.55 + rnd() * 0.18), r * 0.48, depth + 1);
    };
    for (let i = 0; i < 7; i++) { const a = TAU * i / 7 + rnd() * 0.3; limb(Math.cos(a) * 1.2, H - 0.5, Math.sin(a) * 1.2, a, 0.38 + rnd() * 0.3, 3.7 + rnd() * 0.9, 0.78, 0); }
    limb(0, H - 0.3, 0, 0.7, 1.6, 2.4, 0.8, 0);
    tips.forEach(([x, y, z, s], i) => leaf.add(clump(1, 0.42, i % 3 ? "#5da447" : "#8abf4c", "#2f6d43", 1 + i % 5, 11), { at: [x, y + 0.1, z], rot: [0, i, 0], scale: s }));
    // Fruit on long stalks, the way baobabs hang them.
    for (let i = 0; i < tips.length; i += 2) { const [x, y, z] = tips[i], l = 0.8 + rnd() * 0.9; leaf.tube({ path: [[x, y, z], [x + 0.05, y - l, z]], r: 0.014, sides: 3, color: C.bark }).ball({ r: 0.15, squash: 1.7, at: [x + 0.05, y - l - 0.2, z], sides: 7, rings: 5, color: "#c9a05a" }); }
    // A cloth tied round it, renewed every year by whoever had the best one.
    const P = SK.marketPaint(), band = (name, y0, y1, n, o) => sheet({ nu: n * 4, nv: 2, both: false, flip: true, patch: P[name], tile: [n, 1], ink: o, f: (u, v) => { const p = f(u, lerp(y0, y1, v) / H), l = Math.hypot(p[0], p[2]); return [p[0] / l * (l + 0.07), p[1] + Math.sin(u * TAU * 3) * 0.05, p[2] / l * (l + 0.07)]; } });
    wood.add(band("suns", 2.15, 3.25, 15, 40)).add(band("chevron", 3.25, 3.75, 24, 41)).add(band("lattice", 1.75, 2.15, 30, 42));
    return { wood: wood.done(), leaf: leaf.done(), tips };
  };

  SK.marketProps = {
    C, raw, sheet, merge, place, circle, bounds, bit, GOODS, wheel, frond,
    iron, awning, drape, flagLine, umbrella, crate, soda, sack, lying, heap, basin, cone, bucket, stackBuckets, jerry, drum, tyre, stackTyres, pot, jar, basket, stool, chair, bench, table, radio, bolt, folded, broom, can,
    speaker, dish, solar, tank, lantern, bicycle, handcart, minibus, clump, acacia, mango, palm, banana, tuft, rock, pole, utility, kiosk, barrow, pump, barberPole, stringOfClothes, stand, mat, house, baobab
  };
})();
