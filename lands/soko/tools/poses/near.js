// For the console of the game itself (index.html?debug=1), with film.js: near("ziada", [[from, to, seconds, before]…], w, h), where
// `from` and `to` are measured from wherever that person stands now (x to their left, y up, z in front). `till(id, "work")` runs
// the game until they have their tools in hand, `till(id, "put")` until they start putting them down. `botAt(id, x, z)` puts PoWBoT there.
window.near = (id, shots, w = 403, h = 300) => {
  const O = window.__soko, v = O.people.cast[id], c = document.getElementById("view"), n = v.node; O.frozen = true; document.getElementById("ui").style.display = "none"; document.getElementById("S")?.remove();
  const d = document.createElement("div"); d.id = "S"; d.style.cssText = "position:fixed;inset:0;z-index:99;background:#222;display:flex;flex-wrap:wrap;align-content:flex-start"; document.body.append(d);
  const W = p => { const k = Math.cos(n.rotation.y), q = Math.sin(n.rotation.y); return [n.position.x + p[0] * k + p[2] * q, p[1] + n.position.y, n.position.z - p[0] * q + p[2] * k]; };
  for (const [a, b, secs, before] of shots) { before?.(); for (let i = 0; i < secs * 30; i++) O.update(1 / 30); O.at(...W(a), ...W(b)); O.update(1 / 1000); O.draw(); const i = new Image(); i.src = c.toDataURL("image/jpeg", 0.95); i.width = w; i.height = h; i.style.objectFit = "cover"; d.append(i); }
};
window.till = (id, what, max = 60) => { const O = window.__soko, held = () => O.people.cast[id].arm.filter(a => a.tool).every(a => a.tool.visible); O.frozen = true; for (let i = 0; i < max * 30 && held() !== (what === "work"); i++) O.update(1 / 30); return held(); };
window.botAt = (id, x, z) => { const O = window.__soko, H = O.people.cast[id].home, q = Math.cos(H.yaw), k = Math.sin(H.yaw); O.go(H.x + x * q + z * k, H.z - x * k + z * q); };
