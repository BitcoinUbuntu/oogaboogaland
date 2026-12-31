// What a hand does to the thing it holds: how deep the flesh goes in, and a search for a grip that touches without going in.
// For the console of tools/poses/index.html, and for figures from Blender only. `SK.cast.CAST[id].lie` gives the tool's own frame.
(() => {
  "use strict";
  const SK = window.SK, F = SK.kit.FLOATS;
  // Points on the skin of one hand (corners, middles of edges and of faces) in the tool's own frame, each with its bone's name.
  const lists = new Map();
  const list = (p, side) => {
    const key = p.id + side; if (lists.has(key)) return lists.get(key);
    const g = p.flesh.geometry, M = p.flesh.model, hand = new RegExp("(finger|wrist).*\\." + side + "$"), name = v => { let b = 0; for (let a = 1; a < 4; a++) if (g.skin[v * 8 + 4 + a] > g.skin[v * 8 + 4 + b]) b = a; return M.names[g.skin[v * 8 + b]]; }, out = [], used = new Set();
    for (let i = 0; i < g.index.length; i += 3) { const t = [g.index[i], g.index[i + 1], g.index[i + 2]], n = name(t[0]); if (M.pieces.body.parts[g.data[t[0] * F + 10]] !== "Arms" || !hand.test(n)) continue;
      for (const s of [[t[0]], [t[1]], [t[2]], [t[0], t[1]], [t[1], t[2]], [t[2], t[0]], t]) { const k = [...s].sort().join(); if (!used.has(k)) { used.add(k); out.push([n, s]); } } }
    lists.set(key, out); return out;
  };
  const skin = (p, side, lie = SK.cast.CAST[p.id].lie[side] || SK.cast.CAST[p.id].lie) => {
    const g = p.flesh.geometry, b = p.flesh.bones, w = p.flesh.at("wrist." + side) * 12, turn = v => [0, 1, 2].map(r => b[w + r * 4] * v[0] + b[w + r * 4 + 1] * v[1] + b[w + r * 4 + 2] * v[2]), A = [0, 4, 8].map(k => turn(lie.slice(k, k + 3))), o = turn(lie.slice(12, 15)).map((x, r) => x + b[w + r * 4 + 3]), seen = new Map();
    const at = v => { let X = seen.get(v); if (X) return X; X = [0, 0, 0]; for (let a = 0; a < 4; a++) { const k = g.skin[v * 8 + 4 + a] / 255, B = g.skin[v * 8 + a] * 12; if (k) for (let r = 0; r < 3; r++) X[r] += k * (b[B + r * 4] * g.data[v * F] + b[B + r * 4 + 1] * g.data[v * F + 1] + b[B + r * 4 + 2] * g.data[v * F + 2] + b[B + r * 4 + 3]); } seen.set(v, X); return X; };
    return list(p, side).map(([n, s]) => { const d = [0, 1, 2].map(r => s.reduce((t, v) => t + at(v)[r], 0) / s.length - o[r]); return [n, A.map(a => d[0] * a[0] + d[1] * a[1] + d[2] * a[2])]; });
  };
  // Signed distance: below 0 is inside. A box by its half sizes; a rod along z by [z, radius] rings.
  const box = h => q => { const d = q.map((x, i) => Math.abs(x) - h[i]), out = Math.hypot(...d.map(x => Math.max(0, x))); return out || Math.max(...d); };
  const rod = R => q => { const z = q[2], r = Math.hypot(q[0], q[1]), a = R[0][0], b = R[R.length - 1][0]; let k = R[0][1]; for (let i = 1; i < R.length; i++) if (z >= R[i - 1][0]) k = R[i - 1][1] + (R[i][1] - R[i - 1][1]) * Math.min(1, (z - R[i - 1][0]) / (R[i][0] - R[i - 1][0] || 1)); const e = Math.max(a - z, z - b), d = r - k; return e > 0 && d > 0 ? Math.hypot(e, d) : Math.max(e, d); };
  // Any tool as it is drawn: the distance to its nearest face, below 0 where the faces close round the point.
  const mesh = (id, tool, side) => {
    const g = window.poses.people[id].flesh.model.pieces[tool].geometry, L = SK.cast.CAST[id].lie[side] || SK.cast.CAST[id].lie, P = v => { const d = [0, 1, 2].map(k => g.data[v * F + k] - L[12 + k]); return [0, 4, 8].map(k => d[0] * L[k] + d[1] * L[k + 1] + d[2] * L[k + 2]); }, T = [];
    for (let i = 0; i < g.index.length; i += 3) T.push([P(g.index[i]), P(g.index[i + 1]), P(g.index[i + 2])]);
    const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
    const edge = (q, a, b) => { const d = sub(b, a), t = Math.max(0, Math.min(1, dot(sub(q, a), d) / (dot(d, d) || 1))); return Math.hypot(q[0] - a[0] - d[0] * t, q[1] - a[1] - d[1] * t, q[2] - a[2] - d[2] * t); };
    return q => { let best = 9, wind = 0; for (const [a, b, c] of T) {
      const n = cross(sub(b, a), sub(c, a)), l = Math.hypot(...n); if (l < 1e-12) continue;
      const A = sub(a, q), B = sub(b, q), C = sub(c, q), x = Math.hypot(...A), y = Math.hypot(...B), z = Math.hypot(...C); wind += 2 * Math.atan2(dot(A, cross(B, C)), x * y * z + dot(A, B) * z + dot(B, C) * x + dot(C, A) * y);
      const w = sub(q, a), h = dot(w, n) / l, f = [w[0] - n[0] / l * h, w[1] - n[1] / l * h, w[2] - n[2] / l * h], g1 = dot(cross(sub(b, a), f), n), g2 = dot(cross(sub(c, b), sub(f, sub(b, a))), n), g3 = dot(cross(sub(a, c), sub(f, sub(c, a))), n);
      best = Math.min(best, g1 >= 0 && g2 >= 0 && g3 >= 0 ? Math.abs(h) : Math.min(edge(q, a, b), edge(q, b, c), edge(q, c, a))); }
      return Math.abs(wind) > Math.PI * 2 ? -best : best; };
  };
  // The nearest each finger comes, in millimetres. Below 0 it is inside.
  const near = (p, side, shape, lie) => { const out = {}; for (const [n, q] of skin(p, side, lie)) { const d = shape(q) * 1000; if (!(out[n] <= d)) out[n] = +d.toFixed(1); } return out; };
  window.grip = { skin, box, rod, mesh, near };
})();
