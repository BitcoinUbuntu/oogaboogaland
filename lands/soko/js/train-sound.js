// The train of world-train.js, heard: its engine, the wheels over the rails, doors, brakes, the horn, and the bell at the crossing.
//   const t = SK.trainSound.create(scape); t.update(SK.train.now, SK.train.gate)      scape: soundscape.js
(() => {
  "use strict";
  const SK = window.SK = window.SK || {}, { abs, min, max, floor } = Math;
  // Rails are eight metres long. The two pairs of wheels of a bogie are so far from its middle. An engine so deep in the tunnel is heard no more.
  const RAIL = 8, PAIR = [-0.95, 0.95], GONE = 21, BELL = [30.5, -57.5];
  const create = scape => {
    const run = scape.follow("loco-run", 10, 95), diesel = scape.follow("diesel", 7, 65), bell = scape.follow("station-bell", 5, 60);
    const horn = { leave: scape.follow("horn-leave", 16, 170, true), come: scape.follow("horn-come", 16, 170, true), near: scape.follow("horn-near", 16, 170, true) };
    const seams = []; let phase = null, pull = 0, blown = false;
    bell.x = BELL[0]; bell.z = BELL[1];
    const at = (name, loud, p, near, far, rate, wait) => scape.once(name, loud, p.x, p.z, near, far, rate, wait), blow = h => { h.go = true; blown = true; };
    return { horn, run, diesel, bell,
      update(now, gate) {
        const { engine: e, carriage: c } = now, v = abs(now.speed), inside = 1 - min(1, max(0, now.deep) / GONE), here = now.phase === "away" || now.phase === "call" ? 0 : inside;
        if (now.phase !== phase) {
          if (phase !== null) {
            if (now.phase === "shut" || now.phase === "stay") { const wait = now.phase === "stay" ? 0.5 : 0; at("door", 1.5, c, 4, 26, 0.72, wait); at("latch", 1.1, c, 4, 26, 0.6, wait + 1.4); }
            if (now.phase === "leave" || now.phase === "stay") at("hiss", 1.3, e, 6, 45, 1, 0);
          }
          phase = now.phase; blown = false;
        }
        // Once before it leaves, long and far off when it is due, and short before the station as it comes in.
        if (!blown) { if (phase === "shut" && now.t > 2.6) blow(horn.leave); else if (phase === "call" && now.t > 1.5) blow(horn.come); else if (phase === "arrive" && abs(e.x) < 62) blow(horn.near); }
        for (const k in horn) { horn[k].x = e.x; horn[k].z = e.z; horn[k].loud = phase === "call" ? 0.8 : 1; }
        pull += ((phase === "leave" ? 1 : phase === "arrive" ? 0.35 : 0) - pull) * 0.02;
        run.x = diesel.x = e.x; run.z = diesel.z = e.z;
        run.loud = 2.3 * min(1, v / 3.5) * here; run.rate = 0.8 + 0.035 * v;
        diesel.loud = (1.5 + 1.3 * pull) * here; diesel.rate = 1 + 0.42 * pull;
        bell.loud = gate.ring ? 0.9 : 0;
        // Every wheel of the engine and the carriage; of a goods wagon one blow a bogie. What is still or already in a tunnel makes no sound.
        let i = 0; now.cars.forEach((q, j) => { for (const b of q.axles) for (const a of j < 2 ? PAIR : [0]) { const s = q.s + now.dir * (b + a), n = floor(s / RAIL), k = i++; if (seams[k] !== undefined && abs(n - seams[k]) === 1 && v && abs(s) < SK.rail.LONG) at("clack", 0.35 + 0.1 * v, q, 6, 60); seams[k] = n; } });
      }
    };
  };
  SK.trainSound = { create };
})();
