// CR-4 build checks C1 to C12 (design: handover cr4-2026-12-01/design/cr4-build-design.md, section 7). Written before
// the build and seen failing against the first build's pages. The approved copy is data: tests/cr4-copy.json, made by
// tools/make-copy-json.mjs from docs/cr-4-copy/.
import { test, expect } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
import { readFileSync } from "node:fs";
import { build } from "../tools/make-copy-json.mjs";

const COPY = JSON.parse(readFileSync(new URL("./cr4-copy.json", import.meta.url), "utf8"));
const CR4_PAGES = ["/", "/tools", "/asbuild", "/aschecked", "/asrecorded", "/asbuild-prompt", "/aschecked-prompt", "/asrecorded-prompt"];
const ALL_PAGES = [...CR4_PAGES, "/playbook", "/advisory", "/about", "/asbuild-technical", "/aschecked-technical", "/asrecorded-technical"]; // CR-6 S8 to S10: + the technical pages
const TOOL_PAGES = ["/asbuild", "/aschecked", "/asrecorded"];
const PROMPT_PAGES = ["/asbuild-prompt", "/aschecked-prompt", "/asrecorded-prompt"];
const AXE_TAGS = ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"];
const fold = (s) => s.replace(/\s+/g, " ").trim();

async function open(page, path = "/") {
  await page.goto(path);
  await page.evaluate(() => document.fonts.ready);
}

// The same measure as tests/site.spec.mjs: anything outside the screen, or clipping its content.
function layoutProblems() {
  const vw = document.documentElement.clientWidth;
  const problems = [];
  if (document.documentElement.scrollWidth > vw) problems.push(`page scrolls sideways: ${document.documentElement.scrollWidth} > ${vw}`);
  const hiddenOnPurpose = (el) => { for (let a = el; a; a = a.parentElement) if (getComputedStyle(a).clip !== "auto") return true; return false; };
  for (const el of document.querySelectorAll("body *")) {
    const scroller = el.closest(".scroll");
    if (scroller && scroller !== el) continue;
    const r = el.getBoundingClientRect();
    if (r.width === 0 && r.height === 0) continue;
    if (hiddenOnPurpose(el)) continue;
    const name = `${el.tagName.toLowerCase()}${el.className && typeof el.className === "string" ? "." + el.className.split(" ").join(".") : ""}`;
    if (r.left < -0.5 || r.right > vw + 0.5) problems.push(`${name} is outside the screen (${Math.round(r.left)} to ${Math.round(r.right)} of ${vw})`);
    const cs = getComputedStyle(el);
    if (!el.classList.contains("scroll") && cs.overflowX !== "visible" && el.scrollWidth > el.clientWidth + 1) problems.push(`${name} clips its content`);
  }
  return problems;
}

// ---------------------------------------------------------------- C1 and C12: header E with the Tools disclosure
const ITEMS = ["Home", "Advisory", "Tools", "Playbook", "About", "Contact"]; // CR-6, spec C2
const MENU = [["/tools", "How the three fit"], ["/asbuild", "AsBuild"], ["/aschecked", "AsChecked"], ["/asrecorded", "AsRecorded"]];
const items = (page) => page.locator(".site-nav > ul > li > a, .site-nav > ul > li > details > summary");

