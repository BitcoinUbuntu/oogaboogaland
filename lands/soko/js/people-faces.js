// Faces, drawn as a cartoon draws them: brows, lids, nose, mouth, in flat colour and few lines. Units are millimetres from the middle of
// the face and up from the chin. Eyes are cut out of the painting; real eyeballs sit behind it, so a gaze can move.
(() => {
  "use strict";
  const SK = window.SK, { brush, blob, mix, INK } = SK.clay;
  const EX = 41, EY = 148;

  // Everything is a flat shape or one clean stroke: no blended shade, no wrinkles drawn for their own sake. A face is its
  // eyes, its brows and its mouth; age is one line each side of the mouth and one under the eye.
  // up and lo: how far the lids stand open. bi, bo: brow raised at its inner and outer end. raise: extra for one brow.
  const LOOKS = {
    neutral: { up: 12.5, lo: 9.5, bi: 0, bo: 0 },
    happy: { up: 12.5, lo: 5.0, bi: 2.5, bo: 1.5, cheek: 1 },
    wary: { up: 7.0, lo: 7.0, bi: -3.0, bo: 0, raise: 8 },
    angry: { up: 9.0, lo: 7.0, bi: -8.0, bo: 4, slant: 4.5 },
    sad: { up: 9.5, lo: 9.0, bi: 8, bo: -4, slant: -3.6 },
    thinking: { up: 10.0, lo: 8.5, bi: -1.5, bo: 0.5, raise: 9 },
    laugh: { closed: 1, bi: 5, bo: 3, cheek: 1 },
    blink: { closed: -1, bi: -1, bo: 0 }
  };
  const eyeArt = (c, f, l, eyeball) => {
    const skin = f.skin, age = f.age || 0, e = f.eye || {}, lash = e.lash || 0, w = (e.w || 15.5) * 1.24, t = (e.tilt ?? 1) * 1.1, k = e.open || 1, s = l.slant || 0, line = mix(skin, INK, 0.90);
    for (const m of [-1, 1]) {
      c.save(); c.scale(m, 1);
      const lift = l.raise && m > 0 ? l.raise : 0, xi = EX - w, xo = EX + w, up = EY + ((l.up || 0) * 1.34 + (lift ? 3 : 0)) * k, lo = EY - (l.lo || 0) * 1.28 * k, yi = EY - t * 0.6, yo = EY + t;
      if (l.closed) {
        const d = l.closed;
        brush(c, d > 0 ? [[xi - 1, EY - 5, 2.2], [EX - 7, EY + 4.5, 4.6], [EX + 7, EY + 4.5, 4.8], [xo + 2, EY - 5, 2.2]] : [[xi - 1, EY + 1, 2.2], [EX - 7, EY - 6, 4.4], [EX + 7, EY - 6, 4.6], [xo + 2, EY + 1, 2.4]], line);
        if (lash) for (const x of [9, 14]) brush(c, [[EX + x, EY + (d > 0 ? 3 : -4) - x * 0.1, 2.4], [EX + x + 6, EY + (d > 0 ? 5 : -8), 0.6]], line);
      } else {
        // One rounded shape; an angry lid falls to the nose, a sad one away from it.
        const eye = () => {
          c.beginPath(); c.moveTo(xi, yi);
          c.bezierCurveTo(xi, up - s * 1.1 - 1, EX - w * 0.55, up - s * 0.7 + 1, EX, up);
          c.bezierCurveTo(EX + w * 0.55, up + s * 0.5 + 1, xo, up + s * 0.4 - 1, xo, yo);
          c.bezierCurveTo(xo, lo + 1, EX + w * 0.55, lo - 0.5, EX, lo);
          c.bezierCurveTo(EX - w * 0.55, lo - 0.5, xi, lo + 1, xi, yi); c.closePath();
        };
        eye();
        if (eyeball) { c.save(); c.clip(); c.scale(m, 1); eyeball(c, EX * m, EY); c.restore(); }
        else { c.save(); c.globalCompositeOperation = "destination-out"; c.fill(); c.restore(); }
        // The upper lid is the only heavy line; the rest of the rim is a thin one.
        eye(); c.strokeStyle = mix(skin, INK, 0.62); c.lineWidth = 1.7; c.stroke();
        brush(c, [[xi - 1.5, yi + 0.5, 1.6], [EX - w * 0.62, up - s * 0.85 - 1.6, 4.6], [EX, up + 0.6, 5.2], [EX + w * 0.66, up + s * 0.45 - 1.6, 5.2], [xo + 1.6, yo + 1.4, 3.2], [xo + 3 + lash * 4, yo + (lash ? 4.5 : -1), 0.8]], line);
        if (f.lid) brush(c, [[xi + 2, up - s - 1, 0.6], [EX - 4, up + 5, 5], [EX + 8, up + 4.5, 5], [xo + 2, yo + 7, 0.8]], f.lid);
      }
      if (age > 0.45 || l.cheek) brush(c, [[EX - 9, EY - 20.5, 0.8], [EX + 2, EY - 23.5, 2.2], [EX + 13, EY - 20, 0.8]], mix(skin, INK, 0.38));
      // The brow: one bold cut shape.
      const b = f.brow || {}, th = (b.thick || 4.8) * 1.85, by = EY + 30 + ((b.y || 16) - 16) * 0.6, arch = (b.arch ?? 2.4) * 1.1, x0 = (b.in || 16) + 2, x1 = b.out || 62, hi = l.bi + lift * 0.45, ho = l.bo + lift;
      brush(c, [[x0, by - 1 + hi, th * 0.80], [x0 + 12, by + arch * 0.6 + hi * 0.7 + ho * 0.3, th], [x0 + 28, by + arch + hi * 0.2 + ho * 0.8, th * 0.86], [x1, by - 3.5 + ho, th * 0.24]], b.color || "#1d1220");
      c.restore();
    }
    if (f.mark) f.mark(c);
  };
  // One flat of shade down the side away from the light, and a line under the tip. The nose runs through two paintings.
  const noseArt = (c, f) => {
    const skin = f.skin, n = f.nose?.w || 1;
    blob(c, [[3, 126], [8 * n, 112], [15 * n, 103], [14 * n, 95], [4, 92], [-5, 93], [2, 101], [3, 112]], mix(skin, "#3a1020", 0.20));
    brush(c, [[-13 * n, 103, 1.0], [-14.5 * n, 97, 3.0], [-7 * n, 93.6, 2.4], [0, 91, 3.4], [7 * n, 93.6, 2.4], [14.5 * n, 97, 3.0], [13 * n, 103, 1.0]], mix(skin, INK, 0.74));
  };
  const foldArt = (c, f, k = 0) => {
    const a = f.age || 0;
    if (a < 0.45) return;
    for (const m of [-1, 1]) brush(c, [[m * 27, 90, 0.8], [m * 35, 78, 2.6], [m * (37 + k * 4), 64, 0.8]], mix(f.skin, INK, 0.42));
  };
  // w half-width; c corners up or down; o how far open; s one side up.
  const MOUTHS = {
    neutral: { w: 17, c: 1.2 },
    smile: { w: 25, c: 9, o: 9, teeth: 1, fold: 0.4 },
    smirk: { w: 21, c: 5, s: 4, fold: 0.35 },
    grin: { w: 30, c: 11, o: 19, teeth: 1, fold: 0.6 },
    frown: { w: 18, c: -6 },
    tight: { w: 15, c: -0.6, s: 3 },
    talkA: { w: 19, c: 2, o: 13, teeth: 1 },
    talkB: { w: 11.5, c: 0, o: 11, round: 1 }
  };
  const mouthArt = (c, f, l) => {
    const skin = f.skin, y = 60, w = l.w * (f.mouthW || 1) * 1.22, lip = f.lip || {}, full = lip.full || 1, o = (l.o || 0) * 1.25, cy = y + l.c * 1.15, s = l.s || 0, top = y + o * 0.30, bot = y - o * 0.72, line = mix(skin, INK, 0.86);
    foldArt(c, f, l.fold || 0);
    // A beard is cut to leave room for whatever the mouth is doing.
    if (f.beardArt) { c.save(); c.scale(Math.max(1, (w + 7) / 30), 1); f.beardArt(c, l, { w, cy, top, bot, full }); c.restore(); }
    // Painted lips are one flat colour round the mouth; everybody else has only the shade beneath.
    if (lip.color) {
      blob(c, [[-w - 1.5, cy], [-w * 0.5, top + 4.6 * full], [-3.5, top + 6.8 * full], [0, top + 5.2 * full], [3.5, top + 6.8 * full], [w * 0.5, top + 4.6 * full + s * 0.4], [w + 1.5, cy + s], [w * 0.5, bot - 5.6 * full], [0, bot - 7.4 * full], [-w * 0.5, bot - 5.6 * full]], lip.color);
    } else if (!f.beardArt) brush(c, [[-w * 0.42, bot - 8.6, 0.8], [0, bot - 10, 2.6], [w * 0.42, bot - 8.6, 0.8]], mix(skin, INK, 0.40));
    if (o) {
      const mouth = () => blob(c, l.round ? [[-w, y], [0, top + 1], [w, y], [0, bot]] : [[-w, cy], [-w * 0.5, top + l.c * 0.12], [0, top - 0.6], [w * 0.5, top + l.c * 0.12], [w, cy], [w * 0.62, bot + o * 0.16], [0, bot], [-w * 0.62, bot + o * 0.16]]);
      c.save(); mouth(); c.fillStyle = "#4a1526"; c.fill(); c.clip();
      blob(c, [[-w * 0.6, bot - 2], [0, bot + o * 0.40], [w * 0.6, bot - 2], [0, bot - 9]], "#e0626a");
      if (l.teeth) {
        const h = f.teeth ? o * 0.62 : o * 0.50;
        c.fillStyle = "#fff6e6"; c.beginPath(); c.moveTo(-w - 4, top + 16); c.lineTo(w + 4, top + 16); c.lineTo(w + 4, cy - h * 0.7); c.quadraticCurveTo(0, top - h * 1.55, -w - 4, cy - h * 0.7); c.fill();
        if (f.teeth) { c.strokeStyle = "#c9a99a"; c.lineWidth = 1; for (const x of [-0.6, -0.3, 0, 0.3, 0.6]) { c.beginPath(); c.moveTo(x * w, top + 10); c.lineTo(x * w, bot); c.stroke(); } }
        if (f.gap) { c.fillStyle = "#4a1526"; c.fillRect(-1, top - h * 1.6, 2, h + 14); }
      }
      c.restore();
      mouth(); c.strokeStyle = line; c.lineWidth = 2.8; c.lineJoin = "round"; c.stroke();
    } else brush(c, [[-w - 1, cy, 1.6], [-w * 0.5, y + l.c * 0.2, 3.6], [0, y - l.c * 0.12 + s * 0.2, 3.9], [w * 0.5, y + l.c * 0.2 + s * 0.45, 3.6], [w + 1, cy + s, 1.8]], line);
    if (l.c > 4) for (const m of [-1, 1]) if (m > 0 || !s) brush(c, [[m * (w + 0.5), cy - 3.5 + (m > 0 ? s : 0), 0.8], [m * (w + 3.4), cy + 0.6 + (m > 0 ? s : 0), 2.6], [m * (w + 1.6), cy + 4.4 + (m > 0 ? s : 0), 0.8]], line);
    if (f.lowMark) f.lowMark(c);
  };
  const eyeball = (c, x, y, iris = "#5a2c18") => {
    c.fillStyle = "#fff6e8"; c.fillRect(x - 34, y - 26, 68, 52);
    c.fillStyle = "#22111a"; c.beginPath(); c.arc(x, y, 12.2, 0, 7); c.fill();
    c.fillStyle = iris; c.beginPath(); c.arc(x, y - 1.2, 9.2, 0.15 * Math.PI, 0.85 * Math.PI, true); c.arc(x, y + 2.0, 9.4, 0.85 * Math.PI, 0.15 * Math.PI); c.fill();
    c.fillStyle = "#fffaf0"; c.beginPath(); c.arc(x + 4.2, y + 5.0, 3.9, 0, 7); c.fill();
  };
  // A small shut-eyed or open face for the crowd, all in one painting.
  const wholeFace = (c, f, look = "neutral", mouth = "neutral") => { noseArt(c, f); eyeArt(c, f, LOOKS[look], eyeball); mouthArt(c, f, MOUTHS[mouth]); };

  SK.faces = { LOOKS, MOUTHS, eyeArt, noseArt, foldArt, mouthArt, eyeball, wholeFace, EX, EY };
})();
