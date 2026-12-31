// For the console of the game itself (index.html?debug=1): feet("chiso", 20) runs 20 seconds and tells how far a planted foot
// slides over the ground, in mm for every step, how fast they go, and the longest they stretch a leg (1 is straight).
window.feet = (id, seconds = 20) => {
  const O = window.__soko, c = O.people.cast[id], f = c.flesh, n = c.node, S = f.S, two = ["L", "R"].map(s => ({ f: f.at("foot." + s) * 3, h: f.at("upperleg01." + s) * 3, k: f.at("lowerleg01." + s) * 3, was: null, slid: 0 })), out = { slides: [], top: 0, leg: 0, low: 9 }; O.frozen = true; let px = n.position.x, pz = n.position.z;
  const at = k => { const y = n.rotation.y, q = Math.cos(y), s = Math.sin(y); return [n.position.x + S[k] * q + S[k + 2] * s, S[k + 1], n.position.z - S[k] * s + S[k + 2] * q]; };
  for (let i = 0; i < seconds * 60; i++) { O.update(1 / 60); const v = Math.hypot(n.position.x - px, n.position.z - pz) * 60; px = n.position.x; pz = n.position.z; out.top = Math.max(out.top, v); const p = two.map(t => at(t.f)), low = p[0][1] < p[1][1] ? 0 : 1; out.low = Math.min(out.low, p[low][1]);
    two.forEach((t, j) => { const L = a => [S[a], S[a + 1], S[a + 2]], d = (a, b) => Math.hypot(...a.map((x, r) => x - b[r])); out.leg = Math.max(out.leg, d(L(t.h), L(t.f)) / (d(L(t.h), L(t.k)) + d(L(t.k), L(t.f)))); if (j === low && v > 0.3) { if (t.was) t.slid += Math.hypot(p[j][0] - t.was[0], p[j][2] - t.was[2]); t.was = p[j]; } else { if (t.slid) out.slides.push(t.slid * 1000); t.was = null; t.slid = 0; } }); }
  const s = out.slides.sort((a, b) => a - b); return { steps: s.length, middle: Math.round(s[s.length >> 1]), worst: Math.round(s[s.length - 1]), speed: +out.top.toFixed(2), leg: +out.leg.toFixed(3), foot: +out.low.toFixed(3) };
};
