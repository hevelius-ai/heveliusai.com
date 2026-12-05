// The CR-6 records (engineering-playbook 1.5 and engineering-build-loop 2.1, as updated on 5 Dec 2026; the owner, 5 Dec
// 2026: "apply only what in the skills", row RR). The program is tools/check-records.mjs; its forms and limits are in its
// header. The second test shows on made-up records that it catches each of the three faults.
import { readFileSync } from "node:fs";
import { test, expect } from "@playwright/test";
import { checkRecords, decisionIds } from "../tools/check-records.mjs";
import { PAGES, VIEWPORT, pageText, lineDiff } from "../tools/design-text.mjs";
import { LOOK_WIDTHS, pageLooks, compareLooks } from "../tools/design-looks.mjs";

const json = (p) => JSON.parse(readFileSync(new URL(`../${p}`, import.meta.url), "utf8"));

// engineering-build-loop 2.10: the approved design is a built mock-up, so a program compares it with the build and every
// difference names a decision row. The mock-up's words are in docs/cr-6-design-text.json (tools/make-design-text.mjs);
// every difference, with its row, is in docs/cr-6-design-differences.json. The check fails on a difference not listed,
// a listed difference no longer there, or a row that does not exist; and it fails if it read no words.
test("RR-3: every difference between the approved mock-up's words and the built site's names a decision row", async ({ page }) => {
  const design = json("docs/cr-6-design-text.json");
  const listed = json("docs/cr-6-design-differences.json");
  const ids = new Set(decisionIds());
  expect(Object.keys(design.pages)).toEqual(PAGES);
  for (const d of listed) for (const r of d.row.split(",").map((x) => x.trim())) expect(ids.has(r), `row ${r} (${d.page})`).toBe(true);
  await page.setViewportSize(VIEWPORT);
  await page.emulateMedia({ colorScheme: "light" });
  const found = [];
  for (const p of PAGES) {
    await page.goto(p);
    const lines = await page.evaluate(pageText);
    expect(lines.length, `${p}: words read`).toBeGreaterThan(20);
    const { missing, added } = lineDiff(design.pages[p], lines);
    for (const text of missing) found.push({ page: p, change: "missing", text });
    for (const text of added) found.push({ page: p, change: "added", text });
  }
  const key = (d) => `${d.page} ${d.change}: ${d.text}`;
  const words = listed.filter((d) => d.change !== "look");
  expect(found.map(key).filter((k) => !words.some((d) => key(d) === k)), "differences with no row").toEqual([]);
  expect(words.map(key).filter((k) => !found.some((d) => key(d) === k)), "listed differences no longer there").toEqual([]);
});

// engineering-build-loop 2.10, the looks: every displayed element's size, place across, font, colours and, for a
// drawing, its markup, at 1440 and 390px, against the approved mock-up's (docs/cr-6-design-looks.json); every
// difference is listed with its row in docs/cr-6-design-differences.json (change "look"). Fails on a difference not
// listed, a listed one no longer there, a row that does not exist, or a page where it read no elements.
test("RR-4: every look difference between the approved mock-up and the built site names a decision row, at 1440 and 390px", async ({ page }) => {
  const snap = json("docs/cr-6-design-looks.json");
  const listed = json("docs/cr-6-design-differences.json").filter((d) => d.change === "look");
  const ids = new Set(decisionIds());
  for (const d of listed) for (const r of d.row.split(",").map((x) => x.trim())) expect(ids.has(r), `row ${r} (${d.page})`).toBe(true);
  await page.emulateMedia({ colorScheme: "light" });
  const key = (d) => `${d.width} ${d.page} ${d.key} [${d.props.join(",")}]`;
  const found = [];
  for (const [width, height] of LOOK_WIDTHS) {
    await page.setViewportSize({ width, height });
    for (const p of PAGES) {
      await page.goto(p);
      await page.evaluate(() => document.fonts.ready);
      const got = await page.evaluate(pageLooks);
      expect(got.length, `${width} ${p}: elements read`).toBeGreaterThan(50);
      for (const d of compareLooks(snap.looks[width][p], got)) found.push({ width, page: p, key: d.key, props: d.props });
    }
  }
  expect(found.map(key).filter((k) => !listed.some((d) => key(d) === k)), "look differences with no row").toEqual([]);
  expect(listed.map(key).filter((k) => !found.some((d) => key(d) === k)), "listed look differences no longer there").toEqual([]);
});

test("RR-1: every decision row has an id used once and a home in the work list, and every cited id has its row", () => {
  expect(checkRecords()).toEqual([]);
});

test("RR-2: the records check catches an id cited without its row, an id used twice and a row with no home", () => {
  const plan = "## 5. The stories\n\n| Story | What |\n| --- | --- |\n| S1 | Header |\n\n## 6. Next\n";
  const log = "| Id | Decision | Home |\n| --- | --- | --- |\n| A | First. | S1 |\n| A | Again. | S1 |\n| B | No home. | |\n| C | Elsewhere. | S9 |\n"
    + "| P | Ok. | S1 |\n| H | Ok. | S1 |\n| S2-1 | Ok. | S1 |\n";
  // "PB" and "HC" are rows of their own, not answers to rows P and H; "P-A" and "S2-1B" are answers to P and S2-1.
  const files = { "docs/cr-6-build-plan.md": plan, "docs/cr-6-decisions.md": log, "docs/x": "",
    "REQUIREMENTS.md": "As decision Z says, and decisions A and C1A.\nDecision PB and row HC; decisions P-A and S2-1B." };
  for (const p of ["tests/cr6.spec.mjs", "tests/cr6-records.spec.mjs", "site/styles.css"]) files[p] = "";
  expect(checkRecords(files).sort()).toEqual([
    "REQUIREMENTS.md:1: cites C1A, which has no row",
    "REQUIREMENTS.md:1: cites Z, which has no row",
    "REQUIREMENTS.md:2: cites HC, which has no row",
    "REQUIREMENTS.md:2: cites PB, which has no row",
    "row A: id used 2 times",
    "row B: no home",
    'row C: home "S9" is not a story in the work list',
  ]);
});
