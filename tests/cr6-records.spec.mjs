// The CR-6 records (engineering-playbook 1.5 and engineering-build-loop 2.1 and 2.10, as updated on 5 Dec 2026; the owner,
// 5 Dec 2026: "apply only what in the skills", row RR). The records program is tools/check-records.mjs; its forms and
// limits are in its header. RR-2 shows on made-up records that it catches each of its three faults. RR-3 and RR-4 compare
// the approved mock-up (docs/cr-6-mockup/site/, copied in unchanged: row RR4) with the build, both served and read in the
// same browser, and every difference names its row in docs/cr-6-design-differences.json.
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { test, expect } from "@playwright/test";
import { checkRecords, decisionIds } from "../tools/check-records.mjs";
import { PAGES, QUERY, VIEWPORT, pageText, lineDiff, serveDir } from "../tools/design-text.mjs";
import { LOOK_WIDTHS, pageLooks, compareLooks } from "../tools/design-looks.mjs";

const listed = JSON.parse(readFileSync(new URL("../docs/cr-6-design-differences.json", import.meta.url), "utf8"));
let mockup, mockupURL;
test.beforeAll(async () => {
  mockup = await serveDir(fileURLToPath(new URL("../docs/cr-6-mockup/site/", import.meta.url)));
  mockupURL = `http://localhost:${mockup.address().port}`;
});
test.afterAll(() => mockup && mockup.close());

// Every listed difference names rows that exist.
function rowsExist(entries) {
  const ids = new Set(decisionIds());
  for (const d of entries) for (const r of d.row.split(",").map((x) => x.trim())) expect(ids.has(r), `row ${r} (${d.page})`).toBe(true);
}
async function read(page, url, fn) {
  await page.goto(url, { waitUntil: "load" });
  await page.evaluate(() => document.fonts.ready);
  return page.evaluate(fn);
}

// The words: every line on the 15 pages (each "more" section opened, at 1440px, light). Fails on a difference not
// listed, a listed difference no longer there, a row that does not exist, or a page where it read no words.
test("RR-3: every difference between the approved mock-up's words and the built site's names a decision row", async ({ page }) => {
  const words = listed.filter((d) => d.change !== "look");
  rowsExist(words);
  await page.setViewportSize(VIEWPORT);
  await page.emulateMedia({ colorScheme: "light" });
  const found = [];
  for (const p of PAGES) {
    const want = await read(page, `${mockupURL}${p}${QUERY}`, pageText);
    const got = await read(page, p, pageText);
    expect(want.length, `${p}: the mock-up's words read`).toBeGreaterThan(20);
    expect(got.length, `${p}: the build's words read`).toBeGreaterThan(20);
    const { missing, added } = lineDiff(want, got);
    for (const text of missing) found.push({ page: p, change: "missing", text });
    for (const text of added) found.push({ page: p, change: "added", text });
  }
  const key = (d) => `${d.page} ${d.change}: ${d.text}`;
  expect(found.map(key).filter((k) => !words.some((d) => key(d) === k)), "differences with no row").toEqual([]);
  expect(words.map(key).filter((k) => !found.some((d) => key(d) === k)), "listed differences no longer there").toEqual([]);
});

// The looks: every displayed element's size, place across, font, colours and, for a drawing, its markup, at 1440 and
// 390px in light (tools/design-looks.mjs). Fails as RR-3 does.
test("RR-4: every look difference between the approved mock-up and the built site names a decision row, at 1440 and 390px", async ({ page }) => {
  const looks = listed.filter((d) => d.change === "look");
  rowsExist(looks);
  await page.emulateMedia({ colorScheme: "light" });
  // A listed element passes when the properties that differ are among the ones listed for it: text is laid out a little
  // differently on Windows and on Linux, so a cell may differ in width on one and in width and height on the other; a
  // kind of difference not listed for it still fails, and so does a listed element that no longer differs at all.
  const where = (d) => `${d.width} ${d.page} ${d.key}`;
  const key = (d) => `${where(d)} [${d.props.join(",")}]`;
  const covered = (f) => looks.some((d) => where(d) === where(f) && f.props.every((p) => d.props.includes(p)));
  const found = [];
  for (const [width, height] of LOOK_WIDTHS) {
    await page.setViewportSize({ width, height });
    for (const p of PAGES) {
      const want = await read(page, `${mockupURL}${p}${QUERY}`, pageLooks);
      const got = await read(page, p, pageLooks);
      expect(want.length, `${width} ${p}: the mock-up's elements read`).toBeGreaterThan(50);
      expect(got.length, `${width} ${p}: the build's elements read`).toBeGreaterThan(50);
      for (const d of compareLooks(want, got)) found.push({ width, page: p, key: d.key, props: d.props });
    }
  }
  expect(found.filter((f) => !covered(f)).map(key), "look differences with no row").toEqual([]);
  // An entry marked "only": "win32" is a difference of a pixel or two that Linux's text layout does not show (CI); it
  // must still be there on Windows.
  const expected = looks.filter((d) => !d.only || d.only === process.platform);
  expect(expected.filter((d) => !found.some((f) => where(f) === where(d))).map(key), "listed look differences no longer there").toEqual([]);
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
