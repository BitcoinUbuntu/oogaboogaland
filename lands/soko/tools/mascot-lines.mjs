// Run after mascot.mjs, once. PoWBoT's lines are part of his model: thin tubes laid along his seams, and black bands painted round
// his fingers and hoses. Drawn as they are they grow fat close to, where the market's own lines keep one width. This lays every tube
// again along the very same path, clean where mascot.mjs left it ragged, and finds for every point of a line the way to the middle of
// it and what it is drawn on. Both are kept in js/bot-model.js (`middles`, `under`), and the renderer draws the lines with the
// market's own pen. Nothing else of his is touched.
//   node mascot-lines.mjs <folder with robot-model.js and robot.js>
import { readFileSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";
import vm from "node:vm";
const path = new URL("../js/bot-model.js", import.meta.url), text = readFileSync(path, "utf8"), box = {};
new Function("window", text)(box);
const M = box.SK.mascot, k = M.scale / 32767, WIDEST = 0.12;   // a band wider than this, in his units, is a thing and not a line
const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], long = a => Math.hypot(...a);
const nearest = (p, a, b) => { const d = sub(b, a), t = Math.max(0, Math.min(1, dot(sub(p, a), d) / Math.max(dot(d, d), 1e-12))); return a.map((x, i) => x + d[i] * t); };
if (M.lines) throw new Error("His lines are done already. Run mascot.mjs again first.");

