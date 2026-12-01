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
- The reviewed prompt texts the website will present, saved byte for byte in `docs/cr-4-sources/` (its README gives each file's repository, commit and SHA-256). They came from three pull requests the owner had closed, because the existing product repositories stay unchanged: AsBuild `a41c21e`, AsChecked `eb36c52`, AsRecorded `9c9abb7`. For AsRecorded, cite these texts, not the PDF test report: their reviews corrected figures in the PDF.
- AsBuild: `hevelius-ai/asbuild` `main`: `README.md`, `docs/DECISIONS.md` (D60, D62). Local: `C:\Users\chris\Desktop\asbuild\AsBuild and the check prompt the full test report.pdf`.
- AsChecked: `hevelius-ai/aschecked` `main`: `README.md`, `docs/how-we-tested.md`. Local: `C:\Users\chris\Desktop\aschecked\AsChecked vs a strong prompt test results.pdf`, `records\s7-71\results\RESULTS.json`.
- AsRecorded: `hevelius-ai/asrecorded` `main`: `README.md`, `records/2026-11-10_to_2026-11-28/record.md`. Local: `C:\Users\chris\Desktop\asrecorded\BRD.md` (section 7, the wording rules), `deliverables\AsRecorded-overview.html`.

Also check section 5a: each prompt page's headline and sections against its source text, and that the listed changes from the source are the only ones. The product repositories must not be changed by anything in this design.

## Part 2: an independent view on the structure

Separately from the findings above, read `docs/cr-4-structure-options.html` on the same branch. It lays out where the three tools and their prompts could live on the site: A (a page per tool, as the design is written), B (one page for all three), C1 (a hub page plus the tool pages at today's addresses) and C2 (a hub page plus tool pages moved under `/tools/`). It gives no recommendation on purpose.

Give your own view: which option you would choose for this site and its readers, why, how sure you are (a percentage), and what would change your mind. If you see a better arrangement than the four, describe it in a few lines. Check the facts in its first section against the sources and report any that are wrong as findings. This part is advice for the owner, not a gate.

## Part 3: the ecosystem story (read only after part 2 is written)

Only after you have written your view on the structure, read `docs/cr-4-hub-story.html`: the draft text for the `/tools` hub page that option C1 would add, telling how the three tools and their prompts hand work to each other. Report, as findings with grades as in part 1, any sentence that is untrue, says more than its source supports, or claims a link between the tools that does not exist. Then say in a few lines whether the story makes the three read as one way of working, and what is missing from it.

## Output

A short report: a verdict on the design (APPROVE, or CHANGES NEEDED if any HIGH or MEDIUM), then the findings, most serious first, then part 2's view on the structure, then part 3's findings and view on the story. Write nothing else and change no file.
