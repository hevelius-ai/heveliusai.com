# CR-5 sources: the three skills and the PDF's overview

Copies saved on 3 Dec 2026. The `/playbook` section "How they work together" is made from them by
`tools/make-playbook-skills.mjs`, and `tests/cr5-playbook.spec.mjs` holds the page equal to them.

| File | Source |
| --- | --- |
| `engineering-playbook.md` | The owner's synced skill `engineering-playbook/SKILL.md`, byte for byte (sha256 5028928e...) |
| `engineering-build-loop.md` | The owner's synced skill `engineering-build-loop/SKILL.md`, byte for byte (sha256 3323f7e0...) |
| `user-walkthrough-qa.md` | The owner's synced skill `user-walkthrough-qa/SKILL.md`, byte for byte (sha256 2c1823ac...) |
| `pdf-overview.json` | The owner's PDF "The Hevelius playbook: three skills for building with AI agents" (skill text as updated on 3 December 2026), pages 1, 2, 3, 8 and 12, with the owner's change 3a |

The skills' text matches the PDF's word for word; the only differences found were PDF extraction artefacts (emoji
drawn as images, spacing around code).

When a skill changes, replace its file here with the new `SKILL.md`, update its row above (date and sha256), and run
`node tools/make-playbook-skills.mjs`; for the overview text, edit `pdf-overview.json`. A check fails until the page
and these files agree.
