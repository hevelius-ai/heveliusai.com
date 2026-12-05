// CR-5 checks CR5-1 to CR5-7 (docs/cr-5-build-plan.md, section 4): /playbook's "How they work together", the PDF's
// nine-rules table and one dropdown per skill holding the PDF's content for it. Written before the build and seen
// failing against the page as it was. The words come from docs/cr-5-sources/: the three SKILL.md files and
// pdf-overview.json. This file strips the Markdown marks on its own instead of calling the generator; its italic
// pattern is the same as the generator's (no other use of * in the three files).
import { test, expect } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
import { readFileSync, writeFileSync, mkdtempSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

const root = new URL("../", import.meta.url);
const read = (p) => readFileSync(new URL(p, root), "utf8").replace(/\r\n/g, "\n");
const OVERVIEW = JSON.parse(read("docs/cr-5-sources/pdf-overview.json"));
const SKILLS = ["engineering-playbook", "engineering-build-loop", "user-walkthrough-qa"];
const AXE_TAGS = ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"];
const fold = (s) => s.replace(/\s+/g, " ").trim();
const words = (s) => s.split(/\s+/).filter(Boolean);
const GET_THEM = "The whole text of each skill is in the sections below. If you want the skills as files, formatted and ready to use with Claude, write to contact@heveliusai.com.";
const EYEBROW = "Three skills for Claude Code";

// The words a reader sees for a SKILL.md: its name and description, then the body with the Markdown marks taken out.
function sourceText(name) {
  const md = read(`docs/cr-5-sources/${name}.md`);
  const fm = md.match(/^---\n([\s\S]*?)\n---\n/);
  const field = (k) => JSON.parse(fm[1].match(new RegExp(`^${k}:\\s*(.*)$`, "m"))[1]);
  const body = md.slice(fm[0].length)
    .split("\n")
    .map((l) => l.replace(/^\s*(#{1,2} |\d+\. |- |> )/, ""))
    .join("\n")
    .replace(/\*\*|`/g, "")
    .replace(/(^|[^*\w])\*([^*\s][^*]*?)\*(?![*\w])/g, "$1$2");
  return `name: ${field("name")} description: ${field("description")} ${body}`;
}

async function open(page) {
  await page.goto("/playbook");
  await page.evaluate(() => document.fonts.ready);
}
// Opens every skill dropdown and fails unless there are three, so a check after it cannot pass on an empty section.
async function openAll(page) {
  await page.evaluate(() => document.querySelectorAll("details.skill").forEach((d) => { d.open = true; }));
  await expect(page.locator("#together details.skill[open]")).toHaveCount(3);
}

test("CR5-1: 'How they work together' and the nine-rules table follow 'The skills', word for word", async ({ page }) => {
  await open(page);
  const order = await page.locator("main > section").evaluateAll((ss) => ss.map((s) => s.id || s.getAttribute("aria-labelledby")));
  const at = (k) => order.indexOf(k);
  expect(at("together"), order.join(", ")).toBe(at("skills-h") + 1);
  expect(at("claim-h")).toBe(at("together") + 1);
  const sec = page.locator("#together");
  await expect(sec.locator("h2")).toHaveText("How they work together");
  const steps = await sec.locator("ol.together > li").allInnerTexts();
  expect(steps.map(fold)).toEqual(OVERVIEW.together.map((t) => fold(`${t.lead} ${t.skill} ${t.rest}`)));
  await expect(sec.locator("ol.together > li code")).toHaveText(OVERVIEW.together.map((t) => t.skill));
  await expect(sec.locator("h3#where-h")).toHaveText(OVERVIEW.rulesTitle);
  const rows = await sec.locator("table tbody tr").evaluateAll((trs) => trs.map((tr) => [...tr.cells].map((c) => c.textContent.trim())));
  expect(rows).toEqual(OVERVIEW.rules.map(([rule, where], i) => [String(i + 1), rule, where]));
  await expect(sec.locator("table thead th")).toHaveText(["Number", "Rule", "Skill and section"]);
  expect(fold(await sec.locator("table").locator("xpath=../following-sibling::p[1]").innerText())).toBe(OVERVIEW.rulesNote);
});

test("CR5-2: one closed dropdown per skill, holding the PDF's overview and the whole skill word for word", async ({ page }) => {
  await open(page);
  const folds = page.locator("#together details.skill");
  await expect(folds).toHaveCount(3);
  expect(await folds.evaluateAll((ds) => ds.map((d) => d.id))).toEqual(SKILLS);
  expect(await folds.evaluateAll((ds) => ds.some((d) => d.open))).toBe(false);
  for (const [i, skill] of OVERVIEW.skills.entries()) {
    const d = folds.nth(i);
    expect(skill.name).toBe(SKILLS[i]);
    const sum = d.locator("summary");
    expect(fold(await sum.evaluate((s) => s.textContent))).toBe(`${skill.eyebrow} ${skill.name} ${skill.subtitle}`);
    await expect(sum.locator("h3")).toHaveCount(1);
    await sum.click();
    const body = d.locator(".skill-body");
    expect(fold(await body.locator(":scope > p").first().innerText())).toBe(skill.intro);
    await expect(body.locator(".skill-note p")).toHaveText([`When it is loaded: ${skill.when}`, `Length: ${skill.length}`]);
    await expect(body.locator(":scope > h4")).toHaveText(["What it covers", `${skill.name}: the whole skill`]);
    const covers = await body.locator(".skill-covers > li").allInnerTexts();
    expect(covers.map(fold)).toEqual(skill.covers.map(([lead, rest]) => fold(`${lead} ${rest}`)));
    const shown = words(await body.locator(".skill-text").innerText());
    const source = words(sourceText(skill.name));
    expect(shown.length, `${skill.name}: the dropdown's text was read`).toBeGreaterThan(1900);
    expect(shown.join(" "), skill.name).toBe(source.join(" "));
  }
  await expect(page.locator("#together > .wrap > p.muted small").last()).toHaveText(OVERVIEW.updated);
});

test("CR5-2: the skill text keeps the PDF's structure: headings, nested lists, the quoted brief and the marker lines", async ({ page }) => {
  await open(page);
  await openAll(page);
  await expect(page.locator("#engineering-playbook .skill-text h5")).toHaveText(["The engineering playbook (part 1 of 2: how we work together)"]);
  await expect(page.locator("#engineering-playbook .skill-text h6")).toHaveText(["1. How we work together", "3. Security and safety"]);
  // 1.13's paragraph "Times in the control file ..." sits inside item 13, after its two bullets.
  const item13 = page.locator("#engineering-playbook .skill-text > ol").first().locator(":scope > li").nth(12);
  await expect(item13.locator(":scope > ul > li")).toHaveCount(2);
  await expect(item13.locator(":scope > p")).toHaveText(/^Times in the control file, the log and any record are UTC/);
  await expect(page.locator("#engineering-playbook .skill-text em")).toHaveText(["Who needs it now?", "How often, and is it worth it?"]);
  await expect(page.locator("#user-walkthrough-qa .skill-text li > blockquote")).toHaveCount(1);
  await expect(page.locator("#user-walkthrough-qa .skill-text > p > code")).toHaveText(["<!-- walker rules: start -->", "<!-- walker rules: end -->"]);
  await expect(page.locator("#engineering-build-loop .skill-text h6")).toHaveText(["2. How every story is built", "4. Lessons in tool use"]);
  // Each numbered section is one list, as in the PDF: never restarted after an item with bullets.
  const outer = (id) => page.locator(`#${id} .skill-text > ol`).evaluateAll((ols) => ols.map((ol) => ol.querySelectorAll(":scope > li").length));
  expect(await outer("engineering-playbook")).toEqual([18, 4]);
  expect(await outer("engineering-build-loop")).toEqual([10]);
  expect(await outer("user-walkthrough-qa")).toEqual([7, 14, 7]);
  expect(await page.locator("#together .skill-text ol[start]").count()).toBe(0);
});

test("CR5-3: the dropdowns open and close by keyboard, and with scripts off", async ({ page, browser }) => {
  await open(page);
  for (const id of SKILLS) {
    const sum = page.locator(`#${id} summary`);
    await sum.focus();
    await page.keyboard.press("Enter");
    await expect(page.locator(`#${id}`)).toHaveAttribute("open", "");
    await expect(page.locator(`#${id} .skill-text`)).toBeVisible();
    await page.keyboard.press("Enter");
    await expect(page.locator(`#${id}`)).not.toHaveAttribute("open", "");
  }
  const context = await browser.newContext({ javaScriptEnabled: false });
  const off = await context.newPage();
  await off.goto("/playbook");
  await off.locator("#user-walkthrough-qa summary").click();
  await expect(off.locator("#user-walkthrough-qa .skill-text")).toBeVisible();
  await context.close();
});

test("CR5-4: the eyebrow, 'Get them' and the date line are the agreed words; the old promises are gone", async ({ page }) => {
  await open(page);
  await openAll(page);
  await expect(page.locator(".opening .eyebrow")).toHaveText(EYEBROW, { useInnerText: false });
  const getThem = page.locator("#get-h").locator("xpath=ancestor::div[contains(@class,'section-head')]/following-sibling::p[1]");
  expect(fold(await getThem.textContent())).toBe(GET_THEM);
  await expect(getThem.locator('a[href="mailto:contact@heveliusai.com"]')).toHaveCount(1);
  const text = await page.locator("main").innerText();
  expect(text).not.toMatch(/to be published|before then|follows this page/i);
  expect(fold(text)).toContain(OVERVIEW.updated);
  // Owner, 3 Dec 2026, after going live: no "In full" label above "How they work together"; the section keeps the
  // hairline that opens every section.
  await expect(page.locator("#together .label")).toHaveCount(0);
  const rule = await page.locator("#together .section-head").evaluate((h) => getComputedStyle(h).borderTopStyle);
  expect(rule).toBe("solid");
});

test("CR5-5: each Length figure is within 1% of its source file's word count", () => {
  for (const skill of OVERVIEW.skills) {
    const said = Number(skill.length.match(/^about ([\d,]+) words\./)[1].replace(/,/g, ""));
    const counted = words(read(`docs/cr-5-sources/${skill.name}.md`)).length;
    expect(Math.abs(said - counted) / counted, `${skill.name}: ${said} said, ${counted} counted`).toBeLessThan(0.01);
  }
});

// Review of the walkthrough fixes, M2: the page equals the copies (CR5-2, CR5-6); this holds each copy to the owner's
// SKILL.md it was taken from, by the sha256 recorded in docs/cr-5-sources/README.md (the playbook and build-loop
// copies: the owner's latest, 5 Dec 2026 15:02 UTC). A copy changed by even one byte fails here.
const SKILL_SHA256 = {
  "engineering-playbook": "a3cd418739607ec25a18c3e2e13260b600e042c4a2dde40852b2b3786b374959",
  "engineering-build-loop": "b261e2ea919fcb5f4bc535c35f01dff4607cb75e99f02bd8c205d0021f05544d",
  "user-walkthrough-qa": "2c1823ac844ca970ba408b361d68bee63aad9fbc91213987da700950c8f0dbaf",
};
test("CR5-8: each skill copy is the recorded SKILL.md, byte for byte (sha256), and the sources' README names that hash", () => {
  expect(Object.keys(SKILL_SHA256)).toEqual(SKILLS);
  const readme = read("docs/cr-5-sources/README.md");
  for (const [name, sha] of Object.entries(SKILL_SHA256)) {
    const got = createHash("sha256").update(readFileSync(new URL(`docs/cr-5-sources/${name}.md`, root))).digest("hex");
    expect(got, name).toBe(sha);
    expect(readme, name).toContain(`\`${name}.md\` | `);
    expect(readme.split("\n").find((l) => l.startsWith(`| \`${name}.md\``)), name).toContain(`sha256 ${sha.slice(0, 8)}...`);
  }
});

test("CR5-6: the section on the page is the generator's output (not edited by hand)", () => {
  const dir = mkdtempSync(join(tmpdir(), "cr5-"));
  const copy = join(dir, "playbook.html");
  const page = read("site/playbook.html");
  writeFileSync(copy, page);
  // The generator by its file path on any system (a URL's pathname is /C:/... on Windows, which Node cannot run).
  execFileSync(process.execPath, [fileURLToPath(new URL("tools/make-playbook-skills.mjs", root)), copy]);
  expect(readFileSync(copy, "utf8")).toBe(page);
});

test.describe("CR5-7: with every dropdown open, the page still fits, reads and passes its word rules", () => {
  // The same 15 sizes as tests/site.spec.mjs (section 6): six phones in portrait and landscape, tablet, two desktops.
  const phones = [[320, 568], [360, 740], [375, 667], [390, 844], [412, 915], [430, 932]];
  const widths = [...phones, ...phones.map(([w, h]) => [h, w]), [768, 1024], [1280, 800], [1920, 1080]];
  for (const [w, h] of widths) {
    test(`no sideways scrolling at ${w}x${h}`, async ({ page }) => {
      await page.setViewportSize({ width: w, height: h });
      await open(page);
      await openAll(page);
      const problems = await page.evaluate(() => {
        const vw = document.documentElement.clientWidth;
        const out = [];
        if (document.documentElement.scrollWidth > vw) out.push(`page scrolls sideways: ${document.documentElement.scrollWidth} > ${vw}`);
        for (const el of document.querySelectorAll("#together *")) {
          if (el.closest(".scroll") && !el.classList.contains("scroll")) continue;
          if (getComputedStyle(el).clip !== "auto") continue;
          const r = el.getBoundingClientRect();
          if (r.width === 0 && r.height === 0) continue;
          if (r.left < -0.5 || r.right > vw + 0.5) out.push(`${el.tagName.toLowerCase()}.${el.className} is outside the screen`);
        }
        return out;
      });
      expect(problems).toEqual([]);
    });
  }
  for (const [w, h] of [[320, 568], [390, 844], [844, 390]]) {
    test(`200% text at ${w}x${h}`, async ({ page }) => {
      await page.setViewportSize({ width: w, height: h });
      await open(page);
      await page.addStyleTag({ content: "html { font-size: 200% !important; }" });
      await openAll(page);
      expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)).toBeLessThanOrEqual(0);
    });
  }
  for (const scheme of ["light", "dark"]) {
    test(`accessibility scan, ${scheme}`, async ({ page }) => {
      await page.emulateMedia({ colorScheme: scheme });
      await open(page);
      await openAll(page);
      const results = await new AxeBuilder({ page }).include("#together").withTags(AXE_TAGS).analyze();
      expect(results.violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target).join(" ")}`)).toEqual([]);
    });
  }
  test("the site's word rules hold in the opened text", async ({ page }) => {
    await open(page);
    await openAll(page);
    const text = await page.locator("#together").innerText();
    expect(words(text).length).toBeGreaterThan(7000);
    expect(text).not.toMatch(/\b(certified|compliant|secure)\b/i);
    expect(text).not.toMatch(/\b(connects|syncs|feeds|pipelines?|integrates)\b/i);
    expect(text).not.toMatch(/\blatest\b|best practice|industry standard|endorse/i);
  });
});
