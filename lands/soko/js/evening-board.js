// What is written on Mzee Kito's blackboard at the end of the last evening: every name, and what the Professor took. The
// letters are chalk strokes, not a picture, so they stay sharp from close by, and he can be seen writing them.
// Places on the board: x to the right as you read it, y above the ground, in metres.
(() => {
  "use strict";
  const SK = window.SK, { node, add, hex, random } = SK.math, F = SK.kit.FLOATS;
  // One line for each pull of the chalk, on squares four wide and six high.
  const C = "4 5,3 6,1.2 6,0 4.8,0 1.2,1.2 0,3 0,4 1", P = "0 0,0 6,2.8 6,3.9 5.2,3.9 3.7,2.8 2.9,0 2.9";
  const SIGNS = {
    A: "0 0,2 6,4 0;.8 2,3.2 2", B: "0 0,0 6,2.6 6,3.5 5.2,3.5 4,2.6 3.2,0 3.2;2.6 3.2,4 2.4,4 .9,2.8 0,0 0", C, "Ç": C + ";2 0,2.3 -.7,1.5 -1.3", D: "0 0,0 6,2.2 6,4 4.4,4 1.6,2.2 0,0 0",
    E: "4 6,0 6,0 0,4 0;0 3.1,3.2 3.1", F: "4 6,0 6,0 0;0 3.1,3.2 3.1", G: "4 5,3 6,1.2 6,0 4.8,0 1.2,1.2 0,3 0,4 1,4 2.8,2.4 2.8", H: "0 0,0 6;4 0,4 6;0 3.1,4 3.1", I: "0 0,0 6", J: "3 6,3 1.2,2 0,.9 0,0 1.1",
    K: "0 0,0 6;3.8 6,0 2.6;1.2 3.5,4 0", L: "0 6,0 0,3.6 0", M: "0 0,.4 6,2.3 2,4.2 6,4.6 0", N: "0 0,0 6,4 0,4 6", O: "1.3 0,0 1.4,0 4.6,1.3 6,2.7 6,4 4.6,4 1.4,2.7 0,1.3 0", P, R: P + ";2 2.9,4 0",
    S: "3.8 5.2,2.8 6,1.2 6,.1 5,.4 3.7,3.5 2.6,4 1.2,2.9 0,1.1 0,0 .9", T: "0 6,4 6;2 6,2 0", U: "0 6,0 1.3,1.2 0,2.8 0,4 1.3,4 6", V: "0 6,2 0,4 6", W: "0 6,1.2 0,2.4 4,3.6 0,4.8 6", X: "0 0,4 6;0 6,4 0", Y: "0 6,2 3,4 6;2 3,2 0", Z: "0 6,4 6,0 0,4 0",
    0: "1.2 0,0 1.4,0 4.6,1.2 6,2.4 6,3.6 4.6,3.6 1.4,2.4 0,1.2 0", 1: ".6 4.8,2 6,2 0", 2: "0 4.8,1 6,3 6,3.9 4.8,3.6 3.5,0 0,4 0", 3: "0 5.4,1.2 6,2.9 6,3.7 4.9,2.9 3.3,1.5 3.2;2.9 3.3,4 2,3.6 .7,2.6 0,1.1 0,0 .8", 4: "3 0,3 6,0 2,4 2", 5: "3.7 6,.4 6,.2 3.4,2.5 3.7,3.9 2.7,3.9 1.1,2.6 0,0 .3",
    6: "3.6 5.6,2.4 6,1 5.2,0 3,.1 1.2,1.2 0,2.7 0,3.9 1.2,3.7 2.6,2.5 3.4,1 3.1,.1 2", 7: "0 6,4 6,1.4 0", 8: "2 3.2,.5 4.2,.5 5.2,1.4 6,2.6 6,3.5 5.2,3.5 4.2,2 3.2,.1 2,.1 1,1.2 0,2.8 0,3.9 1,3.9 2,2 3.2", 9: "3.8 4,2.7 2.7,1.2 2.8,.2 4,.4 5.3,1.5 6,2.9 5.9,3.8 4.8,3.8 3,3 .9,1.6 0",
    ",": ".6 .5,.2 -.9", ".": "0 0,.4 .3", "'": ".5 6.2,.2 4.7", "?": "0 4.9,1 6,2.9 6,3.9 4.9,3.4 3.5,2 2.6,2 1.5;2 .4,2.1 0"
  };
  const parsed = {}; for (const k in SIGNS) { const lines = SIGNS[k].split(";").map(l => l.split(",").map(p => p.split(" ").map(Number))); parsed[k] = { lines, w: Math.max(...lines.flat().map(p => p[0])) }; }

  // Everything lies flat on the board and shares its number, so that no ink line is drawn round a stroke.
  const LOOK = 77, BLACK = "#2f3a3c", CHALK = "#efeee4";
  const flat = () => {
    const data = [], index = [], quad = (pts, z, color) => { const n = data.length / F, c = hex(color); for (const [x, y] of pts) data.push(x, y, z, 0, 0, 1, c[0], c[1], c[2], 0.2, LOOK, 0, -1, -1); index.push(n, n + 1, n + 2, n, n + 2, n + 3); };
    const api = {
      quad,
      stroke(ax, ay, bx, by, wide = 0.0078, color = CHALK) { const l = Math.hypot(bx - ax, by - ay) || 1e-4, ux = (bx - ax) / l * wide / 2, uy = (by - ay) / l * wide / 2; quad([[ax - ux + uy, ay - uy - ux], [bx + ux + uy, by + uy - ux], [bx + ux - uy, by + uy + ux], [ax - ux - uy, ay - uy + ux]], 0, color); },
      // By hand: no two letters quite the same height, and none of them quite straight.
      write(text, x, y, cap, { right = false, seed = 1, wide } = {}) {
        const k = cap / 6, r = random(seed * 131 + 7), step = ch => ch === " " ? 2.8 : parsed[ch].w + 1.7; let w = -1.7; for (const ch of text) w += step(ch);
        let at = right ? x - w * k : x; const from = at;
        for (const ch of text) {
          if (ch !== " ") { const up = (r() - 0.5) * cap * 0.10, big = 0.95 + r() * 0.12, tip = (r() - 0.5) * 0.12 + 0.05; for (const l of parsed[ch].lines) for (let i = 1; i < l.length; i++) { const p = ([a, b]) => [at + (a + b * tip) * k, y + up + b * k * big], [ax, ay] = p(l[i - 1]), [bx, by] = p(l[i]); api.stroke(ax, ay, bx, by, wide); } }
          at += step(ch) * k;
        }
        return [from, from + w * k];
      },
      done: () => SK.marketProps.bounds(new Float32Array(data), Uint32Array.from(index))
    };
    return api;
  };

  // ---- What stands on it ----
  const LEFT = [["SUNDAY", "90,000"], ["ADJOA", "64,000"], ["GRAÇA", "1 LINNEN SUIT"], ["VUSI", "3 WEEKS' HIRE"], ["BABA TUNDE", "18,500"], ["BREAD MAN", "7,200"], ["MAMA ACHIENG", "11,000"]];
  const RIGHT = [["EMEKA", "15,000"], ["YUSUF", "9,500"], ["NEEMA", "12,000"], ["CHIPO", "6,300"], ["KWAME", "20,000"]]; // these five he writes while we look on
  const X = [-0.795, 0.045, 0.150, 0.800], TOP = 1.452, STEP = 0.081, CAP = 0.044, row = i => TOP - STEP * i;
  const ROW = 1.9, REST = 0.45; // seconds he takes for a line, and between two
  const build = stand => {
    const all = node({ visible: false }), left = flat(), right = flat(), paid = flat(), kito = flat();
    const put = (m, z) => { const n = node({ geometry: m.done(), position: { x: 0, y: 0, z }, castShadow: false }); add(all, n); return n; };
    const black = flat(); black.quad([[-0.848, 0.632], [0.848, 0.632], [0.848, 1.628], [-0.848, 1.628]], 0, BLACK); put(black, 0.0205);
    left.write("THE PROFESSOR OWES", -0.795, 1.545, 0.050, { seed: 3 }); left.stroke(-0.800, 1.526, 0.070, 1.531, 0.006);
    LEFT.forEach(([who, what], i) => {
      left.write(who, X[0], row(i), CAP, { seed: 11 + i }); const [a] = left.write(what, X[1], row(i), CAP, { right: true, seed: 31 + i });
      if (/LINNEN/.test(what)) { const k = CAP / 6, x = a + (parsed[1].w + 1.7 + 2.8 + parsed.L.w + 1.7 + parsed.I.w + 1.7 + parsed.N.w + 1.7) * k; left.stroke(x - 0.007, row(i) + 0.020, x + 0.037, row(i) + 0.026, 0.008); } // Graça has corrected his spelling
    });
    left.stroke(0.097, 1.500, 0.101, 0.945, 0.006);
    RIGHT.forEach(([who, what], i) => { right.write(who, X[2], row(i), CAP, { seed: 51 + i }); right.write(what, X[3], row(i), CAP, { right: true, seed: 71 + i }); });
    paid.write("PAID", X[2], row(5) - 0.004, 0.048, { seed: 91 }); paid.stroke(X[2] - 0.004, row(5) - 0.019, X[2] + 0.150, row(5) - 0.017, 0.006); paid.write("400 SATS, MANGOES", X[2], row(6) - 0.012, 0.034, { seed: 92, wide: 0.0068 });
    // Only for the robot who lied: what he said, crossed out, and what the Professor said, which nobody has crossed out.
    const [a, b] = kito.write("I WAS NEVER THE PROFESSOR'S ROBOT.", -0.795, 0.848, 0.034, { seed: 101, wide: 0.0066 }); kito.stroke(a - 0.010, 0.862, b + 0.008, 0.868, 0.0075);
    kito.write("CORRECTED BY", b + 0.050, 0.876, 0.026, { seed: 102, wide: 0.0058 }); kito.write("THE ROBOT HIMSELF.", b + 0.050, 0.834, 0.026, { seed: 103, wide: 0.0058 });
    const [, c] = kito.write("I NEVER SAW POWBOT BEFORE TONIGHT.", -0.795, 0.766, 0.034, { seed: 104, wide: 0.0066 }); kito.write("YES, HE WAS MY ROBOT.", -0.795, 0.694, 0.034, { seed: 105, wide: 0.0066 }); kito.write("?", c + 0.080, 0.692, 0.105, { seed: 106, wide: 0.012 });
    put(left, 0.0225); const parts = { right: put(right, 0.0225), paid: put(paid, 0.0225), kito: put(kito, 0.0225) };
    // What he has not written yet is under a piece of bare board: one for the line he is on, which gives way to the right, and one for all below.
    const bare = flat(); bare.quad([[-1, -1], [0, -1], [0, 0], [-1, 0]], 0, BLACK); const g = bare.done(), hide = [0, 1].map(() => { const n = node({ geometry: g, position: { x: 0.846, y: 0, z: 0.0250 }, castShadow: false }); add(all, n); return n; });
    const upper = i => row(i) + 0.0625, WIDE = 0.846 - 0.120; let t = -1;
    const show = () => {
      const i = Math.min(RIGHT.length - 1, Math.floor(t / (ROW + REST))), k = Math.min(1, (t - i * (ROW + REST)) / ROW), on = t >= 0 && t < RIGHT.length * (ROW + REST);
      hide[0].visible = on && k < 1; hide[1].visible = on && i < RIGHT.length - 1; if (!on) return;
      hide[0].position.y = upper(i); hide[0].scale.y = STEP; hide[0].scale.x = Math.max(1e-3, WIDE * (1 - k)); hide[1].position.y = upper(i + 1); hide[1].scale.y = upper(i + 1) - upper(RIGHT.length); hide[1].scale.x = WIDE;
    };
    add(stand, all);
    return {
      // "" his own strokes, five by five; "write" the last five names one after another; "full"
      set(what, lied = false) { all.visible = !!what; t = what === "write" ? 0 : -1; parts.paid.visible = what === "full"; parts.kito.visible = lied; show(); },
      lie() { parts.kito.visible = true; },
      update(dt) { if (t < 0) return; t += dt; if (t > RIGHT.length * (ROW + REST)) t = -1; show(); },
      // Where the chalk is, and how far it is off the board; null when there is nothing left to write.
      pen() {
        if (t < 0) return null; const i = Math.floor(t / (ROW + REST)), k = (t - i * (ROW + REST)) / ROW, n = Math.min(RIGHT.length - 1, i + 1);
        if (k <= 1) return [X[2] + (X[3] - X[2]) * k, row(i) + CAP * (0.5 + 0.42 * Math.sin(t * 17)), 0.004 + 0.010 * Math.max(0, Math.sin(t * 6.3))];
        const u = (k - 1) * ROW / REST, s = u * u * (3 - 2 * u); return [X[3] + (X[2] - X[3]) * s, row(i) + (row(n) - row(i)) * s + CAP * 0.5, 0.010 + Math.sin(u * Math.PI) * 0.05];
      }
    };
  };

  // ---- The morning after: a sheet of clear plastic over it, with a cord round it and a stone on each corner ----
  const sheet = stand => {
    const C = SK.clay.clay(), W = 0.985, HIGH = 1.735, r = random(29), a = [...Array(6)].map(() => r() * 6.3);
    // v: from the hem in front, over the top rail, to the hem behind
    const at = (u, v, out) => {
      const s = v < 0.46 ? v / 0.46 : v > 0.54 ? (1 - v) / 0.46 : 1, front = v < 0.5 ? 1 : -1, fold = (Math.sin(u * 9 + a[0]) * 0.55 + Math.sin(u * 17 + a[1]) * 0.30 + Math.sin(u * 31 + a[2]) * 0.15) * (1 - s * 0.85), waist = Math.exp(-(((s - 0.18) / 0.10) ** 2));
      out[0] = u * W * (1 + 0.035 * (1 - s) - 0.012 * waist) + Math.sin(s * 5 + a[3]) * 0.006; out[1] = 0.31 + (HIGH - 0.31) * s + (1 - s) * 0.020 * Math.sin(u * 6 + a[4]) + (s >= 1 ? 0 : 0.004 * Math.sin(u * 23) * s);
      out[2] = v > 0.46 && v < 0.54 ? (0.5 - v) / 0.04 * 0.048 : front * (0.048 + 0.055 * (1 - s) * (1 - 0.8 * waist) + fold * 0.034 * (1 - waist * 0.7)); return out;
    };
    const { steps } = SK.clay; C.surf({ at, us: steps(-1, 1, 44), vs: [...steps(0, 0.46, 12), 0.48, 0.5, 0.52, ...steps(0.54, 1, 6)], color: "#d5e8ec", id: 80 });
    const film = node({ geometry: C.done(), fade: 0.40, castShadow: false }), D = SK.clay.clay(), y = 0.31 + (HIGH - 0.31) * 0.18, round = []; for (let i = 0; i <= 24; i++) { const q = i / 24 * Math.PI * 2, c = Math.cos(q), e = Math.sin(q); round.push([Math.sign(c) * Math.pow(Math.abs(c), 0.35) * 0.985, y + Math.sin(q * 2) * 0.012, Math.sign(e) * Math.pow(Math.abs(e), 0.35) * 0.078]); }
    D.tube({ path: round, r: 0.0085, sides: 5, color: "#e2703a", id: 81 }); D.tube({ path: [[0.44, y + 0.004, 0.080], [0.455, y - 0.055, 0.092], [0.448, y - 0.125, 0.090]], r: 0.0075, sides: 5, color: "#e2703a", id: 82 }); D.tube({ path: [[0.44, y + 0.004, 0.080], [0.418, y - 0.050, 0.092], [0.410, y - 0.100, 0.090]], r: 0.0075, sides: 5, color: "#e2703a", id: 83 });
    const all = node({ visible: false }); add(all, film, node({ geometry: D.done() })); add(stand, all); return all;
  };
  SK.eveningBoard = { build, sheet };
})();
