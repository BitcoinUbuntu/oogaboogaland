// Turns PoWBoT's real model, the Blender original as powbot.africa serves it, into js/bot-model.js. Nothing is redrawn: points
// the eye cannot miss are dropped, the rest stay where Blender put them, with his own poses, wave and faces. Run it again
// whenever the mascot changes, and never edit what it writes.
//   node mascot.mjs <folder with robot-model.js and robot.js> <folder with meshoptimizer in node_modules>, then: node mascot-lines.mjs <the first folder>
import { readFileSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";
import { resolve } from "node:path";
import { pathToFileURL } from "node:url";
import vm from "node:vm";

const [from, tools] = process.argv.slice(2).map(p => resolve(p));
if (!tools) throw new Error("Say where robot-model.js is, and where meshoptimizer is installed");
const { MeshoptSimplifier: simplifier } = await import(pathToFileURL(createRequire(tools + "/x.js").resolve("meshoptimizer")));
await simplifier.ready;
const box = { window: {} };
vm.runInNewContext(readFileSync(from + "/robot-model.js", "utf8"), box);
const code = readFileSync(from + "/robot.js", "utf8"), model = box.window.ROBOT_MODEL;
const unpack = vm.runInNewContext("(" + code.slice(code.indexOf("async function unpackRobot"), code.indexOf("/* The same in a background worker")) + ")", { Uint8Array, Int32Array, Uint16Array, Float32Array, ArrayBuffer, DataView, Math, Object, Array, atob, Blob, Response, DecompressionStream });
const data = await unpack(model), tone = name => model.tones.findIndex(t => t.name === name), LINE = tone("Drawn line");

// Half-lost in the market's own lines, or kept: how far a surface may move, in his units (he is 11.3 tall).
const SLACK = { line: 0.030, plain: 0.012, face: 0.004 };
const out = [], meshes = [];
const bytes = typed => { const at = out.reduce((n, b) => n + b.length, 0); out.push(Buffer.from(typed.buffer, typed.byteOffset, typed.byteLength)); if (out.at(-1).length & 1) out.push(Buffer.alloc(1)); return at; };

const read = m => {
  const v = new DataView(data, m.vertices), P = new Float32Array(m.count * 3), N = new Float32Array(m.count * 3), T = new Uint8Array(m.count);
  for (let i = 0; i < m.count; i++) { for (let k = 0; k < 3; k++) { P[i * 3 + k] = v.getInt16(i * 16 + k * 2, true) / 32767 * model.scale; N[i * 3 + k] = v.getInt8(i * 16 + 6 + k) / 127; } T[i] = v.getUint8(i * 16 + 12); }
  const shapes = Object.fromEntries(Object.entries(m.shapes || {}).map(([name, at]) => { const s = new DataView(data, at), q = new Float32Array(m.count * 3); for (let i = 0; i < m.count; i++) for (let k = 0; k < 3; k++) q[i * 3 + k] = s.getInt16(i * 12 + k * 2, true) / 32767 * model.scale; return [name, q]; }));
  return { P, N, T, shapes, index: Uint32Array.from(new Uint16Array(data, m.index[0], m.index[1])) };
};
// The separate pieces a mesh is made of, joined by shared places.
const pieces = ({ P, T, index }) => {
  const n = T.length, up = Int32Array.from({ length: n }, (_, i) => i), find = i => { while (up[i] !== i) i = up[i] = up[up[i]]; return i; }, seen = new Map();
  for (let i = 0; i < n; i++) { const k = [P[i * 3], P[i * 3 + 1], P[i * 3 + 2]].map(x => x.toFixed(3)).join(); if (seen.has(k)) up[find(i)] = find(seen.get(k)); else seen.set(k, i); }
  for (let i = 0; i < index.length; i += 3) { up[find(index[i])] = find(index[i + 1]); up[find(index[i + 1])] = find(index[i + 2]); }
  const all = new Map();
  for (let i = 0; i < index.length; i += 3) { const k = find(index[i]); let p = all.get(k); if (!p) all.set(k, p = { index: [], lo: [99, 99, 99], hi: [-99, -99, -99], tones: new Set() }); for (let c = 0; c < 3; c++) { const v = index[i + c]; p.index.push(v); p.tones.add(T[v]); for (let a = 0; a < 3; a++) { p.lo[a] = Math.min(p.lo[a], P[v * 3 + a]); p.hi[a] = Math.max(p.hi[a], P[v * 3 + a]); } } }
  return [...all.values()];
};
const write = (name, joint, r, list, slack) => {
  const kept = [], at = new Map(), index = [], parts = [];
  for (const p of list) {
    const line = p.tones.size === 1 && p.tones.has(LINE), face = r.shapes && Object.keys(r.shapes).length > 0;
    let ix = Uint32Array.from(p.index);
    const most = slack ?? (face ? SLACK.face : line ? SLACK.line : SLACK.plain);
    ix = simplifier.simplifyWithAttributes(ix, r.P, 3, r.N, 3, [0.25, 0.25, 0.25], null, 3, most / simplifier.getScale(r.P, 3), [])[0];
    parts.push([ix.length, line ? 1 : 0]);
    for (const v of ix) { if (!at.has(v)) { at.set(v, kept.length); kept.push(v); } index.push(at.get(v)); }
  }
  if (!index.length) return;
  const n = kept.length, whole = q => { const w = new Int16Array(n * 3); kept.forEach((v, i) => { for (let a = 0; a < 3; a++) w[i * 3 + a] = Math.round(q[v * 3 + a] / model.scale * 32767); }); return w; };
  const N = new Int8Array(n * 3), T = new Uint8Array(n); kept.forEach((v, i) => { for (let a = 0; a < 3; a++) N[i * 3 + a] = Math.round(r.N[v * 3 + a] * 127); T[i] = r.T[v]; });
  const m = { name, joint, n, points: bytes(whole(r.P)), index: bytes(Uint16Array.from(index)), corners: index.length, normals: bytes(N), tones: bytes(T), parts };
  if (Object.keys(r.shapes).length) m.shapes = Object.fromEntries(Object.entries(r.shapes).map(([k, q]) => [k, bytes(whole(q))]));
  meshes.push(m);
};
for (const m of model.meshes) {
  // The renderer finds the lines where parts meet by itself.
  if (m.name === "Leg and hip line" || m.name === "Neck and head line") continue;
  const r = read(m), list = pieces(r);
  if (m.name !== "Robot") { write(m.name, m.joint, r, list); continue; }
  // His wheels are one piece with the frame in Blender; here they roll.
  const rolls = p => p.tones.has(tone("Tyre")) || p.tones.has(tone("Tread")) || Math.hypot((p.lo[1] + p.hi[1]) / 2, (p.lo[2] + p.hi[2]) / 2 - 0.64) < 0.12 && p.hi[2] - p.lo[2] < 1.7;
  write("Frame", "Robot", r, list.filter(p => !rolls(p)));
  for (const s of [1, -1]) write(s > 0 ? "Wheel left" : "Wheel right", "Wheel", r, list.filter(p => rolls(p) && (p.lo[0] + p.hi[0]) * s > 0));
}
// Poses and the wave. A hose is 48 points in Blender's file; 17 bend as smoothly at this size.
const PATH = Array.from({ length: 17 }, (_, i) => Math.min(47, i * 3)), thin = q => PATH.flatMap(i => [q[i * 3], q[i * 3 + 1], q[i * 3 + 2]]), round = v => Math.round(v * 1e4) / 1e4;
const row = a => [...a.joints.flatMap(m => Array.from(m)), ...thin(a["Upper arm"]), ...thin(a.Wrist)];
const stances = Object.fromEntries(Object.entries(model.stances).map(([k, s]) => [k, { joints: Object.fromEntries(Object.entries(s.joints).map(([j, m]) => [j, Array.from(m)])), arms: { left: row(s.arms.left).map(round), right: row(s.arms.right).map(round) }, ...(s.phone ? { phone: Array.from(s.phone) } : {}) }]));
const waves = Object.fromEntries(Object.entries(model.waves).map(([k, w]) => {
  const every = 2, rows = w.frames.filter((_, i) => i % every === 0 || i === w.frames.length - 1), numbers = [];
  for (const f of rows) numbers.push(f.open * 3000, ...row(f).map(v => v * 3000));
  return [k, { fps: w.fps / every, rows: rows.length, up: w.up / every, down: w.down / every, wide: numbers.length / rows.length, at: bytes(Int16Array.from(numbers, Math.round)) }];
}));
const screen = c => Math.round(255 * (c <= 0.0031308 ? 12.92 * c : 1.055 * c ** (1 / 2.4) - 0.055)).toString(16).padStart(2, "0");
const colours = model.tones.map(t => { const lit = t.steps.filter(s => s[0] <= 0.3).at(-1); return [t.name, "#" + lit.slice(1, 4).map(screen).join("")]; });
const info = { scale: model.scale, meshes, stances, waves, tones: colours };
writeFileSync(new URL("../js/bot-model.js", import.meta.url), `// PoWBoT himself: made by tools/mascot.mjs from the Blender original. Don't edit it by hand, and don't redraw him.\n(window.SK = window.SK || {}).mascot = ${JSON.stringify({ ...info, data: Buffer.concat(out).toString("base64") })};\n`);
console.log("points", meshes.reduce((n, m) => n + m.n, 0), "triangles", meshes.reduce((n, m) => n + m.corners / 3, 0)); for (const m of meshes) console.log(" ", m.name, m.n, m.corners / 3);
console.log(colours.map(c => c.join(" ")).join(" | "));
