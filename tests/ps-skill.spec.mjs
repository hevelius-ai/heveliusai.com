// The project skill (decision PS): .claude/skills/heveliusai-com/SKILL.md holds this repository's facts for every new
// session. These checks keep it from going stale: every npm script and verb, workflow, repository file and decision
// row it names exists here (not command flags or program words), and it stays short enough to load in full (the agreed "under about 3,000 tokens").
import { readFileSync, existsSync } from "node:fs";
import { test, expect } from "@playwright/test";
import { decisionIds } from "../tools/check-records.mjs";

const root = new URL("../", import.meta.url);
const SKILL = ".claude/skills/heveliusai-com/SKILL.md";
const skill = () => readFileSync(new URL(SKILL, root), "utf8").replace(/\r\n/g, "\n");
// The text of every code span (`...`), where the skill writes commands and paths.
const spans = () => [...skill().matchAll(/`([^`\n]+)`/g)].map((m) => m[1]);
const ID = String.raw`[A-Z][A-Za-z0-9]*(?:-[A-Za-z0-9]+)*`;

test("PS-1: the project skill exists, with its name and a description", () => {
  expect(existsSync(new URL(SKILL, root)), SKILL).toBe(true);
  const front = skill().match(/^---\n([\s\S]*?)\n---\n/);
  expect(front, "front matter").not.toBeNull();
  expect(front[1]).toMatch(/^name: heveliusai-com$/m);
  expect(front[1]).toMatch(/^description: .{40,}$/m);
});

test("PS-2: every npm and gh command it names exists: an npm script or npm's own ci and test, a workflow file", () => {
  const scripts = Object.keys(JSON.parse(readFileSync(new URL("package.json", root), "utf8")).scripts);
  const npm = [...skill().matchAll(/\bnpm ([a-z-]+)(?: ([a-z-]+))?/g)];
  expect(npm.length).toBeGreaterThan(5);
  for (const [all, verb, name] of npm) {
    if (verb === "run") expect(scripts, all).toContain(name);
    else expect(["ci", "test"], all).toContain(verb);
  }
  const workflows = [...skill().matchAll(/\bgh workflow run (\S+)/g)].map((m) => m[1]);
  expect(workflows.length).toBeGreaterThan(0);
  for (const w of workflows) expect(existsSync(new URL(`.github/workflows/${w}`, root)), `gh workflow run ${w}`).toBe(true);
});

test("PS-3: every repository file or folder it names exists, anywhere in a code span (node and npx commands included)", () => {
  const paths = spans().flatMap((s) => [...s.matchAll(/(?:^|\s)((?:site|docs|tools|tests|\.github)\/[^\s<>*`]*)/g)].map((m) => m[1]));
  expect(paths.length).toBeGreaterThan(15);
  for (const p of paths) expect(existsSync(new URL(p, root)), p).toBe(true);
  // Each node or npx command names a file this check reads.
  for (const s of spans()) if (/^(?:node|npx playwright test) /.test(s)) expect(s, s).toMatch(/ (?:tools|tests)\//);
});

test("PS-4: every decision row it names, as row X or decision X, is in the decision log", () => {
  const ids = new Set(decisionIds());
  const named = [...skill().matchAll(new RegExp(String.raw`\b(?:rows?|decisions?) (${ID}(?:(?:, | and )${ID})*)`, "g"))]
    .flatMap((m) => m[1].split(/, | and /));
  expect(named.length).toBeGreaterThan(15);
  for (const id of named) expect(ids.has(id), `row ${id}`).toBe(true);
});

test("PS-5: it stays short: at most 12,000 characters (about 3,000 tokens)", () => {
  expect(skill().length).toBeLessThanOrEqual(12000);
});
