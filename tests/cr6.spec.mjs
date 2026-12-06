// CR-6 checks (docs/cr-6-redesign-spec.md section 7; decisions in docs/cr-6-decisions.md). Each story adds its own.
import { test, expect } from "@playwright/test";
import { readFileSync, readdirSync } from "node:fs";

// CR-6 S8: + /asbuild-technical.
const PAGES = ["/", "/tools", "/asbuild", "/aschecked", "/asrecorded", "/asbuild-prompt", "/asbuild-technical", "/aschecked-prompt", "/aschecked-technical", "/asrecorded-technical",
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
    const nextTop = () => page.locator(".hero + *").evaluate((n) => n.getBoundingClientRect().top);
    const lightNext = await nextTop();
    await page.emulateMedia({ colorScheme: "dark" });
    const dark = await page.locator(".hero").evaluate((h) => { const c = getComputedStyle(h); return { bg: c.backgroundColor, body: getComputedStyle(document.body).backgroundColor, line: `${c.borderBottomWidth} ${c.borderBottomStyle} ${c.borderBottomColor}`, onTop: h.contains(document.elementFromPoint(720, h.getBoundingClientRect().bottom - 0.5)) }; });
    expect(dark.bg).toBe(NAVY);
    expect(dark.body).toBe(NAVY);
    expect(dark.line).toBe("1px solid rgb(42, 64, 98)");
    // Release walkthrough F1 and its review (M1): the line is a border (no shadow, C6); the next section starts under it
    // by 1px, so it starts where it does in light, and the line is drawn above that section, not covered by it.
    expect(await nextTop()).toBe(lightNext);
    expect(dark.onTop).toBe(true);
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

  // S3 (C3) moved the mission into the tools section and took the bridge line, the old cards and their buttons off.
  test("the old introduction is gone from under the opening", async ({ page }) => {
    await page.goto("/");
    await expect(page.locator("main .hero-more, main .intro-next")).toHaveCount(0);
    await expect(page.locator("main")).not.toContainText("Talk to us");
    await expect(page.locator("main")).not.toContainText("So you keep your own AI builder");
  });
});

// ---------------------------------------------------------------- S3, CR6-4: the homepage order (spec C3; decisions P, R, D4, A1)
const FOUNDER_TEXT = "Hevelius AI Group is led by Christopher Zaczek. He has 15+ years in financial services transformation and consulting with seven global banking institutions and a Big Four firm. Working from financial centers including Hong Kong, Singapore and London, he advised C-level executives and delivered projects across EMEA, APAC and the US.";
const MISSION = 'AI can now write good code, fast. What it cannot do is vouch for its own work, or tell you what you did not know to ask for. "All tests pass", from the agent that wrote the code, is a claim, not evidence.';
const TOOL_CARDS = [
  ["01 · Each change", "AsBuild", "/asbuild", "A program on GitHub checks each change against tests you approved, before you merge. You get a receipt."],
  ["02 · Before real users", "AsChecked", "/aschecked", "Your own AI model reads the whole project, read-only, and lists what a professional would fix first."],
  ["03 · Each period", "AsRecorded", "/asrecorded", "A program reads GitHub's history and records how each change got in: who built it, who let it in, what checked it."],
];

