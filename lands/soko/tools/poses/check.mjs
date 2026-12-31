// Finds flesh going through flesh, or through clothes, on the borrowed bodies: every pose, ten moments and more of every change from
// one pose to another (which must also arrive), the day's work, and a walk. More than 4 mm fails, and so does a wrist bent further than wrists go. Also prints a contact sheet, if given a place for it.
//   node tools/serve.mjs   in one window, then   node tools/poses/check.mjs [sheet.png]      Needs Playwright. About a minute.
import { createRequire } from "node:module";
const { chromium } = createRequire(import.meta.url)("playwright");
const LIMIT = 4, BEND = 80, out = process.argv[2], browser = await chromium.launch({ args: ["--use-angle=swiftshader", "--enable-unsafe-swiftshader"] });
const open = async () => { const p = await browser.newPage({ viewport: { width: 200, height: 260 } }); p.on("pageerror", e => { console.error(e.message); process.exitCode = 1; }); await p.goto("http://127.0.0.1:8090/tools/poses/index.html"); await p.waitForFunction(() => window.poses); return p; };
const pages = await Promise.all([1, 2, 3, 4].map(open));
const { ids, names } = await pages[0].evaluate(() => ({ ids: Object.keys(poses.people), names: [...new Set(Object.values(SK.cast.BORROWED))].map(f => Object.keys(SK.cast.BORROWED).find(k => SK.cast.BORROWED[k] === f)) }));
const all = [...names, "work"], jobs = []; for (const id of ids) { for (const a of all) jobs.push([id, a, all.filter(b => b !== a)]); jobs.push([id, "walk", []]); }
const total = jobs.length, worst = {}, bends = {}, shots = {};
await Promise.all(pages.map(async page => {
  for (let j; (j = jobs.shift());) {
    const r = await page.evaluate(([id, a, others]) => {
      let bend = 0; const found = {}, p = poses.people[id], note = (when, q) => { for (const k in q) if (!(q[k] <= (found[k]?.[0] || 0))) found[k] = [q[k], when]; };
      const go = name => name === "work" ? null : name;
      if (a === "walk") { poses.stand(id, "hang", "neutral", 1); poses.run(p, 1.2, null, 1, i => { if (i % 3 === 0) note("walking", poses.poke(p)); }); poses.shoot(0.9, 0.86, 4); return [found, document.getElementById("view").toDataURL("image/jpeg", 0.9)]; }
      for (const mood of ["neutral", "angry", "laugh"]) { poses.stand(id, a, a === "work" ? "neutral" : mood); note(mood, poses.poke(p)); bend = Math.max(bend, poses.wrists(p)); }
      poses.stand(id, a); poses.shoot(0.3, 0.86, 4); const shot = document.getElementById("view").toDataURL("image/jpeg", 0.9);
      for (const b of others) { poses.stand(id, a); poses.move(p, go(b), 1.5, i => { if (i % 3 === 1) note("on the way to " + b, poses.poke(p)); }); note("on the way to " + b, { "stops short of the pose": poses.short(p) }); }
      return [found, shot, bend];
    }, j);
    worst[j[0] + " " + j[1]] = r[0]; bends[j[0] + " " + j[1]] = r[2] || 0; shots[j[0] + " " + j[1]] = r[1];
  }
}));
let bad = 0;
for (const [k, d] of Object.entries(bends)) if (d > BEND) { bad++; console.log(`${k}: a wrist bent ${d} degrees`); }
for (const k of Object.keys(worst).sort()) for (const [part, [mm, when]] of Object.entries(worst[k])) if (mm > LIMIT) { bad++; console.log(`${k}, ${when}: ${part}, ${mm} mm`); }
console.log(bad ? `${bad} faults` : `Nothing goes in further than ${LIMIT} mm: ${ids.join(", ")}, ${all.length} poses, every change between them, and a walk`);
if (out) {
  const page = pages[0], keys = [...all, "walk"].flatMap(n => ids.map(id => id + " " + n)), cols = Math.min(7, keys.length); await page.goto("about:blank"); await page.setViewportSize({ width: cols * 212 + 12, height: Math.ceil(keys.length / cols) * 296 + 12 });
  await page.setContent(`<body style="margin:6px;background:#1d1026;color:#fff1dc;font:700 15px sans-serif;display:flex;flex-wrap:wrap">${keys.map(k => { const d = Math.max(0, ...Object.values(worst[k]).map(v => v[0])), c = d > LIMIT ? "#d01818" : "#1f7a3c"; return `<div style="width:200px;margin:6px"><img src="${shots[k]}" style="display:block;outline:3px solid ${c}">${k} <span style="background:${c};padding:0 5px">${d} mm</span></div>`; }).join("")}`);
  await page.screenshot({ path: out });
}
await browser.close(); if (bad) process.exitCode = 1;
