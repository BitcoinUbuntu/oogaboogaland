// Dresses a borrowed body and writes js/body-model.js:
//   node tools/body.mjs <makehuman clone>/makehuman/data <folder with meshoptimizer in node_modules>
// The body is MakeHuman's (CC0: no credit owed, free to pass on). Its points and bones are used, none of its program.
// Clothes are patches of the body's own surface, loosened, cut with straight edges and pushed out a little, so they bend with
// it. Everything is worked out here, at rest; the game only bends it. Run it again after a change, and never edit what it writes.
import { readFileSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";
import { join, resolve } from "node:path";
import { pathToFileURL } from "node:url";
import { gzipSync } from "node:zlib";
const [D, tools] = process.argv.slice(2).map(p => resolve(p));
if (!tools) throw new Error("Say where MakeHuman's data folder is, and where meshoptimizer is installed");
const { MeshoptSimplifier: simplifier } = await import(pathToFileURL(createRequire(tools + "/x.js").resolve("meshoptimizer")));
await simplifier.ready;
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), lerp = (a, b, t) => a + (b - a) * t, smooth = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); };
const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];

// ---------- The body and its bones ----------
const pts = [], faces = []; let group = "";
for (const l of readFileSync(join(D, "3dobjs/base.obj"), "utf8").split("\n")) {
  if (l.startsWith("v ")) pts.push(...l.slice(2).trim().split(/\s+/).map(Number));
  else if (l.startsWith("g ")) group = l.slice(2).trim();
  else if (l.startsWith("f ")) faces.push([group, l.slice(2).trim().split(/\s+/).map(t => parseInt(t) - 1)]);
}
const skel = JSON.parse(readFileSync(join(D, "rigs/default.mhskel"))), weights = JSON.parse(readFileSync(join(D, "rigs/default_weights.mhw"))).weights;
// 163 bones are too many. A bone that is not on this list hands its weights to its nearest parent that is.
const KEEP = ["root", "spine04", "spine02", "spine01", "neck01", "head"];
for (const s of ["L", "R"]) { for (const b of ["clavicle", "upperarm01", "upperarm02", "lowerarm01", "lowerarm02", "wrist", "upperleg01", "lowerleg01", "foot"]) KEEP.push(`${b}.${s}`); for (let f = 1; f <= 5; f++) for (let j = 1; j <= 3; j++) KEEP.push(`finger${f}-${j}.${s}`); }
const BONE = Object.fromEntries(KEEP.map((b, i) => [b, i]));
const home = b => { while (!(b in BONE)) b = skel.bones[b].parent; return b; };
const parent = KEEP.map(b => { let p = skel.bones[b].parent; while (p && !(p in BONE)) p = skel.bones[p].parent; return p ? BONE[p] : -1; });
const N = pts.length / 3, W = Array.from({ length: N }, () => new Map());
for (const b in weights) { const k = BONE[home(b)]; for (const [v, w] of weights[b]) W[v].set(k, (W[v].get(k) || 0) + w); }
const target = f => readFileSync(join(D, "targets", f + ".target"), "utf8").split("\n").filter(l => l && l[0] !== "#").map(l => l.trim().split(/\s+/).map(Number));
// `a` is the age. Muscle and weight are shares of min, average and max.
const mould = (sex, a, muscle, weight) => {
  const o = {}, put = (stage, k) => { if (k <= 0) return; o[`macrodetails/african-${sex}-${stage}`] = k; for (const m in muscle) for (const w in weight) o[`macrodetails/universal-${sex}-${stage}-${m}muscle-${w}weight`] = k * muscle[m] * weight[w]; };
  if (a >= 25) { put("old", (a - 25) / 65); put("young", 1 - (a - 25) / 65); } else { put("child", 1 - (a - 12) / 13); put("young", (a - 12) / 13); }
  return o;
};
const triangles = pick => faces.flatMap(([g, f]) => pick(g, f) ? [f[0], f[1], f[2], f[0], f[2], f[3]] : []);
const mostlyHead = v => (W[v].get(BONE.head) || 0) > 0.75;
const BODY = triangles((g, f) => g === "body" && !f.every(mostlyHead)), SHELL = triangles(g => g === "helper-tights");

