// The story engine: flags, trust, notes and bad blocks, and the walk through one conversation at a time. Pure state, no
// page: it runs unchanged in Node, where tools/check-story.mjs plays the whole game with it. Story files hand it plain
// data (DESIGN.md, Story file format); conditions are parsed once by a small reader, never evaluated as code.
(() => {
  "use strict";
  const root = typeof window === "undefined" ? globalThis : window;
  const SK = root.SK = root.SK || {};

  const TRADERS = ["njeri", "vusi", "adjoa", "sunday", "graca", "mulenga", "speciose"];
  const TRUST_START = { njeri: 2, vusi: 2, adjoa: 1, sunday: 0, graca: 2, mulenga: 1, speciose: 1 };
  const VOICES = ["LEDGER", "HAGGLE", "UBUNTU", "LOCK", "HYPE", "FUD", "STATIC"];
  // One new voice at a time. The prologue brings in three; the others wait for their turn, and never two in one conversation.
  const TURN = { HAGGLE: "story.awake", FUD: "story.awake && voice.HAGGLE && count.heard >= 1", LOCK: "count.onboard >= 1", STATIC: "count.onboard >= 2" };
  const TRUST_MAX = 5, SATS_START = 21000, SAVE_VERSION = 1;

  const files = Object.create(null), notes = Object.create(null), blocks = Object.create(null), items = Object.create(null);
  const add = (id, file) => { files[id] = file; };
  const addNotes = rows => { for (const id in rows) notes[id] = { id, ...rows[id] }; };
  const addBlocks = rows => { for (const id in rows) blocks[id] = { id, ...rows[id] }; };

  const addItems = rows => { for (const id in rows) items[id] = { id, ...rows[id] }; };

  // Conditions: names, numbers, ! && || ( ) and the six comparisons.
  const parsed = new Map();
  const TOKEN = /\s*(&&|\|\||>=|<=|==|!=|[!()<>]|\d+|[A-Za-z_][A-Za-z0-9_.]*)/y;
  const parse = text => {
    if (parsed.has(text)) return parsed.get(text);
    const tokens = [];
    TOKEN.lastIndex = 0;
    while (TOKEN.lastIndex < text.trimEnd().length) {
      const at = TOKEN.lastIndex, m = TOKEN.exec(text);
      if (!m) throw new Error(`Bad condition "${text}" at ${at}`);
      tokens.push(m[1]);
    }
    let i = 0;
    const primary = () => {
      const t = tokens[i++];
      if (t === "(") { const e = or(); if (tokens[i++] !== ")") throw new Error(`Unclosed "(" in "${text}"`); return e; }
      if (t === "!") { const e = primary(); return s => !e(s); }
      if (t === undefined || /^[^A-Za-z0-9_]/.test(t)) throw new Error(`Bad condition "${text}"`);
      if (/^\d/.test(t)) { const n = +t; return () => n; }
      return s => s.read(t);
    };
    const compare = () => {
      const a = primary(), op = tokens[i];
      if (!/^(>=|<=|==|!=|<|>)$/.test(op || "")) return a;
      i++;
      const b = primary();
      if (op === ">=") return s => a(s) >= b(s);
      if (op === "<=") return s => a(s) <= b(s);
      if (op === "==") return s => a(s) == b(s);
      if (op === "!=") return s => a(s) != b(s);
      return op === "<" ? s => a(s) < b(s) : s => a(s) > b(s);
    };
    const and = () => { let e = compare(); while (tokens[i] === "&&") { i++; const l = e, r = compare(); e = s => l(s) && r(s); } return e; };
    const or = () => { let e = and(); while (tokens[i] === "||") { i++; const l = e, r = and(); e = s => l(s) || r(s); } return e; };
    const e = or();
    if (i < tokens.length) throw new Error(`Bad condition "${text}"`);
    parsed.set(text, e);
    return e;
  };

  const clampTrust = n => Math.max(0, Math.min(TRUST_MAX, n));

  const create = saved => {
    const flags = new Set(saved?.flags), trust = { ...TRUST_START, ...saved?.trust };
    const listeners = new Set();
    let sats = saved?.sats ?? SATS_START, talk = null;

    // A save from before a thing could be carried: whoever is past that moment has it.
    if (saved) for (const id in items) { const i = items[id]; if (flags.has(i.since) && !flags.has(i.until) && !flags.has("gave." + id)) flags.add("item." + id); }

    const emit = (type, id, amount = 0) => { for (const fn of listeners) fn(type, id, amount); };
    const onboarded = () => { let n = 0; for (const id of TRADERS) if (flags.has("onboard." + id)) n++; return n; };
    const state = {
      read(name) {
        if (name === "sats") return sats;
        if (name === "count.onboard") return onboarded();
        if (name === "count.heard") return TRADERS.filter(id => flags.has(id + ".crypto")).length;
        if (name.startsWith("trust.")) return trust[name.slice(6)] ?? 0;
        return flags.has(name);
      }
    };
    const test = text => !text || !!parse(text)(state);
    const setFlag = name => {
      if (flags.has(name)) return;
      flags.add(name);
      emit("flag", name);
    };
    const learn = id => {
      if (flags.has("knows." + id)) return;
      flags.add("knows." + id);
      emit("note", id);
    };
    const addTrust = (who, n) => {
      if (!(who in trust) || !n) return;
      const before = trust[who];
      trust[who] = clampTrust(before + n);
      if (trust[who] !== before) emit("trust", who, trust[who] - before);
    };
    const openBlock = id => {
      if (flags.has("bad." + id) || flags.has("cleared." + id)) return;
      flags.add("bad." + id);
      emit("bad", id);
    };
    const fixBlock = id => {
      if (!flags.has("bad." + id) || flags.has("fixed." + id)) return;
      flags.add("fixed." + id);
      emit("fixed", id);
    };
    const clearBlock = id => {
      flags.delete("bad." + id); flags.delete("fixed." + id);
      flags.add("cleared." + id);
      emit("cleared", id);
    };

    // Who may speak in this node: a voice nobody has met stays silent until its turn. `meet` names the one that is new.
    // A line marked "keep" says something the player needs, so Ledger says it while its own voice is still unknown.
    const voiced = node => {
      const all = onboarded() === TRADERS.length || !flags.has("story.awake");
      let meet = null;
      const known = v => {
        if (!VOICES.includes(v) || flags.has("voice." + v)) return true;
        if (!all && (talk.met || !test(TURN[v]))) return false;
        flags.add("voice." + v); talk.met = v; meet ||= v;
        return true;
      };
      const say = (node.say || []).flatMap(l => known(l[0]) ? [l[2] === "keep" ? [l[0], l[1]] : l] : l[2] === "keep" ? [["LEDGER", l[1]]] : []);
      for (const r of node.ask || []) if (r.as && test(r.if)) known(r.as);
      return { ...node, say: hands(say), meet };
    };

    // ["+", item] and ["-", item]: a thing changes hands once. Lines that no longer apply are left out.
    const hands = say => say.filter(([sign, id]) => {
      if (sign !== "+" && sign !== "-") return true;
      const held = flags.has("item." + id);
      if (sign === "+" ? held || flags.has("gave." + id) : !held) return false;
      if (sign === "+") flags.add("item." + id); else { flags.delete("item." + id); flags.add("gave." + id); }
      return true;
    });

    // One entry into a node: its effects happen once per entry, then its lines are read out by the page.
    const enter = name => {
      if (name === "end") { const who = talk.who; talk = null; emit("end", who); return null; }
      const file = files[talk.who], node = file.nodes[name];
      if (!node) throw new Error(`${talk.who} has no node "${name}"`);
      talk.node = name;
      node.set?.forEach(setFlag);
      node.unset?.forEach(f => flags.delete(f));
      flags.add(`seen.${talk.who}.${name}`);
      node.learn?.forEach(learn);
      if (node.trust) addTrust(talk.who, node.trust);
      if (node.sats) { sats = Math.max(0, sats + node.sats); emit("sats", "", node.sats); }
      if (node.fix) fixBlock(node.fix);
      if (node.onboard && !flags.has("onboard." + talk.who)) { flags.add("onboard." + talk.who); emit("onboard", talk.who, onboarded()); }
      return voiced(node);
    };
    const optionKey = (who, node, i) => `took.${who}.${node}.${i}`;
    // What may be chosen now: hidden rows are left out, rows that need something are shown with `locked` saying what.
    const options = () => {
      const node = files[talk.who].nodes[talk.node], out = [];
      (node.ask || []).forEach((row, i) => {
        if (!test(row.if) || row.as && !flags.has("voice." + row.as)) return;
        if (row.once && flags.has(optionKey(talk.who, talk.node, i))) return;
        if (row.clear && !(flags.has("bad." + row.clear) && flags.has("fixed." + row.clear))) return;
        let locked = null;
        if (row.need && !flags.has("knows." + row.need)) locked = { note: row.need };
        else if (row.minTrust && trust[talk.who] < row.minTrust) locked = { trust: row.minTrust };
        out.push({ i, text: row.t, voice: row.as || null, seen: flags.has(`seen.${talk.who}.${row.go}`), need: row.need || null, locked });
      });
      return out;
    };

    return {
      get talking() { return talk && talk.who; },
      get node() { return talk && talk.node; },
      get sats() { return sats; },
      get count() { return onboarded(); },
      trust: id => trust[id] ?? 0,
      has: name => flags.has(name),
      test, learn, setFlag,
      on(fn) { listeners.add(fn); return () => listeners.delete(fn); },
      // Opens a conversation: returns its first node, or null when nobody is home.
      begin(who) {
        const file = files[who];
        const row = file?.start.find(r => test(r.if));
        if (!row) return null;
        talk = { who, node: null, from: { flags: new Set(flags), trust: { ...trust }, sats } };
        return enter(row.go);
      },
      options,
      // Takes option `i` of the current node.
      choose(i) {
        const row = files[talk.who].nodes[talk.node].ask[i];
        flags.add(optionKey(talk.who, talk.node, i));
        row.set?.forEach(setFlag);
        if (row.trust) addTrust(talk.who, row.trust);
        if (row.bad) openBlock(row.bad);
        if (row.clear) clearBlock(row.clear);
        return enter(row.go);
      },
      go: name => enter(name),
      pay(amount) { sats = Math.max(0, sats - amount); emit("sats", "", -amount); },
      leave() { if (talk) enter("end"); },
      // Walks off in the middle: all is as it was before the first word, so it can start again. Voices already met stay met.
      walkOff() {
        if (!talk) return;
        const { from } = talk, back = from.sats - sats;
        for (const f of [...flags]) if (!from.flags.has(f) && !f.startsWith("voice.")) flags.delete(f);
        for (const f of from.flags) flags.add(f);
        Object.assign(trust, from.trust); sats = from.sats;
        if (back) emit("sats", "", back);
        enter("end");
      },
      save: () => ({ version: SAVE_VERSION, flags: [...flags], trust: { ...trust }, sats }),
      notes: () => Object.values(notes).filter(n => flags.has("knows." + n.id)),
      voices: () => VOICES.filter(v => flags.has("voice." + v)),
      items: () => Object.values(items).filter(i => flags.has("item." + i.id)),
      blocks: () => Object.values(blocks).filter(b => flags.has("bad." + b.id) || flags.has("cleared." + b.id))
        .map(b => ({ ...b, state: flags.has("cleared." + b.id) ? "cleared" : flags.has("fixed." + b.id) ? "fixed" : "open" }))
    };
  };

  // A save is the visitor's own file: take only what has the right shape.
  const readSave = text => {
    try {
      const s = JSON.parse(text);
      if (s?.version !== SAVE_VERSION || !Array.isArray(s.flags)) return null;
      const trust = {};
      for (const id of TRADERS) if (Number.isInteger(s.trust?.[id])) trust[id] = clampTrust(s.trust[id]);
      return { flags: s.flags.filter(f => typeof f === "string").slice(0, 5000), trust, sats: Number.isInteger(s.sats) && s.sats >= 0 ? s.sats : SATS_START };
    } catch { return null; }
  };

  SK.story = { TRADERS, VOICES, TRUST_MAX, files, notes, blocks, items, add, addNotes, addBlocks, addItems, create, parse, readSave };
})();
