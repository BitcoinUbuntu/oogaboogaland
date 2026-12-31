// Turns the story files of the game into story.json: the data behind the reading page, where the whole script is one page.
// It only reads the game. Usage: node tools/script-page.mjs <path to lands/soko> <output folder> "<label>"
import { readFileSync, writeFileSync, mkdirSync, readdirSync } from "node:fs";
import { join, resolve } from "node:path";
import vm from "node:vm";

const [game, out, label = ""] = process.argv.slice(2);
if (!game || !out) { console.error('Usage: node tools/script-page.mjs <path to lands/soko> <output folder> "<label>"'); process.exit(1); }
const read = f => readFileSync(join(resolve(game), f), "utf8");
const box = vm.createContext({});
const run = f => vm.runInContext(read(f), box, { filename: f });
run("js/story.js");
for (const f of readdirSync(join(game, "js/story")).filter(f => f.endsWith(".js")).sort()) run(join("js/story", f));
const story = box.SK.story;

// Tables the player reads that live in the page code.
const ui = read("js/ui.js");
const table = name => {
  const m = ui.match(new RegExp(`const ${name} = ([\\[{][\\s\\S]*?[\\]}]);[ \\t]*\\n`));
  if (!m) throw new Error(`js/ui.js has no table ${name}`);
  return vm.runInNewContext("(" + m[1] + ")");
};
const WHO = table("WHO"), MEET = table("MEET"), VOICE = table("VOICE"), WORDS = table("WORDS"), KEEP = table("KEEP");
const PROPOSED = {
  UBUNTU: "This voice watches faces. It tells you how a person feels.",
  HYPE: "This voice loves big promises. It shouts before it thinks.",
  LEDGER: "This voice counts and checks. It is always sure of its numbers.",
  HAGGLE: "This voice knows what a thing costs, and what the seller would take.",
  FUD: "This voice is afraid of everything. Sometimes it is right.",
  LOCK: "This voice trusts nobody. It asks who holds the key.",
  STATIC: "This voice is what is left of your memory. It hears small sounds."
};

// The fixed words on the phone screens. Each is checked against js/ui.js so that a change there is noticed.
const fixed = text => {
  for (const part of text.split(/\[[^\]]*\]/)) if (part.trim().length > 3 && !ui.includes(part.trim())) console.warn("warning: phone words not found in js/ui.js: " + part.trim());
  return text;
};
const phoneScreens = p => {
  const rows = [], add = (kind, key, text) => rows.push({ kind, key, text });
  if (p.kind === "invoice") {
    add("head", "title", fixed("Lightning invoice"));
    add("field", "to", p.to); add("field", "for", p.for);
    add("plain", "amount", `Amount: ${p.sats.toLocaleString("en-GB")} ${p.sats === 1 ? "sat" : "sats"}`);
    add("plain", "fee", `Network fee: ${fixed("about 1 sat or less")}`);
    add("plain", "have", fixed("You have [your] sats. Read every line first. A payment cannot be undone.").replace("[your]", "[your number of]"));
    add("plain", "short", "If there is not enough money: " + fixed("That is not enough to pay this."));
    add("plain", "buttons", "Buttons: Refuse, Pay");
    add("sub", "paid", "After paying");
    add("plain", "sending", `Sending ${p.sats.toLocaleString("en-GB")} sats…`);
    add("plain", "reached", `Paid. ${p.sats.toLocaleString("en-GB")} sats reached ${p.to}. ` + fixed("Nobody can call it back, and that includes you."));
    if (!p.ok) { add("sub", "oddh", fixed("What was odd")); add("field", "odd", p.odd); }
    add("sub", "refused", "After refusing");
    add("plain", "refusedtext", "Refused. " + fixed(p.ok ? "Nothing left your wallet. An invoice is only a request." : "Good. Nothing left your wallet."));
    if (!p.ok) add("plain", "oddagain", "“What was odd” is shown here too.");
    add("plain", "away", "Button: " + fixed("Put the phone away"));
  } else if (p.kind === "words") {
    add("head", "title", fixed("Your twelve words"));
    add("plain", "example", fixed("Example only. Real words are never shown to anyone."));
    add("plain", "words", WORDS.join(", "));
    add("plain", "ask", fixed("Whoever has the words has the coins. Where do you keep them?"));
    KEEP.forEach((k, i) => { add("sub", "choice" + i, k.t); add("plain", "result" + i, (k.good ? "Safe. " : "Exposed. ") + k.r); });
    add("plain", "after", "After any unsafe choice: " + fixed("If this ever happens for real, make a new wallet and move the coins at once. These words were only an example."));
  } else if (p.kind === "locks") {
    add("head", "title", fixed("Two of three"));
    add("plain", "keys", "Keys: Red key, Blue key, Gold key");
    add("plain", "none", fixed("Any two of the three keys open this box. Try one."));
    add("plain", "one", fixed("One key turned, and the box stays shut. A thief with one key gets nothing. Try another."));
    add("plain", "two", fixed("Two keys, and it opens. No keyholder can empty it alone."));
    add("plain", "button", "Button: " + fixed("Now lose a key"));
    add("plain", "choose", fixed("Now something goes wrong. Choose a key to lose."));
    add("plain", "river", fixed("The [red, blue or gold key] is at the bottom of a river. Try the two that are left.").replace("The [", "The ["));
    add("plain", "onemore", fixed("One turned. One more."));
    add("plain", "open", fixed("Still open. Losing one key lost you nothing. Move the savings to three fresh keys soon, so you have a spare again."));
  } else if (p.kind === "sign") {
    add("head", "title", fixed("Sign with your key"));
    add("field", "text", p.text || "I am PoWBoT, and I am standing on this stage.");
    add("plain", "hold", fixed("Hold the button until the bar is full."));
  } else console.warn("warning: unknown phone screen " + p.kind);
  return rows;
};
const OUTCOMES = { paid: "If PoWBoT pays", refused: "If PoWBoT refuses", good: "After a safe choice", poor: "After an unsafe choice", done: "When the phone is put away" };

