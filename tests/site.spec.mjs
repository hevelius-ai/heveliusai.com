// Checks for heveliusai.com. Story codes (E1-S2-1 and so on) refer to section 8 of the
// Notion page "Hevelius website: proposal and requirements"; E5 codes to its section 14 and to
// the sub-page "Website FRD (CR-1): pages, content and diagrams".
import { test, expect } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
import { readdirSync, readFileSync } from "node:fs";

const EMAIL = "contact@heveliusai.com";
// Every page, in the sitemap's order (CR-4): the header's pages with the three tool pages after the hub, then the
// three prompt pages. Every check of section 6 runs on each of them.
// CR-6 S8: /asbuild-technical joins every site-wide check, in the sitemap's order.
const PAGES = ["/", "/tools", "/asbuild", "/aschecked", "/asrecorded", "/playbook", "/advisory", "/about",
  "/asbuild-prompt", "/asbuild-technical", "/aschecked-prompt", "/aschecked-technical", "/asrecorded-prompt", "/asrecorded-technical"]; // + S9, S10
// The header (CR-6, spec C2; CR3-2 updated): Home, Advisory, Tools, Playbook, About, Contact. Tools is a disclosure (a summary,
// not a link) that opens a menu with the hub and the three tools; so the header's links are the other five.
const NAV_PAGES = ["/", "/advisory", "/playbook", "/about"];
const NAV_TEXT = ["Home", "Advisory", "Playbook", "About", "Contact"];
const NAV_HREF = [...NAV_PAGES, "#contact"];
const NAV_ITEMS = ["Home", "Advisory", "Tools", "Playbook", "About", "Contact"];

// Phones in portrait, the same phones in landscape, then tablet and desktop (section 6).
const PHONES = [[320, 568], [360, 740], [375, 667], [390, 844], [412, 915], [430, 932]];
const VIEWPORTS = [
  ...PHONES.map(([w, h]) => ({ name: `${w} portrait`, width: w, height: h })),
  ...PHONES.map(([w, h]) => ({ name: `${w} landscape`, width: h, height: w })),
  { name: "768 tablet", width: 768, height: 1024 },
  { name: "1280 desktop", width: 1280, height: 800 },
  { name: "1920 desktop", width: 1920, height: 1080 },
];

const AXE_TAGS = ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"];

async function open(page, path = "/") {
  await page.goto(path);
  await page.evaluate(() => document.fonts.ready);
}

// Returns a description of every element that pokes out sideways or is clipped,
// ignoring content inside the areas that scroll on their own (.scroll) and text kept
// for screen readers only (clipped on purpose).
function layoutProblems() {
  const vw = document.documentElement.clientWidth;
  const problems = [];
  if (document.documentElement.scrollWidth > vw) {
    problems.push(`page scrolls sideways: ${document.documentElement.scrollWidth} > ${vw}`);
  }
  const hiddenOnPurpose = (el) => {
    for (let a = el; a; a = a.parentElement) if (getComputedStyle(a).clip !== "auto") return true;
    return false;
  };
  for (const el of document.querySelectorAll("body *")) {
    const scroller = el.closest(".scroll");
    if (scroller && scroller !== el) continue;
    const r = el.getBoundingClientRect();
    if (r.width === 0 && r.height === 0) continue;
    if (hiddenOnPurpose(el)) continue;
    const name = `${el.tagName.toLowerCase()}${el.id ? "#" + el.id : ""}${el.className && typeof el.className === "string" ? "." + el.className.split(" ").join(".") : ""}`;
    if (r.left < -0.5 || r.right > vw + 0.5) problems.push(`${name} is outside the screen (${Math.round(r.left)} to ${Math.round(r.right)} of ${vw})`);
    const cs = getComputedStyle(el);
    if (!el.classList.contains("scroll") && cs.overflowX !== "visible" && el.scrollWidth > el.clientWidth + 1) {
      problems.push(`${name} clips its content`);
    }
  }
  return problems;
}

for (const path of PAGES) {
  test.describe(`${path}`, () => {
    test.describe("E1-S2-2: no sideways scrolling at any width", () => {
      for (const vp of VIEWPORTS) {
        test(vp.name, async ({ page }) => {
          await page.setViewportSize({ width: vp.width, height: vp.height });
          await open(page, path);
          expect(await page.evaluate(layoutProblems)).toEqual([]);
        });
      }
    });

    test.describe("E1-S2-5: the phone's largest text size (200%)", () => {
      for (const [w, h] of [[320, 568], [390, 844], [844, 390]]) {
        test(`${w}x${h}`, async ({ page }) => {
          await page.setViewportSize({ width: w, height: h });
          await open(page, path);
          await page.addStyleTag({ content: "html { font-size: 200% !important; }" });
          expect(await page.evaluate(layoutProblems)).toEqual([]);
        });
      }
    });

    test("E1-S2-1: works with scripts off", async ({ browser }) => {
      const context = await browser.newContext({ javaScriptEnabled: false, reducedMotion: "reduce" });
      const page = await context.newPage();
      await page.goto(path);

      await expect(page.getByRole("banner")).toHaveCount(1);
      await expect(page.getByRole("navigation", { name: "Main" })).toHaveCount(1);
      await expect(page.getByRole("main")).toHaveCount(1);
      await expect(page.getByRole("contentinfo")).toHaveCount(1);

      await page.keyboard.press("Tab");
      const skip = page.getByRole("link", { name: "Skip to main content" });
      await expect(skip).toBeFocused();
      await expect(skip).toBeInViewport();

      const nav = page.getByRole("navigation", { name: "Main" }).getByRole("link");
      await expect(nav).toHaveText(NAV_TEXT);
      await expect(page.locator(".site-nav summary")).toHaveText("Tools");
      await page.locator('.site-nav a[href="#contact"]').click(); // the header's (CR-6 S6: the footer's row has one too)
      await expect(page).toHaveURL(/#contact$/);
      await expect(page.locator("#contact")).toBeInViewport();

      // The copy and menu buttons need a script, so they are not shown without one.
      await expect(page.getByRole("button", { name: "Copy address" })).toBeHidden();
      await expect(page.getByRole("button", { name: "Menu" })).toBeHidden();
      await context.close();
    });

    test.describe("E1-S1-1, E1-S2-3 and E3-S1-2: accessibility scan, WCAG 2.2 AA, both themes", () => {
      for (const scheme of ["light", "dark"]) {
        for (const width of [320, 1280]) {
          test(`${scheme} at ${width}`, async ({ page }) => {
            await page.setViewportSize({ width, height: 800 });
            await page.emulateMedia({ colorScheme: scheme });
            await open(page, path);
            const bg = await page.evaluate(() => getComputedStyle(document.body).backgroundColor);
            expect(bg).toBe(scheme === "dark" ? "rgb(11, 31, 58)" : "rgb(245, 246, 248)");
            const results = await new AxeBuilder({ page }).withTags(AXE_TAGS).analyze();
            expect(results.violations).toEqual([]);
          });
        }
      }
    });

    test("E1-S2-4: the page keeps clear of notches and system bars", async ({ page }) => {
      await open(page, path);
      const viewport = await page.locator('meta[name="viewport"]').getAttribute("content");
      expect(viewport).toContain("viewport-fit=cover");
      const css = await (await page.request.get("/styles.css")).text();
      for (const side of ["left", "right", "top", "bottom"]) expect(css).toContain(`env(safe-area-inset-${side})`);
    });

    test("E1-S2-6: every link and button is a 44px touch target, nothing needs hover", async ({ page }) => {
      await page.setViewportSize({ width: 390, height: 844 });
      await open(page, path);
      // Open the Tools menu (CR-4 header E), and show the skip link as a keyboard user would see it.
      await page.locator(".site-nav summary").click();
      await page.locator(".skip").focus();
      const targets = page.locator("a, button, summary");
      const count = await targets.count();
      expect(count).toBeGreaterThan(8);
      for (let i = 0; i < count; i++) {
        const t = targets.nth(i);
        if (!(await t.isVisible()) && !(await t.evaluate((el) => el.classList.contains("skip")))) continue;
        const box = await t.boundingBox();
        const label = (await t.textContent()).trim() || (await t.getAttribute("aria-label"));
        expect(box, label).not.toBeNull();
        expect(box.height, `${label} height`).toBeGreaterThanOrEqual(44);
        expect(box.width, `${label} width`).toBeGreaterThanOrEqual(24);
      }

      // Hover may only restyle (color, underline, the arrow's nudge); it never reveals or hides content.
      const hoverProps = await page.evaluate(() => {
        const props = [];
        for (const sheet of document.styleSheets) {
          const walk = (rules) => {
            for (const rule of rules) {
              if (rule.cssRules) walk(rule.cssRules);
              if (rule.selectorText && rule.selectorText.includes(":hover")) {
                for (const p of rule.style) props.push(p);
              }
            }
          };
          walk(sheet.cssRules);
        }
        return props;
      });
      for (const p of hoverProps) expect(p).toMatch(/^(color|text-decoration.*|background-color|border-color|transform)$/);
    });

    test("Section 6: text is at least 16px (footer 13px), pinch-zoom is never disabled", async ({ page }) => {
      await open(page, path);
      const viewport = await page.locator('meta[name="viewport"]').getAttribute("content");
      expect(viewport).not.toMatch(/user-scalable\s*=\s*(no|0)|maximum-scale/);
      const small = await page.evaluate(() => {
        const out = [];
        const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
        while (walker.nextNode()) {
          const node = walker.currentNode;
          if (!node.textContent.trim()) continue;
          const el = node.parentElement;
          if (el.closest(".skip")) continue;
          // The pictures are drawings: their labels scale with the picture, and each has a text alternative
          // with the same words (owner, 27 Oct 2026); CR-2 C and CR3-9 hold their phone drawings at 13px or more.
          if (el.closest(".diagram svg")) continue;
          const size = parseFloat(getComputedStyle(el).fontSize);
          // The footer may use 13px (owner decision, 9 Oct 2026); everything else stays at 16px or more.
          const min = el.closest(".site-footer") ? 13 : 16;
          if (size < min) out.push(`${size}px: ${node.textContent.trim().slice(0, 40)}`);
        }
        return out;
      });
      expect(small).toEqual([]);
    });

    test("Section 6: keyboard order is sensible and focus is always visible", async ({ page }) => {
      await open(page, path);
      const expected = await page.evaluate(() =>
        [...document.querySelectorAll('a[href], button, summary, [tabindex="0"]')]
          .filter((el) => el.offsetParent !== null || el.classList.contains("skip"))
          // CR-6 S6: a link inside a closed question (/advisory) takes no focus until its question opens.
          .filter((el) => !el.closest("details:not([open]) > :not(summary)"))
          .map((el) => el.outerHTML.slice(0, 80)),
      );
      for (const html of expected) {
        await page.keyboard.press("Tab");
        const focused = await page.evaluate(() => {
          const el = document.activeElement;
          const cs = getComputedStyle(el);
          return { html: el.outerHTML.slice(0, 80), outline: cs.outlineStyle, width: parseFloat(cs.outlineWidth) };
        });
        expect(focused.html).toBe(html);
        expect(focused.outline, focused.html).not.toBe("none");
        expect(focused.width, focused.html).toBeGreaterThanOrEqual(2);
      }
    });

    test("Section 6: motion follows the reduced-motion setting", async ({ page }) => {
      await page.emulateMedia({ reducedMotion: "reduce" });
      await open(page, path);
      expect(await page.evaluate(() => getComputedStyle(document.documentElement).scrollBehavior)).toBe("auto");
      const arrows = page.locator(".arrow");
      for (const a of await arrows.all()) {
        await a.hover();
        expect(await a.evaluate((el) => getComputedStyle(el, "::after").transform)).toBe("none");
      }
    });

    test("Section 5: headings never split a word across lines", async ({ page }) => {
      // Desktop Chrome and Edge hyphenate when told to, but the test browser has no hyphenation
      // dictionary, so the setting itself is checked as well as the lines it produces.
      for (const width of [320, 360, 390, 430, 640, 768, 1024, 1280, 1440, 1536, 1920]) {
        await page.setViewportSize({ width, height: 900 });
        await open(page, path);
        const problems = await page.evaluate(() => {
          const out = [];
          for (const el of document.querySelectorAll("h1, h2, h3")) {
            if (!el.offsetParent) continue;
            if (getComputedStyle(el).hyphens === "auto") out.push(`hyphens: auto on "${el.textContent.trim()}"`);
            const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
            for (let node; (node = walker.nextNode());) {
              // A word may break after its own hyphen ("AI-assisted"), never in the middle of a part.
              for (const m of node.data.matchAll(/[^\s-]+-?/g)) {
                const range = document.createRange();
                range.setStart(node, m.index);
                range.setEnd(node, m.index + m[0].length);
                const lines = new Set([...range.getClientRects()].filter((r) => r.width).map((r) => Math.round(r.top)));
                if (lines.size > 1) out.push(`"${m[0]}" split in "${el.textContent.trim()}"`);
              }
            }
          }
          return out;
        });
        expect(problems, `${width}px`).toEqual([]);
      }
    });

    test("Section 6: one main heading and headings in order", async ({ page }) => {
      await open(page, path);
      await expect(page.locator("h1")).toHaveCount(1);
      expect(await page.locator("html").getAttribute("lang")).toBe("en-US");
      const levels = await page.locator("h1, h2, h3, h4, h5, h6").evaluateAll((hs) => hs.map((h) => Number(h.tagName[1])));
      for (let i = 1; i < levels.length; i++) expect(levels[i]).toBeLessThanOrEqual(levels[i - 1] + 1);
    });

    test("E2-S4-1 and E2-S4-2: the address opens the mail program; the copy button copies it and announces it", async ({ browser }) => {
      const context = await browser.newContext({ permissions: ["clipboard-read", "clipboard-write"] });
      const page = await context.newPage();
      await open(page, path);
      const link = page.locator("#contact a", { hasText: EMAIL });
      await expect(link).toHaveAttribute("href", `mailto:${EMAIL}`);
      await expect(link).toBeVisible();
      const status = page.getByRole("status");
      await page.getByRole("button", { name: "Copy address" }).click();
      await expect(status).toHaveText("Address copied.");
      expect(await page.evaluate(() => navigator.clipboard.readText())).toBe(EMAIL);
      await context.close();
    });

    test("E2-S4-3: the footer carries the legal name, privacy, accessibility and independence", async ({ page }) => {
      await open(page, path);
      const footer = page.getByRole("contentinfo");
      await expect(footer).toContainText("Hevelius AI Group LLC, Florida, USA.");
      await expect(footer).toContainText("This site sets no cookies and runs no analytics.");
      await expect(footer).toContainText("This site aims to meet WCAG 2.2 level AA.");
      await expect(footer).toContainText("Hevelius AI Group is an independent company and is not affiliated with Anthropic.");
      await expect(footer).not.toContainText("Google Fonts");
    });

    test("E2-S3-1: no certification claim", async ({ page }) => {
      await open(page, path);
      // The one exception: the AsBuild page's "What AsBuild does not do" line names these words to deny them (CR-2, D).
      // CR4-10: the prompts are shown exactly as tested and are quoted text, so their boxes are left out.
      await page.evaluate(() => document.querySelectorAll("pre[data-prompt]").forEach((pre) => pre.remove()));
      let text = (await page.locator("body").innerText()).replace("It does not make code bug-free, secure or compliant.", "");
      // CR-6 S9 (spec 6.3; owner's decision in the S9 pull request): two rules of AsChecked's report name the words to deny them.
      for (const d of ["None: no \"safe\", \"secure\", \"robust\" or \"compliant\", and no strengths section","Fixed: the review cannot confirm anything is secure"]) text = text.replace(d, "");
      expect(text).not.toMatch(/\b(certified|compliant|secure)\b/i);
    });

    test("E3-S1-1: the logo is in the header and is the browser icon", async ({ page }) => {
      await open(page, path);
      await expect(page.getByRole("banner").getByRole("link", { name: /Hevelius AI Group/ }).locator("svg")).toBeVisible();
      await expect(page.locator('link[rel="icon"]')).toHaveAttribute("href", "favicon.svg");
    });

    test("E3-S2-1 and E4-S3-1: every request stays on the site and the page weighs at most 400 KB", async ({ page }) => {
      const requests = [];
      page.on("requestfinished", (r) => requests.push(r));
      await open(page, path);
      await page.waitForLoadState("networkidle");
      let total = 0;
      for (const r of requests) {
        expect(new URL(r.url()).origin, r.url()).toBe("http://localhost:4173");
        total += (await r.sizes()).responseBodySize;
      }
      expect(requests.length).toBeGreaterThan(5);
      expect(total, `${Math.round(total / 1000)} KB downloaded`).toBeLessThanOrEqual(400_000);
    });

    test("E4-S3-2: on a throttled phone connection, content shows within 2.5 s and nothing jumps", async ({ page }) => {
      await page.setViewportSize({ width: 390, height: 844 });
      const cdp = await page.context().newCDPSession(page);
      await cdp.send("Network.enable");
      // Lighthouse mobile profile (a mid-range phone on slow 4G): 150 ms round trip, 1.6 Mbit/s down, 4x slower CPU.
      await cdp.send("Network.emulateNetworkConditions", {
        offline: false, latency: 150, downloadThroughput: (1.6 * 1024 * 1024) / 8, uploadThroughput: (750 * 1024) / 8,
      });
      await cdp.send("Emulation.setCPUThrottlingRate", { rate: 4 });
      await page.goto(path, { waitUntil: "load" });
      await page.waitForTimeout(500);
      const metrics = await page.evaluate(
        () =>
          new Promise((resolve) => {
            let lcp = 0;
            let cls = 0;
            new PerformanceObserver((l) => { for (const e of l.getEntries()) lcp = e.startTime; }).observe({ type: "largest-contentful-paint", buffered: true });
            new PerformanceObserver((l) => { for (const e of l.getEntries()) if (!e.hadRecentInput) cls += e.value; }).observe({ type: "layout-shift", buffered: true });
            setTimeout(() => resolve({ lcp, cls }), 100);
          }),
      );
      expect(metrics.lcp, `largest paint at ${Math.round(metrics.lcp)} ms`).toBeLessThanOrEqual(2500);
      expect(metrics.cls, `layout shift ${metrics.cls}`).toBeLessThanOrEqual(0.1);
    });

    test("E4-S2-1 and E5-S2-1: title, description, canonical, share image and Open Graph tags", async ({ page }) => {
      await open(page, path);
      const url = `https://heveliusai.com${path}`;
      expect((await page.title()).length).toBeGreaterThan(10);
      await expect(page.locator('meta[name="description"]')).toHaveAttribute("content", /.{50,}/);
      await expect(page.locator('link[rel="canonical"]')).toHaveAttribute("href", url);
      await expect(page.locator('meta[property="og:url"]')).toHaveAttribute("content", url);
      await expect(page.locator('meta[property="og:title"]')).toHaveAttribute("content", /.+/);
      await expect(page.locator('meta[property="og:description"]')).toHaveAttribute("content", /.+/);
      const image = await page.locator('meta[property="og:image"]').getAttribute("content");
      expect(image).toMatch(/^https:\/\/heveliusai\.com\/img\/share[\w-]*\.png$/);
      const res = await page.request.get(new URL(image).pathname);
      expect(res.status(), image).toBe(200);
      const png = await res.body();
      expect([png.readUInt32BE(16), png.readUInt32BE(20)], `${image} is 1200 by 630`).toEqual([1200, 630]);
    });

    test("E5-S1-2: the structured data parses and every name in it is on the page", async ({ page }) => {
      await open(page, path);
      const blocks = await page.locator('script[type="application/ld+json"]').allTextContents();
      expect(blocks.length).toBe(1);
      const data = JSON.parse(blocks[0]);
      expect(data["@context"]).toBe("https://schema.org");
      const visible = (await page.locator("body").innerText()).replace(/\s+/g, " ");
      const checked = ["name", "legalName", "alternateName", "email", "description", "addressLocality", "serviceType"];
      const walk = (node) => {
        if (Array.isArray(node)) return node.forEach(walk);
        if (!node || typeof node !== "object") return;
        for (const [k, v] of Object.entries(node)) {
          if (checked.includes(k) && typeof v === "string") expect(visible, `${k}: "${v}"`).toContain(v);
          else walk(v);
        }
      };
      walk(data["@graph"]);
      // Nothing claimed that the site does not show: no ratings, reviews, prices or version numbers.
      expect(blocks[0]).not.toMatch(/aggregateRating|"review"|"offers"|softwareVersion|FAQPage|LocalBusiness/);
      const types = data["@graph"].map((n) => n["@type"]);
      const expected = {
        "/": ["WebSite", "Organization"],
        "/asbuild": ["Organization", "SoftwareApplication", "BreadcrumbList"],
        "/asbuild-technical": ["Organization", "BreadcrumbList"], // CR-6 S8
        "/aschecked-technical": ["Organization", "BreadcrumbList"], // CR-6 S9
        "/asrecorded-technical": ["Organization", "BreadcrumbList"], // CR-6 S10
        "/aschecked": ["Organization", "SoftwareApplication", "BreadcrumbList"],
        "/playbook": ["Organization", "WebPage", "BreadcrumbList"],
        "/advisory": ["Organization", "Service", "Service", "Service", "Service", "BreadcrumbList"],
        "/about": ["ProfilePage", "Person", "Organization", "BreadcrumbList"],
        "/tools": ["Organization", "BreadcrumbList"],
        "/asrecorded": ["Organization", "SoftwareApplication", "BreadcrumbList"],
        "/asbuild-prompt": ["Organization", "BreadcrumbList"],
        "/aschecked-prompt": ["Organization", "BreadcrumbList"],
        "/asrecorded-prompt": ["Organization", "BreadcrumbList"],
      }[path];
      expect(types).toEqual(expected);
    });

    test("E5-S2-2 and CR4-1: the header reaches its pages, Tools and Contact, in order, and marks where you are", async ({ page }) => {
      await open(page, path);
      const nav = page.getByRole("navigation", { name: "Main" });
      const links = nav.getByRole("link");
      await expect(links).toHaveText(NAV_TEXT);
      expect(await links.evaluateAll((as) => as.map((a) => a.getAttribute("href")))).toEqual(NAV_HREF);
      await expect(nav.locator(":scope > ul > li > a, :scope > ul > li > details > summary")).toHaveText(NAV_ITEMS);
      if (NAV_PAGES.includes(path)) {
        await expect(nav.locator('[aria-current="page"]')).toHaveCount(1);
        await expect(nav.locator('[aria-current="page"]')).toHaveAttribute("href", path);
        await expect(nav.locator('[aria-current="true"]')).toHaveCount(0);
      } else {
        // The hub, a tool or a prompt page: the Tools summary is marked as the section you are in, and the menu marks
        // the page itself when it is listed there (the hub and the three tool pages).
        await expect(nav.locator('summary[aria-current="true"]')).toHaveCount(1);
        const listed = ["/tools", "/asbuild", "/aschecked", "/asrecorded"].includes(path);
        await expect(nav.locator('[aria-current="page"]')).toHaveCount(listed ? 1 : 0);
        if (listed) await expect(nav.locator('[aria-current="page"]')).toHaveAttribute("href", path);
      }
      for (const target of PAGES) expect((await page.request.get(target)).status(), target).toBe(200);
    });

    test("E5-S2-2 (header E): on a phone the links stay on screen, and the Tools menu works by keyboard", async ({ page }) => {
      await page.setViewportSize({ width: 390, height: 844 });
      await open(page, path);
      const nav = page.getByRole("navigation", { name: "Main" });
      await expect(page.getByRole("button", { name: "Menu" })).toHaveCount(0);
      await expect(nav.getByRole("link", { name: "About" })).toBeVisible();
      await expect(nav.getByRole("link", { name: "How the three fit" })).toBeHidden();
      await nav.locator("summary").focus();
      await page.keyboard.press("Enter");
      await expect(nav.getByRole("link", { name: "How the three fit" })).toBeVisible();
      await page.keyboard.press("Tab");
      await expect(nav.getByRole("link", { name: "How the three fit" })).toBeFocused();
      await page.keyboard.press("Enter");
      await expect(page).toHaveURL(/localhost:4173\/tools$/);
      // Desktop: the same header, every link on screen.
      await page.setViewportSize({ width: 1280, height: 800 });
      await expect(page.getByRole("navigation", { name: "Main" }).getByRole("link", { name: "About" })).toBeVisible();
    });

    test("E5-S2-8: the owner's texts are word for word wherever they appear", async ({ page }) => {
      await open(page, path);
      const text = (await page.locator("body").innerText()).replace(/\s+/g, " ");
      expect(text).toContain(NAME_LINE);
      // CR-6 S6 (C8 item 4): /advisory keeps the paragraph's first sentence and the link; /about has it whole.
      if (path === "/about") expect(text).toContain(FOUNDER);
      if (path === "/advisory") expect(text).toContain("Hevelius AI Group is led by Christopher Zaczek.");
      // Removed from the main page on the owner's request, 2 Dec 2026; back in the founder card by decision P-A (CR-6 S3,
      // 4 Dec 2026): once, word for word. Changed with S3, not named by the spec (owner's decision in the S3 pull request).
      if (path === "/") expect(text.split(FOUNDER).length - 1).toBe(1);
      expect(text).not.toContain("inside global banks");
    });
  });
}

const FOUNDER = "Hevelius AI Group is led by Christopher Zaczek. He has 15+ years in financial services transformation and consulting with seven global banking institutions and a Big Four firm. Working from financial centers including Hong Kong, Singapore and London, he advised C-level executives and delivered projects across EMEA, APAC and the US.";
const NAME_LINE = "Named for Johannes Hevelius, who published the first atlas of the Moon from his own observations. We hold AI work to the same standard: trust what is proven and recorded.";

test("E5-S2-2: header and footer are the same on every page", async ({ page }) => {
  const parts = [];
  for (const path of PAGES) {
    await open(page, path);
    parts.push(await page.evaluate(() => ({
      nav: document.querySelector(".site-nav").outerHTML.replace(/ aria-current="(page|true)"/g, ""),
      footer: document.querySelector(".site-footer").outerHTML,
      logo: document.querySelector(".brand svg").outerHTML,
    })));
  }
  for (const p of parts.slice(1)) expect(p).toEqual(parts[0]);
});

// The header does not follow the reader down, so the footer offers the way back up (owner, 28 Oct 2026).
for (const path of PAGES) {
  test(`E5-S2-2: "Back to top" at the bottom of ${path} returns to the header on a phone`, async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await open(page, path);
    await page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight));
    const link = page.getByRole("link", { name: "Back to top" });
    await expect(link).toBeInViewport();
    const box = await link.boundingBox();
    expect(box.height).toBeGreaterThanOrEqual(44);
    await link.click();
    await expect.poll(() => page.evaluate(() => window.scrollY)).toBe(0);
    await expect(page.locator(".site-nav summary")).toBeInViewport();
  });
}

