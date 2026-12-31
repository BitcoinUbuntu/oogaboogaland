// The dream in the market's own look: what PoWBoT sees before its eyes are switched on, drawn live by the same pen as everything
// else (js/ink.js). Four scenes, one for each line of the first node: rain on the lid; the days that go over, the water and the
// journey; the lid dragged off, and then nothing; and Ziada over the bench. js/mind.js says when each begins.
// The first two are a crate of their own; the last two are the real market, with the crate set down before Ziada's shop.
(() => {
  "use strict";
  const SK = window.SK, { clamp, lerp, smooth, random, vec, node, add, mat4, TAU } = SK.math, M = SK.kit.mesh, PI = Math.PI;

  // ================= The crate =================
  // Metres, from the middle of its floor. We lie at the +z end and look along -z, a little up.
  const W = 1.5, H = 1.06, D = 1.7, T = 0.024, WOOD = ["#b9794a", "#9c6440", "#c98f5c", "#875538", "#ae6d45", "#a57f60"], DEEP = ["#8d5835", "#764a2f", "#a06c42", "#643d28", "#865132", "#7d5e48"], PALE = "#deb07c", GRAIN = "#6b3f2a", RUST = "#7c3d22";
  // One board, x along it, y across it, its good side facing +z. `ends`: 0 sawn off straight, 1 torn.
  const board = (k, { long, wide, at, rot, seed, ends = [0, 0], nails = [1, 1] }) => {
    const rnd = random(seed * 97 + 5), x = long / 2, y = wide / 2, tone = Math.floor(rnd() * WOOD.length), c = WOOD[tone], deep = DEEP[tone], edge = [], n = Math.max(2, Math.round(long / 0.22));
    const torn = (s, up) => { const m = Math.max(5, Math.round(wide / 0.022)), p = []; for (let i = 1; i < m; i++) { const t = i / m * 2 - 1, spike = i % 2 ? 0.02 + rnd() * 0.075 : -0.03 - rnd() * 0.02; p.push([s * (x + spike), t * y * (up ? 1 : -1)]); } return p; };
    for (let i = 0; i <= n; i++) edge.push([lerp(-x, x, i / n), -y + (i % n ? rnd() * 0.004 : 0)]);
    if (ends[1]) edge.push(...torn(1, true));
    for (let i = n; i >= 0; i--) edge.push([lerp(-x, x, i / n), y - (i % n ? rnd() * 0.004 + (rnd() < 0.13 ? 0.010 : 0) : 0)]);
    if (ends[0]) edge.push(...torn(-1, false));
    const b = M().plate({ outline: edge, depth: T, color: c });
    // Worn: the lower edge a deeper tone, where damp has sat; a pale rubbed lip above; stains, and splits running in from the ends.
    const z = T / 2 + 0.0012, soak = [], low = [];
    for (let i = 0; i <= n * 2; i++) { const u = lerp(-x + 0.002, x - 0.002, i / n / 2); soak.push(-y + wide * (0.13 + 0.10 * Math.sin(i * 1.7 + seed) * rnd() + rnd() * 0.05)); low.push(u); }
    if (!ends[0] && !ends[1]) for (let i = 0; i < n * 2; i++) b.face({ color: deep, ink: false, points: [[low[i], -y + 0.005, z - 0.0004], [low[i + 1], -y + 0.005, z - 0.0004], [low[i + 1], soak[i + 1], z - 0.0004], [low[i], soak[i], z - 0.0004]] });
    for (let i = 0; i < 1 + long * 1.6; i++) { const a = (rnd() - 0.5) * long * 0.8, l = 0.04 + rnd() * 0.16; if (Math.abs(a) + l < x - 0.09) b.face({ color: PALE, ink: false, points: [[a, y - 0.013, z], [a + l * 0.5, y - 0.0155, z], [a + l, y - 0.013, z], [a + l * 0.5, y - 0.0095, z]] }); }
    if (rnd() < 0.4) { const sx = (rnd() - 0.5) * long * 0.7, sy = (rnd() - 0.5) * wide * 0.3, r = 0.03 + rnd() * 0.045, p = []; if (Math.abs(sx) + r * 2 < x - 0.09) { for (let k = 0; k < 12; k++) { const a = k / 12 * TAU, q = 0.8 + rnd() * 0.35; p.push([sx + Math.cos(a) * r * 1.9 * q, sy + Math.sin(a) * Math.min(r, wide * 0.22) * q, z - 0.0002]); } b.face({ color: deep, ink: false, points: p }); } }
    for (const s of [-1, 1]) if (!ends[s < 0 ? 0 : 1] && rnd() < 0.6) { const l = 0.07 + rnd() * 0.16, v = (rnd() - 0.5) * wide * 0.5, p = [[s * x * 0.999, v - 0.0045, z], [s * (x - l * 0.5), v - 0.003 + 0.004, z], [s * (x - l), v + 0.006, z], [s * (x - l * 0.5), v + 0.0055, z], [s * x * 0.999, v + 0.0045, z]]; b.face({ color: "#3a211a", ink: false, points: s > 0 ? p.reverse() : p }); }
    // A few strokes of grain, a knot here and there, and the nails, each with its run of rust.
    let gy = -y + 0.02;
    while ((gy += 0.018 + rnd() * 0.03) < y - 0.015) {
      const a = -x + 0.03 + rnd() * long * 0.55, l = long * (0.10 + rnd() * 0.32), e = Math.min(x - 0.03, a + l), h = 0.0016 + rnd() * 0.0016, w = (rnd() - 0.5) * 0.012;
      b.face({ color: GRAIN, ink: false, points: [[a, gy, z], [(a + e) / 2, gy + w - h, z], [e, gy + w * 0.4, z], [(a + e) / 2, gy + w + h, z]] });
    }
    if (rnd() < 0.6) { const kx = (rnd() - 0.5) * long * 0.7, ky = (rnd() - 0.5) * wide * 0.4; b.ball({ r: 0.020, squash: 0.12, at: [kx, ky, z], rot: [PI / 2, 0, 0], scale: [1.5, 1, 1], sides: 10, rings: 4, color: "#7d4a30" }).ball({ r: 0.009, squash: 0.2, at: [kx, ky, z + 0.002], rot: [PI / 2, 0, 0], scale: [1.4, 1, 1], sides: 8, rings: 3, color: "#54301f" }); }
    for (const s of [-1, 1]) if (nails[s < 0 ? 0 : 1]) for (const v of [-0.27, 0.27]) { const l = wide * (0.10 + rnd() * 0.16), nx = s * (x - 0.035), ny = v * wide; b.face({ color: RUST, ink: false, points: [[nx - 0.005, ny, z + 0.0003], [nx - 0.0015, Math.max(-y + 0.004, ny - l), z + 0.0003], [nx + 0.002, Math.max(-y + 0.004, ny - l * 0.9), z + 0.0003], [nx + 0.005, ny, z + 0.0003]] }); b.cyl({ r: 0.0065, h: 0.004, at: [s * (x - 0.035), v * wide, z], rot: [PI / 2, 0, 0], sides: 8, color: "#4b4754" }); }
    k.add(b.done(), { at, rot });
  };
  const HOLE = { x0: -0.17, x1: 0.20, y0: 0.545, y1: 0.80 };
  // Boards and gaps from one side to the other; each gap is handed to `gap` as a place the light comes in.
  const boards = () => {
    const gaps = [], walls = M(), lid = M(), z = -D / 2 - T / 2;
    let seed = 1;
    const rows = (h, list, each) => { let y = 0; list.forEach(([wide, gap], i) => { each(y + wide / 2, wide, i); y += wide; if (gap && y < h) gaps.push({ i, y, gap }); y += gap; }); };
    // The far wall, with the hole.
    let from = gaps.length;
    rows(H, [[0.185, 0.013], [0.17, 0.018], [0.165, 0.012], [0.12, 0.010], [0.125, 0.016], [0.224, 0]], (y, wide, i) => {
      if (i === 3 || i === 4) {
        const l = HOLE.x0 + (i === 3 ? 0.02 : -0.02), r = HOLE.x1 + (i === 3 ? -0.03 : 0.03);
        board(walls, { long: l + W / 2, wide, at: [(l - W / 2) / 2, y, z], seed: seed++, ends: [0, 1], nails: [1, 0] });
        board(walls, { long: W / 2 - r, wide, at: [(r + W / 2) / 2, y, z], seed: seed++, ends: [1, 0], nails: [0, 1] });
      } else board(walls, { long: W, wide, at: [0, y, z], seed: seed++ });
    });
    for (const g of gaps.splice(from)) gaps.push({ p: [-W / 2, g.y, -D / 2], u: [W, 0, 0], v: [0, g.gap, 0], n: [0, 0, -1] });
    gaps.push({ p: [HOLE.x0, HOLE.y0, -D / 2], u: [HOLE.x1 - HOLE.x0, 0, 0], v: [0, HOLE.y1 - HOLE.y0, 0], n: [0, 0, -1], hole: true });
    // The two sides, and the end behind us.
    for (const s of [-1, 1]) {
      from = gaps.length;
      rows(H, s < 0 ? [[0.2, 0.012], [0.17, 0.016], [0.2, 0.011], [0.19, 0.017], [0.24, 0]] : [[0.17, 0.015], [0.21, 0.011], [0.18, 0.018], [0.2, 0.012], [0.24, 0]], (y, wide) => board(walls, { long: D, wide, at: [s * (W / 2 + T / 2), y, 0], rot: [0, -s * PI / 2, 0], seed: seed++ }));
      for (const g of gaps.splice(from)) gaps.push({ p: [s * W / 2, g.y, -D / 2], u: [0, 0, D], v: [0, g.gap, 0], n: [s, 0, 0] });
    }
    from = gaps.length;
    rows(H, [[0.25, 0.01], [0.26, 0.01], [0.26, 0.01], [0.27, 0]], (y, wide) => board(walls, { long: W, wide, at: [0, y, D / 2 + T / 2], rot: [0, PI, 0], seed: seed++ })); gaps.length = from;
    // The floor, and a post in every corner.
    for (let i = 0; i < 6; i++) board(walls, { long: D, wide: W / 6 - 0.004, at: [-W / 2 + W / 6 * (i + 0.5), -T / 2, 0], rot: [-PI / 2, 0, -PI / 2], seed: seed++ });
    for (const x of [-1, 1]) for (const q of [-1, 1]) walls.box({ size: [0.05, H, 0.05], at: [x * (W / 2 - 0.025), H / 2, q * (D / 2 - 0.025)], color: "#8a5536" });
    // The lid: boards across, held by two battens.
    from = gaps.length; let x = -D / 2;
    for (const [wide, gap] of [[0.25, 0.017], [0.22, 0.012], [0.26, 0.022], [0.23, 0.013], [0.24, 0.018], [0.25, 0.013], [0.175, 0]]) {
      board(lid, { long: W + 0.06, wide, at: [0, H + T / 2 + 0.002, x + wide / 2], rot: [PI / 2, 0, 0], seed: seed++ }); x += wide;
      if (gap) gaps.push({ p: [-W / 2, H, x], u: [W, 0, 0], v: [0, 0, gap], n: [0, 1, 0], lid: true }); x += gap;
    }
    for (const q of [-0.42, 0.42]) lid.box({ size: [0.07, 0.022, D - 0.14], at: [q, H - 0.010, 0], color: "#8a5536" });
    return { walls: walls.done(), lid: lid.done(), gaps };
  };

  const MORNING = 0.17, SUN = [4.4, 3.3, 2.5, 2.0], WET = SUN.reduce((a, b) => a + b, 0), NIGHT = WET + 3.4, DAWN = NIGHT + 26; // seconds: each day, when the water comes, when the box is moved, and morning
  // `hear(water, ride)`, 0 to 1 each: what is to be heard of the water in the box and of the road under it.
  const create = ({ root: market, env: day, world, people, hear }) => {
    let built = null, name = null, t = 0, total = 0, still = false, ended = false;
    const cam = { position: vec(), target: vec(), fov: 0.95, near: 0.05, far: 420, fade: 0, blur: 0, roll: 0 }, env = SK.ink.createEnv(), hours = SK.ink.createEnv();
    const ziada = people.cast.ziada;
    env.sky = day; env.fine = 0.12;

    const build = () => {
      if (built) return built;
      const B = boards(), crate = node(), walls = node({ geometry: B.walls }), lid = node({ geometry: B.lid }), own = node(), rnd = random(12);
      add(crate, walls, lid);
      // What is seen through the cracks: one flat colour, as big as the world, and the few things that pass in front of it.
      const dome = node({ geometry: M().cloth({ nu: 20, nv: 12, color: "#ffffff", surface: (u, v) => { const a = u * TAU, e = (v - 0.5) * PI * 0.998; return [Math.sin(a) * Math.cos(e) * 34, Math.sin(e) * 34, Math.cos(a) * Math.cos(e) * 34]; } }).done(), castShadow: false, glow: 0.55, tint: [1, 1, 1] });
      const coin = (() => {
        const k = M().cyl({ r: 1.0, h: 0.10, sides: 48, color: "#eda32c", rot: [PI / 2, 0, 0], glow: 0.62 }).ring({ r: 0.93, tube: 0.055, sides: 48, around: 5, at: [0, 0, 0.05], color: "#d9822a", glow: 0.6 }).ring({ r: 0.70, tube: 0.022, sides: 40, around: 4, at: [0, 0, 0.055], color: "#d9822a", glow: 0.6 });
        for (let i = 0; i < 24; i++) k.box({ size: [0.05, 0.05, 0.012], at: [Math.cos(i / 24 * TAU) * 0.81, Math.sin(i / 24 * TAU) * 0.81, 0.052], rot: [0, 0, i / 24 * TAU], color: "#dd8a2c", glow: 0.6 });
        return node({ geometry: k.done(), castShadow: false, visible: false });
      })();
      const moon = node({ geometry: M().ball({ r: 0.36, sides: 28, rings: 10, color: "#f3e6c2", glow: 0.6 }).done(), castShadow: false, visible: false });
      const star = M().ball({ r: 0.05, sides: 6, rings: 3, color: "#fff2d0", glow: 1 }).done(), stars = node({ castShadow: false });
      for (let i = 0; i < 130; i++) { const a = PI + (rnd() - 0.5) * 2.6, e = 0.05 + rnd() * 1.2, r = 25, s = 0.5 + rnd() * rnd() * 1.6; add(stars, node({ geometry: star, soft: true, glow: 1, castShadow: false, position: vec(Math.sin(a) * Math.cos(e) * r, Math.sin(e) * r, Math.cos(a) * Math.cos(e) * r), scale: vec(s, s, s) })); }
      const trees = [1, 2, 3].map((s, i) => node({ geometry: SK.marketProps.acacia(5.5 + i, "#35506b", "#2a3f5c", s), castShadow: false, visible: false }));
      add(own, dome, coin, moon, stars, ...trees);

      // Shafts of light: a slab from every crack, leaning the way the light falls. Drawn see-through, after everything else.
      const slab = M().box({ size: [1, 1, 1], at: [0.5, 0.5, 0.5], color: "#ffffff" }).done();
      const pieces = B.gaps.flatMap(g => { if (g.hole) return [g]; const out = [], n = g.lid ? 3 : 2; for (let i = 0; i < n; i++) { const a = (i + rnd() * 0.55) / n, w = (0.06 + rnd() * 0.20) / n; out.push({ ...g, p: g.p.map((v, k) => v + g.u[k] * a), u: g.u.map(v => v * w) }); } return out; });
      const shafts = pieces.map(g => { const n = node({ geometry: slab, matrix: mat4.create(), soft: true, castShadow: false, tint: [1, 1, 1], glow: 0.2 }); n.gap = g; return n; });
      add(crate, ...shafts);
      const mote = M().ball({ r: 0.0032, sides: 6, rings: 3, color: "#fff3cf" }).done(), dust = [];
      for (let i = 0; i < 70; i++) { const n = node({ geometry: mote, soft: true, castShadow: false, glow: 0.9 }); n.at = [(rnd() - 0.5) * W * 0.9, rnd() * H, -D / 2 + rnd() * D * 0.8, rnd() * 9, rnd() * 0.6 + 0.7]; dust.push(n); }
      add(crate, ...dust);

      // Rain past the hole, and drops that gather under the lid and let go.
      const streak = M().box({ size: [0.011, 0.42, 0.011], color: "#ffffff", glow: 1 }).done(), rain = [];
      for (let i = 0; i < 110; i++) { const n = node({ geometry: streak, soft: true, castShadow: false, glow: 0.8, tint: [1.5, 1.7, 1.7], rotation: vec(0, 0, 0.10) }); n.at = [(rnd() - 0.5) * 3.4, rnd() * 3, -1.2 - rnd() * 3.2, 7 + rnd() * 2.5]; rain.push(n); }
      add(own, ...rain);
      const tear = M().lathe({ points: [[0, -0.013], [0.008, -0.010], [0.0115, -0.002], [0.009, 0.007], [0.004, 0.017], [0, 0.026]], sides: 10, color: "#8fc4e8", glow: 0.35 }).ball({ r: 0.0032, at: [-0.004, 0.000, 0.0095], sides: 6, rings: 4, color: "#ffffff", glow: 1, ink: false }).done();
      const drips = [[-0.36, 3, 0.0], [0.30, 2, 1.9], [0.02, 3, 3.1], [-0.12, 1, 4.4], [0.52, 3, 5.0], [-0.60, 2, 2.6], [0.14, 4, 0.9], [-0.44, 1, 3.7], [0.40, 1, 0.5], [-0.22, 2, 4.0], [0.22, 3, 2.2]].map(([x, g, at]) => { const q = B.gaps.filter(v => v.lid)[g], n = node({ geometry: tear, castShadow: false }); n.at = [x, H - 0.012, q.p[2] + q.v[2] * 0.5, at]; return n; });
      const splash = M().ring({ r: 0.05, tube: 0.0035, sides: 20, around: 4, rot: [PI / 2, 0, 0], color: "#bfe0ff", glow: 0.7 }).done(), rings = drips.map(n => { const r = node({ geometry: splash, castShadow: false, visible: false }); n.ring = r; return r; });
      add(crate, ...drips, ...rings);

      // Straw on the floor. When the water comes it floats.
      const blades = M(); for (let i = 0; i < 90; i++) { const x = (rnd() - 0.5) * W * 0.92, z = -D / 2 + 0.05 + Math.pow(rnd(), 1.6) * D * 0.62, a = rnd() * PI, l = 0.05 + rnd() * 0.10, y = 0.003 + rnd() * 0.018, tip = (rnd() - 0.5) * 0.02; blades.tube({ path: [[x - Math.cos(a) * l, y, z - Math.sin(a) * l], [x, y + 0.003, z], [x + Math.cos(a) * l, y + Math.max(0, tip), z + Math.sin(a) * l]], r: 0.0021, sides: 4, color: ["#e3bd62", "#cfa04a", "#f0d283"][i % 3] }); }
      const straw = node({ geometry: blades.done() });
      // The shoot that comes in at the bottom of the wall and finds the hole. `grown` 0 to 1; the same points each time, moved.
      const LEAF = [0.22, 0.36, 0.49, 0.62, 0.74, 0.85, 0.95], sprout = grown => {
        const k = M(), P = q => [0.30 - 0.10 * q + Math.sin(q * 7) * 0.022 * q - 0.06 * q * q, 0.02 + q * 0.62, -D / 2 + 0.03 + Math.sin(q * PI) * 0.09], top = Math.max(0.03, grown), path = [];
        for (let i = 0; i <= 14; i++) path.push(P(top * i / 14));
        k.tube({ path, r: path.map((_, i) => lerp(0.0075, 0.0032, i / 14) * (0.5 + 0.5 * grown)), sides: 6, color: "#6fae3f" });
        LEAF.forEach((q, i) => {
          const open = smooth(q - 0.02, q + 0.22, grown), l = 0.001 + open * (0.115 - i * 0.004), s = i % 2 ? 1 : -1, p = P(Math.min(q, top)), w = l * 0.36, up = 0.35 + 0.35 * (1 - open);
          const at = (u, v) => [p[0] + s * l * u, p[1] + l * (up * u - 0.45 * u * u) + v * w * 0.8 * Math.sin(Math.min(1, u * 1.12 + 0.04) * PI), p[2] + 0.012 * u + v * w * 0.6 * Math.sin(Math.min(1, u * 1.12 + 0.04) * PI)];
          k.cloth({ nu: 4, nv: 2, color: i % 2 ? "#7cc14a" : "#93d05a", surface: (u, v) => at(u, v * 2 - 1) });
        });
        return k;
      };
      const shoot = node({ geometry: sprout(0.03).done() }); shoot.grow = g => { const d = sprout(g).done(), was = shoot.geometry; let i = was.data; i.set(d.data); was.version = (was.version || 0) + 1; was.r = 1; for (const c of ["x", "y", "z"]) was[c] = d[c]; };
      // The water: a sheet of small facets that rise and fall.
      const NX = 18, NZ = 20, sheet = M().cloth({ nu: NX, nv: NZ, color: "#3f9fb3", surface: (u, v) => [(u - 0.5) * W, 0, (v - 0.5) * D] }).done(), water = node({ geometry: sheet, visible: false, castShadow: false }), flat = sheet.data.slice();
      water.lap = (time, high) => {
        const d = sheet.data, F = SK.kit.FLOATS;
        for (let i = 0; i < d.length; i += F) {
          const x = flat[i], z = flat[i + 2], a = x * 7 + time * 1.9, b = z * 9 - time * 1.5, c = (x + z) * 13 + time * 2.6, side = flat[i + 4] < 0 ? -1 : 1;
          d[i + 1] = (Math.sin(a) * 0.5 + Math.sin(b) * 0.4 + Math.sin(c) * 0.18) * high; const nx = -(Math.cos(a) * 3.5 + Math.cos(c) * 2.3) * high, nz = -(Math.cos(b) * 3.6 + Math.cos(c) * 2.3) * high, l = side / Math.hypot(nx, 1, nz);
          d[i + 3] = nx * l; d[i + 4] = l; d[i + 5] = nz * l;
        }
        sheet.version = (sheet.version || 0) + 1;
      };
      const glint = M().face({ color: "#c9f0f2", glow: 1, both: true, points: [[-0.06, 0, 0], [-0.03, -0.0022, 0], [0.02, -0.0030, 0], [0.06, 0, 0], [0.03, 0.0030, 0], [-0.02, 0.0036, 0]] }).done(), glints = [];
      for (let i = 0; i < 34; i++) { const n = node({ geometry: glint, castShadow: false, visible: false, soft: true, glow: 0.8 }); n.at = [(rnd() - 0.5) * W * 0.86, -D / 2 + 0.08 + Math.pow(rnd(), 1.3) * D * 0.72, rnd() * TAU, 0.6 + rnd() * 1.1]; glints.push(n); }
      add(crate, straw, shoot, water, ...glints); add(own, crate);
      // For the lid: the open sky, some ground, the crate, and her. The shop itself waits until he wakes up in it.
      const outside = node(), ground = node({ geometry: M().cyl({ r: 60, h: 0.02, sides: 32, color: "#cf9460" }).done(), castShadow: false }); outside.children = [ground, crate, ziada.node];
      return built = { own, outside, crate, walls, lid, dome, coin, moon, stars, trees, shafts, dust, rain, drips, straw, shoot, water, glints, ground };
    };

    // ================= Light =================
    // The light falls from `L` (towards it, any length) in the crate's own directions; slabs of it hang from every crack it can enter.
    const beams = (B, L, sun, shade, thick, warm = [1.40, 0.86, 0.50]) => {
      const l = Math.hypot(...L), d = L.map(v => v / l); env.light.x = d[0]; env.light.y = d[1]; env.light.z = d[2];
      for (let i = 0; i < 3; i++) { env.sun[i] = sun[i]; env.shade[i] = shade[i]; }
      for (const n of B.shafts) {
        const g = n.gap, face = g.n[0] * d[0] + g.n[1] * d[1] + g.n[2] * d[2], on = g.lid && g.p[2] > 0.25 ? 0 : smooth(0.03, 0.22, face) * thick * (g.n[0] ? 0.6 : 1); n.visible = on > 0.004;
        if (!n.visible) continue;
        const far = Math.min(3.2, g.p[1] / Math.max(0.05, d[1]) + 0.05), m = n.matrix;
        for (let i = 0; i < 3; i++) { m[i] = g.u[i]; m[4 + i] = g.v[i]; m[8 + i] = -d[i] * far; m[12 + i] = g.p[i]; }
        n.glow = on * (g.hole ? 1.5 : 1); paint(n, warm);
      }
    };
    const mix3 = (a, b, k) => [lerp(a[0], b[0], k), lerp(a[1], b[1], k), lerp(a[2], b[2], k)], times = (a, k) => [a[0] * k, a[1] * k, a[2] * k];
    const paint = (n, c) => { n.tint[0] = c[0]; n.tint[1] = c[1]; n.tint[2] = c[2]; };
    const clear = B => { for (const n of [B.coin, B.moon, B.stars, B.water, ...B.trees, ...B.rain, ...B.drips, ...B.drips.map(q => q.ring), ...B.shafts, ...B.dust, ...B.glints]) n.visible = false; B.straw.visible = B.shoot.visible = true; B.straw.position.y = 0; B.crate.rotation.x = B.crate.rotation.z = 0; for (const a of ["x", "y", "z"]) B.crate.position[a] = B.lid.position[a] = B.lid.rotation[a] = 0; B.crate.rotation.y = 0; };
    const lying = (tall, dx = 0, dy = 0) => { cam.position.x = dx; cam.position.y = 0.34 + dy; cam.position.z = 0.70; cam.target.x = 0.01 + dx * 0.4; cam.target.y = 0.525 + dy; cam.target.z = -D / 2; cam.fov = tall ? 1.18 : 0.90; cam.roll = 0; };
    const drift = (B, time, k = 1) => { for (const n of B.dust) { const [x, y, z, p, s] = n.at; n.visible = true; n.position.x = x + Math.sin(time * 0.21 * s + p) * 0.06; n.position.y = ((y + time * 0.012 * s) % H + H) % H; n.position.z = z + Math.sin(time * 0.17 * s + p * 2) * 0.05; n.glow = 0.9 * k; } };

    // ================= The scenes =================
    const RAIN = {
      sky: [0.30, 0.42, 0.66], shade: [0.27, 0.32, 0.58], sun: [0.50, 0.66, 1.00] };
    const scenes = {
      rain(B, tall, time) {
        lying(tall, Math.sin(time * 0.23) * 0.012, Math.sin(time * 0.31) * 0.006);
        // One soft double flash in a while, never quick enough to hurt, and none at all in calm mode.
        const f = still ? 0 : time < 3 ? 0 : (time - 3.2) % 9, flash = still ? 0 : Math.max(smooth(0, 0.05, f) * (1 - smooth(0.10, 0.45, f)) * 0.55, smooth(0.62, 0.70, f) * (1 - smooth(0.8, 1.7, f)));
        paint(B.dome, mix3(RAIN.sky, [0.80, 0.88, 1.0], flash));
        beams(B, [0.25, 0.85, -0.75], mix3(RAIN.sun, [0.95, 1.05, 1.25], flash), mix3(RAIN.shade, [0.36, 0.42, 0.68], flash), 0.16 + 0.10 * flash, [0.9, 1.05, 1.2]);
        for (const n of B.rain) { const [x, y, z, v] = n.at; n.visible = true; n.position.y = 2.6 - (y + time * v) % 3.2; n.position.x = x - n.position.y * 0.10; n.position.z = z; }
        // A drop swells under the crack, stretches, and is gone; a ring where it lands.
        for (const n of B.drips) {
          const [x, y, z, at] = n.at, k = (time + at) % 3.4, grow = smooth(0, 1.9, k), fall = Math.max(0, k - 2.0), drop = 4.9 * fall * fall, down = y - 0.012 * grow - drop, floor = 0.006, size = 0.35 + 0.75 * grow, land = Math.sqrt((y - floor) / 4.9);
          n.visible = down > floor && k > 0.15; n.position.x = x; n.position.y = down; n.position.z = z; n.scale.x = n.scale.z = size * (1 - Math.min(0.35, fall * 1.6)); n.scale.y = size * (1 + 0.35 * smooth(1.4, 2.0, k) + Math.min(0.9, fall * 3));
          const r = n.ring, s = fall - land; r.visible = s > 0 && s < 0.55; if (r.visible) { const q = 0.3 + s * 3.2; r.position.x = x; r.position.y = floor + 0.004; r.position.z = z; r.scale.x = r.scale.z = q; r.scale.y = Math.max(0.05, 1 - s / 0.55); }
        }
      },
      // Four days, each quicker than the last; the water; then the night the box goes on its way, till morning.
      days(B, tall, time) {
        const LONG = SUN, SUM = WET;
        let d = time, n = 0; while (n < LONG.length - 1 && d > LONG[n]) d -= LONG[n++];
        const part = time < SUM ? d / LONG[n] : 1, high = smooth(SUM - 0.8, SUM + 3.6, time), away = smooth(NIGHT - 0.4, NIGHT + 1.6, time), dawn = smooth(DAWN - 6, DAWN, time);
        const up = smooth(0, 0.06, part) * (1 - smooth(0.70, 0.78, part)), a = lerp(-1.15, 1.15, clamp(part / 0.76)), el = 0.20 + Math.sin(clamp(part / 0.76) * PI) * 0.95;
        SK.ink.daylight(lerp(0.0, 0.86, clamp(part / 0.76)), hours);
        const blue = [0.16, 0.18, 0.40], nightSun = [0.46, 0.56, 0.92], nightShade = [0.27, 0.27, 0.50];
        let sun = mix3(nightSun, times(hours.sun, 1.12), up), shade = mix3(nightShade, [hours.shade[0] * 0.80, hours.shade[1] * 0.64, hours.shade[2] * 0.68], up), sky = mix3(blue, mix3([hours.low[0], hours.low[1], hours.low[2]], [0.33, 0.60, 0.95], Math.sin(clamp(part / 0.76) * PI) ** 0.7), up); sky = times(sky, lerp(1, 0.86, up));
        let L = [Math.sin(a) * Math.cos(el), Math.sin(el), -Math.cos(a) * Math.cos(el)], thick = 0.19 * up + 0.10 * (1 - up);
        if (up < 0.5) L = [-0.35, 0.75, -0.62];
        // On the way: moonlight, and now and then somebody's lantern going by outside.
        const go = Math.max(0, time - NIGHT), lamp = away * (1 - dawn) * smooth(0.0, 0.22, (go * 0.27 + 0.45) % 1) * (1 - smooth(0.30, 0.55, (go * 0.27 + 0.45) % 1)), pass = lerp(-0.95, 0.95, clamp(((go * 0.27 + 0.45) % 1) / 0.55));
        if (away > 0) { const amber = [1.10, 0.66, 0.30]; sun = mix3(mix3(sun, nightSun, away), amber, lamp); shade = mix3(mix3(shade, nightShade, away), [0.36, 0.23, 0.36], lamp * 0.8); sky = mix3(mix3(sky, blue, away), [0.40, 0.25, 0.34], lamp * 0.5); if (lamp > 0.02) L = [-pass, 0.42, -0.85]; thick = lerp(thick, 0.10 + 0.20 * lamp, away); }
        if (dawn > 0) { sun = mix3(sun, [1.12, 0.82, 0.58], dawn); shade = mix3(shade, [0.34, 0.22, 0.34], dawn); sky = mix3(sky, [1.0, 0.72, 0.52], dawn); thick = lerp(thick, 0.24, dawn); if (lamp < 0.02 && dawn > 0.02) L = [0.5, 0.35 + 0.2 * dawn, -0.8]; }
        paint(B.dome, sky); beams(B, L, sun, shade, thick);
        // The sun is an old coin, far too big, and it goes past the hole.
        B.coin.visible = up > 0.2 && time < SUM; if (B.coin.visible) { const q = lerp(-1, 1, clamp(part / 0.76)); B.coin.position.x = q * 3.4; B.coin.position.y = 2.15 - q * q * 1.3 + 0.35; B.coin.position.z = -8; B.coin.rotation.z = q * 1.3; B.coin.rotation.y = q * 0.35; const s = 0.70; B.coin.scale.x = B.coin.scale.y = B.coin.scale.z = s; }
        const dark = Math.max(1 - up, away) * (1 - dawn); B.stars.visible = dark > 0.3; for (const s of B.stars.children) s.glow = smooth(0.3, 1, dark);
        B.moon.visible = away > 0.2 && dawn < 0.6; B.moon.position.x = -0.55 + Math.sin(go * 0.3) * 0.2; B.moon.position.y = 3.05; B.moon.position.z = -9;
        // Trees go by over the edge of the road.
        B.trees.forEach((n, i) => { const q = (go * 0.10 + i / 3) % 1; n.visible = away > 0.3 && !still; n.position.x = lerp(7, -7, q); n.position.y = -3.4 - i * 0.5; n.position.z = -9 - i * 1.5; });
        // The shoot has one good season, and then its feet are wet.
        const grown = clamp(0.05 + 0.95 * smooth(0.6, SUM - 1.0, time)); if (Math.abs(grown - (B.shoot.was ?? -1)) > 0.004) { B.shoot.grow(grown); B.shoot.was = grown; }
        B.shoot.rotation.z = Math.sin(time * 1.3) * 0.012 + Math.sin(go * 2.1) * 0.03 * away; B.shoot.rotation.x = 0;
        const level = 0.245 * high * (1 - 0.62 * smooth(NIGHT + 1, NIGHT + 9, time)); B.water.visible = high > 0.003; B.water.position.y = level; if (B.water.visible) B.water.lap(time, 0.006 + 0.012 * away); B.straw.position.y = level * 0.985; for (const n of B.glints) { const [x, z, p, s] = n.at, k = Math.sin(time * 1.1 * s + p); n.visible = high > 0.35 && k > 0; n.position.x = x + Math.sin(time * 0.4 + p) * 0.05; n.position.y = level + 0.012 + 0.012 * away; n.position.z = z; n.scale.x = s * (0.4 + k); n.scale.y = 0.7 + k * 0.8; n.glow = 0.75 * k; const c = n.tint ||= [1, 1, 1]; for (let i = 0; i < 3; i++) c[i] = 0.45 + sun[i] * 0.75 + shade[i] * 0.5; }
        const rough = away * (1 - 0.75 * dawn) * (still ? 0 : 1), roll = (Math.sin(go * 1.45) * 0.045 + Math.sin(go * 3.7) * 0.012) * rough, bump = Math.abs(Math.sin(go * 4.3)) ** 6 * 0.014 * rough;
        lying(tall, Math.sin(time * 0.23) * 0.010 + roll * 0.35, 0.02 * high + bump); cam.roll = roll;
        drift(B, time, (up * (1 - away) + dawn) * 0.9);
      },
      // Morning, four months ago. Three pulls and it is off; somebody looks in; then nothing.
      lid(B, tall, time) {
        place(B); const s = smooth(0.35, 0.75, time) * 0.10 + smooth(1.25, 1.65, time) * 0.17 + smooth(2.25, 3.0, time) ** 1.4 * 1.65, off = smooth(2.3, 3.1, time);
        B.lid.position.x = s; B.lid.position.y = 0.012 * smooth(0.3, 0.4, time) + 0.03 * off; B.lid.rotation.y = -0.05 * smooth(0.35, 0.75, time) + 0.09 * smooth(1.25, 1.65, time) + 0.35 * off; B.lid.rotation.z = -0.35 * off * off;
        SK.ink.daylight(MORNING, hours); SK.ink.daylight(MORNING, env);
        const lit = smooth(2.2, 3.4, time); morning(B, [-0.45, 0.80, -0.62], times(hours.sun, 1.08), mix3([hours.shade[0] * 0.52, hours.shade[1] * 0.46, hours.shade[2] * 0.52], hours.shade, lit * 0.95), 0.24 * (1 - lit));
        shaken(time, [0.35, 1.25, 2.25]); lens(tall, lit);
        ziada.peer?.(smooth(2.5, 3.8, time)); ziada.lookAt(cam.position.x, cam.position.y, cam.position.z); drift(B, time, 1);
        cam.blur = 5 * lit * (1 - smooth(3.0, 4.3, time)); if (t > 5.6) ended = true;
      }
    };
    // Where the crate stands before the shop: she looks over its far wall.
    const spot = { x: 0, z: 0, y: 0, yaw: 0 }, OUT = 0.37 + D / 2;
    const place = B => {
      const n = ziada.home, f = n.yaw || 0; spot.yaw = f; spot.x = n.x + Math.sin(f) * OUT; spot.z = n.z + Math.cos(f) * OUT; spot.y = world.groundAt(n.x, n.z) + 0.03; B.ground.position.x = n.x; B.ground.position.z = n.z; B.ground.position.y = spot.y - 0.045;
      const c = B.crate; c.position.x = spot.x; c.position.y = spot.y; c.position.z = spot.z; c.rotation.y = f; // its far wall (-z) is towards her
    };
    const into = (p, x, y, z) => { const c = Math.cos(spot.yaw), s = Math.sin(spot.yaw); p.x = spot.x + x * c + z * s; p.y = spot.y + y; p.z = spot.z - x * s + z * c; };
    const morning = (B, L, sun, shade, thick) => {
      const c = Math.cos(spot.yaw), s = Math.sin(spot.yaw); beams(B, L, sun, shade, thick);
      const { x, z } = env.light; env.light.x = x * c + z * s; env.light.z = -x * s + z * c;
    };
    let shake = 0; const shaken = (time, pulls) => { shake = 0; if (!still) for (const p of pulls) if (time > p) shake += Math.sin((time - p) * 42) * Math.exp(-(time - p) * 9) * 0.008; };
    const lens = (tall, lit) => { into(cam.position, shake, 0.34 + shake * 0.6, 0.70 - 0.0 * lit); into(cam.target, 0.01, 0.525 + 0.56 * lit, -D / 2); cam.fov = tall ? lerp(1.18, 1.02, lit) : lerp(0.90, 0.74, lit); cam.roll = shake; };

    const START = { rain: 1.2, days: 1.0, lid: 0.25, her: 1.6 }, HOLD = { rain: 2.0, days: 2.2, lid: 4.6, her: 0 }; // seconds of coming up out of the dark; where calm mode stands still
    const api = {
      build, cam, get on() { return !!name; }, get name() { return name; }, get root() { return name === "rain" || name === "days" ? build().own : name === "lid" ? build().outside : market; },
      get env() { return name === "her" ? day : env; },
      show(scene, calm) { still = !!calm; if (scene === name) return; name = scene; t = 0; ended = false; build().shoot.was = -1; ziada.mend?.(name === "her"); ziada.peer?.(0); },
      hide() { if (!name) return; name = null; hear?.(0, 0); ziada.mend?.(false); ziada.peer?.(0); ziada.lookAt(null); },
      update(dt, tall) {
        if (!name) return; const B = build(); t += dt; total += dt; const time = still ? HOLD[name] : t;
        cam.blur = 0; cam.roll = 0; clear(B);
        env.time = total; env.day = name === "lid" ? MORNING : day.day; env.lamp = 0; env.lightCount = 0; env.stars = 0; env.key.reach = 0; env.wind = still ? 0.2 : 1; env.fogNear = 60; env.fogFar = 300;
        if (name === "her") her(tall, time); else scenes[name](B, tall, time);
        if (name === "lid") { env.shadowX = spot.x; env.shadowZ = spot.z; env.shadowHalf = 4; env.fine = 0.35; env.lamp = 0; env.corners = lerp(1.25, 0.5, smooth(2.2, 3.4, time)); } else { env.shadowX = 0; env.shadowZ = 0; env.shadowHalf = 1.9; env.fine = 0.12; env.corners = 1.25; }
        if (name === "days") hear?.(smooth(WET - 0.8, WET + 3, t) * (1 - 0.45 * smooth(NIGHT + 1, NIGHT + 9, t)), smooth(NIGHT - 0.4, NIGHT + 1.6, t) * (1 - 0.6 * smooth(DAWN - 6, DAWN, t))); else hear?.(0, 0);
        const come = still ? 1 : smooth(0, START[name], t); cam.fade = ended ? 0 : name === "lid" ? come * (1 - smooth(5.15, 5.5, t)) : come;
      }
    };
    // Lying where her work lies: she looks down at us, and the screwdriver goes round.
    const her = (tall, time) => {
      const n = ziada.node.position, f = ziada.node.rotation.y, s = Math.sin(f), c = Math.cos(f), at = (p, x, y, z) => { p.x = n.x + x * c + z * s; p.y = n.y + y; p.z = n.z - x * s + z * c; };
      const b = still ? 0 : Math.sin(time * 0.5) * 0.006; at(cam.position, 0.05 + b, 1.02, tall ? 0.80 : 0.66); at(cam.target, tall ? 0.02 : 0.0, tall ? 1.40 : 1.42, 0.06); cam.fov = tall ? 1.15 : 0.98;
      cam.blur = still ? 0 : 7 * (1 - smooth(0.3, 2.4, time)); ziada.lookAt(cam.position.x, cam.position.y, cam.position.z);
      day.shadowX = n.x; day.shadowZ = n.z; day.shadowHalf = 16;
    };
    return api;
  };
  SK.dream = { create };
})();
