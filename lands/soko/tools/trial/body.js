// A borrowed body in our own clothes: MakeHuman's CC0 points and bones, bent here on the processor (a game would do it in
// the vertex shader), clothes cut from the body's own surface so they bend with it, and SOKO's own head on top.
(() => {
  "use strict";
  const SK = window.SK, { node, add, hex, clamp, lerp, smooth, vec } = SK.math, C = SK.clay, T = SK.tailor, F = SK.kit.FLOATS;
  // ---- Small vectors and 3x3 turns (three columns) ----
  const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], plus = (a, b, k = 1) => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k];
  const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
  const len = a => Math.hypot(a[0], a[1], a[2]), unit = a => { const l = len(a) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };
  const ID = [1, 0, 0, 0, 1, 0, 0, 0, 1];
  const mul = (a, b) => { const o = new Array(9); for (let c = 0; c < 3; c++) for (let r = 0; r < 3; r++) o[c * 3 + r] = a[r] * b[c * 3] + a[3 + r] * b[c * 3 + 1] + a[6 + r] * b[c * 3 + 2]; return o; };
  const by = (m, v) => [m[0] * v[0] + m[3] * v[1] + m[6] * v[2], m[1] * v[0] + m[4] * v[1] + m[7] * v[2], m[2] * v[0] + m[5] * v[1] + m[8] * v[2]];
  const flip = m => [m[0], m[3], m[6], m[1], m[4], m[7], m[2], m[5], m[8]];
  const frame = (d, a) => { d = unit(d); const z = unit(cross(d, a)), y = cross(z, d); return [...d, ...y, ...z]; };
  const spin = (axis, t) => { const [x, y, z] = unit(axis), c = Math.cos(t), s = Math.sin(t), k = 1 - c; return [c + x * x * k, y * x * k + z * s, z * x * k - y * s, x * y * k - z * s, c + y * y * k, z * y * k + x * s, x * z * k + y * s, y * z * k - x * s, c + z * z * k]; };
  const shortest = (a, b) => { const c = cross(a, b), s = len(c), k = dot(a, b); return s < 1e-6 ? ID : spin(c, Math.atan2(s, k)); };

  let shared = null;
  const load = async () => {
    const get = async f => { const r = await fetch(f); return f.endsWith("json") ? r.json() : r.arrayBuffer(); };
    const info = await get("people.json"), b = await get("shared.bin"), n = info.points, total = info.body + info.shell + info.skirt, idx = new Uint16Array(b, 0, total);
    shared = { ...info, body: idx.subarray(0, info.body), shell: idx.subarray(info.body, info.body + info.shell), bi: new Uint8Array(b, total * 2, n * 4), bw: new Uint8Array(b, total * 2 + n * 4, n * 4), bone: Object.fromEntries(info.bones.map(([name], i) => [name, i])) };
    for (const id in info.people) shared.people[id].points = Float32Array.from(new Int16Array(await get(id + ".bin")), v => v / 10000);
  };

  // ---- A person ----
  const create = (id, o) => {
    const S = shared, me = S.people[id], n = S.points, B = S.bone, P = Float32Array.from(me.points), H = me.heads.map(h => [...h]), parent = S.bones.map(b => b[1]);
    const hands = o.hands || 1.1, tips = {};
    // Slightly larger hands: they have to read from across a stall.
    for (const s of ["L", "R"]) {
      const w = B["wrist." + s], at = H[w], kin = new Set(S.bones.map((b, i) => i).filter(i => { for (let k = i; k >= 0; k = parent[k]) if (k === w) return true; return false; }));
      for (let v = 0; v < n; v++) { let k = 0; for (let j = 0; j < 4; j++) if (kin.has(S.bi[v * 4 + j])) k += S.bw[v * 4 + j] / 255; if (k) for (let c = 0; c < 3; c++) P[v * 3 + c] += (P[v * 3 + c] - at[c]) * (hands - 1) * k; }
      for (const i of kin) if (i !== w) H[i] = plus(at, sub(H[i], at), hands);
      tips[s] = me.tips[s].map(t => plus(at, sub(t, at), hands));
    }
    // How far down an arm or a leg every point lies: 0 at the shoulder, 1 at the elbow, 2 at the wrist; -1 off the limb.
    const armT = new Float32Array(n).fill(-1), legT = new Float32Array(n).fill(-1);
    const along = (p, a, b) => { const d = sub(b, a); return dot(sub(p, a), d) / dot(d, d); };
    for (let v = 0; v < n; v++) {
      const p = [P[v * 3], P[v * 3 + 1], P[v * 3 + 2]], s = p[0] > 0 ? "L" : "R"; let aw = 0;
      for (let j = 0; j < 4; j++) { const b = S.bones[S.bi[v * 4 + j]][0]; if (/upperarm|lowerarm|wrist|finger/.test(b)) aw += S.bw[v * 4 + j] / 255; }
      if (aw > 0.15) { const A = H[B["upperarm01." + s]], E = H[B["lowerarm01." + s]], W = H[B["wrist." + s]], t = along(p, A, E), u = along(p, E, W); armT[v] = t < 1 && u < 0.05 ? t : 1 + Math.max(0, u); }
    }
    // ---- Cutting cloth: triangles of a surface, trimmed by one straight edge after another ----
    // A corner is [a, b, t, x, y, z, limb]: a point t of the way from a to b, and where it lies at rest.
    const cut = (tris, fields) => {
      let polys = [];
      for (let i = 0; i < tris.length; i += 3) polys.push([0, 1, 2].map(k => { const v = tris[i + k]; return { w: [[v, 1]], p: [P[v * 3], P[v * 3 + 1], P[v * 3 + 2]], a: armT[v] }; }));
      for (const f of fields) {
        const next = [];
        for (const poly of polys) {
          const d = poly.map(c => f(c.p, c.a)); if (d.every(v => v < 0)) continue; if (d.every(v => v >= 0)) { next.push(poly); continue; }
          const out = [];
          poly.forEach((c, i) => {
            const j = (i + 1) % poly.length, e = poly[j]; if (d[i] >= 0) out.push(c);
            if (d[i] >= 0 !== d[j] >= 0) { const t = d[i] / (d[i] - d[j]), w = new Map(); for (const [v, k] of c.w) w.set(v, (w.get(v) || 0) + k * (1 - t)); for (const [v, k] of e.w) w.set(v, (w.get(v) || 0) + k * t); out.push({ w: [...w], p: plus(c.p, sub(e.p, c.p), t), a: lerp(c.a, e.a, t) }); }
          });
          if (out.length > 2) next.push(out);
        }
        polys = next;
      }
      return polys;
    };
    const pieces = [];
    // One piece of cloth or skin: which surface, where it is cut, how far it stands off, its colour and ink.
    const piece = q => {
      const polys = cut(q.on === "body" ? S.body : S.shell, q.cut || []), verts = [], seen = new Map(), tris = [];
      const id = c => { const key = c.p.map(v => Math.round(v * 20000)).join() + (q.ink ? "," + q.ink(c) : ""); if (!seen.has(key)) { seen.set(key, verts.length); verts.push(c); } return seen.get(key); };
      for (const poly of polys) { const ink = q.inkOf ? q.inkOf(poly) : 0, l = poly.map(c => { if (!ink) return id(c); const key = ink + ":" + c.p.map(v => Math.round(v * 20000)).join(); if (!seen.has(key)) { seen.set(key, verts.length); verts.push({ ...c, ink }); } return seen.get(key); }); for (let i = 1; i < l.length - 1; i++) tris.push(l[0], l[i], l[i + 1]); }
      pieces.push({ ...q, verts, tris, off: verts.map(c => typeof q.off === "function" ? q.off(c.p, c.a) : q.off || 0), tone: verts.map(c => hex(typeof q.color === "function" ? q.color(c.p, c.a) : q.color)) });
    };
    o.wear(piece, {  H, B, P, chin: me.chin });
    // ---- Bones ----
    const turns = H.map(() => ID), spots = H.map(h => [...h]), local = new Map();
    const stand = () => { for (const [s, m] of [["L", 1], ["R", -1]]) { const a = m * -(o.close ?? 0.055); local.set(B["upperleg01." + s], mul(spin([1, 0, 0], m > 0 ? -0.05 : 0.03), spin([0, 0, 1], a))); local.set(B["lowerleg01." + s], mul(spin([1, 0, 0], m > 0 ? 0.02 : 0.05), spin([0, 0, 1], a * 0.8))); local.set(B["foot." + s], ID); } };
    const tree = () => { for (let i = 0; i < H.length; i++) { const p = parent[i]; turns[i] = local.get(i) || (p < 0 ? ID : turns[p]); spots[i] = p < 0 ? plus(H[i], lift) : plus(spots[p], by(turns[p], sub(H[i], H[p]))); } };
    let lift = [0, 0, 0]; stand();
    const rest = {};
    for (const s of ["L", "R"]) {
      const A = H[B["upperarm01." + s]], E = H[B["lowerarm01." + s]], W = H[B["wrist." + s]], u = sub(E, A), f = sub(W, E), d = sub(H[B["finger3-1." + s]], W), side = sub(H[B["finger2-1." + s]], H[B["finger5-1." + s]]);
      rest[s] = { u, f, hinge: cross(u, f), d, palm: unit(cross(d, side)).map(v => s === "L" ? v : -v), up: len(u), fore: len(f) };
    }
    const fist = (s, shape) => {
      const h = C.HANDS[shape], w = B["wrist." + s], D = turns[w], R = rest[s], m = s === "L" ? 1 : -1, palm = by(D, R.palm);
      for (let f = 2; f <= 5; f++) { const d = by(D, sub(H[B[`finger${f}-2.${s}`]], H[B[`finger${f}-1.${s}`]])), axis = unit(cross(d, palm)); let a = -0.20, M = spin(palm, m * -h.s * (3.35 - f) * 0.8); for (let j = 1; j <= 3; j++) { a += h.f[f - 2][j - 1] * 0.95; local.set(B[`finger${f}-${j}.${s}`], mul(spin(axis, a), mul(M, D))); } }
      // The thumb folds across the palm rather than towards it.
      const k = h.thumb ?? (shape === "grip" ? 0.9 : shape === "point" ? 0.8 : shape === "pinch" ? 0.62 : shape === "chin" ? 0.5 : shape === "relax" ? 0.25 : 0), fwd = by(D, unit(R.d)), ax = unit(plus(fwd.map(v => v * m), palm, 0.25 * m)), bend = unit(cross(by(D, sub(tips[s][0], H[B[`finger1-2.${s}`]])), palm));
      const M = spin(ax, -k * 0.75); local.set(B["finger1-1." + s], mul(M, D)); local.set(B["finger1-2." + s], mul(spin(by(M, bend), k * 0.35), mul(M, D))); local.set(B["finger1-3." + s], mul(spin(by(M, bend), k * 0.75), mul(M, D)));
    };
    // hand: where the wrist goes, where the fingers point, where the palm faces, how far the elbow swings out.
    const reach = (s, want, d, palm, out, shape, shrug = 0) => {
      const R = rest[s], m = s === "L" ? 1 : -1, cl = B["clavicle." + s], base = turns[parent[cl]];
      local.set(cl, mul(spin([0, 0, 1], m * shrug), base)); tree();
      const A = spots[B["upperarm01." + s]]; let to = sub(want, A), l = clamp(len(to), 0.12, R.up + R.fore - 0.003); to = unit(to);
      const k = (R.up * R.up - R.fore * R.fore + l * l) / (2 * l), rise = Math.sqrt(Math.max(0, R.up * R.up - k * k)); let pole = [m * out, -1, -0.55]; pole = unit(plus(pole, to, -dot(pole, to)));
      const E = plus(plus(A, to, k), pole, rise), W = plus(A, to, l), u = sub(E, A), f = sub(W, E); let hinge = cross(u, f); if (len(hinge) < 1e-4) hinge = cross(pole, to);
      const U = mul(frame(u, hinge), flip(frame(R.u, R.hinge))), Fo = mul(frame(f, hinge), flip(frame(R.f, R.hinge))), Ha = mul(frame(d, palm), flip(frame(R.d, R.palm)));
      // Turning the wrist is shared along the forearm, and turning the arm along the upper arm, as flesh does it.
      const twist = (from, to, axis) => { const M = mul(to, flip(from)), S = mul(flip(shortest(axis, by(M, axis))), M), q = Math.abs(axis[0]) < 0.8 ? unit(cross(axis, [1, 0, 0])) : unit(cross(axis, [0, 1, 0])), r = by(S, q); return Math.atan2(dot(cross(q, r), axis), dot(q, r)); };
      const ax = unit(f), swing = mul(shortest(unit(by(turns[cl], R.u)), unit(u)), turns[cl]), t0 = twist(swing, U, unit(u)), t1 = twist(Fo, Ha, ax);
      local.set(B["upperarm01." + s], mul(spin(u, t0 * 0.45), swing)); local.set(B["upperarm02." + s], mul(spin(u, t0 * 0.9), swing)); local.set(B["lowerarm01." + s], mul(spin(ax, t1 * 0.15), Fo)); local.set(B["lowerarm02." + s], mul(spin(ax, t1 * 0.6), Fo)); local.set(B["wrist." + s], Ha);
      tree(); fist(s, shape); tree();
    };
    const root = node(), shells = pieces.map(q => node({ geometry: null })), size = o.size || 1;
    root.scale = vec(size, size, size); add(root, ...shells);
    // ---- Flesh and cloth over the bones ----
    const X = new Float32Array(n * 3), NN = new Float32Array(n * 3);
    const flesh = () => {
      const M = turns, O = spots.map((p, i) => sub(p, by(M[i], H[i])));
      X.fill(0);
      for (let v = 0; v < n; v++) for (let j = 0; j < 4; j++) { const w = S.bw[v * 4 + j] / 255; if (!w) continue; const b = S.bi[v * 4 + j], m = M[b], q = O[b], x = P[v * 3], y = P[v * 3 + 1], z = P[v * 3 + 2]; for (let c = 0; c < 3; c++) X[v * 3 + c] += w * (m[c] * x + m[3 + c] * y + m[6 + c] * z + q[c]); }
      NN.fill(0);
      for (const I of [S.body, S.shell]) for (let i = 0; i < I.length; i += 3) { const a = I[i] * 3, b = I[i + 1] * 3, c = I[i + 2] * 3, e = [X[b] - X[a], X[b + 1] - X[a + 1], X[b + 2] - X[a + 2]], f = [X[c] - X[a], X[c + 1] - X[a + 1], X[c + 2] - X[a + 2]], k = cross(e, f); for (const v of [a, b, c]) for (let q = 0; q < 3; q++) NN[v + q] += k[q]; }
      pieces.forEach((q, i) => {
        const both = q.both ? 2 : 1, V = q.verts.length, data = new Float32Array(V * F * both), index = new Uint32Array(q.tris.length * both);
        q.verts.forEach((c, k) => {
          let x = 0, y = 0, z = 0, a = 0, b = 0, d = 0; for (const [v, w] of c.w) { x += X[v * 3] * w; y += X[v * 3 + 1] * w; z += X[v * 3 + 2] * w; const l = w / (Math.hypot(NN[v * 3], NN[v * 3 + 1], NN[v * 3 + 2]) || 1); a += NN[v * 3] * l; b += NN[v * 3 + 1] * l; d += NN[v * 3 + 2] * l; }
          const l = 1 / (Math.hypot(a, b, d) || 1), t = q.off[k] * l, tone = q.tone[k]; data.set([x + a * t, y + b * t, z + d * t, a * l, b * l, d * l, ...tone, 0, c.ink || q.id, 0, -1, -1], k * F);
          if (both > 1) data.set([x + a * (t - 0.003 * l), y + b * (t - 0.003 * l), z + d * (t - 0.003 * l), -a * l, -b * l, -d * l, ...tone.map(v => v * 0.6), 0, c.ink || q.id, 0, -1, -1], (V + k) * F);
        });
        index.set(q.tris); if (both > 1) for (let k = 0; k < q.tris.length; k += 3) { index[q.tris.length + k] = V + q.tris[k]; index[q.tris.length + k + 1] = V + q.tris[k + 2]; index[q.tris.length + k + 2] = V + q.tris[k + 1]; }
        shells[i].geometry = { data, index, count: index.length, x: 0, y: 0.9, z: 0, r: 1.3 };
      });
    };
    const mount = (n, bone, at) => { const p = plus(spots[B[bone]], by(turns[B[bone]], sub(at, H[B[bone]]))); n.position.x = p[0]; n.position.y = p[1]; n.position.z = p[2]; };
    // The whole flesh of each arm and the body, uncut, for the poke check.
    const flat = () => {
      const part = {}, sort = { L: { up: [], fore: [], hand: [] }, R: { up: [], fore: [], hand: [] }, torso: [] };
      const main = v => { let b = 0; for (let j = 1; j < 4; j++) if (S.bw[v * 4 + j] > S.bw[v * 4 + b]) b = j; return S.bones[S.bi[v * 4 + b]][0]; };
      for (let i = 0; i < S.body.length; i += 3) { const b = main(S.body[i]), s = b.slice(-1), k = /finger|wrist/.test(b) ? "hand" : /lowerarm/.test(b) ? "fore" : /upperarm/.test(b) ? "up" : null; (k ? sort[s][k] : sort.torso).push(S.body[i], S.body[i + 1], S.body[i + 2]); }
      const cloth = 0.012; // the clothes stand this far off the body, so the body is that much thicker to a hand
      const solid = (I, thick = 0) => { const map = new Map(), pts = [], J = I.map(v => { if (!map.has(v)) { map.set(v, map.size); const l = thick / (Math.hypot(NN[v * 3], NN[v * 3 + 1], NN[v * 3 + 2]) || 1); for (let c = 0; c < 3; c++) pts.push(X[v * 3 + c] + NN[v * 3 + c] * l); } return map.get(v); }), lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9]; pts.forEach((v, i) => { lo[i % 3] = Math.min(lo[i % 3], v); hi[i % 3] = Math.max(hi[i % 3], v); }); return { P: new Float32Array(pts), I: new Uint32Array(J), lo, hi }; };
      for (const s of ["L", "R"]) { part[s] = {}; for (const k in sort[s]) part[s][k] = solid(sort[s][k], k === "up" ? cloth : 0); } part.torso = solid(sort.torso, cloth); return part;
    };
    return { root, size, H, B, P, spots, turns, local, reach, tree, flesh, mount, flat, rest, set lift(v) { lift = v; }, chin: me.chin, shells, by, plus, sub, unit, cross };
  };
  SK.body = { ...SK.body, load, create, vec3: { sub, plus, dot, cross, len, unit, spin, mul, by } };
})();
