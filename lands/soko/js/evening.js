// The last evening at the stage: a table with a cash box and a man in a red shirt, Mzee Kito beside his blackboard with
// Chisomo on the ground by him, a crowd, a queue, and behind them Bosco's coffee lorry parked across the front of a white van.
// All of it is built with the market and kept out of sight. It comes and goes as one thing, and never while it is in the picture.
(() => {
  "use strict";
  const SK = window.SK, { node, add, vec, random } = SK.math, PI = Math.PI, STAGE = { x: 0, z: -36 };
  const facing = (x, z, tx = STAGE.x, tz = STAGE.z) => Math.atan2(tx - x, tz - z);

  // ---- What stands there: model, x, z, height, yaw, other colours ----
  const PLAIN = { "245,185,46": "#f1ede2", "31,156,146": "#8d97a1", "216,67,58": "#8d97a1", "207,58,48": "#3f3b48" }; // the taxi without its band, its gems and its red flaps
  const TABLE = { x: -4.7, z: -31.5, yaw: 0.10 }, BOARD = { x: 5.7, z: -31.7, yaw: -0.42 }, LORRY = { x: -1.9, z: -18.7, yaw: PI }, VAN = { x: 2.05, z: -19.3, yaw: -PI / 2 + 0.03 };
  const by = (at, x, z) => [at.x + x * Math.cos(at.yaw) + z * Math.sin(at.yaw), at.z - x * Math.sin(at.yaw) + z * Math.cos(at.yaw)]; // x to its left as it faces you, z out to its front
  const THINGS = [
    ["table", TABLE.x, TABLE.z, 0, TABLE.yaw], ["cashbox", ...by(TABLE, -0.22, 0.02), 0.70, TABLE.yaw + 0.06], ["stool-red", ...by(TABLE, 0, -0.74), 0, 0],
    ["blackboard", BOARD.x, BOARD.z, 0, BOARD.yaw], ["lorry", LORRY.x, LORRY.z, 0, LORRY.yaw], ["van-white", VAN.x, VAN.z, 0, VAN.yaw, PLAIN]
  ];
  // Nobody walks through them: middle, half the width, half the depth, turn.
  const SOLID = [[...by(TABLE, 0, -0.3), 0.72, 0.68, TABLE.yaw], [BOARD.x, BOARD.z, 0.92, 0.28, BOARD.yaw], [LORRY.x, LORRY.z, 1.2, 3.25, LORRY.yaw], [VAN.x, VAN.z, 0.9, 2.2, VAN.yaw]];

  // ---- Mzee Kito and Chisomo. While the evening stands, this is where they are to be found and spoken to ----
  const kito = { x: 4.1, z: -31.05 }, chiso = { x: 3.1, z: -30.75 };
  const SEATS = { kito: { ...kito, yaw: facing(kito.x, kito.z, 0.6, -36) }, chiso: { ...chiso, yaw: facing(chiso.x, chiso.z, 0.2, -36) } };
  SEATS.kito.front = { x: SEATS.kito.x + Math.sin(SEATS.kito.yaw) * 1.9, z: SEATS.kito.z + Math.cos(SEATS.kito.yaw) * 1.9 };

  // ---- The people: where, what they do, and what they look like where that matters ----
  const FOLK = [];
  const man = (x, z, yaw, o = {}) => FOLK.push({ x, z, yaw, act: "watch", ...o });
  { const [x, z] = by(TABLE, 0, -0.74); man(x, z, TABLE.yaw, { act: "sit", seat: 0.45, sit: true, fem: false, face: 3, wear: "crop", cloth: "#d8352a", print: 0 }); }
  { const [x, z] = by(LORRY, 0.10, 2.955); man(x, z, LORRY.yaw, { act: "sit", up: 0.745, seat: 0.715, step: 0.235, sit: true, fem: false, face: 6, wear: "straw", cloth: "#d8432f", print: 0, peels: true }); } // Bosco, on the bonnet with his feet on the bumper, peeling an onion
  // The crowd: two rows on an arc with gaps to walk through, and a few at the sides. Turned to the stage, not one of them quite straight.
  { const r = random(37), ring = (from, to, n, dist, skip, kids) => { for (let i = 0; i < n; i++) { if (skip.includes(i)) continue; const a = from + (to - from) * i / (n - 1) + (r() - 0.5) * 0.045, d = dist + (r() - 0.5) * 0.45, x = STAGE.x + Math.sin(a) * d, z = STAGE.z + Math.cos(a) * d; man(x, z, facing(x, z) + (r() - 0.5) * 0.3, { fem: i % 2 === 0, kid: kids.includes(i) }); } };
    ring(-0.56, 0.60, 11, 11.4, [5], [3, 8]); ring(-0.46, 0.54, 9, 12.6, [3, 5], []); ring(0.36, 0.66, 5, 13.8, [], [2]); ring(-0.56, -0.36, 3, 13.8, [], []); }
  for (const [x, z, o] of [[6.9, -29.5, { fem: true }], [7.7, -28.7, { fem: false }], [7.9, -30.6, { fem: false, kid: true }], [8.7, -29.9, { fem: true }]]) man(x, z, facing(x, z, 0, -36.5), o);
  man(4.1, -26.9, facing(4.1, -26.9), { fem: false, face: 5, wear: "cap", cloth: "#6b7f4a", print: 0 }); // Baba Tunde, near Sunday
  // The queue, from the table outwards. Until it forms its first seven stand in the crowd: `from` is their place there. The rest of the
  // way is where it grows: between the stalls and past the baobab, 46 metres, until it reaches Njeri's.
  const FIRST = [[-4.62, -30.45], [-5.02, -29.66], [-5.54, -28.92], [-6.12, -28.2], [-6.78, -27.54], [-7.5, -26.96], [-8.28, -26.5]], FROM = [[-6.0, -28.9], [-6.9, -29.4], [-6.6, -28.3], [-7.6, -28.6], [-7.3, -27.6], [-8.3, -27.8], [-8.1, -26.9]];
  const WAY = [[-8.28, -26.5], [-9.16, -24.54], [-10.04, -22.58], [-10.92, -20.62], [-11.79, -18.67], [-12.65, -16.72], [-13.51, -14.77], [-13.91, -12.71], [-14.28, -10.65], [-14.99, -8.73], [-15.52, -6.76], [-15.68, -4.71], [-15.64, -2.66], [-15.59, -0.62], [-15.51, 1.39], [-15.41, 3.39], [-15.3, 5.37], [-15.22, 7.33], [-15.17, 9.27], [-15.12, 11.2], [-15.07, 13.12], [-15.74, 14.93], [-16.78, 16.58], [-17.3, 17.4]];
  const QUEUE = FIRST.map(q => [...q]);
  { const r = random(53); let left = 0.92; for (let i = 1; i < WAY.length; i++) { const [ax, az] = WAY[i - 1], [bx, bz] = WAY[i], l = Math.hypot(bx - ax, bz - az); let d = left; for (; d < l; d += 0.86 + r() * 0.16) { const o = (r() - 0.5) * 0.2; QUEUE.push([ax + (bx - ax) * d / l + (bz - az) / l * o, az + (bz - az) * d / l - (bx - ax) / l * o]); } left = d - l; } }
  QUEUE.forEach((q, i) => { const [tx, tz] = i ? QUEUE[i - 1] : [TABLE.x, TABLE.z]; q[2] = facing(q[0], q[1], tx, tz); });
  FIRST.forEach((q, i) => { const [x, z] = FROM[i]; man(x, z, facing(x, z), { fem: i % 3 !== 1, first: true }); });
  // Who joins, the nearest to its end first; and whoever comes from the rest of the market, only for the longest queue.
  const JOIN = FOLK.map((f, i) => ({ f, i })).filter(({ f }) => f.act === "watch" && !f.first).sort((a, b) => Math.hypot(a.f.x + 9, a.f.z + 24) - Math.hypot(b.f.x + 9, b.f.z + 24)).map(({ i }) => i);
  for (let i = FIRST.length + JOIN.length; i < QUEUE.length - 1; i++) { const [x, z, yaw] = QUEUE[i]; man(x, z, yaw, { fem: i % 2 === 0, late: true }); } // one fewer than there are places: Adjoa stands in it too
  // Bosco once he has climbed down, behind the Professor at the blackboard. He comes last, so that everybody else keeps the looks they had.
  { const [x, z] = by(BOARD, 2.15, -0.10); man(x, z, facing(x, z, ...by(BOARD, 1.2, 0.5)), { fem: false, face: 6, wear: "straw", cloth: "#d8432f", print: 0, out: true }); }
  // The man at the back who nearly goes home, his basket on the ground beside him.
  const LEAVER = [3.3, -22.3, facing(3.3, -22.3)]; man(...LEAVER, { fem: false, face: 1, wear: "crop", cloth: "#4f9a6a", print: 0, leaves: true });

  // ---- Building ----
  // All of it, or what is there the morning after: the table, empty but for a paper pinned to it (`"left"`, the bad ending), or the
  // blackboard with every name on it, under a sheet of plastic (`"names"`).
  const build = ({ root, G }) => {
    const group = node({ visible: false }), gone = [], tables = [], wheels = []; let lorry = null, slate = null; const solids = SOLID.map(([x, z, hw, hd, yaw]) => ({ x, z, hw, hd, c: Math.cos(yaw), s: Math.sin(yaw), r: 0, off: true }));
    const dress = g => G.merge([G.place(g, 0, 0, 0, 0, 1, { glow: 0.2 })]);
    for (const [name, x, z, y, yaw, swap] of THINGS) {
      const stand = node({ position: vec(x, y, z), rotation: vec(0, yaw, 0) }); add(group, stand);
      (name !== "table" && name !== "stool-red" ? gone : tables).push(stand);
      for (const s of SK.ours.shape(name, swap)) {
        const part = node({ geometry: dress(s.g) }); if (!s.name) { add(stand, part); continue; }
        const axle = node({ matrix: s.home }); add(axle, part); add(stand, axle); if (/wheel/.test(s.name)) wheels.push(part);
      }
      if (name === "lorry") lorry = stand; if (name === "blackboard") slate = stand;
    }
    // Adjoa's tin beside the Professor's shoes, once she has put it there.
    const tin = node({ geometry: tinShape(), position: vec(TIN[0], TIN[1], TIN[2]), rotation: vec(0, 0.6, 0), visible: false }); add(group, tin);
    // Mulenga's loudspeaker on the stage, his tape player on it and the wire between them, once he has brought them.
    const loud = node({ position: vec(LOUD.x, 1.1, LOUD.z), rotation: vec(0, LOUD.yaw, 0), visible: false }); let cone = null; add(group, loud);
    for (const s of SK.ours.shape("speaker-bass")) { const part = node({ geometry: dress(s.g) }); if (!s.name) { add(loud, part); continue; } const axle = node({ matrix: s.home }); add(axle, part); add(loud, axle); cone = part; }
    const tapes = node({ position: vec(...LOUD.player), rotation: vec(0, LOUD.turn, 0) }); add(loud, tapes); for (const s of SK.ours.shape("radio-cassette")) add(tapes, node({ geometry: dress(s.g) }));
    add(loud, node({ geometry: SK.clay.clay().tube({ path: [[-0.10, 0.90, -0.03], [-0.20, 0.87, -0.05], [-0.31, 0.815, -0.02], [-0.392, 0.79, 0.02], [-0.415, 0.66, 0.03], [-0.40, 0.47, 0.01], [-0.36, 0.40, 0]], r: 0.0085, sides: 6, color: "#ee8a2c", id: 193 }).done() }));
    const paper = node({ position: vec(TABLE.x, 0, TABLE.z), rotation: vec(0, TABLE.yaw, 0), geometry: SK.kit.mesh().picture({ patch: SK.marketPaint().saturday, w: 0.50, at: [0.04, 0.545, 0.366], rot: [0, 0, 0.05] }).done() });
    add(group, paper); add(root, group);
    const board = SK.eveningBoard.build(slate), sheet = SK.eveningBoard.sheet(slate);
    // Ziada's tin on her bench, across its end: open the morning after the bad ending, tied shut with wire from then on.
    const [open, shut] = ["ziada-tin-open", "ziada-tin-shut"].map(name => { const n = node({ position: vec(-13.245, 0.92, 33.495), rotation: vec(0, PI / 2, 0), geometry: dress(SK.ours.shape(name).find(s => !s.name).g), visible: false }); add(root, n); return n; });
    const show = up => { const all = !!up && up !== "left"; group.visible = !!up; paper.visible = up === "left"; for (const n of gone) n.visible = all; if (up === "names") { for (const n of group.children) n.visible = n === slate; } else for (const n of tables) n.visible = !!up; slate.visible = all || up === "names"; sheet.visible = up === "names"; if (up === "names") tin.visible = false; solids.forEach((s, i) => { s.off = !(all || i === (up === "left" ? 0 : up === "names" ? 1 : -1)); }); };
    return { solids, show, moves: { lorry, wheels, tin, board, open, shut, loud, cone } };
  };
  // What Adjoa carries: the blue tin from her chop bar, and a roll of banknotes with a rubber band.
  const TIN = [-0.40, 1.1, -35.52];
  const LOUD = { x: -3.15, z: -34.5, yaw: 0.12, player: [0.10, 0.795, 0.02], turn: 0.06 }; // on the stage, left of the microphone
  let tinOf = null, rollOf = null;
  const tinShape = () => tinOf ||= dressed("tin");
  const dressed = name => { const G = SK.marketProps; return G.merge([G.place(SK.ours.shape(name).find(s => !s.name).g, 0, 0, 0, 0, 1, { glow: 0.2 })]); };
  const rollShape = () => rollOf ||= (() => { const c = SK.clay.clay(); c.cyl({ r: 0.021, h: 0.124, sides: 12, at: [0, 0, 0], color: "#a9c48f", id: 190 }); c.cyl({ r: 0.0225, h: 0.012, sides: 12, at: [0, 0.006, 0], color: "#c9472f", id: 191 }); c.cyl({ r: 0.013, h: 0.126, sides: 10, at: [0.003, 0, 0], color: "#6f9468", id: 192 }); return c.done(); })();

  // ---- Coming and going ----
  // `want` asks; `update` waits until neither the stage nor the two empty places can be seen, or does it at once when told to.
  const direct = ({ world, people }) => {
    const { crowd, cast } = people, folk = crowd.evening, own = world.stalls.kito, kept = own && { x: own.x, z: own.z, yaw: own.yaw, front: own.front }, home = {};
    let on = "", asked = "", inLine = 0, turns = 0;
    const first = folk.filter(p => p.first), JOINS = JOIN.map(i => folk[i]), late = folk.filter(p => p.late), MOST = 24;
    // Whoever is in the queue, or would be next, in this order. While the traders stand at the stage, Adjoa is the third.
    let all = [...first, ...JOINS, ...late];

    // ---- Adjoa in the queue, with her tin under one arm and the banknotes in her other hand ----
    const adjoa = cast.adjoa, tin = node({ geometry: tinShape(), visible: false }), roll = node({ geometry: rollShape(), visible: false }); add(adjoa.body, tin, roll);
    const DESK = (([x, z]) => [x, z, facing(x, z, ...by(TABLE, -0.22, 0))])(by(TABLE, -0.34, 0.66)); // at the table, before the cash box
    const hers = { row: null, holds: "", reach: 0, aside: 0 }; // holds: "" nothing, "tin", "both"; reach: how far the roll is out over the cash box
    const unit = v => { const l = Math.hypot(...v); return v.map(c => c / l); };
    const load = (r, t, talks) => {
      const D = SK.move.drift; tin.position.x = 0.232; tin.position.y = 1.015; tin.position.z = 0.165; tin.rotation.x = 0.10; tin.rotation.z = -0.10; tin.rotation.y = 0.5;
      r.plant(1, [[0.262, 1.055, 0.268], unit([-0.93, -0.05, -0.12]), unit([-0.25, -0.12, -1]), "lap", 1.5]);
      if (hers.holds !== "both") return;
      const k = hers.reach, w = talks ? D(t * 1.6, 3) * 0.035 : D(t * 0.4, 3) * 0.008, p = [-0.150 + 0.10 * k, 1.150 - 0.055 * k + w, 0.300 + 0.215 * k];
      r.touch(-1, p, unit([0.30, 0.55 - 0.5 * k, 0.80]), unit([0.86, -0.25 - 0.4 * k, -0.15]), "pinch", 0.8); if (!talks) r.gaze(-0.10, 0.42);
      r.after = () => { const [x, y, z] = r.pinch(-1); roll.position.x = x; roll.position.y = y; roll.position.z = z; roll.rotation.x = 0.25 + k * 0.9; roll.rotation.z = -0.25; };
    };
    const hold = what => { hers.holds = what; hers.reach = 0; tin.visible = !!what; roll.visible = what === "both"; adjoa.load = what ? load : null; };
    const stands = (x, z, yaw) => { const n = adjoa.node; n.position.x = x; n.position.z = z; n.position.y = world.groundAt(x, z); n.rotation.y = yaw; hers.yaw = yaw; };

    // ---- Ziada and her tin: tied shut under her arm, or open in both arms, its lid under it ----
    const ziada = cast.ziada, [under, held] = ["ziada-tin-shut", "ziada-tin-held"].map(name => { const n = node({ geometry: dressed(name), visible: false }); add(ziada.body, n); return n; });
    const BESIDE = [0.42, -32.55], UP = [-0.55, -34.25], z = { row: null, at: "", t: -1, yaw: 0, press: 0, from: [0, 0, 0] };
    const lay = (n, p, q) => { [n.position.x, n.position.y, n.position.z] = p; [n.rotation.x, n.rotation.y, n.rotation.z] = q; };
    // Where the tin is, how it is turned, and each hand: its place, the way of its fingers, the way of its palm. `b`: a finger on the tape player's button.
    const P = { up: [0.180, 1.060, 0.060], ur: [-1.45, -1.45, 0], h: [0.300, 0.945, 0.120], hf: [-0.75, 0.10, 0.65], hq: [-0.1, 1, 0],
      op: [0, 1.045, 0.300], or: [0.12, 0, 0], l: [0.03, 1.010, 0.295], lf: [-0.95, 0, 0.30], lq: [0, 1, 0], r: [-0.168, 1.080, 0.315], rf: [0.55, -0.15, 0.8], rq: [0.9, 0.3, -0.3], b: [-0.045, 1.125, 0.360], bf: [0.35, -0.75, 0.55], bq: [0.5, -0.4, -0.75] };
    const bears = r => {
      if (held.visible) {
        lay(held, P.op, P.or); r.plant(1, [P.l, unit(P.lf), unit(P.lq), "flat", 1]);
        const k = z.press, m = (a, b) => a.map((v, i) => v + (b[i] - v) * k); r.touch(-1, m(P.r, P.b), unit(m(P.rf, P.bf)), unit(m(P.rq, P.bq)), "point", 0.9); r.gaze(-0.04, 0.42 + 0.1 * k);
      } else { lay(under, P.up, P.ur); r.plant(1, [P.h, unit(P.hf), unit(P.hq), "lap", 2.6]); }
    };
    const carries = what => { under.visible = what === "under"; held.visible = what === "open"; z.press = 0; ziada.load = what ? bears : null; };
    // Where she is: among the traders, beside PoWBoT, or up on the stage. She walks there only when she comes through the crowd.
    const isAt = (at, walks) => {
      if (!z.row) return; const n = ziada.node, to = at === "row" ? z.row : at === "stage" ? [...UP, 0.12] : [...BESIDE, facing(...BESIDE, -0.6, -36)];
      z.at = at; z.yaw = to[2]; z.t = -1; ziada.led = false; ziada.setWalk(0);
      if (walks) { z.from = [n.position.x, n.position.z, n.rotation.y]; z.t = 0; ziada.led = true; } else goes(ziada, ...to);
    };
    const comes = dt => {
      const [x, zz] = z.from, dx = BESIDE[0] - x, dz = BESIDE[1] - zz, far = Math.hypot(dx, dz), n = ziada.node, d = Math.hypot(n.position.x - x, n.position.z - zz), left = far - d;
      z.t += dt; const v = Math.min(1.15, 0.12 + z.t * 1.6, 0.10 + left * 1.7), go = Math.min(left, v * dt), done = left < 0.02;
      if (!done) { n.position.x += dx / far * go; n.position.z += dz / far * go; n.position.y = world.groundAt(n.position.x, n.position.z); ziada.setWalk((Math.sqrt(0.3025 + 2.535 * v) - 0.55) / 0.9); } else ziada.setWalk(0);
      const want = left < 0.35 ? -1.15 : Math.atan2(dx, dz), off = SK.math.turn(want - n.rotation.y); n.rotation.y = SK.math.turn(n.rotation.y + off * SK.math.damp(6, dt)); if (done && Math.abs(off) < 0.02) { z.t = -1; ziada.led = false; }
    };

    // ---- Mulenga, with his tape player on a big loudspeaker: a finger on its key, his eyes on his shoes until he is asked to speak up ----
    const mulenga = cast.mulenga, { loud, cone } = world.evening, mu = { row: null, up: false, shy: 0, press: 0, t: -1 };
    const KEY = (() => { const c = Math.cos(LOUD.turn), s = Math.sin(LOUD.turn), [x, y, z] = LOUD.player, C = Math.cos(LOUD.yaw), Q = Math.sin(LOUD.yaw), k = 0.048, kx = x + k * c + 0.0255 * s, kz = z - k * s + 0.0255 * c; return [LOUD.x + kx * C + kz * Q, 1.1 + y + 0.2425, LOUD.z - kx * Q + kz * C]; })();
    const Y = { at: [-2.34, -34.66, 0.02], f: [-0.55, -0.60, 0.55], q: [-0.30, -0.55, -0.75], up: 0.03 }; // where he stands, the way of his fingers and of his palm, how far over the key
    const plays = (r, t, talks) => {
      const n = mulenga.node, dx = KEY[0] - n.position.x, dz = KEY[2] - n.position.z, c = Math.cos(n.rotation.y), s = Math.sin(n.rotation.y);
      r.touch(-1, [dx * c - dz * s, KEY[1] - n.position.y + Y.up * (1 - mu.press), dx * s + dz * c], unit(Y.f), unit(Y.q), "point", 0.9);
      if (mu.shy) r.gaze(-0.05, 0.62); else if (!talks && mu.press) r.gaze(-0.55, 0.35);
    };
    const brings = up => { if (!mu.row) return; mu.up = up; mu.shy = mu.press = cone.position.z = 0; mu.t = -1; mulenga.load = up ? plays : null; if (up) loud.visible = true; goes(mulenga, ...(up ? Y.at : mu.row)); };
    // The cone goes with the words, three slow ones, and then the hum of the tape. It runs until he has said what he heard.
    const beats = dt => { mu.t += dt; const u = mu.t % 6.5, w = [0.5, 2.0, 3.1].reduce((a, s, i) => a + Math.max(0, 1 - Math.abs((u - s - 0.45) / (i === 1 ? 0.35 : 0.55))), 0.10); cone.position.z = Math.sin(mu.t * 44) * 0.011 * w; };

    // ---- The man with the basket. He bends down for it and turns to go, or puts it down again, or walks out with it ----
    const leaver = folk.find(p => p.leaves), POT = 0.86, TALL = 0.398 * POT, pot = node({ geometry: dressed("basket"), scale: vec(POT, POT, POT), visible: false }), k = { does: "", t: 0, held: 0, has: false }, ASIDE = [4.75, -21.45, 1.25]; add(crowd.root, pot);
    leaver.spot = [-0.33, TALL / leaver.size + 0.036, 0.31]; leaver.holds = [0, 0, 0]; leaver.wide = 0.33;
    const GROUND = (([x, , z], s, a) => [LEAVER[0] + (x * Math.cos(a) + z * Math.sin(a)) * s, LEAVER[1] + (z * Math.cos(a) - x * Math.sin(a)) * s])(leaver.spot, leaver.size, LEAVER[2]), LIES = world.groundAt(...GROUND);
    const grips = on => { if (k.has !== on) crowd.grip(leaver, on ? "fist" : "rest", 1); k.has = on; };
    leaver.after = (p, dt) => {
      if (k.does === "up" || k.does === "down") {
        const up = k.does === "up", s = up ? 0.15 : 0.55; k.t += dt; p.stoop = SK.math.smooth(s, s + 0.95, k.t) * (1 - SK.math.smooth(s + 1.25, s + 2.2, k.t)); if (k.t > s) p.bag = 1; if (k.t > s + 1.08) grips(up);
        if (k.t > s + 2.25) { k.does = ""; p.stoop = 0; if (up) p.trek = { to: ASIDE, wait: 0, by: [], turn: turns++ }; else { p.bag = undefined; p.does.way = "hang"; p.does.t = 6; } }
      }
      if (k.to === "held" && !k.does && !p.trek) p.eyes = [STAGE.x, STAGE.z]; // one more look at the stage
      k.held = Math.max(0, Math.min(1, k.held + (k.has ? dt : -dt) * 7)); const w = k.held, a = p.yaw, s = p.size, [x, y, z] = p.holds, n = p.node.position, c = Math.cos(a), q = Math.sin(a), o = pot.position, sway = w * p.w * Math.sin(p.ph) * 0.07;
      const hx = n.x + (x * c + z * q) * s - q * Math.sin(sway) * TALL, hz = n.z + (z * c - x * q) * s - c * Math.sin(sway) * TALL, hy = n.y + y * s - TALL * Math.cos(sway);
      o.x = GROUND[0] + (hx - GROUND[0]) * w; o.y = LIES + (hy - LIES) * w; o.z = GROUND[1] + (hz - GROUND[1]) * w; pot.rotation.y = w > 0 && k.does !== "down" || w === 1 ? a + PI / 2 : LEAVER[2] + PI / 2; pot.rotation.z = -sway;
    };
    // How it is at once: "" standing with the basket on the ground, "held" aside and about to go, "gone".
    const basketIs = how => {
      const p = leaver, gone = how === "gone", held = how === "held"; k.does = ""; p.stoop = 0; p.trek = null; p.eyes = null; grips(held); k.held = +held; p.bag = held ? 1 : undefined; crowd.hide(p, gone); pot.visible = on === "evening" && !gone; k.is = how;
      crowd.place(p, ...(held ? ASIDE : LEAVER), true); if (held) p.eyes = [STAGE.x, STAGE.z];
    };
    const rests = () => { if (k.is !== k.to) basketIs(k.to); };
    const leaves = does => {
      const p = leaver; if (does === "out") { basketIs("held"); p.eyes = null; p.trek = { to: [1.4, -9.0, 0], wait: 0.5, by: [[4.9, -20.4], [4.75, -17.2], [3.4, -13.6]], turn: turns++ }; k.to = "gone"; return; }
      basketIs(""); if (does === "down") { grips(true); k.held = 1; p.bag = 1; } k.is = "moves"; k.does = does; k.t = 0; k.to = does === "up" ? "held" : "";
    };

    // ---- Bosco and his lorry, and where the Professor goes ----
    const { lorry, wheels, tin: putDown } = world.evening, bosco = folk.find(p => p.peels), below = folk.find(p => p.out), prof = cast.professor, WAY_OUT = 6.4; // metres it backs away
    const drive = { t: -1 };
    // ---- The names on the blackboard. He stands at its right end and writes with his left hand: the other one keeps the cane. ----
    const { board, open, shut } = world.evening, chalk = node({ geometry: SK.clay.clay().cyl({ r: 0.0062, h: 0.058, sides: 8, at: [0, 0, 0], color: "#f4f2e8", id: 190 }).done(), visible: false }), WRITES = by(BOARD, 0.845, 0.50), wrote = { back: 1, p: [0.20, 1.2, 0.35] }; add(prof.body, chalk);
    const toHim = (x, y, z) => { const [wx, wz] = by(BOARD, x, z), n = prof.node, dx = wx - n.position.x, dz = wz - n.position.z, c = Math.cos(n.rotation.y), s = Math.sin(n.rotation.y); return [dx * c - dz * s, y - n.position.y, dx * s + dz * c]; };
    const writing = r => {
      const pen = board.pen(); if (pen) wrote.p = toHim(pen[0], pen[1], 0.03 + pen[2]); else if ((wrote.back -= 0.02) < 0) { chalk.visible = false; prof.load = null; return; }
      const p = wrote.p, k = pen ? 1 : wrote.back; r.touch(1, [p[0], p[1] - (1 - k) * 0.25, p[2] - (1 - k) * 0.10], unit([-0.35, 0.42, 0.84]), unit([-0.80, -0.55, -0.10]), "pinch", 0.9);
      r.fixed = true; r.gaze(Math.atan2(p[0], p[2]) * 0.9, Math.atan2(1.62 - p[1], Math.hypot(p[0], p[2])) * 0.8);
      r.after = () => { const [x, y, z] = r.pinch(1); chalk.position.x = x; chalk.position.y = y; chalk.position.z = z; chalk.rotation.x = 1.25; chalk.rotation.y = -0.5; };
    };
    const write = () => { board.set("write"); wrote.back = 1; chalk.visible = true; prof.load = writing; const [x, z] = WRITES; goes(prof, x, z, facing(x, z, ...by(BOARD, 0.30, -0.10))); };
    const written = lied => { board.set("full", lied); chalk.visible = false; prof.load = null; };
    // A woman out of the crowd, at the names of those he owes.
    const reader = folk.find(p => p.act === "watch" && p.fem && !p.kid && !p.first), NAME = [0.16, 0.47];
    const reads = up => { if (reader.touches === up) return; reader.touches = up; const [x, z] = up ? by(BOARD, ...NAME) : reader.from; crowd.place(reader, x, z, up ? facing(x, z, ...by(BOARD, NAME[0], 0)) : reader.from[2], true); };
    let done = false, secret = false, lied = false, tied = false;
    // What the story has come to: it says what is left the day after.
    const know = (...v) => { [done, secret, lied] = v; if (!secret) tied = false; else if (done) tied = true; bench(); if (on === "names") written(lied); };
    const bench = () => { open.visible = on === "left" && !tied; shut.visible = on === "left" && tied; };
    const drives = m => { lorry.position.z = LORRY.z + m; for (const w of wheels) w.rotation.x = -m / 0.47; };
    const peels = on => { bosco.peels = on ? 1 : 0.001; bosco.eyes = null; };
    const goes = (c, x, z, yaw) => { const n = c.node; n.position.x = x; n.position.z = z; n.position.y = world.groundAt(x, z); n.rotation.y = yaw; };
    // Everything as it is when the evening begins.
    const fresh = () => {
      k.to = ""; basketIs(""); written(false); board.set(""); reads(false); drive.t = -1; drives(0); peels(true); crowd.hide(bosco, false); crowd.hide(below, true); putDown.visible = loud.visible = false; cone.position.z = 0; const h = prof.home; goes(prof, h.x, h.z, h.yaw);
      for (const p of folk) if (p.act === "watch" && !p.trek) p.yaw = p.node.rotation.y = p.from[2];
    };
    // The crowd turns round to what happens behind it, or at the blackboard; not one of them quite straight.
    const turns2 = (x, z) => { for (const p of folk) if (p.act === "watch" && !p.out) crowd.place(p, p.from[0], p.from[1], facing(p.from[0], p.from[1], x, z) + (p.seed % 1 - 0.5) * 0.4, true); };
    const seat = up => {
      for (const id in SEATS) {
        const c = cast[id], n = c.node, s = SEATS[id];
        if (up) home[id] = { x: n.position.x, y: n.position.y, z: n.position.z, yaw: n.rotation.y };
        const to = up ? { ...s, y: world.groundAt(s.x, s.z) } : { ...c.home, y: home[id].y, yaw: id === "kito" ? home[id].yaw : c.home.yaw };
        n.position.x = to.x; n.position.y = to.y; n.position.z = to.z; n.rotation.y = to.yaw;
      }
      if (own) Object.assign(own, up ? { x: SEATS.kito.x, z: SEATS.kito.z, yaw: SEATS.kito.yaw, front: SEATS.kito.front } : kept);
      cast.chiso.ground(up);
    };
    const begins = () => first.length + (hers.row ? 1 : 0); // how many it begins with
    // The first `n` of them stand in the queue, everybody else where they stood before. They walk there, one after another, or are there at once.
    const stretch = (n, slowly, again) => {
      const was = inLine; inLine = n; let k = 0;
      // Of those who stand nearest, the one with the furthest to go sets off first: nobody has to squeeze past.
      const near = all.slice(0, begins()).map((p, i) => [p, i]).reverse(), rest = all.slice(begins()).map((p, i) => [p, i + begins()]);
      [...near, ...rest].forEach(([p, i]) => {
        if (!again && i < n === i < was && (slowly || !p.trek)) return;
        if (p === adjoa) { if (i < n) { stands(...(i ? QUEUE[i] : DESK)); hold("both"); } else if (hers.row) { stands(...hers.row); hold("tin"); } return; } // she is there at once: it happens at a cut
        const to = i < n ? QUEUE[i] : p.from;
        // Between the crowd and the far part of the queue stands the cloth stall: they go round the front of it, then along beside the
        // queue, and step in at their own place. Whoever leaves goes the same way back.
        const [x, z, yaw] = QUEUE[i], by = i < begins() ? [] : [[-7.9, -25.0], [x - Math.cos(yaw) * 0.95, z + Math.sin(yaw) * 0.95]];
        if (i >= n) by.reverse();
        if (slowly && on) p.trek = { to, wait: 0.2 + k++ * 0.55, by, turn: turns++ }; else { p.trek = null; crowd.place(p, ...to, true); }
      });
    };
    // Those in front of her have paid and gone: she is at the table, and everybody behind her two places further on.
    const atTable = () => { if (!hers.row || all[0] === adjoa) return; const [a, b] = first; all = [adjoa, ...first.slice(2), ...JOINS, a, b, ...late]; for (const p of all) if (p.trek) p.trek = null; stretch(Math.max(inLine, begins()), false, true); };
    // The traders come to the stage, or go home again.
    const gathered = on => {
      const n = inLine; hers.row = null; stretch(0); if (!on) { mulenga.load = null; mu.up = false; mu.t = -1; } mu.row = on ? [mulenga.node.position.x, mulenga.node.position.z, mulenga.node.rotation.y] : null; z.row = on ? [ziada.node.position.x, ziada.node.position.z, ziada.node.rotation.y] : null; z.t = -1; ziada.led = false; ziada.setWalk(0); carries(on ? "under" : ""); hers.row = on ? [adjoa.node.position.x, adjoa.node.position.z, adjoa.node.rotation.y] : null; fresh();
      all = [...first, ...JOINS, ...late]; if (on) all.splice(2, 0, adjoa); hold(on ? "tin" : ""); stretch(n && n + (on ? 1 : -1));
    };
    // Whoever speaks in the queue turns out of it, so that we see her face.
    const speaks = who => {
      if (who) rests();
      if (mu.up && who === "mulenga") mu.shy = 0;
      if (z.at === "beside" && z.row) { if (z.t >= 0 && who) isAt("beside"); if (z.t < 0) ziada.node.rotation.y = who === "ziada" ? -0.95 : z.yaw; }
      if (hers.row && all.indexOf(adjoa) < inLine && adjoa.load) adjoa.node.rotation.y = who !== "adjoa" ? hers.yaw : all[0] === adjoa ? 2.05 : 3.55; };
    const line = up => { if (!up) stretch(0); else if (!inLine) stretch(first.length); };
    const set = up => {
      asked = up; if (on === up) return;
      const was = on === "evening", is = up === "evening"; on = up;
      world.setEvening(up); bench(); if (up === "names") written(lied); if (was !== is) { crowd.setLong(null); stretch(0); fresh(); crowd.setEvening(is); seat(is); basketIs(""); }
    };
    // What a line of the story does to it: people join the queue and leave it. For some lines the picture shows something other than
    // whoever speaks: where the eye is, what it looks at, and the same for an upright window.
    const SIGHTS = {
      comes: { eye: [-0.80, 2.25, -35.1], look: [0.42, 1.20, -31.0], tall: { eye: [-1.6, 2.75, -36.4], look: [0.15, 0.70, -31.3] } },
      waits: { eye: [-0.9, 1.7, -30.2], look: [0.3, 1.25, -32.6], tall: { eye: [-1.0, 1.7, -29.8], look: [0.35, 0.9, -32.6] } },
      climbs: { eye: [1.9, 1.9, -30.2], look: [-0.75, 1.75, -34.2], tall: { eye: [1.6, 2.0, -29.2], look: [-0.7, 1.4, -34.2] } },
      inside: { eye: [-0.27, 2.86, -33.36], look: [-0.64, 2.24, -34.00], tall: { eye: [-0.10, 3.0, -32.95], look: [-0.52, 2.05, -34.02] } },
      plays: { eye: [0.75, 2.45, -31.75], look: [-0.78, 1.90, -34.0], tall: { eye: [0.9, 2.3, -30.4], look: [-0.7, 1.4, -34.0] } },
      shoes2: { eye: [-1.15, 2.35, -31.3], look: [-2.62, 1.75, -34.55], tall: { eye: [-1.5, 2.3, -30.4], look: [-2.62, 1.55, -34.55] } },
      slow: { eye: [-2.05, 2.30, -31.75], look: [-2.98, 2.02, -34.5], tall: { eye: [-2.2, 2.4, -30.9], look: [-2.72, 1.75, -34.5] } },
      rain: { eye: [1.75, 2.3, -33.1], look: [0.05, 1.95, -36.0], tall: { eye: [2.05, 2.4, -31.9], look: [1.30, 1.65, -36.3] } },
      choir: { eye: [0.75, 1.70, -27.0], look: [-0.35, 1.25, -23.5], tall: { eye: [0.75, 1.75, -27.0], look: [0.45, 0.95, -23.5] } },
      basket: { eye: [3.7, 1.75, -26.2], look: [4.15, 0.92, -22.2], tall: { eye: [3.6, 1.95, -28.0], look: [4.08, 0.55, -22.3] }, at: [4.0, -22.0] },
      goes: { eye: [3.7, 1.80, -25.8], look: [4.55, 1.05, -20.5], tall: { eye: [3.9, 1.9, -26.5], look: [4.55, 0.65, -20.5] }, at: [4.6, -21.2] },
      long: { eye: [-14.9, 6.7, 26.0], look: [-13.7, 0.4, 2.4], tall: { eye: [-15, 9.5, 28], look: [-15, -3, 8] } }, // from Njeri's, along it to the stage
      desk: { eye: [-2.2, 2.1, -32.6], look: [-5.4, 0.5, -30.1], tall: { eye: [-1.5, 2.7, -33.2], look: [-5.05, -0.3, -30.35] } },
      names: { eye: [4.52, 1.62, -30.00], look: [5.72, 1.31, -31.72], tall: { eye: [4.85, 1.80, -28.4], look: [6.10, 0.62, -31.6] }, at: [5.55, -31.3], key: [4.9, 2.2, -30.3] },
      owed: { eye: [4.35, 1.70, -29.1], look: [5.15, 1.25, -31.95], tall: { eye: [4.85, 1.9, -28.3], look: [5.72, 0.5, -31.7] }, at: [5.55, -31.3], key: [4.7, 2.2, -29.8] },
      told2: { eye: [5.05, 1.12, -30.55], look: [5.45, 0.92, -31.62], tall: { eye: [4.40, 1.60, -28.2], look: [5.62, 0.40, -31.7] }, at: [5.55, -31.3], key: [4.9, 1.9, -30.4] },
      finds: { eye: [7.35, 1.78, -29.3], look: [5.78, 1.16, -31.45], tall: { eye: [6.9, 2.0, -28.9], look: [5.4, 0.62, -31.4] }, at: [5.55, -31.3], key: [5.9, 2.2, -30.2] },
      sheet: { eye: [4.2, 1.75, -28.6], look: [5.6, 0.98, -31.7], tall: { eye: [4.0, 2.0, -27.4], look: [5.7, 0.35, -31.7] } },
      tin: { eye: [-12.02, 1.93, 34.02], look: [-13.24, 1.20, 33.30], tall: { eye: [-11.35, 2.1, 34.45], look: [-13.13, 0.80, 33.10] } },
      shut: { eye: [-14.42, 1.92, 34.12], look: [-13.19, 1.14, 33.20], tall: { eye: [-13.95, 2.1, 35.2], look: [-13.1, 0.75, 33.3] } },
      paper: { eye: [-4.0, 1.5, -28.9], look: [-4.72, 0.18, -31.4], tall: { eye: [-3.9, 1.9, -28.2], look: [-4.7, -0.35, -31.4] } },
      queue: { eye: [-8.0, 1.9, -32.6], look: [-5.1, 1.0, -29.6], tall: { eye: [-9.5, 2.9, -33.4], look: [-5.35, -0.4, -30.0] } }, // from beside the table: Adjoa is the third
      shoes: { eye: [0.35, 2.3, -31.8], look: [-1.25, 1.85, -35.5], tall: { eye: [0.3, 2.7, -30.3], look: [-0.75, 1.0, -35.5] } },
      lorry: { eye: [3.0, 3.7, -27.2], look: [-0.5, 1.0, -19.6], tall: { eye: [0.6, 4.2, -29.2], look: [-1.35, -0.4, -20.0] } },
      bosco: { eye: [-0.7, 1.75, -24.3], look: [-1.75, 1.25, -21.4], tall: { eye: [-0.9, 1.95, -25.4], look: [-1.9, 0.75, -21.4] }, at: [-2.0, -21.5], key: [-1.5, 2.5, -23.0] },
      leaves: { eye: [-7.6, 2.9, -24.6], look: [-0.6, 0.9, -16.6], tall: { eye: [-6.4, 3.6, -27.0], look: [-0.2, -0.9, -17.8] } },
      board: { eye: [4.9, 2.0, -27.9], look: [6.2, 1.0, -31.7], tall: { eye: [5.7, 2.5, -26.6], look: [6.95, 0.0, -31.6] }, key: [6.0, 2.05, -30.2] },
      told: { eye: [-6.0, 2.2, -25.0], look: [-2.7, 1.2, -21.9], tall: { eye: [-6.7, 2.4, -25.7], look: [-3.0, 0.75, -21.95] }, at: [-2.0, -21.5], key: [-2.4, 2.5, -23.0] },
      empty: { eye: [0.7, 2.7, -38.7], look: [0.9, 0.9, -30], tall: { eye: [1.5, 2.95, -39.4], look: [2.2, 0.43, -31.4] } }
    };
    const WORDS = { two: 2, three: 3, four: 4, six: 6 };
    const tell = text => {
      if (on === "names") return /^The blackboard is still here/.test(text) ? SIGHTS.sheet : null;
      if (on === "left") cast.ziada.attend?.(true); // she has put her work down before he gets to her
      if (on === "left" && /^At her bench, Ziada is not humming/.test(text)) return SIGHTS.tin;
      if (on === "left" && /^Ziada puts the screw back into the tin/.test(text)) { tied = true; bench(); return SIGHTS.shut; }
      if (on === "left") return /^It is the next morning|^The paper on the table/.test(text) ? SIGHTS.paper : /orange robot is still on its box/.test(text) ? SIGHTS.empty : null;
      if (!on) return null;
      let m;
      hers.reach = 0; rests();
      if (/^Ziada comes through the crowd/.test(text)) { isAt("row"); isAt("beside", true); return SIGHTS.comes; }
      if (/^Ziada climbs onto the stage/.test(text)) { isAt("stage"); return SIGHTS.climbs; }
      if (/^Ziada unties the wire/.test(text)) { isAt("stage"); carries("open"); return SIGHTS.inside; }
      if (/^Ziada presses a button/.test(text)) { isAt("stage"); carries("open"); z.press = 1; return SIGHTS.plays; }
      if (/^Your right arm (shakes|goes up)/.test(text)) return SIGHTS.plays;
      if (/^Mulenga has carried his own/.test(text)) { isAt("row"); carries("under"); brings(true); mu.shy = 1; return SIGHTS.shoes2; }
      if (/^Mulenga plays the tape that he found/.test(text)) { brings(true); mu.press = 1; mu.t = 0; return SIGHTS.slow; }
      if (/^"Trust the rain!" says the Professor's orange robot, in the same/.test(text)) { brings(true); mu.press = 1; cast.other.setTalking(true); return SIGHTS.rain; }
      if (/^"And that is our choir/.test(text)) return SIGHTS.choir;
      if (/^"The robot on wheels was the Professor's once/.test(text)) { brings(false); leaves("up"); return SIGHTS.basket; } // at this cut Mulenga goes back to the traders; his loudspeaker stays
      if (/^The man at the back puts his basket down/.test(text)) { leaves("down"); return SIGHTS.basket; }
      if (/The man at the back walks out with his basket/.test(text)) { leaves("out"); stretch(Math.min(MOST, inLine + 4), true); return SIGHTS.goes; }
      if (/^Ziada (is standing where you left|stands in front of the stage with)/.test(text)) { isAt("beside"); z.yaw = -1.55; return SIGHTS.waits; }
      if (/^Behind the crowd, Bosco's coffee lorry/.test(text)) return SIGHTS.lorry;
      if (/^A queue forms at the table/.test(text)) { if (inLine < 3) stretch(3); stretch(Math.max(begins(), inLine), true); return SIGHTS.queue; }
      else if ((m = /\b(two|three|four|six) more people join the queue/i.exec(text))) stretch(Math.min(MOST, inLine + WORDS[m[1].toLowerCase()]), true) || /behind Adjoa/.test(text) ? SIGHTS.queue : null;
      else if (/Four people leave the queue/.test(text)) { stretch(Math.max(begins(), inLine - 4), true); return SIGHTS.queue; }
      else if (/goes to join the queue/.test(text)) stretch(Math.min(MOST, inLine + 1), true);
      else if (/^Adjoa turns round in the queue/.test(text)) return "adjoa";
      else if (/Adjoa has reached the table/.test(text)) { atTable(); hers.reach = 1; return SIGHTS.desk; }
      else if (/walk back to the table/.test(text)) { atTable(); stretch(Math.min(MOST, inLine + 3), true); return SIGHTS.desk; }
      else if (/^Adjoa puts her roll of banknotes back/.test(text)) { atTable(); hold("tin"); return SIGHTS.desk; }
      else if (/^Adjoa climbs onto the stage/.test(text)) { hold(""); putDown.visible = true; stands(-1.15, -35.25, 0.22); return SIGHTS.shoes; }
      // The Professor at the door of his van, and Bosco, who has not tried to start his lorry.
      else if (/the Professor has walked away from the stage/.test(text)) { stretch(0); hold(""); if (hers.row) stands(...hers.row); goes(prof, 1.0, -20.85, PI + 0.1); turns2(0, -19.5); return SIGHTS.lorry; }
      else if (/^"My lorry will not start/.test(text)) { bosco.eyes = [1.0, -20.85]; return SIGHTS.bosco; }
      else if (/Bosco stops peeling his onion/.test(text)) { peels(false); bosco.eyes = [1.0, -20.85]; return SIGHTS.bosco; }
      else if (/\bsays Bosco\b/.test(text) || /^"The robot said that a sat/.test(text)) return SIGHTS.bosco;
      else if (/^Bosco climbs down from his lorry/.test(text)) { crowd.hide(bosco, true); crowd.hide(below, false); const [x, z] = by(BOARD, 1.25, 0.45); goes(prof, x, z, facing(x, z, 2, -25)); turns2(BOARD.x, BOARD.z); return SIGHTS.board; }
      // The last five names are written while we look on; then every name is there, and what he has paid.
      else if (/^So the people say their names/.test(text)) { write(); return SIGHTS.names; }
      else if (/^The people who paid a fee tonight/.test(text)) { written(false); const [x, z] = by(BOARD, 1.25, 0.45); goes(prof, x, z, facing(x, z, 2, -25)); return SIGHTS.owed; }
      else if (/^Chisomo picks up his two banknotes/.test(text)) { written(false); reads(true); const [x, z] = by(BOARD, 2.3, 2.2); goes(prof, x, z, facing(x, z, ...by(BOARD, 0, 0))); return SIGHTS.finds; }
      else if (/^(Baba Tunde nods|Somebody turns the music on)/.test(text)) { if (reader.touches) { const [x, z] = by(BOARD, 1.25, 0.45); goes(prof, x, z, facing(x, z, 2, -25)); } reads(false); written(false); return null; }
      else if (/^(At the bottom of the blackboard|Under your sentence are two)/.test(text)) { reads(false); written(true); return SIGHTS.told2; }
      else if (/^"Move your lorry, Bosco/.test(text)) { peels(false); const x = -4.0, z = -22.3; goes(cast.njeri, x, z, facing(x, z, -2.0, -21.5)); bosco.eyes = [x, z]; return SIGHTS.told; }
      else if (/^Bosco drives his coffee lorry/.test(text)) { crowd.hide(bosco, true); drive.t = 0; return SIGHTS.leaves; }
      else if (/^You go on waving\. The queue grows/.test(text)) { crowd.setLong(QUEUE); stretch(all.length); return SIGHTS.long; }
      else if (/^Adjoa pays the fee/.test(text)) { atTable(); hers.reach = 1; return SIGHTS.desk; }
      else if (/^The Professor writes every payment/.test(text)) { if (all[0] === adjoa) hold("tin"); return "professor"; } // the picture goes to him, though he says nothing
      return null;
    };
    // Is anything of it in the picture? Three round patches of ground, against the way the eye looks; walls in between don't count.
    const SPOTS = [[0, -25, 13], [3, 5, 4], [2.4, 27, 6]];
    const seen = (eye, look) => { const lx = look.x - eye.x, lz = look.z - eye.z, l = Math.hypot(lx, lz) || 1; return SPOTS.some(([x, z, r]) => { const dx = x - eye.x, dz = z - eye.z, d = Math.hypot(dx, dz); return d < r + 1 || Math.acos(Math.max(-1, Math.min(1, (dx * lx + dz * lz) / (d * l)))) < 0.95 + Math.asin(Math.min(1, r / d)); }); };
    return {
      get on() { return on === "evening"; }, get asked() { return asked === "evening"; }, get inLine() { return inLine; }, know, set, line, tell, gathered, speaks,
      want(up) { asked = up; },
      update(eye, look, dt) {
        board.update(dt); if (z.t >= 0) comes(dt); if (mu.t >= 0) beats(dt);
        // It shakes as the engine starts, gathers way backwards, and stops where the van can pass. On to the next line, and it is there already.
        if (drive.t >= 0) { drive.t += dt; const u = Math.min(1, Math.max(0, drive.t - 0.7) / 4.6), k = u * u * u * (u * (6 * u - 15) + 10); drives(WAY_OUT * k); lorry.position.y = Math.sin(drive.t * 46) * 0.004; lorry.rotation.x = Math.sin(Math.PI * 2 * u) * -0.010; }
        if (asked !== on && !seen(eye, look)) { set(asked); return true; } return false; }
    };
  };
  SK.evening = { build, direct, FOLK, SEATS };
})();
