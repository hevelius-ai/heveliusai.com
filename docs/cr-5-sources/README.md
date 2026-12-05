# CR-5 sources: the three skills and the PDF's overview

Copies saved on 3 Dec 2026; the build-loop copy replaced on 5 Dec 2026 (01:38 UTC and 15:02 UTC versions), the playbook copy on 5 Dec 2026 (15:02 UTC version). The `/playbook` section "How they work together" is made from them by
`tools/make-playbook-skills.mjs`, and `tests/cr5-playbook.spec.mjs` holds the page equal to them (CR5-2, CR5-6) and each
skill copy to the sha256 in its row below (CR5-8).

| File | Source |
| --- | --- |
| `engineering-playbook.md` | The owner's skill `engineering-playbook/SKILL.md` as updated on 5 Dec 2026 (15:02 UTC), byte for byte (sha256 a3cd4187...); the 3 Dec copy was sha256 5028928e... |
| `engineering-build-loop.md` | The owner's skill `engineering-build-loop/SKILL.md` as updated on 5 Dec 2026 (15:02 UTC), byte for byte (sha256 b261e2ea...); the 01:38 UTC copy was sha256 495a57e1..., the 3 Dec copy 3323f7e0... |
| `user-walkthrough-qa.md` | The owner's synced skill `user-walkthrough-qa/SKILL.md`, byte for byte (sha256 2c1823ac...) |
| `pdf-overview.json` | The owner's PDF "The Hevelius playbook: three skills for building with AI agents" (skill text as updated on 3 December 2026), pages 1, 2, 3, 8 and 12, with the owner's change 3a; the Length lines follow the 5 Dec 2026 text (playbook "about 2,690 words", 2,692 counted; build loop "about 2,440 words", 2,444 counted), and the date line reads "Skill text as updated on 5 December 2026." (owner WF-1B) |

The skills' text matched the PDF's word for word on 3 Dec 2026 (since then the build-loop skill gained five rules, one of them later extended, and had two amended, and the playbook skill gained two sentences in 1.5); the only differences found were PDF extraction artefacts (emoji
drawn as images, spacing around code).

When a skill changes, replace its file here with the new `SKILL.md`, update its row above (date and sha256) and its full
sha256 in `SKILL_SHA256` in `tests/cr5-playbook.spec.mjs` (CR5-8), and run `node tools/make-playbook-skills.mjs`; for the overview text, edit `pdf-overview.json`. A check fails until the page
and these files agree.
