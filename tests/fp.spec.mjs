// Decisions FP and FP2 (owner, 7 Dec 2026): the site shows the owner's newest photo (FP2 replaced FP's). The owner's file
// is kept unchanged in docs/founder-photo/source.webp; the photo on /about is its 716 x 895 cut (x 101, y 0) at 640 x 800, and the
// homepage founder card's 240 x 300 file is that photo scaled down. Each picture is compared pixel by pixel with what it
// is made from (JPEG leaves small differences; the photo it replaces differs by far more).
import { test, expect } from "@playwright/test";
import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";

const OWNER_FILE_SHA256 = "d3068854c11707c098c6c6479b24d041f08e52317679a736b858f1d7daf31867";
const CUT = { x: 101, y: 0, width: 716, height: 895 };
const MAX_MEAN_DIFF = 4; // per channel, 0 to 255

const file = (rel) => readFileSync(new URL(`../${rel}`, import.meta.url));
const dataUri = (rel, type) => `data:${type};base64,${file(rel).toString("base64")}`;

// Mean difference per channel between picture a, cut by `cut` (or whole) and drawn at w x h, and picture b at w x h.
async function meanDiff(page, a, b, w, h, cut) {
  return page.evaluate(async ({ a, b, w, h, cut }) => {
    const load = async (src) => { const img = new Image(); img.src = src; await img.decode(); return img; };
    const draw = (img, c) => {
      const cv = document.createElement("canvas"); cv.width = w; cv.height = h;
      const ctx = cv.getContext("2d");
      ctx.imageSmoothingQuality = "high";
      if (c) ctx.drawImage(img, c.x, c.y, c.width, c.height, 0, 0, w, h); else ctx.drawImage(img, 0, 0, w, h);
      return ctx.getImageData(0, 0, w, h).data;
    };
    const [ia, ib] = [await load(a), await load(b)];
    if (ib.naturalWidth !== w || ib.naturalHeight !== h) return { size: [ib.naturalWidth, ib.naturalHeight] };
    const [da, db] = [draw(ia, cut), draw(ib)];
    let sum = 0;
    for (let i = 0; i < da.length; i += 4) for (let k = 0; k < 3; k++) sum += Math.abs(da[i + k] - db[i + k]);
    return { size: [w, h], mean: sum / ((da.length / 4) * 3) };
  }, { a, b, w, h, cut });
}

test("FP-1: the owner's photo is kept unchanged as the source", () => {
  expect(createHash("sha256").update(file("docs/founder-photo/source.webp")).digest("hex")).toBe(OWNER_FILE_SHA256);
});

test("FP-2: the /about photo (640 x 800) is the owner's new photo, cut to the 4:5 frame", async ({ page }) => {
  // The page shows that file, in the portrait and in its structured data (review FP, F1).
  await page.goto("/about");
  await expect(page.locator("section[aria-labelledby=founder-h] .portrait img")).toHaveAttribute("src", "img/founder-640x800.jpg");
  const ld = (await page.locator('script[type="application/ld+json"]').allTextContents()).join("\n");
  expect(ld).toContain('"image": "https://heveliusai.com/img/founder-640x800.jpg"');
  const r = await meanDiff(page, dataUri("docs/founder-photo/source.webp", "image/webp"),
    dataUri("site/img/founder-640x800.jpg", "image/jpeg"), 640, 800, CUT);
  expect(r.size).toEqual([640, 800]);
  expect(r.mean).toBeLessThan(MAX_MEAN_DIFF);
});

test("FP-3: the homepage founder card's photo (240 x 300) is the /about photo scaled down", async ({ page }) => {
  const r = await meanDiff(page, dataUri("site/img/founder-640x800.jpg", "image/jpeg"),
    dataUri("site/img/founder-240x300.jpg", "image/jpeg"), 240, 300);
  expect(r.size).toEqual([240, 300]);
  expect(r.mean).toBeLessThan(MAX_MEAN_DIFF);
});
