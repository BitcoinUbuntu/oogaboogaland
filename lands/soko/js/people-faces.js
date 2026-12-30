// Faces, painted with a brush: brows, lids, nose, mouth, the lines a life leaves. Units are millimetres from the middle of
// the face and up from the chin. Eyes are cut out of the painting; real eyeballs sit behind it, so a gaze can move.
(() => {
  "use strict";
  const SK = window.SK, { brush, blob, mix, shade, INK } = SK.clay;
  const EX = 41, EY = 148;
  const soft = c => mix(c, "#1c0a16", 0.42);

  // up and lo: how far the lids stand open. bi, bo: brow raised at its inner and outer end. raise: extra for one brow.
  const LOOKS = {
    neutral: { up: 7.4, lo: 4.4, bi: 0, bo: 0 },
    happy: { up: 6.6, lo: 2.4, bi: 1.8, bo: 1.2, cheek: 1 },
    wary: { up: 4.6, lo: 3.6, bi: -2.4, bo: 0, raise: 5.5, pinch: 0.5 },
    angry: { up: 5.2, lo: 3.4, bi: -6.2, bo: 2.8, slant: 2.6, pinch: 1 },
    sad: { up: 5.6, lo: 4.0, bi: 5.4, bo: -2.6, slant: -2.2 },
    thinking: { up: 6.2, lo: 3.8, bi: -1.2, bo: 0.5, raise: 6.5, pinch: 0.4 },
    laugh: { closed: 1, bi: 3, bo: 2, cheek: 1 },
    blink: { closed: -1, bi: -0.6, bo: 0 }
  };
  const lids = (f, l) => {
    const e = f.eye || {}, w = (e.w || 15.5) * 1.24, t = (e.tilt ?? 1) * 1.3, k = (e.open || 1) * 1.36, s = l.slant || 0;
    const xi = EX - w, xo = EX + w + 0.5, yi = EY - 1.2 - t * 0.6, yo = EY + t - (s < 0 ? 1.6 : 0);
    return { xi, xo, yi, yo, top: [[EX - w * 0.42, EY + (l.up || 0) * k * 0.92 - s], [EX + w * 0.28, EY + (l.up || 0) * k + s * 0.35]], low: [[EX + w * 0.35, EY - (l.lo || 0) * k], [EX - w * 0.40, EY - (l.lo || 0) * k * 0.86]] };
  };
  const eyeArt = (c, f, l, eyeball) => {
    const skin = f.skin, dark = soft(skin), age = f.age || 0, lash = f.eye?.lash || 0;
    for (const m of [-1, 1]) {
      c.save(); c.scale(m, 1);
      const q = lids(f, l), lift = l.raise && m > 0 ? l.raise : 0;
      blob(c, [[12, 196], [30, 199], [48, 190], [40, 180], [18, 182]], shade(skin, 0.05));
      // The socket: a flat of shade between brow and lid, deepest by the nose.
      blob(c, [[16, 158], [26, 161 + l.bi * 0.4], [44, 160], [59, 153], [50, 154], [30, 153], [20, 146]], mix(skin, "#1c0a16", 0.18));
      if (f.lid) blob(c, [[q.xi + 2, EY + 2], [EX - 4, EY + 12], [q.xo - 1, EY + 7], [q.xo, EY + 1], [EX, EY + 2]], f.lid);
      if (l.closed) {
        const d = l.closed > 0 ? 1 : -1;
        blob(c, [[q.xi, EY - 1], [EX - 6, EY + 8], [EX + 8, EY + 8], [q.xo, EY], [EX + 6, EY - 6], [EX - 8, EY - 6]], f.lid || mix(skin, "#1c0a16", 0.06));
        if (d > 0) brush(c, [[q.xi - 1, EY - 5, 1.6], [EX - 7, EY + 3.6, 3.8], [EX + 6, EY + 3.8, 4.2], [q.xo + 2, EY - 4.5, 1.6]]);
        else brush(c, [[q.xi, EY - 1.5, 1.4], [EX - 6, EY - 5.6, 3.4], [EX + 7, EY - 5.4, 4.0], [q.xo + 2, EY + 0.5, 1.8]]);
        if (lash) for (const x of [EX + 6, EX + 11, EX + 15]) brush(c, [[x, EY + (d > 0 ? 1.5 : -3.6), 1.4], [x + 3, EY + (d > 0 ? 1 : -7), 0.3]]);
      } else {
        const path = () => {
          c.beginPath(); c.moveTo(q.xi, q.yi);
          c.bezierCurveTo(q.xi + 4, q.top[0][1] - 0.5, q.top[0][0], q.top[0][1] + 1.2, (q.top[0][0] + q.top[1][0]) / 2, (q.top[0][1] + q.top[1][1]) / 2 + 0.9);
          c.bezierCurveTo(q.top[1][0], q.top[1][1] + 0.6, q.xo - 4, q.top[1][1] - 1.4, q.xo, q.yo);
          c.bezierCurveTo(q.xo - 5, q.low[0][1] - 0.4, q.low[1][0] + 2, q.low[1][1] - 1.2, q.xi, q.yi);
          c.closePath();
        };
        path();
        if (eyeball) {
          c.save(); c.clip(); c.scale(m, 1); eyeball(c, EX * m, EY); c.restore();
        } else { c.save(); c.globalCompositeOperation = "destination-out"; c.fill(); c.restore(); }
        // The lower rim, a thin wet line; then the upper lid, the boldest stroke of the eye.
        brush(c, [[q.xi + 1, q.yi - 0.2, 0.4], [q.low[1][0], q.low[1][1] - 0.4, 1.2], [q.low[0][0], q.low[0][1] - 0.3, 1.6], [q.xo, q.yo, 1.0]], mix(skin, INK, 0.72));
        brush(c, [[q.xi - 1.2, q.yi - 1.2, 0.8], [q.top[0][0] - 1, q.top[0][1] + 0.6, 3.2], [q.top[1][0], q.top[1][1] + 0.9, 4.2], [q.xo + 0.5, q.yo + 0.6, 3.0], [q.xo + 3.2 + lash * 2, q.yo + (lash ? 2.2 : -0.8), 0.4]]);
        if (lash) for (const [x, k] of [[0.45, 0.8], [0.75, 1]]) { const x0 = EX + 15 * x; brush(c, [[x0, q.top[1][1] - x * 2.4 + 1, 1.4], [x0 + 3.4, q.top[1][1] + 3.4 * k - x * 2, 0.3]]); }
        // Crease above the lid.
        brush(c, [[q.xi + 3, q.top[0][1] + 1.5, 0.4], [EX - 3, q.top[0][1] + 5.4, 1.5], [EX + 9, q.top[1][1] + 4.0, 1.4], [q.xo + 2, q.yo + 3.8, 0.4]], mix(skin, INK, 0.55));
      }
      // Bags and crow's feet.
      if (age > 0.25 || l.cheek) brush(c, [[EX - 14, EY - 11, 0.4], [EX - 1, EY - 15, 1.1 + age * 0.8], [EX + 13, EY - 11.6, 0.4]], mix(skin, INK, 0.30 + age * 0.22));
      if (age > 0.45) for (const [dy, len] of l.cheek ? [[2.5, 8], [-1.5, 9], [-5, 7]] : [[1.5, 6], [-2.5, 6]]) brush(c, [[q.xo + 4, EY + dy, 0.9], [q.xo + 4 + len, EY + dy * 2.1 - 0.5, 0.3]], mix(skin, INK, 0.42));
      // Brow.
      const b = f.brow || {}, th = (b.thick || 5.2) * 1.42, by = EY + (b.y || 16) + 4.5, arch = b.arch ?? 2.4, bc = b.color || "#1d1220", x0 = b.in || 16, x1 = b.out || 64;
      const hi = l.bi + lift * 0.55, ho = l.bo + lift;
      const line = [[x0, by - 1.5 + hi, th * 0.62], [x0 + 9, by + 0.8 + hi * 0.8 + ho * 0.2, th], [x0 + 26, by + arch + hi * 0.25 + ho * 0.75, th * 0.82], [x1, by - 3.2 + ho, th * 0.16]];
      brush(c, line, bc);
      for (let i = 0; i < (b.bushy ? 9 : 5); i++) { const k = i / (b.bushy ? 9 : 5), x = x0 + 1 + k * 26, y = by + hi * (1 - k) + ho * k + arch * k; brush(c, [[x, y - th * 0.35, 1.3], [x + 2.6 + (b.bushy ? 1.5 : 0), y + th * (b.bushy ? 0.85 : 0.62), 0.3]], bc); }
      if (f.browCut && m > 0) brush(c, [[x0 + 30, by - 2, 1.6], [x0 + 32, by + 6, 1.2]], skin);
      if (l.pinch) brush(c, [[6 + 2 / l.pinch, by - 5, 0.4], [6.5, by + 1, 1.7 * l.pinch], [7.5, by + 7, 0.4]], mix(skin, INK, 0.55));
      c.restore();
    }
    if (l.bi > 3 || age > 0.35) for (let i = 0; i < (age > 0.6 ? 3 : 2); i++) brush(c, [[-30 + i * 4, 181 + i * 8 + l.bi * 0.4, 0.3], [-10, 183.5 + i * 8 + l.bi * 0.8, 0.8 + age * 0.6], [12, 183 + i * 8 + l.bi * 0.8, 0.8 + age * 0.6], [31 - i * 4, 180.5 + i * 8 + l.bi * 0.4, 0.3]], mix(skin, INK, l.bi > 3 ? 0.5 : 0.36));
    if (l.raise) brush(c, [[22, 184, 0.3], [40, 187, 1.1], [54, 183, 0.3]], mix(skin, INK, 0.42));
    if (f.mark) f.mark(c);
  };
  // Flats of shade under the cheekbones and light on top of them: the planes a brush would block in first.
  const planeArt = (c, f) => {
    const skin = f.skin, h = f.hollow ?? 1, d = mix(skin, "#1c0a16", 0.035 + 0.045 * h);
    for (const m of [-1, 1]) {
      blob(c, [[m * 66, 116], [m * 50, 107], [m * 39, 95], [m * 35, 78], [m * 38, 58], [m * 45, 44], [m * 54, 46], [m * 58, 70], [m * 66, 96]], d);
      blob(c, [[m * 28, 122], [m * 42, 126], [m * 56, 122], [m * 46, 115.5], [m * 34, 114.5]], shade(skin, 0.09));
    }
  };
  // The nose runs through two paintings, so both call this.
  const noseArt = (c, f) => {
    planeArt(c, f);
    const skin = f.skin, n = f.nose?.w || 1, d = mix(skin, "#1c0a16", 0.17);
    blob(c, [[6.5, 158], [10, 140], [10 * n, 124], [17 * n, 112], [20.5 * n, 101], [16 * n, 93], [11 * n, 101], [8, 116], [5.5, 135]], d);
    blob(c, [[-14 * n, 91.5], [0, 94.5], [14 * n, 91.5], [10, 86.5], [0, 85], [-10, 86.5]], mix(skin, "#1c0a16", 0.26));
    blob(c, [[-5, 113], [-1, 116], [2, 111], [0, 105.5], [-4, 107]], shade(skin, 0.16));
    brush(c, [[8, 157, 0.4], [8.6, 146, 1.7], [8, 134, 0.3]], mix(skin, INK, 0.55));
    for (const m of [-1, 1]) {
      brush(c, [[m * 15.5 * n, 109, 0.3], [m * 20.2 * n, 102, 2.6], [m * 19 * n, 95, 2.8], [m * 14.5 * n, 92.6, 0.5]], mix(skin, INK, 0.82));
      brush(c, [[m * 4.2 * n, 92.2, 0.6], [m * 8.5 * n, 94.4, 3.6], [m * 13 * n, 92.8, 0.8]]);
    }
    brush(c, [[-5 * n, 91.6, 0.3], [0, 90, 1.3], [5 * n, 91.6, 0.3]], mix(skin, INK, 0.7));
  };
  const foldArt = (c, f, k = 0) => {
    const a = (f.age || 0) * 0.75 + k;
    if (a < 0.18) return;
    for (const m of [-1, 1]) brush(c, [[m * 23, 98, 0.3], [m * 29.5, 84, 1.1 + a * 1.5], [m * (33 + k * 3), 68, 0.8 + a * 1.1], [m * (32 + k * 3), 58, 0.3]], mix(f.skin, INK, 0.32 + a * 0.3));
  };
  // w half-width; c corners up or down; o how far open; s one side up.
  const MOUTHS = {
    neutral: { w: 22, c: 0.4 },
    smile: { w: 27, c: 7.5, o: 6.5, teeth: 1, fold: 0.4 },
    smirk: { w: 26, c: 5.0, s: 2.0, fold: 0.35 },
    grin: { w: 30, c: 10, o: 15, teeth: 1, fold: 0.6 },
    frown: { w: 21.5, c: -4.4, fold: 0.15 },
    tight: { w: 20, c: -0.6, s: 2.4, thin: 0.72 },
    talkA: { w: 22, c: 1.0, o: 10, teeth: 1 },
    talkB: { w: 14.5, c: 0, o: 7.5, round: 1 }
  };
  const mouthArt = (c, f, l) => {
    const skin = f.skin, y = 58, w = l.w * (f.mouthW || 1) * 1.16, lip = f.lip || {}, full = (lip.full || 1) * (l.thin || 1) * 1.14, o = (l.o || 0) * 1.12, cy = y + l.c, s = l.s || 0;
    const up = lip.color ? lip.color : mix(skin, "#5e1f2b", 0.34), low = lip.color ? shade(lip.color, 0.14) : mix(skin, "#b9544f", 0.30);
    if (!f.whole) planeArt(c, f);
    const jaw = -o * 0.55, top = y + o * 0.35, bot = y + jaw - (o ? 1 : 0);
    foldArt(c, f, l.fold || 0);
    // Philtrum and the shade beneath the lower lip.
    brush(c, [[-2.6, 82, 0.3], [-3.2, 75, 0.9], [-4, 71, 0.3]], mix(skin, INK, 0.22)); brush(c, [[2.6, 82, 0.3], [3.2, 75, 0.9], [4, 71, 0.3]], mix(skin, INK, 0.22));
    blob(c, [[-13, bot - 9.5 * full], [0, bot - 11 * full], [13, bot - 9.5 * full], [8, bot - 14.5 * full], [0, bot - 15.5 * full], [-8, bot - 14.5 * full]], mix(skin, "#1c0a16", 0.20));
    if (f.beardArt) f.beardArt(c, l, { w, cy, top, bot, full });
    const pale = shade(skin, 0.10);
    if (!f.beardArt) brush(c, [[-15, top + 9.4 * full, 0.3], [-6, top + 10.6 * full, 1.2], [0, top + 8.4 * full, 0.8], [6, top + 10.6 * full, 1.2], [15, top + 9.4 * full, 0.3]], pale);
    // Upper lip, then lower lip with its light.
    blob(c, [[-w, cy], [-w * 0.52, top + 5.2 * full], [-5.5, top + 8.6 * full], [0, top + 6.8 * full], [5.5, top + 8.6 * full], [w * 0.52, top + 5.2 * full + s * 0.4], [w, cy + s], [w * 0.45, top - 0.6 + s * 0.3], [0, top - 1], [-w * 0.45, top - 0.6]], up);
    blob(c, [[-w * 0.94, cy - 0.4], [-w * 0.45, bot + 0.8], [0, bot + 0.6], [w * 0.45, bot + 0.8], [w * 0.94, cy - 0.4 + s], [w * 0.55, bot - 6.6 * full], [0, bot - 9.0 * full], [-w * 0.55, bot - 6.6 * full]], low);
    blob(c, [[-9, bot - 3.0], [-2, bot - 2.4], [2, bot - 3.4], [-3, bot - 5.2 * full]], shade(low, 0.26));
    if (o) {
      const mouth = () => blob(c, [[-w * 0.90, cy - 0.4], [-w * 0.45, top + 0.4], [0, top - 0.2], [w * 0.45, top + 0.4], [w * 0.90, cy - 0.4], [w * 0.5, bot + 0.6], [0, bot - 0.6], [-w * 0.5, bot + 0.6]]);
      c.save(); mouth(); c.fillStyle = "#3a1220"; c.fill(); c.clip();
      blob(c, [[-w * 0.6, bot - 1], [0, bot + o * 0.42], [w * 0.6, bot - 1], [0, bot - 8]], "#a8434a");
      if (l.teeth) {
        const h = f.teeth ? Math.max(5, o * 0.75) : Math.max(3.4, o * 0.42);
        blob(c, [[-w, top + 8], [w, top + 8], [w * 0.86, cy - 1 - h * 0.2], [w * 0.4, top - h], [0, top - h - 0.8], [-w * 0.4, top - h], [-w * 0.86, cy - 1 - h * 0.2]], "#fbf1e0");
        if (f.teeth) { c.strokeStyle = "#8d6a63"; c.lineWidth = 0.8; for (let x = -w; x < w; x += 4.6) { c.beginPath(); c.moveTo(x, top + 8); c.lineTo(x * 0.97, top - h * 1.2 - 1); c.stroke(); } }
        if (f.gap) { c.fillStyle = "#3a1220"; c.fillRect(-0.7, top - h - 1.5, 1.4, h + 4); }
      }
      c.restore();
      c.save(); mouth(); c.strokeStyle = INK; c.lineWidth = 2.1; c.stroke(); c.restore();
      brush(c, [[-w * 0.95, cy, 1.2], [-w * 0.45, top + 0.6, 1.8], [0, top - 0.1, 1.5], [w * 0.45, top + 0.6, 1.8], [w * 0.95, cy, 1.2]]);
    } else brush(c, [[-w - 1, cy + (l.c > 2 ? 1.2 : -0.8), 0.8], [-w * 0.55, y + l.c * 0.28 - 0.3, 2.5], [-w * 0.16, y + 0.9, 2.8], [0, y - 0.2, 2.5], [w * 0.16, y + 0.9 + s * 0.1, 2.8], [w * 0.55, y + l.c * 0.28 - 0.3 + s * 0.5, 2.4], [w + 1, cy + (l.c > 2 ? 1.2 : -0.8) + s, 1.1]]);
    // Corners, and the chin.
    for (const m of [-1, 1]) brush(c, [[m * (w + 2), cy + 3 + (m > 0 ? s : 0), 0.3], [m * (w + 3.2), cy + (m > 0 ? s : 0), 1.5], [m * (w + 1.6), cy - 3 + (m > 0 ? s : 0), 0.3]], mix(skin, INK, 0.62));
    if (!f.beardArt) brush(c, [[-8, 35 + jaw * 0.6, 0.3], [0, 33.4 + jaw * 0.6, 1.0], [8, 35 + jaw * 0.6, 0.3]], mix(skin, INK, 0.32));
    if (f.lowMark) f.lowMark(c);
  };
  const eyeball = (c, x, y, iris = "#3a1d12") => {
    c.fillStyle = "#f6ead8"; c.fillRect(x - 30, y - 22, 60, 44);
    c.fillStyle = "#1a0d12"; c.beginPath(); c.arc(x, y, 9.6, 0, 7); c.fill();
    c.fillStyle = iris; c.beginPath(); c.arc(x, y, 8.0, 0, 7); c.fill();
    c.fillStyle = mix(iris, "#d98a4a", 0.42); c.beginPath(); c.ellipse(x, y - 3.8, 5.2, 2.9, 0, 0, 7); c.fill();
    c.fillStyle = "#0c0608"; c.beginPath(); c.arc(x, y, 4.3, 0, 7); c.fill();
    c.fillStyle = "#fffaf0"; c.beginPath(); c.arc(x + 3.3, y + 3.6, 2.6, 0, 7); c.fill();
  };
  // A small shut-eyed or open face for the crowd, all in one painting.
  const wholeFace = (c, f, look = "neutral", mouth = "neutral") => { noseArt(c, f); eyeArt(c, f, LOOKS[look], eyeball); mouthArt(c, f, MOUTHS[mouth]); };

  SK.faces = { LOOKS, MOUTHS, eyeArt, noseArt, foldArt, mouthArt, eyeball, wholeFace, EX, EY };
})();
