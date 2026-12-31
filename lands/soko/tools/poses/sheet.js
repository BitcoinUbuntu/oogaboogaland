// For looking: lays pictures side by side over the page. Each is [pose, mood, turn, height, distance, walking, more seconds, face];
// leave the pose out to photograph the same moment again from elsewhere. In the console: sheet("vusi", [["crossed", "wary", 0.3, 1.2, 1.4]], 512, 384)
window.sheet = (id, list, w, h) => {
  const c = document.getElementById("view"), all = document.createElement("div"); c.style.cssText = `position:fixed;left:0;top:0;width:${w}px;height:${h}px`; window.dispatchEvent(new Event("resize"));
  document.getElementById("sheet")?.remove(); all.id = "sheet"; all.style.cssText = "position:fixed;inset:0;background:#222;display:flex;flex-wrap:wrap;align-content:flex-start;overflow:auto";
  for (const [pose, mood, turn, y, far, walk = 0, more = 0, face] of list) {
    const p = poses.people[id]; if (pose) poses.stand(id, pose, mood, walk); if (more) poses.run(p, more, !pose || pose === "work" ? null : pose, walk); if (face) p.flesh.face(face);
    poses.shoot(turn, y, far); const i = new Image(); i.src = c.toDataURL("image/jpeg", 0.95); i.width = w; i.height = h; all.append(i);
  }
  document.body.append(all);
};

// Settles a pose on the real skin: small seeded nudges to where both hands go, kept when they bring flesh out of flesh without
// straying from the pose. Slow and sure, for figures from Blender. The two lines it returns go into that person's `poses` in js/people-cast.js.
window.settle = (id, name, { tries = 400, seed = 3, allow = 4, hold = [] } = {}) => {
  const own = SK.cast.CAST[id].poses, was = own[name] || SK.cast.BORROWED[name], row = [], rand = SK.math.random(seed), words = {};
  was({ set: (m, ...v) => { words[m] = v[9]; row.push(m, ...v.slice(0, 9), v[10]); }, gaze() {} }, 0); if (row.length < 22) throw new Error("both hands, please");
  const show = q => r => { r.set(q[0], ...q.slice(1, 10), words[q[0]], q[10]); r.set(q[11], ...q.slice(12, 21), words[q[11]], q[21]); };
  const cost = q => { own[name] = show(q); const d = poses.poke(poses.stand(id, name)); let c = 0; for (const k in d) c += Math.max(0, d[k] - (hold.find(h => k.includes(h[0]))?.[1] ?? allow)) ** 2; q.forEach((v, i) => { const j = i % 11; if (j) c += ((v - row[i]) / (j < 4 ? 0.02 : j === 10 ? 0.8 : 0.15)) ** 2 * 2; }); return [c, d]; };
  let q = [...row], best = cost(q), step = 1; const first = best[1];
  for (let i = 0; i < tries; i++) { const t = q.map((v, k) => { const j = k % 11, n = j && rand() < 0.3 ? v + (rand() - 0.5) * step * (j < 4 ? 0.03 : j === 10 ? 0.8 : 0.25) : v; return j === 10 && row[k] > 3 ? Math.max(3.02, n) : n; }), // an exact elbow (over 3) stays exact
    c = cost(t); if (c[0] < best[0]) { best = c; q = t; step = Math.min(1.5, step * 1.2); } else step = Math.max(0.08, step * 0.985); }
  own[name] = show(q); const say = i => `r.set(${q[i]}, ${q.slice(i + 1, i + 10).map(v => +v.toFixed(3)).join(", ")}, "${words[q[i]]}", ${+q[i + 10].toFixed(2)});`;
  return { was: first, now: best[1], pose: say(0) + " " + say(11) };
};
