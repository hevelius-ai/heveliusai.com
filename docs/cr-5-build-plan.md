# CR-5 build plan: the three skills in full on /playbook

Source: the owner's PDF "The Hevelius playbook: three skills for building with AI agents" (17 pages, skill text as
updated on 3 December 2026). Branch `claude/practical-allen-7yoa6i`. Times UTC.

## 1. Owner's decisions (3 Dec 2026, about 18:00 to 18:30)

| Id | Decision | Note |
| --- | --- | --- |
| D0 | D0-1: build, in the existing site | The no-code option (link the PDF) was offered: no in-page reading, weaker for accessibility |
| D1 | On `/playbook`, after "The three skills / Get them": one new section, "How they work together", exactly as in the PDF and fitted to the site; then one dropdown per skill, each holding exactly that skill's PDF content | No header menu change, no new pages ("That's all I want to do") |
| D1-2 | 2B: the PDF's table "The nine rules and where each one lives" goes in the same section, below "How they work together" | |
| D2 | The skill text is the synced `SKILL.md` of each skill, copied byte for byte to `docs/cr-5-sources/` | Their text matches the PDF's word for word (checked 3 Dec; the only differences are PDF extraction artefacts: emoji drawn as images, code spacing) |
| W1 | The `www-building` skill is not used for CR-5 (owner: "discard www-building skills just use other skills") | `engineering-playbook`, `engineering-build-loop` and `user-walkthrough-qa` apply |
| 3a | Each skill's Length line ends "The whole text follows." in place of the PDF's "The whole text follows this page." | On a web page there is no next page |
| 3b | "Get them" text: the owner's wording, "The whole text of each skill is available under dropdown sections, if you want sill formated and ready for a Claude use contact us under contact@heveliu... or something like that" | Proposed text in section 3, for the owner's yes with the design |
| 3c | Eyebrow "Three skills for Claude Code · to be published" becomes "Three skills for Claude Code" | |
| 3d | "Skill text as updated on 3 December 2026." goes under the three dropdowns | |
| QA | Walkthrough: Fable 5.2 (`claude-fable-5-2`), high effort, $10 cap | |
| H1 | H1-A (3 Dec 2026): check C11 opens `/playbook`'s dropdowns and leaves out only the quoted skill text, as the prompt boxes are in CR4-10 | Changes a locked check; recorded in the PR |
| M3 | Keep the lede, description, share description and structured data as they are ("three skills that an agent loads at the start of every session") | Owner: "no changes, keep the way it is" |
| Design | Approved ("design yes", 3 Dec 2026) | |

Reviewer (2.5): Fable 5.2 at high effort, as in CR-4; the builder is Opus 5.5.

## 2. Done (1.2)

1. `/playbook` has, after "The three skills / Get them", a section "How they work together" with the PDF's three
   steps and its nine-rules table, word for word.
2. Below them, three closed dropdowns, one per skill, each holding that skill's PDF content word for word (overview,
   when it is loaded, length, what it covers, and the whole skill with its name and description); a test holds each
   one equal to `docs/cr-5-sources/`.
3. `npm run check` is green in CI at every width and in both themes, the independent review says APPROVE, and the
   walkthrough finds no blocker.

Budget: 6 agent hours (design and mock-up 1, build 3, review and walkthrough 2), about 1 owner hour, 1 calendar day.
Hard stop: 9 agent hours. Walkthrough cap $10.

## 3. Design

Only `/playbook` changes. The header, the other pages, the sitemap's page list and the share images stay as they are
(the sitemap's `lastmod` for `/playbook` moves to the merge day).

| Where | Current text | New text |
| --- | --- | --- |
| Eyebrow (3c) | Three skills for Claude Code · to be published | Three skills for Claude Code |
| "Get them" (3b) | The three skills will be published on GitHub, free to use. Write to contact@heveliusai.com if you want them before then. | The whole text of each skill is in the sections below. If you want the skills as files, formatted and ready to use with Claude, write to contact@heveliusai.com. |
| New section, after "The skills", before "Limits" | (none) | Label "In full"; heading "How they work together"; the PDF's three steps; "The nine rules and where each one lives" with its nine rows and note; three dropdowns; "Skill text as updated on 3 December 2026." |

Each dropdown (closed by default) shows, in its summary, the PDF's eyebrow ("Skill 1 of 3 · Part 1 of 2", drawn in
capitals as in the PDF), the skill's name and its subtitle. Open, it shows the PDF's pages for that skill in order:
the intro paragraph; the box "When it is loaded / Length"; "What it covers" with its eight items; "<name>: the whole
skill" with the name and description box; then the skill's text, set out as in the PDF (headings, numbered lists,
nested bullets, the quoted brief, the two walker-rules marker lines shown as code).

