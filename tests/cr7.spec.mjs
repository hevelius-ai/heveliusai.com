// CR-7 (decisions CR7, CR7-1 to CR7-3; the owner, 6 Dec 2026): AsChecked's quick-check prompt version 2 on the site,
// with its test of 4 and 5 Dec 2026, and every claim measured with version 1 labelled so. Design and sources:
// cr7-2026-12-06/DESIGN.md (the owner's report and explainer of 5 Dec 2026); the prompt: docs/cr-7-sources/.
import { readFileSync } from "node:fs";
import { createHash } from "node:crypto";
import { test, expect } from "@playwright/test";

const file = (p) => readFileSync(new URL(`../${p}`, import.meta.url), "utf8").replace(/\r\n/g, "\n");
const V1 = file("docs/cr-4-sources/aschecked--paste_quick-check-prompt.md");
const V2 = file("docs/cr-7-sources/aschecked--quick-check-prompt-v2.md");
const words = (s) => s.split(/\s+/).filter(Boolean).length;
const norm = (s) => s.replace(/\s+/g, " ").trim();
// The AsChecked word rules, for the new and changed text (the unchanged lines keep the site-wide rule).
const BANNED = /\b(certified|compliant|secure|audits?|certificates?|security scans?|safe(ly|ty)?)\b/i;

test("CR7-1: /aschecked-prompt shows version 2 byte for byte, its length and fingerprint, and it is the prompt copied", async ({ page }) => {
  // The saved copy is the one the README names, held to its hash, and is the whole prompt (a check that read an empty
  // or missing file would fail here).
  // Git may hold it with either line ending (Windows checks it out with CRLF, Linux with LF), so both fingerprints are
  // taken from the text with its line endings set: LF as the repository stores it (named in the README), CRLF as it
  // was frozen and as the page gives it.
  const hash = (s) => createHash("sha256").update(s, "utf8").digest("hex");
  const lf = hash(V2), crlf = hash(V2.replace(/\n/g, "\r\n"));
  expect(file("docs/cr-7-sources/README.md")).toContain(`${lf} *aschecked--quick-check-prompt-v2.md`);
  expect(file("docs/cr-7-sources/README.md")).toContain(crlf);
  expect(crlf.startsWith("5f5b9ae9b1da")).toBe(true);
  expect(words(V2)).toBe(682);
  await page.goto("/aschecked-prompt");
  const section = page.locator("#prompt");
  await expect(section.locator("h2")).toHaveText("The quick-check prompt, version 2");
  await expect(section.locator("> .wrap > p").first()).toHaveText("682 words, frozen by its hash before its first test run.");
  expect(await page.locator('pre[data-prompt="quick-check-prompt"]').textContent()).toBe(V2);
  await expect(section.getByText("Fingerprint: SHA-256 begins 5f5b9ae9b1da, taken with Windows line endings. Any change to its text is untested.")).toHaveCount(1);
  // One prompt box on the page: the Copy button can only copy version 2.
  await expect(page.locator("pre.prompt")).toHaveCount(1);
});

test("CR7-1: under version 2, a closed section shows only what changed from version 1: its length, its fingerprint and the two added lines", async ({ page }) => {
  const v1 = V1.split("\n"), v2 = V2.split("\n");
  const added = v2.filter((l) => !v1.includes(l) && l.trim());
  expect(v2.filter((l) => !added.includes(l))).toEqual(v1);
  expect(added).toHaveLength(2);
  const after = v2[v2.indexOf(added[0]) - 1];
  await page.goto("/aschecked-prompt");
  const box = page.locator("#prompt details");
  await expect(box).toHaveCount(1);
  expect(await box.evaluate((d) => d.open)).toBe(false);
  await expect(box.locator("summary")).toHaveText("What changed from version 1");
  expect(norm(await box.locator("p").textContent())).toBe(norm(`Version 1, the prompt we tested against AsChecked in November, had 589 words (fingerprint: SHA-256 begins 25986c019f1f, taken with Windows line endings). Version 2 adds two lines to its checklist, after "${after.slice(2)}"; nothing else changed:`));
  expect(await box.locator("li").allTextContents()).toEqual(added.map((l) => l.slice(2)));
  expect(words(V1)).toBe(589);
});

const V2_BLOCK = [
  "The prompt is now version 2, which adds checks for server code that fetches any address a user gives it, forged cross-site requests, sign-in limits and the app's own AI features.",
  "On a practice app with 6 planted security problems, it found all 6 in every run (version 1 was not run on it).",
  "On our four real projects it found as many known problems as version 1: 35 against 34 over 12 reports, level within what three runs can show.",
  "No run changed a file, and no report showed a key.",
  "The same checks were tried inside AsChecked, as version 1.1. It found fewer of the known problems on the four projects than version 1.0.0 (13.3 of 19 on average, against 15, under a mark of 14 fixed in advance), so it was not released: AsChecked stays at version 1.0.0, and the checks live in the prompt.",
  "A practice app and four real projects, three runs each; the same setting as version 1; scored blind; 4 and 5 December 2026.",
];

