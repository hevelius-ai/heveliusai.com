// Makes the founder photo, site/img/founder-640x800.jpg, from the owner's photo in docs/founder-photo/source.webp
// (decision FP): an 800 x 1000 cut (4:5, the site's frame) scaled to 640 x 800, framed like the photo it replaces
// (head about 40% of the width, eyes about 27% from the top). Then run npm run images for the small 240 x 300 copy.
// Run: node tools/make-founder-photo.mjs [out.jpg]
import { chromium } from "@playwright/test";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

const CUT = { x: 45, y: 40, width: 800, height: 1000 };
const SIZE = { width: 640, height: 800 };

const source = new URL("../docs/founder-photo/source.webp", import.meta.url);
const out = process.argv[2] ?? fileURLToPath(new URL("../site/img/founder-640x800.jpg", import.meta.url));
const src = `data:image/webp;base64,${readFileSync(source).toString("base64")}`;
const scale = SIZE.width / CUT.width;

const browser = await chromium.launch();
const page = await browser.newPage({ deviceScaleFactor: 1, viewport: SIZE });
await page.setContent(`<style>html,body{margin:0;overflow:hidden;width:${SIZE.width}px;height:${SIZE.height}px}
img{display:block;position:absolute;left:${-CUT.x * scale}px;top:${-CUT.y * scale}px;width:${896 * scale}px;height:${1200 * scale}px}</style>
<img src="${src}">`);
const natural = await page.locator("img").evaluate(async (img) => { await img.decode(); return [img.naturalWidth, img.naturalHeight]; });
if (natural[0] !== 896 || natural[1] !== 1200) throw new Error(`source is ${natural.join(" x ")}, not 896 x 1200`);
await page.screenshot({ path: out, type: "jpeg", quality: 85 });
await browser.close();
console.log(`Founder photo written to ${out}`);