test.describe("C1: header E on every page", () => {
  for (const path of [...ALL_PAGES, "/no-such-page"]) {
    test(`${path}: six items, Tools a disclosure, no Menu button`, async ({ page }) => {
      await open(page, path);
      await expect(page.getByRole("banner")).toHaveCount(1);
      await expect(items(page)).toHaveText(ITEMS);
      await expect(page.locator(".site-nav details > summary")).toHaveText("Tools");
      await expect(page.locator(".menu-btn")).toHaveCount(0);
      await expect(page.getByRole("button", { name: "Menu" })).toHaveCount(0);
      const menu = page.locator(".site-nav details a");
      expect(await menu.evaluateAll((as) => as.map((a) => [a.getAttribute("href"), a.querySelector("strong")?.textContent ?? a.textContent]))).toEqual(MENU);
    });
  }

  test("one row from 1024px; wrapped on phones and tablets, every link on screen and tappable", async ({ page }) => {
    for (const [width, maxRows] of [[1024, 1], [1280, 1], [1920, 1], [360, 2], [390, 2], [430, 2], [768, 2]]) {
      await page.setViewportSize({ width, height: 900 });
      await open(page, "/asbuild");
      const m = await page.evaluate(() => {
        const els = [...document.querySelectorAll(".site-nav > ul > li > a, .site-nav > ul > li > details > summary")];
        const boxes = els.map((e) => e.getBoundingClientRect());
        return { rows: new Set(boxes.map((b) => Math.round(b.top))).size, shown: boxes.filter((b) => b.width > 0).length,
          inside: boxes.every((b) => b.left >= 0 && b.right <= document.documentElement.clientWidth), minH: Math.min(...boxes.map((b) => b.height)) };
      });
      expect(m.shown, `${width}px`).toBe(6);
      expect(m.rows, `${width}px rows`).toBeLessThanOrEqual(maxRows);
      expect(m.inside, `${width}px`).toBe(true);
      expect(m.minH, `${width}px`).toBeGreaterThanOrEqual(44);
    }
  });

  test("the Tools menu opens by keyboard, closes on Escape and on an outside click, and lists four links", async ({ page }) => {
    await open(page, "/playbook");
    const summary = page.locator(".site-nav summary");
    const link = page.locator(".site-nav details a").first();
    await expect(link).toBeHidden();
    await summary.focus();
    await page.keyboard.press("Enter");
    for (const [href] of MENU) await expect(page.locator(`.site-nav details a[href="${href}"]`)).toBeVisible();
    await page.keyboard.press("Escape");
    await expect(link).toBeHidden();
    await expect(summary).toBeFocused();
    await summary.click();
    await expect(link).toBeVisible();
    await page.locator("main h1").click();
    await expect(link).toBeHidden();
    await summary.click();
    await page.locator('.site-nav details a[href="/asrecorded"]').click();
    await expect(page).toHaveURL(/\/asrecorded$/);
  });

  test("the Tools menu opens by tap on a phone", async ({ browser }) => {
    const context = await browser.newContext({ hasTouch: true, isMobile: true, viewport: { width: 390, height: 844 } });
    const page = await context.newPage();
    await open(page, "/");
    await page.locator(".site-nav summary").tap();
    await expect(page.locator('.site-nav details a[href="/tools"]')).toBeVisible();
    await context.close();
  });

  test("with scripts off the Tools menu still opens and lists four links", async ({ browser }) => {
    const context = await browser.newContext({ javaScriptEnabled: false });
    const page = await context.newPage();
    await page.goto("/about");
    await page.locator(".site-nav summary").click();
    for (const [href] of MENU) await expect(page.locator(`.site-nav details a[href="${href}"]`)).toBeVisible();
    await context.close();
  });

  test("the hub, tool and prompt pages mark Tools as the section you are in", async ({ page }) => {
    for (const path of ["/tools", ...TOOL_PAGES, ...PROMPT_PAGES]) {
      await open(page, path);
      await expect(page.locator(".site-nav summary"), path).toHaveAttribute("aria-current", "true");
    }
    for (const path of ["/", "/playbook", "/advisory", "/about"]) {
      await open(page, path);
      await expect(page.locator(".site-nav summary"), path).not.toHaveAttribute("aria-current");
    }
  });
});

