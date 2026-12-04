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

// ---------------------------------------------------------------- S2, CR6-1 and CR6-2: the homepage opening (spec C1)
const LEDE = "We build tools that check AI-built work and help organizations adopt AI with structure, governance and evidence.";
const EMBLEM_ALT = "The Hevelius emblem: an engraved moon inside a ring, with the letter H.";
const NAVY = "rgb(11, 31, 58)";
const box = (loc) => loc.evaluate((e) => { const r = e.getBoundingClientRect(); return { x: r.left, y: r.top, w: r.width, h: r.height, right: r.right, bottom: r.bottom }; });

test.describe("CR6-1 and CR6-2: the homepage opening", () => {
  test("CR6-1: the primary button's bottom edge is inside the first screen at 1024 x 768 and 375 x 812", async ({ page }) => {
    for (const [width, height] of [[1024, 768], [375, 812], [1440, 900], [390, 844]]) {
      await page.setViewportSize({ width, height });
      await page.goto("/");
      const b = await box(page.locator(".hero .actions .btn-primary"));
      expect(b.bottom, `${width} x ${height}`).toBeLessThanOrEqual(height);
    }
  });

  test("CR6-2: the opening is the headline, the sentence, two buttons, then the emblem; no capitals, no monospace", async ({ page }) => {
    await page.goto("/");
    const hero = page.locator(".hero");
    await expect(hero.locator("h1")).toHaveText("AI you can trust, because you can verify it.");
    await expect(hero.locator(".lede")).toHaveText(LEDE);
    await expect(hero.locator(".eyebrow")).toHaveCount(0);
    await expect(hero.locator(".actions a")).toHaveText(["Get in touch", "See the tools"]);
    await expect(hero.locator(".actions a").nth(0)).toHaveAttribute("href", "#contact");
    await expect(hero.locator(".actions a").nth(0)).toHaveClass(/\bbtn-primary\b/);
    await expect(hero.locator(".actions a").nth(1)).toHaveAttribute("href", "/tools");
    await expect(hero.locator(".actions a").nth(1)).toHaveClass(/\bbtn-quiet\b/);
    // The order in the page: headline, sentence, buttons, emblem; nothing else in the opening.
    const order = await hero.evaluate((h) => [...h.querySelectorAll("h1, p, .actions, img, ul, .hero-more")].map((e) => e.tagName === "IMG" ? "img" : e.matches(".actions") ? "actions" : e.matches(".lede") ? "lede" : e.tagName.toLowerCase()));
    expect(order).toEqual(["h1", "lede", "actions", "img"]);
    // No text in the opening is set in capitals or in monospace.
    const looks = await hero.evaluate((h) => [...h.querySelectorAll("*")].filter((e) => [...e.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim()))
      .map((e) => { const c = getComputedStyle(e); return { t: e.textContent.trim().slice(0, 30), tt: c.textTransform, ff: c.fontFamily }; }));
    expect(looks.length).toBeGreaterThanOrEqual(4);
    for (const l of looks) {
      expect(l.tt, l.t).not.toBe("uppercase");
      expect(l.ff, l.t).not.toMatch(/mono/i);
      expect(l.t, l.t).not.toMatch(/^[^a-z]*[A-Z]{4,}[^a-z]*$/);
    }
  });

  test("CR6-2: the image is the emblem, with width, height and alt text, loaded first and never lazily", async ({ page }) => {
    await page.goto("/");
    const img = page.locator(".hero .plate img");
    await expect(img).toHaveCount(1);
    await expect(img).toHaveAttribute("src", "img/emblem.svg");
    await expect(img).toHaveAttribute("width", "720");
    await expect(img).toHaveAttribute("height", "720");
    await expect(img).toHaveAttribute("alt", EMBLEM_ALT);
    await expect(img).toHaveAttribute("fetchpriority", "high");
    expect(await img.getAttribute("loading")).toBeNull();
    expect(await img.evaluate((e) => e.complete && e.naturalWidth > 0)).toBe(true);
    expect(await img.evaluate((e) => getComputedStyle(e).borderTopLeftRadius)).toBe("0px");
  });

  test("the opening is a navy band from edge to edge in the light scheme; in the dark scheme the page ground with a line under it", async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.emulateMedia({ colorScheme: "light" });
    await page.goto("/");
    const light = await page.locator(".hero").evaluate((h) => { const c = getComputedStyle(h), r = h.getBoundingClientRect(); return { bg: c.backgroundColor, left: r.left, width: r.width, vw: document.documentElement.clientWidth, h1: getComputedStyle(h.querySelector("h1")).color }; });
    expect(light.bg).toBe(NAVY);
    expect(light.left).toBe(0);
    expect(light.width).toBe(light.vw);
    expect(light.h1).toBe("rgb(242, 244, 247)");
    await page.emulateMedia({ colorScheme: "dark" });
    const dark = await page.locator(".hero").evaluate((h) => { const c = getComputedStyle(h); return { bg: c.backgroundColor, body: getComputedStyle(document.body).backgroundColor, line: `${c.borderBottomWidth} ${c.borderBottomStyle} ${c.borderBottomColor}` }; });
    expect(dark.bg).toBe(NAVY);
    expect(dark.body).toBe(NAVY);
    expect(dark.line).toBe("1px solid rgb(42, 64, 98)");
  });

  test("on the navy band: a white primary button with navy words, a quiet button outlined in light grey, and a yellow focus ring", async ({ page }) => {
    for (const scheme of ["light", "dark"]) {
      await page.emulateMedia({ colorScheme: scheme });
      await page.goto("/");
      const [primary, quiet] = [page.locator(".hero .btn-primary"), page.locator(".hero .btn-quiet")];
      const p = await primary.evaluate((e) => { const c = getComputedStyle(e); return [c.backgroundColor, c.color]; });
      expect(p, scheme).toEqual(["rgb(255, 255, 255)", NAVY]);
      const q = await quiet.evaluate((e) => { const c = getComputedStyle(e); return [c.color, c.borderTopColor, c.borderTopStyle]; });
      expect(q, scheme).toEqual(["rgb(242, 244, 247)", "rgb(242, 244, 247)", "solid"]);
      await primary.focus();
      await page.keyboard.press("Shift+Tab");
      await page.keyboard.press("Tab");
      const ring = await primary.evaluate((e) => [getComputedStyle(e).outlineColor, getComputedStyle(e).outlineStyle]);
      expect(ring, scheme).toEqual(["rgb(255, 212, 121)", "solid"]);
    }
  });

  test("layout: from 1024px the text on the left and the emblem (320 to 360px) on the right; below it one column, the emblem (200 to 240px) after the buttons", async ({ page }) => {
    for (const width of [1024, 1280, 1440, 1920]) {
      await page.setViewportSize({ width, height: 900 });
      await page.goto("/");
      const copy = await box(page.locator(".hero .hero-copy"));
      const img = await box(page.locator(".hero .plate img"));
      expect(img.w, `${width}px: emblem width`).toBeGreaterThanOrEqual(320);
      expect(img.w, `${width}px: emblem width`).toBeLessThanOrEqual(360);
      expect(img.x, `${width}px: emblem right of the text`).toBeGreaterThan(copy.right);
      expect(Math.abs((img.y + img.h / 2) - (copy.y + copy.h / 2)), `${width}px: emblem centred on the text`).toBeLessThanOrEqual(2);
      // Text in the left 7 of 12 parts.
      const wrap = await page.locator(".hero .wrap").evaluate((w) => { const c = getComputedStyle(w), r = w.getBoundingClientRect(); return { inner: r.width - parseFloat(c.paddingLeft) - parseFloat(c.paddingRight), gap: parseFloat(c.columnGap) }; });
      expect(Math.abs(copy.w - (wrap.inner - wrap.gap) * 7 / 12), `${width}px: text column 7 of 12`).toBeLessThanOrEqual(2);
    }
    for (const width of [320, 375, 390, 430, 768, 1000]) {
      await page.setViewportSize({ width, height: 900 });
      await page.goto("/");
      const actions = await box(page.locator(".hero .actions"));
      const img = await box(page.locator(".hero .plate img"));
      expect(img.y, `${width}px: emblem after the buttons`).toBeGreaterThan(actions.bottom);
      expect(img.w, `${width}px: emblem width`).toBeGreaterThanOrEqual(200);
      expect(img.w, `${width}px: emblem width`).toBeLessThanOrEqual(240);
      expect(img.right, `${width}px: inside the screen`).toBeLessThanOrEqual(width);
    }
  });

  test("the sentence is 20px on wide screens and 18px on phones, IBM Plex Sans regular", async ({ page }) => {
    for (const [width, size] of [[1280, "20px"], [700, "20px"], [390, "18px"], [320, "18px"]]) {
      await page.setViewportSize({ width, height: 900 });
      await page.goto("/");
      const l = await page.locator(".hero .lede").evaluate((e) => { const c = getComputedStyle(e); return [c.fontFamily.split(",")[0].replace(/"/g, ""), c.fontWeight, c.fontSize]; });
      expect(l, `${width}px`).toEqual(["IBM Plex Sans", "400", size]);
    }
  });

  // Until S3 moves them to the tools section (C3), the mission, the bridge line and the three cards stay on the page,
  // just under the opening, in the page's own colours; their words are held by the CR-4 copy check.
  test("the old introduction is out of the opening, and still on the page until S3 moves it", async ({ page }) => {
    await page.goto("/");
    await expect(page.locator(".hero .hero-more")).toHaveCount(0);
    await expect(page.locator("main .hero-more")).toHaveCount(1);
    await expect(page.locator("main .hero-more")).toContainText("AI can now write good code, fast.");
    await expect(page.locator("main .hero-more")).toContainText("So you keep your own AI builder and add three checks from outside it.");
    await expect(page.locator("main .hero-more .card-title")).toHaveText(["AsBuild", "AsChecked", "AsRecorded"]);
    await expect(page.locator("main")).not.toContainText("Talk to us");
    const order = await page.evaluate(() => { const h = document.querySelector(".hero"), m = document.querySelector("main .hero-more"); return !!(h.compareDocumentPosition(m) & Node.DOCUMENT_POSITION_FOLLOWING); });
    expect(order).toBe(true);
  });
});
