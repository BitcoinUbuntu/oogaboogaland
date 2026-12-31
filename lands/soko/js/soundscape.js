// What is heard where. Every source stands at its own place in the market; the listener is PoWBoT, facing the way we look.
// Near things are clear and to one side; far things are quieter, duller and wetter, and only the loudest dozen or so play at all.
//   const s = SK.soundscape.create(ctx, out); s.update(dt, x, z, yaw, { night, dawn, prayer, hush, height })      yaw: 0 looks south (+z), as in the game
(() => {
  "use strict";
  const SK = window.SK = window.SK || {}, { hypot, min, max, sin, cos, random } = Math, CHANNELS = 16, TALK = 1.9, TRADE = 2.0; // the market is loud with people; a trade is still heard over them when you stand at it
  const ramp = (a, b, v) => { const t = min(1, max(0, (v - a) / (b - a))); return t * t * (3 - 2 * t); };
  // [sound, x, z, loudness, clear within (m), gone by (m), when]    when: "day", "night", "pumping" (only while somebody works the pump), or nothing for always
  const PLACES = [
    // Recorded in real markets (recordings.js, RECORDINGS.md): talk where people stand, each part of the market with its own.
    ["owino-walk", 0, 27, 1.1, 8, 40], ["owino-deep", 0, 8, 0.9, 6, 30], ["kermel", -21, 6, 1.0, 5, 28], ["butare", 21, 6, 1.0, 5, 28], ["butare-far", -21, -9.5, 0.9, 5, 26], ["kermel-calm", 20, -9.5, 0.9, 5, 26],
    ["kermel-calm", -31, 4, 0.7, 4, 22], ["colobane", 0, -30, 0.8, 5, 26, "day"], ["owino-deep", -38, 28, 0.6, 5, 24], ["colobane", 40, 10, 0.8, 5, 24], ["butare", 8, -39, 0.6, 5, 24], ["kermel", -28, -39, 0.6, 5, 24],
    ["hawkers", -19.4, 3.9, 0.55, 3, 26, "day"], ["hawkers", -26.5, 37.4, 0.7, 3.5, 30, "day"], ["yard", -20, 41, 0.9, 4, 26, "day"], ["board-game", 3, 5, 1.0, 3, 17], ["kitchen", -29.5, -4, 0.9, 3, 16],
    ["tailors", -20.6, -24, 1.5, 3, 20], ["street-tailor", 41, -3.2, 0.9, 2.5, 17], ["street-tailor", -24.4, -41.4, 0.7, 2.5, 16], ["workshop", 44.4, 8.1, 0.6, 3, 24, "day"], ["carpenter", 43.4, 35.8, 0.9, 3, 24, "day"], ["rank", 27, 34, 1.1, 5, 30],
    ["fair", 9, -33, 1.1, 7, 40, "night"], ["fair-edge", -4, 20, 0.7, 7, 34, "night"],
    // The second market, between the shops and the railway.
    ["owino-deep", -15.5, -52.3, 0.9, 5, 26], ["kermel-calm", 10, -52, 0.8, 5, 24], ["sizzle", -0.6, -49.3, 0.7, 2.5, 14], ["platform", 2.5, -56.5, 0.5, 5, 28], ["hawkers", -13.6, -50.6, 0.45, 3, 22, "day"],
    // The traders.
    ["hammer", -15, 35.4, 0.75, 3, 26, "day"], ["knife", -18.6, 18.6, 0.7, 2, 14], ["sizzle", 21.8, 18.6, 1.1, 2.5, 20], ["radio", 16.6, 19.4, 0.75, 3, 24],
    ["pestle", -31.6, -3.6, 0.7, 3, 26, "day"], ["sizzle", -28, -4.2, 0.8, 2.5, 16], ["clippers", 30.6, -2.2, 0.8, 2, 14],
    ["radio", 21.4, -24, 0.9, 3, 20], ["roaster", -37.9, -16.8, 0.55, 3, 22], ["seeds", 3, 5, 0.9, 1.8, 11],
    // Stalls and shops that make a noise.
    ["sizzle", 6.35, 22.7, 0.8, 2, 14], ["hammer", 13.6, -7.3, 0.6, 3, 22, "day"], ["pots", 21.2, 9.2, 0.9, 2.5, 18], ["pots", -12.8, 2.6, 0.6, 2.5, 14], ["knife", 23.4, -10.1, 0.8, 2, 14],
    ["sizzle", 40.2, 7.2, 0.9, 2.5, 16], ["popcorn", 29, 42.2, 0.9, 2, 14], ["drums", -40, 42.4, 0.65, 4, 34, "day"], ["water", -44.1, -31.3, 0.7, 2, 14], ["pump", 37, -21, 0.65, 3, 22, "pumping"], ["radio", 44.6, -13.9, 0.7, 3, 18], ["broom", -9, 36.5, 0.8, 2.5, 13, "day"], ["broom", 11, -31, 0.7, 2.5, 13, "day"],
    // The rank, the animals, the birds in the tree, and single crickets here and there in the dark.
    ["idle", 30.2, 35.6, 0.45, 3, 26], ["idle", 22.5, 38.6, 0.25, 3, 20, "day"], ["poultry", -41.5, 26.4, 0.55, 3, 22, "day"],
    ["birds", 0, -1, 0.9, 8, 44, "day"], ["cricket", -30, 32, 0.7, 2.5, 20, "night"], ["cricket", 32, -30, 0.7, 2.5, 20, "night"], ["cricket", 3, -7, 0.7, 2.5, 20, "night"], ["cricket", -12, 14, 0.7, 2.5, 20, "night"], ["cricket", 14, 30, 0.7, 2.5, 20, "night"], ["cricket", -33, -12, 0.7, 2.5, 20, "night"], ["cricket", -14, -34, 0.7, 2.5, 20, "night"], ["cricket", 37, 18, 0.7, 2.5, 20, "night"]
  ];
  // [cry, places it may come from, seconds between, loudness, clear within, gone by, when: also "dawn" or "prayer"]
  const CRIES = [
    ["hoot", [[30.2, 35.6], [22.5, 38.6], [30.6, 27.6]], [16, 45], 0.6, 5, 46, "day"],
    ["bell", [[-16, -13.5], [26, -12.4], [-15.6, 17], [15.6, 17], [-34.6, 14], [36, 14]], [20, 50], 0.6, 4, 30],
    // The call to prayer, from the mosque, at the five times of day it is heard. It is the whole call, soon after the hour turns, then a long rest.
    ["call", [[-12.3, 47]], [600, 900], 1.2, 9, 80, "prayer"],
    // Real hens, goats and a real rooster (effects.js).
    ["goat", [[-39.2, 19], [18.6, 21.9], [-37.5, 20.2]], [5, 15], 0.9, 4, 30, "day"],
    ["hen", [[-40.6, 25.8], [9.3, 34.3]], [5, 14], 0.9, 2.5, 20, "day"], ["cluck", [[-40.2, 25.3], [-40.9, 26.4], [9.0, 34.6], [9.7, 34.1]], [1.5, 5], 0.9, 2, 13, "day"], ["crow", [[-40.6, 25.8], [9, 34.6]], [12, 32], 1.0, 6, 60, "dawn"],
    // Short real sounds (effects.js): whichever of these places is near enough is where it happens.
    ["chop", [[16.8, 24.2], [12, 16.3], [-13.8, -6.6]], [3, 9], 1.1, 2.5, 18, "day"], ["slice", [[-18.6, 18.6], [23.4, -10.1], [20.45, -6.7], [10.6, -49.9]], [4, 11], 0.8, 2, 10, "day"],
    ["pan", [[-28, -2.5], [21.2, 9.2], [6.35, 22.7], [40.2, 7.2], [-0.6, -49.3], [-30.4, 24.6]], [5, 14], 0.8, 2.5, 18],
    ["coins", [[-6.35, 26], [-6.35, 18.4], [9.7, 24], [11.9, 32.1], [-19.4, 3.8], [21.3, 7.7], [-20.45, -6.7], [19.4, -12.3], [16.8, 24.2], [-24.2, 6.4], [13.6, 39.8], [-22.8, 38.4], [27, 34], [-22.2, -48.1], [20.2, -56]], [6, 15], 0.8, 1.8, 9, "day"],
    ["cloth", [[-19.4, 5.5], [-26.5, 37.4], [-7.4, -21.4], [24.2, 6.4], [-20, -21], [-13.6, -48.9], [19.6, -47.5]], [5, 13], 0.9, 1.8, 9, "day"],
    ["put-down", [[14.9, -4.3], [-21.4, 26.7], [21.2, 43.9], [-23.1, -31.3], [-33.4, -9.6], [38.3, 23.9], [-9.6, 23], [-2, -54.8]], [7, 18], 0.9, 2.5, 16, "day"],
    ["door", [[11.9, 32.1], [-16.95, 23.5], [36.4, -43.4], [-28.18, 46.4], [-31.38, -43.4], [46.2, -13.93], [-46.2, 21.23], [25.15, 46.4]], [11, 28], 0.8, 3, 20]
  ];

  // Heard everywhere inside the walls, in both ears and from no one side: [recording, loudness, when]
  const ROUND = [["all-round", 0.45, "day"], ["all-round-night", 0.45, "night"]], JOIN = 0.15;

  // The sounds made in code take about a second and a half of work. warm() has it done beside the page, or, where a page may not
  // start a worker, in its idle moments. Until a sound is ready it is simply not heard.
  const made = new Map(); let warming = false;
  const warm = script => {
    if (warming || made.size) return;
    warming = true;
    const jobs = []; for (const name in SK.trades.LOOPS) jobs.push([name, SK.trades.LOOPS[name]]); for (const name in SK.trades.CRIES) SK.trades.CRIES[name].forEach((f, i) => jobs.push([name + i, f]));
    const rest = self.requestIdleCallback || (f => setTimeout(f, 60)), slow = () => { const j = jobs.find(j => !made.has(j[0])); if (j) { made.set(j[0], j[1]()); rest(slow); } else warming = false; };
    try { const w = new Worker(script); w.onmessage = e => { if (e.data) made.set(...e.data); else { warming = false; w.terminate(); } }; w.onerror = e => { e.preventDefault(); w.terminate(); rest(slow); }; } catch { rest(slow); }
  };

  const create = (ctx, out, { channels = CHANNELS, from = "recordings/", hrtf = true, echo = 0.8, chance = random } = {}) => {
    const gain = (v, to) => { const g = ctx.createGain(); g.gain.value = v; g.connect(to); return g; };
    const bus = gain(1, out), buffers = new Map(), level = { people: 1, trades: 1 };
    // The echo of a yard with walls round it: a few early returns, then almost nothing.
    const space = ctx.createConvolver(), tail = ctx.createBuffer(2, ctx.sampleRate * 0.5, ctx.sampleRate);
    // Both ears share one tail, a hundredth of a second apart and without its lowest part: two separate ones made the left ear louder.
    const late = Math.floor(ctx.sampleRate * 0.011), grain = new Float32Array(tail.length + late); { let low = 0, slow = 0; for (let i = 0; i < grain.length; i++) { low += (chance() * 2 - 1 - low) * 0.35; slow += (low - slow) * 0.05; grain[i] = low - slow; } }
    for (let c = 0; c < 2; c++) { const d = tail.getChannelData(c); for (let i = 0; i < d.length; i++) d[i] = grain[i + c * late] * Math.exp(-i / ctx.sampleRate * 11) * 0.10; for (const t of [0.031, 0.052, 0.087, 0.133]) d[Math.floor((t + c * 0.004) * ctx.sampleRate)] += 0.32 * Math.exp(-t * 8); }
    space.normalize = false; space.buffer = tail; space.connect(gain(echo, bus));
    const buffer = (key, work) => { let b = buffers.get(key); if (!b) { const x = made.get(key) || (warming ? null : work()); if (!x) return null; b = ctx.createBuffer(1, x.length, SK.trades.RATE); b.getChannelData(0).set(x); buffers.set(key, b); } return b; };
    const E = SK.effects, REC = SK.recordings, WORK = SK.trades.LOOPS, CALLS = SK.trades.CRIES;
    // null while a recording is still on its way.
    const loop = name => REC[name] ? buffers.get(name) || ask(name) : buffer(name, WORK[name]), cry = (name, i) => E[name] ? buffers.get("effects") || ask("effects") : REC[name] ? buffers.get(name) || ask(name) : buffer(name + i, CALLS[name][i]), many = name => E[name] ? E[name].length : REC[name] ? 1 : CALLS[name].length;
    // A coded file has silence in front, so a recorded loop goes round inside its own repeated edges (cut_loops.py).
    const run = (name, b, share, rate, to) => { const n = ctx.createBufferSource(), r = REC[name], long = r ? r.long : b.duration, at = r ? JOIN : 0; n.buffer = b; n.loop = true; if (r) { n.loopStart = JOIN; n.loopEnd = JOIN + long; } n.playbackRate.value = rate; n.connect(to); n.start(ctx.currentTime, at + (share * long + ctx.currentTime * rate) % long); return n; };
    // 32,000 numbers a second is enough for a market and saves a quarter of the memory.
    const fetched = async name => { const file = await (await fetch(from + name + (name === "effects" ? ".flac" : ".m4a"))).arrayBuffer(); buffers.set(name, await new OfflineAudioContext(1, 1, SK.trades.RATE).decodeAudioData(file)); };
    // A recording is fetched the first time it comes within earshot. One that can't be had stays silent, and isn't asked for again.
    const asked = new Set(), ask = name => { if (!asked.has(name)) { asked.add(name); fetched(name).catch(() => {}); } return null; };
    const beds = ROUND.map(([name, loud, when]) => ({ name, loud, when, g: gain(0, bus), node: null }));
    const line = () => { const dull = ctx.createBiquadFilter(), g = gain(0, dull), side = ctx.createPanner(), dry = gain(1, side), wet = gain(0, space); dull.type = "lowpass"; dull.Q.value = 0.4; dull.connect(dry); dull.connect(wet); side.panningModel = hrtf ? "HRTF" : "equalpower"; side.rolloffFactor = 0; side.connect(bus); return { dull, g, side, wet, dry, src: null, node: null, free: 0 }; };
    const pool = Array.from({ length: channels }, line), shouts = Array.from({ length: 4 }, line), brief = Array.from({ length: 12 }, line), movers = [], ear = { x: 0, z: 0, yaw: 0, height: 0 };
    ask("effects");
    const sources = PLACES.map(([name, x, z, loud, near, far, when], i) => ({ name, x, z, loud, near, far, when, i, people: !!REC[name] && !REC[name].work, heard: 0, line: null, start: (i * 0.377) % 1, rate: 0.965 + (i * 0.618 % 1) * 0.07 }));
    const cries = CRIES.map(([name, spots, gap, loud, near, far, when]) => ({ name, spots, gap, loud, near, far, when, next: when === "prayer" ? 4 : gap[0] * chance(), last: -1 }));
    const is = (when, o) => when === "day" ? 1 - o.night : when === "night" ? o.night : when === "dawn" ? o.dawn : when === "prayer" ? o.prayer : when === "pumping" ? +!!o.pumping : 1;
    // Full within `near`, halving with each doubling of the distance, and faded out well before `far`.
    const carry = (d, near, far) => d >= far ? 0 : (d <= near ? 1 : (near / d) ** 0.95) * (1 - ramp(far * 0.55, far, d));
    const place = (l, dx, dz, d, near, yaw, far, now, quick) => {
      const f = sin(yaw), g = cos(yaw), ahead = dx * f + dz * g, right = dz * f - dx * g, k = 1 / max(d, 0.001), close = max(0, 1 - d / near), T = quick ? 0.001 : 0.06;
      // Beside us a sound is all round rather than in one ear.
      l.side.positionX.setTargetAtTime(right * k * (1 - close * 0.7), now, T); l.side.positionY.setTargetAtTime(0.15 + close * 0.5, now, T); l.side.positionZ.setTargetAtTime(-ahead * k * (1 - close * 0.4) - close * 0.2, now, T);
      l.dull.frequency.setTargetAtTime(700 + 15000 * Math.exp(-max(0, d - near) / (far * 0.32)), now, T); l.wet.gain.setTargetAtTime(0.10 + 0.55 * min(1, d / far), now, T);
    };
    const drop = (s, now) => { const l = s.line, n = l.node; l.g.gain.cancelScheduledValues(now); l.g.gain.setTargetAtTime(0, now, 0.12); n.stop(now + 0.7); l.src = null; l.free = now + 0.75; s.line = null; };
    const state = { night: 0, dawn: 0, prayer: 0, hush: 0, height: 0, pumping: 0 }, LOUD = new Set(["radio", "drums"]); let calling = 0;   // while the call lasts, radios and drums are turned down
    return {
      sources, cries, level, bus, short: () => buffers.get("effects") || ask("effects"),
      // Works out one sound that isn't ready yet; false when all are. Call it while loading: the slowest takes about a tenth of a second.
      prepare() { for (const s of sources) if (!REC[s.name] && !buffers.has(s.name)) { loop(s.name); return true; } for (const name of Object.keys(CALLS)) for (let i = 0; i < CALLS[name].length; i++) if (!buffers.has(name + i)) { cry(name, i); return true; } return false; },
      // Fetches every recording at once, for a sound file made offline. Gives back how many could not be had.
      async load() { const got = await Promise.allSettled(["effects", ...Object.keys(REC)].map(fetched)); return got.filter(g => g.status === "rejected").length; },
      // A sound that travels: whoever asks for it sets x, z, loud and rate as it goes. With `once` it is a single call, begun by setting `go`.
      follow(name, near, far, once = false) { const m = { name, near, far, once, x: 0, z: 0, loud: 0, rate: 1, go: false, l: null, n: null }; movers.push(m); return m; },
      // One short sound, now, at its place in the market.
      once(name, loud, x, z, near = 2, far = 14, rate = 0.94 + chance() * 0.12, wait = 0) {
        const b = cry(name, 0), now = ctx.currentTime + wait, d = hypot(x - ear.x, z - ear.z, ear.height), v = loud * carry(d, near, far), l = brief.find(l => ctx.currentTime >= l.free);
        if (!b || !l || v < 0.004) return false;
        const [at, long] = E[name][Math.floor(chance() * E[name].length)], n = ctx.createBufferSource(); n.buffer = b; n.playbackRate.value = rate; n.connect(l.g);
        place(l, x - ear.x, z - ear.z, d, near, ear.yaw, far, now, true);
        l.g.gain.cancelScheduledValues(0); l.g.gain.setValueAtTime(v, now); n.start(now, at, long); l.free = now + long / rate + 0.05; return true;
      },
      update(dt, x, z, yaw, now_ = state) {
        const now = ctx.currentTime, o = Object.assign(state, now_), order = []; ear.x = x; ear.z = z; ear.yaw = yaw; ear.height = o.height;
        for (const s of sources) { s.d = hypot(s.x - x, s.z - z, o.height); s.heard = s.loud * carry(s.d, s.near, s.far) * is(s.when, o) * (s.people ? TALK * level.people * (1 - 0.35 * o.night) * (1 - 0.5 * o.hush) : TRADE * level.trades * (1 - 0.3 * o.hush)) * (now < calling && LOUD.has(s.name) ? 0.2 : 1); if (s.heard > 0.004) order.push(s); }
        // One that is playing keeps its place against one only a little louder, or they would take turns.
        order.sort((a, b) => b.heard * (b.line ? 1.25 : 1) - a.heard * (a.line ? 1.25 : 1));
        const keep = new Set(order.slice(0, channels));
        for (const s of sources) if (s.line && !keep.has(s)) drop(s, now);
        for (const s of keep) {
          let fresh = false;
          if (!s.line) {
            const l = pool.find(l => !l.src && now >= l.free); if (!l) continue;
            const b = loop(s.name); if (!b) continue; const n = run(s.name, b, s.start, s.rate, l.g);
            l.g.gain.cancelScheduledValues(now); l.g.gain.setValueAtTime(0, now); l.src = s; l.node = n; s.line = l; fresh = true;
          }
          place(s.line, s.x - x, s.z - z, s.d, s.near, yaw, s.far, now, fresh); s.line.g.gain.setTargetAtTime(s.heard, now, fresh ? 0.3 : 0.1);
        }
        for (const c of cries) {
          const how = is(c.when === "prayer" ? "" : c.when, o) * level.trades * (1 - 0.3 * o.hush);
          // One that is still sounding stays at its place while we walk on.
          if (c.line) { if (now >= c.line.free) c.line = null; else { const d = hypot(c.x - x, c.z - z, o.height); place(c.line, c.x - x, c.z - z, d, c.near, yaw, c.far, now); c.line.g.gain.setTargetAtTime(c.loud * carry(d, c.near, c.far) * how, now, 0.1); } }
          if (c.when === "prayer") { if (!o.prayer) { c.next = 4; continue; } if (o.hush && c.next <= dt) continue; } // it waits for a talk to end
          if ((c.next -= dt) > 0) continue;
          c.next = c.gap[0] + chance() * (c.gap[1] - c.gap[0]);
          const real = E[c.name], spots = real ? c.spots.filter(p => hypot(p[0] - x, p[1] - z) < c.far * 0.9) : c.spots; if (!spots.length) { c.next = 1; continue; }
          const [sx, sz] = spots[Math.floor(chance() * spots.length)], d = hypot(sx - x, sz - z, o.height), v = c.loud * carry(d, c.near, c.far) * how, l = shouts.find(l => now >= l.free), kinds = many(c.name);
          if (v < 0.01 && c.when !== "prayer" || !l || c.line) continue;
          let i = Math.floor(chance() * kinds); if (kinds > 1 && i === c.last) i = (i + 1) % kinds; c.last = i;
          if (real) { this.once(c.name, v / max(carry(d, c.near, c.far), 0.001), sx, sz, c.near, c.far); continue; }
          const b = cry(c.name, i); if (!b) { c.next = 0.5; continue; } const n = ctx.createBufferSource(); n.buffer = b; n.playbackRate.value = REC[c.name] ? 1 : 0.94 + chance() * 0.12; n.connect(l.g); place(l, sx - x, sz - z, d, c.near, yaw, c.far, now, true); c.lit = now; c.line = l; c.x = sx; c.z = sz; let end = now + b.duration;
          l.g.gain.cancelScheduledValues(0); l.g.gain.setValueAtTime(v, now);
          // Two lines of a call are for dawn alone; at any other hour it goes from the line before them to the line after.
          const gap = REC[c.name]?.skip; if (gap && o.dawn < 0.5) { const m = ctx.createBufferSource(); m.buffer = b; m.connect(l.g); n.start(now + 0.01, 0, gap[0]); m.start(now + 0.01 + gap[0], gap[1]); end -= gap[1] - gap[0]; } else n.start(now + 0.01);
          l.free = end + (REC[c.name] ? 0.1 : b.duration * 0.1 + 0.1); if (c.when === "prayer") calling = end;
        }
        for (const m of movers) {
          const d = hypot(m.x - x, m.z - z, o.height), v = m.loud * carry(d, m.near, m.far) * level.trades * (1 - 0.3 * o.hush);
          if (m.l && (m.once ? now > m.end : v < 0.003)) { m.l.g.gain.setTargetAtTime(0, now, 0.1); m.n.stop(now + 0.6); m.l.free = now + 0.65; m.l = m.n = null; }
          if (!m.l && (m.once ? m.go : v >= 0.003)) {
            const b = loop(m.name); m.l = b && (m.own ||= line()).free <= now ? m.own : null;
            if (m.l) { m.l.g.gain.cancelScheduledValues(0); m.l.g.gain.setValueAtTime(m.once ? v : 0, now); if (m.once) { m.n = ctx.createBufferSource(); m.n.buffer = b; m.n.connect(m.l.g); m.n.start(now); m.end = now + b.duration; } else m.n = run(m.name, b, 0, m.rate, m.l.g); place(m.l, m.x - x, m.z - z, d, m.near, yaw, m.far, now, true); m.go = false; }
          } else if (m.l) { place(m.l, m.x - x, m.z - z, d, m.near, yaw, m.far, now); m.l.g.gain.setTargetAtTime(v, now, 0.12); if (!m.once) m.n.playbackRate.setTargetAtTime(m.rate, now, 0.3); }
        }
        // The market as a whole thins out towards the walls.
        for (const b of beds) { if (!b.node && !is(b.when, o)) continue; const buf = loop(b.name); if (buf && !b.node) b.node = run(b.name, buf, 0, 1, b.g); b.g.gain.setTargetAtTime(b.loud * is(b.when, o) * level.people * (1 - 0.5 * o.hush) * (1 - 0.45 * ramp(30, 60, hypot(x, z, o.height))), now, 0.4); }
        return order.length;
      },
      dispose() { for (const s of sources) if (s.line) drop(s, ctx.currentTime); for (const b of beds) b.node?.stop(); for (const m of movers) m.n?.stop(); bus.disconnect(); }
    };
  };
  // Plays the short sounds of a soundscape straight to `out`: what PoWBoT himself does.
  const hands = (ctx, out, scape) => ({ once(name, loud, rate = 0.95 + random() * 0.1, wait = 0) {
    const b = scape.short(), [at, long] = SK.effects[name][Math.floor(random() * SK.effects[name].length)]; if (!b) return;
    const n = ctx.createBufferSource(), g = ctx.createGain(); n.buffer = b; n.playbackRate.value = rate; g.gain.value = loud; n.connect(g); g.connect(out); n.start(ctx.currentTime + wait, at, long); n.onended = () => g.disconnect();
  } });
  SK.soundscape = { create, warm, hands, PLACES, CRIES };
})();
