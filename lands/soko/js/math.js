// Small maths: column-major 4x4 matrices written in place, easing and damping, and seeded random numbers.
(() => {
  "use strict";
  const SK = window.SK = window.SK || {};
  const clamp = (x, a = 0, b = 1) => x < a ? a : x > b ? b : x;
  const lerp = (a, b, t) => a + (b - a) * t;
  const smooth = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); };
  // Frame-rate independent approach: the share of the way to go this frame.
  const damp = (rate, dt) => 1 - Math.exp(-rate * dt);
  const turn = a => { a = (a + Math.PI) % (Math.PI * 2); return (a < 0 ? a + Math.PI * 2 : a) - Math.PI; };
  const random = seed => () => {
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  // "#rrggbb" to linear-ish floats. Colours stay in display space throughout: the look is print, not optics.
  const colours = new Map();
  const hex = c => {
    if (typeof c !== "string") return c;
    let v = colours.get(c);
    if (!v) { const n = parseInt(c.slice(1), 16); colours.set(c, v = [(n >> 16 & 255) / 255, (n >> 8 & 255) / 255, (n & 255) / 255]); }
    return v;
  };
  const mat4 = {
    create: () => { const m = new Float32Array(16); m[0] = m[5] = m[10] = m[15] = 1; return m; },
    // out = a * b
    mul(out, a, b) {
      for (let c = 0; c < 16; c += 4) {
        const x = b[c], y = b[c + 1], z = b[c + 2], w = b[c + 3];
        out[c] = a[0] * x + a[4] * y + a[8] * z + a[12] * w;
        out[c + 1] = a[1] * x + a[5] * y + a[9] * z + a[13] * w;
        out[c + 2] = a[2] * x + a[6] * y + a[10] * z + a[14] * w;
        out[c + 3] = a[3] * x + a[7] * y + a[11] * z + a[15] * w;
      }
      return out;
    },
    // Translate, turn Y then X then Z, scale.
    compose(m, p, r, s) {
      const cx = Math.cos(r.x), sx = Math.sin(r.x), cy = Math.cos(r.y), sy = Math.sin(r.y), cz = Math.cos(r.z), sz = Math.sin(r.z);
      m[0] = (cy * cz + sy * sx * sz) * s.x; m[1] = cx * sz * s.x; m[2] = (cy * sx * sz - sy * cz) * s.x; m[3] = 0;
      m[4] = (sy * sx * cz - cy * sz) * s.y; m[5] = cx * cz * s.y; m[6] = (sy * sz + cy * sx * cz) * s.y; m[7] = 0;
      m[8] = sy * cx * s.z; m[9] = -sx * s.z; m[10] = cy * cx * s.z; m[11] = 0;
      m[12] = p.x; m[13] = p.y; m[14] = p.z; m[15] = 1;
      return m;
    },
    perspective(m, fov, aspect, near, far) {
      const f = 1 / Math.tan(fov / 2);
      m.fill(0);
      m[0] = f / aspect; m[5] = f; m[10] = (far + near) / (near - far); m[11] = -1; m[14] = 2 * far * near / (near - far);
      return m;
    },
    ortho(m, half, near, far) {
      m.fill(0);
      m[0] = m[5] = 1 / half; m[10] = -2 / (far - near); m[14] = -(far + near) / (far - near); m[15] = 1;
      return m;
    },
    lookAt(m, ex, ey, ez, tx, ty, tz) {
      let zx = ex - tx, zy = ey - ty, zz = ez - tz, l = 1 / Math.hypot(zx, zy, zz);
      zx *= l; zy *= l; zz *= l;
      let xx = zz, xz = -zx;
      l = 1 / (Math.hypot(xx, xz) || 1); xx *= l; xz *= l;
      const yx = zy * xz, yy = zz * xx - zx * xz, yz = -zy * xx;
      m[0] = xx; m[1] = yx; m[2] = zx; m[3] = 0;
      m[4] = 0; m[5] = yy; m[6] = zy; m[7] = 0;
      m[8] = xz; m[9] = yz; m[10] = zz; m[11] = 0;
      m[12] = -(xx * ex + xz * ez); m[13] = -(yx * ex + yy * ey + yz * ez); m[14] = -(zx * ex + zy * ey + zz * ez); m[15] = 1;
      return m;
    },
    invert(o, a) {
      const [a0, a1, a2, a3, a4, a5, a6, a7, a8, a9, b0, b1, b2, b3, b4, b5] = a;
      const c0 = a0 * a5 - a1 * a4, c1 = a0 * a6 - a2 * a4, c2 = a0 * a7 - a3 * a4, c3 = a1 * a6 - a2 * a5, c4 = a1 * a7 - a3 * a5, c5 = a2 * a7 - a3 * a6;
      const d0 = a8 * b3 - a9 * b2, d1 = a8 * b4 - b0 * b2, d2 = a8 * b5 - b1 * b2, d3 = a9 * b4 - b0 * b3, d4 = a9 * b5 - b1 * b3, d5 = b0 * b5 - b1 * b4;
      const d = 1 / (c0 * d5 - c1 * d4 + c2 * d3 + c3 * d2 - c4 * d1 + c5 * d0);
      o[0] = (a5 * d5 - a6 * d4 + a7 * d3) * d; o[1] = (a2 * d4 - a1 * d5 - a3 * d3) * d; o[2] = (b3 * c5 - b4 * c4 + b5 * c3) * d; o[3] = (b0 * c4 - a9 * c5 - b1 * c3) * d;
      o[4] = (a6 * d2 - a4 * d5 - a7 * d1) * d; o[5] = (a0 * d5 - a2 * d2 + a3 * d1) * d; o[6] = (b4 * c2 - b2 * c5 - b5 * c1) * d; o[7] = (a8 * c5 - b0 * c2 + b1 * c1) * d;
      o[8] = (a4 * d4 - a5 * d2 + a7 * d0) * d; o[9] = (a1 * d2 - a0 * d4 - a3 * d0) * d; o[10] = (b2 * c4 - b3 * c2 + b5 * c0) * d; o[11] = (a9 * c2 - a8 * c4 - b1 * c0) * d;
      o[12] = (a5 * d1 - a4 * d3 - a6 * d0) * d; o[13] = (a0 * d3 - a1 * d1 + a2 * d0) * d; o[14] = (b3 * c1 - b2 * c3 - b4 * c0) * d; o[15] = (a8 * c3 - a9 * c1 + b0 * c0) * d;
      return o;
    }
  };
  const vec = (x = 0, y = 0, z = 0) => ({ x, y, z });
  // Scene graph: a node owns its place; `updateWorld` runs once a frame before drawing.
  const node = (o = {}) => ({
    position: vec(), rotation: vec(), scale: vec(1, 1, 1), geometry: null, visible: true, children: [], parent: null,
    tint: null, glow: 0, fade: 1, uvShift: null, castShadow: true, world: mat4.create(), local: mat4.create(), ...o
  });
  const add = (parent, ...kids) => { for (const k of kids) { k.parent = parent; parent.children.push(k); } return parent; };
  // `away`: out of the picture, and its shadow too, so nothing of it is worked out (js/ink.js decides, for the market's people).
  const updateWorld = (n, parent) => {
    if (!n.visible || n.away) return;
    if (!n.fixed || !n.placed) {
      if (n.matrix) n.local.set(n.matrix); else mat4.compose(n.local, n.position, n.rotation, n.scale);
      if (parent) mat4.mul(n.world, parent, n.local); else n.world.set(n.local);
      n.placed = true;
    }
    for (let i = 0; i < n.children.length; i++) updateWorld(n.children[i], n.world);
  };
  // A phone or a tablet: fewer people in the market, and plainer ones far off.
  const PHONE = typeof matchMedia === "function" && matchMedia("(pointer: coarse)").matches;
  SK.math = { PHONE, clamp, lerp, smooth, damp, turn, random, hex, mat4, vec, node, add, updateWorld, TAU: Math.PI * 2 };
})();