// ---------------------------------------------------------------- the main page
// CR-4 build (M1 B): the eyebrow and the mission are the live text; the bridge line is D-B2; the buttons are main.M1.buttons.
// CR-6 S2 (C1): the eyebrow's sentence is the opening's sentence, in sentence case; the buttons are "Get in touch" and
// "See the tools"; the mission sentence left the opening (it moves to the tools section in S3).
// The first build's opening sentence is gone (the approved copy wins), so the opening is held by C3 and this check.
test("E2-S1-1 and E2-S1-2: the opening names both offers and its buttons lead on", async ({ page }) => {
  await open(page);
  await expect(page.locator("h1")).toHaveText("AI you can trust, because you can verify it.");
  await expect(page.locator(".hero .lede")).toHaveText("We build tools that check AI-built work and help organizations adopt AI with structure, governance and evidence.");
  await expect(page.locator("main")).toContainText('AI can now write good code, fast. What it cannot do is vouch for its own work, or tell you what you did not know to ask for. "All tests pass", from the agent that wrote the code, is a claim, not evidence.');
  // One primary action to the contact band, one secondary to the tools.
  await expect(page.locator(".hero .actions a")).toHaveText(["Get in touch", "See the tools"]);
  await expect(page.locator(".hero .actions").getByRole("link", { name: "Get in touch" })).toHaveAttribute("href", "#contact");
  await page.locator(".hero .actions").getByRole("link", { name: "See the tools" }).click();
  await expect(page).toHaveURL(/\/tools$/);
  await expect(page.locator("h1")).toHaveText("Three free tools for people who build with AI agents");
});

// CR-4 build: "See the offers in detail" (D-B5) on the main page; the "How … works" links moved with the cards to /tools T4.
test("E5-S2-2: each main-page section leads to its own page", async ({ page }) => {
  await open(page);
  for (const [name, href] of [["Read the nine rules", "/playbook"], ["See the offers in detail", "/advisory"], ["More about Christopher", "/about"]]) {
    await expect(page.locator("main").getByRole("link", { name: new RegExp(`^${name}`) })).toHaveAttribute("href", href);
  }
  await open(page, "/tools");
  for (const [name, href] of [["How AsBuild works", "/asbuild"], ["How AsChecked works", "/aschecked"], ["How AsRecorded works", "/asrecorded"]]) {
    await expect(page.locator('[data-section="T4"]').getByRole("link", { name: new RegExp(`^${name}`) })).toHaveAttribute("href", href);
  }
});

// E1-S1-1, re-measured on M1 B with the wrapped header (design section 7). The main hero shows the simplified mark on its
// navy plate (mock-up v8) in place of the emblem image. Owner, 2 Dec 2026 (B1, "accept it"): with the wrapped header and
// the long eyebrow, the mission sentence ends past the first screen of a 320 x 568 phone (716px); nothing is hidden to
// make it fit. The check now holds what stays true: the headline is whole on the first screen, and the headline and its
// sentence come before the mark. CR-6 S2 (C1): the image is the emblem again (decision D1-A).
test("E2-S1-1: on a small phone the headline is on the first screen, and the headline and its sentence come before the mark", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 568 });
  await open(page);
  const h1 = await page.locator(".hero h1").boundingBox();
  const lede = await page.locator(".hero .lede").boundingBox();
  const mark = await page.getByRole("img", { name: /Hevelius emblem/ }).boundingBox();
  expect(h1.y + h1.height).toBeLessThanOrEqual(568);
  expect(mark.y).toBeGreaterThan(lede.y + lede.height);
});

