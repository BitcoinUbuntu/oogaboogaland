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
    let still = false;
    const errands = (dt, t) => {
      if (still) { kid.setWalk(0); return; }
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
    const late = {}, botEye = { x: 0, y: 0, z: 0 };
    for (const id in cast) late[id] = 0;
    // A soft dark patch under every foot, or in the shade nothing holds people to the ground: for the nearest few, paler with distance, so
    // that none comes or goes at once, and paler as a foot is lifted. Whoever sits or rides needs none.
    const MOST = SK.math.PHONE ? 4 : SK.ink.FEET / 2, SIGHT = 13, feet = { spots: new Float32Array(SK.ink.FEET * 4), count: 0 }, near = [], sole = [0, 0, 0];
    const crowdFoot = (p, i) => { const m = p.leg[i].ft.world; for (let k = 0; k < 3; k++) sole[k] = m[4 + k] * -0.063 + m[8 + k] * 0.04 + m[12 + k]; };
    const stands = [...Object.values(cast).filter(c => c.foot).map(who => ({ who, d: 0, at: i => who.foot(i, sole) })), ...crowd.people.filter(p => !/^(sit|boda|ride)$/.test(p.act || "")).map(who => ({ who, d: 0, at: i => crowdFoot(who, i) }))];
    // The renderer asks, once everybody is where this picture has them.
    const from = { x: 0, z: 0 }; feet.place = () => {
      const eye = from;
      near.length = 0;
      for (const s of stands) { const n = s.who.node, p = n.position; if (!n.visible) continue; s.d = Math.hypot(p.x - eye.x, p.z - eye.z); if (s.d < SIGHT) near.push(s); }
      near.sort((a, b) => a.d - b.d);
      const far = near.length > MOST ? near[MOST].d : SIGHT, n = Math.min(near.length, MOST); feet.count = n * 2;
      for (let i = 0; i < n * 2; i++) { const { who, d, at } = near[i >> 1], y = who.node.position.y; at(i & 1); feet.spots.set([sole[0], y, sole[2], 0.9 * (who.seen ?? 1) * SK.math.clamp((far - d) / 3) * (1 - SK.math.smooth(0.02, 0.20, sole[1] - y))], i * 4); }
    };
    let frame = 0;
    return {
      root, bot, cast, crowd, feet,
      setBusy: crowd.setBusy,
      // Chisomo stops where he is, and nobody passes in front of whoever is speaking at `p`; without one, all go on.
      holdStill(p) { still = !!p; crowd.lane.on = !!p; if (p) { crowd.lane.x = p.x; crowd.lane.z = p.z; run.speed = 0; } },
      update(dt, elapsed, eye) {
        frame++;
        const b = bot.node.position; botEye.x = b.x; botEye.y = b.y + bot.headY; botEye.z = b.z;
        bot.update(dt, elapsed);
        errands(dt, elapsed);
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
