// PoWBoT's voice: no words, but the tune of what he says. A line is cut into syllables, which rise for a question, leap for joy and sink for bad news;
// the same line always has the same tune, but never comes out quite the same way twice (`vary`). A whistle, made in code when he opens his mouth.
//   const v = SK.robotVoice.create(ctx, out); v.say(SK.robotVoice.vary(SK.robotVoice.plan("Good day.", quick)))      quick: an answer the other one replies to at once
(() => {
  "use strict";
  const SK = window.SK = window.SK || {}, { sin, sqrt, min, max, abs, floor, round, PI } = Math, RATE = 24000, LONG = 2.5, QUICK = 0.95, GAP = 0.03, LOUD = 0.0884;
  const SAD = /\b(sorry|wrong|lost|broken|afraid|alone|cannot|can’t|can't|never|nothing|died|sad)\b/i;

  // ---- what he says, as notes: [from, to, seconds], in half steps from his own note; or a rest, [seconds] ----
  const plan = (text, quick = false) => {
    const all = [], parts = text.match(/[^.!?…,;:]+[.!?…,;:]*/g) || [text];
    for (const part of parts) {
      const syllables = part.toLowerCase().normalize("NFD").match(/[aeiouy]+[^aeiouy\s]*|\d/g); if (!syllables) continue;
      const end = part.trim().slice(-1), joy = end === "!", ask = end === "?", low = !joy && !ask && SAD.test(part), n = syllables.length, up = joy ? 5 : low ? 1 : 3;
      syllables.forEach((s, i) => {
        const u = n > 1 ? i / (n - 1) : 1, last = i === n - 1, c = s.charCodeAt(0) * 7 + s.length * 3 + i * 5, lift = [0, 3, -2, 2, 5, -1, 1][c % 7] * (low ? 0.5 : 1);
        const a = up * (1 - u) + lift + (joy ? u * 5 : ask ? u * 2 : -u * 2), b = !last ? a + [1.5, -1.5, 2, -1][c % 4] : ask ? a + 8 : joy ? a + 6 : low ? a - 6 : ",;:".includes(end) ? a + 2 : a - 3.5;
        all.push([a, b, (last ? 0.2 : 0.085 + 0.012 * min(3, s.length)) * (low ? 1.3 : joy ? 0.88 : 1)]);
      });
      all.push([",;:".includes(end) ? 0.09 : 0.2]);
    }
    if (!all.length) return all; all.pop();
    // A long line is said by its beginning and its last few notes: the end carries the question or the joy.
    const long = quick ? QUICK : LONG, took = s => s.length === 1 ? s[0] : s[2] + 0.03, tail = []; let left = long, i = all.length - 1, k = 0; const head = [];
    if (all.reduce((t, s) => t + took(s), 0) <= long) return all;
    while (i >= 0 && tail.length < (quick ? 3 : 4)) { if (all[i].length === 1) break; tail.unshift(all[i]); left -= took(all[i--]); }
    while (k <= i && took(all[k]) <= left) { left -= took(all[k]); head.push(all[k++]); }
    if (head.length && head.at(-1).length === 1) head.pop();
    return [...head, ...tail];
  };
  // Said again, it is a little higher or lower, quicker or slower, each note a hair off, and one before the last bends its own way. The last keeps
  // its direction: that is the question, the joy or the bad news.
  const vary = (notes, r = Math.random) => {
    const off = v => (r() * 2 - 1) * v, high = off(1.2), pace = 1 + off(0.07), sung = notes.filter(s => s.length > 1), odd = sung.length > 2 ? sung[floor(r() * (sung.length - 1))] : null, bend = (r() < 0.5 ? -1 : 1) * (2 + r() * 1.5);
    return notes.map(s => { if (s.length === 1) return [s[0] * pace * (1 + off(0.15))]; const by = high + off(0.45); return [s[0] + by, s[1] + by + (s === odd ? bend : off(0.35)), s[2] * pace * (1 + off(0.08))]; });
  };
  const lasts = notes => notes.reduce((t, s) => t + (s.length === 1 ? s[0] : s[2] + GAP), 0);

  // ---- how he says it: a small bird with a circuit in it ----
  const edge = (i, n, up, down) => { const a = i / (up * RATE), b = (n - i) / (down * RATE); return a < 1 ? a : b < 1 ? b * sqrt(b) : 1; };
  const glide = (a, b, u) => a + (b - a) * u * u * (3 - 2 * u), hz = half => 820 * 2 ** (half / 12);
  const whistle = (out, at, [a, b, s]) => {
    const n = floor(s * RATE); let p = 0;
    for (let i = 0; i < n; i++) { const u = i / n; p += 2 * PI * hz(glide(a, b, u) + 0.25 * sin(44 * u * s)) / RATE; out[at + i] += (sin(p + 0.9 * sin(2 * p) * (1 - 0.9 * u)) + 0.18 * sin(3 * p)) * edge(i, n, 0.008, 0.05); }
  };
  const render = notes => {
    const n = floor((lasts(notes) + 0.12) * RATE), dry = new Float32Array(n), out = new Float32Array(n); let at = 0;
    for (const s of notes) { if (s.length > 1) whistle(dry, round(at * RATE), s); at += s.length === 1 ? s[0] : s[2] + GAP; }
    // The inside of his head: three short echoes. Then to one loudness, counted where he sounds.
    const e = [[0.023, 0.16], [0.041, 0.11], [0.067, 0.07]].map(([d, g]) => [round(d * RATE), g]); let top = 0, sum = 0, k = 0;
    for (let i = 0; i < n; i++) { let v = dry[i]; for (const [d, g] of e) if (i >= d) v += dry[i - d] * g; out[i] = v; top = max(top, abs(v)); }
    for (const v of out) if (abs(v) > 0.05 * top) { sum += v * v; k++; }
    const gain = top ? min(LOUD / sqrt(sum / k), 0.9 / top) : 0; for (let i = 0; i < n; i++) out[i] *= gain;
    return out;
  };

  const create = (ctx, to) => {
    let now = null; const hush = (over = 0.06) => { if (!now) return; now.g.gain.setTargetAtTime(0, ctx.currentTime, over / 3); now.s.stop(ctx.currentTime + over * 2); now = null; };
    return {
      say(notes) {
        hush(); if (!notes.length) return;
        const x = render(notes), b = ctx.createBuffer(1, x.length, RATE), s = ctx.createBufferSource(), g = ctx.createGain(), mine = now = { s, g };
        b.copyToChannel(x, 0); s.buffer = b; s.connect(g); g.connect(to); s.onended = () => { g.disconnect(); if (now === mine) now = null; }; s.start();
      }, hush
    };
  };
  SK.robotVoice = { RATE, plan, vary, lasts, render, create };
})();
