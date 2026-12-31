// For the console of the game itself (index.html?debug=1), to look at people at their stalls.
// film(id, [[from, to, seconds, before]…], w, h): `from` and `to` are places seen from the trader (x to their left, y up, z in
// front), `seconds` run first, `before(person, W)` may set things up. bot(x, z) puts PoWBoT there. The pictures are laid over the page.
window.film = (id, shots, w = 341, h = 256, clear = true) => {
  const O = window.__soko, v = O.people.cast[id], H = v.home, c = document.getElementById("view"), q = Math.cos(H.yaw), k = Math.sin(H.yaw);
  const W = p => [H.x + p[0] * q + p[2] * k, p[1] + O.world.groundAt(H.x, H.z), H.z - p[0] * k + p[2] * q];
  document.getElementById("ui").style.display = "none"; O.frozen = true;
  let d = document.getElementById("S"); if (clear) { d?.remove(); d = null; }
  if (!d) { d = document.createElement("div"); d.id = "S"; d.style.cssText = "position:fixed;inset:0;z-index:99;background:#222;display:flex;flex-wrap:wrap;align-content:flex-start"; document.body.append(d); }
  for (const [from, to, secs, before] of shots) {
    if (before) before(v, W); O.at(...W(from), ...W(to));
    for (let i = 0; i < secs * 30; i++) O.update(1 / 30); O.draw();
    const i = new Image(); i.src = c.toDataURL("image/jpeg", 0.95); i.width = w; i.height = h; i.style.objectFit = "cover"; d.append(i);
  }
};
window.bot = (x, z) => (v, W) => { const p = W([x, 0, z]); window.__soko.go(p[0], p[2]); };
