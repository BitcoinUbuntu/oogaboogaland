// Mzee Kito's bao board: real seeds, and the way he sows them. He takes what lies in one of his pits and drops it seed by
// seed in the pits that follow, so no seed is ever made or lost; called away in mid-turn, he lets the rest fall where they are.
// Places are given in metres from his stool, as he faces the board: x to his left, y up, z in front.
(() => {
  "use strict";
  const SK = window.SK, { node, clamp, lerp, smooth, random } = SK.math, F = SK.kit.FLOATS;
  const AT = [0, 0.575, 0.74], DX = 0.1125, DZ = 0.0913, ROUND = 0.0095, HAND = -1;
  // Four rows of eight. The two nearest rows are his; his hand goes along the near one and back along the other, as far as his arm is long.
  const pit = i => [(3.5 - i % 8) * DX, AT[1], AT[2] + ((i >> 3) - 1.5) * DZ], WAY = [3, 4, 5, 6, 13, 12, 11], CLEAR = [-0.20, 0.745, 0.43];
  const board = () => {
    const rand = random(11), seeds = [], lies = (p, n) => { const c = pit(p), a = p * 2.1 + n * 2.3, r = n ? 0.0125 : 0.004, up = n > 3 ? 0.012 : 0; return [c[0] + Math.cos(a) * r, c[1] + ROUND * 0.62 + up, c[2] + Math.sin(a) * r]; };
    for (let p = 0; p < 32; p++) { const n = WAY.includes(p) ? 2 : p < 16 ? 1 : Math.floor(rand() * 3); for (let k = 0; k < n; k++) seeds.push({ p, at: lies(p, k), from: null, t: 1, mesh: 0 }); }
    // One shape for all of them; only the places change.
    const one = SK.kit.mesh().ball({ r: ROUND, rings: 4, sides: 7, scale: [1.12, 0.72, 0.95], at: [0, 0, 0], color: "#c3cbb4", id: 9 }).done(), n = one.data.length / F, data = new Float32Array(one.data.length * seeds.length), index = new Uint32Array(one.count * seeds.length);
    seeds.forEach((s, k) => { data.set(one.data, k * one.data.length); for (let i = 0; i < n; i++) data[(k * n + i) * F + 10] = 1 + k % 50 * 5; for (let i = 0; i < one.count; i++) index[k * one.count + i] = one.index[i] + k * n; });
    const geometry = { data, index, count: index.length, version: 0, x: 0, y: AT[1], z: AT[2], r: 0.75 };
    const draw = s => { const k = seeds.indexOf(s) * n; if (s.shown && s.shown[0] === s.at[0] && s.shown[1] === s.at[1] && s.shown[2] === s.at[2]) return false; for (let i = 0; i < n; i++) for (let c = 0; c < 3; c++) data[(k + i) * F + c] = one.data[i * F + c] + s.at[c]; s.shown = [...s.at]; return true; };
    seeds.forEach(draw);
    const count = p => seeds.filter(s => s.p === p).length, held = () => seeds.filter(s => s.p === HAND);
    const drop = (s, p) => { s.to = lies(p, count(p)); s.p = p; s.from = [...s.at]; s.t = 0; };
    let clock = 0, last = 0, plan = null, turns = 0, wait = 1.2, back = 0, from = null;
    const next = () => { // a pit with two seeds or three, and as many pits after it, one way or the other
      const o = []; WAY.forEach((p, i) => { const n = count(p); if (n > 1 && n < 5) for (const d of [1, -1]) if (WAY[i + d * n]) o.push([i, d, n]); });
      const [i, d, n] = o[Math.floor(rand() * o.length)] || [5, 1, Math.max(1, count(WAY[5]))]; return { way: Array.from({ length: n + 1 }, (_, k) => WAY[i + d * k]), step: 0, t: 0, taken: false };
    };
    const over = p => { const c = pit(p); return [c[0], c[1] + 0.075, c[2]]; }, down = p => { const c = pit(p); return [c[0], c[1] + 0.026, c[2]]; };
    const mix = (a, b, k) => a.map((v, i) => lerp(v, b[i], k));
    const HOW = [[0.08, -0.66, 0.75], [0.10, -0.74, -0.66]], lean = (r, p) => { r.bow = p > 7 ? 0.50 : 0.40; r.twist = p > 7 ? 0.34 : 0.24; };
    const me = {
      way: WAY, down, hold(r, p) { lean(r, p); r.touch(-1, down(p), ...HOW, "seed", 1.4); }, // for tools/poses/sow.js
      seeds, pit, node: node({ geometry, castShadow: false }), count, get held() { return held().length; },
      // Once a frame. `r` is his hands; the seeds he holds go with his fingertips.
      play(r, t) {
        const dt = clamp(t - last, 0, 0.1); last = t; clock += dt;
        const rest = () => r.plant(-1, SK.bao.KNEE[1]);
        r.plant(1, SK.bao.KNEE[0]); r.bow = 0.17;
        if (!plan && back > 0) { back -= dt; r.bow = 0.26; r.twist = 0.12; r.touch(-1, mix(CLEAR, from, smooth(0, 0.55, back)), ...HOW, "seed", 1.4); r.gaze(0, 0.6); r.after = () => me.follow(r, dt); return; } // up and back over the edge
        if (!plan) { r.bow = 0.10; rest(); r.gaze(Math.sin(clock * 0.8) * 0.16 - 0.04, 0.60); if ((wait -= dt) <= 0) { plan = next(); turns++; } r.after = () => me.follow(r, dt); return; }
        const q = plan, p = q.way[q.step], first = q.step === 0, came = first ? 1.3 : 0.48; q.t += dt;
        // Over the pit, down, let go or pick up, and up again.
        lean(r, p);
        const low = came + 0.24, open = low + (first ? 0.30 : 0.12), end = open + 0.18, a = q.at || CLEAR, here = q.t < came ? mix(a, over(p), smooth(first ? 0.4 : 0, 1, q.t / came)) : q.t < low ? mix(over(p), down(p), smooth(0, 1, (q.t - came) / 0.24)) : q.t < open ? down(p) : mix(down(p), over(p), smooth(0, 1, (q.t - open) / 0.18));
        if (q.t < came) here[1] += Math.sin(clamp(q.t / came) * Math.PI) * 0.02;
        r.touch(-1, here, ...HOW, first && q.t < low + 0.12 ? "reach" : "seed", 1.4);
        const c = pit(p); r.gaze(clamp(-c[0] * -0.9, -0.4, 0.4), 0.62);
        if (first && !q.taken && q.t > low + 0.16) { q.taken = true; seeds.filter(s => s.p === p).forEach((s, i) => { s.p = HAND; s.i = i; s.from = [...s.at]; s.t = 0; }); }
        if (!first && q.t > open - 0.04 && q.gone !== q.step) { q.gone = q.step; const h = held(); if (h.length) drop(h[h.length - 1], p); }
        if (q.t >= end) { q.at = over(p); q.step++; q.t = 0; if (q.step >= q.way.length) { plan = null; back = 0.55; from = q.at; wait = 2.8 + rand() * 2.6; } }
        r.after = () => me.follow(r, dt);
      },
      follow(r, dt) {
        const grip = r.pinch ? r.pinch(-1) : null; let news = false;
        for (const s of seeds) {
          if (s.p === HAND) { s.t = Math.min(1, s.t + dt / 0.12); const g = grip || s.at, w = [g[0] + (s.i === 1 ? 0.010 : s.i > 1 ? -0.008 : 0), g[1] + (s.i ? 0.012 : 0), g[2] - (s.i ? 0.012 : 0)]; s.at = mix(s.from, w, s.t); }
          else if (s.t < 1) { s.t = Math.min(1, s.t + dt / 0.14); s.at = mix(s.from, s.to, s.t); s.at[1] = lerp(s.from[1], s.to[1], s.t * s.t); }
          news = draw(s) || news;
        }
        if (news) geometry.version++;
      },
      // Called away: what he holds falls into the pits below his hand.
      stop(r, t) { const dt = clamp(t - last, 0, 0.1); last = t; if (plan) { let k = Math.max(1, plan.step); for (const s of held()) drop(s, plan.way[Math.min(k++, plan.way.length - 1)]); plan = null; wait = 1.4; } r.after = () => me.follow(r, dt); }
    };
    return me;
  };
  // Hands on the thighs just above the knees, in the same metres: wrist, fingers, palm.
  const KNEE = [[[0.182, 0.639, 0.262], [-0.10, -0.22, 0.95], [-0.10, -1, -0.22], "lap", 2.1], [[-0.188, 0.655, 0.240], [0.10, -0.20, 0.95], [0.10, -1, -0.20], "lap", 2.1]];
  let own = null;
  SK.bao = { AT, KNEE, get one() { return own ||= board(); } };
})();