test("CR7-2 and CR7-3: /aschecked-prompt's facts, the version 2 block and its v1.1 point, with no banned word", async ({ page }) => {
  await page.goto("/aschecked-prompt");
  const facts = await page.locator("dl.glance > div").evaluateAll((ds) => ds.map((d) => [d.querySelector("dt").textContent, d.querySelector("dd").textContent]));
  expect(facts).toContainEqual(["Cost", "$0.60 a review in the November comparison (version 1, median); about $3 on our four real projects in December, for either version (mean, API prices)"]);
  expect(facts).toContainEqual(["Time", "1.3 minutes in the November comparison (version 1, median); about 3 minutes on our four real projects in December, for either version (mean)"]);
  const block = page.locator("h3", { hasText: "Version 2: more checks" });
  await expect(block).toHaveCount(1);
  const after = await block.evaluate((h) => { const out = []; for (let n = h.nextElementSibling; n && n.tagName !== "H3" && n.tagName !== "SECTION"; n = n.nextElementSibling) out.push(...(n.tagName === "UL" ? [...n.children].map((li) => li.textContent) : [n.textContent])); return out; });
  expect(after.map(norm)).toEqual(V2_BLOCK);
  for (const t of [...V2_BLOCK, ...facts.flat()]) expect(t, t).not.toMatch(BANNED);
});

// Every claim measured with version 1 says so (decision CR7): the labels, on each page.
const LABELLED = [
  ["/aschecked-prompt", "Version 1 of the prompt, 589 words, frozen before the first run; one setting (Claude Fable 5.2, medium effort); our own apps and projects."],
  ["/aschecked-prompt", "Two real projects of our own, three rounds; prompt version 1, November 2026."],
  ["/aschecked-prompt", "These uses come from the November comparison with version 1; version 2 keeps every check of version 1."],
  ["/aschecked-prompt", "It is less careful: in the November test, on one project, version 1 copied pieces of stand-in keys into its notes in 6 of 6 runs. Use only your own project, with no real keys in the folder."],
  ["/aschecked-prompt", "In the November test, version 1 missed a rule-based check it was not told about, how GitHub Actions are pinned, and some reliability and lost-work problems that AsChecked found."],
  ["/aschecked-prompt", "The full guide on GitHub (version 1)"],
  ["/aschecked", "About $0.60 and 1.3 minutes a review in the November comparison (version 1, medians, API prices)."],
  ["/aschecked", "Two real projects of our own, three rounds; prompt version 1."],
  ["/aschecked", "Two real projects of our own; prompt version 1."],
  ["/aschecked", "In the comparison with a plain prompt (version 1): 13 sample apps with planted problems, 3 rounds each."],
  ["/aschecked-technical", "Against a strong plain prompt (version 1)"],
  ["/aschecked-technical", "Against the plain prompt (version 1, November):"],
  ["/tools", "together found all 18 confirmed serious problems that any review found; AsChecked alone 17, the prompt alone 14. Two real projects of our own; prompt version 1."],
  ["/tools", "Two real projects of our own, three rounds; prompt version 1."],
];
test("CR7: every claim measured with version 1 says so, on /aschecked-prompt, /aschecked, /aschecked-technical and /tools", async ({ page }) => {
  for (const path of [...new Set(LABELLED.map(([p]) => p))]) {
    await page.goto(path);
    const text = norm(await page.locator("main").evaluate((m) => { for (const d of m.querySelectorAll("details")) d.open = true; return m.innerText; }));
    for (const [p, t] of LABELLED.filter(([p]) => p === path)) expect(text, `${p}: ${t}`).toContain(norm(t));
    // No version 1 figure is left bare: the old unlabelled forms are gone.
    // The bare endings of the November figures are in no labelled form, so none of them can match one.
    for (const old of ["One prompt of 589 words", "$0.60 a review (median, API prices)", "1.3 minutes (median)", "About $0.60 and 1.3 minutes a review (medians, API prices).", "SHA-256 begins 25986c019f1f, taken with Windows line endings. Any change",
      "Two real projects of our own, three rounds.", "Two real projects of our own."]) expect(text, `${path}: ${old}`).not.toContain(old);
  }
});

// The AsChecked word rules on every new or changed text of CR-7: docs/cr-7-copy-changes.json is the list of its words.
test("CR7: none of CR-7's new or changed texts uses a banned word", () => {
  const changes = JSON.parse(file("docs/cr-7-copy-changes.json")).changes.filter((c) => typeof c.text === "string" && !c.remove);
  expect(changes.length).toBeGreaterThan(20);
  for (const c of changes) expect(c.text, c.key || c.text).not.toMatch(BANNED);
});

const ROW = ["Security checks: AsChecked v1.1 and prompt v2", "4 and 5 Dec 2026",
  "A practice app with 6 planted security problems, and the four real projects with 19 known problems; three runs each, in Auto mode",
  "v1.1: 6 of 6 on the practice app in every run; 13.3 of 19 on the four projects, under the mark of 14, so not released. Prompt v2: 6 of 6 on the practice app; 11.7 of 19 against version 1's 11.3, level within what three runs can show, so it replaces version 1. No run changed a file, and no report showed a key."];
test("CR7-3: /aschecked-technical lists five tests behind v1.0.0 and the prompt, the fifth the 4 and 5 Dec 2026 test", async ({ page }) => {
  await page.goto("/aschecked-technical");
  await expect(page.locator("#evidence-h")).toHaveText("Five tests behind v1.0.0 and the prompt");
  await expect(page.locator('#evidence section.scroll')).toHaveAttribute("aria-label", "Five tests behind v1.0.0 and the prompt, table");
  await expect(page.locator('meta[name="description"]')).toHaveAttribute("content", /the five tests behind it and its prompt\.$/);
  const rows = await page.locator("#evidence tbody tr").evaluateAll((trs) => trs.map((tr) => [...tr.children].map((c) => { const x = c.cloneNode(true); x.querySelector(".cell-label")?.remove(); return x.textContent.trim(); })));
  expect(rows).toHaveLength(5);
  expect(rows[4]).toEqual(ROW);
  for (const t of ROW) expect(t).not.toMatch(BANNED);
});
