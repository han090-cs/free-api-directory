#!/usr/bin/env node
// Checks the official link of every entry in index.html, then rewrites
// `var UNREACHABLE = {...}` and `var LAST_CHECKED = "..."` in place.
// Entries still marked `nw:1` ("new, not verified") graduate once they have been checked.
//
//   node scripts/check-links.mjs              # real check (needs network)
//   node scripts/check-links.mjs --self-test  # no network; fakes results to test the rewrite logic
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import vm from "node:vm";

const FILE = new URL("../index.html", import.meta.url);
const SELF_TEST = process.argv.includes("--self-test");
const CONCURRENCY = 12;
const UA = "Mozilla/5.0 (compatible; FreeAPIDirectoryLinkCheck/1.0)";
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

let html = fs.readFileSync(FILE, "utf8");
const script = [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map((m) => m[1]).find((x) => x.includes("var DATA ="));
const ctx = {};
vm.createContext(ctx);
vm.runInContext(script.slice(0, script.indexOf("var tryState")), ctx);
const DATA = ctx.DATA;
const before = ctx.UNREACHABLE || {};

async function request(url, method) {
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), 20000);
  try {
    const res = await fetch(url, { method, redirect: "follow", signal: ctrl.signal, headers: { "User-Agent": UA, Accept: "*/*" } });
    if (res.body) res.body.cancel().catch(() => {});
    return { status: res.status };
  } catch (e) {
    return { error: String((e && e.cause && e.cause.code) || (e && e.name) || e) };
  } finally {
    clearTimeout(timer);
  }
}

// "Unreachable" = HTTP 404/410, or no response at all (DNS failure, refused, timeout).
// Everything else (403, 429, 5xx, ...) counts as reachable: it may just be bot-blocking.
async function check(entry, index) {
  if (SELF_TEST) return { dead: index % 40 === 0 };
  let r = await request(entry.u, "HEAD");
  if (r.error || r.status >= 400) r = await request(entry.u, "GET");
  if (r.error) { await sleep(2000); r = await request(entry.u, "GET"); }
  return { dead: Boolean(r.error) || r.status === 404 || r.status === 410, status: r.status, error: r.error };
}

const results = new Array(DATA.length);
let next = 0;
await Promise.all(Array.from({ length: CONCURRENCY }, async () => {
  while (next < DATA.length) {
    const i = next++;
    results[i] = await check(DATA[i], i);
  }
}));

const after = {};
DATA.forEach((x, i) => { if (results[i].dead) after[x.n] = 1; });
const newlyDead = Object.keys(after).filter((n) => !before[n]);
const recovered = Object.keys(before).filter((n) => !after[n]);
const graduated = DATA.filter((x) => x.nw).map((x) => x.n);
const today = new Date().toISOString().slice(0, 10);

html = html.replace(/var UNREACHABLE = \{[^\n]*\};/, () => "var UNREACHABLE = " + JSON.stringify(after) + ";");
html = html.replace(/var LAST_CHECKED = "[^"]*";/, () => 'var LAST_CHECKED = "' + today + '";');
for (const name of graduated) {
  const start = html.indexOf("n:" + JSON.stringify(name));
  const end = html.indexOf("\n          d:", start);
  if (start < 0 || end < 0) continue;
  html = html.slice(0, start) + html.slice(start, end).replace(" nw:1,", "") + html.slice(end);
}
fs.writeFileSync(FILE, html);

const list = (a) => (a.length ? a.map((n) => "- " + n).join("\n") : "_none_");
const report = [
  "## Link check " + today + (SELF_TEST ? " (self-test, fake results)" : ""),
  "", "Checked **" + DATA.length + "** links — **" + Object.keys(after).length + "** unreachable.",
  "", "### Newly unreachable", list(newlyDead), "", "### Back online", list(recovered),
  "", "### New entries now verified", list(graduated),
  "", "_Unreachable = HTTP 404/410 or no response. Bot-blocking can cause false alarms, so review before merging._",
].join("\n");
const out = path.join(process.env.RUNNER_TEMP || os.tmpdir(), "link-report.md");
fs.writeFileSync(out, report);
if (process.env.GITHUB_STEP_SUMMARY) fs.appendFileSync(process.env.GITHUB_STEP_SUMMARY, report + "\n");
console.log(report);
console.log("\nReport written to " + out);
