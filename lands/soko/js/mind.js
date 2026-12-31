// What PoWBoT sees before its eyes are switched on, seen from the floor of a closed crate. Rain finds the gaps in the lid; days
// go over; the lid is dragged aside. Then two blinks, and the market. The scenes are drawn live in the market's own look by
// js/dream.js (`stage`); `?dream=film` plays the older films from art/dream/ instead, to compare the two.
(() => {
  "use strict";
  const SK = window.SK;

  // Which clip each line of the first node plays; the answers after it all happen in the warm light. The lid opens once, then her.
  const LINES = [["rain", "rain"], ["days", "days"], ["lid", "scrape"], ["her", "hum"]], AFTER = new Set(["hum", "arm", "hello"]), CLIPS = ["rain", "days", "lid", "her"];
  const MELT = 900, WAKE = 2900; // milliseconds: one clip into the next, and the blinks

  const create = ({ onSound, onTap, calm }) => {
    const root = document.createElement("div"), screen = document.createElement("div"), lids = [document.createElement("i"), document.createElement("i")], clips = new Map();
    root.className = "mind"; root.hidden = true;
    screen.className = "film"; screen.setAttribute("role", "img"); screen.setAttribute("aria-label", "Looking up from the floor of a wooden crate");
    root.append(screen, ...lids);
    root.addEventListener("click", () => onTap());
    let timer = 0, sound = null, playing = null, order = 0, stage = null;
    // Fetched while the title is up. The still behind each clip carries the dream wherever the film will not play.
    const build = () => {
      if (stage) { stage.build(); return; }
      if (clips.size) return;
      const shape = innerHeight > innerWidth ? "tall" : "wide";
      for (const name of CLIPS) {
        const v = document.createElement("video"), base = `art/dream/${name}-${shape}`;
        v.muted = true; v.playsInline = true; v.loop = name !== "lid"; v.preload = "auto"; v.poster = `${base}.jpg`; v.disablePictureInPicture = true; v.tabIndex = -1;
        v.src = `${base}.${v.canPlayType('video/webm; codecs="vp9"') ? "webm" : "mp4"}`;
        if (name === "lid") v.addEventListener("ended", () => { if (playing === "lid") play("her"); });
        clips.set(name, v); screen.append(v);
      }
    };
    const drop = () => { if (stage) { stage.hide(); playing = null; return; } for (const v of clips.values()) { v.pause(); v.removeAttribute("src"); v.load(); v.remove(); } clips.clear(); playing = null; };
    const play = name => {
      if (stage) { playing = name; stage.show(name, calm()); return; }
      const old = clips.get(playing), v = clips.get(name);
      if (name === playing || (name === "her" && playing === "lid" && !(old.ended || old.paused || old.error))) return; // the lid finishes opening first
      playing = name;
      v.style.zIndex = ++order; v.classList.add("on");
      if (!calm()) v.play().catch(() => { /* The still stands in. */ });
      if (old) setTimeout(() => { if (old !== clips.get(playing)) { old.pause(); old.classList.remove("on"); } }, MELT);
    };
    const hear = name => { if (name !== sound) { sound = name; onSound(name); } };
    return {
      root, build, get stage() { return stage; }, set stage(s) { stage = s; root.classList.toggle("inked", !!s); },
      get waking() { return !root.hidden && root.classList.contains("waking"); },
      get on() { return !root.hidden && !root.classList.contains("waking"); },
      // Eyes open now, for somebody who would rather not wait.
      finish() { if (this.waking) { clearTimeout(timer); root.hidden = true; drop(); } },
      // node: where the prologue is; line: how many of its lines have been said. Anything else wakes PoWBoT up.
      show(node, line) {
        const to = node === "dark" ? LINES[Math.min(LINES.length, Math.max(1, line)) - 1] : AFTER.has(node) ? LINES[3] : null;
        if (to) {
          clearTimeout(timer); root.hidden = false; root.classList.remove("waking"); hear(to[1]);
          build(); play(to[0]);
          return;
        }
        hear(null);
        if (!this.on) { if (root.hidden && (clips.size || playing)) drop(); return; }
        root.classList.add("waking");
        if (stage) drop(); else setTimeout(drop, 350);
        timer = setTimeout(() => { root.hidden = true; }, WAKE);
      }
    };
  };
  SK.mind = { create, dreams: node => node === "dark" || AFTER.has(node) };
})();
