# CR-4 design review: brief for a fresh session

Model: Claude Fable 5.2 at high effort, read-only (plan mode; Read, Grep, Glob and `gh api` GET calls only). Run after Fable's weekly reset, 2026-12-01 09:00 UTC.

Work in this order, and write each part's answer before you open the next part's files.

## Part 1: an independent view on the structure (do this first)

Read only `docs/cr-4-structure-options.html` on the branch `cr-4-three-tools` of `hevelius-ai/heveliusai.com`, and the live site source (`site/` at `b8b2b6e`) if you need it. Do not open the other `docs/cr-4-*` files until you have written this part. The options page lays out where three tools (AsBuild, AsChecked, AsRecorded) and their three prompts could live on the site: A (a page per tool), B (one page for all three), C1 (a hub page plus the tool pages at today's addresses) and C2 (a hub page plus tool pages moved under `/tools/`). It gives no recommendation on purpose.

Give your own view: which option you would choose for this site and its readers (people who build with AI, and engineers who judge the tools), why, how sure you are (a percentage), and what would change your mind. If you see a better arrangement than the four, describe it in a few lines. Check the facts in its first section against the sources below and report any that are wrong as findings. This part is advice for the owner, not a gate.

## Part 2: the design

Then read `docs/cr-4-design.html`: the design for rebuilding the website around the three tools. It holds the owner's decisions (section 1), a fact sheet (section 2), and, for every block that changes, the current text and the new text.

Report only what is wrong, each with its section, the exact text, the source that shows it and a grade (HIGH, MEDIUM, LOW):

1. A sentence in the new text that is untrue, or says more than its source supports.
2. A number not in the fact sheet, or a fact-sheet row that does not match its source.
3. A "current text" box that does not match the live site source (`site/*.html` at `b8b2b6e`).
4. A break of the site's word rules: "certified", "compliant" and "secure" never appear in new text (the existing /asbuild line "It does not make code bug-free, secure or compliant" stays); AsChecked is never called an audit, a certificate or a security scan and never says a project is safe; no version numbers or install commands outside the three prompt pages (decision P1A); on /asrecorded none of approved, compliant, certified, secure, safe, audited, passed, and never "no AI".
5. Something the design must change to stay true that it misses (a page, a line or a link that names the tools or states a product fact).

Also check section 5a: each prompt page's headline and sections against its source text, and that the listed changes from the source are the only ones. The product repositories must not be changed by anything in this design.

Do not reopen the owner's decisions (section 1), propose new features or restyle text that is true. Anything else is graded PARKED and never blocks.

## Part 3: the ecosystem story

Last, read `docs/cr-4-hub-story.html`: the draft text and graphics for the `/tools` hub page that option C1 would add. It is written to sell to people who build with AI, with an "Under the hood" line for engineers in each block (the owner's rule: true, technical enough for an engineer, written from a marketing perspective). Report, as findings with grades as in part 2:

- any sentence that is untrue, says more than its source supports, or claims a link between the tools that does not exist;
- any favourable figure whose missing context is not given in the engineer layer;
- any graphic whose words or arrows show something that does not happen.

Then say in a few lines whether the story makes the three read as one way of working, whether an engineer would find it credible, and what is missing.

## Part 4: the website skill

Load the skill `www-building` (in `~/.claude/skills/www-building/`, with its `references/research.md`). It is the owner's new way of building websites: research, a teardown of strong marketing sites, AIDA and situation-problem-solution-payoff structure, section variants chosen in an interactive picker, copy briefs the owner writes, a copy-back export, and truth, graphics and build gates. Review the three documents above against it, independently: where they follow it, where they fall short, and the few changes that would matter most to a reader who builds with AI and to an engineer. Grade each as in part 2, and give a short ordered list of what to do next. Do not open `docs/cr-4-skill-review.html`.

## Sources

- Live site source: `site/` at commit `b8b2b6e`.
- The reviewed prompt texts the website will present, saved byte for byte in `docs/cr-4-sources/` (its README gives each file's repository, commit and SHA-256). They came from three pull requests the owner had closed, because the existing product repositories stay unchanged: AsBuild `a41c21e`, AsChecked `eb36c52`, AsRecorded `9c9abb7`. For AsRecorded, cite these texts, not the PDF test report: their reviews corrected figures in the PDF.
- AsBuild: `hevelius-ai/asbuild` `main`: `README.md`, `docs/DECISIONS.md` (D60, D62). Local: `C:\Users\chris\Desktop\asbuild\AsBuild and the check prompt the full test report.pdf`.
- AsChecked: `hevelius-ai/aschecked` `main`: `README.md`, `docs/how-we-tested.md`. Local: `C:\Users\chris\Desktop\aschecked\AsChecked vs a strong prompt test results.pdf`, `records\s7-71\results\RESULTS.json`.
- AsRecorded: `hevelius-ai/asrecorded` `main`: `README.md`, `records/2026-11-10_to_2026-11-28/`. Local: `C:\Users\chris\Desktop\asrecorded\BRD.md` (section 7, the wording rules), `deliverables\AsRecorded-overview.html`, and the review records `reviews\pr17-*`.

## Output

A short report, in this order: part 1's view on the structure; a verdict on the design (APPROVE, or CHANGES NEEDED if any HIGH or MEDIUM) with its findings, most serious first; part 3's findings and view on the story; part 4's review against the website skill and its ordered next steps. Write nothing else and change no file.
