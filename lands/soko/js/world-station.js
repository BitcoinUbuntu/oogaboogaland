// The station's own little market, between the backs of the north shops and the railway: stalls, props, fences, where PoWBoT may roll.
// The way there is the open gap in the north wall. The line, the platform and the train are in world-rail.js and world-train.js. Load before world-ours.js, which sets these places out.
(() => {
  "use strict";
  const SK = window.SK = window.SK || {};
  const { node, add, vec, clamp, damp, smooth } = SK.math, PI = Math.PI, E = PI / 2;
  // Where he may be: the gap in the wall, the yard, the platform and its ramp (x from, to, z from, to). The rails bound the yard on the north.
  const YARD = [-24.9, 46.6, -57.7, -46], DECK = [-4.2, 10.2, -58.5, -53], GAP = [22.6, 31.4, -47, -40.9];
  const FLOOR = 1.44, RAMP = { x0: 10.2, x1: 17.2, z0: -56.4, z1: -54.26 };
  const inside = ([a, b, c, d], x, z, r) => x >= a + r && x <= b - r && z >= c + r && z <= d - r;
  // A place outside the walls as near as may be to this one; nothing when it belongs to the market itself (home: the market's own bounds).
  const hold = (x, z, r, home, out) => {
    const T = SK.train, over = T.linked(); if (!over && x > 22.6 && x < 31.6 && z < -56.4 && z > SK.rail.Z) z = -56.4; // the crossing is shut
    const all = [home, GAP, YARD, DECK, T.ROAD]; if (over) all.push(T.LINK); let far = Infinity;
    for (const b of all) {
      if (inside(b, x, z, r)) { out.x = x; out.z = z; return; }
      const u = clamp(x, b[0] + r, b[1] - r), v = clamp(z, b[2] + r, b[3] - r), d = Math.hypot(u - x, v - z); if (d < far) { far = d; out.x = u; out.z = v; }
    }
  };
  // The platform's floor and its ramp, and the crossing.
  const height = (x, z) => {
    if (z > -53.55) return 0;
    if (x > DECK[0] - 0.1 && x < RAMP.x0 && z > DECK[2] - 0.1) return FLOOR;
    if (x >= RAMP.x0 && x < RAMP.x1 && z > RAMP.z0 && z < RAMP.z1) return FLOOR * (RAMP.x1 - x) / (RAMP.x1 - RAMP.x0);
    return SK.rail.ramp(x, z);
  };

  // ---- what stands there --------------------------------------------------------------------------------------------------
  // How far north the back walls of the shops reach along x.
  const wall = x => x < -21 ? -45.97 : x < -14 ? -46.67 : x < -5 ? -47.19 : x < 5 ? -47.79 : x < 12.6 ? -47.69 : -46.9;
  const things = (x, z, yaw, list, ...solid) => ({ at: [x, z], yaw, things: list.map(([name, a = 0, b = 0, h = 0, deg = 0, swap]) => [name, a, b, h, deg, swap]), solid });
  // Something with its back to the shops, so far (deep) from its middle to its back.
  const back = (name, x, deep, wide, h = 0) => things(x, wall(x) - deep - 0.02, PI, [[name, 0, 0, h]], ...(h > 0.8 ? [] : [[0, 0, wide, deep]]));
  const table = (x, z, yaw, seats) => things(x, z, yaw, [["round-table"], ...seats.map(([name, deg]) => { const a = deg * PI / 180; return [name, Math.sin(a) * 0.82, -Math.cos(a) * 0.82, 0, deg + 180]; })], [0, 0, 0.95, 0.95]);
  const places = stall => {
    const with_ = (p, more) => ({ ...p, ...more }), mat = 0.016;
    return [
      // Two rows with a lane between: the south one has its back to the shops, the north one to the line.
      with_(stall("tomatoes", -22.2, -48.1, PI + 0.05, [0.1, 0.72, "scarf"], [0, 0.05, 1.6, 0.8], [1.95, -0.3, 0.25, 0.25]), { folk: [[-0.5, -1.5, 0.1, "browse"]] }),
      stall("cereals", -18.1, -48.4, PI - 0.06, [0.3, 0.74, "cap"], [0, 0.05, 1.4, 0.8], [1.98, -0.1, 0.35, 0.5]),
      with_(stall("shirts", -13.6, -48.9, PI + 0.03, [-0.2, 0.74, "cap"], [0, 0.05, 1.4, 0.8], [-2.0, 0, 0.3, 0.9], [2.0, 0, 0.3, 0.9]), { folk: [[0.3, -1.5, -0.1, "browse"]] }),
      stall("washbasins", -9.0, -49.0, PI - 0.04, [-0.3, 0.76, "wrap"], [0, 0.05, 1.4, 0.8], [-1.95, -0.1, 0.3, 0.5], [1.72, 0, 0.2, 0.5]),
      with_(stall("peppers", -21.6, -56.0, 0.06, [0.2, 0.7, "wrap"], [0, 0.05, 1.6, 0.85], [1.95, -0.2, 0.25, 0.25]), { folk: [[0.4, -1.5, 0, "browse"]] }),
      stall("driedfish", -17.1, -56.3, -0.04, [-0.3, 0.72, "wrap"], [0, 0.05, 1.6, 0.85], [-1.95, -0.3, 0.28, 0.25]),
      with_(stall("bags", -12.7, -56.1, 0.05, [-0.2, 0.74, "cap"], [0, 0, 1.4, 0.85]), { folk: [[-0.3, -1.5, 0.15, "browse"]] }),
      stall("sukuma", -8.4, -56.2, -0.05, [-0.2, 0.74, "scarf"], [0, 0.05, 1.6, 0.85], [1.95, -0.3, 0.25, 0.25], [-1.95, -0.2, 0.25, 0.25]),
      // Along the foot of the platform: one more stall, then sheets on the ground.
      stall("kitchen", -0.6, -49.3, PI, [0.2, 0.78, "scarf"], [0, 0.05, 1.8, 0.9], [2.3, -0.1, 0.55, 0.4]),
      with_(stall("spicemat", 6.7, -49.9, PI + 0.05, [0, 0.9, "wrap"], [0.2, 0.15, 1.5, 0.9]), { lift: mat }),
      with_(stall("melonmat", 10.6, -49.85, PI - 0.05, [0.1, 0.9, "cap"], [0, 0.1, 1.05, 0.95], [1.75, 0.1, 0.4, 0.45]), { lift: mat, folk: [[0.2, -1.5, 0, "browse"]] }),
      with_(stall("sandals", 13.2, -49.35, PI + 0.04, [0.2, 0.92, "cap"], [0, 0.15, 1.05, 0.95]), { lift: mat }),
      with_(stall("cans", 17.0, -49.16, PI - 0.03, [0, 0.95, "wrap"], [0.1, 0.1, 1.1, 0.95], [1.7, 0, 0.55, 0.3]), { lift: mat }),
      // By the foot of the ramp, and across the road.
      with_(stall("mangoes", 20.2, -56.0, -0.12, [0.1, 0.75, "scarf"], [0, 0.05, 1.05, 0.5], [1.35, -0.1, 0.27, 0.25], [-1.35, -0.15, 0.25, 0.25]), { folk: [[-0.3, -1.25, 0.1, "browse"]] }),
      with_(stall("electrical", 38.3, -48.9, PI, [0, 0.75, "cap"], [0.2, 0.05, 2.1, 0.45]), { folk: [[0.5, -1.3, 0, "browse"]] }),
      // The laundry's back yard: clean things on the wall, bundles below, somebody ironing.
      things(19.6, wall(19.6) - 0.06, PI, [["clean-clothes", 0, 0, 1.3]]), back("washing-bundles", 19.6, 0.36, 1.36), things(19.2, -48.9, PI - 0.1, [["ironing-table"]], [0, 0, 0.7, 0.4]),
      // What hangs or leans on the bare backs of the shops.
      things(-19.9, wall(-19.9) - 0.24, PI, [["air-cooler", 0, 0, 3.6]]), things(10.2, wall(10.2) - 0.24, PI, [["air-cooler", 0, 0, 3.7]]), things(36.6, -47.14, PI, [["air-cooler", 0, 0, 3.4]]),
      back("ladder", -16.0, 0.39, 0.23), back("bougainvillea", -6.2, 0.23, 0.2), back("oil-drum", -5.4, 0.32, 0.3), things(1.95, wall(2) - 0.05, PI, [["painted-boards", 0, 0, 1.5]]), back("bin", 14.4, 0.42, 0.3),
      // Joinery against the hotel's wall.
      back("new-door", 33.0, 0.2, 0.5), back("planks-leaning", 34.1, 0.18, 0.25), things(34.1, -48.9, PI + 0.15, [["trestles"]], [0, 0, 0.85, 0.35]),
      // Somewhere to sit across the road: ice cream, two tables, table football.
      { ...things(35.4, -52.6, 0.5 + PI, [["ice-cream-cart"]], [0, 0, 0.62, 0.62]), seller: [0.1, 0.95, "cap"], folk: [[0.1, -1.4, 0, "browse", true]] },
      table(39.6, -52.1, 0.3, [["plastic-chair", 20], ["plastic-chair-pink", 140], ["plastic-chair-mint", 255]]), table(42.9, -51.6, 1.1, [["plastic-chair-mint", 10], ["plastic-chair", 120], ["plastic-chair-pink", 235]]),
      { ...things(44.1, -56.1, 0.1, [["table-football"]], [0, 0, 0.72, 0.6]), folk: [[0, -0.95, 0, "stand", true], [0.05, 0.98, PI, "stand", true]] }, back("cable-reels", 39.95, 0.36, 0.36),
      // The west end: cold drinks and music by the fence.
      things(-24.2, -52.2, E, [["ice-chest"]], [0, 0, 0.72, 0.35]), things(-24.2, -50.7, E + 0.2, [["loudspeaker"]], [0, 0, 0.28, 0.3]), things(-24.1, -53.6, E, [["drinks-crates"]], [0, 0, 0.5, 0.25]),
      // At the foot of the platform: post and papers; the day's words at the ramp.
      things(0.3, -53.28, 0, [["letter-box"]], [0, 0, 0.26, 0.24]), things(-0.9, -53.2, 0, [["paper-rack"]], [0, 0, 0.36, 0.32]), things(18.3, -53.6, -0.5, [["board-today"]], [0, 0, 0.32, 0.26]),
      // Up on the platform.
      { ...things(-2.05, -54.85, 0.25, [["parcel-cart"]], [0, 0, 0.36, 0.5]), lift: FLOOR }, { ...things(-0.6, -54.42, 0, [["parcels"]], [0, 0, 0.64, 0.16]), lift: FLOOR },
      { ...things(6.45, -54.65, PI, [["plastic-chair", -0.85], ["plastic-chair-mint", 0, 0, 0, 4], ["plastic-chair-pink", 0.85, 0, 0, -5]], [0, 0, 1.25, 0.4]), lift: FLOOR },
      { ...things(0.95, -55.26, PI, [["street-clock", 0, 0, 1.72]]), lift: FLOOR }, { ...things(5.05, -55.02, PI, [["school-bell", 0, 0, 1.86]]), lift: FLOOR },
      { ...things(2.7, -57.05, 0, [["fruit-case"], ["orange-net", 1.0, 0.05]], [0, 0, 0.78, 0.3], [1.0, 0.05, 0.16, 0.16]), lift: FLOOR, seller: [-0.1, 0.72, "wrap"] },
      { ...things(8.35, -54.5, PI + 0.2, [["raffia-bags"]], [0, 0, 0.46, 0.16]), lift: FLOOR },
      // Small traders with goods of their own, not sold anywhere else in the market (31 Dec 2026). RACKS below holds what hangs.
      { ...things(36.3, -56.5, 0.04, [["shop-bicycle", -0.95, -0.35, 0, 8], ["bicycle-frame", -0.85, 0.6, 1.42], ["bicycle-tyres", 0.1, 0.6, 1.0], ["bicycle-tyres", 0.95, 0.6, 1.0], ["bike-wheel", -1.62, 0.3, 0, 70], ["bicycle-pump", 0.35, -0.3, 0, 20], ["puncture-basin", 0.95, -0.3], ["compressor", 1.75, 0.0, 0, 80], ["tyre-sign", -2.15, -0.3, 0, 15]], [-0.95, -0.35, 0.85, 0.28], [0.7, -0.28, 0.55, 0.3], [1.75, 0, 0.32, 0.55], [-2.1, -0.2, 0.4, 0.2]), seller: [0.35, 0.18, "cap"] },
      { ...things(41.0, -56.6, -0.05, [["table"], ["solar-panel", -0.24, 0, 0.7], ["dish", -1.25, 0, 0, 12], ["aerial", -2.05, 0.05], ["old-sets", 1.2, 0, 0, -8], ["aerial-small", 1.95, 0.05, 0, 20], ["umbrella-blue", 0.1, 0.85, 0, 10]], [0, 0, 0.78, 0.38], [-1.25, 0, 0.35, 0.28], [-2.05, 0.05, 0.4, 0.4], [1.2, 0, 0.42, 0.26], [1.95, 0.05, 0.2, 0.2]), seller: [0.45, 0.72, "cap"] },
      { ...things(22.1, -49.4, E, [["shop-counter"], ["soda-bottles", -0.6, -0.12, 0.76], ["soda-bottles", -0.32, -0.12, 0.76], ["cartons", 0.3, 0.02, 0.76], ["crisps", -0.6, 0.36, 1.26], ["crisps", -0.42, 0.36, 1.26], ["crisps", -0.24, 0.36, 1.26], ["banana-bunch", 0.55, 0.36, 1.13], ["umbrella-yellow", 0.1, 1.35, 0, 15]], [0, 0, 0.85, 0.34]), seller: [0.1, 0.72, "scarf"], folk: [[-0.2, -1.1, 0.1, "browse"]] },
      { ...things(42.7, -48.9, PI, [["table"], ["steamers", -0.28, 0, 0.7], ["broth-pot", 0.42, 0.02, 0.7], ["lantern-red", -0.75, 0.45, 1.78], ["lantern-red", 0, 0.45, 1.78], ["lantern-red", 0.75, 0.45, 1.78], ["stool-red", -0.45, -0.72], ["stool-red", 0.4, -0.75]], [0, 0, 0.8, 0.4], [0, -0.74, 0.65, 0.18]), seller: [0.05, 0.75, "wrap"], hot: [0.42, 0.02, 1.35, 0.5] },
      // Against the platform's foot: paintings for travellers, silver on a mat, the papers.
      { ...things(7.0, -53.38, 0, [["paintings"]], [0, 0, 1.38, 0.14]), seller: [1.75, 0.0, "cap"] }, things(10.6, -53.5, -0.15, [["easel"]], [0, 0, 0.6, 0.5]),
      { ...things(13.6, -53.62, 0, [["silversmith-tools", 0, 0, 0.004], ["silver-crosses", -0.1, 0.48]], [0, 0.05, 1.0, 0.5]), seller: [1.3, 0.15, "cap"] },
      { ...things(-2.75, -53.5, 0, [["papers-hung", 0, 0.03, 0.72], ["paper-piles", 0, -0.32]], [0, -0.3, 1.0, 0.16]), seller: [-1.45, -0.2, "cap"] },
      // Milk by the stairs for whoever gets off; at the platform's end what somebody is sending home by train; more for the joiner.
      { ...things(3.35, -48.55, PI, [["milk-tank"], ["milk-churns", -0.98, 0.1]], [0, 0, 0.66, 0.66], [-0.98, 0.1, 0.34, 0.34]), seller: [0.95, 0.1, "wrap"] },
      things(-5.15, -56.3, -E, [["carved-bed"]], [0, 0, 0.75, 0.67]), things(-5.15, -54.6, 0.1, [["cocoa-crate"], ["cocoa-crate", 0.06, -0.62, 0, 8]], [0, -0.3, 0.44, 0.6]),
      back("pipes", 35.2, 0.25, 0.2), things(35.35, -47.7, PI, [["paint-tins"]], [0, 0, 0.67, 0.1]),
      things(-25.12, -52.0, E, [["blackboard-menu", 0, 0, 0.7]])
    ];
  };
  // Two posts and a bar to hang goods on: place, turn, half its width, height.
  const RACKS = [[36.3, -56.5, 0.04, 1.45, 2.0, 0.6], [22.1, -49.4, E, 0.86, 1.76, 0.36], [42.7, -48.9, PI, 1.1, 2.12, 0.45]];
  // Fences where neither the shops nor the rails close the yard: place, turn, width, kind (see FENCES in world-ours.js).
  const fences = [[-25.3, -49.2, E, 6.2, "boards"], [-25.3, -55.25, E, 5.9, "wire"], [-22.3, -58.1, 0, 6.0, "pole"], [-16.84, -58.1, 0, 4.8, "plank"], [47.0, -50.2, -E, 5.6, "wire"], [47.0, -55.6, -E, 5.2, "boards"], [23.0, -65.3, E, 3.6, "pole"], [31.3, -65.3, E, 3.6, "pole"]];
  // The loops of those who shop here, on the yard's own ground.
  const walks = [
    { many: 9, side: [0.1, 0.5], pts: [[-22.6, -52.9], [-14, -53.4], [-5.6, -53.4], [-4.4, -52.1], [-0.4, -51.35], [5.2, -51.45], [8.4, -51.85], [16, -52.0], [22.5, -52.3], [24.2, -52.3], [24.3, -53.3], [22, -53.9], [18.8, -52.6], [14, -52.35], [9, -52.35], [5.9, -52.3], [4.6, -51.0], [-0.2, -50.95], [-5.4, -51.8], [-14, -51.7], [-22.4, -51.4]] },
    { many: 4, side: [0.1, 0.4], pts: [[30.6, -48.9], [30.4, -53], [33, -55], [37.6, -54.9], [41.4, -54.6], [45.1, -54.1], [45.1, -53.6], [41.4, -54], [37.5, -54.1], [37.2, -50.9], [33.4, -50.3]] }
  ];

  const build = ({ put, solid, lamp, root, P, kit, G }) => {
    // The platform's edges, its stairs and the ramp's rails: he can't climb steps and doesn't fall off.
    const mid = (a, b) => (a + b) / 2, box = (x0, x1, z0, z1) => solid(mid(x0, x1), mid(z0, z1), Math.max(0.06, (x1 - x0) / 2), Math.max(0.06, (z1 - z0) / 2));
    box(-4.2, 10.2, -53.62, -53.62); box(0.9, 5.1, -53.6, -51.95); box(-4.2, -4.2, -58.5, -53.6); box(-4.2, 10.2, -58.5, -58.5); box(10.2, 10.2, -58.5, RAMP.z0); box(10.2, 10.2, RAMP.z1, -53.6);
    box(10.2, 17.2, RAMP.z0, RAMP.z0); box(10.2, 17.2, RAMP.z1, RAMP.z1);
    for (const x of [-3.1, 0.95, 5.05, 9.1]) for (const z of [-54.65, -57.05]) solid(x, z, 0.13, 0.13); // the roof's posts
    // The crossing's posts and its sign; the train sign.
    box(22.4, 23.4, -56.75, -56.2); box(31.45, 31.75, -51.1, -50.9);
    // Lamps on posts, each a real street lamp on a bracket.
    const post = kit.mesh().cyl({ r: 0.07, h: 3.5, at: [0, 1.75, 0], sides: 6, color: "#2f5d57" }).box({ size: [0.09, 0.09, 0.75], at: [0, 3.35, 0.3], color: "#2f5d57" }).cyl({ r: 0.14, h: 0.3, at: [0, 0.15, 0], sides: 6, color: "#2f5d57" }).done(), glass = SK.ours.shape("street-lamp")[0].g;
    for (const [x, z, yaw] of [[-6.0, -57.4, 0], [18.3, -57.5, 0.4], [32.6, -56.9, 0], [46.2, -57.3, -0.6]]) { put(post, x, 0, z, yaw, 1, null, "station"); put(glass, x + Math.sin(yaw) * 0.55, 2.8, z + Math.cos(yaw) * 0.55, yaw, 1, { glow: 0.2 }, "station"); solid(x, z, 0.1, 0.1); lamp(x + Math.sin(yaw) * 0.55, 2.8, z + Math.cos(yaw) * 0.55, 7, 1, 0.72, 0.4); }
    for (const [x, z, yaw, half, h, b] of RACKS) {
      const m = kit.mesh(); for (const s of [-1, 1]) m.cyl({ r: 0.035, h: h + 0.06, at: [s * half, (h + 0.06) / 2, 0], sides: 6, color: "#8f6240" }); m.box({ size: [half * 2 + 0.2, 0.05, 0.05], at: [0, h, 0], color: "#a8764a" });
      const px = x - b * Math.sin(yaw), pz = z - b * Math.cos(yaw); put(m.done(), px, 0, pz, yaw, 1, null, "station"); for (const s of [-1, 1]) solid(px + s * half * Math.cos(yaw), pz - s * half * Math.sin(yaw), 0.06, 0.06);
    }
    // Which way to the trains: a board inside the market, left of the gap, and an arrow that points through it.
    { const s = kit.mesh(); for (const x of [-1, 1]) s.box({ size: [0.12, 2.9, 0.12], at: [x, 1.45, -0.08], color: "#6a4632" }); s.box({ size: [2.5, 1.12, 0.08], at: [0, 2.3, 0], color: "#1d1026" }).picture({ patch: P.station, w: 2.4, at: [0, 2.3, 0.05] });
      put(s.done(), 21.7, 0, -40.9, 0.35, 1, { glow: 0.2 }, "gateTown"); solid(21.7, -40.9, 1.1, 0.12, 0.35); }
  };
  // From inside the market the station shows only through the openings between the north shops (x from, to, on the line of their fronts). What lies
  // behind the shops isn't drawn. From higher up, or from outside, everything is. A new opening or a lower shop there has to be told here.
  const OPEN = [[-99, -45.3], [-38.6, -34.5], [-28.3, -27], [-21.7, -20.7], [-13.6, -12.9], [-6.1, -2.5], [4.6, 5.5], [12, 12.9], [20.8, 32.1], [40, 41.4], [46, 99]], FRONT = -43.6, LOW = 4.3, hid = [];
  const seen = (eye, x0, x1, z0, z1) => {
    if (eye.z < FRONT + 1.2 || eye.y > LOW) return true;
    let a = Infinity, b = -Infinity; for (const x of [x0, x1]) for (const z of [z0, z1]) { const u = eye.x + (x - eye.x) * (FRONT - eye.z) / (z - eye.z); a = Math.min(a, u); b = Math.max(b, u); }
    return OPEN.some(o => b > o[0] && a < o[1]);
  };
  const look = eye => { SK.train.look(eye); for (const { n, box } of hid) n.visible = seen(eye, ...box); };
  // Once everything stands: which pieces lie wholly behind the shops, and how far they reach.
  const settle = root => {
    const F = SK.kit.FLOATS, walk = (n, chain) => {
      if (n.moves) return;
      const to = v => { for (const { position: p, rotation: r, scale: s } of chain) { let [x, y, z] = [v[0] * s.x, v[1] * s.y, v[2] * s.z], q; if (r.x || r.z) return null; q = x * Math.cos(r.y) + z * Math.sin(r.y); z = -x * Math.sin(r.y) + z * Math.cos(r.y); v = [q + p.x, y + p.y, z + p.z]; } return v; }, up = [n, ...chain.slice(0)];
      chain = up;
      if (n.geometry && !n.children.length) { const d = n.geometry.data, b = [Infinity, -Infinity, Infinity, -Infinity]; let top = 0; for (let i = 0; i < d.length; i += F) { const v = to([d[i], d[i + 1], d[i + 2]]); if (!v) return; b[0] = Math.min(b[0], v[0]); b[1] = Math.max(b[1], v[0]); b[2] = Math.min(b[2], v[2]); b[3] = Math.max(b[3], v[2]); top = Math.max(top, v[1]); if (v[2] > FRONT - 0.6 || v[2] < -70) return; } if (top < 6) hid.push({ n, box: b }); }
      for (const k of n.children) walk(k, up);
    };
    for (const n of root.children) walk(n, []);
  };
  SK.station = { look, seen, settle, hid, places, fences, walks, build, hold, height, land: {} };
})();
