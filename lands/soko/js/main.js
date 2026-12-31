// SOKO itself: the frame loop, PoWBoT's wheels and the camera, who can be talked to from where, the day that moves on
// with every stall that takes bitcoin, and the save. `?debug=1` puts the handles on window.__soko for the checks in tools/.
(() => {
  "use strict";
  const SK = window.SK;
  const { clamp, lerp, damp, smooth, turn, vec, node, add } = SK.math;
  const SAVE_KEY = "soko.save.1", HOME = "https://oogabooga.land/";
  const TOP = 5.4, RUN = 1.45, GATHER = 9.5, HALT = 11, REACH = 3.0, FOV = 0.82, EYE_LOW = 0.35;
  // Where the sun stands with 0 to 7 stalls taking bitcoin.
  const DAYS = [0.03, 0.16, 0.30, 0.46, 0.62, 0.76, 0.88, 1];
  const NAMES = { ziada: "Ziada", chiso: "Chisomo", kito: "Mzee Kito", njeri: "Njeri", vusi: "Vusi", adjoa: "Adjoa", sunday: "Sunday", graca: "Graça", mulenga: "Mulenga", speciose: "Spéciose", professor: "the man in the white suit" };
  const LANDS = { njeri: "Kenya", vusi: "South Africa", adjoa: "Ghana", sunday: "Nigeria", graca: "Mozambique", mulenga: "Zambia", speciose: "Burundi" };
  const query = new URLSearchParams(location.search), DEBUG = query.get("debug") === "1";

  const canvas = document.getElementById("view"), ui0 = document.getElementById("ui");
  const ink = SK.ink.create(canvas);
  if (!ink) {
    // Browsers switch 3D off for a page after a crash, and only a full restart brings it back.
    const box = document.createElement("div"), h = document.createElement("h1"), p = document.createElement("p"), b = document.createElement("button");
    box.className = "no3d"; h.textContent = "The market can’t be drawn"; b.className = "btn"; b.textContent = "Try again"; b.addEventListener("click", () => location.reload());
    p.textContent = "Your browser has 3D graphics switched off just now. Quit the browser completely, every window, and open it again. If that doesn’t help, turn on “graphics acceleration” in its settings. Your progress is saved.";
    box.append(h, p, b); document.body.append(box);
    return;
  }
  const env = SK.ink.createEnv(), root = node();
  const world = SK.world.create(), people = SK.people.create({ world, crowd: SK.math.PHONE ? 60 : undefined }), audio = SK.audio.create();
  add(root, world.root, people.root);
  const cover = SK.cover.create(world.root, world.groundAt);
  const { bot, cast } = people;

  const read = () => { try { const t = localStorage.getItem(SAVE_KEY); return t && SK.story.readSave(t); } catch { return null; } };
  const write = () => { try { localStorage.setItem(SAVE_KEY, JSON.stringify(state.save())); } catch { /* Private windows play without a save. */ } };
  let state = SK.story.create(), playing = false, over = null;

  const me = { x: world.spawn.x, z: world.spawn.z, y: 0, yaw: world.spawn.yaw, speed: 0 };
  const cam = { position: vec(), target: vec(), fov: FOV, near: 0.12, far: 420, fade: 0 };
  const orbit = { yaw: world.spawn.yaw + Math.PI, pitch: 0.24, dist: 4.9 };
  const eye = vec(), look = vec(), wantEye = vec(), wantLook = vec(), spot = vec(), held = new Set();
  const way = { x: 0, v: 0, stuck: 0 };   // his speed as a weight on a spring, and how much something is in the way
  let talkTo = null, mood = 0, near = null, day = DAYS[0], fade = 1, place = "", video = false, moving = 0, last = 0, elapsed = 0, cut = true;

  // ---- The gathering: for the finale the whole cast stands at the stage, and the picture cuts to whoever is speaking ----
  // Two rows on an arc, facing the boards, so every face has the lit market behind it.
  const FRONT = ["graca", "njeri", "adjoa", "speciose", "sunday", "vusi"], BACK = ["mulenga", "ziada", "chiso", "kito"], STAGE = { x: 0, z: -36 };
  const homes = new Map();
  let subject = null;
  const gather = on => {
    if (on === homes.size > 0) return;
    people.setBusy(on ? 0.4 : 1);
    if (!on) {
      for (const [id, h] of homes) { const n = cast[id].node; n.position.x = h.x; n.position.y = h.y; n.position.z = h.z; n.rotation.y = h.yaw; }
      homes.clear();
      return;
    }
    const stand = (row, r, spread) => row.forEach((id, i) => {
      const n = cast[id].node, a = (i / (row.length - 1) - 0.5) * spread;
      homes.set(id, { x: n.position.x, y: n.position.y, z: n.position.z, yaw: n.rotation.y });
      n.position.x = STAGE.x + Math.sin(a) * r; n.position.z = STAGE.z + Math.cos(a) * r; n.position.y = world.groundAt(n.position.x, n.position.z);
      n.rotation.y = a + Math.PI;
    });
    stand(FRONT, 7.6, 1.5); stand(BACK, 9.4, 1.1);
    me.x = STAGE.x + 1.1; me.z = STAGE.z + 5.6; me.yaw = Math.PI;
  };

  // ---- The story moves the world ----
  const settle = instant => {
    const n = state.count;
    for (const id of SK.story.TRADERS) { const lit = state.has("onboard." + id); world.setTaking(id, lit, instant); audio.layer(id, lit); }
    if (instant) day = DAYS[n];
    const finale = n === SK.story.TRADERS.length && !state.has("story.done");
    cast.professor.node.visible = finale;
    if (cast.other) cast.other.node.visible = finale;
    ui.stickers(n);
  };
  const onStory = (type, id, n) => {
    if (type === "onboard") { settle(false); audio.cue("sticker"); }
    else if (type === "note") audio.cue("note");
    else if (type === "trust") audio.cue(n > 0 ? "trustUp" : "trustDown");
    else if (type === "bad") audio.cue("bad");
    else if (type === "cleared") audio.cue("cleared");
    else if (type === "sats" && n < 0) audio.cue("zap");
    if (type !== "flag") write();
  };
  let speaking = 0, letters = 0;
  const hooks = {
    onDream: name => audio.setDream(name),
    onVoice: who => audio.cue("voice", who),
    onItem: (id, given) => audio.cue(given ? "item" : "handover"),
    onLine(who, text, how) {
      for (const id in cast) cast[id].setTalking(id === who);
      if (cast[who] && how) cast[who].setMood(how);
      if (cast[who]?.gesture && text.length > 60) cast[who].gesture("talk");
      if (who === "you") bot.nod();
      bot.setTalking(who === "you");
      if (who === talkTo) bot.feel(how === "laugh" ? "Laugh" : how === "angry" ? "Surprised" : "Smile");
      if (cast[who]?.node.visible && (homes.size || who === talkTo) && subject !== who) { subject = who; cut = homes.size > 0; people.holdStill(cast[who].node.position); }
      speaking = who; letters = Math.min(26, Math.ceil(text.length / 5)); mood = 0;
    },
    onTalk(who) {
      if (talkTo && !who) for (const id in cast) { cast[id].setTalking(false); cast[id].lookAt(null); cast[id].setMood("neutral"); }
      if (!who) { bot.setTalking(false); bot.feel(null); people.holdStill(null); if (mark.on) { me.x = came.x; me.z = came.z; me.yaw = came.yaw; } mark.on = base.on = false; }
      gather(who === "professor" && cast.professor.node.visible);
      talkTo = subject = who; letters = 0;
      if (who) { settleIn(who); if (!poster()) people.holdStill(cast[who].node.position); }
      audio.setTalking(!!who);
      if (!who) { orbit.yaw = turn(me.yaw + Math.PI); orbit.pitch = 0.22; settle(false); write(); }
    },
    onCam: kind => { shot = kind; },
    onVideo: on => { video = on; audio.setVolume("music", on ? 0 : ui.prefs.music); },
    setVolume: (kind, v) => audio.setVolume(kind, v),
    onReset() { try { localStorage.removeItem(SAVE_KEY); } catch { /* Nothing was kept. */ } location.reload(); },
    onMotion: calm => { env.wind = calm ? 0.25 : 1; }
  };
  let shot = "close";
  const ui = SK.ui.create({ root: ui0, state, hooks });
  // The dream before he wakes, drawn like everything else (js/dream.js).
  const dream = new URLSearchParams(location.search).get("dream") === "film" ? null : SK.dream.create({ root, env, world, people, hear: (water, ride) => audio.dreamt(water, ride) });
  if (dream) ui.mind.stage = dream;
  const listen = () => state.on(onStory);
  listen();

  // ---- Who still wants a word: a speech bubble hangs over every trader who does not take bitcoin yet, and over the stage at the end ----
  const bubble = SK.kit.mesh().ball({ r: 0.30, scale: [1.25, 0.86, 0.34], sides: 18, rings: 10, color: "#fff6e0", glow: 0.9 })
    .cyl({ r: 0.10, top: 0.001, h: 0.24, sides: 6, at: [-0.10, -0.31, 0], rot: [Math.PI, 0, 0.25], color: "#fff6e0", glow: 0.9, ink: false })
    .ball({ r: 0.052, at: [-0.16, 0, 0.09], sides: 8, rings: 5, color: "#d9371f", glow: 0.9 }).ball({ r: 0.052, at: [0, 0, 0.105], sides: 8, rings: 5, color: "#ffb52e", glow: 0.9 }).ball({ r: 0.052, at: [0.16, 0, 0.09], sides: 8, rings: 5, color: "#17a69b", glow: 0.9 }).done();
  const marks = [...SK.story.TRADERS, "professor"].map(id => { const n = node({ geometry: bubble, castShadow: false, visible: false }); add(root, n); return { id, n }; });
  const hang = () => {
    for (const { id, n } of marks) {
      const c = cast[id], p = c.node.position, d = Math.hypot(p.x - eye.x, p.z - eye.z);
      n.visible = playing && !talkTo && d > 3.5 && state.has("story.awake") && (id === "professor" ? c.node.visible : !state.has("onboard." + id));
      if (!n.visible) continue;
      // Drawn larger the further off it is, so it can be found over the awnings.
      const k = clamp(d / 11, 1, 3.4);
      n.scale.x = n.scale.y = n.scale.z = k;
      n.position.x = p.x + (eye.x - p.x) / d * 1.5; n.position.z = p.z + (eye.z - p.z) / d * 1.5; // out from under the awning
      n.position.y = p.y + c.headY + 0.62 * k + (k - 1) * 0.95 + (ui.calm ? 0 : Math.sin(elapsed * 2.4 + p.x) * 0.06 * k);
      n.rotation.y = Math.atan2(eye.x - p.x, eye.z - p.z);
    }
  };

  // ---- Who is near ----
  const frontOf = id => { const s = world.stalls[id]; return s ? s.front : null; };
  const placeOf = id => cast[id].node.position;
  const approach = (id, instant) => {
    const f = frontOf(id), p = placeOf(id);
    if (f && instant) { me.x = f.x; me.z = f.z; }
    me.yaw = Math.atan2(p.x - me.x, p.z - me.z); me.speed = way.x = way.v = 0;
  };
  const talk = async id => {
    const first = state.begin(id);
    if (!first) return;
    ui.prompt(null);
    shot = "close"; cut = false;
    approach(id);
    said.id = id;
    const woken = state.has("story.awake");
    await ui.talk(id, first);
    near = null;
    if (!woken && state.has("story.awake")) {
      // Off the bench and facing the market, with the whole of it ahead.
      const s = world.stalls.ziada, yaw = s ? s.yaw : 0;
      world.resolve(me.x + Math.sin(yaw) * 4, me.z + Math.cos(yaw) * 4, 0.42, spot);
      me.x = spot.x; me.z = spot.z; me.yaw = Math.atan2(4 - me.x, 8 - me.z); orbit.yaw = turn(me.yaw + Math.PI); orbit.pitch = 0.2; cut = true;
      ui.toast("open", "The market is open", "");
    }
    said.x = me.x; said.z = me.z;
  };
    const actions = [];
  for (const id in NAMES) if (cast[id]) actions.push({ kind: "talk", id, text: "Talk to " + NAMES[id] });
  for (const id in LANDS) actions.push({ kind: "video", id, text: `Watch the ${LANDS[id]} screen` });
  actions.push({ kind: "video", id: "all", text: "Watch the night cinema" });
  if (world.stalls.ziada?.screen) actions.push({ kind: "video", id: "latest", text: "Watch the latest from every country" });
  actions.push({ kind: "gate", id: "gate", text: "Leave for Ooga Booga Land" });
  const act = a => {
    if (a.kind === "talk") talk(a.id);
    else if (a.kind === "video") { audio.cue("page"); ui.videos(a.id === "latest" ? "all" : a.id); }
    else { write(); const link = document.createElement("a"); link.href = HOME; link.click(); }
  };
  // Whoever has just been spoken to is not offered again until PoWBoT has moved off a little.
  const said = { id: null, x: 0, z: 0 };
  const find = () => {
    if (said.id && Math.hypot(me.x - said.x, me.z - said.z) > 1.2) said.id = null;
    let best = null, bestD = 1e9;
    for (const a of actions) {
      if (a.kind === "talk" && a.id === said.id) continue;
      let x, z, r = REACH, bias = 0;
      if (a.kind === "talk") {
        if (a.id === "professor" && !cast.professor.node.visible) { x = 0; z = -31; a.text = "Look at the poster"; }
        else { const f = frontOf(a.id), p = placeOf(a.id); a.text = "Talk to " + NAMES[a.id]; x = f ? f.x : p.x; z = f ? f.z : p.z; r = f ? 2.4 : 2.6; }
      } else if (a.kind === "gate") { x = 0; z = 43; r = 1.9; }
      else if (a.id === "all") { x = 12; z = -32; r = 3.4; bias = 0.5; }
      else { const s = world.stalls[a.id === "latest" ? "ziada" : a.id].screen; x = s.x; z = s.z; r = 2.6; bias = 0.9; }
      const d = Math.hypot(me.x - x, me.z - z);
      if (d < r && d + bias < bestD) { best = a; bestD = d + bias; }
    }
    return best;
  };

  // ---- Input ----
  const KEYS = { KeyW: "up", ArrowUp: "up", KeyS: "down", ArrowDown: "down", KeyA: "left", ArrowLeft: "left", KeyD: "right", ArrowRight: "right", ShiftLeft: "fast", ShiftRight: "fast" };
  // Not straight after a talk or a menu: whoever taps through the last line would send him up.
  let spoke = -9; const hop = () => { if (elapsed - spoke > 0.45) bot.hop(); };
  addEventListener("keydown", e => {
    audio.open();
    if (e.repeat || e.ctrlKey || e.metaKey || e.altKey || ui.busy || !playing) return;
    // Space goes on with a talk (ui.js), and anywhere else he hops. A button somebody has tabbed to still gets its press.
    if (e.code === "Space" && !e.defaultPrevented && !document.activeElement?.matches("button:focus-visible, a:focus-visible, input")) { hop(); e.preventDefault(); return; }
    const k = KEYS[e.code];
    if (!k) return;
    held.add(k); e.preventDefault();
  });
  addEventListener("keyup", e => held.delete(KEYS[e.code]));
  addEventListener("blur", () => held.clear());
  const fingers = new Map();
  let pinch = 0;
  canvas.addEventListener("pointerdown", e => { audio.open(); if (ui.busy) return; canvas.setPointerCapture(e.pointerId); fingers.set(e.pointerId, { x: e.clientX, y: e.clientY }); pinch = 0; });
  canvas.addEventListener("pointermove", e => {
    const f = fingers.get(e.pointerId);
    if (!f || ui.busy) return;
    if (fingers.size === 1) { orbit.yaw = turn(orbit.yaw - (e.clientX - f.x) * 0.0052); orbit.pitch = clamp(orbit.pitch + (e.clientY - f.y) * 0.0038, -0.08, 1.15); }
    f.x = e.clientX; f.y = e.clientY;
    if (fingers.size === 2) { const [a, b] = [...fingers.values()], d = Math.hypot(a.x - b.x, a.y - b.y); if (pinch) orbit.dist = clamp(orbit.dist * pinch / d, 2.6, 11); pinch = d; }
  });
  const lift = e => { fingers.delete(e.pointerId); pinch = 0; };
  for (const t of ["pointerup", "pointercancel", "lostpointercapture"]) canvas.addEventListener(t, lift);
  canvas.addEventListener("wheel", e => { e.preventDefault(); if (!ui.busy) orbit.dist = clamp(orbit.dist * Math.exp(e.deltaY * 0.001), 2.6, 11); }, { passive: false });
  addEventListener("pointerdown", () => audio.open());
  document.addEventListener("visibilitychange", () => { audio.pause(document.hidden); held.clear(); last = 0; if (document.hidden && playing) write(); });
  const pad = { x: 0, y: 0, lx: 0, ly: 0, was: 0 };
  const dead = v => Math.abs(v) < 0.18 ? 0 : v;
  const readPad = () => {
    pad.x = pad.y = pad.lx = pad.ly = 0;
    const p = navigator.getGamepads?.()[0];
    if (!p) { pad.was = 0; return; }
    pad.x = dead(p.axes[0]); pad.y = dead(p.axes[1]); pad.lx = dead(p.axes[2] || 0); pad.ly = dead(p.axes[3] || 0);
    let now = 0;
    for (let i = 0; i < 16; i++) if (p.buttons[i]?.pressed) now |= 1 << i;
    const down = now & ~pad.was;
    pad.was = now;
    if (!down) return;
    audio.open();
    // The usual places: A does it, or hops with nobody near, B goes back, Y is the inventory, X reads a talk back, View the journal, Menu the settings, and a click of the left stick hurries.
    if (ui.busy || playing) { if (down & 8) ui.press("bag"); if (down & 1 << 8) ui.press("notebook"); if (down & 4 && ui.busy) ui.press("script"); }
    if (ui.busy) { if (down & 1 << 9) ui.press("back"); if (down & 1) ui.press("act"); if (down & 2) ui.press("back"); if (down & 1 << 12) ui.press("up"); if (down & 1 << 13) ui.press("down"); }
    else if (playing) { if (down & 1) { if (near) act(near); else hop(); } if (down & 1 << 9) ui.settings(); }
  };

  // ---- Moving ----
  const step = dt => {
    let x = 0, y = 0;
    if (playing && !ui.busy) {
      x = (held.has("right") ? 1 : 0) - (held.has("left") ? 1 : 0) + ui.stick.x + pad.x;
      y = (held.has("up") ? 1 : 0) - (held.has("down") ? 1 : 0) + ui.stick.y * -1 - pad.y;
      orbit.yaw = turn(orbit.yaw - pad.lx * 2.4 * dt);
      orbit.pitch = clamp(orbit.pitch + pad.ly * 1.4 * dt, -0.08, 1.15);
    }
    const size = Math.min(1, Math.hypot(x, y)); let aim = 0;
    if (size > 0.05) {
      // Up is away from the camera, whichever way it looks.
      const want = Math.atan2(-Math.sin(orbit.yaw) * y + Math.cos(orbit.yaw) * x, -Math.cos(orbit.yaw) * y - Math.sin(orbit.yaw) * x);
      const off = turn(want - me.yaw);
      me.yaw = turn(me.yaw + off * damp(9, dt));
      aim = size * TOP * (held.has("fast") || pad.was & 1 << 10 ? RUN : 1) * Math.max(0.15, Math.cos(off));
      // The view drifts round behind him only while he is steered sideways, and only gently.
      if (!fingers.size) orbit.yaw = turn(orbit.yaw + turn(me.yaw + Math.PI - orbit.yaw) * damp(0.75 * Math.abs(x), dt));
    }
    // He has weight: he gathers way softly, having leaned into it first (people-bot.js), and the same when he stops.
    SK.arms.spring(way, aim, aim > way.x ? GATHER : HALT, 1, dt); me.speed = way.x;
    if (Math.abs(me.speed) > 0.01) {
      const px = me.x, pz = me.z;
      world.resolve(me.x + Math.sin(me.yaw) * me.speed * dt, me.z + Math.cos(me.yaw) * me.speed * dt, 0.38, spot);
      me.x = spot.x; me.z = spot.z;
      const gone = Math.hypot(me.x - px, me.z - pz) / Math.max(dt, 1e-4);
      if (gone < me.speed) { const k = damp(20, dt); way.x = me.speed = lerp(me.speed, gone, k); way.v *= 1 - k; }
      // Up against something he stops pushing: he doesn't stand there leaning into it.
      way.stuck += (clamp(1 - gone / Math.max(me.speed, 0.4)) - way.stuck) * damp(12, dt);
    } else way.stuck += -way.stuck * damp(12, dt);
    if (talkTo && mark.on) { const k = damp(9, dt); me.x += (mark.x - me.x) * k; me.z += (mark.z - me.z) * k; me.yaw = turn(me.yaw + turn(mark.yaw - me.yaw) * k); me.speed = way.x = way.v = 0; }
    me.y += (world.groundAt(me.x, me.z) - me.y) * damp(14, dt);
    moving = clamp(me.speed / TOP);
    const b = bot.node;
    b.position.x = me.x; b.position.y = me.y; b.position.z = me.z; b.rotation.y = me.yaw;
    bot.setMove(clamp(me.speed / TOP, 0, RUN), (aim - me.speed) / TOP * (1 - way.stuck * 0.8));
  };

  // ---- Camera ----
  const tangent = Math.tan(FOV / 2);
  // How a talk is framed, by the shape of the window. d: metres from the face; yaw: round from the way they face; px, py:
  // where the face lands, as shares of the window (up: with the panel open); bot: PoWBoT's place to their side and out from
  // them; turn: his body away from facing them; pay: the same with his phone out. low, sunk: metres the camera is below their
  // eyes, before and with the panel open: down at his height, so that a small robot nearer to it isn't lost under the panel.
  const SHOTS = {
    wide: { d: 1.95, yaw: 0.26, px: 0.53, py: 0.27, up: 0.19, low: 0.55, sunk: 1.08, bot: [-0.62, 0.62], turn: -1.0, pay: [-0.72, 0.5, -1.75] },
    tall: { d: 3.0, yaw: 0.22, px: 0.74, py: 0.27, up: 0.165, low: 0.8, sunk: 1.12, bot: [-0.56, 0.5], turn: -1.6, pay: [-0.64, 0.2, -2.2] },
    side: { d: 1.95, yaw: 0.24, px: 0.38, py: 0.29, up: 0.27, low: 0.7, sunk: 1.05, bot: [-0.52, 0.35], turn: -1.0, pay: [-0.52, 0.35, -1.75] }
  };
  // Mzee Kito's bench fills the usual shot, and Adjoa's headwrap is tall.
  const OWN = {
    kito: { wide: { d: 2.0, yaw: 0.55, px: 0.55, bot: [-0.85, 0.2], turn: -0.7 }, tall: { d: 3.0, yaw: 0.55, px: 0.72, py: 0.31, up: 0.22, bot: [-0.66, 0.1], turn: -1.2 }, side: { d: 2.1, yaw: 0.55, px: 0.40, bot: [-0.9, 0.1], turn: -0.7 } },
    adjoa: { wide: { up: 0.21 } }
  };
  const recipes = new Map();
  const recipe = (id, shape) => { const k = id + shape; if (!recipes.has(k)) recipes.set(k, { ...SHOTS[shape], ...OWN[id]?.[shape] }); return recipes.get(k); };
  // Whose ground the talk is on, and where PoWBoT stands for it; he goes back to where he came from afterwards.
  const base = { on: false, x: 0, z: 0, yaw: 0 }, mark = { on: false, x: 0, z: 0, yaw: 0 }, came = { x: 0, z: 0, yaw: 0 };
  const poster = () => talkTo === "professor" && !cast.professor.node.visible;
  const settleIn = id => {
    came.x = me.x; came.z = me.z; came.yaw = me.yaw;
    base.on = !homes.size && !poster(); mark.on = false;
    if (!base.on) return;
    const s = world.stalls[id], n = cast[id].node;
    base.x = s ? s.x : n.position.x; base.z = s ? s.z : n.position.z; base.yaw = s ? s.yaw : Math.atan2(me.x - n.position.x, me.z - n.position.z);
    if (!s) n.rotation.y = base.yaw;
  };
  // The face goes up out of the way of whatever is open below it. In calm mode a wide picture
  // is always the one that leaves room for the panel, so it keeps still.
  const raised = () => ui.shape === "tall" ? ui.dark || ui.paying : ui.dark || ui.calm;
  // Waking up, the picture is what PoWBoT sees: he isn't in it until Ziada holds up the mirror, and neither is he for us.
  let inside = false, met = false;
  const lookOut = () => {
    if (state.node === "mirror") met = true; else if (state.node === "dark") met = false;
    const now = talkTo === "ziada" && !state.has("story.awake") && !met;
    if (now !== inside) { inside = now; cut = true; bot.node.visible = !now; }
  };
  let ang = 0;
  const frameTalk = () => {
    const wall = poster(), c = cast[subject], n = c.node.position, W = canvas.clientWidth, H = canvas.clientHeight, R = recipe(homes.size ? "" : subject, ui.shape), pay = ui.paying && base.on;
    const d = inside ? ui.shape === "tall" ? 2.1 : 1.6 : wall ? R.d * 1.5 : pay && ui.shape === "tall" ? R.d * 1.12 : R.d * (shot === "wide" ? 1.85 : shot === "two" ? 1.45 : 1);
    ang = (wall ? 0 : homes.size ? c.node.rotation.y : base.yaw) + R.yaw;
    const hx = wall ? STAGE.x : n.x, hz = wall ? STAGE.z : n.z, hy = wall ? 2.6 : n.y + c.headY, sin = Math.sin(ang), cos = Math.cos(ang);
    const at = pay && ui.shape === "tall" ? 0.115 : raised() ? R.up : R.py, sunk = inside ? c.headY - bot.headY : pay ? 0 : raised() ? R.sunk : R.low;
    const sx = -((inside && ui.shape === "tall" ? 0.54 : R.px) * 2 - 1) * tangent * d * W / H;
    wantLook.x = hx + cos * sx; wantLook.z = hz - sin * sx;
    wantEye.x = wantLook.x + sin * d; wantEye.z = wantLook.z + cos * d; 
    // From that height, tip the view until the face is where it belongs in the window.
    const lift = (1 - at * 2) * tangent;
    wantEye.y = Math.max(hy - (base.on && sunk || lift * d), world.groundAt(wantEye.x, wantEye.z) + 0.42);
    wantLook.y = wantEye.y + Math.tan(Math.atan((hy - wantEye.y) / d) - Math.atan(lift)) * d;
    if (base.on) {
      const bx = pay ? R.pay[0] : R.bot[0], bz = pay ? R.pay[1] : R.bot[1];
      mark.x = base.x + Math.cos(base.yaw) * bx + Math.sin(base.yaw) * bz; mark.z = base.z - Math.sin(base.yaw) * bx + Math.cos(base.yaw) * bz;
      mark.yaw = Math.atan2(base.x - mark.x, base.z - mark.z) + (pay ? R.pay[2] : R.turn);
      if (!mark.on) { mark.on = true; if (cut || Math.hypot(me.x - mark.x, me.z - mark.z) > 3.5) { me.x = mark.x; me.z = mark.z; me.yaw = mark.yaw; } }
    }
    // The light for the faces comes from past the speaker, so that it reaches PoWBoT's too.
    const kx = base.on ? hx + (hx - mark.x) * 0.35 : hx, kz = base.on ? hz + (hz - mark.z) * 0.35 : hz;
    env.key.x = kx + Math.sin(ang + 0.35) * 1.25; env.key.z = kz + Math.cos(ang + 0.35) * 1.25; env.key.y = hy + 0.45; env.key.reach = 2.2;
  };
  // Where the mouths are in the window, for the tails of the balloons.
  const point = () => ({ x: 0, y: 0, on: false }), aims = { who: null, mouth: point(), his: point() };
  const put = (p, x, y, z) => { p.on = ink.project(x, y, z, p); };
  const aim = () => {
    if (!talkTo || ui.mind.on) return;
    const c = cast[subject], n = c.node.position, wall = poster(), sin = Math.sin(ang), cos = Math.cos(ang), b = bot.node.position;
    aims.who = wall ? null : subject;
    if (!wall) put(aims.mouth, n.x + sin * 0.08, n.y + c.headY - 0.07, n.z + cos * 0.08);
    if (inside) aims.his.on = false;
    else put(aims.his, b.x + sin * 0.2, b.y + bot.headY - (ui.shape === "tall" ? 0.13 : 0.02), b.z + cos * 0.2);
    ui.aim(aims);
  };
  let room = orbit.dist;
  const frameWalk = dt => {
    const c = Math.cos(orbit.pitch), h = me.y + 1.18;
    const dx = Math.sin(orbit.yaw) * c, dy = Math.sin(orbit.pitch), dz = Math.cos(orbit.yaw) * c;
    // In at once when something solid is behind, out again gently; the closer it is, the more it looks over his head.
    const free = cover.reach(me.x, h, me.z, dx, dy, dz, orbit.dist);
    room = free < room || cut ? free : room + (free - room) * damp(2.5, dt);
    const over = Math.max(0, 2.6 - room) * 0.28;
    wantLook.x = me.x; wantLook.y = h + over; wantLook.z = me.z;
    wantEye.x = me.x + dx * room; wantEye.z = me.z + dz * room; wantEye.y = Math.max(h + dy * room + over, world.groundAt(wantEye.x, wantEye.z) + EYE_LOW);
  };
  const frameTitle = () => {
    const t = ui.calm ? 0 : elapsed * 0.05, tall = canvas.clientHeight > canvas.clientWidth;
    wantEye.x = world.spawn.x + 3.5 + Math.sin(t) * 2.5; wantEye.y = 3.4 + Math.sin(t * 0.7) * 0.4; wantEye.z = world.spawn.z - (tall ? 1 : 5);
    wantLook.x = -1; wantLook.y = tall ? 2 : 4.2; wantLook.z = 0;
  };
  const WAKE = 2.8, GLIDE = 0.42; // seconds
  let woke = false, wokeAt = 0, framed = "", glide = 0;
  const fromEye = vec(), fromLook = vec();
  const view = dt => {
    env.key.reach = 0; lookOut();
    if (over) { wantEye.x = over[0]; wantEye.y = over[1]; wantEye.z = over[2]; wantLook.x = over[3]; wantLook.y = over[4]; wantLook.z = over[5]; }
    else if (talkTo) frameTalk(); else if (playing) frameWalk(dt); else frameTitle();
    // Walking, the camera trails; in a talk every change of shot is one short move that arrives and stops.
    const shotNow = talkTo && !over ? `${subject} ${shot} ${ui.shape} ${raised()} ${ui.paying}` : "";
    if (shotNow && shotNow !== framed) { glide = cut || ui.calm ? GLIDE : 0; Object.assign(fromEye, eye); Object.assign(fromLook, look); }
    framed = shotNow;
    if (shotNow) glide += dt;
    const g = clamp(glide / GLIDE), k = cut || over ? 1 : shotNow ? 1 - (1 - g) ** 3 : damp(11, dt), e0 = shotNow ? fromEye : eye, l0 = shotNow ? fromLook : look;
    cut = false;
    eye.x = lerp(e0.x, wantEye.x, k); eye.y = lerp(e0.y, wantEye.y, k); eye.z = lerp(e0.z, wantEye.z, k);
    look.x = lerp(l0.x, wantLook.x, k); look.y = lerp(l0.y, wantLook.y, k); look.z = lerp(l0.z, wantLook.z, k);
    // Coming out of the dream: PoWBoT shakes its head, and the world comes up out of the dark as it sharpens.
    // Timed by the clock, so a slow machine isn't left squinting; a press ends it (mind.finish).
    if (ui.mind.waking && !woke) { woke = true; wokeAt = performance.now(); cut = true; }
    if (woke) {
      const now = (performance.now() - wokeAt) / 1000, t = now - 0.45, gone = now > WAKE || !talkTo || !ui.mind.waking;
      if (!ui.calm && !gone && t > 0) {
        const a = Math.sin(t * 10.5) * 0.2 * smooth(0, 0.25, t) * (1 - smooth(0.9, 2.1, t)), x = wantLook.x - eye.x, z = wantLook.z - eye.z;
        look.x = eye.x + x * Math.cos(a) + z * Math.sin(a); look.z = eye.z + z * Math.cos(a) - x * Math.sin(a);
      }
      // One measure for both, so the light and the focus arrive together.
      const seen = gone ? 1 : smooth(-0.6, WAKE, now);
      cam.blur = ui.calm ? 0 : 8 * (1 - seen); cam.fade = seen;
      if (gone && !ui.mind.waking) woke = false;
    }
    cam.position.x = eye.x; cam.position.y = eye.y; cam.position.z = eye.z; cam.target.x = look.x; cam.target.y = look.y; cam.target.z = look.z;
  };

  // ---- One frame ----
  let slow = 0, counted = 0, spent = 0, calmFor = 0, before = 0, settled = false;
  const judge = dt => {
    // Step the picture down when frames keep missing, but only while the market is up and running: loading, the dream and
    // waking are no measure of it. Blocky lines are a high price, so a step that buys no speed is taken back for good.
    if (settled || DEBUG) return;
    if (!playing || ui.mind.on || ui.mind.waking || dt > 0.25) { calmFor = counted = spent = slow = 0; return; }
    if ((calmFor += dt) < 4) return;
    counted++; spent += dt;
    if (spent < 2) return;
    const each = spent / counted;
    counted = spent = 0;
    if (before) { if (each > before * 0.9) { ink.quality = Math.min(1, ink.quality / 0.8); settled = true; return; } before = 0; }
    slow = each > 0.027 ? slow + 1 : 0;
    if (slow < 2) return;
    if (ink.quality < 0.7) { settled = true; return; }
    before = each; ink.quality *= 0.8; slow = calmFor = 0;
  };
  let blipAt = 0;
  const update = dt => {
    elapsed += dt;
    readPad(); step(dt);
    const target = DAYS[state.count];
    if (day !== target) day += clamp(target - day, -dt * 0.022, dt * 0.022);
    SK.ink.daylight(day, env);
    env.time = elapsed; if (ui.busy) spoke = elapsed; env.shadowX = talkTo || playing ? me.x : 0; env.shadowZ = talkTo || playing ? me.z : 26;
    env.shadowHalf = talkTo ? 16 : 34;
    world.setNight(smooth(0.6, 1, day));
    if (talkTo) {
      const c = cast[subject];
      if (inside) c.lookAt(eye.x, eye.y, eye.z);
      else c.lookAt(eye.x * 0.45 + me.x * 0.55, me.y + bot.headY, eye.z * 0.45 + me.z * 0.55);
      // PoWBoT looks halfway between them and us, so we see his face; with his phone out he reads it.
      if (ui.paying) bot.look(null); else if (base.on) bot.look((c.node.position.x + eye.x) / 2, (c.node.position.y + c.headY + eye.y) / 2, (c.node.position.z + eye.z) / 2);
      else bot.look(c.node.position.x, c.node.position.y + c.headY, c.node.position.z);
      if (letters > 0 && elapsed > blipAt) { audio.blip(speaking, Math.floor(Math.random() * 97)); letters--; blipAt = elapsed + 0.062 + Math.random() * 0.03; if (!letters) { cast[speaking]?.setTalking(false); bot.setTalking(false); } }
    }
    view(dt); hang();
    bot.phone(ui.reading, eye); bot.calm = ui.calm; env.flash = bot.flash; env.wheels = bot.wheels; env.feet = people.feet;
    world.update(dt, env);
    people.update(dt, elapsed, eye);
    bot.shine(eye, env.coinShine, env.earShine);
    audio.update(moving, smooth(0.85, 1, day), video ? 0 : 1);
    if (playing && !ui.busy) {
      const found = find();
      if (found !== near) { near = found; if (near) ui.prompt(near.text, () => near && act(near)); else ui.prompt(null); }
      let here = "";
      let far = 1;
      for (const p of world.places) { const d = Math.hypot(me.x - p.x, me.z - p.z) / p.r; if (d < far) { far = d; here = p.name; } }
      if (here && here !== place) ui.place(here);
      if (here) place = here;
    } else if (near) { near = null; ui.prompt(null); }
    cam.fade += (fade - cam.fade) * damp(1.6, dt);
  };
  const showDream = dt => { dream.update(dt, canvas.clientHeight > canvas.clientWidth); SK.station.look(dream.cam.position); ink.render(dream.root, dream.cam, dream.env); };
  const frame = now => {
    requestAnimationFrame(frame);
    // Sixty pictures a second at most, whatever the screen can show.
    if (document.hidden || now - last < 1000 / 60 - 3) return;
    const dt = last ? Math.min(0.05, (now - last) / 1000) : 1 / 60;
    if (last) judge((now - last) / 1000);
    last = now;
    if (DEBUG && __soko.frozen) return;
    update(dt);
    // Nothing is drawn behind the dream: it covers the market.
    if (!ui.mind.on) { SK.station.look(cam.position); ink.render(root, cam, env); aim(); }
    else if (dream?.on) showDream(dt);
  };

  // ---- Starting ----
  const start = fresh => {
    if (fresh) { state = SK.story.create(); }
    else state = SK.story.create(read());
    ui.setState(state); listen(); settle(true);
    playing = true; cut = true; cam.fade = 0;
    audio.open();
    const wake = !state.has("story.awake");
    const at = world.stalls.ziada?.front || { x: cast.ziada.node.position.x + 1.6, z: cast.ziada.node.position.z + 1.2 };
    me.x = at.x; me.z = at.z; me.y = world.groundAt(at.x, at.z);
    approach("ziada");
    orbit.yaw = turn(me.yaw + Math.PI);
    if (wake) { talk("ziada"); cut = true; }
  };
  // A broken page says so, in words that can be sent to whoever is mending it, instead of going quiet.
  const trouble = what => {
    if (document.querySelector(".trouble")) return;
    const p = document.createElement("p");
    p.className = "trouble"; p.setAttribute("role", "alert"); p.textContent = `Something broke. Reload the page to carry on from your last save. (${String(what).slice(0, 200)})`;
    document.body.append(p);
  };
  addEventListener("error", e => { if (e.message) trouble(e.message); });
  addEventListener("unhandledrejection", e => trouble(e.reason?.message || e.reason));
  document.getElementById("view").addEventListener("webglcontextlost", () => trouble("the graphics card let go of the picture"));
  settle(true);
  bot.node.position.x = me.x; bot.node.position.z = me.z;
  ui.title({ onStart: () => start(true), onContinue: () => start(false), hasSave: !!read() });
  if (DEBUG) window.__soko = {
    frozen: false, cover, hooks, state: () => state, me, orbit, cam, env, world, people, ui, ink, audio, start, talk, find, update,
    setDay(v) { day = v; DAYS.fill(v); }, at(...v) { over = v.length ? v : null; }, go(x, z, yaw = me.yaw) { me.x = x; me.z = z; me.yaw = yaw; orbit.yaw = turn(yaw + Math.PI); cut = true; },
    onboard(...ids) { for (const id of ids) state.setFlag("onboard." + id); settle(true); }, dream, showDream, draw() { SK.station.look(cam.position); ink.render(root, cam, env); aim(); }
  };
  requestAnimationFrame(frame);
})();
