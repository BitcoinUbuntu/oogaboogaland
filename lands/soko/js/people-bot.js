// PoWBoT, and the cheap copy of him that did the damage. PoWBoT is the mascot himself: his real model, his own phone grip, wave
// and faces, from js/bot-model.js (tools/mascot.mjs makes it). Nothing is added to him and nothing is redrawn; only his driving
// is worked out here. The Other One is the same shape after somebody in a hurry copied it, minus the wheels.
//
// His rig keeps Blender's own numbers: z is up, he faces -y, he is 11.3 tall, angles are degrees. `frame` turns that into metres.
(() => {
  "use strict";
  const SK = window.SK, { node, add, clamp, lerp, smooth, damp, turn, random, hex, mat4 } = SK.math, PI = Math.PI;
  // A child's height, a head below the traders he looks up to. The box and the tape deck of the copy were made for a 1.45 m one.
  const TALL = 1.2, FIT = TALL / 1.45, SIZE = TALL / 11.3, HUB = 0.64, TYRE = 0.98 * SIZE, FLOATS = SK.kit.FLOATS, M = SK.mascot;

  // ---------- Matrices, written in place ----------
  const spin = (m, axis, degrees) => {
    const c = Math.cos(degrees * PI / 180), s = Math.sin(degrees * PI / 180), a = axis === 0 ? 4 : axis === 1 ? 8 : 0, b = axis === 0 ? 8 : axis === 1 ? 0 : 4;
    for (let i = 0; i < 3; i++) { const p = m[a + i], q = m[b + i]; m[a + i] = p * c + q * s; m[b + i] = q * c - p * s; }
    return m;
  };
  const shift = (m, x, y, z) => { for (let i = 0; i < 3; i++) m[12 + i] += m[i] * x + m[4 + i] * y + m[8 + i] * z; return m; };
  const times = (() => { const t = mat4.create(); return (out, a, b) => { mat4.mul(t, a, b); out.set(t); return out; }; })();
  const between = (t, a, b, c, d) => smooth(a, b, t) - smooth(c, d, t);   // 0, up to 1, back to 0

  // ---------- The model ----------
  const bytes = (() => { let all = null; return () => all ||= Uint8Array.from(atob(M.data), c => c.charCodeAt(0)); })();
  const view = (Type, at, n) => { const b = bytes(); return new Type(b.buffer.slice(at, at + n * Type.BYTES_PER_ELEMENT)); };
  const ink = (() => { let n = 0; return () => 1 + (n = (n + 37) % 251); })();
  // One mesh of his as one drawable. `paint(tone, x, y, z)` says what colour a point is; without it, his own.
  const COLOURS = M.tones.map(t => hex(t[1])), NAMES = M.tones.map(t => t[0]), FACE = /^(Coin|Symbol|Tongue|Screen)/, INKED = /^(Drawn line|Black)$/, GLARE = /glare$/, SHINES = { "Coin": -2, "Ear metal": -3 };   // his lines are drawn already; his reflections come from the light (js/ink.js)
  const build = (m, paint) => {
    const P = view(Int16Array, m.points, m.n * 3), N = view(Int8Array, m.normals, m.n * 3), T = view(Uint8Array, m.tones, m.n), I = view(Uint16Array, m.index, m.corners), W = m.middles && view(Int16Array, m.middles, m.n * 3), U = m.under && view(Uint8Array, m.under, m.n), d = new Float32Array(m.n * FLOATS), k = M.scale / 32767;
    const lo = [99, 99, 99], hi = [-99, -99, -99];
    let at = 0;
    const shown = [];
    for (const [corners, line] of m.parts) {
      const base = ink();
      if (GLARE.test(NAMES[T[I[at]]])) { at += corners; continue; }
      for (const end = at + corners; at < end; at++) {
        const v = I[at], o = v * FLOATS, name = NAMES[T[v]], c = paint && paint(NAMES[T[v]], P[v * 3] * k, P[v * 3 + 1] * k, P[v * 3 + 2] * k) || COLOURS[T[v]];
        for (let a = 0; a < 3; a++) { const p = P[v * 3 + a] * k; d[o + a] = p; d[o + 3 + a] = N[v * 3 + a] / 127; d[o + 6 + a] = c[a]; lo[a] = Math.min(lo[a], p); hi[a] = Math.max(hi[a], p); }
        if (FACE.test(NAMES[T[v]])) d[o + 9] = 0.35;   // a coin shines a little, in any shade
        d[o + 10] = INKED.test(name) ? 255 : 1 + (base + T[v] * 7) % 253; d[o + 12] = paint ? -1 : SHINES[name] || -1.2; d[o + 13] = -1; shown.push(v);
        // His own lines, and the skin beside a painted band: the way to the middle in place of a colour, and the colour underneath packed behind it (js/ink.js).
        if (U && U[v] < 255) {
          const c = paint && paint(NAMES[U[v]], P[v * 3] * k, P[v * 3 + 1] * k, P[v * 3 + 2] * k) || COLOURS[U[v]], b = i => Math.round(Math.sqrt(clamp(c[i])) * 255);
          for (let a = 0; a < 3; a++) d[o + 6 + a] = W[v * 3 + a] * k;
          d[o + 13] = -2 - (b(0) * 65536 + b(1) * 256 + b(2)); if (line) d[o + 12] = -1.4;
        }
      }
    }
    const g = { data: d, index: Uint32Array.from(shown), count: shown.length, x: (lo[0] + hi[0]) / 2, y: (lo[1] + hi[1]) / 2, z: (lo[2] + hi[2]) / 2, r: Math.hypot(hi[0] - lo[0], hi[1] - lo[1], hi[2] - lo[2]) / 2 + 0.2, version: 0 };
    if (m.shapes) { g.rest = Float32Array.from(P, v => v * k); g.shapes = Object.fromEntries(Object.entries(m.shapes).map(([n, a]) => [n, Float32Array.from(view(Int16Array, a, m.n * 3), (v, i) => v * k - g.rest[i])])); g.now = Object.fromEntries(Object.keys(m.shapes).map(n => [n, 0])); }
    return g;
  };
  // Blends a face or a hand between the shapes Blender gave it; `want` holds a weight by name.
  const reshape = (g, want) => {
    let moved = false;
    for (const n in g.shapes) { const w = want[n] || 0; if (Math.abs(w - g.now[n]) > 0.004) moved = true; }
    if (!moved) return;
    const d = g.data;
    for (let i = 0, o = 0, p = 0; o < d.length; i += 3, o += FLOATS, p += 3) { d[o] = g.rest[p]; d[o + 1] = g.rest[p + 1]; d[o + 2] = g.rest[p + 2]; }
    for (const n in g.shapes) {
      const w = g.now[n] = want[n] || 0, s = g.shapes[n];
      if (w) for (let o = 0, p = 0; o < d.length; o += FLOATS, p += 3) { d[o] += s[p] * w; d[o + 1] += s[p + 1] * w; d[o + 2] += s[p + 2] * w; }
    }
    g.version++;
  };
  // Bends a hose along its path: points along the middle, and a sideways direction at each that never spins.
  const SIDE = new Float32Array(48 * 3);
  const bend = (g, row, from, n) => {
    if (!g.straight) { g.straight = g.data.slice(); g.x = g.y = 0; g.z = 2; g.r = 5; }
    const S = g.straight, d = g.data; let sx = 0, sy = 0, sz = 0;
    for (let i = 0; i < n; i++) {
      const a = from + Math.max(0, i - 1) * 3, b = from + Math.min(n - 1, i + 1) * 3; let x = row[b] - row[a], y = row[b + 1] - row[a + 1], z = row[b + 2] - row[a + 2]; const l = 1 / Math.hypot(x, y, z); x *= l; y *= l; z *= l;
      if (!i) { if (Math.abs(x) < 0.7) { sx = 0; sy = z; sz = -y; } else { sx = -z; sy = 0; sz = x; } }
      const q = sx * x + sy * y + sz * z; sx -= q * x; sy -= q * y; sz -= q * z; const k = 1 / Math.hypot(sx, sy, sz); sx *= k; sy *= k; sz *= k;
      SIDE[i * 3] = sx; SIDE[i * 3 + 1] = sy; SIDE[i * 3 + 2] = sz;
    }
    for (let o = 0; o < d.length; o += FLOATS) {
      const at = clamp(S[o + 2] / 3) * (n - 1), i = Math.min(Math.floor(at), n - 2), t = at - i, p = from + i * 3, s = i * 3, h = i > 0 ? 3 : 0, f = i < n - 2 ? 6 : 3;
      let ax = lerp(row[p + 3] - row[p - h], row[p + f] - row[p], t), ay = lerp(row[p + 4] - row[p + 1 - h], row[p + 1 + f] - row[p + 1], t), az = lerp(row[p + 5] - row[p + 2 - h], row[p + 2 + f] - row[p + 2], t); let l = 1 / Math.hypot(ax, ay, az); ax *= l; ay *= l; az *= l;
      let x = lerp(SIDE[s], SIDE[s + 3], t), y = lerp(SIDE[s + 1], SIDE[s + 4], t), z = lerp(SIDE[s + 2], SIDE[s + 5], t); const q = x * ax + y * ay + z * az; x -= q * ax; y -= q * ay; z -= q * az; l = 1 / Math.hypot(x, y, z); x *= l; y *= l; z *= l;
      const ux = ay * z - az * y, uy = az * x - ax * z, uz = ax * y - ay * x, u = S[o], v = S[o + 1], nu = S[o + 3], nv = S[o + 4], nw = S[o + 5];
      d[o] = lerp(row[p], row[p + 3], t) + u * x + v * ux; d[o + 1] = lerp(row[p + 1], row[p + 4], t) + u * y + v * uy; d[o + 2] = lerp(row[p + 2], row[p + 5], t) + u * z + v * uz;
      if (S[o + 13] < -1.5) { const a = S[o + 6], b = S[o + 7], c = S[o + 8] / 3 * (n - 1) * Math.hypot(row[p + 3] - row[p], row[p + 4] - row[p + 1], row[p + 5] - row[p + 2]); d[o + 6] = a * x + b * ux + c * ax; d[o + 7] = a * y + b * uy + c * ay; d[o + 8] = a * z + b * uz + c * az; }
      d[o + 3] = nu * x + nv * ux + nw * ax; d[o + 4] = nu * y + nv * uy + nw * ay; d[o + 5] = nu * z + nv * uz + nw * az;
    }
    g.version++;
  };

  // ---------- The rig ----------
  const JOINTS = ["Robot", "Wheel", "Torso", "Neck", "Head", "Eyes", "Antenna left", "Antenna right", "Shoulder joint left", "Forearm left", "Hand left", "Shoulder joint right", "Forearm right", "Hand right", "Phone"];
  const ARM = ["Shoulder joint", "Forearm", "Hand"], PATHS = 48, POINTS = 17;   // an arm in one row: three joints, then the two hoses
  const rig = (stance, paint, skip) => {
    const S = M.stances[stance], at = Object.fromEntries(JOINTS.map(j => [j, mat4.create()])), root = node(), frame = node({ rotation: { x: -PI / 2, y: 0, z: 0 }, scale: { x: SIZE, y: SIZE, z: SIZE } }), geometry = {}, wheel = [mat4.create(), mat4.create()];
    const held = [];
    add(root, frame);
    for (const m of M.meshes) {
      if (skip && skip(m) || m.joint === "Phone" && !S.phone) continue;
      const matrix = m.joint === "hose" ? at.Torso : m.name.startsWith("Eye") ? at.Eyes : m.joint === "Wheel" ? wheel[m.name === "Wheel left" ? 0 : 1] : at[m.joint];
      const part = node({ geometry: geometry[m.name] = build(m, paint), matrix, castShadow: m.joint !== "Phone" }); add(frame, part); if (m.joint === "Phone") held.push(part);   // as on his own page, the phone never darkens his face
    }
    let W, frames, phone;
    const arm = { left: new Float32Array(S.arms.left.length), right: new Float32Array(S.arms.right.length) }, shown = { left: -1, right: -1 }, open = { Open: 0 };
    const hoses = side => { bend(geometry[`Upper arm ${side}`], arm[side], PATHS, POINTS); bend(geometry[`Wrist ${side}`], arm[side], PATHS + POINTS * 3, POINTS); };
    const fingers = ["Finger left 1", "Finger left 2", "Finger left 3", "Thumb left"].map(n => geometry[n]);
    // The left arm at any moment of the wave made in Blender; before it and after it, he has hold of his phone.
    const wave = t => {
      const f = clamp(t * W.fps, 0, W.rows - 1);
      if (f === shown.left) return;
      shown.left = f;
      const i = Math.min(Math.floor(f), W.rows - 2), k = f - i, a = i * W.wide, b = a + W.wide, row = arm.left;
      open.Open = lerp(frames[a], frames[b], k) / 3000;
      for (let j = 0; j < row.length; j++) row[j] = lerp(frames[a + 1 + j], frames[b + 1 + j], k) / 3000;
      hoses("left"); for (const g of fingers) reshape(g, open);
    };
    // Everything that rides on the torso, once the torso and head are placed.
    const ride = () => { for (const side of ["left", "right"]) for (let j = 0; j < 3; j++) times(at[`${ARM[j]} ${side}`], at.Torso, arm[side].subarray(j * 16, j * 16 + 16)); if (phone) times(at.Phone, at.Torso, phone); };
    const R = { root, frame, at, wheel, geometry, wave, ride, joints: null, seconds: 0, up: 0, down: 0,
      // The same body in another of the stances Blender gave him: how his arms hang, and whether his phone is in them.
      take(name) {
        const T = M.stances[name];
        W = M.waves[name]; frames = view(Int16Array, W.at, W.rows * W.wide); phone = T.phone; shown.left = -1;
        arm.left.set(T.arms.left); arm.right.set(T.arms.right); hoses("left"); hoses("right");
        R.joints = T.joints; R.seconds = (W.rows - 1) / W.fps; R.up = W.up / W.fps; R.down = W.down / W.fps;
        for (const n of held) n.visible = !!phone;
      } };
    R.take(stance);
    return R;
  };
  const SQUARE = mat4.create(), NO_TURN = m => { const r = Float32Array.from(m); r[12] = r[13] = r[14] = 0; return r; };

  const create = () => {
    const R = rig("phone"), { root, at, geometry: G } = R, rand = random(77);
    R.frame.position.y = 0.37 * SIZE;   // his tyres reach that far below his own zero: stand him on the ground, not in it
    // Where his nose points at rest, which way the phone's camera looks, both in degrees round from straight ahead.
    const heading = m => Math.atan2(-m[4], m[5]) * 180 / PI, rest = mat4.create(), LIMITS = { phone: [-24, 34], standing: [-30, 42] };
    const stances = Object.fromEntries(Object.keys(LIMITS).map(name => {
      const S = M.stances[name], J = S.joints; times(rest, J.Torso, J.Head); const HEAD = heading(rest); let LENS = 0; if (S.phone) { times(rest, J.Torso, S.phone); LENS = heading(rest); }
      return [name, { J, HEAD, LENS, LO: LIMITS[name][0], HI: LIMITS[name][1], neck: [-Math.asin(J.Neck[9]) * 180 / PI, Math.asin(J.Neck[8]) * 180 / PI], masts: ["left", "right"].map(s => ({ m: J[`Antenna ${s}`], turn: NO_TURN(J[`Antenna ${s}`]), at: at[`Antenna ${s}`] })) }];
    }));
    let stance = "phone", { J, HEAD, LENS, LO, HI, neck, masts } = stances.phone, humour = null;
    const eyes = [["Eye left", "Eye shine left"], ["Eye right", "Eye shine right"]].map(p => ({ parts: p.map(n => G[n]), Happy: 0, Wide: 0, Shut: 0 })), mouth = { parts: [G.Mouth, G.Tongue], Smile: 0, Laugh: 0, Surprised: 0, Talk: 0 };
    let speed = 0, want = 0, waveT = 9, nodT = 0, scanT = 0, happy = 0, idleT = 4, fidget = 0, fidgetT = 0, blinkAt = 2, talking = false, syl = 0, lips = "Smile", hold = 0, pitch = 0, pitchV = 0, roll = 0, last = 0, spinning = 0, rolled = [0, 0];
    let yaw = 0, nod = 0, tilt = 0, twist = 0, pivot = 0, eyeX = 0, eyeZ = 0, scan = 0;
    const spring = { x: 0, vx: 0, y: 0, vy: 0 }, spot = { x: 0, y: 0, z: 0 }; let look = null;
    const bot = {
      node: root, headY: TALL * 0.72,
      setMove(s) { want = s || 0; },
      wave() { if (waveT > R.down) waveT = 0; }, nod() { nodT = 0.9; }, scan(on = true) { scanT = on === true ? 3.2 : on || 0; }, cheer() { happy = 2.2; },
      setTalking(on) { talking = !!on; },
      // "phone" is how he goes about; "standing" puts it away, for a talk.
      stand(name) { if (name === stance) return; stance = name; ({ J, HEAD, LENS, LO, HI, neck, masts } = stances[name]); waveT = 9; scanT = 0; fidgetT = 0; R.take(name); },
      // The face he keeps when he isn't speaking: "Smile", "Laugh" or "Surprised"; nothing is his own business again.
      feel(name) { humour = name || null; },
      look(x, y, z) { if (x === null || x === undefined) { look = null; return; } spot.x = x; spot.y = y; spot.z = z; look = spot; hold = 0.4; },
      // Where his reflections fall, for somebody looking from `eye`: straight on, they lie as they do in his picture.
      shine(eye, coin, ear) {
        const H = at.Head, a = root.rotation.y, c = Math.cos(a), s = Math.sin(a), wx = eye.x - root.position.x, wy = eye.y - root.position.y - bot.headY, wz = eye.z - root.position.z, l = 1 / Math.hypot(wx, wy, wz);
        const x = (wx * c - wz * s) * l, y = -(wx * s + wz * c) * l, z = wy * l, on = i => H[i] * x + H[i + 1] * y + H[i + 2] * z;
        const lean = clamp(Math.atan2(H[2], H[10]), -0.35, 0.35), across = on(0) / 0.45, high = on(8) / 0.45, C = Math.cos(lean), S = Math.sin(lean);
        coin[0] = across * C - high * S; coin[1] = across * S + high * C; coin[2] = C; coin[3] = S;
        for (let i = 0; i < 3; i++) ear[i] = (on(i * 4) + H[i * 4 + 2]) * 0.7;
      },
      update(dt, t) {
        const was = speed; speed += (want - speed) * damp(9, dt);
        const push = clamp((speed - was) / Math.max(dt, 1e-3) * 0.10, -0.30, 0.30), rate = turn(root.rotation.y - last) / Math.max(dt, 1e-3); last = root.rotation.y;
        spinning += (clamp(rate, -5, 5) - spinning) * damp(8, dt);
        // Lean: a sprung body on two wheels. Into the push, a little forward at speed, over into a bend.
        pitchV += ((push + speed * 0.10 - pitch) * 95 - pitchV * 11) * dt; pitch += pitchV * dt;
        roll += (clamp(spinning * speed * 0.040, -0.16, 0.16) - roll) * damp(7, dt);
        for (let i = 0; i < 2; i++) rolled[i] = (rolled[i] + (speed * 5.4 * dt / TYRE + (i ? -1 : 1) * spinning * dt * 0.99) * 180 / PI) % 360;
        // What he is about.
        waveT += dt; nodT -= dt; scanT -= dt; happy -= dt; fidgetT -= dt; hold -= dt;
        const still = speed < 0.06, waving = waveT < R.seconds;
        if (still && !waving && scanT <= 0) { idleT -= dt; if (idleT <= 0) { fidget = stance === "phone" ? Math.floor(rand() * 4) : 1 + Math.floor(rand() * 3); fidgetT = 2.6; idleT = 6 + rand() * 6; } } else if (!still) idleT = 3.5;
        const idle = still && fidgetT > 0 && !(look && hold > 0) && scanT <= 0, F = 2.6 - fidgetT, on = idle ? between(F, 0.1, 0.6, 1.9, 2.5) : 0;
        scan += ((scanT > 0 ? 1 : 0) - scan) * damp(6, dt);
        // Where he looks: at whom he was told, else where he is going. His head goes first, then his waist makes up the rest.
        let face = HEAD + spinning * 8, dip = 0, wantX = 0, wantZ = 0, lean = 0;
        if (look && hold > 0) { const dx = look.x - root.position.x, dz = look.z - root.position.z, dy = look.y - root.position.y - bot.headY; face = clamp(turn(Math.atan2(dx, dz) - root.rotation.y) * 180 / PI, -70, 70); dip = clamp(-Math.atan2(dy, Math.hypot(dx, dz)) * 180 / PI, -12, 12); lean = 4; }
        else if (idle && fidget === 0) { dip = 6 * on; face -= 5 * on; wantZ = 0.05 * on * ((t * 1.4 % 1) * -2 + 0.6); }   // reads his phone
        else if (idle) { const way = fidget === 1 ? 1 : -1; if (fidget < 3) { face += 22 * way * on; wantX = 0.09 * way * on; dip = -4 * on; } else lean = 8 * on; }
        const turnTo = clamp(face - HEAD, LO, HI), more = clamp(face - HEAD - turnTo, -30, 30);
        yaw += (turnTo - yaw) * damp(7, dt); twist += (more - twist) * damp(5, dt); pivot += (-LENS * scan - pivot) * damp(9, dt);
        nod += (dip - pitch * 40 - nod) * damp(9, dt); tilt += (lean + (waving ? 3 : 0) - tilt) * damp(5, dt); eyeX += (wantX - eyeX) * damp(14, dt); eyeZ += (wantZ - eyeZ) * damp(14, dt);
        const breathe = 1 - Math.min(1, speed), w = t * PI / 2, giggle = happy > 0 ? Math.sin(t * 30) : 0, hop = happy > 1.6 ? Math.sin((2.2 - happy) / 0.6 * PI) * 0.75 : 0;
        const Y = clamp(yaw, LO, HI), D = clamp(nod + 1.2 * breathe * Math.sin(2 * w) + (nodT > 0 ? Math.sin((0.9 - nodT) / 0.9 * PI * 4) * 9 : 0) + giggle * 1.1, -12, 12), L = clamp(tilt + 2.5 * breathe * Math.sin(w - 0.5) + (talking ? Math.sin(t * 2.6) * 2.5 : 0), -8, 8);
        // Placed in the order Blender hangs them.
        const all = at.Robot; all.set(SQUARE); shift(all, 0, 0, HUB + hop); spin(all, 1, roll * 180 / PI);
        for (let i = 0; i < 2; i++) { const m = R.wheel[i]; m.set(all); spin(m, 0, rolled[i]); shift(m, 0, 0, -HUB); }
        spin(all, 0, pitch * 180 / PI); spin(all, 2, pivot); shift(all, 0, 0, -HUB);
        const torso = at.Torso; torso.set(all); shift(torso, 0, 0, 0.06 * breathe * Math.sin(2 * w) + 0.03 * Math.sin(t * 21) * Math.min(1, speed) + giggle * 0.035); times(torso, torso, J.Torso); spin(torso, 2, twist + Y * 0.1); spin(torso, 1, 1.2 * breathe * Math.sin(w));
        times(at.Head, torso, J.Head); spin(at.Head, 2, Y); spin(at.Head, 1, L); spin(at.Head, 0, D);
        // The neck leans half as far as the head, but never so far that it touches the rim of the body.
        times(at.Neck, torso, J.Neck); spin(at.Neck, 2, Y / 2); const room = clamp((8.5 - Math.hypot(neck[0], neck[1])) / Math.max(0.01, Math.hypot(D, L) / 2)); spin(at.Neck, 1, L / 2 * room); spin(at.Neck, 0, D / 2 * room);
        // Antennas: two springs that lag behind his head and every push.
        const px = D - pitch * 60 - push * 60 - hop * 9, py = L - (Y + twist) * 0.35 - spinning * 5;
        for (let k = 0; k < 4; k++) { const h = dt / 4; spring.vx += (260 * (px - spring.x) - 11 * spring.vx) * h; spring.x += spring.vx * h; spring.vy += (260 * (py - spring.y) - 11 * spring.vy) * h; spring.y += spring.vy * h; }
        for (const a of masts) { a.at.set(at.Head); shift(a.at, a.m[12], a.m[13], a.m[14]); spin(a.at, 1, clamp((spring.y - py) * 1.5, -20, 20)); spin(a.at, 0, clamp((spring.x - px) * 1.5, -20, 20)); times(a.at, a.at, a.turn); }
        // His eyes slide over the coin, pressed flat enough to pass behind the bitcoin sign.
        at.Eyes.set(at.Head); shift(at.Eyes, eyeX, -2.39 * 0.6, eyeZ); for (let i = 4; i < 7; i++) at.Eyes[i] *= 0.4;
        R.wave(waving ? waveT : 0); R.ride();
        // Face.
        if (t > blinkAt + 0.3) blinkAt = t + 2.2 + rand() * 3.3;
        const laugh = happy > 0 || waving && waveT > 0.5 && waveT < R.down + 0.2, shut = between(t - blinkAt, 0, 0.08, 0.12, 0.25), k = damp(18, dt);
        for (const e of eyes) { e.Happy += ((laugh ? 1 : 0) - e.Happy) * k; const h = e.Happy; e.Shut = shut * (1 - h); for (const g of e.parts) reshape(g, e); }
        if (talking) { syl -= dt; if (syl <= 0) { syl = 0.08 + rand() * 0.09; const c = rand(); lips = c < 0.45 ? "Talk" : c < 0.7 ? "Laugh" : c < 0.85 ? "" : "Smile"; } } else lips = laugh ? "Laugh" : humour || (still ? "" : "Smile");
        for (const n of ["Smile", "Laugh", "Surprised", "Talk"]) mouth[n] += ((lips === n ? 1 : 0) - mouth[n]) * k;
        for (const g of mouth.parts) reshape(g, mouth);
      }
    };
    return bot;
  };

  // ---------- The Other One ----------
  // The same mould, run by somebody in a hurry: dull green paint that missed the corners, a flat coin, a box where the wheels go,
  // a tape deck in the chest, and one arm that waves whether or not anybody is there.
  const createOther = place => {
    const GREEN = hex("#5da84c"), DARK = hex("#4a8f42"), BARE = hex("#eae5da"), TIN = hex("#8b8f8c"), BRASS = hex("#d9a441"), DULL = hex("#e2ac45"), MUD = hex("#5a4a40");
    const missed = (x, y, z) => Math.sin(x * 2.7 + 1.3) * Math.sin(y * 2.3 + z * 1.1) + Math.sin(z * 2.9 + x * 1.7 + 0.6) * 0.7 > 1.12;
    const COAT = { "Shell": (x, y, z) => missed(x, y, z) ? BARE : GREEN, "Blue metal": () => TIN, "Pale blue": () => TIN, "Ear metal": () => TIN, "Ear glare": () => TIN, "Ear centre": () => MUD, "Coin": () => DULL, "Coin glare": () => DULL, "Coin rim": () => BRASS, "Symbol": () => BARE, "Palm": () => DARK, "Hose metal": () => DARK };
    const R = rig("standing", (tone, x, y, z) => COAT[tone]?.(x, y, z), m => m.joint === "Wheel" || m.name === "Frame"), { root, at, joints: J, geometry: G } = R, size = 0.98;
    Object.assign(root.position, { x: place.x, y: place.y || 0, z: place.z }); root.rotation.y = place.yaw || 0; Object.assign(root.scale, { x: size, y: size, z: size }); root.visible = false;
    // The box he stands on, and the deck.
    const c = SK.clay.clay();
    c.box({ size: [0.36, 0.17, 0.30], at: [0, 0.135, 0], color: "#eae5da", id: 203 }).box({ size: [0.46, 0.05, 0.38], at: [0, 0.025, 0], color: "#6b4a34", id: 204 });
    c.tube({ path: [[0.14, 0.14, -0.15], [0.20, 0.10, -0.24], [0.14, 0.02, -0.34], [0.26, 0.02, -0.55]], r: 0.009, sides: 5, color: "#2a2430", id: 218 });
    add(root, node({ geometry: c.done(), scale: { x: FIT, y: FIT, z: FIT } }));
    const d = SK.clay.clay();
    d.box({ size: [0.235, 0.165, 0.03], at: [0, 0, 0], color: "#4a8f42", id: 207 }).box({ size: [0.165, 0.070, 0.012], at: [0, 0.022, 0.016], color: "#2a2430", id: 208 });
    for (const m of [-1, 1]) d.cyl({ r: 0.022, h: 0.010, sides: 10, at: [m * 0.042, 0.022, 0.024], rot: [PI / 2, 0, 0], color: "#d8cfb8", id: 209 }).cyl({ r: 0.008, h: 0.013, sides: 6, at: [m * 0.042, 0.022, 0.025], rot: [PI / 2, 0, 0], color: "#5a4a40", id: 210 });
    for (let i = 0; i < 5; i++) d.box({ size: [0.026, 0.016, 0.018], at: [-0.070 + i * 0.035, -0.052, 0.020], color: i === 1 ? "#b3202f" : "#8b8f8c", id: 211 + i % 2 });
    const deck = node({ position: { x: 0, y: -1.94, z: 1.65 }, rotation: { x: PI / 2, y: 0, z: 0 }, scale: { x: FIT / SIZE, y: FIT / SIZE, z: FIT / SIZE } }), chest = node({ matrix: at.Torso }); add(deck, node({ geometry: d.done() })); add(chest, deck); add(R.frame, chest);
    const smile = { Smile: 1 }, wide = { Wide: 0.7 }; reshape(G.Mouth, smile); reshape(G.Tongue, smile); for (const n of ["Eye left", "Eye shine left", "Eye right", "Eye shine right"]) reshape(G[n], wide);
    const masts = ["left", "right"].map((s, i) => [at[`Antenna ${s}`], J[`Antenna ${s}`], i ? 24 : -6]), flat = Float32Array.from(J.Torso); for (const i of [1, 2, 4, 6, 8, 9]) flat[i] = 0; flat[0] = flat[5] = flat[10] = 1;
    let talking = false, arm = 0;
    return {
      node: root, id: "other", x: place.x, z: place.z, headY: TALL * 0.72 * size, mood: "neutral",
      setMood() {}, setTalking(on) { talking = !!on; }, lookAt() {}, gesture() {},
      update(dt, t) {
        // Clockwork: it turns in jerks, and buzzes when the tape runs.
        const step = Math.floor(t * 1.4), k = smooth(0, 0.16, t * 1.4 - step), a = i => ((i * 7919) % 5 - 2) * 6;
        at.Robot.set(flat); at.Robot[12] = at.Robot[13] = at.Robot[14] = 0; at.Torso.set(flat); spin(at.Torso, 1, talking ? Math.sin(t * 52) * 0.25 : 0);
        times(at.Head, at.Torso, J.Head); spin(at.Head, 2, lerp(a(step), a(step + 1), k)); spin(at.Head, 1, 5); shift(at.Head, 0, 0, talking ? Math.abs(Math.sin(t * 17)) * 0.08 : 0);
        times(at.Neck, at.Torso, J.Neck);
        for (const [m, rest, bent] of masts) { times(m, at.Head, rest); spin(m, 1, bent); }
        at.Eyes.set(at.Head); shift(at.Eyes, 0.05, -2.39 * 0.6, 0); for (let i = 4; i < 7; i++) at.Eyes[i] *= 0.4;
        // It waves, sticks, and waves again.
        const c2 = t % 5.2, to = R.up + (c2 < 3.4 ? Math.round((R.down - R.up) * (c2 / 3.4) * 9) / 9 : R.down - R.up); arm += (to - arm) * Math.min(1, dt * 14);
        R.wave(arm); R.ride();
      }
    };
  };
  SK.bot = { create, createOther };
})();
