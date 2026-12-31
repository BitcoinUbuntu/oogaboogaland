// What is held, against everything but the hand that holds it. For the console of tools/poses/index.html.
// holding("njeri", 8) follows eight seconds of work and tells the worst, in mm: each tool against the other arm, the clothes, the
// head and the other tool, and each finger against its own tool (below 0 is inside). holding(id, 0.9, "put", 1, 0.924)
// follows putting down, over a table that high, or as high as a function of x and z says; "take" follows picking up again.
window.holding = (id, seconds = 8, way = "work", every = 3, table = 0) => {
  const F = SK.kit.FLOATS, D = SK.poke.depth, p = poses.stand(id, "work"), M = p.flesh.model, C = SK.cast.CAST[id], out = {}, late = C.put ? 0.5 : 1.35, put = (k, v) => { if (v > 0.3 && !(out[k] >= v)) out[k] = +v.toFixed(1); };
  const tools = Object.entries(C.holds).map(([s, k]) => ({ s, k, g: M.pieces[k].geometry, b: p.flesh.at("wrist." + s) * 12 }));
  const posed = t => { const B = p.flesh.bones, map = new Map(), P = [], I = [], lo = [9, 9, 9], hi = [-9, -9, -9]; for (const v of t.g.index) { const q = [0, 1, 2].map(k => t.g.data[v * F + k]), key = q.map(x => x.toFixed(5)).join(); if (!map.has(key)) { map.set(key, map.size); for (let r = 0; r < 3; r++) { const x = B[t.b + r * 4] * q[0] + B[t.b + r * 4 + 1] * q[1] + B[t.b + r * 4 + 2] * q[2] + B[t.b + r * 4 + 3]; P.push(x); lo[r] = Math.min(lo[r], x); hi[r] = Math.max(hi[r], x); } } I.push(map.get(key)); } return { P: Float32Array.from(P), I: Uint32Array.from(I), lo, hi }; };
  const top = typeof table === "function" ? table : (x, z) => table && Math.abs(x) < 0.31 && z > 0.292 && z < 0.63 ? table : 0; const under = (P, k) => { let d = 0; for (let i = 0; i < P.length; i += 3) { const h = top(P[i], P[i + 2]); if (P[i + 1] > h - 0.05) d = Math.max(d, h - P[i + 1]); } put(k + " in the table", d * 1000); };
  const look = free => { const q = poses.parts(p), S = free ? [] : tools.map(posed), both = (a, b) => Math.max(D(a, b), D(b, a)); if (!free) tools.forEach((t, i) => { const o = t.s === "L" ? "R" : "L"; put(`${t.k} and other hand`, both(S[i], q[o].hand)); put(`${t.k} and other forearm`, both(S[i], q[o].fore)); put(`${t.k} and own forearm`, D(S[i], q[t.s].fore)); put(`${t.k} in clothes`, D(S[i], q.torso)); put(`${t.k} in head`, D(S[i], q.head)); if (i) put(`${t.k} in ${tools[0].k}`, both(S[i], S[0])); }); for (const s of ["L", "R"]) { under(q[s].hand.P, s + " hand"); under(q[s].fore.P, s + " forearm"); } if (!free) tools.forEach((t, i) => under(S[i].P, t.k)); const d = poses.poke(p); for (const k in d) put(k, d[k]); };
  if (way === "put") { look(); p.tend(false); } if (way === "take") { p.tend(false); poses.run(p, 3, null, 0); p.tend(true); } poses.run(p, seconds, null, 0, i => { if (i % every === 0) look(way === "put" && i / 30 > late || way === "take" && i / 30 < late + 0.46); });
  if (way !== "put") for (const t of tools) out[`fingers on ${t.k}`] = Object.entries(grip.near(p, t.s, grip.mesh(id, t.k, t.s))).filter(e => e[1] < 1).map(e => e[0].replace("finger", "").replace(/\.[LR]/, "") + ":" + e[1]).join(" ");
  return out;
};
// Does an elbow or a hand twitch while somebody just stands there? twitch(["njeri"], [["chin", "thinking"]]) tells, in mm, the furthest an arm
// swings in a thirtieth of a second, when that is over 12. An elbow that can't choose between two places gives itself away here.
window.twitch = (ids, stances) => { const o = {};
  for (const w of ids) for (const [q, mood] of stances) { const p = poses.stand(w, q, mood); poses.run(p, 1.5, q); let last = null, worst = 0;
    poses.run(p, 5, q, 0, () => { const b = p.flesh.bones, n = []; for (const k of ["lowerarm01.L", "lowerarm01.R", "wrist.L", "wrist.R"]) { const i = p.flesh.at(k) * 12; for (let r = 0; r < 3; r++) n.push(b[i + r * 4] * 0.2 + b[i + r * 4 + 1] * 1.1 + b[i + r * 4 + 2] * 0.1); } if (last) n.forEach((v, i) => worst = Math.max(worst, Math.abs(v - last[i]))); last = n; });
    if (worst > 0.012) o[`${w} ${q}`] = +(worst * 1000).toFixed(1); }
  return o; };