// CR-4 build: the main page's AsBuild and AsChecked sections are gone; their cards are on /tools T4 (CH1).
test("E2-S2-1 and E2-S2-3: the tools' status lines, and the report illustration is labelled as one", async ({ page }) => {
  await open(page, "/tools");
  await expect(page.locator("#card-asbuild")).toContainText("Free and open source, MIT licence.");
  await expect(page.locator("#card-aschecked")).toContainText("Free, CC BY 4.0 licence.");
  await expect(page.locator("#card-asrecorded")).toContainText("Free and open source, MIT licence.");
  await expect(page.locator("#card-aschecked .evidence figcaption")).toHaveText("Illustration of a report, shortened");
  // No version and no commands in the tool cards or the main page's playbook section (owner, 28 Oct 2026; CR-2).
  for (const id of ["#card-asbuild", "#card-aschecked", "#card-asrecorded"]) {
    // The licence name "CC BY 4.0" is not a version.
    const text = (await page.locator(id).textContent()).replace("CC BY 4.0", "");
    expect(text, id).not.toMatch(/\bv?\d+\.\d+(\.\d+)?\b|\/as(build|checked|recorded)\b|install/i);
  }
  await open(page);
  expect(await page.locator("#playbook").textContent()).not.toMatch(/\bv?\d+\.\d+(\.\d+)?\b|\/as(build|checked)\b|install/i);
  await open(page, "/aschecked");
  await expect(page.locator(".opening .eyebrow")).toHaveText("Free and open · CC BY 4.0");
  await expect(page.locator(".evidence figcaption")).toHaveText("Illustration of a report, shortened");
});

// CR-4 build: the verdicts table on /asbuild became four verdict cards (E2-S2-4 row of the design's table). The
// scroll-box checks below now hold every scroll box (section or div) on the pages that have tables, and the hub's
// details table (T9), the widest table left on the site, for the forced overflow.
const VERDICTS = ".scroll";
const TABLE_PAGE = "/tools";
const TABLE_PAGES = ["/tools", "/asrecorded", "/asbuild-prompt", "/asbuild-technical", "/aschecked-prompt", "/aschecked-technical", "/asrecorded-prompt", "/asrecorded-technical"]; // CR-6 S8 to S10: + the technical pages

test("E2-S2-4: /asbuild shows the four verdicts as cards, each with its fixed meaning word for word and what you do", async ({ page }) => {
  await open(page, "/asbuild");
  const cards = page.locator('[data-section="S4"] .verdict');
  await expect(cards.locator("h3")).toHaveText(["PROVEN", "NOT PROVEN", "WAITING FOR YOU", "UNRESOLVED"]);
  const meanings = [
    "Every test you approved failed before the change and passes now, none of them was changed, and none of your app's other tests that ran failed.",
    "A test you approved still fails, or another of your app's tests failed. The receipt says what, in one line.",
    "A decision is yours: for example, new tests to approve, a locked test or a protected file was changed, or a test is missing.",
    "The check could not finish, for example because the tests could not run. Nothing is claimed.",
  ];
  const yours = ["Read it, and merge it if you want it.", "The work goes back to your agent.", "Look at what it names, and decide.", "Fix what it names, and push again."];
  for (let i = 0; i < 4; i++) {
    const text = (await cards.nth(i).innerText()).replace(/\s+/g, " ");
    expect(text).toContain(meanings[i]);
    expect(text).toContain(`You: ${yours[i]}`);
    await expect(cards.nth(i).locator("a")).toHaveAttribute("href", `https://github.com/hevelius-ai/asbuild-demo/pull/${i + 3}`);
  }
});

test("E2-S2-4: every table fits a small phone with the largest text, and scrolls in its own area, by keyboard, when it cannot", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 568 });
  // Under 640px the rows become cards, so every table fits and needs no keyboard stop; only code may scroll.
  for (const path of TABLE_PAGES) {
    await open(page, path);
    await page.addStyleTag({ content: "html { font-size: 200% !important; }" });
    const boxes = page.locator(`${VERDICTS}:not(.code)`);
    expect(await boxes.count(), path).toBeGreaterThan(0);
    for (const box of await boxes.all()) {
      await expect(box, path).toHaveAttribute("aria-label", /.+/);
      expect(await box.evaluate((el) => el.scrollWidth > el.clientWidth), path).toBe(false);
      await expect(box, path).not.toHaveAttribute("tabindex");
    }
    expect(await page.evaluate(layoutProblems), path).toEqual([]);
  }
  await open(page, TABLE_PAGE);
  await page.addStyleTag({ content: "html { font-size: 200% !important; }" });
  const area = page.locator("section.scroll", { has: page.locator("table") }).last();
  await expect(area).toHaveAttribute("aria-label", "Details for engineers");
  // Wider than its area, the table scrolls inside it, and the keyboard reaches and scrolls it.
  await page.addStyleTag({ content: ".scroll table { display: table !important; min-width: 60rem; }" });
  await expect(area).toHaveAttribute("tabindex", "0");
  await area.focus();
  await page.keyboard.press("ArrowRight");
  await expect.poll(() => area.evaluate((el) => el.scrollLeft)).toBeGreaterThan(0);
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth)).toBe(true);
});

test("E2-S2-4: a box that fits needs no keyboard stop; one that overflows gets it back", async ({ page }) => {
  // Desktop: the table fits, so Tab passes over it.
  await page.setViewportSize({ width: 1440, height: 900 });
  await open(page, TABLE_PAGE);
  await expect(page.locator(VERDICTS)).toHaveCount(2);
  const table = page.locator(VERDICTS, { has: page.locator("table") }).last();
  await expect(table).not.toHaveAttribute("tabindex");
  // A narrower window where the table is wider than its area: it can be reached by keyboard.
  await page.setViewportSize({ width: 700, height: 900 });
  const wide = await page.addStyleTag({ content: ".scroll table { min-width: 60rem; }" });
  await expect(table).toHaveAttribute("tabindex", "0");
  // Back to desktop with the table fitting again: the stop goes again.
  await wide.evaluate((el) => el.remove());
  await page.setViewportSize({ width: 1440, height: 900 });
  await expect(table).not.toHaveAttribute("tabindex");
});

test("E2-S2-4: with scripts off, the box keeps its keyboard stop", async ({ browser }) => {
  const context = await browser.newContext({ javaScriptEnabled: false, viewport: { width: 1440, height: 900 } });
  const page = await context.newPage();
  await page.goto(TABLE_PAGE);
  const boxes = page.locator(VERDICTS);
  await expect(boxes).toHaveCount(2);
  for (const box of await boxes.all()) await expect(box).toHaveAttribute("tabindex", "0");
  await context.close();
});

// CR-4 build (CH2): three offers on the main page; the hand review stays on /tools (T10) and /aschecked (S9), and C4 holds it.
test("E2-S3-1: advisory lists three offers and makes no certification claim", async ({ page }) => {
  await open(page);
  await expect(page.locator("#advisory .services h3")).toHaveText([
    "AI readiness assessment",
    "Transformation",
    "Strategy and governance",
  ]);
  const text = await page.locator("body").innerText();
  expect(text).not.toMatch(/\b(certified|compliant|secure)\b/i);
});

// CR-6 S3 (C3, decision P-A): the founder card puts the founder paragraph on the main page too, under the Advisory offers.
// Changed with S3, not named by the spec (owner's decision in the S3 pull request).
test("Section 12: the owner texts are word for word, and the founder text is on the main page only in the founder card", async ({ page }) => {
  await open(page);
  const text = (await page.locator("body").innerText()).replace(/\s+/g, " ");
  for (const owner of [
    "AI you can trust, because you can verify it.",
    "Named for Johannes Hevelius, who published the first atlas of the Moon from his own observations. We hold AI work to the same standard: trust what is proven and recorded.",
  ]) {
    expect(text).toContain(owner);
  }
  await expect(page.locator("#advisory .founder-strip p")).toHaveText(FOUNDER);
  expect(text.split(FOUNDER).length - 1).toBe(1);
  expect(text).not.toContain("Who you work with");
});

test("E3-S1-1: the logo is in the header and is the browser icon, with a text alternative", async ({ page }) => {
  await open(page);
  await expect(page.getByRole("link", { name: /Hevelius AI Group/ }).locator("svg")).toBeVisible();
  await expect(page.locator('link[rel="icon"]')).toHaveAttribute("href", "favicon.svg");
  // CR-4 build: the main hero showed the simplified mark on its navy plate (mock-up v8). CR-6 S2 (C1, D1-A): the emblem.
  await expect(page.getByRole("img", { name: /Hevelius emblem/ })).toBeVisible();
  for (const href of ["favicon.svg", "img/apple-touch-icon.png", "img/icon-192.png", "img/icon-512.png", "img/share.png"]) {
    expect((await page.request.get(`/${href}`)).status(), href).toBe(200);
  }
});


// CR-6 S4 (spec C5 item 6): the title says what the company offers. Changed with S4, not named by the spec (owner's
// decision in the S4 pull request).
test("E5-S1-1: the main page's title names the company and what it offers; its description is kept", async ({ page }) => {
  await open(page);
  await expect(page).toHaveTitle("Hevelius AI Group: AI advisory and verification tools");
  await expect(page.locator('meta[name="description"]')).toHaveAttribute("content", /AsBuild.*AsChecked/);
  await expect(page.locator('meta[property="og:image"]')).toHaveAttribute("content", "https://heveliusai.com/img/share.png");
});

// N2, rewritten for CR-3 (22 Nov 2026): the mission, the descriptions and the contact text name AsBuild and AsChecked.
// The headline stays as it is (owner text).
// CR-4 build: the opening is M1 B; its mission is the live text and its bridge line D-B2 (the first build's sentences are
// replaced by the approved copy). The descriptions and the contact band are kept (D-B6).
test("N2 and CR4-5: the main page's mission, descriptions and contact text cover all three tools", async ({ page }) => {
  await open(page);
  // CR-6 S2 (C1): the mission left the opening. CR-6 S3 (C3): it opens the tools section; the bridge line is gone and
  // the three tool cards name the tools. Changed with S3, not named by the spec (owner's decision in the S3 pull request).
  const opening = (await page.locator("main").innerText()).replace(/\s+/g, " ");
  expect(opening).toContain('AI can now write good code, fast. What it cannot do is vouch for its own work, or tell you what you did not know to ask for. "All tests pass", from the agent that wrote the code, is a claim, not evidence.');
  await expect(page.locator("#tools .card-title")).toHaveText(["AsBuild", "AsChecked", "AsRecorded"]);
  expect(opening).not.toMatch(/records proof|until a program proves it/);
  await expect(page.locator('meta[name="description"]')).toHaveAttribute("content", "Hevelius AI Group builds AsBuild, AsChecked and AsRecorded, free tools that check and record AI-built work, and helps organizations adopt AI with structure, governance and evidence.");
  await expect(page.locator('meta[property="og:description"]')).toHaveAttribute("content", "AI you can trust, because you can verify it. AsBuild, AsChecked and AsRecorded, free tools that check and record what AI builds, and advisory on AI adoption.");
  await expect(page.locator("#contact")).toContainText("Write to us about AsBuild, AsChecked, AsRecorded or advisory work. Tell us about your team and what you want to achieve. We reply by email.");
});

// ---------------------------------------------------------------- the pages beside the main one (CR-1 to CR-3)

test("E5-S2-1: each page beside the main one has its own title, main heading, description and share image", async ({ page }) => {
  const pages = {
    "/asbuild": ["AsBuild: AI-written code, checked against tests you approved | Hevelius AI Group", "AsBuild", "share-asbuild.png"],
    "/aschecked": ["AsChecked: a read-only review of what you built with AI | Hevelius AI Group", "AsChecked", "share-aschecked.png"],
    "/playbook": ["The Hevelius playbook: nine rules for building with AI agents | Hevelius AI Group", "The Hevelius playbook", "share-playbook.png"],
    "/advisory": ["AI readiness, transformation and governance advisory | Hevelius AI Group, Naples FL", "AI adoption, from first assessment to working practice.", "share-advisory.png"],
    "/about": ["About Christopher Zaczek and Hevelius AI Group | Hevelius AI Group", "Who you work with", "share-about.png"], // CR-6 S6 (C9)
  };
  for (const [path, [title, h1, share]] of Object.entries(pages)) {
    await open(page, path);
    await expect(page).toHaveTitle(title);
    await expect(page.locator("h1")).toHaveText(h1);
    await expect(page.locator('meta[property="og:image"]')).toHaveAttribute("content", `https://heveliusai.com/img/${share}`);
  }
});

// The site's four pictures (CR-3): the two-check ring on the main page, the AsBuild ring, the twelve areas on
// /aschecked and the three-phase moon path on /playbook. Each has a wide drawing and a phone drawing, shown from `wide`
// pixels up: 720 for the rings, 1024 for the two CR-3 pictures (V1, owner, 22 Nov 2026).
const PICTURES = [
  // CR-6 S8 (spec 6.1, 6.2; owner's decision in the S8 pull request) and decision A2: the ring keeps every word at 16px, so it shows from 1024px.
  { path: "/asbuild", figure: "figure.diagram-orbit", wide: 1024, name: /^How a change travels through AsBuild A ring of three stops/ },
  // CR-4 build: AsRecorded's ring, in the same style (drawings.js).
  // CR-6 S10 and decision A2: the ring shows from 1024px, as AsBuild's.
  { path: "/asrecorded", figure: "figure.diagram-orbit", wide: 1024, name: /^How AsRecorded makes a record A ring of three stops/ },
  { path: "/aschecked", figure: "figure.diagram-read", wide: 1024, name: /^What AsChecked reads, and what comes out A ring of twelve areas/ },
  { path: "/playbook", figure: "figure.diagram-read", wide: 1024, name: /^The playbook in three phases A rising path of five moons/ },
];

test("E5-S2-6: each picture fits the screen and swaps to its phone drawing under its breakpoint", async ({ page }) => {
  for (const pic of PICTURES) {
    for (const [width, shown, hidden] of [[1280, ".diagram-wide", ".diagram-tall"], [pic.wide, ".diagram-wide", ".diagram-tall"], [pic.wide - 1, ".diagram-tall", ".diagram-wide"], [390, ".diagram-tall", ".diagram-wide"]]) {
      await page.setViewportSize({ width, height: 900 });
      await open(page, pic.path);
      const svg = page.locator(`${pic.figure} ${shown} svg`);
      await expect(svg, `${pic.path} at ${width}`).toBeVisible();
      await expect(page.locator(`${pic.figure} ${hidden} svg`)).toBeHidden();
      await expect(svg).toHaveAttribute("role", "img");
      await expect(svg).toHaveAccessibleName(pic.name);
      const box = await svg.boundingBox();
      expect(box.x, `${pic.path} at ${width}`).toBeGreaterThanOrEqual(0);
      expect(box.x + box.width, `${pic.path} at ${width}`).toBeLessThanOrEqual(width);
    }
  }
});

// Contrast of a colour against the picture's background, by the WCAG formula.
function textContrastProblems(figureSelector) {
  const rgb = (s) => s.match(/[\d.]+/g).slice(0, 3).map(Number);
  const lum = ([r, g, b]) => {
    const f = (c) => { c /= 255; return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4; };
    return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b);
  };
  const ratio = (a, b) => { const [x, y] = [lum(a), lum(b)].sort((m, n) => n - m); return (x + 0.05) / (y + 0.05); };
  const figure = document.querySelector(figureSelector);
  const bg = rgb(getComputedStyle(figure).backgroundColor);
  const out = [];
  let checked = 0;
  for (const svg of figure.querySelectorAll("svg")) {
    if (!svg.getClientRects().length) continue;
    for (const t of svg.querySelectorAll("text")) {
      // Text drawn on a filled disc (dg-on…) sits on the disc's colour, not on the picture's background.
      if ([...t.classList].some((c) => c.startsWith("dg-on"))) continue;
      checked++;
      const r = ratio(rgb(getComputedStyle(t).fill), bg);
      if (r < 4.5) out.push(`${t.textContent.trim()}: ${r.toFixed(2)}`);
    }
  }
  return { checked, out, bg: getComputedStyle(figure).backgroundColor };
}