const normalsOf = (P, tris) => {
  const n = new Float64Array(P.length);
  for (let i = 0; i < tris.length; i += 3) { const [a, b, c] = [tris[i] * 3, tris[i + 1] * 3, tris[i + 2] * 3], e = [P[b] - P[a], P[b + 1] - P[a + 1], P[b + 2] - P[a + 2]], f = [P[c] - P[a], P[c + 1] - P[a + 1], P[c + 2] - P[a + 2]], k = [e[1] * f[2] - e[2] * f[1], e[2] * f[0] - e[0] * f[2], e[0] * f[1] - e[1] * f[0]]; for (const v of [a, b, c]) for (let q = 0; q < 3; q++) n[v + q] += k[q]; }
  for (let i = 0; i < n.length; i += 3) { const l = Math.hypot(n[i], n[i + 1], n[i + 2]) || 1; for (let q = 0; q < 3; q++) n[i + q] /= l; }
  return n;
};

const person = ({ mixOf, tall, hands, wear }) => {
  const P = Float64Array.from(pts);
  for (const [f, k] of Object.entries(mixOf)) for (const [v, x, y, z] of target(f)) { P[v * 3] += x * k; P[v * 3 + 1] += y * k; P[v * 3 + 2] += z * k; }
  let low = 1e9, high = -1e9; for (let v = 0; v < 13380; v++) { low = Math.min(low, P[v * 3 + 1]); high = Math.max(high, P[v * 3 + 1]); }
  const s = tall / (high - low); for (let i = 0; i < P.length; i++) P[i] = (P[i] - (i % 3 === 1 ? low : 0)) * s;
  const joint = j => { const l = skel.joints[j], o = [0, 0, 0]; for (const v of l) for (let k = 0; k < 3; k++) o[k] += P[v * 3 + k] / l.length; return o; };
  const H = KEEP.map(b => joint(skel.bones[b].head)), tips = Object.fromEntries(["L", "R"].map(m => [m, [1, 2, 3, 4, 5].map(f => joint(skel.bones[`finger${f}-3.${m}`].tail))])), jaw = joint(skel.bones.jaw.tail)[2];
  let chin = 1e9; for (let v = 0; v < 13380; v++) if (Math.abs(P[v * 3]) < 0.05 * s && P[v * 3 + 2] > jaw - 0.15 * s && P[v * 3 + 1] > H[BONE.neck01][1]) chin = Math.min(chin, P[v * 3 + 1]);
  // Hands a little larger than life: they have to read from across a stall.
  for (const m of ["L", "R"]) {
    const w = BONE["wrist." + m], at = H[w], kin = KEEP.map((_, i) => i).filter(i => { for (let k = i; k >= 0; k = parent[k]) if (k === w) return true; return false; });
    const grow = (p, k) => { for (let c = 0; c < 3; c++) p[c] += (p[c] - at[c]) * (hands - 1) * k; };
    for (let v = 0; v < N; v++) { let k = 0; for (const b of kin) k += W[v].get(b) || 0; if (k) { const p = P.subarray(v * 3, v * 3 + 3); grow(p, Math.min(1, k)); } }
    for (const i of kin) if (i !== w) grow(H[i], 1);
    for (const t of tips[m]) grow(t, 1);
  }
  // How far down an arm each point lies: 0 at the shoulder, 1 at the elbow, 2 at the wrist; -1 off the arm.
  const arm = new Float64Array(N).fill(-1), along = (p, a, b) => { const d = sub(b, a); return dot(sub(p, a), d) / dot(d, d); };
  for (let v = 0; v < N; v++) {
    let k = 0; for (const [b, w] of W[v]) if (/upperarm|lowerarm|wrist|finger/.test(KEEP[b])) k += w;
    if (k > 0.15) { const p = [...P.subarray(v * 3, v * 3 + 3)], m = p[0] > 0 ? "L" : "R", t = along(p, H[BONE["upperarm01." + m]], H[BONE["lowerarm01." + m]]), u = along(p, H[BONE["lowerarm01." + m]], H[BONE["wrist." + m]]); arm[v] = t < 1 && u < 0.05 ? t : 1 + Math.max(0, u); }
  }
  // A surface to cut from: the body, or its shell loosened by `ease(point, limb)`.
  const surface = (tris, ease) => { const Q = Float64Array.from(P); if (ease) for (const v of new Set(tris)) { const p = [Q[v * 3], Q[v * 3 + 1], Q[v * 3 + 2]]; ease(p, arm[v]); Q.set(p, v * 3); } return { tris, P: Q, N: normalsOf(Q, tris) }; };

  const out = { at: [], normal: [], tone: [], ink: [], bone: [], weight: [], index: [] }, tones = [], sizes = {};
  const tone = c => { let i = tones.indexOf(c); if (i < 0) i = tones.push(c) - 1; return i; };
  // One piece of cloth or skin: where it is cut (kept where every edge is positive), how far it stands off, colour and ink.
  // `lining` gives the inside of an open end a little depth.
  const piece = (from, q) => {
    let polys = [];
    for (let i = 0; i < from.tris.length; i += 3) polys.push([0, 1, 2].map(k => { const v = from.tris[i + k]; return { w: new Map([[v, 1]]), p: [...from.P.subarray(v * 3, v * 3 + 3)], n: [...from.N.subarray(v * 3, v * 3 + 3)], a: arm[v] }; }));
    for (const f of q.cut || []) {
      const next = [];
      for (const poly of polys) {
        const d = poly.map(c => f(c.p, c.a)); if (d.every(v => v < 0)) continue; if (d.every(v => v >= 0)) { next.push(poly); continue; }
        const o = [];
        poly.forEach((c, i) => {
          const j = (i + 1) % poly.length, e = poly[j]; if (d[i] >= 0) o.push(c);
          if (d[i] >= 0 !== d[j] >= 0) { const t = d[i] / (d[i] - d[j]), w = new Map(), mid = k => c[k].map((v, x) => lerp(v, e[k][x], t)); for (const [v, k] of c.w) w.set(v, (w.get(v) || 0) + k * (1 - t)); for (const [v, k] of e.w) w.set(v, (w.get(v) || 0) + k * t); o.push({ w, p: mid("p"), n: mid("n"), a: lerp(c.a, e.a, t) }); }
        });
        if (o.length > 2) next.push(o);
      }
      polys = next;
    }
    const lay = inside => {
      const seen = new Map(), id = c => {
        const key = c.p.map(v => Math.round(v * 5000)).join();
        if (!seen.has(key)) {
          seen.set(key, out.ink.length);
          const l = Math.hypot(...c.n) || 1, off = (typeof q.off === "function" ? q.off(c.p, c.a) : q.off || 0) - (inside ? 0.004 : 0), side = inside ? -1 : 1, w = new Map();
          for (const [v, k] of c.w) for (const [b, x] of W[v]) w.set(b, (w.get(b) || 0) + k * x);
          // Low on the body, breathing out past the hips, cloth follows the hips alone.
          const top = [...w].sort((a, b) => b[1] - a[1]).slice(0, 4), sum = top.reduce((a, b) => a + b[1], 0) || 1; let left = 255;
          out.at.push(...c.p.map((v, i) => Math.round((v + c.n[i] / l * off) * 10000))); out.normal.push(...c.n.map(v => Math.round(v / l * 127) * side));
          out.tone.push(tone(inside ? q.lining : q.color)); out.ink.push(inside ? 58 : q.id);
          for (let k = 0; k < 4; k++) { const b = top[k], x = !b ? 0 : k === top.length - 1 ? left : Math.round(b[1] / sum * 255); out.bone.push(b ? b[0] : 0); out.weight.push(x); left -= x; }
        }
        return seen.get(key);
      };
      for (const poly of polys) { if (inside && !poly.some(c => q.inside(c.p, c.a))) continue; const l = poly.map(id); for (let i = 1; i < l.length - 1; i++) { const t = [l[0], l[i], l[i + 1]]; if (t[0] === t[1] || t[1] === t[2] || t[0] === t[2]) continue; if (inside) t.reverse(); out.index.push(...t); } }
    };
    const was = out.index.length; lay(false); if (q.lining) lay(true);
    // Skin is finer than anybody can see: points are dropped while it moves less than `thin` metres.
    if (q.thin) {
      const at = Float32Array.from(out.at, v => v / 10000), n = Float32Array.from(out.normal, v => v / 127), ix = Uint32Array.from(out.index.splice(was));
      out.index.push(...simplifier.simplifyWithAttributes(ix, at, 3, n, 3, [0.35, 0.35, 0.35], null, 3, q.thin / simplifier.getScale(at, 3), q.id === SKIN ? [] : ["LockBorder"])[0]);
    }
    sizes[q.name || q.id] = (sizes[q.name || q.id] || 0) + (out.index.length - was) / 3;
  };
  wear({ piece, surface, H: b => H[BONE[b]], P, chin, arm });
  // Points nobody uses any more are left behind.
  { const kept = [], at = new Map(); out.index = out.index.map(v => { if (!at.has(v)) { at.set(v, kept.length); kept.push(v); } return at.get(v); }); for (const [k, n] of [["at", 3], ["normal", 3], ["tone", 1], ["ink", 1], ["bone", 4], ["weight", 4]]) { const q = out[k]; out[k] = kept.flatMap(v => q.slice(v * n, v * n + n)); } }
  const round = p => p.map(c => +c.toFixed(4));
  console.log(out.ink.length, "points,", out.index.length / 3, "triangles", sizes);
  const planes = [Int16Array.from(out.at.map((v, i) => i < 3 ? v : v - out.at[i - 3])), Int8Array.from(out.normal), Uint8Array.from(out.tone), Uint8Array.from(out.ink), Uint8Array.from(out.bone), Uint8Array.from(out.weight)];
  const index = Uint16Array.from(out.index), all = Buffer.concat([planes[0], index, ...planes.slice(1)].map(t => Buffer.from(t.buffer)));
  return { points: out.ink.length, corners: index.length, tones, chin: +chin.toFixed(4), heads: H.map(round), tips: Object.fromEntries(Object.entries(tips).map(([m, l]) => [m, l.map(round)])), data: all.toString("base64") };
};

