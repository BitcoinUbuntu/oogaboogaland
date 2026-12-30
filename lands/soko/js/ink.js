// The ink renderer: a WebGL2 drawing engine for one look, a printed comic. Three passes do it:
//   1. shadow: the sun's depth map round what the camera watches;
//   2. scene: flat colour split hard into light and shade, hatched where it is dark, lamps in bands, and beside the
//      colour a second sheet holding each pixel's facing and ink number;
//   3. print: ink lines wherever the ink number, the facing or the depth breaks, the drawn sky, dotted haze, bloom,
//      paper and grade.
// Nodes sharing a geometry are one instanced draw. Nothing allocates per frame once the buffers have grown to size.
(() => {
  "use strict";
  const SK = window.SK = window.SK || {};
  const { mat4, clamp, lerp, smooth, updateWorld } = SK.math;
  const FLOATS = SK.kit.FLOATS, STRIDE = 24, LIGHTS = 24, MAX_PIXELS = 1.8e6;

  // The day in keys: `at` 0 is first light, 1 is deep night market. Every colour is what the print shows.
  const KEYS = [
    { at: 0.00, sun: [1.02, 0.86, 0.74], shade: [0.56, 0.44, 0.66], top: [0.38, 0.45, 0.72], low: [1.00, 0.72, 0.52], disc: [1.00, 0.86, 0.55], fog: [0.98, 0.74, 0.62], el: 0.20, az: 1.15, lamp: 0.65, stars: 0.15 },
    { at: 0.18, sun: [1.06, 1.00, 0.90], shade: [0.55, 0.49, 0.70], top: [0.13, 0.60, 0.72], low: [0.98, 0.87, 0.64], disc: [1.00, 0.95, 0.72], fog: [0.80, 0.86, 0.80], el: 0.60, az: 0.85, lamp: 0, stars: 0 },
    { at: 0.45, sun: [1.08, 1.04, 0.94], shade: [0.54, 0.50, 0.72], top: [0.05, 0.57, 0.68], low: [0.99, 0.90, 0.66], disc: [1.00, 0.97, 0.78], fog: [0.86, 0.88, 0.76], el: 0.95, az: 0.25, lamp: 0, stars: 0 },
    { at: 0.68, sun: [1.10, 0.91, 0.66], shade: [0.52, 0.39, 0.62], top: [0.16, 0.42, 0.62], low: [1.00, 0.68, 0.30], disc: [1.00, 0.84, 0.42], fog: [1.00, 0.72, 0.42], el: 0.42, az: -0.65, lamp: 0.25, stars: 0 },
    { at: 0.84, sun: [1.02, 0.60, 0.44], shade: [0.40, 0.27, 0.52], top: [0.24, 0.16, 0.42], low: [1.00, 0.40, 0.26], disc: [1.00, 0.58, 0.28], fog: [0.86, 0.36, 0.38], el: 0.17, az: -1.0, lamp: 0.85, stars: 0.35 },
    { at: 1.00, sun: [0.52, 0.54, 0.86], shade: [0.27, 0.23, 0.52], top: [0.05, 0.05, 0.17], low: [0.21, 0.14, 0.40], disc: [0.95, 0.95, 0.84], fog: [0.17, 0.12, 0.34], el: 0.75, az: 0.7, lamp: 1, stars: 1 }
  ];
  const createEnv = () => ({
    day: 0.2, time: 0, sun: new Float32Array(3), shade: new Float32Array(3), top: new Float32Array(3), low: new Float32Array(3), disc: new Float32Array(3), fog: new Float32Array(3),
    light: { x: 0, y: 1, z: 0 }, key: { x: 0, y: 0, z: 0, reach: 0 }, lamp: 0, stars: 0, fogNear: 45, fogFar: 150,
    lights: new Float32Array(LIGHTS * 8), lightCount: 0, shadowX: 0, shadowZ: 0, shadowHalf: 30, wind: 1
  });
  const daylight = (t, env) => {
    t = clamp(t);
    let i = 0;
    while (i < KEYS.length - 2 && t > KEYS[i + 1].at) i++;
    const a = KEYS[i], b = KEYS[i + 1], k = smooth(a.at, b.at, t);
    env.day = t;
    for (let c = 0; c < 3; c++) {
      env.sun[c] = lerp(a.sun[c], b.sun[c], k); env.shade[c] = lerp(a.shade[c], b.shade[c], k); env.top[c] = lerp(a.top[c], b.top[c], k);
      env.low[c] = lerp(a.low[c], b.low[c], k); env.disc[c] = lerp(a.disc[c], b.disc[c], k); env.fog[c] = lerp(a.fog[c], b.fog[c], k);
    }
    env.lamp = lerp(a.lamp, b.lamp, k); env.stars = lerp(a.stars, b.stars, k);
    // The sun sets low in the northwest; the moon that replaces it comes up from where it went.
    const el = lerp(a.el, b.el, k), az = lerp(a.az, b.az, k), c = Math.cos(el);
    env.light.x = Math.sin(az) * c; env.light.y = Math.sin(el); env.light.z = Math.cos(az) * c * 0.55 + 0.25;
    const l = 1 / Math.hypot(env.light.x, env.light.y, env.light.z);
    env.light.x *= l; env.light.y *= l; env.light.z *= l;
    return env;
  };

  const SWAY = `
  vec3 swayed(vec3 p, float w) {
    if (w <= 0.0) return p;
    float t = uTime * 1.7 + p.x * 0.55 + p.z * 0.4;
    return p + vec3(sin(t) * 0.10 + sin(t * 2.3) * 0.03, sin(t * 1.4 + 1.0) * 0.05, cos(t * 0.9) * 0.08) * w * uWind;
  }`;
  const SCENE_VS = `#version 300 es
  precision highp float;
  layout(location=0) in vec3 aPos; layout(location=1) in vec3 aNormal; layout(location=2) in vec3 aColor; layout(location=3) in vec3 aMark; layout(location=4) in vec2 aUv;
  layout(location=5) in vec4 i0; layout(location=6) in vec4 i1; layout(location=7) in vec4 i2; layout(location=8) in vec4 i3; layout(location=9) in vec4 iTint; layout(location=10) in vec4 iMore;
  uniform mat4 uViewProj; uniform float uTime, uWind;
  out vec3 vWorld, vNormal, vColor; out vec2 vUv; out float vGlow; flat out float vInk;
  ${SWAY}
  void main() {
    mat4 m = mat4(i0, i1, i2, i3);
    vec3 w = swayed((m * vec4(aPos, 1.0)).xyz, aMark.z);
    vWorld = w; vNormal = mat3(m) * aNormal; vColor = aColor * iTint.rgb;
    vUv = aUv.x < 0.0 ? aUv : aUv + iMore.xy;
    vGlow = max(aMark.x, iTint.a); vInk = aMark.y < 0.5 ? 0.0 : 1.0 + mod(aMark.y + iMore.z, 254.0);
    gl_Position = uViewProj * vec4(w, 1.0);
  }`;
  const SCENE_FS = `#version 300 es
  precision highp float; precision highp sampler2DShadow;
  in vec3 vWorld, vNormal, vColor; in vec2 vUv; in float vGlow; flat in float vInk;
  layout(location=0) out vec4 oColor; layout(location=1) out vec4 oMark;
  uniform vec3 uEye, uLight, uSun, uShade; uniform float uLamp, uShadowTexel; uniform vec4 uKey;
  uniform mat4 uLightViewProj; uniform sampler2DShadow uShadow; uniform sampler2D uSheet;
  uniform vec4 uLights[${LIGHTS * 2}]; uniform int uLightCount;
  float shadowed(vec3 p, vec3 n) {
    vec4 q = uLightViewProj * vec4(p + n * 0.045, 1.0);
    vec3 s = q.xyz * 0.5 + 0.5;
    if (s.x < 0.0 || s.y < 0.0 || s.x > 1.0 || s.y > 1.0 || s.z > 1.0) return 1.0;
    float t = uShadowTexel * 0.75, z = s.z - 0.0009;
    float v = texture(uShadow, vec3(s.xy + vec2(-t, -t), z)) + texture(uShadow, vec3(s.xy + vec2(t, -t), z)) + texture(uShadow, vec3(s.xy + vec2(-t, t), z)) + texture(uShadow, vec3(s.xy + vec2(t, t), z));
    vec2 e = abs(s.xy - 0.5) * 2.0;
    return mix(smoothstep(0.3, 0.7, v * 0.25), 1.0, smoothstep(0.86, 1.0, max(e.x, e.y)));
  }
  void main() {
    vec3 base = vColor;
    if (vUv.x >= 0.0) { vec4 t = texture(uSheet, vUv); if (t.a < 0.5) discard; base *= t.rgb / max(t.a, 0.001); }
    vec3 n = normalize(vNormal);
    float dist = distance(uEye, vWorld);
    float facing = dot(n, uLight);
    float sh = facing > 0.0 ? shadowed(vWorld, n) : 0.0;
    float lit = smoothstep(0.04, 0.09, facing) * sh;
    // Hatching follows the surface: strokes are laid across whichever plane the face lies in.
    vec3 an = abs(n);
    vec2 plane = an.y > an.x && an.y > an.z ? vWorld.xz : an.x > an.z ? vWorld.zy : vWorld.xy;
    float stroke = plane.x * 0.8 + plane.y * 1.1;
    float wander = sin(plane.x * 2.3) * 0.05 + sin(plane.y * 3.1 + plane.x) * 0.05;
    float near = 1.0 - smoothstep(9.0, 24.0, dist);
    // Close to, the strokes split in two and in two again, so a face is shaded with a fine pen and a wall with a broad one.
    float fine = clamp(log2(11.0 / max(dist, 0.5)), 0.0, 2.999), step1 = exp2(floor(fine)), f = stroke * 5.5 + wander * 5.0, w = fwidth(f);
    float h1 = smoothstep(0.17 + w * step1, 0.17, abs(fract(f * step1) - 0.5)) * clamp(1.3 - w * step1 * 2.0, 0.0, 1.0);
    float h2 = smoothstep(0.17 + w * step1 * 2.0, 0.17, abs(fract(f * step1 * 2.0) - 0.5)) * clamp(1.3 - w * step1 * 4.0, 0.0, 1.0);
    float hatch = mix(h1, h2, smoothstep(0.65, 1.0, fract(fine))) * near * mix(1.0, 0.62, min(fine, 1.0));
    float cusp = smoothstep(0.34, 0.12, facing) * sh * step(0.0, facing);
    vec3 col = base * mix(uShade, uSun, lit);
    col *= 0.93 + 0.09 * n.y;
    col *= 1.0 - hatch * mix(0.30, 0.16 * cusp, lit);
    vec3 lamps = vec3(0.0);
    for (int i = 0; i < uLightCount; i++) {
      vec4 a = uLights[i * 2]; vec3 to = a.xyz - vWorld; float d = length(to);
      if (d > a.w) continue;
      float k = 1.0 - d / a.w;
      k *= 0.45 + 0.55 * max(0.0, dot(n, to / d));
      float s = k * 5.0, band = (floor(s) + smoothstep(0.42, 0.58, fract(s))) / 5.0;
      lamps += uLights[i * 2 + 1].rgb * band;
    }
    // Many lamps on one spot add up to a warm floor, not to white.
    lamps = lamps / (1.0 + 0.42 * max(lamps.r, max(lamps.g, lamps.b)));
    col += base * lamps * 1.3 * uLamp * uLamp;
    // The key light: one soft pool on whoever is being spoken to, at any hour.
    vec3 toKey = uKey.xyz - vWorld; float reach = length(toKey), key = max(0.0, 1.0 - reach / max(uKey.w, 0.001)) * (0.35 + 0.65 * max(0.0, dot(n, toKey / max(reach, 0.001)))) * 4.0;
    col += base * vec3(1.0, 0.95, 0.86) * (floor(key) + smoothstep(0.40, 0.60, fract(key))) * 0.30;
    float g = vGlow > 1.5 ? uLamp : vGlow;
    col = mix(col, base * 1.12, g);
    oColor = vec4(col, g * (vGlow > 1.5 ? 1.0 : 0.7));
    oMark = vec4(n * 0.5 + 0.5, vInk / 255.0);
  }`;
  const SHADOW_VS = `#version 300 es
  precision highp float;
  layout(location=0) in vec3 aPos; layout(location=3) in vec3 aMark; layout(location=4) in vec2 aUv;
  layout(location=5) in vec4 i0; layout(location=6) in vec4 i1; layout(location=7) in vec4 i2; layout(location=8) in vec4 i3; layout(location=10) in vec4 iMore;
  uniform mat4 uViewProj; uniform float uTime, uWind; out vec2 vUv;
  ${SWAY}
  void main() { vUv = aUv.x < 0.0 ? aUv : aUv + iMore.xy; gl_Position = uViewProj * vec4(swayed((mat4(i0, i1, i2, i3) * vec4(aPos, 1.0)).xyz, aMark.z), 1.0); }`;
  const SHADOW_FS = `#version 300 es
  precision mediump float; in vec2 vUv; uniform sampler2D uSheet;
  void main() { if (vUv.x >= 0.0 && texture(uSheet, vUv).a < 0.5) discard; }`;
  const QUAD_VS = `#version 300 es
  out vec2 vUv; void main() { vec2 p = vec2(gl_VertexID & 1, gl_VertexID >> 1) * 2.0; vUv = p; gl_Position = vec4(p * 2.0 - 1.0, 0.0, 1.0); }`;
  const BLOOM_FS = `#version 300 es
  precision highp float; in vec2 vUv; out vec4 o; uniform sampler2D uFrom; uniform vec2 uStep; uniform float uPick;
  void main() {
    if (uPick > 0.5) { vec4 c = vec4(0.0); for (int y = 0; y < 2; y++) for (int x = 0; x < 2; x++) { vec4 t = texture(uFrom, vUv + (vec2(x, y) - 0.5) * uStep); c += vec4(t.rgb * t.a, 1.0); } o = c * 0.25; return; }
    vec3 c = texture(uFrom, vUv).rgb * 0.227;
    c += (texture(uFrom, vUv + uStep * 1.385).rgb + texture(uFrom, vUv - uStep * 1.385).rgb) * 0.316;
    c += (texture(uFrom, vUv + uStep * 3.231).rgb + texture(uFrom, vUv - uStep * 3.231).rgb) * 0.070;
    o = vec4(c, 1.0);
  }`;
  const PRINT_FS = `#version 300 es
  precision highp float; precision highp sampler2D;
  in vec2 vUv; out vec4 o;
  uniform sampler2D uColor, uMark, uDepth, uBloom; uniform vec2 uTexel; uniform mat4 uUnproject; uniform vec3 uEye, uLight, uTop, uLow, uDisc, uFog;
  uniform float uNear, uFar, uFogNear, uFogFar, uLine, uTime, uStars, uDay, uFade, uBlur;
  float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
  float noise(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), f.x), f.y); }
  float metres(float z) { return 2.0 * uNear * uFar / (uFar + uNear - (z * 2.0 - 1.0) * (uFar - uNear)); }
  // A dot screen at 45 degrees: how much of this pixel is inked for a tone of k.
  float dots(vec2 px, float size, float k) {
    vec2 q = mat2(0.7071, -0.7071, 0.7071, 0.7071) * px / size; q = fract(q) - 0.5;
    float r = sqrt(clamp(k, 0.0, 1.0)) * 0.74, e = 0.9 / size; return smoothstep(r + e, r - e, length(q));
  }
  vec3 heaven(vec3 d, vec2 px, out float ink) {
    ink = 0.0;
    float h = clamp(d.y * 1.55 + 0.04, 0.0, 1.0);
    float b = h * 6.0, step6 = (floor(b) + smoothstep(0.92, 1.0, fract(b))) / 6.0;
    vec3 c = mix(uLow, uTop, pow(step6, 0.75));
    c = mix(c, uTop, dots(px, 7.0 * uLine, smoothstep(0.55, 1.0, fract(b)) * 0.5) * 0.35);
    vec3 s = normalize(vec3(uLight.x, max(uLight.y * 0.62, 0.10), uLight.z)); s = normalize(vec3(-s.x, s.y, -s.z) * vec3(1.0, 1.0, 1.0));
    float night = smoothstep(0.9, 1.0, uDay), a = acos(clamp(dot(d, s), -1.0, 1.0)), r = mix(0.20, 0.085, night);
    vec3 side = normalize(cross(vec3(0, 1, 0), s)), up = cross(s, side);
    float ang = atan(dot(d, up), dot(d, side));
    float ray = smoothstep(0.0, 0.03, sin(ang * 11.0)) * smoothstep(1.35, 0.25, a) * (1.0 - night);
    c = mix(c, uDisc, ray * 0.30);
    float e = fwidth(a) + 0.0008;
    ink = max(ink, smoothstep(0.0065 + e, 0.0065, abs(a - r)) * (1.0 - night * 0.6));
    c = mix(c, uDisc, smoothstep(r + e, r, a));
    c = mix(c, uDisc * vec3(1.0, 0.82, 0.55), smoothstep(r + e, r, a) * dots(px, 9.0 * uLine, smoothstep(r * 0.55, -r * 0.9, dot(d - s, up))) * 0.55 * (1.0 - night));
    if (d.y > 0.015) {
      // Flat paper clouds, drifting: a cut edge with an ink line and a dotted underside.
      vec2 q = d.xz / (d.y + 0.20) * 1.45 + vec2(uTime * 0.0035, 0.0);
      float n = noise(q * 1.1) * 0.55 + noise(q * 2.4 + 7.0) * 0.33 + noise(q * 5.0) * 0.12;
      float n2 = noise((q + vec2(0.0, 0.09)) * 1.1) * 0.55 + noise((q + vec2(0.0, 0.09)) * 2.4 + 7.0) * 0.33 + noise(q * 5.0) * 0.12;
      float w = fwidth(n) + 0.002, there = smoothstep(0.015, 0.07, d.y), cut = 0.60;
      float cloud = smoothstep(cut - w, cut + w, n) * there;
      vec3 paper = mix(mix(uLow, vec3(1.0, 0.98, 0.93), 0.62), uTop * 1.9 + 0.05, smoothstep(0.86, 1.0, uDay));
      paper = mix(paper, mix(uTop, uLow, 0.55), dots(px, 8.0 * uLine, smoothstep(0.02, 0.13, n - n2 + 0.05) * 0.8) * 0.45);
      c = mix(c, paper, cloud);
      ink = max(ink * (1.0 - cloud), smoothstep(w * 1.6 + 0.004, 0.002, abs(n - cut)) * there * 0.75);
      vec2 g = d.xz / (d.y + 0.35) * 34.0, cell = floor(g); float k = hash(cell);
      vec2 m = abs(fract(g) - 0.5); float star = max(smoothstep(0.10, 0.02, m.x + m.y * 5.0), smoothstep(0.10, 0.02, m.y + m.x * 5.0));
      c += vec3(1.0, 0.95, 0.8) * star * step(0.93, k) * uStars * (1.0 - cloud) * (0.6 + 0.4 * sin(uTime * 2.0 + k * 90.0));
    }
    return c;
  }
  void main() {
    vec2 px = gl_FragCoord.xy;
    // The pen is not a ruler: its line swells and thins slowly over the page.
    float press = 0.80 + 0.45 * noise(px / (38.0 * uLine));
    float z = texture(uDepth, vUv).r, d0 = metres(z);
    vec4 mark = texture(uMark, vUv), color = texture(uColor, vUv);
    float width = uLine * press * mix(1.55, 0.70, smoothstep(6.0, 60.0, d0));
    vec2 ex = vec2(uTexel.x * width, 0.0), ey = vec2(0.0, uTexel.y * width);
    float zl = texture(uDepth, vUv - ex).r, zr = texture(uDepth, vUv + ex).r, zd = texture(uDepth, vUv - ey).r, zu = texture(uDepth, vUv + ey).r;
    vec4 ml = texture(uMark, vUv - ex), mr = texture(uMark, vUv + ex), md = texture(uMark, vUv - ey), mu = texture(uMark, vUv + ey);
    float zn = min(z, min(min(zl, zr), min(zd, zu))), dn = metres(zn);
    // Depth is straight across any flat face, so only a real step leaves a second difference.
    float fold = (abs(zl + zr - 2.0 * z) + abs(zd + zu - 2.0 * z)) / max(1.0 - zn, 1e-6);
    float outline = smoothstep(0.035, 0.09, fold);
    float id = step(0.002, abs(ml.a - mark.a)) + step(0.002, abs(mr.a - mark.a)) + step(0.002, abs(md.a - mark.a)) + step(0.002, abs(mu.a - mark.a));
    float parts = min(id, 1.0) * (1.0 - smoothstep(26.0, 75.0, dn));
    vec3 n0 = mark.xyz * 2.0 - 1.0;
    float crease = max(max(1.0 - dot(n0, ml.xyz * 2.0 - 1.0), 1.0 - dot(n0, mr.xyz * 2.0 - 1.0)), max(1.0 - dot(n0, md.xyz * 2.0 - 1.0), 1.0 - dot(n0, mu.xyz * 2.0 - 1.0)));
    crease = smoothstep(0.42, 0.75, crease) * (1.0 - smoothstep(18.0, 48.0, dn)) * 0.85;
    if (z >= 1.0) crease = 0.0;
    float ink = max(outline, max(parts, crease));
    // Far bulbs are smaller than their own outline: let the light win.
    float shine = max(color.a, max(max(texture(uColor, vUv - ex).a, texture(uColor, vUv + ex).a), max(texture(uColor, vUv - ey).a, texture(uColor, vUv + ey).a)));
    ink *= 1.0 - smoothstep(0.55, 0.9, shine) * smoothstep(8.0, 20.0, dn);
    vec4 far = uUnproject * vec4(vUv * 2.0 - 1.0, 1.0, 1.0); vec3 ray = normalize(far.xyz / far.w - uEye);
    vec3 c = color.rgb;
    if (z >= 1.0) { float si; c = heaven(ray, px, si); c = mix(c, vec3(0.10, 0.07, 0.14), si * 0.8); }
    else {
      float f = smoothstep(uFogNear, uFogFar, d0), tone = f * 0.75;
      vec3 haze = mix(uFog, uLow, 0.35);
      c = mix(c, haze, tone);
      c = mix(c, haze, dots(px, 6.0 * uLine, f * 1.1) * 0.6 * step(0.01, f));
    }
    float fade = 1.0 - smoothstep(uFogNear * 0.9, uFogFar, dn) * 0.72;
    c = mix(c, vec3(0.085, 0.055, 0.115), ink * fade * 0.96);
    // Waking: the page swims, inks and all, until the eyes find it.
    if (uBlur > 0.0) {
      vec3 soft = vec3(0.0); float turn = hash(px) * 6.2832;
      for (int i = 0; i < 16; i++) { float k = float(i) + 0.5, a = k * 2.39996 + turn; soft += texture(uColor, vUv + vec2(cos(a), sin(a)) * sqrt(k / 16.0) * uBlur * uLine * uTexel).rgb; }
      c = mix(c, z >= 1.0 ? mix(c, soft / 16.0, 0.5) : soft / 16.0, smoothstep(0.0, 6.0, uBlur));
    }
    c += texture(uBloom, vUv).rgb * 0.95;
    float grain = hash(floor(px / uLine) + 0.5) - 0.5, fibre = noise(px / (3.2 * uLine)) - 0.5;
    c *= 1.0 + grain * 0.030 + fibre * 0.030;
    vec2 v = vUv - 0.5; c *= 1.0 - dot(v, v) * 0.34;
    float l = dot(c, vec3(0.3, 0.59, 0.11)); c = mix(vec3(l), c, 1.10);
    c = mix(vec3(0.085, 0.055, 0.115), c, uFade);
    o = vec4(c, 1.0);
  }`;

  const create = canvas => {
    const gl = canvas.getContext("webgl2", { antialias: false, alpha: false, powerPreference: "default" });
    if (!gl) return null;
    const program = (vs, fs) => {
      const p = gl.createProgram();
      for (const [type, src] of [[gl.VERTEX_SHADER, vs], [gl.FRAGMENT_SHADER, fs]]) {
        const s = gl.createShader(type);
        gl.shaderSource(s, src); gl.compileShader(s); gl.attachShader(p, s);
        if (!gl.getShaderParameter(s, gl.COMPILE_STATUS) && !gl.isContextLost()) throw new Error(gl.getShaderInfoLog(s));
      }
      gl.linkProgram(p);
      if (!gl.getProgramParameter(p, gl.LINK_STATUS) && !gl.isContextLost()) throw new Error(gl.getProgramInfoLog(p));
      const u = Object.create(null);
      for (let i = 0, n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS) || 0; i < n; i++) { const name = gl.getActiveUniform(p, i).name.replace("[0]", ""); u[name] = gl.getUniformLocation(p, name); }
      return { p, u };
    };
    let scene, shadow, bloom, print, sheetTexture, sheetSeen = -1, targets = null, shadowMap = null, lost = false;
    let records = new Map(), pool = new Float32Array(STRIDE * 512), stream, empty;
    let width = 0, height = 0, scale = 1, quality = 1;
    const view = mat4.create(), proj = mat4.create(), viewProj = mat4.create(), unproject = mat4.create(), lightView = mat4.create(), lightProj = mat4.create(), lightViewProj = mat4.create();
    const planes = new Float32Array(24), lightData = new Float32Array(LIGHTS * 8);
    const stats = { draws: 0, triangles: 0, instances: 0 };

    const setup = () => {
      scene = program(SCENE_VS, SCENE_FS); shadow = program(SHADOW_VS, SHADOW_FS); bloom = program(QUAD_VS, BLOOM_FS); print = program(QUAD_VS, PRINT_FS);
      stream = gl.createBuffer(); empty = gl.createVertexArray(); records = new Map(); targets = null; shadowMap = null; sheetSeen = -1; width = 0;
      sheetTexture = gl.createTexture();
    };
    setup();
    canvas.addEventListener("webglcontextlost", e => { e.preventDefault(); lost = true; });
    canvas.addEventListener("webglcontextrestored", () => { lost = false; setup(); resize(); });

    const texture = (w, h, internal, format, type, filter) => {
      const t = gl.createTexture();
      gl.bindTexture(gl.TEXTURE_2D, t);
      gl.texImage2D(gl.TEXTURE_2D, 0, internal, w, h, 0, format, type, null);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, filter); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, filter);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      return t;
    };
    const frame = (colors, depth) => {
      const f = gl.createFramebuffer();
      gl.bindFramebuffer(gl.FRAMEBUFFER, f);
      colors.forEach((t, i) => gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0 + i, gl.TEXTURE_2D, t, 0));
      if (depth) gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.TEXTURE_2D, depth, 0);
      gl.drawBuffers(colors.length ? colors.map((_, i) => gl.COLOR_ATTACHMENT0 + i) : [gl.NONE]);
      return f;
    };
    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2) * quality, cw = canvas.clientWidth || 1, ch = canvas.clientHeight || 1;
      scale = Math.min(dpr, Math.sqrt(MAX_PIXELS / (cw * ch)));
      const w = Math.max(1, Math.round(cw * scale)), h = Math.max(1, Math.round(ch * scale));
      if (w === width && h === height && targets) return;
      width = canvas.width = w; height = canvas.height = h;
      if (targets) { targets.textures.forEach(t => gl.deleteTexture(t)); targets.frames.forEach(f => gl.deleteFramebuffer(f)); }
      const color = texture(w, h, gl.RGBA8, gl.RGBA, gl.UNSIGNED_BYTE, gl.LINEAR), mark = texture(w, h, gl.RGBA8, gl.RGBA, gl.UNSIGNED_BYTE, gl.NEAREST), depth = texture(w, h, gl.DEPTH_COMPONENT24, gl.DEPTH_COMPONENT, gl.UNSIGNED_INT, gl.NEAREST);
      const bw = Math.max(1, w >> 2), bh = Math.max(1, h >> 2), a = texture(bw, bh, gl.RGBA8, gl.RGBA, gl.UNSIGNED_BYTE, gl.LINEAR), b = texture(bw, bh, gl.RGBA8, gl.RGBA, gl.UNSIGNED_BYTE, gl.LINEAR);
      targets = { color, mark, depth, a, b, bw, bh, main: frame([color, mark], depth), fa: frame([a]), fb: frame([b]) };
      targets.textures = [color, mark, depth, a, b]; targets.frames = [targets.main, targets.fa, targets.fb];
    };
    const openShadow = () => {
      const size = matchMedia("(pointer: coarse)").matches ? 1536 : 2048, t = texture(size, size, gl.DEPTH_COMPONENT24, gl.DEPTH_COMPONENT, gl.UNSIGNED_INT, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_COMPARE_MODE, gl.COMPARE_REF_TO_TEXTURE);
      shadowMap = { size, t, f: frame([], t) };
    };
    const loadSheet = () => {
      if (sheetSeen === SK.kit.sheetVersion) return;
      sheetSeen = SK.kit.sheetVersion;
      let src = SK.kit.sheet();
      const most = matchMedia("(pointer: coarse)").matches ? 2048 : Math.min(4096, gl.getParameter(gl.MAX_TEXTURE_SIZE));
      if (src.width > most) {
        const small = loadSheet.small ||= document.createElement("canvas");
        small.width = most; small.height = src.height * most / src.width;
        small.getContext("2d").drawImage(src, 0, 0, small.width, small.height);
        src = small;
      }
      gl.bindTexture(gl.TEXTURE_2D, sheetTexture);
      gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, src);
      gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
      gl.generateMipmap(gl.TEXTURE_2D);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      const ext = gl.getExtension("EXT_texture_filter_anisotropic");
      if (ext) gl.texParameteri(gl.TEXTURE_2D, ext.TEXTURE_MAX_ANISOTROPY_EXT, 4);
    };
    const record = g => {
      let r = records.get(g);
      if (r) return r;
      const vao = gl.createVertexArray(), vb = gl.createBuffer(), ib = gl.createBuffer(), B = FLOATS * 4;
      gl.bindVertexArray(vao);
      gl.bindBuffer(gl.ARRAY_BUFFER, vb); gl.bufferData(gl.ARRAY_BUFFER, g.data, gl.STATIC_DRAW);
      [[0, 3, 0], [1, 3, 12], [2, 3, 24], [3, 3, 36], [4, 2, 48]].forEach(([l, n, o]) => { gl.enableVertexAttribArray(l); gl.vertexAttribPointer(l, n, gl.FLOAT, false, B, o); });
      gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, ib); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, g.index, gl.STATIC_DRAW);
      for (let l = 5; l < 11; l++) { gl.enableVertexAttribArray(l); gl.vertexAttribDivisor(l, 1); }
      gl.bindVertexArray(null);
      r = { vao, vb, ib, count: g.count, nodes: [], n: 0, start: 0, seen: 0, shadowStart: 0, shadowN: 0 };
      records.set(g, r);
      return r;
    };
    let live = [], stamp = 0;
    const collect = n => {
      if (!n.visible) return;
      if (n.geometry) {
        const r = record(n.geometry);
        if (r.seen !== stamp) { r.seen = stamp; r.n = 0; live.push(r); }
        r.nodes[r.n++] = n;
      }
      for (let i = 0; i < n.children.length; i++) collect(n.children[i]);
    };
    const frustum = m => {
      for (let i = 0; i < 6; i++) {
        const row = i >> 1, s = i & 1 ? -1 : 1, o = i * 4;
        for (let c = 0; c < 4; c++) planes[o + c] = m[c * 4 + 3] + s * m[c * 4 + row];
        const l = 1 / Math.hypot(planes[o], planes[o + 1], planes[o + 2]);
        for (let c = 0; c < 4; c++) planes[o + c] *= l;
      }
    };
    const inside = n => {
      const g = n.geometry, m = n.world;
      const x = m[0] * g.x + m[4] * g.y + m[8] * g.z + m[12], y = m[1] * g.x + m[5] * g.y + m[9] * g.z + m[13], z = m[2] * g.x + m[6] * g.y + m[10] * g.z + m[14];
      const s = Math.sqrt(Math.max(m[0] * m[0] + m[1] * m[1] + m[2] * m[2], m[4] * m[4] + m[5] * m[5] + m[6] * m[6], m[8] * m[8] + m[9] * m[9] + m[10] * m[10])), r = -(g.r * s + 0.3);
      for (let o = 0; o < 24; o += 4) if (planes[o] * x + planes[o + 1] * y + planes[o + 2] * z + planes[o + 3] < r) return false;
      return true;
    };
    // Packs what this pass can see, one run per geometry; returns how many instances were written.
    const pack = (at, forShadow) => {
      for (const r of live) {
        const start = at;
        for (let i = 0; i < r.n; i++) {
          const n = r.nodes[i];
          if ((forShadow ? !n.castShadow : n.castShadow === "only") || !inside(n)) continue; // "only": a stand-in that casts and is never seen
          if ((at + 1) * STRIDE > pool.length) { const bigger = new Float32Array(pool.length * 2); bigger.set(pool); pool = bigger; }
          const o = at++ * STRIDE, t = n.tint, u = n.uvShift;
          pool.set(n.world, o);
          pool[o + 16] = t ? t[0] : 1; pool[o + 17] = t ? t[1] : 1; pool[o + 18] = t ? t[2] : 1; pool[o + 19] = n.glow;
          pool[o + 20] = u ? u[0] : 0; pool[o + 21] = u ? u[1] : 0; pool[o + 22] = n.ink || 0; pool[o + 23] = 0;
        }
        if (forShadow) { r.shadowStart = start; r.shadowN = at - start; } else { r.start = start; r.shown = at - start; }
      }
      return at;
    };
    const draw = (forShadow) => {
      for (const r of live) {
        const n = forShadow ? r.shadowN : r.shown;
        if (!n) continue;
        const base = (forShadow ? r.shadowStart : r.start) * STRIDE * 4;
        gl.bindVertexArray(r.vao);
        gl.bindBuffer(gl.ARRAY_BUFFER, stream);
        for (let l = 0; l < 6; l++) gl.vertexAttribPointer(5 + l, 4, gl.FLOAT, false, STRIDE * 4, base + l * 16);
        gl.drawElementsInstanced(gl.TRIANGLES, r.count, gl.UNSIGNED_INT, 0, n);
        stats.draws++; stats.instances += n; stats.triangles += r.count / 3 * n;
      }
    };
    const unit = (i, t) => { gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, t); };

    // camera: { position, target, fov, near, far, fade }
    const render = (root, camera, env) => {
      if (lost) return false;
      resize(); loadSheet();
      if (!shadowMap) openShadow();
      stats.draws = stats.triangles = stats.instances = 0;
      updateWorld(root, null);
      stamp++; live.length = 0;
      collect(root);
      const e = camera.position, t = camera.target, L = env.light;
      mat4.lookAt(view, e.x, e.y, e.z, t.x, t.y, t.z);
      mat4.perspective(proj, camera.fov, width / height, camera.near, camera.far);
      mat4.mul(viewProj, proj, view); mat4.invert(unproject, viewProj);
      // The shadow map moves in whole texels, so its edges do not crawl as the camera follows the player.
      const half = env.shadowHalf, texel = 2 * half / shadowMap.size, reach = 90;
      mat4.lookAt(lightView, L.x * reach, L.y * reach, L.z * reach, 0, 0, 0);
      const cx = env.shadowX, cz = env.shadowZ;
      const lx = lightView[0] * cx + lightView[8] * cz, ly = lightView[1] * cx + lightView[9] * cz, lz = lightView[2] * cx + lightView[10] * cz;
      lightView[12] = -Math.round(lx / texel) * texel; lightView[13] = -Math.round(ly / texel) * texel; lightView[14] = -reach - lz;
      mat4.ortho(lightProj, half, 1, reach * 2);
      mat4.mul(lightViewProj, lightProj, lightView);

      frustum(viewProj); let at = pack(0, false);
      frustum(lightViewProj); at = pack(at, true);
      gl.bindBuffer(gl.ARRAY_BUFFER, stream);
      gl.bufferData(gl.ARRAY_BUFFER, pool.byteLength, gl.STREAM_DRAW);
      gl.bufferSubData(gl.ARRAY_BUFFER, 0, pool, 0, at * STRIDE);

      gl.enable(gl.DEPTH_TEST); gl.depthMask(true); gl.enable(gl.CULL_FACE); gl.disable(gl.BLEND);
      gl.bindFramebuffer(gl.FRAMEBUFFER, shadowMap.f);
      gl.viewport(0, 0, shadowMap.size, shadowMap.size); gl.clear(gl.DEPTH_BUFFER_BIT);
      gl.useProgram(shadow.p);
      gl.uniformMatrix4fv(shadow.u.uViewProj, false, lightViewProj); gl.uniform1f(shadow.u.uTime, env.time); gl.uniform1f(shadow.u.uWind, env.wind);
      unit(0, sheetTexture); gl.uniform1i(shadow.u.uSheet, 0);
      gl.enable(gl.POLYGON_OFFSET_FILL); gl.polygonOffset(1.5, 2);
      draw(true);
      gl.disable(gl.POLYGON_OFFSET_FILL);

      gl.bindFramebuffer(gl.FRAMEBUFFER, targets.main);
      gl.viewport(0, 0, width, height);
      gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
      gl.useProgram(scene.p);
      const u = scene.u;
      gl.uniformMatrix4fv(u.uViewProj, false, viewProj); gl.uniformMatrix4fv(u.uLightViewProj, false, lightViewProj);
      gl.uniform1f(u.uTime, env.time); gl.uniform1f(u.uWind, env.wind); gl.uniform1f(u.uLamp, env.lamp); gl.uniform4f(u.uKey, env.key.x, env.key.y, env.key.z, env.key.reach); gl.uniform1f(u.uShadowTexel, 1 / shadowMap.size);
      gl.uniform3f(u.uEye, e.x, e.y, e.z); gl.uniform3f(u.uLight, L.x, L.y, L.z); gl.uniform3fv(u.uSun, env.sun); gl.uniform3fv(u.uShade, env.shade);
      // Nearest lamps win the slots: env.lights is x y z reach, r g b 0, already in the caller's order.
      const n = Math.min(env.lightCount, LIGHTS);
      lightData.set(env.lights.subarray(0, n * 8));
      gl.uniform4fv(u.uLights, lightData); gl.uniform1i(u.uLightCount, n);
      unit(0, sheetTexture); gl.uniform1i(u.uSheet, 0); unit(1, shadowMap.t); gl.uniform1i(u.uShadow, 1);
      draw(false);
      gl.bindVertexArray(empty);
      gl.disable(gl.DEPTH_TEST); gl.disable(gl.CULL_FACE);

      gl.useProgram(bloom.p); gl.viewport(0, 0, targets.bw, targets.bh); gl.uniform1i(bloom.u.uFrom, 0);
      const blur = (into, from, x, y, pick) => { gl.bindFramebuffer(gl.FRAMEBUFFER, into); unit(0, from); gl.uniform2f(bloom.u.uStep, x, y); gl.uniform1f(bloom.u.uPick, pick); gl.drawArrays(gl.TRIANGLES, 0, 3); };
      blur(targets.fa, targets.color, 2 / width, 2 / height, 1);
      blur(targets.fb, targets.a, 1 / targets.bw, 0, 0); blur(targets.fa, targets.b, 0, 1 / targets.bh, 0);
      blur(targets.fb, targets.a, 2.4 / targets.bw, 0, 0); blur(targets.fa, targets.b, 0, 2.4 / targets.bh, 0);

      gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.viewport(0, 0, width, height);
      gl.useProgram(print.p);
      const q = print.u;
      unit(0, targets.color); unit(1, targets.mark); unit(2, targets.depth); unit(3, targets.a);
      gl.uniform1i(q.uColor, 0); gl.uniform1i(q.uMark, 1); gl.uniform1i(q.uDepth, 2); gl.uniform1i(q.uBloom, 3);
      gl.uniform2f(q.uTexel, 1 / width, 1 / height); gl.uniformMatrix4fv(q.uUnproject, false, unproject);
      gl.uniform3f(q.uEye, e.x, e.y, e.z); gl.uniform3f(q.uLight, L.x, L.y, L.z); gl.uniform3fv(q.uTop, env.top); gl.uniform3fv(q.uLow, env.low); gl.uniform3fv(q.uDisc, env.disc); gl.uniform3fv(q.uFog, env.fog);
      gl.uniform1f(q.uNear, camera.near); gl.uniform1f(q.uFar, camera.far); gl.uniform1f(q.uFogNear, env.fogNear); gl.uniform1f(q.uFogFar, env.fogFar);
      gl.uniform1f(q.uLine, Math.max(0.75, scale * Math.min(1.15, Math.max(0.8, canvas.clientHeight / 820)))); gl.uniform1f(q.uTime, env.time); gl.uniform1f(q.uStars, env.stars); gl.uniform1f(q.uDay, env.day); gl.uniform1f(q.uFade, camera.fade ?? 1); gl.uniform1f(q.uBlur, camera.blur || 0);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
      for (let i = 0; i < 4; i++) unit(i, null);
      return true;
    };
    // World point to CSS pixels from the canvas corner; false behind the camera.
    const project = (x, y, z, out) => {
      const m = viewProj, w = m[3] * x + m[7] * y + m[11] * z + m[15];
      if (w <= 0) return false;
      out.x = ((m[0] * x + m[4] * y + m[8] * z + m[12]) / w * 0.5 + 0.5) * canvas.clientWidth;
      out.y = (0.5 - (m[1] * x + m[5] * y + m[9] * z + m[13]) / w * 0.5) * canvas.clientHeight;
      return true;
    };
    const release = g => { const r = records.get(g); if (r) { gl.deleteVertexArray(r.vao); gl.deleteBuffer(r.vb); gl.deleteBuffer(r.ib); records.delete(g); } };
    return { render, project, release, stats, set quality(q) { if (q !== quality) { quality = q; width = 0; } }, get quality() { return quality; } };
  };
  SK.ink = { create, createEnv, daylight, LIGHTS };
})();