// ---------- The tubes, traced in the full model ----------
const from = resolve(process.argv[2]), full = { window: {} }; vm.runInNewContext(readFileSync(from + "/robot-model.js", "utf8"), full);
const code = readFileSync(from + "/robot.js", "utf8"), model = full.window.ROBOT_MODEL;
const unpack = vm.runInNewContext("(" + code.slice(code.indexOf("async function unpackRobot"), code.indexOf("/* The same in a background worker")) + ")", { Uint8Array, Int32Array, Uint16Array, Float32Array, ArrayBuffer, DataView, Math, Object, Array, atob, Blob, Response, DecompressionStream });
const whole = await unpack(model), SIDES = 5, SLACK = 0.006;
// How far straight in from the skin the other wall is.
const across = (p, n, T) => { const d = n.map(x => -x / long(n)); let near = 1e9; for (const [a, e, f] of T) { const h = cross(d, f), det = dot(e, h); if (Math.abs(det) < 1e-12) continue; const s = sub(p, a), u = dot(s, h) / det; if (u < -1e-4 || u > 1.0001) continue; const q = cross(s, e), w = dot(d, q) / det; if (w < -1e-4 || u + w > 1.0001) continue; const t = dot(f, q) / det; if (t > 0.012 && t < near) near = t; } return near; };
const traced = new Map(), paths = [];   // any point of a tube, as mascot.mjs keeps it, to the path of that tube
for (const m of model.meshes) {
  const v = new DataView(whole, m.vertices), ix = new Uint16Array(whole, m.index[0], m.index[1]), LINE = model.tones.findIndex(t => t.name === "Drawn line");
  const P = i => [0, 1, 2].map(a => v.getInt16(i * 16 + a * 2, true) / 32767 * model.scale), N = i => [0, 1, 2].map(a => v.getInt8(i * 16 + 6 + a) / 127), raw = i => m.name + "|" + [0, 1, 2].map(a => Math.round(P(i)[a] / k)).join();
  const up = Int32Array.from({ length: m.count }, (_, i) => i), root = i => { while (up[i] !== i) i = up[i] = up[up[i]]; return i; };
  for (let i = 0; i < ix.length; i += 3) { up[root(ix[i])] = root(ix[i + 1]); up[root(ix[i + 1])] = root(ix[i + 2]); }
  const pieces = new Map(); for (let i = 0; i < ix.length; i += 3) if (v.getUint8(ix[i] * 16 + 12) === LINE) { const r = root(ix[i]); (pieces.get(r) || pieces.set(r, []).get(r)).push([ix[i], ix[i + 1], ix[i + 2]]); }
  for (const tris of pieces.values()) {
    if (tris.length < 12) continue;   // an end cap
    const own = [...new Set(tris.flat())], T = tris.map(q => { const a = P(q[0]); return [a, sub(P(q[1]), a), sub(P(q[2]), a)]; });
    const half = new Map(own.map(i => [i, across(P(i), N(i), T) / 2])), usual = [...half.values()].sort((a, b) => a - b)[own.length >> 1];
    // Six points round the tube share one middle: gather them, and follow the skin from ring to ring.
    const rings = [], ring = new Map();
    for (const i of own) { const n = N(i), l = long(n), r = Math.abs(half.get(i) - usual) < usual * 0.3 ? half.get(i) : usual, c = P(i).map((x, a) => x - n[a] / l * r); let best = -1, far = usual * 0.7; rings.forEach((q, j) => { const d = long(sub(q.c, c)); if (d < far) { far = d; best = j; } }); if (best < 0) { best = rings.length; rings.push({ c, n: 0, s: [0, 0, 0], beside: new Map() }); } const q = rings[best]; q.n++; q.s = q.s.map((x, a) => x + c[a]); q.c = q.s.map(x => x / q.n); ring.set(i, best); }
    for (const q of tris) for (let j = 0; j < 3; j++) { const a = ring.get(q[j]), b = ring.get(q[(j + 1) % 3]); if (a !== b) { rings[a].beside.set(b, (rings[a].beside.get(b) || 0) + 1); rings[b].beside.set(a, (rings[b].beside.get(a) || 0) + 1); } }
    const ends = rings.map((q, i) => i).filter(i => rings[i].beside.size === 1), line = [ends[0] ?? 0], been = new Set(line);
    for (;;) { const next = [...rings[line.at(-1)].beside].filter(e => !been.has(e[0])).sort((a, b) => b[1] - a[1])[0]; if (!next) break; line.push(next[0]); been.add(next[0]); }
    const loop = !ends.length; if (line.length < rings.length * 0.97) console.log("lost its way:", m.name, line.length, "of", rings.length, "ends", ends.length);
    const all = line.map(i => rings[i].c);
    // Only the bends are kept.
    const keep = (a, b) => { let far = 0, at = -1; for (let i = a + 1; i < b; i++) { const d = long(sub(all[i], nearest(all[i], all[a], all[b % all.length]))); if (d > far) { far = d; at = i; } } return far > SLACK ? [...keep(a, at), ...keep(at, b)] : [a]; };
    const third = Math.floor(all.length / 3), bends = loop ? [...keep(0, third), ...keep(third, 2 * third), ...keep(2 * third, all.length)] : [...keep(0, all.length - 1), all.length - 1];
    const path = { points: bends.map(i => all[i]), loop, r: usual, name: m.name }; paths.push(path);
    for (const i of own) traced.set(raw(i), path);
  }
}
const unit = a => { const l = long(a) || 1; return a.map(x => x / l); };
// A clean tube along a path: at each bend a ring that halves the angle, turned as little as can be from the last.
const lay = ({ points: Q, loop, r }) => {
  const n = Q.length, points = [], normals = [], ways = [], index = []; let side = null;
  const first = [];
  for (let i = 0; i < n; i++) {
    const a = loop || i ? Q[(i + n - 1) % n] : null, b = loop || i < n - 1 ? Q[(i + 1) % n] : null, d0 = a && unit(sub(Q[i], a)), d1 = b && unit(sub(b, Q[i])), way = unit(d0 && d1 ? d0.map((x, j) => x + d1[j]) : d0 || d1);
    if (!side) side = Math.abs(way[2]) < 0.8 ? [0, 0, 1] : [1, 0, 0];
    side = unit(side.map((x, j) => x - way[j] * dot(side, way))); const other = cross(way, side); first.push(points.length);
    for (let s = 0; s < SIDES; s++) { const t = s / SIDES * 2 * Math.PI, o = side.map((x, j) => x * Math.cos(t) + other[j] * Math.sin(t)); points.push(Q[i].map((x, j) => x + o[j] * r)); normals.push(o); ways.push(o.map(x => -x * r)); }
  }
  for (let i = 0; i < (loop ? n : n - 1); i++) {
    const A = first[i], B = first[(i + 1) % n]; let turn = 0;
    if (i === n - 1) { let best = 9; for (let s = 0; s < SIDES; s++) { const d = long(sub(normals[A], normals[B + s])); if (d < best) { best = d; turn = s; } } }
    for (let s = 0; s < SIDES; s++) { const a = A + s, b = A + (s + 1) % SIDES, c = B + (s + turn) % SIDES, d = B + (s + 1 + turn) % SIDES; index.push(a, b, d, a, d, c); }
  }
  return { points, normals, ways, index };
};

