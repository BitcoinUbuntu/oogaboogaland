// The country round the market: a dry plain, rolling hills, flat-topped acacias, one great mountain with old snow on it, seen as
// from Amboseli, its broken neighbour on the left, and across from it the town where the market's people live, up its own hill. Drawn in the round, so it takes the day's light and the night like everything else.
(() => {
  "use strict";
  const SK = window.SK = window.SK || {};
  const { hex, TAU, node, add, random, clamp, lerp, smooth } = SK.math;
  const G = SK.marketProps;
  // The mountain: which way it lies from the middle of the market, how far off, how high.
  const PEAK = { a: -2.02, r: 296, h: 86 };
  PEAK.x = Math.cos(PEAK.a) * PEAK.r; PEAK.z = Math.sin(PEAK.a) * PEAK.r;

  // The town, and the road to it from the gap in the north wall.
  const TOWN = { x: 80, z: -146 }, ROAD = [[27, -50], [27.5, -58], [33, -72], [47, -86], [50, -101], [63, -112], [84, -119], [88, -130], [72, -140], [66, -152], [80, -162], [100, -167]];

  const cells = new Map(), corner = (i, j) => { const k = (i + 500) * 1009 + j + 500; let v = cells.get(k); if (v === undefined) cells.set(k, v = random(k * 17 + 3)()); return v; };
  const noise = (x, z) => { const i = Math.floor(x), j = Math.floor(z), u = x - i, v = z - j, a = u * u * (3 - 2 * u), b = v * v * (3 - 2 * v); return lerp(lerp(corner(i, j), corner(i + 1, j), a), lerp(corner(i, j + 1), corner(i + 1, j + 1), a), b); };

  // How high the plain and its hills stand at a place: flat under the town, rolling behind it, higher further off.
  const wild = (x, z) => {
    const r = Math.hypot(x, z), near = smooth(84, 150, r), far = smooth(150, 255, r);
    return near * (3 + 17 * Math.pow(noise(x / 46 + 9, z / 46 + 4), 1.3) + 5 * noise(x / 17, z / 17)) + far * (6 + 40 * Math.pow(noise(x / 74 + 31, z / 74 + 17), 1.5)) - (1 - near) * 0.4;
  };
  const ground = (x, z) => {
    const d = Math.hypot(x - TOWN.x, z - TOWN.z), k = smooth(96, 50, d); if (!k) return wild(x, z);
    const r = Math.hypot(x, z); return lerp(wild(x, z), 5 + 36 * smooth(104, 196, r) + 3 * noise(x / 19 + 5, z / 19 + 5), k * smooth(84, 112, r));
  };
  // The mountain, by the way round it and the distance from its middle: a broad cone, hollow-sided, its top cut off flat.
  const rise = (t, d) => {
    const gully = Math.abs(Math.sin(t * 6.5 + noise(Math.cos(t) * 3 + 8, Math.sin(t) * 3 + 8) * 6)), out = smooth(36, 80, d) * (1 - smooth(120, 190, d));
    const cone = d < 34 ? 1 - 0.05 * (d / 34) * (d / 34) : 0.95 * (0.72 * Math.exp(-(d - 34) / 46) + 0.28 * Math.exp(-(d - 34) / 120));
    return PEAK.h * cone * (1 - out * 0.17 * gully) + smooth(16, 0, Math.abs(d - 24)) * 4 * noise(Math.cos(t) * 4 + 20, Math.sin(t) * 4 + 20);
  };

  // A net of points into faces, each face one flat colour, the light running smoothly over them.
  const net = (g, rows, cols, at, paint, ink) => {
    const p = [], up = []; for (let i = 0; i <= rows; i++) for (let j = 0; j <= cols; j++) p.push(at(i, j));
    const id = (i, j) => i * (cols + 1) + j, wrap = j => (j + cols) % cols;
    for (let i = 0; i <= rows; i++) for (let j = 0; j <= cols; j++) {
      const a = p[id(Math.max(0, i - 1), j)], b = p[id(Math.min(rows, i + 1), j)], c = p[id(i, wrap(j - 1))], e = p[id(i, wrap(j + 1))];
      const u = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], v = [e[0] - c[0], e[1] - c[1], e[2] - c[2]]; let n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]]; const s = (n[1] < 0 ? -1 : 1) / Math.hypot(...n); up.push(n.map(q => q * s));
    }
    const face = q => {
      const m = [0, 1, 2].map(k => (p[q[0]][k] + p[q[1]][k] + p[q[2]][k]) / 3), c = paint(m[0], m[1], m[2]); if (!c) return;
      const [a, b, e] = q.map(k => g.v(...p[k], ...up[k], c, ink)), A = p[q[0]], B = p[q[1]], E = p[q[2]];
      (B[2] - A[2]) * (E[0] - A[0]) - (B[0] - A[0]) * (E[2] - A[2]) > 0 ? g.tri(a, b, e) : g.tri(a, e, b);
    };
    for (let i = 0; i < rows; i++) for (let j = 0; j < cols; j++) { const a = id(i, j), b = id(i, j + 1), c = id(i + 1, j), e = id(i + 1, j + 1); if ((i + j) % 2) { face([a, b, c]); face([b, e, c]); } else { face([a, b, e]); face([a, e, c]); } }
  };

  const ROWS = 34, COLS = 230, reach = i => 80 * Math.pow(330 / 80, i / ROWS);
  // The same height, but on the flat faces the land is really drawn with.
  const net0 = (i, j) => { const a = TAU * j / COLS, r = reach(i), x = Math.cos(a) * r, z = Math.sin(a) * r; return [x, ground(x, z), z]; };
  const height = (x, z) => {
    const r = Math.hypot(x, z); if (r < 80) return 0;
    const u = (Math.atan2(z, x) / TAU + 1) % 1 * COLS, j = Math.floor(u), i = Math.min(ROWS - 1, Math.floor(Math.log(r / 80) / Math.log(330 / 80) * ROWS));
    for (let q = i - 1; q <= i + 1; q++) { if (q < 0 || q >= ROWS) continue; const a = net0(q, j), b = net0(q, j + 1), c = net0(q + 1, j), e = net0(q + 1, j + 1);
      for (const [A, B, E] of (q + j) % 2 ? [[a, b, c], [b, e, c]] : [[a, b, e], [a, e, c]]) { const D = (B[2] - E[2]) * (A[0] - E[0]) + (E[0] - B[0]) * (A[2] - E[2]), s = ((B[2] - E[2]) * (x - E[0]) + (E[0] - B[0]) * (z - E[2])) / D, t = ((E[2] - A[2]) * (x - E[0]) + (A[0] - E[0]) * (z - E[2])) / D; if (s > -0.001 && t > -0.001 && s + t < 1.001) return Math.max(0, s * A[1] + t * B[1] + (1 - s - t) * E[1]); } }
    return Math.max(0, ground(x, z));
  };

  // The town: homes climbing the hill in rows that look down on the market, close in the middle and thinning out, and the road up to them.
  const town = ({ root, put, P, lamp }, rnd) => {
    const kit = SK.kit, K = "farTown", walls = ["#f0d9a8", "#e8a05a", "#e07a5a", "#7fbdb2", "#f4ead2", "#d98a9a", "#c9b04a", "#a9c4d6", "#c96a4a", "#e6c79c"], tins = ["#a8523a", "#b9673f", "#8c9fab", "#7a4a3a", "#6f8f9a", "#c98a4a"];
    const road = []; for (let i = 0; i < ROAD.length - 1; i++) { const p = k => ROAD[clamp(i + k, 0, ROAD.length - 1)], [a, b, c, d] = [p(-1), p(0), p(1), p(2)], n = Math.ceil(Math.hypot(c[0] - b[0], c[1] - b[1]) / 1.6); for (let s = 0; s < n; s++) { const t = s / n; road.push([0, 1].map(q => 0.5 * (2 * b[q] + (c[q] - a[q]) * t + (2 * a[q] - 5 * b[q] + 4 * c[q] - d[q]) * t * t + (3 * b[q] - a[q] - 3 * c[q] + d[q]) * t * t * t))); } }
    const way = G.raw(), sand = hex("#efbd7c"); let last = null;
    road.forEach(([x, z], i) => { const a = road[Math.max(0, i - 1)], b = road[Math.min(road.length - 1, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, dx = (b[0] - a[0]) / l, dz = (b[1] - a[1]) / l, w = 2.6 - 0.7 * i / road.length; const e = [-1, 0, 1].map(s => { const u = x - dz * s * w, v = z + dx * s * w; return way.v(u, height(u, v) + (Math.hypot(u, v) < 78 ? 0.03 : 0.35), v, 0, 1, 0, sand, 2); }); if (last) for (const s of [0, 1]) way.quad(last[s], last[s + 1], e[s + 1], e[s]); last = e; });
    add(root, node({ geometry: way.done(), fixed: true, castShadow: false }));
    // Two dozen homes, each used a few times. They stand on a deep foot, because the hill falls away in front.
    const home = i => {
      const r = random(i * 31 + 5), two = i % 3 === 0, w = 5 + r() * 3.4, d = 5 + r() * 2, h = two ? 5.6 + r() : 3.1 + r() * 0.6, k = kit.mesh(), c = walls[i % 10], trim = i % 2 ? "#fff1d6" : "#6a3a4a", tin = tins[i % 6];
      k.box({ size: [w, h + 5, d], at: [0, h / 2 - 2.5, 0], color: c }).box({ size: [w + 0.1, 5.8, d + 0.1], at: [0, -2.1, 0], color: tins[(i + 1) % 6] });
      if (i % 4 === 1) { k.box({ size: [w + 0.4, 0.3, d + 0.4], at: [0, h + 0.1, 0], color: trim }); if (i % 8 === 1) k.cyl({ r: 0.6, h: 1.3, at: [w * 0.22, h + 0.9, 0], sides: 8, color: "#2a2f45" }); }
      else if (i % 4 === 3) k.box({ size: [w + 0.9, 0.18, d + 1.2], at: [0, h + 0.45, 0], rot: [0.14, 0, 0], color: tin });
      else k.plate({ outline: [[-d / 2 - 0.6, 0], [d / 2 + 0.6, 0], [0, 1.5 + r() * 0.5]], depth: w + 0.7, at: [0, h, 0], rot: [0, Math.PI / 2, 0], color: tin });
      const n = Math.round(w / 2), lit = "#ffcf6b"; for (let f = 0; f < (two ? 2 : 1); f++) for (let q = 0; q < n; q++) { const x = -w / 2 + (q + 0.5) * w / n; if (!f && q === i % n) { k.box({ size: [0.95, 2.1, 0.1], at: [x, 1.85, d / 2 + 0.03], color: tins[(i + 3) % 6] }); continue; } const on = r() < 0.6; k.box({ size: [0.95, 0.95, 0.1], at: [x, 2.15 + f * 2.8, d / 2 + 0.03], color: on ? lit : "#4a3560", glow: on ? 2 : 0 }); }
      return k.done();
    };
    const homes = Array.from({ length: 24 }, (_, i) => home(i)), nearRoad = (x, z, m) => road.some(([a, b]) => Math.hypot(a - x, b - z) < m), marks = [[84, -141, 7], [57, -138, 6]];
    let n = 0;
    for (let r = 114; r < 222; r += 9.4) for (let a = -1.52; a < -0.66; a += (9.6 + rnd() * 2.2) / r) {
      const q = r + (rnd() - 0.5) * 2.6, x = Math.cos(a) * q, z = Math.sin(a) * q, d = Math.hypot(x - TOWN.x, z - TOWN.z);
      if (rnd() > smooth(74, 30, d) * 1.15 || nearRoad(x, z, 6) || marks.some(m => Math.hypot(m[0] - x, m[1] - z) < m[2])) continue;
      put(homes[(n * 7 + 3) % 24], x, height(x, z) + 0.3, z, Math.atan2(-x, -z) + (rnd() - 0.5) * 0.35, 1, null, K); n++;
      if (rnd() < 0.2) { const u = x + 5, v = z + 2; if (!nearRoad(u, v, 4)) put(G.clump(1.8, 0.8, "#5da447", "#2f6d43", 1 + n % 3, 9), u, height(u, v) + 1.8, v, a, 1, null, K); }
    }
    // What a town is known by from far off: a church tower, a minaret and a water tank on legs.
    { const k = kit.mesh(); k.box({ size: [7, 11, 13], at: [0, 2.5, -4], color: "#f4ead2" }).plate({ outline: [[-4.2, 0], [4.2, 0], [0, 3.4]], depth: 13.6, at: [0, 8, -4], color: "#a8523a" }).box({ size: [3.4, 20, 3.4], at: [0, 6, 3.6], color: "#fff6e6" }).lathe({ points: [[2.7, 0], [0.05, 6]], at: [0, 16, 3.6], sides: 8, color: "#a8523a" }).box({ size: [1.1, 2, 0.12], at: [0, 13, 5.34], color: "#ffcf6b", glow: 2 }).box({ size: [1.5, 2.8, 0.12], at: [0, 1.7, 5.34], color: "#7a4a3a" }); put(k.done(), 84, height(84, -141), -141, -0.52, 1, null, K); }
    { const k = kit.mesh(); k.box({ size: [9, 9, 8], at: [0, 1.5, -2], color: "#f0d9a8" }).ball({ r: 2.8, at: [0, 6.2, -2], sides: 14, rings: 8, color: "#3f9c8c" }).cyl({ r: 1.0, h: 19, at: [4.6, 6, 2.6], sides: 10, color: "#fff6e6" }).cyl({ r: 1.5, h: 0.5, at: [4.6, 13, 2.6], sides: 10, color: "#3f9c8c" }).ball({ r: 1.15, squash: 1.35, at: [4.6, 16, 2.6], sides: 10, rings: 7, color: "#3f9c8c" }).box({ size: [1.6, 2.8, 0.12], at: [0, 1.8, 2.04], color: "#3f6f6a" }); for (const x of [-2.8, 2.8]) k.box({ size: [1, 1.6, 0.12], at: [x, 2.6, 2.04], color: "#ffcf6b", glow: 2 }); put(k.done(), 57, height(57, -138), -138, -0.39, 1, null, K); }
    { const k = kit.mesh(); for (const x of [-1.6, 1.6]) for (const z of [-1.6, 1.6]) k.box({ size: [0.3, 13, 0.3], at: [x, 4.5, z], color: "#8a5a4a" }); k.cyl({ r: 2.8, h: 3.6, at: [0, 12.6, 0], sides: 14, color: "#3aa7d8" }).lathe({ points: [[3.1, 0], [0.05, 1.5]], at: [0, 14.4, 0], sides: 14, color: "#a8523a" }); put(k.done(), 104, height(104, -158), -158, 0, 1, null, K); }
    // Lamps along the road, so at night it still leads there.
    const post = kit.mesh().cyl({ r: 0.09, h: 5, at: [0, 2.5, 0], sides: 5, color: "#4a3560" }).box({ size: [0.9, 0.1, 0.1], at: [0.4, 5, 0], color: "#4a3560" }).ball({ r: 0.3, at: [0.8, 4.85, 0], sides: 7, rings: 5, color: "#fff0b8", glow: 2 }).done();
    for (let i = 8; i < road.length - 2; i += 8) { const [x, z] = road[i], [u, v] = road[i + 1], l = Math.hypot(u - x, v - z), px = x - (v - z) / l * 3.3, pz = z + (u - x) / l * 3.3; put(post, px, height(px, pz), pz, Math.atan2(-(z - pz), x - px), 1, null, K); }
    // Where the market ends: a pole across the road, and a sign.
    { const k = kit.mesh(), y = 1.05; for (const x of [-4.9, 4.9]) k.box({ size: [0.9, 1.5, 0.5], at: [x, 0.75, 0], color: "#d98a5a" }).box({ size: [1.1, 0.16, 0.7], at: [x, 1.56, 0], color: "#fff1d6" }); for (const x of [-3.3, 3.3]) k.box({ size: [0.2, 1.25, 0.2], at: [x, 0.62, 0], color: "#4a3560" });
      for (let i = 0; i < 9; i++) k.box({ size: [0.8, 0.13, 0.13], at: [-3.2 + i * 0.8, y, 0.17], color: i % 2 ? "#fff1d6" : "#d8432e" }); k.box({ size: [0.5, 0.5, 0.4], at: [-3.75, y, 0.17], color: "#5a5564" }); put(k.done(), 27, 0, -43.2, 0, 1, null, "gateTown");
      const s = kit.mesh(); for (const x of [-1, 1]) s.box({ size: [0.12, 2.9, 0.12], at: [x, 1.45, -0.08], color: "#6a4632" }); s.box({ size: [2.5, 1.12, 0.08], at: [0, 2.3, 0], color: "#1d1026" }).picture({ patch: P.town, w: 2.4, at: [0, 2.3, 0.05] }); put(s.done(), 32.6, 0, -41.4, -0.3, 1, { glow: 0.2 }, "gateTown"); lamp(31.8, 2.9, -40, 5.5, 1, 0.7, 0.4); }
    return { road, nearRoad };
  };

  const build = tools => {
    const { root, put } = tools;
    const rnd = random(4711), gold = ["#d9a552", "#cf9546", "#c98a4c"].map(hex), green = ["#8f9a4a", "#7c9048"].map(hex), blue = ["#8b8a6c", "#7f8a78"].map(hex);
    const land = G.raw();
    net(land, ROWS, COLS, net0, (x, y, z) => {
      const n = noise(x / 34 + 60, z / 34 + 60), r = Math.hypot(x, z), set = r > 215 ? blue : n > 0.6 ? green : gold; return set[Math.floor(noise(x / 40 + 90, z / 40 + 90) * set.length * 0.999)];
    }, 9);
    // The mountain: forest at its foot, moor, bare rock, then snow whose edge runs down the gullies.
    const wood = hex("#6f8458"), moor = hex("#a08a6a"), rock = hex("#8d7484"), bare = hex("#7a6480"), snow = hex("#fdf6ea");
    const big = G.raw(); net(big, 30, 132, (i, j) => { const t = TAU * j / 132, d = i < 6 ? 5.7 * i : 34 + 175 * Math.pow((i - 6) / 24, 1.4); return [PEAK.x + Math.cos(t) * d, rise(t, d) - 2, PEAK.z + Math.sin(t) * d]; }, (x, y, z) => {
      const t = Math.atan2(z - PEAK.z, x - PEAK.x), tongue = noise(Math.cos(t) * 9 + 40, Math.sin(t) * 9 + 40), k = y / PEAK.h; return k > 0.84 - 0.36 * Math.pow(tongue, 1.4) ? snow : k > 0.56 ? bare : k > 0.36 ? rock : k > 0.2 ? moor : wood;
    }, 13);
    // Its older neighbour: worn down to teeth.
    const side = PEAK.a - 0.42, cx = Math.cos(side) * 285, cz = Math.sin(side) * 285; net(big, 18, 84, (i, j) => { const t = TAU * j / 84, d = 120 * Math.pow(i / 18, 1.4), teeth = smooth(44, 8, d) * 22 * (noise(Math.cos(t) * 2.4 + d / 7 + 70, Math.sin(t) * 2.4 + d / 7 + 70) - 0.35); return [cx + Math.cos(t) * d, 56 * Math.exp(-d / 46) + teeth - 2, cz + Math.sin(t) * d]; }, (x, y) => y > 40 ? bare : y > 24 ? rock : y > 13 ? moor : wood, 14);
    add(root, node({ geometry: land.done(), fixed: true, castShadow: false }), node({ geometry: big.done(), fixed: true, castShadow: false }));

    const { nearRoad } = town(tools, random(91));

    // Acacias on the plain and along the hills, and a few clumps of bush.
    const kinds = [1, 2, 3, 4].map(s => G.acacia(6 + s * 0.6, s % 2 ? "#7fae45" : "#93a94a", "#4a7a3a", s)), bush = [G.clump(1.6, 0.6, "#7d9a48", "#4d7040", 3, 9), G.clump(1.3, 0.7, "#a59a4c", "#75703e", 5, 9)];
    for (let i = 0; i < 150; i++) {
      const a = rnd() * TAU, r = 90 + Math.pow(rnd(), 0.8) * 105, x = Math.cos(a) * r, z = Math.sin(a) * r, tree = i % 5 < 3;
      if (nearRoad(x, z, 7) || Math.hypot(x - TOWN.x, z - TOWN.z) < 66) continue;
      (SK.ours.inFlats(x, z, 6) ? () => {} : put)(tree ? kinds[i % 4] : bush[i % 2], x, height(x, z) - (tree ? 0.15 : -0.5), z, a, (tree ? 1.0 : 1.2) + rnd() * 0.9, null, "far" + Math.floor(a / TAU * 6));
    }
  };

  SK.land = { build, ground };
})();
