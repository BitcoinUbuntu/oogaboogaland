// For the console of the game itself (index.html?debug=1), with near.js: talks("njeri") has PoWBoT walk up while somebody works, then goes
// through every mood, speaking and listening, and lets them go back to work. It counts the frames where a tool is nowhere to be seen, or
// seen twice, and the frames where they still work while they talk.
window.talks = id => {
  const { SK, __soko: O } = window, v = O.people.cast[id], C = SK.cast.CAST[id], work = C.work, out = { frames: 0, gone: 0, twice: 0, working: 0, back: false }; let busy = 0;
  O.frozen = true; till(id, "work"); botAt(id, 0.6, 5); C.work = (r, t) => { busy = 1; work.call(C, r, t); };
  const lay = v.tools?.children || [], arms = v.arm.filter(a => a.tool), look = () => { out.frames++; for (const a of arms) { const n = !!a.tool.visible + !!(a.lay && a.lay.visible); if (!n) out.gone++; if (n > 1) out.twice++; } };
  v.attend(true); let calm = 0; for (const mood of ["neutral", "happy", "wary", "angry", "sad", "thinking", "laugh", "proud", "busy"]) for (const say of [true, false]) { v.setMood(mood); v.setTalking(say); for (let i = 0; i < 45; i++) { busy = 0; O.update(1 / 30); look(); if (++calm > 40 && busy) out.working++; } }
  v.setTalking(false); v.setMood("neutral"); v.attend(false); botAt(id, 0, 10); { const H = v.home; O.at(H.x + 3 * Math.sin(H.yaw), 2, H.z + 3 * Math.cos(H.yaw), H.x, 1, H.z); } out.back = C.place ? till(id, "work", 40) : true; C.work = work; return out;
};
