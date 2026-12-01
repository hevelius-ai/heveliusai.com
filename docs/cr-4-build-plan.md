# CR-4 build plan: three tools, one way of working

Proposal: https://claude.ai/artifact/Jat7ZdmzPGnPVvJgfgAS3E (28 Nov 2026). Branch `cr-4-three-tools`. Times UTC.

## 1. Owner's decisions (29 Nov 2026, about 02:00)

| Id | Decision | Note |
| --- | --- | --- |
| D0 | D0-1: build, in the existing site | |
| D1 | D1A: one site, a page per product | |
| D2 | Keep the "Main" link | Header becomes eight links: Main, AsBuild, AsChecked, AsRecorded, Playbook, Advisory, About, Contact. The mock-up must show it still fits from 640 to 1024px (CR3-2) |
| D3 | D3A: publish each prompt and its test report in its product repository first | The reports present the tool and its prompt as one system, favourable to using the product, but every sentence true and sourced; no raw number dumps |
| D4 | Frame each product as tool plus prompt, working together | "Together they cover almost 100%" only where the tests show it: see section 2 |
| D5 | D5A: the owner tags AsRecorded before launch | Owner's step |
| D6 | D6A: our own record on the main page; no new offer | The owner reviews before publishing |

## 2. What "together" really covers (from the test results)

- **AsBuild + check prompt:** right on 71 of 73 hard cases (97%). Source: "AsBuild and the check prompt: the full test report", summary.
- **AsChecked + quick-check prompt:** on the two real projects, all 18 confirmed serious problems that any review found over three rounds (AsChecked alone 17, the prompt alone 14). In each single round, one review from each found 15. On the 13 planted apps, both found the most serious problem in every run (39 of 39 each). The sandbox has no "almost 100%" figure to quote: the report gives counts per round (44, 44, 45 together), not a share of the planted total. Source: "AsChecked vs a strong prompt", "Using both together"; `records/s7-71/results/RESULTS.json`.
- **AsRecorded + gap prompt:** the tool listed all 128 changes and all 1152 cells; with the tool's record, the prompt on Sonnet 5.5 answered every question GitHub's data can answer (G1, G2, G3, G5) in 6 of 6 runs, and made nothing up on the questions no one can answer, in every run. Source: the AsRecorded test report, sections 4 and 5.

## 3. Order

1. Owner approves the three report headlines (full text in chat, 29 Nov).
2. D3A: one pull request per product repository, each adding the prompt and a public report page; drafts for the owner's review, merged by the owner.
3. Mock-up of the site changes, with screenshots, for the owner's yes.
4. The build, the checks first; review (Fable 5.2 high, after its weekly reset on 1 Dec 09:00 UTC) and a walkthrough; the owner reviews and merges.

## 4. Later owner decisions (29 Nov 2026)

- AsChecked PR #9: 1A, the quick-check prompt published as tested, with a note to ignore its opening verdict line.
- AsRecorded PR #17: PR17-3 A (push the wording fix, one Sonnet confirmation), and the headline fix: "...in all 6 runs on the recommended model; at low effort, a run took about 4 minutes and cost about $1.50." The design uses the same words; the site cites the PR #17 page, not the PDF test report, whose figures the reviews corrected in places.
- The full design is `docs/cr-4-design.html`. Order: Fable 5.2 high review after 2026-12-01 09:00 UTC, then the owner's approval; no pull request and no build before both (owner, 29 Nov).

## 5. The existing projects stay unchanged (29 Nov 2026)

- The owner: "no changes to existing projects", "remove any build or edits on git", "existing project are finalized and nothing is adding to them if i do not approve it", and "promps will be presented on a website", with how to use them together with the tools.
- Done: hevelius-ai/asbuild#61, hevelius-ai/aschecked#9 and hevelius-ai/asrecorded#17 closed and their branches deleted; the three CR-4 records commits on aschecked-records reverted in a1f63ef (files as at b57e9af). The product repositories have only main.
- The reviewed texts are saved in docs/cr-4-sources/ and become three prompt pages on the site (design section 5a). D5 (the AsRecorded tag) is the owner's own choice. Open: P1, run commands on the prompt pages.

## 6. Cleanup and the last decisions (29 Nov 2026)

- P1A: the prompt pages show the exact run commands, dated as tested. D5: the owner published AsRecorded v0.1.0 (04:04 UTC, tag on 5dba109).
- AsRecorded's final check on 9c9abb7 found one false method clause; the prompt page replaces it (design section 5a).
- Local cleanup (owner: "Yes to both"): deleted AsChecked's three message drafts in buildtools, the three shared notes files, AsRecorded's temporary clone repos/asrecorded (nothing unpushed) and the local branches docs/check-prompt (asbuild) and quick-check-prompt (aschecked); removed the PR #17 lines from asrecorded/control.md (4) and log.md (10). Kept as evidence: asrecorded/reviews/pr17-* and drafts/PR17-one-page.md.
- Paused by the owner until the next day; next: the Fable 5.2 high review after 2026-12-01 09:00 UTC.

## 7. Built and reviewed (1 Dec 2026)

- Owner (1 Dec): the site goes live today; extras (the section picker, briefs, owner-written copy, real receipt images) follow later. Structure C1, confirmed by Fable 5.2's independent view (about 70% over A).
- PR #29. Fable 5.2 (high) reviewed the built pages at c0c581a: CHANGES NEEDED, 1 HIGH (the hero's "nothing installed" line, untrue for AsBuild), 1 MEDIUM (required checks do not cover direct pushes), 9 LOW; all taken in. Its L8: the fact sheet in docs/cr-4-design.html section 2 is out of date: the pages also carry 57 of 73, 15 and 6 to 13, 10 of 11, 16 of 44, 35 of 41, the other models' 3 of 4, 1 of 2 and 0 of 4, and AsChecked's per-review times and costs; each matches its source (the reviewed texts, the public record).
