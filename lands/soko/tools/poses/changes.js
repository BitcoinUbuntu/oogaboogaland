// Every change from one pose to another, looking in on the way: changes("kito", [poses]) starts it, `changesFound` holds what it
// finds: { n, done, bad: ["from>to what mm"] }. `allow` is how many mm may be touched on the way. It runs in slices, so ask again until done.
window.changes = (id, L = ["hang", "crossed", "chin", "open", "both", "wave", "count", "point", "heart", "hold"], allow = 6) => {
  const J = window.changesFound = { n: 0, bad: [], done: false };
  (async () => { try { for (const a of L) for (const b of L) { if (a === b) continue; const p = poses.stand(id, a), w = {};
    poses.move(p, b, 1.3, i => { if (i % 4) return; const d = poses.poke(p); for (const k in d) if (d[k] > (w[k] || 0)) w[k] = d[k]; });
    J.n++; const over = Object.entries(w).filter(q => q[1] > allow); if (over.length) J.bad.push(`${a}>${b} ` + over.map(q => q.join(" ")).join(", ")); await new Promise(r => setTimeout(r, 1)); } J.done = true; } catch (e) { J.error = e.stack; } })();
};
