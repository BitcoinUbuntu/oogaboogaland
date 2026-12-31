// The dust PoWBoT's wheels kick up: a little as he rolls along, a good deal more when he sprints. Soft see-through puffs that swell,
// drift and thin out. Only from bare sand: tiles and boards give none.
(() => {
  "use strict";
  const SK = window.SK, { node, add, clamp, lerp, smooth, random } = SK.math, MANY = 90;
  const create = root => {
    const rand = random(41), shape = SK.kit.mesh().ball({ r: 0.5, squash: 0.82, sides: 14, rings: 9, color: "#ffe6bd", ink: false }).done();
    const puffs = Array.from({ length: MANY }, () => { const n = node({ geometry: shape, castShadow: false, visible: false }); n.soft = true; add(root, n); return { n, age: 9, life: 1, size: 0, thick: 0, vx: 0, vy: 0, vz: 0 }; });
    let next = 0, gone = 0, side = 1, was = 0;
    // `fast` is 0 at a walk and 1 at a full sprint.
    const kick = (x, y, z, yaw, speed, fast) => {
      const p = puffs[next], sin = Math.sin(yaw), cos = Math.cos(yaw), wide = side * 0.12 + (rand() - 0.5) * lerp(0.06, 0.22, fast), back = 0.05 + rand() * 0.10; next = (next + 1) % MANY; side = -side;
      p.age = 0; p.thick = lerp(0.62, 0.86, fast); p.life = lerp(0.60, 1.05, fast) * (0.8 + rand() * 0.4); p.size = lerp(0.26, 0.74, fast) * (0.7 + rand() * 0.6);
      // Thrown up and out behind him, and dragged along a little.
      const drag = speed * lerp(0.06, 0.14, fast), out = side * -lerp(0.15, 0.55, fast) * (0.5 + rand());
      p.vx = sin * drag + cos * out; p.vz = cos * drag - sin * out; p.vy = lerp(0.22, 0.95, fast) * (0.6 + rand() * 0.8);
      p.n.position.x = x - sin * back + cos * wide; p.n.position.z = z - cos * back - sin * wide; p.n.position.y = y + p.size * 0.12; p.n.rotation.y = rand() * 6.28;
    };
    return {
      puffs,
      // Coming down from a hop: a ring of it, all round.
      land(at) { for (let i = 0; i < 8; i++) kick(at.x, at.y, at.z, i * Math.PI / 4 + rand() * 0.4, 1.6, 0.18 + rand() * 0.2); },
      update(dt, at, walk, run, calm) {
        const v = Math.abs(at.speed), fast = calm ? 0 : smooth(walk * 1.05, run * 0.92, v);
        if (at.sand && v > 0.7) {
          gone += v * dt;
          const every = lerp(0.30, 0.19, fast);
          for (let n = 0; gone > every && n < 4; n++) { gone -= every; kick(at.x - Math.sin(at.yaw) * gone, at.y, at.z - Math.cos(at.yaw) * gone, at.yaw, v, fast * (0.75 + rand() * 0.25)); }
          // Setting off at a sprint: one good cloud.
          if (!calm && was < walk * 1.08 && v >= walk * 1.08) for (let i = 0; i < 6; i++) kick(at.x, at.y, at.z, at.yaw, v, 0.8);
        } else gone = 0;
        was = v;
        for (const p of puffs) {
          p.age += dt;
          const t = clamp(p.age / p.life), n = p.n; n.visible = t < 1;
          if (!n.visible) continue;
          const slow = Math.exp(-2.6 * dt); p.vx *= slow; p.vy *= slow; p.vz *= slow;
          n.position.x += p.vx * dt; n.position.y += p.vy * dt; n.position.z += p.vz * dt;
          n.scale.x = n.scale.y = n.scale.z = p.size * (0.30 + 0.70 * Math.sqrt(t));
          n.glow = p.thick * smooth(0, 0.05, t) * (1 - smooth(0.25, 1, t));
        }
      }
    };
  };
  SK.dust = { create };
})();
