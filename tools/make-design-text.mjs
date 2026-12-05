// The approved design's words, page by page (engineering-build-loop 2.10, as updated on 5 Dec 2026; row RR): the
// owner approved the full mock-up on 4 Dec 2026 ("Option B, rings approved": the playbook's Option B, ?pb=b, and the
// 16px words of decision A2, ?a2=16). The mock-up is frozen, so its words are taken once into
// docs/cr-6-design-text.json, and tests/cr6-records.spec.mjs (RR-3) compares the built site with them.
// Run: node tools/make-design-text.mjs <the mock-up's site folder>
import { createServer } from "node:http";
import { readFile, writeFile } from "node:fs/promises";
import { extname, join, normalize, resolve } from "node:path";
import { chromium } from "@playwright/test";
import { PAGES, QUERY, VIEWPORT, pageText } from "./design-text.mjs";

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
const pages = {};
for (const p of PAGES) {
  await page.goto(`http://localhost:4301${p}${QUERY}`, { waitUntil: "load" });
  pages[p] = await page.evaluate(pageText);
}
await browser.close();
server.close();
const out = { source: "cr6-2026-12-03/mockup/site/ (the mock-up the owner approved on 4 Dec 2026)", query: QUERY, viewport: VIEWPORT, pages };
await writeFile(new URL("../docs/cr-6-design-text.json", import.meta.url), JSON.stringify(out, null, 1) + "\n");
console.log(`wrote docs/cr-6-design-text.json: ${PAGES.length} pages, ${Object.values(pages).flat().length} lines`);