test("E5-S2-6: the pictures follow the dark theme, and their words stay readable in both themes", async ({ page }) => {
  for (const scheme of ["light", "dark"]) {
    await page.emulateMedia({ colorScheme: scheme });
    for (const width of [1280, 390]) {
      await page.setViewportSize({ width, height: 900 });
      for (const pic of PICTURES) {
        await open(page, pic.path);
        const r = await page.evaluate(textContrastProblems, pic.figure);
        const where = `${pic.path} ${scheme} ${width}`;
        expect(r.bg, where).toBe(scheme === "dark" ? "rgb(11, 31, 58)" : "rgb(245, 246, 248)");
        expect(r.checked, where).toBeGreaterThan(5);
        expect(r.out, where).toEqual([]);
      }
    }
  }
});

// The five moons and the arrows between them sit on one straight line (owner, 28 Oct 2026). The playbook's
// picture reuses that geometry unchanged (CR-3).
test("E5-S2-6: the moon path's arrows and moon centres lie on one straight line", async ({ page }) => {
  await open(page, "/playbook");
  const offsets = await page.evaluate(() => {
    const svg = document.querySelector('.diagram-wide svg[aria-labelledby="path-t path-d"]');
    const num = (el, a) => Number(el.getAttribute(a));
    const lines = [...svg.querySelectorAll('line[marker-end="url(#path-ah)"]')];
    const [ax, ay, bx, by] = [num(lines[0], "x1"), num(lines[0], "y1"), num(lines.at(-1), "x2"), num(lines.at(-1), "y2")];
    const off = (x, y) => Math.abs((bx - ax) * (ay - y) - (ax - x) * (by - ay)) / Math.hypot(bx - ax, by - ay);
    const points = lines.flatMap((l) => [[num(l, "x1"), num(l, "y1")], [num(l, "x2"), num(l, "y2")]]);
    const centres = [...svg.querySelectorAll(".dg-halo")].map((c) => [num(c, "cx"), num(c, "cy")]);
    return { lines: lines.length, count: centres.length, worst: Math.max(...[...points, ...centres].map(([x, y]) => off(x, y))) };
  });
  expect(offsets.lines).toBe(4);
  expect(offsets.count).toBe(5);
  expect(offsets.worst).toBeLessThan(0.25);
});

test("E5-S2-3: the about page carries the founder text, the photo, the company and the LinkedIn link", async ({ page }) => {
  await open(page, "/about");
  const text = (await page.locator("main").innerText()).replace(/\s+/g, " ");
  expect(text).toContain(FOUNDER);
  expect(text).toContain(NAME_LINE);
  expect(text).toContain("Hevelius AI Group LLC is an AI advisory and developer-tools company in Naples, Florida, founded in 2026 by Christopher Zaczek. It builds AsBuild, a Claude Code plugin; AsChecked, a review method that runs in the AI tool you already use; and AsRecorded, a command-line tool that records how each change reached a GitHub repository. It publishes the rules it builds by, and advises organizations on AI readiness, transformation and governance.");
  expect(text).toContain("Hevelius AI Group is a company in Naples, Florida, and has no connection to any astronomical institution.");
  const photo = page.getByRole("img", { name: "Christopher Zaczek, founder of Hevelius AI Group" });
  await expect(photo).toBeVisible();
  expect(await photo.evaluate((img) => img.naturalWidth)).toBe(640);
  const linkedin = page.getByRole("link", { name: "Christopher on LinkedIn (opens in a new tab)" });
  await expect(linkedin).toHaveAttribute("href", "https://www.linkedin.com/in/christopher-zaczek-34b95375/");
  await expect(linkedin).toHaveAttribute("target", "_blank");
  await expect(linkedin).toHaveAttribute("rel", /noopener/);
  const data = JSON.parse(await page.locator('script[type="application/ld+json"]').textContent());
  const profile = data["@graph"].find((n) => n["@type"] === "ProfilePage");
  const person = data["@graph"].find((n) => n["@type"] === "Person");
  expect(profile.mainEntity["@id"]).toBe(person["@id"]);
  expect(person.sameAs).toEqual(["https://www.linkedin.com/in/christopher-zaczek-34b95375/"]);
  const org = data["@graph"].find((n) => n["@type"] === "Organization");
  expect(org.sameAs).toEqual(["https://www.linkedin.com/company/hevelius-ai-group-llc/"]);
  expect(org.founder["@id"]).toBe(person["@id"]);
});

// CR-6 S6 (decision Q; owner's decision in the S6 pull request): the approved answer to "Where do you work?" repeats the
// sentence, so it is on the page twice: in the introduction and in that answer, nowhere else.
test("E5-S2-4: the Southwest Florida sentence is in the advisory page's introduction and in the answer to \"Where do you work?\", and there are no city pages", async ({ page }) => {
  await open(page, "/advisory");
  await page.evaluate(() => document.querySelectorAll("details").forEach((d) => { d.open = true; }));
  const text = await page.locator("main").innerText();
  expect(text.match(/Southwest Florida/g)).toHaveLength(2);
  const sentence = "We work in person across Southwest Florida and remotely with clients anywhere.";
  await expect(page.locator(".opening .lede")).toContainText(sentence);
  await expect(page.locator("#questions details", { hasText: "Where do you work?" }).locator("p")).toHaveText(sentence);
  await expect(page.locator(".offer h3")).toHaveText(["AI readiness assessment", "Transformation", "Strategy and governance", "AsChecked hand review"]);
  expect(text).toContain("We have spent 15+ years on those programs with global banks"); // CR-6 S6 (decision A3)
  for (const city of ["/southwest-florida", "/naples", "/fort-myers"]) expect((await page.request.get(city)).status(), city).toBe(404);
});

test("E5-S2-4: the offers heading stays on one line from 640px", async ({ page }) => {
  for (const width of [640, 768, 1024, 1280, 1920]) {
    await page.setViewportSize({ width, height: 900 });
    await open(page, "/advisory");
    const lines = await page.locator("#offers-h").evaluate((h) => {
      const r = document.createRange(); r.selectNodeContents(h);
      return new Set([...r.getClientRects()].map((c) => Math.round(c.top))).size;
    });
    expect(lines, `${width}px`).toBe(1);
  }
});

// ---------------------------------------------------------------- crawl files

test("E5-S3-1: robots.txt names the search crawlers and the sitemap", async ({ page }) => {
  const robots = await (await page.request.get("/robots.txt")).text();
  expect(robots.startsWith("User-agent: *\nAllow: /\n")).toBe(true);
  for (const bot of ["Googlebot", "Bingbot", "OAI-SearchBot", "ChatGPT-User", "PerplexityBot", "Perplexity-User", "Claude-SearchBot", "Claude-User"]) {
    expect(robots).toContain(`User-agent: ${bot}\nAllow: /\n`);
  }
  expect(robots).not.toMatch(/Disallow/);
  // Content Signals (contentsignals.org): search and answers yes, model training no (owner, 5 Nov 2026).
  expect(robots).toContain("User-agent: *\nAllow: /\nContent-Signal: search=yes, ai-input=yes, ai-train=no\n");
  expect(robots.trim().endsWith("Sitemap: https://heveliusai.com/sitemap.xml")).toBe(true);
});

test("E5-S3-2 and CR4-8: the sitemap lists exactly the site's pages (fourteen since CR-6 S10), in order, each with a date", async ({ page }) => {
  const sitemap = await (await page.request.get("/sitemap.xml")).text();
  const urls = [...sitemap.matchAll(/<url>\s*<loc>([^<]+)<\/loc>\s*<lastmod>(\d{4}-\d{2}-\d{2})<\/lastmod>\s*<\/url>/g)];
  expect(urls.map((m) => m[1])).toEqual(PAGES.map((p) => `https://heveliusai.com${p}`));
  expect((sitemap.match(/<url>/g) || []).length).toBe(PAGES.length);
});

test("E5-S3-3: the IndexNow key file is at the site root", async ({ page }) => {
  const key = "6ddfe82a30b62080a22097f94408d412";
  const res = await page.request.get(`/${key}.txt`);
  expect(res.status()).toBe(200);
  expect((await res.text()).trim()).toBe(key);
});

// ---------------------------------------------------------------- one look across all pages (owner, 28 Oct 2026)
// The same kind of element looks the same on every page: font, size, weight, line height, letter spacing, case and
// colour; sections have the same spacing; hairlines run the width of their section or column; and every two-column
// layout starts its right-hand column on the same line.
function lookOfEveryElement() {
  const sig = (el, pseudo) => { const c = getComputedStyle(el, pseudo); return [c.fontFamily.split(",")[0], c.fontSize, c.fontWeight, c.lineHeight, c.letterSpacing, c.textTransform, c.color].join(" | "); };
  const out = [];
  const q = (s) => [...document.querySelectorAll(s)];
  const shown = (el) => el.getClientRects().length && !el.closest(".visually-hidden") && getComputedStyle(el).clip === "auto";
  const outsideBands = (els) => els.filter((e) => !e.closest(".band, .site-footer, figure, table"));
  const add = (group, els, fn = sig, pseudo) => { for (const el of els) if (shown(el)) out.push([group, fn(el, pseudo), (el.textContent || "").trim().slice(0, 30)]); };
  // CR-6 S2 (C1): the homepage opening is a navy band. Its headline and button keep every page's shape (font, size,
  // weight, line height, spacing, case) in the band's colours; its sentence is a kind of its own (18px on phones).
  const offNavy = (els) => els.filter((e) => !e.closest(".on-navy"));
  const onNavy = (els) => els.filter((e) => e.closest(".on-navy"));
  const shape = (el, pseudo) => sig(el, pseudo).split(" | ").slice(0, 6).join(" | ");
  add("main heading", offNavy(q("main h1")));
  add("main heading, shape", q("main h1"), shape);
  add("main heading on the navy opening", onNavy(q("main h1")));
  add("sentence of the navy opening", onNavy(q("main .lede")));
  add("section heading", outsideBands(q("main h2")));
  add("sub-heading", outsideBands(q("main h3")));
  add("section label", outsideBands(q("main .label, main .eyebrow")));
  add("introduction", offNavy(q("main .lede, main .quote-lead")));
  // CR-6 S8 (spec 6.1, 6.2; owner's decision in the S8 pull request): the tool pages' type sentence and glossary strip are kinds of their own.
  add("body text", outsideBands(q("main p")).filter((p) => !p.matches(".muted, .lede, .label, .eyebrow, .email, .status, .kind, .glossary") && !p.closest(".copy-row, .offer, .quote-lead") && !p.querySelector(".arrow, .tap")));
  add("type sentence", q("main .opening .kind"));
  add("glossary strip", q("main .glossary"));
  add("secondary text", outsideBands(q("main p.muted")));
  add("step title", q("main .steps li > strong"));
  add("step number", q("main .steps li"), sig, "::before");
  add("list item", outsideBands(q("main .points li, main .facts li")));
  add("table header", q("main table:not(.plain) thead th"));
  add("table role", q("main table:not(.plain) tbody th"));
  add("table text", q("main table:not(.plain) tbody td"));
  // CR-4: the plain tables on the hub, /asrecorded and the prompt pages are one look of their own.
  add("plain table header", q("main table.plain thead th"));
  add("plain table text", q("main table.plain tbody td"));
  add("primary button", offNavy(q("main .btn-primary")));
  add("primary button, shape", q("main .btn-primary"), shape);
  add("primary button on the navy opening", onNavy(q("main .btn-primary")));
  add("arrow link", q("main .arrow"));
  add("contact heading", q("main .band h2"));
  add("contact address", q("main .email"));
  // CR-6 S1 (owner, 4 Dec 2026): Contact is a button in the header; it is checked as its own kind on every page.
  add("header link", q(".site-nav a:not(.btn)"));
  add("header button", q(".site-nav .btn"));
  add("section spacing", outsideBands(q("main > section")), (el) => { const c = getComputedStyle(el); return `${c.paddingTop} ${c.paddingBottom}`; });
  add("opening spacing", q(".hero .wrap, .opening .wrap"), (el) => { const c = getComputedStyle(el); return `${c.paddingTop} ${c.paddingBottom}`; });
  add("contact band", q("main > section#contact"), (el) => { const c = getComputedStyle(el); return `${c.backgroundColor} ${c.paddingTop} ${c.paddingBottom}`; });
  for (const h of outsideBands(q("main > section .section-head h2"))) {
    const l = h.previousElementSibling;
    if (l && l.matches(".label")) out.push(["gap from label to heading", Math.round(h.getBoundingClientRect().top - l.getBoundingClientRect().bottom) + "px", h.textContent.trim()]);
  }
  for (const head of outsideBands(q("main > section .section-head"))) {
    if (head.closest(".side")) continue;
    const next = head.nextElementSibling || head.parentElement.nextElementSibling;
    if (next && next.getClientRects().length) out.push(["gap from heading to content", Math.round(next.getBoundingClientRect().top - head.getBoundingClientRect().bottom) + "px", head.textContent.trim().slice(0, 30)]);
  }
  // Hairlines: a section's line runs the width of its section, or of its column in a paired section.
  for (const s of outsideBands(q("main > section"))) {
    const wrap = s.querySelector(".wrap");
    if (!wrap) continue;
    const content = (el) => { const c = getComputedStyle(el); return el.clientWidth - parseFloat(c.paddingLeft) - parseFloat(c.paddingRight); };
    if (wrap.classList.contains("side") && getComputedStyle(wrap).display === "grid") {
      out.push(["hairline", "spans its section", s.querySelector("h2").textContent.trim()]);
      continue;
    }
    for (const l of s.querySelectorAll(".section-head > .label")) {
      if (!shown(l)) continue;
      const column = l.closest(".block") || wrap;
      const full = Math.abs(l.getBoundingClientRect().width - (column === wrap ? content(wrap) : column.getBoundingClientRect().width)) <= 1;
      out.push(["hairline", full ? "spans its section" : `stops at ${Math.round(l.getBoundingClientRect().width)}px`, l.textContent.trim()]);
    }
  }
  // Text beside a heading starts level with it: the introduction with the page title, a section's text with its heading.
  for (const [text, heading] of [...q("main .opening .lede").map((l) => [l, l.parentElement.querySelector("h1")]), ...q("main .side").map((s) => [s.querySelector(".prose, .facts"), s.querySelector("h2")])]) {
    if (!text || !heading || getComputedStyle(text.parentElement.closest(".wrap")).display !== "grid") continue;
    const beside = text.getBoundingClientRect().left > heading.getBoundingClientRect().right;
    if (!beside) continue;
    const off = Math.round(text.getBoundingClientRect().top - heading.getBoundingClientRect().top);
    out.push(["text beside a heading starts level with it", Math.abs(off) <= 1 ? "level" : `off by ${off}px`, heading.textContent.trim().slice(0, 30)]);
  }
  for (const el of q("main .side, main .split, main .founder, main .opening .wrap, main .band-inner")) {
    const cs = getComputedStyle(el);
    const cols = cs.gridTemplateColumns.split(" ").filter(Boolean);
    if (cs.display !== "grid" || cols.length !== 2) continue;
    const left = el.getBoundingClientRect().left + parseFloat(cs.paddingLeft);
    out.push(["right-hand column starts at", Math.round(left + parseFloat(cols[0]) + parseFloat(cs.columnGap)) + "px", el.className]);
  }
  return out;
}

