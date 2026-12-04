// CR-6 checks (docs/cr-6-redesign-spec.md section 7; decisions in docs/cr-6-decisions.md). Each story adds its own.
import { test, expect } from "@playwright/test";

const PAGES = ["/", "/tools", "/asbuild", "/aschecked", "/asrecorded", "/asbuild-prompt", "/aschecked-prompt",
  "/asrecorded-prompt", "/playbook", "/advisory", "/about"];
const HEADER = ["Home", "Advisory", "Tools", "Playbook", "About", "Contact"];
const HREFS = ["/", "/advisory", null, "/playbook", "/about", "#contact"];
const items = (page) => page.locator(".site-nav > ul > li > a, .site-nav > ul > li > details > summary");

// ---------------------------------------------------------------- S1, CR6-3: the header (spec C2; decisions W3, H)
test.describe("CR6-3: the header on every page", () => {
  for (const path of [...PAGES, "/no-such-page"]) {
    test(`${path}: Home, Advisory, Tools, Playbook, About, Contact; Contact a button; no "Main"`, async ({ page }) => {
      await page.goto(path);
      await expect(items(page)).toHaveText(HEADER);
      const hrefs = await items(page).evaluateAll((els) => els.map((e) => e.getAttribute("href")));
      expect(hrefs).toEqual(HREFS);
      await expect(page.locator(".site-nav .nav-cta > a")).toHaveClass(/\bbtn\b/);
      await expect(page.locator(".site-nav .nav-cta > a")).toHaveClass(/\bbtn-primary\b/);
      // "Main" is gone from what a visitor or a search engine sees: the header, the logo's name, the breadcrumbs.
      const logo = await page.locator(".site-header .brand").getAttribute("aria-label");
      expect(logo).toBe(path === "/" ? "Hevelius AI Group, top of page" : "Hevelius AI Group, home page");
      const ld = await page.locator('script[type="application/ld+json"]').allTextContents();
      for (const block of ld) expect(block).not.toMatch(/"name":\s*"Main"/);
      await expect(page.locator(".site-header")).not.toContainText(/\bMain\b/);
    });
  }

  test("the 404 page offers the way home in the new words", async ({ page }) => {
    await page.goto("/no-such-page");
    await expect(page.getByRole("link", { name: "Go to the home page" })).toHaveAttribute("href", "/");
    await expect(page.locator("main")).not.toContainText(/main page/i); // review S1-4: "Main page" too
  });

  // Review S1-1: with larger text (the phone's text-size setting, up to 200%), the Contact button never covers the logo.
  test("with text at 125% to 200% the Contact button and the logo do not overlap on phones", async ({ page }) => {
    for (const scale of [125, 150, 175, 200]) {
      for (const width of [320, 375, 390, 430]) {
        await page.setViewportSize({ width, height: 800 });
        await page.goto("/asbuild");
        await page.addStyleTag({ content: `html { font-size: ${scale}% !important; }` });
        const m = await page.evaluate(() => {
          const a = document.querySelector(".site-header .brand svg").getBoundingClientRect();
          const b = document.querySelector(".site-nav .nav-cta > a").getBoundingClientRect();
          const overlap = a.left < b.right && b.left < a.right && a.top < b.bottom && b.top < a.bottom;
          return { overlap, logoW: Math.round(a.width), sw: document.documentElement.scrollWidth, vw: document.documentElement.clientWidth };
        });
        expect(m.overlap, `${scale}% text at ${width}px`).toBe(false);
        expect(m.logoW, `${scale}% text at ${width}px: the logo is still shown`).toBeGreaterThan(0);
        expect(m.sw, `${scale}% text at ${width}px: no sideways scroll`).toBeLessThanOrEqual(m.vw);
      }
    }
  });

  test("at 375 x 812 the header is 110px tall or less; on phones the five links share one row and Contact sits beside the logo", async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 812 });
    await page.goto("/asbuild");
    expect(await page.locator(".site-header").evaluate((e) => e.offsetHeight)).toBeLessThanOrEqual(110);
    for (const width of [320, 360, 375, 390, 412, 430]) {
      await page.setViewportSize({ width, height: 800 });
      await page.goto("/asbuild");
      const m = await page.evaluate(() => {
        const top = (el) => Math.round(el.getBoundingClientRect().top);
        const links = [...document.querySelectorAll(".site-nav > ul > li:not(.nav-cta) > a, .site-nav > ul > li > details > summary")];
        const cta = document.querySelector(".site-nav .nav-cta > a").getBoundingClientRect();
        const logo = document.querySelector(".site-header .brand").getBoundingClientRect();
        return { rows: new Set(links.map(top)).size, ctaBesideLogo: cta.top < logo.bottom && cta.left > logo.right,
          inside: [...links.map((l) => l.getBoundingClientRect()), cta].every((b) => b.left >= 0 && b.right <= document.documentElement.clientWidth),
          minH: Math.min(...links.map((l) => l.getBoundingClientRect().height), cta.height) };
      });
      expect(m.rows, `${width}px: the five links in one row (none alone on a row)`).toBe(1);
      expect(m.ctaBesideLogo, `${width}px: Contact beside the logo`).toBe(true);
      expect(m.inside, `${width}px: nothing off screen`).toBe(true);
      expect(m.minH, `${width}px: 44px targets`).toBeGreaterThanOrEqual(44);
    }
  });

  // Review S1 round 2, note A (owner, 4 Dec 2026: fix): the open Tools menu stays on screen with large text on tablets.
  test("the open Tools menu stays on screen with text at 100% to 200% from 640 to 1023px", async ({ page }) => {
    for (const scale of [100, 160, 200]) {
      for (const width of [640, 768, 900, 1000]) {
        await page.setViewportSize({ width, height: 900 });
        await page.goto("/tools");
        await page.addStyleTag({ content: `html { font-size: ${scale}% !important; }` });
        await page.locator(".site-nav details > summary").click();
        const m = await page.evaluate(() => {
          const r = document.querySelector(".site-nav .menu-pop").getBoundingClientRect();
          return { left: r.left, right: r.right, vw: document.documentElement.clientWidth, sw: document.documentElement.scrollWidth };
        });
        expect(m.right, `${scale}% text at ${width}px: menu right edge`).toBeLessThanOrEqual(m.vw);
        expect(m.left, `${scale}% text at ${width}px: menu left edge`).toBeGreaterThanOrEqual(0);
        expect(m.sw, `${scale}% text at ${width}px: no sideways scroll`).toBeLessThanOrEqual(m.vw);
      }
    }
  });

  // Review S1-2 and S1-3: the logo is part of the row; from 768px the header is one row; from 640px Contact ends at the
  // right edge of the content.
  test("from 768px the header (logo and links) is one row; from 640px Contact is at the right end", async ({ page }) => {
    for (const width of [640, 700, 768, 1024, 1280, 1440]) {
      await page.setViewportSize({ width, height: 900 });
      await page.goto("/advisory");
      const m = await page.evaluate(() => {
        const els = [document.querySelector(".site-header .brand"),
          ...document.querySelectorAll(".site-nav > ul > li > a, .site-nav > ul > li > details > summary")];
        const b = els.map((e) => e.getBoundingClientRect());
        const wrap = document.querySelector(".site-header .wrap"), cs = getComputedStyle(wrap);
        const contentRight = wrap.getBoundingClientRect().right - parseFloat(cs.paddingRight);
        return { rows: new Set(b.map((x) => Math.round(x.top + x.height / 2))).size,
          ctaLast: b[6].left > Math.max(...b.slice(1, 6).map((x) => x.right)), ctaGap: Math.round(contentRight - b[6].right) };
      });
      if (width >= 768) expect(m.rows, `${width}px: one row`).toBe(1);
      expect(m.ctaLast, `${width}px: Contact after the links`).toBe(true);
      expect(Math.abs(m.ctaGap), `${width}px: Contact at the right end`).toBeLessThanOrEqual(1);
    }
  });

  test("keyboard order is Home, Advisory, Tools, Playbook, About, Contact (decision H: Contact is drawn beside the logo on phones)", async ({ page }) => {
    for (const width of [375, 1280]) {
      await page.setViewportSize({ width, height: 800 });
      await page.goto("/about");
      await page.locator(".site-header .brand").focus();
      const order = [];
      for (let i = 0; i < 6; i++) {
        await page.keyboard.press("Tab");
        order.push(await page.evaluate(() => document.activeElement.textContent.replace(/\s+/g, " ").replace("▾", "").trim()));
      }
      expect(order, `${width}px`).toEqual(HEADER);
    }
  });

  test("every header link opens its page with scripts off", async ({ browser }) => {
    const context = await browser.newContext({ javaScriptEnabled: false });
    const page = await context.newPage();
    for (const [i, href] of HREFS.entries()) {
      if (!href || href.startsWith("#")) continue;
      await page.goto("/tools");
      await items(page).nth(i).click();
      await expect(page).toHaveURL(new RegExp(`${href === "/" ? "/$" : href}$`));
      expect((await page.request.get(href)).status()).toBe(200);
    }
    await page.goto("/tools");
    await page.locator(".site-nav .nav-cta > a").click();
    await expect(page.locator("#contact")).toBeInViewport();
    await context.close();
  });
});
