// The sky: a natural blue going pale to the horizon, a small bright sun where the light really comes from, a moon and stars, and
// clouds with body. The clouds are worked out as real volumes of mist lit by the sun, a little of the picture at a time, on a
// round picture of the whole sky that is swapped softly for the next one; so they drift and follow the hour, at almost no cost a frame.
(() => {
  "use strict";
  const SK = window.SK = window.SK || {};
  const { lerp, clamp, smooth } = SK.math;

  // zen: overhead; mid: halfway down; hor: at the horizon; glow: round the sun; lit, dim: the sunny and the shady side of a cloud.
  const HOURS = [
    { at: 0.00, zen: [0.17, 0.29, 0.58], mid: [0.90, 0.55, 0.50], hor: [1.00, 0.61, 0.30], glow: [1.00, 0.54, 0.14], lit: [0.98, 0.52, 0.26], dim: [0.52, 0.40, 0.55], cover: 0.51 },
    { at: 0.18, zen: [0.21, 0.44, 0.75], mid: [0.62, 0.78, 0.92], hor: [0.82, 0.89, 0.93], glow: [1.00, 0.94, 0.80], lit: [1.00, 0.98, 0.94], dim: [0.68, 0.75, 0.86], cover: 0.46 },
    { at: 0.45, zen: [0.17, 0.39, 0.73], mid: [0.58, 0.76, 0.93], hor: [0.77, 0.88, 0.95], glow: [1.00, 0.98, 0.90], lit: [1.00, 1.00, 0.98], dim: [0.69, 0.77, 0.88], cover: 0.50 },
    { at: 0.68, zen: [0.22, 0.41, 0.69], mid: [0.68, 0.76, 0.86], hor: [0.97, 0.82, 0.62], glow: [1.00, 0.78, 0.42], lit: [1.00, 0.88, 0.67], dim: [0.62, 0.62, 0.74], cover: 0.49 },
    { at: 0.84, zen: [0.20, 0.25, 0.50], mid: [0.74, 0.46, 0.50], hor: [1.00, 0.56, 0.32], glow: [1.00, 0.54, 0.20], lit: [1.00, 0.58, 0.36], dim: [0.43, 0.35, 0.50], cover: 0.48 },
    { at: 1.00, zen: [0.022, 0.034, 0.100], mid: [0.052, 0.072, 0.165], hor: [0.090, 0.115, 0.235], glow: [0.30, 0.34, 0.48], lit: [0.27, 0.31, 0.44], dim: [0.050, 0.064, 0.130], cover: 0.43 }
  ];
  const now = { zen: new Float32Array(3), mid: new Float32Array(3), hor: new Float32Array(3), glow: new Float32Array(3), lit: new Float32Array(3), dim: new Float32Array(3), cover: 0.5 }, NAMES = ["zen", "mid", "hor", "glow", "lit", "dim"];
  const hour = day => {
    let i = 0; while (i < HOURS.length - 2 && day > HOURS[i + 1].at) i++;
    const a = HOURS[i], b = HOURS[i + 1], k = smooth(a.at, b.at, day);
    for (const n of NAMES) for (let c = 0; c < 3; c++) now[n][c] = lerp(a[n][c], b[n][c], k);
    now.cover = lerp(a.cover, b.cover, k); return now;
  };

  const HASH = `
  vec3 hash3(vec3 p) { uvec3 q = uvec3(ivec3(p)) * uvec3(1597334673u, 3812015801u, 2798796415u); uint n = q.x ^ q.y ^ q.z; return vec3(uvec3(n * 1597334673u, n * 3812015801u, n * 2798796415u) >> 8) / 16777215.0; }`;
  // A block of noise that repeats without a seam: r billows, g and b finer bubbles, a a plain soft noise.
  const NOISE_FS = `#version 300 es
  precision highp float; precision highp int; in vec2 vUv; out vec4 o; uniform float uSlice;
  ${HASH}
  float bubbles(vec3 p, float n) { p *= n; vec3 i = floor(p), f = p - i; float d = 9.0; for (int x = -1; x <= 1; x++) for (int y = -1; y <= 1; y++) for (int z = -1; z <= 1; z++) { vec3 g = vec3(x, y, z), v = g + hash3(mod(i + g + n, n)) - f; d = min(d, dot(v, v)); } return clamp(1.0 - sqrt(d), 0.0, 1.0); }
  float slope(vec3 c, vec3 f) { return dot(hash3(c) * 2.0 - 1.0, f); }
  float soft(vec3 p, float n) { p *= n; vec3 i = floor(p), f = p - i, u = f * f * f * (f * (f * 6.0 - 15.0) + 10.0); float r = 0.0;
    for (int k = 0; k < 8; k++) { vec3 g = vec3(k & 1, (k >> 1) & 1, k >> 2), w = mix(1.0 - u, u, g); r += w.x * w.y * w.z * slope(mod(i + g + n, n) + 71.0, f - g); } return r; }
  void main() {
    vec3 p = vec3(vUv, uSlice);
    float a = soft(p, 4.0) + 0.5 * soft(p, 8.0) + 0.25 * soft(p, 16.0); a = clamp(a * 0.62 + 0.5, 0.0, 1.0);
    float b4 = bubbles(p, 4.0), b8 = bubbles(p, 8.0), b16 = bubbles(p, 16.0), b32 = bubbles(p, 32.0), w = b4 * 0.625 + b8 * 0.25 + b16 * 0.125;
    o = vec4(clamp((a - (w - 1.0) * -0.62 + 0.36) / 1.0, 0.0, 1.0), b8 * 0.625 + b16 * 0.25 + b32 * 0.125, b16 * 0.7 + b32 * 0.3, a);
  }`;

  // Which way a point of the round picture looks: most of its room goes to the sky near the horizon.
  const CLOUD_FS = `#version 300 es
  precision highp float; precision highp sampler3D; in vec2 vUv; out vec4 o;
  uniform sampler3D uNoise; uniform vec3 uSun; uniform float uTime, uCover;
  const float R = 6371.0, LOW = 1.35, HIGH = 3.5; // kilometres
  float at(float y, float h) { return -R * y + sqrt(R * R * y * y + 2.0 * R * h + h * h); }
  vec2 wind() { return vec2(0.020, 0.007) * uTime; }
  float mist(vec3 p, bool fine) {
    float h = (length(p + vec3(0.0, R, 0.0)) - R - LOW) / (HIGH - LOW); if (h < 0.0 || h > 1.0) return 0.0;
    vec3 q = p; q.xz += wind();
    // Where clouds stand at all, and how tall each may grow.
    float open = (1.0 - smoothstep(0.25, 0.6, uSun.y)) * 0.17 * smoothstep(0.90, 0.995, dot(normalize(p), uSun));
    float w = -open + texture(uNoise, vec3(q.xz * 0.020, 0.31)).a * 0.62 + texture(uNoise, vec3(q.zx * 0.057 + 0.4, 0.77)).a * 0.38;
    float there = smoothstep(1.0 - uCover - 0.045, 1.0 - uCover + 0.15, w); if (there <= 0.0) return 0.0;
    float tall = mix(0.26, 1.0, there * there), k = h / tall; if (k > 1.0) return 0.0;
    float shape = smoothstep(0.0, 0.10, k) * (1.0 - smoothstep(0.35, 1.0, k)), body = texture(uNoise, q * vec3(0.19, 0.22, 0.19)).r;
    float d = body * mix(0.7, 1.0, there) - (1.0 - shape * (0.42 + 0.30 * there)); if (d <= 0.0) return 0.0;
    if (fine) { vec4 n = texture(uNoise, q * 0.74 + 0.2); float bite = mix(1.0 - n.g, n.g, clamp(k * 3.0, 0.0, 1.0)); d -= bite * 0.20 * (1.0 - smoothstep(0.05, 0.42, d)); vec4 m = texture(uNoise, q * 2.3); d -= (1.0 - m.g) * 0.115 * (1.0 - smoothstep(0.02, 0.30, d)); d -= (1.0 - texture(uNoise, q * 5.9).g) * 0.045 * (1.0 - smoothstep(0.0, 0.2, d)); }
    return clamp(d * 4.2, 0.0, 1.0);
  }
  float lobe(float c, float g) { return (1.0 - g * g) / pow(1.0 + g * g - 2.0 * g * c, 1.5); }
  void main() {
    float el = 1.5708 * vUv.y * vUv.y, az = vUv.x * 6.283185; vec3 d = vec3(sin(az) * cos(el), sin(el), cos(az) * cos(el));
    float a = at(d.y, LOW), b = min(at(d.y, HIGH), a + 14.0), c = dot(d, uSun);
    float jump = fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(0.06711056, 0.00583715))));
    const int N = 176; float s = (b - a) / float(N), t = a + s * (0.25 + 0.5 * jump), through = 1.0, sun = 0.0, sky = 0.0, far = 0.0, seen = 0.0;
    // Light goes on through thin mist towards us, and comes back a little from thick.
    float phase = mix(lobe(c, 0.62), lobe(c, -0.18), 0.62);
    for (int i = 0; i < N && through > 0.015; i++, t += s) {
      vec3 p = d * t; float m = mist(p, true); if (m <= 0.0) continue;
      float deep = 0.0, step1 = 0.05; vec3 q = p; for (int j = 0; j < 6; j++) { q += uSun * step1; deep += mist(q, j < 3) * step1; step1 *= 1.75; }
      float thick = m * 26.0, gone = exp(-thick * s), h = clamp((length(p + vec3(0.0, R, 0.0)) - R - LOW) / (HIGH - LOW), 0.0, 1.0);
      // Three times weaker each time it is scattered on, so the hearts of clouds stay luminous.
      float light = exp(-deep * 20.0) * phase + 0.50 * exp(-deep * 7.0) * mix(phase, 1.0, 0.5) + 0.27 * exp(-deep * 1.7);
      light *= 1.0 - 0.55 * exp(-thick * 0.16);
      float part = through * (1.0 - gone); sun += part * light; sky += part * (0.98 + 0.34 * h); far += part * t; seen += part; through *= gone;
    }
    float full = 1.0 - through; if (through < 0.02) full = 1.0;
    far = seen > 0.0 ? far / seen : 0.0;
    float clear = exp(-far * 0.026) * smoothstep(0.012, 0.075, d.y); // the air between dims what is far
    sun = 1.0 - exp(-sun * 1.15); // too much light turns to white slowly, as in the eye
    vec4 r = vec4(sun * 0.5, sky * 0.5, 0.0, full) * clear;
    // High thin ice clouds, combed by the wind.
    { float e = at(d.y, 9.0); vec2 q = (d.xz * e + wind() * 1.6) * 0.017; q = mat2(0.86, 0.5, -0.5, 0.86) * q; vec2 bend = vec2(texture(uNoise, vec3(q * 0.6, 0.15)).a, texture(uNoise, vec3(q * 0.6 + 0.5, 0.65)).a) - 0.5;
      q += bend * 0.34; float veil = texture(uNoise, vec3(q * vec2(0.45, 2.3), 0.4)).a * 0.6 + texture(uNoise, vec3(q * vec2(1.2, 6.5) + 0.3, 0.9)).a * 0.4, where = texture(uNoise, vec3(q * 0.42 + 0.13, 0.55)).a;
      float thin = smoothstep(0.47, 0.82, veil) * smoothstep(0.46, 0.70, where) * 0.62 * exp(-e * 0.012) * smoothstep(0.03, 0.22, d.y), open = 1.0 - r.a;
      r += vec4(0.5 * (0.85 + 0.35 * max(phase - 0.6, 0.0)), 0.12, 0.0, 1.0) * thin * open; }
    o = r;
  }`;

  // For the print: what is seen looking along d, and the colour of the far air that way.
  const GLSL = `
  uniform vec3 uZen, uMid, uHor, uGlow, uLit, uDim; uniform sampler2D uCloudA, uCloudB; uniform float uCloudMix, uNight;
  ${HASH}
  vec3 air(vec3 d) {
    float y = max(d.y, 0.0), c = dot(d, uLight), side = dot(normalize(d.xz + 1e-5), normalize(uLight.xz + 1e-5)) * 0.5 + 0.5;
    float low = exp(-y * 3.3), base = exp(-y * 12.0);
    vec3 hor = mix(mix(uHor, mix(uHor, uMid, 0.6), 0.8 * (1.0 - side)), uHor, 0.35);
    vec3 s = mix(mix(uZen, uMid, low), hor, exp(-y * 8.0) * 0.72 + base * 0.28); // by way of a paler blue: straight from blue to gold would be grey
    s += (uZen - s) * 0.10 * smoothstep(0.45, 1.0, y);
    float near = max(c, 0.0); float early = 1.0 - smoothstep(0.25, 0.6, uLight.y); s = mix(s, uGlow, clamp((0.40 * pow(near, 7.0) * low + 0.34 * early * pow(near, 3.5) * low + 0.36 * pow(near, mix(46.0, 22.0, early)) + 0.42 * pow(near, mix(300.0, 160.0, early))) * mix(1.0, 0.30, uNight), 0.0, 1.0));
    return s;
  }
  vec3 heaven(vec3 d) {
    vec3 s = air(d); float up = smoothstep(-0.004, 0.03, d.y), pix = length(fwidth(d)) + 1e-5;
    float el = asin(clamp(d.y, 0.0, 1.0)); vec2 at = vec2(atan(d.x, d.z) / 6.283185, sqrt(el / 1.5708));
    vec4 k = mix(texture(uCloudA, at), texture(uCloudB, at), uCloudMix) * up;
    if (uStars > 0.01) {
      vec3 g = d * 105.0, cell = floor(g), h = hash3(cell + 400.0), q = cell + 0.2 + 0.6 * h; float r = length(cross(normalize(q), d)), m = pow(fract(h.x * 37.0 + h.y * 11.0), 7.0), wide = max(pix * 0.75, 0.0008);
      float lamp = exp(-r * r / (wide * wide)) * step(0.45, h.z) * (0.10 + 1.25 * m) * (0.86 + 0.14 * sin(uTime * (1.5 + h.x * 3.0) + h.y * 40.0));
      // The Milky Way: a pale, broken band.
      float band = exp(-pow(dot(d, normalize(vec3(0.62, 0.38, 0.68))) / 0.20, 2.0)), dust = noise(d.xy * 7.0 + d.z * 5.0) * 0.6 + noise(d.zx * 17.0 + d.y * 9.0) * 0.4;
      s += (mix(vec3(0.75, 0.84, 1.0), vec3(1.0, 0.86, 0.70), fract(h.y * 7.0)) * lamp * smoothstep(0.0, 0.16, d.y) + vec3(0.115, 0.120, 0.165) * band * dust * smoothstep(0.02, 0.4, d.y)) * uStars * uStars;
    }
    // The sun is small and too bright to look into; the moon has its seas.
    float a = acos(clamp(dot(d, uLight), -1.0, 1.0)), size = mix(0.028, 0.026, uNight), disc = smoothstep(size + pix, size - pix, a) * (1.0 - smoothstep(0.35, 0.8, k.a));
    if (disc > 0.0) { vec3 side = normalize(cross(vec3(0.0, 1.0, 0.0), uLight)), v = cross(uLight, side); vec2 m = vec2(dot(d, side), dot(d, v)) / size; float seas = noise(m * 1.7 + 4.0) * 0.6 + noise(m * 4.1 + 9.0) * 0.4;
      s = mix(s, mix(mix(uGlow, vec3(1.0), mix(0.36, 0.85, smoothstep(0.25, 0.6, uLight.y)) - 0.25 * smoothstep(0.35, 1.0, a / size)) * 1.3, vec3(0.93, 0.93, 0.88) * (0.70 + 0.34 * smoothstep(0.32, 0.66, seas)), uNight), disc); }
    s = s * (1.0 - k.a) + uLit * k.r * 2.0 + uDim * k.g * 2.0 * 0.80;
    return s;
  }`;

  const create = (gl, program, QUAD) => {
    const phone = SK.math.PHONE, W = phone ? 1536 : 4096, H = phone ? 384 : 1024, ACROSS = 32, DOWN = 16, TILES = ACROSS * DOWN, BLOCK = 64;
    const bubbles = program(QUAD, NOISE_FS), mist = program(QUAD, CLOUD_FS), f = gl.createFramebuffer();
    const noise = gl.createTexture(); gl.activeTexture(gl.TEXTURE6); gl.bindTexture(gl.TEXTURE_3D, noise); gl.texStorage3D(gl.TEXTURE_3D, 1, gl.RGBA8, BLOCK, BLOCK, BLOCK);
    gl.texParameteri(gl.TEXTURE_3D, gl.TEXTURE_MIN_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_3D, gl.TEXTURE_MAG_FILTER, gl.LINEAR); for (const w of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T, gl.TEXTURE_WRAP_R]) gl.texParameteri(gl.TEXTURE_3D, w, gl.REPEAT);
    gl.bindTexture(gl.TEXTURE_3D, null);
    gl.disable(gl.DEPTH_TEST); gl.disable(gl.CULL_FACE); gl.disable(gl.BLEND);
    gl.bindFramebuffer(gl.FRAMEBUFFER, f); gl.useProgram(bubbles.p); gl.viewport(0, 0, BLOCK, BLOCK);
    for (let i = 0; i < BLOCK; i++) { gl.framebufferTextureLayer(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, noise, 0, i); gl.uniform1f(bubbles.u.uSlice, (i + 0.5) / BLOCK); gl.drawArrays(gl.TRIANGLES, 0, 3); }
    const sheet = () => { const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); gl.texStorage2D(gl.TEXTURE_2D, 1, gl.RGBA8, W, H); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.REPEAT); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE); return t; };
    // Two are shown, one fading into the other; the third is being made meanwhile.
    const sheets = [sheet(), sheet(), sheet()]; gl.bindTexture(gl.TEXTURE_2D, null); let a = 0, b = 1, next = 2, tile = 0, made = null, plan = null, mixed = 1;
    const paint = (which, from, to) => {
      gl.bindFramebuffer(gl.FRAMEBUFFER, f); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, sheets[which], 0); gl.viewport(0, 0, W, H); gl.useProgram(mist.p);
      gl.activeTexture(gl.TEXTURE6); gl.bindTexture(gl.TEXTURE_3D, noise); gl.uniform1i(mist.u.uNoise, 6); gl.uniform3f(mist.u.uSun, plan.x, plan.y, plan.z); gl.uniform1f(mist.u.uTime, plan.time); gl.uniform1f(mist.u.uCover, plan.cover);
      gl.enable(gl.SCISSOR_TEST); for (let i = from; i < to; i++) { gl.scissor(i % ACROSS * W / ACROSS, Math.floor(i / ACROSS) * H / DOWN, W / ACROSS, H / DOWN); gl.drawArrays(gl.TRIANGLES, 0, 3); } gl.disable(gl.SCISSOR_TEST);
      gl.bindTexture(gl.TEXTURE_3D, null);
    };
    const look = env => ({ x: env.light.x, y: env.light.y, z: env.light.z, time: env.time, cover: now.cover });
    // Once a frame, with nothing but an empty shape bound.
    const update = (env, seen = env.day) => {
      hour(seen); const L = env.light;
      if (!made || made.x * L.x + made.y * L.y + made.z * L.z < 0.93) { made = plan = look(env); paint(0, 0, TILES); a = b = 0; next = 1; tile = 0; mixed = 1; plan = null; return; }
      if (!plan) plan = look(env);
      if (tile < TILES) { paint(next, tile, tile + 1); tile++; mixed = Math.min(1, tile / (TILES - 1)); }
      if (tile >= TILES) { a = b; b = next; next = [0, 1, 2].find(i => i !== a && i !== b); made = plan; plan = null; tile = 0; mixed = 0; }
    };
    const use = (u, env) => {
      for (const [n, k] of [["uZen", "zen"], ["uMid", "mid"], ["uHor", "hor"], ["uGlow", "glow"], ["uLit", "lit"], ["uDim", "dim"]]) gl.uniform3fv(u[n], now[k]);
      gl.uniform1f(u.uCloudMix, mixed); gl.uniform1f(u.uNight, smooth(0.90, 1, env.day)); gl.uniform1i(u.uCloudA, 4); gl.uniform1i(u.uCloudB, 5);
      gl.activeTexture(gl.TEXTURE4); gl.bindTexture(gl.TEXTURE_2D, sheets[a]); gl.activeTexture(gl.TEXTURE5); gl.bindTexture(gl.TEXTURE_2D, sheets[b]);
    };
    const done = () => { gl.activeTexture(gl.TEXTURE4); gl.bindTexture(gl.TEXTURE_2D, null); gl.activeTexture(gl.TEXTURE5); gl.bindTexture(gl.TEXTURE_2D, null); };
    return { update, use, done };
  };
  SK.sky = { create, GLSL, HOURS };
})();
