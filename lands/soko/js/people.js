// Everybody in the market: PoWBoT, the named cast at their stalls, the Professor and his machine waiting out of sight,
// the crowd and the animals. This file only sets them in their places and turns the handle once a frame.
(() => {
  "use strict";
  const SK = window.SK, { node, add } = SK.math;
  // Where the cast stand when the world has no stall for them.
  const PLACES = { ziada: [-13, 33, 0.6], chiso: [2.4, 27, 0], kito: [3, 5, 0], njeri: [-20, 17, 1.2], vusi: [20, 17, -1.2], adjoa: [-29, -2, 1.5], sunday: [29, -2, -1.5], graca: [-20, -22, 0.6], mulenga: [20, -22, -0.6], speciose: [-37, -20, 1.1], professor: [0, -36, 0], other: [1.7, -36.4, -0.12] };
  // `crowd` is how full the market is, in hundredths: 100 is everybody (64 people), a phone asks for 60 (38 people).
  const create = ({ world, crowd: size = 100 }) => {
    const root = node(), bot = SK.bot.create(), cast = {}, spot = { x: 0, z: 0 };
    add(root, bot.node);
    if (world.spawn) { bot.node.position.x = world.spawn.x; bot.node.position.z = world.spawn.z; bot.node.position.y = world.groundAt(world.spawn.x, world.spawn.z); bot.node.rotation.y = world.spawn.yaw || 0; }
    const placeOf = id => {
      const s = world.stalls?.[id], p = PLACES[id], x = s ? s.x : p[0], z = s ? s.z : p[1];
      return { x, z, y: s?.y ?? world.groundAt(x, z), yaw: s?.yaw ?? p[2] };
    };
    // The crowd's cloth is cut first: the big pictures want the empty corner of the sheet.
    const crowd = SK.crowd.create({ world, bot, crowd: size });
    add(root, crowd.root);
    { const p = placeOf("other"), q = placeOf("professor"); if (!world.stalls?.other) { p.x = q.x + 1.7; p.z = q.z - 0.4; p.y = q.y; } cast.other = SK.bot.createOther(p); add(root, cast.other.node); }
    for (const id in SK.cast.CAST) { cast[id] = SK.cast.person(id, SK.cast.CAST[id], placeOf(id)); add(root, cast[id].node); }
    if (cast.kito) { const h = cast.kito.home, n = SK.bao.one.node; n.position.x = h.x; n.position.y = h.y; n.position.z = h.z; n.rotation.y = h.yaw + SK.cast.CAST.kito.place[2]; add(root, n); }
    // Chisomo runs errands: short legs of a walk round home, with stops to look about. If somebody else has put him down
    // away from home (the finale does) he stays exactly where he was put.
    const kid = cast.chiso, TROT = SK.cast.CAST.chiso.trot.speed, home = { x: kid.x, z: kid.z }, run = { x: kid.x, z: kid.z, wait: 3, speed: 0, n: 0, px: kid.x, pz: kid.z };
    let still = false;
    const errands = (dt, t) => {
      if (still) { kid.setWalk(0); return; }
      const p = kid.node.position, b = bot.node.position, near = Math.hypot(p.x - b.x, p.z - b.z) < 3.4;
      if (Math.abs(p.x - run.px) + Math.abs(p.z - run.pz) > 0.5) { run.px = p.x; run.pz = p.z; run.speed = 0; run.x = p.x; run.z = p.z; }
      if (Math.hypot(p.x - home.x, p.z - home.z) > 9) { kid.setWalk(0); return; }
      run.wait -= dt;
      const dx = run.x - p.x, dz = run.z - p.z, d = Math.hypot(dx, dz), go = !near && run.wait <= 0 && d > 0.25;
      if (!go && !near && run.wait <= 0) { run.n++; const a = run.n * 2.4, r = 0.8 + (run.n * 0.37 % 1) * 2.4; world.resolve(home.x + Math.cos(a) * r, home.z + Math.sin(a) * r, 0.4, spot); run.x = spot.x; run.z = spot.z; run.wait = 2.5 + (run.n * 0.61 % 1) * 5; }
      run.speed += ((go ? Math.min(TROT, 0.3 + d * 2) : 0) - run.speed) * SK.math.damp(6, dt);
      if (run.speed > 0.05) {
        if (d > 0.05) kid.node.rotation.y = SK.math.turn(kid.node.rotation.y + SK.math.turn(Math.atan2(dx, dz) - kid.node.rotation.y) * SK.math.damp(7, dt));
        world.resolve(p.x + Math.sin(kid.node.rotation.y) * run.speed * dt, p.z + Math.cos(kid.node.rotation.y) * run.speed * dt, 0.3, spot); p.x = spot.x; p.z = spot.z;
      } else if (near) kid.node.rotation.y = SK.math.turn(kid.node.rotation.y + SK.math.turn(Math.atan2(b.x - p.x, b.z - p.z) - kid.node.rotation.y) * SK.math.damp(5, dt));
      p.y += (world.groundAt(p.x, p.z) - p.y) * SK.math.damp(12, dt); run.px = p.x; run.pz = p.z; kid.setWalk(run.speed < 0.03 ? 0 : (Math.sqrt(0.3025 + 1.8 * run.speed / TROT) - 0.55) / 0.9); // the steps keep up with the ground
    };
    // Everybody with tools has a place to work (`place` in the cast): by the stall, a turn away from where they stand to talk,
    // or for Vusi a short walk off, at his braai. As PoWBoT comes near they put the tools down, come to the front and wait;
    // when he has gone they go back to work. Ziada stretches her legs in between.
    const workers = [], angle = SK.math.turn, soft = SK.math.damp;
    for (const id in cast) {
      const s = SK.cast.CAST[id]; if (!s?.place) continue;
      const c = cast[id], h = c.home, q = Math.cos(h.yaw), k = Math.sin(h.yaw), W = ([x, z]) => [h.x + x * q + z * k, h.z - x * k + z * q];
      const walks = !!s.via, path = [[0, 0], ...(s.via || []), ...(walks ? [s.place] : [])].map(W);
      add(root, c.tools);
      workers.push({ from: s.near, turn: s.slow || 3.2, c, h, path, walks, yaw: h.yaw + s.place[2], stops: (s.stops || []).map(W), out: null, n: 0, wait: 14, leg: 0, near: false, speed: 0, px: c.x, pz: c.z });
    }
    const tend = (w, dt) => {
      const { c, h, path } = w, p = c.node.position, R = c.node.rotation, b = bot.node.position;
      // Put down somewhere else (the finale does that), they stay there until they are put back.
      if (c.led) { w.px = p.x; w.pz = p.z; w.speed = 0; return; } // the last evening walks them itself (js/evening.js)
      if (Math.abs(p.x - w.px) + Math.abs(p.z - w.pz) > 0.5) { w.speed = 0; c.setWalk(0); w.px = p.x; w.pz = p.z; }
      if (Math.hypot(p.x - h.x, p.z - h.z) > 5) { c.tend(false); return; }
      w.near = c.engaged || Math.hypot(h.x - b.x, h.z - b.z) < (w.from || (w.walks || w.stops.length ? 8 : 6)) + (w.near ? 1.5 : 0);
      const goal = w.near ? 0 : path.length - 1; if (w.near) w.out = null;
      const to = w.out || path[w.leg], dx = to[0] - p.x, dz = to[1] - p.z, d = Math.hypot(dx, dz), last = w.leg === goal, go = d > (last ? 0.05 : 0.25);
      if (!go && !last && c.free) w.leg += Math.sign(goal - w.leg);
      const there = !go && last && !w.out, face = go && c.free ? Math.atan2(dx, dz) : w.out || w.near || !there && !go ? h.yaw : there ? w.yaw : R.y, off = angle(face - R.y);
      c.tend(there && !w.near && Math.abs(off) < 0.08);
      if (w.stops.length && !w.near && !go && (w.wait -= dt) <= 0) { w.out = w.out ? null : w.stops[w.n++ % w.stops.length]; w.wait = w.out ? 4 : 16; if (w.out) c.tend(false); }
      if (!c.free) { w.speed = 0; c.setWalk(0); if (!w.near) R.y = angle(R.y + off * soft(6, dt)); return; }
      // A turn on the spot first, then off; and the last of the way is slower.
      if (go || Math.abs(off) > 0.01) R.y = angle(R.y + SK.math.clamp(off * soft(6, dt), -w.turn * dt, w.turn * dt));
      const top = w.walks ? (w.near ? 1.35 : 0.95) : w.near ? 1.0 : 0.78;
      w.speed += ((go && Math.abs(off) < 0.9 ? Math.min(top, 0.25 + (last ? d : 9) * 1.6) : 0) - w.speed) * soft(7, dt);
      if (go && w.speed > 0.01) { const l = Math.min(d, w.speed * dt) / d; p.x += dx * l; p.z += dz * l; p.y = world.groundAt(p.x, p.z); }
      w.px = p.x; w.pz = p.z; c.setWalk(w.speed < 0.03 ? 0 : (Math.sqrt(0.3025 + 2.535 * w.speed) - 0.55) / 0.9);
    };
    // The meat on Vusi's braai: the piece in his tongs comes up with them, goes over, and lies the other way up.
    const meat = world.stalls?.vusi?.meat || [], flip = meat.map(() => ({ up: 0, was: 0 }));
    const turnMeat = () => {
      const m = cast.vusi?.turn;
      meat.forEach((n, i) => {
        const f = flip[i], on = m?.at && m.i === i, h = on ? m.hold : 0; let x = 0, y = 0, z = 0;
        if (on && m.over > 0) f.up = m.over; else if (f.up) { if (f.up > 0.5) f.was = 1 - f.was; f.up = 0; }
        if (h > 0) { const g = n.parent, w = m.at, a = g.parent.rotation.y + g.rotation.y, c = Math.cos(a), s = Math.sin(a), W = g.world, X = w[0] - W[12], Z = w[2] - W[14]; x = X * c - Z * s - n.lies[0]; y = Math.max(0, w[1] - W[13] - n.lies[1] - 0.005); z = X * s + Z * c + 0.05 - n.lies[2]; }
        n.position.x = n.lies[0] + x * h; n.position.y = n.lies[1] + y * h; n.position.z = n.lies[2] + z * h; n.rotation.z = (f.was + f.up) * Math.PI;
      });
    };
    const late = {}, botEye = { x: 0, y: 0, z: 0 };
    for (const id in cast) late[id] = 0;
    let frame = 0;
    // A soft dark patch under every foot, or in the shade nothing holds people to the ground: for the nearest few, paler with distance, so
    // that none comes or goes at once, and paler as a foot is lifted. Whoever sits or rides needs none.
    const MOST = SK.math.PHONE ? 4 : SK.ink.FEET / 2, SIGHT = 13, feet = { spots: new Float32Array(SK.ink.FEET * 4), count: 0 }, near = [], sole = [0, 0, 0];
    // Every foot that comes down while somebody walks: x, z, for the sound of it (audio.js empties the list).
    const steps = feet.steps = [], tread = (s, i, y) => { const up = s.up || (s.up = [0, 0]), h = sole[1] - y; if (h > 0.05) up[i] = 1; else if (h < 0.025 && up[i]) { up[i] = 0; if (steps.length < 12) steps.push(sole[0], sole[2]); } };
    const crowdFoot = (p, i) => { const m = p.leg[i].ft.world; for (let k = 0; k < 3; k++) sole[k] = m[4 + k] * -0.063 + m[8 + k] * 0.04 + m[12 + k]; };
    const stands = [...Object.values(cast).filter(c => c.foot).map(who => ({ who, d: 0, at: i => who.foot(i, sole) })), ...crowd.people.filter(p => !/^(sit|boda|ride)$/.test(p.act || "")).map(who => ({ who, d: 0, at: i => crowdFoot(who, i) }))];
    // The renderer asks, once everybody is where this picture has them.
    const from = { x: 0, z: 0 }; feet.place = () => {
      const eye = from;
      near.length = 0;
      for (const s of stands) { const n = s.who.node, p = n.position; if (!n.visible) continue; s.d = Math.hypot(p.x - eye.x, p.z - eye.z); if (s.d < SIGHT) near.push(s); }
      near.sort((a, b) => a.d - b.d);
      const far = near.length > MOST ? near[MOST].d : SIGHT, n = Math.min(near.length, MOST); feet.count = n * 2;
      for (let i = 0; i < n * 2; i++) { const s = near[i >> 1], { who, d, at } = s, y = who.node.position.y; at(i & 1); tread(s, i & 1, y); feet.spots.set([sole[0], y, sole[2], 0.9 * (who.seen ?? 1) * SK.math.clamp((far - d) / 3) * (1 - SK.math.smooth(0.02, 0.20, sole[1] - y))], i * 4); }
    };
    return {
      root, bot, cast, crowd, feet,
      setBusy: crowd.setBusy,
      // Chisomo stops where he is, and nobody passes in front of whoever is speaking at `p`; without one, all go on.
      holdStill(p) { still = !!p; crowd.lane.on = !!p; if (p) { crowd.lane.x = p.x; crowd.lane.z = p.z; run.speed = 0; } },
      update(dt, elapsed, eye) {
        frame++;
        const b = bot.node.position; botEye.x = b.x; botEye.y = b.y + bot.headY; botEye.z = b.z;
        bot.update(dt, elapsed);
        errands(dt, elapsed); for (const w of workers) tend(w, dt); turnMeat();
        for (const id in cast) {
          const c = cast[id]; if (!c.node.visible) continue;
          const p = c.node.position, d = Math.hypot(p.x - eye.x, p.z - eye.z);
          late[id] += dt;
          if (SK.math.PHONE && d > 20 && (frame + id.length) % 4) continue;
          c.update(Math.min(late[id], 0.12), elapsed, Math.hypot(p.x - b.x, p.z - b.z), botEye, d); late[id] = 0;
        }
        crowd.update(dt, elapsed, eye); from.x = eye.x; from.z = eye.z;
      }
    };
  };
  SK.people = { create };
})();