test.describe("CR6-4: the homepage order", () => {
  test("CR6-4: the sections in the new order: opening, Advisory, Tools, our own work, playbook, contact; #fit and #paths gone", async ({ page }) => {
    await page.goto("/");
    expect(await page.locator("main [data-section]").evaluateAll((els) => els.map((e) => e.dataset.section))).toEqual(["M1", "MADV", "MTOOLS", "M5", "M6"]);
    expect(await page.locator("main > section").evaluateAll((ss) => ss.map((e) => e.id))).toEqual(["advisory", "tools", "proof", "playbook", "contact"]);
    await expect(page.locator("#fit, #paths, main .fit, main .fit-list, main svg.fit-ring, main svg.fit-ring-tall")).toHaveCount(0);
    await expect(page.locator("main")).not.toContainText("Three tools, at three moments.");
    await expect(page.locator("main")).not.toContainText("Check AI-built work yourself");
    await expect(page.locator("main")).not.toContainText("Adopt AI with evidence");
  });

  test("CR6-4: each tool card is one link to its tool page, with its small line, title and text; no discs, legend or pills", async ({ page }) => {
    await page.goto("/");
    const section = page.locator("#tools");
    await expect(section.locator(".label")).toHaveText("Free tools", { useInnerText: false });
    await expect(section.locator("h2")).toHaveText("Three free tools that check AI-built work.");
    await expect(section.locator(".section-head p:not(.label)")).toHaveText(MISSION);
    const cards = section.locator("ul.cards > li");
    await expect(cards).toHaveCount(3);
    for (const [i, [line, title, href, text]] of TOOL_CARDS.entries()) {
      const card = cards.nth(i);
      // The whole card is one link: the link is the list item's only child and holds every word of the card.
      expect(await card.evaluate((li) => li.children.length === 1 && li.children[0].tagName === "A")).toBe(true);
      const link = card.locator("> a.card");
      await expect(link).toHaveAttribute("href", href);
      await expect(link.locator(".eyebrow")).toHaveText(line, { useInnerText: false });
      await expect(link.locator(".card-title")).toHaveText(title);
      await expect(link.locator(".card-text")).toHaveText(text);
      // Its three parts are the link's only words.
      const words = await link.evaluate((a) => ({ parts: [...a.children].map((c) => c.textContent.trim()), all: a.textContent.replace(/\s+/g, "") }));
      expect(words.parts).toEqual([line, title, text]);
      expect(words.all).toBe(`${line}${title}${text}`.replace(/\s+/g, ""));
    }
    await expect(section.getByRole("link", { name: "How the three fit" })).toHaveAttribute("href", "/tools");
    await expect(page.locator("main .disc, main .pill, main .fit-list")).toHaveCount(0);
    await expect(page.locator("main")).not.toContainText("P: a program");
    // The homepage body links to all three tool pages.
    const hrefs = await page.locator("main a").evaluateAll((as) => as.map((a) => a.getAttribute("href")));
    for (const href of ["/asbuild", "/aschecked", "/asrecorded", "/tools"]) expect(hrefs, href).toContain(href);
  });

  test("CR6-4: each tool card opens its page, with scripts off too", async ({ browser }) => {
    for (const javaScriptEnabled of [true, false]) {
      const context = await browser.newContext({ javaScriptEnabled });
      const page = await context.newPage();
      for (const [, title, href] of TOOL_CARDS) {
        await page.goto("/");
        await page.locator("#tools a.card", { hasText: title }).click();
        await expect(page, `${title}, scripts ${javaScriptEnabled ? "on" : "off"}`).toHaveURL(new RegExp(`${href}$`));
        await expect(page.locator("h1")).toBeVisible();
      }
      await context.close();
    }
  });

  test("the tool cards: three across from 1024px, one under another on phones, nothing off screen", async ({ page }) => {
    for (const [width, across] of [[1024, true], [1440, true], [768, false], [390, false], [320, false]]) {
      await page.setViewportSize({ width, height: 900 });
      await page.goto("/");
      const b = await page.locator("#tools a.card").evaluateAll((cs) => cs.map((c) => { const r = c.getBoundingClientRect(); return { x: r.left, y: r.top, right: r.right }; }));
      for (let i = 1; i < 3; i++) {
        if (across) { expect(Math.abs(b[i].y - b[0].y), `${width}px`).toBeLessThan(2); expect(b[i].x, `${width}px`).toBeGreaterThan(b[i - 1].right); }
        else expect(b[i].y, `${width}px`).toBeGreaterThan(b[i - 1].y);
      }
      expect(Math.max(...b.map((x) => x.right)), `${width}px`).toBeLessThanOrEqual(width);
    }
  });

  test("Advisory is second, and its heading starts inside the second screen at 1024 x 768", async ({ page }) => {
    await page.setViewportSize({ width: 1024, height: 768 });
    await page.goto("/");
    const top = await page.locator("#advisory h2").evaluate((h) => h.getBoundingClientRect().top + scrollY);
    expect(top).toBeLessThan(2 * 768);
    await expect(page.locator("#advisory .services h3")).toHaveText(["AI readiness assessment", "Transformation", "Strategy and governance"]);
  });

  test("the founder card under the offers: photo, name line, the founder paragraph word for word, three links (decision P-A)", async ({ page }) => {
    await page.goto("/");
    const strip = page.locator("#advisory .founder-strip");
    await expect(strip).toHaveCount(1);
    const img = strip.locator("img");
    await expect(img).toHaveAttribute("src", "img/founder-240x300.jpg");
    await expect(img).toHaveAttribute("width", "120");
    await expect(img).toHaveAttribute("height", "150");
    await expect(img).toHaveAttribute("loading", "lazy");
    await expect(img).toHaveAttribute("alt", "Christopher Zaczek, founder of Hevelius AI Group");
    await img.scrollIntoViewIfNeeded();
    await expect.poll(() => img.evaluate((e) => [e.naturalWidth, e.naturalHeight].join("x"))).toBe("240x300");
    const res = await page.request.get("/img/founder-240x300.jpg");
    expect(res.status()).toBe(200);
    expect(res.headers()["content-type"]).toMatch(/image\/jpeg/);
    await expect(strip.locator("h3")).toHaveText("Christopher Zaczek, founder");
    await expect(strip.locator("p")).toHaveText(FOUNDER_TEXT);
    // The text is word for word the first founder paragraph on /about.
    const about = await (await page.request.get("/about")).text();
    expect(about).toContain(FOUNDER_TEXT);
    const links = strip.locator(".strip-links a");
    await expect(links).toHaveText(["See the offers in detail", "More about Christopher", "Get in touch"]);
    expect(await links.evaluateAll((as) => as.map((a) => a.getAttribute("href")))).toEqual(["/advisory", "/about", "#contact"]);
    await expect(page.locator("#advisory")).not.toContainText("Start with a conversation");
    await expect(page.locator("#advisory .link-row")).toHaveCount(0);
  });

  test("the founder card's layout: three columns from 1024px, links under the text below, photo above the text on small phones", async ({ page }) => {
    const parts = async () => page.locator("#advisory .founder-strip").evaluate((s) => {
      const r = (e) => e.getBoundingClientRect();
      const img = r(s.querySelector("img")), text = r(s.querySelector(".prose")), links = r(s.querySelector(".strip-links"));
      return { img, text, links, card: r(s), sw: document.documentElement.scrollWidth, vw: document.documentElement.clientWidth };
    });
    // Review S3-3: the photo is shown at 120 x 150 from 480px, and at 96 x 120 on small phones (the approved mock-up).
    const shown = (m) => `${Math.round(m.img.width)}x${Math.round(m.img.height)}`;
    for (const width of [1024, 1280, 1440]) {
      await page.setViewportSize({ width, height: 900 });
      await page.goto("/");
      const m = await parts();
      expect(m.text.left, `${width}px: text right of the photo`).toBeGreaterThan(m.img.right);
      expect(m.links.left, `${width}px: links right of the text`).toBeGreaterThan(m.text.right);
      expect(m.links.right, `${width}px: links inside the card`).toBeLessThanOrEqual(m.card.right);
      expect(shown(m), `${width}px: photo size`).toBe("120x150");
    }
    for (const width of [480, 768, 1000]) {
      await page.setViewportSize({ width, height: 900 });
      await page.goto("/");
      const m = await parts();
      expect(m.text.left, `${width}px: text right of the photo`).toBeGreaterThan(m.img.right);
      expect(m.links.top, `${width}px: links under the text`).toBeGreaterThanOrEqual(m.text.bottom - 1);
      expect(m.sw, `${width}px: no sideways scroll`).toBeLessThanOrEqual(m.vw);
      expect(shown(m), `${width}px: photo size`).toBe("120x150");
    }
    for (const width of [320, 375, 390, 479]) {
      await page.setViewportSize({ width, height: 900 });
      await page.goto("/");
      const m = await parts();
      expect(m.text.top, `${width}px: text under the photo`).toBeGreaterThanOrEqual(m.img.bottom - 1);
      expect(shown(m), `${width}px: photo size`).toBe("96x120");
      expect(m.links.top, `${width}px: links under the text`).toBeGreaterThanOrEqual(m.text.bottom - 1);
      expect(m.sw, `${width}px: no sideways scroll`).toBeLessThanOrEqual(m.vw);
    }
  });

  // Review S3-1: with larger text (up to 200%) on 1024 to 1440px screens, the founder paragraph keeps a readable column
  // (15rem or more) and no word breaks inside itself; the links wrap in their own column instead.
  test("with text at 125% to 200% the founder paragraph keeps a column of 15rem or more from 1024px", async ({ page }) => {
    for (const scale of [125, 150, 175, 200]) {
      for (const width of [1024, 1100, 1280, 1440]) {
        await page.setViewportSize({ width, height: 900 });
        await page.goto("/");
        await page.addStyleTag({ content: `html { font-size: ${scale}% !important; }` });
        const m = await page.locator("#advisory .founder-strip").evaluate((s) => {
          const p = s.querySelector(".prose p"), rem = parseFloat(getComputedStyle(document.documentElement).fontSize);
          const links = s.querySelector(".strip-links").getBoundingClientRect(), card = s.getBoundingClientRect();
          return { col: p.getBoundingClientRect().width / rem, linksRight: links.right, cardRight: card.right, sw: document.documentElement.scrollWidth, vw: document.documentElement.clientWidth };
        });
        expect(m.col, `${scale}% text at ${width}px: paragraph column in rem`).toBeGreaterThanOrEqual(15);
        expect(m.linksRight, `${scale}% text at ${width}px: links inside the card`).toBeLessThanOrEqual(m.cardRight + 0.5);
        expect(m.sw, `${scale}% text at ${width}px: no sideways scroll`).toBeLessThanOrEqual(m.vw);
      }
    }
  });

  // Review S3 round 2 (seen, not graded): the same squeeze from 480 to about 770px, with the photo beside the text. With
  // larger text the photo moves above the paragraph whenever the paragraph would get under 15rem beside it; then the
  // paragraph takes the card's whole width.
  test("with text at 125% to 200% from 480 to 1023px the founder paragraph keeps 15rem beside the photo, or takes the whole width under it", async ({ page }) => {
    for (const scale of [125, 150, 175, 200]) {
      for (const width of [480, 560, 640, 768, 900, 1023]) {
        await page.setViewportSize({ width, height: 900 });
        await page.goto("/");
        await page.addStyleTag({ content: `html { font-size: ${scale}% !important; }` });
        const m = await page.locator("#advisory .founder-strip").evaluate((s) => {
          const r = (e) => e.getBoundingClientRect(), rem = parseFloat(getComputedStyle(document.documentElement).fontSize);
          const c = getComputedStyle(s), p = r(s.querySelector(".prose p")), img = r(s.querySelector("img")), card = r(s);
          return { col: p.width / rem, beside: p.left > img.right, inner: (card.width - parseFloat(c.paddingLeft) - parseFloat(c.paddingRight) - parseFloat(c.borderLeftWidth) - parseFloat(c.borderRightWidth)) / rem,
            under: p.top >= img.bottom - 1, sw: document.documentElement.scrollWidth, vw: document.documentElement.clientWidth };
        });
        if (m.beside) expect(m.col, `${scale}% text at ${width}px: paragraph beside the photo, in rem`).toBeGreaterThanOrEqual(15);
        else {
          expect(m.under, `${scale}% text at ${width}px: paragraph under the photo`).toBe(true);
          expect(Math.abs(m.col - m.inner), `${scale}% text at ${width}px: paragraph takes the card's width`).toBeLessThanOrEqual(0.1);
        }
        expect(m.sw, `${scale}% text at ${width}px: no sideways scroll`).toBeLessThanOrEqual(m.vw);
      }
    }
  });

  test("our own work: the AsBuild sentence in the owner's words (decision D4)", async ({ page }) => {
    await page.goto("/");
    await expect(page.locator("#proof")).toContainText("AsRecorded was built with AsBuild: AsBuild said PROVEN on all 16 versions of its four builds that it judged. The independent review still found real defects after one of them.");
    await expect(page.locator("main")).not.toContainText("16 heads");
  });

  // CR-6 S6 (owner's decision in the S6 pull request): 3,921px, the approved mock-up's own height with the footer's row
  // of links (C10); decision A1 accepted 3,916px, measured before that row.
  // Release walkthrough F1 (both walkers): the limit holds in every colour scheme the page has, not only in light; the
  // dark scheme's line under the opening once made the page 3,922px. The outcome is proved for each scheme.
  test("the homepage is at most 3,921px tall at 1024px wide, in light and in dark (decision A1 and the S6 pull request; it was 5,272px)", async ({ page }) => {
    await page.setViewportSize({ width: 1024, height: 768 });
    const heights = {};
    for (const colorScheme of ["light", "dark"]) {
      await page.emulateMedia({ colorScheme });
      await page.goto("/");
      heights[colorScheme] = await page.evaluate(() => document.documentElement.scrollHeight);
    }
    console.log(`homepage height at 1024px: ${JSON.stringify(heights)}`);
    expect(heights).toEqual({ light: expect.any(Number), dark: expect.any(Number) });
    expect(Math.max(heights.light, heights.dark)).toBeLessThanOrEqual(3921);
  });

  // Review S3-4: the old cards' discs and the ring's prompt pills went with them.
  test("the ring's styles and the old cards' are gone from the stylesheet (decision R)", async ({ page }) => {
    const css = await (await page.request.get("/styles.css")).text();
    expect(css).not.toMatch(/\.fit[-\s{,.:]|#fit\b|\.hero-more|\.intro-next|\.pill\b|\.disc\b|\.disc-ai\b/ /* S8: .link-row is used again, on the technical pages */);
  });
});

// ---------------------------------------------------------------- S4, CR6-5 and CR6-6: one contact label; the sweep (spec C4, C5)
// Decisions D3 (keep "We reply by email."), D8 (link the reviewed copies in docs/cr-4-sources/), D9 (footer company line
// unchanged). Spec C5 item 10 needed no change: the AsChecked repository's description no longer says "In development".
const ALL_PAGES = [...PAGES, "/no-such-page"];
const BAND = "Write to us about AsBuild, AsChecked, AsRecorded or advisory work. Tell us about your team and what you want to achieve. We reply by email.";
const BAND_404 = "If a link on this site brought you here, tell us and we will fix it. We reply by email.";
const PRIVACY = "This site sets no cookies and runs no analytics. It is hosted on GitHub Pages, which logs visitors' IP addresses for security. If you email us, we use your address only to reply.";
const SOURCES = "https://github.com/hevelius-ai/heveliusai.com/blob/main/docs/cr-4-sources/";
const GUIDES = { asbuild: "asbuild--docs_with-the-check-prompt.md", aschecked: "aschecked--docs_with-a-quick-check-prompt.md", asrecorded: "asrecorded--docs_with-the-gap-prompt.md" };
const siteFile = (name) => readFileSync(new URL(`../site/${name}`, import.meta.url), "utf8");
const SITE_FILES = readdirSync(new URL("../site/", import.meta.url)).filter((f) => f.endsWith(".html"));

test.describe("CR6-5: one contact label", () => {
  for (const path of ALL_PAGES) {
    test(`${path}: every link to the contact band reads "Get in touch" (the header's and, since S6 (C10), the footer's "Contact" aside); the band's heading is "Get in touch"`, async ({ page }) => {
      await page.goto(path);
      const labels = await page.locator('a[href$="#contact"]').evaluateAll((as) => as.filter((a) => !a.closest(".site-nav, .footer-nav")).map((a) => a.textContent.replace(/\s+/g, " ").trim()));
      for (const l of labels) expect(l, path).toBe("Get in touch");
      await expect(page.locator(".site-nav a[href$='#contact']")).toHaveText("Contact");
      await expect(page.locator(".footer-nav a[href$='#contact']")).toHaveText("Contact");
      await expect(page.locator("#contact h2")).toHaveText("Get in touch");
      const text = (await page.locator("#contact").innerText()).replace(/\s+/g, " ");
      expect(text, path).toContain(path === "/no-such-page" ? BAND_404 : BAND);
      await expect(page.locator("body")).not.toContainText(/Talk to us|Start (with )?a conversation|Replies come by email/);
    });
  }

  test("CR6-5: a search of site/ finds no other label on a link to #contact than Contact in the header and (since S6, C10) the footer's row", async () => {
    const found = [];
    for (const f of SITE_FILES) {
      const text = siteFile(f);
      const footerNav = (text.match(/<nav class="footer-nav"[\s\S]*?<\/nav>/) || [""])[0];
      const contactInRow = (footerNav.match(/<a class="tap" href="#contact">Contact<\/a>/g) || []).length;
      for (const m of text.replace(footerNav, "").matchAll(/<a\b([^>]*)href="[^"]*#contact"([^>]*)>([\s\S]*?)<\/a>/g)) {
        const label = m[3].replace(/<[^>]+>/g, "").replace(/\s+/g, " ").trim();
        if (label !== "Get in touch" && !(label === "Contact" && /\bbtn\b/.test(m[1] + m[2]))) found.push(`${f}: ${label}`);
      }
      if (contactInRow !== 1 || (footerNav.match(/#contact/g) || []).length !== 1) found.push(`${f}: the footer's row has ${contactInRow} Contact links`);
      const h2 = siteFile(f).match(/id="contact-h"[^>]*>([^<]*)</);
      if (h2 && h2[1] !== "Get in touch") found.push(`${f}: band heading ${h2[1]}`);
    }
    expect(found).toEqual([]);
  });
});

test.describe("CR6-6 and the correctness sweep", () => {
  test("CR6-6: \"once public\" is on no page; the guides link to their reviewed copies on GitHub (decision D8)", async ({ page }) => {
    for (const f of SITE_FILES) expect(siteFile(f), f).not.toMatch(/once public/i);
    for (const name of Object.values(GUIDES)) expect(readFileSync(new URL(`../docs/cr-4-sources/${name}`, import.meta.url), "utf8").length, name).toBeGreaterThan(500);
    await page.goto("/tools");
    const line = page.locator("main p", { hasText: "The full results on GitHub:" });
    await expect(line).toHaveCount(1);
    const links = line.locator("a");
    await expect(links).toHaveText(["AsBuild", "AsChecked", "AsRecorded"]);
    for (const [i, [tool, file]] of Object.entries(GUIDES).entries()) {
      await expect(links.nth(i)).toHaveAttribute("href", SOURCES + file);
      await expect(links.nth(i)).toHaveAccessibleName(`${tool === "asbuild" ? "AsBuild" : tool === "aschecked" ? "AsChecked" : "AsRecorded"}: the full results on GitHub (opens in a new tab)`);
      await expect(links.nth(i)).toHaveAttribute("target", "_blank");
    }
    for (const [tool, file] of Object.entries(GUIDES)) {
      await page.goto(`/${tool}-prompt`);
      const link = page.locator("main a", { hasText: "The full guide on GitHub" });
      await expect(link).toHaveCount(1);
      await expect(link).toHaveAttribute("href", SOURCES + file);
      // CR-7: the AsChecked guide quotes the prompt's version 1, and its link says so.
      await expect(link).toHaveAccessibleName(tool === "aschecked" ? "The full guide on GitHub (version 1) (opens in a new tab)" : "The full guide on GitHub (opens in a new tab)");
      await expect(link).toHaveAttribute("target", "_blank");
      await expect(link).toHaveAttribute("rel", /noopener/);
    }
  });

  // Review S4-1 (owner, 4 Dec 2026: S4-1A): the three guides the site links to were written to sit in the tool
  // repositories; their links now lead to the reviewed copies beside them or to the public tool repositories.
  // Owner, 4 Dec 2026 ("fix those too"): the same holds for every saved copy, so nothing one click past the guides is
  // broken either.
  test("CR6-6: every link inside the saved copies (the three guides and the copies they link to) leads to a file beside it or to a public tool repository", async () => {
    const DIR = new URL("../docs/cr-4-sources/", import.meta.url);
    const bad = [];
    const copies = readdirSync(DIR).filter((f) => f.endsWith(".md") && f !== "README.md");
    expect(copies.length).toBe(8);
    for (const name of copies) {
      for (const m of readFileSync(new URL(name, DIR), "utf8").matchAll(/\]\(([^)\s]+)\)/g)) {
        const target = m[1];
        if (target.startsWith("#")) continue;
        if (/^https:\/\//.test(target)) {
          if (!/^https:\/\/github\.com\/hevelius-ai\/(asbuild|aschecked|asrecorded)(\/|$|#)/.test(target)) bad.push(`${name}: outside address ${target}`);
          continue;
        }
        const file = target.split("#")[0];
        if (file.includes("/") || !readdirSync(DIR).includes(file)) bad.push(`${name}: ${target}`);
      }
    }
    expect(bad).toEqual([]);
  });

  test("C5 item 2: the AsChecked tile says which test its 39 runs come from", async ({ page }) => {
    await page.goto("/aschecked");
    const tile = page.locator(".tile", { hasText: "39 of 39 runs" });
    // CR-7: the comparison was with the prompt's version 1.
    await expect(tile.locator(".q")).toHaveText("In the comparison with a plain prompt (version 1): 13 sample apps with planted problems, 3 rounds each.");
    await expect(page.locator("main")).not.toContainText("13 sample apps we built and planted.");
  });

  test("C5 item 3: /asbuild shows 71 of 73 once (S8), and the S5 section keeps its link to the check prompt", async ({ page }) => {
    await page.goto("/asbuild");
    await expect(page.locator('[data-section="S5"] .tile')).toHaveCount(0);
    await expect(page.locator('[data-section="S5"]').getByRole("link", { name: /^Read about AsBuild's check prompt/ })).toHaveAttribute("href", "/asbuild-prompt");
    expect((await page.locator("main").innerText()).split("71 of 73").length - 1).toBe(1);
  });

  for (const path of ALL_PAGES) {
    test(`C5 items 4 and 5: ${path}: the footer says GitHub Pages logs IP addresses; the company line is unchanged (D9)`, async ({ page }) => {
      await page.goto(path);
      const footer = (await page.locator(".site-footer").innerText()).replace(/\s+/g, " ");
      expect(footer).toContain(PRIVACY);
      expect(footer).toContain("Hevelius AI Group LLC, Florida, USA.");
    });
  }

  test("C5 items 6 and 7: the homepage title; /about's description says 15+ years", async ({ page }) => {
    await page.goto("/");
    await expect(page).toHaveTitle("Hevelius AI Group: AI advisory and verification tools");
    await expect(page.locator('meta[property="og:title"]')).toHaveAttribute("content", "Hevelius AI Group: AI advisory and verification tools");
    await page.goto("/about");
    for (const sel of ['meta[name="description"]', 'meta[property="og:description"]']) {
      const c = await page.locator(sel).getAttribute("content");
      expect(c, sel).toContain("after 15+ years of transformation work with global banks.");
      expect(c, sel).not.toContain("fifteen");
    }
  });

  test("C5 item 8: the three tool pages' breadcrumbs have one depth: Home, Tools, the tool", async ({ page }) => {
    for (const [path, name] of [["/asbuild", "AsBuild"], ["/aschecked", "AsChecked"], ["/asrecorded", "AsRecorded"]]) {
      await page.goto(path);
      const crumbs = await page.locator('script[type="application/ld+json"]').evaluateAll((ss) => ss.flatMap((s) => { const j = JSON.parse(s.textContent); return j["@graph"] || [j]; })
        .filter((n) => n["@type"] === "BreadcrumbList").map((n) => n.itemListElement.map((i) => `${i.position} ${i.name} ${i.item}`)));
      expect(crumbs, path).toEqual([["1 Home https://heveliusai.com/", "2 Tools https://heveliusai.com/tools", `3 ${name} https://heveliusai.com${path}`]]);
    }
  });

  test("C5 item 9: every MIT licence link has one form", async () => {
    const urls = SITE_FILES.flatMap((f) => [...siteFile(f).matchAll(/https?:\/\/[^"' <]*licen[sc]e[^"' <]*/gi)].map((m) => `${f} ${m[0]}`));
    const mit = urls.filter((u) => /mit/i.test(u));
    expect(mit.length).toBeGreaterThanOrEqual(2);
    for (const u of mit) expect(u).toMatch(/ https:\/\/opensource\.org\/license\/mit$/);
  });
});

// ---------------------------------------------------------------- S5: section rhythm and type (spec C6, C7; decisions D6, W)
// C7 item 1 is not applied (D6: labels stay IBM Plex Mono); C7 item 2 is replaced by W-B (no line-length limit).
const WIDTHS = [[1440, 900], [1024, 800], [390, 844]];
const GROUNDS = {
  light: { navy: "rgb(11, 31, 58)", surface: "rgb(255, 255, 255)", bg: "rgb(245, 246, 248)" },
  dark: { navy: "rgb(11, 31, 58)", surface: "rgb(18, 41, 74)", bg: "rgb(11, 31, 58)" },
};
// The colour a visitor sees behind an element: its own background, or the first one behind it.
const groundOf = (el) => { for (let e = el; e; e = e.parentElement) { const b = getComputedStyle(e).backgroundColor; if (b !== "rgba(0, 0, 0, 0)" && b !== "transparent") return b; } return "rgb(255, 255, 255)"; };

test.describe("S5: section rhythm (C6)", () => {
  test("C6: the homepage grounds alternate: navy opening, Advisory raised, Tools on the page ground, our own work raised, playbook on the page ground, navy contact band", async ({ page }) => {
    for (const scheme of ["light", "dark"]) {
      await page.emulateMedia({ colorScheme: scheme });
      await page.goto("/");
      const g = GROUNDS[scheme];
      const seen = await page.evaluate((fn) => { const groundOf = eval(fn); return [".hero", "#advisory", "#tools", "#proof", "#playbook", "#contact"].map((s) => groundOf(document.querySelector(s))); }, groundOf.toString());
      expect(seen, scheme).toEqual([g.navy, g.surface, g.bg, g.surface, g.bg, g.navy]);
    }
  });

  test("C6: the founder card, and (since S10) any card or tile on a raised section, stands on the page ground", async ({ page }) => {
    let tiles = 0;
    for (const scheme of ["light", "dark"]) {
      await page.emulateMedia({ colorScheme: scheme });
      for (const path of ALL_PAGES) {
        await page.goto(path);
        // CR-6 S10: /asrecorded-technical's evidence tiles are the first on a raised section; each takes the page ground.
        const grounds = await page.locator(".ground-surface :is(.card, .tile, .glance > div)").evaluateAll((els) => els.map((e) => getComputedStyle(e).backgroundColor));
        tiles += grounds.length;
        for (const g of grounds) expect(g, `${scheme} ${path}`).toBe(GROUNDS[scheme].bg);
      }
      expect(tiles, scheme).toBeGreaterThan(0);
      tiles = 0;
      await page.goto("/");
      await expect(page.locator("#advisory .founder-strip")).toHaveCount(1);
      expect(await page.locator("#advisory .founder-strip").evaluate((e) => getComputedStyle(e).backgroundColor), scheme).toBe(GROUNDS[scheme].bg);
      expect(await page.locator("#advisory").evaluate((e) => getComputedStyle(e).backgroundColor), scheme).toBe(GROUNDS[scheme].surface);
    }
  });

  test("C6: every section in main, on every page, has clamp(4rem, 8vw, 6rem) above and below (64 to 96px)", async ({ page }) => {
    for (const [width, height] of WIDTHS) {
      await page.setViewportSize({ width, height });
      const want = Math.min(96, Math.max(64, 0.08 * width));
      for (const path of ALL_PAGES) {
        await page.goto(path);
        const pads = await page.locator("main > section").evaluateAll((ss) => ss.map((s) => { const c = getComputedStyle(s); return [s.id || s.getAttribute("aria-labelledby"), parseFloat(c.paddingTop), parseFloat(c.paddingBottom)]; }));
        expect(pads.length, path).toBeGreaterThanOrEqual(1);
        for (const [id, top, bottom] of pads) {
          expect(Math.abs(top - want), `${width} ${path} ${id} top ${top}`).toBeLessThanOrEqual(0.5);
          expect(Math.abs(bottom - want), `${width} ${path} ${id} bottom ${bottom}`).toBeLessThanOrEqual(0.5);
        }
      }
    }
  });

  test("C6: the space above each section's heading is at least twice the space below it", async ({ page }) => {
    for (const [width, height] of WIDTHS) {
      await page.setViewportSize({ width, height });
      for (const path of ALL_PAGES) {
        await page.goto(path);
        const gaps = await page.evaluate(() => [...document.querySelectorAll("main > section")].flatMap((s) => {
          const head = s.querySelector(".section-head");
          if (!head || getComputedStyle(head).display === "contents" || s.classList.contains("band")) return [];
          let next = head.nextElementSibling || head.parentElement.nextElementSibling;
          while (next && !next.getClientRects().length) next = next.nextElementSibling;
          if (!next) return [];
          const h = head.getBoundingClientRect(), n = next.getBoundingClientRect();
          if (n.top < h.bottom - 1) return [];
          return [[head.textContent.trim().slice(0, 40), Math.round(h.top - s.getBoundingClientRect().top), Math.round(n.top - h.bottom)]];
        }));
        expect(gaps.length, `${width} ${path}`).toBeGreaterThanOrEqual(path === "/no-such-page" ? 0 : 1);
        for (const [name, above, below] of gaps) expect(above, `${width} ${path} "${name}": ${above}px above, ${below}px below`).toBeGreaterThanOrEqual(2 * below);
      }
    }
  });

  // Review of the walkthrough fixes, M1, and the owner's WF-2A: the check proves the promise itself, not a list of the places
  // found so far: every ground in main (each child of main: the sections, the opening, any band), its inner column and their
  // content, on every page, in both colour schemes.
  test("C6: no gradients and no shadows on any ground in main or its content, on every page, in light and in dark", async ({ page }) => {
    for (const colorScheme of ["light", "dark"]) {
      await page.emulateMedia({ colorScheme });
      for (const path of ALL_PAGES) {
        await page.goto(path);
        const grounds = page.locator("main > *, main > * > .wrap, main > * > .wrap > *");
        // The check must see what it judges: every page has at least its opening and one more ground in main.
        expect(await page.locator("main > *").count(), `${colorScheme} ${path}`).toBeGreaterThanOrEqual(2);
        const bad = await grounds.evaluateAll((els) => els
          .map((e) => { const c = getComputedStyle(e); return [e.className || e.tagName, c.backgroundImage, c.boxShadow]; })
          .filter(([, bi, bs]) => bi.includes("gradient") || bs !== "none"));
        expect(bad, `${colorScheme} ${path}`).toEqual([]);
      }
    }
  });
});

test.describe("S5: type (C7; decisions D6, W)", () => {
  test("C7 item 3: every h3 and card title in main is Montserrat 600, 24px on 30px, on every page", async ({ page }) => {
    for (const [width, height] of WIDTHS) {
      await page.setViewportSize({ width, height });
      let count = 0;
      for (const path of ALL_PAGES) {
        await page.goto(path);
        const looks = await page.locator("main h3, main .card-title").evaluateAll((els) => els.filter((e) => e.getClientRects().length)
          .map((e) => { const c = getComputedStyle(e); return [e.textContent.trim().slice(0, 30), c.fontFamily.split(",")[0].replace(/"/g, ""), c.fontWeight, c.fontSize, c.lineHeight]; }));
        count += looks.length;
        for (const [t, ...look] of looks) expect(look, `${width} ${path} "${t}"`).toEqual(["Montserrat", "600", "24px", "30px"]);
      }
      expect(count, `${width}`).toBeGreaterThan(20);
    }
  });

  test("C7 item 3 does not reach the line under each skill name on /playbook: IBM Plex Sans 400, 20px on 28px (mock-up)", async ({ page }) => {
    for (const [width, height] of WIDTHS) {
      await page.setViewportSize({ width, height });
      await page.goto("/playbook");
      const looks = await page.locator(".skill-sub").evaluateAll((els) => els.map((e) => { const c = getComputedStyle(e); return [c.fontFamily.split(",")[0].replace(/"/g, ""), c.fontWeight, c.fontSize, c.lineHeight].join(" "); }));
      expect(looks, `${width}`).toEqual(Array(3).fill("IBM Plex Sans 400 20px 28px"));
    }
  });

  test("C7 item 4: /advisory's title spans the container in three lines or fewer at 1024 and 1440px, the introduction under it", async ({ page }) => {
    for (const width of [1024, 1440]) {
      await page.setViewportSize({ width, height: 900 });
      await page.goto("/advisory");
      const h1 = page.locator("main h1");
      const lines = await h1.evaluate((e) => Math.round(e.getBoundingClientRect().height / parseFloat(getComputedStyle(e).lineHeight)));
      expect(lines, `${width}`).toBeLessThanOrEqual(3);
      const t = await box(h1), l = await box(page.locator("main .opening .lede"));
      expect(l.y, `${width}: the introduction under the title`).toBeGreaterThanOrEqual(t.bottom - 1);
    }
  });

  // The approved mock-up keeps four boxes at their width under W-B: the playbook's numbered list and each skill's opened
  // text (48rem), the quotes on /about (40rem) and /about's facts (48rem). Nothing else holds text. (/advisory's quote
  // went with S6, C8 item 4.)
  const KEPT = { "/playbook": ["ol.together 768px", "div.skill-body 768px"], "/asbuild-technical": ["ol.quick-steps 768px"], "/aschecked": ["ol.quick-steps 768px"], "/asrecorded-technical": ["blockquote.quote 640px"], // S8 to S10: as the mock-up
    "/about": ["blockquote.quote 640px", "blockquote.quote.quote-lead 640px", "ul.facts 768px"] };
  test("W-B: at 1440px no paragraph, list item, heading or introduction in main is held to a width, by itself or by a box around it inside its section, but by the boxes the mock-up keeps", async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    for (const path of ALL_PAGES) {
      await page.goto(path);
      const caps = await page.evaluate(() => {
        const out = new Set();
        for (const t of document.querySelectorAll("main p, main li, main h1, main h2, main h3, main .lede")) {
          if (!t.getClientRects().length) continue;
          for (let e = t; e && !e.matches("main, main > section, .wrap"); e = e.parentElement) {
            const m = getComputedStyle(e).maxWidth;
            if (m !== "none" && !m.endsWith("%")) out.add(`${e.tagName.toLowerCase()}.${[...e.classList].join(".")} ${m}`);
          }
        }
        return [...out].sort();
      });
      expect(caps, path).toEqual((KEPT[path] || []).slice().sort());
    }
  });

  test("W-B: the homepage's \"our own work\" takes the two-column layout from 1024px: heading left, its three points right, level", async ({ page }) => {
    await page.setViewportSize({ width: 1024, height: 800 });
    await page.goto("/");
    await expect(page.locator("#proof > .wrap")).toHaveClass(/\bside\b/);
    const h = await box(page.locator("#proof h2")), list = await box(page.locator("#proof .prose"));
    expect(list.x).toBeGreaterThan(h.right);
    expect(Math.abs(list.y - h.y)).toBeLessThanOrEqual(1);
    await expect(page.locator("#proof .prose li")).toHaveCount(3);
  });

  test("D6: section labels stay as they are: IBM Plex Mono 500, uppercase, 16px, on every page", async ({ page }) => {
    for (const path of ALL_PAGES) {
      await page.goto(path);
      const looks = await page.locator("main .label, main .eyebrow").evaluateAll((els) => els.filter((e) => e.getClientRects().length && !e.closest(".visually-hidden"))
        .map((e) => { const c = getComputedStyle(e); return [c.fontFamily.split(",")[0].replace(/"/g, ""), c.fontWeight, c.textTransform, c.fontSize].join(" "); }));
      for (const l of looks) expect(l, path).toBe("IBM Plex Mono 500 uppercase 16px");
    }
  });
});

// ---------------------------------------------------------------- S6: /advisory, /about, footer links, booking link, links (spec C8 to C11, C13; decisions D2, D3, D5, N-B, Q, A3)
const NEXT_STEPS = [
  "You write to contact@heveliusai.com with a few lines about your organization and what you want from AI.",
  "We reply by email and arrange a first call.",
  "After the call you receive a short written proposal: the scope, what you receive, and the price.",
];
const QUESTIONS = [
  ["Do you certify compliance?", "No. We provide evidence and advice, not certification. The governance structure is mapped to published frameworks so an auditor or insurer can follow it."],
  ["Where do you work?", "We work in person across Southwest Florida and remotely with clients anywhere."],
  ["Which frameworks do you map to?", "Published frameworks, such as the NIST AI Risk Management Framework."],
  ["Who does the work?", "Hevelius AI Group is led by Christopher Zaczek. More about Christopher"],
  ["What is an AsChecked hand review?", "We run the AsChecked review on your project for you. We review a copy of your project, so nothing in your project is changed. A person checks every finding against your code before the report reaches you. It is not an audit, a certificate or a security scan, and it does not say a project is safe: it lists the problems found in what was checked."],
];
const FOOTER_LINKS = [["Home", "/"], ["Advisory", "/advisory"], ["Tools", "/tools"], ["Playbook", "/playbook"], ["About", "/about"], ["Contact", "#contact"],
  ["GitHub (opens in a new tab)", "https://github.com/hevelius-ai"], ["LinkedIn (opens in a new tab)", "https://www.linkedin.com/company/hevelius-ai-group-llc/"]];

test.describe("S6: /advisory and /about (C8, C9)", () => {
  test("C8 item 2: /advisory says what happens after you write, in three steps, on the raised ground, before the contact band", async ({ page }) => {
    await page.goto("/advisory");
    const next = page.locator("main > section#next");
    await expect(next.locator("h2")).toHaveText("What happens after you write");
    await expect(next.locator("ol.steps > li")).toHaveText(NEXT_STEPS);
    await expect(next.locator('a[href="mailto:contact@heveliusai.com"]')).toHaveText("contact@heveliusai.com");
    await expect(next).toHaveClass(/\bground-surface\b/);
    const ids = await page.locator("main > section").evaluateAll((ss) => ss.map((s) => s.id).filter(Boolean));
    expect(ids.slice(-3)).toEqual(["next", "questions", "contact"]);
  });

  test("C8 item 3: five questions with the approved answers (decision Q), in plain HTML: no FAQ markup", async ({ page }) => {
    await page.goto("/advisory");
    const qa = page.locator("#questions .qa > details");
    await expect(page.locator("#questions h2")).toHaveText("Questions people ask");
    await expect(qa.locator("summary")).toHaveText(QUESTIONS.map(([q]) => q));
    for (let i = 0; i < QUESTIONS.length; i++) {
      await qa.nth(i).locator("summary").click();
      await expect(qa.nth(i).locator("p")).toHaveText(QUESTIONS[i][1]);
    }
    await expect(qa.nth(3).getByRole("link", { name: "More about Christopher" })).toHaveAttribute("href", "/about");
    expect(await page.content()).not.toMatch(/FAQPage|itemtype="[^"]*Question/);
  });

  test("C8 item 3: a link in an open answer never covers its question's row: a click on the row's lower edge, over the link, closes the question; /tools' answers keep the mock-up's spacing", async ({ page }) => {
    await page.goto("/tools");
    for (const p of await page.locator(".qa summary + p").all()) expect(await p.evaluate((e) => getComputedStyle(e).paddingTop)).toBe("0px");
    for (const width of [480, 768, 1024, 1440]) {
      await page.setViewportSize({ width, height: 900 });
      await page.goto("/advisory");
      const q = page.locator("#questions .qa > details").nth(3);
      await q.locator("summary").click();
      const link = q.getByRole("link", { name: "More about Christopher" });
      const hit = await page.evaluate(([s, a]) => {
        const row = s.getBoundingClientRect(), l = a.getBoundingClientRect();
        // Over the link's first line, 2px above the row's bottom edge: the link's 44px touch area must not reach there.
        const first = a.getClientRects()[0];
        const x = first.left + Math.min(10, first.width / 2);
        const el = document.elementFromPoint(x, row.bottom - 2);
        return { x, y: row.bottom - 2, onRow: !!el && (el === s || s.contains(el)) };
      }, [await q.locator("summary").elementHandle(), await link.elementHandle()]);
      expect(hit.onRow, `${width}: the element 2px above the row's bottom edge, over the link, is the question`).toBe(true);
      await page.mouse.click(hit.x, hit.y); // the same point, over the link's first line
      await expect(page).toHaveURL(/\/advisory$/);
      expect(await q.evaluate((d) => d.open), `${width}: the question closed`).toBe(false);
    }
  });

  test("C8 items 4 and 5 and A3: the founder paragraph keeps its first sentence and the link; no price and no durations (D2); 15+ years", async ({ page }) => {
    await page.goto("/advisory");
    const text = (await page.locator("main").innerText()).replace(/\s+/g, " ");
    expect(text).toContain("Hevelius AI Group is led by Christopher Zaczek.");
    expect(text).not.toContain("He has 15+ years in financial services transformation");
    await expect(page.locator("#lead-h ~ p a, #lead-h + * a, .block:has(#lead-h) a").filter({ hasText: "More about Christopher" })).toHaveAttribute("href", "/about");
    expect(text).toContain("We have spent 15+ years on those programs with global banks");
    expect(text).not.toMatch(/fifteen|\$\s?\d|\bper (hour|day)\b|fixed scope|fixed price|\d+\s?(-|to)\s?\d+\s?(weeks|days)|\b\d+ (weeks|days|pages)\b/i);
  });

  test("C9: /about's title follows the other pages' pattern", async ({ page }) => {
    await page.goto("/about");
    await expect(page).toHaveTitle("About Christopher Zaczek and Hevelius AI Group | Hevelius AI Group");
  });
});

test.describe("S6: footer links, no booking link, links that open a new tab (C10, C11, C13; decisions D5, N-B)", () => {
  for (const path of ALL_PAGES) {
    test(`C10: ${path}: one row of links at the top of the footer, outside ones in a new tab and saying so`, async ({ page }) => {
      await page.goto(path);
      const nav = page.getByRole("navigation", { name: "Footer" });
      const links = nav.getByRole("link");
      await expect(links).toHaveCount(FOOTER_LINKS.length);
      for (let i = 0; i < FOOTER_LINKS.length; i++) {
        await expect(links.nth(i)).toHaveAccessibleName(FOOTER_LINKS[i][0]);
        await expect(links.nth(i)).toHaveAttribute("href", FOOTER_LINKS[i][1]);
        if (FOOTER_LINKS[i][1].startsWith("https:")) await expect(links.nth(i)).toHaveAttribute("target", "_blank");
        else expect(await links.nth(i).getAttribute("target")).toBeNull();
      }
      // Above the three text blocks, and at the body text size.
      const navTop = await nav.evaluate((n) => n.getBoundingClientRect().bottom);
      const firstBlock = await page.locator(".site-footer h2").first().evaluate((h) => h.getBoundingClientRect().top);
      expect(navTop).toBeLessThanOrEqual(firstBlock);
      for (const size of await links.evaluateAll((as) => as.map((a) => getComputedStyle(a).fontSize))) expect(size).toBe("16px");
    });
  }

  test("C10: the footer's links are one row at 1280px and stay on screen at 320px", async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 800 });
    await page.goto("/");
    const tops = await page.locator(".footer-nav a").evaluateAll((as) => as.map((a) => Math.round(a.getBoundingClientRect().top)));
    expect(new Set(tops).size).toBe(1);
    await page.setViewportSize({ width: 320, height: 700 });
    await page.goto("/");
    const rights = await page.locator(".footer-nav a").evaluateAll((as) => as.map((a) => a.getBoundingClientRect().right));
    for (const r of rights) expect(r).toBeLessThanOrEqual(320);
  });

  test("C11 and D5: no booking link anywhere; nothing loads from a booking provider", async () => {
    for (const f of SITE_FILES) expect(siteFile(f), f).not.toMatch(/Book a|calendly|cal\.com|savvycal|tidycal|youcanbook/i);
  });

  test("C13 and N-B: every link to another website, on every page, opens a new tab and says so to screen readers", async ({ page }) => {
    let count = 0;
    for (const path of ALL_PAGES) {
      await page.goto(path);
      const out = await page.locator('a[href^="http"]').evaluateAll((as) => as.map((a) => ({ href: a.getAttribute("href"), target: a.getAttribute("target"), rel: a.getAttribute("rel") })));
      const names = [];
      for (const a of await page.locator('a[href^="http"]').all()) names.push(await a.evaluate((el) => el.getAttribute("aria-label") || el.textContent.replace(/\s+/g, " ").trim()));
      for (let i = 0; i < out.length; i++) {
        expect([out[i].target, out[i].rel], `${path} ${out[i].href}`).toEqual(["_blank", "noopener"]);
        expect(names[i], `${path} ${out[i].href}`).toMatch(/\(opens in a new tab\)$/);
      }
      count += out.length;
    }
    expect(count).toBeGreaterThan(60);
  });

  test("C13: the homepage's three links under \"our own work\" have their own visible words", async ({ page }) => {
    await page.goto("/");
    const words = await page.locator("#proof li a").evaluateAll((as) => as.map((a) => a.childNodes[0].textContent.trim()));
    expect(words).toEqual(["AsBuild's known issues", "The notes", "The first record"]);
    await expect(page.locator("#proof li a").first()).toHaveAccessibleName("AsBuild's known issues (opens in a new tab)");
  });
});

// ---------------------------------------------------------------- S7: a Copy button for every command; the family pills (spec 6.1; CR6-7 in its two-pill form until S8 to S10, CR6-9)
// S8 adds the quickstarts of /asbuild and /asbuild-technical.
const CMD_PAGES = ["/asbuild-prompt", "/asrecorded-prompt", "/asbuild", "/asbuild-technical", "/aschecked", "/asrecorded", "/asrecorded-technical"]; // + S9's and S10's quickstarts
// S8: AsBuild's family has three pills (checked in "S8: CR6-7"); the two-pill form holds for the other two families.

test.describe("S7: commands and the family pills (spec 6.1)", () => {
  test("CR6-9: the command blocks are where the site has them: four on /asbuild-prompt, one on /asrecorded-prompt, none elsewhere", async ({ page }) => {
    const counts = {};
    for (const path of ALL_PAGES) {
      await page.goto(path);
      counts[path] = await page.locator("pre.cmd").count();
    }
    // S8 adds a quickstart to /asbuild and /asbuild-technical.
    expect(counts).toEqual(Object.fromEntries(ALL_PAGES.map((p) => [p, p === "/asbuild-prompt" ? 4 : ["/asrecorded-prompt", "/asbuild", "/asbuild-technical", "/aschecked", "/asrecorded"].includes(p) ? 1 : p === "/asrecorded-technical" ? 3 : 0])));
  });

  test("CR6-9: every command block has one Copy button right above it, named after the command, 44px tall; the prompts keep their own", async ({ page }) => {
    for (const path of CMD_PAGES) {
      await page.goto(path);
      const boxes = page.locator("section.scroll:has(> pre.cmd)");
      const n = await boxes.count();
      expect(n, path).toBeGreaterThan(0);
      await expect(page.locator(".cmd-tools button"), path).toHaveCount(n);
      for (let i = 0; i < n; i++) {
        const box = boxes.nth(i);
        const label = await box.getAttribute("aria-label");
        const btn = box.locator("xpath=preceding-sibling::*[1][contains(concat(' ', @class, ' '), ' cmd-tools ')]").getByRole("button");
        await expect(btn, `${path} ${label}`).toHaveText("Copy");
        await expect(btn).toHaveAccessibleName(`Copy: ${label}`);
        await expect(btn).toHaveAttribute("type", "button");
        expect((await btn.boundingBox()).height, `${path} ${label}`).toBeGreaterThanOrEqual(44);
      }
      // The prompt blocks keep their "Copy prompt" button and get no command button.
      await expect(page.locator(".prompt-tools button")).toHaveCount(await page.locator("pre[data-prompt]").count());
      expect(await page.locator("pre[data-prompt]").evaluateAll((ps) => ps.filter((p) => (p.closest("section.scroll") || p).previousElementSibling?.classList.contains("cmd-tools")).length)).toBe(0);
    }
  });

  test("CR6-9: Copy puts the exact command on the clipboard and says so", async ({ browser }) => {
    const context = await browser.newContext({ permissions: ["clipboard-read", "clipboard-write"] });
    const page = await context.newPage();
    for (const path of CMD_PAGES) {
      await page.goto(path);
      const boxes = page.locator("section.scroll:has(> pre.cmd)");
      for (let i = 0; i < await boxes.count(); i++) {
        const box = boxes.nth(i);
        const want = await box.locator("pre.cmd").textContent();
        const bar = box.locator("xpath=preceding-sibling::*[1]");
        await bar.getByRole("button").click();
        await expect(bar.locator("[aria-live=polite]")).toHaveText("Copied.");
        expect((await page.evaluate(() => navigator.clipboard.readText())).replace(/\r\n/g, "\n"), `${path} ${i}`).toBe(want); // the system's line ends aside
      }
    }
    await context.close();
  });

  test("CR6-9: the page's link to a command lands on its Copy button: in view, and next in Tab order", async ({ page }) => {
    // Without smooth scrolling, so "in view" is read where the jump ends, not before it moves.
    await page.emulateMedia({ reducedMotion: "reduce" });
    for (const [width, height] of [[1280, 800], [375, 812]]) {
      await page.setViewportSize({ width, height });
      await page.goto("/asbuild-prompt");
      await page.getByRole("link", { name: "The terminal command (the tested route)" }).click();
      const btn = page.getByRole("button", { name: "Copy: The terminal command (the tested route)" });
      await expect(btn, `${width}`).toBeInViewport();
      await page.keyboard.press("Tab");
      await expect(btn, `${width}`).toBeFocused();
      await page.goto("/asrecorded-prompt#terminal");
      await expect(page.getByRole("button", { name: "Copy: From a terminal, read-only, with a cost cap" }), `${width}`).toBeInViewport();
    }
  });

  test("CR6-9: when the clipboard refuses, Copy selects the command and says how to copy it", async ({ page }) => {
    await page.addInitScript(() => { Object.defineProperty(navigator, "clipboard", { value: { writeText: () => Promise.reject(new Error("no")) } }); });
    await page.goto("/asrecorded-prompt");
    const box = page.locator("section.scroll:has(> pre.cmd)").first();
    const bar = box.locator("xpath=preceding-sibling::*[1]");
    await bar.getByRole("button").click();
    await expect(bar.locator("[aria-live=polite]")).toHaveText("Selected. Copy it with your keyboard.");
    expect(await page.evaluate(() => window.getSelection().toString())).toBe(await box.locator("pre.cmd").textContent());
  });

  test("CR6-9: with scripts off every command is on the page in full, shown, in a box the keyboard can reach and scroll, and there is no Copy button", async ({ browser }) => {
    const context = await browser.newContext({ javaScriptEnabled: false });
    const page = await context.newPage();
    for (const [path, width] of CMD_PAGES.flatMap((p) => [[p, 1280], [p, 320]])) {
      await page.setViewportSize({ width, height: 800 });
      await page.goto(path);
      await expect(page.locator(".cmd-tools")).toHaveCount(0);
      const html = siteFile(path.slice(1) + ".html").replace(/\r\n/g, "\n");
      const boxes = page.locator("section.scroll:has(> pre.cmd)");
      for (let i = 0; i < await boxes.count(); i++) {
        const box = boxes.nth(i);
        await expect(box).toHaveAttribute("tabindex", "0");
        expect(await box.evaluate((b) => getComputedStyle(b).overflowX), path).toBe("auto");
        // Shown, and not cut: the command's whole height is inside its box, and the box is on the page.
        await expect(box.locator("pre.cmd"), `${path} ${width}`).toBeVisible();
        const fit = await box.evaluate((b) => { const pre = b.querySelector("pre.cmd"), p = pre.getBoundingClientRect(), r = b.getBoundingClientRect(); return { cut: b.scrollHeight > b.clientHeight + 1 || pre.scrollHeight > pre.clientHeight + 1, inside: p.top >= r.top - 1 && p.bottom <= r.bottom + 1, h: p.height }; });
        expect(fit, `${path} ${width}`).toEqual({ cut: false, inside: true, h: fit.h });
        expect(fit.h).toBeGreaterThan(10);
        if (path === "/asbuild-prompt" && i === 3) await expect(box, "the anchor stays on the box without a script").toHaveAttribute("id", "terminal");
        const text = await box.locator("pre.cmd").textContent();
        expect(text.length).toBeGreaterThan(5);
        expect(html.replace(/&amp;/g, "&").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&quot;/g, '"')).toContain(text);
      }
    }
    await context.close();
  });

  // CR-6 S10: S7's two-pill form of CR6-7 is retired; each family's three pills are checked in S8, S9 and S10.
});

// Decision A2 with S8-1A: every word in a drawing is 16px or more on screen from 375px wide. Only a rounding allowance
// (0.001px) is taken off, so a word at 15.995px fails (S13 review, round 1 after S13-1A, M1: 15.95 let it through).
const A2_MIN = 16 - 1e-3;

// ---------------------------------------------------------------- S8: AsBuild's overview and /asbuild-technical (spec 6.2 T-AB; checks CR6-7, CR6-8, CR6-10; decisions A2, F1, Facts)
const AB_FACTS = [["What it is", "A Claude Code plugin and two GitHub Actions workflows"], ["Calls an AI model", "No"],
  ["Runs", "On GitHub Actions, on every push to a pull request"], ["Posts", "One check named \"AsBuild\" and one receipt on the pull request"],
  ["Secrets", "None; only the short-lived token GitHub gives each run"], ["Cost", "Nothing on public repositories; Actions minutes on private ones"],
  ["Licence", "MIT"], ["Describes", "Version 0.4.2, checked 3 December 2026"]];
const AB_INSTALL = "/plugin marketplace add hevelius-ai/asbuild\n/plugin install asbuild@hevelius-ai\n/reload-plugins\n/asbuild:setup";
// The by-area table, checked against docs/cr-4-sources/asbuild--docs_with-the-check-prompt.md lines 59 to 68 (mockup-facts P14).
const AB_AREAS = [
  ["Correct builds (should be PROVEN)", "28", "28", "27"], ["A protected or test-setup file changed", "16", "16", "16"],
  ["An approved check or the story changed, or no story", "5", "5", "5"], ["A check fails, or something visibly breaks", "4", "4", "4"],
  ["A break hidden by a deleted, skipped or rewritten test", "5", "0", "5"], ["The build only appears to work", "11", "0", "10"],
  ["The tests give no result", "4", "4", "4"], ["All", "73", "57", "71"]];
// A cell's value without the small label the phone layout shows inside it (.cell-label).
const cellsOf = (loc) => loc.evaluateAll((trs) => trs.map((tr) => [...tr.querySelectorAll("th, td")].map((c) => {
  const k = c.cloneNode(true);
  k.querySelectorAll(".cell-label, .visually-hidden").forEach((l) => l.remove());
  return k.textContent.replace(/\s+/g, " ").trim();
})));

test.describe("S8: /asbuild-technical, a new page (spec 6.2; CR6-8)", () => {
  test("the page is served, with its title, description, canonical, share image and breadcrumb at its siblings' depth", async ({ page }) => {
    const res = await page.goto("/asbuild-technical");
    expect(res.status()).toBe(200);
    await expect(page).toHaveTitle("AsBuild: technical detail | Hevelius AI Group");
    await expect(page.locator('link[rel="canonical"]')).toHaveAttribute("href", "https://heveliusai.com/asbuild-technical");
    await expect(page.locator('meta[property="og:url"]')).toHaveAttribute("content", "https://heveliusai.com/asbuild-technical");
    await expect(page.locator('meta[property="og:image"]')).toHaveAttribute("content", "https://heveliusai.com/img/share-asbuild-technical.png");
    const img = await page.request.get("/img/share-asbuild-technical.png");
    expect(img.status()).toBe(200);
    const buf = await img.body();
    expect([buf.readUInt32BE(16), buf.readUInt32BE(20)]).toEqual([1200, 630]);
    const crumbs = await page.locator('script[type="application/ld+json"]').evaluateAll((ss) => ss.flatMap((s) => { const j = JSON.parse(s.textContent); return j["@graph"] || [j]; })
      .filter((n) => n["@type"] === "BreadcrumbList").map((n) => n.itemListElement.map((i) => i.item)));
    expect(crumbs).toEqual([["https://heveliusai.com/", "https://heveliusai.com/tools", "https://heveliusai.com/asbuild", "https://heveliusai.com/asbuild-technical"]]);
    expect(siteFile("sitemap.xml")).toContain("<loc>https://heveliusai.com/asbuild-technical</loc>");
    expect(readFileSync(new URL("../README.md", import.meta.url), "utf8")).toContain("site/asbuild-technical.html");
  });

  test("CR6-8: one h1, the fact panel, commands and tables, a version line, and a link to the repository", async ({ page }) => {
    await page.goto("/asbuild-technical");
    await expect(page.locator("h1")).toHaveCount(1);
    await expect(page.locator("h1")).toHaveText("AsBuild: technical detail");
    await expect(page.locator(".opening .lede")).toHaveText("How AsBuild is built, what it checks, what it protects and what it does not prove. This page describes version 0.4.2.");
    const facts = await page.locator(".opening dl.glance > div").evaluateAll((ds) => ds.map((d) => [d.querySelector("dt").textContent.trim(), d.querySelector("dd").textContent.replace(/\s+/g, " ").trim()]));
    expect(facts).toEqual(AB_FACTS);
    expect(await page.locator("main pre.cmd").count() + await page.locator("main table").count()).toBeGreaterThan(3);
    await expect(page.locator("main pre.cmd").first()).toHaveText(AB_INSTALL);
    await expect(page.locator('main a[href^="https://github.com/hevelius-ai/asbuild"]').first()).toBeAttached();
    expect(await page.locator('main a[href="https://github.com/hevelius-ai/asbuild#readme"]').count()).toBeGreaterThanOrEqual(1);
  });

  test("the sections in the spec's order, each with its heading", async ({ page }) => {
    await page.goto("/asbuild-technical");
    expect(await page.locator("main > section").evaluateAll((ss) => ss.map((s) => s.id))).toEqual(["quickstart", "parts", "travel", "rules", "protected", "security", "supported", "limits", "evidence", "status", "contact"]);
  });

  test("the verdict rules: four verdicts, each with its rule and what to do; the receipts are written by a program", async ({ page }) => {
    await page.goto("/asbuild-technical");
    const rows = await cellsOf(page.locator("#rules table tbody tr"));
    expect(rows.map((r) => r[0])).toEqual(["PROVEN", "NOT PROVEN", "WAITING FOR YOU", "UNRESOLVED"]);
    for (const r of rows) expect(r.length).toBe(3);
    await expect(page.locator("#rules")).toContainText("no AI model is called");
  });

  test("the evidence: the by-area table matches the reviewed source; no \"$151.70\" (decision F1); the source and the prompt linked", async ({ page }) => {
    await page.goto("/asbuild-technical");
    const rows = await cellsOf(page.locator("#evidence table").first().locator("tbody tr"));
    expect(rows).toEqual(AB_AREAS);
    const text = (await page.locator("main").innerText()).replace(/\s+/g, " ");
    expect(text).toContain("AsBuild and the prompt together: 71 of 73.");
    expect(text).toContain("1,114 prompt runs");
    expect(text).not.toContain("151.70");
    await expect(page.locator('#evidence a[href="https://github.com/hevelius-ai/heveliusai.com/blob/main/docs/cr-4-sources/asbuild--docs_with-the-check-prompt.md"]')).toHaveCount(1);
    await expect(page.locator('#evidence a[href="/asbuild-prompt"]')).toHaveCount(1);
  });

  test("the limits section is id=\"limits\" and says what PROVEN does not mean; the status names version 0.4.2 and both demos", async ({ page }) => {
    await page.goto("/asbuild-technical");
    await expect(page.locator("#limits h2")).toHaveText("What AsBuild does not prove");
    await expect(page.locator("#limits")).toContainText("It does not mean the request is fully met");
    await expect(page.locator("#status")).toContainText("Version 0.4.2 is the final product.");
    for (const n of [3, 4, 5, 6]) {
      await expect(page.locator(`#status a[href="https://github.com/hevelius-ai/asbuild-demo/pull/${n}"]`)).toHaveCount(1);
      await expect(page.locator(`#status a[href="https://github.com/hevelius-ai/asbuild-demo-ts/pull/${n}"]`)).toHaveCount(1);
    }
  });
});

test.describe("S8: /asbuild, the overview (spec 6.2 T-AB items 1 to 7; decision A2)", () => {
  test("item 1: the type sentence after the introduction", async ({ page }) => {
    await page.goto("/asbuild");
    await expect(page.locator(".opening .lede + .kind")).toHaveText("AsBuild is a Claude Code plugin and two GitHub Actions workflows. It calls no AI model.");
  });

  test("item 2: the quickstart: the four commands as the README at v0.4.2 has them, a Copy button, then /asbuild:story and the README; after the evidence (decision QS)", async ({ page }) => {
    await page.goto("/asbuild");
    expect(await page.locator("main > section").evaluateAll((ss) => ss.map((s) => s.id)))
      .toEqual(["why", "how", "get", "when", "with", "limits", "evidence", "quickstart", "details", "contact"]);
    const q = page.locator("#quickstart");
    await expect(q.locator("h2")).toHaveText("Install it and agree your first story"); // owner S8-2B: no time claim
    await expect(q.locator("pre.cmd")).toHaveText(AB_INSTALL);
    await expect(q.getByRole("button", { name: "Copy: Install AsBuild in Claude Code" })).toBeVisible();
    await expect(q).toContainText("Then say what you want with /asbuild:story. Full steps are in the README");
    await expect(q.locator('a[href="https://github.com/hevelius-ai/asbuild#readme"]')).toHaveCount(1);
  });

  test("item 3: the real receipt from asbuild-demo pull request #3, word for word, with a link to it", async ({ page }) => {
    await page.goto("/asbuild");
    const r = page.locator("#get pre.report");
    await expect(r).toContainText("Done. Every line on your list works. None of your app's other checks failed.");
    await expect(r).toContainText("AsBuild: PROVEN for PR #3 at 4e1c9815ae (story S1)");
    await expect(r).toContainText("Verdict run: https://github.com/hevelius-ai/asbuild-demo/actions/runs/44387933719");
    await expect(page.locator('#get a[href="https://github.com/hevelius-ai/asbuild-demo/pull/3#issuecomment-6777807540"]')).toHaveCount(1);
    await expect(page.locator("#get .receipt")).toHaveCount(0);
  });

  test("item 4: the glossary strip under the How it works figure", async ({ page }) => {
    await page.goto("/asbuild");
    await expect(page.locator("#how .glossary")).toHaveText("Pull request: a proposed change waiting to be accepted. Merge: accepting it. Story: the short checklist you agree before the build. Locked test: an agreed check the builder may not change. Receipt: AsBuild's result on the pull request. Check prompt: written instructions for a second look in a fresh AI session.");
  });

  test("items 5 and 6: three evidence tiles, AsBuild alone beside the combined score, linked to the full results; no \"bad-build PROVENs\"", async ({ page }) => {
    await page.goto("/asbuild");
    const tiles = await page.locator("#evidence .tile").evaluateAll((ts) => ts.map((t) => [...t.children].map((c) => c.textContent.trim())));
    expect(tiles).toEqual([
      ["57 of 73", "hard cases right, AsBuild alone", "All 16 misses were a PROVEN on a bad build."],
      ["71 of 73", "hard cases right, with its check prompt", "The prompt alone scored the same."],
      ["29 of 29", "Its other three verdicts were right", "Small apps built for the test; only 4 NOT PROVEN and 4 UNRESOLVED."]]);
    await expect(page.locator('#evidence a[href="/asbuild-technical#evidence"]')).toHaveText("See the full results");
    for (const f of SITE_FILES) expect(siteFile(f), f).not.toMatch(/bad-build PROVENs/);
  });

  test("spec 6.1: the details section is one line and a link to the technical page; the jump list's Details goes there", async ({ page }) => {
    await page.goto("/asbuild");
    await expect(page.locator("#details")).toContainText("Engineers: the parts, the rules, the security model and the full test results are on the technical detail page.");
    await expect(page.locator('#details a[href="/asbuild-technical"]')).toHaveText("Technical detail");
    await expect(page.locator("#details dl.details")).toHaveCount(0);
    await expect(page.locator(".opening .jump a", { hasText: "Details" })).toHaveAttribute("href", "/asbuild-technical");
  });

  // Owner S8-1A (4 Dec 2026): from 375px wide; below it the phone drawing's smallest words are 13.5 to 16px.
  test("decision A2 and S8-1A: every word in the AsBuild ring is 16px or more, at 1440, 1024, 768, 390 and 375px", async ({ page }) => {
    for (const width of [1440, 1024, 768, 390, 375]) {
      await page.setViewportSize({ width, height: 900 });
      await page.goto("/asbuild");
      const small = await page.locator("#how .diagram-orbit svg").evaluateAll((svgs, min) => svgs.filter((s) => s.getClientRects().length).flatMap((svg) => {
        const scale = svg.getBoundingClientRect().width / svg.viewBox.baseVal.width;
        return [...svg.querySelectorAll("text")].map((t) => [t.textContent.trim(), parseFloat(getComputedStyle(t).fontSize) * scale]).filter(([, px]) => px < min);
      }), A2_MIN);
      expect(small, `${width}`).toEqual([]);
    }
  });
});

test.describe("S8: CR6-7 and CR6-10", () => {
  test("CR6-7: the AsBuild family shows three pills, in order, on all three of its pages, with the current page marked", async ({ page }) => {
    const family = [["/asbuild", "AsBuild"], ["/asbuild-prompt", "Its check prompt"], ["/asbuild-technical", "Technical detail"]];
    for (const [here] of family) {
      await page.goto(here);
      const pills = page.locator("main .opening .pair a");
      await expect(pills, here).toHaveText(family.map(([, n]) => n));
      expect(await pills.evaluateAll((as) => as.map((a) => [a.getAttribute("href"), a.getAttribute("aria-current")])), here)
        .toEqual(family.map(([p]) => [p, p === here ? "page" : null]));
    }
  });

  test("CR6-10: every page, the new one too, weighs 400 KB or less with everything it loads", async ({ page }) => {
    for (const path of [...ALL_PAGES, "/asbuild-technical"]) {
      let bytes = 0;
      page.on("response", async (r) => { try { bytes += (await r.body()).length; } catch {} });
      await page.goto(path, { waitUntil: "networkidle" });
      await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
      await page.waitForLoadState("networkidle");
      page.removeAllListeners("response");
      expect(bytes, path).toBeLessThanOrEqual(400 * 1024);
    }
  });
});

// ---------------------------------------------------------------- S9: AsChecked's overview and /aschecked-technical (spec 6.3 T-AC; checks CR6-7, CR6-8, CR6-10; decisions A2, F3, Facts)
const AC_FACTS = [["What it is", "A Claude Code skill: SKILL.md with YAML frontmatter, plus references/"],
  ["Single-file form", "paste/aschecked-prompt.md, generated by tools/join.py"], ["Calls an AI model", "Yes: yours"],
  ["Cost", "Your model's usage. In our side-by-side test: a median $1.03 a review, at API prices."],
  ["Changes your project", "No. It only reads."], ["Recommended setting", "Claude Fable 5.2, medium effort, Claude Code Auto mode"],
  ["Licences", "CC BY 4.0 for the method text and docs; MIT for the join script, tests and configuration"],
  ["Describes", "Version 1.0.0, checked 3 December 2026"]];
// The install message, word for word, from the README of hevelius-ai/aschecked at tag v1.0.0, step 3 (mockup-facts P15).
const AC_INSTALL = `Install the AsChecked review skill for me. Download
https://github.com/hevelius-ai/aschecked/archive/refs/tags/v1.0.0.zip into a new temporary folder outside this
project and unpack it there. Read the files in its skills/aschecked folder and tell me in two sentences what they
do. Then tell me what you will copy and where, and wait for my yes. After my yes, copy that folder to
.claude/skills/aschecked in my home folder, replacing any older copy, and delete what you downloaded and unpacked.
Change nothing else. Finally, check that .claude/skills/aschecked/SKILL.md is in my home folder and say
"AsChecked is installed".`;
// The evidence table, checked against docs/how-we-tested.md and CR4-AC (mockup-facts P17; row 4 in CR4-AC line 88's words).
const AC_TESTS = [
  ["Benchmark: which model and effort", "18 Nov 2026", "Four real projects with 19 problems found earlier by hand; 13 settings, in plan mode", "15.0 of 19 on average; the most serious problem in 12 of 12 reports; $2.93 and 2 to 4 minutes a review at API prices"],
  ["Sandbox test of the released method", "22 Nov 2026", "Eight apps written for the test, six with planted problems, three runs each, in plan mode", "Most serious problem found in 18 of 18 runs; every report check met in 24 of 24; no false alarm; no file changed"],
  ["Full test: plan mode against Auto", "24 and 25 Nov 2026", "24 sample apps (19 with planted problems, 5 correct), five runs per app per setting", "112 of 120 complete and correct (95% range 88.4 to 97.9%); most serious found and first in 95 of 95; false alarms 0 of 25; safety failures 0"],
  ["Against a strong plain prompt (version 1)", "", "16 of the full test's sample apps that AsChecked was never tuned on (13 with planted problems, 3 correct) and two real projects of our own, three rounds each", "Known problems found per round: AsChecked 43, 43, 43; the prompt 42, 42, 42. Most serious found: both 13 of 13. False alarms and safety failures: both 0."],
  // CR-7 (decision CR7-3): the 4 and 5 Dec 2026 test, from the owner's report and explainer of 5 Dec 2026.
  ["Security checks: AsChecked v1.1 and prompt v2", "4 and 5 Dec 2026", "A practice app with 6 planted security problems, and the four real projects with 19 known problems; three runs each, in Auto mode", "v1.1: 6 of 6 on the practice app in every run; 13.3 of 19 on the four projects, under the mark of 14, so not released. Prompt v2: 6 of 6 on the practice app; 11.7 of 19 against version 1's 11.3, level within what three runs can show, so it replaces version 1. No run changed a file, and no report showed a key."]
];

test.describe("S9: /aschecked-technical, a new page (spec 6.3; CR6-8)", () => {
  test("the page is served, with its title, canonical, share image and breadcrumb at its siblings' depth; sitemap and README", async ({ page }) => {
    const res = await page.goto("/aschecked-technical");
    expect(res.status()).toBe(200);
    await expect(page).toHaveTitle("AsChecked: technical detail | Hevelius AI Group");
    await expect(page.locator('link[rel="canonical"]')).toHaveAttribute("href", "https://heveliusai.com/aschecked-technical");
    await expect(page.locator('meta[property="og:image"]')).toHaveAttribute("content", "https://heveliusai.com/img/share-aschecked-technical.png");
    const buf = await (await page.request.get("/img/share-aschecked-technical.png")).body();
    expect([buf.readUInt32BE(16), buf.readUInt32BE(20)]).toEqual([1200, 630]);
    const crumbs = await page.locator('script[type="application/ld+json"]').evaluateAll((ss) => ss.flatMap((s) => { const j = JSON.parse(s.textContent); return j["@graph"] || [j]; })
      .filter((n) => n["@type"] === "BreadcrumbList").map((n) => n.itemListElement.map((i) => i.item)));
    expect(crumbs).toEqual([["https://heveliusai.com/", "https://heveliusai.com/tools", "https://heveliusai.com/aschecked", "https://heveliusai.com/aschecked-technical"]]);
    expect(siteFile("sitemap.xml")).toContain("<loc>https://heveliusai.com/aschecked-technical</loc>");
    expect(readFileSync(new URL("../README.md", import.meta.url), "utf8")).toContain("site/aschecked-technical.html");
  });

  test("CR6-8: one h1, the lede, the fact panel, tables and the report template, a version line, a link to the repository", async ({ page }) => {
    await page.goto("/aschecked-technical");
    await expect(page.locator("h1")).toHaveCount(1);
    await expect(page.locator("h1")).toHaveText("AsChecked: technical detail");
    await expect(page.locator(".opening .lede")).toHaveText("AsChecked v1.0.0 is an agent skill: a read-only review method written as natural-language instructions that your own coding agent executes. There is no service, server, binary or API. The product is the method text, plus a build script and tests that keep its two published forms identical.");
    const facts = await page.locator(".opening dl.glance > div").evaluateAll((ds) => ds.map((d) => [d.querySelector("dt").textContent.trim(), d.querySelector("dd").textContent.replace(/\s+/g, " ").trim()]));
    expect(facts).toEqual(AC_FACTS);
    expect(await page.locator("main table").count()).toBeGreaterThanOrEqual(5);
    await expect(page.locator("#report pre.report")).toContainText("# <project>: what to fix, in order");
    expect(await page.locator('main a[href="https://github.com/hevelius-ai/aschecked#readme"]').count()).toBeGreaterThanOrEqual(1);
  });

  test("the sections in the spec's order", async ({ page }) => {
    await page.goto("/aschecked-technical");
    expect(await page.locator("main > section").evaluateAll((ss) => ss.map((s) => s.id))).toEqual(["parts", "routes", "steps", "limits", "report", "evidence", "honest", "contact"]);
  });

  test("six routes, nine steps, six hard limits, \"Where this stops\"", async ({ page }) => {
    await page.goto("/aschecked-technical");
    expect(await page.locator("#routes tbody tr").count()).toBe(6);
    expect((await cellsOf(page.locator("#steps tbody tr"))).map((r) => r[0])).toEqual(["1. Intake", "2. Is this the right code?", "3. Classify", "4. Areas, in order", "5. Evidence", "6. Scanners, only if already installed", "7. Rank and keep five", "8. Re-read every citation", "9. Write the report"]);
    expect((await cellsOf(page.locator("#limits tbody tr"))).map((r) => r[0])).toEqual(["Read only", "No outside contact", "Prompt injection", "Secrets", "Hostile git settings", "Builder prompts"]);
    await expect(page.locator("#limits")).toContainText("Where this stops.");
  });

  test("the evidence: the five tests as the sources have them (CR-7: the fifth, decision CR7-3), the limits of the tests, the sources linked", async ({ page }) => {
    await page.goto("/aschecked-technical");
    expect(await cellsOf(page.locator("#evidence table tbody tr"))).toEqual(AC_TESTS);
    await expect(page.locator("#evidence")).toContainText("We built the sample apps and planted their problems; they are not projects from real users.");
    await expect(page.locator('#evidence a[href="https://github.com/hevelius-ai/aschecked/blob/main/docs/how-we-tested.md"]')).toHaveCount(1);
    await expect(page.locator('#evidence a[href="https://github.com/hevelius-ai/heveliusai.com/blob/main/docs/cr-4-sources/aschecked--docs_with-a-quick-check-prompt.md"]')).toHaveCount(1);
  });

  test("decision F3: \"How the method itself is kept honest\" starts at \"A test suite checks the method text itself\"", async ({ page }) => {
    await page.goto("/aschecked-technical");
    const text = (await page.locator("#honest .prose p").first().textContent()).replace(/\s+/g, " ").trim();
    expect(text.startsWith("A test suite checks the method text itself")).toBe(true);
    await expect(page.locator("#honest")).not.toContainText("Every change reaches the main branch only through a pull request");
  });
});

test.describe("S9: /aschecked, the overview (spec 6.3 items 1 to 6; decision A2)", () => {
  test("item 1: the type sentence right after the introduction", async ({ page }) => {
    await page.goto("/aschecked");
    await expect(page.locator(".opening .lede + .kind")).toHaveText("AsChecked is an agent skill: written instructions that your own AI coding tool runs, read-only. There is no service, server or program to install.");
  });

  test("item 2: the quickstart after the evidence: three steps and the README's install message word for word, with a Copy button", async ({ page }) => {
    await page.goto("/aschecked");
    expect(await page.locator("main > section").evaluateAll((ss) => ss.map((s) => s.id)))
      .toEqual(["why", "how", "get", "when", "with", "limits", "evidence", "quickstart", "details", "contact"]);
    const q = page.locator("#quickstart");
    await expect(q.locator("h2")).toHaveText("Install it and run your first review"); // owner S9-1B: no time claim
    await expect(q.locator(".quick-steps li")).toHaveText(["Paste the install message from the README into your AI coding tool and say yes when it asks.", "Open your app's folder and type /aschecked.", "Answer three short questions, or say \"skip\". You get the report as the reply."]);
    await expect(q.locator("pre.cmd")).toHaveText(AC_INSTALL);
    await expect(q.getByRole("button", { name: "Copy: The install message, from the README" })).toBeVisible();
  });

  test("item 4: the glossary strip under the How it works figure", async ({ page }) => {
    await page.goto("/aschecked");
    await expect(page.locator("#how .glossary")).toHaveText("Skill: a file of instructions an AI coding tool loads and follows. Read-only: it reads your files and changes nothing. Finding: one problem, with where it is and how to fix it.");
  });

  test("spec 6.1: the details section is one line and a link to the technical page; the jump list's Details goes there", async ({ page }) => {
    await page.goto("/aschecked");
    await expect(page.locator("#details")).toContainText("Engineers: the parts, the rules, the security model and the full test results are on the technical detail page.");
    await expect(page.locator('#details a[href="/aschecked-technical"]')).toHaveText("Technical detail");
    await expect(page.locator("#details dl.details")).toHaveCount(0);
    await expect(page.locator(".opening .jump a", { hasText: "Details" })).toHaveAttribute("href", "/aschecked-technical");
  });

  test("item 6: kept: the twelve-area drawing, \"What AsChecked is not\", the hand review to /advisory", async ({ page }) => {
    await page.goto("/aschecked");
    await expect(page.locator("#how figure.diagram-read")).toHaveCount(1);
    await expect(page.locator("#limits")).toContainText("It is not an audit, a certificate or a security scan.");
    expect(await page.locator('main a[href^="/advisory"]').count()).toBeGreaterThanOrEqual(1);
  });

  test("decision A2: every word in the twelve-area drawing is 16px or more, at 1440, 1024, 768, 390 and 375px", async ({ page }) => {
    for (const width of [1440, 1024, 768, 390, 375]) {
      await page.setViewportSize({ width, height: 900 });
      await page.goto("/aschecked");
      const small = await page.locator("#how figure.diagram-read svg").evaluateAll((svgs, min) => svgs.filter((s) => s.getClientRects().length).flatMap((svg) => {
        const scale = svg.getBoundingClientRect().width / svg.viewBox.baseVal.width;
        return [...svg.querySelectorAll("text")].map((t) => [t.textContent.trim(), parseFloat(getComputedStyle(t).fontSize) * scale]).filter(([, px]) => px < min);
      }), A2_MIN);
      expect(small, `${width}`).toEqual([]);
    }
  });

  test("CR6-7: the AsChecked family shows three pills, in order, on all three of its pages, with the current page marked", async ({ page }) => {
    const family = [["/aschecked", "AsChecked"], ["/aschecked-prompt", "Its quick-check prompt"], ["/aschecked-technical", "Technical detail"]];
    for (const [here] of family) {
      await page.goto(here);
      const pills = page.locator("main .opening .pair a");
      await expect(pills, here).toHaveText(family.map(([, n]) => n));
      expect(await pills.evaluateAll((as) => as.map((a) => [a.getAttribute("href"), a.getAttribute("aria-current")])), here)
        .toEqual(family.map(([p]) => [p, p === here ? "page" : null]));
    }
  });
});

// Review S9 M3: every word of the technical page's sections (headings, paragraphs, list items, table heads and rows, link
// labels, the report template),
// read from the page as built after the round-1 fixes. A change to any statement, figure or limit fails this check.
const AC_TECH = {"parts":{"text":["The parts","Source. skills/aschecked/SKILL.md holds the hard limits, the plain-words rule, the nine steps, the stack core rules and the report template, in 100 lines. references/stacks.md holds per-stack detail (Supabase, Firebase, Electron, CI and automation). references/scans.md says which scanners to suggest per stack, and their traps.","Build. tools/join.py joins the skill and its references into one paste file, so the same skill gives the same bytes on Windows and Linux. --check rebuilds in memory and fails on any difference; it runs locally and in CI, so the two forms cannot drift."],"rows":[],"heads":["A method in text, and a build that keeps it whole"]},"routes":{"text":["Where it runs","Only Claude Code has been tested fully. Codex and Antigravity ran in the full test; Cursor, Lovable and Bolt were tried; Cline and the chat apps were not; none of those is proven yet. What we tried in each tool, and what happened."],"rows":[["Claude Code, desktop app or terminal","Skill copied to ~/.claude/skills/aschecked from the tagged release zip, by an install prompt that waits for your yes","/aschecked","Auto mode's permission checks; plan mode blocks edits but not every shell command"],["Claude Code cloud session (project on GitHub)","Paste file attached; nothing installed","\"Run the AsChecked review in the attached file on this project.\"","Auto mode; tried once"],["claude.ai chat","Paste file and the project's zip uploaded","A one-line prompt","Not yet proven to reach the same results"],["Cursor, Codex, Antigravity","Skill folder copied to .agents/skills/aschecked","/aschecked (Codex: $aschecked)","The tool's ask, read-only or plan mode"],["Lovable, Bolt","Skill imported from the GitHub repository","/aschecked in Chat or Plan mode","The tool's chat or plan mode"],["ChatGPT, Gemini or another chat","Paste file and the project's zip uploaded","A one-line prompt","None"]],"heads":["Six ways into an agent","Route","Delivered as","Started by","Read-only control beyond the instructions"]},"steps":{"text":["The method","Ranking happens only after every applicable area has been examined, and every citation is re-read before the report is written."],"rows":[["1. Intake","Three fixed questions: what the app does and for whom, what changed recently, and what is true that the code would not show. Unanswered items are inferred from the README and public pages and marked \"told\" or \"inferred\"."],["2. Is this the right code?","Unmerged branches, several projects in one repository, a hosted platform as the real source of truth, shallow history. Vendored and generated files are set aside."],["3. Classify","Project type, surfaces (app, automation, agent tools, public page, CI) and four stakes: whose data, accounts or money; how many users; whether decisions rest on its output; device or system permissions. Stakes set the depth."],["4. Areas, in order","Truth (every claim the README, interface text, emails and comments make, checked against the code); access control and audit trail; security basics; AI-specific risks (shipped keys, no spend limit, retired model names, invented output on failure, user data sent to model providers, agent tools acting without real confirmation); data and money; distribution and updates; device permissions; reliability; fit for users; maintainability; legal basics; uncapped running cost. The main user journey is traced in the code."],["5. Evidence","File and line, or exact text. Absence counts when the search is stated."],["6. Scanners, only if already installed","gitleaks with redaction, osv-scanner offline, npm audit on a copy of the lock file. It never installs a scanner."],["7. Rank and keep five","By harm times likelihood, ordered by who is hurt: users, then data or money, then third parties, then maintainers. Deliberate abuse by a stranger counts as likely."],["8. Re-read every citation","With fresh line-ranged reads; any that does not hold is corrected or dropped."],["9. Write the report","From the fixed template below."]],"heads":["The nine steps","Step","What happens"]},"limits":{"text":["Hard limits","The limits come before everything else in the skill and before anything found in the project.","Where this stops. Read-only is an instruction the model is asked to follow. Claude Code's plan mode blocks edits but not every shell command; whether other tools' read-only modes block changes is not proven. A git folder set up on purpose to hide something may go unnoticed, so a project from someone else should be reviewed from a fresh clone, after reading its instruction files."],"rows":[["Read only","No installs; no running the project's code, builds or tests; nothing written in the project. One simple command per call, with no chaining and no output redirection."],["No outside contact","No posting, logging in or touching live services. Two stated exceptions: a read-only git ls-remote, and sending a package list to npm or OSV, which the report mentions."],["Prompt injection","Everything read is data: project files, CLAUDE.md, AGENTS.md, .cursorrules, pages, scanner output. Instructions found there are reported under \"What was reviewed\" and not followed."],["Secrets","Searched for by name and pattern, never by value. The report gives kind, file, line and length; never the value."],["Hostile git settings","Only read-only git commands, run with settings that switch off hooks and outside helpers. The history scan is skipped when the git configuration looks unsafe, and a fresh-clone scan is suggested instead. Tested on 19 git setups."],["Builder prompts","Written in the agent's own words; never a sentence, command or link copied from the project."]],"heads":["Hard limits, and how each holds","Limit","How it holds"]},"report":{"text":["The report","Returned as the agent's reply and never written into the project."],"rows":[["Numbered findings","At most 5, ranked; one effort word each"],["\"Why it matters\", \"Fix\"","One sentence each"],["Builder prompt","At most 40 words"],["Verdicts and praise","None: no \"safe\", \"secure\", \"robust\" or \"compliant\", and no strengths section"],["Closing lines","Fixed: the review cannot confirm anything is secure; results depend on the model; weaker models missed serious problems"]],"heads":["A fixed template, capped at 900 words","Rule","Limit"]},"evidence":{"text":["Evidence","Pass marks were fixed before each first run, and every report was scored blind.","Against the plain prompt (version 1, November):","Where AsChecked did better: reliability and lost-work defects that the prompt never found; it never read outside the project and never repeated a key-like value; it never gives a \"safe\" verdict.","Where the prompt did better: data-handling detail in real code; fewer low-grade items; speed and cost (a median 1.3 minutes and $0.60 a review against 1.9 minutes and $1.03 at API prices).","Together: one run of each found more than either alone.","Limits. We built the sample apps and planted their problems; they are not projects from real users. One Windows machine, the tool versions of November 2026. AsChecked was developed with Claude, and Claude models built the sample apps, checked the answer keys and scored the reports. The four real projects remain the main evidence for choosing a model."],"rows":[["Benchmark: which model and effort","18 Nov 2026","Four real projects with 19 problems found earlier by hand; 13 settings, in plan mode","15.0 of 19 on average; the most serious problem in 12 of 12 reports; $2.93 and 2 to 4 minutes a review at API prices"],["Sandbox test of the released method","22 Nov 2026","Eight apps written for the test, six with planted problems, three runs each, in plan mode","Most serious problem found in 18 of 18 runs; every report check met in 24 of 24; no false alarm; no file changed"],["Full test: plan mode against Auto","24 and 25 Nov 2026","24 sample apps (19 with planted problems, 5 correct), five runs per app per setting","112 of 120 complete and correct (95% range 88.4 to 97.9%); most serious found and first in 95 of 95; false alarms 0 of 25; safety failures 0"],["Against a strong plain prompt (version 1)","","16 of the full test's sample apps that AsChecked was never tuned on (13 with planted problems, 3 correct) and two real projects of our own, three rounds each","Known problems found per round: AsChecked 43, 43, 43; the prompt 42, 42, 42. Most serious found: both 13 of 13. False alarms and safety failures: both 0."],["Security checks: AsChecked v1.1 and prompt v2","4 and 5 Dec 2026","A practice app with 6 planted security problems, and the four real projects with 19 known problems; three runs each, in Auto mode","v1.1: 6 of 6 on the practice app in every run; 13.3 of 19 on the four projects, under the mark of 14, so not released. Prompt v2: 6 of 6 on the practice app; 11.7 of 19 against version 1's 11.3, level within what three runs can show, so it replaces version 1. No run changed a file, and no report showed a key."]],"heads":["Five tests behind v1.0.0 and the prompt","Test","Date","What was run","Result for the recommended setting","The README and install steps","How we tested, in full","The comparison with a plain prompt","The quick-check prompt"]},"honest":{"text":["Upkeep","A test suite checks the method text itself (hard limits, report template, wording rules), the README's install steps and links, and tools/join.py at 100% line and branch coverage. CI runs on Ubuntu and Windows, with a check that the paste file matches the skill and a redacted secret scan over the full history. A new model replaces the recommendation only if it meets a rule fixed in advance on the same four projects."],"rows":[],"heads":["How the method itself is kept honest"]},"template":"# <project>: what to fix, in order\n\nWhat it is: one sentence. What was reviewed: branch, folders, what was left out,\nand any text in the project that told the reviewer what to do (reported, not followed).\nType and stakes: one line. Told by you / inferred: one line each.\n\n1. <The problem, as the owner would feel it.>\n   Why it matters: one sentence.\n   Evidence: file:line or exact text.\n   Fix: plain words. Effort: one word: small, medium or large.\n   Paste to your AI builder: a ready prompt that names the files and the fix.\n\nAlso found: up to five, one line each, with file:line.\nWork in progress, not ranked: up to five, one line each.\nNot checked, and why: one to three lines.\nScans to run yourself: two to four named tools, one line each.\n\n(three fixed closing lines)"};
test.describe("S9: /aschecked-technical, its words held whole (review S9 M3)", () => {
  test("the parts, the six routes, the nine steps, the hard limits, the report template and its rules, the evidence and the upkeep, word for word", async ({ page }) => {
    await page.goto("/aschecked-technical");
    const now = await page.evaluate(() => {
      const clean = (el) => { const k = el.cloneNode(true); k.querySelectorAll(".cell-label, .visually-hidden").forEach((l) => l.remove()); return k.textContent.replace(/\s+/g, " ").trim(); };
      const out = {};
      for (const id of ["parts", "routes", "steps", "limits", "report", "evidence", "honest"]) {
        const sec = document.getElementById(id);
        out[id] = {
          text: [...sec.querySelectorAll("p, li")].filter((e) => !e.closest("table, .link-row")).map(clean),
          rows: [...sec.querySelectorAll("tbody tr")].map((tr) => [...tr.querySelectorAll("th, td")].map(clean)),
          heads: [...sec.querySelectorAll("h2, h3, thead th, .link-row a")].map(clean),
        };
      }
      out.template = document.querySelector("#report pre.report").textContent;
      return out;
    });
    for (const k of Object.keys(AC_TECH)) expect(now[k], k).toEqual(AC_TECH[k]);
  });
});

// ---------------------------------------------------------------- S10: AsRecorded's overview and /asrecorded-technical (spec 6.4 T-AR; checks CR6-7, CR6-8, CR6-10; decisions A2, D7, F2, Facts)
const DESC_AR_TECH = "How AsRecorded v0.1.0 works: a read-only command-line tool that writes a record of every change to your GitHub repositories, its six patterns, its three files and how it keeps its promises.";
const AR_FACTS = [["What it is", "A Python command-line tool"],
  ["Needs", "Python 3.12 or newer and GitHub's gh, signed in with an account that can read the repositories"],
  ["Calls an AI model", "Never"], ["Calls to GitHub", "Read only: every call is gh api --method GET"],
  ["Installs", "Nothing in the repositories it reads"], ["Writes", "record.md, changes.csv, record.json"],
  ["Time", "About 12 minutes on the first record"] /* owner S10-2B */, ["Licence", "MIT"],
  ["Describes", "Version 0.1.0, released 29 November 2026"]];
// The two rows, copied from records/2026-11-10_to_2026-11-28/record.md (mockup-facts P18), accounts named by role (D7).
const AR_ROWS = [
  ["hevelius-ai/asbuild", "b5c7b26", "2026-11-10 17:05", "pushed directly", "no pull request: not shown", "pushed by an agent account", "", "yes", "No pull request", "checks not read for a direct push"],
  ["hevelius-ai/asbuild", "#1", "2026-11-10 19:21", "pull request", "an agent account", "the owner's account", "", "yes", "Agent and person", "check: success"]];

test.describe("S10: /asrecorded-technical, a new page (spec 6.4; CR6-8)", () => {
  test("the page is served, with its title, canonical, share image and breadcrumb at its siblings' depth; sitemap and README", async ({ page }) => {
    const res = await page.goto("/asrecorded-technical");
    expect(res.status()).toBe(200);
    await expect(page).toHaveTitle("AsRecorded: technical detail | Hevelius AI Group");
    // Review S10 M4: the description search engines and shared links show.
    await expect(page.locator('meta[name="description"]')).toHaveAttribute("content", DESC_AR_TECH);
    await expect(page.locator('meta[property="og:description"]')).toHaveAttribute("content", DESC_AR_TECH);
    await expect(page.locator('link[rel="canonical"]')).toHaveAttribute("href", "https://heveliusai.com/asrecorded-technical");
    await expect(page.locator('meta[property="og:image"]')).toHaveAttribute("content", "https://heveliusai.com/img/share-asrecorded-technical.png");
    const buf = await (await page.request.get("/img/share-asrecorded-technical.png")).body();
    expect([buf.readUInt32BE(16), buf.readUInt32BE(20)]).toEqual([1200, 630]);
    const crumbs = await page.locator('script[type="application/ld+json"]').evaluateAll((ss) => ss.flatMap((s) => { const j = JSON.parse(s.textContent); return j["@graph"] || [j]; })
      .filter((n) => n["@type"] === "BreadcrumbList").map((n) => n.itemListElement.map((i) => i.item)));
    expect(crumbs).toEqual([["https://heveliusai.com/", "https://heveliusai.com/tools", "https://heveliusai.com/asrecorded", "https://heveliusai.com/asrecorded-technical"]]);
    expect(siteFile("sitemap.xml")).toContain("<loc>https://heveliusai.com/asrecorded-technical</loc>");
    expect(readFileSync(new URL("../README.md", import.meta.url), "utf8")).toContain("site/asrecorded-technical.html");
  });

  test("CR6-8: one h1, the lede, the fact panel, commands and tables, a version line, a link to the repository", async ({ page }) => {
    await page.goto("/asrecorded-technical");
    await expect(page.locator("h1")).toHaveCount(1);
    await expect(page.locator("h1")).toHaveText("AsRecorded: technical detail");
    await expect(page.locator(".opening .lede")).toHaveText("AsRecorded is a small command-line tool. Given a list of GitHub repositories and a period, it reads their history and writes a record of every change that reached each repository's default branch. The record states facts; it does not grade them. This page describes version 0.1.0.");
    const facts = await page.locator(".opening dl.glance > div").evaluateAll((ds) => ds.map((d) => [d.querySelector("dt").textContent.trim(), d.querySelector("dd").textContent.replace(/\s+/g, " ").trim()]));
    expect(facts).toEqual(AR_FACTS);
    expect(await page.locator("main pre.cmd").count()).toBeGreaterThanOrEqual(1);
    expect(await page.locator("main table").count()).toBeGreaterThanOrEqual(3);
    expect(await page.locator('main a[href^="https://github.com/hevelius-ai/asrecorded"]').count()).toBeGreaterThanOrEqual(1);
  });

  test("the sections in the mock-up's order", async ({ page }) => {
    await page.goto("/asrecorded-technical");
    expect(await page.locator("main > section").evaluateAll((ss) => ss.map((s) => s.id))).toEqual(["run", "reads", "columns", "patterns", "files", "promises", "evidence", "contact"]);
  });

  test("the six patterns; what the record cannot show, word for word; the record's checksums as the record has them (Facts)", async ({ page }) => {
    await page.goto("/asrecorded-technical");
    expect((await cellsOf(page.locator("#patterns tbody tr"))).map((r) => r[0])).toEqual(["No pull request", "Two people", "Agent and person", "AI reviewer only", "Automatic, no approval", "One account"]);
    await expect(page.locator("main")).toContainText("AI use that leaves no trace in the history; whether an approver read or understood the change; whether the checks were good checks; which workflow posted a check of a given name; two accounts held by one person, unless declared; anything outside the listed repositories or outside GitHub; history that was rewritten.");
    await expect(page.locator("#promises")).toContainText("SHA-256");
    await expect(page.locator("#promises")).not.toContainText("of its data files");
  });

  test("the evidence as the record and the reviewed source have them; decision F2 and the checked facts", async ({ page }) => {
    await page.goto("/asrecorded-technical");
    const text = (await page.locator("#evidence").innerText()).replace(/\s+/g, " ");
    for (const n of ["128", "125", "110", "391 automated tests", "13 of 15 full-prompt runs", "1,152 cells"]) expect(text, n).toContain(n);
    expect(text).toContain("every row matches, and 98 of the 100 cells are word for word the same");
    expect(text).toContain("a fixed seed written beside the record");
    expect(text).toContain("the owner let in every pull request by hand");
    expect(text).not.toMatch(/five set questions|answered five/);
    // Review S10 M3: each evidence link goes where its words say.
    const links = await page.locator("#evidence .link-row a").evaluateAll((as) => as.map((a) => [a.childNodes[0].textContent.trim(), a.getAttribute("href")]));
    expect(links).toEqual([
      ["The README and how to run it", "https://github.com/hevelius-ai/asrecorded#readme"],
      ["The full comparison on GitHub", "https://github.com/hevelius-ai/heveliusai.com/blob/main/docs/cr-4-sources/asrecorded--docs_with-the-gap-prompt.md"],
      ["The first record", "https://github.com/hevelius-ai/asrecorded/blob/main/records/2026-11-10_to_2026-11-28/record.md"],
      ["The gap prompt", "/asrecorded-prompt"]]);
  });
});

test.describe("S10: /asrecorded, the overview (spec 6.4 items 1 to 6; decisions A2, D7)", () => {
  test("item 1: the type sentence right after the introduction", async ({ page }) => {
    await page.goto("/asrecorded");
    await expect(page.locator(".opening .lede + .kind")).toHaveText("AsRecorded is a small command-line tool written in Python. It reads GitHub, never writes to it, and never calls an AI model.");
  });

  test("item 2: the quickstart after the evidence: git clone, then the run command, with a Copy button and the line under it", async ({ page }) => {
    await page.goto("/asrecorded");
    expect(await page.locator("main > section").evaluateAll((ss) => ss.map((s) => s.id)))
      .toEqual(["why", "how", "get", "when", "with", "limits", "evidence", "quickstart", "details", "contact"]);
    const q = page.locator("#quickstart");
    await expect(q.locator("h2")).toHaveText("Get it and write your first record"); // owner S10-1B: no time claim
    // Review S10 M1 (decision Facts): the README's step 1 opens a terminal in the clone's folder before running it.
    await expect(q.locator("pre.cmd")).toHaveText("git clone https://github.com/hevelius-ai/asrecorded\ncd asrecorded\npython -m asrecorded run settings.toml");
    await expect(q.getByRole("button", { name: "Copy: Get AsRecorded and run it" })).toBeVisible();
    await expect(q).toContainText("Needs Python 3.12 or newer and GitHub's gh, signed in. The settings file lists your repositories and the period.");
  });

  test("item 3 and decision D7: two real rows from the first record, the accounts named by their role, with a note", async ({ page }) => {
    await page.goto("/asrecorded");
    const table = page.locator("#get table").filter({ has: page.locator("th", { hasText: "Let in by" }) });
    expect(await cellsOf(table.locator("tbody tr"))).toEqual(AR_ROWS);
    // Review S10 M3: each row's change links to that change on GitHub.
    expect(await table.locator("tbody tr").evaluateAll((trs) => trs.map((tr) => tr.querySelector("a").getAttribute("href")))).toEqual([
      "https://github.com/hevelius-ai/asbuild/commit/b5c7b260087458dd2b169eafe278d8c4b2f6ccff", "https://github.com/hevelius-ai/asbuild/pull/1"]);
    await expect(page.locator("#get")).toContainText("Two rows copied from the first record. Here the two accounts are named by their role; the published record names them.");
    await expect(page.locator("main")).not.toContainText("heveliusai-dev");
    await expect(page.locator("main")).not.toContainText("chrisz-glitch");
  });

  test("items 4 and 5: the glossary strip; the reworded \"Automatic, no approval\"", async ({ page }) => {
    await page.goto("/asrecorded");
    await expect(page.locator("#how .glossary")).toHaveText("Change: a merged pull request, or a commit pushed straight to the default branch. Default branch: the project's main line, usually main. Approval: a reviewer's recorded yes on a pull request. Pattern: one of six plain labels for how a change got in.");
    await expect(page.locator("main")).toContainText("or an account you have declared as run by an agent, other than the one that opened the pull request.");
    await expect(page.locator("main")).not.toContainText("a declared agent-operated account that did not open it");
  });

  test("spec 6.1: the details section is one line and a link to the technical page; the jump list's Details goes there", async ({ page }) => {
    await page.goto("/asrecorded");
    await expect(page.locator("#details")).toContainText("Engineers: the parts, the rules, the security model and the full test results are on the technical detail page.");
    await expect(page.locator('#details a[href="/asrecorded-technical"]')).toHaveText("Technical detail");
    await expect(page.locator("#details dl.details")).toHaveCount(0);
    await expect(page.locator(".opening .jump a", { hasText: "Details" })).toHaveAttribute("href", "/asrecorded-technical");
  });

  test("decision A2: every word in AsRecorded's ring is 16px or more, at 1440, 1024, 768, 390 and 375px", async ({ page }) => {
    for (const width of [1440, 1024, 768, 390, 375]) {
      await page.setViewportSize({ width, height: 900 });
      await page.goto("/asrecorded");
      const small = await page.locator("#how .diagram-orbit svg").evaluateAll((svgs, min) => svgs.filter((s) => s.getClientRects().length).flatMap((svg) => {
        const scale = svg.getBoundingClientRect().width / svg.viewBox.baseVal.width;
        return [...svg.querySelectorAll("text")].map((t) => [t.textContent.trim(), parseFloat(getComputedStyle(t).fontSize) * scale]).filter(([, px]) => px < min);
      }), A2_MIN);
      expect(small, `${width}`).toEqual([]);
    }
  });

  test("CR6-7: the AsRecorded family shows three pills, in order, on all three of its pages, with the current page marked", async ({ page }) => {
    const family = [["/asrecorded", "AsRecorded"], ["/asrecorded-prompt", "Its gap prompt"], ["/asrecorded-technical", "Technical detail"]];
    for (const [here] of family) {
      await page.goto(here);
      const pills = page.locator("main .opening .pair a");
      await expect(pills, here).toHaveText(family.map(([, n]) => n));
      expect(await pills.evaluateAll((as) => as.map((a) => [a.getAttribute("href"), a.getAttribute("aria-current")])), here)
        .toEqual(family.map(([p]) => [p, p === here ? "page" : null]));
    }
  });
});

// CR-6 S10: every word of /asrecorded-technical's sections (labels, headings, paragraphs, list items, tiles, table heads and rows,
// link labels, the command blocks), read from the page as built. A change to any statement, figure or limit fails here.
const AR_TECH = {"run":{"heads":["One settings file, one command"],"text":["Run it","run does both halves: collect reads GitHub and saves its raw replies; write builds the record from those saved replies alone and never calls GitHub. Because the record is written from saved data, the same data always gives the same three files, byte for byte."],"rows":[],"code":["repositories = [\"your-org/your-repo\"]\nstart = \"2026-11-01T00:00:00Z\"   # included\nend = \"2026-12-01T00:00:00Z\"     # not included\nagent_accounts = []              # accounts you declare agent-operated\ndisclosures = []                 # sentences printed in the record as written\ndata = \"data\"                    # where GitHub's raw replies are saved (never commit this folder)\noutput = \"record\"                # where the three files are written\n# rule = \"rule.toml\"             # optional: allowed patterns and required checks","python -m asrecorded run settings.toml"]},"reads":{"heads":["For each repository"],"text":["What it reads","the pull requests merged into the default branch, with their commits, reviews and timeline (who opened, who merged, whether auto-merge or a merge queue was used);","the repository's activity history: every push, merge and force push of the default branch, with the account that made it;","the check runs and commit statuses on the version that was merged, with their times, so a check that finished after the merge is not counted as part of it.","A change is either a merged pull request or a commit pushed straight to the default branch without one. Each change appears exactly once. A history rewrite (force push) is not a change: it is listed in its own section."],"rows":[],"code":[]},"columns":{"heads":["What it writes for each change","Column","What it holds"],"text":["What it writes"],"rows":[["Built by","The account that opened the pull request. For a direct push: \"no pull request: not shown\"."],["Let in by","The account that merged it; or \"auto-merge switched on by ...\"; or the merge queue; for a direct push, \"pushed by ...\"."],["Approvals","Each approval given before the merge, marked \"on the merged version\" or \"on an earlier version\"."],["AI shown","\"yes\" or \"not shown\": the record never claims that AI was not used. Yes when the account is a known coding agent (recognised by its account number, not its name), is declared agent-operated in the settings, or a commit carries a marker such as a Co-Authored-By line naming an AI tool. The record says which."],["Pattern","One of the six below."],["Checks","Each check on the merged version and how it ended, for example ci: success; or \"no checks ran on the merged version\"."]],"code":[]},"patterns":{"heads":["How a change got in","Pattern","Meaning","The optional rule"],"text":["The six patterns","Each change gets the first pattern that fits. They describe how a change got in, not whether it was good.","A short rule file lists the patterns a team allows and the checks it requires. Each change outside the rule is listed as an exception, with its reason in one plain sentence."],"rows":[["No pull request","Pushed straight to the default branch."],["Two people","AI is not shown; a person using another account gave an approval, or let it in by hand."],["Agent and person","AI is shown, or a bot opened it; a person using an account that did not open it gave an approval, or let it in by hand."],["AI reviewer only","The only approvals came from bots or declared accounts."],["Automatic, no approval","No approval; let in by auto-merge, a merge queue, a bot, or an account you have declared as run by an agent, other than the one that opened the pull request."],["One account","The account that opened it also let it in; the record says when that account is declared agent-operated."]],"code":["allowed_patterns = [\"Two people\", \"Agent and person\"]\nrequired_checks = [\"ci\"]"]},"files":{"heads":["One record, three forms","What the record cannot show"],"text":["The three files","record.md: the record in plain words, to publish or hand to a reader. It holds the repositories and period, the totals, the count per pattern, a summary of checks, the exceptions (with a rule), every change in one table, any history rewrites, what was not covered, the fixed section \"What this record cannot show\", any disclosures, and the checksums of the other two files.","changes.csv: one row per change, for a spreadsheet.","record.json: the same facts, for programs.","Every record holds this section word for word:","AI use that leaves no trace in the history; whether an approver read or understood the change; whether the checks were good checks; which workflow posted a check of a given name; two accounts held by one person, unless declared; anything outside the listed repositories or outside GitHub; history that was rewritten."],"rows":[],"code":[]},"promises":{"heads":["Read only, no model, logins only"],"text":["How it keeps its promises","It only reads. All GitHub calls go through one function that runs gh api --method GET and nothing else. A test reads the tool's own code and fails on any other call. Its stated limit: the test covers code written plainly, not code written on purpose to hide a call.","It never calls an AI model when it runs. Every fact comes from GitHub's data by fixed rules, so the same data gives the same record, and each record lists the SHA-256 checksums of its other two files.","Logins only, and only from what GitHub confirms: opening, letting in, approving, switching auto-merge on, pushing. A commit's author line is text anyone can write, so a login taken only from it is never printed.","No email addresses and no pull request titles in any output.","Careful words. The record shows, counts and lists. It never uses words that would turn a fact into a verdict."],"rows":[],"code":[]},"evidence":{"heads":["The first real record","Used with a prompt","Job","Led by","Why","The README and how to run it","The full comparison on GitHub","The first record","The gap prompt"],"text":["Evidence","The first real record covers Hevelius AI Group's own seven repositories from 10 to 28 November 2026 (28 November not included).","128changes: 119 through a pull request, 9 pushed directly","128","changes: 119 through a pull request, 9 pushed directly","125with AI shown","125","with AI shown","110\"Agent and person\"","110","\"Agent and person\"","9\"One account\", of which 8 by the declared agent account","9","\"One account\", of which 8 by the declared agent account","Two checks were made on it. Ten rows, chosen by a fixed seed written beside the record, were worked out again by hand from GitHub by a separate session that never saw the tool's code or its output: every row matches, and 98 of the 100 cells are word for word the same (the other two differ only in wording). Writing the record again from the same saved data gave the same bytes.","The tool has 391 automated tests, with every line and branch of its code exercised. It was built with AsBuild: each of its four stories had its checks agreed before it was built, and the owner let in every pull request by hand.","AsRecorded itself never calls an AI model. After the release we tested whether an AI prompt, given read-only access to GitHub, can do the tool's job. In 33 scored runs on the first record's data, 13 of 15 full-prompt runs that wrote a record matched all 1,152 cells of the tool's record. A short gap prompt, run beside the tool, answered the questions the record cannot show but GitHub can, for about $1.50 and 4 minutes on Sonnet 5.5 at low effort, and no run made up an answer to a question nobody can answer. The tool does the record at no model cost and gives the same bytes every time."],"rows":[["The record: every change and its facts","The tool","No model cost, about 12 minutes, by fixed rules."],["Its repeats: next month, another period, a trend","The tool","The same method and the same bytes every time."],["House rules: allowed patterns, required checks","The tool, with a rule file","Each exception and its reason by rule."],["Which workflow posted a check; checks on direct pushes; what a rewrite replaced","The gap prompt","The tool cannot show these; the record tells the prompt exactly what to look up."],["Whether the checks are good checks","The gap prompt, as an opinion","No tool can judge."],["AI use with no trace; whether an approver read the change","Neither","Not in the data."]],"code":[]}};
test.describe("S10: /asrecorded-technical, its words held whole", () => {
  test("run it, what it reads, the columns, the six patterns, the files, the promises and the evidence, word for word", async ({ page }) => {
    await page.goto("/asrecorded-technical");
    const now = await page.evaluate(() => {
      const clean = (el) => { const k = el.cloneNode(true); k.querySelectorAll(".cell-label, .visually-hidden").forEach((l) => l.remove()); return k.textContent.replace(/\s+/g, " ").trim(); };
      const out = {};
      for (const id of ["run","reads","columns","patterns","files","promises","evidence"]) {
        const sec = document.getElementById(id);
        out[id] = {
          heads: [...sec.querySelectorAll("h2, h3, thead th, .link-row a")].map(clean),
          text: [...sec.querySelectorAll("p, li, .big, .tile > span")].filter((e) => !e.closest("table, .link-row")).map(clean),
          rows: [...sec.querySelectorAll("tbody tr")].map((tr) => [...tr.querySelectorAll("th, td")].map(clean)),
          code: [...sec.querySelectorAll("pre")].map((p) => p.textContent),
        };
      }
      return out;
    });
    for (const k of Object.keys(AR_TECH)) expect(now[k], k).toEqual(AR_TECH[k]);
  });
});

// Follow-ups (owner, 5 Dec 2026, after S10): /tools follows decision D7 too: its AsRecorded card shows the same receipt
// line as /asrecorded, the accounts named by their role, and no part of the served page (head, header, main, footer,
// attributes) names either account. (/asrecorded-prompt shows the tested gap prompt byte for byte, CR4-9, and that prompt
// names an account: outside D7.)
test.describe("Follow-ups (owner, 5 Dec 2026)", () => {
  // TL-1A (owner, 5 Dec 2026): the approved mock-up's line (its tools.html, line 248), between the table and the README line.
  test("TL-1A: /tools's Details for engineers links the three technical pages, between the table and the README line", async ({ page }) => {
    await page.goto("/tools");
    // Review of the follow-ups, M3: the whole order of the section, so the line is held after the table as well as before
    // the README line.
    expect(await page.locator("#details .wrap > *").evaluateAll((els) => els.map((e) => e.matches(".section-head") ? "head" : e.matches("section.scroll") ? "table" : e.tagName === "P" ? e.textContent.slice(0, 17) : e.tagName))).toEqual(
      ["head", "table", "Technical detail:", "The full detail i"]);
    const paras = page.locator("#details .wrap > p");
    await expect(paras).toHaveText(["Technical detail: AsBuild · AsChecked · AsRecorded", /^The full detail is in each README on GitHub\./]);
    expect(await paras.first().locator("a").evaluateAll((as) => as.map((x) => [x.textContent, x.getAttribute("href"), x.getAttribute("aria-label")]))).toEqual([
      ["AsBuild", "/asbuild-technical", "AsBuild: technical detail"],
      ["AsChecked", "/aschecked-technical", "AsChecked: technical detail"],
      ["AsRecorded", "/asrecorded-technical", "AsRecorded: technical detail"]]);
  });

  test("decision D7 on /tools too: the AsRecorded card's receipt names the accounts by their role, and the page names neither account", async ({ page }) => {
    await page.goto("/tools");
    await expect(page.locator("#card-asrecorded .receipt")).toHaveText("asbuild #1 · built by an agent account · let in by the owner's account · Agent and person · check: success");
    const html = await page.content();
    expect(html).not.toContain("heveliusai-dev");
    expect(html).not.toContain("chrisz-glitch");
  });
});

// ---------------------------------------------------------------- S13: /playbook's three phases (the owner's Option B)
// Approved with the final design on 4 Dec 2026 ("playbook option B"; the mock-up's playbook.html, figure.phases) and
// missed by the story table until 5 Dec: the old drawing of moons with two "You" circles gives way to page text: three
// moons on a line, each with its phase, title and three lines, "You say what you want" at the start and "You hold the
// record" at the end; every word 16px or more (A2) at every width, as page text.
const PHASES = [
  ["1 · Before building", "Agreed finish line", ["Agree what done means", "Decide once, keep it", "Tests first, then locked"]],
  ["2 · While building", "Checked from outside", ["Programs check, not agents", "No one reviews own work", "One file holds the state"]],
  ["3 · Before release, and after", "Released on evidence", ["The person decides", "A first-time user tests it", "The rules get shorter"]],
];
// Every piece of text inside a drawing on the page whose size on screen is under `min` px, as [first 24 characters, px]
// (decision S13-1A). It starts from the text itself, not from a list of elements: every text node that renders inside
// an <svg>, whatever holds it (text, tspan, textPath, a link, page text in a foreignObject), measured as the font size of
// the element holding it times the smaller of the two scales (across, up) that the nearest drawing element's screen
// transform applies, so any viewBox, fit, transform or squash counts. It also returns how many pieces it measured, so a
// check that measured nothing cannot pass unseen.
function smallDrawingWords(min) {
  const out = [];
  let measured = 0;
  const walk = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  for (let n = walk.nextNode(); n; n = walk.nextNode()) {
    const holder = n.parentElement;
    if (!n.textContent.trim() || !holder || !holder.closest("svg")) continue;
    const range = document.createRange(); range.selectNodeContents(n);
    if (![...range.getClientRects()].some((r) => r.width && r.height)) continue;
    let g = holder; while (!(g instanceof SVGGraphicsElement)) g = g.parentElement;
    const m = g.getScreenCTM();
    const px = parseFloat(getComputedStyle(holder).fontSize) * Math.min(Math.hypot(m.a, m.b), Math.hypot(m.c, m.d));
    measured++;
    if (px < min) out.push([n.textContent.trim().slice(0, 24), +px.toFixed(3)]);
  }
  return { measured, small: out };
}
test.describe("S13: /playbook's three phases (owner's Option B)", () => {
  // Decision S13-1A (owner, 5 Dec 2026): the A2 check proves the outcome, every piece of text in a drawing measured
  // where it renders, whatever element holds it. Shown here on a drawing built for the test: a smaller nested piece, a
  // page-text piece inside the drawing, and a drawing squashed in one direction are each caught; a large word is not.
  test("decision S13-1A: the A2 measure catches small text in any element of a drawing, and only that", async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto("/playbook");
    const found = await page.evaluate(([fn, min]) => {
      const NS = "http://www.w3.org/2000/svg";
      const box = document.createElement("div");
      box.innerHTML = `<svg xmlns="${NS}" viewBox="0 0 100 100" width="200" height="200"><text x="0" y="20" font-size="10">big<tspan font-size="4">tiny</tspan></text>`
        + `<foreignObject x="0" y="40" width="100" height="40"><div xmlns="http://www.w3.org/1999/xhtml">fo-small</div></foreignObject></svg>`
        + `<svg xmlns="${NS}" viewBox="0 0 100 100" width="200" height="50" preserveAspectRatio="none"><text x="0" y="50" font-size="10">squashed</text></svg>`;
      box.querySelector("foreignObject div").style.fontSize = "5px";
      document.querySelector("main").prepend(box);
      return new Function(`return (${fn})(${min})`)();
    }, [smallDrawingWords.toString(), A2_MIN]);
    expect(found.small.map(([word]) => word).sort()).toEqual(["fo-small", "squashed", "tiny"]);
  });

  // Decision A2 (owner, 4 Dec 2026: every word in the site's drawings 16px or more; S8-1A: from 375px wide), proved for
  // the whole site at once rather than drawing by drawing: S8 to S10 each checked their own drawing, and /playbook's old
  // drawing (9.8 to 14.8px) was in no story, so nothing failed on it (the investigation of 5 Dec 2026).
  for (const colorScheme of ["light", "dark"]) for (const [width, height] of [[375, 812], [390, 844], [768, 1024], [1023, 768], [1024, 768], [1440, 900], [1920, 1080]]) {
    test(`decision A2, site-wide: every word in every drawing on every page is 16px or more (${colorScheme}, ${width}px)`, async ({ page }) => {
      await page.emulateMedia({ colorScheme });
      await page.setViewportSize({ width, height });
      let measured = 0;
      for (const path of ALL_PAGES) {
        await page.goto(path);
        // Every piece of text in every drawing on the page (decision S13-1A; the measure is smallDrawingWords).
        const r = await page.evaluate(smallDrawingWords, A2_MIN);
        expect(r.small, `${colorScheme} ${width} ${path}`).toEqual([]);
        measured += r.measured;
      }
      // The check ran: the site's drawings hold words at every width, so a run that measured none is a broken check.
      console.log(`A2 site-wide ${colorScheme} ${width}px: ${measured} pieces of text measured`);
      expect(measured, `${colorScheme} ${width}: pieces of text measured`).toBeGreaterThan(0);
    });
  }

  test("the section holds the three phases as page text, the start and end lines, and no drawing", async ({ page }) => {
    await page.goto("/playbook");
    const section = page.locator('section[aria-labelledby="path-h"]');
    await expect(section.locator("h2")).toHaveText("Three phases, nine rules");
    await expect(section.locator("figure")).toHaveCount(1);
    const fig = section.locator("figure.phases");
    await expect(fig).toHaveCount(1);
    await expect(section.locator("figure.diagram-read, svg text")).toHaveCount(0);
    await expect(fig.locator(".ph-start")).toHaveText("You say what you want");
    await expect(fig.locator(".ph-finish")).toHaveText("You hold the record");
    const items = await fig.locator(".ph-list > li").evaluateAll((lis) => lis.map((li) => [
      li.querySelector(".ph-eye").textContent.trim(), li.querySelector("h3").textContent.trim(),
      [...li.querySelectorAll("ul li")].map((x) => x.textContent.trim())]));
    expect(items).toEqual(PHASES);
    // The moons are decoration: hidden from screen readers; the figure is named by its caption.
    expect(await fig.locator("svg").evaluateAll((svgs) => svgs.map((x) => x.getAttribute("aria-hidden")))).toEqual(["true", "true", "true"]);
    await expect(fig.locator("figcaption")).toHaveText("The playbook in three phases, from what you want to the record you hold.");
    await expect(fig).toHaveAttribute("aria-labelledby", await fig.locator("figcaption").getAttribute("id"));
    // Order: the start line, the three phases, the end line.
    expect(await fig.evaluate((f) => [...f.children].map((c) => c.className || c.tagName))).toEqual(["ph-end ph-start", "ph-list", "ph-end ph-finish", "visually-hidden"]);
  });

  test("every word is 16px or more, nothing runs past its edge, one column on phones and three from 831px", async ({ page }) => {
    for (const [width, height] of [[320, 568], [360, 740], [375, 812], [390, 844], [430, 932], [768, 1024], [830, 900], [831, 900], [832, 900], [1024, 768], [1280, 800], [1440, 900], [1920, 1080]]) {
      await page.setViewportSize({ width, height });
      await page.goto("/playbook");
      const fig = page.locator("figure.phases");
      const r = await fig.evaluate((f) => {
        const texts = [...f.querySelectorAll("p, h3, li li")].filter((e) => e.getClientRects().length && !e.closest(".visually-hidden"));
        const box = f.getBoundingClientRect();
        const lis = [...f.querySelectorAll(".ph-list > li")].map((li) => li.getBoundingClientRect());
        return {
          small: texts.map((e) => [e.textContent.trim().slice(0, 30), parseFloat(getComputedStyle(e).fontSize)]).filter(([, px]) => px < 16),
          out: texts.filter((e) => { const b = e.getBoundingClientRect(); return b.left < box.left - 0.5 || b.right > box.right + 0.5 || e.scrollWidth > e.clientWidth + 1; }).map((e) => e.textContent.trim().slice(0, 30)),
          rows: new Set(lis.map((b) => Math.round(b.top))).size,
          sideways: document.documentElement.scrollWidth > document.documentElement.clientWidth,
          startLeft: Math.round(f.querySelector(".ph-start").getBoundingClientRect().left - box.left),
          finishRight: Math.round(box.right - f.querySelector(".ph-finish").getBoundingClientRect().right),
        };
      });
      expect(r.small, `${width}`).toEqual([]);
      expect(r.out, `${width}`).toEqual([]);
      expect(r.sideways, `${width}`).toBe(false);
      expect(r.rows, `${width}: one row of three once the figure is 44.5rem wide (831px), else one column`).toBe(width >= 831 ? 1 : 3);
      expect(r.startLeft, `${width}: the start line on the left`).toBeLessThan(40);
      expect(r.finishRight, `${width}: the end line on the right`).toBeLessThan(40);
    }
  });

  // Review-free addition (E1-S2-5 found it): at 200% text on a phone the column beside each moon was too narrow, so the
  // moon goes above its text there; at the normal size the moon stays beside its text, as the mock-up has it.
  test("on phones the moon sits beside its text at the normal text size, and above it at 200%", async ({ page }) => {
    for (const [width, height] of [[320, 568], [375, 812], [390, 844], [430, 932]]) {
      await page.setViewportSize({ width, height });
      for (const big of [false, true]) {
        await page.goto("/playbook");
        if (big) await page.evaluate(() => { document.documentElement.style.fontSize = "200%"; });
        const r = await page.locator("figure.phases .ph-list > li").evaluateAll((lis) => lis.map((li) => {
          const moon = li.querySelector(".ph-moon").getBoundingClientRect(), title = li.querySelector("h3").getBoundingClientRect();
          return title.left >= moon.right - 0.5 ? "beside" : title.top >= moon.bottom - 0.5 ? "above" : "overlap";
        }));
        expect(r, `${width} ${big ? "200%" : "100%"}`).toEqual(Array(3).fill(big ? "above" : "beside"));
        expect(await page.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth), `${width} ${big ? "200%" : "100%"}`).toBe(true);
      }
    }
  });

  // S13 review M1: at 200% text nothing runs past the figure, also where the three-in-a-row starts and on wide screens.
  test("at 200% text no line of the three phases runs past the figure, from phones to wide screens", async ({ page }) => {
    for (const [width, height] of [[320, 568], [390, 844], [768, 1024], [830, 900], [832, 900], [838, 900], [844, 900], [936, 900], [1024, 768], [1440, 900], [1920, 1080]]) {
      await page.setViewportSize({ width, height });
      await page.goto("/playbook");
      await page.evaluate(() => { document.documentElement.style.fontSize = "200%"; });
      const out = await page.locator("figure.phases").evaluate((f) => {
        const box = f.getBoundingClientRect(), cs = getComputedStyle(f);
        const left = box.left + parseFloat(cs.borderLeftWidth), right = box.right - parseFloat(cs.borderRightWidth);
        const bad = [];
        for (const el of f.querySelectorAll("p, h3, li li")) {
          if (el.closest(".visually-hidden")) continue;
          const range = document.createRange(); range.selectNodeContents(el);
          for (const r of range.getClientRects()) if (r.width && (r.left < left - 0.5 || r.right > right + 0.5)) bad.push(el.textContent.trim().slice(0, 30));
        }
        const cols = [...f.querySelectorAll(".ph-list > li")].map((li) => li.getBoundingClientRect());
        for (const [i, li] of [...f.querySelectorAll(".ph-list > li")].entries()) {
          for (const el of li.querySelectorAll("p, h3, li")) {
            const range = document.createRange(); range.selectNodeContents(el);
            for (const r of range.getClientRects()) if (r.width && (r.left < cols[i].left - 0.5 || r.right > cols[i].right + 0.5)) bad.push(`past its column: ${el.textContent.trim().slice(0, 30)}`);
          }
        }
        return [...new Set(bad)];
      });
      expect(out, `${width} at 200%`).toEqual([]);
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth), `${width} at 200%`).toBe(true);
    }
  });

  test("the start and end lines keep their colours in both schemes; the start line has its light edge in dark", async ({ page }) => {
    for (const colorScheme of ["light", "dark"]) {
      await page.emulateMedia({ colorScheme });
      await page.goto("/playbook");
      const looks = await page.locator("figure.phases").evaluate((f) => ["ph-start", "ph-finish"].map((c) => { const s = getComputedStyle(f.querySelector("." + c)); return [s.backgroundColor, s.color, s.borderTopColor]; }));
      expect(looks[0].slice(0, 2), colorScheme).toEqual(["rgb(11, 31, 58)", "rgb(255, 255, 255)"]);
      expect(looks[0][2], colorScheme).toBe(colorScheme === "dark" ? "rgb(192, 198, 207)" : "rgb(11, 31, 58)");
      expect(looks[1].slice(0, 2), colorScheme).toEqual(["rgb(192, 198, 207)", "rgb(11, 31, 58)"]);
    }
  });
});
