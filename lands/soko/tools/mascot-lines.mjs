// Run after mascot.mjs. PoWBoT's drawn lines have a width in his own units, so close to they would grow fat beside the
// market's even lines. This finds, for every point of a line, the way to the middle of that line, and keeps it in
// js/bot-model.js as `middles`; the renderer then draws them all at one width, however near he is.
//   node mascot-lines.mjs
import { readFileSync, writeFileSync } from "node:fs";
const path = new URL("../js/bot-model.js", import.meta.url), text = readFileSync(path, "utf8"), box = {};
new Function("window", text)(box);
const M = box.SK.mascot, data = Buffer.from(M.data, "base64").subarray(0, M.size ?? undefined), k = M.scale / 32767, out = [];
let end = M.size = data.length, widths = [], kept = 0;
for (const m of M.meshes) {
  delete m.middles;
  if (!m.parts.some(p => p[1])) continue;
  const way = new Int16Array(m.n * 3), point = v => [0, 1, 2].map(a => data.readInt16LE(m.points + v * 6 + a * 2) * k);
  let at = 0;
  // The B stands up from the coin and its line covers the step, so that one keeps the width it was drawn with.
  const sign = []; for (let v = 0; v < m.n; v++) if (M.tones[data[m.tones + v]][0] === "Symbol") sign.push(point(v));
  for (const [corners, line] of m.parts) {
    const ix = Array.from({ length: corners }, (_, i) => data.readUInt16LE(m.index + (at + i) * 2)); at += corners;
    if (!line) continue;
    const own = [...new Set(ix)].map(point);
    if (sign.length && own.filter(p => sign.some(q => Math.hypot(p[0] - q[0], p[1] - q[1], p[2] - q[2]) < 0.12)).length > own.length / 2) { kept++; continue; }
    // Points scattered evenly over the line's surface.
    const dots = [];
    for (let i = 0; i < corners; i += 3) {
      const [a, b, c] = [0, 1, 2].map(j => point(ix[i + j])), side = (p, q) => Math.hypot(p[0] - q[0], p[1] - q[1], p[2] - q[2]);
      const s = (side(a, b) + side(b, c) + side(c, a)) / 2, area = Math.sqrt(Math.max(0, s * (s - side(a, b)) * (s - side(b, c)) * (s - side(c, a)))), n = Math.max(1, Math.round(area / 0.0004));
      for (let j = 0; j < n; j++) { let u = (j + 0.5) / n, v = (j * 0.618034) % 1; if (u + v > 1) { u = 1 - u; v = 1 - v; } dots.push([0, 1, 2].map(q => a[q] + (b[q] - a[q]) * u + (c[q] - a[q]) * v)); }
    }
    for (const v of new Set(ix)) {
      const p = point(v); let c = p;
      for (let turn = 0; turn < 4; turn++) {
        const s = [0, 0, 0]; let n = 0;
        for (const d of dots) if ((d[0] - c[0]) ** 2 + (d[1] - c[1]) ** 2 + (d[2] - c[2]) ** 2 < 0.14 ** 2) { for (let a = 0; a < 3; a++) s[a] += d[a]; n++; }
        if (n) c = s.map(x => x / n);
      }
      const w = p.map((x, a) => c[a] - x); widths.push(Math.hypot(...w));
      for (let a = 0; a < 3; a++) way[v * 3 + a] = Math.round(w[a] / k);
    }
  }
  m.middles = end; const b = Buffer.from(way.buffer); out.push(b); end += b.length;
}
M.data = Buffer.concat([data, ...out]).toString("base64");
writeFileSync(path, text.slice(0, text.indexOf("(window.SK")) + `(window.SK = window.SK || {}).mascot = ${JSON.stringify(M)};\n`);
widths.sort((a, b) => a - b); console.log("kept", kept, "half widths", [0.05, 0.25, 0.5, 0.75, 0.95, 1].map(q => widths[Math.min(widths.length - 1, Math.floor(q * widths.length))].toFixed(3)).join(" "));