How it is made: `tools/make-playbook-skills.mjs` writes the section between two marker lines in
`site/playbook.html` from `docs/cr-5-sources/` (the three `SKILL.md` files and `pdf-overview.json`, the PDF's overview
text). The page stays plain HTML and CSS; the dropdowns are `<details>` and work without a script. Styles: a short
CR-5 block at the end of `site/styles.css`, using the existing tokens, so dark mode follows the system.

Mock-up: built from the current site with the generator, screenshots at 1280 (light and dark), 390 and 320 wide,
closed and open. Nothing scrolls sideways with every dropdown open, at 320px included.

## 4. Checks to write first (each seen failing before the change)

- CR5-1: the new section comes after "The skills" and before "Limits"; its three steps and nine rows match
  `pdf-overview.json` word for word.
- CR5-2: three dropdowns, closed by default, in order; each one, opened, shows its overview and "What it covers" as in
  `pdf-overview.json`, and its whole-skill text equal, word for word, to its `docs/cr-5-sources/*.md` (front matter
  shown as name and description).
- CR5-3: the dropdowns open and close by keyboard and work with scripts off.
- CR5-4: the eyebrow, the "Get them" sentence and the "Skill text as updated" line are the agreed words; "to be
  published" and "before then" are gone from the page.
- CR5-5: each Length figure is within 1% of the source file's word count.
- CR5-6: the generator's output equals what is in `site/playbook.html` (the page was not edited by hand).
- The existing per-page checks (layout at 15 widths, both themes, accessibility scan, contrast, word rules) run on
  `/playbook` with every dropdown open; a check confirms the dropdowns' text was read.

Changing an existing locked check is the owner's decision, recorded in the PR: one was made, C11 (H1-A, section 1).

## 5. Premortem

1. The page text drifts from the source while turning Markdown into HTML: CR5-2 compares word for word.
2. A long command in the skill text pushes a phone screen sideways: the layout checks run with every dropdown open.
3. An existing check trips over the new lists (the nine rules are counted as `#rules ol.steps`): the new lists have
   their own classes and sit outside `#rules`.
4. A check silently does not run, because closed dropdowns hide their text from it: the checks open every dropdown
   first, and one test fails unless each dropdown's text was read (more than 1,900 words each).
5. A sentence on the page stops being true ("to be published", "before then", "follows this page"): CR5-4 and 3a.

## 6. Design review, round 1 (Fable 5.2, high, fresh read-only session, 3 Dec 2026 18:34 to 18:41 UTC)

CHANGES NEEDED: 1 HIGH, 5 MEDIUM, 3 LOW, 0 PARKED. Triage: every blocking finding confirmed.

| Id | Grade | Finding | Done |
| --- | --- | --- | --- |
| H1 | HIGH | Check C11 (`tests/cr4-build.spec.mjs`: commands only on the prompt pages) is contradicted: the skill text holds commands (`claude -p ...`, `gh pr edit <n> --base main`, `reset --hard`). C11 stays green only because it reads the page with the dropdowns closed (proved: its pattern matches once they are open) | Owner decision (changing a locked check) |
| M1 | MEDIUM | The generator restarted a numbered list after every item with bullets (section 1 was six lists) | Fixed; CR5-2 now checks each section is one list (18 and 4; 10; 7, 14 and 7 items) and no `start` attribute |
| M2 | MEDIUM | 1.13's paragraph "Times in the control file ..." fell outside the list | Fixed: it sits inside item 13, after its two bullets (CR5-2 checks it) |
| M3 | MEDIUM | The lede, page description, share description and structured data say "three skills that an agent loads at the start of every session"; the new section says skill 2 loads before any design or story and skill 3 at release | Owner decision (wording) |
| M4 | MEDIUM | Nothing ties `pdf-overview.json` to the PDF, which is not in the repository | Stated limit: the file was typed from the PDF's text, compared by hand by the builder and by the reviewer (equal apart from 3a); the PDF stays the owner's file |
| M5 | MEDIUM | The existing per-page checks run with the dropdowns closed; CR5-7 covered 9 widths | CR5-7 now runs all 15 sizes and the three 200% text sizes with every dropdown open |
| L1 | LOW | The table's first header cell carries a hidden "Number" (the PDF's is empty) | Kept, for screen readers; recorded here |
| L2 | LOW | The table note's "in this document" reads as written for the PDF | Owner's choice; kept word for word unless the owner asks |
| L3 | LOW | The test's header comment overstated its independence from the generator | Fixed |

