// Films the dream: node tools/dream.mjs <clip> <wide|tall> <out.mp4 folder> [width]. The crate below is a heavy picture to work out, so
// it is worked out here, once, and the game only plays the films in art/dream/. Needs Playwright and an ffmpeg (FFMPEG).
import { createRequire } from "node:module";
import { spawn } from "node:child_process";
const { chromium } = createRequire(import.meta.url)("playwright");

const FRAGMENT = `#version 300 es
precision highp float;
uniform vec2 uSize; uniform float uTime, uRain, uSun, uGold, uOpen, uWarm;
out vec4 color;
const vec3 LO = vec3(-1.25, -0.80, 0.0), HI = vec3(1.25, 0.80, 1.35);
const vec3 EYE = vec3(-0.18, -0.34, 0.16);
float ramp(float a, float b, float x) { float t = clamp((x - a) / (b - a), 0.0, 1.0); return t * t * (3.0 - 2.0 * t); }
float hash(vec2 p) { vec3 q = fract(vec3(p.xyx) * 0.1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
float noise(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), f.x), f.y); }
float fbm(vec2 p) { float s = 0.0, a = 0.5; for (int i = 0; i < 5; i++) { s += a * noise(p); p = p * 2.03 + 17.1; a *= 0.5; } return s; }
const float PLANK = 0.267;
float edge() { return mix(-1.6, 1.5, uOpen); }

// How much daylight comes through the lid at q, blurred by soft.
float gaps(vec2 q, float soft) {
  float row = q.y / PLANK + 0.5, id = floor(row), d = min(fract(row), 1.0 - fract(row)) * PLANK;
  float side = fract(row) < 0.5 ? id : id + 1.0, wide = 0.003 + 0.0125 * hash(vec2(side, 3.0)) * (0.55 + 0.9 * noise(vec2(q.x * 2.2, side * 7.0)));
  float g = ramp(wide + soft, wide - soft * 0.4, d) * min(1.0, wide / (soft + 0.002) + 0.25);
  // One board is broken.
  vec2 h = q - vec2(0.36, 0.0); float grainy = noise(vec2(q.y * 55.0, 3.0 + step(0.0, h.x) * 9.0)) * 0.6 + noise(vec2(q.y * 160.0, 1.0)) * 0.3;
  float ends = abs(h.x) - 0.36 + grainy * 0.24 * (0.4 + abs(h.y) * 5.0), broke = max(ends, abs(h.y) - PLANK * 0.485);
  g = max(g, ramp(0.006 + soft, -soft * 0.6, broke));
  return mix(g, 1.0, ramp(edge() + 0.03 + soft, edge() - 0.03 - soft, q.x + 0.04 * sin(q.y * 9.0)));
}
vec3 wood(vec2 q, float id) {
  float o = hash(vec2(id, 9.0)) * 40.0, warp = fbm(vec2(q.x * 1.3 + o, q.y * 5.0));
  float grain = fbm(vec2(q.x * 2.6 + o, q.y * 46.0 + warp * 7.0)), ring = 0.5 + 0.5 * sin((q.y * 34.0 + warp * 13.0) + o);
  vec3 c = mix(vec3(0.17, 0.115, 0.078), vec3(0.46, 0.33, 0.225), grain * 0.75 + ring * 0.22);
  c *= 0.72 + 0.5 * hash(vec2(id, 4.0));
  return c * (0.62 + 0.55 * ramp(0.25, 0.7, fbm(q * 3.1 + o)));
}
vec3 sunDir() { return normalize(vec3(uSun * 0.95, 0.16, 1.0)); }
vec3 sunColor() { return mix(mix(vec3(0.50, 0.60, 0.72) * 0.75, vec3(1.0, 0.72, 0.36) * 1.7, uGold), vec3(1.0, 0.70, 0.40) * 1.8, uWarm); }
float daylight(vec3 p, float soft) { vec3 l = sunDir(); vec2 q = p.xy + l.xy * (HI.z - p.z) / l.z; return gaps(q, soft + (HI.z - p.z) * 0.012); }

// Outside: cloud, or a sun that is not a sun. It is a coin, very close, turning.
vec3 outside(vec3 d) {
  vec2 s = d.xy / max(d.z, 0.05);
  vec3 cloudy = mix(vec3(0.20, 0.25, 0.32), vec3(0.56, 0.63, 0.72), fbm(s * 2.2 + uTime * 0.03));
  vec3 dawn = mix(vec3(0.34, 0.15, 0.10), vec3(0.62, 0.34, 0.17), fbm(s * 1.6 - uTime * 0.02));
  vec3 c = mix(cloudy, dawn, max(uGold, uWarm) * 0.85);
  vec3 l = sunDir(); vec2 m = s - vec2(0.45 + uSun * 0.24, 0.285);
  float turn = 0.80 + 0.20 * cos(uTime * 0.35); m.x /= turn;
  float r = length(m), R = 0.150;
  float face = ramp(R, R - 0.006, r), rim = ramp(0.022, 0.0, abs(r - R * 0.88));
  // The mark on it, worn nearly smooth.
  vec2 b = mat2(0.97, 0.24, -0.24, 0.97) * m / R;
  float up = abs(b.y - 0.22), dn = abs(b.y + 0.24);
  float bowl = min(abs(length(max(vec2(b.x - 0.05, up - 0.02), 0.0)) - 0.20), abs(length(max(vec2(b.x - 0.10, dn - 0.03), 0.0)) - 0.22));
  if (b.x < 0.0) bowl = min(min(abs(b.y - 0.44), abs(b.y + 0.49)), abs(b.y)) + max(-b.x - 0.24, 0.0);
  float mark = min(bowl, length(vec2(b.x + 0.13, max(abs(b.y + 0.02) - 0.46, 0.0))));
  mark = min(mark, length(vec2(min(abs(b.x + 0.04), abs(b.x - 0.10)), max(abs(abs(b.y + 0.02) - 0.55) - 0.07, 0.0))));
  float relief = ramp(0.075, 0.03, mark);
  float brushed = 0.82 + 0.18 * fbm(vec2(atan(m.y, m.x) * 9.0, r * 60.0));
  vec3 gold = mix(vec3(0.70, 0.38, 0.10), vec3(1.0, 0.80, 0.40), ramp(-0.2, 0.25, m.y + m.x * 0.5)) * brushed * (1.0 + rim * 0.35) * (1.0 - relief * 0.42);
  c += vec3(1.0, 0.62, 0.25) * exp(-max(r - R, 0.0) * 9.0) * 0.40 * uGold;
  return mix(c, gold * 1.25, face * uGold * (1.0 - uWarm));
}

// Someone leaning over, far too close to be in focus, with lamps behind them.
vec3 visitor(vec3 c, vec3 d) {
  vec2 s = d.xy / max(d.z, 0.05); s.x += 0.03 * sin(uTime * 0.7);
  vec3 lamps = vec3(0.0);
  for (int i = 0; i < 14; i++) {
    vec2 at = vec2(hash(vec2(i, 1.0)) * 3.4 - 1.7, hash(vec2(i, 2.0)) * 2.4 - 1.0); float R = 0.07 + 0.09 * hash(vec2(i, 5.0)), r = length(s - at);
    vec3 tint = mix(vec3(1.0, 0.55, 0.2), vec3(1.0, 0.85, 0.55), hash(vec2(i, 6.0)));
    lamps += tint * ramp(R, R - 0.03, r) * (0.35 + 0.35 * ramp(R * 0.6, R, r)) * (0.8 + 0.2 * sin(uTime * 0.9 + float(i)));
  }
  c = c * 0.62 + lamps * 1.1;
  vec2 h = s - vec2(0.46, 0.52); float head = length(h * vec2(1.0, 0.86)) - 0.27;
  vec2 w = h - vec2(-0.02, 0.17); head = min(head, length(w * vec2(0.86, 1.05)) - 0.29); // a head-wrap
  vec2 b = h - vec2(0.22, -0.62); float body = length(b * vec2(0.62, 1.0)) - 0.42;
  float sway = 0.05 * sin(uTime * 1.1), t = clamp(dot(s - vec2(0.30, -0.02), vec2(-0.62, -0.25)) / 0.447, 0.0, 1.0);
  float arm = length(s - vec2(0.30, -0.02) - vec2(-0.62, -0.25 + sway) * t) - mix(0.115, 0.055, t);
  float who = min(min(head, body), arm);
  vec3 dark = vec3(0.035, 0.016, 0.014) + vec3(1.0, 0.45, 0.16) * 0.55 * ramp(-0.07, 0.03, who);
  return mix(c, dark, ramp(0.055, -0.045, who) * 0.96);
}

// Water running on the glass of an eye: how far it bends the view, and how bright it is.
vec3 water(vec2 uv, float t) {
  vec3 sum = vec3(0.0);
  for (int k = 0; k < 2; k++) {
    float n = k == 0 ? 5.0 : 9.0; vec2 g = uv * vec2(n, n * 0.42); float col = floor(g.x); g.y += t * (0.10 + 0.10 * hash(vec2(col, k))) + hash(vec2(col, 7.0)) * 9.0;
    vec2 id = floor(g), f = fract(g) - vec2(0.5, 0.0); float life = hash(id + float(k) * 31.0);
    if (life < 0.55) continue;
    vec2 at = vec2((life - 0.78) * 0.9 + 0.10 * sin(uv.y * 21.0 + life * 40.0), 0.30 + 0.36 * hash(id + 3.0));
    vec2 q = (f - at) / vec2(n, n * 0.42) * n; float r = length(q * vec2(1.0, 0.85)), R = 0.17 * life;
    float body = ramp(R, R * 0.55, r), tail = ramp(0.06, 0.0, abs(q.x)) * ramp(0.0, 0.1, q.y) * ramp(1.5, 0.2, q.y) * 0.25;
    sum.xy += q * (body * 1.5 + tail); sum.z += ramp(R, R * 0.8, r) * ramp(R * 0.35, R * 0.8, length(q - vec2(-0.03, 0.04)));
  }
  return sum;
}

void main() {
  vec2 uv = (gl_FragCoord.xy * 2.0 - uSize) / min(uSize.y, uSize.x * 1.25);
  vec3 wet = water(uv, uTime) * uRain;
  vec2 v = uv - wet.xy * 1.6; float roll = 0.05 * sin(uTime * 0.13); v = mat2(cos(roll), sin(roll), -sin(roll), cos(roll)) * v;
  vec3 aim = normalize(vec3(0.30 + 0.03 * sin(uTime * 0.21), 0.36 + 0.02 * sin(uTime * 0.17), 1.0)), right = normalize(cross(vec3(0, 1, 0), aim)), up = cross(aim, right);
  // A wide lens, bent a little more at the edges than any real one.
  vec3 d = normalize(aim + (right * v.x + up * v.y) * (0.78 + 0.10 * dot(v, v)));
  vec3 t3 = max((LO - EYE) / d, (HI - EYE) / d); float t = min(t3.x, min(t3.y, t3.z)); vec3 p = EYE + d * t, sun = sunColor(), l = sunDir(), c;
  float inside = 0.030 + 0.05 * uGold + 0.30 * uOpen * uWarm;
  if (t == t3.z) {
    float open = gaps(p.xy, 0.0035), id = floor(p.y / PLANK + 0.5);
    vec3 w = wood(p.xy, id), sky = outside(d); if (uWarm > 0.0) sky = mix(sky, visitor(sky, d), uWarm);
    float f = fract(p.y / PLANK + 0.5), bevel = ramp(0.0, 0.10, min(f, 1.0 - f));
    float glow = gaps(p.xy, 0.05); // light creeping round the edges of the boards
    c = w * (inside * mix(vec3(0.55, 0.72, 1.0), vec3(1.0, 0.72, 0.5), max(uGold, uWarm)) + sun * glow * 0.20 * (1.0 - 0.6 * bevel)) * (0.5 + 0.5 * bevel);
    float damp = uRain * ramp(0.45, 0.75, fbm(p.xy * vec2(1.6, 7.0))); c *= 1.0 - 0.45 * damp;
    c = mix(c, sky, open);
  } else {
    bool side = t == t3.x; vec2 q = side ? vec2(p.y, p.z) : vec2(p.x, p.z); vec3 n = side ? vec3(-sign(d.x), 0, 0) : vec3(0, -sign(d.y), 0);
    float id = floor(q.y / 0.225) + (side ? 20.0 : 40.0), f = fract(q.y / 0.225), seam = ramp(0.0, 0.05, min(f, 1.0 - f));
    float lit = daylight(p + n * 0.002, 0.010) * max(dot(n, l), 0.0);
    c = wood(q, id) * (inside * mix(vec3(0.5, 0.68, 1.0), vec3(1.0, 0.72, 0.5), max(uGold, uWarm)) * (0.35 + 0.65 * p.z / HI.z) + sun * lit * 1.6) * (0.25 + 0.75 * seam);
    vec2 nail = vec2(abs(abs(q.x) - (side ? 0.66 : 1.08)), (f - 0.5) * 0.225); c *= 1.0 - 0.75 * ramp(0.016, 0.009, length(nail));
  }
  // Dust, and the light in it.
  float shafts = 0.0, jitter = hash(gl_FragCoord.xy + fract(uTime) * 61.0), far = t;
  for (int i = 0; i < 36; i++) { vec3 q = EYE + d * far * (float(i) + jitter) / 36.0; shafts += daylight(q, 0.012) * (0.55 + 0.75 * noise(q.xz * 5.0 + vec2(uTime * 0.07, q.y * 4.0 - uTime * 0.05))); }
  c += sun * shafts / 36.0 * far * mix(0.20, 0.42, uGold) * (1.0 - 0.86 * uWarm);
  for (int i = 0; i < 3; i++) {
    float z = 0.28 + 0.26 * float(i); vec3 q = EYE + d * z; vec2 g = q.xy * (17.0 - 4.0 * float(i)) + vec2(uTime * 0.05, -uTime * 0.035) * (1.0 + float(i)); vec2 cell = floor(g); float h = hash(cell + float(i) * 13.0);
    if (h > 0.80) c += sun * ramp(0.10, 0.0, length(fract(g) - 0.5 - 0.3 * vec2(sin(uTime * 0.4 + h * 50.0), cos(uTime * 0.3 + h * 70.0)))) * daylight(q, 0.05) * 0.9 * (1.0 - uRain) * (1.0 - 0.75 * uWarm);
  }
  // Drops let go of the gaps and fall past.
  for (int i = 0; i < 9; i++) {
    float k = float(i), n = uTime * (0.55 + 0.25 * hash(vec2(k, 2.0))) + hash(vec2(k, 1.0)) * 7.0, id = floor(n), f = fract(n);
    vec3 a = vec3(hash(vec2(k, id)) * 1.7 - 0.6, (floor(hash(vec2(id, k)) * 5.0) - 2.5) * PLANK, HI.z - 1.5 * f * f), e = a - EYE; float z = dot(e, aim); if (z < 0.08) continue;
    vec2 s = vec2(dot(e, right), dot(e, up)) / z / 0.80 - v, dir = normalize(s + v + 1e-3); float along = dot(s, dir), across = dot(s, vec2(-dir.y, dir.x)), len = 0.02 + 0.16 * f;
    c += vec3(0.62, 0.74, 0.88) * ramp(0.007 / z, 0.0, abs(across)) * ramp(len, 0.0, abs(along)) * uRain * 0.55;
  }
  c += wet.z * vec3(0.10, 0.13, 0.17);
  // The eye itself: exposure, a dim edge, grain.
  c *= 1.0 - 0.32 * dot(uv * 0.62, uv * 0.62); c = max(c, 0.0) * mix(1.75, 1.05, uWarm);
  c = c * (2.51 * c + 0.03) / (c * (2.43 * c + 0.59) + 0.14); c = pow(c, vec3(0.86));
  c += (hash(gl_FragCoord.xy + fract(uTime * 7.0) * 91.0) - 0.5) * 0.018;
  color = vec4(c, 1.0);
}`;