// ---------- Clothes ----------
const SKIN = 7;
// Ziada's overalls, over a yellow shirt: loose straight legs turned up at the foot, one mended knee, a bib with a pocket.
const ziada = ({ piece, surface, H, P }) => {
  const skin = "#7a4a30", yellow = "#f2b134", ribbed = "#d9912a", blue = "#2f63ad", dark = "#234a86", light = "#3f7acb", patch = "#d9782d", inner = "#1f3f73";
  const waist = H("spine04")[1] + 0.045, top = H("spine01")[1] - 0.012, neck = H("neck01"), mid = H("spine02")[2], hip = H("upperleg01.L"), ankle = H("foot.L"), shoulder = H("upperarm01.L");
  const sleeve = 0.72, crotch = hip[1] - 0.085, hem = 0.075, bust = H("spine01")[1] - 0.055;
  // Radius of the shell about the spine at a height, in 24 directions, to hang cloth from.
  const ring = (y0, y1) => { const r = new Array(24).fill(0); for (const v of new Set(SHELL)) { const y = P[v * 3 + 1], x = P[v * 3], z = P[v * 3 + 2] - mid; if (y > y0 && y < y1 && Math.abs(x) < shoulder[0]) { const i = Math.round((Math.atan2(x, z) / (Math.PI * 2) + 1) * 24) % 24; r[i] = Math.max(r[i], Math.hypot(x, z)); } } for (let i = 0; i < 24; i++) if (!r[i]) r[i] = (r[(i + 23) % 24] + r[(i + 1) % 24]) / 2; return a => { const k = ((a / (Math.PI * 2) + 1) % 1) * 24, i = Math.floor(k); return lerp(r[i % 24], r[(i + 1) % 24], k - i); }; };
  const Rb = ring(bust - 0.03, bust + 0.03), Rw = ring(waist - 0.04, waist);
  const hang = p => { if (p[1] > bust || p[1] < waist - 0.02) return; const x = p[0], z = p[2] - mid, r = Math.hypot(x, z), a = Math.atan2(x, z), k = clamp((p[1] - waist) / (bust - waist)), want = lerp(Rw(a), Rb(a), k) * lerp(1, 0.965, Math.sin(k * Math.PI)), g = Math.max(1, want / r); p[0] *= g; p[2] = mid + z * g; };
  const shirt = surface(SHELL, (p, a) => { if (a < 0.05) hang(p); });
  // A trouser leg: straight from the widest part of the thigh to the foot, the front crease just forward of the shin.
  const legs = surface(SHELL, (p, a) => {
    if (a > 0.02) return; hang(p);
    const k = smooth(crotch + 0.06, crotch - 0.10, p[1]); if (k <= 0) return;
    const m = p[0] < 0 ? -1 : 1, t = clamp((crotch - p[1]) / (crotch - ankle[1])), cx = m * lerp(hip[0] * 1.02, ankle[0] * 1.02, t), cz = lerp(hip[2] - 0.004, ankle[2] + 0.004, t), x = p[0] - cx, z = p[2] - cz, r = Math.hypot(x, z) || 1e-3;
    const want = lerp(0.088, 0.075, t) + 0.006 * smooth(0.75, 1, t), g = lerp(1, Math.max(1.04, want / r), k);
    p[0] = cx + x * g; p[2] = cz + z * g * lerp(1, 1.06, k); if (p[0] * m < 0.004) p[0] = 0.004 * m;
  });
  const flesh = surface(BODY), above = v => p => p[1] - v, below = v => p => v - p[1], front = p => p[2] - mid - 0.02, trunk = (p, a) => 0.02 - a;
  const loose = (p, a) => 0.005 + 0.019 * smooth(0.20, sleeve, a) * smooth(shoulder[0] - 0.02, shoulder[0] + 0.03, Math.abs(p[0]));
  const collar = p => neck[1] + 0.022 - p[1] - 0.60 * Math.max(0, p[2] - neck[2]);
  piece(flesh, { name: "arms", color: skin, id: SKIN, thin: 0.0012, cut: [(p, a) => a - sleeve + 0.42] });
  piece(flesh, { name: "neck", color: skin, id: SKIN, thin: 0.0009, cut: [(p, a) => 0.02 - a, above(neck[1] - 0.075)] });
  piece(shirt, { name: "shirt", thin: 0.0016, color: yellow, id: 60, lining: "#a86a18", inside: (p, a) => a > sleeve - 0.20, off: loose, cut: [(p, a) => sleeve - a, above(waist - 0.03), collar] });
  piece(shirt, { name: "cuff", color: ribbed, id: 63, off: (p, a) => loose(p, a) + 0.0026, cut: [(p, a) => sleeve - a, (p, a) => a - sleeve + 0.075] });
  piece(shirt, { name: "rib", color: ribbed, id: 61, off: 0.0082, cut: [collar, p => 0.019 - collar(p), (p, a) => 0.3 - a] });
  // Front and back are two pieces of cloth, so the ink draws the side seam between them.
  const axis = p => { const t = clamp((crotch - p[1]) / (crotch - ankle[1])); return [Math.sign(p[0]) * lerp(hip[0], ankle[0], t) * 1.02, lerp(hip[2] - 0.004, ankle[2] + 0.004, t)]; };
  for (const m of [1, -1]) piece(legs, { name: "trousers", thin: 0.0016, color: blue, id: m > 0 ? 62 : 66, lining: inner, inside: p => p[1] < hem + 0.05, off: 0.009, cut: [trunk, below(waist), above(hem), p => (p[2] - axis(p)[1]) * m] });
  piece(legs, { name: "turn-up", color: light, id: 64, off: 0.0135, cut: [trunk, below(hem + 0.045), above(hem - 0.004)] });
  piece(legs, { name: "belt", color: dark, id: 65, off: 0.0135, cut: [trunk, below(waist + 0.012), above(waist - 0.024)] });
  // Hip pockets, set on a slant.
  for (const m of [1, -1]) piece(legs, { name: "hip pocket", color: dark, id: 67, off: 0.0112, cut: [trunk, front, below(waist - 0.040), above(waist - 0.135), p => (p[0] * m - 0.082) - (waist - 0.040 - p[1]) * 0.42, p => 0.0075 - (p[0] * m - 0.082) + (waist - 0.040 - p[1]) * 0.42] });
  // The mended knee.
  const kneeY = H("lowerleg01.R")[1] + 0.012, kneeX = axis([-1, kneeY])[0] + 0.006, kneeZ = axis([-1, kneeY])[1];
  const square = (cx, cy, w, h, lean) => [p => w - ((p[0] - cx) + (p[1] - cy) * lean), p => w + ((p[0] - cx) + (p[1] - cy) * lean), p => h - ((p[1] - cy) - (p[0] - cx) * lean), p => h + ((p[1] - cy) - (p[0] - cx) * lean)];
  piece(legs, { name: "patch", color: patch, id: 68, off: 0.0115, cut: [trunk, p => p[2] - kneeZ, ...square(kneeX, kneeY, 0.044, 0.050, 0.10)] });
  for (const [x, y, w, h] of [[-0.034, 0, 0.0014, 0.041], [0.034, 0, 0.0014, 0.041], [0, 0.040, 0.034, 0.0014], [0, -0.040, 0.034, 0.0014]]) piece(legs, { name: "stitch", color: "#ffe3b0", id: 69, off: 0.0127, cut: [trunk, p => p[2] - kneeZ, ...square(kneeX + x, kneeY + y, w, h, 0.10)] });
  // The bib, its hem, its pocket and the straps, which cross behind.
  const wide = y => lerp(0.128, 0.088, smooth(waist, top, y)), side = [p => wide(p[1]) - p[0], p => wide(p[1]) + p[0]];
  piece(shirt, { name: "bib", color: blue, id: 62, off: 0.0125, cut: [trunk, front, above(waist), below(top), ...side] });
  piece(shirt, { name: "bib hem", color: dark, id: 70, off: 0.0150, cut: [trunk, front, above(top - 0.017), below(top + 0.002), ...side] });
  const pt = top - 0.044, pb = top - 0.128;
  piece(shirt, { name: "pocket", color: light, id: 71, off: 0.0162, cut: [trunk, front, above(pb), below(pt), p => 0.056 - p[0], p => 0.056 + p[0], p => p[1] - pb - 0.013 + (0.056 - Math.abs(p[0])) * 1.0] });
  piece(shirt, { name: "pocket hem", color: dark, id: 72, off: 0.0182, cut: [trunk, front, above(pt - 0.013), below(pt), p => 0.056 - p[0], p => 0.056 + p[0]] });
  piece(shirt, { name: "pocket stitch", color: dark, id: 73, off: 0.0176, cut: [trunk, front, above(pb + 0.004), below(pt - 0.012), p => 0.0014 - p[0] + 0.012, p => 0.0014 + p[0] - 0.012] });
  const ridge = shoulder[2] - 0.030;
  for (const m of [1, -1]) {
    piece(shirt, { name: "strap", color: dark, id: 74, off: 0.0138, cut: [p => p[2] - ridge + 0.004, above(top - 0.026), p => 0.0885 - p[0] * m, p => p[0] * m - 0.0575] });
    const c = y => lerp(-0.040, 0.073, clamp((y - waist - 0.03) / (neck[1] - waist - 0.03)));
    piece(shirt, { name: "strap", color: dark, id: 74 + (m < 0 ? 1 : 0), off: m < 0 ? 0.0152 : 0.0138, cut: [trunk, p => ridge + 0.004 - p[2], above(waist), p => c(p[1]) + 0.0155 - p[0] * m, p => p[0] * m - c(p[1]) + 0.0155] });
  }
};

const people = { ziada: person({ mixOf: mould("female", 58, { average: 1 }, { average: 0.55, max: 0.45 }), tall: 1.62, hands: 1.14, wear: ziada }) };
const text = `// Bodies in their clothes: made by tools/body.mjs from MakeHuman's CC0 body. Don't edit it by hand.\n(window.SK = window.SK || {}).bodies = ${JSON.stringify({ bones: KEEP.map((b, i) => [b, parent[i]]), people })};\n`;
writeFileSync(new URL("../js/body-model.js", import.meta.url), text);
console.log((text.length / 1024).toFixed(0), "KB,", (gzipSync(text).length / 1024).toFixed(0), "KB zipped");
