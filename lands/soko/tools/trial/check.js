// Finds flesh poking through flesh. Every point of a hand or forearm is tested against the other arm, the body and the head:
// a point is inside a surface when the surface wraps right round it (its winding number), and its depth is the way out.
(() => {
  "use strict";
  const SK = window.SK, F = SK.kit.FLOATS;
  // Geometry and a world matrix to a bag of points and triangles.
  const solid = parts => {
    const P = [], I = [];
    for (const [g, m] of parts) {
      const off = P.length / 3, d = g.data;
      for (let i = 0; i < d.length; i += F) for (let k = 0; k < 3; k++) P.push(m ? m[k] * d[i] + m[4 + k] * d[i + 1] + m[8 + k] * d[i + 2] + m[12 + k] : d[i + k]);
      for (const i of g.index) I.push(off + i);
    }
    const lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9];
    for (let i = 0; i < P.length; i++) { const k = i % 3; lo[k] = Math.min(lo[k], P[i]); hi[k] = Math.max(hi[k], P[i]); }
    return { P: new Float32Array(P), I: new Uint32Array(I), lo, hi };
  };
  const winding = (s, x, y, z) => {
    let w = 0; const P = s.P, I = s.I;
    for (let i = 0; i < I.length; i += 3) {
      const a = I[i] * 3, b = I[i + 1] * 3, c = I[i + 2] * 3;
      const ax = P[a] - x, ay = P[a + 1] - y, az = P[a + 2] - z, bx = P[b] - x, by = P[b + 1] - y, bz = P[b + 2] - z, cx = P[c] - x, cy = P[c + 1] - y, cz = P[c + 2] - z;
      const la = Math.hypot(ax, ay, az), lb = Math.hypot(bx, by, bz), lc = Math.hypot(cx, cy, cz);
      const det = ax * (by * cz - bz * cy) - ay * (bx * cz - bz * cx) + az * (bx * cy - by * cx);
      w += 2 * Math.atan2(det, la * lb * lc + (ax * bx + ay * by + az * bz) * lc + (bx * cx + by * cy + bz * cz) * la + (cx * ax + cy * ay + cz * az) * lb);
    }
    return Math.abs(w) / (4 * Math.PI);
  };
  // Distance to the nearest triangle, by its corners, edges and face.
  const gap = (s, x, y, z) => {
    let best = 1e9; const P = s.P, I = s.I;
    for (let i = 0; i < I.length; i += 3) {
      const a = I[i] * 3, b = I[i + 1] * 3, c = I[i + 2] * 3, ax = P[a], ay = P[a + 1], az = P[a + 2];
      const e0x = P[b] - ax, e0y = P[b + 1] - ay, e0z = P[b + 2] - az, e1x = P[c] - ax, e1y = P[c + 1] - ay, e1z = P[c + 2] - az, vx = x - ax, vy = y - ay, vz = z - az;
      const d00 = e0x * e0x + e0y * e0y + e0z * e0z, d01 = e0x * e1x + e0y * e1y + e0z * e1z, d11 = e1x * e1x + e1y * e1y + e1z * e1z, d20 = vx * e0x + vy * e0y + vz * e0z, d21 = vx * e1x + vy * e1y + vz * e1z, den = d00 * d11 - d01 * d01;
      if (den < 1e-16) continue;
      let u = (d11 * d20 - d01 * d21) / den, v = (d00 * d21 - d01 * d20) / den;
      if (u < 0) { u = 0; v = Math.min(1, Math.max(0, d21 / d11)); } else if (v < 0) { v = 0; u = Math.min(1, Math.max(0, d20 / d00)); } else if (u + v > 1) { const k = Math.min(1, Math.max(0, ((d11 - d01) + d20 - d21) / (d00 + d11 - 2 * d01))); u = k; v = 1 - k; u = Math.min(1, Math.max(0, u)); }
      best = Math.min(best, Math.hypot(vx - u * e0x - v * e1x, vy - u * e0y - v * e1y, vz - u * e0z - v * e1z));
    }
    return best;
  };
  // The deepest point of `a` inside `b`, in millimetres.
  const depth = (a, b) => {
    let worst = 0;
    for (let k = 0; k < 3; k++) if (a.lo[k] > b.hi[k] || b.lo[k] > a.hi[k]) return 0;
    const P = a.P;
    for (let i = 0; i < P.length; i += 3) {
      const x = P[i], y = P[i + 1], z = P[i + 2];
      if (x < b.lo[0] || y < b.lo[1] || z < b.lo[2] || x > b.hi[0] || y > b.hi[1] || z > b.hi[2]) continue;
      if (winding(b, x, y, z) > 0.5) worst = Math.max(worst, gap(b, x, y, z) * 1000);
    }
    return worst;
  };
  SK.poke = { solid, depth };
})();