Not verified by the reviewer, checked since: the page weight with the section is 266 KB uncompressed (limit 400 KB).
CR5-5 counts the file's words as the PDF's Length figures do (2,635, 1,996 and 3,202 against "about 2,640, 2,000 and
3,200"); the visible words are 2,590, 1,963 and 3,156.

## 7. Parking list

- `REQUIREMENTS.md` lines from before CR-5 ("the six pages", "seven links", the Menu button; no CR-4 section, so C11 is
  defined only in `tests/cr4-build.spec.mjs`): code review round 1, PARKED. Not designed, not reviewed, not built.

- Copy buttons or downloadable `SKILL.md` files: not asked for (owner: "That's all I want to do").
- A Playbook menu in the header, separate skill pages: replaced by D1.

## 8. Log

- 2026-12-03 18:30 UTC: decisions recorded; sources copied (sha256 equal to the synced files); generator and mock-up
  built; the three dropdowns' words equal their sources (2590, 1963 and 3156 words).
- 2026-12-03 18:41 UTC: design review round 1, CHANGES NEEDED (1 HIGH, 5 MEDIUM, 3 LOW); M1, M2, M5 and L3 fixed, M4
  a stated limit; H1 and M3 wait for the owner.
- 2026-12-03: owner: H1-A, M3 kept, design yes. Built (c65b6bd). First full run: 12 failures, 2 of them the known
  layout-shift checks on /aschecked and /aschecked-prompt (failing here before the change, green in CI). The other 10,
  all in the new code, fixed: the table's scroll box takes an `aria-label` (the site's rule); the new grids take the
  site's `minmax(0, 1fr)` track (200% text at 320px); the summary heading keeps the site's sub-heading weight, and the
  quoted brief and the table's second column keep the body colour (one look across all pages); CR5-4 found the "Get
  them" paragraph in the wrong place (a fault in the test's locator, not in the page; the criterion is unchanged).
- 2026-12-03 19:15 UTC: code review round 1 (Fable 5.2, high, fresh read-only session on d90c04c): APPROVE, 0 HIGH,
  0 MEDIUM, 4 LOW, 1 PARKED. Taken: L3 (the sources README now says how a skill is replaced), L4 (this plan's line on
  locked checks). Not taken (low): L1 (the dropdown's "+" and "-" are read with its name, as the header's Tools menu's
  arrow is), L2 (the two italic phrases are slanted by the browser: the site has no italic font face). PARKED: one line
  on the parking list. CI on d90c04c: checks green.
- 2026-12-03 19:16 to 19:23 UTC: walkthrough (Fable 5.2, high, fresh session with no code, on 1874324): INCOMPLETE, 22
  rows: 17 PASS, 0 FAIL, 3 NOT CHECKED (install, CR5-6, the accessibility scan: they need the repository, and CI checks
  them), 1 NOT VISIBLE (CR5-5: it counts the source files), 1 UNCLEAR (CR5-7's "wiring words"); 0 HIGH, 0 MEDIUM, 3 LOW.
  No blocker. Taken: F1 (REQUIREMENTS.md's CR5-7 line now lists the words). Not taken (low): F2 (the Length figures
  count the files, as the PDF's do, and say "about"), F3 (at 200% text on a 320 px screen, words in the deepest nested
  list break, and the nine-rules table scrolls inside its own box; nothing is cut off).
- 2026-12-03 19:27 UTC: PR #35 merged (d7ab4b7); deploy green 19:31. Live smoke test (publish checklist step 9): every page
  200 on HTTPS, `http://` and `www` redirect with 301, gzip, the release's stylesheet, key file and `robots.txt` served;
  the live `/playbook` equals main's file apart from the deploy's version tags.
- 2026-12-03, after going live: owner: remove the "In full" label above "How they work together". Done in the
  generator; the section keeps the hairline that opens every section (CR5-4 checks both). Full suite: 612 passed, the
  2 known layout-shift failures.
