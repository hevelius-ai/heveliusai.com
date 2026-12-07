// Makes the founder photo, site/img/founder-640x800.jpg, from the owner's photo in docs/founder-photo/source.webp
// (decision FP2): the photo is 896 x 896, so the cut is its tallest 4:5 frame (the site's frame), 716 x 895 from the top,
// centred on the face, scaled to 640 x 800. Then run npm run images for the small 240 x 300 copy.
// Run: node tools/make-founder-photo.mjs [out.jpg]
import { chromium } from "@playwright/test";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

const SOURCE = { width: 896, height: 896 };
const CUT = { x: 101, y: 0, width: 716, height: 895 };
const SIZE = { width: 640, height: 800 };

const source = new URL("../docs/founder-photo/source.webp", import.meta.url);
const out = process.argv[2] ?? fileURLToPath(new URL("../site/img/founder-640x800.jpg", import.meta.url));
const src = `data:image/webp;base64,${readFileSync(source).toString("base64")}`;
const scale = SIZE.width / CUT.width;

const browser = await chromium.launch();
const page = await browser.newPage({ deviceScaleFactor: 1, viewport: SIZE });
await page.setContent(`<style>html,body{margin:0;overflow:hidden;width:${SIZE.width}px;height:${SIZE.height}px}
img{display:block;position:absolute;left:${-CUT.x * scale}px;top:${-CUT.y * scale}px;width:${SOURCE.width * scale}px;height:${SOURCE.height * scale}px}</style>
<img src="${src}">`);
const natural = await page.locator("img").evaluate(async (img) => { await img.decode(); return [img.naturalWidth, img.naturalHeight]; });
if (natural[0] !== SOURCE.width || natural[1] !== SOURCE.height) throw new Error(`source is ${natural.join(" x ")}, not ${SOURCE.width} x ${SOURCE.height}`);
await page.screenshot({ path: out, type: "jpeg", quality: 85 });
await browser.close();
console.log(`Founder photo written to ${out}`);
