// Boils MakeHuman's CC0 body down to what the trial needs: node build.mjs <makehuman clone>/makehuman/data
// One shared file (faces, bones, weights) and one small file of points and joints for each person.
import { readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
const D = process.argv[2], OUT = dirname(fileURLToPath(import.meta.url));
const pts = [], faces = [], groups = new Map(); let g = "";
for (const l of readFileSync(join(D, "3dobjs/base.obj"), "utf8").split("\n")) {
  if (l.startsWith("v ")) pts.push(...l.slice(2).trim().split(/\s+/).map(Number));
  else if (l.startsWith("g ")) g = l.slice(2).trim();
  else if (l.startsWith("f ")) faces.push([g, l.slice(2).trim().split(/\s+/).map(t => parseInt(t) - 1)]);
}
const skel = JSON.parse(readFileSync(join(D, "rigs/default.mhskel"))), weights = JSON.parse(readFileSync(join(D, "rigs/default_weights.mhw"))).weights;
// 163 bones are too many. Every bone that is not on this list hands its weights to its nearest parent that is.
const KEEP = ["root", "spine04", "spine02", "spine01", "neck01", "head"];
for (const s of ["L", "R"]) { for (const b of ["clavicle", "upperarm01", "upperarm02", "lowerarm01", "lowerarm02", "wrist", "upperleg01", "lowerleg01", "foot"]) KEEP.push(`${b}.${s}`); for (let f = 1; f <= 5; f++) for (let j = 1; j <= 3; j++) KEEP.push(`finger${f}-${j}.${s}`); }
const home = b => { while (!KEEP.includes(b)) b = skel.bones[b].parent; return b; };
const N = pts.length / 3, W = Array.from({ length: N }, () => new Map());
for (const b in weights) { const k = KEEP.indexOf(home(b)); for (const [v, w] of weights[b]) W[v].set(k, (W[v].get(k) || 0) + w); }
const headBone = KEEP.indexOf("head");
// The body without its head (ours goes there), and the fitted shell that clothes are cut from.
const mostlyHead = v => (W[v].get(headBone) || 0) > 0.75, used = new Map(), order = [], use = v => { if (!used.has(v)) { used.set(v, order.length); order.push(v); } return used.get(v); };
const cut = { body: [], shell: [], skirt: [] };
for (const [name, f] of faces) {
  const to = name === "body" ? (f.every(mostlyHead) ? null : "body") : name === "helper-tights" ? "shell" : name === "helper-skirt" ? "skirt" : null;
  if (to) cut[to].push(use(f[0]), use(f[1]), use(f[2]), use(f[0]), use(f[2]), use(f[3]));
}
const bones = KEEP.map(b => { let p = skel.bones[b].parent; while (p && !KEEP.includes(p)) p = skel.bones[p].parent; return [b, p ? KEEP.indexOf(p) : -1]; });
const n = order.length, bi = new Uint8Array(n * 4), bw = new Uint8Array(n * 4);
order.forEach((v, i) => { const l = [...W[v]].sort((a, b) => b[1] - a[1]).slice(0, 4), sum = l.reduce((a, b) => a + b[1], 0) || 1; let left = 255; l.forEach(([b, w], k) => { const q = k === l.length - 1 ? left : Math.round(w / sum * 255); bi[i * 4 + k] = b; bw[i * 4 + k] = q; left -= q; }); if (!l.length) bw[i * 4] = 255; });
const idx = Uint16Array.from([...cut.body, ...cut.shell, ...cut.skirt]);
const files = {}, save = (f, b) => { writeFileSync(join(OUT, f), b); files[f] = b.length; };
save("shared.bin", Buffer.concat([Buffer.from(idx.buffer), Buffer.from(bi.buffer), Buffer.from(bw.buffer)]));
const target = f => readFileSync(join(D, "targets", f + ".target"), "utf8").split("\n").filter(l => l && l[0] !== "#").map(l => l.trim().split(/\s+/).map(Number));
const person = (name, mixOf, tall) => {
  const p = Float64Array.from(pts);
  for (const [f, k] of Object.entries(mixOf)) for (const [v, x, y, z] of target(f)) { p[v * 3] += x * k; p[v * 3 + 1] += y * k; p[v * 3 + 2] += z * k; }
  const joint = j => { const l = skel.joints[j], o = [0, 0, 0]; for (const v of l) for (let k = 0; k < 3; k++) o[k] += p[v * 3 + k] / l.length; return o; };
  let low = 1e9, high = -1e9; for (let v = 0; v < 13380; v++) { low = Math.min(low, p[v * 3 + 1]); high = Math.max(high, p[v * 3 + 1]); }
  const s = tall / (high - low), q = a => [a[0] * s, (a[1] - low) * s, a[2] * s];
  const out = new Int16Array(n * 3); order.forEach((v, i) => q([p[v * 3], p[v * 3 + 1], p[v * 3 + 2]]).forEach((c, k) => { out[i * 3 + k] = Math.round(c * 10000); }));
  save(name + ".bin", Buffer.from(out.buffer));
  // Lowest point of the chin, for sitting our own head on.
  let chin = 1e9; for (let v = 0; v < 13380; v++) if (Math.abs(p[v * 3]) < 0.05 && p[v * 3 + 2] > joint(skel.bones.jaw.tail)[2] - 0.15 && p[v * 3 + 1] > joint(skel.bones.neck01.head)[1]) chin = Math.min(chin, p[v * 3 + 1]);
  return { heads: KEEP.map(b => q(joint(skel.bones[b].head)).map(c => +c.toFixed(4))), tips: Object.fromEntries(["L", "R"].map(m => [m, [1, 2, 3, 4, 5].map(f => q(joint(skel.bones[`finger${f}-3.${m}`].tail)).map(c => +c.toFixed(4)))])), chin: +((chin - low) * s).toFixed(4) };
};
const age = (sex, a, muscle, weight) => { // a: 25 is young, 90 is old, 12 is a child
  const o = {}, put = (stage, k) => { if (k <= 0) return; o[`macrodetails/african-${sex}-${stage}`] = k; for (const [m, km] of muscle) for (const [w, kw] of weight) o[`macrodetails/universal-${sex}-${stage}-${m}muscle-${w}weight`] = k * km * kw; };
  if (a >= 25) { put("old", (a - 25) / 65); put("young", 1 - (a - 25) / 65); } else { const k = (a - 12) / 13; put("child", 1 - k); put("young", k); }
  return o;
};
const people = {
  ziada: person("ziada", age("female", 58, [["average", 1]], [["average", 0.55], ["max", 0.45]]), 1.62),
  chiso: person("chiso", age("male", 13, [["average", 1]], [["average", 1]]), 1.36),
  kito: person("kito", age("male", 85, [["min", 0.6], ["average", 0.4]], [["min", 0.6], ["average", 0.4]]), 1.70),
  vusi: person("vusi", age("male", 36, [["average", 0.4], ["max", 0.6]], [["average", 0.35], ["max", 0.65]]), 1.80)
};
writeFileSync(join(OUT, "people.json"), JSON.stringify({ points: n, body: cut.body.length, shell: cut.shell.length, skirt: cut.skirt.length, bones, people }));
console.log(n, "points;", cut.body.length / 3, "body faces,", cut.shell.length / 3, "shell faces;", files, bones.length, "bones");
