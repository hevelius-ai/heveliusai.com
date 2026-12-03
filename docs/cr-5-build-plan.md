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

Changing an existing locked check is the owner's decision, recorded in the PR; none is planned.

## 5. Premortem

1. The page text drifts from the source while turning Markdown into HTML: CR5-2 compares word for word.
2. A long command in the skill text pushes a phone screen sideways: the layout checks run with every dropdown open.
3. An existing check trips over the new lists (the nine rules are counted as `#rules ol.steps`): the new lists have
   their own classes and sit outside `#rules`.
4. A check silently does not run, because closed dropdowns hide their text from it: the checks open every dropdown
   first, and one test fails unless each dropdown's text was read (more than 1,900 words each).
5. A sentence on the page stops being true ("to be published", "before then", "follows this page"): CR5-4 and 3a.

## 6. Parking list

- Copy buttons or downloadable `SKILL.md` files: not asked for (owner: "That's all I want to do").
- A Playbook menu in the header, separate skill pages: replaced by D1.

## 7. Log

- 2026-12-03 18:30 UTC: decisions recorded; sources copied (sha256 equal to the synced files); generator and mock-up
  built; the three dropdowns' words equal their sources (2590, 1963 and 3156 words).
