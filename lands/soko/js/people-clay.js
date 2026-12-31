// Modelling clay for the people of the market. `clay()` gathers parts into one drawable like `kit.mesh()`, but each part
// may name its own ink number (`id`), so skin runs from sleeve to fingertip without a line, and surfaces can be shaped by
// any function. Here too: the sculpted head every person shares, hands, brush strokes for painting, and printed cloth.
(() => {
  "use strict";
  const SK = window.SK;
  const { hex, mat4, clamp, lerp, smooth } = SK.math, K = SK.kit, F = K.FLOATS;
  const INK = "#1d1220", SKIN = 7, HEADSKIN = 9, HAIR = 13;
  const P = [0, 0, 0], Q = [0, 0, 0], N = [0, 0, 0];

  // ---- Colour ----
  const toHex = c => "#" + c.map(v => Math.round(clamp(v) * 255).toString(16).padStart(2, "0")).join("");
  const mix = (a, b, k) => { a = hex(a); b = hex(b); return toHex([lerp(a[0], b[0], k), lerp(a[1], b[1], k), lerp(a[2], b[2], k)]); };
  const shade = (c, k) => k < 0 ? mix(c, "#1c0a1a", -k) : mix(c, "#ffe9c8", k);

  // ---- Curves ----
  // A smooth curve through [[x, y], ...] with no overshoot.
  const curve = pts => {
    const n = pts.length, d = [], m = [];
    for (let i = 0; i < n - 1; i++) d.push((pts[i + 1][1] - pts[i][1]) / (pts[i + 1][0] - pts[i][0]));
    m.push(d[0]);
    for (let i = 1; i < n - 1; i++) m.push(d[i - 1] * d[i] <= 0 ? 0 : 2 / (1 / d[i - 1] + 1 / d[i]));
    m.push(d[n - 2]);
    return x => {
      if (x <= pts[0][0]) return pts[0][1];
      if (x >= pts[n - 1][0]) return pts[n - 1][1];
      let i = 0;
      while (x > pts[i + 1][0]) i++;
      const h = pts[i + 1][0] - pts[i][0], t = (x - pts[i][0]) / h, u = t * t, v = u * t;
      return (2 * v - 3 * u + 1) * pts[i][1] + (v - 2 * u + t) * h * m[i] + (3 * u - 2 * v) * pts[i + 1][1] + (v - u) * h * m[i + 1];
    };
  };
  const steps = (a, b, n) => Array.from({ length: n + 1 }, (_, i) => a + (b - a) * i / n);
  const pow = (v, e) => v < 0 ? -Math.pow(-v, e) : Math.pow(v, e);

  // ---- Clay ----
  let nextInk = 20;
  const clay = () => {
    const data = [], index = [];
    const count = () => data.length / F;
    const inkOf = o => o.id || (nextInk = 20 + (nextInk + 17) % 230);
    const put = (x, y, z, nx, ny, nz, c, ink, u, v, glow, sway) => data.push(x, y, z, nx, ny, nz, c[0], c[1], c[2], glow || 0, ink, sway || 0, u, v);
    const take = (g, ink) => {
      const off = count();
      for (let i = 0; i < g.data.length; i += F) { for (let k = 0; k < F; k++) data.push(g.data[i + k]); if (ink) data[data.length - F + 10] = ink; }
      for (const i of g.index) index.push(off + i);
    };
    const api = {
      get tris() { return index.length / 3; },
      take(g) { take(g); return api; },
      // A surface at(u, v, out) over grid lines `us` x `vs`; outside is du x dv. `color` may be a function of (u, v).
      // `smoothAt` gives a calmer surface to take the shading from. `uv(u, v, out)` maps a picture; `tile` repeats one.
      surf(o) {
        const us = o.us || steps(o.u0 ?? -Math.PI, o.u1 ?? Math.PI, o.nu || 16), vs = o.vs || steps(o.v0 ?? 0, o.v1 ?? 1, o.nv || 8);
        const at = o.at, sm = o.smoothAt || at, ink = inkOf(o), e = 2e-3, fc = typeof o.color === "function" ? o.color : null, base = fc ? null : hex(!o.tile && o.color || "#ffffff");
        const uvOut = [-1, -1];
        const point = (u, v, side, tu, tv) => {
          sm(u + e, v, P); sm(u - e, v, Q); const ax = P[0] - Q[0], ay = P[1] - Q[1], az = P[2] - Q[2];
          sm(u, Math.min(o.vMax ?? 9, v + e), P); sm(u, Math.max(o.vMin ?? -9, v - e), Q); const bx = P[0] - Q[0], by = P[1] - Q[1], bz = P[2] - Q[2];
          let nx = ay * bz - az * by, ny = az * bx - ax * bz, nz = ax * by - ay * bx;
          const l = side / (Math.hypot(nx, ny, nz) || 1); nx *= l; ny *= l; nz *= l;
          if (!nx && !ny && !nz) ny = side * (o.under && v < 0.5 ? -1 : 1);
          at(u, v, P);
          if (tu !== undefined) { uvOut[0] = tu; uvOut[1] = tv; } else if (o.uv) o.uv(u, v, uvOut);
          put(P[0] - nx * (side < 0 ? 0.002 : 0), P[1], P[2] - nz * (side < 0 ? 0.002 : 0), nx, ny, nz, fc ? hex(fc(u, v)) : base, ink, uvOut[0], uvOut[1], o.glow, typeof o.sway === "function" ? o.sway(u, v) : o.sway);
        };
        const cols = us.length, rows = vs.length;
        for (const side of o.both ? [1, -1] : [1]) {
          if (o.tile) {
            const t = o.tile, cu = t.per || 4, cv = t.rows || 4;
            for (let j = 0; j < rows - 1; j++) for (let i = 0; i < cols - 1; i++) {
              if (o.skip && o.skip(us[i], vs[j], us[i + 1], vs[j + 1])) continue;
              const first = count(), a = (i % cu) / cu, b = (j % cv) / cv;
              for (let q = 0; q < 4; q++) {
                const x = q === 1 || q === 2 ? 1 : 0, y = q > 1 ? 1 : 0;
                point(us[i + x], vs[j + y], side, t.patch.u0 + (t.patch.u1 - t.patch.u0) * (a + x / cu), t.patch.v1 - (t.patch.v1 - t.patch.v0) * (b + y / cv));
              }
              if (side > 0) index.push(first, first + 1, first + 2, first, first + 2, first + 3); else index.push(first, first + 2, first + 1, first, first + 3, first + 2);
            }
            continue;
          }
          const first = count();
          for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) point(us[i], vs[j], side);
          for (let j = 0; j < rows - 1; j++) for (let i = 0; i < cols - 1; i++) {
            if (o.skip && o.skip(us[i], vs[j], us[i + 1], vs[j + 1])) continue;
            const a = first + j * cols + i, b = a + 1, c = b + cols, d = a + cols;
            if (side > 0) index.push(a, b, c, a, c, d); else index.push(a, c, b, a, d, c);
          }
        }
        return api;
      },
      // A brush line lying on a surface: `pts` in its (u, v), widest at `w` metres in the middle, `thin` at its ends.
      stroke(o) {
        const pts = o.pts, n = (pts.length - 1) * (o.steps || 5), ink = o.id || SKIN, c = hex(o.color || INK), w = o.w || 0.004, lift = o.lift ?? 0.0025, first = count();
        const w0 = o.w0 ?? 0.15, w1 = o.w1 ?? 0.15;
        const spot = (t, out) => { const k = clamp(t) * (pts.length - 1), i = Math.min(pts.length - 2, Math.floor(k)), f = k - i, a = pts[Math.max(0, i - 1)], b = pts[i], d = pts[i + 1], g = pts[Math.min(pts.length - 1, i + 2)]; o.at(spline(a[0], b[0], d[0], g[0], f), spline(a[1], b[1], d[1], g[1], f), out); };
        const A = [0, 0, 0], B = [0, 0, 0], C = [0, 0, 0], cen = o.center || [0, 0];
        for (let i = 0; i <= n; i++) {
          const t = i / n;
          spot(t, A); spot(t + 0.01, B); spot(t - 0.01, C);
          let nx = A[0] - cen[0], ny = o.ny || 0, nz = A[2] - cen[1], l = 1 / (Math.hypot(nx, ny, nz) || 1);
          if (o.normal) { nx = o.normal[0]; ny = o.normal[1]; nz = o.normal[2]; l = 1; }
          nx *= l; ny *= l; nz *= l;
          const tx = B[0] - C[0], ty = B[1] - C[1], tz = B[2] - C[2];
          let sx = ny * tz - nz * ty, sy = nz * tx - nx * tz, sz = nx * ty - ny * tx; l = 1 / (Math.hypot(sx, sy, sz) || 1);
          const hw = w * 0.5 * (t < 0.5 ? lerp(w0, 1, smooth(0, 0.5, t)) : lerp(1, w1, smooth(0.5, 1, t)));
          sx *= l * hw; sy *= l * hw; sz *= l * hw;
          put(A[0] + nx * lift - sx, A[1] + ny * lift - sy, A[2] + nz * lift - sz, nx, ny, nz, c, ink, -1, -1, 0, o.sway);
          put(A[0] + nx * lift + sx, A[1] + ny * lift + sy, A[2] + nz * lift + sz, nx, ny, nz, c, ink, -1, -1, 0, o.sway);
        }
        for (let i = 0; i < n; i++) { const a = first + i * 2; index.push(a, a + 2, a + 1, a + 1, a + 2, a + 3, a, a + 1, a + 2, a + 1, a + 3, a + 2); }
        return api;
      },
      // Everything `fn` adds, moved as one.
      group(o, fn) {
        const first = data.length; fn(api);
        const M = mat4.create(), at = o.at || [0, 0, 0], r = o.rot || [0, 0, 0], s = o.scale ?? 1, S = typeof s === "number" ? [s, s, s] : s;
        mat4.compose(M, { x: at[0], y: at[1], z: at[2] }, { x: r[0], y: r[1], z: r[2] }, { x: S[0], y: S[1], z: S[2] });
        for (let i = first; i < data.length; i += F) {
          const x = data[i], y = data[i + 1], z = data[i + 2], a = data[i + 3] / (S[0] * S[0]), b = data[i + 4] / (S[1] * S[1]), c = data[i + 5] / (S[2] * S[2]);
          for (let k = 0; k < 3; k++) data[i + k] = M[k] * x + M[4 + k] * y + M[8 + k] * z + M[12 + k];
          for (let k = 0; k < 3; k++) N[k] = M[k] * a + M[4 + k] * b + M[8 + k] * c;
          const l = 1 / (Math.hypot(N[0], N[1], N[2]) || 1); data[i + 3] = N[0] * l; data[i + 4] = N[1] * l; data[i + 5] = N[2] * l;
        }
        return api;
      },
      done() {
        const d = new Float32Array(data), g = { data: d, index: new Uint32Array(index), count: index.length, x: 0, y: 0, z: 0, r: 0 };
        let lx = 1e9, ly = 1e9, lz = 1e9, hx = -1e9, hy = -1e9, hz = -1e9;
        for (let i = 0; i < d.length; i += F) { lx = Math.min(lx, d[i]); hx = Math.max(hx, d[i]); ly = Math.min(ly, d[i + 1]); hy = Math.max(hy, d[i + 1]); lz = Math.min(lz, d[i + 2]); hz = Math.max(hz, d[i + 2]); }
        g.x = (lx + hx) / 2; g.y = (ly + hy) / 2; g.z = (lz + hz) / 2; g.r = Math.hypot(hx - lx, hy - ly, hz - lz) / 2;
        return g;
      }
    };
    for (const kind of ["box", "lathe", "cyl", "ball", "ring", "tube", "plate", "face", "cloth", "picture"]) api[kind] = o => { take(K.mesh()[kind](o).done(), inkOf(o)); return api; };
    return api;
  };
  const spline = (a, b, c, d, t) => { const u = t * t, v = u * t; return 0.5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * u + (3 * b - a - 3 * c + d) * v); };

  // A body of rings: half-width, front and back depth as curves of height. at(angle, y, out); angle 0 faces +z, + is +x.
  const loft = o => {
    const w = curve(o.w), f = curve(o.f), b = o.b ? curve(o.b) : f, z = o.z ? curve(o.z) : () => 0, x = o.x ? curve(o.x) : () => 0, e = 2 / (o.square || 2.25);
    const at = (a, y, out, off = 0) => {
      const s = Math.sin(a), c = Math.cos(a), bump = o.fold ? o.fold(a, y) : 0;
      out[0] = x(y) + (w(y) + off + bump) * pow(s, e); out[1] = y; out[2] = z(y) + ((c > 0 ? f(y) : b(y)) + off + bump) * pow(c, e);
      return out;
    };
    at.off = off => (a, y, out) => at(a, y, out, typeof off === "function" ? off(a, y) : off);
    return at;
  };

  // ---- The head ----
  // Chin at y 0, crown at y HEAD; `a` is the angle from the face, t the height 0..1. Features push the face forward.
  const HEAD = 0.30, SPLIT = 0.285, NOSE_TOP = 0.405, TOP = 0.70, LOW = 0.045, AU = 0.68, AL = 0.60;
  const headShape = (o = {}) => {
    const { wide = 1, jaw = 1, chin = 1, cheek = 1, temple = 1, crown = 1, noseW = 1, noseH = 1, lip = 1, brow = 1, long = 1, chinOut = 0, jowl = 0 } = o;
    const w = curve([[0, 0], [0.012, 0.031 * chin], [0.05, 0.056 * chin], [0.12, 0.0755 * jaw + jowl], [0.21, 0.0885 * jaw + jowl], [0.33, 0.0975 * cheek], [0.45, 0.1015], [0.60, 0.103 * temple], [0.73, 0.103 * crown], [0.85, 0.0935 * crown], [0.93, 0.071 * crown], [0.975, 0.044 * crown], [0.994, 0.021 * crown], [1, 0]].map(q => [q[0], q[1] * wide]));
    const zf = curve([[0, 0.058 + chinOut * 0.6], [0.015, 0.082 + chinOut], [0.06, 0.097 + chinOut], [0.13, 0.098 + chinOut * 0.5], [0.21, 0.101], [0.32, 0.103], [0.45, 0.104], [0.58, 0.108], [0.70, 0.107], [0.80, 0.099], [0.89, 0.080], [0.955, 0.050], [0.99, 0.018], [1, -0.006]]);
    const zb = curve([[0, 0.050], [0.02, 0.030], [0.06, 0.000], [0.13, -0.040], [0.22, -0.072], [0.34, -0.092], [0.46, -0.108], [0.60, -0.117], [0.74, -0.115], [0.86, -0.099], [0.94, -0.070], [0.98, -0.041], [0.995, -0.021], [1, -0.006]]);
    const noseUp = curve([[0.285, 0], [0.302, 0.010], [0.322, 0.0215], [0.345, 0.0250], [0.375, 0.0190], [0.42, 0.0090], [0.48, 0.0030], [0.54, 0]]);
    const noseWide = curve([[0.285, 0.021], [0.33, 0.0195], [0.36, 0.0165], [0.42, 0.0105], [0.52, 0.0085], [0.64, 0.012]]);
    const bell = (d, r) => Math.exp(-d * d / (r * r));
    const at = (a, t, out, off = 0, k = 1) => {
      const rise = off;
      if (t > 0.9) off *= Math.sqrt(Math.max(0, 1 - ((t - 0.9) / 0.1) ** 2)); // whatever lies on the head closes over the crown, as the skull does
      const s = Math.sin(a), c = Math.cos(a), f = zf(t), b = zb(t), m = (f + b) * 0.5, x = (w(t) + off) * pow(s, 0.93), q = smooth(0.05, 0.4, c);
      let z = m + ((f - b) * 0.5 + off) * pow(c, 0.93);
      if (q > 0 && k > 0) {
        const ax = Math.abs(x);
        let d = noseUp(t) * noseH / (1 + Math.pow(ax / (noseWide(t) * noseW), 4));
        d -= 0.0020 * bell(ax - 0.040, 0.021) * bell(t - 0.495, 0.055);
        d += 0.0015 * brow * bell(t - 0.578, 0.032) * bell(ax - 0.030, 0.034);
        d += 0.0022 * bell(ax - 0.060, 0.022) * bell(t - 0.385, 0.06);
        d += 0.0022 * lip * bell(ax, 0.026) * (bell(t - 0.216, 0.018) + bell(t - 0.170, 0.020));
        d -= 0.0012 * bell(ax, 0.03) * bell(t - 0.125, 0.022);
        z += d * k * q;
      }
      out[0] = x; out[1] = t * HEAD * long + (t > 0.95 ? rise * smooth(0.70, 1, t) : 0) - (t < 0.03 ? off * 0.6 : 0); out[2] = z;
      return out;
    };
    at.calm = (a, t, out) => at(a, t, out, 0, 0.12);
    at.off = (off, k = 0) => (a, t, out) => at(a, t, out, typeof off === "function" ? off(a, t) : off, k);
    at.long = long;
    return at;
  };
  // Grid lines: tight at the nose, so a side view has a real profile.
  const FA = [0.05, 0.10, 0.15, 0.20, 0.26, 0.34, 0.43, 0.52, AL, AU];
  const both = l => [...l.map(v => -v).reverse(), 0, ...l];
  const ROUND = [0.85, 1.05, 1.25, 1.45, 1.7, 2.0, 2.3, 2.6, 2.9, Math.PI];
  const COLS = both([...FA, ...ROUND]), EYES_U = both(FA), LOW_U = both(FA.slice(0, 9));
  const LOW_T = [LOW, 0.075, 0.105, 0.135, 0.155, 0.172, 0.190, 0.208, 0.228, 0.255, SPLIT], NOSE_T = [SPLIT, 0.297, 0.310, 0.323, 0.336, 0.350, 0.366, 0.384, NOSE_TOP], EYE_T = [NOSE_TOP, 0.43, 0.455, 0.48, 0.505, 0.53, 0.555, 0.58, 0.61, 0.65, TOP];
  const ROWS = [0, 0.012, 0.027, ...LOW_T, ...NOSE_T.slice(1), ...EYE_T.slice(1), 0.75, 0.80, 0.85, 0.90, 0.94, 0.97, 0.988, 0.996, 1];
  const within = (lo, hi, a) => (u0, v0, u1, v1) => u0 > -a - 1e-6 && u1 < a + 1e-6 && v0 > lo - 1e-6 && v1 < hi + 1e-6;
  const inLow = within(LOW, SPLIT, AL), inEyes = within(NOSE_TOP, TOP, AU), inNose = within(SPLIT, NOSE_TOP, AU);
  // Where a painter works: millimetres across from the middle and up from the chin.
  // Everybody's pictures share one block of the sheet, packed against its skyline: shelves would waste a third of it.
  // They are painted once, before the first frame, so the sheet's own version never needs to move for them.
  const PLOT_W = 4088, PLOT_H = 728, sky = [[0, 0, PLOT_W]]; // runs of [x, y, width], left to right
  let plot = null, pen = null;
  const paint = (w, h, draw) => {
    w = Math.ceil(w); h = Math.ceil(h);
    plot ||= K.paint(PLOT_W, PLOT_H, c => { pen = c; });
    const W = w + 3, Hh = h + 3; let best = -1, top = 1e9;
    for (let i = 0; i < sky.length; i++) { if (sky[i][0] + W > PLOT_W) break; let y = 0, need = W; for (let j = i; need > 0; j++) { y = Math.max(y, sky[j][1]); need -= sky[j][2]; } if (y + Hh <= PLOT_H && y < top) { top = y; best = i; } }
    if (best < 0) return K.paint(w, h, draw);
    const left = sky[best][0], x = plot.x + left, y = plot.y + top; let need = W, j = best;
    while (need > 0 && sky[j][2] <= need) need -= sky[j++][2];
    if (need > 0) sky[j] = [sky[j][0] + need, sky[j][1], sky[j][2] - need];
    sky.splice(best, j - best, [left, top + Hh, W]);
    const su = (plot.u1 - plot.u0) / PLOT_W, sv = (plot.v1 - plot.v0) / PLOT_H;
    pen.save(); pen.beginPath(); pen.rect(x, y, w, h); pen.clip(); pen.translate(x, y); draw(pen, w, h); pen.restore();
    return { x, y, w, h, u0: x * su, v0: y * sv, u1: (x + w) * su, v1: (y + h) * sv, aspect: w / h };
  };
  const PAD = 4;
  const zone = (a, lo, hi, px) => { const w = a * 200, h = (hi - lo) * 300; return { a, lo, hi, w: Math.round(w * px) + PAD * 2, h: Math.round(h * px) + PAD * 2, mw: w, mh: h }; };
  const paintZone = (z, skin, draw) => paint(z.w, z.h, (c, w, h) => {
    c.fillStyle = skin; c.fillRect(0, 0, w, h);
    c.translate(PAD, PAD); c.scale((w - PAD * 2) / z.mw, -(h - PAD * 2) / z.mh); c.translate(z.a * 100, -z.hi * 300);
    c.lineCap = c.lineJoin = "round";
    draw(c);
  });
  const zoneUv = (z, patch) => {
    const px = (patch.u1 - patch.u0) / patch.w, py = (patch.v1 - patch.v0) / patch.h, u0 = patch.u0 + PAD * px, u1 = patch.u1 - PAD * px, v0 = patch.v0 + PAD * py, v1 = patch.v1 - PAD * py;
    return (a, t, out) => { out[0] = lerp(u0, u1, clamp((a / z.a + 1) / 2)); out[1] = lerp(v1, v0, clamp((t - z.lo) / (z.hi - z.lo))); };
  };

  // ---- Brush ----
  // An inked line of changing width through points [[x, y, width], ...].
  const brush = (c, pts, color = INK) => {
    const L = [], R = [], n = pts.length;
    const p = (i, k) => pts[clamp(i, 0, n - 1)][k];
    for (let i = 0; i < n - 1; i++) for (let s = 0; s <= 10; s++) {
      if (s === 10 && i < n - 2) continue;
      const t = s / 10, x = spline(p(i - 1, 0), p(i, 0), p(i + 1, 0), p(i + 2, 0), t), y = spline(p(i - 1, 1), p(i, 1), p(i + 1, 1), p(i + 2, 1), t);
      const q = t + 0.02, x2 = spline(p(i - 1, 0), p(i, 0), p(i + 1, 0), p(i + 2, 0), q), y2 = spline(p(i - 1, 1), p(i, 1), p(i + 1, 1), p(i + 2, 1), q);
      const l = Math.hypot(x2 - x, y2 - y) || 1, w = lerp(p(i, 2), p(i + 1, 2), t) / 2, nx = -(y2 - y) / l * w, ny = (x2 - x) / l * w;
      L.push([x + nx, y + ny]); R.push([x - nx, y - ny]);
    }
    c.fillStyle = color; c.beginPath();
    for (const q of L) c.lineTo(q[0], q[1]);
    for (const q of R.reverse()) c.lineTo(q[0], q[1]);
    c.closePath(); c.fill();
  };
  // A closed soft shape through points.
  const blob = (c, pts, color) => {
    const n = pts.length, p = i => pts[(i + n) % n];
    c.beginPath(); c.moveTo(p(0)[0], p(0)[1]);
    for (let i = 0; i < n; i++) { const a = p(i - 1), b = p(i), d = p(i + 1), e = p(i + 2); c.bezierCurveTo(b[0] + (d[0] - a[0]) / 6, b[1] + (d[1] - a[1]) / 6, d[0] - (e[0] - b[0]) / 6, d[1] - (e[1] - b[1]) / 6, d[0], d[1]); }
    c.closePath();
    if (color) { c.fillStyle = color; c.fill(); }
  };

  // ---- Printed cloth ----
  // A square that repeats: `draw(ctx, size)` is called over the seams so motifs may cross the edge. Units are 0..100.
  const print = (px, ground, draw) => {
    const pad = 5;
    const patch = paint(px + pad * 2, px + pad * 2, c => {
      c.fillStyle = ground; c.fillRect(0, 0, px + pad * 2, px + pad * 2);
      c.translate(pad, pad); c.scale(px / 100, px / 100); c.lineJoin = c.lineCap = "round";
      for (let x = -1; x <= 1; x++) for (let y = -1; y <= 1; y++) { c.save(); c.translate(x * 100, y * 100); draw(c); c.restore(); }
    });
    const x = pad * (patch.u1 - patch.u0) / patch.w, y = pad * (patch.v1 - patch.v0) / patch.h;
    return { patch: { u0: patch.u0 + x, u1: patch.u1 - x, v0: patch.v0 + y, v1: patch.v1 - y } };
  };

  // ---- Hands ----
  // Wrist at the origin, fingers down -y, thumb towards +z; m is 1 for a left hand (palm faces -x), -1 for a right one.
  // Skin comes from the node's tint: the palm side is drawn lighter.
  const BACK = [1, 1, 1], PALM = [1.55, 1.32, 1.24], NAIL = [1.45, 1.26, 1.20];
  const HANDS = {
    relax: { f: [[0.30, 0.45, 0.35], [0.36, 0.52, 0.40], [0.42, 0.56, 0.42], [0.48, 0.58, 0.45]], s: 0.04, t: [[0.55, 0.25], 0.15] },
    open: { f: [[-0.02, 0.10, 0.08], [0.02, 0.12, 0.08], [0.05, 0.14, 0.10], [0.08, 0.16, 0.12]], s: 0.15, t: [[1.0, 0.05], 0.05] },
    flat: { f: [[0.10, 0.12, 0.10], [0.10, 0.12, 0.10], [0.11, 0.13, 0.10], [0.13, 0.15, 0.10]], s: 0.02, t: [[0.45, 0.15], 0.1] },
    grip: { f: [[0.95, 1.25, 0.85], [1.0, 1.3, 0.85], [1.05, 1.3, 0.85], [1.1, 1.3, 0.85]], s: 0.0, t: [[0.55, 0.95], 0.7] },
    point: { f: [[0.02, 0.08, 0.05], [1.15, 1.45, 0.9], [1.2, 1.45, 0.9], [1.25, 1.45, 0.9]], s: 0.02, t: [[0.45, 0.9], 0.75] },
    chin: { f: [[0.55, 1.05, 0.70], [0.80, 1.15, 0.75], [0.90, 1.20, 0.80], [0.95, 1.25, 0.80]], s: 0.01, t: [[0.85, 0.35], 0.45] },
    pinch: { f: [[0.72, 0.95, 0.42], [0.62, 0.75, 0.50], [0.45, 0.62, 0.45], [0.30, 0.50, 0.40]], s: 0.07, t: [[0.62, 0.72], 0.25] }
  };
  const FINGER = [[0.0285, -0.082, 0.072], [0.0095, -0.087, 0.081], [-0.0100, -0.085, 0.075], [-0.0285, -0.078, 0.060]];
  const buildHand = (shape, m, sides = 7) => {
    const h = HANDS[shape], c = clay();
    // Palm: a soft wedge, lighter on its inner side.
    const palmAt = loft({ w: [[-0.094, 0.001], [-0.090, 0.0120], [-0.07, 0.0155], [-0.035, 0.0170], [-0.008, 0.0165], [0.012, 0.018]], f: [[-0.094, 0.030], [-0.088, 0.038], [-0.07, 0.0415], [-0.04, 0.0385], [-0.012, 0.027], [0.012, 0.0245]], square: 2.7 });
    c.surf({ at: palmAt, us: steps(-Math.PI, Math.PI, 14), vs: [-0.094, -0.090, -0.07, -0.04, -0.012, 0.012], color: a => Math.sin(a) * m < -0.35 ? PALM : BACK, id: SKIN });
    FINGER.forEach(([z, y, len], i) => {
      const curl = h.f[i], path = [], r = [], segs = [0.44, 0.31, 0.25], thick = [0.0108, 0.0112, 0.0107, 0.0094][i];
      let a = 0, x = -m * 0.001, py = y + 0.012, pz = z;
      const spread = h.s * (1.35 - i) / 1.5;
      path.push([x, py, pz]); r.push(thick * 1.02);
      py -= 0.010; path.push([x, py, pz]); r.push(thick * 1.04);
      for (let s = 0; s < 3; s++) {
        a += curl[s];
        for (const k of [0.5, 0.5]) { const d = len * segs[s] * k; x -= m * Math.sin(a) * d; py -= Math.cos(a) * d * Math.cos(spread); pz += Math.sin(spread) * d * Math.max(0.2, Math.cos(a)); path.push([x, py, pz]); r.push(thick * [1, 0.96, 0.98, 0.92, 0.90, 0.72][s * 2 + (path.length % 2 ? 1 : 0)]); }
      }
      const tip = path[path.length - 1], was = path[path.length - 2], dx = tip[0] - was[0], dy = tip[1] - was[1], dz = tip[2] - was[2], l = Math.hypot(dx, dy, dz);
      path.push([tip[0] + dx / l * thick * 0.6, tip[1] + dy / l * thick * 0.6, tip[2] + dz / l * thick * 0.6]); r.push(0.0008);
      c.tube({ path, r, sides, color: BACK, id: SKIN + 1 + i });
      // A nail on the back of the last joint.
      const nx = m * -dy / l, ny = m * dx / l;
      c.ball({ r: 0.0055, rings: 3, sides: 6, at: [tip[0] - dx * 0.15 + nx * thick * 0.55, tip[1] - dy * 0.15 + ny * thick * 0.55, tip[2]], scale: [0.75, 1.15, 1], color: NAIL, id: SKIN + 1 + i });
    });
    const [[out, inn], bend] = h.t, tp = [], tr = [0.0130, 0.0140, 0.0125, 0.0118, 0.0100, 0.0008];
    let y = -0.022, z = 0.020, x = -m * 0.004, a = out, b = inn;
    tp.push([x, y, z]);
    for (const d of [0.024, 0.021, 0.018, 0.015, 0.007]) { x -= m * Math.sin(b) * d; y -= Math.cos(a) * Math.cos(b * 0.8) * d; z += Math.sin(a) * Math.cos(b * 0.7) * d; tp.push([x, y, z]); a -= bend * 0.55; b += bend * 0.28; }
    c.tube({ path: tp, r: tr, sides, color: BACK, id: SKIN + 5 });
    return c.done();
  };
  const handShapes = {};
  const hand = (shape, m) => handShapes[shape + m] ||= buildHand(shape, m);

  SK.clay = { paint, clay, curve, steps, loft, mix, shade, toHex, brush, blob, print, headShape, zone, paintZone, zoneUv, hand, HANDS, INK, SKIN, HEADSKIN, HAIR, HEAD, SPLIT, NOSE_TOP, TOP, LOW, AU, AL, COLS, ROWS, EYES_U, LOW_U, LOW_T, NOSE_T, EYE_T, inLow, inEyes, inNose };
})();
