# CR-6 build plan (draft for the owner): heveliusai.com re-design and tool-page depth

Draft, 3 December 2026. Sources: `cr-6-handover.md`, `cr-6-redesign-spec.md` and `sources\` in this folder. Builder:
Opus 5.5. Skills: `engineering-playbook`, `engineering-build-loop`, `user-walkthrough-qa` (and `www-building` only if
the owner says so, see W1). Times UTC in records.

Nothing is built and nothing is changed in any repository until the owner answers section 3. Once answered, this file
moves to `docs/cr-6-build-plan.md` on the S1 branch, beside the handover and the spec (the handover's first step), and
from then on it is the control file: decisions, merge order, open items, log.

## 1. What I checked before writing this

- The spec was written against `2cbfc72`. That is `origin/main` today (PR #36, CR-5). My local `main` was 9 commits
  behind; it is now fast-forwarded to `2cbfc72`. No open pull requests.
- Site: 12 pages in `site/`, header and footer identical on each. Tests: `tests/site.spec.mjs`,
  `tests/cr4-build.spec.mjs`, `tests/cr5-playbook.spec.mjs`, copy held by `tests/cr4-copy.json`.
- Spec numbers I re-measured: `emblem.svg` is 252,086 bytes (matches). "once public" appears on 4 pages (matches C5).
- D4's meaning, from `hevelius-ai/asrecorded` `docs/asbuild-in-practice.md` (read-only): the four build pull requests
  got PROVEN at 6 + 3 + 3 + 4 = 16 heads. So "16 heads" means the 16 pushed versions AsBuild judged. The spec's default
  reading is right.
- No project skill or `CLAUDE.md` exists for this repository. CR-5 used its build plan as the record; I do the same.

## 2. "Done" and budget

"Done" (handover section 2, unchanged):

1. On the homepage, a visitor sees what the company does and a button inside the first screen, at 1024 x 768 and at
   375 x 812, and the Advisory heading starts inside the second screen.
2. Each tool has an overview with a real output and a copyable quickstart, and a "Technical detail" page with its
   parts, rules, protections, limits and evidence, reached from the pill row.
3. `npm run check` is green, every page stays under 400 KB, and every sentence on the site is true on the day of the
   merge.

Proposed budget (the owner sets it, decision B):

| Story | Agent hours | Notes |
| --- | --- | --- |
| Set-up: copy docs, decisions recorded, spec design review | 2 | One Fable review of the whole spec before S1 |
| S1 Header | 3 | 12 pages, phone layout, 3 test files |
| S2 Homepage opening | 3 | Navy band, emblem, buttons |
| S3 Homepage order | 4 | Biggest homepage change; moves `#fit` to `/tools` |
| S4 Contact label, correctness sweep | 3 | 10 sweep items, all pages |
| S5 Rhythm and type | 3 | Site-wide CSS; consistency checks |
| S6 Advisory, About, footer, booking, links | 4 | Draft Q&A answers for the owner |
| S7 Copy button, third pill | 2 | `site.js`, 9 pages |
| S8 AsBuild technical page | 5 | The template for S9 and S10 |
| S9 AsChecked technical page | 4 | |
| S10 AsRecorded technical page | 4 | |
| Walkthrough and close | 2 | |
| **Total (S1 to S10)** | **39** | S11 and S12 are not in this figure (section 3, W2 and S12) |

Owner time: about 4 hours (decisions, one look at screenshots per story, 10 merges, own try). Calendar: 5 working
days. Proposed hard stop: 50 agent hours. If time runs short, the handover's own cut applies: ship S1 to S4 and S8, and
park the rest.

## 3a. Decided (owner, 3 Dec 2026)

| Id | Decision |
| --- | --- |
| D0 | D0-1: build |
| W1 | W1-A: no `www-building` picker or briefs; the spec is the design; its truth rules and full-text wording questions stay |
| W2 | W2-A: S11 parked; the tool repositories are only read |
| W3 | W3-A: "Home" stays visible on phones; measure the header against 110 px at 375 px |
| B | Budget ok as proposed (39 agent hours for S1 to S10, hard stop 50) — to be re-agreed for the mock-up, section 3b |
| Gate | **Nothing is built until the owner approves the final design, and the owner sees a full mock-up before that approval.** No branch, commit or pull request in the site repository before then. |

| D1 | D1-M: the mock-up shows both (detailed emblem / simplified mark, each on the navy band); decided on the mock-up |
| D2 | D2-A: no price, no durations |
| D3 | D3-A: keep "We reply by email." |
| D4 | D4-B: "AsBuild said PROVEN on all 16 versions of its four builds that it judged." |
| D5 | D5-A: no booking link |
| D6 | D6-M: the mock-up shows both label fonts; decided on the mock-up |
| D7 | D7-B: account names replaced by their role ("an agent account", "the owner's account") |
| D8 | D8-A: link to the reviewed copies in `docs/cr-4-sources/` |
| D9 | D9-B: footer company line unchanged |
| M | Mock-up budget ok: total now about 45 agent hours (was 39), hard stop 56 (was 50) |
| Small | Not answered: the five smaller inputs take their defaults by the rule in section 3 ("Anything not answered takes the default shown"; approvals audit 1, F6) |

Decided 3 Dec 2026 by the owner in chat.

## 3b. Design gate: the full mock-up

