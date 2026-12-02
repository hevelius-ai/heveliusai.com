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
- `npm run check`: html-validate clean; Playwright **578 passed, 1 failed** (579 tests).

## Still failing (reported, not hidden)

- **E2-S1-1 / E1-S1-1** (the opening's sentence within the first screen at 320 × 568): the mission (`.lede`) ends at
  716px. Header with two rows of links 183px, eyebrow 5 lines (16px minimum, capitals), headline 4 lines, mission
  7 lines. The design (section 7) foresaw this: "If it fails, the build reports it and does not hide the text."
  Needs the owner's decision (for example a shorter eyebrow on phones, or accept and rewrite the check).

## Departures from the mock-up or design, and why

1. `/aschecked` S3: the h2 was kept as "Your project checks"; changed to "How it works" by the owner on 2 Dec 2026 (B2) (live, owner's late wording held by a CR-3 check); the label is
   "How it works". The mock-up's h2 is "How it works".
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
10. Links the mock-up left as "#": T6 "See it" → the first record's folder, asbuild-in-practice.md, KNOWN-ISSUES.md and
    (s4) `/aschecked`; the three thread cards → asrecorded #5, #7 and record.md; M5 "The notes" → asbuild-in-practice.md;
    T9 READMEs (the AsBuild README link is new on the reviewed list); "Start with a conversation" and the M8 advisory
    button → the contact band; `/asbuild-prompt` "The terminal command (the tested route)" → the command on the page.
11. Structured data names only visible text: `/asrecorded`'s description is the first sentence of its approved lede;
    the prompt pages' breadcrumb names are their approved headlines. Page titles and descriptions are kept from PR #29.
