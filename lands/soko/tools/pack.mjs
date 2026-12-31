// Packs SOKO into one self-contained page: node tools/pack.mjs <out.html>. Script order comes from index.html, and the
// content policy is pinned to the inlined blocks by hash.
import { createHash } from "node:crypto";
import { gzipSync } from "node:zlib";
import { cpSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), ".."), out = process.argv[2];
if (!out) throw new Error("usage: node tools/pack.mjs <out.html>");
const read = path => readFileSync(join(root, path), "utf8").trim();
const hash = text => `'sha256-${createHash("sha256").update(text, "utf8").digest("base64")}'`;
const swap = (html, from, to) => { const next = html.replace(from, () => to); if (next === html) throw new Error(`index.html: ${from} not found`); return next; };

let html = read("index.html") + "\n";
const tag = /^[ \t]*<script src="([^"]+)"><\/script>\r?\n/gm;
const sources = [...html.matchAll(tag)].map(m => m[1]);
const css = `\n${read("style.css")}\n`;
const js = `\n${sources.map(s => `// ---- ${s} ----\n${read(s)}`).join("\n\n").replace(/<\/script/gi, "<\\/script")}\n`;
if (/<\/style/i.test(css) || js.includes("<!--")) throw new Error("a source would end its inline block early");
let first = true;
html = html.replace(tag, () => first ? (first = false, `<script>${js}</script>\n`) : "");
html = swap(html, /<link rel="stylesheet" href="[^"]+">/, `<style>${css}</style>`);
html = swap(html, "script-src 'self'", `script-src ${hash(js)}`);
html = swap(html, "style-src 'self'", `style-src ${hash(css)}`);
if (/<script\s+src=/i.test(html)) throw new Error("a script tag was not inlined");
writeFileSync(out, html);
// The sound files stay beside the page, with the script that makes the other sounds as a worker.
const beside = dirname(out); cpSync(join(root, "recordings"), join(beside, "recordings"), { recursive: true });
mkdirSync(join(beside, "js"), { recursive: true }); cpSync(join(root, "js/trades.js"), join(beside, "js/trades.js"));
console.log(`packed ${sources.length} scripts, ${(html.length / 1024).toFixed(0)} KB, ${(gzipSync(html).length / 1024).toFixed(0)} KB gzipped`);