- **What it is.** A complete copy of the site with every CR-6 change in place (S1 to S10, with the owner's D1 to D9
  answers), in a design folder outside the repository (`Desktop\Hevelius\cr6-2026-12-03\mockup\`). Not a branch, not
  a pull request, not published to heveliusai.com.
- **What the owner sees.** Every page, viewable in the browser pane, plus screenshots at 1440, 1024 and 375 wide in
  light and dark; the measured numbers ("done" line 1, header height, homepage height, page weights); a list of every
  changed text, old and new in full; the filled `[[REPO: ...]]` facts with their sources.
- **Then.** An independent design review of the mock-up (Fable 5.2, high, fresh read-only session); findings fixed;
  the owner approves the final design. Only then does S1 start, and each story's pull request carries over the
  approved mock-up's pages for that story, with its checks written first.
- **Cost.** About 12 agent hours. The build then reuses the mock-up's pages, saving about 6. Total was 39 agent hours,
  now about 45; hard stop was 50, proposed 56. This is more than the usual design time box (a fifth of the build), so
  it needs the owner's yes.

## 3. 🔴 Decisions for the owner (D0, W1 to W3 and B answered: see 3a)

Answer in one line, for example: `D0-1, W1-B, W2-A, W3-A, B ok, D1 yes, D2 default, ... D9 yes`. Anything not answered
takes the default shown.

**D0. Build or no-code (asked once per release).** The no-code option would be to publish the spec's tool-page texts as
documents in the repository and link them, and leave the homepage as it is. It covers none of "done" line 1 and only
part of line 2 (no pill row, no copy button). Cost about 3 hours. The build covers all three lines for about 39 hours.
D0-1 build / D0-2 no-code. Lean: **D0-1 build**.

**W1. Which process.** The memory from CR-4 says site work follows `www-building` fully (research, a structure picker,
the owner writes the copy from briefs). For CR-5 you set that aside ("just use other skills"), and today you named
the same three skills. CR-6's spec already fixes the structure and most words, and much of its copy is taken from your
product documents.
- W1-A: no `www-building` steps 1 to 5. The spec is the design. Keep its truth rules: every number checked against its
  source before publishing, and wording questions shown with the full current and new text.
- W1-B: run `www-building` fully (picker and briefs per page) before building. Adds about 8 to 12 hours and moves the
  first PR by 2 to 3 days.
- Lean: **W1-A**. Either way you see screenshots of every story before its pull request (your 1 Dec rule: never ship a
  design you have not seen).

**W2. S11, the one-line links in the tool READMEs.** Your rule of 29 Nov: AsBuild, AsChecked and AsRecorded are
finalized; nothing is added to them without your approval of that exact change. S11 opens one pull request in each
of `asbuild`, `aschecked`, `asrecorded` (and checks `asbuild-demo`, `asbuild-demo-ts`).
- W2-A: park S11. I only read those repositories. Default.
- W2-B: approve S11 now. I would still show you each README line before opening anything.
- Lean: **W2-A**.

**W3. "Home" hidden on phones (spec C2).** The spec hides the "Home" link below 40 rem. Your 1 Dec rule: the phone
shows the same content as desktop, nothing hidden. Hiding it also breaks two checks the spec does not name as changes
(`tests/site.spec.mjs` line 1619, "all six links on screen"; the header list in `tests/cr4-build.spec.mjs`).
- W3-A: keep "Home" visible on phones; row two becomes Home, Advisory, Tools, Playbook, About. I measure whether the
  header still fits in 110 px at 375 px. If it does not, I bring you the measured height and two layouts.
- W3-B: hide "Home" on phones as the spec says, and approve changing those two checks.
- Lean: **W3-A**.

**B. Budget.** 39 agent hours for S1 to S10, hard stop 50; about 4 owner hours; 5 working days. Reply "B ok" or your
figures.

**The nine decisions from the handover** (each with its default; my lean in brackets):

| Id | Question | Default | Lean |
| --- | --- | --- | --- |
| D1 | Replace the simplified mark in the homepage opening with the detailed emblem on a navy band? | Yes | Yes |
| D2 | `/advisory`: a price, a "from" figure or durations? | No price, no durations | Default |
| D3 | Reply time in the contact band | Keep "We reply by email." | Default, unless you will keep a time every time |
| D4 | Plain words for "PROVEN at all 16 heads" | Leave as it is | Reword (see below) |
| D5 | "Book a 30-minute call" link, and to which address? | Leave out | Default unless you have a booking page |
| D6 | Labels from IBM Plex Mono to IBM Plex Sans 600, uppercase, site-wide | Leave as they are | Yes |
| D7 | Show the two GitHub account names in the sample record rows | Show them | Default (the record is public) |
| D8 | Link the three prompt-results documents in this repository, or publish them in the product repos | Link here | Default (also keeps W2) |
| D9 | Footer: "Hevelius AI Group LLC, Naples, Florida, USA." | Leave as it is | Yes, if Naples is correct |

D4 in full. The bullet now:

> AsRecorded was built with AsBuild: PROVEN at all 16 heads of its four builds. The independent review still found
> real defects after one of them. The notes

D4-A (spec default):

> AsRecorded was built with AsBuild: AsBuild said PROVEN on every one of the 16 pushed versions of its four builds.
> The independent review still found real defects after one of them. The notes

D4-B (more exact: one pushed commit, a8e2d6d, was never judged because it went up with two later commits):

> AsRecorded was built with AsBuild: AsBuild said PROVEN on all 16 versions of its four builds that it judged. The
> independent review still found real defects after one of them. The notes

Lean: **D4-B**; source: `asbuild-in-practice.md` lines 22 to 37 (6 + 3 + 3 + 4 heads).

**The smaller owner inputs** (default used until you answer):

| Where | Question | Default |
| --- | --- | --- |
| Handover 3 | Copy the four product PDFs into `docs/cr-6-sources/` of the public repository? | No |
| C8.1 | One sentence: who the advisory is for, and who it is not for | Leave out |
| C8.2 | Is the first call free, and how long? | Say only "and arrange a first call" |
| C9 | Years for each career entry on `/about`, matching LinkedIn exactly | Leave out |
| T-AB | Offer the AsBuild product description PDF as a download? | No |

## 4. How every story runs

The same loop for S1 to S10, one branch and one pull request per story, in the handover's order, one at a time
(every story touches the shared header or footer or `styles.css`, so parallel tracks would collide):

1. Branch from `main` (`cr-6/s<n>-<short-name>`). Fill the story's `[[REPO: ...]]` items by reading the named file or
   repository read-only; record each with the commit or tag read.
2. Write the story's checks first (spec section 7 ids, plus any the story needs), run them, and record that they fail.
   Change only the existing checks the spec names for that story; any other check change is your decision.
3. Build. Local: `npm run validate`, the tests for the changed pages, then `npm run check` in full.
4. Screenshots for you: 1440, 1024 and 375 wide, light and dark, of every changed page.
5. Independent review: Fable 5.2 at high effort, in a fresh read-only session, briefed with the checklist, the scope,
   the decisions and the known issues, nothing about what was hard. At most three rounds; HIGH and MEDIUM block.
6. Pull request: what changed, the checks changed and why, the placeholders filled and from where, the measured
   numbers, the review rounds, "Found, not fixed". CI is the verdict. You merge.
7. After the merge: `docs/publish-checklist.md`, `lastmod` for every changed page, the live page on a phone and a
   desktop in both schemes, branch deleted, this file updated.

Every number on a new page is checked against its named source on merge day (the spec names the source for each
table). Where a product document and the repository on `main` disagree, the repository wins and I report the
difference to you rather than choosing silently.

## 5. The stories

| # | Story | Spec | Checks added (spec 7) | Existing checks changed (named in the spec) |
| --- | --- | --- | --- | --- |
| S1 | Header: Home, new order, Contact button, compact phone layout | C2 | CR6-3 | CR3-2 header list (`site.spec.mjs` NAV_TEXT and NAV_ITEMS; `cr4-build.spec.mjs` ITEMS) |
| S2 | Homepage opening: navy band, emblem, lede, two buttons | C1 | CR6-1, CR6-2 | E2-S1-1, E3-S1-1, CR-4 copy (eyebrow, lede, "Talk to us"), opening consistency |
| S3 | Homepage order: Advisory second with founder strip, compact Tools, `#fit` to `/tools`, `#paths` out, D4 | C3 | CR6-4 | CR-4 copy for the homepage |
| S4 | One contact label; correctness sweep (10 items) | C4, C5 | CR6-5, CR6-6 | CR-4 copy where labels change |
| S5 | Section rhythm and type, site-wide | C6, C7 | (consistency checks) | Consistency: labels, `h3`, section padding |
| S6 | `/advisory`, `/about`, footer links, booking link, link hygiene | C8 to C11, C13 | footer links on all pages | none expected |
| S7 | Copy button for every `pre.cmd`; third pill on the tool families | 6.1 | CR6-7 (two-pill form until S8 to S10), CR6-9 | none |
| S8 | AsBuild overview changes and `/asbuild-technical` | T-AB | CR6-8, CR6-10 | CR-4 copy for `/asbuild` |
| S9 | AsChecked overview changes and `/aschecked-technical` | T-AC | CR6-8 | CR-4 copy for `/aschecked` |
| S10 | AsRecorded overview changes and `/asrecorded-technical` | T-AR | CR6-8 | CR-4 copy for `/asrecorded` |
| S11 | One-line links in the tool READMEs | C12 | in those repos | parked unless W2-B |
| S12 | `favicon.ico`, `security.txt`, AVIF photo, `docs/design.md` | C14, C15 | | only with your yes; not in the budget |
| S13 | `/playbook`'s three phases as page text (Option B, approved 4 Dec, built late); A2 checked site-wide (PR #49) | decisions PB, A2, S13-1 | the S13 checks, A2 site-wide | E5-S2-6, CR3-9, M3, the CR-3 late-wording check; the S8 to S10 16px bound |
| WT-fixes | The release walkthrough's fixes (PR #47) | decisions WT, WF-1, WF-2 | CR5-8 | CR6-4, CR6-2, C6, CR5-5's data |
| FU | Follow-ups: `/tools` names the accounts by role, CR5-6 fixed, the "Technical detail:" line, the last records in `docs/` (PR #48) | decisions FU, TL-1, P2, CL | D7 on `/tools`, TL-1A | CR5-6, the CR-4 copy list (531) |
| SK | `/playbook`'s skill text in sync with the owner's skills (PR #50) | decision SK | none | CR5-8's hashes |
| RR | The records follow the skills as updated on 5 Dec 2026: decision ids and homes, the records check, the design comparison, the approvals audit | decision RR | RR-1, RR-2, the design comparison | none |
| DP | The deploy tries once more by itself after a GitHub Pages failure (PR on cr-6/deploy-retry) | decision DP | DP-1, the deploy job's shape | none |
| CR7 | AsChecked's quick-check prompt version 2 on the site; version 1's claims labelled (PR on cr-7/prompt-v2) | decision CR7 | CR7-1 to CR7-4 | the CR-4 copy list, the AsChecked prompt and technical-page words checks, RR-3 and RR-4's listed differences |
| PS | The project skill `.claude/skills/heveliusai-com/SKILL.md` (PR on ps/project-skill) | decision PS | PS-1 to PS-5 | none |
| FP | The owner's new photo on `/about` and the homepage founder card (PR on fp/founder-photo) | decision FP | FP-1 to FP-3 | none |
| FP2 | The owner's newest photo on `/about` and the homepage founder card (PR on fp2/founder-photo) | decision FP2 | FP-1 to FP-3 (FP-1 and FP-2 changed by decision FP2) | none |
| CO | The owner's company paragraph on `/about`, page and structured data (PR on co/company-text) | decision CO | E5-S2-3 and CR-4 (changed by decision CO); RR-3 and RR-4 (four differences listed) | none |
| LOC | The company's place as "Florida, USA" on the whole site (PR on loc/florida, stacked on co/company-text) | decision LOC | LOC; E5-S2-3 and E5-S2-1 (changed by decision LOC); RR-3 (two differences listed) | none |

Rebuilt on 5 Dec 2026 from the decision rows (engineering-build-loop 2.1; row RR): S13, WT-fixes, FU and SK were
built without a line here; every decision row names its home in this table.

S6's Q&A answers (C8.3) are drafted only from sentences already on `/advisory` and `/about`, and shown to you in full
before they are published.

S7 adds the third pill only once its technical page exists, or the pill would point to a missing page. So S7 builds
the Copy button and the pill markup's place; S8, S9 and S10 each add their family's third pill with their page.

Each new page (S8 to S10) gets the shared header and footer, canonical, Open Graph tags, a share image
(`npm run images`), breadcrumb data at the same depth as its siblings, a `sitemap.xml` entry, a README row and a CR-6
section in `REQUIREMENTS.md`.

## 6. S1 in detail (the first story)

**Files.** All 12 `site/*.html` (nav markup, logo `aria-label` "Hevelius AI Group, home page", JSON-LD breadcrumb
name "Main" to "Home"), `site/404.html` text ("Go to the home page"), `site/styles.css` (header layout under 40 rem),
`tests/site.spec.mjs`, `tests/cr4-build.spec.mjs`, `REQUIREMENTS.md` (CR-6 section started), `docs/` (handover and
spec copied).

**New order.** Home, Advisory, Tools (the existing disclosure, unchanged), Playbook, About, Contact (a primary button
at the right end). The nav landmark keeps its name "Main" (it names the navigation, not the link).

**Checks first (seen failing).** CR6-3: the six labels in order on every page, with and without scripts, each address
200; Contact is a button; at 375 px wide the header is 110 px tall or less; no link alone on a row; focus order equals
visual order at 1440, 1024, 390 and 320 px. Then CR3-2's lists updated to the new labels.

**Premortem.**
1. Contact in row one on phones makes focus order differ from visual order: the test compares them; if it cannot hold,
   Contact goes last in both and the PR says so (spec C2's own fallback).
2. The 110 px target is not met at 320 px with five links in row two (W3-A): measured, and brought to you with two
   layouts rather than squeezed below 16 px text or 44 px rows.
3. One of the 12 pages keeps old markup: the existing "header identical on every page" check catches it; I also run it
   on the 404 page.
4. A check silently does not run: the header test asserts it visited 12 pages and counted 6 links on each.
5. "Main" stays somewhere a visitor sees it (breadcrumbs in search results, the 404 page): a search of `site/` for
   `>Main<` and `"name": "Main"` must find nothing.

**Estimate.** 3 agent hours; stop and report at 4.5.

## 7. Walkthrough (release step)

One walkthrough for CR-6, after S10 merges (or after the last story built, if the budget cut applies): Fable 5.2 at
high effort, $10 cap, fresh session in an empty folder with only `REQUIREMENTS.md`, the README and the walker rules,
no access to the repository, the live site as the product. It covers the CR-6 rows in the order a visitor meets them.
HIGH and MEDIUM findings are handled like review findings. Your own try comes last.

## 8. Parking list (starts here)

- S11, the tool README links (unless W2-B).
- S12, the optional small files and design rules (unless you say yes).
- C16, the five-reader test: your step, not a build step.
- From CR-5: `REQUIREMENTS.md` lines older than CR-5 ("six pages", "seven links", the Menu button). CR-6 rewrites the
  header rows anyway; the rest stays parked.
- A CI check that proves the agreed (locked) tests unchanged (engineering-build-loop 2.2): no control holds it today
  (decision QR); parked until the owner asks.

## 9. Found on the way (not fixed)

- The handover and START-HERE give the folder as `Desktop\Hevelius\handover\cr6-2026-12-03\`; it is
  `Desktop\Hevelius\cr6-2026-12-03\`. I read it from there; the copies in `docs/` will say where it is.
- Spec C2's phone layout hides "Home", against your 1 Dec rule and two checks the spec does not list: W3.
- Spec C12 (S11) would touch the finalized product repositories: W2.
- Known issues open: none recorded for this repository.

## 10. Log

- 2026-12-03: owner answered D0-1, W1-A, W2-A, W3-A, B ok; then D1-M, D2-A, D3-A, D4-B, D5-A, D6-M, D7-B, D8-A, D9-B,
  M ok. Rule: nothing is built until the owner approves the final design, after seeing a full mock-up.
- 2026-12-04 ~00:50 UTC: full mock-up built in `mockup\` (scripts in `mock-tools\`, run in order: shared, home, sweep,
  tech x3, fix-facts, overviews). Read-only fact check of all 19 `[[REPO]]` placeholders and 157 numbers
  (`mockup-facts.md`): 18 filled, 1 not found (no published AsChecked finding), 10 spec lines untrue against the
  repositories (put right in the mock-up), 2 numbers only in the owner's PDFs. Review page for the owner:
  `cr-6-mockup-review.md`; screenshots and measurements in `screenshots\`. No repository touched.
- 2026-12-04: owner: H-B, D1-A, D6-B, F1 drop, F2 drop, F3-B, Q ok; N "explain more"; P not yet answered. Owner found
  text-only sections leaving half the screen empty (the 65-character cap of C7.2 in one-column sections): fixed in the
  mock-up with the two-column "side" layout (homepage "Our own work", six sections of the technical pages) and a
  full-width founder card. New decision W (W-A short lines with layout / W-B full-width text). Found: off-site links
  in a new tab were the owner's decision of 13 Nov 2026, so the lean for N is corrected to N-B. Before/after page:
  https://claude.ai/artifact/6mxn6vZjYhYZ84J2sLNbzD (version 2).
- 2026-12-04: owner: P-A, W-B, N-B. All mock-up choices decided; applied (77 off-site links now open a new tab and say
  so to screen readers; line-length limits removed). Before/after page version 3. Independent design review started
  2026-12-04T01:21:31Z: Fable 5.2, high effort, fresh headless session in `review-1`, cap $15, read-only on
  the mock-up and the repository; output `review-1/REVIEW.md`.
- 2026-12-04: owner: remove the ring ("How it fits / Three tools, at three moments") from /tools as well (decision R). Done in the mock-up; before/after page version 4; DECISIONS.md for the review updated (the review may have started reading before this row).
- 2026-12-04: owner: on each tool page, Quickstart moves after the evidence section ("How it was tested" / "What our tests showed"). Done in the mock-up.
- 2026-12-04: owner: /playbook, the line under each skill name in the dropdowns not bold. Done: IBM Plex Sans 400 (it had picked up the new Montserrat h3 style).
- 2026-12-04: owner: "no more changes on my side". Waiting on the design review, then the final design approval.
- 2026-12-04 01:40 UTC: design review round 1 (Fable 5.2, high, fresh headless session; review-1/REVIEW.md): CHANGES
  NEEDED, 1 HIGH, 10 MEDIUM, 7 LOW, 2 PARKED, 7 proposals. Triage: 2 and 3 closed (owner decisions QS and R, made
  while the review ran); 10 (diagram text under 16 px) is on today's site too: "Found, not fixed", owner decides;
  11 (homepage 3,916 px, spec "about 3,500"): owner to accept the measured height; 16 (/advisory "fifteen years"):
  outside CR-6, owner decides. Fixed in the mock-up: 1, 4, 5, 6, 7, 8, 9 and LOW 12, 13, 14, 15, 17, 18; measured:
  header 100 px at 320 and 390, founder card stacks on phones, fact panels four across at 1024. PARKED 19, 20 recorded.
- 2026-12-04: owner: A1 yes (homepage 3,916 px accepted), A3 fix (done), proposals 2 and 4 (done), A2: show 16 px in the mock-up (two options built: A2-A same drawings with every word 16 px; A2-B one-column drawings for the AsBuild ring, AsRecorded ring and playbook drawing). Owner asked for every change shown today beside the redesign: before/after page version 8 has a change-by-change view (44 changes) and the A2 pictures. Waiting on A2 and final design approval.
- 2026-12-04: owner: all changes approved EXCEPT the diagrams: AsBuild and AsRecorded rings get their descriptions outside the circles (owner's picture); playbook drawing: try removing both "You" circles, and a redesigned graphic; owner picks.
- 2026-12-04: diagrams redrawn: AsBuild and AsRecorded rings with descriptions outside the circles (wide from 64rem at 52rem, 16 px; one-column below); AsChecked 16 px (approved A2-A); playbook options A (no You circles) and B (new graphic in page text) built. All at 16 px or more at 375, 390, 1024, 1440 px. Before/after page version 9. Waiting: playbook A or B, and design approval of the redrawn rings.
- 2026-12-04: owner: playbook option B; redrawn rings approved. **Final design approved** (the mock-up in mockup/ as it stands is the design). Build starts with S1.
- 2026-12-04: S1 full check: 624 passed, 7 failed: 6 the consistency check groups the Contact button with header links (owner decision asked: change the check, shown on the before/after page with the plain-link alternative); 1 CR5-6 local-only path bug (Windows), CI decides.
- 2026-12-04: owner: keep the Contact button; the consistency check groups it as "header button" (approved check change).
- 2026-12-04: S1 review round 1 (Fable 5.2, high, fresh session): CHANGES NEEDED, 1 HIGH (Contact covered the logo with larger text), 3 MEDIUM (640-770px layout; two weak checks), 1 PARKED (CR5-6 on Windows). All four fixed with checks seen failing first; full suite 631 passed, 1 local-only CR5-6.
- 2026-12-04: S1 review round 2: APPROVE (0 HIGH, 0 MEDIUM); all four closed. Notes for the owner: A Tools menu off screen with text >=160% at 768-1000px (new with S1; fix changes the tablet menu look); B logo very small at 200% text on 320px; C tablet header differs from the mock-up. Pushed and PR opened.
- 2026-12-04: owner: note A fix (Tools menu as a header-wide panel from 768 to 1023px), notes B and C accepted. Menu check seen failing (160% at 768), then 19 of 19; full suite 632 passed, 1 local-only CR5-6.
- 2026-12-04: S1 re-check (round 3 confirm): APPROVE. CI green on 7bd37cd. PR #37 ready for the owner to merge.
- 2026-12-04 03:15 UTC: PR #37 (S1) merged by the owner (7bacb94, chrisz-glitch noreply). Branch deleted on both sides.
  Deploy green. Live smoke test: 11 pages 200 on HTTPS, 404 page 404, http and www 301 to https, gzip, key file and
  robots 200, stylesheet ?v=7bacb94d with the S1 rules; live header 87 px at 1440 and 100 px at 375, light and dark,
  order Home ... Contact, no sideways scroll.
- QUALITY RISK (S1): `lastmod` in sitemap.xml was not moved for the pages whose header text changed (every page). It
  goes into the S2 pull request (publish checklist step 6 and handover "after each merge"); S2's checklist now holds it.
- 2026-12-04 12:14 UTC: S2 (homepage opening) started on `cr-6/s2-opening` from 7bacb94. New checks (CR6-1, CR6-2 and
  four more for the band, buttons, layout and sentence) seen failing on main: 8 of 8. Checks changed: named by the spec: E2-S1-1 and
  E2-S1-2, E3-S1-1, the consistency check (navy opening's headline and button
  keep every page's shape in the band's colours; its sentence is its own kind), and the CR-4 copy (`main.M1.buttons` via
  the new `docs/cr-6-copy-changes.json`). Not named by the spec, forced by C1 (owner's decision in the PR): N2/CR4-5
  (mission read from the page, not the opening) and CR-4 C8 (emblem placement). The old introduction sits under the band until S3. Sitemap dates moved for all
  11 pages. Full suite: 640 passed, 1 local-only CR5-6.
- 2026-12-04: S2 review round 1 (Fable 5.2, high, fresh session; review-s2/REVIEW.md): CHANGES NEEDED, 0 HIGH,
  2 MEDIUM, both records: M1 two check changes not named by the spec were logged as named (N2/CR4-5, C8; C8 looser);
  M2 README and REQUIREMENTS still described the old opening, no rows for the changed checks. Fixed: log corrected;
  C8 now holds the emblem centred in its column from 1024px and at the left below (seen failing with the emblem moved
  right); README line; REQUIREMENTS consistency note and five rows. N2/CR4-5 and C8 go to the owner in the PR.
- 2026-12-04: S2 review round 2 (Fable 5.2, high, fresh session; review-s2-r2/REVIEW.md): APPROVE, M1 and M2 closed,
  0 HIGH; new C8 caught 7 of 7 deliberate misplacements. Full suite 640 passed, 1 local-only CR5-6. Pushed; PR opened
  with N2/CR4-5 and C8 put to the owner.
- 2026-12-04 12:37 UTC: PR #38 (S2) merged by the owner (bbc5cc8, chrisz-glitch noreply); the merge is the owner's yes
  to the two unnamed check changes (N2/CR4-5, C8), recorded as S2-checks in `docs/cr-6-decisions.md` (goes into the S3
  branch). Branch deleted on both sides. Deploy green (checks, deploy). Live: 11 pages 200, 404 page 404, http and www
  301, gzip (emblem.svg 71,876 bytes on the wire), key file and robots 200, stylesheet ?v=bbc5cc86, sitemap 11 x
  2026-12-04; opening on navy in light, page ground with the line in dark; primary button bottom at 482 of 900 (1440)
  and 431 of 812 (375); homepage 218 kB; no sideways scroll.
- 2026-12-04 13:00 UTC: S3 (homepage order) started on `cr-6/s3-homepage-order` from bbc5cc8. CR6-4 and nine more S3
  checks written first: 11 of 11 failing on main. Built: Advisory second with the founder card (240 x 300 photo made by
  `npm run images`), the tools section (three whole-card links, "How the three fit"), D4 sentence; the ring (decision R,
  CSS removed), the two paths, the bridge line, the old cards and legend gone. Homepage 3,698 px at 1024 (was 5,272;
  A1 limit 3,916). Checks changed, named by the spec: the CR-4 copy (525 entries, via docs/cr-6-copy-changes.json, now
  able to remove and add texts). Not named, forced by C3 and decisions P-A and R (owner's decision in the PR): CR-4 C2
  order, CR2-10, the ring's C8 checks, Section 12 and E5-S2-8 (founder text now on the homepage once), N2/CR4-5 (bridge
  line). The dev server now serves .jpg as image/jpeg (tools/serve.mjs). Full suite: 648 passed, 1 local-only CR5-6,
  1 fixed after the run (E5-S2-8); rerun: 649 passed, 1 local-only CR5-6.
- 2026-12-04: S3 review round 1 (Fable 5.2, high, fresh session; review-s3/REVIEW.md): CHANGES NEEDED, 0 HIGH, 3 MEDIUM,
  1 LOW, 1 PARKED. 1: with 175-200% text at 1024-1100px the founder paragraph shrank to a sliver (the mock-up too);
  fixed with a container query (three columns only when the section has 56rem at the visitor's text size, from 64rem;
  no change at 100%); check at 125-200% text, 1024-1440px, seen failing at 150% on 1024. 2: CR-4 C4 titled "no tool
  cards" and S2's interim check not listed for the owner: C4 renamed, both listed. 3: photo's shown size unchecked:
  checked (120 x 150; 96 x 120 under 480px), seen failing with the phone size removed. 4 (LOW): `.disc`, `.disc-ai`,
  `.pill` unused: removed, the stylesheet check covers them (seen failing first). PARKED 5: arrows drawn by CSS are read
  in link names (site-wide pattern, mock-up).
- 2026-12-04: S3 review round 2 (fresh session; review-s3-r2/REVIEW.md): APPROVE, findings 1-4 closed, no HIGH; normal
  text pixel-identical before and after the fixes (48 comparisons). Seen, not graded: the same squeeze with larger text
  at 480-770px (photo beside the text; the mock-up too). Fixed in S3 (its own card): the photo sits beside the text
  only when the section has 27.6rem at the visitor's text size (normal text keeps the change at 480px); check from 480
  to 1023px at 125-200% text, seen failing at 125% on 480 first. Confirming re-check below.
- 2026-12-04: S3 confirming re-check of bf8f61d (fresh session; review-s3-r2b/REVIEW.md): APPROVE, note closed, no
  HIGH; across 1,827 width x text-size states no paragraph beside the photo under 15rem and no word broken from 480px.
  Full suite 651 passed, 1 local-only CR5-6. Pushed; PR opened with six check changes put to the owner.
- 2026-12-04 14:25 UTC: PR #39 (S3) merged by the owner (b04fe30, chrisz-glitch noreply); the merge is the owner's yes
  to the six unnamed check changes, recorded as S3-checks in `docs/cr-6-decisions.md` (goes into the S4 branch).
  Branch deleted on both sides. Deploy green (checks, deploy). Live: 11 pages 200, 404 page 404, http and www 301,
  gzip, key file and robots 200, stylesheet ?v=b04fe309, sections M1 MADV MTOOLS M5 M6, no #fit or #paths, founder
  photo 200 image/jpeg 11,009 bytes shown 120 px at 1024 and 96 px at 375; homepage 3,695 px at 1024, Advisory heading
  at 706 px, 212 kB; no sideways scroll; tool cards link to /asbuild, /aschecked, /asrecorded.
- 2026-12-04 14:45 UTC: S4 (contact label, correctness sweep) started on `cr-6/s4-contact-sweep` from b04fe30. CR6-5,
  CR6-6 and the sweep checks written first: 31 of 31 failing on main. Built: "Get in touch" on every link to the band
  and every band heading, one band sentence (D3; the 404 page keeps its own); the four "(once public)" lines link to
  the reviewed guides (D8, each opened: 200); AsChecked tile names its test; AsBuild S5 tile removed; footer privacy line
  (GitHub Pages logs IP addresses) on every page; company line unchanged (D9); homepage title; /about description
  15+ years; AsBuild and AsChecked breadcrumbs gain Tools; one MIT licence address. Item 10: the AsChecked repository
  description no longer says "In development" (gh, 4 Dec 2026): nothing to do. Checks changed, named by the spec: the
  CR-4 copy for the tool overviews and the homepage (522 entries; the copy tool now matches titles as titles). Not named
  (owner's decision in the PR): the CR-4 copy of the four guide lines (/tools, the three prompt pages), CR-4 C7,
  E5-S1-1, the CR-4 About and Advisory check, CR3-8/CR4-7 (three links added to the reviewed list). Full suite: 682
  passed, 1 local-only CR5-6.
- 2026-12-04: S4 review round 1 (Fable 5.2, high, fresh session; review-s4/REVIEW.md): CHANGES NEEDED, 0 HIGH,
  2 MEDIUM, 1 LOW, 1 PARKED. 1: the three guides the site now links to (docs/cr-4-sources/) have 14 relative links to
  files that are not in this repository (GitHub 404); the copies are read-only with checksums, so the owner decides:
  fix the link addresses only, or accept and record. 2: the four guide-line copy changes were listed as named by the
  spec: moved to the owner's list. LOW: docs/cr-6-copy-changes.json re-formatted: one line per entry again (diff 12
  lines). PARKED: /advisory "fifteen years" (S6, decision A3).
- 2026-12-04: owner: S4-1A. The 14 link addresses in the three linked guides fixed (5 targets to the copies beside
  them, 4 to the public AsChecked and AsRecorded repositories, each opened: 200, anchors present); no word changed;
  checksums updated in docs/cr-4-sources/README.md with a note (all 7 verify). New check: every link inside the
  three guides leads to a file beside it or to a public tool repository, seen failing first (the 14).
- 2026-12-04: S4 review round 2 (fresh session; review-s4-r2/REVIEW.md): APPROVE, MEDIUM 1, MEDIUM 2 and LOW 1 closed,
  no HIGH; only link addresses changed in the guides; every link leads to a page that exists; 7 of 7 checksums OK.
  Seen, not counted: two REQUIREMENTS rows split wrongly (fixed); 5 dead relative links in two copies one click past
  the guides (asbuild--docs_check-prompt.md, asrecorded--prompts_README.md), outside S4-1: "Found, not fixed" in the PR.
  Pushed; PR opened with five check changes put to the owner.
- 2026-12-04: owner: "fix those too". The 5 dead link addresses in asbuild--docs_check-prompt.md (2) and
  asrecorded--prompts_README.md (3) point to the copies beside them; no word changed; checksums updated (the README
  copy gains its missing line; 8 of 8 verify). The link check now reads every saved copy and allows only the three
  tool repositories outside; seen failing first (the 5). Added to PR #40 before its merge.
- 2026-12-04: S4 confirming re-check of 228bbf1 (fresh session; review-s4-r2b/REVIEW.md): APPROVE, note closed, no
  HIGH; only 5 link addresses changed; all 21 links in the 8 copies open (200); 8 of 8 checksums OK. Pushed to PR #40.
- 2026-12-04 16:10 UTC: PR #40 (S4) merged by the owner (d9541c7, chrisz-glitch noreply); the merge is the owner's yes
  to the five unnamed check changes, recorded as S4-checks in `docs/cr-6-decisions.md` (goes into the S5 branch).
  Branch deleted on both sides. Deploy green (checks 16:12, deploy 16:13 UTC). Live: 11 pages 200, each with the band
  heading "Get in touch", the common band sentence, the GitHub Pages privacy line and no "(once public)"; 404 page
  404 with "Get in touch"; homepage title new; /aschecked tile names its test. The 3 guide addresses the pages link to
  open (200); all 11 distinct addresses inside the 8 saved copies, as GitHub resolves them on main, open (200).
- 2026-12-04 16:20 UTC: S5 (section rhythm and type) started on `cr-6/s5-rhythm-type` from d9541c7. The S4-checks
  decision and the build plan copied into docs/. Ten S5 checks written first: 8 failing on main, 2 holding already
  (no gradients or shadows on sections; labels stay IBM Plex Mono, D6). Built from the mock-up: section padding
  clamp(4rem, 8vw, 6rem) on every page; 2rem under a section heading (1rem plus the column's 1rem gap in a paired
  column); the homepage's Advisory and our own work on the raised ground, the founder card on the page ground; h3 and card titles Montserrat 600 24px on 30px (--step-2, capped at 7vw); /advisory's
  title across the container (5 lines to 3 at 1024px); W-B: the line-length limits on introductions, section heads,
  prose and the intro removed, and our own work in the two-column layout. C7 items 1 and 2 not applied (D6, W-B).
  No existing check changed. Full suite: 693 passed, 1 local-only CR5-6.
- 2026-12-04: S5 review round 1 (Fable 5.2, high, fresh session; review-s5/REVIEW.md): CHANGES NEEDED, 0 HIGH,
  3 MEDIUM, 2 LOW, 1 PARKED. 1: /playbook's line under each skill name took the new h3 face (Montserrat 24px); the
  mock-up keeps it IBM Plex Sans 400 20px: rule ported, check added. 2: the W-B check read only the text itself, so a
  box around it could hold it: the check now walks up to the section and names the five boxes the mock-up keeps
  (/playbook's numbered list and skill text 48rem, the quotes on /advisory and /about 40rem, /about's facts 48rem).
  3: the cards-and-tiles rule on raised sections acted on nothing: removed until a story needs it; the check names the
  founder card. LOW: the count (ten checks, 2 holding on main); the 7vw limit in the requirement row. PARKED:
  sub-headings capped at 7vw with 200% text (decided in the mock-up).
- 2026-12-04: S5 review round 2 (fresh session; review-s5-r2/REVIEW.md): APPROVE, MEDIUM 1 to 3 and LOW 1 and 2
  closed, no HIGH. Notes below HIGH: the W-B check reads paragraphs, list items, headings and introductions at 1440px
  only (its name and the requirement row now say so; the nine-rules table, the diagram captions and /tools' life-cycle
  list keep their widths, as on main and in the mock-up); the skill-line check now runs at 1440, 1024 and 390px; two
  faults by `width` or a narrow-only limit still pass (in the pull request); keeping /playbook's two limits as the
  mock-up has them is shown to the owner in the pull request.
- 2026-12-04 17:09 UTC: PR #41 (S5) merged by the owner (8a9800f, chrisz-glitch noreply); no check changes to record.
  Branch deleted on both sides. Deploy green (checks 17:12, deploy 17:13 UTC). Live: 11 pages 200; 81 sections at
  96px, 81.92px and 64px above and below at 1440, 1024 and 390px; every h3 and card title Montserrat 600 24px on 30px;
  no sideways scroll; homepage grounds navy, raised, page, raised, page, navy in both schemes, founder card on the page
  ground; /advisory title 3 lines at 1024px, 2 at 1440px; homepage 3,853px tall at 1024px (limit 3,916: 63px left for
  S6); our own work in two columns; /playbook skill lines IBM Plex Sans 400 20px; labels IBM Plex Mono.
- 2026-12-04 17:35 UTC: S6 (/advisory, /about, footer links, booking link, links) started on
  `cr-6/s6-advisory-footer` from 8a9800f. Twenty S6 checks written first: 19 failing on main, 1 holding already (no
  booking link, D5). Built from the mock-up: /advisory's three next steps (raised ground) and five questions (Q), the
  founder paragraph cut to its first sentence and the link, "15+ years" (A3), no price (D2), no "who it is for" (no
  answer; the spec's default); /about's title (C9); the footer's row of eight links on all 12 pages (C10; GitHub and
  LinkedIn opened: 200); no booking link (D5); every outside link says it opens a new tab (N-B: 43 notes added outside the
  footer, 40 hidden and 3 in labels, plus 2 in each footer; all 74 outside links carry it; the homepage's three
  links with their own words). Small additions: the two new /advisory links get the inline touch
  target (E1-S2-6). The homepage is 3,921px at 1024px, the mock-up's own height, 5px over A1's 3,916: the limit goes to
  the owner in the pull request. Existing checks changed, not named by the spec (owner's list in the PR): E1-S2-1,
  Section 6 keyboard order, E5-S2-8, E5-S2-1, E5-S2-4, CR3-8/CR4-7, CR-4 C3, C5 and the same-words check, CR3-3, CR3-6,
  CR2-8, CR-4 C8 D6, CR6-4 height, CR6-5's search; S5's W-B list loses /advisory's quote.
- 2026-12-04: S6 review round 1 (Fable 5.2, high, fresh session; review-s6/REVIEW.md): CHANGES NEEDED, 1 HIGH,
  1 MEDIUM, 2 LOW, 1 PARKED. HIGH: on /advisory, with "Who does the work?" open, the link's 44px touch area reached
  12px into the question's row (480px and wider), so a click there opened /about: the answer now starts 0.75rem under
  its question (a 12px gap the mock-up does not have); new check clicks the row's edge at four widths, seen failing
  first. MEDIUM: E5-S2-4 held "Southwest Florida once" only because the questions start closed; the approved answer
  (Q) repeats it: the check opens the questions and holds the two places, and goes on the owner's list. LOW: the note
  count (43 outside the footer, 24 in footers, 74 in all); two changed checks added to REQUIREMENTS. PARKED: the
  question rows show no open marker (as in the mock-up).
- 2026-12-04: S6 review round 2 (fresh session; review-s6-r2/REVIEW.md): APPROVE, HIGH 1, MEDIUM 2, LOW 3 and 4
  closed, no HIGH. Noted: the room above an answer reached /tools' five answers too (60px taller than the mock-up):
  narrowed to answers that hold a link (only /advisory's "Who does the work?"), so /tools is back to the mock-up; the
  new check reads and clicks over the link's first line at every width (at 480px it read beside the link) and holds
  /tools' spacing; the CR6-5 row's third cell restored.
- 2026-12-04 18:04 UTC: PR #42 (S6) merged by the owner (113b22e, chrisz-glitch noreply); the merge is the owner's yes
  to the listed check changes, the homepage limit of 3,921 px among them, recorded as S6-checks in
  `docs/cr-6-decisions.md` (goes into the S7 branch). Branch deleted on both sides. Deploy green (checks 18:08, deploy
  18:08 UTC). Live: 11 pages 200 and the 404 page 404, each with the footer's row of eight links, the footer identical
  on all; 74 outside links open a new tab and say so; /advisory's three steps and five questions, "15+ years", the
  founder line cut, a click on the open question's lower edge over its link closes it; /about's title; the homepage's
  record links in their own words; homepage 3,921 px at 1024 px; no sideways scroll at 320 px; GitHub and LinkedIn 200.
- 2026-12-04 18:25 UTC: S7 (Copy button for commands; family pills) started on `cr-6/s7-copy-commands` from
  113b22e. The S6-checks decision and the build plan copied into docs/. Six S7 checks written first: 3 failing on main,
  3 holding already (where the five command blocks are; with scripts off every command is whole and scrollable; the
  two-pill rows, CR6-7's form until S8 to S10). Built from the mock-up: site.js adds "Copy" above every pre.cmd (named
  "Copy: " and the command's label; clipboard, or select and say so), two CSS rules. CR-4 parking item 14 (a copy
  button for commands) done; its other half (breadcrumbs' Tools level) was done in S4. No existing check changed.
- 2026-12-04: S7 review round 1 (Fable 5.2, high, fresh session; review-s7/REVIEW.md): CHANGES NEEDED, 0 HIGH,
  2 MEDIUM, 1 LOW, 2 PARKED. M1: the page's link to the terminal command (#terminal) scrolled its new Copy button out
  of view and Tab skipped it (the mock-up does the same): the script moves the box's anchor to its bar, so the link
  lands on the button; check added, seen failing first. M2: the scripts-off check passed with every command hidden:
  it now holds each command shown and not cut, at 1280 and 320px, and the anchor on the box. L1: README's site.js row
  names the copy-command buttons.
- 2026-12-04: S7 review round 2 (fresh session; review-s7-r2/REVIEW.md): APPROVE, M1, M2 and L1 closed, no HIGH. Notes
  taken: the link check runs with reduced motion (smooth scrolling let "in view" pass before the jump); the scripts-off
  check also sees a command cut inside its own pre. The build now differs from the mock-up in one way: the anchor moves
  to the Copy bar (the mock-up keeps round 1's M1).
- 2026-12-04 18:50 UTC: PR #43 (S7) merged by the owner (2f6b7c5, chrisz-glitch noreply); no check changes. Branch
  deleted on both sides. Deploy FAILED (run 47402076721): checks green; the deploy job's upload-pages-artifact step
  finalized the "github-pages" package at 18:54:35.5 UTC and deploy-pages, 0.4 s later, found 0 packages ("Is
  githubstatus.com reporting issues ... Please re-run the deployment at a later time"). The live site stayed at S6.
  Owner: "Yes, re-run it". Attempt 2 (re-run failed jobs, same run) failed: the re-run uploaded a second package of the
  same name and deploy-pages refuses two (lesson: a re-run of a Pages deploy in the same run cannot succeed; start a
  fresh run). A fresh run on main (workflow_dispatch, 47403069210) failed as the first did: package finalized
  18:59:51.9, 0 found 0.5 s later. githubstatus.com: all operational. Same action versions as the last good deploy
  (18:08). Two retries made; stopped and put to the owner. Root cause: GitHub's artifact listing lags behind a just
  finished upload, and deploy-pages asks once without waiting. Contributing: the workflow has no wait or retry.
- 2026-12-04 19:20 UTC: S8 (AsBuild's overview and /asbuild-technical) started on `cr-6/s8-asbuild-technical` from
  2f6b7c5 (S7 merged; its deploy still pending), at the owner's word while the deploy retry waited. Fifteen S8 checks
  written first: 14 failing on main, 1 guard (page weight). Built from the mock-up: /asbuild's main (type sentence, the
  real receipt of asbuild-demo #3 with its link, glossary, three tiles, the quickstart after the evidence, S9 as one
  line and a link, the ring redrawn so every word is 16px, A2); the new /asbuild-technical (the mock-up's page; its own
  share image, sitemap entry, README row); the third pill on the family's three pages; the CSS for these parts, the A2
  ring rules scoped to AsBuild's ring (AsRecorded's is S10's). Small additions: the site's 44px touch area on three new
  inline links. Copy overlay: 22 entries, 525 in all. Existing checks changed, not named by the spec (owner's list in the
  PR): CR-2 M1, CR2-3, CR2-7, CR2-8, CR2-9, CR3-3, CR3-5, CR3-8/CR4-7, E5-S2-6, the one-look check, CR-4 C11; CR-6's own
  checks of S3, S5 and S7 follow. Full suite: 784 passed, 1 local-only CR5-6.
- 2026-12-04: S8 review round 1 (Fable 5.2, high, fresh session; review-s8/REVIEW.md): CHANGES NEEDED, 0 HIGH,
  4 MEDIUM, 3 LOW, 2 PARKED. M1 (A2's 16px holds only from about 370px; 13.45px at 320) and M2 ("Start in a few
  minutes" has no source) go to the owner. M3: the type sentence's check holds it right after the introduction, and
  /asbuild's section order (quickstart after the evidence, QS) is checked. M4: CR-4 C11 now says shell commands only
  on the prompt pages; on the owner's list. L1: the loop's label 14 units up, clear of the loop. L2: twelve pages.
  L3: the receipt's link clear of the box. PARKED: the four-line Copy (as decided); /tools' line linking the three
  technical pages (mock-up line 248) has no story yet: after S10.
- 2026-12-04: owner: S8-1A (A2's 16 px from 375 px; checked at 375 px, recorded) and S8-2B (the quickstart heading
  "Install it and agree your first story"; copy entry and check updated). Recorded in docs/cr-6-decisions.md.
- 2026-12-04 19:40 UTC: owner D1 (wait and retry). One fresh run on main at 19:36:44 (workflow_dispatch, 47410113052,
  2f6b7c5): checks 19:39:52, deploy 19:40:13, green ("Found 1 artifact"). S7 is live. Live: /asbuild-prompt and
  /asrecorded-prompt 200 with site.js?v=2f6b7c54; four and one Copy buttons, each puts its command on the clipboard
  and says "Copied."; the link to the terminal command lands with its Copy button in view and next in Tab order;
  scripts off: no buttons, the commands whole. The deploy glitch stays in this log as its first occurrence; D2 (a
  wait-and-retry in the deploy step) only if it happens again.
- 2026-12-04: S8 review round 2 (fresh session; review-s8-r2/REVIEW.md): APPROVE, M1 to M4 closed (M1, M2 as the owner
  decided), L2, L3 closed, no HIGH; six mutations each caught by the check that names it. L1 finished after the
  approval as the reviewer measured and tried it: the loop's label at y="574", clear of the line and the arrowhead.
- 2026-12-04 19:50 UTC: PR #44 (S8) merged by the owner (c24597a, chrisz-glitch noreply); the merge is the owner's yes
  to the listed check changes and to the status line staying on the technical page, recorded as S8-checks in
  `docs/cr-6-decisions.md` (goes into the S9 branch). Branch deleted on both sides. Deploy green first time (checks
  19:54:11, deploy 19:54:33 UTC). Live: /asbuild-technical 200, its title, eleven sections in order, eight facts, no
  $151.70, share image 200 image/png, sitemap twelve pages; /asbuild's type sentence, quickstart heading (S8-2B), real
  receipt, three tiles, Details to the technical page; the family's three pills with the current page marked; the
  ring's smallest word 16.00 px at 1440 and 1024, 17.15 at 390, 16.36 at 375; 214 KB and 216 KB; the receipt link,
  the README and asbuild-demo-ts #6 open (200).
- 2026-12-04 20:10 UTC: S9 (AsChecked's overview and /aschecked-technical) started on `cr-6/s9-aschecked-technical`
  from c24597a. Thirteen S9 checks written first: 12 failing on main, 1 holding (the kept parts). Built from the
  mock-up as S8: /aschecked's main (type sentence, glossary, quickstart after the evidence with the README's install
  message, S9 as one line and a link, the twelve areas with every word 16px, A2), the new /aschecked-technical, the
  third pill, the A2 rules scoped to .ac-areas, sitemap, README row, share image. No real published finding exists
  (mockup-facts P16): the illustration stays, as in the mock-up. Copy overlay 529 entries. Existing checks changed, not
  named by the spec: CR3-3, E2-S3-1 and CR-4 C6 (two denials in the report rules); CR-6 checks follow. The quickstart's
  heading "Start in a few minutes" (the mock-up's) waits for the owner (S9-1, as S8-2 on /asbuild). Full suite: 844
  passed, 1 local-only CR5-6.
- 2026-12-04: S9 review round 1 (Fable 5.2, high, fresh session; review-s9/REVIEW.md): CHANGES NEEDED, 0 HIGH,
  3 MEDIUM, 2 LOW, 1 PARKED. M1 (the fourth test's date "27 and 28 Nov 2026" is only in the owner's PDF) goes to the
  owner as S9-2, beside S9-1. M2: the first two tests ran in plan mode (how-we-tested.md lines 35, 139): "in plan mode"
  added to their rows (decision Facts). M3: a new check holds every word of the technical page's sections, generated
  from the page as built; seen failing on a changed figure ("in 10 lines"). L1: "two real projects of our own"
  (CR4-AC's words). L2: two spacing slips. PARKED: the quickstart says "your AI coding tool" though the install
  message suits Claude Code (as approved).
- 2026-12-04: owner: S9-1B (the quickstart heading "Install it and run your first review"; copy entry and check) and
  S9-2B (the fourth test's date cell empty; both checks' rows updated). Recorded in docs/cr-6-decisions.md.
- 2026-12-04: S9 review round 2 (fresh session; review-s9-r2/REVIEW.md): APPROVE, M1 (as S9-2B), M2, M3, L1, L2
  closed, no HIGH; twelve of round 1's thirteen changes now fail the new check. Its LOW remainder taken after the
  approval: the check also holds each section's headings, table heads and link labels (the 900-word cap lives in a
  heading); seen failing on "9000 words".
- 2026-12-04 21:29 UTC: PR #45 (S9) merged by the owner (035f348, chrisz-glitch noreply); the merge is the owner's yes
  to the listed check changes, recorded as S9-checks in `docs/cr-6-decisions.md` (goes into the S10 branch). Branch
  deleted on both sides. Deploy green first time (checks 21:32:51, deploy 21:33:07 UTC). Live: /aschecked-technical
  200, its title and eight sections in order, plan mode on the first two tests and no date on the fourth (S9-2B), F3,
  share image, sitemap thirteen pages; /aschecked's type sentence, quickstart heading (S9-1B) and install message; the
  family's three pills; the twelve areas' smallest word 23.54, 16.06 and 16.00 px at 1440, 1024 and 375; 213 KB each;
  the README, how-we-tested, other-tools and the v1.0.0 zip open (200).
- 2026-12-04 22:00 UTC: S10 (AsRecorded's overview and /asrecorded-technical) started on
  `cr-6/s10-asrecorded-technical` from 035f348. Twelve S10 checks written first: 12 failing on main. Built from the
  mock-up as S8 and S9: /asrecorded's main (type sentence, glossary, the two real rows with accounts by role (D7),
  item 5's rewording, the quickstart after the evidence, S9 as one line and a link, the ring redrawn for A2), the new
  /asrecorded-technical (the checked-fact corrections of mockup-facts 8 to 10; F2's line absent), the third pill; the
  A2 ring rules now cover both rings; the record table full width; cards and tiles on a raised section on the page
  ground (the mock-up's rule, first needed here). Small additions: the site's touch area on the table's two links.
  A words check holds the whole technical page (seen failing on "392 automated tests"). Owner set away mode at about
  21:55 UTC: the build goes on; the quickstart heading "Start in a few minutes" (the mock-up's) waits for the owner as
  S10-1, as S8-2 and S9-1 did. Full suite: see the PR.
- 2026-12-04: S10 review round 1 (Fable 5.2, high, fresh session; review-s10/REVIEW.md): CHANGES NEEDED, 0 HIGH,
  4 MEDIUM, 3 LOW, 3 PARKED. M1: the quickstart failed as pasted (no step into the clone's folder): "cd asrecorded"
  added, as the README's step 1 says (decision Facts; listed for the owner). M2 ("writing is instant" only in the
  owner's PDF) waits for the owner as S10-2. M3: the row links and the evidence links are held by address. M4: both
  words checks (S9's and S10's) now hold the section labels; the page description is held. L1: the table's comment says
  what it does (64rem, as the mock-up). L2: five dead ring rules removed. L3: the stale "Needs" copy entry removed
  (529). PARKED: /tools still names the two accounts (D7 names /asrecorded only); "Engineers: the parts, ..." fits
  AsBuild best (the spec's words); S9's same label gap (taken).
- 2026-12-04: S10 review round 2 (fresh session; review-s10-r2/REVIEW.md): APPROVE, M1, M3, M4, L1 to L3 closed, no
  HIGH; fifteen planted errors each caught by the check that names it. S10-1 and S10-2 still with the owner (away).
- 2026-12-05 00:59 UTC: owner: S10-1B (the quickstart heading on /asrecorded is "Get it and write your first record"; copy entry and
  check, 530 entries) and S10-2B (the Time fact on /asrecorded-technical is "About 12 minutes on the first record"; AR_FACTS
  follows). Recorded in docs/cr-6-decisions.md.
- 2026-12-05 01:08 UTC: PR #46 (S10) merged by the owner (chrisz-glitch), merge commit 20edc9c. Branch deleted on both
  sides. Deploy run 47459391592: checks and deploy success at 01:13 UTC. Live checks (s10-live): all 34 pass:
  /asrecorded-technical 200, title, eight sections in order, Time "About 12 minutes on the first record" (S10-2B), the
  evidence figures without F2's line, its four links, share image, sitemap fourteen pages, three command blocks;
  /asrecorded's quickstart heading (S10-1B) and commands with cd, type sentence, glossary, the two rows linking their
  changes with the accounts by role (D7), item 5's rewording; three pills on all three AsRecorded pages; both rings one
  drawing, smallest word 16.00 to 16.36px at 1440, 1024 and 375; page weight 210 to 216 KB; six outside links 200.
  S10-checks recorded in review-1/DECISIONS.md (it reaches docs/ with the next branch). All ten stories are live.
- 2026-12-05 01:45 UTC: release walkthrough (decision WT): Opus 5.5 01:20 to 01:35, BLOCKER FOUND (73 rows: 49 PASS, 2 FAIL,
  3 UNCLEAR, 19 NOT VISIBLE; 1 MEDIUM); Fable 5.2 01:20 to 01:40, BLOCKER FOUND (74 rows: 46 PASS, 2 FAIL, 7 UNCLEAR,
  19 NOT VISIBLE; 1 MEDIUM, 2 LOW, 2 PARKED). Reports in C:\Users\chris\walkthroughs\cr6-*\REPORT.md. Both MEDIUMs are
  one finding (F1): the homepage is 3,922px at 1024 in dark, 1px over 3,921 (the dark scheme's border under the opening;
  the height check measured light only, a check that listed one form instead of proving the outcome). Branch
  cr-6/walkthrough-fixes: the height check now measures light and dark (seen failing on 3,922); the dark line drawn as
  an inset shadow (no height); both schemes 3,921. LOW F2 (a README line for a visitor) and F3 (breadcrumb data named as
  data in REQUIREMENTS.md) taken; the stale 3,916 in the S3 row points to the rows that replaced it. PARKED: a visible
  breadcrumb trail. Owner, same session: /playbook shows the build-loop skill's latest text (updated 5 Dec 01:38 UTC,
  sha256 495a57e1...): copied byte for byte into docs/cr-5-sources/, section regenerated; the other two skills unchanged.
- 2026-12-05 01:59 UTC: walkthrough fixes, review round 1 (Fable 5.2, high, fresh session; review-wt/REVIEW.md): CHANGES NEEDED,
  0 HIGH, 3 MEDIUM, 3 LOW. M1: the inset shadow broke C6 ("no shadows"), which C6's check could not see (sections only,
  light only): the line is a border again (1px less padding under it first: the site-wide consistency check then saw
  71px against 72px, so instead the next section starts 1px under the border, and the band is positioned so its line is
  drawn above that section; the Tools menu, z-index 5, stays above it); C6's check now reads the opening too, in light
  and dark (seen failing on the shadow); the opening's check holds the border, the next section's start equal in light and
  dark, and the line on top (seen failing with the band unpositioned); page height and headline equal at 12 widths. L1 (no line in forced colours) closes with it. M2: CR5-8
  (new) holds each skill copy to its recorded sha256 (seen failing on main's build-loop copy). M3: the sources' README
  and the generator's comment say when each copy was taken; "two rules added and two amended". L2: the WT path. L3: the
  CR6-3 row's rewording (the navigation's screen-reader name stays "Main", spec C2's markup) answers the Fable walker's
  UNCLEAR on that row; named here and in the pull request. Owner WF-1B: the date line is "Skill text as updated on
  5 December 2026."
- 2026-12-05 02:12 UTC: walkthrough fixes, review round 2 (fresh session; review-wt-r2/REVIEW.md): CHANGES NEEDED, 0 HIGH, 2 MEDIUM,
  1 PARKED; all six round 1 findings closed. M2: the CR5-4 row and pdf-overview.json's source line still gave the 3 December
  date line: fixed (the page is unchanged). M1: the widened C6 check reads the homepage's opening only (main > .hero), not
  the other 14 pages' openings: another way around the check round 1's fix was meant to close. Under build-loop 2.5 (as
  updated on 5 Dec) no further form is added: put to the owner as WF-2 (an outcome check over every ground in main, which
  restarts the review at round 1, or the gap accepted as a known limit). PARKED P1: the /advisory cards' faint shadow and
  one gradient mark on two prompt pages, deeper than C6's check reads (on main since before CR-6).
- 2026-12-05 02:22 UTC: owner WF-2A: C6's check reads every ground in main (main > *, its .wrap and their content) on all 15 pages in
  light and dark, and sees at least two grounds a page. Seen first: a shadow planted on the other pages' openings passed the
  round 2 check and fails the new one (first on /tools); passes without it. The review starts again at round 1, on Claude
  Opus 5.5 at high effort only (owner).
- 2026-12-05 02:42 UTC: walkthrough fixes, new review round 1 (Claude Opus 5.5, high, fresh session, as the owner asked;
  review-wt-r3/REVIEW.md): APPROVE, 0 HIGH, 0 MEDIUM, 1 LOW, 1 PARKED. L1 taken: the sources' README says to update the
  hash in CR5-8 too. PARKED P1 (an opinion on WF-2A): "their content" reads wider than the column's direct children the
  check reads; the /advisory cards' faint shadow and the prompt pages' gradient mark sit deeper (as round 2's P1).
- 2026-12-05 02:47 UTC: PR #47 (walkthrough fixes, /playbook build-loop text) merged by the owner (chrisz-glitch), merge
  commit a8afffd. Branch deleted on both sides. Deploy run 47469593644: checks and deploy success at 02:51 UTC. Live
  checks (wt-live): all 9 pass: homepage 3,921px at 1024 in light and dark; live build v=a8afffd1; dark line a 1px
  border, no shadow, drawn on top; no line in light; /playbook shows both new rules, "Skill text as updated on
  5 December 2026." and "about 2,160 words"; sitemap /playbook 2026-12-05; /playbook 271 KB. WT-checks recorded in
  review-1/DECISIONS.md (not yet in the repository).
- 2026-12-05 03:09 UTC: owner's cleanup and follow-ups (decisions CL and FU). Done: both walkthrough folders to the Recycle
  Bin (CL-1C); the handover folder trimmed from 227 MB to 42 MB (CL-3B; 178 MB to the Recycle Bin); the two GitHub branches
  backup/live-site-2026-12-01 (b8b2b6e) and claude/practical-allen-7yoa6i (2cbfc72) deleted, both already in main; the local
  preview servers on 4181 and 4173 stopped, temporary files and test output removed. Branch cr-6/follow-ups: CR5-6 fixed (the
  test ran the generator by a URL path, /C:/... on Windows; the generator read a Windows path as a web address; both now use
  file paths; CR5-6 passes on Windows for the first time); /tools's AsRecorded receipt names the accounts by role (D7; the
  check seen failing on the old names; /asrecorded-prompt keeps an account name inside the tested prompt, byte for byte,
  CR4-9); the decision log and this build plan copied into docs/ (CL-2A). TL-1 and BC-1 shown to the owner as before/after
  pictures (artifact "Tools Line and Breadcrumb").
- 2026-12-05 03:16 UTC: follow-ups, review round 1 (Claude Opus 5.5, high, fresh session; review-fu/REVIEW.md): CHANGES NEEDED, 0 HIGH,
  2 MEDIUM, 1 LOW, 1 PARKED. M1: /tools's sitemap lastmod set to 2026-12-05 (its text changed). M2: the D7 check reads the
  whole served page, not only main (a name in the head, header, footer or an attribute would now fail). L1: the check in
  its own group. PARKED P1: the generator writes LF into a CRLF checkout (normalised on commit; CR5-6 compares LF text).
- 2026-12-05 03:17 UTC: owner TL-1A and BC-1B. /tools's Details for engineers links the three technical pages (the mock-up's line,
  with the site's touch area on its links); its check seen failing first; copy list 531. No visible breadcrumb (BC-1B).
  Round 1's M2 fix seen biting: a name planted in /tools's head fails the D7 check, which reads the whole served page.
- 2026-12-05 03:24 UTC: follow-ups, review round 2 (Opus 5.5, high, fresh session; review-fu-r2/REVIEW.md): CHANGES NEEDED, 0 HIGH,
  1 MEDIUM; round 1's M1, M2, L1 closed. M3: the TL-1A check proved the line before the README line but not after the
  table: it now holds the section's whole order (heading, table, the line, the README line), seen failing with the line
  moved above the table.
- 2026-12-05 03:29 UTC: follow-ups re-check of M3 (Opus 5.5, high, fresh session; review-fu-r2c/REVIEW.md): APPROVE.
- 2026-12-05 03:29 UTC: FOUND (owner asked): /playbook's "three phases" graphic, Option B, approved with the final design on 4 Dec
  (entry above, "owner: playbook option B"), was never built: the live page still shows the moons with the two "You"
  circles, and its words are under 16px (9.8 to 14.8px; decision A2 asks 16px). Root cause: the story table (section 5)
  was made from the spec's change list; the graphic came from the mock-up review, not the spec, and was never added as a
  story or a requirement row. Contributing: each story's review compared only its own pages with the mock-up; no step
  compared the whole built site with the whole mock-up before the release; the walkthrough checks requirement rows, and
  none named it; the old drawing's checks (CR3-9 and others) kept it green. A text-and-drawing comparison of every
  mock-up page with the built site found this the only approved change not built (every other difference is a later owner
  decision). Prevention proposed to the owner: that comparison as a release gate. First occurrence.
- 2026-12-05 03:45 UTC: CORRECTION to the FOUND entry above (investigation/ROOT-CAUSE.md): Option B was not the only approved change
  missed, and this is not a first occurrence. Proposal 2 (the /tools line linking the technical pages), approved on 4 Dec
  at 01:51, fell through the same gap; S8's review flagged it as "in no story" and it was parked, then asked again as
  TL-1 by mistake (built in PR #48). The decision log also lacked rows for A1, A2, A3, proposals 2 and 4 and Option B, and
  W1 still said the spec is the design: rows A1, A2, PB, A3, P2, P4 written from the session record; W1 and TL-1 put
  right.
- 2026-12-05 03:45 UTC: S13 (/playbook's three phases, decision PB) on cr-6/s13-playbook-phases, stacked on cr-6/follow-ups. Checks
  first (three S13 checks failing on main); the mock-up's section ported byte for byte, its rules from the mock-up's
  stylesheet; ten rules only the old drawing used removed. The full suite found the approved design overflowing at 200%
  text on phones (E1-S2-5, CR5-7): a container query in rem puts each moon above its text there (checked: beside at 100%,
  above at 200%). The checks that held the old drawing changed: /playbook off PICTURES, NEW_PICTURES and
  DRAWING_DIFFERENCES; the moon path test retired. A2 as one site-wide check (failing on main at /playbook, 375px).
- 2026-12-05 04:01 UTC: S13 review round 1 (Opus 5.5, high, fresh session; review-s13/REVIEW.md): CHANGES NEEDED, 0 HIGH, 3 MEDIUM, 1 LOW,
  1 PARKED. M1: at 200% text just above 832px the third phase ran past the figure (the 52rem media query does not follow
  the page's text size): the three-in-a-row now follows the figure's own width (container query, 44.5rem, which switches
  at 830px at the normal size); a 200% check from 320 to 1920px holds every line inside the figure and its column (seen
  failing at 832px before the fix). M2: the CR-3 late-wording check's /playbook line asserted nothing: it reads /aschecked
  only. M3: the site-wide A2 check measures each word by its screen transform, any drawing form. L1: a stale comment.
  PARKED: h3 at min(1.5rem, 7vw) reads smaller than body text at 200% on phones (site-wide S5 rule).
- 2026-12-05 04:09 UTC: S13 review round 2 (Opus 5.5, high; review-s13-r2/REVIEW.md): CHANGES NEEDED, 0 HIGH, 2 MEDIUM; round 1 all
  closed. M1: the three-in-a-row starts at 831px, not 830px (the entry above is wrong by 1px): records, comment and check
  say 831px and the check now tries 830 and 831. M2: the site-wide A2 check misses a word in a <tspan> with its own size
  (the site has none): another way around the check round 1's M3 fix closed, so under build-loop 2.5 no further form is
  added; put to the owner as S13-1 (an outcome check over every text node, which restarts the review at round 1, or the
  gap accepted as a known limit).
- 2026-12-05 14:46 UTC: owner: S13-1A, C6-1A; PV-1 to PV-4 to be evaluated by the owner in a separate session for a
  solution that applies to every build (rows S13-1, C6-1, PV). S13-1A built on cr-6/s13-playbook-phases: the A2 measure
  starts from every text node inside an <svg> that renders (any holder, page text in a foreignObject included), at the
  holder's font size times the smaller of the screen transform's two scales, and reports how many pieces it measured
  (54 to 56 a width; a run that measures none fails). A test drawing seen failing on the old measure (it missed all
  three small pieces), passing on the new. S13's review restarts at round 1 (Opus 5.5, high).
- 2026-12-05 14:53 UTC: PR #48 (follow-ups) merged by the owner (chrisz-glitch), merge 5faf620; #49 pointed at main, then
  cr-6/follow-ups deleted on GitHub (14:54 UTC) and locally; main merged into cr-6/s13-playbook-phases (5125db5). Checks
  changed by the merge recorded as FU-checks.
- 2026-12-05 14:54 UTC: S13 review, round 1 again after S13-1A (Opus 5.5, high, fresh session; review-s13-1a/REVIEW.md):
  CHANGES NEEDED, 0 HIGH, 1 MEDIUM. M1: the 16px checks allowed 15.95px, a bound in no record, and /aschecked's phone
  drawing drew a label at 15.995px at 375px. Confirmed and wider than reported: all twelve area labels (the check's
  two-decimal output showed them as 16). Fix: one bound, 16px less 0.001px, in the site-wide check and the S8 to S10
  drawing checks (seen failing: S9 and the site-wide check at 375px in both schemes); the labels at 17.61px (16.004px at
  375px), 0.01px over the mock-up, recorded in the stylesheet and REQUIREMENTS; the measure reports three decimals.
- 2026-12-05 14:58 UTC: #48's deploy (run 47533058132) failed at GitHub Pages ("Deployment failed, try again later"; the
  checks passed). A fresh run on main (47533539868, workflow_dispatch, 14:59 UTC) deployed 5faf620. Live: /tools names
  the accounts by role and neither account name; its "Technical detail:" line links the three technical pages; /playbook
  shows the skill text "as updated on 5 December 2026"; the sitemap dates /tools and /playbook 2026-12-05.
- 2026-12-05 15:05 UTC: S13 review round 2 after S13-1A (Opus 5.5, high; review-s13-1a-r2/REVIEW.md): APPROVE, 0 HIGH,
  0 MEDIUM, 0 LOW, 0 PARKED; round 1's M1 closed; nothing under 16px from 375px on any of the 15 pages at any width up to
  1920px in either scheme (strict 16px). Its wording note taken: REQUIREMENTS now names the 0.01px over the mock-up.
- 2026-12-05 15:18 UTC: PR #49 (S13) merged by the owner (chrisz-glitch), merge 2a5bdc2; cr-6/s13-playbook-phases deleted on
  both sides; deploy run 47535435956 success. Live: /playbook's figure.phases with "You say what you want" and "You hold
  the record" and no drawing text; the stylesheet's 44.5rem container query and /aschecked's 17.61px phone labels.
  Checks changed by the merge recorded as S13-checks. No pull request open; known issues: none open.
- 2026-12-05 15:19 UTC: owner: "reload the skills they update with findings from your report ... make sure both version
  are in sync" (row SK). engineering-playbook (a3cd4187...) and engineering-build-loop (b261e2ea...), updated at 15:02 UTC
  with the investigation's preventions, replace the copies in docs/cr-5-sources/ byte for byte on cr-6/skills-sync
  (user-walkthrough-qa unchanged, 2c1823ac...). CR5-8 seen failing on the new hashes first. Generator run; Length lines
  "about 2,690 words" (2,692 counted) and "about 2,440 words" (2,444 counted). Full local run: 926 passed.
- 2026-12-05 15:27 UTC: SK review round 1 (Opus 5.5, high, fresh session; review-sk/REVIEW.md): CHANGES NEEDED, 0 HIGH,
  2 MEDIUM, 1 LOW; the three copies byte for byte the installed skills, 926 checks pass. M1: the sources README said the
  build loop gained four rules since 3 Dec: five (one later extended). M2: CR5-8's comment still named the 01:38 UTC
  copy. L1 taken: REQUIREMENTS says both hashes were compared by hand, and drops "new". All three confirmed and fixed.
- 2026-12-05 15:30 UTC: SK review round 2 (Opus 5.5, high; review-sk-r2/REVIEW.md): APPROVE, 0 HIGH, 0 MEDIUM, 0 LOW, 0
  PARKED; round 1's three findings closed. PR #50 marked ready (CI success on f91aadf).
- 2026-12-05 15:33 UTC: PR #50 (SK) merged by the owner (chrisz-glitch), merge 47edc23; cr-6/skills-sync deleted on both
  sides; deploy run 47536884542 success (15:38 UTC). Live: /playbook equals main's site/playbook.html except the deploy's
  ?v=47edc232 on the stylesheet and script links; the Length lines read 2,690, 2,440 and 3,200 words; main's three copies
  equal the installed SKILL.md files by sha256 (a3cd4187, b261e2ea, 2c1823ac); CR5 checks pass on main (29). No pull
  request open; known issues: none open. (These two entries were first written to the handover copy only, lost when the
  repository's log was copied over it at 15:48 UTC, and restored at 16:00 UTC from the session record.)
- 2026-12-05 15:41 UTC: owner: "apply only what in the skills" (row RR). On cr-6/records-rules: every decision row has a
  home (column Home; the homes are mine, for the approvals audit to check); rows B, Gate, M and Small came over from the
  plan's 3a, where they were decided on 3 Dec but never logged; row S9-L1 records the one design difference that had no
  row (S9 review L1, approved by the merge of PR #45); the work list gains S13, WT-fixes, FU, SK and RR (built without a
  line in section 5). tools/check-records.mjs (RR-1) seen failing first: no Home column, 58 rows without a home, decision
  B cited without a row; RR-2 shows it catching each fault on made-up records. RR-3 compares the approved mock-up's words
  (docs/cr-6-design-text.json, 2,303 lines) with the build: 34 differences, each with its row; seen failing with the
  list emptied. QUALITY RISK: heveliusai.com has no project skill, so the places the skills say it names are named here
  and in REQUIREMENTS instead: the records program is tools/check-records.mjs; the session records are Claude Code's
  .jsonl files for the Hevelius folder, in %USERPROFILE%\.claude\projects\ (the folder named after the Hevelius path),
  and tools/owner-messages.mjs cuts the owner's messages from them for an approvals audit.
- 2026-12-05 15:58 UTC: approvals audit 1 (engineering-build-loop 2.10; Opus 5.5, high, fresh session, from the owner's 77
  messages cut by a program and the decision log, never the story list; audit-1/AUDIT.md): MISSES FOUND, 0 HIGH,
  6 MEDIUM, 1 LOW; everything approved is built and live, every miss is in the decision log. All seven confirmed against
  the messages and fixed: F1 rows HC ("Yes, keep the button") and S1-checks (PR #37's check change); F2 row S1-notes ("Fix
  menu, accept 2 and 3"); F3 P4's home S6; F4 D3's home S4, S6; F5 PV brought up to date (answered through the skill
  updates, applied as row RR); F6 Small reworded: the five inputs took their defaults by the plan's rule, not by the
  owner's words; F7 (LOW) row S8-L1, the AsBuild loop caption's 26-unit move. Limit: pictures the owner attached are
  not in the cut.
- 2026-12-05 16:10 UTC: RR review round 1 (Opus 5.5, high, fresh session; review-rr/REVIEW.md): CHANGES NEEDED, 0 HIGH,
  7 MEDIUM, 0 LOW, 1 PARKED. All confirmed and fixed. M1: the records check read "PB" and "HC" as answers to rows P and
  H, so either row could go missing unseen: an option letter now counts only after a digit or a hyphen, and the "decision"
  keyword alone ignores case (ids are case-sensitive; RR-2 holds both; removing row HC, PB or S1-notes now fails).
  M2: the mock-up comparison read words only: RR-4 now compares every displayed element's size, place across, font,
  colours and drawings' markup at 1440 and 390px. (For a while the snapshot was taken without the mock-up's ?a2=16
  option, which hid the AsRecorded ring's difference; review round 2's H1 put that right: see below.) RR-4 found
  two look differences with no row: the touch area on six new inline links, reported in PRs #42, #44 and #46 (row TA);
  and a block heading's space below, the mock-up's 1.5rem against the build's 1rem (S5's). Built at first, the 1.5rem broke
  spec C6's rule (twice the space above: 64px above, 40px below at 390px) and the one-look check (7 checks failed), so
  it was taken back: row HS, open for the owner (HS-A keep 1rem, HS-B the mock-up's). RR-4 seen failing before HS and TA
  were listed. 58 look differences, each with its row.
  M3: the row for "Fix menu, accept 2 and 3" renamed S1-notes (its old id named S1 review round 1's first finding). M4: the plan's 3a no longer
  says the owner decided Small. M5: PV and SK give 15:19 UTC (M74's time), M gives 4 Dec 00:34 UTC ("M ok"). M6: the
  session records' place and tools/owner-messages.mjs named. M7: S1-checks names the 404 check too. PARKED: older
  parts of playbook 1.5 (each row's "what would reopen it" and date) not applied to every row.
- 2026-12-05 16:29 UTC: RR review round 2 (Opus 5.5, high; review-rr-r2/REVIEW.md): CHANGES NEEDED, 2 HIGH; round 1's
  M1 and M3 to M7 closed. H1: I had taken the design snapshot without the mock-up's ?a2=16 option, the state the owner
  was shown decision A2 in, and wrote that "the rings match": that redefined the approved design and hid a difference.
  Snapshot retaken with ?pb=b&a2=16 (the size attributes the mock-up's script writes into drawing words set aside, as
  its own note says the build sets them in the stylesheet); one difference more: AsRecorded's ring, 1310 x 945px in the
  mock-up at 1440 against the build's 832 x 600: row RS, open for the owner. H2: row HS said the 1rem was there "since
  before CR-6" and that S5 "kept" it: S5 (cc42bdd) changed the site's 1.5rem, which the mock-up keeps, to 1rem so that
  headings meet C6, and logged it as built from the mock-up: row HS corrected. 59 look differences, each with its row.
  QUALITY RISK: RR-4 fails in CI (1,020 differences): the looks snapshot was taken on Windows, CI draws text on Linux;
  decision RR4 is with the owner (the mock-up in the repository, or the check run on this PC only).
- 2026-12-05 16:36 UTC: RR review round 3 (Opus 5.5, high; review-rr-r3/REVIEW.md): APPROVE, 0 HIGH, 0 MEDIUM, 0 LOW.
  CI on a53aecc: 929 passed, RR-4 failed (row RR4, open). PR #51 stays a draft until RR4, HS and RS are answered.
  (Written to the handover copy first; it reaches docs/ with #51's next commit.)
- 2026-12-05 17:05 UTC: owner: "HS-A, RS-A, RR4-A". Rows HS and RS decided (not building: the 1rem and the 832px ring
  stay); RR4: before publishing, the mock-up's content not already on the live site was read (older page text, the
  preview script and stylesheet, comments; its /tools receipt names the two accounts, as PR #48 and the history do),
  then its site folder copied unchanged into docs/cr-6-mockup/site/ (1.5 MB; the deploy publishes site/ only). RR-3 and
  RR-4 now serve it beside the build and read both in the same browser; the Windows snapshots (docs/cr-6-design-text.json,
  docs/cr-6-design-looks.json) and tools/make-design-text.mjs are removed.
- 2026-12-05 17:15 UTC: CI on 1b6f42b (mock-up and build read in one browser, on Linux): 929 passed; RR-4 failed on two
  table cells of /aschecked-technical's fourth row (rows Facts, S9-2, S9-L1) that differ in width there but in width and
  height on Windows: text is laid out a little differently on the two systems. RR-4 now passes an element when the
  properties that differ are among those listed for it, and still fails on a property not listed and on a listed
  element that no longer differs (seen failing with /advisory's touch-area entries taken out).
- 2026-12-05 17:21 UTC: CI on 5c4e7bb: 929 passed; RR-4 failed the other way: 14 listed look differences (shifts of 2
  to 3px in /asrecorded's record table, one row height in /aschecked-technical) do not cross the 1px tolerance with
  Linux's text layout. Those 14 entries are marked "only": "win32": still required on Windows, not on Linux. Every
  other entry is required on both.
- 2026-12-05 17:31 UTC: RR re-check after round 3 (Opus 5.5, high; review-rr-r4/REVIEW.md): APPROVE, 0 HIGH, 0 MEDIUM,
  0 LOW; docs/cr-6-mockup/site/ equals the handover's mock-up; HS, RS and RR4 as decided. Its two notes taken:
  REQUIREMENTS RR-4 says that a listed element passes on its listed properties and that the 14 Windows-only entries
  are required on Windows only. CI on 2659e64: 930 passed.
- 2026-12-05 17:39 UTC: PR #51 (RR) merged by the owner (chrisz-glitch), merge 8fb5a80; cr-6/records-rules deleted on
  both sides. The push deploy (47549077490) failed at GitHub Pages ("Deployment failed, try again later", 17:43 UTC);
  a fresh run on main (47549510369, workflow_dispatch) deployed 8fb5a80 at 17:47 UTC. #51 changed nothing in site/;
  live: / and /playbook 200; /docs/cr-6-mockup/site/index.html and /mockup.js 404 (the mock-up is not published).
  No pull request open. This is the third Pages failure (4 Dec at S7, 5 Dec at #48 and #51). On 4 Dec the owner chose
  the manual retry ("D1 wait and retry", M43, 19:06 UTC) and the plan said a wait-and-retry step in the deploy would
  follow only if it happened again; it happened again at #48 and I did not raise it then. Put to the owner now as DP.
  (Written to the handover copy; it reaches docs/ with the next branch, copied from this copy to docs/, not back.)
- 2026-12-05 17:50 UTC: owner: "A but do not use Fable anymore since it limit is almost done" (rows DP, NF); then "activate
  away protocol" (keep-awake on). Row DR records the 4 Dec choice under its own id. On cr-6/deploy-retry: DP-1 written
  first and seen failing ("two deploy steps"); the deploy job's deploy-pages step may fail, then waits 60s and deploys
  the same upload once more (id deployment_retry), failing the job only if that fails too; the environment's address
  comes from whichever try published. Sources read (actions/deploy-pages README and action.yml; issues #418, #454): no
  built-in retry, and nothing says whether a second deployment of the same upload in one run is accepted: to prove on the
  first real failure, with DR's fresh run as the fallback. The workflow parses as YAML (PyYAML); the deploy job does not
  run on pull requests, so CI checks its shape (DP-1), not its behaviour.
- 2026-12-05 17:59 UTC: DP review round 1 (Opus 5.5, high, fresh session; review-dp/REVIEW.md): CHANGES NEEDED, 2 HIGH,
  1 MEDIUM; the retry itself behaves as rows DP and DR say. H1: the workflow comment and DP-1's header said "Deployment
  failed, try again later" three times; on 4 Dec the failure was different (the upload not found yet, 0.4s after it
  finished; the entry of 18:50 UTC that day): reworded in both and in REQUIREMENTS. H2: the environment address took the
  first try's address first, and a first try that fails at "try again later" has already set one, so the 17:50 entry's
  "comes from whichever try published" was untrue: the retry's address now comes first. M1: DP-1 now pins the wait at
  exactly 60 seconds and holds that neither try names another package (each seen failing: a 600s wait, a retry with
  artifact_name). CORRECTION to the 17:50 entry: read "the environment's address is the second try's when it ran, else
  the first try's".
- 2026-12-05 18:06 UTC: DP review round 2 (Opus 5.5, high; review-dp-r2/REVIEW.md): APPROVE, 0 HIGH, 0 MEDIUM, 0 LOW;
  round 1 closed. CI on 339a071: success. PR #52 marked ready. (Handover copy first; copy it to docs/ on the next
  branch.)
- 2026-12-06 20:39 UTC: PR #52 (DP) merged by the owner (chrisz-glitch), merge 05ccea9; cr-6/deploy-retry deleted on both
  sides. Its own deploy (run 47699012043) used the retry: the first deploy-pages found 0 artifacts 0.9s after the upload
  (20:43:37 UTC, the 4 Dec kind of failure), the job waited 60s, and the second try found the upload, created the
  deployment and reported success (20:44:43 UTC). Row DP is proved for that kind; the "try again later" kind (the
  deployment created, then refused) is still to prove. Live serves styles.css?v=05ccea99. No pull request open.
  (Handover copy first; copy it to docs/ on the next branch.)
- 2026-12-06 21:01 UTC: owner (20:42 UTC): "prompt have been updated to catch more issues ... reflect it on the website.
  present me mock up before build and show it vs current state" (CR-7, design in cr7-2026-12-06/). Sources read: the
  two attached PDFs (the same 14-page report of 5 Dec: v1.1 not released, prompt v2 replaces v1) and the explainer PDF
  of 5 Dec (prompt v2 word for word, p18-20). Mock-up (cr7-2026-12-06/mockup/site/, from the live site at 05ccea9):
  30 changes on /aschecked-prompt, /aschecked, /aschecked-technical and /tools. Design review (Opus 5.5, high):
  round 1 CHANGES NEEDED, 1 HIGH, 7 MEDIUM, 3 LOW, all taken except filling the November date (owner's S9-2B);
  round 2: 2 MEDIUM left open, both one-sentence fixes, made. Before/after page published (private):
  https://claude.ai/artifact/AhvMA7N3gxKCis5s91btzs. Three decisions with the owner: CR7-1 (version 1 kept below),
  CR7-2 (cost and time), CR7-3 (the v1.1 test on /aschecked-technical). Nothing built.
- 2026-12-06 21:18 UTC: owner (21:05 UTC): "CR7-1 only show what have changed below version 2 in a closed section,
  CR7-2A, CR7-3A" (rows CR7, CR7-1 to CR7-3; CR7-1 is the owner's own option). On cr-7/prompt-v2: version 2 saved in
  docs/cr-7-sources/ (sha256 5f5b9ae9b1da..., 682 words); tests/cr7.spec.mjs (5 checks) seen failing on main, then the
  approved edits applied to site/ by the mock-up's own script (cr7-2026-12-06/make-mockup.py, which also proves version 2
  is version 1 plus two lines); sitemap dates for the four pages. Existing checks changed, each listed in REQUIREMENTS:
  CR4-9, CR4-11, CR6-6, C5 item 2, S9's evidence and words data, the copy list (531 to 544, docs/cr-7-copy-changes.json),
  RR-3 and RR-4's differences (89 new, each naming its CR-7 row; the November row's entry names S9-2, S9-L1 and CR7;
  one stale Windows-only entry removed). Full run: 935 passed, 1 failed: E4-S3-2 on /asbuild (largest paint 2,508ms
  against 2,500ms while the suite ran in parallel; 3 of 3 alone): QUALITY RISK, a timing check that can miss under load.
- 2026-12-06 21:28 UTC: CR-7 code review round 1 (Opus 5.5, high, fresh session; cr7-2026-12-06/review-code/REVIEW.md):
  CHANGES NEEDED, 1 HIGH, 4 MEDIUM, 2 PARKED; CI on 4854829 passed. All confirmed and fixed. H1: /tools' own "15 every
  round" tile still unlabelled: labelled, with its copy entry (hub.T8.t2) and differences. M1: the labels check looked
  only for five old forms: it now also requires the bare endings gone and the /tools tile labelled (seen failing on
  /tools first). M2: the closed section sat on <details class="qa">, so it had no box and no sign that it opens: it is
  now <div class="qa"><details>, as on /tools and /advisory. M3: seven /aschecked-technical look entries whose listed
  properties CR-7's fifth row widened also name CR7-3; besides the stale Windows-only entry, the /aschecked 390px
  height of main (S9-1) left the list too, as RR-4 now finds the differences inside it; REQUIREMENTS' counts (84 word
  entries, 99 look entries, 13 Windows-only) updated. M4: a check runs the AsChecked word list over every new or
  changed text in docs/cr-7-copy-changes.json. The mock-up script now starts from main's site (SITE_FROM) and gives
  the four pages byte for byte as built. PARKED, for the owner: (P1) the technical page's limits line says "the tool
  versions of November 2026" (the explainer's words) though the fifth test ran in December, and the fifth row sits
  under "Result for the recommended setting"; (P2) the v1.1 point compares v1.1 in Auto mode with v1.0.0's 15.0 from
  plan mode on an older version, which the report and explainer call confounded, and the approved text does not say so.
- 2026-12-06 21:35 UTC: owner (21:32 UTC): "keep wording as it is" on the review's two parked points (row CR7-W).
  CR-7 code review round 2 (Opus 5.5, high; cr7-2026-12-06/review-code-r2/REVIEW.md): APPROVE, 0 HIGH, 0 MEDIUM, 0 LOW;
  round 1's five findings closed. CI on 8a710af: success. Its two observations below the bar: RR-4's row list in
  REQUIREMENTS named S9-1 and CR7-1, which no look entry carries now: corrected from the entries; with the closed section
  open, its last bullet sits 1px above the box's edge (the site's .qa rule pads a closing paragraph, not a list): not
  taken (cosmetic; a stylesheet change after the approval).
- 2026-12-06 21:56 UTC: PR #53 (CR-7) merged by the owner (chrisz-glitch), merge 6c65183; cr-7/prompt-v2 deleted on both
  sides. Deploy run 47706959706: success on the first try (22:00 UTC; the retry steps skipped). Live check (10 of 10,
  cr7-2026-12-06/live-check.mjs): /aschecked-prompt shows version 2 byte for byte, one prompt box, its heading, length
  and fingerprint, the closed "What changed from version 1" with the two added lines, the version 2 block and the
  labelled cost; /aschecked's flow and tiles, /aschecked-technical's five tests and fifth row, and both /tools figures
  labelled "version 1"; the site serves the 6c65183 release. No pull request open. (Handover copy first; copy it to
  docs/ on the next branch.)
- 2026-12-06 22:25 UTC: owner (22:24 UTC): "1 and 3, skip the walkthrough": approvals audit 2 over the owner's messages
  since the last audit (5 Dec 2026, 15:41 UTC), and a records pull request (cr-7/records) with its fixes and the log
  entries not yet in docs/. No walkthrough for CR-7 (row CR7-WT). QUALITY RISK: the CR-7 release was not walked through
  by a first-time user; its six checks and the live check (10 of 10) stand in for it.
- 2026-12-06 22:30 UTC: approvals audit 2 (Opus 5.5, high, fresh session, the owner's 13 messages since 5 Dec 15:41 UTC
  and the decision log; cr6-2026-12-03/audit-2/AUDIT.md): MISSES FOUND, 0 HIGH, 1 MEDIUM; 16 instructions and approvals
  checked, 15 pass; everything approved is built as the rows say and the three reported merges are live. F1: "activate
  away protocol" (5 Dec 17:50 UTC) had no row: row AW, covering the two earlier requests too (4 Dec 21:37, 5 Dec 03:34),
  which audit 1 had listed as needing none.
- 2026-12-07 00:11 UTC: owner chose PS-A (00:07 UTC): the project skill `.claude/skills/heveliusai-com/SKILL.md` on branch
  ps/project-skill, stacked on cr-7/records (#54), with checks PS-1 to PS-5 (`tests/ps-skill.spec.mjs`), seen failing
  (5 of 5, no file) before the skill was written, and seen catching a made-up row, file and command. Found while
  gathering the facts (7 Dec 2026, 00:08 UTC, from the GitHub API): `main` has no branch protection and no ruleset, and the Claude Code
  settings hold no deny rule, so "the owner merges" (2.6), credentials (3.1) and settings (3.4) rest on instruction only,
  and no check proves locked tests unchanged (2.2): one QUALITY RISK, the owner's step; the skill says so.
- 2026-12-07 00:22 UTC: PS review round 1 (Opus 5.5, high, fresh session; cr6-2026-12-03/review-ps/REVIEW.md): CHANGES NEEDED, 0
  HIGH, 5 MEDIUM, 3 LOW, 1 PARKED; all confirmed, all fixed. M1: the checks held only some names (five of eight shell
  commands not held): PS-2 now holds npm's own commands and the workflow in `gh workflow run`, PS-3 reads paths anywhere
  in a code span, PS-4 reads the "decision" form of a citation too; the review's nine mutations are all caught now
  (review-ps/mutate-fix.mjs), and the skill and row PS say what is not checked. M2: where the session records are. M3:
  the build plan named as the control file. M4: the handover's two word rules (plain words with terms defined; diagrams
  as brand pictures). M5: PS-5 at 12,000 characters, the agreed size. L1 to L3 taken; P1 (a restore instruction for
  `npm run images`, in no record) dropped, the fact kept.
- 2026-12-07 00:31 UTC: PS review round 2 (Opus 5.5, high, fresh session; cr6-2026-12-03/review-ps-r2/REVIEW.md): APPROVE, 0 HIGH,
  0 MEDIUM, 2 LOW; all nine round-1 findings closed; its own 20 edits to the skill, 17 caught, the 3 missed a program
  word or a flag. Both LOW taken: the skill, row PS and the check's header say what is held (scripts and npm commands,
  workflows, files, rows) and what is not (command flags); two long lines wrapped.
- 2026-12-07 02:59 UTC: #54 (cr-7/records) merged by the owner (chrisz-glitch, 02:59:20 UTC, merge commit 7516fcf);
  #55 pointed at main before cr-7/records was deleted on both sides; deploy run 47739240212 started (no site change);
  ps/project-skill takes in main.
- 2026-12-07 03:09 UTC: #55 (ps/project-skill, decision PS) merged by the owner (chrisz-glitch, 03:09:29 UTC, merge commit
  fc639cf) after its CI passed on b2e6406 (03:06 UTC); ps/project-skill deleted on both sides; no pull request open.
  Deploy run 47740418646 started (no site change). This entry reaches `docs/` with the next records change.
- 2026-12-07 14:06 UTC: deploy after #55 passed (run 47740418646, checks and deploy, 03:14 UTC); live site 200. Owner
  chose QR-3 (14:06 UTC): no control added for 2.2, 2.6, 3.1 and 3.4, an accepted QUALITY RISK (row QR); the locked-tests check is
  parked. Rows QR and the parking line reach `docs/` with the next records change.
- 2026-12-07 16:36 UTC: FP: the owner asked for the new photo (16:34 UTC); decision FP, branch fp/founder-photo. Checks
  FP-1 to FP-3 (`tests/fp.spec.mjs`) written first: FP-2 failed on the old photo (mean difference 26.2 per channel,
  limit 4), FP-3 failed once the large photo was new and its small copy old (25.7); all three pass after
  `node tools/make-founder-photo.mjs` and `npm run images`. That run also rewrote six share PNGs this story does not
  need; they were restored from main. `/` and `/about` move to 2026-12-07 in the sitemap. This pull request also
  carries the records waiting since #55 (two log entries, row QR, one parking line).
- 2026-12-07 16:46 UTC: FP review round 1 (Opus 5.5, high, fresh session; cr6-2026-12-03/review-fp/REVIEW.md, 16:39 to
  16:45 UTC): CHANGES NEEDED, 0 HIGH, 1 MEDIUM, 1 LOW. F1 (MEDIUM, confirmed): FP-2 checked the file but not that
  `/about` shows it; FP-2 now also opens `/about` and holds the portrait's `src` and the structured data's `image`,
  each seen failing on a wrong address. F2 (LOW, not reproducible): the reviewer measured 25.76 for FP-3 on the stale
  copy, this run printed 25.67; the log keeps the measured 25.7. CI passed on a202f60 (16:43 UTC).
- 2026-12-07 16:58 UTC: #56 (fp/founder-photo, decision FP) merged by the owner (chrisz-glitch, 16:58:08 UTC, merge
  commit 44c6ab6) after review round 2 APPROVE (cr6-2026-12-03/review-fp-r2/REVIEW.md) and CI on 8678e28 (16:52 UTC);
  fp/founder-photo deleted on both sides; no pull request open. Deploy run 47872950547 started. This entry reaches
  `docs/` with the next records change.
- 2026-12-07 17:03 UTC: deploy after #56 passed (run 47872950547, checks and deploy, 17:03:18 UTC); both live founder
  photos are byte-identical to the repository (SHA-256), `/about` 200.
- 2026-12-07 18:07 UTC: FP2: the owner sent a newer photo (18:05 UTC, "update website with this photo"); decision FP2, branch
  fp2/founder-photo. FP-1 and FP-2 changed first, by that decision (the new file's SHA-256; the cut 716 x 895 at x 101,
  y 0): FP-2 failed on the old photo (mean difference 34.45 per channel, limit 4); all three pass after
  `node tools/make-founder-photo.mjs` and `npm run images`. That run also rewrote six share PNGs this story does not
  need; they were restored from main. The sitemap already shows 2026-12-07 for `/` and `/about`. This pull request
  also carries the two entries waiting since #56.
- 2026-12-07 18:15 UTC: FP2 review round 1 (Opus 5.5, high, fresh session; cr6-2026-12-03/review-fp2/REVIEW.md, 18:10 to
  18:14 UTC): APPROVE, 0 HIGH, 0 MEDIUM, 0 LOW, 0 PARKED. Draft PR #57 opened; this entry reaches `docs/` with the
  next records change.
- 2026-12-07 18:15 UTC: CI on 74f68e1 passed (run 47887453292, checks, 18:15:30 UTC); #57 marked ready for the owner.
- 2026-12-07 19:43 UTC: #57 (fp2/founder-photo, decision FP2) merged by the owner (chrisz-glitch, 19:42:59 UTC, merge
  commit 803a3c0) after review round 1 APPROVE and CI on 74f68e1; fp2/founder-photo deleted on both sides; no pull
  request open. This entry reaches `docs/` with the next records change.
- 2026-12-07 19:57 UTC: deploy after #57 passed (run 47904235680; GitHub started it at 19:51:22 UTC, about 8 minutes after the
  merge; checks 19:56:11, deploy 19:57:30 UTC); both live founder photos are byte-identical to the repository
  (SHA-256), `/about` 200.
- 2026-12-08 18:13 UTC: CO: the owner approved the company paragraph for `/about` (sent in full by 18:11 UTC: option 1A
  with "Florida, USA"); decision CO, branch co/company-text. E5-S2-3 changed first, by that decision: it failed on the
  old paragraph, and its new structured-data line failed on its own while only the visible paragraph was new; it passes
  with both changed. `/about` moves to 2026-12-08 in the sitemap. This pull request also carries the four entries
  waiting since #57.
- 2026-12-08 18:16 UTC: CO gate: the first `npm run check` failed 3 of 945 (RR-3 and RR-4: the new paragraph's words and height
  had no row in `docs/cr-6-design-differences.json`; CR-4: its structured-data line still held the old sentence). I
  committed and pushed 79149dd before reading the failure (no pull request yet; a QUALITY RISK reported to the owner):
  my summary line read the background job's exit, not the gate's. Fixed: the four differences are listed (under row CO); CR-4's
  line holds the new sentence (decision CO), row CO names both checks.
- 2026-12-08 18:18 UTC: CO gate, second run: 2 of 945 failed. RR-4: the company block's height difference listed under row HS is gone
  with the shorter text; its two entries (1440, 390px) leave `docs/cr-6-design-differences.json`. E4-S3-2 on
  `/asrecorded` (a timing check on a page this change does not touch) failed once under the full run's load and passed
  alone on all 14 pages: a flaky check, a QUALITY RISK reported to the owner.
- 2026-12-08 18:28 UTC: CO review round 1 (Opus 5.5, high, fresh session; cr6-2026-12-03/review-co/REVIEW.md, 18:21 to 18:27
  UTC): CHANGES NEEDED, 0 HIGH, 2 MEDIUM, 1 LOW, 1 PARKED; all confirmed. F1 (MEDIUM): the 18:18 entry's reason is
  untrue. The company block still differs in height from the mock-up; RR-4 no longer reports it on its own because the
  new paragraph inside it differs (`tools/design-looks.mjs` leaves such a box out). Removing the two entries under row
  HS stands; row CO now gives the true reason. F2 (MEDIUM): the 2026-12-07 19:57 entry's "GitHub started it at
  19:51:22 UTC" is wrong: run 47904235680 was created and started at 19:51:02 UTC (19:51:22 is when my wait loop saw
  it). F3 (LOW, taken): E5-S2-3 now holds the Organization's description itself; it failed with that description put
  back to the old text and passes as built. F4 (PARKED): a `node tools/serve.mjs` process on port 4173, started
  2026-12-07 18:13:40 UTC by the FP2 review session, was still running and every local gate since reused it (it serves
  files from disk, so the results stand); stopped at this entry's time.
- 2026-12-08 18:35 UTC: CO review round 2 (Opus 5.5, high, fresh session; cr6-2026-12-03/review-co-r2/REVIEW.md, 18:30 to 18:34
  UTC): APPROVE, 0 HIGH, 0 MEDIUM, 0 LOW, 0 PARKED; all four round-1 findings closed. Draft PR #58 open.
- 2026-12-08 18:35 UTC: LOC: the owner asked for the company's place as "Florida, USA" across the whole site (by 18:33 UTC);
  decision LOC, branch loc/florida on top of co/company-text (#58). Four places named Naples: `/about`'s line, its two
  descriptions and the structured data's address, and `/advisory`'s title. Checks first: LOC (new), E5-S2-3 and E5-S2-1
  failed on the old pages; all pass after the change. RR-3 lists the line's two differences. `/advisory` moves to
  2026-12-08 in the sitemap.
- 2026-12-08 18:35 UTC: CI on 116e937 passed (#58); #58 marked ready for the owner.
- 2026-12-08 18:45 UTC: LOC review round 1 (Opus 5.5, high, fresh session; cr6-2026-12-03/review-loc/REVIEW.md, 18:37 to 18:45
  UTC): APPROVE, 0 HIGH, 0 MEDIUM, 2 LOW, 2 PARKED. LOW 1 (taken): the 18:35 entry's "Four places" lists five mentions;
  Naples appeared five times (`/about`'s line, its two descriptions, its address; `/advisory`'s title). LOW 2 (taken):
  E5-S2-1's changed line now names decision LOC. PARKED: the LOC check reads the HTML pages only, not the site's other
  text files (none names a place today); REQUIREMENTS.md lists no rows for the checks changed since FP. CI on 9f18fde
  passed (run 48132552879, 18:43:02 UTC).
- 2026-12-08 18:49 UTC: CI on 0fca564 passed (#59); #59 stays a draft until #58 merges.
- 2026-12-08 18:51 UTC: #58 (co/company-text, decision CO) merged by the owner (chrisz-glitch, 18:50:54 UTC, merge commit 14b44ca)
  after review round 2 APPROVE and CI on 116e937; #59 pointed at main before co/company-text was deleted on both sides;
  main merged into loc/florida. Deploy watched; its result reaches `docs/` with the next records change.