test.describe("Consistency: one look across all pages", () => {
  for (const [width, height] of [[1440, 900], [1024, 800], [390, 844]]) {
    for (const scheme of ["light", "dark"]) {
      test(`${width} ${scheme}`, async ({ page }) => {
        await page.setViewportSize({ width, height });
        await page.emulateMedia({ colorScheme: scheme });
        const groups = {};
        for (const path of PAGES) {
          await open(page, path);
          // On phones the header links sit behind the Menu button; open it as a visitor would.
          const menu = page.getByRole("button", { name: "Menu" });
          if (await menu.isVisible()) await menu.click();
          for (const [group, look, text] of await page.evaluate(lookOfEveryElement)) ((groups[group] ??= {})[look] ??= []).push(`${path} "${text}"`);
        }
        const differences = Object.entries(groups)
          .filter(([, looks]) => Object.keys(looks).length > 1)
          .map(([group, looks]) => `${group}: ${Object.entries(looks).map(([look, where]) => `${look} at ${where.slice(0, 3).join(", ")}`).join("  VERSUS  ")}`);
        expect(differences).toEqual([]);
        // The check must actually see the elements it compares.
        for (const group of ["main heading", "section heading", "section label", "body text", "list item", "header link", "header button", "hairline"]) expect(groups[group], group).toBeDefined();
      });
    }
  }
});

// ---------------------------------------------------------------- AsBuild (CR-2, 13 Nov 2026)
// Codes CR2-1 to CR2-10 refer to section 8 of the Notion page "Website change request CR-2"; the owner's decisions
// of 13 Nov 2026 (T1, M1, N1, N2, A to E) are recorded at the top of that page and in docs/cr-2-build-plan.md.
// CR2-1 (the other pages unchanged) was checked once against main when this was built; CR2-5 is every check above.

const REPO = "https://github.com/hevelius-ai/asbuild";
const DEMO = "https://github.com/hevelius-ai/asbuild-demo";
const DEMO_TS = "https://github.com/hevelius-ai/asbuild-demo-ts";

// The AsBuild text: the page's main content and, since CR-4 (CH1), the AsBuild card on /tools T4 in place of the main
// page's AsBuild section (design section 7: the same rules read on /tools T4 and T7 and on each tool page).
// CR-6 S8 (spec 6.1, 6.2; owner's decision in the S8 pull request): the AsBuild text is also on /asbuild-technical, where the details moved.
async function asbuildTexts(page) {
  await open(page, "/asbuild");
  const pageText = (await page.locator("main").innerText()).replace(/\s+/g, " ");
  const pageLinks = await page.locator("main a").evaluateAll((as) => as.map((a) => a.getAttribute("href")));
  await open(page, "/asbuild-technical");
  const techText = (await page.locator("main").innerText()).replace(/\s+/g, " ");
  const techLinks = await page.locator("main a").evaluateAll((as) => as.map((a) => a.getAttribute("href")));
  const sectionText = await toolsMain(page);
  const sectionLinks = await page.locator("main a[href*='hevelius-ai/asbuild']").evaluateAll((as) => as.map((a) => a.getAttribute("href")));
  return { "/asbuild": [pageText, pageLinks], "/asbuild-technical": [techText, techLinks], "/tools": [sectionText, sectionLinks] };
}

// All of /tools' main text, every question open, with T7's "Is this an audit?" answer taken out: it names the limit
// words only to deny them (CR-4 build review, item 6).
const T7_DENIAL = "Is this an audit? No. AsChecked is not an audit, a certificate or a security scan, and it never says a project is safe. It lists what a professional would fix first.";
async function toolsMain(page) {
  await open(page, "/tools");
  await page.evaluate(() => document.querySelectorAll("details").forEach((d) => { d.open = true; }));
  const text = (await page.locator("main").innerText()).replace(/\s+/g, " ");
  expect(text, "T7's denial was found").toContain(T7_DENIAL);
  return text.replace(T7_DENIAL, "");
}

test("CR2-3: the AsBuild text links to the repository, shows no version or install command, and claims nothing", async ({ page }) => {
  for (const [where, [text, links]] of Object.entries(await asbuildTexts(page))) {
    // On /tools the repository link is the "AsBuild on GitHub" button (T10).
    // CR-6 S8: the technical page links the repository's README (spec 6.2, Status).
    expect(links.some((h) => h === REPO || h === `${REPO}#readme`), where).toBe(true);
    // No AsBuild version: on /tools the AsBuild card is read for it (the hub names models and Python by version).
    if (where === "/tools") {
      await open(page, "/tools");
      expect(await page.locator("#card-asbuild").innerText(), where).not.toMatch(/\bv?\d+\.\d+(\.\d+)?\b/);
    } else if (where === "/asbuild") expect(text, where).not.toMatch(/\bv?\d+\.\d+(\.\d+)?\b/);
    // CR-6 S8 (spec 6.1, 6.2; owner's decision in the S8 pull request): the version is named only on the technical page (its version stamp), and the install commands only in a
    // quickstart; elsewhere the AsBuild text still shows none.
    let rest0 = text;
    if (where !== "/tools") {
      await open(page, where);
      rest0 = await page.evaluate(() => { const m = document.querySelector("main").cloneNode(true); m.querySelectorAll("#quickstart").forEach((q) => q.remove()); return m.textContent.replace(/\s+/g, " "); });
    }
    if (where !== "/asbuild-technical") expect(rest0, where).not.toMatch(/\/asbuild:|pip install|plugin install|marketplace add|gh auth|git clone/i);
    else expect(rest0, where).not.toMatch(/pip install|plugin install|marketplace add|gh auth|git clone/i);
    // The words appear only in the "What AsBuild does not do" line, which denies them.
    const rest = text.replace("It does not make code bug-free, secure or compliant.", "");
    expect(rest, where).not.toMatch(/bug-free|\bsecure\b|\bcompliant\b|\bcertified\b|\bguaranteed?\b/i);
  }
});

test("CR2-6: the AsBuild text never says it makes AI prove its work", async ({ page }) => {
  for (const [where, [text]] of Object.entries(await asbuildTexts(page))) {
    for (const phrase of ["proof of done", "prove its work", "prove their work", "makes it prove", "do not read every line of code"]) {
      expect(text.toLowerCase(), `${where}: "${phrase}"`).not.toContain(phrase);
    }
  }
});

test("CR2-7: the AsBuild text speaks of what exists today", async ({ page }) => {
  // The setup line describes the two ways to set up in the README (CR-3, checked 22 Nov 2026); "in development" appears nowhere.
  for (const [where, [text]] of Object.entries(await asbuildTexts(page))) {
    expect(text, where).not.toMatch(/in development|at release|when it is out|hear when/i);
  }
  await open(page, "/asbuild");
  // CR-6 S8 (spec 6.1, 6.2; owner's decision in the S8 pull request): the setup line moved to the technical page's quick steps.
  await open(page, "/asbuild-technical");
  await expect(page.locator("#quickstart")).toContainText("It checks Git, the GitHub sign-in and the repository, puts AsBuild's two workflow files on a branch and opens GitHub's pull request page");
  await open(page, "/asbuild");
  await expect(page.locator(".opening .eyebrow")).toHaveText("Free and open source · MIT licence");
  await open(page, "/tools");
  await expect(page.locator("#card-asbuild")).toContainText("Free and open source, MIT licence.");
});

test("CR2-8: the GitHub links go to the repository, its install steps, both demos and their four pull requests", async ({ page }) => {
  const texts = await asbuildTexts(page);
  const github = (links) => links.filter((h) => h.startsWith("https://github.com/"));
  // /tools: the "AsBuild on GitHub" button, the README link (T9, T10) and the known-issues record (T6).
  expect(new Set(github(texts["/tools"][1]))).toEqual(new Set([REPO, `${REPO}#readme`, `${REPO}/blob/main/docs/KNOWN-ISSUES.md`]));
  const prs = (demo) => [3, 4, 5, 6].map((n) => `${demo}/pull/${n}`);
  // CR-6 S8 (spec 6.1, 6.2; owner's decision in the S8 pull request): the overview links the repository, its README, the Python demo, its four pull requests and the real receipt;
  // the status line, with both demos, moved to the technical page.
  expect(new Set(github(texts["/asbuild"][1]))).toEqual(new Set([
    REPO, `${REPO}#readme`, `${DEMO}#readme`, ...prs(DEMO), `${DEMO}/pull/3#issuecomment-6777807540`,
  ]));
  expect(new Set(github(texts["/asbuild-technical"][1]).filter((h) => h.includes("/hevelius-ai/asbuild")))).toEqual(new Set([
    `${REPO}#readme`, `${DEMO}#readme`, ...prs(DEMO), `${DEMO_TS}#readme`, ...prs(DEMO_TS),
  ]));
  await open(page, "/asbuild-technical");
  const status = page.locator("section", { has: page.locator("#status-h") });
  for (const demo of [DEMO, DEMO_TS]) {
    for (const [name, n] of [["PROVEN", 3], ["NOT PROVEN", 4], ["WAITING FOR YOU", 5], ["UNRESOLVED", 6]]) {
      await expect(status.locator(`a[href="${demo}/pull/${n}"]`)).toHaveText(`${name} (opens in a new tab)`); // CR-6 S6 (N-B)
    }
  }
  await expect(status.getByRole("link", { name: "A Python app" })).toHaveAttribute("href", `${DEMO}#readme`);
  await expect(status.getByRole("link", { name: "A React and TypeScript app" })).toHaveAttribute("href", `${DEMO_TS}#readme`);
  await open(page, "/asbuild");
  await expect(page.getByRole("link", { name: "Get it on GitHub" })).toHaveAttribute("href", REPO);
  await expect(page.getByRole("link", { name: "See real pull requests" })).toHaveAttribute("href", `${DEMO}#readme`);
});

