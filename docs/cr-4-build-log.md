# CR-4 build log (branch `cr-4-build`)

Builds the approved design (`handover/cr4-2026-12-01/design/cr4-build-design.md`, D-B1 to D-B9 all A) and the approved
mock-up v8 on top of `cr-4-three-tools` (PR #29). Nothing is pushed; no pull request is opened from this session.

## Plan

1. Copy as data: `docs/cr-4-copy/` holds the approved copy file, the kept live fields (`kept-live-fields.json`, the
   briefs' `live.json`) and the fixed texts (`fixed-texts.json`, source text and structure words from the mock-up).
   `tools/make-copy-json.mjs` turns them into `tests/cr4-copy.json`.
2. Checks first: C1 to C12 in `tests/cr4-build.spec.mjs`; the existing checks in the design's section 7 table rewritten
   in `tests/site.spec.mjs`. Commit, run against the unchanged pages, record the failing count.
3. Build page by page in the site's own design system (`site/styles.css`): the header (E, Tools disclosure), the main
   page, `/tools`, the three tool pages, the three prompt pages; header only on `/playbook`, `/advisory`, `/about`, 404.
4. `npm run check` until green. Screenshots of the eight pages at 1280px and 390px, light theme.

## Done

(kept up to date below, newest last)

- Branch cut from `cr-4-three-tools` (clean). Copy files committed; `tests/cr4-copy.json` generated.
- Checks written first: C1 to C12 in `tests/cr4-build.spec.mjs`; the existing checks of the design's section 7 table
  rewritten in `tests/site.spec.mjs`. Run against the unchanged pages (the first build, PR #29):
  **132 failed, 447 passed (579 tests).**
