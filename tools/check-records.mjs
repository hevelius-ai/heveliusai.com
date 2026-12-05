// Records check (engineering-playbook 1.5, as updated on 5 Dec 2026): the CR-6 decision log's rows each have an id used
// nowhere else and a home; the program fails on an id cited without its row, an id used twice, or an approved row with
// no home. Run: node tools/check-records.mjs (prints the problems, exits 1 if any). tests/cr6-records.spec.mjs runs it in
// the site's checks.
//
// The forms it reads, and so its limits:
// - The decision log is the table in docs/cr-6-decisions.md: | Id | Decision | Home |.
// - A home is one or more of the work list's story ids (the first column of the table under "## 5. The stories" in
//   docs/cr-6-build-plan.md), "not building", "no build" (a decision about how we work, not about what is built) or
//   "open" (not decided yet), separated by commas.
// - A decision is cited as "decision X", "decisions X, Y and Z", "row X" or "rows X and Y" (any case, on one line), in
//   the CR-6 records and the CR-6 checks (CITING below); an option answer such as "S13-1A" or "P-A" cites row S13-1 or P
//   (a letter after a digit or a hyphen only).
//   An id written any other way is not read as a citation.
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

const root = new URL("../", import.meta.url);
const read = (p) => readFileSync(new URL(p, root), "utf8").replace(/\r\n/g, "\n");
export const CITING = ["REQUIREMENTS.md", "docs/cr-6-build-plan.md", "docs/cr-6-decisions.md", "tests/cr6.spec.mjs", "site/styles.css"];
const ID = String.raw`[A-Z][A-Za-z0-9]*(?:-[A-Za-z0-9]+)*`;
const SEP = String.raw`,[ \t]*|[ \t]+(?:and|to|or)[ \t]+`;
const HOMES = ["not building", "no build", "open"];

// The rows of the first Markdown table at or after `heading` (the heading line itself may be the table's first row).
function tableAfter(text, heading) {
  const from = text.indexOf(heading);
  if (from < 0) return null;
  const lines = text.slice(from).split("\n");
  const rows = [];
  for (const line of lines[0].startsWith("|") ? lines : lines.slice(1)) {
    if (line.startsWith("|")) rows.push(line.split("|").slice(1, -1).map((c) => c.trim()));
    else if (rows.length) break;
  }
  return rows.filter((r) => !/^-+$/.test(r[0]));
}

// The decision log's row ids.
export function decisionIds() {
  return (tableAfter(read("docs/cr-6-decisions.md"), "| Id |") || []).slice(1).map((r) => r[0]);
}

export function checkRecords(files = {}) {
  const get = (p) => files[p] ?? read(p);
  const problems = [];
  const log = tableAfter(get("docs/cr-6-decisions.md"), "| Id |");
  if (!log) return ["docs/cr-6-decisions.md: no decision table"];
  const [head, ...rows] = log;
  if (head.join("|") !== "Id|Decision|Home") problems.push(`decision table columns are "${head.join(" | ")}", not "Id | Decision | Home"`);
  const stories = (tableAfter(get("docs/cr-6-build-plan.md"), "## 5. The stories") || []).slice(1).map((r) => r[0]);
  if (!stories.length) problems.push('docs/cr-6-build-plan.md: no story table under "## 5. The stories"');
  const ids = new Map();
  for (const [id, , home = ""] of rows) {
    ids.set(id, (ids.get(id) || 0) + 1);
    if (!home) { problems.push(`row ${id}: no home`); continue; }
    for (const h of home.split(",").map((x) => x.trim())) {
      if (!HOMES.includes(h) && !stories.includes(h)) problems.push(`row ${id}: home "${h}" is not a story in the work list`);
    }
  }
  for (const [id, n] of ids) if (n > 1) problems.push(`row ${id}: id used ${n} times`);
  // An option answer cites its row, in the two forms the records use: a letter after a digit ("S13-1A" cites S13-1) or
  // after a hyphen ("P-A" cites P). Any other id is a row itself: "PB" and "HC" never stand for rows P and H.
  const known = (c) => ids.has(c) || (/\d[A-D]$/.test(c) && ids.has(c.slice(0, -1))) || (/-[A-D]$/.test(c) && ids.has(c.slice(0, -2)));
  // The keyword in any case; the ids themselves start with a capital letter (a lower-case word ends the list).
  const cite = new RegExp(String.raw`\b(?:[Dd]ecisions?|[Rr]ows?|DECISIONS?|ROWS?)[ \t]+(${ID}(?:(?:${SEP})${ID})*)`, "g");
  for (const p of CITING) {
    const text = get(p);
    for (const m of text.matchAll(cite)) {
      for (const c of m[1].split(new RegExp(SEP))) {
        if (!/^[A-Z]/.test(c) || known(c)) continue;
        problems.push(`${p}:${text.slice(0, m.index).split("\n").length}: cites ${c}, which has no row`);
      }
    }
  }
  return problems;
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  const problems = checkRecords();
  for (const p of problems) console.log(p);
  console.log(problems.length ? `${problems.length} problem(s)` : "records check: no problems");
  process.exit(problems.length ? 1 : 0);
}
