// How the market's other people hold themselves and move. Hands and feet are put where they must be and the joints follow: a foot
// stays where it was set down and rolls from heel to toe, a hand is on its handlebar. Hips and shoulders turn against each other,
// weight goes from one leg to the other, and everybody has their own way of doing it (`style`).
// Places are in the person's own metres before `size`: x to their left, y up, z ahead.
(() => {
  "use strict";
  const SK = window.SK, { clamp, lerp, smooth, damp, random } = SK.math, PI = Math.PI, TAU = PI * 2;
  const WAIST = 0.93, HIP = -0.10, THIGH = 0.415, SHIN = 0.355, SOLE = 0.063, UPPER = 0.272, HAND = 0.293, SHOULDER = 0.332, DOWN = 0.58; // DOWN: the part of a step a foot is on the ground
  // Where what they ride and push is held and stood on.
  const BIKE = { grip: [0.236, 1.035, 0.262], crank: [0.300, -0.020], round: 0.105, wide: 0.105 }, BODA = { grip: [0.285, 1.045, 0.325], peg: [0.205, 0.335, 0.03] }, CART = { grip: [0.185, 0.885, 0.350] };

  // ---- Turns, as three columns ----
  const mat = () => new Float64Array(9), B = mat(), Tt = mat(), U = mat(), F = mat(), W = mat(), W2 = mat();
  const put = (m, x, y, z) => { const cx = Math.cos(x), sx = Math.sin(x), cy = Math.cos(y), sy = Math.sin(y), cz = Math.cos(z), sz = Math.sin(z); m[0] = cy * cz + sy * sx * sz; m[1] = cx * sz; m[2] = cy * sx * sz - sy * cz; m[3] = sy * sx * cz - cy * sz; m[4] = cx * cz; m[5] = sy * sz + cy * sx * cz; m[6] = sy * cx; m[7] = -sx; m[8] = cy * cx; return m; };
  const take = (r, m) => { r.x = Math.asin(clamp(-m[7], -1, 1)); r.y = Math.atan2(m[6], m[8]); r.z = Math.atan2(m[1], m[4]); };
  const mul = (o, a, b) => { for (let c = 0; c < 9; c += 3) { const x = b[c], y = b[c + 1], z = b[c + 2]; for (let i = 0; i < 3; i++) o[c + i] = a[i] * x + a[3 + i] * y + a[6 + i] * z; } return o; };
  const undo = (o, a, b) => { for (let c = 0; c < 9; c += 3) { const x = b[c], y = b[c + 1], z = b[c + 2]; for (let i = 0; i < 3; i++) o[c + i] = a[i * 3] * x + a[i * 3 + 1] * y + a[i * 3 + 2] * z; } return o; };
  const by = (o, m, x, y, z) => { for (let i = 0; i < 3; i++) o[i] = m[i] * x + m[3 + i] * y + m[6 + i] * z; return o; };
  const back = (o, m, x, y, z) => { for (let i = 0; i < 3; i++) o[i] = m[i * 3] * x + m[i * 3 + 1] * y + m[i * 3 + 2] * z; return o; };
  // Two bones from s to h, the joint between them towards p. `way` is 1 for an elbow and -1 for a knee; `twist` turns the lower one about itself.
  const limb = (up, low, s, h, la, lb, p, way, twist) => {
    let dx = h[0] - s[0], dy = h[1] - s[1], dz = h[2] - s[2], l = Math.hypot(dx, dy, dz) || 1e-3; const len = clamp(l, 0.10, la + lb - 0.0015); dx /= l; dy /= l; dz /= l;
    const along = (la * la - lb * lb + len * len) / (2 * len), high = Math.sqrt(Math.max(0, la * la - along * along)), d = p[0] * dx + p[1] * dy + p[2] * dz;
    let bx = p[0] - d * dx, by = p[1] - d * dy, bz = p[2] - d * dz; l = 1 / (Math.hypot(bx, by, bz) || 1); bx *= l; by *= l; bz *= l;
    const X = way * (dy * bz - dz * by), Y = way * (dz * bx - dx * bz), Z = way * (dx * by - dy * bx), yx = -(dx * along + bx * high) / la, yy = -(dy * along + by * high) / la, yz = -(dz * along + bz * high) / la;
    U[0] = X; U[1] = Y; U[2] = Z; U[3] = yx; U[4] = yy; U[5] = yz; U[6] = Y * yz - Z * yy; U[7] = Z * yx - X * yz; U[8] = X * yy - Y * yx; take(up.rotation, U);
    const a = -way * Math.acos(clamp((len * len - la * la - lb * lb) / (2 * la * lb), -1, 1)), c = Math.cos(a), n = Math.sin(a), ct = Math.cos(twist), st = Math.sin(twist);
    F[0] = ct; F[1] = n * st; F[2] = -c * st; F[3] = 0; F[4] = c; F[5] = n; F[6] = st; F[7] = -n * ct; F[8] = c * ct; take(low.rotation, F);
  };
  // Never quite the same twice: slow waves that do not keep time with each other. About -1 to 1.
  const drift = (t, s) => (Math.sin(t + s * 7.1) + Math.sin(t * 0.618 + s * 3.7) * 0.8 + Math.sin(t * 1.73 + s * 5.3) * 0.45) / 1.9;

  // ---- What hands do when they have nothing to do: x out to their own side, y and z from the waist, where the elbow points, and the hand's own turn ----
  const HANDS = {
    hip: [0.198, 0.005, 0.050, 1, -0.10, -0.55, 0.5], clasp: [0.018, -0.105, 0.198, 0.75, -0.6, -0.4, 0.9], back: [0.030, -0.075, -0.185, 1, -0.2, -0.45, 0.2],
    chin: [0.012, 0.405, 0.178, 0.45, -1, 0.05, 0.4], hold: [-0.085, 0.070, 0.200, 0.9, -0.5, 0.1, 1.2], scratch: [0.105, 0.585, 0.055, 1, -0.4, 0.1, 0.6], offer: [0.300, 0.080, 0.300, 0.5, -1, -0.4, -1.1]
  };
  const WAYS = { hang: [null, null], hipL: ["hip", null], hipR: [null, "hip"], hips: ["hip", "hip"], clasp: ["clasp", "clasp"], back: ["back", "back"], chin: ["hold", "chin"], scratch: [null, "scratch"], offer: [null, "offer"], offerL: ["offer", "hip"] };

  const style = (seed, o) => {
    const r = random(Math.floor(seed * 1e4) + 17), like = o.kid ? ["hang", "hang", "hang", "scratch", "hips", "back"] : o.old ? ["back", "back", "clasp", "hang", "hipR", "chin"] : o.fem ? ["hang", "clasp", "hipL", "hipR", "clasp", "chin", "hips"] : ["hang", "hang", "hipR", "hips", "back", "chin", "scratch"];
    return { r, like, swing: 0.78 + r() * 0.5, odd: (r() - 0.5) * 0.36, bend: 0.08 + r() * 0.17, bounce: (o.kid ? 1.6 : o.old ? 0.6 : 0.8 + r() * 0.5), hips: (o.fem ? 1.25 : 0.75) * (0.8 + r() * 0.5), lean: (o.old ? 0.10 : 0.015) + r() * 0.045, out: 0.07 + r() * 0.16, long: (o.old ? 0.84 : 0.95) + r() * 0.12, lag: 0.25 + r() * 0.35, tilt: (r() - 0.5) * 0.09, wide: 0.075 + r() * 0.030, calm: 0.85 + r() * 0.4 };
  };
  const make = (p, o) => Object.assign(p, {
    style: style(p.seed, o), ph: p.seed, w: 0, v: 0, jolt: { x: 0, v: 0 }, sway: { x: 0, v: 0 }, bank: 0,
    stood: { t: p.seed % 4, from: p.seed % 2 < 1 ? 1 : -1, to: p.seed % 2 < 1 ? 1 : -1, q: 1 }, does: { t: 1 + p.seed % 6, way: "hang" },
    hand: o.sit ? [0, 1].map(() => [0.10, 0.02, 0.27, 0.6, -0.4, -0.8, 1.4]) : [0, 1].map(() => [1.3, -0.20, 0.22, 0.3, -0.6, -1, 0.3]), eye: { t: 0, x: 0, y: 0, gx: 0, gy: 0 }, foot: [[0, 0, 0], [0, 0, 0]]
  });

  const S = [0, 0, 0], H = [0, 0, 0], P = [0, 0, 0], V = [0, 0, 0], G = [0, 0, 0, 0, 0, 0, 0], KNEE = [0, 0, 1];
  // A foot with its ankle `h` above the ground (or whatever it stands on), its toes turned out and its heel (up) or toes (down) tipped by `tip`.
  const foot = (p, i, x, y, z, out, tip) => {
    const m = i ? -1 : 1, L = p.leg[i], b = p.body.position, c = Math.cos(tip), n = Math.sin(tip), pz = tip > 0 ? 0.130 : -0.070;
    // It rolls about its ball or its heel, and that point stays where it is.
    y += SOLE * c + pz * n; z += pz + SOLE * n - pz * c;
    back(H, B, x - b.x, y - b.y, z - b.z); S[0] = L.th.position.x; S[1] = HIP; S[2] = 0; KNEE[0] = m * (0.10 + out * 0.6);
    limb(L.th, L.sh, S, H, THIGH, SHIN, KNEE, -1, 0);
    put(W, L.th.rotation.x, L.th.rotation.y, L.th.rotation.z); mul(W2, B, W); put(W, L.sh.rotation.x, 0, 0); mul(F, W2, W); put(W, tip, m * out, 0); undo(W2, F, W); take(L.ft.rotation, W2);
  };
  // The shoulders go where the chest takes them.
  const shoulder = (p, i, up = 0) => { const a = p.arm[i], q = by(S, Tt, a.m * a.wide, SHOULDER + up, 0); a.up.position.x = q[0]; a.up.position.y = q[1]; a.up.position.z = q[2]; return a; };
  // A hand on something real, given from the ground they stand on.
  const hold = (p, i, x, y, z, px, py, pz, twist = 0) => { const a = shoulder(p, i), b = p.body.position; back(H, B, x - b.x, y - b.y, z - b.z); P[0] = a.m * px; P[1] = py; P[2] = pz; limb(a.up, a.fore, S, H, UPPER, HAND + 0.022, P, 1, twist); };
  // Hands go round a body, not through it: on their way a place is an angle from straight ahead, a height and a distance.
  const round = g => { const x = g[0], z = g[2]; g[0] = Math.atan2(x, z); g[2] = Math.hypot(x, z); return g; };
  const flat = (p, g) => { const n = Math.sin(g[0]), c = Math.cos(g[0]), r = Math.max(g[2], 1 / Math.hypot(n / (0.176 * p.arm[0].wide / 0.164), c / (0.150 * p.girth)) * smooth(0.46, 0.38, g[1])); g[0] = n * r; g[2] = c * r; return g; };
  // A hand given from the chest: seven numbers as in HANDS.
  const carry = (p, i, g, up) => { const a = shoulder(p, i, up); by(H, Tt, a.m * g[0], g[1], g[2]); by(P, Tt, a.m * g[3], g[4], g[5]); limb(a.up, a.fore, S, H, UPPER, HAND, P, 1, -a.m * g[6]); };
  // Turns the forearm just placed about itself until the palm (the right one looks along x) faces `e` as squarely as it can.
  const palm = (a, m, e) => {
    const c = F[4], n = F[5]; let u = 0, v = 0; for (let i = 0; i < 3; i++) { const d = e[i] - H[i]; u += d * U[i]; v += d * (U[3 + i] * n - U[6 + i] * c); }
    const q = Math.atan2(-m * v, -m * u), ct = Math.cos(q), st = Math.sin(q); F[0] = ct; F[1] = n * st; F[2] = -c * st; F[6] = st; F[7] = -n * ct; F[8] = c * ct; take(a.fore.rotation, F);
  };
  // An arm hanging or swinging: `a` forward from the shoulder, `e` bent at the elbow, `out` from the side.
  const hang = (g, wide, a, e, out, twist) => { const c = Math.cos(out), y1 = -Math.cos(a) * UPPER, z1 = Math.sin(a) * UPPER, y2 = -Math.cos(a + e) * HAND, z2 = Math.sin(a + e) * HAND, r = -(y1 + y2); g[0] = wide + Math.sin(out) * r - Math.max(0, z1 + z2) * 0.13; g[1] = SHOULDER + (y1 + y2) * c; g[2] = z1 + z2; g[3] = 0.25; g[4] = -0.35; g[5] = -1; g[6] = twist; return g; };

  // o: moved, metres gone since the last time; speed; look and nod, where the head wants to point; talk 0 to 1, how much they are the one speaking
  const pose = (p, dt, t, o) => {
    const k = p.style, b = p.body, tr = p.torso.rotation, seed = p.seed, act = p.act, size = p.size;
    const v = dt > 0 ? o.moved / dt / size : 0, was = p.v; p.v += (v - p.v) * damp(9, dt); p.turning = (p.turning || 0) + ((o.turned || 0) / Math.max(dt, 1e-3) - (p.turning || 0)) * damp(5, dt);
    const breath = Math.sin(t * 1.5 + seed), J = SK.arms.spring(p.jolt, clamp((p.v - was) / Math.max(dt, 1e-3) * -0.10, -0.35, 0.35), 6.5, 0.32, dt); // the arms are left behind, and swing on
    let look = o.look || 0, nod = o.nod || 0;
    const seen = (lx, ly, roll) => { // the head keeps its own direction whatever the chest is doing
      p.eye.gx += (look - p.eye.gx) * damp(7, dt); p.eye.gy += (nod - p.eye.gy) * damp(7, dt); const h = p.head.rotation; h.y = p.eye.gx - lx; h.x = p.eye.gy - ly; h.z = roll;
    };

    if (act === "ride") {
      p.ph += o.moved / 0.34 * 0.42; for (const w of p.wheels) w.rotation.x += o.moved / size / 0.335; p.crank.rotation.x = p.ph;
      p.bank += (clamp(p.turning * p.v * 0.09, -0.20, 0.20) - p.bank) * damp(4, dt); p.node.rotation.z = -p.bank;
      const e = clamp(p.v * 0.8), s = Math.sin(p.ph) * e; // he works at it
      b.position.x = s * 0.012; b.position.y = 1.035 + breath * 0.002; b.position.z = -0.175; b.rotation.x = 0; b.rotation.y = s * 0.05; b.rotation.z = s * 0.035; put(B, 0, b.rotation.y, b.rotation.z);
      tr.x = 0.42 + breath * 0.012 + Math.cos(p.ph * 2) * 0.012 * e; tr.y = -s * 0.07; tr.z = -s * 0.045 + p.bank * 0.3; put(Tt, tr.x, tr.y, tr.z);
      for (let i = 0; i < 2; i++) { const m = i ? -1 : 1, q = p.ph + i * PI, c = Math.cos(q), n = Math.sin(q); foot(p, i, m * BIKE.wide, BIKE.crank[0] + c * BIKE.round + 0.012, BIKE.crank[1] + n * BIKE.round - 0.075, 0.06, 0.10 + n * 0.16 + (1 - c) * 0.10); hold(p, i, m * BIKE.grip[0], BIKE.grip[1], BIKE.grip[2], 0.85, -0.65, -0.35); }
      seen(b.rotation.y + tr.y, tr.x, -tr.z - b.rotation.z + p.bank * 0.6); return;
    }
    if (act === "boda") {
      const s = drift(t * 0.35, seed); b.position.x = s * 0.018; b.position.y = 0.97; b.position.z = -0.205; b.rotation.y = s * 0.05; b.rotation.z = s * 0.03; put(B, 0, b.rotation.y, b.rotation.z);
      tr.x = 0.24 + breath * 0.014 + drift(t * 0.23, seed + 3) * 0.05; tr.y = look * 0.16; tr.z = -s * 0.05; put(Tt, tr.x, tr.y, tr.z);
      for (let i = 0; i < 2; i++) { const m = i ? -1 : 1; foot(p, i, m * BODA.peg[0], BODA.peg[1] + 0.012, BODA.peg[2] - 0.05, 0.22, i ? Math.max(0, Math.sin(t * 5.2)) * 0.16 * smooth(0.2, 0.6, drift(t * 0.21, seed + 8)) : 0); hold(p, i, m * BODA.grip[0], BODA.grip[1], BODA.grip[2], 0.9, -0.6, -0.3); }
      seen(b.rotation.y + tr.y, tr.x, k.tilt - tr.z - b.rotation.z + s * 0.05); return;
    }
    if (act === "sit") {
      // Every so often they settle differently: upright with the hands on their legs, hands together, or elbows on the knees.
      const D = p.does; D.t -= dt; if (D.t <= 0) { D.t = 7 + k.r() * 12; D.way = p.skirt ? (k.r() < 0.55 ? "lap" : "legs") : k.r() < 0.4 ? "knees" : k.r() < 0.5 ? "lap" : "legs"; }
      const s = drift(t * 0.31, seed), bow = D.way === "knees" && !p.reads ? 1 : 0; p.bow = (p.bow || 0) + (bow - (p.bow || 0)) * damp(2.4, dt);
      b.position.x = s * 0.014; b.position.y = p.seat / size + 0.10; b.position.z = 0; b.rotation.y = s * 0.04; b.rotation.z = s * 0.03; put(B, 0, b.rotation.y, b.rotation.z);
      tr.x = 0.03 + p.bow * 0.42 + breath * 0.014 + (p.reads ? 0.10 : drift(t * 0.27, seed + 2) * 0.05); tr.y = look * 0.22 * (1 - p.bow * 0.5); tr.z = -s * 0.055; put(Tt, tr.x, tr.y, tr.z);
      const tap = Math.max(0, Math.sin(t * 6.1)) * 0.20 * smooth(0.25, 0.6, drift(t * 0.19, seed + 6));
      for (let i = 0; i < 2; i++) { const m = i ? -1 : 1, near = k.odd > 0 === !i; foot(p, i, m * (p.skirt ? 0.075 : 0.10 + k.out * 0.25), 0, (p.skirt ? 0.42 : p.step || 0.385) + (near ? 0.045 : -0.035) * (p.skirt ? 0.4 : 1), k.out, i ? -tap : 0); }
      // An onion in the left hand and a knife in the right one: slowly along it, quickly back, and the onion turns a little each time.
      let cut = 0, back = 0; if (p.peels) { p.peeling += (p.peels - p.peeling) * damp(3, dt); p.does.way = "lap"; const u = (t * 0.62 + seed) % 1; cut = smooth(0, 0.68, u); back = smooth(0.70, 0.96, u); p.onion.rotation.y = (Math.floor(t * 0.62 + seed) + back) * 0.55; p.peel.rotation.y = -p.onion.rotation.y; p.peel.rotation.x = drift(t * 1.6, seed) * 0.16; }
      for (let i = 0; i < 2; i++) {
        if (p.peels) { const q = p.peeling, s = (cut - back) * q, g = p.hand[i], w = i ? [lerp(0.095, 0.052, q), lerp(0.045, 0.175, q) - s * 0.050, lerp(0.285, 0.330, q) - s * 0.055, 0.85, -0.55, -0.35, lerp(1.2, 0.55, q) + s * 0.25] : [lerp(0.085, 0.040, q), lerp(0.050, 0.120, q), lerp(0.275, 0.285, q), 0.85, -0.6, -0.35, 0.9], e = damp(14, dt); for (let j = 0; j < 7; j++) g[j] += (w[j] - g[j]) * e; const m = i ? -1 : 1, a = shoulder(p, i); H[0] = m * g[0]; H[1] = g[1]; H[2] = g[2]; P[0] = m * g[3]; P[1] = g[4]; P[2] = g[5]; limb(a.up, a.fore, S, H, UPPER, HAND, P, 1, -m * g[6]); continue; }
        const g = p.hand[i], w = p.reads ? (i ? p.table ? [0.045, 0.045, 0.255, 0.55, -1, -0.5, 0] : [0.030, 0.275 + drift(t * 0.5, seed) * 0.012, 0.315, 0.55, -1, -0.5, 0] : [0.105, 0.005, 0.285, 0.6, -0.4, -0.8, 1.45]) : D.way === "knees" ? [0.030, 0.010 + i * 0.022, 0.395, 1, -0.6, -0.1, 0.9] : D.way === "lap" ? [0.022, 0.022 + i * 0.018, 0.205, 0.9, -0.5, -0.5, 1.2] : [0.105, 0.018, 0.275, 0.6, -0.4, -0.8, 1.45], e = damp(3.2, dt);
        for (let j = 0; j < 7; j++) g[j] += (w[j] - g[j]) * e; const m = i ? -1 : 1;
        // Those lie on the legs, so they are places from the hips, not from the chest.
        if (p.reads && i) { carry(p, i, g, 0); palm(p.arm[i], m, by(V, Tt, 0, 0.56, 0.12)); } else { const a = shoulder(p, i); H[0] = m * g[0]; H[1] = g[1]; H[2] = g[2]; P[0] = m * g[3]; P[1] = g[4]; P[2] = g[5]; limb(a.up, a.fore, S, H, UPPER, HAND, P, 1, -m * g[6]); }
      }
      // Eyes on the screen, and up from it now and then.
      if (p.reads) { const up = smooth(0.60, 0.75, drift(t * 0.23, seed + 4)); look = lerp(-0.09, look, up); nod = lerp(0.60, 0.05, up); }
      seen(b.rotation.y + tr.y, tr.x, k.tilt - tr.z - b.rotation.z + s * 0.04); return;
    }

    // ---- On their feet: standing and walking are one, `w` from 0 to 1 ----
    const push = act === "push", w = p.w += (smooth(0.04, 0.42, p.v) - p.w) * damp(12, dt), still = 1 - w, skirt = !!p.skirt, load = !!p.load;
    const long = clamp(0.185 + 0.115 * p.v, 0.16, 0.355) * k.long * (skirt ? 0.72 : 1) * (push ? 0.9 : 1); p.ph = (p.ph + o.moved / size / (2 * long / DOWN) * TAU) % (TAU * 1000);
    const th = p.ph, mid = th - TAU * 0.29, bounce = k.bounce * (load ? 0.45 : 1) * (long / 0.3);
    // Standing, the weight is on one leg, and now and then it goes over to the other.
    const D = p.stood; D.t -= dt; if (D.t <= 0 && D.q >= 1 && w < 0.1) { D.t = (3 + k.r() * 7) * k.calm; D.from = D.to; D.to = -D.to * (0.6 + k.r() * 0.4) / Math.abs(D.to); D.q = 0; } D.q = Math.min(1, D.q + dt / 1.1);
    const lean = lerp(D.from, D.to, smooth(0, 0.75, D.q)), slow = drift(t * 0.42, seed), reach = o.reach || 0, high = o.high || 0, stoop = o.stoop || 0, says = o.talk || 0, beat = says ? Math.sin(t * 5.3 + seed) * 0.5 + Math.sin(t * 3.1 + seed * 2) * 0.5 : 0;
    const hip = Math.cos(mid) * k.hips * w;
    p.bank += (clamp(p.turning * p.v * 0.045, -0.09, 0.09) * w - p.bank) * damp(5, dt); // into the bend
    b.position.x = lean * 0.042 * still + slow * 0.006 * still + Math.cos(mid) * 0.020 * w; b.position.z = reach * -0.045 + drift(t * 0.33, seed + 1) * 0.008 * still;
    b.position.y = WAIST - (0.010 + Math.abs(lean) * 0.006) * still - (0.004 + long * long * 0.24) * w + Math.cos(mid * 2) * long * long * 0.17 * (0.75 + 0.25 * bounce) * w + breath * 0.0012 - reach * 0.012;
    if (stoop) { b.position.y -= stoop * 0.30; b.position.z -= stoop * 0.13; } // down to the ground: the knees give, the hips go back
    b.rotation.y = -Math.cos(th) * 0.13 * w * (skirt ? 0.8 : 1) + slow * 0.04 * still; b.rotation.z = lean * 0.066 * still * k.hips + hip * 0.045 - p.bank * 0.4; put(B, 0, b.rotation.y, b.rotation.z);
    const chest = Math.cos(th - 0.25) * 0.115 * w * (push ? 0.4 : load ? 0.5 : 1) * k.swing + (look * 0.16 + drift(t * 0.37, seed + 4) * 0.05) * still; // which way the shoulders turn, as seen from the ground
    tr.x = k.lean * (0.4 + 0.6 * w) + (push ? 0.20 : 0) + (load ? -k.lean * 0.9 : 0) + breath * 0.010 + Math.sin(th * 2) * 0.012 * w - J * 0.20 + reach * (0.30 - high * 0.22) + says * (0.035 + beat * 0.025) + drift(t * 0.29, seed + 5) * 0.022 * still + stoop * 1.02;
    tr.y = chest - b.rotation.y + says * drift(t * 1.3, seed) * 0.08; tr.z = -(b.rotation.z + p.bank * 0.4) * 1.15 - p.bank * 0.6 - lean * 0.018 * still + hip * 0.010 + (p.bag !== undefined ? (p.bag ? 1 : -1) * -0.025 : 0); put(Tt, tr.x, tr.y, tr.z);
    let ahead = 0, behind = 0;
    for (let i = 0; i < 2; i++) {
      const m = i ? -1 : 1, u = ((th / TAU + i * 0.5) % 1 + 1) % 1, on = u < DOWN, q = on ? u / DOWN : (u - DOWN) / (1 - DOWN); let z, tip, up = 0;
      if (on) { z = long * (1 - 2 * q); tip = -0.30 * (1 - smooth(0, 0.20, q)) + 0.60 * smooth(0.60, 1, q); }
      else { const q2 = q * q, q3 = q2 * q, s = -2 * long * (1 - DOWN) / DOWN * 0.75; z = -long * (2 * q3 - 3 * q2 + 1) + long * (3 * q2 - 2 * q3) + s * (2 * q3 - 3 * q2 + q); tip = lerp(0.60, -0.30, smooth(0.05, 0.85, q)); up = Math.sin(q * PI) * 0.040; }
      const gait = clamp(long / 0.30) * w * (skirt ? 0.8 : 1);
      // The leg without the weight rests a little forward and turned out, and is lifted there and back.
      const f0 = D.from * m < 0 ? 1 : 0, f1 = D.to * m < 0 ? 1 : 0, s = smooth(0.35, 1, D.q), free = lerp(f0, f1, s), step = f0 !== f1 ? Math.sin(s * PI) * 0.028 : 0;
      const zs = (skirt ? 0.5 : 1) * (free * 0.085 - 0.030), fz = lerp(zs, z, w); ahead = Math.max(ahead, fz); behind = Math.min(behind, fz);
      foot(p, i, m * lerp(k.wide + free * 0.012, 0.058, w), up * gait * (skirt ? 0.6 : 1) + step * still, fz, k.out * (0.7 + 0.5 * free * still), tip * gait + step * 4 * still);
    }
    if (skirt) { // the cloth goes where the legs push it: as far forward as the foremost knee, as far back as the hindmost calf
      const q = p.skirt; let f = 0.10, k2 = 0.10;
      for (const L of p.leg) { const a = L.th.rotation.x, z = -Math.sin(a) * THIGH, c = z - Math.sin(a + L.sh.rotation.x) * SHIN * 0.62; f = Math.max(f, z + 0.066, c + 0.050); k2 = Math.max(k2, 0.055 - z, 0.055 - c); }
      q.scale.z = q.wide * Math.max(1, (f + k2) / (0.355 * q.wide)); q.rotation.x = -(f - k2) * 0.5 / 0.52 + Math.sin(th * 2 - 0.8) * 0.010 * w; q.rotation.y = -b.rotation.y * 0.4; }

    // ---- Hands ----
    const I = p.does; I.t -= dt; if (I.t <= 0) { I.t = I.way === "scratch" || I.way === "offer" ? 6 + k.r() * 6 : 5 + k.r() * 9; I.way = o.sells && k.r() < 0.35 ? (k.r() < 0.5 ? "offer" : "offerL") : k.like[Math.floor(k.r() * k.like.length)]; if (I.way === "scratch") I.t = 2.2; if (I.way.startsWith("offer")) I.t = 2.6; }
    const shrug = says * Math.max(0, beat) * 0.012 + breath * 0.0025;
    for (let i = 0; i < 2; i++) {
      const m = i ? -1 : 1, a = p.arm[i], g = p.hand[i];
      if (push) { hold(p, i, m * CART.grip[0], CART.grip[1], CART.grip[2], 0.8, -0.5, -0.6); continue; }
      if (load && !i) { by(V, Tt, 0.185, 0.445 + (p.load === "crate" ? 0.345 : 0.325), 0.01); const c = shoulder(p, 0, 0.03); P[0] = 1; P[1] = 0; P[2] = -0.25; limb(c.up, c.fore, S, V, UPPER, HAND, P, 1, 0); continue; }
      const bag = p.bag === i, sw = (i ? 1 : -1) * Math.cos(th - k.lag), late = (i ? 1 : -1) * Math.cos(th - k.lag - 0.55), big = k.swing * (1 + m * k.odd) * (bag ? 0.32 : 1) * clamp(p.v / 1.15, 0.5, 1.25);
      // At rest: what they do with them now.
      const what = bag ? null : says > 0.5 ? null : (WAYS[I.way] || WAYS.hang)[i];
      if (what) { const q = HANDS[what]; for (let j = 0; j < 7; j++) G[j] = q[j]; if (what === "hip") G[0] *= a.wide / 0.164; else if (what === "clasp" || what === "hold") { G[1] += i * -0.022; G[2] *= p.girth; } else if (what === "back") G[2] *= p.girth; else if (what === "scratch") G[2] += Math.sin(t * 13) * 0.016; else if (what === "offer") { G[0] += drift(t * 1.4, seed) * 0.07; G[1] += drift(t * 1.9, seed) * 0.03; } }
      else hang(G, a.wide, 0.03 + slow * 0.05 * m + J * 0.8, 0.14 + k.bend * 0.6 + (bag ? 0.05 : 0), bag ? p.wide || 0.17 : 0.115, 0.35);
      if (says > 0 && !bag) { // words: the hands rise with a phrase, keep time, and sink again
        const both = smooth(-0.2, 0.3, drift(t * 0.31, seed + 9)), h = says * smooth(-0.35, 0.25, drift(t * 0.9, seed + 2)) * (i ? 1 : both), n = i * 2.3;
        const q = [0.175 + drift(t * 1.7, seed + n) * 0.075, 0.070 + drift(t * 2.1, seed + n + 1) * 0.075 + beat * 0.030, 0.255 + drift(t * 1.5, seed + n + 2) * 0.050, 0.6, -1, -0.5, -0.5 + drift(t * 1.2, seed + n) * 0.6]; for (let j = 0; j < 7; j++) G[j] = lerp(G[j], q[j], h);
      }
      if (reach > 0 || o.lift) { const r = p.bag === 1 ? 0 : 1; if (i === r) { const q = [0.120 - high * 0.03, 0.015 + high * 0.46, 0.395 + high * 0.03, 0.6, -0.7, -0.5, 1.3], e = [0.055, 0.145 + drift(t * 0.9, seed) * 0.015, 0.265, 0.7, -1, -0.3, 0.2 + drift(t * 1.1, seed) * 0.7]; for (let j = 0; j < 7; j++) G[j] = lerp(lerp(G[j], e[j], o.lift || 0), q[j], reach); } }
      round(G); const e = damp(says > 0 || reach > 0 ? 7 : 4.2, dt); for (let j = 0; j < 7; j++) g[j] += (G[j] - g[j]) * e;
      // Walking: the arm swings from the shoulder, further forward than back, and the elbow follows a moment later.
      hang(G, a.wide, 0.02 + (sw > 0 ? sw * 0.36 : sw * 0.38) * big + J, k.bend + (0.5 + late * 0.5) * 0.30 * big + (bag ? 0.05 : 0), (bag ? p.wide || 0.17 : 0.095) + Math.max(0, -sw) * 0.05, 0.30);
      round(G); for (let j = 0; j < 7; j++) G[j] = lerp(g[j], G[j], w); flat(p, G);
      carry(p, i, G, shrug);
      if (stoop) { // one hand to what stands on the ground (`spot`, from where they stand), the other on the knee
        const c = shoulder(p, i, shrug), T = bag ? p.spot : [m * 0.135, 0.53, 0.20], k2 = smooth(0.05, 0.85, stoop); by(V, B, H[0], H[1], H[2]); V[0] += b.position.x; V[1] += b.position.y; V[2] += b.position.z;
        for (let j = 0; j < 3; j++) V[j] = lerp(V[j], T[j], k2); back(H, B, V[0] - b.position.x, V[1] - b.position.y, V[2] - b.position.z); limb(c.up, c.fore, S, H, UPPER, HAND, P, 1, -m * G[6]);
      }
      if (bag && p.holds) { // where the closed hand is
        put(U, a.up.rotation.x, a.up.rotation.y, a.up.rotation.z); put(F, a.fore.rotation.x, a.fore.rotation.y, a.fore.rotation.z); mul(W, U, F); by(V, U, 0, -UPPER, 0); by(P, W, -m * 0.022, -0.328, 0);
        by(H, B, a.up.position.x + V[0] + P[0], a.up.position.y + V[1] + P[1], a.up.position.z + V[2] + P[2]); p.holds[0] = b.position.x + H[0]; p.holds[1] = b.position.y + H[1]; p.holds[2] = b.position.z + H[2];
      }
      if (bag && p.basket) { put(U, a.up.rotation.x, a.up.rotation.y, a.up.rotation.z); put(F, a.fore.rotation.x, a.fore.rotation.y, a.fore.rotation.z); mul(W, U, F); mul(W2, B, W); const s = SK.arms.spring(p.sway, clamp(sw * 0.10 * w + J * 0.5, -0.3, 0.3), 7.5, 0.18, dt); put(F, -s, 0, 0); undo(W, W2, F); take(p.basket.rotation, W); }
    }
    if (reach > 0) nod = lerp(nod, 0.55, reach * (1 - high)); if (o.lift) nod = lerp(nod, 0.42, o.lift * (1 - reach)); if (stoop) nod = lerp(nod, 0.95, stoop);
    if (says) { nod += beat * 0.045; look += drift(t * 1.1, seed + 7) * 0.12; }
    seen(b.rotation.y + tr.y, tr.x * (load ? 1 : 0.85), load ? -tr.z - b.rotation.z : (k.tilt + slow * 0.03) - (tr.z + b.rotation.z) * 0.9 + (o.hears || 0) * 0.07 * m1(seed));
  };
  const m1 = s => s % 2 < 1 ? 1 : -1;
  SK.move = { make, pose, drift, BIKE, BODA, CART };
})();
