// The approved design against the build (engineering-build-loop 2.10, as updated on 5 Dec 2026; rows RR and RR4): the
// owner approved the full mock-up on 4 Dec 2026 ("Option B, rings approved") after being shown decision A2 through its
// 16px option (?a2=16, which lets the drawings use the full column) and the playbook's Option B (?pb=b): that is the
// design. The mock-up is in docs/cr-6-mockup/site/, copied in unchanged, and tests/cr6-records.spec.mjs serves it beside
// the build and reads both in the same browser: the words here (RR-3), the looks in tools/design-looks.mjs (RR-4).
import { createServer } from "node:http";
import { readFile } from "node:fs/promises";
import { extname, join, normalize } from "node:path";

export const PAGES = ["/", "/advisory", "/about", "/tools", "/playbook", "/asbuild", "/asbuild-technical", "/asbuild-prompt",
  "/aschecked", "/aschecked-technical", "/aschecked-prompt", "/asrecorded", "/asrecorded-technical", "/asrecorded-prompt", "/404"];
// The mock-up as approved: Option B on /playbook and decision A2's 16px option, as the owner was shown them.
export const QUERY = "?pb=b&a2=16";
export const VIEWPORT = { width: 1440, height: 900 };

// Serves a folder as the site's server does (an address without an extension is its .html file) on a free port.
export function serveDir(dir) {
  const types = { ".html": "text/html; charset=utf-8", ".css": "text/css; charset=utf-8", ".js": "text/javascript; charset=utf-8",
    ".svg": "image/svg+xml", ".png": "image/png", ".jpg": "image/jpeg", ".woff2": "font/woff2" };
  const server = createServer(async (req, res) => {
    let path = decodeURIComponent(new URL(req.url, "http://x").pathname);
    if (path.endsWith("/")) path += "index.html";
    else if (!extname(path)) path += ".html";
    const file = normalize(join(dir, path));
    const body = file.startsWith(normalize(dir)) ? await readFile(file).catch(() => null) : null;
    if (!body) { res.writeHead(404).end(); return; }
    res.writeHead(200, { "content-type": types[extname(file)] || "application/octet-stream" }).end(body);
  });
  return new Promise((done) => server.listen(0, () => done(server)));
}

// Every line of the page's text as laid out (innerText), with every "more" section (<details>) opened so its words count
// too, spaces collapsed, empty lines dropped.
export function pageText() {
  for (const d of document.querySelectorAll("details")) d.open = true;
  return document.body.innerText.split("\n").map((s) => s.replace(/\s+/g, " ").trim()).filter(Boolean);
}
// The lines of `want` not in `got` (missing) and of `got` not in `want` (added), by their longest common sequence.
export function lineDiff(want, got) {
  const n = want.length, m = got.length, L = Array.from({ length: n + 1 }, () => new Int32Array(m + 1));
  for (let i = n - 1; i >= 0; i--) for (let j = m - 1; j >= 0; j--) L[i][j] = want[i] === got[j] ? L[i + 1][j + 1] + 1 : Math.max(L[i + 1][j], L[i][j + 1]);
  const missing = [], added = [];
  let i = 0, j = 0;
  while (i < n && j < m) {
    if (want[i] === got[j]) { i++; j++; } else if (L[i + 1][j] >= L[i][j + 1]) missing.push(want[i++]); else added.push(got[j++]);
  }
  while (i < n) missing.push(want[i++]);
  while (j < m) added.push(got[j++]);
  return { missing, added };
}
