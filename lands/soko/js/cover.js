// What the camera may not enter: every sizeable surface of the market, marked once at load in a grid of small cells.
// Wires, poles, bulbs and flags are too thin to count, and so is anything lying on the ground.
(() => {
  "use strict";
  const SK = window.SK;
  const CELL = 0.4, HALF = 64, HIGH = 10, THIN = 0.24, LOW = 0.55;
  const N = Math.ceil(HALF * 2 / CELL), L = Math.ceil(HIGH / CELL);
  const create = (root, groundAt) => {
    const cells = new Uint8Array(N * N * L), p = new Float64Array(9);
    const mark = (x, y, z) => {
      const i = Math.floor((x + HALF) / CELL), k = Math.floor((z + HALF) / CELL), j = Math.floor(y / CELL);
      if (i >= 0 && k >= 0 && j >= 0 && i < N && k < N && j < L) cells[(k * N + i) * L + j] = 1;
    };
    const walk = n => {
      if (n.moves) return; // the train and the poles are asked where they are (world-train.js)
      const g = n.geometry;
      if (g && n.visible) {
        const v = g.data, F = SK.kit.FLOATS, ix = g.index, m = n.world;
        for (let t = 0; t < ix.length; t += 3) {
          for (let c = 0; c < 3; c++) {
            const o = ix[t + c] * F, x = v[o], y = v[o + 1], z = v[o + 2];
            for (let r = 0; r < 3; r++) p[c * 3 + r] = m[r] * x + m[4 + r] * y + m[8 + r] * z + m[12 + r];
          }
          if (Math.min(p[1], p[4], p[7]) > HIGH) continue;
          const ax = p[3] - p[0], ay = p[4] - p[1], az = p[5] - p[2], bx = p[6] - p[0], by = p[7] - p[1], bz = p[8] - p[2];
          const long = Math.max(Math.hypot(ax, ay, az), Math.hypot(bx, by, bz), Math.hypot(bx - ax, by - ay, bz - az));
          if (Math.hypot(ay * bz - az * by, az * bx - ax * bz, ax * by - ay * bx) < THIN * long) continue;
          if (Math.max(p[1], p[4], p[7]) < groundAt(p[0], p[2]) + LOW) continue;
          const s = Math.min(160, Math.ceil(long / (CELL * 0.7)));
          for (let a = 0; a <= s; a++) for (let b = 0; b <= s - a; b++) mark(p[0] + (ax * a + bx * b) / s, p[1] + (ay * a + by * b) / s, p[2] + (az * a + bz * b) / s);
        }
      }
      for (const c of n.children) walk(c);
    };
    SK.math.updateWorld(root, null);
    walk(root);
    const full = (x, y, z) => {
      const i = Math.floor((x + HALF) / CELL), k = Math.floor((z + HALF) / CELL), j = Math.floor(y / CELL);
      return i >= 0 && k >= 0 && j >= 0 && i < N && k < N && j < L && cells[(k * N + i) * L + j] === 1 || SK.train.full(x, y, z);
    };
    return {
      full,
      // How far the lens can back away from (x, y, z) along (dx, dy, dz), up to `most`, before it meets something.
      reach(x, y, z, dx, dy, dz, most) {
        // A beam as wide as the head it has to show, so the lens never peers through a gap between two awnings.
        const flat = Math.hypot(dx, dz) || 1, sx = dz / flat * 0.38, sz = -dx / flat * 0.38;
        for (let s = 0.8; s <= most + 0.3; s += CELL * 0.5) {
          const px = x + dx * s, py = y + dy * s, pz = z + dz * s;
          if (full(px, py, pz) || full(px, py + 0.35, pz) || full(px, py - 0.3, pz) || full(px + sx, py, pz + sz) || full(px - sx, py, pz - sz)) return Math.max(0.9, s - 0.45);
        }
        return most;
      }
    };
  };
  SK.cover = { create };
})();
