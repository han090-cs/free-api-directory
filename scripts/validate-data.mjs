#!/usr/bin/env node
// Validates the catalog inside index.html. Exit code 1 if anything is wrong.
//   node scripts/validate-data.mjs
import fs from "node:fs";
import vm from "node:vm";

const html = fs.readFileSync(new URL("../index.html", import.meta.url), "utf8");
const script = [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map((m) => m[1]).find((x) => x.includes("var DATA ="));
if (!script) { console.error("Could not find the app script in index.html"); process.exit(1); }
const ctx = {};
vm.createContext(ctx);
vm.runInContext(script.slice(0, script.indexOf("function t(k, v)")), ctx);
const { CATS, DATA, TRY_ENDPOINTS, UNREACHABLE, EN_TEXT } = ctx;

const errors = [];
const warnings = [];
const err = (m) => errors.push(m);
const warn = (m) => warnings.push(m);
const catIds = new Set(CATS.map((c) => c.id));
if (catIds.size !== CATS.length) err("CATS: duplicate category id");
CATS.forEach((c) => { if (!c.id || !c.label) err("CATS: entry without id/label: " + JSON.stringify(c)); });

const names = new Map();
DATA.forEach((x, i) => {
  const where = "DATA[" + i + "] " + JSON.stringify(x.n);
  if (!x.n || typeof x.n !== "string") return err(where + ": missing name (n)");
  if (names.has(x.n)) err(where + ": duplicate name");
  names.set(x.n, x);
  if (!catIds.has(x.c)) err(where + ": unknown category " + JSON.stringify(x.c));
  if (!["none", "key", "acct"].includes(x.k)) err(where + ': k must be "none", "key" or "acct"');
  for (const f of ["d", "q", "u"]) if (typeof x[f] !== "string" || !x[f].trim()) err(where + ": missing " + f);
  if (typeof x.u === "string" && !/^https?:\/\/\S+$/.test(x.u)) err(where + ": u is not a valid http(s) URL");
  if (x.u && x.u.startsWith("http://")) warn(where + ": http:// link — use https:// if the site supports it");
});
for (const n of Object.keys(TRY_ENDPOINTS)) {
  const x = names.get(n);
  if (!x) err("TRY_ENDPOINTS: no entry named " + JSON.stringify(n));
  else if (x.k !== "none") err("TRY_ENDPOINTS: " + JSON.stringify(n) + " needs k:\"none\" to be tried in the browser");
  if (!/^https:\/\//.test(TRY_ENDPOINTS[n] || "")) err("TRY_ENDPOINTS: " + JSON.stringify(n) + " must be an https URL");
}
for (const n of Object.keys(EN_TEXT)) {
  if (!names.has(n)) err("EN_TEXT: no entry named " + JSON.stringify(n));
  const e = EN_TEXT[n];
  if (!e || typeof e.d !== "string" || typeof e.q !== "string") err("EN_TEXT: " + JSON.stringify(n) + " needs d and q strings");
}
for (const n of Object.keys(UNREACHABLE)) if (!names.has(n)) err("UNREACHABLE: no entry named " + JSON.stringify(n));

if (warnings.length) console.warn(warnings.length + " warning(s) (not blocking):\n- " + warnings.join("\n- ") + "\n");
if (errors.length) {
  console.error(errors.length + " problem(s):\n- " + errors.join("\n- "));
  process.exit(1);
}
console.log("OK — " + DATA.length + " entries, " + CATS.length + " categories, " + Object.keys(TRY_ENDPOINTS).length + " try-endpoints, " + Object.keys(EN_TEXT).length + " English texts.");
