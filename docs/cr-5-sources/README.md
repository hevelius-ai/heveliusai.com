# CR-5 sources: the three skills and the PDF's overview

Copies saved on 3 Dec 2026. The `/playbook` section "How they work together" is made from them by
`tools/make-playbook-skills.mjs`, and `tests/cr5-playbook.spec.mjs` holds the page equal to them.

| File | Source |
| --- | --- |
| `engineering-playbook.md` | The owner's synced skill `engineering-playbook/SKILL.md`, byte for byte (sha256 5028928e...) |
| `engineering-build-loop.md` | The owner's skill `engineering-build-loop/SKILL.md` as updated on 5 Dec 2026 (01:38 UTC), byte for byte (sha256 495a57e1...); the 3 Dec copy was sha256 3323f7e0... |
| `user-walkthrough-qa.md` | The owner's synced skill `user-walkthrough-qa/SKILL.md`, byte for byte (sha256 2c1823ac...) |
| `pdf-overview.json` | The owner's PDF "The Hevelius playbook: three skills for building with AI agents" (skill text as updated on 3 December 2026), pages 1, 2, 3, 8 and 12, with the owner's change 3a; the build-loop Length line follows its 5 Dec 2026 text ("about 2,160 words", 2,164 counted; the PDF says 2,000) |

The skills' text matched the PDF's word for word on 3 Dec 2026 (the build-loop skill has changed since: three rules added); the only differences found were PDF extraction artefacts (emoji
drawn as images, spacing around code).

When a skill changes, replace its file here with the new `SKILL.md`, update its row above (date and sha256), and run
`node tools/make-playbook-skills.mjs`; for the overview text, edit `pdf-overview.json`. A check fails until the page
and these files agree.
