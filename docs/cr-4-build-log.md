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
- Built: header E on all twelve pages; the eight CR-4 pages from the approved copy, the kept live fields and the fixed
  texts, section by section as the mock-up generator orders them, in the site's own classes (new parts at the end of
  `site/styles.css`). Prompts and commands byte for byte from `docs/cr-4-sources/` (CR4-9 green).
- Check mechanics corrected after the first run on the built pages (separate commit; nothing loosened).
- `npm run check` then: html-validate clean; Playwright 578 passed, 1 failed (579 tests): E2-S1-1 / E1-S1-1, the
  mission ending at 716px on a 320 × 568 phone, as the design foresaw. The owner accepted it (B1, 2 Dec 2026): the
  check now holds the headline whole on the first screen, before the mark (commit 85e0226).
- Independent review of the build (2 Dec 2026): CHANGES NEEDED, no HIGH. Taken in, one small commit each:
  1. /tools T4 cards three across from 1024px (a rule order bug); C4 holds it.
  2. Data tables become cards under 640px (T5, T9, the patterns, the prompt pages' tables); every scroll box is a
     named `<section>` region; E2-S2-4 again asserts that no table box scrolls at 320px and 200% text.
  3. The main ring sits above the list from 720px and beside it only from 1280px, so every word is 13px or more;
     /asrecorded's wide ring is larger in its own figure; C8 asserts both, and the list's order.
  4. C5 strips every approved entry from the text and asserts no digit is left.
  5. /aschecked-prompt: "Fingerprint: SHA-256 begins 25986c019f1f, taken with Windows line endings." (fact sheet F-B7).
  6. The AsBuild and AsChecked word rules read all of /tools' main text (minus T7's denial).
  7. C6's general rule also runs on each raw page file.
  8. The S5 prompt step's "when it matters" is text in the HTML, held by C3 and C9 (549 copy entries).
  9. /tools T3: the steps stack with a down arrow on phones.
  10. Repeated link words with different targets carry labels that start with those words.
  11. The dots' second group is a half-filled ring.
  12. This log.
  13. C8 covers D1 and D6 on /tools.
  Item 14 (a copy button for commands; the Tools level in breadcrumbs) is parked.
- `npm run check` now: html-validate clean; Playwright **585 passed** (585 tests). Green.

## Departures from the mock-up or design, and why

1. `/aschecked` S3: the build first kept the live h2 "Your project checks" (held by a CR-3 check). The owner chose
   the mock-up's "How it works" on 2 Dec 2026 (B2); the page and the check follow. No departure remains.
2. `/asrecorded` ring: the phone drawing gains the wide drawing's line "GitHub's history." so both carry the same
   words (C8, www-building graphics rule). drawings.js had it on the wide drawing only.
3. Main hero: on phones the mark plate follows the headline and mission (the mock-up put it first), to keep the
   E2-S1-1 order. Its text alternative is the mock-up's ("The Hevelius mark: …"); E2-S1-1 and E3-S1-1 now look for
   "Hevelius mark" instead of "Hevelius emblem".
4. `/asrecorded-prompt` PX: "The full prompt" disclosure is open by default (CR4-11 needs its Copy prompt button visible).
5. The cards in the two openings (main M1, hub T1) title with a bold line, not an h3, so headings stay in order.
6. Tool pages S2 use the site's side layout (heading left, all paragraphs right).
7. `/aschecked` S4 keeps the live illustration word for word, including its last line, which the mock-up shortened.
8. Labels set in capitals and every text at 16px or more (site rules); the mock-up used 12.5px labels.
9. Cards sit three across from 1024px (not 832px) so a phone held sideways at 200% text keeps one per row.
   The main page's ring sits beside its list only from 1280px (above it from 720px), to keep its words at 13px.
10. Links the mock-up left as "#": T6 "See it" → the first record's folder, asbuild-in-practice.md, KNOWN-ISSUES.md and
    (s4) `/aschecked`; the three thread cards → asrecorded #5, #7 and record.md; M5 "The notes" → asbuild-in-practice.md;
    T9 READMEs (the AsBuild README link is new on the reviewed list); "Start with a conversation" and the M8 advisory
    button → the contact band; `/asbuild-prompt` "The terminal command (the tested route)" → the command on the page.
    The owner confirmed every one of these targets (B3, 2 Dec 2026).
11. Structured data names only visible text: `/asrecorded`'s description is the first sentence of its approved lede;
    the prompt pages' breadcrumb names are their approved headlines. Page titles and descriptions are kept from PR #29.