const FPS = 24, MEET = 1, DAY = 5.5, smooth = x => { const t = Math.min(1, Math.max(0, x)); return t * t * (3 - 2 * t); };
// Each clip: how long, whether it goes round (then its last second melts into its first), and what the light is doing at t.
const sway = (t, n) => 0.36 + 0.3 * Math.sin(t / n * Math.PI * 2);
const CLIPS = {
  rain: { length: 9, loop: true, at: t => ({ rain: 1, gold: 0, open: 0, warm: 0, sun: sway(t, 9) }) },
  days: { length: DAY * 2, loop: true, at: t => ({ rain: 0, gold: 1, open: 0, warm: 0, sun: ((t / DAY + 0.1) % 1) * 2.4 - 1.2 }) },
  lid: { length: 5, at: t => { const w = smooth((t - 1.2) / 3.2); return { rain: 0, gold: 0.8 - 0.2 * w, open: smooth(t / 4), warm: w, sun: 0.36 - 0.11 * w }; } },
  her: { length: 9, loop: true, at: () => ({ rain: 0, gold: 0.6, open: 1, warm: 1, sun: 0.25 }) }
};
const [name, shape, folder, across = 1280] = process.argv.slice(2), clip = CLIPS[name], long = Number(across), short = long * 9 / 16;
const [w, h] = shape === "tall" ? [short, long] : [long, short], frames = Math.round((clip.length + (clip.loop ? MEET : 0)) * FPS);
const browser = await chromium.launch({ args: ["--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist"] });
const page = await browser.newPage();
await page.evaluate(({ FRAGMENT, w, h }) => {
  const canvas = document.createElement("canvas"), gl = canvas.getContext("webgl2", { alpha: false, preserveDrawingBuffer: true }), program = gl.createProgram();
  canvas.width = w; canvas.height = h; gl.viewport(0, 0, w, h);
  for (const [type, text] of [[gl.VERTEX_SHADER, "#version 300 es\nin vec2 p; void main() { gl_Position = vec4(p, 0.0, 1.0); }"], [gl.FRAGMENT_SHADER, FRAGMENT]]) { const s = gl.createShader(type); gl.shaderSource(s, text); gl.compileShader(s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s)); gl.attachShader(program, s); }
  gl.bindAttribLocation(program, 0, "p"); gl.linkProgram(program); gl.useProgram(program);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
  const at = n => gl.getUniformLocation(program, n);
  gl.uniform2f(at("uSize"), w, h);
  window.shoot = (time, l) => {
    gl.uniform1f(at("uTime"), time);
    for (const k in l) gl.uniform1f(at("u" + k[0].toUpperCase() + k.slice(1)), l[k]);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    return canvas.toDataURL("image/jpeg", 0.96).slice(23);
  };
}, { FRAGMENT, w, h });
const melt = clip.loop ? ["-filter_complex", `[0]split[a][b];[a]trim=start=${clip.length},setpts=PTS-STARTPTS[tail];[b]trim=end=${clip.length},setpts=PTS-STARTPTS[body];[tail]format=yuva444p,fade=t=out:st=0:d=${MEET}:alpha=1[over];[body][over]overlay=eof_action=pass,format=yuv420p`] : ["-pix_fmt", "yuv420p"];
const film = spawn(process.env.FFMPEG || "ffmpeg", ["-y", "-loglevel", "error", "-f", "image2pipe", "-c:v", "mjpeg", "-framerate", String(FPS), "-i", "-", ...melt, "-c:v", "libx264", "-crf", "12", "-preset", "veryfast", `${folder}/${name}-${shape}.master.mp4`], { stdio: ["pipe", "inherit", "inherit"] });
for (let i = 0; i < frames; i++) {
  const jpeg = Buffer.from(await page.evaluate(([t, l]) => shoot(t, l), [40 + i / FPS, clip.at(i / FPS)]), "base64");
  if (!film.stdin.write(jpeg)) await new Promise(r => film.stdin.once("drain", r));
}
film.stdin.end();
await new Promise((done, fail) => film.on("close", code => code ? fail(new Error(`ffmpeg ${code}`)) : done()));
await browser.close();
