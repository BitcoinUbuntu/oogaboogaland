// Geometry builders for the ink renderer. `kit.mesh()` collects parts into one drawable: every part gets its own ink
// number, and the renderer draws a line wherever the number changes, so parts read as separately inked shapes even when
// they are flat against each other. Pass `ink: false` for a detail that should share the line of the part before it.
//
// Every part takes: color, at [x, y, z], rot [x, y, z] (radians, turned Y X Z), scale (number or [x, y, z]),
// glow (0..1 always shines, 2 shines with the market's lamps), sway (0..1 how far wind moves it), ink.
// Pictures and lettering live on one shared sheet: `kit.paint(w, h, draw)` returns a patch for `picture`.
(() => {
  "use strict";
  const SK = window.SK = window.SK || {};
  const { hex, TAU, mat4, clamp } = SK.math;
  const FLOATS = 14; // position 3, normal 3, colour 3, glow, ink, sway, uv 2

  const SHEET_W = 4096, SHEET_H = 2048, GAP = 4;
  let sheet = null, pen = null, shelfX = GAP, shelfY = GAP, shelfH = 0, sheetVersion = 0;
  const openSheet = () => {
    if (sheet) return;
    sheet = document.createElement("canvas");
    sheet.width = SHEET_W; sheet.height = SHEET_H;
    pen = sheet.getContext("2d");
  };
  // Reserves w x h pixels and lets `draw(ctx, w, h)` paint them with its origin at the patch's corner.
  const paint = (w, h, draw) => {
    openSheet();
    w = Math.ceil(w); h = Math.ceil(h);
    if (shelfX + w + GAP > SHEET_W) { shelfX = GAP; shelfY += shelfH + GAP; shelfH = 0; }
    if (shelfY + h + GAP > SHEET_H) throw new Error("The picture sheet is full");
    const patch = { x: shelfX, y: shelfY, w, h, u0: shelfX / SHEET_W, v0: shelfY / SHEET_H, u1: (shelfX + w) / SHEET_W, v1: (shelfY + h) / SHEET_H, aspect: w / h };
    shelfX += w + GAP; shelfH = Math.max(shelfH, h);
    patch.repaint = fn => {
      pen.save();
      pen.beginPath(); pen.rect(patch.x, patch.y, w, h); pen.clip();
      pen.clearRect(patch.x, patch.y, w, h);
      pen.translate(patch.x, patch.y);
      fn(pen, w, h);
      pen.restore();
      sheetVersion++;
    };
    patch.repaint(draw);
    return patch;
  };

  const ZERO = [0, 0, 0], WHITE = [1, 1, 1];
  const mesh = () => {
    const data = [], index = [];
    let ink = 1 + ((mesh.next = (mesh.next || 0) + 37) % 200), count = 0;
    const M = mat4.create(), P = { x: 0, y: 0, z: 0 }, R = { x: 0, y: 0, z: 0 }, S = { x: 1, y: 1, z: 1 };
    let colour = WHITE, glow = 0, sway = 0, flip = false, swayBase = null;
    const begin = o => {
      const at = o.at || ZERO, rot = o.rot || ZERO, sc = o.scale ?? 1;
      P.x = at[0]; P.y = at[1]; P.z = at[2]; R.x = rot[0]; R.y = rot[1]; R.z = rot[2];
      if (typeof sc === "number") S.x = S.y = S.z = sc; else { S.x = sc[0]; S.y = sc[1]; S.z = sc[2]; }
      mat4.compose(M, P, R, S);
      flip = S.x * S.y * S.z < 0;
      colour = hex(o.color || "#ffffff"); glow = o.glow || 0; sway = o.sway || 0; swayBase = o.swayAt || null;
      if (o.ink !== false) ink = ink % 254 + 1;
    };
    const vert = (x, y, z, nx, ny, nz, u = -1, v = -1, c = colour) => {
      const wx = M[0] * x + M[4] * y + M[8] * z + M[12], wy = M[1] * x + M[5] * y + M[9] * z + M[13], wz = M[2] * x + M[6] * y + M[10] * z + M[14];
      // Normals under a stretch divide by the scale squared.
      const ax = nx / (S.x * S.x), ay = ny / (S.y * S.y), az = nz / (S.z * S.z);
      let mx = M[0] * ax + M[4] * ay + M[8] * az, my = M[1] * ax + M[5] * ay + M[9] * az, mz = M[2] * ax + M[6] * ay + M[10] * az;
      const l = 1 / (Math.hypot(mx, my, mz) || 1);
      const sw = swayBase ? sway * clamp(Math.hypot(wx - swayBase[0], wy - swayBase[1], wz - swayBase[2])) : sway;
      data.push(wx, wy, wz, mx * l, my * l, mz * l, c[0], c[1], c[2], glow, ink, sw, u, v);
      return count++;
    };
    const tri = (a, b, c) => flip ? index.push(a, c, b) : index.push(a, b, c);
    const quad = (a, b, c, d) => { tri(a, b, c); tri(a, c, d); };
    // A flat polygon from points in order (counter-clockwise from outside).
    const face = pts => {
      const [a, b, c] = pts;
      let nx = (b[1] - a[1]) * (c[2] - a[2]) - (b[2] - a[2]) * (c[1] - a[1]), ny = (b[2] - a[2]) * (c[0] - a[0]) - (b[0] - a[0]) * (c[2] - a[2]), nz = (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]);
      const l = 1 / (Math.hypot(nx, ny, nz) || 1);
      const first = count;
      for (const p of pts) vert(p[0], p[1], p[2], nx * l, ny * l, nz * l);
      for (let i = 1; i < pts.length - 1; i++) tri(first, first + i, first + i + 1);
    };
    const api = {
      get count() { return index.length / 3; },
      // Centred box; `size` [w, h, d]. `taper` shrinks the top (0..1). `bevel` cuts the upright corners.
      box(o) {
        begin(o);
        const [w, h, d] = o.size, x = w / 2, y = h / 2, z = d / 2, k = 1 - (o.taper || 0), b = o.bevel || 0;
        if (b) {
          const ring = s => [[-x + b, -z], [x - b, -z], [x, -z + b], [x, z - b], [x - b, z], [-x + b, z], [-x, z - b], [-x, -z + b]].map(q => [q[0] * s, q[1] * s]);
          const lo = ring(1), hi = ring(k), n = 8;
          for (let i = 0; i < n; i++) { const j = (i + 1) % n; face([[lo[j][0], -y, lo[j][1]], [lo[i][0], -y, lo[i][1]], [hi[i][0], y, hi[i][1]], [hi[j][0], y, hi[j][1]]]); }
          face(hi.map(q => [q[0], y, q[1]]).reverse()); face(lo.map(q => [q[0], -y, q[1]]));
          return api;
        }
        const X = x * k, Z = z * k;
        face([[-x, -y, z], [x, -y, z], [X, y, Z], [-X, y, Z]]);
        face([[x, -y, -z], [-x, -y, -z], [-X, y, -Z], [X, y, -Z]]);
        face([[x, -y, z], [x, -y, -z], [X, y, -Z], [X, y, Z]]);
        face([[-x, -y, -z], [-x, -y, z], [-X, y, Z], [-X, y, -Z]]);
        face([[-X, y, Z], [X, y, Z], [X, y, -Z], [-X, y, -Z]]);
        face([[-x, -y, -z], [x, -y, -z], [x, -y, z], [-x, -y, z]]);
        return api;
      },
      // Turned profile: `points` [[radius, y], ...] from bottom to top. `sharp` keeps each band's own normals.
      lathe(o) {
        begin(o);
        const pts = o.points, n = o.sides || 14, from = o.from || 0, arc = o.arc || TAU;
        const band = (i, na, nb) => {
          const first = count;
          for (let s = 0; s <= n; s++) {
            const a = from + arc * s / n, c = Math.cos(a), q = Math.sin(a);
            vert(pts[i][0] * c, pts[i][1], pts[i][0] * q, na[0] * c, na[1], na[0] * q);
            vert(pts[i + 1][0] * c, pts[i + 1][1], pts[i + 1][0] * q, nb[0] * c, nb[1], nb[0] * q);
          }
          for (let s = 0; s < n; s++) { const v = first + s * 2; quad(v, v + 1, v + 3, v + 2); }
        };
        const flat = i => { const dr = pts[i + 1][0] - pts[i][0], dy = pts[i + 1][1] - pts[i][1], l = Math.hypot(dr, dy) || 1; return [dy / l, -dr / l]; };
        for (let i = 0; i < pts.length - 1; i++) {
          const f = flat(i);
          let a = f, b = f;
          if (!o.sharp) {
            if (i) { const g = flat(i - 1); if (f[0] * g[0] + f[1] * g[1] > 0.5) a = [f[0] + g[0], f[1] + g[1]]; }
            if (i < pts.length - 2) { const g = flat(i + 1); if (f[0] * g[0] + f[1] * g[1] > 0.5) b = [f[0] + g[0], f[1] + g[1]]; }
          }
          band(i, a, b);
        }
        return api;
      },
      // Upright cylinder or cone, centred: r (bottom), top (defaults to r), h. `open` leaves the ends off.
      cyl(o) {
        const r = o.r, t = o.top ?? r, y = o.h / 2, p = [];
        if (!o.open) p.push([0, -y]);
        p.push([r, -y], [t, y]);
        if (!o.open && t > 0) p.push([0, y]);
        return api.lathe({ ...o, points: p });
      },
      // Ball, or part of one: `r`, `squash` for height, `cut` [low, high] of -1..1 up the ball.
      ball(o) {
        const r = o.r, q = o.squash ?? 1, rings = o.rings || 8, lo = Math.asin(o.cut?.[0] ?? -1), hi = Math.asin(o.cut?.[1] ?? 1), p = [];
        for (let i = 0; i <= rings; i++) { const a = lo + (hi - lo) * i / rings; p.push([Math.max(0, Math.cos(a) * r), Math.sin(a) * r * q]); }
        return api.lathe({ ...o, points: p });
      },
      ring(o) {
        begin(o);
        const R0 = o.r, r = o.tube, n = o.sides || 20, m = o.around || 6, arc = o.arc || TAU, first = count;
        for (let i = 0; i <= n; i++) for (let j = 0; j <= m; j++) {
          const a = arc * i / n, b = TAU * j / m, cb = Math.cos(b), sb = Math.sin(b);
          vert(Math.cos(a) * (R0 + r * cb), Math.sin(a) * (R0 + r * cb), r * sb, Math.cos(a) * cb, Math.sin(a) * cb, sb);
        }
        for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) { const v = first + i * (m + 1) + j; quad(v, v + m + 1, v + m + 2, v + 1); }
        return api;
      },
      // A pipe, rope, limb or root along `path` [[x, y, z], ...]; `r` a number or one per point.
      tube(o) {
        begin(o);
        const path = o.path, m = o.sides || 6, rad = i => typeof o.r === "number" ? o.r : o.r[i], first = count;
        let ux = 0, uy = 1, uz = 0;
        path.forEach((p, i) => {
          const a = path[Math.max(0, i - 1)], b = path[Math.min(path.length - 1, i + 1)];
          let tx = b[0] - a[0], ty = b[1] - a[1], tz = b[2] - a[2], l = 1 / (Math.hypot(tx, ty, tz) || 1);
          tx *= l; ty *= l; tz *= l;
          if (!i && Math.abs(ty) > 0.9) { ux = 1; uy = 0; uz = 0; }
          let d = ux * tx + uy * ty + uz * tz;
          ux -= d * tx; uy -= d * ty; uz -= d * tz;
          l = 1 / (Math.hypot(ux, uy, uz) || 1); ux *= l; uy *= l; uz *= l;
          const vx = ty * uz - tz * uy, vy = tz * ux - tx * uz, vz = tx * uy - ty * ux, r = rad(i);
          for (let j = 0; j <= m; j++) {
            const t = TAU * j / m, c = Math.cos(t), s = Math.sin(t), nx = ux * c + vx * s, ny = uy * c + vy * s, nz = uz * c + vz * s;
            vert(p[0] + nx * r, p[1] + ny * r, p[2] + nz * r, nx, ny, nz);
          }
        });
        for (let i = 0; i < path.length - 1; i++) for (let j = 0; j < m; j++) { const v = first + i * (m + 1) + j; quad(v, v + 1, v + m + 2, v + m + 1); }
        return api;
      },
      // A flat outline [[x, y], ...] (counter-clockwise, convex or star-shaped about its middle) given `depth` along z.
      plate(o) {
        begin(o);
        const p = o.outline, z = (o.depth || 0.05) / 2, n = p.length;
        let cx = 0, cy = 0;
        for (const q of p) { cx += q[0] / n; cy += q[1] / n; }
        for (const s of [1, -1]) {
          const mid = vert(cx, cy, z * s, 0, 0, s), first = count;
          for (const q of p) vert(q[0], q[1], z * s, 0, 0, s);
          for (let i = 0; i < n; i++) { const j = (i + 1) % n; s > 0 ? tri(mid, first + i, first + j) : tri(mid, first + j, first + i); }
        }
        for (let i = 0; i < n; i++) { const a = p[i], b = p[(i + 1) % n]; face([[a[0], a[1], z], [a[0], a[1], -z], [b[0], b[1], -z], [b[0], b[1], z]]); }
        return api;
      },
      // One polygon in space, seen from both sides when `both`.
      face(o) { begin(o); face(o.points); if (o.both) face([...o.points].reverse()); return api; },
      // A cloth: a grid of points `at(u, v)` for u, v in 0..1, seen from both sides. `stripes` colours columns in turn.
      cloth(o) {
        begin(o);
        const nu = o.nu || 8, nv = o.nv || 4, f = o.surface, e = 1e-3, stripes = o.stripes?.map(hex);
        for (const side of [1, -1]) for (let i = 0; i < nu; i++) {
          const c = stripes ? stripes[i % stripes.length] : colour;
          if (stripes && side > 0) ink = ink % 254 + 1;
          const first = count;
          for (let a = 0; a <= 1; a++) for (let j = 0; j <= nv; j++) {
            const u = (i + a) / nu, v = j / nv, p = f(u, v), q = f(Math.min(1, u + e), v), w = f(u, Math.min(1, v + e)), q0 = f(Math.max(0, u - e), v), w0 = f(u, Math.max(0, v - e));
            const ax = q[0] - q0[0], ay = q[1] - q0[1], az = q[2] - q0[2], bx = w[0] - w0[0], by = w[1] - w0[1], bz = w[2] - w0[2];
            vert(p[0], p[1], p[2], (ay * bz - az * by) * side, (az * bx - ax * bz) * side, (ax * by - ay * bx) * side, -1, -1, c);
          }
          for (let j = 0; j < nv; j++) { const v = first + j, w = v + nv + 1; side > 0 ? quad(v, w, w + 1, v + 1) : quad(v, v + 1, w + 1, w); }
        }
        return api;
      },
      // A painted patch standing upright and facing +z: `patch` from kit.paint, `w` wide (height follows), or `size` [w, h].
      // Clear pixels are cut out. `bend` wraps it round an upright cylinder of that radius (for faces on heads).
      picture(o) {
        begin(o);
        const t = o.patch, w = o.size ? o.size[0] : o.w, h = o.size ? o.size[1] : o.w / t.aspect, n = o.bend ? 8 : 1, first = count;
        for (const side of o.both ? [1, -1] : [1]) for (let i = 0; i < n; i++) {
          const at = count;
          for (let a = 0; a <= 1; a++) {
            const s = (i + a) / n, x = (s - 0.5) * w, u = t.u0 + (t.u1 - t.u0) * (side > 0 ? s : 1 - s);
            const g = o.bend ? x / o.bend : 0, px = o.bend ? Math.sin(g) * o.bend : x, pz = o.bend ? Math.cos(g) * o.bend - o.bend : 0;
            vert(px, -h / 2, pz + side * 0.002, Math.sin(g) * side, 0, Math.cos(g) * side, u, t.v1);
            vert(px, h / 2, pz + side * 0.002, Math.sin(g) * side, 0, Math.cos(g) * side, u, t.v0);
          }
          side > 0 ? quad(at, at + 2, at + 3, at + 1) : quad(at, at + 1, at + 3, at + 2);
        }
        return first < count ? api : api;
      },
      // Copies a finished geometry in, moved as a part would be. Its colours and lines are kept.
      add(g, o = {}) {
        begin({ ...o, ink: false });
        const base = ink, d = g.data, off = count;
        for (let i = 0; i < d.length; i += FLOATS) {
          const was = ink;
          ink = 1 + (d[i + 10] + base) % 254; glow = o.glow ?? d[i + 9]; sway = d[i + 11];
          vert(d[i], d[i + 1], d[i + 2], d[i + 3], d[i + 4], d[i + 5], d[i + 12], d[i + 13], o.color ? colour : [d[i + 6], d[i + 7], d[i + 8]]);
          ink = was;
        }
        for (let i = 0; i < g.index.length; i += 3) tri(off + g.index[i], off + g.index[i + 1], off + g.index[i + 2]);
        ink = 1 + (base + 11) % 254;
        return api;
      },
      done() {
        const d = new Float32Array(data), g = { data: d, index: new Uint32Array(index), count: index.length, x: 0, y: 0, z: 0, r: 0 };
        let lx = 1e9, ly = 1e9, lz = 1e9, hx = -1e9, hy = -1e9, hz = -1e9;
        for (let i = 0; i < d.length; i += FLOATS) {
          lx = Math.min(lx, d[i]); hx = Math.max(hx, d[i]); ly = Math.min(ly, d[i + 1]); hy = Math.max(hy, d[i + 1]); lz = Math.min(lz, d[i + 2]); hz = Math.max(hz, d[i + 2]);
        }
        g.x = (lx + hx) / 2; g.y = (ly + hy) / 2; g.z = (lz + hz) / 2; g.r = Math.hypot(hx - lx, hy - ly, hz - lz) / 2;
        return g;
      }
    };
    return api;
  };
  // Hand lettering for painted signs: draws `text` to fill the box, with an ink edge and an offset shadow.
  const FACE = '"Arial Black", "Archivo Black", "Helvetica Neue", Impact, system-ui, sans-serif';
  const letter = (ctx, text, x, y, w, h, { color = "#fff4df", edge = "#1a1020", shadow = null, weight = 900, face = FACE, align = "center", line = 0.14 } = {}) => {
    let size = h;
    ctx.font = `${weight} ${size}px ${face}`;
    const m = ctx.measureText(text).width;
    if (m > w * 0.98) { size *= w * 0.98 / m; ctx.font = `${weight} ${size}px ${face}`; }
    ctx.textAlign = align; ctx.textBaseline = "middle"; ctx.lineJoin = "round";
    const cx = align === "center" ? x + w / 2 : align === "right" ? x + w : x, cy = y + h / 2 + size * 0.04;
    if (shadow) { ctx.fillStyle = shadow; ctx.fillText(text, cx + size * 0.07, cy + size * 0.07); }
    if (edge) { ctx.strokeStyle = edge; ctx.lineWidth = size * line; ctx.strokeText(text, cx, cy); }
    ctx.fillStyle = color; ctx.fillText(text, cx, cy);
    return size;
  };
  SK.kit = { FLOATS, mesh, paint, letter, sheet: () => { openSheet(); return sheet; }, get sheetVersion() { return sheetVersion; } };
})();
