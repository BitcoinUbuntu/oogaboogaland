// Balloons: one smooth inked line round the words, with a tail that bends towards whoever is speaking. Nothing here
// touches the page: SK.balloon.path(width, height, kind, seed, tail) gives the outline, and ui.js puts it behind the words.
//   round  somebody speaking: big soft corners, sides that belly out a little
//   card   the same line drawn tighter
//   slip   narration: a slip of paper, cut by hand and never quite square; no tail
(() => {
  "use strict";
  const SK = window.SK, mix = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t], f = p => `${p[0].toFixed(1)} ${p[1].toFixed(1)}`;
  // tail: { x, y, max, gap }: the point it aims at, measured from the balloon's corner, how long it may be and how far short it stops.
  const path = (w, h, kind, seed, tail) => {
    const odd = i => ((seed >>> i * 5) % 32 / 31 - 0.5) * 2;   // -1 to 1, always the same for the same words
    if (kind === "slip") return `M${f([1 + odd(0), 2 + odd(1) * 2])}L${f([w - 1 + odd(2), 1 - odd(3) * 1.5])}L${f([w + odd(4), h - 2 + odd(5) * 1.5])}L${f([odd(1), h - odd(2) * 1.5])}Z`;
    const big = kind === "round" ? 27 : 15, belly = kind === "round" ? 4 : 1.5, r = [0, 1, 2, 3].map(i => Math.min(big + odd(i) * big * 0.18, h * (tail ? 0.34 : 0.48), w * 0.3));
    // Clockwise from the top left: each side as a gentle curve, and the corner that follows it.
    const sides = [[[r[0], 0], [w - r[1], 0], [0, -1]], [[w, r[1]], [w, h - r[2]], [1, 0]], [[w - r[2], h], [r[3], h], [0, 1]], [[0, h - r[3]], [0, r[0]], [-1, 0]]], corner = [[w, 0], [w, h], [0, h], [0, 0]];
    let side = -1, reach = 0;
    if (tail) {
      const over = [-tail.y, tail.x - w, tail.y - h, -tail.x];
      side = over.indexOf(Math.max(...over)); reach = over[side] - (tail.gap ?? 14);
      if (reach < 9) side = -1;
    }
    let d = `M${f(sides[0][0])}`;
    sides.forEach(([a, b, out], i) => {
      const long = Math.hypot(b[0] - a[0], b[1] - a[1]), swell = belly * 2 * Math.min(1, long / 90), mid = mix(a, b, 0.5), c = [mid[0] + out[0] * swell, mid[1] + out[1] * swell], on = t => mix(mix(a, c, t), mix(c, b, t), t);
      if (i !== side) d += `Q${f(c)} ${f(b)}`;
      else {
        const flat = !(i % 2), want = ((flat ? tail.x - a[0] : tail.y - a[1]) / (flat ? b[0] - a[0] : b[1] - a[1])), base = Math.min(15, long * 0.36) / long;
        const t = Math.max(base + 0.03, Math.min(0.97 - base, want * 0.62 + 0.19)), t0 = t - base, t1 = t + base, p0 = on(t0), p1 = on(t1), root = on(t);
        let tip = [flat ? tail.x : root[0] + out[0] * reach, flat ? root[1] + out[1] * reach : tail.y];
        const far = Math.hypot(tip[0] - root[0], tip[1] - root[1]), max = tail.max || 110;
        if (far > max) tip = mix(root, tip, max / far);
        // It leaves square to the edge and leans over to the speaker, so both its sides bend the same way.
        const lean = p => { const m = mix(p, tip, 0.5), k = Math.hypot(tip[0] - p[0], tip[1] - p[1]) * 0.24; return [m[0] + out[0] * k * Math.abs(out[0]), m[1] + out[1] * k * Math.abs(out[1])]; };
        const bent = flat ? Math.abs(tip[0] - root[0]) > 8 : Math.abs(tip[1] - root[1]) > 8, c0 = bent ? lean(p0) : mix(p0, tip, 0.5), c1 = bent ? lean(p1) : mix(p1, tip, 0.5);
        d += `Q${f(mix(a, c, t0))} ${f(p0)}Q${f(c0)} ${f(tip)}Q${f(c1)} ${f(p1)}Q${f(mix(c, b, t1))} ${f(b)}`;
      }
      const next = sides[(i + 1) % 4][0], k = corner[i];
      d += `C${f(mix(b, k, 0.62))} ${f(mix(next, k, 0.62))} ${f(next)}`;
    });
    return d + "Z";
  };
  SK.balloon = { path };
})();
