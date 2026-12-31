// The sign painter's shop: every board, poster, cloth pattern and mural in the market, painted once onto the shared
// sheet. `SK.marketPaint()` paints on first call and returns the patches by name. All businesses are invented.
(() => {
  "use strict";
  const SK = window.SK = window.SK || {};
  const { random, TAU } = SK.math;
  const INK = "#1a1020", CREAM = "#fff1d6";
  const FAT = '"Arial Black", "Archivo Black", "Inter Display Black", Inter, "Helvetica Neue", Impact, system-ui, sans-serif';
  const SLAB = '"Rockwell Extra Bold", Rockwell, "Cooper Black", "Bookman Old Style", Georgia, "DejaVu Serif", serif';

  // Painted lettering: a cast shadow in steps, a dark edge, a flat fill and a lighter upper half. Capitals fill `h`.
  const brush = (c, text, x, y, w, h, { color = CREAM, edge = INK, drop = null, lift = null, face = FAT, slant = 0, weight = 900, align = "center", depth = 0.09, line = 0.13, tight = 0.72 } = {}) => {
    let size = h / 0.76;
    c.save();
    c.font = `${weight} ${size}px ${face}`;
    c.lineJoin = "round"; c.textBaseline = "alphabetic"; c.textAlign = align;
    const m = c.measureText(text).width + size * (depth + line);
    let squeeze = Math.min(1, w / m);
    if (squeeze < tight) { size *= squeeze / tight; squeeze = tight; c.font = `${weight} ${size}px ${face}`; }
    const cap = size * 0.74;
    c.translate(align === "center" ? x + w / 2 : align === "right" ? x + w : x, y + h / 2 + cap / 2);
    c.transform(squeeze, 0, -slant, 1, 0, 0);
    if (drop) {
      c.fillStyle = c.strokeStyle = drop; c.lineWidth = size * line;
      for (let i = 5; i > 0; i--) { const o = size * depth * i / 5; c.strokeText(text, o, o); }
      c.fillText(text, size * depth, size * depth);
    }
    if (edge) { c.strokeStyle = edge; c.lineWidth = size * line; c.strokeText(text, 0, 0); }
    c.fillStyle = color; c.fillText(text, 0, 0);
    if (lift) { c.beginPath(); c.rect(-9999, -cap * 1.4, 19998, cap * 0.88); c.clip(); c.fillStyle = lift; c.fillText(text, 0, 0); }
    c.restore();
  };
  const poly = (c, pts, fill, stroke, lw = 3) => {
    c.beginPath(); pts.forEach((p, i) => i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1])); c.closePath();
    if (fill) { c.fillStyle = fill; c.fill(); }
    if (stroke) { c.strokeStyle = stroke; c.lineWidth = lw; c.lineJoin = "round"; c.stroke(); }
  };
  const disc = (c, x, y, r, fill, stroke, lw = 3) => { c.beginPath(); c.arc(x, y, r, 0, TAU); if (fill) { c.fillStyle = fill; c.fill(); } if (stroke) { c.strokeStyle = stroke; c.lineWidth = lw; c.stroke(); } };
  const bar = (c, x, y, w, h, fill) => { c.fillStyle = fill; c.fillRect(x, y, w, h); };
  const bolt = (c, x, y, s, fill, stroke = INK) => poly(c, [[0.15, -1], [-0.6, 0.15], [-0.08, 0.15], [-0.28, 1], [0.6, -0.25], [0.1, -0.25], [0.42, -1]].map(p => [x + p[0] * s, y + p[1] * s]), fill, stroke, s * 0.14);
  const rays = (c, x, y, r, n, fill) => { c.fillStyle = fill; for (let i = 0; i < n; i++) { const a = TAU * i / n; c.beginPath(); c.moveTo(x, y); c.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r); c.lineTo(x + Math.cos(a + Math.PI / n) * r, y + Math.sin(a + Math.PI / n) * r); c.fill(); } };
  // Sun, rain and ladders: scratches, chips and a little run of rust from the corners.
  const wear = (c, w, h, seed, k = 1) => {
    const r = random(seed);
    c.save(); c.globalAlpha = 0.18 * k;
    for (let i = 0; i < 14; i++) { c.strokeStyle = r() < 0.5 ? "#fff4df" : "#3a1c24"; c.lineWidth = 1 + r() * 2; const x = r() * w, y = r() * h; c.beginPath(); c.moveTo(x, y); c.lineTo(x + (r() - 0.5) * 60, y + r() * 14); c.stroke(); }
    c.globalAlpha = 0.35 * k; c.fillStyle = "#8a3d22";
    for (const x of [10, w - 14, w * (0.3 + r() * 0.4)]) c.fillRect(x, 6, 3 + r() * 3, h * (0.15 + r() * 0.3));
    c.restore();
  };
  // The standard board: ground, a band of colour, two border lines, big name, small line below.
  const board = (name, sub, o) => (c, w, h) => {
    bar(c, 0, 0, w, h, o.edge || INK);
    bar(c, 7, 7, w - 14, h - 14, o.trim); bar(c, 17, 17, w - 34, h - 34, INK); bar(c, 20, 20, w - 40, h - 40, o.bg);
    c.save(); c.beginPath(); c.rect(20, 20, w - 40, h - 40); c.clip();
    if (o.sun) { rays(c, w * 0.5, h * 1.15, w, 26, o.sun); }
    if (o.band) poly(c, [[0, h * 0.72], [w, h * 0.52], [w, h], [0, h]], o.band);
    c.restore();
    const pad = o.pad ?? 44, left = o.left ? h * 0.92 : pad, right = o.right ? h * 0.92 : pad;
    brush(c, name, left, sub ? h * 0.17 : h * 0.22, w - left - right, sub ? h * 0.42 : h * 0.54, { color: o.fg, drop: o.drop, lift: o.lift, face: o.face, slant: o.slant ?? 0 });
    if (sub) brush(c, sub, left, h * 0.70, w - left - right, h * 0.13, { color: o.subColor || CREAM, edge: INK, line: 0.18, weight: 800, tight: 0.85 });
    if (o.left) o.left(c, h * 0.52, h * 0.5, h * 0.3);
    if (o.right) o.right(c, w - h * 0.52, h * 0.5, h * 0.3);
    wear(c, w, h, name.length * 77 + w);
  };
  // Little painted emblems, centred at x, y, about r across half.
  const tomato = (c, x, y, r) => { disc(c, x, y + r * 0.1, r * 0.9, "#e8432e", INK, r * 0.12); disc(c, x - r * 0.35, y - r * 0.2, r * 0.18, "#ffb199"); poly(c, [[-0.6, -0.65], [-0.1, -0.55], [0, -1.15], [0.15, -0.55], [0.65, -0.7], [0.2, -0.25], [-0.2, -0.25]].map(p => [x + p[0] * r, y + p[1] * r]), "#3f9a3c", INK, r * 0.1); };
  const flame = (c, x, y, r) => { for (const [k, f] of [[1, "#ff7a1f"], [0.62, "#ffd23f"]]) { c.beginPath(); c.moveTo(x, y - r * 1.15 * k + (1 - k) * r * 0.6); c.bezierCurveTo(x + r * 0.2 * k, y - r * 0.4 * k, x + r * 1.1 * k, y, x + r * 0.55 * k, y + r * 0.8); c.lineTo(x - r * 0.55 * k, y + r * 0.8); c.bezierCurveTo(x - r * 1.1 * k, y, x - r * 0.3 * k, y - r * 0.3 * k, x, y - r * 1.15 * k + (1 - k) * r * 0.6); c.fillStyle = f; c.fill(); c.strokeStyle = INK; c.lineWidth = r * 0.1; c.stroke(); } };
  const pot = (c, x, y, r) => { c.beginPath(); c.ellipse(x, y + r * 0.2, r, r * 0.75, 0, 0, TAU); c.fillStyle = "#33242c"; c.fill(); c.strokeStyle = INK; c.lineWidth = r * 0.1; c.stroke(); bar(c, x - r * 0.75, y - r * 0.55, r * 1.5, r * 0.22, "#ffc233"); for (const i of [-0.4, 0, 0.4]) { c.beginPath(); c.moveTo(x + i * r, y - r * 0.65); c.quadraticCurveTo(x + (i + 0.25) * r, y - r * 0.9, x + i * r, y - r * 1.15); c.strokeStyle = CREAM; c.lineWidth = r * 0.12; c.stroke(); } };
  const scissors = (c, x, y, r) => { c.lineCap = "round"; for (const s of [-1, 1]) { c.strokeStyle = INK; c.lineWidth = r * 0.34; c.beginPath(); c.moveTo(x - s * r * 0.35, y + r * 0.4); c.lineTo(x + s * r * 0.4, y - r); c.stroke(); c.strokeStyle = "#dfe9ee"; c.lineWidth = r * 0.17; c.stroke(); disc(c, x - s * r * 0.45, y + r * 0.65, r * 0.27, null, INK, r * 0.3); disc(c, x - s * r * 0.45, y + r * 0.65, r * 0.27, null, "#ff5d8f", r * 0.15); } };
  const dish = (c, x, y, r) => { poly(c, [[0, 0], [-0.5, 1], [0.5, 1]].map(p => [x + p[0] * r, y + p[1] * r]), "#8a93a8", INK, r * 0.1); c.save(); c.translate(x, y - r * 0.1); c.rotate(-0.7); c.beginPath(); c.arc(0, 0, r * 0.85, 0, Math.PI); c.closePath(); c.fillStyle = "#e9f2ef"; c.fill(); c.strokeStyle = INK; c.lineWidth = r * 0.1; c.stroke(); c.restore(); c.strokeStyle = "#ffd23f"; c.lineWidth = r * 0.12; for (const k of [0.5, 0.8, 1.1]) { c.beginPath(); c.arc(x + r * 0.15, y - r * 0.3, r * k, -1.25, -0.35); c.stroke(); } };
  const bean = (c, x, y, r) => { c.save(); c.translate(x, y); c.rotate(0.6); c.beginPath(); c.ellipse(0, 0, r * 0.68, r, 0, 0, TAU); c.fillStyle = "#a3522d"; c.fill(); c.strokeStyle = INK; c.lineWidth = r * 0.12; c.stroke(); c.beginPath(); c.moveTo(0, -r * 0.9); c.bezierCurveTo(r * 0.45, -r * 0.3, -r * 0.45, r * 0.3, 0, r * 0.9); c.stroke(); c.restore(); };
  const spanner = (c, x, y, r) => { c.save(); c.translate(x, y); c.rotate(0.75); bar(c, -r * 0.24, -r * 0.8, r * 0.48, r * 1.7, INK); bar(c, -r * 0.14, -r * 0.75, r * 0.28, r * 1.6, "#cfdde2"); disc(c, 0, -r * 0.8, r * 0.44, "#cfdde2", INK, r * 0.12); bar(c, -r * 0.16, -r * 1.35, r * 0.32, r * 0.55, INK); c.restore(); };
  const needle = (c, x, y, r) => { disc(c, x, y, r * 0.95, "#ffc233", INK, r * 0.1); disc(c, x, y, r * 0.62, "#ff4f8b", INK, r * 0.08); for (const i of [-0.22, 0.22]) disc(c, x + i * r, y, r * 0.12, INK); c.strokeStyle = CREAM; c.lineWidth = r * 0.1; c.beginPath(); c.moveTo(x + r * 0.2, y); c.quadraticCurveTo(x + r * 1.5, y - r * 0.2, x + r * 0.8, y + r); c.stroke(); };

  // Textile patterns, each a repeat of its own.
  const patterns = {
    discs: (a, b, d, e) => (c, w, h) => { bar(c, 0, 0, w, h, a); for (const [x, y] of [[0, 0], [1, 0], [0, 1], [1, 1], [0.5, 0.5]]) { const X = x * w, Y = y * h; rays(c, X, Y, w * 0.36, 18, b); disc(c, X, Y, w * 0.27, d, INK, 3); disc(c, X, Y, w * 0.19, a, INK, 2); disc(c, X, Y, w * 0.12, e, INK, 2); disc(c, X, Y, w * 0.05, INK); } },
    chevron: (a, b, d, e) => (c, w, h) => { const s = [a, b, d, a, e, b]; const n = 6; for (let i = -2; i < n + 2; i++) { const y = i * h / n, t = h / n; for (let k = 0; k < 2; k++) { const X = k * w / 2; poly(c, [[X, y + t], [X + w / 4, y], [X + w / 2, y + t], [X + w / 2, y + t * 2], [X + w / 4, y + t], [X, y + t * 2]], s[((i % 6) + 6) % 6], INK, 2); } } },
    weave: (a, b, d, e) => (c, w, h) => { const n = 4, s = w / n; for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) { const x = i * s, y = j * s; if ((i + j) % 2) { bar(c, x, y, s, s, a); for (let k = 0; k < 4; k++) bar(c, x, y + k * s / 4, s, s / 8, [d, b, e, b][k]); } else { bar(c, x, y, s, s, b); for (let k = 0; k < 3; k++) poly(c, [[x + s / 2, y + s * (0.08 + k * 0.16)], [x + s * (0.92 - k * 0.16), y + s / 2], [x + s / 2, y + s * (0.92 - k * 0.16)], [x + s * (0.08 + k * 0.16), y + s / 2]], [d, INK, a][k]); } c.strokeStyle = INK; c.lineWidth = 3; c.strokeRect(x, y, s, s); } },
    fans: (a, b, d, e) => (c, w, h) => { bar(c, 0, 0, w, h, a); const n = 4, s = w / n; for (let j = -1; j <= n * 2 + 1; j++) for (let i = -1; i <= n; i++) { const x = (i + (j & 1 ? 0.5 : 0)) * s + s / 2, y = j * s / 2 + s / 2; [[0.5, b], [0.38, d], [0.25, e], [0.12, a]].forEach(([r, f]) => disc(c, x, y, r * s, f, INK, 2)); } },
    suns: (a, b, d, e) => (c, w, h) => { bar(c, 0, 0, w, h, a); for (let i = 0; i < 2; i++) for (let j = 0; j < 2; j++) { const x = (i + 0.5) * w / 2, y = (j + 0.5) * h / 2; c.save(); c.translate(x, y); for (let k = 0; k < 8; k++) { c.rotate(TAU / 8); poly(c, [[-w * 0.045, -h * 0.09], [0, -h * 0.235], [w * 0.045, -h * 0.09]], k % 2 ? b : d, INK, 2); } disc(c, 0, 0, w * 0.085, e, INK, 3); disc(c, 0, 0, w * 0.035, INK); c.restore(); } for (const [x, y] of [[0, 0], [1, 0], [0, 1], [1, 1], [0.5, 0.5], [0.5, 0], [0.5, 1], [0, 0.5], [1, 0.5]]) disc(c, x * w, y * h, w * 0.03, d); },
    lattice: (a, b, d, e) => (c, w, h) => { bar(c, 0, 0, w, h, a); const n = 3, s = w / n; for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) { const x = (i + 0.5) * s, y = (j + 0.5) * s; [[0.5, b], [0.36, INK], [0.32, d], [0.17, e]].forEach(([r, f]) => poly(c, [[x, y - r * s], [x + r * s, y], [x, y + r * s], [x - r * s, y]], f)); disc(c, x - s / 2, y - s / 2, s * 0.1, e, INK, 2); } },
    leaves: (a, b, d, e) => (c, w, h) => { bar(c, 0, 0, w, h, a); const n = 4, s = w / n; for (let i = 0; i <= n; i++) for (let j = 0; j <= n; j++) { c.save(); c.translate(i * s, (j + (i % 2) * 0.5) * s); c.rotate(i % 2 ? 0.7 : -0.7); c.beginPath(); c.moveTo(0, -s * 0.48); c.quadraticCurveTo(s * 0.36, 0, 0, s * 0.48); c.quadraticCurveTo(-s * 0.36, 0, 0, -s * 0.48); c.fillStyle = (i + j) % 2 ? b : d; c.fill(); c.strokeStyle = INK; c.lineWidth = 2.5; c.stroke(); c.strokeStyle = e; c.lineWidth = 3; c.beginPath(); c.moveTo(0, -s * 0.34); c.lineTo(0, s * 0.34); c.stroke(); c.restore(); } },
    blocks: (a, b, d, e) => (c, w, h) => { const n = 4, s = w / n; for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) { const x = i * s, y = j * s, k = (i * 3 + j * 5) % 4; bar(c, x, y, s, s, [a, b, d, e][k]); const o = [d, e, a, b][k]; if (k % 2) { poly(c, [[x, y], [x + s, y], [x, y + s]], o); } else { for (let q = 0; q < 3; q++) bar(c, x + s * 0.12, y + s * (0.15 + q * 0.27), s * 0.76, s * 0.12, o); } c.strokeStyle = INK; c.lineWidth = 2.5; c.strokeRect(x, y, s, s); } }
  };

  // The robot he brought along, as the printer saw it: white shell, gold coin face, no wheels, waving. It could be PoWBoT's
  // twin, but for the sign on the coin: a block, for his own coin. Never bitcoin's sign. (x, y) is the middle of the head.
  const sidekick = (c, x, y, r) => {
    const E = "#3a2232", SHELL = "#f7ecd4", TIN = "#8fa3ad", at = (u, v) => [x + u * r, y + v * r], L = r * 0.12;
    const rod = (a, b, wide, fill) => { c.lineCap = "round"; for (const [q, f] of [[wide + L * 1.5, E], [wide, fill]]) { c.strokeStyle = f; c.lineWidth = q; c.beginPath(); c.moveTo(...at(...a)); c.lineTo(...at(...b)); c.stroke(); } };
    // The waving arm behind, then body, then head.
    rod([-0.75, 1.55], [-1.25, 1.05], r * 0.16, TIN); rod([-1.25, 1.05], [-1.22, 0.45], r * 0.16, TIN); disc(c, ...at(-1.22, 0.22), r * 0.24, SHELL, E, L);
    rod([0.7, 1.55], [1.02, 2.1], r * 0.16, TIN); disc(c, ...at(1.05, 2.2), r * 0.2, SHELL, E, L);
    poly(c, [[-0.62, 1.1], [0.62, 1.1], [0.78, 1.5], [0.6, 2.25], [-0.6, 2.25], [-0.78, 1.5]].map(p => at(...p)), SHELL, E, L);
    rod([-0.72, -0.8], [-0.98, -1.72], r * 0.05, TIN); rod([0.72, -0.8], [1.10, -1.62], r * 0.05, TIN); disc(c, ...at(-0.98, -1.76), r * 0.1, TIN, E, L * 0.8); disc(c, ...at(1.10, -1.66), r * 0.1, TIN, E, L * 0.8);
    for (const m of [-1, 1]) { c.beginPath(); c.ellipse(...at(m * 1.02, 0.1), r * 0.22, r * 0.4, 0, 0, TAU); c.fillStyle = TIN; c.fill(); c.strokeStyle = E; c.lineWidth = L; c.stroke(); }
    disc(c, x, y, r, SHELL, E, L * 1.2); disc(c, ...at(-0.04, 0.1), r * 0.76, "#e09a2c", E, L); disc(c, ...at(-0.04, 0.1), r * 0.65, "#f0bb3c");
    // A block, seen from above one corner.
    const B = (u, v) => at(-0.04 + u * 0.30, -0.08 + v * 0.30);
    poly(c, [B(0, -1), B(0.9, -0.5), B(0, 0), B(-0.9, -0.5)], "#fffaf0", E, L * 0.7); poly(c, [B(-0.9, -0.5), B(0, 0), B(0, 1), B(-0.9, 0.5)], "#e6d3ae", E, L * 0.7); poly(c, [B(0.9, -0.5), B(0, 0), B(0, 1), B(0.9, 0.5)], "#c9a56a", E, L * 0.7);
    // Shut, smiling eyes, and the grin.
    c.strokeStyle = E; c.lineWidth = L * 0.9; c.lineCap = "round"; for (const u of [-0.46, 0.38]) { c.beginPath(); c.arc(...at(u, 0.32), r * 0.12, Math.PI * 1.1, Math.PI * 1.9); c.stroke(); }
    c.beginPath(); c.arc(...at(-0.04, 0.34), r * 0.26, 0, Math.PI); c.closePath(); c.fillStyle = E; c.fill();
  };

  const professor = seed => (c, w, h) => {
    const r = random(seed);
    // The sheet itself, torn at the edges: what is missing is cut right out.
    const edge = [];
    for (let i = 0; i <= 10; i++) edge.push([w * i / 10, r() * 6]);
    for (let i = 1; i <= 14; i++) edge.push([w - r() * 6, h * i / 14]);
    for (let i = 9; i >= 0; i--) edge.push([w * i / 10, h - r() * (seed % 2 && i < 5 ? h * 0.2 : 9)]);
    for (let i = 13; i > 0; i--) edge.push([r() * 6 + (seed % 3 === 0 && i > 8 ? r() * w * 0.22 : 0), h * i / 14]);
    c.save(); c.beginPath(); edge.forEach((p, i) => i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1])); c.clip();
    bar(c, 0, 0, w, h, "#d9b25a"); rays(c, w / 2, h * 0.5, h, 18, "#e7cb82");
    bar(c, 0, 0, w, h * 0.21, "#5b3a63");
    brush(c, "GOLDEN", w * 0.06, h * 0.025, w * 0.88, h * 0.075, { color: "#f3d27c", line: 0.1 });
    brush(c, "BLOCK", w * 0.06, h * 0.115, w * 0.88, h * 0.075, { color: "#f3d27c", line: 0.1 });
    // White suit, hat, open arms, a gold cube in one hand, standing behind the band of words. The face is only a shape:
    // nobody agrees on it now.
    const X = w * 0.56, Y = h * 0.365, s = w * 0.60, at = p => [X + p[0] * s, Y + p[1] * s], E = "#3a2232";
    poly(c, [[-0.40, 1.3], [-0.36, 0.52], [-0.74, 0.20], [-0.68, 0.06], [-0.26, 0.235], [-0.10, 0.19], [0.10, 0.19], [0.26, 0.235], [0.56, -0.02], [0.66, 0.10], [0.36, 0.52], [0.40, 1.3]].map(at), "#f7ecd4", E, 4);
    poly(c, [[-0.13, 0.19], [0, 0.62], [0.13, 0.19]].map(at), "#7b4a66", E, 3);
    c.strokeStyle = E; c.lineWidth = 3; c.beginPath(); c.moveTo(...at([0, 0.62])); c.lineTo(...at([0, 1.3])); c.stroke();
    disc(c, ...at([0, 0.02]), s * 0.215, "#7a4b3a", E, 4);
    c.strokeStyle = E; c.lineWidth = 4; c.beginPath(); c.ellipse(...at([0, -0.10]), s * 0.36, s * 0.07, 0, 0, TAU); c.fillStyle = "#f7ecd4"; c.fill(); c.stroke();
    poly(c, [[-0.20, -0.11], [-0.175, -0.33], [0.175, -0.33], [0.20, -0.11]].map(at), "#f7ecd4", E, 4); poly(c, [[-0.195, -0.125], [-0.188, -0.185], [0.188, -0.185], [0.195, -0.125]].map(at), "#7b4a66");
    poly(c, [[0.60, -0.26], [0.735, -0.19], [0.735, -0.03], [0.60, 0.04], [0.465, -0.03], [0.465, -0.19]].map(at), "#f0bb3c", E, 4);
    c.lineWidth = 3; c.beginPath(); c.moveTo(...at([0.465, -0.19])); c.lineTo(...at([0.60, -0.12])); c.lineTo(...at([0.735, -0.19])); c.moveTo(...at([0.60, -0.12])); c.lineTo(...at([0.60, 0.04])); c.stroke();
    sidekick(c, w * 0.22, h * 0.56, w * 0.125);
    bar(c, 0, h * 0.70, w, h * 0.3, "#8c3f3c");
    brush(c, "DOUBLES", w * 0.06, h * 0.725, w * 0.88, h * 0.085, { color: "#f7ecd4", line: 0.1 });
    brush(c, "EVERY 30 DAYS", w * 0.06, h * 0.83, w * 0.88, h * 0.05, { color: "#f3d27c", line: 0.12 });
    brush(c, "THE NEXT BIG CRYPTO", w * 0.06, h * 0.905, w * 0.88, h * 0.035, { color: "#f7ecd4", edge: null });
    if (seed === 2) { c.save(); c.translate(w * 0.51, h * 0.40); c.rotate(-0.16); brush(c, "WHERE IS HE?", -w * 0.46, -h * 0.04, w * 0.92, h * 0.08, { color: "#d8281f", edge: null }); c.restore(); }
    // Bleached by a year of sun.
    c.globalAlpha = 0.26; bar(c, 0, 0, w, h, "#efd9b8"); c.globalAlpha = 0.5; c.strokeStyle = "#c9a97e"; c.lineWidth = 2;
    for (const y of [0.33, 0.66]) { c.beginPath(); c.moveTo(0, h * y); c.lineTo(w, h * y); c.stroke(); }
    c.restore(); c.globalAlpha = 1;
    c.globalCompositeOperation = "destination-out";
    for (let i = 0; i < 2; i++) { const x = r() < 0.5 ? 0 : w, y = h * (0.25 + r() * 0.42), q = w * (0.05 + r() * 0.07); poly(c, [[x, y - q], [x + q * 1.4, y - q * 0.2], [x + q * 0.5, y + q], [x - q, y + q * 0.4]], "#000"); }
    c.globalCompositeOperation = "source-over";
  };

  const heads = (c, w, h) => {
    bar(c, 0, 0, w, h, INK); bar(c, 8, 8, w - 16, h - 16, "#ffd23f"); bar(c, 16, 16, w - 32, h - 32, "#7fd0e6");
    bar(c, 16, 16, w - 32, h * 0.12, "#d8281f"); brush(c, "CHOOSE YOUR STYLE", 30, 24, w - 60, h * 0.085, { color: CREAM });
    const names = ["LOW FADE", "HIGH TOP", "WAVES", "AFRO", "BOARDROOM", "TWISTS", "SIDE PART", "WEDDING", "CLEAN SLATE"], skin = ["#7a4a30", "#5d3624", "#8c5a3a", "#4e2d20", "#6d412b", "#94623f"];
    const cw = (w - 40) / 3, ch = (h * 0.87 - 24) / 3;
    names.forEach((name, i) => {
      const x = 20 + (i % 3) * cw + cw / 2, y = h * 0.14 + Math.floor(i / 3) * ch + ch * 0.45, s = ch * 0.30, f = skin[i % 6], hair = "#1d1420";
      bar(c, x - cw / 2 + 4, y - ch * 0.42, cw - 8, ch - 8, ["#fff1d6", "#f7b84a", "#9fe0c4"][(i + (i / 3 | 0)) % 3]);
      if (i === 3) disc(c, x, y - s * 0.25, s * 1.12, hair, INK, 3);
      if (i === 1) bar(c, x - s * 0.68, y - s * 1.45, s * 1.36, s * 1.2, hair);
      poly(c, [[-0.95, 1.6], [-0.75, 1.15], [-0.3, 0.95], [0.3, 0.95], [0.75, 1.15], [0.95, 1.6]].map(p => [x + p[0] * s, y + p[1] * s]), ["#d8281f", "#2457c5", "#fff1d6", "#0f8f86", "#2b2140"][i % 5], INK, 3);
      bar(c, x - s * 0.26, y + s * 0.6, s * 0.52, s * 0.5, f);
      for (const q of [-1, 1]) disc(c, x + q * s * 0.74, y + s * 0.12, s * 0.17, f, INK, 2.5);
      c.beginPath(); c.moveTo(x - s * 0.72, y - s * 0.35); c.quadraticCurveTo(x - s * 0.8, y + s * 0.9, x, y + s * 0.98); c.quadraticCurveTo(x + s * 0.8, y + s * 0.9, x + s * 0.72, y - s * 0.35); c.quadraticCurveTo(x, y - s * 1.15, x - s * 0.72, y - s * 0.35); c.fillStyle = f; c.fill(); c.strokeStyle = INK; c.lineWidth = 3; c.stroke();
      if (i !== 8) { const top = i === 4 || i === 6 ? 1.12 : 0.98, side = [0.05, 0.1, 0.0, 0.25, 0.05, 0.1, 0.05, 0.12][i]; c.beginPath(); c.moveTo(x - s * 0.76, y + s * side); c.lineTo(x - s * 0.72, y - s * 0.4); c.quadraticCurveTo(x, y - s * top * 1.35, x + s * 0.72, y - s * 0.4); c.lineTo(x + s * 0.76, y + s * side); c.lineTo(x + s * 0.6, y - s * 0.28); c.quadraticCurveTo(x, y - s * 0.52, x - s * 0.6, y - s * 0.28); c.closePath(); c.fillStyle = hair; c.fill(); }
      if (i === 5) for (let k = -3; k <= 3; k++) { c.strokeStyle = hair; c.lineWidth = s * 0.17; c.lineCap = "round"; c.beginPath(); c.moveTo(x + k * s * 0.2, y - s * 0.7); c.lineTo(x + k * s * 0.27, y - s * (1.25 - Math.abs(k) * 0.12)); c.stroke(); }
      if (i === 2) { c.strokeStyle = "#54405a"; c.lineWidth = 2.5; for (let k = 0; k < 3; k++) { c.beginPath(); c.arc(x, y - s * 0.2, s * (0.45 + k * 0.13), -2.5, -0.65); c.stroke(); } }
      if (i === 6) { c.strokeStyle = CREAM; c.lineWidth = 3; c.beginPath(); c.moveTo(x - s * 0.3, y - s * 0.55); c.lineTo(x - s * 0.18, y - s * 1.05); c.stroke(); }
      c.strokeStyle = hair; c.lineWidth = 4; for (const q of [-1, 1]) { c.beginPath(); c.moveTo(x + q * s * 0.16, y - s * 0.08); c.lineTo(x + q * s * 0.45, y - s * 0.12); c.stroke(); disc(c, x + q * s * 0.3, y + s * 0.1, s * 0.09, CREAM, INK, 2); disc(c, x + q * s * 0.3, y + s * 0.1, s * 0.05, INK); }
      c.lineWidth = 3; c.beginPath(); c.moveTo(x, y + s * 0.12); c.lineTo(x + s * 0.1, y + s * 0.38); c.lineTo(x - s * 0.04, y + s * 0.4); c.stroke();
      c.beginPath(); c.arc(x, y + s * 0.5, s * 0.24, 0.3, 2.84); c.stroke();
      if (i === 4 || i === 7) { c.beginPath(); c.moveTo(x - s * 0.28, y + s * 0.5); c.quadraticCurveTo(x, y + s * 0.38, x + s * 0.28, y + s * 0.5); c.lineWidth = 6; c.stroke(); }
      disc(c, x - cw * 0.36, y - ch * 0.29, ch * 0.09, "#d8281f", INK, 2); brush(c, String(i + 1), x - cw * 0.36 - 14, y - ch * 0.335, 28, ch * 0.09, { edge: null });
      bar(c, x - cw / 2 + 4, y + ch * 0.38, cw - 8, ch * 0.15, INK); brush(c, name, x - cw / 2 + 8, y + ch * 0.41, cw - 16, ch * 0.09, { edge: null, color: "#ffd23f" });
    });
    wear(c, w, h, 5);
  };

  const notices = (c, w, h) => {
    bar(c, 0, 0, w, h, "#2f4a45"); wear(c, w, h, 9, 0.6);
    brush(c, "MARKET BOARD", 20, 16, w - 40, 40, { color: "#ffd23f", edge: null });
    const chalk = (t, x, y, ww, hh, color = "#f4f0e2") => brush(c, t, x, y, ww, hh, { color, edge: null, weight: 700, align: "left", face: SLAB });
    chalk("TODAY'S RATE", 26, 74, 190, 20); c.globalAlpha = 0.3; bar(c, 28, 104, 170, 34, "#f4f0e2"); c.globalAlpha = 1; chalk("ask again at noon", 34, 113, 180, 16, "#ffd8a0");
    c.strokeStyle = "#f4f0e2"; c.lineWidth = 3; c.beginPath(); c.moveTo(26, 214); [0, 22, 8, 40, 26, 58, 30, 66].forEach((v, i) => c.lineTo(26 + i * 26, 214 - v)); c.stroke();
    const paper = (x, y, pw, ph, rot, fill, lines, head) => { c.save(); c.translate(x, y); c.rotate(rot); bar(c, 4, 5, pw, ph, "rgba(20,10,25,.45)"); bar(c, 0, 0, pw, ph, fill); c.strokeStyle = INK; c.lineWidth = 2; c.strokeRect(0, 0, pw, ph); bar(c, 6, 8, pw - 12, 24, head); brush(c, lines[0], 9, 12, pw - 18, 16, { edge: null, color: CREAM }); lines.slice(1).forEach((l, i) => brush(c, l, 8, 42 + i * 19, pw - 16, 12, { edge: null, color: INK, weight: 700, align: "left" })); disc(c, pw / 2, 3, 6, "#e8432e", INK, 2); c.restore(); };
    paper(250, 74, 200, 130, -0.03, "#fff1d6", ["LOST GOAT", "Brown. One bad ear.", "Answers to nobody.", "Ask at the pump.", "Reward: half a goat."], "#d8281f");
    paper(478, 70, 170, 120, 0.05, "#ffd98a", ["NIGHT CINEMA", "Bring a chair.", "Bring a jacket.", "No commentary, Dan."], "#5a2f86");
    paper(40, 236, 200, 112, 0.03, "#cfeadd", ["CHOIR", "Thursdays, 6 sharp.", "Sharp is also what", "the sopranos are."], "#0f8f86");
    paper(276, 226, 178, 124, -0.05, "#fbd0c6", ["ROOM TO LET", "Quiet. No drums.", "One small drum", "considered."], "#c5463a");
    paper(480, 214, 172, 134, 0.02, "#fff1d6", ["WEIGHTS CHECKED", "Bring your scale", "on Mondays.", "We know who has", "not come."], "#2457c5");
  };

  const card = (name, a, b, d) => (c, w, h) => {
    bar(c, 0, 0, w, h, b); rays(c, w / 2, h * 0.44, w, 14, a);
    disc(c, w / 2, h * 0.42, h * 0.27, CREAM, INK, 5); poly(c, [[-0.32, -0.5], [0.62, 0], [-0.32, 0.5]].map(p => [w / 2 + p[0] * h * 0.29, h * 0.42 + p[1] * h * 0.29]), d, INK, 4);
    bar(c, 0, h * 0.75, w, h * 0.25, INK); brush(c, name, 10, h * 0.80, w - 20, h * 0.14, { color: CREAM, edge: null });
    c.globalAlpha = 0.12; for (let y = 0; y < h; y += 6) bar(c, 0, y, w, 2, INK); c.globalAlpha = 1;
  };
  const leader = (c, w, h) => {
    bar(c, 0, 0, w, h, "#fbeecb"); c.globalAlpha = 0.5; rays(c, w / 2, h / 2, w, 20, "#f2d79c"); c.globalAlpha = 1;
    c.strokeStyle = "#5b3a4a"; c.lineWidth = 4; c.beginPath(); c.moveTo(0, h / 2); c.lineTo(w, h / 2); c.moveTo(w / 2, 0); c.lineTo(w / 2, h); c.stroke();
    disc(c, w / 2, h / 2, h * 0.40, null, "#5b3a4a", 7); disc(c, w / 2, h / 2, h * 0.34, null, "#5b3a4a", 4);
    brush(c, "3", w * 0.3, h * 0.27, w * 0.4, h * 0.46, { color: "#e8432e", drop: "#5b3a4a" });
    brush(c, "NIGHT CINEMA", w * 0.03, h * 0.05, w * 0.3, h * 0.055, { color: "#5b3a4a", edge: null, align: "left" }); brush(c, "BRING A CHAIR", w * 0.67, h * 0.89, w * 0.3, h * 0.055, { color: "#5b3a4a", edge: null, align: "right" });
  };
  const spazaAd = (c, w, h) => {
    bar(c, 0, 0, w, h, "#f6f0e0"); poly(c, [[0, h * 0.55], [w, h * 0.32], [w, h], [0, h]], "#d8281f"); poly(c, [[0, h * 0.55], [w, h * 0.32], [w, h * 0.38], [0, h * 0.63]], "#ffd23f");
    brush(c, "COLD DRINK", 24, h * 0.07, w - 48, h * 0.24, { color: "#2457c5", drop: "#ffd23f", slant: 0.12 });
    brush(c, "BREAD · AIRTIME · PAP", 24, h * 0.62, w - 48, h * 0.13, { color: CREAM });
    brush(c, "NO CREDIT TODAY, ASK TOMORROW", 24, h * 0.83, w - 48, h * 0.075, { color: "#ffd23f", edge: null });
    wear(c, w, h, 31);
  };
  const muralSun = (c, w, h) => {
    bar(c, 0, 0, w, h, "#0f8f86"); disc(c, w * 0.5, h * 0.98, h * 0.62, "#ffc233", INK, 5); rays(c, w * 0.5, h * 0.98, w * 0.7, 30, "rgba(255,240,200,.35)"); disc(c, w * 0.5, h * 0.98, h * 0.42, "#f28c28", INK, 4);
    for (const [x, y, s, f] of [[0.18, 0.42, 1, "#e8432e"], [0.80, 0.34, -1.1, "#fff1d6"], [0.62, 0.2, 0.7, "#ff5d8f"]]) { c.save(); c.translate(x * w, y * h); c.scale(s, Math.abs(s)); poly(c, [[-60, 0], [-20, -16], [10, -58], [22, -16], [60, -8], [78, 2], [56, 8], [16, 18], [-30, 14], [-66, 26]], f, INK, 4); disc(c, 52, -4, 3, INK); c.restore(); }
    for (let i = 0; i < 9; i++) poly(c, [[i * w / 9, h], [(i + 0.5) * w / 9, h - 34], [(i + 1) * w / 9, h]], i % 2 ? "#5a2f86" : "#e8432e", INK, 3);
    brush(c, "WE ARE ALL SOMEBODY'S CUSTOMER", w * 0.05, h * 0.05, w * 0.9, h * 0.1, { color: CREAM, drop: "#0a4a52" });
    wear(c, w, h, 12);
  };
  const muralHands = (c, w, h) => {
    bar(c, 0, 0, w, h, "#5a2f86"); for (let i = 0; i < 8; i++) poly(c, [[i * w / 8, 0], [(i + 1) * w / 8, 0], [(i + 0.5) * w / 8, h * 0.2]], ["#ffc233", "#ff5d8f", "#17a69b", "#f28c28"][i % 4], INK, 3);
    const arm = (dir, sleeve, skin) => { c.save(); c.translate(w / 2, h * 0.62); c.scale(dir, 1); poly(c, [[-w * 0.52, -34], [-150, -30], [-150, 38], [-w * 0.52, 44]], sleeve, INK, 5); poly(c, [[-152, -22], [-60, -34], [10, -26], [44, 2], [20, 34], [-60, 36], [-152, 28]], skin, INK, 5); c.restore(); };
    arm(1, "#ffc233", "#6d412b"); arm(-1, "#17a69b", "#8c5a3a");
    c.strokeStyle = INK; c.lineWidth = 4; for (let i = 0; i < 3; i++) { c.beginPath(); c.moveTo(w / 2 + 6 + i * 15, h * 0.62 - 20 + i * 5); c.lineTo(w / 2 - 14 + i * 13, h * 0.62 + 20); c.stroke(); }
    brush(c, "GREET FIRST. THEN BUSINESS.", w * 0.05, h * 0.25, w * 0.9, h * 0.12, { color: CREAM, drop: "#2c1450" }); wear(c, w, h, 14);
  };
  // The bitcoin mark: a white B with its four ticks, leaning right, on orange.
  const btc = (c, x, y, s, color = "#fff") => {
    c.save(); c.translate(x, y); c.rotate(0.24); c.scale(s, s); c.strokeStyle = color; c.lineWidth = 0.3; c.lineJoin = "miter"; c.lineCap = "butt"; c.beginPath();
    c.moveTo(-0.52, -0.62); c.lineTo(0.12, -0.62); c.bezierCurveTo(0.62, -0.62, 0.62, -0.02, 0.12, -0.02); c.lineTo(-0.3, -0.02); c.moveTo(0.12, -0.02); c.bezierCurveTo(0.76, -0.02, 0.76, 0.64, 0.12, 0.64); c.lineTo(-0.52, 0.64); c.moveTo(-0.3, -0.62); c.lineTo(-0.3, 0.64); c.stroke();
    c.lineWidth = 0.2; c.beginPath(); for (const v of [-0.12, 0.2]) { c.moveTo(v, -0.98); c.lineTo(v, -0.6); c.moveTo(v, 0.62); c.lineTo(v, 1); } c.stroke(); c.restore();
  };
  // The whole sticker in one painting, clear outside the circle, so no layers fight each other at a distance.
  const sticker = (c, w, h) => { disc(c, w / 2, h / 2, w * 0.49, "#fff"); disc(c, w / 2, h / 2, w * 0.43, "#f7931a"); btc(c, w * 0.495, h / 2, h * 0.29); };
  const satsSign = (c, w, h) => { bar(c, 0, 0, w, h, "#fff"); bar(c, 7, 7, w - 14, h - 14, "#f7931a"); btc(c, h * 0.5, h / 2, h * 0.3); brush(c, "BITCOIN", h * 0.92, h * 0.15, w - h * 1.04, h * 0.4, { color: "#fff", edge: null, drop: "#8a3d08" }); brush(c, "ACCEPTED HERE", h * 0.92, h * 0.64, w - h * 1.04, h * 0.18, { color: INK, edge: null }); };
  const bao = (c, w, h) => { bar(c, 0, 0, w, h, "#8a4b2a"); bar(c, 6, 6, w - 12, h - 12, "#b06a38"); c.strokeStyle = "#5a2c18"; c.lineWidth = 3; c.beginPath(); c.moveTo(6, h / 2); c.lineTo(w - 6, h / 2); c.stroke(); const r = random(4); for (let j = 0; j < 4; j++) for (let i = 0; i < 8; i++) { const x = (i + 0.5) * (w - 16) / 8 + 8, y = (j + 0.5) * (h - 12) / 4 + 6; disc(c, x, y, h * 0.095, "#4a2415", INK, 2); const n = Math.floor(r() * 4); for (let k = 0; k < n; k++) disc(c, x + (r() - 0.5) * 9, y + (r() - 0.5) * 9, 3.2, "#cfe0d0"); } };
  const price = (rows, bg, head) => (c, w, h) => { bar(c, 0, 0, w, h, "#7a4326"); bar(c, 7, 7, w - 14, h - 14, bg); brush(c, head, 14, 14, w - 28, h * 0.15, { color: "#ffd23f", edge: null }); rows.forEach((r, i) => brush(c, r, 16, h * 0.27 + i * h * 0.70 / rows.length, w - 32, h * 0.46 / rows.length, { color: "#f4f0e2", edge: null, weight: 700, align: "left", face: SLAB })); wear(c, w, h, 21, 0.7); };

  // The eight countries' flags, for the backs of the screens, each in its own proportions and with its pole on the left.
  const star = (c, x, y, r, n, inner, fill, stroke, lw) => poly(c, Array.from({ length: n * 2 }, (_, i) => { const a = i * Math.PI / n - Math.PI / 2, q = i % 2 ? r * inner : r; return [x + Math.cos(a) * q, y + Math.sin(a) * q]; }), fill, stroke, lw);
  const bands = (c, w, h, rows) => { const all = rows.reduce((n, r) => n + r[1], 0); let y = 0; for (const [color, part] of rows) { bar(c, 0, y, w, h * part / all + 1, color); y += h * part / all; } };
  const flags = {
    Kenya(c, w, h) {
      bands(c, w, h, [["#0d0d0d", 6], ["#ffffff", 1], ["#bb1021", 6], ["#ffffff", 1], ["#006b3f", 6]]);
      const x = w / 2, y = h / 2, leaf = (rx, ry, color) => { c.beginPath(); c.moveTo(x, y - ry); c.quadraticCurveTo(x + rx * 2, y, x, y + ry); c.quadraticCurveTo(x - rx * 2, y, x, y - ry); c.closePath(); c.fillStyle = color; c.fill(); };
      for (const s of [-1, 1]) { c.save(); c.translate(x, y); c.rotate(s * 0.52); bar(c, -h * 0.009, -h * 0.36, h * 0.018, h * 0.76, "#ffffff"); poly(c, [[0, -h * 0.45], [h * 0.03, -h * 0.36], [0, -h * 0.27], [-h * 0.03, -h * 0.36]], "#ffffff"); c.restore(); }
      leaf(h * 0.155, h * 0.36, "#bb1021");
      c.save(); c.beginPath(); c.moveTo(x, y - h * 0.36); c.quadraticCurveTo(x + h * 0.31, y, x, y + h * 0.36); c.quadraticCurveTo(x - h * 0.31, y, x, y - h * 0.36); c.clip();
      for (const s of [-1, 1]) { c.beginPath(); c.ellipse(x + s * h * 0.175, y, h * 0.085, h * 0.21, 0, 0, TAU); c.fillStyle = "#0d0d0d"; c.fill(); }
      c.restore(); c.beginPath(); c.ellipse(x, y, h * 0.028, h * 0.075, 0, 0, TAU); c.fillStyle = "#ffffff"; c.fill();
      for (const s of [-1, 1]) poly(c, [[x, y + s * h * 0.33], [x + h * 0.024, y + s * h * 0.20], [x, y + s * h * 0.12], [x - h * 0.024, y + s * h * 0.20]], "#ffffff");
    },
    SouthAfrica(c, w, h) {
      bar(c, 0, 0, w, h / 2, "#e03c31"); bar(c, 0, h / 2, w, h / 2, "#001489");
      const y = (t, color) => { c.strokeStyle = color; c.lineWidth = h * t; c.lineJoin = "miter"; c.miterLimit = 9; c.beginPath(); c.moveTo(-h * 0.25, -h / 6); c.lineTo(h / 2, h / 2); c.lineTo(-h * 0.25, h * 7 / 6); c.moveTo(h / 2, h / 2); c.lineTo(w + 9, h / 2); c.stroke(); };
      y(1 / 3, "#ffffff");
      poly(c, [[0, h * 0.09], [h * 0.55, h / 2], [0, h * 0.91]], "#ffb81c"); y(1 / 5, "#007749"); poly(c, [[0, h * 0.25], [h * 0.335, h / 2], [0, h * 0.75]], "#ffb81c"); poly(c, [[0, h * 0.305], [h * 0.26, h / 2], [0, h * 0.695]], "#0d0d0d");
    },
    Ghana(c, w, h) { bands(c, w, h, [["#ce1126", 1], ["#fcd116", 1], ["#006b3f", 1]]); star(c, w / 2, h * 0.515, h / 6, 5, 0.382, "#0d0d0d"); },
    Nigeria(c, w, h) { bar(c, 0, 0, w, h, "#008751"); bar(c, w / 3, 0, w / 3, h, "#ffffff"); },
    Mozambique(c, w, h) {
      bands(c, w, h, [["#007168", 6], ["#ffffff", 0.8], ["#0d0d0d", 6], ["#ffffff", 0.8], ["#fce100", 6]]); poly(c, [[0, 0], [h * 0.68, h / 2], [0, h]], "#d21034");
      const x = h * 0.245, y = h / 2; star(c, x, y, h * 0.215, 5, 0.382, "#fce100");
      poly(c, [[x, y + h * 0.075], [x - h * 0.105, y + h * 0.045], [x - h * 0.105, y - h * 0.02], [x, y + h * 0.01], [x + h * 0.105, y - h * 0.02], [x + h * 0.105, y + h * 0.045]], "#ffffff", "#0d0d0d", h * 0.009);
      c.strokeStyle = "#0d0d0d"; c.lineCap = "round"; c.lineWidth = h * 0.016; c.beginPath(); c.moveTo(x - h * 0.10, y + h * 0.105); c.lineTo(x + h * 0.10, y - h * 0.095); c.moveTo(x + h * 0.10, y + h * 0.105); c.lineTo(x - h * 0.10, y - h * 0.095); c.stroke(); // hoe and rifle, crossed
      c.lineWidth = h * 0.026; c.beginPath(); c.moveTo(x - h * 0.10, y - h * 0.10); c.lineTo(x - h * 0.055, y - h * 0.125); c.moveTo(x + h * 0.02, y - h * 0.018); c.lineTo(x - h * 0.06, y + h * 0.062); c.stroke(); c.lineWidth = h * 0.014; c.beginPath(); c.moveTo(x + h * 0.005, y); c.quadraticCurveTo(x + h * 0.03, y + h * 0.02, x + h * 0.028, y + h * 0.048); c.stroke();
    },
    Zambia(c, w, h) {
      bar(c, 0, 0, w, h, "#198a00"); const a = h * 0.165; ["#de2010", "#0d0d0d", "#ef7d00"].forEach((color, i) => bar(c, w - a * (3 - i), h * 0.36, a + 1, h * 0.64, color));
      const x = w - a * 1.5, y = h * 0.2, u = h * 0.13; // the fish eagle, wings spread
      c.fillStyle = "#ef7d00"; for (const s of [-1, 1]) { c.beginPath(); c.moveTo(x, y - u * 0.25); c.quadraticCurveTo(x + s * u * 0.7, y - u * 0.75, x + s * u * 1.75, y - u * 0.85); c.lineTo(x + s * u * 1.55, y - u * 0.42); c.lineTo(x + s * u * 1.3, y - u * 0.3); c.lineTo(x + s * u * 1.15, y + u * 0.02); c.lineTo(x + s * u * 0.85, y + u * 0.02); c.lineTo(x + s * u * 0.7, y + u * 0.3); c.lineTo(x, y + u * 0.42); c.closePath(); c.fill(); }
      c.beginPath(); c.ellipse(x, y + u * 0.05, u * 0.27, u * 0.62, 0, 0, TAU); c.fill(); disc(c, x + u * 0.06, y - u * 0.66, u * 0.2, "#ef7d00"); poly(c, [[x + u * 0.2, y - u * 0.76], [x + u * 0.42, y - u * 0.58], [x + u * 0.18, y - u * 0.56]], "#ef7d00"); poly(c, [[x - u * 0.12, y + u * 0.5], [x + u * 0.12, y + u * 0.5], [x + u * 0.34, y + u * 1.02], [x - u * 0.34, y + u * 1.02]], "#ef7d00");
    },
    Burundi(c, w, h) {
      bar(c, 0, 0, w, h, "#ce1126"); for (const x of [0, w]) poly(c, [[x, 0], [w / 2, h / 2], [x, h]], "#1eb53a");
      c.strokeStyle = "#ffffff"; c.lineWidth = h * 0.13; c.lineCap = "butt"; c.beginPath(); c.moveTo(-w * 0.1, -h * 0.1); c.lineTo(w * 1.1, h * 1.1); c.moveTo(-w * 0.1, h * 1.1); c.lineTo(w * 1.1, -h * 0.1); c.stroke(); disc(c, w / 2, h / 2, h * 0.283, "#ffffff");
      for (const [x, y] of [[0, -0.135], [-0.117, 0.068], [0.117, 0.068]]) star(c, w / 2 + x * h, h / 2 + y * h, h * 0.085, 6, 0.577, "#ce1126", "#1eb53a", h * 0.014);
    },
    Tanzania(c, w, h) {
      poly(c, [[0, 0], [w, 0], [0, h]], "#1eb53a"); poly(c, [[w, 0], [w, h], [0, h]], "#00a3dd");
      for (const [t, color] of [[19 / 48, "#fcd116"], [13 / 48, "#0d0d0d"]]) { c.strokeStyle = color; c.lineWidth = h * t; c.lineCap = "butt"; c.beginPath(); c.moveTo(-w * 0.2, h * 1.2); c.lineTo(w * 1.2, -h * 0.2); c.stroke(); }
    }
  };

  const plain = (name, bg, fg, drop, trim, o = {}) => board(name, o.sub, { bg, fg, drop, trim, pad: 30, ...o });
  // Everything to paint: name, width, height, painter. Tallest first, so the shelves of the sheet pack tight.
  const JOBS = [
    ["heads", 450, 470, heads], ["notices", 680, 370, notices], ["cinema", 512, 288, leader], ["spazaAd", 560, 300, spazaAd], ["muralSun", 600, 250, muralSun], ["muralHands", 600, 250, muralHands],
    ["poster1", 208, 312, professor(1)], ["poster2", 208, 312, professor(2)], ["poster3", 208, 312, professor(3)],
    ["gate", 860, 190, board("SOKO", "KARIBU · THE CROSSROADS MARKET", { bg: "#3a1f63", fg: "#ffc233", lift: "#ffe08a", drop: "#e8432e", trim: "#ffc233", sun: "rgba(255,120,60,.22)" })],
    ["njeri", 720, 176, board("NJERI GREENS", "TOMATO · SUKUMA · MAIZE · HONEST SCALE", { bg: "#0f6b3f", fg: "#fff1d6", lift: "#ffffff", drop: "#e8432e", trim: "#ffd23f", band: "#0b5534", left: tomato })],
    ["vusi", 760, 176, board("VUSI'S SPAZA", "FLAME GRILL · OPEN TILL LATE", { bg: "#d8281f", fg: "#ffd23f", lift: "#fff0a8", drop: "#5e0f1a", trim: "#fff1d6", band: "#b31d1d", slant: 0.1, right: flame })],
    ["adjoa", 740, 176, board("ADJOA'S CHOP BAR", "GOOD FOOD · CORRECT CHANGE", { bg: "#ffc233", fg: "#8c1f1a", lift: "#c23224", drop: "#fff1d6", trim: "#14703f", face: SLAB, left: pot, band: "#f5a81f" })],
    ["sunday", 740, 176, board("SUNDAY BEST", "BARBERS · SHARP CUTS · LONG STORIES", { bg: "#fff1d6", fg: "#5a2f86", lift: "#7d49b3", drop: "#ff9cbf", trim: "#ff4f8b", left: scissors, slant: 0.08 })],
    ["graca", 740, 176, board("CAPULANAS DA GRAÇA", "ALFAIATARIA · COSTURA · AJUSTES", { bg: "#b3195e", fg: "#ffd98a", lift: "#fff1d6", drop: "#3f0b3f", trim: "#17a69b", face: SLAB, right: needle, band: "#971050" })],
    ["mulenga", 760, 176, board("RADIO & PHONE HOSPITAL", "DR MULENGA · IF IT HUMS, IT CAN BE SAVED", { bg: "#1b4f5c", fg: "#ffd23f", lift: "#fff0a8", drop: "#c5521f", trim: "#f28c28", left: dish })],
    ["speciose", 740, 176, board("CAFÉ DES TROIS CLÉS", "COOPÉRATIVE · BURUNDI · CAFÉ LAVÉ", { bg: "#5b2a1c", fg: "#ffe2b0", lift: "#fff6e2", drop: "#1f0d0a", trim: "#17a69b", face: SLAB, left: bean })],
    ["ziada", 700, 160, board("FUNDI ZIADA", "NATENGENEZA KILA KITU · I MEND EVERYTHING", { bg: "#17805a", fg: "#ffe08a", lift: "#fff6d8", drop: "#c5521f", trim: "#f28c28", band: "#116647", left: spanner })],
    ["stage", 860, 130, board("THE CROSSROADS STAGE", null, { bg: "#5a2f86", fg: "#ffc233", lift: "#ffe9a8", drop: "#e8432e", trim: "#ffc233" })],
    ["discs", 224, 224, patterns.discs("#f28c28", "#ffd98a", "#2c2a7a", "#fff1d6")], ["chevron", 224, 224, patterns.chevron("#ffc233", "#e8432e", "#1d7f4f", "#2b1a33")],
    ["weave", 224, 224, patterns.weave("#ffc233", "#14703f", "#d8281f", "#2c2a7a")], ["fans", 224, 224, patterns.fans("#1b3f8f", "#fff1d6", "#3aa7d8", "#ffc233")],
    ["suns", 224, 224, patterns.suns("#b3195e", "#ffc233", "#ff8a3d", "#fff1d6")], ["lattice", 224, 224, patterns.lattice("#0f8f86", "#ffd23f", "#e8432e", "#fff1d6")],
    ["leaves", 224, 224, patterns.leaves("#fbe0a6", "#17805a", "#e2572b", "#fff1d6")], ["blocks", 224, 224, patterns.blocks("#5a2f86", "#ff7d4a", "#ffd23f", "#17a69b")],
    ["veg", 190, 210, price(["Tomato", "Sukuma", "Maize", "Dhania"], "#20352f", "TODAY")], ["menu", 230, 210, price(["Fufu & light soup", "Banku & tilapia", "Jollof", "Waakye (ask me)"], "#2b2030", "CHOP")],
    ["cuts", 190, 210, price(["Cut", "Cut & shave", "Cut & advice", "Advice only"], "#3a1f63", "PRICES")], ["repairs", 230, 210, price(["Screens", "Batteries", "Radios", "Honest opinions"], "#143a44", "WE FIX")],
    ["scrTZ", 224, 144, card("LATEST", "#1f9d57", "#15803f", "#ffd23f")], ["scrKE", 224, 144, card("KENYA", "#d8281f", "#a81c1a", "#1f9d57")], ["scrZA", 224, 144, card("SOUTH AFRICA", "#2457c5", "#1a3f96", "#ffd23f")], ["scrGH", 224, 144, card("GHANA", "#f5b52b", "#d8871f", "#d8281f")],
    ["scrNG", 224, 144, card("NIGERIA", "#1f9d6a", "#13774c", "#1f9d6a")], ["scrMZ", 224, 144, card("MOZAMBIQUE", "#17a69b", "#0c7f78", "#d8281f")], ["scrZM", 224, 144, card("ZAMBIA", "#f28c28", "#cf6a14", "#1f9d57")], ["scrBI", 224, 144, card("BURUNDI", "#c22f3c", "#93202f", "#1f9d57")],
    ["backKE", 246, 164, flags.Kenya], ["backZA", 246, 164, flags.SouthAfrica], ["backGH", 246, 164, flags.Ghana], ["backNG", 288, 144, flags.Nigeria],
    ["backMZ", 246, 164, flags.Mozambique], ["backZM", 246, 164, flags.Zambia], ["backBI", 260, 156, flags.Burundi], ["backTZ", 246, 164, flags.Tanzania],
    ["sats", 360, 130, satsSign], ["btc", 210, 210, sticker], ["bao", 256, 110, bao],
    ["s1", 340, 96, plain("CROSSROADS HOTEL", "#0f8f86", "#fff1d6", "#0a4a52", "#ffd23f")], ["s2", 320, 96, plain("SHOE DOCTOR", "#ffd23f", "#d8281f", "#fff1d6", "#2b1a33", { slant: 0.1 })],
    ["s3", 320, 96, plain("GRACE BAKERY", "#fbd0c6", "#8c1f4a", "#fff1d6", "#8c1f4a", { face: SLAB })], ["s4", 300, 96, plain("CHEMIST", "#f6f0e0", "#1f9d57", "#a7dcc0", "#1f9d57")],
    ["s5", 340, 96, plain("PHOTO STUDIO", "#5a2f86", "#7fe0d6", "#2c1450", "#ff5d8f")], ["s6", 320, 96, plain("TYRES & AIR", "#2b1a33", "#ffd23f", "#c5521f", "#ffd23f")],
    ["s7", 340, 96, plain("GOOD NAME SCHOOL", "#2457c5", "#fff1d6", "#12296b", "#fff1d6")], ["s8", 320, 96, plain("POSHO MILL", "#c5521f", "#ffe9b8", "#5e1f0e", "#ffe9b8", { face: SLAB })],
    ["s9", 320, 96, plain("SEW & SO TAILORS", "#17a69b", "#fff1d6", "#5a2f86", "#ff5d8f")], ["s10", 300, 96, plain("PAINT & NAILS", "#e8432e", "#fff1d6", "#6e1410", "#17a69b")],
    ["k1", 200, 84, plain("AIRTIME", "#ffd23f", "#d8281f", "#fff1d6", "#d8281f", { pad: 24 })], ["k2", 220, 84, plain("CHARGE HERE", "#17a69b", "#fff1d6", "#0a4a52", "#2b1a33", { pad: 24 })],
    ["k3", 220, 84, plain("COLD SODA", "#2457c5", "#fff1d6", "#12296b", "#ffd23f", { pad: 24, slant: 0.12 })],
    ["town", 300, 130, board("MJINI", "THE TOWN, 2 KM", { bg: "#0f7f78", trim: "#ffd23f", fg: "#fff1d6", drop: "#0a4a52", pad: 30 })], ["station", 300, 130, board("STESHENI", "THE STATION", { bg: "#b23a2c", trim: "#ffd23f", fg: "#fff1d6", drop: "#5c1712", pad: 30 })], ["water", 300, 84, plain("BOREHOLE", "#3aa7d8", "#fff1d6", "#12507b", "#fff1d6")]
  ];
  let done = null;
  SK.marketPaint = () => {
    if (!done) { done = {}; for (const [name, w, h, draw] of [...JOBS].sort((a, b) => b[2] - a[2])) done[name] = SK.kit.paint(w, h, draw); }
    return done;
  };
})();
