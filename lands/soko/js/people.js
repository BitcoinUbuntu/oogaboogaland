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
    // Chisomo runs errands: short legs of a walk round home, with stops to look about. If somebody else has put him down
    // away from home (the finale does) he stays exactly where he was put.
    const kid = cast.chiso, home = { x: kid.x, z: kid.z }, run = { x: kid.x, z: kid.z, wait: 3, speed: 0, n: 0, px: kid.x, pz: kid.z };
    const errands = (dt, t) => {
      const p = kid.node.position, b = bot.node.position, near = Math.hypot(p.x - b.x, p.z - b.z) < 3.4;
      if (Math.abs(p.x - run.px) + Math.abs(p.z - run.pz) > 0.5) { run.px = p.x; run.pz = p.z; run.speed = 0; run.x = p.x; run.z = p.z; }
      if (Math.hypot(p.x - home.x, p.z - home.z) > 9) { kid.setWalk(0); return; }
      run.wait -= dt;
      const dx = run.x - p.x, dz = run.z - p.z, d = Math.hypot(dx, dz), go = !near && run.wait <= 0 && d > 0.25;
      if (!go && !near && run.wait <= 0) { run.n++; const a = run.n * 2.4, r = 0.8 + (run.n * 0.37 % 1) * 2.4; world.resolve(home.x + Math.cos(a) * r, home.z + Math.sin(a) * r, 0.4, spot); run.x = spot.x; run.z = spot.z; run.wait = 2.5 + (run.n * 0.61 % 1) * 5; }
      run.speed += ((go ? 1.9 : 0) - run.speed) * SK.math.damp(6, dt);
      if (run.speed > 0.05) {
        if (d > 0.05) kid.node.rotation.y = SK.math.turn(kid.node.rotation.y + SK.math.turn(Math.atan2(dx, dz) - kid.node.rotation.y) * SK.math.damp(7, dt));
        world.resolve(p.x + Math.sin(kid.node.rotation.y) * run.speed * dt, p.z + Math.cos(kid.node.rotation.y) * run.speed * dt, 0.3, spot); p.x = spot.x; p.z = spot.z;
      } else if (near) kid.node.rotation.y = SK.math.turn(kid.node.rotation.y + SK.math.turn(Math.atan2(b.x - p.x, b.z - p.z) - kid.node.rotation.y) * SK.math.damp(5, dt));
      p.y += (world.groundAt(p.x, p.z) - p.y) * SK.math.damp(12, dt); run.px = p.x; run.pz = p.z; kid.setWalk(run.speed / 1.9);
    };
    // Ziada stretches her legs in front of her bench now and then, while nobody needs her: a few steps, a look, and back to
    // where she stands to talk. As PoWBoT comes near she turns for home at once.
    const zi = cast.ziada, at = zi.home, STOPS = [[1.9, 0.9], [0, 0], [-1.7, 1.2], [0, 0]], stroll = { n: 3, wait: 5, speed: 0, px: at.x, pz: at.z };
    const stretch = dt => {
      const p = zi.node.position, b = bot.node.position, R = zi.node.rotation, c = Math.cos(at.yaw), s = Math.sin(at.yaw);
      // Put down somewhere else (the finale does that), she stays there until she is put back.
      if (Math.abs(p.x - stroll.px) + Math.abs(p.z - stroll.pz) > 0.5) { stroll.speed = 0; stroll.wait = 5; stroll.n = 3; stroll.px = p.x; stroll.pz = p.z; zi.setWalk(0); }
      if (Math.hypot(p.x - at.x, p.z - at.z) > 4) return;
      const near = Math.hypot(at.x - b.x, at.z - b.z) < 9;
      if (near && stroll.n % 2 === 0) { stroll.n++; stroll.wait = 0; }
      const [x, z] = STOPS[stroll.n], dx = at.x + x * c + z * s - p.x, dz = at.z - x * s + z * c - p.z, d = Math.hypot(dx, dz), go = d > 0.12;
      if (!go && (stroll.wait -= dt) <= 0 && !near) { stroll.n = (stroll.n + 1) % STOPS.length; stroll.wait = stroll.n % 2 ? 9 : 4; }
      // She turns on the spot first, then goes; and the last of the way she slows.
      const face = go ? Math.atan2(dx, dz) : at.yaw + (stroll.n === 0 ? 0.7 : stroll.n === 2 ? -0.6 : 0), off = SK.math.turn(face - R.y);
      if (go || Math.abs(off) > 0.01) R.y = SK.math.turn(R.y + SK.math.clamp(off * SK.math.damp(6, dt), -3.2 * dt, 3.2 * dt));
      stroll.speed += ((go && Math.abs(off) < 0.9 ? Math.min(near ? 1.0 : 0.78, 0.25 + d * 1.6) : 0) - stroll.speed) * SK.math.damp(7, dt);
      if (go && stroll.speed > 0.01) { const l = Math.min(d, stroll.speed * dt) / d; world.resolve(p.x + dx * l, p.z + dz * l, 0.3, spot); p.x = spot.x; p.z = spot.z; p.y = world.groundAt(p.x, p.z); }
      stroll.px = p.x; stroll.pz = p.z; zi.setWalk(stroll.speed < 0.03 ? 0 : (Math.sqrt(0.3025 + 2.535 * stroll.speed) - 0.55) / 0.9);
    };
    const late = {}, botEye = { x: 0, y: 0, z: 0 };
    for (const id in cast) late[id] = 0;
    let frame = 0;
    return {
      root, bot, cast, crowd,
      setBusy: crowd.setBusy,
      update(dt, elapsed, eye) {
        frame++;
        const b = bot.node.position; botEye.x = b.x; botEye.y = b.y + 1.1; botEye.z = b.z;
        bot.update(dt, elapsed);
        errands(dt, elapsed); stretch(dt);
        for (const id in cast) {
          const c = cast[id]; if (!c.node.visible) continue;
          const p = c.node.position, d = Math.hypot(p.x - eye.x, p.z - eye.z);
          late[id] += dt;
          if (d > 20 && (frame + id.length) % 4) continue;
          c.update(Math.min(late[id], 0.12), elapsed, Math.hypot(p.x - b.x, p.z - b.z), botEye, d); late[id] = 0;
        }
        crowd.update(dt, elapsed, eye);
      }
    };
  };
  SK.people = { create };
})();