test.describe("C12: the Tools menu on small phones and at 200% text", () => {
  for (const [width, zoom] of [[320, false], [360, false], [320, true], [390, true]]) {
    test(`${width}px${zoom ? ", 200% text" : ""}`, async ({ page }) => {
      await page.setViewportSize({ width, height: 800 });
      await open(page, "/aschecked");
      if (zoom) await page.addStyleTag({ content: "html { font-size: 200% !important; }" });
      await page.locator(".site-nav summary").click();
      const pop = page.locator(".site-nav details .menu-pop");
      await expect(pop).toBeVisible();
      const box = await pop.boundingBox();
      expect(box.x).toBeGreaterThanOrEqual(0);
      expect(box.x + box.width).toBeLessThanOrEqual(width);
      expect(await page.evaluate(layoutProblems)).toEqual([]);
    });
  }
  for (const scheme of ["light", "dark"]) {
    for (const width of [320, 1280]) {
      test(`accessibility scan with the menu open, ${scheme} at ${width}`, async ({ page }) => {
        await page.setViewportSize({ width, height: 800 });
        await page.emulateMedia({ colorScheme: scheme });
        await open(page, "/tools");
        await page.locator(".site-nav summary").click();
        await expect(page.locator(".site-nav details .menu-pop")).toBeVisible();
        const results = await new AxeBuilder({ page }).withTags(AXE_TAGS).analyze();
        expect(results.violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target).join(", ")}`)).toEqual([]);
      });
    }
  }
});

// ---------------------------------------------------------------- C2: sections in the mock-up's order
const ORDER = {
  "/": ["M1", "MADV", "MTOOLS", "M5", "M6"], // CR-6 S3 (C3): Advisory second, then the tools; the ring and the two paths gone
  "/tools": ["T1", "T2", "T3", "T4", "T5", "T6", "T7", "T8", "T9", "T10"],
  "/asbuild": ["S1", "S2", "S3", "S4", "S5", "S6", "S7", "S8", "S9"],
  "/aschecked": ["S1", "S2", "S3", "S4", "S5", "S6", "S7", "S8", "S9"],
  "/asrecorded": ["S1", "S2", "S3", "S4", "S5", "S6", "S7", "S8", "S9"],
  "/asbuild-prompt": ["P1", "P2", "P3", "P4", "P5", "P6", "P7"],
  "/aschecked-prompt": ["P1", "P2", "P3", "P4", "P5", "P6", "P7"],
  "/asrecorded-prompt": ["P1", "P2", "P3", "P4", "P5", "P6", "P7", "PX"],
};
test("C2: each page's sections appear in the mock-up's order, then the contact band", async ({ page }) => {
  for (const [path, order] of Object.entries(ORDER)) {
    await open(page, path);
    expect(await page.locator("main [data-section]").evaluateAll((els) => els.map((e) => e.dataset.section)), path).toEqual(order);
    expect(await page.locator("main > *").last().getAttribute("id"), path).toBe("contact");
  }
});

// ---------------------------------------------------------------- C3: every approved entry on its page
const EXPECTED_ENTRIES = 544; // CR-7 (decision CR7, docs/cr-7-copy-changes.json): 3 fixed texts off, 16 new (version 2, its test, the labels and what changed from version 1), 12 changed in place (531 to 544). 549 at CR-4; "Who you work with" left the main page on 2 Dec 2026 (547); CR-6 S3 changes the
// homepage's texts through docs/cr-6-copy-changes.json: 30 off (the ring, the two paths, the bridge line, the old cards
// and legend), 8 new (the founder card, the tools section), one link changed (525). CR-6 S4 takes AsBuild's S5 tile off
// (3 entries) and changes six texts in place (522). CR-6 S8 (spec 6.1, 6.2): /asbuild loses its details rows (5) and three
// fixed texts, and gains 11 (the type sentence, glossary, receipt lines and link, quickstart, the technical page link) (525). CR-6 S9 (spec 6.1, 6.3):
// /aschecked loses three details rows and gains 7 (the type sentence, pill, glossary, three quick steps, the line) (529), then the quickstart heading (owner S9-1B) (530).
// CR-6 S10 (spec 6.1, 6.4; D7): /asrecorded loses eight texts (its details, the old receipt line, the old pattern line) and gains
// eight (the type sentence, pill, glossary, the reworded lines, the rows note, the quickstart line, the technical-page line) (530), and its old Needs row (review S10 L3) (529), then the quickstart heading (owner S10-1B) (530); /tools's receipt line by role (owner, 5 Dec 2026: D7 there too): one off, one on (530); /tools's technical-pages line (owner TL-1A) (531).
test("C3: tests/cr4-copy.json is exactly what docs/cr-4-copy/ gives, with the expected number of entries", async () => {
  expect(build()).toEqual(COPY);
  expect(COPY.count).toBe(EXPECTED_ENTRIES);
  expect(COPY.entries).toHaveLength(EXPECTED_ENTRIES);
});

// The page's words: its visible text with every disclosure open, the drawings' words, its title and description.
async function pageWords(page, path) {
  await page.setViewportSize({ width: 1280, height: 900 });
  await open(page, path);
  await page.evaluate(() => document.querySelectorAll("details").forEach((d) => { d.open = true; }));
  // Labels set in capitals by CSS are read as written.
  await page.addStyleTag({ content: "* { text-transform: none !important; }" });
  return page.evaluate(() => {
    // CR-6 S6 (C13, N-B): the screen-reader note on links to other websites is not page copy.
    document.querySelectorAll("a > .visually-hidden").forEach((n) => { if (n.textContent.trim() === "(opens in a new tab)") n.remove(); });
    return {
    text: document.body.innerText,
    drawn: [...document.querySelectorAll("svg text")].map((t) => t.textContent).join(" "),
    title: document.title,
    description: document.querySelector('meta[name="description"]').getAttribute("content"),
  }; });
}

test.describe("C3: every entry of tests/cr4-copy.json is on its page, word for word", () => {
  for (const path of CR4_PAGES) {
    test(path, async ({ page }) => {
      const w = await pageWords(page, path);
      const hay = fold(`${w.text} ${w.drawn}`);
      const entries = COPY.entries.filter((e) => e.page === path || e.page === "*");
      expect(entries.length).toBeGreaterThan(20);
      const missing = [];
      for (const e of entries) {
        const where = e.key === "fixed:title" ? w.title : e.key === "fixed:description" ? w.description : hay;
        if (!where.includes(fold(e.text))) missing.push(`${e.section} ${e.key}: ${e.text.slice(0, 90)}`);
      }
      expect(missing).toEqual([]);
    });
  }
});

// ---------------------------------------------------------------- C4: the main page, /tools and the hand review
// CR-6 S3 (C3) puts three compact tool cards back on the main page (tests/cr6.spec.mjs, CR6-4); what this check holds is that
// CR-3's tool section ("The three tools", "Start where it worries you most.") stays off it. Renamed with S3, not named by
// the spec (owner's decision in the S3 pull request; review S3-2).
test("C4: the main page has three offers and not the old tool section; the tool cards and the hand review are on /tools and /aschecked", async ({ page }) => {
  await open(page, "/");
  const main = page.locator("main");
  await expect(main).not.toContainText("The three tools");
  await expect(main).not.toContainText("Start where it worries you most.");
  await expect(page.locator("#advisory [data-offer] h3")).toHaveText(["AI readiness assessment", "Transformation", "Strategy and governance"]);
  await expect(page.locator("#advisory").getByRole("link", { name: "See the offers in detail" })).toHaveAttribute("href", "/advisory");
  expect(await main.innerText()).not.toMatch(/hand review/i);
  await open(page, "/tools");
  await expect(page.locator('[data-section="T4"] h2')).toHaveText("Start where it worries you most.");
  await expect(page.locator('[data-section="T4"] .tool-card h3')).toHaveText(["AsBuild", "AsChecked", "AsRecorded"]);
  // Three across from 1024px (mock-up v8), one under another on phones.
  for (const [width, across] of [[1024, true], [1280, true], [390, false]]) {
    await page.setViewportSize({ width, height: 900 });
    const boxes = await page.locator('[data-section="T4"] .tool-card').evaluateAll((cs) => cs.map((c) => c.getBoundingClientRect()).map((b) => ({ x: b.left, y: b.top })));
    for (let i = 1; i < 3; i++) {
      if (across) { expect(Math.abs(boxes[i].y - boxes[0].y), `${width}`).toBeLessThan(2); expect(boxes[i].x, `${width}`).toBeGreaterThan(boxes[i - 1].x); }
      else expect(boxes[i].y, `${width}`).toBeGreaterThan(boxes[i - 1].y);
    }
  }
  await expect(page.locator('[data-section="T10"]')).toContainText("Rather not run it yourself? We run AsChecked on your project for you.");
  await expect(page.locator('[data-section="T10"]').getByRole("link", { name: "Ask for a hand review" })).toHaveAttribute("href", "/advisory#hand-review");
  await open(page, "/aschecked");
  await expect(page.locator('[data-section="S9"]')).toContainText("Want us to run it for you?");
});

// ---------------------------------------------------------------- C5: numbers only from the approved sentences
test.describe("C5: every figure in a page's main text sits inside one of that page's approved entries", () => {
  for (const path of CR4_PAGES) {
    test(path, async ({ page }) => {
      await page.setViewportSize({ width: 360, height: 800 });
      await open(page, path);
      // Each tile keeps its qualifier line, visible on a small phone.
      for (const tile of await page.locator("main .tile").all()) {
        await expect(tile.locator(".q"), path).toBeVisible();
        expect((await tile.locator(".q").innerText()).trim().length).toBeGreaterThan(5);
      }
      // The verbatim prompt and command blocks, and the drawings (their words are C8's), are left out.
      // Labels set in capitals by CSS are read as written.
      await page.addStyleTag({ content: "* { text-transform: none !important; }" });
      const text = await page.evaluate(() => {
        document.querySelectorAll("details").forEach((d) => { d.open = true; });
        document.querySelectorAll("main pre, main svg").forEach((e) => e.remove());
        // CR-6 S10 (spec 6.4; owner's decision in the S10 pull request): the record's two rows, copied from the published record, are held whole by tests/cr6.spec.mjs (S10, D7).
        document.querySelectorAll('main section[aria-label="Two rows from the first record"]').forEach((e) => e.remove());
        // CR-6 S6 (C13, N-B): the screen-reader note on links to other websites is not page copy.
        document.querySelectorAll("a > .visually-hidden").forEach((n) => { if (n.textContent.trim() === "(opens in a new tab)") n.remove(); });
        return document.querySelector("main").innerText;
      });
      // Every approved entry of the page is taken out of its text, longest first; no digit may be left. So no sentence
      // outside the approved ones can carry a number, even one made of allowed digits.
      let rest = fold(text);
      const entries = COPY.entries.filter((e) => (e.page === path || e.page === "*") && !/^fixed:(title|description)$/.test(e.key))
        .map((e) => fold(e.text)).sort((a, b) => b.length - a.length);
      for (const t of entries) rest = rest.split(t).join(" | ");
      const left = rest.split(" | ").filter((piece) => /\d/.test(piece)).map((piece) => piece.trim().slice(0, 80));
      expect(left).toEqual([]);
    });
  }
});

// ---------------------------------------------------------------- C6: words
const rawFile = (name) => readFileSync(new URL(`../site/${name}`, import.meta.url), "utf8");
const withoutPrompts = (html) => html.replace(/<pre[^>]*data-prompt[^>]*>[\s\S]*?<\/pre>/g, "");
test("C6: claim words only to deny them, and no wiring words for the tools, on every page", async ({ page }) => {
  for (const path of [...ALL_PAGES, "/no-such-page"]) {
    await page.goto(path);
    const text = await page.evaluate(() => {
      document.querySelectorAll("pre[data-prompt]").forEach((p) => p.remove());
      return document.body.innerText;
    });
    // CR-6 S9 (spec 6.3; owner's decision in the S9 pull request): two rules of AsChecked's report name the words to deny them.
    let rest = fold(text);
    for (const d of ["None: no \"safe\", \"secure\", \"robust\" or \"compliant\", and no strengths section","Fixed: the review cannot confirm anything is secure"]) rest = rest.replace(fold(d), "");
    for (const s of rest.split(/(?<=[.!?])\s+/)) {
      if (/\b(certified|compliant|secure)\b/i.test(s)) expect(s, path).toMatch(/\bnot\b/);
    }
    expect(text, path).not.toMatch(/\b(connects|syncs|feeds|pipelines?|integrates)\b/i);
  }
});

// A raw page file's words: its text, alt text, labels, titles and descriptions, meta tags and structured data, with
// other scripts, styles and the verbatim prompt blocks taken out.
const rawWords = (html) => withoutPrompts(html)
  .replace(/<script(?![^>]*application\/ld\+json)[^>]*>[\s\S]*?<\/script>/g, " ")
  .replace(/<style[^>]*>[\s\S]*?<\/style>/g, " ")
  .replace(/<[^>]*>/g, (tag) => " " + [...tag.matchAll(/\b(?:alt|content|aria-label|title)="([^"]*)"/g)].map((m) => m[1] + ".").join(" ") + " ")
  .replace(/&amp;/g, "&").replace(/&#x27;|&#39;/g, "'").replace(/&quot;/g, '"');
const PAGE_FILES = ["index.html", "tools.html", "asbuild.html", "aschecked.html", "asrecorded.html", "asbuild-prompt.html", "aschecked-prompt.html",
  "asrecorded-prompt.html", "playbook.html", "advisory.html", "about.html", "404.html"];
test("C6: the raw page files keep the same rules: claim words only to deny them, no wiring words", async () => {
  for (const file of PAGE_FILES) {
    const words = fold(rawWords(rawFile(file)));
    expect(words.length, file).toBeGreaterThan(1000);
    for (const s of words.split(/(?<=[.!?])\s+/)) {
      if (/\b(certified|compliant|secure)\b/i.test(s)) expect(s, file).toMatch(/\bnot\b/);
    }
    expect(words, file).not.toMatch(/\b(connects|syncs|feeds|pipelines?|integrates)\b/i);
  }
});

test("C6: /asrecorded and /asrecorded-prompt keep AsRecorded's word rules in their visible text and raw files", async ({ page }) => {
  for (const [path, file] of [["/asrecorded", "asrecorded.html"], ["/asrecorded-prompt", "asrecorded-prompt.html"]]) {
    await open(page, path);
    const text = await page.evaluate(() => {
      document.querySelectorAll("details").forEach((d) => { d.open = true; });
      document.querySelectorAll("pre[data-prompt]").forEach((p) => p.remove());
      return document.body.innerText;
    });
    for (const t of [text, withoutPrompts(rawFile(file))]) {
      expect(t, path).not.toMatch(/\b(approved|compliant|certified|secure|safe|audited|passed)\b/i);
      expect(t, path).not.toMatch(/\bno AI\b/i);
    }
  }
});

// ---------------------------------------------------------------- C7: the reports and guides
// CR-4: the reports and guides not yet public showed as plain text with "(once public)", never as links. CR-6 S4 (spec
// C5 item 1, decision D8): they link to the reviewed copies in this repository's docs/cr-4-sources/ (CR6-6 in
// tests/cr6.spec.mjs holds the addresses). Changed with S4, not named by the spec (owner's decision in the S4 pull request).
test("C7: the reports and guides are links to their reviewed copies; no \"(once public)\" is left", async ({ page }) => {
  for (const [path, n] of [["/tools", 3], ["/asbuild-prompt", 1], ["/aschecked-prompt", 1], ["/asrecorded-prompt", 1]]) {
    await open(page, path);
    await expect(page.locator("main"), path).not.toContainText("once public");
    await expect(page.locator('main a[href^="https://github.com/hevelius-ai/heveliusai.com/blob/main/docs/cr-4-sources/"]'), path).toHaveCount(n);
  }
});

// ---------------------------------------------------------------- C8: the new drawings
// CR-6 S3: the main page's ring and its numbered list left the site (decision R, owner 4 Dec 2026); their check went
// with them. Changed with S3, not named by the spec (owner's decision in the S3 pull request).

// The smallest drawn word of a visible drawing, in screen pixels.
const smallWords = (sel) => {
  const svg = document.querySelector(sel);
  const scale = svg.getBoundingClientRect().width / svg.viewBox.baseVal.width;
  return [...svg.querySelectorAll("text")].map((t) => [t.textContent, parseFloat(getComputedStyle(t).fontSize) * scale])
    .filter(([, px]) => Math.round(px * 10) / 10 < 13).map(([t, px]) => `${t}: ${px.toFixed(1)}px`);
};
// CR-6 S3: the main page's ring is gone (decision R); the main page keeps the layout check at phone widths.
test("C8: /asrecorded's wide ring keeps every word at 13px or more at 1280px; the main page has no layout problems on phones", async ({ page }) => {
  for (const width of [320, 360, 390, 600, 719]) {
    await page.setViewportSize({ width, height: 900 });
    await open(page, "/");
    expect(await page.evaluate(layoutProblems), `${width}px`).toEqual([]);
  }
  await page.setViewportSize({ width: 1280, height: 900 });
  await open(page, "/asrecorded");
  expect(await page.evaluate(smallWords, '[data-section="S3"] .diagram-wide svg')).toEqual([]);
});

// D1 v2, "Your line" (owner's pick of Fable's option B, 2 Dec 2026): a navy band is you; the change drops off it once to
// the AI builder, and each tool's result lands back on it: the receipt before "You merge", the other two after.
test("C8: D1 on /tools (the life of a change, your line): the same words in order, every result back on your line, 13px or more", async ({ page }) => {
  const L = [
    "A program on GitHub checks each change. AsBuild's check prompt: a second look at a PROVEN that matters. You get a receipt.",
    "An AI model reviews the whole project, read-only. AsChecked's quick-check prompt: after each feature. You get what to fix first.",
    "A program reads GitHub only. AsRecorded's gap prompt: answers what the record cannot show. You get a record.",
  ];
  for (const width of [1280, 1920, 1024, 390, 360]) {
    await page.setViewportSize({ width, height: 900 });
    await open(page, "/tools");
    const fig = page.locator('[data-section="T3"] figure.life.your-line');
    await expect(fig.locator(".yl-spine > li")).toHaveText(["You agree the checks", "Your AI builder builds", "You merge"]);
    await expect(fig.locator(".yl-tools > li .eyebrow")).toHaveText(["01 · Each change", "02 · Before real users", "03 · Each period"]);
    await expect(fig.locator(".yl-tools > li h3")).toHaveText(["AsBuild", "AsChecked", "AsRecorded"]);
    expect((await fig.locator(".yl-tools > li .yl-l").allInnerTexts()).map(fold)).toEqual(L);
    await expect(fig.locator(".dash-link")).toHaveText("Through GitHub only: AsBuild's check appears in the record");
    // Wide, the link is a dashed bracket under the three tools (no top edge); narrow, a dashed box.
    expect(await fig.locator(".dash-link").evaluate((el) => getComputedStyle(el).borderBottomStyle)).toBe("dashed");
    await expect(fig.locator("figcaption")).toHaveText("Every result comes back to you. No tool merges, blocks or lets anything in.");
    // The drawing's grammar: AsChecked is an AI (shaded, solid edge); AsBuild and AsRecorded are programs (dashed).
    const edges = await fig.locator(".yl-tools > li").evaluateAll((ls) => ls.map((l) => {
      const w = getComputedStyle(l).borderTopStyle !== "none" ? getComputedStyle(l) : getComputedStyle(l, "::before");
      return w.borderTopStyle;
    }));
    expect(edges, `${width}`).toEqual(["dashed", "solid", "dashed"]);
    // Every word at 13px or more, and nothing outside the screen.
    const small = await fig.evaluate((f) => [...f.querySelectorAll("*")].filter((e) => e.childNodes.length && [...e.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim()))
      .map((e) => [e.textContent.trim().slice(0, 30), parseFloat(getComputedStyle(e).fontSize)]).filter(([, px]) => px < 13));
    expect(small, `${width}`).toEqual([]);
    expect(await page.evaluate(layoutProblems), `${width}`).toEqual([]);
    // Every result sits on your line, in the life's order.
    const r = async (loc) => (await loc.boundingBox());
    const agree = await r(fig.locator(".yl-spine > li").nth(0)), ai = await r(fig.locator(".yl-spine > li").nth(1)), merge = await r(fig.locator(".yl-spine > li").nth(2));
    const got = [];
    for (let i = 0; i < 3; i++) got.push(await r(fig.locator(".yl-tools > li .yl-get").nth(i)));
    const band = await r(fig.locator(".yl-band"));
    if (width >= 1280) {
      // Wide: one band across; the steps and the three results all on it, left to right; the builder below it.
      for (const b of [agree, merge, ...got]) { expect(b.y, `${width}`).toBeGreaterThanOrEqual(band.y - 1); expect(b.y + b.height, `${width}`).toBeLessThanOrEqual(band.y + band.height + 1); }
      const xs = [agree, got[0], merge, got[1], got[2]].map((b) => b.x);
      for (let i = 1; i < xs.length; i++) expect(xs[i], `${width}`).toBeGreaterThan(xs[i - 1]);
      expect(ai.y, `${width}`).toBeGreaterThan(band.y + band.height);
    } else {
      // Narrow: the line is a rail down the left; each step and result is a tab on it, top to bottom.
      const ys = [agree, ai, got[0], merge, got[1], got[2]].map((b) => b.y);
      for (let i = 1; i < ys.length; i++) expect(ys[i], `${width}`).toBeGreaterThan(ys[i - 1]);
      for (const b of [agree, merge, ...got]) expect(Math.abs(b.x - band.x - band.width), `${width}: tab touches the rail`).toBeLessThan(4);
    }
  }
});

test("C8: D6 on /tools (one real change, three places): the three thread cards in order", async ({ page }) => {
  await open(page, "/tools");
  const cards = page.locator('[data-section="T6"] figure.thread li');
  // CR-6 S6 (C13, N-B): each card's link ends with the screen-reader note.
  await expect(cards.locator(".eyebrow")).toHaveText(["1 · the story, asrecorded #5 (opens in a new tab)", "2 · the build, asrecorded #7 (opens in a new tab)", "3 · the first record (opens in a new tab)"]);
  await expect(cards.locator(".receipt")).toHaveText(["AsBuild: WAITING FOR YOU", "AsBuild: PROVEN", "#7 · Agent and person · AsBuild: success"]);
  expect(await cards.locator("a").evaluateAll((as) => as.map((a) => a.getAttribute("href")))).toEqual([
    "https://github.com/hevelius-ai/asrecorded/pull/5", "https://github.com/hevelius-ai/asrecorded/pull/7",
    "https://github.com/hevelius-ai/asrecorded/blob/main/records/2026-11-10_to_2026-11-28/record.md"]);
});

// Review item 10: links that share their visible words but lead to different places are told apart by a label that
// starts with those words.
test("Links with the same words and different targets carry a label that starts with their words", async ({ page }) => {
  for (const path of CR4_PAGES) {
    await open(page, path);
    // CR-6 S6 (C13, N-B): a link's words are read without its screen-reader note "(opens in a new tab)".
    const links = await page.locator("main a[href]").evaluateAll((as) => as.map((a) => ({ text: a.innerText.replace(/\s*\(opens in a new tab\)$/, "").replace(/\s+/g, " ").trim(), href: a.getAttribute("href"), label: a.getAttribute("aria-label") })));
    const byText = {};
    for (const l of links) (byText[l.text] ??= []).push(l);
    for (const [text, ls] of Object.entries(byText)) {
      // The demo status line names the four verdicts for both demo apps, as on the live page (CR-2).
      if (["PROVEN", "NOT PROVEN", "WAITING FOR YOU", "UNRESOLVED"].includes(text)) continue;
      if (new Set(ls.map((l) => l.href)).size < 2) continue;
      const names = ls.map((l) => l.label || l.text);
      expect(new Set(names).size, `${path} "${text}"`).toBe(ls.length);
      for (const n of names) expect(n.startsWith(text), `${path} "${n}"`).toBe(true);
    }
  }
});

test("Every scroll box is a region with a name", async ({ page }) => {
  for (const path of ALL_PAGES) {
    await open(page, path);
    for (const box of await page.locator(".scroll").all()) {
      expect(await box.evaluate((el) => el.tagName), path).toBe("SECTION");
      await expect(box, path).toHaveAttribute("aria-label", /.+/);
    }
  }
});

test("C8: /asrecorded's ring: two drawings with the same words, the text alternative in the same order, 13px or more at 360px", async ({ page }) => {
  const words = (s) => (s.toLowerCase().match(/[a-z0-9'’-]+/g) || []).sort();
  for (const [width, shown, hidden] of [[1280, ".diagram-wide", ".diagram-tall"], [360, ".diagram-tall", ".diagram-wide"]]) {
    await page.setViewportSize({ width, height: 900 });
    await open(page, "/asrecorded");
    await expect(page.locator(`[data-section="S3"] figure ${shown} svg`)).toBeVisible();
    await expect(page.locator(`[data-section="S3"] figure ${hidden} svg`)).toBeHidden();
  }
  const fig = page.locator('[data-section="S3"] figure.diagram-orbit');
  const wide = (await fig.locator(".diagram-wide svg text").allTextContents()).join(" ");
  const tall = (await fig.locator(".diagram-tall svg text").allTextContents()).join(" ");
  expect(words(tall)).toEqual(words(wide));
  for (const [part, width] of [[".diagram-wide", 1280], [".diagram-tall", 360]]) {
    await page.setViewportSize({ width, height: 900 });
    const svg = fig.locator(`${part} svg`);
    await expect(svg).toHaveAccessibleName(/^How AsRecorded makes a record A ring of three stops/);
    const desc = (await svg.locator("desc").textContent()).toLowerCase();
    const roles = (await svg.locator(".dg-role").allTextContents()).map((r) => r.toLowerCase());
    expect(roles).toEqual(["you", "asrecorded", "the record"]);
    let at = -1;
    for (const r of roles) { const i = desc.indexOf(r, at + 1); expect(i, `${part} ${r}`).toBeGreaterThan(at); at = i; }
  }
  const small = await page.evaluate(() => {
    const svg = document.querySelector('[data-section="S3"] .diagram-tall svg');
    const scale = svg.getBoundingClientRect().width / svg.viewBox.baseVal.width;
    return [...svg.querySelectorAll("text")].map((t) => [t.textContent, parseFloat(getComputedStyle(t).fontSize) * scale])
      .filter(([, px]) => Math.round(px * 10) / 10 < 13).map(([t, px]) => `${t}: ${px.toFixed(1)}px`);
  });
  expect(small).toEqual([]);
});

// ---------------------------------------------------------------- C9: the S5 line
test("C9: each tool page's S5 line has the same five steps on phone and desktop, a row on desktop, a column on phones, the prompt step dashed", async ({ page }) => {
  for (const [path, dashed] of [["/asbuild", 4], ["/aschecked", 2], ["/asrecorded", 4]]) {
    const seen = {};
    for (const [width, kind] of [[1280, "row"], [390, "column"]]) {
      await page.setViewportSize({ width, height: 900 });
      await open(page, path);
      const steps = page.locator('[data-section="S5"] ol.flow > li');
      await expect(steps, path).toHaveCount(5);
      seen[width] = await steps.locator("strong").allTextContents();
      const boxes = await steps.evaluateAll((lis) => lis.map((li) => li.getBoundingClientRect()).map((b) => ({ x: b.left, y: b.top })));
      for (let i = 1; i < 5; i++) {
        if (kind === "row") { expect(boxes[i].x, `${path} ${width}`).toBeGreaterThan(boxes[i - 1].x); expect(Math.abs(boxes[i].y - boxes[0].y)).toBeLessThan(2); }
        else expect(boxes[i].y, `${path} ${width}`).toBeGreaterThan(boxes[i - 1].y);
      }
      const marked = await steps.evaluateAll((lis) => lis.map((li) => li.classList.contains("flow-prompt") && getComputedStyle(li).borderTopStyle === "dashed"));
      expect(marked, path).toEqual([1, 2, 3, 4, 5].map((n) => n === dashed));
      // Its label is text in the page (mock-up v8), not drawn by CSS.
      await expect(steps.nth(dashed - 1).locator(".flow-when"), path).toHaveText("when it matters");
      await expect(page.locator('[data-section="S5"] .flow-when'), path).toHaveCount(1);
    }
    expect(seen[390], path).toEqual(seen[1280]);
  }
});

// ---------------------------------------------------------------- C10: the dots
test("C10: the dots: 73 split 56 / 15 / 1 / 1 on /asbuild-prompt, 18 split 13 / 4 / 1 on /aschecked-prompt, each group labelled", async ({ page }) => {
  for (const [path, groups] of [
    ["/asbuild-prompt", [["dot-a", 56, "Both right: 56"], ["dot-b", 15, "Only the prompt: 15"], ["dot-c", 1, "Only AsBuild: 1"], ["dot-d", 1, "Neither: 1"]]],
    ["/aschecked-prompt", [["dot-a", 13, "Found by both: 13"], ["dot-b", 4, "Only AsChecked: 4"], ["dot-c", 1, "Only the prompt: 1"]]],
  ]) {
    await open(page, path);
    const fig = page.locator('[data-section="P3"] figure.dots-figure');
    await expect(fig.locator(".dots i"), path).toHaveCount(groups.reduce((n, g) => n + g[1], 0));
    for (const [cls, n] of groups) await expect(fig.locator(`.dots i.${cls}`), `${path} ${cls}`).toHaveCount(n);
    await expect(fig.locator(".dot-legend li"), path).toHaveText(groups.map((g) => g[2]));
    for (const [cls] of groups) await expect(fig.locator(`.dot-legend li.${cls}`), `${path} ${cls} legend`).toHaveCount(1);
  }
});

// ---------------------------------------------------------------- C11: commands only on the prompt pages
const COMMAND = /\bgh api\b|\bclaude -p\b|\bgit fetch\b|\bpython -m\b|(^|\s)--[a-z][a-z-]+/m;
// CR-6 S8 (spec 6.2 T-AB item 2; owner's decision in the S8 pull request): a tool page's quickstart shows its install
// commands (Claude Code's slash commands, checked in tests/cr6.spec.mjs); shell commands stay on the prompt pages.
test("C11: shell commands appear only on the prompt pages and in a tool's quickstart; the tool pages name the mechanism in plain words, linked to GitHub", async ({ page }) => {
  for (const path of ["/", "/tools", ...TOOL_PAGES, "/playbook", "/advisory", "/about"]) {
    await open(page, path);
    // CR-5, H1-A (owner, 3 Dec 2026): /playbook's dropdowns quote the three skills word for word, commands included,
    // like the prompt boxes of CR4-10. They are opened, so the rest of each dropdown is read, and only the quoted skill
    // text is left out.
    await page.evaluate(() => {
      document.querySelectorAll("details.skill").forEach((d) => { d.open = true; });
      document.querySelectorAll("details.skill .skill-text").forEach((t) => t.remove());
    });
    // CR-6 S10 (spec 6.4; owner's decision in the S10 pull request): a tool's quickstart shows the commands that get and run it (spec 6.4 item 2).
    expect(await page.evaluate(() => { const m = document.querySelector("main").cloneNode(true); m.querySelectorAll("#quickstart").forEach((q) => q.remove()); document.body.appendChild(m); const t = m.innerText; m.remove(); return t; }), path).not.toMatch(COMMAND);
  }
  // /aschecked-prompt's run steps use the desktop app only (mock-up v8), so it shows no command.
  for (const path of ["/asbuild-prompt", "/asrecorded-prompt"]) {
    await open(page, path);
    expect(await page.locator("main").innerText(), path).toMatch(COMMAND);
  }
  for (const path of TOOL_PAGES) {
    await open(page, path);
    const links = await page.locator('[data-section="S9"] a').evaluateAll((as) => as.map((a) => a.getAttribute("href")));
    // CR-6 S8 (spec 6.1, 6.2; owner's decision in the S8 pull request): AsBuild's details section points to its technical page, which links the repository.
    if (links.includes(`${path}-technical`)) {
      await open(page, `${path}-technical`);
      expect(await page.locator(`main a[href^="https://github.com/hevelius-ai${path}"]`).count(), path).toBeGreaterThan(0);
    } else expect(links.some((h) => h.startsWith(`https://github.com/hevelius-ai${path}`)), path).toBe(true);
  }
});

// Owner, 2 Dec 2026: the mark's right edge lined up with the right edge of the text and the cards below it.
// CR-6 S2 (C1, owner approved the design 4 Dec 2026): the emblem is centred in the right-hand 5 of 12 parts
// (tests/cr6.spec.mjs). This check holds its place: centred in that column from 1024px; below, at the left edge of the
// content, under the buttons; never past the content's right edge. Changed with S2, not named by the spec (review S2 M1).
test("C8: the main page's emblem is centred in the right-hand column from 1024px, and at the left of the content below", async ({ page }) => {
  for (const width of [900, 1000, 1024, 1280, 1920]) {
    await page.setViewportSize({ width, height: 900 });
    await open(page, "/");
    const m = await page.locator(".hero .wrap").evaluate((w) => {
      const c = getComputedStyle(w), r = w.getBoundingClientRect(), img = w.querySelector(".plate img").getBoundingClientRect();
      const cols = c.gridTemplateColumns.split(" ").map(parseFloat);
      const left = r.left + parseFloat(c.paddingLeft), right = r.right - parseFloat(c.paddingRight);
      return { cols: cols.length, colLeft: left + cols[0] + parseFloat(c.columnGap), left, right, img: { l: img.left, r: img.right, w: img.width } };
    });
    expect(m.img.w, `${width}px`).toBeGreaterThan(0);
    expect(m.img.r, `${width}px: inside the content`).toBeLessThanOrEqual(m.right + 0.5);
    if (width >= 1024) {
      expect(m.cols, `${width}px: two columns`).toBe(2);
      expect(Math.abs((m.img.l + m.img.r) / 2 - (m.colLeft + m.right) / 2), `${width}px: centred in the right-hand column`).toBeLessThanOrEqual(1);
    } else {
      expect(m.cols, `${width}px: one column`).toBe(1);
      expect(Math.abs(m.img.l - m.left), `${width}px: at the left of the content`).toBeLessThanOrEqual(1);
    }
  }
});