// ---------- His model again, with the new tubes in it ----------
const old = Buffer.from(M.data, "base64"), fresh = []; let length = 0;
const put = b => { const at = length; fresh.push(b); length += b.length; if (b.length & 1) { fresh.push(Buffer.alloc(1)); length++; } return at; }, take = (at, n) => Buffer.from(old.subarray(at, at + n));
const given = new Map(), LINE = M.tones.findIndex(t => t[0] === "Drawn line"); let relaid = 0, unknown = 0;
for (const m of M.meshes) {
  const lines = m.parts.some(p => p[1]);
  if (!lines) { m.points = put(take(m.points, m.n * 6)); m.index = put(take(m.index, m.corners * 2)); m.normals = put(take(m.normals, m.n * 3)); m.tones = put(take(m.tones, m.n)); for (const s in m.shapes || {}) m.shapes[s] = put(take(m.shapes[s], m.n * 6)); continue; }
  if (m.shapes) throw new Error("A line that changes shape: " + m.name);
  const P = [], N = [], T = [], I = [], W = [], source = /^(Frame|Wheel)/.test(m.name) ? "Robot" : m.name; let at = 0;
  for (const part of m.parts) {
    const ix = Array.from({ length: part[0] }, (_, i) => old.readUInt16LE(m.index + (at + i) * 2)), base = P.length; at += part[0];
    const path = part[1] && ix.map(v => traced.get(source + "|" + [0, 1, 2].map(a => old.readInt16LE(m.points + v * 6 + a * 2)).join())).find(Boolean);
    if (path) { const t = lay(path); t.points.forEach((p, i) => { P.push(p.map(x => Math.round(x / k))); N.push(t.normals[i].map(x => Math.round(x * 127))); T.push(LINE); W.push(t.ways[i].map(x => Math.round(x / k))); }); for (const i of t.index) I.push(base + i); part[0] = t.index.length; relaid++; continue; }
    if (part[1]) unknown++;
    const seen = new Map(); for (const v of ix) { if (!seen.has(v)) { seen.set(v, P.length); P.push([0, 1, 2].map(a => old.readInt16LE(m.points + v * 6 + a * 2))); N.push([0, 1, 2].map(a => old.readInt8(m.normals + v * 3 + a))); T.push(old[m.tones + v]); W.push(null); } I.push(seen.get(v)); }
  }
  m.n = P.length; m.corners = I.length; given.set(m, W);
  m.points = put(Buffer.from(Int16Array.from(P.flat()).buffer)); m.index = put(Buffer.from(Uint16Array.from(I).buffer)); m.normals = put(Buffer.from(Int8Array.from(N.flat()).buffer)); m.tones = put(Buffer.from(Uint8Array.from(T).buffer));
}
for (const w of Object.values(M.waves)) w.at = put(take(w.at, w.rows * w.wide * 2));
const data = Buffer.concat(fresh), out = []; let end = data.length;
console.log("lines", relaid, "not found", unknown, "triangles", M.meshes.reduce((n, m) => n + m.corners / 3, 0));

