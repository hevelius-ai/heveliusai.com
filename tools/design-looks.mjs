// The looks half of the comparison between the approved mock-up and the build (engineering-build-loop 2.10; row RR):
// every displayed element on a page, with its size, place across, font, colours and, for a drawing, its markup. Read by
// tests/cr6-records.spec.mjs RR-4 from the mock-up (docs/cr-6-mockup/site/) and the build in the same browser, the same way
// on both, at each of LOOK_WIDTHS in light with every "more" section opened.
//
// pageLooks runs in the page. compareLooks pairs the two pages' elements by their path, tag, class and first words
// (their longest common sequence) and reports, for each pair, the properties that differ. A box that differs only in
// size or place because an element inside it differs is not reported again: the innermost difference names the
// change. Elements with no partner (their words changed) are the words comparison's (RR-3). Its limits: the place down
// the page is not compared (one taller paragraph moves everything below it); two widths (LOOK_WIDTHS), in light.
export const LOOK_WIDTHS = [[1440, 900], [390, 844]];
export function pageLooks() {
  for (const d of document.querySelectorAll("details")) d.open = true;
  const out = [];
  const walk = (el, path, parent) => {
    const cs = getComputedStyle(el);
    if (cs.display === "none") return;
    const r = el.getBoundingClientRect();
    const tag = el.tagName.toLowerCase();
    const text = (el.textContent || "").replace(/\s+/g, " ").trim().slice(0, 40);
    const item = { key: `${path}/${tag}.${[...el.classList].join(".")} "${text}"`, parent,
      w: Math.round(r.width), h: Math.round(r.height), x: Math.round(r.left),
      font: `${cs.fontFamily.split(",")[0]} ${cs.fontSize} ${cs.fontWeight} ${cs.lineHeight}`, color: cs.color, bg: cs.backgroundColor };
    // The mock-up's script shows A2 by writing each drawing word's size on it (data-base and style="font-size: ..."); its
    // own note says the build sets those sizes in the stylesheet instead, so those two attributes are set aside. The
    // sizes themselves are held by the A2 checks (every word 16px or more on screen).
    if (tag === "svg") item.markup = el.outerHTML.replace(/ data-base="[^"]*"/g, "").replace(/ style="font-size: [^"]*"/g, "").replace(/\s+/g, " ");
    const me = out.push(item) - 1;
    if (tag === "svg") return;
    for (const c of el.children) walk(c, `${path}/${tag}`, me);
  };
  walk(document.body, "", -1);
  return out;
}

const PROPS = ["w", "h", "x", "font", "color", "bg", "markup"];
const PLACE = ["w", "h", "x"];
export function compareLooks(want, got) {
  const n = want.length, m = got.length, L = Array.from({ length: n + 1 }, () => new Int32Array(m + 1));
  for (let i = n - 1; i >= 0; i--) for (let j = m - 1; j >= 0; j--) L[i][j] = want[i].key === got[j].key ? L[i + 1][j + 1] + 1 : Math.max(L[i + 1][j], L[i][j + 1]);
  const diffs = new Map();
  for (let i = 0, j = 0; i < n && j < m;) {
    if (want[i].key === got[j].key) {
      const a = want[i], b = got[j];
      const props = PROPS.filter((p) => (PLACE.includes(p) ? Math.abs(a[p] - b[p]) > 1 : (a[p] || "") !== (b[p] || "")));
      if (props.length) diffs.set(i, { key: a.key, props, want: Object.fromEntries(props.map((p) => [p, a[p]])), got: Object.fromEntries(props.map((p) => [p, b[p]])) });
      i++; j++;
    } else if (L[i + 1][j] >= L[i][j + 1]) i++; else j++;
  }
  // A box with only size or place differences, holding another difference, is left out.
  const holds = new Set();
  for (const i of diffs.keys()) for (let p = want[i].parent; p >= 0; p = want[p].parent) holds.add(p);
  return [...diffs].filter(([i, d]) => !(holds.has(i) && d.props.every((p) => PLACE.includes(p)))).map(([, d]) => d);
}
