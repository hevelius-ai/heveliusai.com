# CR-4 design review: brief for a fresh session

Model: Claude Fable 5.2 at high effort, read-only (plan mode; Read, Grep, Glob and `gh api` GET calls only). Run after Fable's weekly reset, 2026-12-01 09:00 UTC.

## What to review

`docs/cr-4-design.html` on the branch `cr-4-three-tools` of `hevelius-ai/heveliusai.com`: the design for rebuilding the website around three tools (AsBuild, AsChecked, AsRecorded). It holds the owner's decisions (section 1), a fact sheet (section 2), and, for every block that changes, the current text and the new text.

## What to report

Report only what is wrong, each with its section, the exact text, the source that shows it and a grade (HIGH, MEDIUM, LOW):

1. A sentence in the new text that is untrue, or says more than its source supports.
2. A number not in the fact sheet, or a fact-sheet row that does not match its source.
3. A "current text" box that does not match the live site source (`site/*.html` at `b8b2b6e`).
4. A break of the site's word rules: "certified", "compliant" and "secure" never appear in new text (the existing /asbuild line "It does not make code bug-free, secure or compliant" stays); AsChecked is never called an audit, a certificate or a security scan and never says a project is safe; no version numbers or install commands; on /asrecorded none of approved, compliant, certified, secure, safe, audited, passed, and never "no AI".
5. Something the design must change to stay true that it misses (a page, a line or a link that names the tools or states a product fact).

Do not reopen the owner's decisions (section 1), propose new features or restyle text that is true. Anything else is graded PARKED and never blocks.

## Sources

- Live site source: `site/` at commit `b8b2b6e`.
- AsBuild: `hevelius-ai/asbuild`, PR #61 (latest head; it was `a41c21e`): `docs/with-the-check-prompt.md`, `docs/check-prompt.md`, `README.md`, `docs/DECISIONS.md` (D60, D62, D63). Local: `C:\Users\chris\Desktop\asbuild\AsBuild and the check prompt the full test report.pdf`.
- AsChecked: `hevelius-ai/aschecked`, PR #9 (latest head; it was `268d830`): `docs/with-a-quick-check-prompt.md`, `docs/how-we-tested.md`, `README.md`. Local: `C:\Users\chris\Desktop\aschecked\AsChecked vs a strong prompt test results.pdf`, `records\s7-71\results\RESULTS.json`.
- AsRecorded: `hevelius-ai/asrecorded`, `main` (`c1c5b11`) and PR #17 (latest head; it was `943bf3b`): `README.md`, `records/2026-11-10_to_2026-11-28/record.md`, `docs/with-the-gap-prompt.md`. Local: `C:\Users\chris\Desktop\asrecorded\BRD.md` (section 7, the wording rules), `deliverables\AsRecorded-overview.html`, `deliverables\AsRecorded-test-report.html`.

If a product pull request's head has moved since the design was written, check the design against the latest head and say where they differ.

## Output

A short report: a verdict (APPROVE, or CHANGES NEEDED if any HIGH or MEDIUM), then the findings, most serious first. Write nothing else and change no file.
