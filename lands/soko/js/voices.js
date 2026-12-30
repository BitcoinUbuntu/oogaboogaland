// The faces of the voices in PoWBoT's head: PoWBoT's own head every time, in seven tempers. SK.faces.art(who, ink) returns
// a fresh SVG on a 200 by 200 grid; with no `who`, somebody asleep: a dark shape with its eyes shut, which can open them.
(() => {
  "use strict";
  const SK = window.SK, INK = "#1d1026", CREAM = "#fff6e0";
  const P = (d, fill = "none", more = "") => `<path d="${d}" fill="${fill}" ${more}/>`, C = (x, y, r, fill = INK, more = "") => `<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}" ${more}/>`;
  const DOT = (x, y, r) => C(x, y, r, INK, 'stroke="none"'), STAR = (x, y) => P(`M${x} ${y - 19}L${x + 6} ${y - 6}L${x + 19} ${y - 5}L${x + 9} ${y + 4}L${x + 12} ${y + 18}L${x} ${y + 10}L${x - 12} ${y + 18}L${x - 9} ${y + 4}L${x - 19} ${y - 5}L${x - 6} ${y - 6}Z`, "#ffd23f", 'stroke-width="5"');
  const HEART = (x, y, k) => `<g transform="translate(${x} ${y}) scale(${k})">${P("M0 12Q-20-2-12-12Q-4-18 0-7Q4-18 12-12Q20-2 0 12Z", "#e2402b")}</g>`;
  const AERIAL = tips => P("M66 48L52 20M134 48L148 20") + (tips || C(52, 18, 8, "#ffb52e") + C(148, 18, 8, "#ffb52e"));
  const EDGE = top => `<g stroke="${CREAM}">${(top + P("M18 92Q8 92 8 112T18 134H34V92ZM182 92Q192 92 192 112T182 134H166V92Z", CREAM) + C(100, 112, 74, CREAM)).replace(/ stroke(-width)?="[^"]*"/g, "").replace(/\/>/g, ' stroke-width="19"/>')}</g>`; // a pale sticker edge, so the ink reads on the dark
  const head = (ink, face, top = AERIAL()) => `${EDGE(top)}${top}${P("M18 92Q8 92 8 112T18 134H34V92ZM182 92Q192 92 192 112T182 134H166V92Z", "#8d7d9c")}${C(100, 112, 74, ink)}${P("M132 46A74 74 0 0 1 78 182Q150 166 132 46Z", INK, 'stroke="none" opacity=".18"')}${C(100, 114, 54, CREAM)}${face}`;
  const FACE = {
    LEDGER: ink => head(ink, P("M56 98H92V122H56ZM108 98H144V122H108ZM92 106H108", "#fff", 'stroke-width="6"') + DOT(74, 111, 6) + DOT(126, 111, 6) + P("M82 142H118") + `<g transform="rotate(-24 168 70)">${P("M160 40H176V92L168 106L160 92Z", "#ffb52e")}</g>`),
    HAGGLE: ink => head(ink, P("M60 88Q74 72 90 84M112 98Q124 92 138 98") + DOT(76, 106, 8) + P("M114 112Q126 104 136 112") + P("M74 136Q102 156 128 130") + C(158, 160, 25, "#ffc64a") + P("M158 147V173M150 153Q168 149 166 158T152 164Q152 172 167 167", "none", 'stroke-width="5"')),
    UBUNTU: ink => head(ink, P("M60 110Q74 92 88 110M112 110Q126 92 140 110") + P("M74 130Q100 160 126 130Z", "#e2402b") + C(62, 128, 8, "#ffab98", 'stroke="none"') + C(138, 128, 8, "#ffab98", 'stroke="none"'), AERIAL(HEART(52, 18, 1.1) + HEART(148, 18, 1.1))),
    LOCK: ink => head(ink, C(76, 108, 15, "#fff", 'stroke-width="6"') + C(124, 108, 15, "#fff", 'stroke-width="6"') + DOT(83, 108, 6) + DOT(131, 108, 6) + P("M58 84L90 90M142 84L110 90") + P("M93 134A9 9 0 1 1 107 134L111 152H89Z", INK, 'stroke="none"'), P("M52 70V44Q52 4 100 4T148 44V70H128V46Q128 24 100 24T72 46V70Z", "#8d7d9c")),
    HYPE: ink => head(ink, STAR(74, 104) + STAR(126, 104) + P("M66 126H134Q130 162 100 162T66 126Z", "#e2402b") + P("M72 129H128V136H72Z", "#fff", 'stroke-width="3"') + P("M18 60L4 48M182 60L196 48M14 164L0 174M186 164L200 174")),
    FUD: ink => head(ink, P("M56 104L88 92M144 104L112 92") + C(76, 114, 9, "#fff", 'stroke-width="6"') + C(124, 114, 9, "#fff", 'stroke-width="6"') + P("M70 146Q78 136 86 146T102 146T118 146T132 146"), P("M54 58Q26 56 32 34Q40 18 60 24Q74 0 104 8Q128 4 138 22Q170 18 168 42Q164 60 140 58Z", "#8d7d9c") + P("M66 62L60 76M100 64L94 78M134 62L128 76", "none", 'stroke="#7fd4ff"')),
    STATIC: ink => head(ink, P("M58 104H90M112 98H142M66 114H84M116 110H136", "none", 'stroke-width="6"') + P("M66 140L78 130L88 146L100 128L112 148L122 132L134 142") + P("M8 78H64M150 86H198M2 150H52M140 158H190", "none", `stroke="${ink}" stroke-width="6"`), P("M66 48L52 20M134 48L142 38L132 32L148 14") + C(52, 18, 8, "#ffb52e"))
  };
  const SLEEPER = `<g class="shape">${AERIAL(C(52, 18, 8, "") + C(148, 18, 8, ""))}${P("M18 92Q8 92 8 112T18 134H34V92ZM182 92Q192 92 192 112T182 134H166V92Z", "")}${C(100, 112, 74, "")}</g><g class="shut">${P("M62 112Q75 124 88 112M112 112Q125 124 138 112")}</g><g class="open">${C(75, 112, 11, "", 'stroke="none"')}${C(125, 112, 11, "", 'stroke="none"')}</g>`.replace(/ fill=""/g, "");
  const PAGE = new DOMParser();
  const art = (who, ink) => document.importNode(PAGE.parseFromString(`<svg xmlns="http://www.w3.org/2000/svg" class="face${who ? "" : " asleep"}" viewBox="-6 -8 212 206" aria-hidden="true" fill="none" stroke="${INK}" stroke-width="7" stroke-linejoin="round" stroke-linecap="round">${who ? FACE[who](ink) : SLEEPER}</svg>`, "image/svg+xml").documentElement, true);
  SK.faces = { art };
})();