// ---------- The way to the middle, and what lies under ----------
let tubes = [], bands = [];
for (const m of M.meshes) {
  const point = v => [0, 1, 2].map(a => data.readInt16LE(m.points + v * 6 + a * 2) * k), tone = v => M.tones[data[m.tones + v]][0];
  const key = v => [0, 1, 2].map(a => data.readInt16LE(m.points + v * 6 + a * 2)).join(), way = new Int16Array(m.n * 3), under = new Uint8Array(m.n).fill(255), plain = [];
  const set = (v, w) => { for (let a = 0; a < 3; a++) way[v * 3 + a] = Math.round(w[a] / k); };
  const inked = v => /^(Drawn line|Black)$/.test(tone(v));
  const all = []; let at = 0;
  for (const [corners, line] of m.parts) { all.push({ line, ix: Array.from({ length: corners }, (_, i) => data.readUInt16LE(m.index + (at + i) * 2)) }); at += corners; }
  for (const { line, ix } of all) if (!line) for (const v of new Set(ix)) if (!inked(v) && !/glare$/.test(tone(v))) plain.push([point(v), data[m.tones + v]]);
  const on = (v, p) => { let best = 1e9; for (const [q, t] of plain) { const d = (q[0] - p[0]) ** 2 + (q[1] - p[1]) ** 2 + (q[2] - p[2]) ** 2; if (d < best) { best = d; under[v] = t; } } };
  for (const { line, ix } of all) {
    if (line) {
      const ways = given.get(m);
      for (const v of new Set(ix)) { const w = ways[v]; for (let a = 0; a < 3; a++) way[v * 3 + a] = w[a]; on(v, point(v).map((x, a) => x + w[a] * k)); tubes.push(long(w) * k); }
      continue;
    }
    // Black patches in a coloured skin. Round a finger or a hose they are bands with two rims: the middle is half way to the other rim,
    // and the colour beside the band moves with it.
    const up = new Map(), root = x => { while (up.get(x) !== x) x = up.get(x); return x; }, tris = [], twins = new Map(), P = new Map();
    for (const v of new Set(ix)) { const q = key(v); P.set(q, point(v)); (twins.get(q) || twins.set(q, []).get(q)).push(v); }
    for (let i = 0; i < ix.length; i += 3) { if (!inked(ix[i])) continue; const q = [0, 1, 2].map(j => key(ix[i + j])); for (const x of q) if (!up.has(x)) up.set(x, x); up.set(root(q[0]), root(q[1])); up.set(root(q[1]), root(q[2])); tris.push(q); }
    const patches = {}; for (const q of tris) (patches[root(q[0])] ||= []).push(q);
    for (const patch of Object.values(patches)) {
      const sides = new Map(); let area = 0, rim = 0;
      for (const q of patch) { const p = q.map(x => P.get(x)); area += long(cross(sub(p[1], p[0]), sub(p[2], p[0]))) / 2; for (let j = 0; j < 3; j++) { const e = [q[j], q[(j + 1) % 3]].sort().join("|"); sides.set(e, (sides.get(e) || 0) + 1); } }
      const open = [...sides].filter(e => e[1] === 1).map(e => e[0].split("|")); if (!open.length) continue;
      for (const [a, b] of open) rim += long(sub(P.get(a), P.get(b)));
      if (2 * area / rim > WIDEST) continue;
      const loop = new Map(), top = x => { while (loop.get(x) !== x) x = loop.get(x); return x; };
      for (const [a, b] of open) { for (const x of [a, b]) if (!loop.has(x)) loop.set(x, x); loop.set(top(a), top(b)); }
      const rims = new Set([...loop.keys()].map(top)); if (rims.size !== 2) { console.log("not a plain band:", m.name, rims.size, (2 * area / rim).toFixed(3)); continue; }
      for (const q of new Set(patch.flat())) {
        const p = P.get(q); let best = null, far = 1e9;
        if (loop.has(q)) for (const [a, b] of open) { if (top(a) === top(q)) continue; const c = nearest(p, P.get(a), P.get(b)), d = long(sub(c, p)); if (d < far) { far = d; best = c; } }
        const w = best ? sub(best, p).map(x => x / 2) : [0, 0, 0]; if (best) bands.push(far / 2);
        for (const v of twins.get(q)) { set(v, w); if (inked(v)) on(v, p); else under[v] = data[m.tones + v]; }
      }
    }
  }
  if (!under.some(t => t !== 255)) continue;
  m.middles = end; const b = Buffer.from(way.buffer); out.push(b); end += b.length;
  m.under = end; const u = Buffer.from(under.buffer); out.push(u); end += u.length; if (u.length & 1) { out.push(Buffer.alloc(1)); end++; }
}
M.lines = 1; M.data = Buffer.concat([data, ...out]).toString("base64");
writeFileSync(path, text.slice(0, text.indexOf("(window.SK")) + `(window.SK = window.SK || {}).mascot = ${JSON.stringify(M)};\n`);
const show = (name, w) => { w.sort((a, b) => a - b); console.log(name, w.length, "half widths", [0.02, 0.25, 0.5, 0.75, 0.98, 1].map(q => (w[Math.min(w.length - 1, Math.floor(q * w.length))] ?? 0).toFixed(3)).join(" ")); };
show("tubes", tubes); show("bands", bands);
