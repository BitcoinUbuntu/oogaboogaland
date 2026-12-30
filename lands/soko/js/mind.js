// What PoWBoT sees before its eyes are switched on: its own memory, drawn as a dream inside a thought cloud. Every line
// of the prologue adds something to the picture, and when the eyes open the picture parts like a pair of eyelids.
(() => {
  "use strict";
  const SK = window.SK, SVG = "http://www.w3.org/2000/svg";

  // A comic thought cloud: a ring of round bumps.
  const cloud = (cx, cy, rx, ry, n) => {
    let d = "";
    for (let i = 0; i <= n; i++) {
      const a = i / n * Math.PI * 2 - 0.2, k = 1 + (i % 3 - 1) * 0.022, x = (cx + Math.cos(a) * rx * k).toFixed(0), y = (cy + Math.sin(a) * ry * k).toFixed(0);
      d += i ? `A${(rx * 3.5 / n).toFixed(0)} ${(ry * 3.7 / n).toFixed(0)} 0 0 1 ${x} ${y}` : `M${x} ${y}`;
    }
    return d + "Z";
  };
  const rain = (() => { let d = ""; for (let i = 0; i < 90; i++) { const x = (i * 197) % 1300 - 40, y = (i * 331) % 1000 - 100; d += `M${x} ${y}l-14 46`; } return d; })();
  const planks = (() => { let s = ""; for (let i = 0; i < 5; i++) s += `<path class="ln" d="M322 ${470 + i * 58}H878"/><path class="nail" d="M340 ${496 + i * 58}h.1M860 ${496 + i * 58}h.1"/>`; return s; })();
  const straw = (() => { let d = ""; for (let i = 0; i < 46; i++) { const x = 330 + (i * 83) % 530; d += `M${x} ${742 - i % 3 * 6}l${(i * 37) % 60 - 30} ${-18 - (i * 13) % 26}`; } return d; })();
  const note = (x, y, k) => `<g transform="translate(${x} ${y})"><g class="note n${k}"><ellipse class="in gold" cx="0" cy="0" rx="15" ry="11" transform="rotate(-20)"/><path class="ln" d="M13 -4V-58Q30 -48 34 -28"/></g></g>`;
  const screw = (x, y, r) => `<g transform="translate(${x} ${y}) rotate(${r})"><path class="in steel" d="M-9 -20H9V-10H4L2 20H-2L-4 -10H-9Z"/></g>`;

  const PICTURE = `
<defs><clipPath id="mind-cloud"><path d="${cloud(600, 500, 520, 390, 15)}"/></clipPath></defs>
<g class="trail"><circle class="in white" cx="196" cy="916" r="34"/><circle class="in white" cx="118" cy="962" r="19"/></g>
<path class="in white rim" d="${cloud(600, 500, 545, 414, 15)}"/>
<g clip-path="url(#mind-cloud)">
  <rect class="sky" width="1200" height="1000"/>
  <path class="far" d="M0 560L90 520 150 540 210 470 300 470 300 520 420 505 500 540 700 540 760 500 860 500 860 460 960 460 1010 520 1200 500V800H0Z"/>
  <path class="far" d="M905 640Q925 520 905 400Q850 380 800 392Q822 330 890 340Q900 280 965 292Q1035 280 1050 340Q1120 330 1130 392Q1080 384 1010 402Q985 520 1012 640Z"/>
  <path class="ground" d="M0 772Q300 740 600 756T1200 766V1000H0Z"/>
  <path class="puddle" d="M150 850Q260 822 390 846T600 876Q400 906 260 892T150 850Z"/>
  <g class="rain"><path d="${rain}"/></g>
  <path class="beam" d="M440 60L760 60 880 750 320 750Z"/>
  <path class="in wood" d="M306 412H894V764H306Z"/><path class="in inside" d="M334 440H866V742H334Z"/>${planks}
  <path class="glowbox" d="M334 440H866V742H334Z"/>
  <path class="straw" d="${straw}"/>
  <g class="sleeper">
    <path class="in shell" d="M520 742Q512 640 566 616H662Q716 640 700 742Z"/><rect class="in gold" x="578" y="662" width="66" height="50" rx="8"/><path class="bolt" d="M616 666l-20 24h14l-5 18 21-25h-14z"/>
    <path class="in steel" d="M524 660Q480 680 486 726Q490 744 512 740Q526 716 540 700ZM698 660Q742 680 736 726Q732 744 710 740Q696 716 682 700Z"/>
    <g transform="translate(606 552) rotate(-11)">
      <path class="ln" d="M-40 -84L-62 -128M40 -84L62 -128"/><circle class="in gold" cx="-63" cy="-132" r="11"/><circle class="in gold" cx="63" cy="-132" r="11"/>
      <circle class="in shell" r="98"/><path class="shade" d="M-60 68A90 90 0 0 0 88 -14Q80 56 -60 68Z"/>
      <rect class="in steel" x="-116" y="-32" width="34" height="64" rx="12"/><rect class="in steel" x="82" y="-32" width="34" height="64" rx="12"/>
      <circle class="in gold" r="64"/><path class="ln" d="M-46 2Q-34 14 -22 2M22 2Q34 14 46 2"/><path class="ln" d="M-14 30Q0 36 14 30"/>
      <path class="ln b" d="M-10 -44V2M-10 -38H4Q15 -37 15 -29T4 -20H-10M4 -20Q18 -19 18 -9T4 2H-10M0 -44V-38M0 2V8"/>
    </g>
  </g>
  <g class="zz"><text x="742" y="520">Z</text><text x="786" y="470" class="z2">Z</text></g>
  <path class="in wood lid" d="M286 384H914V424H286Z"/>
  <g class="iron"><path class="cord" d="M1040 210Q1120 130 1210 190"/><path class="in red" d="M880 322L1010 212 1040 246 912 356Z"/><path class="in steel" d="M880 322L912 356 838 414 818 428 826 404Z"/><path class="in spark" d="M806 398l14 22 26-8-12 24 22 16-28 2-6 28-14-24-26 8 14-24-20-18 28-2z"/><path class="smoke" d="M806 380q-22 -26 0 -50t0 -52"/></g>
  <g class="tune">${note(720, 330, 1)}${note(800, 262, 2)}${note(886, 330, 3)}${note(960, 250, 4)}</g>
  <g class="clang"><path class="in burst" d="M330 190L390 240 440 160 480 230 560 176 552 250 640 262 566 306 612 372 520 344 486 416 440 346 360 390 378 316 296 296 368 262Z"/><text x="466" y="300">CLANG!</text>${screw(700, 300, 40)}${screw(770, 380, 110)}${screw(690, 420, -30)}${screw(850, 300, 200)}${screw(250, 420, 75)}</g>
  <g class="shout"><path class="in burst" d="M250 160L330 196 420 130 500 186 610 122 690 184 800 130 850 196 940 176 912 254 970 306 880 322 850 390 770 344 690 372 640 470 590 366 480 392 420 340 320 380 310 310 226 300 296 246Z"/><text x="600" y="282">HELLO, WINNERS!</text></g>
</g>
<path class="edge" d="${cloud(600, 500, 520, 390, 15)}"/>`;

  // The picture after each line of the first node; what follows depends on the choice.
  const LINES = ["rainy", "rainy", "soldered", "humming", "humming"], AFTER = { hum: "humming", arm: "clanging", hello: "shouting" };

  const create = () => {
    const root = document.createElement("div"), svg = document.createElementNS(SVG, "svg"), tag = document.createElement("p"), lids = [document.createElement("i"), document.createElement("i")];
    root.className = "mind"; root.hidden = true;
    svg.setAttribute("viewBox", "20 60 1160 940"); svg.setAttribute("role", "img"); svg.setAttribute("aria-label", "A dream: PoWBoT asleep in a wooden crate");
    svg.innerHTML = PICTURE;
    const b = document.createElement("b"), small = document.createElement("span");
    b.textContent = "Inside PoWBoT’s memory"; small.textContent = "Your eyes aren’t switched on yet";
    tag.append(b, small);
    root.append(...lids, svg, tag);
    let timer = 0;
    return {
      root,
      get waking() { return !root.hidden && root.classList.contains("waking"); },
      get on() { return !root.hidden && !root.classList.contains("waking"); },
      // node: where the prologue is; line: how many of its lines have been said. Anything else wakes PoWBoT up.
      show(node, line) {
        const look = node === "dark" ? LINES[Math.min(LINES.length, Math.max(1, line)) - 1] : AFTER[node];
        if (look) { clearTimeout(timer); root.hidden = false; root.classList.remove("waking"); root.dataset.look = look; root.dataset.lid = node === "dark" && line < 3 ? "shut" : "open"; return; }
        if (!this.on) return;
        root.classList.add("waking");
        timer = setTimeout(() => { root.hidden = true; }, 2900);
      },
      frame(right, bottom) { root.style.setProperty("--right", right + "px"); root.style.setProperty("--bottom", bottom + "px"); },
      hide() { clearTimeout(timer); root.hidden = true; }
    };
  };
  SK.mind = { create, dreams: node => node === "dark" || node in AFTER };
})();
