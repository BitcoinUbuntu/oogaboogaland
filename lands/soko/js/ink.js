// The ink renderer: a WebGL2 drawing engine for one look, a cel-shaded cartoon. Three passes do it:
//   1. shadow: the sun's depth map round what the camera watches;
//   2. scene: flat colour split hard into light and shade, lamps in bands, and beside the
//      colour a second sheet holding each pixel's facing and ink number;
//   3. print: an even line, a deep shade of what it borders, wherever the ink number, the facing or the depth breaks;
//      the drawn sky, haze, bloom and grade. No hatching, no dots, no paper grain: flat colour does the work.
// Nodes sharing a geometry are one instanced draw. Nothing allocates per frame once the buffers have grown to size.
(() => {
  "use strict";
  const SK = window.SK = window.SK || {};
  const { mat4, clamp, lerp, smooth, updateWorld } = SK.math;
  const FLOATS = SK.kit.FLOATS, STRIDE = 24, LIGHTS = 24, MAX_PIXELS = 1.8e6;

  // The day in keys: `at` 0 is first light, 1 is deep night market. Every colour is what the print shows.
  const KEYS = [
    { at: 0.00, sun: [1.12, 0.82, 0.58], shade: [0.54, 0.41, 0.64], top: [0.38, 0.45, 0.72], low: [1.00, 0.72, 0.52], disc: [1.00, 0.86, 0.55], fog: [0.98, 0.74, 0.62], el: 0.20, az: 1.15, lamp: 0.65, stars: 0.15 },
    { at: 0.18, sun: [1.06, 1.00, 0.90], shade: [0.55, 0.49, 0.70], top: [0.13, 0.60, 0.72], low: [0.98, 0.87, 0.64], disc: [1.00, 0.95, 0.72], fog: [0.80, 0.86, 0.80], el: 0.60, az: 0.85, lamp: 0, stars: 0 },
    { at: 0.45, sun: [1.08, 1.04, 0.94], shade: [0.54, 0.50, 0.72], top: [0.05, 0.57, 0.68], low: [0.99, 0.90, 0.66], disc: [1.00, 0.97, 0.78], fog: [0.86, 0.88, 0.76], el: 0.95, az: 0.25, lamp: 0, stars: 0 },
    { at: 0.68, sun: [1.10, 0.91, 0.66], shade: [0.52, 0.39, 0.62], top: [0.16, 0.42, 0.62], low: [1.00, 0.68, 0.30], disc: [1.00, 0.84, 0.42], fog: [1.00, 0.72, 0.42], el: 0.42, az: -0.65, lamp: 0.25, stars: 0 },
    { at: 0.84, sun: [1.02, 0.60, 0.44], shade: [0.40, 0.27, 0.52], top: [0.24, 0.16, 0.42], low: [1.00, 0.40, 0.26], disc: [1.00, 0.58, 0.28], fog: [0.86, 0.36, 0.38], el: 0.17, az: -1.0, lamp: 0.85, stars: 0.35 },
    { at: 1.00, sun: [0.52, 0.54, 0.86], shade: [0.27, 0.23, 0.52], top: [0.05, 0.05, 0.17], low: [0.21, 0.14, 0.40], disc: [0.95, 0.95, 0.84], fog: [0.17, 0.12, 0.34], el: 0.75, az: 0.7, lamp: 1, stars: 1 }
  ];
  const createEnv = () => ({
    day: 0.2, time: 0, sun: new Float32Array(3), shade: new Float32Array(3), top: new Float32Array(3), low: new Float32Array(3), disc: new Float32Array(3), fog: new Float32Array(3),
    light: { x: 0, y: 1, z: 0 }, key: { x: 0, y: 0, z: 0, reach: 0 }, lamp: 0, stars: 0, fogNear: 45, fogFar: 150,
    lights: new Float32Array(LIGHTS * 8), lightCount: 0, coinShine: new Float32Array([0, 0, 1, 0]), earShine: new Float32Array([0, -0.7, 0.7]), shadowX: 0, shadowZ: 0, shadowHalf: 30, wind: 1,
    corners: 0.18,  // how much darker the page gets towards its corners
    fine: 1         // how sharp the sun's shadows are: 1 is outdoors, less is a small place close by (js/dream.js)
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
  uniform mat4 uViewProj; uniform float uTime, uWind; uniform vec3 uEye; uniform vec2 uNib;
  out vec3 vWorld, vNormal, vColor; out vec2 vUv; out float vGlow; flat out float vInk; out vec3 vOn; flat out float vShine, vHere, vLine;
  ${SWAY}
  void main() {
    mat4 m = mat4(i0, i1, i2, i3);
    vec3 at = aPos, paint = aColor; float lift = 0.0; vLine = 0.0;
    // A line PoWBoT brings with him, or the skin beside a band painted on him. Its colour holds the way to the middle of the line,
    // so that near by it is as wide as every other line (PRINT_FS). Far off it thins as a real line would, and then pales, or he would be all line.
    if (aUv.y < -1.5) {
      float own = length(aColor), size = length(m[0].xyz), away = max((uViewProj * m * vec4(aPos, 1.0)).w, 0.05), pen = clamp(0.0068 / (away * uNib.y), 0.38, uNib.x * 2.6), wide = max(pen, 1.0), tube = step(aUv.x, -1.35) * step(-1.45, aUv.x);
      float k = own > 1e-4 ? clamp(wide * away * uNib.y * 0.5 / (own * size), 0.12, mix(1.4, 4.0, tube)) : 1.0;
      at += aColor * (1.0 - k); lift = tube * own * size * (1.9 + max(k - 1.0, 0.0));
      if (aMark.y > 254.5) vLine = min(pen / wide, 1.0) * (1.0 - (tube > 0.5 ? smoothstep(26.0, 75.0, away) : smoothstep(10.0, 34.0, away)));
      float p = -aUv.y - 2.0; paint = vec3(floor(p / 65536.0), floor(mod(p, 65536.0) / 256.0), mod(p, 256.0)) / 255.0; paint *= paint;
    }
    vec3 w = swayed((m * vec4(at, 1.0)).xyz, aMark.z);
    if (lift > 0.0) w += normalize(uEye - w) * lift;   // or a thinner one would sink into him
    vWorld = w; vNormal = mat3(m) * aNormal; vColor = paint * iTint.rgb;
    vUv = aUv.x < 0.0 ? aUv : aUv + iMore.xy;
    vGlow = max(aMark.x, iTint.a); vInk = aMark.y < 0.5 ? 0.0 : aMark.y > 254.5 ? 255.0 : 1.0 + mod(aMark.y + iMore.z, 253.0);
    vOn = aPos; vShine = aUv.x < -1.1 ? -aUv.x : 0.0; vHere = iMore.w;
    gl_Position = uViewProj * vec4(w, 1.0);
  }`;
  // Every line is drawn in a deep shade of whatever it goes round, never in black.
  const INKED = `vec3 inked(vec3 c, float own) { return mix(vec3(0.150, 0.060, 0.130), min(c, vec3(1.0)) * 0.34, own); }`;
  const SHADOW_DEEP = 179; // metres of light the shadow map holds
  const SCENE_FS = `#version 300 es
  #define SEEK ${SK.math.PHONE ? "0.35" : "0.55"}
  #define LOOKS ${SK.math.PHONE ? 6 : 16}
  #define SPOTS ${SK.math.PHONE ? 8 : 24}
  precision highp float; precision highp sampler2DShadow;
  in vec3 vWorld, vNormal, vColor; in vec2 vUv; in float vGlow; flat in float vInk; in vec3 vOn; flat in float vShine, vLine;
  layout(location=0) out vec4 oColor; layout(location=1) out vec4 oMark;
  ${INKED}
  uniform vec3 uEye, uLight, uSun, uShade; uniform float uLamp, uShadowTexel, uShadowHalf, uFine; uniform highp sampler2D uShadowRaw; uniform vec4 uKey;
  uniform mat4 uLightViewProj; uniform sampler2DShadow uShadow; uniform sampler2D uSheet;
  uniform vec4 uLights[${LIGHTS * 2}]; uniform int uLightCount; uniform vec4 uCoinShine; uniform vec3 uEarShine;
  // PoWBoT's reflections, worked out from the light as on his own page and never painted on: two slanted bands across the coin,
  // with more waiting past the edge, and a slice of each ear cap. In his own units, so they slide as he turns.
  float over(float v) { return smoothstep(-0.7, 0.7, v / max(fwidth(v), 1e-4)); }
  float coinShine() {
    vec2 c = vOn.xz + vec2(0.0, 0.25); float inside = over(1.775 - length(c));
    c = vec2(c.x * uCoinShine.z - c.y * uCoinShine.w, c.x * uCoinShine.w + c.y * uCoinShine.z) - uCoinShine.xy;
    float q = dot(c, vec2(-0.76, 0.65)), r = dot(c, vec2(0.65, 0.76));
    float band = over(q - 0.155 + 0.177 * r) * over(0.593 - q) * over(r - 0.096 - 0.632 * q + 5.0 * length(uCoinShine.xy));
    return inside * max(max(band, over(q - 1.37) * over(2.4 - q)), max(over(q - 3.0) * over(3.6 - q), over(q + 2.7) * over(-1.95 - q)));
  }
  float earShine() {
    bool left = vOn.x > 0.0;
    vec3 e = vOn - (left ? vec3(2.6250, -0.6395, -0.5028) : vec3(-2.6500, -0.6395, -0.5028)), X = left ? vec3(0.2197, 0.9756, 0.0000) : vec3(0.2197, -0.9756, -0.0000), Y = left ? vec3(0.1248, -0.0281, 0.9918) : vec3(-0.1248, -0.0281, 0.9918), Z = left ? vec3(0.9675, -0.2179, -0.1279) : vec3(-0.9675, -0.2179, -0.1279);
    vec2 c = vec2(dot(e, X), dot(e, Y)), way = vec2(dot(uEarShine, X), dot(uEarShine, Y)); float strong = length(way); way /= max(strong, 1e-4);
    float along = dot(c, way), across = abs(c.x * way.y - c.y * way.x), wide = 0.2679 * smoothstep(0.1, 0.6, strong);
    return over(along * wide - across) * step(0.0, along) * over(length(c) - 0.785) * over(dot(e, Z) - 0.06);
  }
  // Sunlight's own shadows: sharp where a thing stands, softer the further it falls. First how far off whatever stands in the light
  // is, then as wide a blur as that asks for. The spots are turned from pixel to pixel, so the edge is a slope and not a stair.
  float shadowed(vec3 p, vec3 n) {
    vec3 s = (uLightViewProj * vec4(p + n * 0.03 * uFine, 1.0)).xyz * 0.5 + 0.5;
    if (s.x < 0.0 || s.y < 0.0 || s.x > 1.0 || s.y > 1.0 || s.z > 1.0) return 1.0;
    float wide = 0.5 / uShadowHalf, deep = 1.0 / ${SHADOW_DEEP}.0, turn = fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(0.06711056, 0.00583715)))) * 6.2832;
    // The ground slopes away from the light, so each spot is held against the ground's own height there.
    vec3 m = mat3(uLightViewProj) * n; vec2 lean = -m.xy / (abs(m.z) < 1e-6 ? 1e-6 : m.z) * (deep * deep) / (wide * wide); float steep = length(lean) * wide / deep; lean *= min(1.0, 14.0 / max(steep, 1e-4)); steep = min(steep, 14.0);
    float reach = SEEK * wide, off = 0.0, found = 0.0;
    for (int i = 0; i < LOOKS; i++) {
      float a = float(i) * 2.39996 + turn; vec2 o = vec2(cos(a), sin(a)) * pow((float(i) + 0.5) / float(LOOKS), 2.0) * reach;   // most looks close by, where little things are missed
      float gap = (s.z + dot(lean, o) - texture(uShadowRaw, s.xy + o).r) / deep; if (gap > (0.05 + steep * 0.012) * uFine) { off += gap; found += 1.0; }
    }
    vec2 e = abs(s.xy - 0.5) * 2.0; float rim = smoothstep(0.86, 1.0, max(e.x, e.y));
    if (found < 0.5) return 1.0;
    if (found > float(LOOKS) - 0.5) return rim; // deep inside a shadow there is no edge to soften
    float blur = clamp(off / found * 0.024 * uFine, uShadowTexel / wide * 1.3, SEEK), v = 0.0;
    for (int i = 0; i < SPOTS; i++) {
      float a = float(i) * 2.39996 + turn, far = sqrt((float(i) + 0.5) / float(SPOTS)) * blur; vec2 o = vec2(cos(a), sin(a)) * far * wide;   // the further a spot, the more slack: one slack for all would flicker from pixel to pixel
      v += texture(uShadow, vec3(s.xy + o, s.z + dot(lean, o) - (0.05 + steep * 0.012 + far * 0.10) * uFine * deep));
    }
    return mix(v / float(SPOTS), 1.0, rim);
  }
  void main() {
    vec3 base = vColor;
    if (vUv.x >= 0.0) { vec4 t = texture(uSheet, vUv); if (t.a < 0.5) discard; base *= t.rgb / max(t.a, 0.001); }
    if (vShine > 2.5) base = mix(base, vec3(0.875, 0.906, 0.937), earShine()); else if (vShine > 1.5) base = mix(base, vec3(0.992, 0.843, 0.557), coinShine());
    vec3 n = normalize(vNormal);
    float dist = distance(uEye, vWorld);
    float facing = dot(n, uLight);
    float sh = facing > 0.0 ? shadowed(vWorld, n) : 0.0;
    float lit = smoothstep(0.04, 0.09, facing) * sh;
    // His shell stays cream in the shade, as Blender paints it, where the market's own shade would turn it purple.
    vec3 shade = vShine > 0.5 && abs(vShine - 2.0) > 0.5 ? mix(uShade, dot(uShade, vec3(0.3, 0.59, 0.11)) * vec3(1.36, 1.25, 1.12), 0.72) : uShade;
    vec3 col = base * mix(shade, uSun, lit);
    col *= 0.93 + 0.09 * n.y;
    vec3 lamps = vec3(0.0);
    for (int i = 0; i < uLightCount; i++) {
      vec4 a = uLights[i * 2]; vec3 to = a.xyz - vWorld; float d = length(to);
      if (d > a.w) continue;
      float k = 1.0 - d / a.w;
      k *= 0.45 + 0.55 * max(0.0, dot(n, to / d));
      float s = k * 4.0, band = (floor(s) + smoothstep(0.05, 0.95, fract(s))) / 4.0;
      lamps += uLights[i * 2 + 1].rgb * band;
    }
    // Many lamps on one spot add up to a warm floor, not to white.
    lamps = lamps / (1.0 + 0.42 * max(lamps.r, max(lamps.g, lamps.b)));
    col += base * lamps * 1.3 * uLamp * uLamp;
    // The key light: a pool on whoever is being spoken to, at any hour.
    vec3 toKey = uKey.xyz - vWorld; float reach = length(toKey), key = max(0.0, 1.0 - reach / max(uKey.w, 0.001)) * (0.35 + 0.65 * max(0.0, dot(n, toKey / max(reach, 0.001)))) ;
    // Two flat steps, and little of it where the sun already is, so colours keep their colour.
    col += base * vec3(1.0, 0.95, 0.86) * (smoothstep(0.14, 0.17, key) + smoothstep(0.46, 0.49, key)) * mix(0.26, 0.05, lit);
    float g = vGlow > 1.5 ? uLamp : vGlow;
    if (vGlow < 0.5) g *= 1.0 - lit; // a faint glow only fills in shade: in the sun it would turn a gold coin yellow
    // A light box sits a little deeper than its paint, because the glow round it adds light back.
    col = mix(col, vGlow > 2.5 ? base * vec3(1.06, 0.84, 0.72) : base * 1.12, g);
    if (vLine > 0.0) col = mix(col, inked(col, 0.55), vLine * 0.96);
    // Glow 2 burns like a bulb; glow 3 is a light box, lit from behind and soft enough to keep its colours.
    oColor = vec4(col, g * (vGlow > 2.5 ? 0.2 : vGlow > 1.5 ? 1.0 : 0.7));
    oMark = vec4(n * 0.5 + 0.5, vInk / 255.0);
  }`;
  // Whatever is marked `soft` is drawn last, see-through and fading at its rim, and leaves nothing for the ink to go round. Its glow says how thick it is.
  const SOFT_FS = SCENE_FS.replace("float lit = smoothstep(0.04, 0.09, facing) * sh;", "float lit = 0.42 + 0.58 * shadowed(vWorld, uLight);").replace("float g = vGlow > 1.5 ? uLamp : vGlow;", "float g = 0.0;")
    .replace("oColor = vec4(col, g * (vGlow > 2.5 ? 0.2 : vGlow > 1.5 ? 1.0 : 0.7));", "oColor = vec4(col, vGlow * smoothstep(0.05, 0.65, abs(dot(n, normalize(uEye - vWorld)))));");
  // Whoever is fading out: how much of them is there, for the last mixing of the two pictures.
  const VEIL_FS = `#version 300 es
  precision highp float; in vec2 vUv; flat in float vHere; out vec4 o; uniform sampler2D uSheet;
  void main() { if (vUv.x >= 0.0 && texture(uSheet, vUv).a < 0.5) discard; o = vec4(vHere); }`;
  // Lays the picture without them over the picture with them. Their ink runs just outside them, so the edge reaches as far as the pen.
  const LIFT_FS = `#version 300 es
  precision highp float; in vec2 vUv; out vec4 o; uniform sampler2D uFrom, uVeil; uniform vec2 uStep;
  void main() {
    float here = texture(uVeil, vUv).r;
    for (int y = -1; y <= 1; y++) for (int x = -1; x <= 1; x++) here = min(here, min(texture(uVeil, vUv + vec2(x, y) * uStep).r, texture(uVeil, vUv + vec2(x, y) * uStep * 0.5).r));
    o = vec4(texture(uFrom, vUv).rgb, 1.0 - here);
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
  precision highp float; precision highp int; precision highp sampler2D;
  in vec2 vUv; out vec4 o;
  uniform sampler2D uColor, uMark, uDepth, uBloom; uniform vec2 uTexel; uniform mat4 uUnproject; uniform vec3 uEye, uLight, uFog;
  uniform float uNear, uFar, uFogNear, uFogFar, uLine, uTime, uStars, uDay, uFade, uBlur, uDark;
  float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
  float noise(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), f.x), f.y); }
  float metres(float z) { return 2.0 * uNear * uFar / (uFar + uNear - (z * 2.0 - 1.0) * (uFar - uNear)); }
  ${SK.sky.GLSL}
  ${INKED}
  void main() {
    vec2 px = gl_FragCoord.xy;
    float z = texture(uDepth, vUv).r, d0 = metres(z);
    vec4 mark = texture(uMark, vUv), color = texture(uColor, vUv);
    float width = uLine * mix(1.30, 0.70, smoothstep(6.0, 60.0, d0));
    vec2 ex = vec2(uTexel.x * width, 0.0), ey = vec2(0.0, uTexel.y * width);
    float zl = texture(uDepth, vUv - ex).r, zr = texture(uDepth, vUv + ex).r, zd = texture(uDepth, vUv - ey).r, zu = texture(uDepth, vUv + ey).r;
    vec4 ml = texture(uMark, vUv - ex), mr = texture(uMark, vUv + ex), md = texture(uMark, vUv - ey), mu = texture(uMark, vUv + ey);
    float zn = min(z, min(min(zl, zr), min(zd, zu))), dn = metres(zn);
    // Depth is straight across any flat face, so only a real step leaves a second difference.
    float fold = (abs(zl + zr - 2.0 * z) + abs(zd + zu - 2.0 * z)) / max(1.0 - zn, 1e-6);
    float outline = smoothstep(0.035, 0.09, fold);
    // Ink number 255 is a line somebody already drew (PoWBoT's own): near by it gets none of ours down its sides.
    float drawn = step(0.998, max(mark.a, max(max(ml.a, mr.a), max(md.a, mu.a))));
    float id = step(0.002, abs(ml.a - mark.a)) + step(0.002, abs(mr.a - mark.a)) + step(0.002, abs(md.a - mark.a)) + step(0.002, abs(mu.a - mark.a));
    float parts = min(id, 1.0) * (1.0 - smoothstep(26.0, 75.0, dn));
    vec3 n0 = mark.xyz * 2.0 - 1.0;
    float crease = max(max(1.0 - dot(n0, ml.xyz * 2.0 - 1.0), 1.0 - dot(n0, mr.xyz * 2.0 - 1.0)), max(1.0 - dot(n0, md.xyz * 2.0 - 1.0), 1.0 - dot(n0, mu.xyz * 2.0 - 1.0)));
    crease = smoothstep(0.42, 0.75, crease) * (1.0 - smoothstep(18.0, 48.0, dn)) * 0.85;
    if (z >= 1.0) crease = 0.0;
    float ink = max(outline, max(parts, crease * 0.8) * (1.0 - drawn));
    // Far bulbs are smaller than their own outline: let the light win.
    float shine = max(color.a, max(max(texture(uColor, vUv - ex).a, texture(uColor, vUv + ex).a), max(texture(uColor, vUv - ey).a, texture(uColor, vUv + ey).a)));
    ink *= 1.0 - smoothstep(0.55, 0.9, shine) * smoothstep(8.0, 20.0, dn);
    vec4 far = uUnproject * vec4(vUv * 2.0 - 1.0, 1.0, 1.0); vec3 ray = normalize(far.xyz / far.w - uEye);
    vec3 c = color.rgb;
    if (z >= 1.0) c = heaven(ray);
    else {
      float f = smoothstep(uFogNear, uFogFar, d0), tone = f * 0.95;
      vec3 haze = mix(uFog, air(normalize(vec3(ray.x, max(ray.y, 0.015), ray.z))), 0.35 + 0.55 * smoothstep(70.0, 200.0, d0)); // what is far off fades into the very sky behind it
      c = mix(c, haze, tone);
    }
    float fade = 1.0 - smoothstep(uFogNear * 0.9, uFogFar, dn) * 0.72;
    c = mix(c, inked(color.rgb, z >= 1.0 ? 0.0 : 0.55), ink * fade * 0.96);
    // Waking: the page swims, inks and all, until the eyes find it.
    if (uBlur > 0.0) {
      vec3 soft = vec3(0.0); float turn = hash(px) * 6.2832;
      for (int i = 0; i < 16; i++) { float k = float(i) + 0.5, a = k * 2.39996 + turn; soft += texture(uColor, vUv + vec2(cos(a), sin(a)) * sqrt(k / 16.0) * uBlur * uLine * uTexel).rgb; }
      c = mix(c, z >= 1.0 ? mix(c, soft / 16.0, 0.5) : soft / 16.0, smoothstep(0.0, 6.0, uBlur));
    }
    c += texture(uBloom, vUv).rgb * 0.95;
    vec2 v = vUv - 0.5; c *= 1.0 - dot(v, v) * uDark;
    float l = dot(c, vec3(0.3, 0.59, 0.11)); c = mix(vec3(l), c, 1.10);
    c = mix(vec3(0.043, 0.027, 0.035), c, uFade);
    o = vec4(c + (hash(px + fract(uTime)) - 0.5) / 255.0, 1.0); // a grain finer than the eye, or a smooth sky shows steps
  }`;

  // The last pass: lines come out of the press as steps, and this lays them smooth.
  const SMOOTH_FS = `#version 300 es
  precision highp float; in vec2 vUv; out vec4 o; uniform sampler2D uFrom; uniform vec2 uTexel;
  float luma(vec3 c) { return dot(c, vec3(0.3, 0.59, 0.11)); }
  void main() {
    vec3 m = texture(uFrom, vUv).rgb;
    float a = luma(texture(uFrom, vUv + vec2(-0.5, -0.5) * uTexel).rgb), b = luma(texture(uFrom, vUv + vec2(0.5, -0.5) * uTexel).rgb), c = luma(texture(uFrom, vUv + vec2(-0.5, 0.5) * uTexel).rgb), d = luma(texture(uFrom, vUv + vec2(0.5, 0.5) * uTexel).rgb), e = luma(m);
    float lo = min(e, min(min(a, b), min(c, d))), hi = max(e, max(max(a, b), max(c, d)));
    if (hi - lo < max(0.03, hi * 0.08)) { o = vec4(m, 1.0); return; }
    vec2 way = vec2((c + d) - (a + b), (a + c) - (b + d));
    way = clamp(way / (min(abs(way.x), abs(way.y)) + max((a + b + c + d) * 0.03, 0.008)), -8.0, 8.0) * uTexel;
    vec3 near = 0.5 * (texture(uFrom, vUv - way / 6.0).rgb + texture(uFrom, vUv + way / 6.0).rgb);
    vec3 wide = near * 0.5 + 0.25 * (texture(uFrom, vUv - way * 0.5).rgb + texture(uFrom, vUv + way * 0.5).rgb);
    float l = luma(wide);
    o = vec4(l < lo || l > hi ? near : wide, 1.0);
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
    let sky, scene, dust, veiled, lift, shadow, bloom, print, tidy, sheetTexture, sheetSeen = -1, targets = null, shadowMap = null, lost = false;
    let records = new Map(), pool = new Float32Array(STRIDE * 512), stream, empty;
    let width = 0, height = 0, scale = 1, quality = 1;
    const view = mat4.create(), proj = mat4.create(), viewProj = mat4.create(), unproject = mat4.create(), lightView = mat4.create(), lightProj = mat4.create(), lightViewProj = mat4.create();
    const planes = new Float32Array(24), lightData = new Float32Array(LIGHTS * 8);
    const stats = { draws: 0, triangles: 0, instances: 0 };

    const setup = () => {
      scene = program(SCENE_VS, SCENE_FS); dust = program(SCENE_VS, SOFT_FS); shadow = program(SHADOW_VS, SHADOW_FS); bloom = program(QUAD_VS, BLOOM_FS); print = program(QUAD_VS, PRINT_FS); tidy = program(QUAD_VS, SMOOTH_FS);
      veiled = program(SCENE_VS, VEIL_FS); lift = program(QUAD_VS, LIFT_FS);
      stream = gl.createBuffer(); empty = gl.createVertexArray(); records = new Map(); targets = null; shadowMap = null; sheetSeen = -1; width = 0;
      sheetTexture = gl.createTexture();
      gl.bindVertexArray(empty); sky = SK.sky.create(gl, program, QUAD_VS);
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
      const page = texture(w, h, gl.RGBA8, gl.RGBA, gl.UNSIGNED_BYTE, gl.LINEAR);
      targets = { color, mark, depth, page, a, b, bw, bh, fp: frame([page]), main: frame([color, mark], depth), fa: frame([a]), fb: frame([b]) };
      const under = texture(w, h, gl.RGBA8, gl.RGBA, gl.UNSIGNED_BYTE, gl.LINEAR), veil = texture(w, h, gl.R8, gl.RED, gl.UNSIGNED_BYTE, gl.NEAREST);
      Object.assign(targets, { under, veil, fu: frame([under]), fv: frame([veil], depth) });
      targets.textures = [color, mark, depth, page, a, b, under, veil]; targets.frames = [targets.main, targets.fp, targets.fa, targets.fb, targets.fu, targets.fv];
    };
    const openShadow = () => {
      const size = SK.math.PHONE ? 1536 : Math.min(4096, gl.getParameter(gl.MAX_TEXTURE_SIZE)), t = texture(size, size, gl.DEPTH_COMPONENT24, gl.DEPTH_COMPONENT, gl.UNSIGNED_INT, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_COMPARE_MODE, gl.COMPARE_REF_TO_TEXTURE);
      // The same map read as plain numbers, to learn how far off the thing is that casts.
      const raw = gl.createSampler(); for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.NEAREST], [gl.TEXTURE_MAG_FILTER, gl.NEAREST], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_COMPARE_MODE, gl.NONE]]) gl.samplerParameteri(raw, k, v);
      shadowMap = { size, t, raw, f: frame([], t) };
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
      if (r) {
        // A shape that bends (PoWBoT's arms, his face) counts its versions.
        if (r.version !== g.version) { r.version = g.version; gl.bindBuffer(gl.ARRAY_BUFFER, r.vb); gl.bufferSubData(gl.ARRAY_BUFFER, 0, g.data); }
        return r;
      }
      const vao = gl.createVertexArray(), vb = gl.createBuffer(), ib = gl.createBuffer(), B = FLOATS * 4;
      gl.bindVertexArray(vao);
      gl.bindBuffer(gl.ARRAY_BUFFER, vb); gl.bufferData(gl.ARRAY_BUFFER, g.data, gl.STATIC_DRAW);
      [[0, 3, 0], [1, 3, 12], [2, 3, 24], [3, 3, 36], [4, 2, 48]].forEach(([l, n, o]) => { gl.enableVertexAttribArray(l); gl.vertexAttribPointer(l, n, gl.FLOAT, false, B, o); });
      gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, ib); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, g.index, gl.STATIC_DRAW);
      for (let l = 5; l < 11; l++) { gl.enableVertexAttribArray(l); gl.vertexAttribDivisor(l, 1); }
      gl.bindVertexArray(null);
      r = { vao, vb, ib, version: g.version, count: g.count, nodes: [], n: 0, start: 0, seen: 0, shadowStart: 0, shadowN: 0 };
      records.set(g, r);
      return r;
    };
    let live = [], stamp = 0;
    // `fade` on a node, 0 to 1, is how much is there of it and of everything it carries.
    const collect = (n, here) => {
      if (!n.visible || (here *= n.fade) < 0.01) return;
      if (n.geometry) {
        const r = record(n.geometry);
        if (r.seen !== stamp) { r.seen = stamp; r.n = 0; live.push(r); }
        r.nodes[r.n++] = n; n.here = here;
      }
      for (let i = 0; i < n.children.length; i++) collect(n.children[i], here);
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
    let fading = false;
    const pack = (at, forShadow) => {
      for (const r of live) {
        const start = at; let some = 0, whole = 0;
        // Whoever is fading comes after everybody who is not, so either kind can be drawn alone.
        for (let turn = 0; turn < (forShadow ? 1 : some ? 2 : 1); turn++) for (let i = 0; i < r.n; i++) {
          const n = r.nodes[i];
          if (!forShadow && n.here < 1 !== !!turn) { some++; continue; }
          if ((forShadow ? !n.castShadow : n.castShadow === "only") || !inside(n)) continue; // "only": a stand-in that casts and is never seen
          if ((at + 1) * STRIDE > pool.length) { const bigger = new Float32Array(pool.length * 2); bigger.set(pool); pool = bigger; }
          if (n.soft) r.soft = true;
          const o = at++ * STRIDE, t = n.tint, u = n.uvShift;
          pool.set(n.world, o);
          pool[o + 16] = t ? t[0] : 1; pool[o + 17] = t ? t[1] : 1; pool[o + 18] = t ? t[2] : 1; pool[o + 19] = n.glow;
          pool[o + 20] = u ? u[0] : 0; pool[o + 21] = u ? u[1] : 0; pool[o + 22] = n.ink || 0; pool[o + 23] = n.here;
          if (!turn) whole++; else fading = true;
        }
        if (forShadow) { r.shadowStart = start; r.shadowN = at - start; } else { r.start = start; r.shown = at - start; r.whole = whole; }
      }
      return at;
    };
    // Part 0 is everybody who is wholly there, part 1 whoever is fading.
    const draw = (forShadow, part = 0, soft = false) => {
      for (const r of live) {
        const n = forShadow ? r.shadowN : part ? r.shown - r.whole : r.whole;
        if (!n || !r.soft === soft) continue;
        const base = (forShadow ? r.shadowStart : r.start + (part ? r.whole : 0)) * STRIDE * 4;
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
      collect(root, 1);
      const e = camera.position, t = camera.target, L = env.light;
      mat4.lookAt(view, e.x, e.y, e.z, t.x, t.y, t.z);
      if (camera.roll) { const c = Math.cos(camera.roll), s = Math.sin(camera.roll); for (let i = 0; i < 16; i += 4) { const x = view[i], y = view[i + 1]; view[i] = x * c - y * s; view[i + 1] = x * s + y * c; } }
      mat4.perspective(proj, camera.fov, width / height, camera.near, camera.far);
      mat4.mul(viewProj, proj, view); mat4.invert(unproject, viewProj);
      // The shadow map moves in whole texels, so its edges do not crawl as the camera follows the player.
      const half = env.shadowHalf, texel = 2 * half / shadowMap.size, reach = 90;
      mat4.lookAt(lightView, L.x * reach, L.y * reach, L.z * reach, 0, 0, 0);
      const cx = env.shadowX, cz = env.shadowZ;
      const lx = lightView[0] * cx + lightView[8] * cz, ly = lightView[1] * cx + lightView[9] * cz, lz = lightView[2] * cx + lightView[10] * cz;
      lightView[12] = -Math.round(lx / texel) * texel; lightView[13] = -Math.round(ly / texel) * texel; lightView[14] = -reach - lz;
      mat4.ortho(lightProj, half, 1, 1 + SHADOW_DEEP);
      mat4.mul(lightViewProj, lightProj, lightView);

      fading = false; frustum(viewProj); let at = pack(0, false);
      frustum(lightViewProj); at = pack(at, true);
      gl.bindBuffer(gl.ARRAY_BUFFER, stream);
      gl.bufferData(gl.ARRAY_BUFFER, pool.byteLength, gl.STREAM_DRAW);
      gl.bufferSubData(gl.ARRAY_BUFFER, 0, pool, 0, at * STRIDE);

      gl.disable(gl.DEPTH_TEST); gl.disable(gl.CULL_FACE); gl.disable(gl.BLEND); gl.bindVertexArray(empty); sky.update(env.sky || env, env.day);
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
      // Nearest lamps win the slots: env.lights is x y z reach, r g b 0, already in the caller's order.
      const n = Math.min(env.lightCount, LIGHTS);
      lightData.set(env.lights.subarray(0, n * 8));
      const line = Math.max(0.75, scale * Math.min(1.15, Math.max(0.8, canvas.clientHeight / 820)));
      const nib = [line, 2 * Math.tan(camera.fov / 2) / height];
      for (const s of live.some(r => r.soft && r.whole) ? [scene, dust] : [scene]) {
        const u = s.u; gl.useProgram(s.p);
        gl.uniformMatrix4fv(u.uViewProj, false, viewProj); gl.uniformMatrix4fv(u.uLightViewProj, false, lightViewProj);
        gl.uniform1f(u.uTime, env.time); gl.uniform1f(u.uWind, env.wind); gl.uniform1f(u.uLamp, env.lamp); gl.uniform1f(u.uFine, env.fine ?? 1); gl.uniform4f(u.uKey, env.key.x, env.key.y, env.key.z, env.key.reach); gl.uniform1f(u.uShadowTexel, 1 / shadowMap.size);
        gl.uniform3f(u.uEye, e.x, e.y, e.z); gl.uniform3f(u.uLight, L.x, L.y, L.z); gl.uniform3fv(u.uSun, env.sun); gl.uniform3fv(u.uShade, env.shade);
        gl.uniform4fv(u.uLights, lightData); gl.uniform1i(u.uLightCount, n);
        gl.uniform2f(u.uNib, ...nib);
        gl.uniform4fv(u.uCoinShine, env.coinShine); gl.uniform3fv(u.uEarShine, env.earShine);
        unit(0, sheetTexture); gl.uniform1i(u.uSheet, 0); unit(1, shadowMap.t); gl.uniform1i(u.uShadow, 1); unit(2, shadowMap.t); gl.bindSampler(2, shadowMap.raw); gl.uniform1i(u.uShadowRaw, 2); gl.uniform1f(u.uShadowHalf, half);
        if (s === dust) { gl.depthMask(false); gl.drawBuffers([gl.COLOR_ATTACHMENT0, gl.NONE]); gl.enable(gl.BLEND); gl.blendFuncSeparate(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA, gl.ZERO, gl.ONE); }
        draw(false, 0, s === dust);
      }
      gl.disable(gl.BLEND); gl.depthMask(true); gl.drawBuffers([gl.COLOR_ATTACHMENT0, gl.COLOR_ATTACHMENT1]);
      const flat = () => { gl.bindVertexArray(empty); gl.disable(gl.DEPTH_TEST); gl.disable(gl.CULL_FACE); }, solid = () => { gl.enable(gl.DEPTH_TEST); gl.enable(gl.CULL_FACE); };
      flat(); gl.bindSampler(2, null);

      const ink = into => {
      gl.useProgram(bloom.p); gl.viewport(0, 0, targets.bw, targets.bh); gl.uniform1i(bloom.u.uFrom, 0);
      const blur = (into, from, x, y, pick) => { gl.bindFramebuffer(gl.FRAMEBUFFER, into); unit(0, from); gl.uniform2f(bloom.u.uStep, x, y); gl.uniform1f(bloom.u.uPick, pick); gl.drawArrays(gl.TRIANGLES, 0, 3); };
      blur(targets.fa, targets.color, 2 / width, 2 / height, 1);
      blur(targets.fb, targets.a, 1 / targets.bw, 0, 0); blur(targets.fa, targets.b, 0, 1 / targets.bh, 0);
      blur(targets.fb, targets.a, 2.4 / targets.bw, 0, 0); blur(targets.fa, targets.b, 0, 2.4 / targets.bh, 0);

      gl.bindFramebuffer(gl.FRAMEBUFFER, into); gl.viewport(0, 0, width, height);
      gl.useProgram(print.p);
      const q = print.u;
      unit(0, targets.color); unit(1, targets.mark); unit(2, targets.depth); unit(3, targets.a);
      gl.uniform1i(q.uColor, 0); gl.uniform1i(q.uMark, 1); gl.uniform1i(q.uDepth, 2); gl.uniform1i(q.uBloom, 3);
      sky.use(q, env);
      gl.uniform2f(q.uTexel, 1 / width, 1 / height); gl.uniformMatrix4fv(q.uUnproject, false, unproject);
      gl.uniform3f(q.uEye, e.x, e.y, e.z); gl.uniform3f(q.uLight, L.x, L.y, L.z); gl.uniform3fv(q.uFog, env.fog);
      gl.uniform1f(q.uNear, camera.near); gl.uniform1f(q.uFar, camera.far); gl.uniform1f(q.uFogNear, env.fogNear); gl.uniform1f(q.uFogFar, env.fogFar);
      gl.uniform1f(q.uLine, line); gl.uniform1f(q.uTime, env.time); gl.uniform1f(q.uStars, env.stars); gl.uniform1f(q.uDay, env.day); gl.uniform1f(q.uDark, env.corners ?? 0.18); gl.uniform1f(q.uFade, camera.fade ?? 1); gl.uniform1f(q.uBlur, camera.blur || 0);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
      };
      if (!fading) ink(targets.fp);
      else {
        // Inked twice, without them and with them, and mixed: so colour, print and line all go together.
        ink(targets.fu);
        for (let i = 0; i < 4; i++) unit(i, null);
        gl.bindFramebuffer(gl.FRAMEBUFFER, targets.main); gl.viewport(0, 0, width, height);
        gl.useProgram(scene.p); unit(0, sheetTexture); unit(1, shadowMap.t); unit(2, shadowMap.t); gl.bindSampler(2, shadowMap.raw); solid(); draw(false, 1); gl.bindSampler(2, null);
        gl.bindFramebuffer(gl.FRAMEBUFFER, targets.fv); gl.clearColor(1, 1, 1, 1); gl.clear(gl.COLOR_BUFFER_BIT);
        gl.depthMask(false); gl.depthFunc(gl.LEQUAL); gl.enable(gl.POLYGON_OFFSET_FILL); gl.polygonOffset(-1, -2);
        gl.useProgram(veiled.p); gl.uniform2f(veiled.u.uNib, ...nib); gl.uniform3f(veiled.u.uEye, e.x, e.y, e.z); gl.uniformMatrix4fv(veiled.u.uViewProj, false, viewProj); gl.uniform1f(veiled.u.uTime, env.time); gl.uniform1f(veiled.u.uWind, env.wind); gl.uniform1i(veiled.u.uSheet, 0); draw(false, 1);
        gl.disable(gl.POLYGON_OFFSET_FILL); gl.depthFunc(gl.LESS); gl.depthMask(true); flat();
        ink(targets.fp);
        gl.useProgram(lift.p); unit(0, targets.under); unit(1, targets.veil); gl.uniform1i(lift.u.uFrom, 0); gl.uniform1i(lift.u.uVeil, 1);
        { const pen = Math.max(2, Math.round(line * 1.6)); gl.uniform2f(lift.u.uStep, pen / width, pen / height); }
        gl.enable(gl.BLEND); gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA); gl.drawArrays(gl.TRIANGLES, 0, 3); gl.disable(gl.BLEND);
      }
      for (let i = 1; i < 4; i++) unit(i, null);
      gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.useProgram(tidy.p); unit(0, targets.page); gl.uniform1i(tidy.u.uFrom, 0); gl.uniform2f(tidy.u.uTexel, 1 / width, 1 / height);
      gl.drawArrays(gl.TRIANGLES, 0, 3); unit(0, null); sky.done();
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
