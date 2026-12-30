// The contact sheet: every trader in every pose, each marked with how far flesh goes into flesh, in millimetres.
// node tools/serve.mjs in one window, then: node tools/trial/sheet.mjs out.png [pose,pose,...]   Needs Playwright.
import { createRequire } from "node:module";
const { chromium } = createRequire(import.meta.url)("playwright");
const out = process.argv[2] || "sheet.png", only = process.argv[3]?.split(","), LIMIT = 4;
const browser = await chromium.launch({ args: ["--use-angle=swiftshader", "--enable-unsafe-swiftshader"] });
const open = async () => { const p = await browser.newPage({ viewport: { width: 150, height: 190 } }); await p.goto("http://127.0.0.1:8090/tools/trial/index.html"); await p.waitForFunction(() => window.trial?.done); return p; };
const first = await open(), [ids, all] = await first.evaluate(() => [Object.keys(SK.cast.CAST), Object.keys(SK.cast.POSES).filter(n => n !== "hold")]), poses = only || all, jobs = [...ids], cells = {};
// Four pages share the cast between them.
await Promise.all([first, open(), open(), open()].map(async page => {
  const p = await page;
  for (let id; (id = jobs.shift());) Object.assign(cells, await p.evaluate(([id, poses]) => {
    const o = {};
    for (const n of poses) { trial.drop(); const q = trial.today(id, n, 0, 0.35), hit = trial.poke(trial.partsOf(q)); trial.shoot(0, q.headY - 0.36, 2.05); o[id + n] = [Math.round(Math.max(0, ...Object.values(hit))), document.getElementById("view").toDataURL("image/jpeg", 0.85)]; }
    return o;
  }, [id, poses]));
}));
const bad = Object.values(cells).filter(c => c[0] > LIMIT).length, page = await browser.newPage({ viewport: { width: 90 + ids.length * 130, height: 30 + poses.length * 158 } });
await page.setContent(`<body style="margin:0;background:#1d1026;color:#fff1dc;font:700 15px sans-serif"><table style="border-spacing:4px"><tr><td></td>${ids.map(i => `<td align=center>${i}</td>`).join("")}</tr>${poses.map(n => `<tr><td style="width:62px">${n}</td>${ids.map(i => { const [d, u] = cells[i + n], c = d > LIMIT ? "#d01818" : "#1f7a3c"; return `<td style="position:relative;padding:0"><img src="${u}" style="width:120px;height:148px;object-fit:cover;display:block;outline:3px solid ${c}"><b style="position:absolute;right:2px;bottom:2px;background:${c};padding:1px 5px">${d} mm</b></td>`; }).join("")}</tr>`).join("")}</table></body>`);
await page.screenshot({ path: out }); await browser.close();
console.log(`${bad} of ${Object.keys(cells).length} poke through by more than ${LIMIT} mm`);
