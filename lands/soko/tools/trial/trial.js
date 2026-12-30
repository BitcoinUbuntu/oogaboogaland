// The trial's photo studio: a plain floor, the market's own light and ink, and whoever is asked for.
(() => {
  "use strict";
  const SK = window.SK, { node, add, vec, updateWorld } = SK.math, canvas = document.getElementById("view");
  const ink = SK.ink.create(canvas), env = SK.ink.createEnv(), root = node(), cam = { position: vec(0, 1.3, 4), target: vec(0, 0.95, 0), fov: 0.5, near: 0.12, far: 420, fade: 1 };
  SK.ink.daylight(0.3, env); env.shadowX = env.shadowZ = 0; env.shadowHalf = 6; env.time = 0;
  add(root, node({ geometry: SK.kit.mesh().box({ size: [400, 0.1, 400], at: [0, -0.05, 0], color: "#c9793f", id: 1 }).done(), castShadow: false }));
  const drop = ids => { root.children.length = 1; };
  // Today's cast member, held in one of the game's own poses.
  const today = (id, pose, x = 0, yaw = 0, mood = "neutral") => {
    const s = { ...SK.cast.CAST[id], hidden: false }, p = SK.cast.person(id, s, { x, y: 0, z: 0, yaw });
    if (SK.cast.BEARING[mood]) p.setMood(mood);
    for (let i = 0; i < 80; i++) { p.gesture(pose); p.update(0.05, 1 + i * 0.05, 99, null, 0); }
    add(root, p.node); updateWorld(root, null);
    return p;
  };
  const partsOf = p => {
    const body = p.node.children[0], chest = body.children[0], kids = chest.children, head = kids[0], own = n => [n.geometry, n.world];
    const arm = i => { const [up, fore, hand] = kids.slice(1 + i * 3, 4 + i * 3); return { up: SK.poke.solid([own(up)]), fore: SK.poke.solid([own(fore)]), hand: SK.poke.solid([own(hand)]) }; };
    return { torso: SK.poke.solid([own(chest)]), head: SK.poke.solid([own(head)]), L: arm(0), R: arm(1) };
  };
  const poke = q => {
    const D = SK.poke.depth, out = {}, put = (k, v) => { if (v > 0) out[k] = +v.toFixed(1); };
    for (const [a, b, n] of [["L", "R", "left"], ["R", "L", "right"]]) {
      for (const k of ["up", "fore", "hand"]) put(`${n} hand in other ${k}`, D(q[a].hand, q[b][k]));
      for (const k of ["up", "fore"]) put(`${n} forearm in other ${k}`, D(q[a].fore, q[b][k]));
      put(`${n} hand in body`, D(q[a].hand, q.torso)); put(`${n} forearm in body`, D(q[a].fore, q.torso)); put(`${n} hand in head`, D(q[a].hand, q.head));
    }
    return out;
  };
  const draw = () => ink.render(root, cam, env);
  const shoot = (yaw, y, dist, fov = 0.5, x = 0, up = 0.12) => { cam.fov = fov; cam.target.x = x; cam.target.y = y; cam.target.z = 0; cam.position.x = x + Math.sin(yaw) * dist; cam.position.y = y + up * dist; cam.position.z = Math.cos(yaw) * dist; draw(); };
  window.trial = { root, cam, env, ink, drop, today, partsOf, poke, draw, shoot };
})();
// ---- The new Ziada: a borrowed body, her own head and her own clothes ----
(() => {
  "use strict";
  const SK = window.SK, { node, add, vec, smooth, lerp, updateWorld } = SK.math, C = SK.clay, T = SK.tailor, trial = window.trial;
  trial.ready = true;
  const skinInk = main => poly => { return 0; };
  const shoes = (b, spec) => ["L", "R"].map(s => { const c = C.clay(); T.shoe(c, 0, spec); const n = node({ geometry: c.done(), scale: vec(1.06, 1.06, 1.06) }), a = b.spots[b.B["foot." + s]]; n.position.x = a[0]; n.position.z = a[2] - 0.035; n.rotation.y = (s === "L" ? 1 : -1) * 0.2; add(b.root, n); return n; });
  const headOf = (id, b, look, mouth, o = {}) => {
    const p = SK.cast.person(id, { ...SK.cast.CAST[id], hidden: false }, { x: 0, y: 0, z: 0, yaw: 0 });
    p.setMood(look); for (let i = 0; i < 40; i++) p.update(0.05, i * 0.05, 99, null, 0);
    const h = p.node.children[0].children[0].children[0], k = (o.head || 1.12) * (SK.cast.CAST[id].headSize || 1); h.parent = null; h.rotation = vec(...(o.turn || [0, 0, 0])); h.scale = vec(k, k, k); h.position = vec(0, b.chin + (o.up || 0), b.H[b.B.head][2] - 0.045 + (o.fwd || 0)); add(b.root, h); return h;
  };
  // Clothes for a borrowed body. Each is a patch of its own surface with straight-cut edges, pushed out a little.
  const wardrobe = (piece, { H, B, chin }) => {
    const Y = v => p => p[1] - v, under = v => p => v - p[1], waist = H[B.spine04][1] + 0.05, top = H[B.spine01][1] - 0.005, neckY = H[B.neck01][1], neckZ = H[B.neck01][2], mid = H[B.spine02][2], front = p => p[2] - mid - 0.02, ridge = H[B["upperarm01.L"]][2] - 0.035, arm = Math.abs(H[B["upperarm01.L"]][0]);
    const loose = (p, a, k) => 0.004 + k * smooth(0.25, 0.7, a) * smooth(arm - 0.02, arm + 0.03, Math.abs(p[0]));
    const me = { waist, top, neckY, front,
      skin(color, sleeve) { piece({ on: "body", color, id: C.SKIN, cut: [(p, a) => Math.max(a - sleeve + 0.12, p[1] - (neckY - 0.12)), under(chin + 0.05)] }); },
      shirt(color, sleeve, o = {}) {
        const hem = Y(o.hem ?? waist - 0.05), neck = p => neckY + (o.neck ?? 0.018) - p[1] - (o.dip ?? 0.55) * Math.max(0, p[2] - neckZ);
        piece({ on: "shell", color, id: 60, both: true, off: (p, a) => loose(p, a, o.loose ?? 0.016) + (o.hem ? 0.016 * smooth(waist + 0.09, waist + 0.02, p[1]) : 0), cut: [(p, a) => sleeve - a, hem, neck] });
        piece({ on: "shell", color: o.cuff || color, id: 63, off: (p, a) => loose(p, a, o.loose ?? 0.016) + 0.0018, cut: [(p, a) => sleeve - a, (p, a) => a - sleeve + 0.06] });
        if (o.trim) piece({ on: "shell", color: o.trim, id: 61, off: 0.006, cut: [neck, p => 0.020 - neck(p)] });
        if (o.placket) piece({ on: "shell", color: o.placket, id: 73, off: 0.0065, cut: [front, hem, neck, p => 0.014 - p[0], p => 0.014 + p[0]] });
      },
      trousers(color, o = {}) { piece({ on: "shell", color, id: 62, both: true, off: p => 0.010 + 0.018 * smooth(0.55, 0.12, p[1]), cut: [(p, a) => 0.02 - a, under(waist), Y(o.hem ?? 0.085)] }); if (o.belt) me.belt(o.belt); },
      belt(color) { piece({ on: "shell", color, id: 64, off: 0.0145, cut: [(p, a) => 0.02 - a, under(waist + 0.012), Y(waist - 0.022)] }); },
      bib(color, o) {
        const wide = y => lerp(o.low, o.high, smooth(waist, top, y)), side = [p => wide(p[1]) - p[0], p => wide(p[1]) + p[0]];
        piece({ on: "shell", color, id: 62, off: o.off || 0.011, cut: [front, Y(o.y0 ?? waist - 0.005), under(top), ...side] });
        piece({ on: "shell", color: o.trim, id: 65, off: (o.off || 0.011) + 0.002, cut: [front, Y(top - 0.016), under(top), ...side] });
        if (o.pocket) { piece({ on: "shell", color: o.pocket, id: 66, off: 0.015, cut: [front, Y(top - 0.125), under(top - 0.045), p => 0.058 - p[0], p => 0.058 + p[0]] }); piece({ on: "shell", color: o.trim, id: 67, off: 0.017, cut: [front, Y(top - 0.058), under(top - 0.045), p => 0.058 - p[0], p => 0.058 + p[0]] }); }
        for (const m of [1, -1]) {
          piece({ on: "shell", color: o.trim, id: 68, off: 0.0125, cut: [p => p[2] - ridge + 0.004, Y(top - 0.03), p => 0.0915 - p[0] * m, p => p[0] * m - 0.0645] });
          piece({ on: "shell", color: o.trim, id: 68, off: 0.0125, cut: [p => ridge + 0.004 - p[2], Y(waist), p => lerp(0.0485, 0.0915, smooth(waist, neckY, p[1])) - p[0] * m, p => p[0] * m - lerp(0.0215, 0.0645, smooth(waist, neckY, p[1]))] });
        }
      }
    };
    return me;
  };
  const WEAR = {
    ziada(...a) { const w = wardrobe(...a); w.skin("#7a4a30", 0.68); w.shirt("#f2b134", 0.68, { cuff: "#d9912a", trim: "#d9912a" }); w.trousers("#2f63ad", { belt: "#234a86" }); w.bib("#2f63ad", { low: 0.150, high: 0.092, trim: "#234a86", pocket: "#3f7acb" }); },
    chiso(...a) { const w = wardrobe(...a); w.skin("#8a5534", 0.78); w.shirt("#1b9a5f", 0.78, { hem: w.waist - 0.10, loose: 0.026, cuff: "#f6b52b", trim: "#f6b52b" }); w.trousers("#22315e"); },
    kito(...a) { const w = wardrobe(...a); w.skin(SK.cast.CAST.kito.face.skin, 1.86); w.shirt("#f4ead8", 1.86, { loose: 0.014, neck: 0.03, cuff: "#e2d3b4", trim: "#e2d3b4", placket: "#e2d3b4" }); w.trousers("#4a5162", { belt: "#3a2a30" }); },
    vusi(...a) { const w = wardrobe(...a); w.skin(SK.cast.CAST.vusi.face.skin, 0.62); w.shirt("#1e9aa8", 0.62, { cuff: "#157885", trim: "#157885" }); w.trousers("#39405a"); w.bib("#c9342b", { low: 0.175, high: 0.105, trim: "#7e1c1c", off: 0.016, y0: w.waist - 0.13 }); w.belt("#7e1c1c"); }
  };
  const SHOES = { ziada: { color: "#4a332c", sole: "#2a2028", lace: T.GOLD }, chiso: { color: "#e8432e" }, kito: { color: "#3a2a30", sole: "#241c28" }, vusi: { color: "#f4e8d2" } };
  const screw = () => { const c = C.clay(); c.cyl({ r: 0.017, h: 0.010, sides: 10, at: [0, 0.082, 0], color: "#dfe6ee", id: 200 }).cyl({ r: 0.0068, h: 0.085, sides: 8, at: [0, 0.036, 0], color: "#a9b4c2", id: 201 }).cyl({ r: 0.0066, top: 0.0008, h: 0.02, sides: 8, at: [0, -0.016, 0], rot: [Math.PI, 0, 0], color: "#a9b4c2", id: 201 }); for (const y of [0.0, 0.016, 0.032, 0.048]) c.ring({ r: 0.0072, tube: 0.0022, sides: 10, around: 4, at: [0, y, 0], color: "#7d8998", id: 202 }); return c.done(); };
  // Every pose says where the wrists go, in shares of this body's own arm, from the point between the shoulders.
  const POSE = {
    hang: b => { for (const s of ["L", "R"]) { const m = s === "L" ? 1 : -1; put(b, s, [m * (trial.hangX || 0.30), -0.50, 0.06], [0.05 * m, -1, 0.18], [-m, 0, -0.25], 0.5, "relax"); } },
    crossed: b => { const q = b.fold; put(b, "R", q.slice(0, 3), q.slice(3, 6), q.slice(6, 9), q[9], "lay", 0.04); put(b, "L", q.slice(10, 13), q.slice(13, 16), q.slice(16, 19), q[19], "lay", 0.04); },
    hold: b => { put(b, "L", [trial.hangX || 0.30, -0.50, 0.06], [0.05, -1, 0.18], [-1, 0, -0.25], 0.5, "relax"); put(b, "R", [-0.275, -0.075, 0.27], [0.22, 0.95, 0.10], [0.75, -0.05, 0.62], 0.35, "show", 0.05); }
  };
  const put = (b, s, at, d, palm, out, shape, shrug) => { const A = b.spots[b.B["upperarm01.L"]], Z = b.spots[b.B["upperarm01.R"]], k = (b.rest.L.up + b.rest.L.fore) / 0.52; b.reach(s, [(A[0] + Z[0]) / 2 + at[0] * k, (A[1] + Z[1]) / 2 + at[1] * k, (A[2] + Z[2]) / 2 + at[2] * k], d, palm, out, shape, shrug); };
  C.HANDS.lay = { f: [[0.22, 0.26, 0.20], [0.24, 0.28, 0.20], [0.26, 0.30, 0.20], [0.30, 0.32, 0.20]], s: 0.01, thumb: 0.15 };
  C.HANDS.show = { f: [[0.75, 0.55, 0.30], [0.95, 0.95, 0.55], [1.10, 1.10, 0.60], [1.20, 1.15, 0.60]], s: 0.03, thumb: 0.45 };
  trial.FOLD = [0.050, -0.190, 0.215, 0.92, 0.12, -0.36, 0.0, -0.25, -0.97, 0.9, -0.055, -0.245, 0.165, -0.92, 0.10, -0.38, -0.1, -0.1, -0.98, 0.9];
  // The same pose after `loosen` has worked it for each body.
  trial.FOLDS = {"ziada":[0.0428,-0.1786,0.2717,0.8819,0.1794,-0.2309,-0.0271,-0.3857,-0.9996,1.2256,-0.0413,-0.2708,0.2784,-0.9262,0.0149,-0.0564,-0.1259,-0.025,-0.9908,1.5231],"vusi":[0.0448,-0.1441,0.2735,0.9826,0.1356,-0.2164,0.0201,-0.2827,-0.9275,1.5391,-0.051,-0.2357,0.2774,-0.9917,-0.0368,-0.1965,-0.0893,0.1806,-0.9781,2.2273],"kito":[0.0062,-0.174,0.2384,0.8753,0.1694,-0.0456,-0.0154,-0.2687,-0.9039,1.4139,-0.041,-0.2525,0.2765,-1.008,0.1131,-0.227,-0.0655,0.0256,-0.9987,1.7412],"chiso":[-0.0187,-0.1385,0.2539,0.9214,0.4017,-0.1776,0.026,-0.2764,-0.9802,1.2772,-0.0371,-0.2157,0.2947,-0.8093,-0.1935,-0.2417,-0.2687,0.0649,-0.8479,1.8002]};
  trial.fresh = (id, pose, x = 0, yaw = 0, o = {}) => {
    const b = SK.body.create(id, { size: o.size || 0.945, wear: WEAR[id] || WEAR.ziada, hands: 1.12 }); b.fold = o.fold || trial.FOLDS[id];
    b.tree(); POSE[pose](b); b.tree(); b.flesh();
    shoes(b, SHOES[id]);
    if (pose === "hold") { const at = n => b.spots[b.B[n]], q = at("finger2-3.R"), h = at("finger1-3.R"), n = node({ geometry: trial.screw ||= screw(), scale: vec(1.25, 1.25, 1.25) }); n.position = vec((q[0] + h[0]) / 2 + 0.012, Math.max(q[1], h[1]) + 0.004, (q[2] + h[2]) / 2 + 0.012); n.rotation = vec(0.15, 0, -0.18); add(b.root, n); } headOf(id, b, o.mood || "neutral", null, o);
    b.root.position.x = x; b.root.rotation.y = yaw; add(trial.root, b.root); updateWorld(trial.root, null); return b;
  };
  // Today's Ziada holding up the same screw, for a fair comparison.
  SK.cast.POSES.hold = r => { SK.cast.POSES.hang(r, 0); r.set(-1, 0.275, 0.245, 0.27, -0.22, 0.95, 0.10, -0.75, -0.05, 0.62, "pinch", 0.35); };
  trial.todayHold = (x, yaw) => { const p = trial.today("ziada", "hold", x, yaw), hand = p.node.children[0].children[0].children[6]; for (const k of hand.children) k.visible = false; const n = node({ geometry: trial.screw ||= screw(), scale: vec(1.25, 1.25, 1.25) }); n.position = vec(0.045, -0.118, 0.045); n.rotation = vec(Math.PI, 0, 0); add(hand, n); updateWorld(trial.root, null); return p; };
  trial.pokeFresh = b => { const q = b.flat(); q.head = SK.poke.solid([[trial.headGeo ||= C.clay().ball({ r: 0.001, at: [9, 9, 9] }).done(), null]]); return trial.poke(q); };
  // Works a pose loose. The arms become strings of balls and the body a skin of points, which is quick enough to try
  // thousands of small seeded nudges; the real flesh is measured afterwards.
  trial.loosen = (id, start, tries, seed = 7) => {
    const { sub, len, plus, dot } = SK.body.vec3, b = SK.body.create(id, { wear() {}, hands: 1.12 }), rand = SK.math.random(seed);
    b.fold = start; b.tree(); b.flesh(); const f = b.flat(), torso = [], T0 = f.torso, N = new Float32Array(T0.P.length);
    for (let i = 0; i < T0.I.length; i += 3) { const p = k => { const v = T0.I[i + k] * 3; return [T0.P[v], T0.P[v + 1], T0.P[v + 2]]; }, a = p(0), n = SK.body.vec3.cross(sub(p(1), a), sub(p(2), a)); for (let k = 0; k < 3; k++) for (let c = 0; c < 3; c++) N[T0.I[i + k] * 3 + c] += n[c]; }
    const low = b.H[b.B.root][1] - 0.15;
    for (let i = 0; i < N.length; i += 3) { const l = Math.hypot(N[i], N[i + 1], N[i + 2]) || 1; if (T0.P[i + 1] > low) torso.push([T0.P[i], T0.P[i + 1], T0.P[i + 2], N[i] / l, N[i + 1] / l, N[i + 2] / l]); }
    // How thick the arm is along its length, from the points round it.
    const thick = (part, A, E, t) => { const d = sub(E, A), L = dot(d, d); let s = 0, n = 0; for (let i = 0; i < part.P.length; i += 3) { const p = [part.P[i], part.P[i + 1], part.P[i + 2]], u = dot(sub(p, A), d) / L; if (Math.abs(u - t) < 0.12) { s += len(sub(p, plus(A, d, u))); n++; } } return n ? s / n * 1.12 + 0.002 : 0.04; };
    const at = (s, n) => b.spots[b.B[n + "." + s]], R = {};
    for (const k of ["up", "fore"]) R[k] = [0.1, 0.3, 0.5, 0.7, 0.9].map(t => thick(f.L[k], at("L", k === "up" ? "upperarm01" : "lowerarm01"), at("L", k === "up" ? "lowerarm01" : "wrist"), t));
    const balls = s => { const o = { up: [], fore: [], hand: [] }, A = at(s, "upperarm01"), E = at(s, "lowerarm01"), W = at(s, "wrist");
      [0.1, 0.3, 0.5, 0.7, 0.9].forEach((t, i) => { o.up.push([...plus(A, sub(E, A), t), R.up[i]]); o.fore.push([...plus(E, sub(W, E), t), R.fore[i]]); });
      for (let q = 2; q <= 5; q++) { const K = at(s, `finger${q}-1`), M = at(s, `finger${q}-2`), Z = at(s, `finger${q}-3`), d = sub(Z, M); o.hand.push([...plus(W, sub(K, W), 0.35), 0.019], [...plus(W, sub(K, W), 0.7), 0.017], [...K, 0.014], [...M, 0.0115], [...Z, 0.011], [...plus(Z, d, 0.7), 0.010]); }
      const K = at(s, "finger1-2"), M = at(s, "finger1-3"); o.hand.push([...plus(W, sub(K, W), 0.6), 0.020], [...K, 0.015], [...M, 0.013], [...plus(M, sub(M, K), 0.8), 0.011]); return o; };
    const pair = (a, c, room) => { let w = 0; for (const p of a) for (const q of c) w = Math.max(w, p[3] + q[3] + room - Math.hypot(p[0] - q[0], p[1] - q[1], p[2] - q[2])); return w; };
    const against = a => { let w = 0; for (const p of a) { let near = 1e9, d = 0; for (const t of torso) { const x = p[0] - t[0], y = p[1] - t[1], z = p[2] - t[2], l = x * x + y * y + z * z; if (l < near) { near = l; d = x * t[3] + y * t[4] + z * t[5]; } } w = Math.max(w, p[3] - (d > 0 ? Math.sqrt(near) : -Math.sqrt(near))); } return w; };
    const cost = q => {
      b.fold = q; b.tree(); POSE.crossed(b); b.tree(); const L = balls("L"), Q = balls("R");
      const w = [pair(L.fore, Q.fore, 0.001), pair(L.hand, Q.fore, 0.001), pair(L.fore, Q.hand, 0.001), pair(L.hand, Q.hand, 0.002), pair(L.hand, Q.up, 0.012), pair(L.fore.slice(1), Q.up, 0.012), pair(L.up, Q.hand, 0.012), pair(L.up, Q.fore.slice(1), 0.012), against(L.hand), against(Q.hand), against(L.fore), against(Q.fore)].map(v => v * 1000);
      let c = 0; for (const v of w) c += v * v; q.forEach((v, i) => { const e = (v - start[i]) / (i % 10 < 3 ? 0.03 : i % 10 === 9 ? 0.6 : 0.14); c += e * e * 1.5; });
      return [c, Math.max(...w)];
    };
    let q = [...start], best = cost(q), step = 1;
    for (let i = 0; i < tries; i++) { const t = q.map((v, j) => rand() < 0.35 ? v + (rand() - 0.5) * step * (j % 10 < 3 ? 0.05 : j % 10 === 9 ? 0.8 : 0.35) : v), c = cost(t); if (c[0] < best[0]) { best = c; q = t; step = Math.min(1.5, step * 1.15); } else step = Math.max(0.08, step * 0.985); }
    return { q: q.map(v => +v.toFixed(4)), cost: best };
  };
  // Every face is painted before the first picture: the sheet is sent to the card once.
  for (const id in SK.cast.CAST) SK.cast.person(id, SK.cast.CAST[id], { x: 0, y: 0, z: 0, yaw: 0 });
  SK.body.load().then(() => { trial.done = true;
    trial.drop(); trial.today("ziada", "crossed", -1.15, 0.35, "wary"); trial.todayHold(-0.4, 0); trial.fresh("ziada", "crossed", 0.4, 0.35, { mood: "wary" }); trial.fresh("ziada", "hold", 1.15, 0); trial.shoot(0, 0.95, 4.2);
    const again = () => { trial.draw(); requestAnimationFrame(again); }; if (!navigator.webdriver) again();
  });
})();
