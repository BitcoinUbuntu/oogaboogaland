// Everything on the page in front of the market: the conversation, the phone, the notebook, the stall screens,
// the title cover, the settings and the small HUD. It drives a story state (story.js) and reports to main.js through
// `hooks`; it never touches the 3D view. All words from data go in as text nodes. Headings are drawn letters (LETTERS),
// so the page looks the same on every machine without shipping a font.
(() => {
  "use strict";
  const SK = window.SK = window.SK || {};
  const SVG = "http://www.w3.org/2000/svg", HOME = "https://oogabooga.land/", PREFS_KEY = "soko.settings";
  const TYPE_CPS = 62, WAKE_MS = 2850, PICK_MS = 620, SLIP_MS = 3600, TRUST_MS = 1900, TOAST_MS = 5200, PLACE_MS = 2800, GAIN_MS = 700, STOW_MS = 520, MEET_MS = 1100, SEAT_MS = 540, TRANSCRIPT_MAX = 400, HOLD_MS = 1300, SEND_MS = 1300, LATEST = 3, STICK_R = 46;
  const BURST = [90, 103, 82, 96, 86, 104, 84, 92, 101, 83, 98, 87, 104, 81, 94, 88, 100]; // how far each point of the burst reaches

  // Who can speak: the name, the line under it, and an ink that reads on the paper.
  const WHO = {
    ziada: { name: "Ziada", role: "The Mender, from Tanzania", ink: "#9a3412" },
    chiso: { name: "Chisomo", role: "Messages and airtime, from Malawi", ink: "#0b6a68" },
    kito: { name: "Mzee Kito", role: "Bao under the baobab, from Uganda", ink: "#6b4a12" },
    njeri: { name: "Njeri", role: "Vegetables, from Kenya", ink: "#0a6b33", sells: "Vegetables", where: "south-west of the baobab", carries: "What a sat is, how Lightning travels, and why anyone would bother when mobile money works." },
    vusi: { name: "Vusi", role: "Spaza shop and grill, from South Africa", ink: "#1f3f9c", sells: "Spaza shop and grill", where: "south-east of the baobab", carries: "Fees, settlement, records, and what to do when the rate moves." },
    adjoa: { name: "Adjoa", role: "Chop bar, from Ghana", ink: "#a3172c", sells: "Chop bar", where: "west of the baobab", carries: "Inflation, saving, and a price that jumps about." },
    sunday: { name: "Sunday", role: "Barber, from Nigeria", ink: "#7a3b00", sells: "Barber", where: "east of the baobab", carries: "Promises, scams, and checking who you pay." },
    graca: { name: "Graça", role: "Cloth and tailoring, from Mozambique", ink: "#8d1d6b", sells: "Capulana cloth and tailoring", where: "north-west of the baobab", carries: "Sending money across a border, and who gets to say no." },
    mulenga: { name: "Mulenga", role: "Phone and radio repair, from Zambia", ink: "#4a3aa0", sells: "Phone and radio repair", where: "north-east of the baobab", carries: "Mining, nodes, energy, and who is in charge." },
    speciose: { name: "Spéciose", role: "Coffee co-op treasurer, from Burundi", ink: "#6d3218", sells: "Coffee co-op", where: "up on the western terrace", carries: "Keys, backups, and a box with three padlocks." },
    professor: { name: "The Professor", role: "From nowhere he will name", ink: "#b3201a" },
    you: { name: "You", ink: "#1d1026" }
  };
  const VOICE = {
    LEDGER: { name: "Ledger", ink: "#7fd4ff" }, HAGGLE: { name: "Haggle", ink: "#ffb52e" }, UBUNTU: { name: "Ubuntu", ink: "#ff9a8a" },
    LOCK: { name: "Lock", ink: "#c9abff" }, HYPE: { name: "Hype", ink: "#ff7dbd" }, FUD: { name: "FUD", ink: "#c3d04a" }, STATIC: { name: "Static", ink: "#9fe6b8" }
  };
  // How each voice is introduced, the first time it speaks up: a taste of it, never instructions.
  const MEET = {
    UBUNTU: { job: "Reads people", text: "You have voices in your head. Everyone does. This one is kind." },
    HYPE: { job: "Gets carried away", text: "Everything is amazing! Say yes! Say it louder!" },
    LEDGER: { job: "Keeps the facts", text: "Dry, exact, and a little smug about it." },
    HAGGLE: { job: "Knows prices", text: "What it costs, and what they’d really take for it." },
    FUD: { job: "Fears the worst", text: "Fear, uncertainty and doubt. Hype’s gloomy twin." },
    LOCK: { job: "Keeps things safe", text: "Trusts nobody. Usually has a point." },
    STATIC: { job: "Notices odd things", text: "What’s left of your memory. It picks up small sounds." }
  };

  const FALSE_FRIENDS = ["HYPE", "FUD"];   // the two that mislead

  // Drawn letters: centre lines on a 3 by 5 grid, struck with a square pen. [path, width].
  const O = "M.9 0H2.1L3 1V4L2.1 5H.9L0 4V1Z", E = "M2.8 0H0V5H2.8M0 2.5H2.3", C = "M3 1.3V1L2.1 0H.9L0 1V4L.9 5H2.1L3 4V3.7";
  const LETTERS = {
    A: ["M0 5V1.2L1 0H2L3 1.2V5M0 3.3H3", 3], B: ["M0 0H2L2.7 .7V1.7L2 2.4H0M2 2.4L3 3.2V4.1L2.1 5H0V0", 3], C: [C, 3],
    D: ["M0 0H1.8L3 1.2V3.8L1.8 5H0Z", 3], E: [E, 2.8], F: ["M2.8 0H0V5M0 2.6H2.3", 2.8], G: ["M3 1.2V1L2.1 0H.9L0 1V4L.9 5H3V2.8H1.8", 3],
    H: ["M0 0V5M3 0V5M0 2.5H3", 3], I: ["M0 0V5", 0], J: ["M2.5 0V4L1.7 5H.8L0 4V3.6", 2.5], K: ["M0 0V5M2.9 0L.5 2.5L2.9 5", 2.9], L: ["M0 0V5H2.5", 2.5],
    M: ["M0 5V0L1.9 2.7L3.8 0V5", 3.8], N: ["M0 5V0L3 5V0", 3], O: [O, 3], P: ["M0 5V0H2.1L3 .8V2.2L2.1 3H0", 3], Q: [O + "M1.7 3.4L3.3 5.3", 3],
    R: ["M0 5V0H2.1L3 .8V2L2.1 2.8H0M1.5 2.8L3 5", 3], S: ["M3 1L2.1 0H.9L0 .8V1.7L.9 2.4H2.1L3 3.2V4.2L2.1 5H.9L0 4", 3], T: ["M0 0H2.6M1.3 0V5", 2.6],
    U: ["M0 0V4L.9 5H2.1L3 4V0", 3], V: ["M0 0V2.3L1.5 5L3 2.3V0", 3], W: ["M0 0V4L1 5L2 3.4L3 5L4 4V0", 4], X: ["M0 0L3 5M3 0L0 5", 3],
    Y: ["M0 0V1.2L1.5 2.8L3 1.2V0M1.5 2.8V5", 3], Z: ["M0 0H3L0 5H3", 3], "É": [E + "M1 -1.3L2.2 -1.9", 2.8], "Ç": [C + "M1.6 5V6.3H1", 3],
    0: [O, 3], 1: ["M0 .9L1.1 0V5", 1.1], 2: ["M0 1L.9 0H2.1L3 .9V1.8L0 5H3", 3], 3: ["M0 0H3L1.5 2.1H2.1L3 3V4L2.1 5H.9L0 4.1", 3], 4: ["M2.3 5V0L0 3.6H3.1", 3], 5: ["M3 0H0V2.2H2.1L3 3.1V4L2.1 5H0", 3],
    6: ["M2.7 0H.9L0 1V4L.9 5H2.1L3 4V3L2.1 2.2H0", 3], 7: ["M0 0H3L1.2 5", 3], 8: ["M.8 0H2.2L2.9 .7V1.7L2.2 2.4H.8L0 3.2V4.2L.8 5H2.2L3 4.2V3.2L2.2 2.4H.8L.1 1.7V.7Z", 3], 9: ["M.3 5H2.1L3 4V1L2.1 0H.9L0 1V2L.9 2.8H3", 3],
    ".": ["M0 4.6V5.4", 0], ",": ["M.3 4.6V5.4L-.2 6.2", .3], ":": ["M0 1.2V2M0 3.8V4.6", 0], "!": ["M0 -.2V3.2M0 4.5V5.3", 0], "?": ["M0 1L.9 0H2.1L3 .9V1.8L1.5 2.8V3.4M1.5 4.5V5.3", 3], "'": ["M.2 -.3V1.1", .4], "’": ["M.4 -.4V.4L0 1.2", .4], "-": ["M0 2.6H1.4", 1.4], "+": ["M0 2.6H3.4M1.7 .9V4.3", 3.4]
  };

  // Icons on a 24 grid: ink line, one flat fill.
  const ICON = {
    script: "M3 4h18v12h-9l-5 5v-5H3zM7 8.500h10M7 12h6", song: "M9 18V5l11-2v13M9 9l11-2M6 15a3 3 0 1 0 .01 0zM17 13a3 3 0 1 0 .01 0z", horn: "M3 9h5l9-5v16l-9-5H3zM8 15l1.500 6h3L11 15.800M20 9v6", storm: "M6 14a4.500 4.500 0 0 1 .5-9 6 6 0 0 1 11 1.500A4 4 0 0 1 18 14M12 11l-3 5h5l-3 6", wave: "M2 12h4l2-7 4 14 3-10 2 3h5",
    bag: "M5 9h14l1 12H4zM8 12V7a4 4 0 0 1 8 0v5", book: "M4 4h11a3 3 0 0 1 3 3v14H7a3 3 0 0 1-3-3zM18 7h2v14M8 9h6M8 13h6", gear: "M10 2h4l.6 3 2.6 1.4L20 5.200l2 3.500-2.300 2.100v2.500L22 15.300l-2 3.500-2.800-1.200L14.600 19l-.6 3h-4l-.6-3-2.600-1.400L4 18.800l-2-3.500 2.300-2V10.800L2 8.700l2-3.500 2.800 1.200L9.400 5zM12 8.500a3.500 3.500 0 1 0 .01 0z",
    lock: "M5 11h14v10H5zM8 11V7a4 4 0 0 1 8 0v4M12 15v2.500", unlock: "M5 11h14v10H5zM8 11V7a4 4 0 0 1 7.800-1.200M12 15v2.500", close: "M5 5l14 14M19 5L5 19", tick: "M4 13l5.500 5.500L20 6", play: "M7 4l13 8-13 8z",
    out: "M10 5H4v15h15v-6M14 3h7v7M21 3L11 13", bolt: "M14 2L4 14h7l-2 8L20 9h-7z", key: "M8 7a5 5 0 1 0 .01 0zM13 12h9v5M18 12v4M8 11v2", paper: "M5 3h10l4 4v14H5zM15 3v4h4M8 11h8M8 15h8", photo: "M3 7h5l2-3h4l2 3h5v13H3zM12 9.500a4 4 0 1 0 .01 0z",
    mail: "M3 5h18v14H3zM3 6l9 7 9-7", person: "M12 3a4.500 4.500 0 1 0 .01 0zM3.500 21c.5-6 4-8 8.500-8s8 2 8.500 8z", back: "M11 4l-8 8 8 8v-5h10V9H11z", film: "M3 4h18v16H3zM8 4v16M16 4v16M3 9h5M3 15h5M16 9h5M16 15h5", down: "M5 9l7 7 7-7", next: "M7 4l10 8-10 8z", sound: "M3 9h4l6-5v16l-6-5H3zM17 8q3 4 0 8", eye: "M2 12q10-13 20 0q-10 13-20 0zM12 9a3 3 0 1 0 .01 0z", coin: "M12 2.500a9.500 9.500 0 1 0 .01 0zM9.500 7.500h4q2.500 0 2.500 2.200t-2.500 2.300h-4h4.500q2.600 0 2.600 2.300t-2.600 2.300h-4.500zM11 5.500v2M11 16.500v2"
  };

  const add = (node, kids) => { for (const k of kids) if (Array.isArray(k)) add(node, k); else if (k != null && k !== false) node.append(k); return node; };
  // h("button.big", { onclick, "aria-label": "…" }, children…)
  const h = (spec, props, ...kids) => {
    const [tag, ...cls] = spec.split("."), n = document.createElement(tag || "div");
    if (cls.length) n.className = cls.join(" ");
    if (tag === "button") n.type = "button";
    for (const k in props || {}) {
      const v = props[k];
      if (v == null || v === false && !k.startsWith("aria-")) continue;
      if (k.startsWith("aria-")) n.setAttribute(k, v);
      else if (k.startsWith("on")) n.addEventListener(k.slice(2), v);
      else if (k === "vars") for (const c in v) n.style.setProperty(c, v[c]);
      else n.setAttribute(k, v === true ? "" : v);
    }
    return add(n, kids);
  };
  const s = (tag, props, ...kids) => {
    const n = document.createElementNS(SVG, tag);
    for (const k in props || {}) if (props[k] != null) n.setAttribute(k, props[k]);
    return add(n, kids);
  };
  const icon = (name, cls = "") => s("svg", { class: "icon " + cls, viewBox: "0 0 24 24", "aria-hidden": "true" }, s("path", { d: ICON[name] }));
  const say = text => h("span.sr", null, text);
  const hash = text => { let n = 2166136261; for (const c of text) n = Math.imul(n ^ c.charCodeAt(0), 16777619); return n >>> 0; };

  // A heading in drawn letters, one svg a word so it can wrap. `cut` gives it the heavy outline and shadow.
  const letters = (text, cut = false) => {
    const up = text.toUpperCase().normalize("NFC");
    if ([...up].some(c => c !== " " && !LETTERS[c])) return h("span.plain-letters", null, text);
    const words = up.split(" ").filter(Boolean).map((word, wi) => {
      const pen = cut ? 1.75 : 1.5, pad = cut ? 1.75 : .8, under = s("g", { class: "l-under" }), face = s("g", { class: "l-face" });
      let x = pad;
      [...word].forEach((c, i) => {
        const [d, w] = LETTERS[c], r = (hash(word + i + wi) % 100 / 100 - .5) * (cut ? 5 : 2.4), t = `translate(${x.toFixed(2)} ${pad + .75}) rotate(${r.toFixed(2)} ${w / 2} 2.5)`;
        if (cut) under.append(s("path", { d, transform: t, "stroke-width": pen + 1.7 }), s("path", { d, transform: `translate(.65 .7) ${t}`, "stroke-width": pen + 1.7 }));
        face.append(s("path", { d, transform: t, "stroke-width": pen }));
        x += w + pen + (cut ? .75 : .7);
      });
      return s("svg", { viewBox: `0 0 ${(x - pen - .7 + pad + .4).toFixed(2)} ${5 + pad * 2 + 1.5}`, "aria-hidden": "true" }, under, face);
    });
    return h("span.letters" + (cut ? ".cut" : ""), null, say(text), words);
  };

  // PoWBoT's head as the last O of the logo: a picture of the real model, never a drawing. The helmet is a circle of
  // radius 11.8 about the origin.
  const botHead = () => s("image", { class: "bot", href: "art/bot/head.webp", x: -16.56, y: -14.7, width: 35.89, height: 29.34 });
  const logo = () => {
    const under = s("g", { class: "l-under" }), face = s("g", { class: "l-face" }), put = [["S", 3, -3], ["O", 13.400, 2.500], ["K", 23.900, -2]];
    for (const [c, x, r] of put) {
      const d = LETTERS[c][0], t = `translate(${x} 6.500) rotate(${r} 3 5) scale(2)`;
      for (let i = 0; i <= 5; i++) under.append(s("path", { d, transform: `translate(${i * .32} ${i * .36}) ${t}`, "stroke-width": 3.1 }));
      face.append(s("path", { d, transform: t, "stroke-width": 1.95 }));
    }
    return s("svg", { class: "logo", viewBox: "-1 -1 49 25", role: "img", "aria-label": "SOKO" }, under, face, s("g", { transform: "translate(39.300 12) rotate(4) scale(.66)" }, botHead()));
  };

  // A bitcoin sticker, or the empty place where one could go.
  const sticker = on => s("svg", { class: "sticker" + (on ? " on" : ""), viewBox: "0 0 26 26", "aria-hidden": "true" }, s("circle", { class: "rim", cx: 13, cy: 13, r: 11.500 }), on && s("circle", { class: "face", cx: 13, cy: 13, r: 9.500 }),
    on && s("path", { class: "mark", transform: "rotate(14 13 13)", d: "M9 8.500h4.400q2.700 0 2.700 2.300T13.400 13H10.300M13.400 13q3.200 0 3.200 2.400T13.400 17.700H9M10.300 8.500v9.200M11.700 6.500v2M14 6.500v2M11.700 17.700v2M14 17.700v2" }));
  const pennant = id => {
    const c = SK.videos?.COUNTRIES.find(x => x.id === id);
    return c && s("svg", { class: "pennant", viewBox: "0 0 30 20", role: "img", "aria-label": `Pennant in the colours of ${c.country}` },
      c.bands.map((fill, i) => s("rect", { x: 1, y: 1 + i * 18 / c.bands.length, width: 28, height: 18 / c.bands.length + .3, fill })), s("path", { class: "cutout", d: "M30 -1V21L20 10Z" }), s("path", { class: "edge", d: "M1.500 1.500H28L20 10L28 18.500H1.500Z" }));
  };
  const button = (label, onclick, cls = "", ic = null) => h("button.btn" + cls, { onclick }, ic && icon(ic), h("span", null, label));

  const readPrefs = () => {
    const p = { text: 1, calm: null, sound: .8, music: .4, tips: [] };
    try {
      const q = JSON.parse(localStorage.getItem(PREFS_KEY));
      if ([0, 1, 2].includes(q?.text)) p.text = q.text;
      if (typeof q?.calm === "boolean") p.calm = q.calm;
      if (Array.isArray(q?.tips)) p.tips = q.tips.filter(t => t === "tap" || t === "ask");
      for (const k of ["sound", "music"]) if (q?.[k] >= 0 && q[k] <= 1) p[k] = q[k];
    } catch { /* A blocked or damaged store means the defaults. */ }
    return p;
  };

  const create = ({ root, state, hooks = {} }) => {
    const coarse = matchMedia("(pointer: coarse)"), slow = matchMedia("(prefers-reduced-motion: reduce)");
    const prefs = readPrefs(), stick = { x: 0, y: 0 };
    const calm = () => prefs.calm ?? slow.matches;
    const call = (name, ...a) => hooks[name]?.(...a);
    let off = null, raf = 0, modal = null, T = null, cover = null, promptAct = null, placeTimer = 0, gone = false;

    const live = h("div.sr", { "aria-live": "polite", "aria-atomic": "true" });
    const stickerRow = h("div.stickers", { role: "img" });
    const bagButton = () => h("button.tool", { onclick: () => bag(), "aria-label": "Inventory", title: "Inventory (I)" }, icon("bag"));
    const promptBox = h("button.prompt", { hidden: true, onclick: () => promptAct?.() });
    const placeBox = h("div.place", { hidden: true });
    const knob = h("i"), pad = h("div.stick", { "aria-hidden": "true" }, knob);
    const hud = h("div.hud", null, stickerRow,
      h("div.hud-buttons", null, bagButton(), h("button.tool.journal", { onclick: () => notebook(), "aria-label": "Journal", title: "Journal (J)" }, icon("book")), h("button.tool", { onclick: () => settings(), "aria-label": "Settings", title: "Settings (Esc)" }, icon("gear"))),
      placeBox, promptBox, pad);
    const talkBox = h("section.talk", { hidden: true, onclick: e => { if (T && T.mode !== "ask" && !e.target.closest("button")) advance(); } }), layer = h("div.layer", { hidden: true }), toasts = h("div.toasts", { role: "status" }), coverBox = h("div.cover", { hidden: true });
    root.classList.add("soko-ui");
    const mind = SK.mind.create({ onSound: name => call("onDream", name), onTap: () => { if (T?.mode !== "ask") advance(); }, calm });
    root.append(mind.root, hud, talkBox, coverBox, layer, toasts, live);

    const applyPrefs = () => {
      document.documentElement.dataset.text = prefs.text;
      root.classList.toggle("calm", calm());
      layout();
    };
    const savePrefs = () => { try { localStorage.setItem(PREFS_KEY, JSON.stringify(prefs)); } catch { /* Settings last for this visit only. */ } };
    slow.addEventListener("change", applyPrefs);

    // What may take input: the top layer only.
    const guard = () => {
      hud.inert = !!(T || modal || cover);
      talkBox.inert = !!modal; coverBox.inert = !!modal;
      root.classList.toggle("busy", hud.inert);
      if (hud.inert) stick.x = stick.y = 0;
    };

    // The music button sits wherever the notebook's does. Off is remembered, and on goes back to the volume it had.
    let loud = prefs.music || .4;
    const music = () => {
      const on = prefs.music > 0, name = on ? "Stop the music" : "Play the music";
      for (const b of root.querySelectorAll(".music")) { b.classList.toggle("off", !on); b.setAttribute("aria-label", name); b.title = `${name} (M)`; }
    };
    const setMusic = v => { if (v > 0) loud = v; prefs.music = v; call("setVolume", "music", v); savePrefs(); music(); };
    const musicButton = () => h("button.tool.music" + (prefs.music > 0 ? "" : ".off"), { onclick: () => { setMusic(prefs.music > 0 ? 0 : loud); }, "aria-label": prefs.music > 0 ? "Stop the music" : "Play the music", title: "Music (M)" }, icon("song"));

    hud.querySelector(".hud-buttons").prepend(musicButton());

    // ---- HUD ----
    const stickers = n => {
      stickerRow.setAttribute("aria-label", `${n} of 7 stalls take bitcoin`);
      if (stickerRow.childElementCount !== 7) stickerRow.replaceChildren(...Array.from({ length: 7 }, () => sticker(false)));
      [...stickerRow.children].forEach((l, i) => { if (l.classList.contains("on") !== i < n) l.replaceWith(sticker(i < n)); });
    };
    const prompt = (text, onAct) => {
      promptAct = text ? onAct || null : null;
      if (promptBox.dataset.text === (text || "")) return;
      promptBox.dataset.text = text || "";
      promptBox.hidden = !text;
      if (text) promptBox.replaceChildren(h("kbd", null, "E"), h("span", null, text));
    };
    const place = name => {
      clearTimeout(placeTimer);
      placeBox.replaceChildren(letters(name));
      placeBox.hidden = true;
      void placeBox.offsetWidth;
      placeBox.hidden = false;
      placeTimer = setTimeout(() => { placeBox.hidden = true; }, PLACE_MS);
    };
    const TOAST_ICON = { note: "book", bad: "close", fixed: "key", cleared: "tick", onboard: "coin", open: "coin", trust: "person", save: "tick" };
    const toast = (kind, title, text) => {
      const same = [...toasts.children].find(t => t.dataset.title === title);
      if (same) return;
      const drop = () => { clearTimeout(timer); t.remove(); };
      const t = h("button.toast", { "data-kind": kind, "data-title": title, onclick: drop }, h("span.badge", null, icon(TOAST_ICON[kind] || "bolt")), h("span.words", null, h("b", null, title), text && h("span", null, text)));
      const timer = setTimeout(drop, TOAST_MS + (text ? text.length * 25 : 0));
      toasts.append(t);
      while (toasts.childElementCount > 3) toasts.firstChild.remove();
    };
    const noteTitle = id => SK.story.notes[id]?.title || id;
    const nameOf = id => WHO[id]?.name || id;

    // What the story just did, as [kind, title, text]; shown in the transcript during a talk, as a toast outside one.
    const news = (type, id, n) => {
      if (type === "note") return ["note", `Note: ${noteTitle(id)}`, ""];
      if (type === "bad") return ["bad", "Bad block", `“${blockClaim(id)}” That did not verify.`];
      if (type === "fixed") return ["fixed", "Bad block corrected", "Somebody ought to hear it."];
      if (type === "cleared") return ["cleared", "Bad block cleared", "You said you were wrong, and put it right."];
      if (type === "onboard") return ["onboard", `${nameOf(id)} takes bitcoin`, n === 7 ? "That’s all seven stalls." : `${n} of 7 stalls.`];
      return null;
    };
    const blockClaim = id => String(SK.story.blocks[id]?.claim || id).replace(/^[“"]|[”"]$/g, "");
    const listen = () => {
      off?.();
      off = state.on((type, id, n) => {
        if (type === "onboard") stickers(state.count);
        if (type === "trust" && T && id === T.who) { showTrust(n); return; }
        const row = news(type, id, n);
        if (!row) return;
        if (T) T.news.push(row); else toast(...row);
      });
      stickers(state.count);
    };

    // ---- Conversation ----
    // The market is the page. What is said aloud is in balloons over it, with a tail to whoever is saying it; PoWBoT's own
    // head is the dark panel, where the voices speak and the answers wait. Everything said is also kept in `log`, to read back.
    const shapeOf = () => innerHeight > innerWidth * 1.05 ? "tall" : innerHeight <= 520 ? "side" : "wide";
    const log = h("div.log"), aims = { who: null, mouth: { x: 0, y: 0, on: false }, his: { x: 0, y: 0, on: false } };
    let unread = 0;
    const bookButton = () => { const b = h("button.tool.journal", { onclick: () => notebook(), title: "Journal (J)" }, icon("book")); counted(b); return b; };
    const counted = b => { b.querySelector(".new")?.remove(); if (unread) b.append(h("span.new", { "aria-hidden": "true" }, String(unread))); b.setAttribute("aria-label", unread ? `Journal, ${unread} new` : "Journal"); };
    const count = n => { unread = n; for (const b of root.querySelectorAll(".journal")) counted(b); };
    const pips = n => h("span.pips", { role: "img", "aria-label": `Trust ${n} of 5` }, Array.from({ length: 5 }, (_, i) => h("i" + (i < n ? ".on" : ""))));
    const showTrust = change => {
      const n = state.trust(T.who), box = pips(n), up = change > 0, f = aims.mouth, tall = root.dataset.shape === "tall", side = root.dataset.shape === "side";
      box.classList.add(up ? "up" : "down");
      T.pips.replaceWith(box);
      T.pips = box;
      const stamp = h("div.stamped-trust" + (up ? "" : ".down"), { "aria-hidden": "true" }, letters(`Trust ${up ? "+" : "-"}${Math.abs(change)}`));
      stamp.style.setProperty("--x", `${Math.max(12, Math.min(innerWidth - 190, f.x + (tall ? -90 : side ? -34 : 64)))}px`); stamp.style.setProperty("--y", `${f.y + (tall ? 34 : side ? 46 : 22)}px`);
      talkBox.append(stamp);
      setTimeout(() => stamp.remove(), TRUST_MS);
      live.textContent += ` Trust ${up ? "up" : "down"}: ${n} of 5.`;
      entry("news", icon("person"), h("p", null, `Trust ${up ? "up" : "down"}: ${n} of 5.`)).dataset.kind = up ? "cleared" : "bad";
    };
    const entry = (cls, ...kids) => {
      const n = h("div.say." + cls, null, kids);
      log.append(n);
      while (log.childElementCount > TRANSCRIPT_MAX) log.firstChild.remove();
      return n;
    };
    const inkOf = who => VOICE[who]?.ink || WHO[who]?.ink || "#1d1026";
    const keep = (who, text) => {
      const body = h("p", null, text), voice = VOICE[who];
      const n = who === "*" ? entry("narration", body) : voice ? entry("voice", h("b.who", null, voice.name), body) : entry(who === "you" ? "you" : "person", h("b.who", null, nameOf(who)), body);
      n.style.setProperty("--who", inkOf(who));
    };

    // ---- Drawing the balloons ----
    // Each is measured once, standing still; after that only its tail follows the speaker.
    const drawn = new Map();
    const trace = (el, b) => {
      const p = b.to && !T.dream && (b.to === "his" || aims.who === b.who) && aims[b.to], on = p && p.on;
      b.tx = on ? p.x : NaN; b.ty = on ? p.y : NaN;
      const d = SK.balloon.path(b.w, b.h, b.kind, hash(b.text), b.face ? { x: b.w + 36, y: b.h * .5 + 5, max: 30, gap: 5 } : on ? { x: p.x - b.x, y: p.y - b.y, max: { wide: 150, tall: 64, side: talkBox.classList.contains("minded") ? 50 : 130 }[root.dataset.shape] } : null);
      b.fall.setAttribute("d", d); b.body.setAttribute("d", d);
      if (on) { el.style.setProperty("--ox", `${p.x - b.x}px`); el.style.setProperty("--oy", `${p.y - b.y}px`); }
    };
    const measure = (el, b) => {
      el.style.animation = "none";
      const r = el.getBoundingClientRect(), face = b.face && b.face.getBoundingClientRect();
      if (!r.width) return;
      b.x = r.left; b.y = r.top; b.h = el.offsetHeight; b.w = face ? face.left - r.left - 34 : el.offsetWidth;
      trace(el, b);
      el.style.animation = "";
    };
    const balloon = (el, kind, text, { to = null, who = null, face = null } = {}) => {
      const fall = s("path", { class: "fall", transform: "translate(5 5)" }), body = s("path", { class: "body" }), b = { kind, text, to, who, face, fall, body };
      el.prepend(s("svg", { class: "shape", "aria-hidden": "true" }, fall, body));
      drawn.set(el, b);
      measure(el, b);
    };
    const aim = p => {
      aims.who = p.who;
      for (const k of ["mouth", "his"]) { aims[k].x = p[k].x; aims[k].y = p[k].y; aims[k].on = p[k].on; }
      if (!T || T.dream) return;
      for (const [el, b] of drawn) {
        if (!b.to) continue;
        const to = aims[b.to], on = to.on && (b.to === "his" || aims.who === b.who);
        if (on !== !Number.isNaN(b.tx) || on && Math.hypot(to.x - b.tx, to.y - b.ty) > 3) trace(el, b);
      }
    };
    // Where the words may go. On an upright phone they rest on whatever is below them.
    const layout = () => {
      root.dataset.shape = shapeOf();
      if (!T) return;
      const paper = modal?.kind === "phone" ? modal.box : null, tall = root.dataset.shape === "tall";
      if (paper) paper.style.animation = "none";
      // Long words take the empty ground below them rather than climb over his face, down to the button.
      let tallness = -14; if (tall) for (const n of T.said.children) if (n.offsetHeight) tallness += n.offsetHeight + 14;
      talkBox.style.setProperty("--room", `${!tall ? 0 : paper ? innerHeight - paper.getBoundingClientRect().top + 16 : T.head.hidden ? Math.max(100, innerHeight * .27 - Math.max(0, tallness - 80)) : T.head.offsetHeight + 4}px`);
      if (paper) paper.style.animation = "";
      const note = T.said.querySelector(".caption");
      talkBox.style.setProperty("--slips", root.dataset.shape === "wide" && note && T.head.hidden ? `${note.offsetTop + note.offsetHeight + 14}px` : "");
      // With the panel open there is a face where narration usually goes: it moves under their balloon, if that leaves room.
      const words = T.said.querySelector(".speech"), under = note && words && !T.head.hidden && root.dataset.shape === "wide" ? words.offsetTop + words.offsetHeight + 16 : 0, fits = under && under + note.offsetHeight < innerHeight - T.head.offsetHeight + 6;
      note?.classList.toggle("under", !!fits); note?.style.setProperty("--under", `${under}px`);
      for (const [el, b] of drawn) if (el.isConnected) measure(el, b); else drawn.delete(el);
      more();
    };
    addEventListener("resize", layout);
    const drop = (box, sel) => { for (const n of box.querySelectorAll(sel)) { drawn.delete(n); n.remove(); } };

    // ---- PoWBoT's head ----
    const more = () => { if (T) T.more.hidden = T.mode !== "ask" || T.lane.scrollHeight - T.lane.clientHeight - T.lane.scrollTop < 12; };
    const openHead = title => {
      const was = T.head.hidden;
      if (T.title !== title) { T.title = title; T.headline.replaceChildren(letters(title)); }
      T.head.hidden = false; talkBox.classList.add("minded");
      if (was) { drop(T.said, ".mine"); T.head.classList.remove("rise"); void T.head.offsetWidth; T.head.classList.add("rise"); }
    };
    const shutHead = () => { T.head.hidden = true; T.more.hidden = true; T.title = ""; talkBox.classList.remove("minded", "asking"); for (const n of T.lane.querySelectorAll(".choice")) drawn.delete(n); T.heads.replaceChildren(); T.choices.replaceChildren(); };

    // ---- One line at a time ----
    const lineNode = (who, text) => {
      const shown = h("span"), rest = h("span.rest"), voice = VOICE[who], body = h("p", null, shown, rest);
      let n, kind = null, to = null, cls = "", bits = [text];
      if (voice && !T.dream) {
        if (root.dataset.shape === "wide" && T.head.hidden) drop(T.said, ".caption");
        openHead("In your head"); talkBox.classList.remove("asking");
        n = h("div.thought" + (FALSE_FRIENDS.includes(who) ? ".off" : ""), null, SK.faces.art(who, voice.ink), h("b.who", null, voice.name), body);
        T.heads.append(n);
      } else {
        shutHead();
        if (T.dream) { drop(T.said, "*"); cls = "dreamt"; }
        else if (who === "*") { drop(T.said, ".caption, .mine"); T.said.querySelector(".speech")?.classList.add("past"); cls = "caption"; kind = "slip"; }
        else if (who === "you") { drop(T.said, ".mine, .caption"); T.said.querySelector(".speech")?.classList.add("past"); cls = "mine"; kind = "round"; to = "his"; }
        else { const old = T.said.querySelector(".mine"); drop(T.said, root.dataset.shape !== "wide" || old?.dataset.heard ? ".speech, .mine, .caption" : ".speech, .caption"); if (old) old.dataset.heard = 1; cls = "speech"; kind = "round"; to = "mouth"; }
        n = h("div.bal." + cls, null, cls === "speech" && h("b.who", null, nameOf(who)), body);
        T.said.append(n);
      }
      n.style.setProperty("--who", inkOf(who));
      if (kind) {
        bits = bitsOf(n, body, rest, text);
        rest.textContent = bits[0];
        balloon(n, kind, text, { to, who });
      } else rest.textContent = text;
      layout();
      if (voice && !T.dream) T.lane.scrollTop = T.lane.scrollHeight;
      return { n, shown, rest, bits, bit: 0, text: bits[0], at: 0 };
    };
    // Where the picture is small a long line comes in parts, broken only where a sentence ends.
    const bitsOf = (n, body, rest, text) => {
      const most = { tall: 5, side: 6, wide: 9 }[root.dataset.shape], fits = t => { rest.textContent = t; return body.offsetHeight / parseFloat(getComputedStyle(body).lineHeight) < most + .5; };
      if (fits(text)) return [text];
      const out = [];
      for (const one of text.match(/[^.!?…]+[.!?…]+[”’"')]*\s*|[^.!?…]+$/g) || [text]) { const last = out.at(-1); if (last !== undefined && fits(last + one)) out[out.length - 1] += one; else out.push(one); }
      return out.map(t => t.trim());
    };
    const typeTick = now => {
      raf = 0;
      const L = T?.typing;
      if (!L) return;
      L.at = Math.min(L.text.length, L.at + (now - L.last) * TYPE_CPS * (L.quick ? 1.6 : 1) / 1000);
      L.last = now;
      const k = Math.floor(L.at);
      L.shown.textContent = L.text.slice(0, k);
      L.rest.textContent = L.text.slice(k);
      if (k >= L.text.length) typed(); else raf = requestAnimationFrame(typeTick);
    };
    const type = () => { T.typing.last = performance.now(); if (calm()) typed(); else { cancelAnimationFrame(raf); raf = requestAnimationFrame(typeTick); } };
    const typed = () => {
      const L = T.typing;
      T.typing = null;
      cancelAnimationFrame(raf); raf = 0;
      L.shown.textContent = L.text; L.rest.textContent = "";
      T.part = L.bit < L.bits.length - 1 ? L : null;
      if (!T.part && T.i >= T.lines.length) spoken();
      else setFoot(null);
    };
    const nextPart = () => {
      const L = T.part;
      T.part = null; T.typing = L;
      L.text = L.bits[++L.bit]; L.at = 0; L.shown.textContent = ""; L.rest.textContent = L.text;
      layout(); type();
    };
    // A voice nobody has heard before stops the screen too, but this one was in here all along: the inside of PoWBoT's own
    // head, where every voice has a seat of its own, always the same one. The new one wakes and comes to the middle; "Listen"
    // sends it back to its seat. Whoever has been met can be called to the middle again. Sizes are shares of the head's width.
    const STAGE = 0.44, ROUND = 0.38;
    const skull = () => s("svg", { class: "skull", viewBox: "-100 -100 200 200", "aria-hidden": "true" }, s("path", { d: "M-46-86L-62-116M46-86L62-116" }), s("circle", { cx: -63, cy: -118, r: 8 }), s("circle", { cx: 63, cy: -118, r: 8 }),
      s("path", { d: "M-94-26Q-110-26-110 0T-94 26ZM94-26Q110-26 110 0T94 26Z" }), s("circle", { r: 98 }), s("circle", { class: "round", r: ROUND * 200 }));
    const meet = (who, then) => {
      const at = performance.now(), known = state.voices(), v = VOICE[who], middle = h("div.nv-middle"), words = h("div.nv-words"), all = SK.story.VOICES;
      let timer = 0;
      T.meet = null;
      const spot = id => { const a = all.indexOf(id) / all.length * Math.PI * 2; return [Math.sin(a) * ROUND, -Math.cos(a) * ROUND]; };
      const show = (id, first) => {
        const m = MEET[id], [x, y] = spot(id), art = SK.faces.art(id, VOICE[id].ink);
        box.dataset.voice = id;
        box.classList.toggle("first", first);
        box.classList.toggle("off", FALSE_FRIENDS.includes(id));
        for (const [k, to] of [["--who", VOICE[id].ink], ["--sx", `${(x / STAGE * 100).toFixed(1)}%`], ["--sy", `${(y / STAGE * 100).toFixed(1)}%`]]) box.style.setProperty(k, to);
        for (const k in seats) seats[k].setAttribute("aria-pressed", k === id);
        middle.replaceChildren(h("div.nv-lamp", null, h("i"), h("b")), h("div.nv-one", null, first && SK.faces.art(), art));
        words.replaceChildren(h("small", null, id === who ? "New voice in your head" : "You’ve met"), h("h2", null, letters(VOICE[id].name)), h("b", null, m.job), h("p", null, m.text));
        live.textContent = `${id === who ? "A new voice in your head" : "You’ve met"}: ${VOICE[id].name}. ${m.job}. ${m.text}`;
      };
      const seats = Object.create(null), row = all.map(id => {
        const [x, y] = spot(id), vars = { "--who": VOICE[id].ink, left: `${(50 + x * 100).toFixed(2)}%`, top: `${(50 + y * 100).toFixed(2)}%` };
        if (!known.includes(id)) return h("span.nv-seat", { "aria-hidden": "true", vars }, SK.faces.art());
        return seats[id] = h("button.nv-seat", { onclick: () => { if (!timer && box.dataset.voice !== id) show(id, false); }, "aria-label": VOICE[id].name, vars }, SK.faces.art(id, VOICE[id].ink), h("span", null, VOICE[id].name));
      });
      const listen = button("Listen", () => {
        if (timer || performance.now() - at < MEET_MS) return;
        if (calm()) return closeModal();
        box.classList.add("leaving");
        timer = setTimeout(closeModal, SEAT_MS);
      }, ".take");
      listen.addEventListener("keydown", e => { if (e.repeat) e.preventDefault(); });
      const box = openModal("nv", `A new voice in your head: ${v.name}`, [h("div.nv-head", null, skull(), h("div.nv-dots"), h("div.nv-seats", { role: "group", "aria-label": "Voices you’ve met" }, row), middle), h("div.nv-side", null, words, listen)],
      { closable: false, onclose() {
        clearTimeout(timer);
        if (!T) return;
        const row = entry("news", SK.faces.art(who, v.ink), h("p", null, h("b", null, `${v.name}.`), ` ${MEET[who].job}.`));
        row.dataset.kind = "voice"; row.style.setProperty("--who", v.ink);
        then();
      } });
      show(who, true);
      listen.focus({ preventScroll: true });
      call("onVoice", who);
    };
    // Something changes hands: the whole screen stops for it. The same moment every time, whatever the thing is. Behind a
    // thing received is a jagged burst; behind one given back, a plain round sun. The ring only shows as the panel closes.
    const burst = given => {
      const dots = s("pattern", { id: "gain-dots", width: 6, height: 6, patternUnits: "userSpaceOnUse", patternTransform: "rotate(45)" }, s("circle", { cx: 3, cy: 3, r: 1.7 }));
      const at = (r, k) => { const a = k * Math.PI / BURST.length; return `${(r * Math.sin(a)).toFixed(1)} ${(-r * Math.cos(a)).toFixed(1)}`; };
      const star = "M" + BURST.map((r, i) => `${at(r, i * 2 + (r % 5 - 2) * .22)}L${at(66 + r % 4 * 2, i * 2 + 1)}`).join("L") + "Z";
      const shape = (cls, k) => given ? s("path", { class: cls, d: star, transform: `scale(${k})` }) : s("circle", { class: cls, r: 88 * k });
      return s("svg", { class: "bang", viewBox: "-110 -110 220 220", "aria-hidden": "true" }, s("defs", null, dots), shape("edge", 1), shape("flat", 1), s("g", { fill: "url(#gain-dots)" }, shape("tone", 1)), shape("lit", .8), s("circle", { class: "ring", r: 104 }));
    };
    const hand = (sign, id) => {
      const item = SK.story.items[id], given = sign === "+", at = performance.now(), [name, rest] = item.name.split(", ");
      let timer = 0;
      const thing = h("div.thing", null, burst(given), SK.items.art(id));
      // The panel closes to a disc round the thing, and the disc goes where the thing goes: into the bag, or down to
      // the hands of whoever is having it back, in the part of the window the conversation leaves clear.
      const stow = () => {
        if (timer || performance.now() - at < GAIN_MS) return;
        if (calm()) return closeModal();
        const from = thing.getBoundingClientRect(), look = getComputedStyle(thing.querySelector(".bang")), x = from.left + from.width / 2, y = from.top + from.height / 2;
        const bag = T.bag.getBoundingClientRect();
        const [tx, ty] = given ? [bag.left + bag.width / 2, bag.top + bag.height / 2] : aims.mouth.on ? [aims.mouth.x, Math.min(innerHeight - 40, aims.mouth.y + 130)] : [innerWidth / 2, innerHeight * .72];
        const vars = { "--x": x, "--y": y, "--tx": tx, "--ty": ty, "--dx": tx - x, "--dy": ty - y, "--disc": Math.min(parseFloat(look.width), parseFloat(look.height)) * 108 / 220 };
        for (const v in vars) box.style.setProperty(v, `${vars[v].toFixed(1)}px`);
        box.classList.add("leaving");
        timer = setTimeout(closeModal, STOW_MS);
      };
      const take = button(given ? "Take it" : "Hand it over", stow, ".take", given && "bag");
      // Holding Enter to hurry the talk along does not also answer this.
      take.addEventListener("keydown", e => { if (e.repeat) e.preventDefault(); });
      const box = openModal("gain", `${given ? "You have been given" : "You hand back"}: ${item.name}`, [h("div.sky", null, h("div.rays"), h("div.dots")), thing,
        h("p.tag", { vars: { "--who": WHO[item.from].ink } }, given ? "From " : "Back to ", letters(nameOf(item.from))),
        h("div.plate", null, h("h2", null, letters(rest ? name + "," : name, true), rest && letters(rest, true)), h("div.strip", null, h("p", null, item.text), take))],
      { closable: false, onclose() {
        clearTimeout(timer);
        if (!T) return;
        const row = entry("news", SK.items.art(id), h("p", null, h("b", null, item.name + "."), given ? "" : " Handed back."));
        row.dataset.kind = "item";
        if (given && !calm()) { T.bag.addEventListener("animationend", () => T?.bag.classList.remove("got"), { once: true }); T.bag.classList.add("got"); }
        if (T.i < T.lines.length) nextLine(); else spoken();
      } });
      box.classList.toggle("back", !given);
      live.textContent = `${given ? "You have been given" : "You hand back"}: ${item.name}. ${item.text}`;
      take.focus({ preventScroll: true });
      call("onItem", id, given);
    };
    const nextLine = () => {
      if (T.lines[T.i][0] === "+" || T.lines[T.i][0] === "-") return hand(...T.lines[T.i++]);
      if (T.meet && T.meet === T.lines[T.i][0]) return meet(T.meet, nextLine);
      const dreamt = mind.on;
      mind.show(T.who === "ziada" ? state.node : null, T.i + 1);
      // The eyes open on her face, with nothing in front of it until it is sharp, or until somebody presses on.
      if (dreamt && !mind.on && !calm()) return pause(nextLine, WAKE_MS);
      const [who, text, mood] = T.lines[T.i++];
      if (mood) T.moods[who] = mood;
      keep(who, text);
      const L = T.typing = lineNode(who, text);
      L.quick = who === "*";
      live.textContent = who === "*" ? text : `${VOICE[who]?.name || nameOf(who)}: ${text}`;
      call("onLine", who, text, T.moods[who] || "neutral");
      setFoot(null);
      if (!T.dream) tip("tap", coarse.matches ? "Tap anywhere to hear what comes next." : "Click anywhere, or press Space, to hear what comes next.");
      type();
    };
    // A beat before what comes next. A press skips it.
    const pause = (then, ms) => { T.mode = "beat"; T.after = then; T.beat = setTimeout(resume, ms); };
    const resume = () => { clearTimeout(T.beat); mind.finish(); T.mode = "line"; T.after(); };
    // The one button that always does the next thing.
    const setFoot = label => {
      T.next.hidden = label === false;
      if (label !== false) T.next.replaceChildren(h("span", null, label || "Continue"), icon("next"));
    };
    // Said once ever, by whoever is new to this.
    const tip = (key, text) => {
      if (prefs.tips.includes(key)) return;
      prefs.tips.push(key); savePrefs();
      talkBox.append(T.tip = h("p.tip", { role: "note", "data-for": key }, text));
    };
    const untip = () => { T.tip?.remove(); T.tip = null; };
    // What has just been written down: a slip of paper by the name, which folds itself into the journal.
    const slip = ([kind, title, text]) => {
      entry("news", icon(TOAST_ICON[kind]), h("p", null, h("b", null, title), " ", text)).dataset.kind = kind;
      live.textContent += ` ${title}. ${text}`;
      const n = h("div.noted", { "data-kind": kind, "aria-hidden": "true" }, kind === "onboard" ? sticker(true) : icon(TOAST_ICON[kind]), h("p", null, h("b", null, title), text && ` ${text}`)), t = T;
      T.slips.append(n);
      setTimeout(() => {
        if (kind !== "onboard") count(unread + 1);
        if (T !== t || calm()) return n.remove();
        const a = n.getBoundingClientRect(), b = T.book.getBoundingClientRect();
        n.style.setProperty("--dx", `${b.left + b.width / 2 - a.left - a.width / 2}px`); n.style.setProperty("--dy", `${b.top + b.height / 2 - a.top - a.height / 2}px`);
        n.classList.add(kind === "onboard" ? "fade" : "fold");
        setTimeout(() => n.remove(), 360);
      }, SLIP_MS);
    };
    const spoken = () => {
      for (const row of T.news.splice(0)) slip(row);
      const node = T.node;
      if (node.ask && T.meet) return meet(T.meet, ask);
      if (node.ask) return ask();
      T.mode = "wait";
      setFoot(node.phone ? "Look at the phone" : node.go && node.go !== "end" ? "Continue" : "Leave the conversation");
    };
    const goesTo = i => SK.story.files[T.who]?.nodes[state.node]?.ask?.[i]?.go;
    const isAct = text => /^\[.*\]$/.test(text);
    const ask = () => {
      const rows = state.options();
      T.mode = "ask";
      T.sel = -1;
      setFoot(false); untip();
      if (!rows.length) rows.push({ i: -1, text: "[Leave]", voice: null, seen: false, need: null, locked: null });
      T.rows = rows.map((r, k) => {
        const v = r.voice && VOICE[r.voice], act = isAct(r.text), face = v && SK.faces.art(r.voice, v.ink);
        const need = r.locked ? (r.locked.note ? `Needs: ${noteTitle(r.locked.note)}` : `Needs more trust: ${r.locked.trust} of 5`) : null;
        const hint = r.locked?.note && SK.story.notes[r.locked.note]?.hint;
        const b = h("button.choice" + (r.locked ? ".locked" : "") + (r.seen ? ".seen" : "") + (v ? ".voiced" : "") + (act ? ".act" : ""), { onclick: () => pick(k), "aria-disabled": r.locked ? "true" : null, vars: v ? { "--who": v.ink } : null },
          h("span.num", { "aria-hidden": "true" }, r.locked ? icon("lock") : r.seen ? icon("tick") : String(k + 1)),
          h("span.txt", null, v && h("b.who", null, `${v.name} wants to say`), act ? r.text.slice(1, -1) : r.text,
            need && h("small", null, need, hint && h("span", null, ` ${hint}`)), !r.locked && r.need && h("small.known", null, icon("book"), `You know this: ${noteTitle(r.need)}`), r.seen && say(" (asked before)")), face);
        return { ...r, b, face };
      });
      openHead("What do you say?");
      talkBox.classList.add("asking");
      T.lane.classList.toggle("alone", !T.heads.childElementCount);
      T.choices.classList.toggle("many", T.rows.length > 5);
      T.choices.replaceChildren(...T.rows.map(r => r.b));
      if (!T.dream) {
        for (const r of T.rows) if (r.face) balloon(r.b, "round", r.text, { face: r.face });
        tip("ask", "Pick one. A wrong answer costs trust, and you can always come back and put it right.");
        if (T.tip) T.choices.prepend(T.tip);
      }
      layout();
      // The last thing a voice said stays in sight above the first answers.
      T.lane.scrollTop = T.lane.scrollHeight - T.lane.clientHeight > 0 && T.choices.offsetTop > T.lane.clientHeight * .5 ? T.choices.offsetTop - T.lane.clientHeight * .4 : 0;
      T.choices.focus({ preventScroll: true });
      more();
    };
    const choose = k => {
      const n = T.rows.length;
      T.sel = (k + n) % n;
      T.rows[T.sel].b.focus({ preventScroll: true });
      T.rows[T.sel].b.scrollIntoView({ block: "nearest" });
    };
    const pick = k => {
      const r = T?.mode === "ask" && T.rows[k];
      if (!r) return;
      if (r.locked) {
        r.b.classList.remove("no"); void r.b.offsetWidth; r.b.classList.add("no");
        live.textContent = r.locked.note ? `Locked. Needs ${noteTitle(r.locked.note)}` : `Locked. Needs trust ${r.locked.trust}`;
        return;
      }
      const dream = T.dream, act = isAct(r.text), then = () => {
        const last = r.i < 0 || goesTo(r.i) === "end", text = act ? r.text.slice(1, -1) : r.text;
        untip(); shutHead();
        if (!dream && !last) {
          // Picking it was reading it: it isn't shown a second time, only kept in the read-back.
          drop(T.said, ".mine, .caption, .speech");
          if (act) entry("narration", h("p", null, text)); else { keep("you", text); T.echo = r.text; }
        }
        if (r.i < 0) { state.leave(); return finish(); }
        play(state.choose(r.i));
      };
      if (dream || calm()) return then();
      // The one picked stays lit where it is while he says it, and the rest of them go.
      T.mode = "said";
      T.head.classList.add("chosen-one"); r.b.classList.add("said-it");
      if (!act) call("onLine", "you", r.text, "neutral");
      const t = T;
      setTimeout(() => { if (T === t) { T.head.classList.remove("chosen-one"); then(); } }, PICK_MS);
    };
    const play = node => {
      if (T.paying) { T.paying = false; root.classList.remove("paying"); }
      if (!node) return finish();
      T.node = node;
      T.mode = "line";
      T.i = 0;
      T.lines = node.say || [];
      T.meet = node.meet; T.part = null;
      heading();
      // A node that opens by repeating the choice just taken has already been said.
      if (T.echo && T.lines[0]?.[0] === "you" && T.lines[0][1] === T.echo) T.lines = T.lines.slice(1);
      T.echo = null;
      if (node.cam) call("onCam", node.cam);
      setFoot(null);
      T.next.focus({ preventScroll: true });
      if (T.lines.length) nextLine(); else spoken();
    };
    const advance = () => {
      if (!T || modal) return;
      if (T.mode === "beat") return resume();
      if (T.typing) return typed();
      untip();
      if (T.part) return nextPart();
      if (T.mode === "line" && T.i < T.lines.length) return nextLine();
      if (T.mode !== "wait") return;
      const node = T.node;
      if (node.phone) return phone(node.phone);
      play(state.go(node.go || "end"));
    };
    const finish = () => {
      if (!T) return;
      const t = T;
      cancelAnimationFrame(raf); raf = 0; clearTimeout(t.beat);
      T = null;
      drawn.clear();
      mind.show(null);
      root.classList.remove("paying", "talking");
      talkBox.hidden = true; talkBox.classList.remove("minded", "asking", "dreaming");
      talkBox.replaceChildren();
      guard();
      for (const row of t.news) toast(...row);
      call("onTalk", null);
      t.done();
    };
    // Whose panel this is. Until PoWBoT's eyes are on, nobody else is there: it is dreaming.
    const DREAM = { name: "PoWBoT", role: "", ink: "#120c10" };
    const heading = () => {
      const p = T.who === "ziada" && SK.mind.dreams(state.node) ? DREAM : WHO[T.who] || { name: T.who, role: "" };
      if (T.whose === p) return;
      if (T.dream && p !== DREAM) T.said.replaceChildren();
      T.whose = p; T.dream = p === DREAM;
      talkBox.classList.toggle("dreaming", T.dream);
      T.name.style.setProperty("--who", p.ink);
      T.id.replaceChildren(h("h2", null, letters(p.name)), h("p", null, !T.dream && pennant(T.who), h("span", null, p.role)));
      talkBox.setAttribute("aria-label", T.dream ? "PoWBoT is dreaming" : `Talking to ${p.name}`);
      if (!T.dream) log.append(h("h3.with", null, `With ${p.name}`));
    };
    const talk = (who, node) => new Promise(done => {
      if (!node) return done();
      if (T) finish();
      const trader = SK.story.TRADERS.includes(who);
      T = { who, done, news: [], moods: {}, rows: [], lines: [], typing: null, part: null, mode: "line", echo: null, dream: false, title: "", tip: null };
      T.pips = trader ? pips(state.trust(who)) : h("span");
      T.id = h("div.id");
      T.name = h("div.nameplate", null, T.id, trader && h("div.trust", null, h("span", { "aria-hidden": "true" }, "Trust"), T.pips));
      T.said = h("div.said", { "aria-hidden": "true" });
      T.heads = h("div.heads", { "aria-hidden": "true" });
      T.choices = h("div.choices", { role: "group", "aria-label": "What you can say", tabindex: "-1" });
      T.lane = h("div.lane", { onscroll: more }, T.heads, T.choices);
      T.more = h("button.more", { hidden: true, onclick: () => T.lane.scrollBy({ top: T.lane.clientHeight * .7, behavior: calm() ? "auto" : "smooth" }) }, h("span", null, "More below"), icon("down"));
      T.headline = h("h3.headline");
      T.head = h("div.inhead", { hidden: true }, T.headline, T.lane, T.more);
      T.next = h("button.next", { onclick: advance });
      T.book = bookButton();
      T.bag = bagButton();
      T.slips = h("div.slips");
      talkBox.replaceChildren(T.name, T.said, T.slips, T.head, T.next, h("div.tools", null, h("button.tool", { onclick: () => script(), "aria-label": "Read back what’s been said", title: "Read back (R)" }, icon("script")), musicButton(), T.bag, T.book, state.has("story.awake") && h("button.tool.leave", { onclick: () => leaveTalk(), "aria-label": "Leave this conversation", title: "Leave (Esc)" }, icon("close"))));
      talkBox.hidden = false; root.classList.add("talking");
      layout(); guard();
      placeBox.hidden = true; call("onTalk", who);
      play(node);
    });

    // ---- Modals ----
    const openModal = (kind, label, content, { closable = true, onclose = null } = {}) => {
      if (modal) closeModal();
      const back = document.activeElement;
      const box = h("div.modal." + kind, { role: "dialog", "aria-modal": "true", "aria-label": label, tabindex: "-1" }, content, closable && h("button.tool.shut", { onclick: () => closeModal(), "aria-label": "Close", title: "Close (Esc)" }, icon("close")));
      modal = { kind, box, back, closable, onclose };
      layer.replaceChildren(box);
      layer.hidden = false;
      guard();
      box.focus({ preventScroll: true });
      return box;
    };
    const closeModal = () => {
      if (!modal) return;
      const m = modal;
      modal = null;
      layer.hidden = true;
      layer.replaceChildren();
      guard();
      m.onclose?.();
      if (m.back?.isConnected) m.back.focus({ preventScroll: true });
    };
    layer.addEventListener("pointerdown", e => { if (e.target === layer && modal?.closable) closeModal(); });

    // ---- Reading back ----
    const script = () => {
      const page = h("div.sheet", { tabindex: "0" }, log);
      openModal("script", "What’s been said", [h("header", null, h("h2", null, letters("What’s been said"))), page]);
      page.scrollTop = page.scrollHeight;
      page.focus({ preventScroll: true });
    };

    // ---- The phone ----
    const finger = cls => s("svg", { class: "finger " + cls, viewBox: "0 0 46 150", "aria-hidden": "true" }, [0, 1, 2, 3].map(i => s("g", { transform: `translate(${i === 0 || i === 3 ? 5 : 0} ${i * 37})` }, s("path", { d: "M46 3H20Q4 3 4 18T20 33H46Z" }), s("path", { d: "M22 4V32M35 4V32" }))));
    const screen = {};
    const phone = p => {
      T.mode = "phone";
      const face = h("div.screen"), out = name => { closeModal(); play(state.go(p[name] || p.done || p.good || p.paid || "end")); };
      untip(); shutHead();
      openModal("phone", "Your phone", [finger("left"), finger("right"), h("div.device", null, h("i.ear"), face, h("i.home"))], { closable: false });
      T.paying = true; root.classList.add("paying");
      screen[p.kind](p, face, out);
      layout();
    };
    const swap = (face, ...kids) => { face.replaceChildren(); add(face, kids); face.scrollTop = 0; modal.box.focus({ preventScroll: true }); };
    const sats = n => n.toLocaleString("en-GB");

    screen.invoice = (p, face, out) => {
      const short = p.sats > state.sats;
      const ticket = () => h("dl.ticket", null, h("div", null, h("dt", null, "Pay to"), h("dd.big", null, p.to)), h("div", null, h("dt", null, "For"), h("dd", null, p.for)),
        h("div.sum", null, h("dt", null, "Amount"), h("dd", null, h("strong", null, sats(p.sats)), h("span", null, p.sats === 1 ? "sat" : "sats"))), h("div.fee", null, h("dt", null, "Network fee"), h("dd", null, "about 1 sat or less")));
      const odd = () => !p.ok && h("div.odd", null, h("b", null, "What was odd"), h("p", null, p.odd));
      const stamped = (cls, word) => h("div.stamped", null, ticket(), h("div.stamp." + cls, null, letters(word)));
      const refuse = () => {
        swap(face, stamped("no", "Refused"), h("p.lead", null, p.ok ? "Nothing left your wallet. An invoice is only a request." : "Good. Nothing left your wallet."), odd(), button("Put the phone away", () => out("refused"), ".wide"));
        live.textContent = `Refused. ${p.ok ? "" : p.odd}`;
      };
      const pay = () => {
        state.pay(p.sats);
        const hops = [[24, 150], [92, 104], [150, 142], [210, 84], [276, 118]], path = "M" + hops.map(q => q.join(" ")).join("L");
        const bolt = s("g", { class: "bolt" }, s("path", { d: ICON.bolt, transform: "scale(2) translate(-12 -12)" }));
        const net = s("svg", { class: "net", viewBox: "0 0 300 200", role: "img", "aria-label": "The payment hops from node to node to reach the other phone" }, s("path", { class: "faint", d: "M24 150L60 60L150 40L210 84M92 104L60 60M150 142L210 170L276 118M150 40L276 118M92 104L150 40" }), s("path", { class: "faint", d: path }), s("path", { class: "run", d: path, pathLength: 1 }),
          [[60, 60], [150, 40], [210, 170]].map(q => s("circle", { class: "dot", cx: q[0], cy: q[1], r: 6 })), hops.map((q, i) => s("circle", { class: i === 0 || i === 4 ? "dot end" : "dot on", cx: q[0], cy: q[1], r: i === 0 || i === 4 ? 14 : 8 })), bolt);
        swap(face, h("p.lead", null, `Sending ${sats(p.sats)} sats…`), net, h("p.under", null, h("span", null, "You"), h("span", null, p.to)));
        const done = () => {
          if (gone || !face.isConnected) return;
          swap(face, stamped("yes", "Paid"), h("p.lead", null, `${sats(p.sats)} sats reached ${p.to}. Nobody can call it back, and that includes you.`), odd(), h("p.left", null, `${sats(state.sats)} sats left`), button("Put the phone away", () => out("paid"), ".wide"));
          live.textContent = `Paid ${sats(p.sats)} sats. ${p.ok ? "" : p.odd}`;
        };
        if (calm()) { bolt.setAttribute("transform", "translate(276 118)"); net.classList.add("still"); return void setTimeout(done, 700); }
        const run = net.querySelector(".run"), len = run.getTotalLength(), t0 = performance.now();
        const step = now => {
          if (gone || !face.isConnected) return;
          const t = Math.min(1, (now - t0) / SEND_MS), q = run.getPointAtLength(len * t);
          bolt.setAttribute("transform", `translate(${q.x} ${q.y})`);
          run.setAttribute("stroke-dasharray", `${t} 2`);
          if (t < 1) requestAnimationFrame(step); else done();
        };
        requestAnimationFrame(step);
      };
      swap(face, h("h3", null, icon("bolt"), "Lightning invoice"), ticket(), h("p.left", null, short ? `You have ${sats(state.sats)} sats. That is not enough to pay this.` : `You have ${sats(state.sats)} sats. Read every line first. A payment cannot be undone.`),
        h("div.pair", null, button("Refuse", refuse, ".red", "close"), (() => { const b = button("Pay", pay, ".green", "bolt"); b.disabled = short; return b; })()));
      live.textContent = `Invoice. Pay to ${p.to}, for ${p.for}, ${sats(p.sats)} sats.`;
    };

    const WORDS = ["baobab", "lantern", "kiosk", "cassava", "tailor", "papaya", "sandal", "teapot", "charcoal", "thimble", "doorstep", "drumbeat"];
    const KEEP = [
      { ic: "paper", t: "On paper, in two safe places", good: true, r: "Fire, flood or a thief can take one. The other still opens your savings. No screen has ever seen the words." },
      { ic: "photo", t: "A photo on this phone", r: "The photo is copied to an account online, and to anyone who ever repairs or steals the phone. Whoever can see it can take everything." },
      { ic: "mail", t: "An email to yourself", r: "Now the words sit on somebody else’s computer for years. One guessed password and the coins are gone, quietly, at night." },
      { ic: "person", t: "The helpful stranger who offered to look after them", r: "The stranger says thank you. The balance says zero. Nobody honest ever asks for these words." }
    ];
    screen.words = (p, face, out) => {
      const choose = k => {
        swap(face, h("div.stamp." + (k.good ? "yes" : "no"), null, letters(k.good ? "Safe" : "Exposed")), h("p.chosen" + (k.good ? ".good" : ""), null, icon(k.ic), k.t), h("p.lead", null, k.r), !k.good && h("p.left", null, "If this ever happens for real, make a new wallet and move the coins at once. These words were only an example."), button("Put the phone away", () => out(k.good ? "good" : "poor"), ".wide"));
        live.textContent = k.r;
      };
      swap(face, h("h3", null, icon("key"), "Your twelve words"), h("div.words", null, h("p.example", null, "Example only. Real words are never shown to anyone."), h("ol", null, WORDS.map((w, i) => h("li", null, h("i", null, String(i + 1)), w)))),
        h("p.left", null, "Whoever has the words has the coins. Where do you keep them?"), h("div.keep", null, KEEP.map(k => h("button", { onclick: () => choose(k) }, icon(k.ic), h("span", null, k.t)))));
    };

    screen.locks = (p, face, out) => {
      const names = ["Red key", "Blue key", "Gold key"], cols = ["#e8402a", "#3f8fe0", "#ffb52e"], turned = [false, false, false];
      let lost = -1, step = 0;
      const text = h("p.lead", { "aria-live": "polite" }), foot = h("div");
      const lock = i => s("g", { class: "padlock", transform: `translate(${62 + i * 68} 118)` }, s("path", { class: "shackle", d: "M-13 2V-12A13 13 0 0 1 13 -12V2" }), s("rect", { x: -20, y: 0, width: 40, height: 34, rx: 4, fill: cols[i] }), s("path", { class: "hole", d: "M0 11v11" }));
      const locks = [0, 1, 2].map(lock), box = s("svg", { class: "chest", viewBox: "0 0 260 206", role: "img", "aria-label": "A savings box with three padlocks" },
        s("g", { class: "inside" }, s("path", { class: "rays", d: "M130 92L60 20M130 92L95 8M130 92L130 2M130 92L165 8M130 92L200 20" }), [70, 100, 130, 160, 190].map((x, i) => s("circle", { cx: x, cy: 88 - i % 2 * 9, r: 17 }))),
        s("rect", { class: "wood", x: 14, y: 92, width: 232, height: 106 }), s("path", { class: "grain", d: "M14 128H246M14 164H246M34 92V198M226 92V198" }), s("g", { class: "lid" }, s("path", { class: "wood", d: "M8 94V72Q8 44 40 44H220Q252 44 252 72V94Z" }), s("path", { class: "grain", d: "M34 46V94M226 46V94M60 68H200" })), locks);
      const keys = names.map((n, i) => h("button.keybtn", { onclick: () => tap(i), vars: { "--key": cols[i] } }, icon("key"), h("b", null, n), h("span")));
      const draw = () => {
        const open = turned.filter(Boolean).length >= 2;
        box.classList.toggle("open", open);
        locks.forEach((l, i) => { l.classList.toggle("turned", turned[i]); l.classList.toggle("lost", i === lost); });
        keys.forEach((k, i) => { k.disabled = i === lost; k.setAttribute("aria-pressed", turned[i]); k.lastChild.textContent = i === lost ? "Lost" : step === 1 ? "Lose this one" : turned[i] ? "Turned" : "Turn it"; });
        const n = turned.filter(Boolean).length;
        text.textContent = step === 1 ? "Now something goes wrong. Choose a key to lose." : step === 0
          ? n === 0 ? "Any two of the three keys open this box. Try one." : n === 1 ? "One key turned, and the box stays shut. A thief with one key gets nothing. Try another." : "Two keys, and it opens. No keyholder can empty it alone."
          : n === 0 ? `The ${names[lost].toLowerCase()} is at the bottom of a river. Try the two that are left.` : n === 1 ? "One turned. One more." : "Still open. Losing one key lost you nothing. Move the savings to three fresh keys soon, so you have a spare again.";
        foot.replaceChildren(...(open && step === 0 ? [button("Now lose a key", () => { step = 1; turned.fill(false); draw(); }, ".wide")] : open ? [button("Put the phone away", () => out("done"), ".wide")] : []));
      };
      const tap = i => {
        if (step === 1) { lost = i; step = 2; } else turned[i] = !turned[i];
        draw();
      };
      swap(face, h("h3", null, icon("lock"), "Two of three"), box, text, h("div.keys", null, keys), foot);
      draw();
    };

    screen.sign = (p, face, out) => {
      const MESSAGE = p.text || "I am PoWBoT, and I am standing on this stage.", SIG = "3f9a 71c4 e02b 88d6 5ac1 0e7f b293 46fd", bar = h("i");
      let t0 = 0, held = 0;
      const card = (title, sig, ok) => h("div.sig" + (ok ? ".good" : ".poor"), null, h("b", null, title), h("p.msg", null, `“${MESSAGE}”`), h("p.code", null, sig), h("p.verdict", null, icon(ok ? "tick" : "close"), ok ? "Matches the published key" : "Does not match the published key"));
      const head = other => s("svg", { class: "face" + (other ? " other" : ""), viewBox: "-20 -18 40 31", "aria-hidden": "true" }, botHead());
      const signed = () => {
        swap(face, h("h3", null, icon("key"), "Check the signature"), head(false), card("PoWBoT signed", SIG, true), h("p.left", null, "The matching public key was printed, with a date, before anyone here had heard of Golden Block."), button("Ask the Other One to sign", other, ".wide"));
        live.textContent = "Signed. It matches the published key.";
      };
      const other = () => {
        swap(face, h("h3", null, icon("key"), "Check the signature"), head(true), card("The Other One signed", "tru5 tthe bloc ktru stth ebl0 ck!! ----", false), h("p.lead", null, "Same shell, same coin, same smile. A face can be painted on. The key cannot."), button("Hold up the phone", () => out("done"), ".wide"));
        live.textContent = "The Other One’s signature does not match the published key.";
      };
      const stop = () => { t0 = 0; cancelAnimationFrame(held); bar.style.transform = "scaleX(0)"; };
      const tick = now => {
        if (gone || !t0 || !face.isConnected) return;
        const t = Math.min(1, (now - t0) / HOLD_MS);
        bar.style.transform = `scaleX(${t})`;
        if (t < 1) held = requestAnimationFrame(tick); else signed();
      };
      const start = () => { if (t0) return; t0 = performance.now(); held = requestAnimationFrame(tick); };
      const hold = h("button.btn.wide.hold", { onpointerdown: e => { if (e.button === 0) start(); }, onpointerup: stop, onpointerleave: stop, onpointercancel: stop, onblur: stop, oncontextmenu: e => e.preventDefault(),
        onkeydown: e => { if (e.key === " " || e.key === "Enter") { e.preventDefault(); e.stopPropagation(); start(); } }, onkeyup: e => { if (e.key === " " || e.key === "Enter") { e.preventDefault(); stop(); } },
        // A click with no press behind it comes from a screen reader or a switch, which cannot hold.
        onclick: e => { if (e.detail === 0 && !t0) signed(); } }, bar, icon("key"), h("span", null, "Hold to sign"));
      swap(face, h("h3", null, icon("key"), "Sign with your key"), head(false), h("div.sig", null, h("b", null, "Message"), h("p.msg", null, `“${MESSAGE}”`)), h("p.lead", null, "Your private key was made the first time you were switched on. It has never left you, and it is not leaving now."), h("p.left", null, "Hold the button until the bar is full."), hold);
    };

    // ---- Journal ----
    let page = "notes";
    const parts = v => (Array.isArray(v) ? v : [v]).filter(x => typeof x === "string" && x).map(x => h("p", null, x));
    const PAGES = {
      notes: { name: "Notes", make() {
        const rows = state.notes(), total = Object.keys(SK.story.notes).length;
        return [h("p.count", null, rows.length ? `${rows.length} of ${total} things you can now say and mean.` : "Nothing yet. Every trader knows something you don’t. Ask, and it is written here."),
          h("div.cards", null, rows.map(n => h("article.note", null, h("h4", null, n.title), parts(n.text ?? n.card ?? n.body), parts(n.more), n.from && h("p.from", null, `From ${nameOf(n.from)}`))))];
      } },
      blocks: { name: "Bad blocks", make() {
        const rows = state.blocks(), order = { fixed: 0, open: 1, cleared: 2 }, tag = { open: "Not verified", fixed: "Corrected. Go and own it", cleared: "Cleared" };
        return [h("p.count", null, rows.length ? "Things you said that did not verify." : "None. You haven’t said anything untrue yet. The day is young."),
          h("div.cards", null, rows.sort((a, b) => order[a.state] - order[b.state]).map(b => { const lead = b.state === "cleared" ? b.why || b.lead : b.state === "fixed" ? b.fixed || b.why || b.lead : b.lead; return h("article.block." + b.state, null, h("span.tag", null, icon({ open: "close", fixed: "key", cleared: "tick" }[b.state]), tag[b.state]), h("h4", null, `“${blockClaim(b.id)}”`), b.to && h("p.from", null, `You told ${nameOf(b.to)}`), parts(lead)); }))];
      } },
      voices: { name: "Voices", make() {
        const met = state.voices();
        return [h("p.count", null, met.length ? "The voices in PoWBoT’s head that you’ve met so far." : "It’s quiet in here. So far."),
          h("div.cards", null, met.map(v => h("article.voice-card", { vars: { "--who": VOICE[v].ink } }, SK.faces.art(v, VOICE[v].ink), h("div", null, h("h4", null, VOICE[v].name), h("b", null, MEET[v].job), h("p", null, MEET[v].text)))))];
      } },
      traders: { name: "Traders", make() {
        return [h("p.count", null, `${state.count} of 7 stalls take bitcoin.`), h("div.cards", null, SK.story.TRADERS.map(id => {
          const w = WHO[id], met = state.has("met." + id) || state.has("onboard." + id), lit = state.has("onboard." + id);
          return h("article.trader" + (lit ? ".lit" : ""), { vars: { "--who": w.ink } }, sticker(lit), h("div", null, h("h4", null, w.name, pennant(id)), h("p.sells", null, `${w.sells}, ${w.where}`), pips(state.trust(id)), h("p", null, lit || met ? w.carries : "You have not spoken yet."), lit && button("Watch the clips", () => videos(id), ".small", "film")));
        }))];
      } }
    };
    const notebook = (which = page) => {
      if (cover) return;
      page = PAGES[which] ? which : "notes";
      count(0);
      const sheet = h("div.sheet", { tabindex: "0", role: "tabpanel" });
      const tabs = Object.keys(PAGES).map(id => h("button.tab", { role: "tab", onclick: () => show(id) }, PAGES[id].name, id === "blocks" && (() => { const n = state.blocks().filter(b => b.state !== "cleared").length; return n > 0 && h("i", null, String(n)); })()));
      const show = id => { page = id; tabs.forEach((t, i) => t.setAttribute("aria-selected", Object.keys(PAGES)[i] === id)); sheet.replaceChildren(); add(sheet, PAGES[id].make()); sheet.scrollTop = 0; };
      openModal("notebook", "Journal", [h("header", null, h("h2", null, letters("Journal"))), h("div.tabs", { role: "tablist" }, tabs), sheet]);
      show(page);
    };

    // ---- What PoWBoT carries: kept apart from the notebook, because a pie does not go in a book ----
    const bag = () => {
      if (cover) return;
      const rows = state.items();
      openModal("bag", "Inventory", [h("header", null, h("h2", null, letters("Inventory")), h("p.purse", null, icon("coin"), h("b", null, sats(state.sats)), " sats")),
        h("div.sheet", { tabindex: "0" }, rows.length ? h("div.shelf", null, rows.map(i => h("article.item", null, SK.items.art(i.id), h("h4", null, i.name), h("p", null, i.text), h("p.from", null, `From ${nameOf(i.from)}`)))) : h("p.count", null, "Your hands are empty."))]);
    };

    // ---- Stall screens ----
    const DATE = new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" });
    const niceDate = d => DATE.format(new Date(d + "T00:00:00Z"));
    const length = n => n ? `${Math.floor(n / 60)}:${String(Math.round(n % 60)).padStart(2, "0")}` : "";
    const videos = which => {
      const V = SK.videos, all = which === "all", C = V.COUNTRIES;
      if (!all && !C.some(c => c.id === which)) which = C.find(c => c.country === which)?.id;
      if (!which) return;
      let country = which, project = null, current = null, film = null;
      const mine = C.find(c => c.id === which), stage = h("div.stage"), about = h("div.about"), filters = h("div.filters"), rows = h("div.rows", { tabindex: "-1" });
      const drop = () => { if (!film) return; film.pause(); film.removeAttribute("src"); film.load(); film = null; call("onVideo", false); };
      // The three latest of a country are open to anyone; the rest open when its trader takes bitcoin.
      const open = () => {
        const out = { clips: [], shut: [] };
        for (const c of C) {
          if (country !== "all" && c.id !== country) continue;
          const list = V.list(c.id), lit = state.has("onboard." + c.id);
          out.clips.push(...(lit ? list : list.slice(0, LATEST)));
          if (!lit && list.length > LATEST) out.shut.push([c, list.length - LATEST]);
        }
        out.clips.sort((a, b) => a.date < b.date ? 1 : a.date > b.date ? -1 : 0);
        return out;
      };
      const poster = clip => {
        drop();
        stage.replaceChildren(h("button.poster", { onclick: () => start(clip), "aria-label": `Play ${clip.merchant}` }, h("span.pbtn", null, icon("play")), h("b", null, clip.merchant), h("span", null, `${clip.project}, ${clip.country}`)));
      };
      // A private preview may refuse every outside video. That is the page's doing, not the server's, and trying again won't help.
      let walled = false;
      document.addEventListener("securitypolicyviolation", e => { if (/^media-src/.test(e.effectiveDirective || e.violatedDirective) && /^https?:/.test(e.blockedURI)) { walled = true; if (film) failed(current); } });
      const failed = clip => {
        drop();
        const [why, how] = walled ? ["Clips can't play in this preview", "This page isn't allowed to show videos from other websites. You can watch it where it was first posted."] : ["This clip did not load", "It lives on a public Nostr media server, and that server did not answer. Try again, or watch it where it was first posted."];
        stage.replaceChildren(h("div.fail", { role: "alert" }, h("b", null, why), h("p", null, how), h("div.pair", null, !walled && button("Try again", () => start(clip)), h("a.btn", { href: clip.post, target: "_blank", rel: "noopener noreferrer" }, icon("out"), h("span", null, "Open the post")))));
      };
      const start = clip => {
        drop();
        const v = film = h("video", { controls: true, playsinline: true, preload: "none", width: clip.w, height: clip.h, "aria-label": `${clip.merchant}, ${clip.project}` });
        const wait = h("p.wait", null, "Fetching the clip…");
        v.addEventListener("error", () => { if (film === v) failed(clip); });
        v.addEventListener("playing", () => { wait.remove(); call("onVideo", true); });
        for (const e of ["pause", "ended"]) v.addEventListener(e, () => { if (film === v) call("onVideo", false); });
        v.src = clip.video;
        stage.replaceChildren(v, wait);
        v.play().catch(e => { if (film === v && e.name !== "AbortError" && e.name !== "NotSupportedError") wait.remove(); });
      };
      const select = (clip, playing) => {
        current = clip;
        about.replaceChildren(h("h3", null, clip.merchant), h("p", null, `${clip.project}, ${clip.country}. ${niceDate(clip.date)}${clip.duration ? `, ${length(clip.duration)}` : ""}.`), h("a", { href: clip.post, target: "_blank", rel: "noopener noreferrer" }, icon("out"), "See the original post"));
        for (const r of rows.querySelectorAll(".clip")) r.setAttribute("aria-current", r.dataset.post === clip.post);
        if (playing) { start(clip); stage.scrollIntoView({ block: "nearest" }); } else poster(clip);
      };
      const drawList = () => {
        const { clips, shut } = open(), names = [...new Set(clips.map(c => c.project))].sort();
        if (!names.includes(project)) project = null;
        const chip = (label, on, act) => h("button.chip", { "aria-pressed": on, onclick: act }, label);
        filters.replaceChildren();
        if (all) filters.append(h("div", { role: "group", "aria-label": "Country" }, chip("Every country", country === "all", () => { country = "all"; project = null; drawList(); }), C.map(c => chip(c.country, country === c.id, () => { country = c.id; project = null; drawList(); }))));
        if (country !== "all" && names.length > 1) filters.append(h("div.sub", { role: "group", "aria-label": "Project" }, chip("Every project", !project, () => { project = null; drawList(); }), names.map(n => chip(n, project === n, () => { project = n; drawList(); }))));
        const seen = clips.filter(c => !project || c.project === project);
        rows.replaceChildren(...seen.map(c => h("div.clip", { "data-post": c.post, "aria-current": c.post === current?.post },
          h("button", { onclick: () => select(c, true) }, h("span.pic", null, icon("play")), h("span.what", null, h("b", null, c.merchant), h("span", null, all ? `${c.project}, ${c.country}` : c.project), h("span.when", null, h("span", null, niceDate(c.date)), c.duration > 0 && h("span", null, length(c.duration))))),
          h("a", { href: c.post, target: "_blank", rel: "noopener noreferrer", "aria-label": `Original post for ${c.merchant}`, title: "Original post" }, icon("out")))),
          ...shut.map(([c, n]) => h("div.shut-row", null, icon("lock"), h("span", null, `${n} more when ${c.trader} takes bitcoin`))));
        if (!current && clips[0]) select(clips[0], false);
      };
      const head = all ? "Night cinema" : `${mine.country}`;
      openModal("videos", all ? "Night cinema" : `Clips from ${mine.country}`, [h("header", null, h("h2", null, !all && pennant(which), letters(head)), h("p", null, "Real people paying real merchants in bitcoin, filmed for PoWBoT.")), h("div.halves", null, h("div.watch", null, stage, about), h("div.pick", null, filters, rows))], { onclose: drop });
      drawList();
      const box = modal.box;
      V.refresh().then(fresh => { if (fresh && box.isConnected) drawList(); });
    };

    // ---- Settings ----
    const controls = () => h("dl.controls", null, coarse.matches
      ? [["Left thumb", "Walk"], ["Drag the view", "Look around"], ["Tap a name", "Talk"]].map(([k, v]) => h("div", null, h("dt", null, k), h("dd", null, v)))
      : [["W A S D", "Walk"], ["Shift", "Hurry"], ["Space", "Hop, continue"], ["Drag", "Look around"], ["E", "Talk, continue"], ["I", "Inventory"], ["J", "Journal"], ["M", "Music on or off"], ["1 to 9", "Choose"], ["Esc", "Leave a talk, back, settings"]].map(([k, v]) => h("div", null, h("dt", null, k), h("dd", null, v))));
    const settings = () => {
      const size = h("div.seg", { role: "group", "aria-label": "Text size" }, ["Small", "Medium", "Large"].map((t, i) => h("button", { "aria-pressed": prefs.text === i, onclick: () => { prefs.text = i; applyPrefs(); savePrefs(); [...size.children].forEach((b, j) => b.setAttribute("aria-pressed", j === i)); } }, t)));
      const move = h("button.switch", { role: "switch", "aria-checked": calm(), "aria-label": "Reduced motion", onclick: () => { prefs.calm = !calm(); move.setAttribute("aria-checked", prefs.calm); applyPrefs(); savePrefs(); call("onMotion", prefs.calm); } }, h("i"));
      const volume = (id, label) => { const v = h("input", { type: "range", min: 0, max: 100, step: 5, value: prefs[id] * 100, "aria-label": label, oninput: () => { prefs[id] = v.value / 100; v.style.setProperty("--at", v.value + "%"); if (id === "music") return setMusic(prefs.music); savePrefs(); call("setVolume", id, prefs[id]); } }); v.style.setProperty("--at", prefs[id] * 100 + "%"); return v; };
      const reset = h("div.reset"), idle = () => reset.replaceChildren(button("Erase the saved story", sure, ".red"));
      const sure = () => { reset.replaceChildren(h("p", null, "Every note, sticker and bit of trust goes, for good. Erase it?"), h("div.pair", null, button("Keep it", idle), button("Erase", () => { closeModal(); call("onReset"); }, ".red"))); reset.querySelector("button").focus(); };
      idle();
      const row = (t, c) => h("div.row", null, h("span", null, t), c);
      openModal("settings", "Settings", [h("header", null, h("h2", null, letters("Settings"))), h("div.sheet", null, row("Text size", size), row("Reduced motion", move), row("Sound", volume("sound", "Sound volume")), row("Music", volume("music", "Music volume")), h("h3", null, "Controls"), controls(), h("h3", null, "Your story"), h("p", null, "It saves itself in this browser as you go."), reset, h("a.homelink", { href: HOME }, icon("back"), "Return to Ooga Booga Land"))]);
    };

    // ---- Title cover ----
    const credits = () => openModal("credits", "About SOKO", [h("header", null, h("h2", null, letters("About"))), h("div.sheet", null,
      h("p", null, "SOKO is a story by the PoWBoT project, made as a neighbour to Ooga Booga Land. This is an unofficial preview. The traders, the market and the Professor are made up."),
      h("h3", null, "The clips"), h("p", null, "The videos are real. Circular economy projects in seven African countries film themselves paying local merchants in bitcoin and post the clips publicly on Nostr. The list comes from powbot.africa; the files play from the public servers they were posted to."),
      h("h3", null, "Your privacy"), h("p", null, "Your story and settings stay in this browser. There is no sign-in and no tracking. Opening a stall screen asks powbot.africa for the latest list, and playing a clip asks the server that holds it."),
      h("h3", null, "About the money"), h("p", null, "The sats in the game are pretend. Nothing here is financial advice."), h("p", null, h("a", { href: "https://powbot.africa/", target: "_blank", rel: "noopener noreferrer" }, icon("out"), "Visit powbot.africa")))]);
    const title = ({ onStart, onContinue, hasSave }) => {
      setTimeout(mind.build, 600);
      const go = fn => { cover = null; coverBox.hidden = true; coverBox.replaceChildren(); guard(); for (const k of ["sound", "music"]) call("setVolume", k, prefs[k]); fn?.(); };
      const acts = h("div.acts"), again = () => {
        acts.replaceChildren(h("p.warn", null, "Starting again replaces your saved story."), button("Keep my story", main), button("Start again", () => go(onStart), ".red"));
        acts.querySelector("button").focus();
      };
      const main = () => {
        acts.replaceChildren(...(hasSave ? [button("Continue the story", () => go(onContinue), ".start"), button("Start again", again)] : [button("Enter the market", () => go(onStart), ".start")]));
        acts.querySelector("button").focus({ preventScroll: true });
      };
      cover = { go: () => acts.querySelector("button").click() };
      coverBox.replaceChildren(h("div.frame", null, h("div.mast", null, h("div.burst"), h("h1", null, logo()), h("p.strap", null, "A proof of work story")), h("p.tagbox", null, "Unofficial preview"),
        h("div.lower", null, h("p.premise", null, "Crypto scammers got to this market before the Bitcoiners did, and one of them had your face. Everyone here remembers. You don’t."), acts, controls()),
        h("nav.links", null, h("a", { href: HOME }, icon("back"), "Return to Ooga Booga Land"), h("button", { onclick: credits }, "About and credits"), h("button", { onclick: settings }, "Settings"))));
      coverBox.hidden = false;
      guard();
      main();
    };

    // ---- Input ----
    const step = d => {
      if (T?.mode === "ask" && !modal) return choose(T.sel < 0 ? (d > 0 ? 0 : -1) : T.sel + d);
      const box = modal ? modal.box : cover ? coverBox : null;
      if (!box) return;
      const all = [...box.querySelectorAll("button:not(:disabled), a[href], input, video")].filter(n => n.offsetParent), i = all.indexOf(document.activeElement);
      all[(i < 0 ? (d > 0 ? 0 : -1) : i + d + all.length) % all.length]?.focus();
    };
    // The way out of any talk, at any moment. A goodbye that is on offer is simply said; anywhere else he walks off, and the
    // talk starts from the top next time. His phone waits behind the question. Waking up on the bench is no talk to leave.
    const canLeave = () => T && !T.dream && state.has("story.awake");
    const leaveTalk = () => {
      if (!canLeave()) return settings();
      const k = T.mode === "ask" ? T.rows.findIndex(r => !r.locked && (r.i < 0 || r.text.startsWith("[") && goesTo(r.i) === "end")) : -1;
      if (k >= 0) return pick(k);
      const held = modal; modal = null;
      const stay = () => {
        closeModal();
        if (!held) return;
        modal = held; layer.replaceChildren(held.box); layer.hidden = false; guard(); held.box.focus({ preventScroll: true });
      };
      const who = nameOf(T.who), box = openModal("leaving", "Leave this conversation", [h("header", null, h("h2", null, letters("Come back later?"))),
        h("p", null, `When you come back, your talk with ${who} starts again from the beginning. Anything you were given, paid or learned in it is undone.`),
        h("div.pair", null, button("Stay", stay), button("Leave", () => { closeModal(); state.walkOff(); finish(); }, ".red"))], { closable: false });
      box.querySelector(".btn").focus({ preventScroll: true });
    };
    // The same few verbs for the keyboard and a game pad: "act", "back", "up", "down", "notebook", "bag".
    const press = verb => {
      if (verb === "up" || verb === "down") return step(verb === "up" ? -1 : 1);
      if (verb === "notebook") return modal?.kind === "notebook" ? closeModal() : (!modal || modal.closable) && notebook();
      if (verb === "script") return modal?.kind === "script" ? closeModal() : T && !T.dream && (!modal || modal.closable) && script();
      if (verb === "bag") return modal?.kind === "bag" ? closeModal() : (!modal || modal.closable) && bag();
      if (verb === "back") return modal?.kind === "phone" ? leaveTalk() : modal?.kind === "leaving" ? modal.box.querySelector(".btn").click() : modal ? modal.closable && closeModal() : T ? leaveTalk() : cover ? undefined : settings();
      if (verb !== "act") return;
      if (modal || cover) { const a = document.activeElement; if (a && a !== modal?.box && root.contains(a)) a.click(); else step(1); }
      else if (T) T.mode === "ask" ? T.sel >= 0 && pick(T.sel) : advance();
      else promptAct?.();
    };
    const onKey = e => {
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      const k = e.key, a = document.activeElement, field = a && (a.tagName === "INPUT" || a.tagName === "VIDEO");
      const take = verb => { e.preventDefault(); if (!e.repeat || verb === "up" || verb === "down") press(verb); };
      if (k === "Escape") return take("back");
      if (k === "j" || k === "J") return take("notebook");
      if (k === "i" || k === "I") return take("bag");
      if ((k === "r" || k === "R") && (T || modal?.kind === "script")) return take("script");
      if ((k === "m" || k === "M") && !e.repeat && !modal && !cover) return setMusic(prefs.music > 0 ? 0 : loud);
      if (T && !modal) {
        if (/^(Arrow(Up|Down)|[wWsS])$/.test(k)) return take(/^(ArrowUp|w)$/i.test(k) ? "up" : "down");
        if (/^[1-9]$/.test(k) && T.mode === "ask") { e.preventDefault(); if (!e.repeat) pick(+k - 1); return; }
        if (k === " " || k === "Enter" || k === "e" || k === "E") {
          if (a?.classList.contains("tool")) return;
          const at = T.rows.findIndex(r => r.b === a);
          if (T.mode === "ask" && at >= 0) T.sel = at;
          return take("act");
        }
        if (k === "PageUp") return take("script");
        if (k === "PageDown") { e.preventDefault(); T.lane.scrollBy(0, .8 * T.lane.clientHeight); }
        return;
      }
      if (modal || cover) {
        if (k === "Tab" && modal) {
          const all = [...modal.box.querySelectorAll("button:not(:disabled), a[href], input, video, [tabindex='0']")].filter(n => n.offsetParent), edge = e.shiftKey ? all[0] : all.at(-1);
          if (all.length && (a === edge || (a === modal.box && e.shiftKey))) { e.preventDefault(); (e.shiftKey ? all.at(-1) : all[0]).focus(); }
          return;
        }
        if (field) return;
        if (k === "e" || k === "E") return take("act");
        if (a?.classList.contains("sheet")) return;
        if (k === "ArrowDown" || k === "ArrowUp" || k === "ArrowLeft" || k === "ArrowRight") take(k === "ArrowUp" || k === "ArrowLeft" ? "up" : "down");
        return;
      }
      if (k === "e" || k === "E") take("act");
    };
    addEventListener("keydown", onKey);

    let thumb = null, cx = 0, cy = 0;
    const moveStick = e => {
      if (e.pointerId !== thumb) return;
      let x = (e.clientX - cx) / STICK_R, y = (e.clientY - cy) / STICK_R;
      const l = Math.hypot(x, y);
      if (l > 1) { x /= l; y /= l; }
      stick.x = l < .12 ? 0 : x; stick.y = l < .12 ? 0 : y;
      knob.style.transform = `translate(${x * STICK_R}px, ${y * STICK_R}px)`;
    };
    const dropStick = e => {
      if (e.pointerId !== thumb) return;
      thumb = null;
      stick.x = stick.y = 0;
      knob.style.transform = "";
    };
    pad.addEventListener("pointerdown", e => {
      if (thumb !== null) return;
      e.preventDefault();
      const r = pad.getBoundingClientRect();
      thumb = e.pointerId; cx = r.left + r.width / 2; cy = r.top + r.height / 2;
      pad.setPointerCapture(thumb);
      moveStick(e);
    });
    pad.addEventListener("pointermove", moveStick);
    for (const e of ["pointerup", "pointercancel", "lostpointercapture"]) pad.addEventListener(e, dropStick);

    listen();
    guard();
    applyPrefs();

    return {
      talk, notebook: which => modal?.kind === "notebook" && !which ? closeModal() : notebook(which), bag, videos, title, prompt, toast, stickers, place, settings, stick, press,
      close: closeModal,
      // A new game or a loaded one: the same page over another story state.
      setState(next) { if (T) finish(); state = next; listen(); },
      get busy() { return !!(T || modal || cover); },
      get calm() { return calm(); },
      mind, aim,
      get prefs() { return { ...prefs, calm: calm() }; },
      // For the camera: the shape of the window, whether the panel is open, and whether the phone is out.
      get shape() { return root.dataset.shape; },
      get dark() { return !!T && !T.dream && !T.head.hidden; },
      get paying() { return !!T?.paying; },
      // What he reads on his phone: the inventory, the journal, and whatever he pays.
      get reading() { return !!T?.paying || modal?.kind === "bag" || modal?.kind === "notebook"; },
      dispose() {
        gone = true;
        off?.();
        if (T) { const t = T; T = null; t.done(); }
        closeModal();
        cancelAnimationFrame(raf);
        clearTimeout(placeTimer);
        removeEventListener("keydown", onKey); removeEventListener("resize", layout);
        slow.removeEventListener("change", applyPrefs);
        root.replaceChildren();
      }
    };
  };

  SK.ui = { create, letters };
})();
