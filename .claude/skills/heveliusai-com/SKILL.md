---
name: heveliusai-com
description: The facts of the heveliusai.com repository that the owner's playbook leaves to a project skill - the site's rules, word rules, records and their paths, commands, CI and deploy, how reviews and walkthroughs are run, the owner's setup, and which safety rules a control holds and which rest on instruction only. Load it with engineering-playbook, engineering-build-loop and www-building before any work in this repository.
---

# heveliusai.com: the project's facts

The owner's general rules are in `engineering-playbook` and `engineering-build-loop`, the website rules in
`www-building`. This file only gathers this repository's facts, each decided already (decision PS, 7 Dec 2026); it adds
no rule. Where it and the decision log disagree, the decision log wins: fix this file in the same pull request.
`tests/ps-skill.spec.mjs` holds every package script and npm's own commands, each workflow, repository file and
decision row named here to exist; the `claude` command, command flags, the folders outside the repository and the
numbers are not checked.

## The site

- Public repository `hevelius-ai/heveliusai.com`. Static HTML and CSS in `site/`; no framework, no build step a visitor
  depends on, no backend. The deploy publishes `site/` only; everything else is checks and records.
- Nothing loads from another origin; the meta Content-Security-Policy stays (`default-src 'self'`, `connect-src 'none'`,
  `form-action 'none'`). No cookies, no analytics. Every page works with scripts off.
- Every page at most 400 KB downloaded. Text at least 16px (13px in the footer); every word in a drawing 16px or more
  from 375px wide (rows A2, S8-1, S13-1). WCAG 2.2 AA in both schemes.
- Header and footer are the same on every page; a check holds them equal. No Menu button, no sticky header, no theme
  switcher. Links to other websites open in a new tab and say so to screen readers (row N).
- The approved design is the mock-up, copied unchanged into `docs/cr-6-mockup/site/` (rows W1, RR4); RR-3 and RR-4 in
  `tests/cr6-records.spec.mjs` compare it with the build, and every difference names its row in
  `docs/cr-6-design-differences.json`.

## Words

- No "certified", "compliant" or "secure". A review tool is never an audit, a certificate or a security scan, and never
  says a project is safe. Methods are familiarity, never certifications.
- Strictly factual: no invented testimonials, clients or figures; every number from its named source; a claim with no
  source in the pages the site links goes to the owner (rows F1, F2, S9-2, S10-2).
- The founder text is not rephrased; employer names stay as written. No everyday analogies from the product documents.
- Plain words; define a working term where it first appears. Diagrams stay brand pictures, not flowcharts.
- When asking about wording, quote the whole current and proposed text.
- AsBuild, AsChecked and AsRecorded are finalized: their repositories are only read, never changed (row W2). Where a
  product document and a product repository disagree, the repository wins and the owner is told (row Facts).
