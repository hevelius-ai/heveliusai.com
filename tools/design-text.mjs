// Shared by tools/make-design-text.mjs (the approved mock-up) and tests/cr6-records.spec.mjs RR-3 (the built site): the
// words a visitor sees on each page, read the same way on both: words and their order, line by line as the page lays
// them out at 1440 px in light. Looks (sizes, places, fonts, colours, drawings' markup) are compared by
// tools/design-looks.mjs (RR-4).
export const PAGES = ["/", "/advisory", "/about", "/tools", "/playbook", "/asbuild", "/asbuild-technical", "/asbuild-prompt",
  "/aschecked", "/aschecked-technical", "/aschecked-prompt", "/asrecorded", "/asrecorded-technical", "/asrecorded-prompt", "/404"];
// The mock-up as approved: Option B on /playbook and decision A2's 16px option, as the owner was shown them (see
// tools/make-design-text.mjs).
export const QUERY = "?pb=b&a2=16";
export const VIEWPORT = { width: 1440, height: 900 };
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
