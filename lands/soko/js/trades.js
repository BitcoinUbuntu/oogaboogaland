// The market's own sounds, worked out in code: what no recording has replaced yet. No people and no animals but birds.
// Each recipe gives one mono loop (or a short cry) that joins up with its own beginning: whatever runs over the end is
// laid over the start, and every filter goes round twice so that it has settled.
(() => {
  "use strict";
  const SK = self.SK = self.SK || {};
  const RATE = 32000, PI2 = Math.PI * 2, { sin, exp, max, min, floor, round, abs } = Math;
  const make = sec => new Float32Array(round(sec * RATE));
  const seeded = a => () => { a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  const between = (r, a, b) => a + r() * (b - a);

  // ---- tools ----
  const lay = (out, x, t, gain = 1) => { const n = out.length; let i = ((round(t * RATE) % n) + n) % n; for (let k = 0; k < x.length; k++) { out[i] += x[k] * gain; if (++i === n) i = 0; } };
  const hiss = (r, sec) => { const x = make(sec); for (let i = 0; i < x.length; i++) x[i] = r() * 2 - 1; return x; };
  // kind: "band", "low" or "high". round: the sound is a loop, so the filter starts as it ended.
  const filter = (x, kind, freq, q = 0.7, loop = true) => {
    const w = PI2 * min(freq, RATE * 0.45) / RATE, c = Math.cos(w), al = sin(w) / (2 * q), a0 = 1 + al, y = new Float32Array(x.length);
    const b0 = (kind === "band" ? al : kind === "low" ? (1 - c) / 2 : (1 + c) / 2) / a0, b1 = (kind === "band" ? 0 : kind === "low" ? 1 - c : -1 - c) / a0, b2 = kind === "band" ? -b0 : b0, a1 = -2 * c / a0, a2 = (1 - al) / a0;
    let x1 = 0, x2 = 0, y1 = 0, y2 = 0;
    for (let pass = loop ? 0 : 1; pass < 2; pass++) for (let i = 0; i < x.length; i++) { const v = x[i], o = b0 * v + b1 * x1 + b2 * x2 - a1 * y1 - a2 * y2; x2 = x1; x1 = v; y2 = y1; y1 = o; y[i] = o; }
    return y;
  };
  const shape = (x, f) => { for (let i = 0; i < x.length; i++) x[i] *= f(i / RATE, i / x.length); return x; };
  // Something struck: tones that die away one by one. tones: [hz, loudness, seconds to die]
  const struck = (tones, sec, bend = 0) => { const x = make(sec); for (const [f, g, d] of tones) { let p = 0; for (let i = 0; i < x.length; i++) { const t = i / RATE; p += PI2 * f * (1 + bend * exp(-t * 28)) / RATE; x[i] += sin(p) * g * exp(-t / d) * min(1, t * 1500); } } return x; };
  const puff = (r, sec, freq, q, die) => shape(filter(hiss(r, sec), "band", freq, q, false), t => exp(-t / die) * min(1, t * 1200));
  // Every loop leaves here equally loud, so that the places below set the balance. top: no peak above this.
  const level = (x, loud = 0.11, top = 0.85) => { let s = 0, p = 0, m = 0; for (const v of x) m += v; m /= x.length; for (let i = 0; i < x.length; i++) { x[i] -= m; s += x[i] * x[i]; p = max(p, abs(x[i])); } const g = min(loud / Math.sqrt(s / x.length || 1), top / (p || 1)); for (let i = 0; i < x.length; i++) x[i] *= g; return x; };

  // ---- the recipes ----
  const LOOPS = {
    // Fat on hot iron over charcoal.
    sizzle: () => { const r = seeded(3), x = make(7), h = filter(hiss(r, 7), "high", 3400), a = filter(filter(hiss(r, 7), "low", 3), "low", 3); level(a, 0.4, 1); lay(x, shape(h, (t, u) => 0.35 + 0.5 * abs(a[floor(u * a.length)])), 0, 0.5); for (let i = 0; i < 330; i++) lay(x, puff(r, 0.02, between(r, 1500, 7000), 2, between(r, 0.001, 0.005)), r() * 7, between(r, 0.3, 2.4)); lay(x, filter(hiss(r, 7), "low", 160), 0, 0.35); return level(x, 0.07); },
    // Beans going round in an iron drum, one turn a second, with a dry bearing.
    roaster: () => { const r = seeded(5), x = make(6); for (let i = 0; i < 2600; i++) { const t = r() * 6; if (r() < 0.25 + 0.75 * (0.5 + 0.5 * sin(PI2 * t))) lay(x, puff(r, 0.012, between(r, 1800, 4600), 3, 0.002), t, between(r, 0.2, 1)); } for (let i = 0; i < 6; i++) lay(x, shape(struck([[690, 0.5, 0.2], [1386, 0.25, 0.2]], 0.24, -0.2), t => sin(Math.PI * min(1, t / 0.24))), i + 0.4 + between(r, -0.03, 0.03), 0.22); lay(x, filter(hiss(r, 6), "band", 140, 1.5), 0, 0.5); return level(x, 0.08); },
    // An old diesel turning over: 25 firings a second, no two alike.
    // A railway diesel standing: heavier and slower than a minibus, with its blower whistling over it.
    diesel: () => { const r = seeded(83), x = make(8); for (let i = 0; i < 104; i++) { const t = i / 13 + between(r, -0.0015, 0.0015), g = between(r, 0.75, 1) * [1, 0.7, 0.86, 0.62][i % 4]; lay(x, struck([[41, 1, 0.07], [83, 0.8, 0.045], [131, 0.4, 0.03], [246, 0.16, 0.012]], 0.3), t, g); lay(x, puff(r, 0.05, 760, 1.1, 0.012), t + 0.006, g * 0.5); } lay(x, filter(hiss(r, 8), "band", 260, 0.7), 0, 0.25); lay(x, filter(hiss(r, 8), "band", 1850, 9), 0, 0.10); return level(x, 0.10); },
    idle: () => { const r = seeded(17), x = make(8), fire = []; for (let i = 0; i < 200; i++) fire.push(between(r, 0.7, 1) * (i % 4 === 2 ? 0.62 : 1)); fire.forEach((g, i) => { const t = i / 25 + between(r, -0.0012, 0.0012); lay(x, struck([[62, 1, 0.03], [118, 0.6, 0.018], [205, 0.25, 0.01]], 0.13), t, g); lay(x, puff(r, 0.03, 1250, 1.2, 0.006), t + 0.004, g * 0.55); }); lay(x, filter(hiss(r, 8), "band", 420, 0.6), 0, 0.12); return level(x, 0.10); },
    // Two people at one mortar: a deep blow, the slap of the hand that turns the dough.
    pestle: () => { const r = seeded(41), x = make(9.6); for (let i = 0; i < 12; i++) { const t = i * 0.8 + between(r, -0.015, 0.015), g = between(r, 0.75, 1); lay(x, struck([[74, 1, 0.09], [148, 0.35, 0.04], [390, 0.18, 0.018]], 0.4, 0.5), t, g); lay(x, puff(r, 0.05, 700, 0.8, 0.01), t, g * 0.7); if (i % 6 !== 5) lay(x, puff(r, 0.06, 1500, 0.9, 0.009), t + 0.41, 0.55); } return level(x, 0.08); },
    // Bao: a handful of seeds let fall one by one round the hollows, then somebody thinks.
    seeds: () => { const r = seeded(47), x = make(15); for (const [a, n] of [[0.4, 6], [2.9, 4], [6.2, 9], [9.8, 5], [12.4, 7]]) for (let i = 0; i < n; i++) { const t = a + i * between(r, 0.17, 0.21), f = between(r, 820, 1250); lay(x, struck([[f, 1, 0.014], [f * 2.7, 0.5, 0.006], [260, 0.5, 0.012]], 0.07), t, between(r, 0.6, 1)); if (r() < 0.4) lay(x, struck([[f * 1.2, 1, 0.008]], 0.04), t + 0.045, 0.3); } return level(x, 0.035); },
    popcorn: () => { const r = seeded(67), x = make(10); for (let i = 0; i < 95; i++) { const t = 10 * r() ** 0.8; lay(x, struck([[between(r, 420, 900), 1, 0.012]], 0.06, 0.6), t, between(r, 0.3, 1)); lay(x, puff(r, 0.02, 2600, 1, 0.003), t, 1); } return level(x, 0.045); },
    // A small radio with a guitar band on it, drifting off its station and back.
    radio: () => {
      const r = seeded(71), x = make(18.461538), beat = 60 / 104, root = [57, 62, 64, 57], hz = n => 440 * 2 ** ((n - 69) / 12), pluck = (f, g, d) => { const n = make(d), size = round(RATE / f), line = new Float32Array(size); for (let i = 0; i < size; i++) line[i] = r() * 2 - 1; for (let i = 0, k = 0; i < n.length; i++) { const j = (k + 1) % size; n[i] = line[k] * g; line[k] = (line[k] + line[j]) * 0.4985; k = j; } return n; };
      for (let bar = 0; bar < 8; bar++) { const b = root[bar % 4]; [7, 12, 16, 12, 19, 16, 12, 14].forEach((d, i) => { if (r() < 0.9) lay(x, pluck(hz(b + d), 0.5, 0.5), (bar * 4 + i * 0.5) * beat + between(r, 0, 0.012)); }); [0, 0, 7, 0].forEach((d, i) => lay(x, pluck(hz(b - 12 + d), 0.8, 0.5), (bar * 4 + i + (i === 1 ? 0.5 : 0)) * beat)); for (let i = 0; i < 8; i++) lay(x, puff(r, 0.05, 6000, 0.8, 0.012), (bar * 4 + i * 0.5) * beat, i % 2 ? 0.5 : 0.25); }
      level(x, 0.2, 2); const noise = hiss(r, x.length / RATE + 0.01), L = x.length / RATE;
      for (let i = 0; i < x.length; i++) { const t = i / RATE, off = exp(-(((t - L * 0.62) / 0.9) ** 2)); x[i] = Math.tanh(x[i] * 2.2) * (1 - 0.85 * off) + noise[i] * (0.02 + 0.3 * off); }
      return level(filter(filter(filter(x, "high", 380), "high", 380), "low", 3100), 0.07);
    },
    // Weaver birds in the tree, and one dove.
    birds: () => { const r = seeded(73), x = make(19), chirp = (t, f, to, d, g) => { const c = make(d); let p = 0; for (let i = 0; i < c.length; i++) { const u = i / c.length; p += PI2 * (f + (to - f) * u + 260 * sin(PI2 * 46 * i / RATE)) / RATE; c[i] = sin(p) * sin(Math.PI * u) ** 0.8; } lay(x, c, t, g); }; for (let n = 0; n < 34; n++) { const a = r() * 19, f = between(r, 3100, 5200), g = between(r, 0.12, 0.7) ** 1.5, k = 2 + floor(r() * 8); for (let i = 0; i < k; i++) chirp(a + i * between(r, 0.055, 0.1), f * between(r, 0.9, 1.1), f * between(r, 0.7, 1.35), between(r, 0.03, 0.075), g); } for (const a of [2.2, 5.0, 11.4]) for (const [u, d] of [[0, 0.16], [0.24, 0.42], [0.76, 0.2]]) chirp(a + u, 505, 470, d, 0.28); return level(x, 0.03); },
  };
  // Heard now and then: a few of each, so that the same one doesn't come twice running.
  const CRIES = {};
  SK.trades = { RATE, LOOPS, CRIES };
  // Started as a worker (SK.soundscape.warm), it works everything out away from the page and sends each sound over, then null.
  if (typeof document === "undefined") {
    const send = (key, x) => postMessage([key, x], [x.buffer]);
    for (const name in LOOPS) send(name, LOOPS[name]()); for (const name in CRIES) CRIES[name].forEach((f, i) => send(name + i, f()));
    postMessage(null);
  }
})();
