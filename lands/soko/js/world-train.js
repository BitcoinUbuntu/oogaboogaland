// The train on the line of world-rail.js: the engine, the carriage, then goods wagons. It drives in nose first from one tunnel, stands with the carriage at
// the platform, and drives off nose first into the other; the next time it comes back from there. Heading east its wagons stand along the yard. Heading west
// they stand over the crossing, so that stop is short. Before anything moves over the crossing, it shuts: nobody may step onto it any more, the poles come down once the last one is off, and only then does the
// train set off. Eight passengers take turns: four ride away, the other four shop here until it is due. Nobody appears or vanishes in sight.
// `SK.train.now` tells others (the sound) what it does: phase, speed (east is plus), which way it heads (dir, 1 is east), where the engine and all
// the cars are, how far the engine is into a tunnel (deep). Load after world-rail.js.
(() => {
  "use strict";
  const SK = window.SK = window.SK || {};
  const { node, add, vec, clamp, smooth } = SK.math, PI = Math.PI, RAD = PI / 180;
  const R = SK.rail, { at, deep, LONG, WEST, Z, TOP, CROSS, STATION, FLOOR } = R;
  // The goods wagons behind the carriage, in order, some a second time in other paint. The animals ride well away from the fuel. PITCH: how far two
  // couplings reach into each other. ?wagons=name,name tries others.
  const RED = { "#8d9f86": "#a24a35", "#6e806a": "#7d3529", "#adbda4": "#bf6850" }, GREEN = { "#a24a35": "#3f8a6b", "#7d3529": "#2d664f", "#bf6850": "#68ab8d", "#3462b8": "#d89a35", "#264a8d": "#a87326", "#5f8ad6": "#ebb95f" };
  const GREY = { "#8f5a4b": "#a9adb0", "#6b4038": "#7f858b", "#ad7766": "#c8ccce", "#53343a": "#5a565e" };
  const WAGONS = [["wagon-covered"], ["wagon-cattle"], ["wagon-sheeted"], ["wagon-copper"], ["wagon-containers"], ["wagon-tank"], ["wagon-tank", GREY], ["wagon-containers", GREEN], ["wagon-copper"], ["wagon-covered", RED]], PITCH = 0.27, TRY = new URLSearchParams(location.search).get("wagons");
  // Where the carriage's middle stands at the station; the engine is so far ahead of it, and its nose; WHEEL is half a wheel.
  const REST = STATION, AHEAD = 13.12, NOSE = AHEAD + 6.3, WHEEL = 0.42;
  const FAST = { arrive: 7, leave: 8.5 }, PULL = 0.34, BRAKE = 0.34;
  // Seconds: at the station, away (from, more), and how long before it comes the passengers go up to the platform.
  const STAY = 65, SHORT = 26, GONE = [80, 60], EARLY = 34;
  // The crossing between its poles: nobody may be here when a train comes. Then the road beyond it, as far as the posts.
  const NEAR = -56.8, FAR = -63.2, ROAD = [23.7, 30.7, -66.55, FAR], LINK = [24.1, 29.9, -66.55, -52], POSTS = [24.3, 25.35, 26.4, 27.45, 28.5, 29.55, 30.6].map(x => [x, -67]);

  const now = { phase: "stay", t: 24, dir: 1, s: REST, speed: 0, deep: -LONG, engine: { x: 0, z: 0 }, carriage: { x: 0, z: 0 }, cars: [] };
  let tail = 0; // from the carriage's middle to the end of the last wagon
  const gate = { shut: false, ring: false, down: 0 }, me = { x: 0, z: 0 };
  let people = [], doors = 1, turn = 0, cars = [], poles = [], glow = null, light = null, soot = null;

  // ---- the crossing ---------------------------------------------------------------------------------------------------------
  const between = z => z < NEAR && z > FAR;
  const free = () => !(between(me.z) && Math.abs(me.x - CROSS) < 5) && !people.some(p => p.node.visible && between(p.z) && Math.abs(p.x - CROSS) < 5);
  const linked = () => !gate.shut || between(me.z) && Math.abs(me.x - CROSS) < 5;
  // Whoever walks the road waits behind the last one there, and hurries when the poles are coming down behind them.
  const pace = (p, want) => {
    if (between(p.z)) { p.line = undefined; return Math.max(want, p.go * (gate.shut ? 1.15 : 1)); }
    if (!gate.shut) { p.line = undefined; return want; }
    const side = p.z > Z ? 1 : -1, left = side > 0 ? p.z - NEAR : FAR - p.z;
    if (left > 7 || Math.cos(p.yaw) * side > 0.2) { p.line = undefined; return want; }
    if (p.line === undefined) p.line = people.filter(q => q !== p && q.line !== undefined && (q.z > Z ? 1 : -1) === side).length * 0.62;
    return left < 0.75 + p.line ? 0 : want;
  };

  // ---- the passengers -------------------------------------------------------------------------------------------------------
  // Each: which end of the carriage, where they stand in it (along it from its middle), on the platform, and in the yard (x, z, turn).
  const SPOTS = [[1, 1.5, [7.0, -57.62], [-3.75, -49.95, -0.8]], [1, 3.0, [6.05, -57.35], [-3.7, -48.95, -1.9]], [-1, 1.5, [-0.95, -57.6], [-4.85, -49.9, 0.8]], [-1, 3.0, [-0.1, -57.3], [-4.75, -48.85, 2.0]]];
  const riders = [];
  const LAND = { resolve(x, z, r, out) { out.x = x; out.z = z; return out; }, groundAt: (x, z) => z < -53.6 ? FLOOR : x > 0.8 && x < 5.2 && z < -51.95 ? FLOOR * (-51.95 - z) / 1.65 : 0 };
  const passenger = (p, i, track) => {
    const [end, deep, deck, yard] = SPOTS[i % 4], door = STATION + end * 5.6, step = STATION + (end > 0 ? 1.05 : -1.05), mid = STATION + end * 4.4;
    const seat = [STATION + end * deep, Z], way = pts => { const a = pts[pts.length - 2], b = pts[pts.length - 1], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, w = track([...pts, [b[0] + (b[0] - a[0]) / l * 1.6, b[1] + (b[1] - a[1]) / l * 1.6]]); w.end = w.at[pts.length - 1]; return w; };
    const o = p.trip = {
      i, inside: i < 4, end, deep, deck, yard, state: i < 4 ? "seat" : "yard", rode: false, wait: 0,
      on: way([deck, [door - end * 0.25, -57.75], [door, -58.5], [door, Z + 0.25], [door - end * 0.35, Z], seat]),
      off: way([seat, [door - end * 0.35, Z], [door, Z + 0.25], [door, -57.9], [mid, -56.1], [step + end * 0.9, -55.7], [step, -54.7], [step, -51.4], [1.2, -50.75], [-2.4, -50.55], yard]),
      up: way([yard, [-2.4, -50.55], [1.2, -50.75], [step, -51.4], [step, -54.7], [step + end * 0.9, -55.7], [mid - end * 1.2, -56.3], deck])
    };
    p.act = "stand"; p.lane = 0; p.dir = 1; p.veer = 0; p.s = 0; p.go = p.pace = 0.95 + (i % 3) * 0.08; riders.push(p); return o;
  };
  const start = (i, end) => i < 4 ? [STATION + SPOTS[i % 4][0] * SPOTS[i % 4][1], Z, 0] : SPOTS[i % 4][3];
  const set = (p, state, way) => { const o = p.trip; o.state = state; o.wait = 0; p.walk = way || null; if (way) { p.s = 0; p.act = "trip"; } else p.act = "stand"; };
  // Before a passenger's step: what next? Returns whether they ride, and so stand still while the train carries them.
  const plan = (p, dt) => {
    const o = p.trip, open = now.phase === "stay" && doors > 0.95; o.wait += dt;
    if (p.walk) { if (p.s >= p.walk.end - 0.12) set(p, o.state === "on" ? "seat" : o.state === "off" ? "yard" : "deck"); }
    else if (o.state === "yard") { if (now.phase === "away" && turn - now.t < EARLY && o.wait > (o.i % 4) * 1.4) set(p, "up", o.up); }
    else if (o.state === "deck") { if (open && now.t > 2 + (o.i % 2) * 2.2 && !riders.some(q => q.trip.rode || q.trip.state === "off" && q.z < -56.6)) set(p, "on", o.on); }
    else if (o.state === "seat" && o.rode && open && now.t > 1.2 + (1 - o.i % 2) * 2.4) { o.rode = false; set(p, "off", o.off); }
    if (!p.walk && o.state !== "seat") { const want = o.state === "yard" ? o.yard[2] : PI; let d = (want - p.yaw) % (PI * 2); if (d > PI) d -= PI * 2; if (d < -PI) d += PI * 2; p.yaw += clamp(d, -2.4 * dt, 2.4 * dt); p.node.rotation.y = p.yaw; p.speed = 0; }
    if (o.state !== "seat") return false;
    // The train has turned round while it was away: whoever sat at one end of the platform still does.
    const c = cars[0], m = c.body.matrix, l = now.dir * o.end * o.deep, face = o.end * -0.5 + (o.i % 2) * 0.4;   // they look out of the window
    p.x = m[12] + m[0] * l; p.z = m[14] + m[2] * l; p.yaw = Math.atan2(-m[2] * now.dir, m[0] * now.dir) + face; p.speed = 0;
    const n = p.node; n.position.x = p.x; n.position.z = p.z; n.position.y = m[13] + m[1] * l + FLOOR - TOP; n.rotation.y = p.yaw;
    return true;
  };
  const settled = () => !riders.some(p => p.trip.state === "on" || p.trip.rode || p.trip.state === "deck" || p.trip.state === "up" || p.trip.state === "off" && p.z < -57.4);
  const gone = p => p.trip.state === "seat" && !cars[0].body.visible;

  // ---- the train ------------------------------------------------------------------------------------------------------------
  // A carriage or engine stands on its two bogies; each bogie turns with the rails under it, each pair of wheels with the way it has gone.
  const drawn = new Map(), F = SK.kit.FLOATS;
  const car = (name, root, G, paint) => {
    const body = node({ matrix: new Float32Array(16) }), bogies = [], wheels = [], leaves = {}, by = {}; body.moves = true;
    const parts = SK.ours.shape(name, paint && Object.fromEntries(Object.entries(paint).map(([a, b]) => [[1, 3, 5].map(i => parseInt(a.slice(i, i + 2), 16)).join(), b]))), dress = g => { let d = drawn.get(g); if (!d) drawn.set(g, d = G.merge([G.place(g, 0, 0, 0, 0, 1, { glow: 0.2 })])); return d; };
    let reach = 0; for (const s of parts) if (!s.name) for (let i = 0; i < s.g.data.length; i += F) reach = Math.max(reach, Math.abs(s.g.data[i]));
    for (const s of parts) {
      if (!s.name) { add(body, node({ geometry: dress(s.g) })); continue; }
      if (s.name.includes(" wheels ")) continue;
      const joint = node({ matrix: s.home }), part = node({ geometry: dress(s.g) }); add(joint, part); add(body, joint);
      if (s.name.endsWith("bogie")) { bogies.push({ part, at: s.home[12] }); by[s.name] = { part, home: s.home }; } else leaves[s.name] = part;
    }
    // A wheel's place is told from the model's middle; it hangs under its bogie, whose own axes have z up.
    for (const s of parts) if (s.name.includes(" wheels ")) { const b = by[s.name.split(" wheels ")[0]], w = node({ geometry: dress(s.g), position: vec(s.home[12] - b.home[12], b.home[14] - s.home[14], s.home[13] - b.home[13]) }); add(b.part, w); wheels.push(w); }
    add(root, body);
    return { body, bogies, wheels, leaves, ahead: 0, half: Math.max(...bogies.map(b => b.at)), reach, s: 0, box: [0, 0, 0, 0], at: { x: 0, z: 0, s: 0, axles: [] } };
  };
  const stand = (c, s) => {
    const d = now.dir; s = c.s = s + d * c.ahead; const [ax, az, ay] = at(s - d * c.half), [bx, bz, by] = at(s + d * c.half), m = c.body.matrix;
    let x = bx - ax, y = by - ay, z = bz - az; const l = Math.hypot(x, y, z); x /= l; y /= l; z /= l; const k = Math.hypot(x, z), u = -z / k, w = x / k; // across: level, to the right of the way
    m[0] = x; m[1] = y; m[2] = z; m[3] = 0; m[4] = -w * y; m[5] = w * x - u * z; m[6] = u * y; m[7] = 0; m[8] = u; m[9] = 0; m[10] = w; m[11] = 0; m[12] = (ax + bx) / 2; m[13] = (ay + by) / 2 + TOP; m[14] = (az + bz) / 2; m[15] = 1;
    const head = Math.atan2(z * d, x * d); for (const b of c.bogies) b.part.rotation.z = head - at(s + d * b.at)[3];
    for (const v of c.wheels) v.rotation.y = (d * s / WHEEL) % (PI * 2);
    const e = c.reach * Math.abs(x) + 1.5, f = c.reach * Math.abs(z) + 1.5; c.at.x = m[12]; c.at.z = m[14]; c.at.s = s; c.box[0] = m[12] - e; c.box[1] = m[12] + e; c.box[2] = m[14] - f; c.box[3] = m[14] + f;
  };
  const build = ({ put, lamp, solid, root, smokes, G, kit }) => {
    for (const s of SK.ours.shape("crossing")) if (s.name) {
      const hold = node({ position: vec(CROSS, 0, Z) }), joint = node({ matrix: s.home }), part = node({ geometry: G.merge([G.place(s.g, 0, 0, 0, 0, 1, { glow: 0.2 })]) });
      hold.moves = true; add(joint, part); add(hold, joint); add(root, hold); poles.push(part);
    }
    cars = [car("carriage", root, G), car("engine", root, G)]; cars[1].ahead = AHEAD; tail = cars[0].reach;
    for (const [name, paint] of TRY ? TRY.split(",").map(n => [n]) : WAGONS) if (SK.marketModels.models[name]) { const c = car(name, root, G, paint); c.ahead = -(tail + c.reach - PITCH); tail = c.reach - c.ahead; cars.push(c); }
    if (cars.length > 2) { const last = cars[cars.length - 1]; add(last.body, node({ geometry: G.merge([G.place(SK.ours.shape("tail-lamp")[0].g, 0, 0, 0, 0, 1, { glow: 0.2 })]), position: vec(-4.95, 0.81, -0.55) })); }
    for (const c of cars) { c.at.axles = c.bogies.map(b => b.at); now.cars.push(c.at); }
    glow = lamp(0, 2.6, 0, 9, 1, 0.82, 0.5); light = lamp(0, 3.0, 0, 5, 1, 0.76, 0.46); smokes.push(soot = { x: 0, y: 0, z: 0, size: 0.5, moves: true });
    // Posts across the road beyond the crossing, and a fence on either side of it: people pass, whatever rolls does not.
    const post = kit.mesh().cyl({ r: 0.11, h: 0.92, at: [0, 0.44, 0], sides: 8, color: "#fff1d6" }).cyl({ r: 0.118, h: 0.2, at: [0, 0.62, 0], sides: 8, color: "#d8432e" }).cyl({ r: 0.09, h: 0.06, at: [0, 0.92, 0], sides: 8, color: "#fff1d6" }).done();
    for (const [x, z] of POSTS) { put(post, x, 0, z, 0, 1, null, "rail"); solid(x, z, 0.09, 0.09); }
    stand(cars[0], now.s); stand(cars[1], now.s); move(0);
  };
  const go = (phase, t = 0) => { now.phase = phase; now.t = 0; turn = t; };
  // How far the train has come its own way, and whether it is, or is about to be, on the crossing.
  const way = () => now.dir * now.s, over = () => {
    const p = now.phase, k = now.dir * CROSS; if (p === "away" || way() - tail > k + 5.5) return false;
    return p === "shut" || p === "leave" || now.dir * REST + NOSE > k - 4;
  };
  const move = dt => {
    now.t += dt; const p = now.phase, was = now.s;
    if (p === "stay" && now.t > (gate.shut ? SHORT : STAY) && settled()) go("shut");
    else if (p === "shut" && doors <= 0 && (gate.down >= 1 || !gate.shut) && now.t > 5) { for (const q of riders) if (q.trip.state === "seat") q.trip.rode = true; go("leave"); }
    else if (p === "leave" && deep(now.s - now.dir * tail) >= 3 && way() > 0) { go("away", GONE[0] + Math.random() * GONE[1]); now.dir = -now.dir; now.s = -now.dir * ((now.dir > 0 ? WEST : LONG) + NOSE + 3); }
    else if (p === "away" && now.t > turn) go("call");
    else if (p === "call" && (gate.down >= 1 || !gate.shut) && now.t > 5) go("arrive");
    else if (p === "arrive" && now.dir * (REST - now.s) <= 0.002) { now.s = REST; go("stay"); }
    if (now.phase === "leave") { now.speed = now.dir * Math.min(FAST.leave, Math.abs(now.speed) + PULL * dt); now.s += now.speed * dt; }
    else if (now.phase === "arrive") { const left = now.dir * (REST - now.s), v = Math.min(FAST.arrive, Math.max(0.12, Math.sqrt(2 * BRAKE * Math.max(0, left - 0.02)))); now.speed = now.dir * v; now.s = left <= v * dt ? REST : now.s + now.speed * dt; }
    else now.speed = 0;
    // Shut from the call, or before it sets off, until the last wheel is over it. Its bell rings only while something moves.
    gate.shut = over(); gate.ring = gate.shut && now.phase !== "stay";
    gate.down = clamp(gate.down + (!gate.shut ? -dt / 3.2 : gate.down < 0.45 || free() ? dt / 3.4 : 0));
    for (const n of poles) n.rotation.y = 80 * RAD * smooth(0, 1, gate.down);
    doors = clamp(doors + (now.phase === "stay" ? dt / 1.6 : now.phase === "shut" ? -dt / 1.6 : 0));
    const swing = smooth(0, 1, doors), leaf = cars[0].leaves, near = now.dir > 0 ? swing : 0, far = now.dir > 0 ? 0 : swing;   // only those on the platform's side
    leaf["Door near back"].rotation.z = 88 * RAD * near; leaf["Door near front"].rotation.z = 88 * RAD * (1 - near); leaf["Door far back"].rotation.z = -88 * RAD * far; leaf["Door far front"].rotation.z = 88 * RAD * far;
    if (now.s !== was || !dt) for (const c of cars) stand(c, now.s);
    // Its lamps, and what the engine puffs, go with it.
    const m = cars[1].body.matrix, n = cars[0].body.matrix, here = now.phase !== "away" && now.phase !== "call";
    glow.x = here ? m[12] + m[0] * 7.6 : 1e4; glow.z = m[14] + m[2] * 7.6; light.x = here ? n[12] : 1e4; light.z = n[14]; light.y = n[13] + 2.7;
    soot.x = m[12] - m[0] * 1.55; soot.y = m[13] + 3.5; soot.z = m[14] - m[2] * 1.55; now.deep = deep(cars[1].s); soot.size = now.deep > -2 ? 0 : 0.34 + 0.3 * clamp(Math.abs(now.speed) / 3) * (now.phase === "leave" ? 1 : 0.5);
    now.engine.x = m[12]; now.engine.z = m[14]; now.carriage.x = n[12]; now.carriage.z = n[14];
  };
  // What is in the tunnel, or behind the north shops, isn't drawn.
  const look = eye => { for (const c of cars) c.body.visible = deep(c.s) - c.reach < 1 && SK.station.seen(eye, ...c.box); };
  // Is this place inside the train? The camera keeps out of it.
  const full = (x, y, z) => cars.some(({ reach, body: { matrix: m, visible } }) => { const dx = x - m[12], dz = z - m[14]; return visible && Math.abs(dx * m[8] + dz * m[10]) < 1.6 && Math.abs(dx * m[0] + dz * m[2]) < reach && y > m[13] && y < m[13] + 4.1; });
  const update = (dt, x, z) => { me.x = x; me.z = z; move(Math.min(dt, 0.1)); };
  SK.train = { build, update, look, full, pace, linked, passenger, start, plan, gone, riders, now, gate, LAND, LINK, ROAD, POSTS, NEAR, FAR, COUNT: 8, crowd: p => { people = p; }, everybody: () => people, skip: t => { now.t = Math.max(now.t, turn - t); } };
})();
