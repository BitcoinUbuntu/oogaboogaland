// The railway behind the north wall: the crossing on the road to the town, a small station, and the line. Eastward it
// bends to a tunnel by the town. Westward it turns the corner, slips behind the blocks of flats and runs through a cutting into the long ridge out there. The shapes are in world-models.js; here is where they stand and which way the line goes. The train and the
// crossing's poles are in world-train.js. Load before world-land.js.
(() => {
  "use strict";
  const SK = window.SK = window.SK || {};
  const { hex, node, add, clamp, lerp, smooth } = SK.math;
  const G = SK.marketProps, F = SK.kit.FLOATS, PI = Math.PI;
  // The line runs along z = Z. Its rails lie TOP above the ground. Where the road crosses, and where the station and the train stand, along x:
  const Z = -60, TOP = 0.34, CROSS = 27, STATION = 3;
  // Beyond BEND in the east the line turns south on a wide curve and climbs a little, up to a tunnel's mouth.
  const BEND = 60, R = 130, ARC = 44, CLIMB = 1.2;
  const LONG = BEND + ARC;
  // In the west: from x = -CORNER on, stretches of line, each so long and turning so much a metre (left is plus). No tighter than 1 / 60, or the bogies
  // turn further than they are made for. WEST is how far along the tunnel's mouth is, RISE how high.
  const CORNER = 36, TURNS = [[65, 1 / 60], [20, 0], [36, -1 / 80], [90, 0]], WEST = CORNER + 65 + 20 + 34, RISE = 2.6;
  const west = u => {
    let x = -CORNER, z = Z, a = 0, l = u; if (u <= 0) return [x - u, z, 0, 0];
    for (const [n, k] of TURNS) { const m = Math.min(l, n), b = a + m * k; if (k) { x -= (Math.sin(b) - Math.sin(a)) / k; z += (Math.cos(a) - Math.cos(b)) / k; } else { x -= Math.cos(a) * m; z += Math.sin(a) * m; } a = b; l -= m; if (l <= 0) break; }
    return [x, z, RISE * smooth(4, WEST - CORNER, u), -a];
  };
  // A place on the line: s is x where it runs straight, and from there on along it; the tunnels' mouths are at LONG and at -WEST.
  // Gives x, z, height of the ground under it, heading for whoever goes east.
  const at = s => { if (s < 0) return west(-s - CORNER); const u = s - BEND, a = Math.max(0, u) / R; return u <= 0 ? [s, Z, 0, 0] : [BEND + Math.sin(a) * R, Z + (1 - Math.cos(a)) * R, CLIMB * smooth(4, ARC, u), a]; };
  // How deep in a tunnel this place is; less than nothing out in the open.
  const deep = s => s < 0 ? -s - WEST : s - LONG;
  // How far a place lies from the line: [beside it, along it from the middle, either way, and in the west whether on its sunrise side].
  const DOTS = []; for (let s = CORNER; s < WEST + 60; s += 2) { const [x, z, , a] = at(-s); DOTS.push([x, z, -Math.cos(a), -Math.sin(a), s]); }
  const beside = (x, z) => {
    if (x < -CORNER) { let best = 1e9, dot; for (const q of DOTS) { const d = (q[0] - x) ** 2 + (q[1] - z) ** 2; if (d < best) { best = d; dot = q; } } const u = x - dot[0], v = z - dot[1]; return [Math.abs(u * dot[3] - v * dot[2]) + Math.max(0, Math.sqrt(best) - 60), dot[4] + u * dot[2] + v * dot[3], u * dot[3] > v * dot[2]]; }
    x = Math.abs(x); if (x <= BEND) return [Math.abs(z - Z), x]; const dx = x - BEND, dz = z - (Z + R), a = Math.atan2(dx, -dz); return [Math.abs(Math.hypot(dx, dz) - R), BEND + a * R]; };
  // Does something so wide here stand on the line, the platform or the crossing?
  const near = (x, z, r) => { const [d, s] = beside(x, z); return s < (x < 0 ? WEST : LONG) + 6 && d < 3 + r || Math.abs(x - STATION - 3) < 11.5 + r && z > Z && z < Z + 8.4 + r || Math.abs(x - CROSS) < 5.2 + r && Math.abs(z - Z) < 5.4 + r; };
  // The hills give way to the line and rise over the tunnels.
  const cut = (x, z, y) => {
    if (x < 0) {
      // Through the plain on a low bank, then in a cutting whose sides lie back, and over the tunnel's mouth no thinner than a hill can be.
      if (x > -62 || x < -165 || z < -75 || z > 60) return y;
      const [d, s, sunny] = beside(x, z), wide = sunny ? 34 : 14, h = at(-Math.min(s, WEST))[2], low = d > wide ? y : lerp(h > 0.25 ? h - 0.25 : Math.min(y, h - 0.25), y, smooth(4.6, wide, d));
      if (s < WEST - 12) return low;
      // Beside the mouth the cutting's sides run out into the slope little by little, and the bank toward the sunrise lies back far: a face turned from the low sun is a dark patch.
      const top = Math.max(y, h + 9 * smooth(20, 6, Math.hypot(d, Math.max(0, s - WEST - 9)))), soft = 0.5 + 11 * smooth(4, 10, d);
      return lerp(low, top, smooth(WEST + 1.5 - soft, WEST + 2 + soft, s));
    }
    if (x < 70 || x > 150 || z < -90 || z > -15) return y;
    const [d, s] = beside(x, z), h = at(clamp(s, 0, LONG))[2];
    if (s < LONG + 1.5) return d > 10 ? y : lerp(Math.min(y, h - 0.25), y, smooth(4.6, 10, d));
    return Math.max(y, h + 9.5 * smooth(17, 5, Math.hypot(d, Math.max(0, s - LONG - 9))) * smooth(1.5, 5, s - LONG));
  };
  // The crossing's ramps, for whoever walks over it.
  const ramp = (x, z) => Math.abs(x - CROSS) < 3.2 ? 0.33 * smooth(5.2, 1.3, Math.abs(z - Z)) : 0;

  // Eight metres of straight track bent along the line.
  const bent = (g, s, from) => {
    const d = g.data.slice();
    for (let i = 0; i < d.length; i += F) { const [x, z, y, a] = at(s + (d[i] - from)), c = Math.cos(a), e = Math.sin(a), out = d[i + 2], nx = d[i + 3], nz = d[i + 5]; d[i] = x - e * out; d[i + 1] += y; d[i + 2] = z + c * out; d[i + 3] = nx * c - nz * e; d[i + 5] = nx * e + nz * c; }
    return G.bounds(d, g.index);
  };
  const THINGS = [
    ["crossing", CROSS, 0, 0], ["train-sign", CROSS + 4.6, 9, 0], ["platform", STATION, 0, 0], ["platform-ramp-right", STATION + 7, 0, 0], ["platform-rail", STATION - 6.9, 0, 1.44],
    ["flat-sacks", STATION - 5.6, 3.6, 1.44], ["drinks-crates", STATION - 4.2, 3.8, 1.44]
  ];
  const build = ({ put, lamp }) => {
    const one = name => SK.ours.shape(name).find(s => !s.name).g;
    for (const [name, x, dz, y] of THINGS) put(one(name), x, y, Z + dz, 0, 1, { glow: 0.2 }, "rail");
    const track = one("track");
    for (let s = CROSS - 4 - Math.ceil((CROSS - 4 + WEST) / 8) * 8; s < LONG; s += 8) if (Math.abs(s + 4 - CROSS) > 4) put(bent(track, s, 0), 0, 0, 0, 0, 1, { glow: 0.2 }, s > 62 ? "farRail" : s < -100 ? "backRail" : s < -44 ? "westRail" : s < -10 ? "rail2" : "rail");
    // A tunnel's mouth: two pillars, a beam and the dark behind them.
    const k = SK.kit.mesh(), stone = "#b98a72", edge = "#e8cfae";
    for (const x of [-3.6, 3.6]) k.box({ size: [2.2, 7, 1.4], at: [x, 3, 0], color: stone }).box({ size: [2.5, 0.35, 1.7], at: [x, 6.6, 0], color: edge });
    for (const x of [-6.2, 6.2]) k.box({ size: [3.2, 5, 0.9], at: [x, 1.6, 0.1], color: stone }).box({ size: [3.3, 0.3, 1.1], at: [x, 4.2, 0.1], color: edge });
    k.box({ size: [5.2, 1.6, 1.3], at: [0, 5.75, 0], color: stone }).box({ size: [9.8, 0.4, 1.8], at: [0, 6.95, 0], color: edge }).box({ size: [5.1, 6, 0.2], at: [0, 2.4, 0.5], color: "#241a30" });
    const stones = k.done(); for (const w of [1, -1]) { const [x, z, y, a] = at(w > 0 ? LONG : -WEST); put(stones, x, y, z, -w * PI / 2 - a, 1, null, w > 0 ? "farRail" : "backRail"); }
    lamp(STATION, 3.6, Z + 3.6, 7, 1, 0.7, 0.4);
  };
  SK.rail = { build, at, deep, LONG, WEST, near, cut, ramp, Z, TOP, CROSS, STATION, FLOOR: 1.44 };
})();
