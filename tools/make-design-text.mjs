// The approved design, page by page (engineering-build-loop 2.10, as updated on 5 Dec 2026; row RR): the owner approved
// the full mock-up on 4 Dec 2026 ("Option B, rings approved"). The design is the mock-up's pages and stylesheet as
// they are, without the preview options of its mock-up-only mockup.js and mockup.css (the decision log: "mockup.css and
// mockup.js are mock-up only and are not part of the design"); its /playbook already shows Option B. The mock-up is
// frozen, so its words (docs/cr-6-design-text.json) and its looks at 1440 and 390 px (docs/cr-6-design-looks.json) are
// taken once, and tests/cr6-records.spec.mjs (RR-3, RR-4) compares the built site with them.
// Run: node tools/make-design-text.mjs <the mock-up's site folder>
import { createServer } from "node:http";
import { readFile, writeFile } from "node:fs/promises";
import { extname, join, normalize, resolve } from "node:path";
import { chromium } from "@playwright/test";
import { PAGES, QUERY, VIEWPORT, pageText } from "./design-text.mjs";
import { LOOK_WIDTHS, pageLooks } from "./design-looks.mjs";

const dir = process.argv[2] && resolve(process.argv[2]);
if (!dir) { console.error("usage: node tools/make-design-text.mjs <the mock-up's site folder>"); process.exit(2); }
const types = { ".html": "text/html; charset=utf-8", ".css": "text/css", ".js": "text/javascript", ".svg": "image/svg+xml", ".png": "image/png", ".jpg": "image/jpeg", ".woff2": "font/woff2" };
const server = createServer(async (req, res) => {
  let path = decodeURIComponent(new URL(req.url, "http://x").pathname);
  if (path.endsWith("/")) path += "index.html";
  else if (!extname(path)) path += ".html";
  const file = normalize(join(dir, path));
  const body = file.startsWith(dir) ? await readFile(file).catch(() => null) : null;
  if (!body) { res.writeHead(404).end(); return; }
  res.writeHead(200, { "content-type": types[extname(file)] || "application/octet-stream" }).end(body);
}).listen(4301);

const browser = await chromium.launch();
const page = await browser.newPage({ viewport: VIEWPORT, colorScheme: "light" });
const go = async (p) => { await page.goto(`http://localhost:4301${p}${QUERY}`, { waitUntil: "load" }); await page.evaluate(() => document.fonts.ready); };
const pages = {};
for (const p of PAGES) { await go(p); pages[p] = await page.evaluate(pageText); }
const looks = {};
for (const [width, height] of LOOK_WIDTHS) {
  await page.setViewportSize({ width, height });
  looks[width] = {};
  for (const p of PAGES) { await go(p); looks[width][p] = await page.evaluate(pageLooks); }
}
await browser.close();
server.close();
const source = "cr6-2026-12-03/mockup/site/ (the mock-up the owner approved on 4 Dec 2026)";
await writeFile(new URL("../docs/cr-6-design-text.json", import.meta.url), JSON.stringify({ source, query: QUERY, viewport: VIEWPORT, pages }, null, 1) + "\n");
await writeFile(new URL("../docs/cr-6-design-looks.json", import.meta.url), JSON.stringify({ source, query: QUERY, widths: LOOK_WIDTHS, looks }) + "\n");
console.log(`wrote docs/cr-6-design-text.json (${Object.values(pages).flat().length} lines) and docs/cr-6-design-looks.json (${LOOK_WIDTHS.length} widths)`);
