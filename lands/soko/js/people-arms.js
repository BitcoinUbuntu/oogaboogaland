// PoWBoT's arms, worked out live. It is the recipe his Blender file places them by (place_arm in the studio's 002-robot/build_robot.py):
// the ball turns to face the arm, and a hose leaves and arrives squarely through the flat end of whatever it joins. So the hoses stay in
// their cuffs in any pose at all, and a pose is only a handful of numbers: which way the arm leaves the shoulder, where the forearm is, where
// the hand is. All of it in the frame of his torso, in his own units: z up, he faces -y, his left is +x.
(() => {
  "use strict";
  const SK = window.SK, { clamp } = SK.math;
  const PATHS = 48, POINTS = 17, FINE = 28;   // where the hoses start in a row, points along each, and how finely the curve is measured
  const BALL = 0.63 * Math.cos(Math.asin(0.595 / 0.63)) * 0.8, MOUTH = 1.3;   // from the shoulder's middle to where its hose starts; the forearm's length
  const unit = v => { const l = 1 / Math.hypot(v[0], v[1], v[2]); return v.map(x => x * l); };
  // Where the hand's cap is cut flat, and which way it faces, in the hand's own frame.
  const CAP = { left: { out: 1, middle: [0.473, 0.45, -0.245], way: unit([-0.52, -0.792, 0.319]) }, right: { out: -1, middle: [-0.631, 0.6, -0.191], way: unit([0.631, -0.762, 0.144]) } };

  // A pose: 0 the way out of the shoulder, 3 the elbow end of the forearm, 6 its turn, 10 the middle of the cap's cut, 13 the hand's turn.
  const SIZE = 17, pose = () => new Float64Array(SIZE);
  const turned = (o, q, i, x, y, z) => {
    const a = q[i], b = q[i + 1], c = q[i + 2], d = q[i + 3], u = 2 * (b * z - c * y), v = 2 * (c * x - a * z), w = 2 * (a * y - b * x);
    o[0] = x + d * u + b * w - c * v; o[1] = y + d * v + c * u - a * w; o[2] = z + d * w + a * v - b * u; return o;
  };
  const quat = (o, i, m, k) => {
    const r = (c, a) => m[k + c * 4 + a], t = r(0, 0) + r(1, 1) + r(2, 2);
    if (t > 0) { const s = Math.sqrt(t + 1) * 2; o[i + 3] = s / 4; o[i] = (r(1, 2) - r(2, 1)) / s; o[i + 1] = (r(2, 0) - r(0, 2)) / s; o[i + 2] = (r(0, 1) - r(1, 0)) / s; return; }
    const a = r(0, 0) > r(1, 1) && r(0, 0) > r(2, 2) ? 0 : r(1, 1) > r(2, 2) ? 1 : 2, b = (a + 1) % 3, c = (a + 2) % 3, s = Math.sqrt(1 + r(a, a) - r(b, b) - r(c, c)) * 2;
    o[i + a] = s / 4; o[i + b] = (r(a, b) + r(b, a)) / s; o[i + c] = (r(a, c) + r(c, a)) / s; o[i + 3] = (r(b, c) - r(c, b)) / s;
  };
  // One turn after another: o = a, then b on top of it.
  const then = (o, i, b, j, a, k) => {
    const x = a[k], y = a[k + 1], z = a[k + 2], w = a[k + 3], X = b[j], Y = b[j + 1], Z = b[j + 2], W = b[j + 3];
    o[i] = W * x + X * w + Y * z - Z * y; o[i + 1] = W * y - X * z + Y * w + Z * x; o[i + 2] = W * z + X * y - Y * x + Z * w; o[i + 3] = W * w - X * x - Y * y - Z * z;
  };
  const place = (m, k, q, i, x, y, z) => {
    const a = q[i], b = q[i + 1], c = q[i + 2], d = q[i + 3];
    m[k] = 1 - 2 * (b * b + c * c); m[k + 1] = 2 * (a * b + c * d); m[k + 2] = 2 * (a * c - b * d); m[k + 3] = 0;
    m[k + 4] = 2 * (a * b - c * d); m[k + 5] = 1 - 2 * (a * a + c * c); m[k + 6] = 2 * (b * c + a * d); m[k + 7] = 0;
    m[k + 8] = 2 * (a * c + b * d); m[k + 9] = 2 * (b * c - a * d); m[k + 10] = 1 - 2 * (a * a + b * b); m[k + 11] = 0;
    m[k + 12] = x; m[k + 13] = y; m[k + 14] = z; m[k + 15] = 1;
  };
  const T = [0, 0, 0], T2 = [0, 0, 0], Q = new Float64Array(8);

  // The pose behind a row of his model: three joints and two hoses, as Blender wrote them.
  const read = (side, row, o = pose()) => {
    const c = CAP[side]; for (let i = 0; i < 3; i++) { o[i] = row[8 + i]; o[3 + i] = row[28 + i]; }
    quat(o, 6, row, 16); quat(o, 13, row, 32); turned(T, o, 13, ...c.middle); for (let i = 0; i < 3; i++) o[10 + i] = row[44 + i] + T[i];
    return o;
  };
  // Part of the way from one pose to another; each joint takes the short way round.
  const mix = (o, a, b, k) => {
    for (let i = 0; i < SIZE; i++) o[i] = a[i] + (b[i] - a[i]) * k;
    for (const i of [6, 13]) {
      const s = a[i] * b[i] + a[i + 1] * b[i + 1] + a[i + 2] * b[i + 2] + a[i + 3] * b[i + 3] < 0 ? -1 : 1; let l = 0;
      for (let j = i; j < i + 4; j++) { o[j] = a[j] * (1 - k) + b[j] * k * s; l += o[j] * o[j]; } l = 1 / Math.sqrt(l); for (let j = i; j < i + 4; j++) o[j] *= l;
    }
    const l = 1 / Math.hypot(o[0], o[1], o[2]); o[0] *= l; o[1] *= l; o[2] *= l; return o;
  };
  // A movement through several poses without stopping at them: `keys` is a list of [second, pose, how freely it passes through].
  const track = (o, keys, t) => {
    let i = 0; while (i < keys.length - 2 && t > keys[i + 1][0]) i++;
    const [ta, a, fa] = keys[i], [tb, b, fb] = keys[i + 1], w = tb - ta, x = clamp((t - ta) / w), x2 = x * x, x3 = x2 * x, ha = x3 - 2 * x2 + x, hb = x3 - x2, k = 3 * x2 - 2 * x3, z = keys[i - 1], y = keys[i + 2];
    for (let j = 0; j < SIZE; j++) o[j] = a[j] + (b[j] - a[j]) * k + (z ? ha * w * fa * (b[j] - z[1][j]) / (tb - z[0]) : 0) + (y ? hb * w * fb * (y[1][j] - a[j]) / (y[0] - ta) : 0);
    return tidy(o);
  };
  const tidy = o => { let l = 1 / Math.hypot(o[0], o[1], o[2]); for (let j = 0; j < 3; j++) o[j] *= l; for (const i of [6, 13]) { l = 1 / Math.hypot(o[i], o[i + 1], o[i + 2], o[i + 3]); for (let j = i; j < i + 4; j++) o[j] *= l; } return o; };
  // The keys of a track must turn the short way round, from each to the next.
  const align = keys => { for (let n = 1; n < keys.length; n++) for (const i of [6, 13]) { const a = keys[n - 1][1], b = keys[n][1]; if (a[i] * b[i] + a[i + 1] * b[i + 1] + a[i + 2] * b[i + 2] + a[i + 3] * b[i + 3] < 0) for (let j = i; j < i + 4; j++) b[j] = -b[j]; } return keys; };
  // While a hand travels, its forearm goes with it: `loosen` keeps the elbow as how far it is from where the hand would have it, and `fasten`
  // puts it back, neither further from the shoulder than the hose of the upper arm reaches nor so near that it would crumple.
  const REACH = 1.62, NEAR = 1, FOLD = Math.cos(42 * Math.PI / 180), behind = (side, o) => { turned(T, o, 13, ...CAP[side].way); turned(T2, o, 6, 0, 0, 1); for (let i = 0; i < 3; i++) T[i] = o[10 + i] - T[i] * 0.52 - T2[i] * (MOUTH + 0.41); };
  const loosen = (side, o) => { behind(side, o); for (let i = 0; i < 3; i++) o[3 + i] -= T[i]; return o; };
  const facing = (o, fx, fy, fz) => { Q[0] = T2[1] * fz - T2[2] * fy; Q[1] = T2[2] * fx - T2[0] * fz; Q[2] = T2[0] * fy - T2[1] * fx; Q[3] = 1 + T2[0] * fx + T2[1] * fy + T2[2] * fz; const q = 1 / Math.hypot(Q[0], Q[1], Q[2], Q[3]); for (let i = 0; i < 4; i++) Q[i] *= q; then(o, 6, Q, 0, o, 6); };   // turns the forearm from T2 to face f
  const fasten = (side, o, round = 0) => {
    // A wrist that would fold further than it can brings the forearm round with it.
    turned(T, o, 13, ...CAP[side].way); turned(T2, o, 6, 0, 0, 1); const c = T[0] * T2[0] + T[1] * T2[1] + T[2] * T2[2];
    if (c < FOLD) { const n = 1 / Math.sqrt(1 - c * c), s = Math.sqrt(1 - FOLD * FOLD); facing(o, T[0] * FOLD + (T2[0] - c * T[0]) * n * s, T[1] * FOLD + (T2[1] - c * T[1]) * n * s, T[2] * FOLD + (T2[2] - c * T[2]) * n * s); }
    behind(side, o); for (let i = 0; i < 3; i++) o[3 + i] += T[i];
    const x = CAP[side].out * 2.194, y = -0.582, z = 2.794;
    for (let n = 0; n < 4; n++) {
      const dx = o[3] - x, dy = o[4] - y, dz = o[5] - z, l = Math.hypot(dx, dy, dz); if (l < REACH + 0.01 && l > NEAR - 0.01) break;
      // Too far, the elbow comes in; too near, it goes out sideways; and the forearm turns about its own mouth to follow.
      turned(T2, o, 6, 0, 0, 1); const mx = o[3] + T2[0] * (MOUTH + 0.2), my = o[4] + T2[1] * (MOUTH + 0.2), mz = o[5] + T2[2] * (MOUTH + 0.2); const k = Math.min(1, REACH / l), w = l < NEAR ? CAP[side].out * Math.sqrt(NEAR * NEAR - dy * dy - dz * dz) : dx * k; let fx = mx - x - w, fy = my - y - dy * k, fz = mz - z - dz * k; const f = 1 / Math.hypot(fx, fy, fz); fx *= f; fy *= f; fz *= f;
      facing(o, fx, fy, fz); o[3] = mx - fx * (MOUTH + 0.2); o[4] = my - fy * (MOUTH + 0.2); o[5] = mz - fz * (MOUTH + 0.2);
    }
    // Under way the arm leaves the shoulder so that its hose is one even arc to the elbow, never a kink; `round` is how much of that. Never into his body.
    if (round > 0) {
      turned(T2, o, 6, 0, 0, 1); let dx = o[3] - x, dy = o[4] - y, dz = o[5] - z, l = 1 / Math.hypot(dx, dy, dz); dx *= l; dy *= l; dz *= l; const c = 2 * (dx * T2[0] + dy * T2[1] + dz * T2[2]), out = CAP[side].out;
      const ux = out * Math.max(0.35, out * (c * dx - T2[0])), uy = c * dy - T2[1], uz = c * dz - T2[2]; o[0] += (ux - o[0]) * round; o[1] += (uy - o[1]) * round; o[2] += (uz - o[2]) * round; l = 1 / Math.hypot(o[0], o[1], o[2]); o[0] *= l; o[1] *= l; o[2] *= l;
    }
    return o;
  };
  // A pose from where the hand must be: its matrix, which way the forearm points, and which way the arm leaves the shoulder. The forearm is
  // set back from the hand by as much hose as shows at his wrist when his arms hang.
  const reach = (side, hand, along, leave) => {
    const c = CAP[side], o = pose(), f = unit(along), u = unit(leave), up = Math.abs(f[2]) > 0.9 ? [0, 1, 0] : [0, 0, 1], x = unit([up[1] * f[2] - up[2] * f[1], up[2] * f[0] - up[0] * f[2], up[0] * f[1] - up[1] * f[0]]), y = [f[1] * x[2] - f[2] * x[1], f[2] * x[0] - f[0] * x[2], f[0] * x[1] - f[1] * x[0]];
    quat(o, 13, hand, 0); turned(T, o, 13, ...c.middle); turned(T2, o, 13, ...c.way); quat(o, 6, [...x, 0, ...y, 0, ...f, 0], 0);
    for (let i = 0; i < 3; i++) { o[i] = u[i]; o[10 + i] = hand[12 + i] + T[i]; o[3 + i] = o[10 + i] - T2[i] * 0.52 - f[i] * (MOUTH + 0.41); }
    return o;
  };
  // Swings a hanging arm: each angle in radians, forward and outward. The whole arm from the shoulder, the forearm on top of that from
  // the elbow, and the hand from the wrist.
  const about = (forward, outward) => { const a = -forward / 2, b = -outward / 2, x = Math.sin(a), c = Math.cos(a), y = Math.sin(b), d = Math.cos(b); Q[0] = x * d; Q[1] = y * c; Q[2] = -y * x; Q[3] = c * d; };
  const carry = (o, i, x, y, z) => { turned(T, Q, 0, o[i] - x, o[i + 1] - y, o[i + 2] - z); o[i] = x + T[0]; o[i + 1] = y + T[1]; o[i + 2] = z + T[2]; };
  const swing = (side, o, s) => {
    const out = CAP[side].out, x = out * 2.194, y = -0.582, z = 2.794;
    about(s.arm, s.armOut * out); turned(T, Q, 0, o[0], o[1], o[2]); for (let i = 0; i < 3; i++) o[i] += (T[i] - o[i]) * 0.6; { const l = 1 / Math.hypot(o[0], o[1], o[2]); o[0] *= l; o[1] *= l; o[2] *= l; }
    carry(o, 3, x, y, z); then(o, 6, Q, 0, o, 6); carry(o, 10, x, y, z); then(o, 13, Q, 0, o, 13);
    about(s.elbow, s.elbowOut * out); then(o, 6, Q, 0, o, 6); carry(o, 10, o[3], o[4], o[5]); then(o, 13, Q, 0, o, 13);
    about(s.wrist, s.wristOut * out); turned(T2, o, 6, 0, 0, MOUTH + 0.1); carry(o, 10, o[3] + T2[0], o[4] + T2[1], o[5] + T2[2]); then(o, 13, Q, 0, o, 13);
    return o;
  };

  // A hose from a, leaving along u, to b, arriving along v: evenly spaced points, `count` of `whole` equal steps of it.
  const dense = new Float64Array((FINE + 1) * 3), far = new Float64Array(FINE + 1);
  const hose = (row, at, ax, ay, az, ux, uy, uz, bx, by, bz, vx, vy, vz, whole) => {
    const pull = 0.4 * Math.hypot(bx - ax, by - ay, bz - az);
    for (let i = 0; i <= FINE; i++) {
      const t = i / FINE, s = 1 - t, a = s * s * s, b = 3 * s * s * t, c = 3 * s * t * t, d = t * t * t, k = i * 3;
      dense[k] = a * ax + b * (ax + ux * pull) + c * (bx - vx * pull) + d * bx; dense[k + 1] = a * ay + b * (ay + uy * pull) + c * (by - vy * pull) + d * by; dense[k + 2] = a * az + b * (az + uz * pull) + c * (bz - vz * pull) + d * bz;
      far[i] = i ? far[i - 1] + Math.hypot(dense[k] - dense[k - 3], dense[k + 1] - dense[k - 2], dense[k + 2] - dense[k - 1]) : 0;
    }
    for (let i = 0, k = 0; i < POINTS; i++) {
      const want = far[FINE] * Math.min(1, i * 3 / whole); while (k < FINE - 1 && far[k + 1] < want) k++;
      const t = (want - far[k]) / (far[k + 1] - far[k]); for (let j = 0; j < 3; j++) row[at + i * 3 + j] = dense[k * 3 + j] + (dense[k * 3 + 3 + j] - dense[k * 3 + j]) * t;
    }
    return far[FINE];
  };
  const out = [0, 0, 0], along = [0, 0, 0], way = [0, 0, 0];
  // Writes a pose out as a row: the joints, and the hoses between them.
  const lay = (side, o, row, long) => {
    const c = CAP[side], ax = c.out * 2.194, ay = -0.582, az = 2.794;
    // The ball is as round as a ball: any turn that faces it down the arm will do, as long as it never jumps.
    out[0] = o[0]; out[1] = o[1]; out[2] = o[2]; let l = 1 / Math.hypot(-out[1], out[0]); const px = -out[1] * l * c.out, py = out[0] * l * c.out;
    row.set([px, py, 0, 0, -out[2] * py, out[2] * px, out[0] * py - out[1] * px, 0, out[0], out[1], out[2], 0, ax, ay, az, 1], 0);
    place(row, 16, o, 6, o[3], o[4], o[5]); turned(T, o, 13, ...c.middle); place(row, 32, o, 13, o[10] - T[0], o[11] - T[1], o[12] - T[2]);
    turned(along, o, 6, 0, 0, 1); turned(way, o, 13, ...c.way);
    long[0] = hose(row, PATHS, ax + out[0] * BALL, ay + out[1] * BALL, az + out[2] * BALL, out[0], out[1], out[2], o[3] + along[0] * 0.1, o[4] + along[1] * 0.1, o[5] + along[2] * 0.1, along[0], along[1], along[2], 47);
    // The wrist starts deep in the forearm, a little to one side, and goes into the cap at a slight tilt, so that it never folds over itself.
    let x = o[3] + along[0] * (MOUTH - 0.45), y = o[4] + along[1] * (MOUTH - 0.45), z = o[5] + along[2] * (MOUTH - 0.45); const X = o[10] - way[0] * 0.62, Y = o[11] - way[1] * 0.62, Z = o[12] - way[2] * 0.62;
    const q = (X - x) * along[0] + (Y - y) * along[1] + (Z - z) * along[2], sx = X - x - q * along[0], sy = Y - y - q * along[1], sz = Z - z - q * along[2]; l = Math.hypot(sx, sy, sz); const k = l > 1e-6 ? Math.min(0.15, 0.45 * l) / l : 0; x -= k * sx; y -= k * sy; z -= k * sz;
    let tx = 0.4 * way[0] + 0.6 * along[0], ty = 0.4 * way[1] + 0.6 * along[1], tz = 0.4 * way[2] + 0.6 * along[2]; l = 1 / Math.hypot(tx, ty, tz); tx *= l; ty *= l; tz *= l;
    const w = PATHS + POINTS * 3, e = w + (POINTS - 1) * 3; long[1] = hose(row, w, x, y, z, along[0], along[1], along[2], X, Y, Z, tx, ty, tz, 46); row[e] = X + 0.16 * tx; row[e + 1] = Y + 0.16 * ty; row[e + 2] = Z + 0.16 * tz;
  };

  // A weight on a spring, worked out exactly, so that it moves the same at any number of frames a second. `quick` is how fast it swings
  // (radians a second), `calm` how soon it settles: 1 without any overshoot, 0.5 with a little.
  const spring = (s, want, quick, calm, dt) => {
    const x = s.x - want, d = quick * calm, e = Math.exp(-d * dt);
    if (calm > 0.999) { const b = s.v + quick * x; s.x = want + (x + b * dt) * e; s.v = (s.v - quick * b * dt) * e; return s.x; }
    const w = quick * Math.sqrt(1 - calm * calm), c = Math.cos(w * dt), n = Math.sin(w * dt), b = (s.v + d * x) / w;
    s.x = want + (x * c + b * n) * e; s.v = (s.v * c - (quick * quick * x + d * s.v) / w * n) * e; return s.x;
  };
  SK.arms = { CAP, SIZE, pose, read, mix, track, align, loosen, fasten, reach, swing, lay, spring, turned, place };
})();