const TABS = ["ziada", "njeri", "vusi", "adjoa", "sunday", "graca", "mulenga", "speciose", "kito", "chiso", "professor"];
for (const id in story.files) if (!TABS.includes(id)) { console.warn(`warning: story file "${id}" is new; it is added at the end`); TABS.push(id); }
const NAMES = { ...Object.fromEntries(Object.entries(WHO).map(([k, v]) => [k, v.name])), professor: "the Professor", you: "PoWBoT" };

const records = [], words = {};
const count = (tab, ...texts) => { for (const t of texts) words[tab] = (words[tab] || 0) + String(t || "").split(/\s+/).filter(Boolean).length; };

const anchors = new Set();
for (const file of TABS) {
  const data = story.files[file];
  if (!data) continue;
  const names = Object.keys(data.nodes);

  // Every link into every scene.
  const links = Object.fromEntries(names.map(n => [n, []]));
  const link = (to, from) => { if (to && to !== "end" && links[to]) links[to].push(from); };
  data.start.forEach((r, i) => link(r.go, { type: "start", row: i }));
  for (const n of names) {
    const node = data.nodes[n];
    link(node.go, { type: "go", from: n });
    (node.ask || []).forEach((a, i) => link(a.go, { type: "answer", from: n, i }));
    if (node.phone) for (const k in OUTCOMES) link(node.phone[k], { type: "phone", from: n, k });
  }
  // A scene with exactly one way in, an answer or a "continue", is drawn inside its parent, four levels at most.
  const single = n => links[n].length === 1 && (links[n][0].type === "go" || links[n][0].type === "answer") ? links[n][0].from : null;
  const depth = {};
  const place = (n, seen = new Set()) => {
    if (n in depth) return depth[n];
    const parent = single(n);
    if (!parent || seen.has(n)) return depth[n] = 0;
    seen.add(n);
    const d = place(parent, seen);
    if (n in depth) return depth[n]; // placed while going round a loop
    return depth[n] = d >= 4 ? 0 : d + 1;
  };
  names.forEach(n => place(n));
  // Anything a loop left with no top-level scene above it goes to the top.
  const reachesTop = n => { const seen = new Set(); while (depth[n] > 0) { if (seen.has(n)) return false; seen.add(n); n = single(n); } return true; };
  for (const n of names) if (!reachesTop(n)) depth[n] = 0;

  // Section headings from the source text, in front of the scene that follows them.
  const source = read(`js/story/${file}.js`).split("\n");
  const heading = {};
  let pending = [];
  for (const line of source) {
    let m = line.match(/^\s*\/\/ ----\s*(.*?)[\s-]*$/);
    if (m) { pending.push(m[1].replace(/\s*\([^)]*\.js[^)]*\)/g, "").replace(/`/g, "'")); continue; }
    m = line.match(/^\s*["']?([A-Za-z0-9_]+)["']?\s*:\s*\{/);
    if (m && data.nodes[m[1]] && !(m[1] in heading)) { heading[m[1]] = pending; pending = []; }
  }
  if (Object.keys(heading).length !== names.length) console.warn(`warning: ${file}: ${names.length - Object.keys(heading).length} scenes not found in the source text`);

  records.push({ t: "start", file, rows: data.start.map(r => ({ if: r.if || null, go: r.go })) });
  let carried = [];
  for (const n of names) {
    carried.push(...(heading[n] || []));
    const node = data.nodes[n], anchor = `${file}-${n.replace(/_/g, "-")}`;
    if (anchors.has(anchor)) throw new Error("Two scenes share the address " + anchor);
    anchors.add(anchor);
    const top = depth[n] === 0;
    if (top) { for (const title of carried) records.push({ t: "section", file, title }); carried = []; }
    const rec = { t: "scene", file, name: n, anchor, top, from: links[n] };
    for (const k of ["say", "ask", "go", "end", "set", "unset", "learn", "trust", "sats", "onboard", "fix", "cam"]) if (node[k] !== undefined) rec[k] = node[k];
    if (node.phone) rec.phone = { kind: node.phone.kind, ok: node.phone.ok, screens: phoneScreens(node.phone), outcomes: Object.keys(OUTCOMES).filter(k => node.phone[k]).map(k => ({ k, label: OUTCOMES[k], go: node.phone[k] })) };
    records.push(rec);
    for (const l of node.say || []) if (l[0] !== "+" && l[0] !== "-") count(file, l[1]);
    for (const a of node.ask || []) count(file, a.t);
    for (const s of rec.phone?.screens || []) count(file, s.text);
  }
}

for (const n of Object.values(story.notes)) { records.push({ t: "note", id: n.id, title: n.title, text: n.text, hint: n.hint, from: n.from }); count("notebook", n.title, n.text, n.hint); }
for (const b of Object.values(story.blocks)) { records.push({ t: "claim", id: b.id, claim: b.claim, lead: b.lead, fixed: b.fixed, why: b.why, to: b.to, by: b.by }); count("notebook", b.claim, b.lead, b.fixed, b.why); }
for (const i of Object.values(story.items)) { records.push({ t: "item", id: i.id, name: i.name, text: i.text, from: i.from }); count("things", i.name, i.text); }
for (const id of Object.keys(PROPOSED)) {
  if (!MEET[id]) continue;
  records.push({ t: "voice", id, name: VOICE[id].name, ink: VOICE[id].ink, job: MEET[id].job, text: MEET[id].text, proposed: PROPOSED[id] });
  count("voices", MEET[id].job, MEET[id].text, PROPOSED[id]);
}
for (const id in MEET) if (!PROPOSED[id]) console.warn("warning: a voice has no proposed card: " + id);

const design = read("DESIGN.md").match(/^## The story on one page\s*\n([\s\S]*?)(?=^## )/m)?.[1].trim() || "";
const people = Object.fromEntries(Object.entries(WHO).map(([id, w]) => [id, { name: NAMES[id], role: w.role || "", ink: w.ink }]));
for (const id in VOICE) people[id] = { name: VOICE[id].name, ink: VOICE[id].ink, voice: true };
records.unshift({ t: "meta", label, words, design, people, traders: [...story.TRADERS], tabs: TABS.filter(f => story.files[f]) });

mkdirSync(out, { recursive: true });
writeFileSync(join(out, "story.json"), "[\n" + records.map(r => JSON.stringify(r)).join(",\n") + "\n]\n");
console.log(`story.json: ${records.length} records, ${Object.values(words).reduce((a, b) => a + b, 0)} words`);
