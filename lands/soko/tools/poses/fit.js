// fit(key, side, shapefn, lie0, start, wants, o): search for a grip that touches and never goes in
window.fitGrip = async (id, key, side, shape, lie0, start, wants, o = {}) => {
  const H = SK.clay.HANDS, mix = (a, b, t) => [a.map((v, i) => v * Math.cos(t) + b[i] * Math.sin(t)), b.map((v, i) => v * Math.cos(t) - a[i] * Math.sin(t))];
  const lieOf = v => { const ax = [0, 4, 8].map(k => lie0.slice(k, k + 3)), q = lie0.slice(12, 15).map((x, i) => x + ax[0][i] * v[16] + ax[1][i] * v[17] + ax[2][i] * v[18]); [ax[1], ax[2]] = mix(ax[1], ax[2], v[14]); [ax[2], ax[0]] = mix(ax[2], ax[0], v[15]); if (v[19]) [ax[0], ax[1]] = mix(ax[0], ax[1], v[19]); return [...ax[0], 0, ...ax[1], 0, ...ax[2], 0, ...q, 1]; };
  const set = v => { for (let f = 0; f < 4; f++) for (let j = 0; j < 3; j++) H[key].f[f][j] = v[f * 3 + j]; H[key].s = v[12]; H[key].thumb = v[13]; };
  const off = o.offCost ?? 300, tilt = o.tiltCost ?? 20;
  const cost = v => { set(v); const p = poses.stand(id, 'work', 'neutral'), n = grip.near(p, side, shape, lieOf(v)); let c = 0;
    for (const k in n) { const d = n[k] - .1; if (d < 0) c += d * d * 4; }
    for (const g of wants) { const d = Math.min(...g.map(k => n[k + '.' + side] ?? 99)) - .7; if (d > 0) c += Math.min(d * d, d * 8); }
    for (let f = 0; f < 4; f++) { const a = v[f * 3], b = v[f * 3 + 1], e = v[f * 3 + 2]; c += 60 * (e - b * .6) ** 2 + (a < -.1 ? 80 * (a + .1) ** 2 : 0) + (b < .05 ? 200 * (b - .05) ** 2 : 0) + (a > 1.5 ? 90 * (a - 1.5) ** 2 : 0); if (f) c += 90 * ((a - v[f * 3 - 3]) - .05) ** 2 + 60 * ((b - v[f * 3 - 2]) - .03) ** 2; }
    return [c + 200 * v[12] ** 2 + 6 * (v[13] < -.3 ? (v[13] + .3) ** 2 * 20 : 0) + tilt * (v[14] ** 2 + v[15] ** 2 + v[19] ** 2) + off * (v[16] ** 2 + v[18] ** 2) * 10, n]; };
  let all = null; const sc = start.map((_, i) => i < 12 ? .12 : i === 12 ? .03 : i === 13 ? .15 : i < 16 || i === 19 ? .10 : .006);
  for (let run = 0; run < (o.runs || 3); run++) {
    let best = start.map((x, i) => x + (run ? (Math.random() - .5) * sc[i] * 2 : 0)), [bc, bn] = cost(best), s = 1;
    for (let it = 0; it < (o.steps || 5000); it++) { const T = [...best], k = 1 + Math.floor(Math.random() * 4); for (let q = 0; q < k; q++) T[Math.floor(Math.random() * 20)] += 0; for (let q = 0; q < k; q++) { const i = Math.floor(Math.random() * 20); T[i] += (Math.random() + Math.random() + Math.random() - 1.5) * sc[i] * s * 1.3; } const [c, n] = cost(T); if (c < bc) { bc = c; best = T; bn = n; } if (it % 60 === 59) { s = Math.max(.04, s * .955); await new Promise(r => setTimeout(r, 0)); } }
    if (!all || bc < all.bc) all = { bc, v: best, n: bn };
  }
  set(all.v); return { bc: +all.bc.toFixed(2), v: all.v.map(x => +x.toFixed(4)), n: all.n, lie: lieOf(all.v).map(x => +x.toFixed(4)) };
};
