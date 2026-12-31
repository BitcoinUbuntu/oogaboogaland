// For the console of the game itself (index.html?debug=1): works out how a hand must be set so that what it holds ends up
// where it is wanted. `reach(id, "R", [x, y, z], [zx, zy, zz], [yx, yy, yz], start, shape, tip)` : the tool's point `tip`
// (in its own frame) goes to x, y, z in metres from where the feet stand at work, its z and y axes to those directions.
// Returns the ten numbers for `r.set`, and how far off it still is, in millimetres and degrees.
window.reach = (id, side, at, zAxis, yAxis, start, shape, tip = [0, 0, 0], tries = 2600) => {
  const { SK, __soko: O } = window, v = O.people.cast[id], C = SK.cast.CAST[id], m = side === "L" ? 1 : -1, a = v.arm[m > 0 ? 0 : 1], work = C.work, n = v.node, was = { ...n.position }, turned = n.rotation.y;
  const { mat4 } = SK.math, M = mat4.create(), T = mat4.create(), H = mat4.create(), inv = mat4.create(), home = v.home, c = Math.cos(home.yaw), q = Math.sin(home.yaw), [px, pz, yaw] = C.place, unit = x => { const l = Math.hypot(...x); return x.map(k => k / l); };
  n.position.x = home.x + px * c + pz * q; n.position.z = home.z - px * q + pz * c; n.rotation.y = home.yaw + yaw; v.attend(false); v.tend(true); v.setTalking(false); v.setMood("neutral");
  mat4.compose(M, n.position, n.rotation, { x: 1, y: 1, z: 1 }); mat4.invert(inv, M);
  let p = start.slice(); C.work = r => { work(r, 0); r.set(m, ...p.slice(0, 9), shape, p[9]); };
  for (let i = 0; i < 60; i++) v.update(0.1, 5, 9, null, 2);
  const Z = zAxis && unit(zAxis), Y = yAxis && unit(yAxis), F = C.lie && Float32Array.from(C.lie[side] || C.lie), look = () => {
    v.update(1, 5, 9, null, 2); v.update(1, 5, 9, null, 2); SK.math.updateWorld(n);
    if (v.flesh?.own) { const b = v.flesh.bones, i = v.flesh.at("wrist." + side) * 12; for (let r = 0; r < 3; r++) for (let j = 0; j < 4; j++) H[j * 4 + r] = b[i + r * 4 + j]; mat4.mul(T, n.children[0].world, H); mat4.mul(H, inv, T); mat4.mul(T, H, F); }
    else mat4.mul(T, inv, a.tool.world);
    const k = Math.hypot(T[8], T[9], T[10]), g = [0, 1, 2].map(i => T[12 + i] + T[i] * tip[0] + T[4 + i] * tip[1] + T[8 + i] * tip[2]), d = Math.hypot(g[0] - at[0], g[1] - at[1], g[2] - at[2]);
    const ang = (o, U) => U ? Math.acos(Math.max(-1, Math.min(1, (T[o] * U[0] + T[o + 1] * U[1] + T[o + 2] * U[2]) / k))) : 0;
    return { d, z: ang(8, Z), y: ang(4, Y), g };
  };
  // Of all the ways to get there, the one nearest the pose it started from.
  const lean = () => { let k = 0; for (const o of [3, 6]) { const a = unit(p.slice(o, o + 3)), b = unit(start.slice(o, o + 3)); k += Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]); } return k; };
  const cost = e => e.d * 1000 + e.z * 110 + e.y * 30 + lean() * 9 + Math.max(0, p[9] - 1.6) * 20 + Math.max(0, 0.2 - p[9]) * 20;
  let best = look(), low = cost(best), size = 1, seed = 7; const rnd = () => (seed = seed * 16807 % 2147483647) / 2147483647 - 0.5, S = [0.12, 0.12, 0.12, 0.7, 0.7, 0.7, 0.7, 0.7, 0.7, 0.5];
  for (let i = 0; i < tries; i++) { size = Math.max(0.02, 1 - i / tries); const old = p; p = p.map((x, j) => rnd() > 0.1 ? x : x + rnd() * 2 * S[j] * size); const e = look(), k = cost(e); if (k < low) { low = k; best = e; } else p = old; }
  C.work = work; Object.assign(n.position, was); n.rotation.y = turned;
  for (const o of [3, 6]) { const l = Math.hypot(p[o], p[o + 1], p[o + 2]); for (let i = 0; i < 3; i++) p[o + i] /= l; }
  return { set: p.map(x => +x.toFixed(3)).join(", "), mm: Math.round(best.d * 1000), z: Math.round(best.z * 57.3), y: Math.round(best.y * 57.3) };
};
