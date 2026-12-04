# CR-6 decision log (the owner's decisions, 3 and 4 December 2026)

These are decided. A review does not reopen them; a different opinion goes under PARKED.

| Id | Decision |
| --- | --- |
| D0 | Build (the redesign of the existing heveliusai.com). |
| W1 | The spec `cr-6-redesign-spec.md` is the design; its words are used, its numbers checked against their sources. |
| W2 | Story S11 (links in the tool repositories' READMEs) is parked; the tool repositories are only read. |
| W3 | "Home" stays visible in the header on phones. |
| H | H-B: on phones, Contact sits in row one beside the logo; the other links form row two. Keyboard order stays Home, Advisory, Tools, Playbook, About, Contact. This departs from spec C2's "focus order must match visual order"; the owner accepted it. |
| D1 | The detailed emblem (`img/emblem.svg`) in the homepage opening. |
| D2 | `/advisory`: no price, no durations. |
| D3 | Reply time: keep "We reply by email." |
| D4 | "AsBuild said PROVEN on all 16 versions of its four builds that it judged." |
| D5 | No booking link. |
| D6 | Labels (`.label`, `.eyebrow`) stay as they are today (IBM Plex Mono); spec C7 item 1 is not applied. |
| D7 | The two sample record rows on `/asrecorded` name the accounts by role ("an agent account", "the owner's account"), with a note. |
| D8 | "(once public)" lines link to the reviewed copies in the site repository's `docs/cr-4-sources/`. |
| D9 | Footer company line unchanged ("Hevelius AI Group LLC, Florida, USA."). |
| P | P-A: the homepage founder strip as the spec says (photo, name line, the founder paragraph, links). |
| W | W-B: no line-length limit; text runs the full width of its column. Text-only sections may use the site's two-column "side" layout (heading left, text right). Spec C7 item 2 (65ch) is not applied. |
| N | N-B: links to other websites open in a new tab (the owner's rule of 13 Nov 2026) and each tells screen readers "(opens in a new tab)". Links within the site and the email address open in the same tab. |
| F1 | "for $151.70" dropped from `/asbuild-technical` (not in the reviewed source). |
| F2 | "a reader given only record.md answered five set questions correctly" dropped from `/asrecorded-technical`. |
| F3 | `/aschecked-technical`, "How the method itself is kept honest" starts at "A test suite checks the method text itself". |
| Q | The five question-and-answer pairs on `/advisory` are approved as written. |
| Facts | Where the spec and a tool repository disagree, the repository wins: `mockup-facts.md` lists the checked facts and the ten spec lines put right. |
| R | The ring "How it fits / Three tools, at three moments" is removed from the site: off the homepage (spec C3) and not moved to `/tools` (owner, 4 Dec 2026). Its CSS is removed in the build. |
| QS | On each tool page, Quickstart comes after the evidence section; on `/playbook` the line under each skill name is regular weight (owner, 4 Dec 2026). |
| S2-checks | Two checks the spec does not name change with C1 (owner, by merging PR #38, 4 Dec 2026): N2/CR4-5 looks for the mission and the bridge line on the homepage, not inside the opening; CR-4 C8 holds the emblem centred in the right-hand column from 1024 px and at the left of the content below (it was "the mark's right edge lines up with the content's", 2 Dec 2026). |
| S3-checks | Six checks the spec does not name change with C3 and decisions P-A and R (owner, by merging PR #39, 4 Dec 2026): the homepage section order (CR-4 C2, CR2-10); the ring's checks removed with the ring (CR-4 C8; the phone layout check and /asrecorded's ring check stay); the founder text on the homepage once, in the founder card (Section 12, E5-S2-8; was "not on the main page", 2 Dec 2026); N2/CR4-5 holds the three tool cards in place of the bridge line; CR-4 C4 renamed to what it tests; S2's interim check updated. |
| S4-1 | S4-1A (owner, 4 Dec 2026): in the three guides the site links to (`docs/cr-4-sources/*_with-*.md`), the 14 link addresses that led to files not in this repository point to the copies beside them or to the public tool repositories; no word changes; the checksum list is updated with a note. Extended the same day (owner: "fix those too") to the 5 dead link addresses in two copies those guides link to (`asbuild--docs_check-prompt.md`, `asrecorded--prompts_README.md`); every saved copy is now covered. |
| S4-checks | Five checks the spec does not name change with C4, C5 items 1 and 6 and decision D8 (owner, by merging PR #40, 4 Dec 2026): the CR-4 copy entries of the four guide lines (`/tools`, the three prompt pages) hold their new words; CR-4 C7 holds that the guides are links to their reviewed copies and no "(once public)" is left (was "plain text with (once public), never links", 2 Dec 2026); E5-S1-1 holds the new homepage title; the CR-4 About and Advisory check holds `/about`'s band with the common sentence; CR3-8/CR4-7's reviewed list of outside links gains the three guides. |
| S8-1 | S8-1A (owner, 4 Dec 2026): decision A2's 16 px holds from 375 px wide; below it AsBuild's phone drawing keeps the mock-up's sizes (smallest word 13.5 px at 320 px, 15.6 px at 360 px). Recorded in REQUIREMENTS.md and checked at 375 px. |
| S8-2 | S8-2B (owner, 4 Dec 2026): `/asbuild`'s quickstart heading is "Install it and agree your first story" (it was the mock-up's "Start in a few minutes", a time claim with no source). |
| S6-checks | Checks the spec does not name change with C8 to C10, C13 and decisions A3 and Q (owner, by merging PR #42, 4 Dec 2026): the homepage height limit (CR6-4) is 3,921 px at 1024 px, the approved mock-up's own height with the footer's row (A1 accepted 3,916 px, measured before the row); E5-S2-4 holds the Southwest Florida sentence in two places, the introduction and the approved answer to "Where do you work?" (was "once"), and "15+ years"; E5-S2-8 holds the founder paragraph's first sentence on /advisory, whole on /about; E5-S2-1 holds /about's new title; CR3-8/CR4-7's reviewed list gains github.com/hevelius-ai and the LinkedIn company page; copy checks (CR-4 C3, C5, the same-words link check, CR3-3, CR3-6) read words without the hidden "(opens in a new tab)" note; CR2-8 and CR-4 C8's thread cards expect the note; E1-S2-1 clicks the header's Contact; Section 6 keyboard order skips a link inside a closed question; CR6-5 allows the footer's Contact; S5's W-B list loses /advisory's quote. |
| S9-1 | S9-1B (owner, 4 Dec 2026): `/aschecked`'s quickstart heading is "Install it and run your first review" (it was the mock-up's "Start in a few minutes", a time claim with no source). |
| S9-2 | S9-2B (owner, 4 Dec 2026): on `/aschecked-technical` the date cell of the fourth test ("Against a strong plain prompt") is left empty: "27 and 28 Nov 2026" is only in the owner's PDF, not in the sources the page links (as F1 and F2). |
| S8-checks | Checks the spec does not name change with spec 6.1 and 6.2 and decision A2 (owner, by merging PR #44, 4 Dec 2026): the AsBuild text checks (CR-2 M1, CR2-3, CR2-7, CR2-8, CR2-9, CR3-3, CR3-5) read /asbuild and /asbuild-technical together (the version only on the technical page, install commands only in a quickstart, the real receipt and its link, Next.js and Jest only in the "Not yet" row); CR3-8/CR4-7 lose asbuild#install and gain the real receipt link; E5-S2-6 shows AsBuild ring from 1024 px; the one-look check gives the type sentence and glossary kinds of their own; CR-4 C11 holds shell commands only on the prompt pages; CR-6 checks of S3, S5 and S7 follow (.link-row allowed, the technical page steps kept at 48rem, the command blocks on /asbuild and /asbuild-technical, the two-pill form for AsChecked and AsRecorded). The status line with both demos stays on the technical page, as in the mock-up (spec 6.2 item 7 kept it on /asbuild). |

Known and accepted in the mock-up (not findings): the founder photo is the full 640 x 800 file shown at 120 x 150 (the build makes a 240 x 300 file); the three new pages reuse their tool's share image (the build makes their own); `mockup.css` and `mockup.js` are mock-up only and are not part of the design; existing automated checks that the spec changes on purpose are updated in the build, not in the mock-up.
