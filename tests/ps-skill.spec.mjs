// The project skill (decision PS): .claude/skills/heveliusai-com/SKILL.md holds this repository's facts for every new
// session. These checks keep it from going stale: every command, file and decision row it names exists here, and it
// stays short enough to load in full.
import { readFileSync, existsSync } from "node:fs";
import { test, expect } from "@playwright/test";
import { decisionIds } from "../tools/check-records.mjs";

const root = new URL("../", import.meta.url);
const SKILL = ".claude/skills/heveliusai-com/SKILL.md";
const skill = () => readFileSync(new URL(SKILL, root), "utf8").replace(/\r\n/g, "\n");

test("PS-1: the project skill exists, with its name and a description", () => {
  expect(existsSync(new URL(SKILL, root)), SKILL).toBe(true);
  const front = skill().match(/^---\n([\s\S]*?)\n---\n/);
  expect(front, "front matter").not.toBeNull();
  expect(front[1]).toMatch(/^name: heveliusai-com$/m);
  expect(front[1]).toMatch(/^description: .{40,}$/m);
});

test("PS-2: every npm command it names is a script in package.json", () => {
  const scripts = Object.keys(JSON.parse(readFileSync(new URL("package.json", root), "utf8")).scripts);
  const named = [...skill().matchAll(/npm run ([a-z-]+)/g)].map((m) => m[1]);
  expect(named.length).toBeGreaterThan(3);
  for (const n of named) expect(scripts, `npm run ${n}`).toContain(n);
});

test("PS-3: every repository file or folder it names exists", () => {
  const paths = [...skill().matchAll(/`((?:site|docs|tools|tests|\.github)\/[^`\s<>*]*)`/g)].map((m) => m[1]);
  expect(paths.length).toBeGreaterThan(10);
  for (const p of paths) expect(existsSync(new URL(p, root)), p).toBe(true);
});

test("PS-4: every decision row it names is in the decision log", () => {
  const ids = new Set(decisionIds());
  const named = [...skill().matchAll(/\brows? ([A-Z][A-Za-z0-9]*(?:-[A-Za-z0-9]+)*(?:(?:, | and )[A-Z][A-Za-z0-9]*(?:-[A-Za-z0-9]+)*)*)/g)]
    .flatMap((m) => m[1].split(/, | and /));
  expect(named.length).toBeGreaterThan(5);
  for (const id of named) expect(ids.has(id), `row ${id}`).toBe(true);
});

test("PS-5: it stays short: at most 14,000 characters (about 3,500 tokens)", () => {
  expect(skill().length).toBeLessThanOrEqual(14000);
});
