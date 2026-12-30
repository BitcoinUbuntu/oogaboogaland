// Reads every story file and plays it. `node tools/check-story.mjs [id ...]`: structure for the named characters (or all),
// then random playthroughs of whatever exists. Exits 1 on any problem.
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import vm from "node:vm";

const dir = join(dirname(fileURLToPath(import.meta.url)), "..", "js");
const run = file => vm.runInThisContext(readFileSync(file, "utf8"), { filename: file });
run(join(dir, "story.js"));
for (const f of existsSync(join(dir, "story")) ? readdirSync(join(dir, "story")).filter(f => f.endsWith(".js")).sort() : []) run(join(dir, "story", f));
const { story } = globalThis.SK;
const only = process.argv.slice(2), problems = [], warn = [];
const MOODS = new Set(["neutral", "happy", "busy", "wary", "angry", "sad", "thinking", "laugh", "proud"]);
const NOTES = "sat crypto lightning final fees volatility inflation scarcity money promise invoice border permission mining node keys backup multisig signature".split(" ");
const BLOCKS = "free anon refund offline up allin trustme double bank legal company waste screenshot lost late zero crime ban".split(" ").map(b => "bb." + b);
const PEOPLE = new Set([...story.TRADERS, "ziada", "chiso", "kito", "professor", "you", "*", ...story.VOICES]);
const NODE = new Set("say ask go end set unset learn trust sats onboard fix phone cam".split(" "));
const ROW = new Set("t go if need minTrust trust bad clear as once set".split(" "));
const flagsSet = new Set(["always"]), flagsRead = new Map();
const readNames = (text, at) => {
  if (!text) return;
  try { story.parse(text); } catch (e) { problems.push(`${at}: ${e.message}`); }
  for (const [n] of text.matchAll(/[A-Za-z_][A-Za-z0-9_.]*/g)) if (!flagsRead.has(n)) flagsRead.set(n, at);
};
let words = 0;
const given = {}, returned = {};
for (const id in story.files) {
  const file = story.files[id], mine = !only.length || only.includes(id), say = m => mine && problems.push(m);
  const nodes = file.nodes, reached = new Set(), stack = [];
  const go = (to, at) => { if (to === "end") return; if (!nodes[to]) say(`${at}: no node "${to}"`); else if (!reached.has(to)) { reached.add(to); stack.push(to); } };
  file.start.forEach((r, i) => { readNames(r.if, `${id}.start[${i}]`); go(r.go, `${id}.start[${i}]`); });
  if (file.start.at(-1).if) say(`${id}: the last start row must have no condition`);
  while (stack.length) {
    const name = stack.pop(), n = nodes[name], at = `${id}.${name}`;
    for (const k in n) if (!NODE.has(k)) say(`${at}: unknown field "${k}"`);
    n.set?.forEach(f => flagsSet.add(f));
    n.learn?.forEach(x => { if (!NOTES.includes(x)) say(`${at}: unknown note "${x}"`); flagsSet.add("knows." + x); });
    if (n.onboard) flagsSet.add("onboard." + id);
    if (n.fix) { if (!BLOCKS.includes(n.fix)) say(`${at}: unknown block "${n.fix}"`); flagsSet.add("fixed." + n.fix); }
    for (const [i, l] of (n.say || []).entries()) {
      if (l[0] === "+" || l[0] === "-") { const box = l[0] === "+" ? given : returned; if (!story.items[l[1]]) say(`${at} line ${i}: unknown item "${l[1]}"`); box[l[1]] = (box[l[1]] || 0) + 1; continue; }
      if (!PEOPLE.has(l[0])) say(`${at} line ${i}: unknown speaker "${l[0]}"`);
      if (typeof l[1] !== "string" || !l[1].trim()) say(`${at} line ${i}: no text`);
      else { words += l[1].split(/\s+/).length; if (l[1].length > 330) warn.push(`${at} line ${i}: ${l[1].length} characters`); if (/—/.test(l[1])) warn.push(`${at} line ${i}: em dash`); }
      if (l[2] && !MOODS.has(l[2]) && !(l[2] === "keep" && story.VOICES.includes(l[0]))) say(`${at} line ${i}: unknown mood "${l[2]}"`);
    }
    if (n.phone) {
      const p = n.phone, outs = { invoice: ["paid", "refused"], words: ["good", "poor"], locks: ["done"], sign: ["done"] }[p.kind];
      if (!outs) say(`${at}: unknown phone kind "${p.kind}"`); else outs.forEach(o => p[o] ? go(p[o], at) : say(`${at}: phone needs "${o}"`));
      if (p.kind === "invoice" && (!p.to || !p.for || !(p.sats > 0) || typeof p.ok !== "boolean" || (!p.ok && !p.odd))) say(`${at}: invoice needs to, for, sats, ok (and odd when not ok)`);
    }
    if (n.go) go(n.go, at);
    if ([n.ask, n.go, n.end, n.phone].filter(Boolean).length !== 1) say(`${at}: needs exactly one of ask, go, end, phone`);
    if (n.ask && !n.ask.some(r => !r.if && !r.need && !r.minTrust && !r.once && !r.clear)) say(`${at}: every choice can disappear; keep one that is always open`);
    for (const [i, r] of (n.ask || []).entries()) {
      const w = `${at} choice ${i}`;
      for (const k in r) if (!ROW.has(k)) say(`${w}: unknown field "${k}"`);
      if (!r.t || !r.go) say(`${w}: needs t and go`);
      words += (r.t || "").split(/\s+/).length;
      if (r.need && !NOTES.includes(r.need)) say(`${w}: unknown note "${r.need}"`);
      for (const b of [r.bad, r.clear]) if (b && !BLOCKS.includes(b)) say(`${w}: unknown block "${b}"`);
      if (r.bad) flagsSet.add("bad." + r.bad);
      if (r.clear) flagsSet.add("cleared." + r.clear);
      if (r.as && !story.VOICES.includes(r.as)) say(`${w}: unknown voice "${r.as}"`);
      r.set?.forEach(f => flagsSet.add(f));
      readNames(r.if, w); go(r.go, w);
    }
  }
  for (const n in nodes) if (!reached.has(n)) say(`${id}.${n}: nothing leads here`);
}
if (!only.length) for (const id in story.items) if (given[id] !== 1) problems.push(`item "${id}" is handed over in ${given[id] || 0} places`);
const partial = story.TRADERS.some(t => !story.files[t]);
for (const [n, at] of flagsRead) {
  if (/^(trust\.|count\.onboard$|sats$)/.test(n)) continue;
  if (n.startsWith("seen.")) { const [, who, ...node] = n.split("."); if (story.files[who] && !story.files[who].nodes[node.join(".")]) problems.push(`${at}: "${n}" names no node`); continue; }
  if (!flagsSet.has(n)) (partial ? warn : problems).push(`${at}: reads "${n}", which nothing sets`);
}
// Playthroughs: a wanderer who picks at random, least-taken first, until all seven are in and the finale is over.
const finish = [];
if (!partial && !problems.length) for (let run = 0; run < 24; run++) {
  let seed = 7919 * (run + 1);
  const rand = n => { seed = (Math.imul(seed, 1103515245) + 12345) >>> 0; return (seed >>> 8) % n; };
  const s = story.create(), taken = new Map(), who = Object.keys(story.files);
  let talks = 0, steps = 0;
  while (!s.has("story.done") && talks < 4000) {
    talks++;
    let node = s.begin(who[rand(who.length)]), n = 0;
    while (node && n++ < 300) {
      steps++;
      if (node.end) { s.leave(); break; }
      if (node.go) { node = s.go(node.go); continue; }
      if (node.phone) {
        const p = node.phone;
        node = s.go(p.kind === "invoice" ? (rand(2) ? p.paid : p.refused) : p.kind === "words" ? (rand(2) ? p.good : p.poor) : p.done);
        continue;
      }
      const open = s.options().filter(o => !o.locked), key = o => `${s.talking}.${s.node}.${o.i}`;
      if (!open.length) { problems.push(`${s.talking}.${s.node}: stuck with no open choice`); s.leave(); break; }
      const least = Math.min(...open.map(o => taken.get(key(o)) || 0)), pool = open.filter(o => (taken.get(key(o)) || 0) === least), pick = pool[rand(pool.length)];
      taken.set(key(pick), least + 1);
      node = s.choose(pick.i);
    }
    if (n >= 300) { problems.push(`${s.talking}.${s.node}: a conversation of 300 steps without an end`); s.leave(); }
  }
  finish.push(s.count);
  if (s.has("story.done")) for (const id in story.items) if (s.has("item." + id) !== !returned[id]) problems.push(`run ${run}: ended with item "${id}" ${returned[id] ? "still held" : "missing"}`);
  if (!s.has("story.done")) problems.push(`run ${run}: not finished after ${talks} talks; onboarded ${s.count}/7; missing ${story.TRADERS.filter(t => !s.has("onboard." + t)).map(t => `${t} (trust ${s.trust(t)})`).join(", ") || "the finale"}`);
}
console.log(`${Object.keys(story.files).length} characters, ${Object.values(story.files).reduce((n, f) => n + Object.keys(f.nodes).length, 0)} nodes, ${words} words, ${finish.length} playthroughs`);
for (const w of warn.slice(0, 60)) console.log("warn  " + w);
for (const p of [...new Set(problems)].slice(0, 80)) console.log("FAIL  " + p);
process.exit(problems.length ? 1 : 0);
