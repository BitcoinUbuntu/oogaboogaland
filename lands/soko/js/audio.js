// Sound: speech blips, small cues and one song that grows, all synthesised here; the market round them is soundscape.js. The song starts as a lone
// thumb piano; every trader who starts taking bitcoin brings an instrument, so with all seven the whole band is playing.
// Voices are built once and reused: a cue only schedules changes on one of them. Nothing is created until the visitor's
// first press, and `update` keeps the song scheduled a little way ahead of the clock.
(() => {
  "use strict";
  const SK = window.SK = window.SK || {};
  const STEP = 60 / 104 / 3, AHEAD = 0.28, BARS = 4, STEPS = 12;
  const SET = 4, REST = 100, MARKET = 0.9; // the song goes round this many times, then leaves the market to itself for this many seconds
  const hz = n => 440 * 2 ** ((n - 69) / 12);
  // Four bars of twelve pulses in F: chords as roots, the scale they are played from.
  const ROOTS = [53, 58, 60, 53], SCALE = [0, 2, 4, 7, 9];
  const at = (bar, degree) => { const o = Math.floor(degree / 5), i = ((degree % 5) + 5) % 5; return ROOTS[bar] + SCALE[i] + o * 12; };
  // Each layer: which pulses it plays and what. Two against three all the way down, so the parts lock without copying.
  const LAYERS = {
    base: { kind: "kalimba", gain: 0.17, pan: 0, steps: [5, null, 7, 9, null, 7, null, 5, 8, null, 7, null] },
    njeri: { kind: "shaker", gain: 0.05, pan: 0.35, steps: [1, null, 0, 1, null, 0, 1, null, 0, 1, null, 0] },
    vusi: { kind: "bass", gain: 0.24, pan: 0, steps: [-10, null, null, -8, null, -10, null, null, -7, null, -8, null] },
    adjoa: { kind: "guitar", gain: 0.10, pan: -0.4, steps: [null, 7, 9, null, 10, null, 9, null, 7, 9, null, 5] },
    sunday: { kind: "talking", gain: 0.17, pan: 0.25, steps: [null, null, 0, null, 2, null, null, 3, null, 1, null, null] },
    graca: { kind: "marimba", gain: 0.13, pan: 0.45, steps: [0, null, 2, null, 4, null, 2, null, 5, null, 4, null] },
    mulenga: { kind: "bell", gain: 0.055, pan: -0.25, steps: [1, null, 1, null, 1, 1, null, 1, null, 1, null, 1] },
    speciose: { kind: "drum", gain: 0.36, pan: 0, steps: [1, null, null, 0, null, null, 1, null, 0, 0, null, null] }
  };
  const PRAYER = [0.03, 0.46, 0.62, 0.88, 1]; // the hours of the day in main.js at which the mosque calls
  const VOICE = { ziada: 176, chiso: 330, kito: 118, njeri: 232, vusi: 142, adjoa: 196, sunday: 128, graca: 208, mulenga: 134, speciose: 172, professor: 112 };

  const create = () => {
    let ctx = null, master, musicBus, soundBus, ambientBus, noise, plucks = [], hits = [], next = 0, nextHit = 0, motor, grit, market, scape, train, rain, water, road, hum, dream = null, humAt = 0, hushed = 0;
    let mouth = null, step = 0, when = 0, talking = 0, volume = { music: 0, sound: 0.8, on: true }, dead = false;
    const on = new Set(["base"]), around = { night: 0, dawn: 0, prayer: 0, hush: 0, height: 0 };
    SK.soundscape.warm("js/trades.js");
    const open = () => {
      if (ctx || dead) return ctx;
      const Context = window.AudioContext || window.webkitAudioContext;
      if (!Context) { dead = true; return null; }
      ctx = new Context();
      const gain = (v, to) => { const g = ctx.createGain(); g.gain.value = v; g.connect(to); return g; };
      const squash = ctx.createDynamicsCompressor();
      squash.threshold.value = -16; squash.ratio.value = 3.5;
      // Nothing gets past full loudness, however many things sound at once; `trim` takes back what this one adds by itself.
      const stop = ctx.createDynamicsCompressor(), trim = gain(0.75, ctx.destination);
      stop.threshold.value = -6; stop.knee.value = 0; stop.ratio.value = 20; stop.attack.value = 0.001; stop.release.value = 0.08; squash.connect(stop); stop.connect(trim);
      master = gain(volume.on ? 1 : 0, squash); musicBus = gain(volume.music, master); soundBus = gain(volume.sound, master); ambientBus = gain(volume.sound * MARKET, master);
      // A short room, so nothing sounds pasted on.
      const room = ctx.createDelay(0.5), back = gain(0.26, room), damp = ctx.createBiquadFilter();
      room.delayTime.value = 0.115; damp.type = "lowpass"; damp.frequency.value = 2400;
      musicBus.connect(room); room.connect(damp); damp.connect(back); damp.connect(gain(0.20, master));
      const len = ctx.sampleRate * 2, buf = ctx.createBuffer(1, len, ctx.sampleRate), d = buf.getChannelData(0);
      for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
      noise = buf;
      for (let i = 0; i < 20; i++) {
        const a = ctx.createOscillator(), b = ctx.createOscillator(), bg = gain(0, ctx.destination), g = ctx.createGain(), f = ctx.createBiquadFilter(), p = ctx.createStereoPanner();
        bg.disconnect(); a.connect(f); b.connect(bg); bg.connect(f); f.connect(g); g.connect(p); p.connect(i < 14 ? musicBus : soundBus);
        g.gain.value = 0; f.type = "lowpass"; a.start(); b.start();
        plucks.push({ a, b, bg, g, f, p });
      }
      for (let i = 0; i < 8; i++) {
        const s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = gain(0, i < 6 ? musicBus : soundBus);
        s.buffer = noise; s.loop = true; s.connect(f); f.connect(g); f.type = "bandpass"; s.start(0, i * 0.2);
        hits.push({ f, g });
      }
      market = gain(0, ambientBus); scape = SK.soundscape.create(ctx, market, SK.math.PHONE ? { channels: 8, hrtf: false } : {}); mine = SK.soundscape.hands(ctx, soundBus, scape); train = SK.trainSound.create(scape); mouth = SK.robotVoice.create(ctx, soundBus);
      const m = ctx.createOscillator(), mf = ctx.createBiquadFilter();
      motor = { osc: m, g: gain(0, soundBus) };
      m.type = "sawtooth"; m.frequency.value = 50; mf.type = "lowpass"; mf.frequency.value = 240; m.connect(mf); mf.connect(motor.g); m.start();
      // Sand under his wheels, or planks.
      const gs = ctx.createBufferSource(), gf = ctx.createBiquadFilter(); grit = { f: gf, g: gain(0, soundBus) }; gs.buffer = noise; gs.loop = true; gf.type = "bandpass"; gf.frequency.value = 900; gf.Q.value = 0.5; gs.connect(gf); gf.connect(grit.g); gs.start(0, 0.7);
      // The dream: rain on a wooden lid, and somebody humming on the other side of it.
      rain = gain(0, soundBus);
      for (const [freq, q, level] of [[420, 0.6, 0.55], [1900, 0.8, 0.16]]) { const s = ctx.createBufferSource(), f = ctx.createBiquadFilter(); s.buffer = noise; s.loop = true; f.type = "bandpass"; f.frequency.value = freq; f.Q.value = q; s.connect(f); f.connect(gain(level, rain)); s.start(0, q); }
      // Water lapping in the box, and the road under it: both breathe, so neither is a hiss.
      const loop = (bus, freq, q, level, type = "bandpass", slow = 0, deep = 0) => { const s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = gain(level, bus); s.buffer = noise; s.loop = true; f.type = type; f.frequency.value = freq; f.Q.value = q; s.connect(f); f.connect(g); s.start(0, q % 1); if (slow) { const l = ctx.createOscillator(); l.frequency.value = slow; l.connect(gain(level * deep, g.gain)); l.start(); } };
      water = gain(0, soundBus); road = gain(0, soundBus);
      loop(water, 380, 1.1, 0.5, "bandpass", 0.31, 0.7); loop(water, 900, 2.2, 0.16, "bandpass", 0.47, 0.9);
      loop(road, 95, 0.7, 1.5, "lowpass", 1.3, 0.35); loop(road, 260, 1.4, 0.22, "bandpass", 0.69, 0.6);
      const voice = ctx.createOscillator(), nose = ctx.createBiquadFilter(), shake = ctx.createOscillator();
      hum = { osc: voice, g: gain(0, soundBus) };
      voice.type = "triangle"; voice.frequency.value = 196; nose.type = "lowpass"; nose.frequency.value = 520; shake.frequency.value = 5.1; shake.connect(gain(2.2, voice.frequency));
      voice.connect(nose); nose.connect(hum.g); hum.g.connect(room); voice.start(); shake.start();
      when = ctx.currentTime + 0.4;
      return ctx;
    };
    const pluck = (t, freq, { gain = 0.2, long = 0.5, wave = "sine", mix = 0.3, ratio = 3, detune = 0, bright = 4000, pan = 0, sound = false, bend = 0 } = {}) => {
      const v = sound ? plucks[14 + (nextHit++ % 6)] : plucks[next++ % 14];
      v.a.type = wave; v.a.frequency.cancelScheduledValues(t); v.a.frequency.setValueAtTime(freq * (1 + bend), t); if (bend) v.a.frequency.exponentialRampToValueAtTime(freq, t + 0.12);
      v.b.frequency.setValueAtTime(freq * ratio + detune, t); v.p.pan.setValueAtTime(pan, t); v.f.frequency.setValueAtTime(bright, t);
      v.bg.gain.cancelScheduledValues(t); v.bg.gain.setValueAtTime(mix, t); v.bg.gain.exponentialRampToValueAtTime(0.001, t + long * 0.35);
      v.g.gain.cancelScheduledValues(t); v.g.gain.setValueAtTime(0.0001, t); v.g.gain.linearRampToValueAtTime(gain, t + 0.005); v.g.gain.exponentialRampToValueAtTime(0.0001, t + long);
    };
    const hit = (t, freq, gain, long, q = 1.2, sound = false) => {
      const v = sound ? hits[6 + (nextHit++ % 2)] : hits[next++ % 6];
      v.f.frequency.setValueAtTime(freq, t); v.f.Q.setValueAtTime(q, t);
      v.g.gain.cancelScheduledValues(t); v.g.gain.setValueAtTime(gain, t); v.g.gain.exponentialRampToValueAtTime(0.0001, t + long);
    };
    const play = (layer, value, bar, t, accent) => {
      const g = layer.gain * accent * (0.9 + Math.random() * 0.2), pan = layer.pan;
      if (layer.kind === "kalimba") pluck(t, hz(at(bar, value) + 12), { gain: g, long: 0.85, mix: 0.22, ratio: 5.4, pan });
      else if (layer.kind === "marimba") pluck(t, hz(at(bar, value) + 12), { gain: g, long: 0.4, mix: 0.35, ratio: 3.95, pan });
      else if (layer.kind === "guitar") pluck(t, hz(at(bar, value)), { gain: g, long: 0.42, wave: "triangle", mix: 0.45, ratio: 2, bright: 2600, pan });
      else if (layer.kind === "bass") pluck(t, hz(at(bar, value) + 12), { gain: g, long: 0.5, wave: "triangle", mix: 0.1, ratio: 2, bright: 520, pan });
      else if (layer.kind === "talking") pluck(t, 118 + value * 26, { gain: g, long: 0.24, mix: 0.12, ratio: 1.6, bright: 900, pan, bend: value % 2 ? 0.25 : -0.18 });
      else if (layer.kind === "bell") pluck(t, value ? 1180 : 880, { gain: g, long: 0.16, wave: "square", mix: 0.3, ratio: 1.48, bright: 3200, pan });
      else if (layer.kind === "shaker") hit(t, 6200, g * (value ? 1 : 0.55), value ? 0.07 : 0.04, 0.8);
      else { pluck(t, value ? 66 : 98, { gain: g * (value ? 1 : 0.6), long: value ? 0.42 : 0.2, mix: 0.05, ratio: 1.5, bright: 420, pan, bend: 0.6 }); hit(t, value ? 190 : 420, g * 0.35, 0.05); }
    };
    const chord = (notes, gap, { at = 0, ...o } = {}) => { if (!open()) return; const t = ctx.currentTime + 0.02 + at; notes.forEach((n, i) => pluck(t + i * gap, hz(n), { gain: 0.16, long: 1.1, mix: 0.25, ratio: 3, sound: true, ...o })); };
    // PoWBoT's own sounds go past the market's volume, which a talk turns down.
    let mine = null; const own = (name, loud, rate, wait) => mine?.once(name, loud, rate, wait);
    const SAYS = {
      UBUNTU: [[65, 69, 72], 0.15, { long: 1.6 }], HYPE: [[72, 77, 81, 84, 89], 0.06, { long: 0.5, wave: "square", bright: 3600, gain: 0.07 }], LEDGER: [[84, 84, 77], 0.12, { long: 0.3, mix: 0.4 }], HAGGLE: [[72, 67, 74, 69], 0.12, { long: 0.6 }],
      FUD: [[66, 65, 60, 59], 0.1, { long: 0.9, wave: "triangle", bright: 900 }], LOCK: [[53, 53, 60], 0.13, { long: 0.35, wave: "triangle", bright: 1500 }], STATIC: [[89, 78, 83], 0.21, { long: 1.8, ratio: 2.01, gain: 0.08 }]
    };
    // What a thing sounds like when it lands in his hands, and what a page or a bag does.
    const THINGS = { screw: "small-metal", wallet: "coins", greens: "soft", pie: "soft", bowl: "pan", cloth: "cloth", satchel: "bag-open", washer: "small-metal", coffee: "soft" };
    const PAGES = { notebook: ["book-open", "book-close"], bag: ["bag-open", "bag-close"], script: ["page", "page"] };
    const CUES = {
      note: () => chord([77, 81, 84], 0.09),
      trustUp: () => chord([72, 77], 0.08, { long: 0.5 }),
      trustDown: () => chord([65, 61], 0.12, { long: 0.5, wave: "triangle" }),
      bad: () => { chord([54, 53, 48], 0.07, { wave: "sawtooth", bright: 700, long: 0.35, gain: 0.12 }); },
      cleared: () => chord([65, 72, 77, 81], 0.08),
      sticker: () => chord([65, 69, 72, 77, 81, 84], 0.11, { long: 1.8 }),
      // On the beats of the screen in style.css ("Something changes hands"): who, the thing lands, its name, the words, the button.
      item: id => { if (!open()) return; const t = ctx.currentTime; hit(t, 1700, 0.06, 0.05, 0.6, true); hit(t + 0.22, 150, 0.55, 0.26, 0.8, true); chord([53, 60, 65], 0, { at: 0.2, long: 0.6, wave: "triangle" }); chord([72, 77, 84], 0.14, { at: 0.38, long: 1.5 }); if (THINGS[id]) own(THINGS[id], 0.9, 1, 0.24); },
      handover: id => { if (THINGS[id]) own(THINGS[id], 0.6); chord([77, 72, 69, 65], 0.2, { at: 0.04, long: 1.7, gain: 0.12, mix: 0.16 }); },
// On the beats of ".nv" in style.css: the song dips and there is a hush, the eyes open, then the voice in its own few notes.
      voice: who => { if (!open()) return; const [notes, gap, how] = SAYS[who]; hushed = ctx.currentTime + 1.8; chord([41, 48], 0.02, { long: 1.9, wave: "triangle", bright: 500, gain: 0.14 }); chord([79, 84], 0.09, { at: 0.5, long: 0.7, gain: 0.05 }); chord(notes, gap, { at: 0.74, gain: 0.12, ...how }); },
      zap: () => { if (!open()) return; const t = ctx.currentTime; pluck(t, 1500, { gain: 0.12, long: 0.3, wave: "square", bright: 5000, sound: true, bend: 1.2 }); hit(t, 5200, 0.12, 0.14, 0.7, true); chord([84, 89], 0.1); },
      tap: () => { if (!open()) return; hit(ctx.currentTime, 2300, 0.05, 0.03, 2, true); },
      page: () => { if (!open()) return; hit(ctx.currentTime, 1700, 0.09, 0.12, 0.5, true); },
      refuse: () => chord([60, 60], 0.12, { long: 0.18, wave: "triangle" })
    };
    // Boards that give, and a wheel that finds a stone.
    let creakAt = 0; const dreamtOf = [0, 0], creak = ride => {
      const t = ctx.currentTime; if (t < creakAt) return; creakAt = t + 0.5 + Math.random() * 1.1;
      if (Math.random() < 0.55) hit(t, 105 + Math.random() * 50, 0.5 * ride, 0.16, 1.1, true);
      else { const f = 210 + Math.random() * 90; pluck(t, f, { gain: 0.035 * ride, long: 0.34, wave: "sawtooth", bright: 620, mix: 0.2, ratio: 1.5, sound: true, bend: -0.22 }); }
    };
    // An old tune, taken slowly. It climbs, gets to a difficult part, and stops there. [half steps from G, beats]
    const TUNE = [[0, 1], [3, 1], [5, 2], [3, 1], [5, 1], [7, 2], [5, 1], [7, 1], [10, 2], [12, 1], [10, 1], [14, 0.6]], BEAT = 0.62;
    const sing = t => {
      let at = t;
      for (const [n, long] of TUNE) {
        hum.osc.frequency.setTargetAtTime(196 * 2 ** (n / 12), at, 0.045);
        hum.g.gain.setTargetAtTime(0.16, at, 0.07); hum.g.gain.setTargetAtTime(0.05, at + long * BEAT * 0.82, 0.06);
        at += long * BEAT;
      }
      hum.g.gain.setTargetAtTime(0, at - 0.1, 0.05);
      return at + 2.6;
    };
    return {
      // null when awake; otherwise what can be heard from inside the crate: "rain", "days", "scrape", "hum".
      setDream(name) {
        dream = name;
        if (!ctx) return;
        const t = ctx.currentTime;
        rain.gain.setTargetAtTime(name === "rain" ? 0.5 : 0, t, name === "rain" ? 0.3 : 1.1);
        // Three pulls at the lid, the last one long: the moments are those of the picture (js/dream.js).
        if (name === "scrape") for (const [at, n, g] of [[0.35, 3, 0.20], [1.25, 3, 0.24], [2.25, 6, 0.26]]) for (let i = 0; i < n; i++) hit(t + at + i * 0.12, 230 + i * 40, g, 0.30, 0.9, true);
        if (name !== "hum") { hum.g.gain.cancelScheduledValues(t); hum.osc.frequency.cancelScheduledValues(t); hum.g.gain.setTargetAtTime(0, t, 0.08); humAt = 0; }
      },
      // Inside the box: how much water there is to hear, and how much road, 0 to 1 each.
      dreamt(wet, ride) {
        if (!ctx || wet === dreamtOf[0] && ride === dreamtOf[1]) { if (ctx && ride > 0.3) creak(ride); return; }
        dreamtOf[0] = wet; dreamtOf[1] = ride; const t = ctx.currentTime;
        water.gain.setTargetAtTime(wet * 0.95, t, 0.25); road.gain.setTargetAtTime(ride * 0.42, t, 0.25); if (ride > 0.3) creak(ride);
      },
      open: () => { if (open() && ctx.state === "suspended") ctx.resume(); },
      cue: (name, who) => { if (ctx) CUES[name]?.(who); },
      // Something heard at its place in the market (name, loudness, x, z), a foot that comes down, his landing, a book or bag that opens or shuts.
      once: (...v) => { if (ctx) scape.once(...v); },
      steps(list) { if (ctx) for (let i = 0; i < list.length; i += 2) scape.once("step", 1, list[i], list[i + 1], 2, 10, 0.85 + Math.random() * 0.25); list.length = 0; },
      land() { if (ctx) own("land", 1.2, 0.95 + Math.random() * 0.1); },
      page(kind, open) { if (ctx && PAGES[kind]) own(PAGES[kind][open ? 0 : 1], 1.4); },
      flip() { if (ctx) own("page", 1.4); },
      // PoWBoT says something (robot-voice.js). Returns how many seconds it takes; `quick` when the other one replies at once.
      say(text, quick) { const notes = SK.robotVoice.vary(SK.robotVoice.plan(text, quick)); if (ctx && ctx.state === "running") mouth.say(notes); return SK.robotVoice.lasts(notes); },
      quiet() { mouth?.hush(0.15); },
      // A syllable of speech: a soft reed near the speaker's own pitch.
      blip(who, letter) {
        if (!ctx) return;
        const base = VOICE[who] || 0, t = ctx.currentTime;
        if (!base) { pluck(t, 520 + (letter % 5) * 40, { gain: 0.022, long: 0.06, sound: true }); return; }
        pluck(t, base * (0.92 + (letter % 7) * 0.035), { gain: 0.1, long: 0.095, wave: "triangle", mix: 0.5, ratio: 2 + (letter % 3), bright: 700 + (letter % 5) * 260, sound: true });
      },
      // A new player in the band is always heard: the song starts up again for it.
      layer(id, active) {
        if (!LAYERS[id]) return;
        if (active && !on.has(id) && ctx) when = Math.min(when, ctx.currentTime + 2.5);
        active ? on.add(id) : on.delete(id);
      },
      setTalking(v) { talking = v ? 1 : 0; },
      setVolume(kind, v) {
        volume[kind] = v;
        if (!ctx) return;
        const t = ctx.currentTime;
        master.gain.setTargetAtTime(volume.on ? 1 : 0, t, 0.05); musicBus.gain.setTargetAtTime(volume.music, t, 0.05);
        soundBus.gain.setTargetAtTime(volume.sound, t, 0.05); ambientBus.gain.setTargetAtTime(volume.sound * MARKET, t, 0.05);
      },
      // speed 0..1 of the wheels, day 0..1 (first light to night), crowd 0..1, and where the ears are: x, z, height over the ground, and yaw, 0 looking south
      update(dt, speed, day, crowd, x, z, height, yaw, sand = true) {
        if (!ctx || ctx.state !== "running") return;
        const t = ctx.currentTime;
        motor.g.gain.setTargetAtTime(speed * 0.045, t, 0.08); motor.osc.frequency.setTargetAtTime(46 + speed * 38, t, 0.1);
        grit.g.gain.setTargetAtTime(speed * (sand ? 0.05 : 0.07), t, 0.1); grit.f.frequency.setTargetAtTime((sand ? 700 : 260) + speed * 350, t, 0.1);
        market.gain.setTargetAtTime(dream ? 0 : crowd * (talking ? 0.22 : 1), t, 0.4);
        around.night = SK.math.smooth(0.85, 1, day); around.dawn = 1 - SK.math.smooth(0.12, 0.3, day); around.prayer = PRAYER.some(p => Math.abs(day - p) < 0.05) ? 1 : 0; around.hush = talking || dream || !crowd ? 1 : 0; around.height = height;
        train.update(SK.train.now, SK.train.gate);
        scape.update(dt, x, z, yaw, around);
        musicBus.gain.setTargetAtTime(dream ? 0 : volume.music * (t < hushed ? 0.05 : talking ? 0.45 : 1), t, dream || t < hushed ? 0.15 : 0.9);
        if (dream === "rain" && Math.random() < 0.10) hit(t, 700 + Math.random() * 1500, 0.05 + Math.random() * 0.10, 0.05, 5, true);
        if (dream === "hum" && t > humAt) humAt = sing(t + (humAt ? 0 : 0.9));
        if (when < t - 1) when = t + 0.1; // back from a hidden tab: pick the song up from now
        while (when < t + AHEAD) {
          const pulse = step % STEPS, bar = Math.floor(step / STEPS) % BARS, round = Math.floor(step / (STEPS * BARS));
          for (const id of on) {
            const layer = LAYERS[id], v = layer.steps[pulse];
            // Every fourth time round each part leaves a hole somewhere, so the loop breathes.
            if (v === null || (round % 4 === 3 && (pulse + bar) % 5 === 0 && id !== "base")) continue;
            play(layer, v, bar, when + (pulse % 2) * 0.008, pulse % 6 === 0 ? 1 : 0.8);
          }
          step++; when += STEP;
          if (step === STEPS * BARS * SET) { step = 0; when += REST; }
        }
      },
      pause(hidden) { if (ctx) hidden ? ctx.suspend() : ctx.resume(); },
      dispose() { dead = true; ctx?.close(); ctx = null; }
    };
  };
  SK.audio = { create };
})();