test("CR2-9 and CR3-5: the AsBuild text names Claude Code as the only agent, and both kinds of project", async ({ page }) => {
  const texts = await asbuildTexts(page);
  // CR-6 S8: the technical page names Next.js and Jest only in its "Not yet" row (spec 6.2, Supported projects).
  const NOT_YET = "Next.js, an app in a subfolder, Jest tests Not yet Setup says so in plain words. In a TypeScript or JavaScript app only Vitest tests are counted.";
  expect(texts["/asbuild-technical"][0]).toContain(NOT_YET);
  for (const [where, [full]] of Object.entries(texts)) {
    const text = full.replace(NOT_YET, "");
    expect(text, where).not.toMatch(/\b(Cursor|Copilot|Codex|Gemini|Aider|Windsurf|Cline|Devin)\b|another (coding )?agent|any (coding )?agent/i);
    expect(text, where).not.toMatch(/\b(Java|Go|Rust|Ruby|PHP|Kotlin|Swift|C#|C\+\+|Next\.js|Jest)\b/);
  }
  // The card on /tools (CR-4, approved copy) names no agent or project kind; the AsBuild page names both, and the hub's
  // details table names Claude Code, pytest and Vite.
  // CR-6 S8 (spec 6.1, 6.2; owner's decision in the S8 pull request): the kinds of project are named in the technical page's table.
  const [text] = texts["/asbuild-technical"];
  expect(texts["/asbuild"][0]).toContain("Claude Code");
  expect(text).toMatch(/Tests run with pytest on Python 3\.12/);
  expect(text).toMatch(/A React app made with Vite/);
  await open(page, "/tools");
  await expect(page.locator('[data-section="T9"]')).toContainText("A GitHub repository, Claude Code, pytest or Vite");
});

// CR-4 build (mock-up v8): Opening, How it fits, Advisory, Proof, Playbook, Closing, then the contact band (C2 holds the
// sections of every page). The AsBuild card and its link are on /tools. CR-6 S3 (C3): Opening, Advisory, Tools, Proof,
// Playbook, then the contact band; the ring (decision R) and the two paths are gone. Changed with S3, not named by the
// spec (owner's decision in the S3 pull request).
test("CR2-10 and CR-6: the main page's order is advisory, tools, our own work, playbook, contact", async ({ page }) => {
  await open(page, "/");
  const sections = await page.locator("main > section").evaluateAll((ss) => ss.map((s) => s.id));
  expect(sections).toEqual(["advisory", "tools", "proof", "playbook", "contact"]);
  await open(page, "/tools");
  await page.locator("#card-asbuild").getByRole("link", { name: /^How AsBuild works/ }).click();
  await expect(page).toHaveURL(/\/asbuild$/);
  await expect(page.locator("h1")).toHaveText("AsBuild");
});

test("CR2-4: the orbit's text alternative and the four steps give the same stops in the same order", async ({ page }) => {
  for (const width of [1280, 360]) {
    await page.setViewportSize({ width, height: 900 });
    await open(page, "/asbuild");
    const svg = page.locator(".diagram-orbit svg:visible");
    await expect(svg).toHaveCount(1);
    await expect(svg).toHaveAttribute("role", "img");
    await expect(svg).toHaveAccessibleName(/^How a change travels through AsBuild A ring of three stops/);
    const desc = await svg.locator("desc").textContent();
    const keys = ["agree", "build", "check", "merge"];
    const inDesc = keys.map((k) => desc.toLowerCase().indexOf(k));
    for (let i = 1; i < inDesc.length; i++) expect(inDesc[i], keys[i]).toBeGreaterThan(inDesc[i - 1]);
    const steps = await page.locator(".steps-four > li > strong").allTextContents();
    expect(steps).toHaveLength(4);
    steps.forEach((s, i) => expect(s.toLowerCase(), `step ${i + 1}`).toContain(keys[i]));
    // The drawing names the three stops in the order the steps give them.
    expect(await svg.locator(".dg-role").allTextContents()).toEqual(["You", "Your agent", "AsBuild"]);
  }
});

test("CR-2 C: the orbit fits the screen, swaps to its phone drawing under 720px, and its words are readable at 360px", async ({ page }) => {
  for (const [width, shown, hidden] of [[1280, ".diagram-wide", ".diagram-tall"], [360, ".diagram-tall", ".diagram-wide"]]) {
    await page.setViewportSize({ width, height: 900 });
    await open(page, "/asbuild");
    await expect(page.locator(`.diagram-orbit ${shown} svg`)).toBeVisible();
    await expect(page.locator(`.diagram-orbit ${hidden} svg`)).toBeHidden();
    const box = await page.locator(`.diagram-orbit ${shown} svg`).boundingBox();
    expect(box.x).toBeGreaterThanOrEqual(0);
    expect(box.x + box.width).toBeLessThanOrEqual(width);
  }
  // At 360px every word in the drawing shows at 13px or more, the site's smallest text (the ring's would be about 6px).
  const small = await page.evaluate(() => {
    const svg = document.querySelector(".diagram-orbit .diagram-tall svg");
    const scale = svg.getBoundingClientRect().width / svg.viewBox.baseVal.width;
    return [...svg.querySelectorAll("text")]
      .map((t) => [t.textContent, parseFloat(getComputedStyle(t).fontSize) * scale])
      .filter(([, px]) => Math.round(px * 10) / 10 < 13).map(([t, px]) => `${t}: ${px.toFixed(1)}px`);
  });
  expect(small).toEqual([]);
  // Both drawings carry the same words.
  const words = ["You", "agree the checks,", "then merge", "Your agent", "builds the change,", "in your own setup", "AsBuild", "checks it and",
    "writes the receipt", "NOT PROVEN", "the receipt comes to you", "you, and what comes back to you", "an agent: it builds", "a program: it checks and records"];
  const wide = (await page.locator(".diagram-orbit .diagram-wide svg").textContent()).replace(/\s+/g, " ");
  const tall = (await page.locator(".diagram-orbit .diagram-tall svg").textContent()).replace(/\s+/g, " ");
  for (const w of words) { expect(wide, w).toContain(w); expect(tall, w).toContain(w); }
});

// CR-4 build: the verdicts are four cards (E2-S2-4 above); the receipt sits under them.
test("CR-2 M1: the PROVEN receipt sits under the verdict cards, word for word as AsBuild writes it (engine/receipt.py)", async ({ page }) => {
  await open(page, "/asbuild");
  const section = page.locator("section", { has: page.locator("#verdicts-h") });
  const rows = await section.locator(".verdict h3").allTextContents();
  expect(rows).toEqual(["PROVEN", "NOT PROVEN", "WAITING FOR YOU", "UNRESOLVED"]);
  // Verdict meanings follow the README; they never claim more than was checked (owner, AsBuild v0.3.4 wording).
  const meanings = (await section.locator(".verdicts").innerText()).replace(/\s+/g, " ");
  expect(meanings).toContain("Every test you approved failed before the change and passes now, none of them was changed, and none of your app's other tests that ran failed.");
  expect(meanings).toContain("A test you approved still fails, or another of your app's tests failed.");
  await expect(section.locator(".evidence figcaption")).toHaveText("A PROVEN receipt");
  // CR-6 S8 (spec 6.1, 6.2; owner's decision in the S8 pull request): the receipt is the real one from asbuild-demo pull request #3, in its own lines, linked (spec 6.2 item 3).
  const receipt = (await section.locator("pre.report").innerText()).replace(/\s+/g, " ").replace(/ - /g, " ");
  for (const line of [
    "Done. Every line on your list works. None of your app's other checks failed.",
    "The list you agreed with the AI before it started:",
    '✓ works: When you name a text file, the app shows how many words it has, like "words: 3".',
    "✓ works: If the file you name doesn't exist, the app tells you so instead of crashing.",
    "Do you need to do anything? Yes, one last step to add it to your app. Open this change on GitHub. If you want this change, press the green button there (Merge pull request). Every line on your list works; that is all AsBuild checked.",
    "AsBuild: PROVEN for PR #3 at 4e1c9815ae (story S1)",
    "Good to know: AsBuild checked only the lines on your list, nothing else, such as how fast it is or how it looks. The check ran on GitHub, separately from the AI.",
  ]) expect(receipt).toContain(line);
  // CR-6 S8 (spec 6.1, 6.2; owner's decision in the S8 pull request): the receipt links to where it is on the demo's pull request.
  await expect(section.locator(".evidence a")).toHaveAttribute("href", "https://github.com/hevelius-ai/asbuild-demo/pull/3#issuecomment-6777807540");
  const table = await section.locator(".verdicts").boundingBox();
  const box = await section.locator("pre.report").boundingBox(); // CR-6 S8: the real receipt
  expect(box.y).toBeGreaterThan(table.y + table.height);
});

test("Off-site links open in a new tab; links within the site and the email address open in the same tab (owner, 13 Nov 2026)", async ({ page }) => {
  for (const path of PAGES) {
    await open(page, path);
    const links = await page.locator("body a[href]").evaluateAll((as) => as.map((a) => [a.getAttribute("href"), a.getAttribute("target"), a.getAttribute("rel")]));
    for (const [href, target, rel] of links) {
      if (/^https?:\/\//.test(href)) {
        expect([target, rel], `${path} ${href}`).toEqual(["_blank", "noopener"]);
      } else {
        expect(target, `${path} ${href}`).toBeNull();
      }
    }
  }
});

// ---------------------------------------------------------------- 14 Nov 2026: About and Advisory name AsBuild; the 404 page

test("CR-4: About names the three tools and the playbook; Advisory's approach names all four", async ({ page }) => {
  await open(page, "/about");
  await expect(page.locator("#do-h")).toHaveText("Three tools, a playbook, one practice");
  const products = page.locator("section", { has: page.locator("#do-h") });
  await expect(products.locator("h3")).toHaveText(["AsBuild", "AsChecked", "AsRecorded", "The playbook", "Advisory"]);
  await expect(products.getByRole("link", { name: /^Read about AsRecorded/ })).toHaveAttribute("href", "/asrecorded");
  await expect(products.getByRole("link", { name: /^Read about AsBuild/ })).toHaveAttribute("href", "/asbuild");
  await expect(products.getByRole("link", { name: /^Read about AsChecked/ })).toHaveAttribute("href", "/aschecked");
  await expect(products.getByRole("link", { name: /^Read the nine rules/ })).toHaveAttribute("href", "/playbook");
  // CR-6 S4 (spec C4): every contact band has the same sentence, naming the three tools and advisory work. Changed with
  // S4, not named by the spec (owner's decision in the S4 pull request).
  await expect(page.locator("#contact")).toContainText("Write to us about AsBuild, AsChecked, AsRecorded or advisory work.");
  // The structured data carries the same company sentence as the page.
  expect(await page.locator('script[type="application/ld+json"]').textContent()).toContain("It builds AsBuild, a Claude Code plugin; AsChecked, a review method that runs in the AI tool you already use; and AsRecorded, a command-line tool that records how each change reached a GitHub repository. It publishes the rules it builds by, and advises organizations on AI readiness, transformation and governance.");
  await open(page, "/advisory");
  await expect(page.locator("main")).toContainText("The principles behind AsBuild, AsChecked, AsRecorded and our playbook apply to any process where AI does part of the work.");
  await expect(page.locator("main").getByRole("link", { name: "our playbook" })).toHaveAttribute("href", "/playbook");
});

test("404: a mistyped address shows the site's own page, with the header, a way home and status 404", async ({ page }) => {
  for (const address of ["/no-such-page", "/asbuild/old/deep/address"]) {
    const res = await page.goto(address);
    expect(res.status(), address).toBe(404);
    await page.evaluate(() => document.fonts.ready);
    await expect(page).toHaveTitle("Page not found | Hevelius AI Group");
    await expect(page.locator("h1")).toHaveText("Page not found");
    await expect(page.locator('meta[name="robots"]')).toHaveAttribute("content", "noindex");
    // Served at any depth, it still finds its stylesheet: the page is laid out, not bare.
    expect(await page.evaluate(() => getComputedStyle(document.body).fontFamily)).toContain("IBM Plex Sans");
    await expect(page.getByRole("navigation", { name: "Main" }).getByRole("link")).toHaveText(NAV_TEXT);
  }
  await page.getByRole("link", { name: "Go to the home page" }).click();
  await expect(page).toHaveURL(/\/$/);
  await expect(page.locator("h1")).toHaveText("AI you can trust, because you can verify it.");
});

test("404: the page passes the accessibility scan in both themes and fits a small phone", async ({ page }) => {
  for (const scheme of ["light", "dark"]) {
    await page.setViewportSize({ width: 320, height: 568 });
    await page.emulateMedia({ colorScheme: scheme });
    await page.goto("/no-such-page");
    await page.evaluate(() => document.fonts.ready);
    expect(await page.evaluate(layoutProblems)).toEqual([]);
    const results = await new AxeBuilder({ page }).withTags(AXE_TAGS).analyze();
    expect(results.violations.map((v) => `${v.id}: ${v.nodes.length}`), scheme).toEqual([]);
  }
});

test("404: the page is left out of the sitemap, and its header matches every page's", async ({ page }) => {
  const sitemap = await (await page.request.get("/sitemap.xml")).text();
  expect(sitemap).not.toContain("404");
  await open(page, "/about");
  const nav = await page.locator(".site-nav").evaluate((n) => n.outerHTML.replace(/ aria-current="page"/g, ""));
  await page.goto("/no-such-page");
  expect(await page.locator(".site-nav").evaluate((n) => n.outerHTML)).toBe(nav);
});

test("AsBuild text never calls merging safe, and names what is not protected (owner, AsBuild v0.3.4 wording)", async ({ page }) => {
  // CR-4 build: the main page's AsBuild section moved to /tools as the AsBuild card.
  for (const path of ["/asbuild", "/tools"]) {
    await open(page, path);
    const text = path === "/tools" ? await toolsMain(page) : await page.locator("main").innerText();
    expect(text, path).not.toMatch(/\bsafe(ly)?\b/i);
    expect(text, path).not.toMatch(/Everything that worked before still works|nothing else broke|something that worked before broke/i);
  }
  await open(page, "/asbuild");
  await expect(page.locator("main")).toContainText("Only the tests you approved are protected: a test the AI deleted or skipped is not noticed, and a test that already fails on main counts as broken, so get main passing first.");
});

// ---------------------------------------------------------------- CR-3 (22 Nov 2026): AsChecked and the playbook
// Codes CR3-1 to CR3-10 refer to section 12 of "Website change request CR-3"; the owner's decisions are in
// docs/cr-3-build-plan.md. CR3-4 and CR3-8 also need the outside links opened by hand on the merge day (build plan,
// sections 3 and 5): these checks hold the site's side of them. CR3-10 is every check in this file.

const AC_REPO = "https://github.com/hevelius-ai/aschecked";
const SITE_DIR = new URL("../site/", import.meta.url);

// Every published file under site/, as paths relative to it.
function publishedFiles(dir = SITE_DIR, prefix = "") {
  return readdirSync(dir, { withFileTypes: true }).flatMap((e) =>
    e.isDirectory() ? publishedFiles(new URL(`${e.name}/`, dir), `${prefix}${e.name}/`) : [`${prefix}${e.name}`]);
}

test("CR3-1: no published file names Agile Dev Team, and its old address is not found", async ({ page }) => {
  const files = publishedFiles();
  expect(files.length).toBeGreaterThan(20);
  for (const f of files) {
    expect(f, "file name").not.toMatch(/agile/i);
    if (/\.(html|css|js|xml|txt|webmanifest|svg)$/.test(f)) {
      // Pages, head tags, alt text and structured data are all in these files.
      expect(readFileSync(new URL(f, SITE_DIR), "utf8"), f).not.toMatch(/agile dev team|agile-dev-team|agile_dev_team/i);
    }
  }
  for (const address of ["/agile-dev-team", "/agile-dev-team.html", "/img/share-agile-dev-team.png"]) {
    expect((await page.request.get(address)).status(), address).toBe(404);
  }
});

// The AsChecked text (CR3-3): the page's content, the main page's section and the hand-review offer, each with the
// lines that may name the limit words (they deny them) taken out.
async function ascheckedTexts(page) {
  const clean = (s) => s.replace(/\s+/g, " ").trim();
  await open(page, "/aschecked");
  const full = clean(await page.locator("main").innerText());
  const allowed = clean(await page.locator("section", { has: page.locator("#not-h") }).locator("ul").innerText());
  // CR-4 build: the main page's AsChecked section moved to /tools as the AsChecked card; T7's "Is this an audit?"
  // answer is the one place there that names the limit words, to deny them.
  const tools = clean(await toolsMain(page));
  await open(page, "/advisory");
  const offer = clean(await page.locator("#hand-review").innerText());
  const limits = "It is not an audit, a certificate or a security scan, and it does not say a project is safe: it lists the problems found in what was checked.";
  return {
    "/aschecked": [full, full.replace(allowed, "")],
    "/tools": [tools, tools],
    "hand-review offer": [offer, offer.replace(limits, "")],
  };
}

test("CR3-3: the AsChecked text names its limits only to deny them, and never claims more", async ({ page }) => {
  const texts = await ascheckedTexts(page);
  expect(texts["/aschecked"][1].length, "the limits list was found and taken out").toBeLessThan(texts["/aschecked"][0].length);
  expect(texts["hand-review offer"][1].length, "the limits line was found and taken out").toBeLessThan(texts["hand-review offer"][0].length);
  for (const [where, [full, rest]] of Object.entries(texts)) {
    expect(rest, where).not.toMatch(/\b(audits?|certificates?|security scans?|safe(ly|ty)?)\b/i);
    expect(full, where).not.toMatch(/\b(certified|compliant|secure)\b/i);
    expect(full, where).not.toMatch(/\b(AsChecked|It|it|The review|the review)( also)? (verifies|proves|guarantees|certifies)\b/);
  }
  // The "What AsChecked is not" list says what CR-3 section 6 says, in that order.
  await open(page, "/aschecked");
  const not = await page.locator("section", { has: page.locator("#not-h") }).locator("li").allInnerTexts();
  expect(not[0]).toBe("It is not an audit, a certificate or a security scan.");
  expect(not[1]).toBe("It never says your project is safe. It lists the problems it found in what it checked.");
});

test("CR3-3: the AsChecked lines say what the release says: T1 and T2 as rewritten by the owner on 27 Nov 2026, T3, T4, H1, H2, M2, R2 (owner, 22, 25 and 27 Nov 2026)", async ({ page }) => {
  await open(page, "/aschecked");
  await page.evaluate(() => {
    // CR-6 S6 (C13, N-B): the screen-reader note on links to other websites is not page copy.
    document.querySelectorAll("a > .visually-hidden").forEach((n) => { if (n.textContent.trim() === "(opens in a new tab)") n.remove(); });
    });
  const main = (await page.locator("main").innerText()).replace(/\s+/g, " ");
  // CR-6 S9 (spec 6.3; owner's decision in the S9 pull request): which tools it runs in moved to the technical page, in v1.0.0's words (six routes).
  await open(page, "/aschecked-technical");
  await expect(page.locator("#routes")).toContainText("Only Claude Code has been tested fully. Codex and Antigravity ran in the full test; Cursor, Lovable and Bolt were tried; Cline and the chat apps were not; none of those is proven yet.");
  await open(page, "/aschecked");
  expect(main).toContain("AsChecked is written only to read: it is told to install nothing, run none of your code and change no file.");
  // R1 (owner, 25 Nov 2026): the released README runs it in Auto mode, so the page names no mode.
  expect(main).not.toMatch(/plan mode/i);
  // CR-6 S9: the link to the tools page moved to the technical page's routes, in its own words.
  await open(page, "/aschecked-technical");
  await expect(page.locator('#routes a[href="https://github.com/hevelius-ai/aschecked/blob/main/docs/other-tools.md"]')).toHaveText("What we tried in each tool, and what happened (opens in a new tab)");
  await open(page, "/aschecked");
  // R2 (owner's own wording, 25 Nov 2026): both tests, undated, in the testing page's words; never "the released version".
  // The last sentence ties cost and time to the benchmark, the one test that shows them (owner, option B).
  expect(main).toContain("In a benchmark we ran AsChecked on four real projects in which earlier hand reviews had found 19 problems, with 13 model and effort settings, and scored every report without knowing which setting wrote it. We also ran AsChecked on 24 sample apps we built, 19 of them with problems planted on purpose. The testing page has every result, with each benchmark setting's score, cost and time.");
  await expect(page.getByRole("link", { name: "The testing page has every result, with each benchmark setting's score, cost and time" })).toHaveAttribute("href", `${AC_REPO}/blob/main/docs/how-we-tested.md`);
  expect(main).not.toContain("the released version");
  expect(main).toContain("Hevelius runs AsChecked reviews by hand, and a person checks every finding against your code before the report reaches you.");
  expect(main).not.toContain("Tested in Claude Code and in a claude.ai chat");
  // CR-4 build: the main page's AsChecked section moved to /tools (CH1); its card and the details table carry these.
  await open(page, "/tools");
  const section = (await page.locator("#card-aschecked").innerText()).replace(/\s+/g, " ");
  expect(section).toContain("It is written only to read your project.");
  await expect(page.locator('[data-section="T9"]')).toContainText("The AI tool you already use, a strong model");
  await open(page, "/advisory");
  const offer = (await page.locator("#hand-review").innerText()).replace(/\s+/g, " ");
  expect(offer).toContain("A person checks every finding against your code before the report reaches you.");
  // M2 (owner, 22 Nov 2026): the offer says why nothing in the project changes.
  expect(offer).toContain("We review a copy of your project, so nothing in your project is changed.");
  expect(offer).not.toContain("The review only reads");
  expect(offer).toContain("with the Anthropic model that scored best in AsChecked's published tests; as of November 2026, that is Claude Fable 5.2.");
  // CR-6 S8 (spec 6.1, 6.2; owner's decision in the S8 pull request): the line moved to the technical page's quickstart.
  await open(page, "/asbuild-technical");
  await expect(page.locator("#quickstart")).toContainText("You need Git, the GitHub command-line tool and Python 3.12, plus Node.js 24 for a TypeScript or JavaScript app.");
});

test("CR3-4: every AsChecked link on the site goes to its repository, its README or one of its two docs pages", async ({ page }) => {
  const allowed = new Set([AC_REPO, `${AC_REPO}#readme`, `${AC_REPO}/blob/main/docs/how-we-tested.md`, `${AC_REPO}/blob/main/docs/other-tools.md`,
    // CR4-7: the AsChecked prompt page links two more places in the same public repository.
    `${AC_REPO}#in-the-claude-code-desktop-app`, `${AC_REPO}/blob/main/docs/git-safety.md#a-project-from-someone-else`, `${AC_REPO}/blob/main/docs/how-we-tested.md#plan-mode-and-auto-mode`]);
  for (const path of PAGES) {
    await open(page, path);
    const links = await page.locator("a[href*='hevelius-ai/aschecked']").evaluateAll((as) => as.map((a) => a.getAttribute("href")));
    for (const href of links) expect(allowed.has(href), `${path} ${href}`).toBe(true);
  }
  // "Ask for a hand review" and "See the hand review" land on the offer.
  await open(page, "/aschecked");
  for (const name of ["Ask for a hand review", "See the hand review"]) {
    await expect(page.getByRole("link", { name })).toHaveAttribute("href", "/advisory#hand-review");
  }
  await page.getByRole("link", { name: "See the hand review" }).click();
  await expect(page.locator("#hand-review h3")).toHaveText("AsChecked hand review");
  await expect(page.locator("#hand-review")).toBeInViewport();
});

test("CR3-5: /asbuild says nothing more is planned until a user asks, and points to AsChecked for whole projects", async ({ page }) => {
  await open(page, "/asbuild");
  const main = page.locator("main");
  await expect(main).toContainText("AsBuild is complete as it stands. More is built when a real user asks for it: write to contact@heveliusai.com to say what you need.");
  // "not what was planned" (the story of the name) is the one "planned" left on the page.
  expect(await main.innerText()).not.toMatch(/\b(is|are) planned\b|planned for|coming soon|roadmap|More languages/i);
  // CR-6 S8 (spec 6.1, 6.2; owner's decision in the S8 pull request): the status line moved to the technical page.
  await open(page, "/asbuild-technical");
  await expect(page.locator("#status")).toContainText("So far AsBuild has been used on those two demos, on one private project, and to build AsRecorded.");
  await open(page, "/asbuild");
  const line = page.locator("li", { hasText: "It does not review a whole project." });
  await expect(line).toHaveText("It does not review a whole project. AsChecked does that.");
  await expect(line.getByRole("link", { name: "AsChecked" })).toHaveAttribute("href", "/aschecked");
});

// The three articles the playbook cites, with the title, publisher and date each link gives (read 22 Nov 2026).
const ARTICLES = {
  "https://www.anthropic.com/engineering/harness-design-long-running-apps": 'Anthropic, "Harness design for long-running application development", 24 Mar 2026',
  "https://www.anthropic.com/engineering/effective-harnesses-for-long-running-agents": 'Anthropic, "Effective harnesses for long-running agents", 26 Nov 2025',
  "https://code.claude.com/docs/en/best-practices": 'Claude Code documentation, "Best practices for Claude Code"',
};

test("CR3-6: the playbook claims no standing it does not have, and one paragraph after the rules names where each idea is published", async ({ page }) => {
  await open(page, "/playbook");
  // CR-6 S6 (C13, N-B): the screen-reader note on links to other websites is not part of the paragraph's words.
  await page.evaluate(() => document.querySelectorAll("a > .visually-hidden").forEach((n) => { if (n.textContent.trim() === "(opens in a new tab)") n.remove(); }));
  const clean = (s) => s.replace(/\s+/g, " ").trim();
  const main = clean(await page.locator("main").innerText());
  const claim = clean(await page.locator("section", { has: page.locator("#claim-h") }).innerText());
  expect(claim).toContain("These are our working rules, not a standard, and nobody outside Hevelius has reviewed or endorsed them. The links show where the same ideas are published by others; read those too.");
  expect(main.replace(claim, "")).not.toMatch(/\blatest\b|best practice(?!s for Claude Code)|industry standard|endorse/i);
  expect(main).not.toMatch(/\bcertified\b/i);
  // Nine rules in three groups, in the order of CR-3 section 7.
  const rules = page.locator("#rules ol.steps > li");
  await expect(rules).toHaveCount(9);
  await expect(page.locator("#rules h3")).toHaveText(["Before building", "While building", "Before release, and after"]);
  await expect(rules.locator("> strong")).toHaveText([
    'Agree "done" before anything is built.', "Decide once, and keep the decision.", "Tests first, then locked.",
    "Programs check; agents do not vouch.", "Nobody reviews their own work.", "One file holds the current state.",
    "The person decides.", "A first-time user tests the release.", "The rules get shorter.",
  ]);
  // The list numbers run on from 01 to 09 across the three groups: the second and third lists start their count at
  // 3 and 6, and every item draws its number from that count.
  const lists = await page.locator("#rules ol.steps").evaluateAll((ols) => ols.map((ol) => getComputedStyle(ol).counterReset));
  expect(lists).toEqual(["step 0", "step 3", "step 6"]);
  const marks = await rules.evaluateAll((lis) => lis.map((li) => getComputedStyle(li, "::before").content));
  for (const m of marks) expect(m).toMatch(/^counter\(step/);
  // Each rule has its "Why" and no link of its own; rule 7 is "Ours" (owner, 27 Nov 2026: one sources paragraph
  // after the rules in place of an "Also published" line under each; reframed as "Where the rules come from", option B).
  for (let i = 0; i < 9; i++) {
    const rule = rules.nth(i);
    await expect(rule, `rule ${i + 1}`).toContainText("Why:");
    await expect(rule, `rule ${i + 1}`).not.toContainText("Also published");
    await expect(rule.locator("a"), `rule ${i + 1}`).toHaveCount(0);
  }
  await expect(rules.nth(6)).toContainText("Ours: this is maker-checker and segregation of duties, the controls banks use, applied to an AI builder.");
  await expect(page.locator("#rules .muted").first()).toHaveText("Each rule says why it is there. Where the rules come from, and who else has published the same ideas, is set out after the rules.");
  // One paragraph after the three groups says the rules are our own, drawn from our projects and other sources, then
  // cites each of the three articles once, with its title, publisher and date, and names every rule but 7.
  const sources = page.locator("#rules > .wrap > p", { hasText: "Where the rules come from:" });
  await expect(sources).toHaveCount(1);
  const links = sources.locator("a");
  await expect(links).toHaveCount(3);
  const hrefs = await links.evaluateAll((as) => as.map((a) => a.getAttribute("href")));
  expect([...hrefs].sort()).toEqual(Object.keys(ARTICLES).sort());
  for (let i = 0; i < 3; i++) await expect(links.nth(i)).toHaveText(ARTICLES[hrefs[i]]);
  const cited = clean(await sources.innerText());
  for (const n of [1, 2, 3, 4, 5, 6, 8, 9]) expect(cited, `rule ${n}`).toContain(`(rule ${n})`);
  expect(cited).not.toContain("(rule 7)");
  expect(cited).toContain("Where the rules come from: these rules come from what we learned building several projects with AI agents, including the ones that did not work, combined with articles, documentation and other people's experience, and shaped into three skills. Some of the same ideas have also been published by others, and their write-ups are worth reading.");
  for (const t of Object.values(ARTICLES)) expect(cited, t).toContain(`${t} also `);
  expect(await page.locator("main").innerText()).not.toContain("Also published");
  // The footer's line that Hevelius is not affiliated with Anthropic stays on this page too.
  await expect(page.getByRole("contentinfo")).toContainText("is not affiliated with Anthropic");
});

test("CR3-7: the whole site drops the old wording", async ({ page }) => {
  for (const path of [...PAGES, "/no-such-page"]) {
    await page.goto(path);
    const html = (await page.content()).replace(/\s+/g, " ").toLowerCase();
    for (const phrase of ["two claude code plugins", "make ai prove its work", "three offers", "early access", "the team works"]) {
      expect(html, `${path}: "${phrase}"`).not.toContain(phrase);
    }
  }
});

// CR-4 build (C7, D-B7): the new outside links (asrecorded #5 and #7, asbuild-in-practice.md, the AsBuild README) join
// the list; the three AsChecked guide anchors of the first build's prompt page are no longer linked.
// CR-6 S4 (spec C5 item 1, decision D8): the three reviewed guides in this repository's docs/cr-4-sources/ join the list
// (each opened on 4 Dec 2026: 200). Changed with S4, not named by the spec (owner's decision in the S4 pull request).
test("CR3-8 and CR4-7: the off-site links are exactly the reviewed list (each is opened by hand before the merge)", async ({ page }) => {
  const found = new Set();
  for (const path of [...PAGES, "/no-such-page"]) {
    await page.goto(path);
    for (const href of await page.locator("a[href^='http']").evaluateAll((as) => as.map((a) => a.getAttribute("href")))) found.add(href);
  }
  expect([...found].sort()).toEqual([
    "https://code.claude.com/docs/en/best-practices",
    "https://github.com/hevelius-ai", // CR-6 S6 (C10): the footer's row, opened 4 Dec 2026: 200
    "https://github.com/hevelius-ai/asbuild",
    "https://github.com/hevelius-ai/asbuild#readme",
    "https://github.com/hevelius-ai/asbuild-demo#readme",
    "https://github.com/hevelius-ai/asbuild-demo-ts#readme",
    "https://github.com/hevelius-ai/asbuild-demo-ts/pull/3",
    "https://github.com/hevelius-ai/asbuild-demo-ts/pull/4",
    "https://github.com/hevelius-ai/asbuild-demo-ts/pull/5",
    "https://github.com/hevelius-ai/asbuild-demo-ts/pull/6",
    "https://github.com/hevelius-ai/asbuild-demo/pull/3",
    "https://github.com/hevelius-ai/asbuild-demo/pull/3#issuecomment-6777807540", // CR-6 S8 (spec 6.1, 6.2; owner's decision in the S8 pull request): the real receipt, opened 4 Dec 2026: 200
    "https://github.com/hevelius-ai/asbuild-demo/pull/4",
    "https://github.com/hevelius-ai/asbuild-demo/pull/5",
    "https://github.com/hevelius-ai/asbuild-demo/pull/6",
    "https://github.com/hevelius-ai/asbuild/blob/main/docs/KNOWN-ISSUES.md",
    "https://github.com/hevelius-ai/asbuild/commit/b5c7b260087458dd2b169eafe278d8c4b2f6ccff", // CR-6 S10 (spec 6.4; owner's decision in the S10 pull request): the record's row, opened 4 Dec 2026: 200
    "https://github.com/hevelius-ai/asbuild/pull/1", // CR-6 S10 (spec 6.4; owner's decision in the S10 pull request): the record's row, opened 4 Dec 2026: 200
    "https://github.com/hevelius-ai/aschecked",
    "https://github.com/hevelius-ai/aschecked#readme",
    "https://github.com/hevelius-ai/aschecked/blob/main/docs/how-we-tested.md",
    "https://github.com/hevelius-ai/aschecked/blob/main/docs/other-tools.md",
    "https://github.com/hevelius-ai/asrecorded",
    "https://github.com/hevelius-ai/asrecorded#readme",
    "https://github.com/hevelius-ai/asrecorded/blob/main/docs/asbuild-in-practice.md",
    "https://github.com/hevelius-ai/asrecorded/blob/main/records/2026-11-10_to_2026-11-28/record.md",
    "https://github.com/hevelius-ai/asrecorded/pull/5",
    "https://github.com/hevelius-ai/asrecorded/pull/7",
    "https://github.com/hevelius-ai/asrecorded/tree/main/records/2026-11-10_to_2026-11-28",
    "https://github.com/hevelius-ai/heveliusai.com/blob/main/docs/cr-4-sources/asbuild--docs_with-the-check-prompt.md",
    "https://github.com/hevelius-ai/heveliusai.com/blob/main/docs/cr-4-sources/aschecked--docs_with-a-quick-check-prompt.md",
    "https://github.com/hevelius-ai/heveliusai.com/blob/main/docs/cr-4-sources/asrecorded--docs_with-the-gap-prompt.md",
    "https://www.anthropic.com/engineering/effective-harnesses-for-long-running-agents",
    "https://www.anthropic.com/engineering/harness-design-long-running-apps",
    "https://www.linkedin.com/company/hevelius-ai-group-llc/", // CR-6 S6 (C10): the footer's row, opened 4 Dec 2026: 200
    "https://www.linkedin.com/in/christopher-zaczek-34b95375/",
  ]);
});

// CR3-9: the three new pictures. For each, the items its text alternative names, in the drawing's order; every key
// must be found in that order in the text alternative and in each drawing's words.
const NEW_PICTURES = [
  {
    path: "/aschecked", figure: "figure.diagram-read",
    keys: ["what your project promises", "who can see or change what", "keys, input and outside code", "ai keys, spend, made-up output",
      "data and money at risk", "how updates reach users", "permissions on the device", "errors, bad input, no network",
      "fit for the people who use it", "tests, updates, upkeep", "legal basics, others' terms", "running cost with no cap"],
    middle: "at most five findings, most harmful first",
  },
  {
    path: "/playbook", figure: "figure.diagram-read",
    // P4 (owner, 22 Nov 2026): the text alternative stays as drafted. It names each phase and its three rules, but not
    // the drawn phase titles ("Agreed finish line", "Checked from outside", "Released on evidence"), so they are not keys.
    keys: ["what you want", "before building", "agree what done means", "decide once", "tests first, then locked",
      "while building", "programs check, not agents", "reviews", "one file holds the state",
      "before release", "the person decides", "a first-time user tests it", "the rules get shorter", "the record"],
    // A path, not a ring: the words are read as drawn, left to right on the wide drawing, top to bottom on the phone.
    byPosition: true,
  },
];

test.describe("CR3-9: each new picture's text alternative gives the same items in the same order as the drawing", () => {
  for (const pic of NEW_PICTURES) {
    test(pic.path, async ({ page }) => {
      await open(page, pic.path);
      const norm = (s) => s.replace(/\s+/g, " ").toLowerCase();
      const inOrder = (text, where) => {
        let at = -1;
        for (const k of pic.keys) {
          const i = text.indexOf(k, at + 1);
          expect(i, `${where}: "${k}" after the one before`).toBeGreaterThan(at);
          at = i;
        }
      };
      for (const part of [".diagram-wide", ".diagram-tall"]) {
        const svg = page.locator(`${pic.figure} ${part} svg`);
        const desc = norm(await svg.locator("desc").textContent());
        inOrder(desc, `${part} text alternative`);
        // The drawn words, each text element joined by a space: in document order around a ring, or for a path in
        // reading order by position (x then y on the wide drawing, y then x on the phone drawing).
        const words = await svg.locator("text").evaluateAll((ts, [byPosition, wide]) => {
          const at = ts.map((t) => ({ text: t.textContent, x: Number(t.getAttribute("x")), y: Number(t.getAttribute("y")) }));
          if (byPosition) at.sort((a, b) => (wide ? a.x - b.x || a.y - b.y : a.y - b.y || a.x - b.x));
          return at.map((w) => w.text);
        }, [!!pic.byPosition, part === ".diagram-wide"]);
        const drawn = norm(words.join(" "));
        inOrder(drawn, `${part} drawing`);
        if (pic.middle) { expect(desc).toContain(pic.middle); expect(drawn).toContain(pic.middle); }
        if (pic.roles && part === ".diagram-wide") expect(await svg.locator(".dg-role").allTextContents()).toEqual(pic.roles);
      }
    });
  }
});

test("CR3-9 and V1: the new pictures' phone drawings keep every word at 13px or more, at 360px and wherever they show", async ({ page }) => {
  // 360: a small phone. 1023: the widest screen that shows the column drawing on /aschecked and /playbook (V1).
  for (const [pic, width] of [...NEW_PICTURES.map((p) => [p, 360]), ...NEW_PICTURES.filter((p) => p.path !== "/").map((p) => [p, 1023])]) {
    await page.setViewportSize({ width, height: 800 });
    await open(page, pic.path);
    await expect(page.locator(`${pic.figure} .diagram-tall svg`), `${pic.path} at ${width}`).toBeVisible();
    const r = await page.evaluate((sel) => {
      const svg = document.querySelector(`${sel} .diagram-tall svg`);
      const scale = svg.getBoundingClientRect().width / svg.viewBox.baseVal.width;
      const texts = [...svg.querySelectorAll("text")].map((t) => [t.textContent.trim(), parseFloat(getComputedStyle(t).fontSize) * scale]);
      return { count: texts.length, small: texts.filter(([, px]) => Math.round(px * 10) / 10 < 13).map(([t, px]) => `${t}: ${px.toFixed(1)}px`) };
    }, pic.figure);
    expect(r.count, pic.path).toBeGreaterThan(10);
    expect(r.small, pic.path).toEqual([]);
  }
});

test("CR-3: the pictures on /aschecked and /playbook carry the owner's late wording (22 Nov 2026)", async ({ page }) => {
  await open(page, "/aschecked");
  const areas = page.locator("section", { has: page.locator("figure.diagram-read") });
  await expect(areas.locator("h2")).toHaveText("How it works"); // owner, 2 Dec 2026 (B2): as on the other tool pages
  const labels = await page.locator("figure.diagram-read .diagram-wide svg .dg-li").allTextContents();
  expect(labels[0]).toBe("What your project promises");
  await expect(areas.locator("figcaption")).toHaveText("AsChecked looks at up to twelve areas, takes the ones that apply to your project, and keeps the findings that matter most.");
  await open(page, "/playbook");
  await expect(page.locator("figure.diagram-read figcaption")).toHaveCount(0);
});

// CR3-3 and CR3-6 on the raw files: head tags, structured data, text alternatives and the hidden drawing are searched
// too, not only the text a visitor sees (review round 1, M4).
const rawPage = (name) => readFileSync(new URL(name, SITE_DIR), "utf8").replace(/\s+/g, " ");

test("CR3-3 and CR3-6: the raw page files carry no claim words either", async () => {
  // Never allowed: on the three CR-3 places, and anywhere on the main page's AsChecked section or the hand-review offer.
  const aschecked = rawPage("aschecked.html");
  const playbook = rawPage("playbook.html");
  const tools = rawPage("tools.html");
  const advisory = rawPage("advisory.html");
  // CR-4 build: the main page's AsChecked section moved to /tools (CH1); the whole raw /tools page is read, with
  // T7's "Is this an audit?" question and answer taken out, which name the words only to deny them.
  const t7 = /<summary>Is this an audit\?<\/summary><p>No\. AsChecked is not an audit[^<]*<\/p>/;
  expect(tools, "T7's denial was found").toMatch(t7);
  const section = tools.replace(t7, "");
  const offer = advisory.match(/<li class="offer" id="hand-review">.*?<\/li>/)[0];
  for (const [where, text] of Object.entries({ "/aschecked": aschecked, "/playbook": playbook, "/tools": section, "hand-review offer": offer })) {
    expect(text, where).not.toMatch(/\b(certified|compliant|secure)\b/i);
    expect(text, where).not.toMatch(/\b(AsChecked|It|The review)( also)? (verifies|proves|guarantees|certifies)\b/);
  }
  // The limit words only in the lines that deny them.
  const denied = [
    '<li data-test="limits">It is not an audit, a certificate or a security scan.</li>',
    "<li>It never says your project is safe. It lists the problems it found in what it checked.</li>",
  ];
  let rest = aschecked;
  for (const line of denied) { expect(rest).toContain(line); rest = rest.replace(line, ""); }
  expect(rest, "/aschecked").not.toMatch(/\b(audits?|certificates?|security scans?|safe(ly|ty)?)\b/i);
  const limits = "It is not an audit, a certificate or a security scan, and it does not say a project is safe: it lists the problems found in what was checked.";
  expect(offer).toContain(limits);
  expect(offer.replace(limits, ""), "hand-review offer").not.toMatch(/\b(audits?|certificates?|security scans?|safe(ly|ty)?)\b/i);
  expect(section, "/tools").not.toMatch(/\b(audits?|certificates?|security scans?|safe(ly|ty)?)\b/i);
  // The playbook's standing words only in "What this page does not claim" (the article title is the one exception).
  const claim = playbook.match(/<section aria-labelledby="claim-h">.*?<\/section>/)[0];
  expect(playbook.replace(claim, ""), "/playbook").not.toMatch(/\blatest\b|best practice(?!s for Claude Code)|industry standard|endorse/i);
});

test("CR4-1: the six-link header stays tappable and unbroken from 640 to 1024px", async ({ page }) => {
  for (const width of [640, 700, 768, 800, 1024]) {
    await page.setViewportSize({ width, height: 800 });
    await open(page, "/aschecked");
    const m = await page.evaluate(() => {
      // CR-4 build (header E): five links and the Tools disclosure's summary; the menu's links show only when it is open.
      const links = [...document.querySelectorAll(".site-nav > ul > li > a, .site-nav summary")].filter((a) => a.getClientRects().length);
      const boxes = links.map((a) => a.getBoundingClientRect());
      const overlaps = [];
      for (let i = 0; i < boxes.length; i++) for (let j = i + 1; j < boxes.length; j++) {
        const [a, b] = [boxes[i], boxes[j]];
        if (a.left < b.right - 0.5 && b.left < a.right - 0.5 && a.top < b.bottom - 0.5 && b.top < a.bottom - 0.5) overlaps.push(`${links[i].textContent} / ${links[j].textContent}`);
      }
      return { shown: links.length, minHeight: Math.min(...boxes.map((b) => b.height)), minWidth: Math.min(...boxes.map((b) => b.width)), overlaps,
        inside: boxes.every((b) => b.left >= 0 && b.right <= document.documentElement.clientWidth) };
    });
    expect(m.shown, `${width}px: all six links on screen, no Menu button`).toBe(6);
    expect(m.minHeight, `${width}px`).toBeGreaterThanOrEqual(44);
    expect(m.minWidth, `${width}px`).toBeGreaterThanOrEqual(24);
    expect(m.overlaps, `${width}px`).toEqual([]);
    expect(m.inside, `${width}px`).toBe(true);
  }
});

// M3 (owner, 22 Nov 2026): the new pictures stay as drawn. Their two drawings carry the same words, apart from the
// differences recorded here: the phone drawings are shorter in three places, and the /aschecked phone drawing has a
// heading of its own. (The main-page ring's text alternative is CR-3's own wording and names the four stops.)
const DRAWING_DIFFERENCES = {
  "/": { wideOnly: ["in your own setup", "you read the receipt and merge"], tallOnly: [] },
  "/aschecked": { wideOnly: [], tallOnly: ["It reads up to twelve areas"] },
  "/playbook": { wideOnly: ["and after"], tallOnly: [] },
};

test("CR3-9 and M3: each new picture's two drawings carry the same words, apart from the recorded differences", async ({ page }) => {
  const words = (s) => s.toLowerCase().match(/[a-z0-9'’-]+/g) || [];
  const count = (list) => list.reduce((m, w) => m.set(w, (m.get(w) || 0) + 1), new Map());
  const minus = (a, b) => { const out = new Map(a); for (const [w, n] of b) out.set(w, (out.get(w) || 0) - n); return [...out].filter(([, n]) => n > 0).flatMap(([w, n]) => Array(n).fill(w)).sort(); };
  for (const pic of NEW_PICTURES) {
    await open(page, pic.path);
    const drawn = async (part) => words((await page.locator(`${pic.figure} ${part} svg text`).allTextContents()).join(" "));
    const wide = count(await drawn(".diagram-wide"));
    const tall = count(await drawn(".diagram-tall"));
    const diff = DRAWING_DIFFERENCES[pic.path];
    expect(minus(wide, tall), `${pic.path}: words only in the wide drawing`).toEqual(words(diff.wideOnly.join(" ")).sort());
    expect(minus(tall, wide), `${pic.path}: words only in the phone drawing`).toEqual(words(diff.tallOnly.join(" ")).sort());
  }
});

// ---------------------------------------------------------------- CR-4 (1 Dec 2026): three tools, the hub and the prompt pages
// Codes CR4-1 to CR4-12 refer to docs/cr-4-design.html, section 10. CR4-1, CR4-5, CR4-7, CR4-8 and CR4-10 are folded
// into the checks above (header, contact and description lines, outside links, sitemap, claim words).
import { createHash } from "node:crypto";

const sha = (text) => createHash("sha256").update(text, "utf8").digest("hex");
const source = (name) => readFileSync(new URL(`../docs/cr-4-sources/${name}`, import.meta.url), "utf8").replace(/\r\n/g, "\n");
const PROMPTS = [
  ["/asbuild-prompt", "check-prompt", source("asbuild--docs_check-prompt.md").match(/^````\n([\s\S]*?)\n````$/m)[1]],
  ["/aschecked-prompt", "quick-check-prompt", source("aschecked--paste_quick-check-prompt.md")],
  ["/asrecorded-prompt", "gap-prompt", source("asrecorded--prompts_gap-prompt.md")],
  ["/asrecorded-prompt", "full-prompt", source("asrecorded--prompts_full-prompt.md")],
];

test("CR4-9: each prompt on the site is the tested prompt, byte for byte", async ({ page }) => {
  for (const [path, id, text] of PROMPTS) {
    await open(page, path);
    const shown = await page.locator(`pre[data-prompt="${id}"]`).textContent();
    expect(sha(shown), `${path} ${id}`).toBe(sha(text));
  }
});

test("CR4-11: each Copy prompt button copies the whole prompt, and the prompt stays on the page without scripts", async ({ browser }) => {
  const context = await browser.newContext({ permissions: ["clipboard-read", "clipboard-write"] });
  const page = await context.newPage();
  for (const [path, id, text] of PROMPTS) {
    await open(page, path);
    const box = page.locator(`pre[data-prompt="${id}"]`);
    const bar = box.locator("xpath=preceding-sibling::div[1]");
    await bar.getByRole("button", { name: "Copy prompt" }).click();
    await expect(bar).toContainText("Prompt copied.");
    // The system clipboard may turn line ends into CRLF; the text itself must be the same.
    const copied = (await page.evaluate(() => navigator.clipboard.readText())).split("\r\n").join("\n");
    expect(sha(copied), `${path} ${id}`).toBe(sha(text));
  }
  await context.close();
  const off = await browser.newContext({ javaScriptEnabled: false });
  const p2 = await off.newPage();
  await p2.goto("/asrecorded-prompt");
  await expect(p2.locator("pre[data-prompt]")).toHaveCount(2);
  await expect(p2.getByRole("button", { name: "Copy prompt" })).toHaveCount(0);
  await off.close();
});

// CR-4 build: the patterns and the limits stay word for word (now as the S7 list, mock-up v8); the first build's sentences
// with the first record's counts are replaced by the approved asrecorded.* entries and the record excerpt, held by C3.
test("CR4-2: /asrecorded shows the six patterns and its limits word for word, and the first record's counts", async ({ page }) => {
  await open(page, "/asrecorded");
  const patterns = page.locator("#patterns tbody td:first-child");
  await expect(patterns).toHaveText(["No pull request", "Two people", "Agent and person", "AI reviewer only", "Automatic, no approval", "One account"]);
  await expect(page.locator('[data-test="cannot-show"] li')).toHaveText(["AI use that leaves no trace in the history", "whether an approver read or understood the change", "whether the checks were good checks", "which workflow posted a check of a given name", "two accounts held by one person, unless declared", "anything outside the listed repositories or outside GitHub", "history that was rewritten"]);
  const main = (await page.locator("main").innerText()).replace(/\s+/g, " ");
  for (const fact of ["128 changes · 119 through a pull request · 9 pushed directly · AI shown 125", "Agent and person 110 · One account 9 (8 by a declared agent account) · No pull request 9"]) expect(main).toContain(fact);
});

test("CR4-3: /asrecorded keeps AsRecorded's own word rules, in its text and its raw file", async ({ page }) => {
  await open(page, "/asrecorded");
  const text = await page.locator("main").innerText();
  const raw = readFileSync(new URL("../site/asrecorded.html", import.meta.url), "utf8");
  for (const t of [text, raw]) {
    expect(t).not.toMatch(/\b(approved|compliant|certified|secure|safe|audited|passed)\b/i);
    expect(t).not.toMatch(/\bno AI\b/);
  }
});

// CR-4 build: the T4 cards link the tool pages and the T5 rows the prompt pages; the pair switch replaces .crumb.
test("CR4-12: the hub links every tool page and prompt page, and each tool page and its prompt page link each other", async ({ page }) => {
  await open(page, "/tools");
  for (const href of ["/asbuild", "/aschecked", "/asrecorded"]) await expect(page.locator(`[data-section="T4"] a[href="${href}"]`)).toHaveCount(1);
  for (const href of ["/asbuild-prompt", "/aschecked-prompt", "/asrecorded-prompt"]) await expect(page.locator(`[data-section="T5"] a[href="${href}"]`)).toHaveCount(1);
  for (const [tool, prompt] of [["/asbuild", "/asbuild-prompt"], ["/aschecked", "/aschecked-prompt"], ["/asrecorded", "/asrecorded-prompt"]]) {
    for (const [here, other] of [[tool, prompt], [prompt, tool]]) {
      await open(page, here);
      const pair = page.locator("main .pair");
      await expect(pair.locator(`a[href="${other}"]`), here).toHaveCount(1);
      await expect(pair.locator(`a[href="${here}"]`), here).toHaveAttribute("aria-current", "page");
    }
    await open(page, tool);
    expect(await page.locator(`[data-section="S5"] a[href="${prompt}"]`).count(), tool).toBe(1);
  }
});
