// The studio for borrowed bodies: a plain floor, one person, any pose. Here poses are photographed, measured for flesh going
// through flesh, and worked loose. Nothing in the game loads this.
(() => {
  "use strict";
  const SK = window.SK, { node, add, vec, updateWorld } = SK.math, canvas = document.getElementById("view"), F = SK.kit.FLOATS;
  const ink = SK.ink.create(canvas), env = SK.ink.createEnv(), root = node(), cam = { position: vec(0, 1.3, 4), target: vec(0, 0.95, 0), fov: 0.5, near: 0.12, far: 420, fade: 1 };
  SK.ink.daylight(0.3, env); env.shadowHalf = 6;
  add(root, node({ geometry: SK.kit.mesh().box({ size: [400, 0.1, 400], at: [0, -0.05, 0], color: "#c9793f", id: 1 }).done(), castShadow: false }));
  const people = {}; let who = null, clock = 1;
  for (const id in SK.cast.CAST) { const p = SK.cast.person(id, Object.create(SK.cast.CAST[id], { hidden: { value: false } }) /* the live entry: a pose changed in the console shows at once */, { x: 0, y: 0, z: 0, yaw: 0 }); if (p.flesh) people[id] = p; }
  const run = (p, seconds, pose, walk = 0, each) => { for (let i = 0; i < seconds * 30; i++) { clock += 1 / 30; p.setWalk(walk); if (pose) p.gesture(pose); p.update(1 / 30, clock, 99, null, 0); each?.(i); } };
  // pose "work" is the day's work; "talk" lets them talk.
  const stand = (id, pose, mood = "neutral", walk = 0) => {
    root.children.length = 1; who = people[id]; add(root, who.node); who.setMood(mood); who.setTalking(pose === "talk"); who.gesture(null); who.tend(pose === "work"); /* tools are picked up first */
    who.lookAt(...(pose === "work" ? [null] : [0.6, 1.4, 4])); run(who, pose === "work" ? 3.4 : 2.2, pose === "work" || pose === "talk" ? null : pose, walk); updateWorld(root, null); return who;
  };
  // From the pose they are in towards another, looking in on the way.
  const move = (p, pose, seconds, each) => { p.tend(!pose); if (!pose) { p.gesture(null); p.lookAt(null); } run(p, seconds, pose, 0, each); };
  // How far the hands still are from where the pose wants them, in millimetres. Work moves by itself, so it gets some rope.
  const short = p => Math.round(Math.max(...p.arm.map(a => Math.hypot(a.now[0] - a.want[0], a.now[1] - a.want[1], a.now[2] - a.want[2]))) * 1000) / 10;
  // How far the wrists are bent out of line with the forearm, in degrees. A real one gives out at about 80.
  const wrists = p => { const S = p.flesh.S, at = n => { const k = p.flesh.at(n) * 3; return [S[k], S[k + 1], S[k + 2]]; }, way = (a, b) => { const v = b.map((x, i) => x - a[i]), l = Math.hypot(...v); return v.map(x => x / l); }; return Math.round(Math.max(...["L", "R"].map(s => { const w = at("wrist." + s), a = way(at("lowerarm02." + s), w), b = way(w, at("finger3-1." + s)); return Math.acos(Math.min(1, a[0] * b[0] + a[1] * b[1] + a[2] * b[2])) * 180 / Math.PI; }))); };
  const shoot = (yaw, y = 0.86, dist = 4, fov = 0.5) => { cam.fov = fov; cam.target.y = y; cam.position.x = Math.sin(yaw) * dist; cam.position.y = y + 0.10 * dist; cam.position.z = Math.cos(yaw) * dist; ink.render(root, cam, env); };
  // ---- Measuring: the real skin, bent as the card bends it, sorted into arms, clothes and head ----
  const TRUNK = new Set([7, 60, 62, 66]);
  const CLOTHES = /^(Shirt|Vest|Trousers|Apron|Bib|Back panel|Cloth|Pocket|Waistband|Neckband|Turn-up|Bag|Letter|Skirt|Coat|Lapel|Towel|Sash)/;
  const sorts = new Map(), sort = p => { const g = p.flesh.geometry, { names, own, pieces } = p.flesh.model; let s = sorts.get(g); if (s) return s; s = { L: { up: [], fore: [], hand: [] }, R: { up: [], fore: [], hand: [] }, torso: [] }; sorts.set(g, s);
    for (let i = 0; i < g.index.length; i += 3) { const v = g.index[i], ink = g.data[v * F + 10]; let b = 0; for (let a = 1; a < 4; a++) if (g.skin[v * 8 + 4 + a] > g.skin[v * 8 + 4 + b]) b = a; const n = names[g.skin[v * 8 + b]], k = /finger|wrist/.test(n) ? "hand" : /lowerarm/.test(n) ? "fore" : /upperarm/.test(n) ? "up" : null; const part = own && pieces.body.parts[ink]; if (k ? own ? /^(Arms|Shirt|Cuff|Coat|Puff)/.test(part) : ink === 7 || ink === 60 : own ? CLOTHES.test(part) : TRUNK.has(ink)) (k ? s[n.slice(-1)][k] : s.torso).push(v, g.index[i + 1], g.index[i + 2]); } return s; };
  const bent = (g, B) => { const n = g.data.length / F, X = new Float32Array(n * 3);
    for (let v = 0; v < n; v++) for (let a = 0; a < 4; a++) { const w = g.skin[v * 8 + 4 + a] / 255; if (!w) continue; const b = g.skin[v * 8 + a] * 12; for (let r = 0; r < 3; r++) X[v * 3 + r] += w * (B[b + r * 4] * g.data[v * F] + B[b + r * 4 + 1] * g.data[v * F + 1] + B[b + r * 4 + 2] * g.data[v * F + 2] + B[b + r * 4 + 3]); }
    return X; };
  const parts = p => {
    const g = p.flesh.geometry, s = sort(p); let X = bent(g, p.flesh.bones);
    const faceOf = p => { const f = p.flesh.model.pieces.face, keep = X, I = []; for (let i = 0; i < f.geometry.index.length; i += 3) if (/^(Head|Beard|Moustache)/.test(f.parts[f.geometry.data[f.geometry.index[i] * F + 10]])) I.push(...f.geometry.index.subarray(i, i + 3)); X = bent(f.geometry, p.flesh.bones); const out = solid(I); X = keep; return out; };
    const solid = I => { const map = new Map(), P = [], J = I.map(v => { if (!map.has(v)) { map.set(v, map.size); P.push(X[v * 3], X[v * 3 + 1], X[v * 3 + 2]); } return map.get(v); }), lo = [9, 9, 9], hi = [-9, -9, -9]; P.forEach((v, i) => { lo[i % 3] = Math.min(lo[i % 3], v); hi[i % 3] = Math.max(hi[i % 3], v); }); return { P: Float32Array.from(P), I: Uint32Array.from(J), lo, hi }; };
    // The head, brought into the same frame: the face and skull only.
    const chest = p.node.children[0].children[0], head = chest.children[0]; updateWorld(root, null); const inv = SK.math.mat4.create(), m = SK.math.mat4.create(); SK.math.mat4.invert(inv, p.node.children[0].world); SK.math.mat4.mul(m, inv, head.world);
    const out = { torso: solid(s.torso), head: p.flesh.own ? faceOf(p) : SK.poke.solid([[head.geometry, m]]) }; for (const k of ["L", "R"]) out[k] = { up: solid(s[k].up), fore: solid(s[k].fore), hand: solid(s[k].hand) }; return out;
  };
  const poke = p => {
    const q = parts(p), D = SK.poke.depth, out = {}, put = (k, v) => { if (v > 0.05) out[k] = +v.toFixed(1); };
    for (const [a, b, n] of [["L", "R", "left"], ["R", "L", "right"]]) { for (const k of ["up", "fore", "hand"]) if (k !== "hand" || a === "L") put(`${n} hand in other ${k}`, Math.max(D(q[a].hand, q[b][k]), k === "hand" ? D(q[b].hand, q[a].hand) : 0)); if (a === "L") put("forearm in forearm", Math.max(D(q.L.fore, q.R.fore), D(q.R.fore, q.L.fore))); put(`${n} forearm in other up`, D(q[a].fore, q[b].up)); put(`${n} hand in clothes`, D(q[a].hand, q.torso)); put(`${n} forearm in clothes`, D(q[a].fore, q.torso)); put(`${n} hand in head`, D(q[a].hand, q.head)); }
    return out;
  };
  // Works a pose loose: thousands of small seeded nudges to where the hands go, the arms being strings of balls. The numbers
  // it returns go into BORROWED in js/people-cast.js; `poke` then measures the real skin. `head` lets a hand rest at the chin.
  const loosen = (id, name, tries = 6000, seed = 7) => {
    const p = people[id], R = p.flesh, now = [new Float32Array(10), new Float32Array(10)], shapes = [], pose = { set(m, ...v) { const i = m > 0 ? 0 : 1; for (const k of [0, 3, 6]) v[k] *= m; now[i].set(v.slice(0, 9)); now[i][9] = v[10]; shapes[i] = v[9]; }, gaze() {} };
    if (name === "work") SK.cast.CAST[id].work(pose, 7); else SK.cast.BORROWED[name](pose, 0);
    const still = { lean: 0, turn: 0, tip: 0, shift: 0, sink: 0.007, roll: 0, hipTurn: 0, nod: 0, look: 0, rise: 0, pace: 0, go: 0, long: 0.2 }, start = [...now[0], ...now[1]], rand = SK.math.random(seed), B = R.at, S = R.S;
    const at = n => [S[B(n) * 3], S[B(n) * 3 + 1], S[B(n) * 3 + 2]], mix = (a, b, t, w) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t, w];
    const string = s => { const A = at("upperarm01." + s), E = at("lowerarm01." + s), W = at("wrist." + s), o = { up: [], fore: [], hand: [] }; [0.1, 0.3, 0.5, 0.7, 0.9].forEach((t, i) => { o.up.push(mix(A, E, t, [0.056, 0.056, 0.055, 0.052, 0.046][i])); o.fore.push(mix(E, W, t, [0.044, 0.043, 0.038, 0.032, 0.028][i])); });
      for (let f = 2; f < 6; f++) { const K = at(`finger${f}-1.${s}`), M = at(`finger${f}-2.${s}`), Z = at(`finger${f}-3.${s}`); o.hand.push(mix(W, K, 0.35, 0.020), mix(W, K, 0.7, 0.018), [...K, 0.0145], [...M, 0.012], [...Z, 0.0115], mix(M, Z, 1.7, 0.0105)); }
      const K = at(`finger1-2.${s}`), M = at(`finger1-3.${s}`); o.hand.push(mix(W, K, 0.6, 0.020), [...K, 0.0155], [...M, 0.0135], mix(K, M, 1.8, 0.0115)); return o; };
    const pair = (a, b, room) => { let w = 0; for (const p of a) for (const q of b) w = Math.max(w, p[3] + q[3] + room - Math.hypot(p[0] - q[0], p[1] - q[1], p[2] - q[2])); return w; }, off = l => Math.max(0, ...l.map(q => R.short(q[0], q[1] + 0.007, q[2], q[3] - 0.002)));
    const Hd = at("head"), jaw = [[0, R.chin + 0.045, Hd[2] + 0.030, 0.050], [0, R.chin + 0.14, Hd[2] - 0.045, 0.115]], drive = q => { now[0].set(q.slice(0, 10)); now[1].set(q.slice(10)); for (const a of R.arms) a.fresh = true; R.drive(still, now, shapes, 1); };
    const cost = q => { drive(q); const L = string("L"), Z = string("R"), w = [pair(L.fore, Z.fore, 0.001), pair(L.hand, Z.fore, 0.001), pair(L.fore, Z.hand, 0.001), pair(L.hand, Z.hand, 0.002), pair(L.hand, Z.up, 0.010), pair(L.fore.slice(1), Z.up, 0.010), pair(L.up, Z.hand, 0.010), pair(L.up, Z.fore.slice(1), 0.010), off(L.hand), off(Z.hand), off(L.fore.slice(1)), off(Z.fore.slice(1)), pair([...L.hand, ...L.fore], jaw, 0), pair([...Z.hand, ...Z.fore], jaw, 0)].map(v => v * 1000);
      let c = 0; for (const v of w) c += v * v; q.forEach((v, i) => { const e = (v - start[i]) / (i % 10 < 3 ? 0.03 : i % 10 === 9 ? 0.6 : 0.16); c += e * e * 1.5; }); return [c, w]; };
    let q = [...start], best = cost(q), first = best[1], step = 1;
    for (let i = 0; i < tries; i++) { const t = q.map((v, j) => rand() < 0.3 ? v + (rand() - 0.5) * step * (j % 10 < 3 ? 0.05 : j % 10 === 9 ? 0.8 : 0.35) : v), c = cost(t); if (c[0] < best[0]) { best = c; q = t; step = Math.min(1.5, step * 1.15); } else step = Math.max(0.05, step * 0.99); }
    const say = (m, v) => `r.set(${m}, ${v.map((x, i) => +(i === 0 || i === 3 || i === 6 ? x * m : x).toFixed(3)).slice(0, 9).join(", ")}, "${shapes[m > 0 ? 0 : 1]}", ${v[9].toFixed(2)});`;
    return { was: Math.max(...first).toFixed(1), left: Math.max(...best[1]).toFixed(1), left_: say(1, q.slice(0, 10)), right: say(-1, q.slice(10)) };
  };
  const chinAt = id => { const R = people[id].flesh, m = R.mid; return [(R.chin - m[1]) / R.share, R.mid, R.share]; };
  window.poses = { parts, poke, loosen, chinAt, root, cam, env, ink, people, run, stand, move, short, wrists, shoot };
})();