- The site's copies of the products' prompts are in `docs/cr-4-sources/` (version 1) and `docs/cr-7-sources/`
  (AsChecked's quick-check prompt version 2, row CR7); each folder's README holds the hashes. Git stores them with LF
  endings: a hash check normalises line endings.
- `/playbook`'s skill section is written from `docs/cr-5-sources/` by `tools/make-playbook-skills.mjs`; when a skill
  changes, follow `docs/cr-5-sources/README.md` (row SK).

## Records

- Decision log: `docs/cr-6-decisions.md`, the table `| Id | Decision | Home |`. Every decision gets a row with an id used
  once and a home: a story id from the work list, "not building", "no build" or "open". `node tools/check-records.mjs`
  checks this, and `tests/cr6-records.spec.mjs` runs it in CI (row RR).
- Build plan: `docs/cr-6-build-plan.md`. Section 5 is the work list (one row per story, the homes above), section 8 the
  parking list, section 9 "Found on the way (not fixed)", the known issues (none open), section 10 the log, append-only,
  times in UTC from the clock or the service's stamp.
- The handover folder `Desktop\Hevelius\cr6-2026-12-03\` holds the working copies: `cr-6-build-plan.md` and
  `review-1\DECISIONS.md`, with every review's brief and report. Copy handover to `docs/`, never the other way (two log
  entries were lost that way once). CR-7's design and reviews are in `Desktop\Hevelius\cr7-2026-12-06\`.
- The control file is the build plan itself (it says so in its opening lines: decisions, merge order, open items, log),
  kept in the handover folder and copied to `docs/`; there is no separate one.
- Approved copy is held by checks: `docs/cr-6-copy-changes.json` and `docs/cr-7-copy-changes.json` change the CR-4 copy;
  `npm run copy` writes `tests/cr4-copy.json`. Change the copy source and its check in the same pull request, and list
  each changed check for the owner.
- An approvals audit reads the owner's messages from the session records with `tools/owner-messages.mjs`
  (`node tools/owner-messages.mjs <since> <out.md> <record.jsonl>`). The session records are Claude Code's `.jsonl`
  files for the Hevelius folder, in `%USERPROFILE%\.claude\projects\` (the folder named after the Hevelius path).
  Audits so far are in the handover folder's `audit-1\` and `audit-2\`.

## Commands (run from the repository root)

- `npm ci` once; `npm run check` is the full local gate: `npm run validate` (html-validate on `site/*.html`) then
  `npm test` (Playwright, Chromium). One file: `npx playwright test tests/cr7.spec.mjs`.
- `npm run serve` serves `site/` as GitHub Pages does (404 page, gzip). `npm run copy` after a copy change;
  `npm run images` after a logo change (it rewrites every PNG in `site/img/` and the small founder photo); the
  founder photo is cut from the owner's file `docs/founder-photo/source.webp` by `node tools/make-founder-photo.mjs`,
  then `npm run images` makes its small copy (rows FP and FP2);
  `npm run fonts` after a font version change.
- A page change moves its `lastmod` in `site/sitemap.xml` in the same pull request.

## CI and deploy

- `.github/workflows/site.yml` runs on every pull request: commit emails must be no-reply or company addresses, then
  html-validate and the full Playwright suite on Ubuntu 24.04 with Node 22. Its result is the verdict.
- On a push to `main` it deploys to GitHub Pages. If the deploy step fails, the job waits 60 seconds and deploys the same
  upload once more (row DP). If that fails too, start a fresh run: `gh workflow run site.yml --ref main` (row DR). Never
  re-run a failed run: it uploads a second package and the deploy refuses it.
- After a merge: check the merge commit's author, pull, delete the branch on both sides, watch the deploy, check the
  changed pages live, work through `docs/publish-checklist.md`, add the merge to the log.

## Reviews, audits and walkthroughs

- One model: Claude Opus 5.5 at high effort; never Claude Fable (row NF). So each review is a new headless session of
  the same model, started from its own folder with a `BRIEF.md`, never a fork or a subagent:
  `claude -p "Read BRIEF.md in this folder and follow it." --model claude-opus-5-5 --effort high --permission-mode auto --max-budget-usd <cap> --add-dir <repository>`,
  with `timeout` around it and its output to a log in the folder. Caps used: $4 to $15 a round.
- A walkthrough uses the `user-walkthrough-qa` skill with the live site as the product, from a new folder under
  `C:\Users\chris\walkthroughs\`, $25 cap a run (row WT, now Opus only). Skipping one is the owner's decision and a
  QUALITY RISK (row CR7-WT).
- No mutation-testing tool runs in CI.

## The owner

- Shell: Windows PowerShell 5.1. Times shown to the owner in US Eastern time; records stay UTC.
- The owner merges every pull request; I never merge, push to `main` or tag. Branches so far:
  `cr-6/s<n>-<short-name>` for CR-6 stories (the build plan's section 4), `cr-<n>/<short-name>` for other
  change-request work, `ps/project-skill` for this file.
- Show designs as a published before/after page with pictures; the owner does not judge from a local preview.

## Which rules a control holds (checked 7 Dec 2026)

- Credentials (playbook 3.1): no deny rule in the Claude Code settings; held by instruction only.
- Never merge or push to `main` (2.6): `main` has no branch protection and no ruleset on GitHub, and no deny rule;
  held by instruction only.
- Locked acceptance tests (2.2): no hook or CI check proves them unchanged; held by review only.
- Repository and organisation settings (3.4): no deny rule; held by instruction only.
- Unattended work (1.17): no sandbox or separate machine; it runs on the owner's PC, kept awake while
  sessions run (row AW).

Each of these is a QUALITY RISK until the owner adds a control; adding one is the owner's step.
