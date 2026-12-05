# Requirements and how each is checked

From section 8 of the Notion page "Hevelius website: proposal and requirements" (locked 8 Oct 2026), changed by CR-1,
CR-2 and CR-3. Automated checks live in `tests/site.spec.mjs` and `.github/workflows/site.yml` and run on every pull
request; each test name starts with the code it covers. Every section 6 check (widths, 200% text, accessibility scan in
both themes, touch targets, text size, keyboard order, headings, requests, weight, speed) runs on each of the six pages.

| Code | Criterion (short) | How it is checked |
| --- | --- | --- |
| E1-S1-1 | HTML validation and accessibility scan fail the pull request | `npm run validate` (html-validate) and axe, WCAG 2.2 AA tags, light and dark, 320 and 1280 |
| E1-S1-2 | No personal email in commits | Workflow step: every author and committer in the pull request is a no-reply or `@heveliusai.com` address |
| E1-S2-1 | Works with scripts off | Landmarks, skip link and the header links, with JavaScript disabled |
| E1-S2-2 | No sideways scrolling at any width | 320, 360, 375, 390, 412, 430 portrait and landscape, 768, 1280, 1920 |
| E1-S2-3 | Dark theme follows the system | Dark colors applied and axe passes in dark |
| E1-S2-4 | Clear of notches and system bars | `viewport-fit=cover` and safe-area padding on all four sides; real-phone check by the owner |
| E1-S2-5 | Largest phone text size | 200% text at 320 and 390 portrait and in landscape: nothing outside the screen or clipped |
| E1-S2-6 | 44 px touch targets, nothing needs hover | Every link and button measured; hover rules may only restyle |
| E2-S1-1, E2-S1-2 | Opening names both offers; buttons lead on | Headline and sentence text; "See AsBuild" opens `/asbuild` and "See AsChecked" opens `/aschecked` (CR-3); Contact stays in the header |
| E2-S2-1 | Status lines say what is true today | The main page's AsBuild and AsChecked status lines word for word; no version, no command in the AsBuild, AsChecked and playbook sections |
| E2-S2-2 | *Retired by CR-3* | The roles and the team picture left with the product page they described |
| E2-S2-3 | Illustrations are labelled as such | The report on `/aschecked` is captioned "Illustration of a report, shortened" |
| E2-S2-4 | A table scrolls in its own area, by keyboard | The verdicts table on `/asbuild` (CR-3): it fits 320 px with 200% text as cards; made wider than its area, it scrolls in it and Arrow Right scrolls it; the keyboard stop comes and goes with the overflow, and stays with scripts off |
| E2-S3-1 | Four offers, no certification claim | Four offer headings on the main page; no "certified", "compliant" or "secure" on any page (one denying sentence on `/asbuild`, below) |
| E2-S4-1 | Address opens the mail program | `mailto:` link |
| E2-S4-2 | Copy button copies and announces | Clipboard content and the `status` message "Address copied." |
| E2-S4-3 | Footer content | Legal name, privacy, accessibility and independence lines |
| E3-S1-1 | Logo in the header and as the icon, with text alternatives | Header logo, `favicon.svg`, emblem alt text, PNG icons present |
| E3-S1-2 | Contrast in both themes | axe color-contrast in light and dark |
| E3-S2-1 | Every request goes to the site itself | All requests same-origin; a Content-Security-Policy also blocks anything else |
| E4-S1-1, E4-S1-2 | HTTPS on apex and www; email still works | At going live (README, "Before going live") |
| E4-S2-1 | Link preview shows title, description and image | Open Graph tags, share image, robots file and sitemap checked; live preview at going live |
| E4-S3-1 | At most 400 KB downloaded, emblem compressed | Downloaded bytes measured; live compression confirmed at going live |
| E4-S3-2 | Content within 2.5 s on a phone on 4G; layout shift at most 0.1 | Lighthouse mobile profile (150 ms, 1.6 Mbit/s, 4x CPU): largest paint and layout shift measured |

Section 6 rules also checked: one `h1` and headings in order, page language, text at least 16 px (13 px in the footer, owner decision 9 Oct 2026),
pinch-zoom never disabled, focus always visible in a sensible order, reduced motion respected.
Section 12: the three owner texts are checked word for word.

## CR-1: the pages beside the main one (stories E5)

From section 14 of the Notion page and the sub-page "Website FRD (CR-1): pages, content and diagrams".

| Code | Criterion (short) | How it is checked |
| --- | --- | --- |
| E5-S1-1 | Main page keeps its title and description | Title and share image unchanged; the description names AsBuild and AsChecked (CR-3) |
| E5-S1-2 | Structured data valid, every value visible | Each JSON-LD block parses; types per page; every name, legal name, email, description and town in it appears in the page's text; no ratings, prices or version |
| E5-S1-3 | Naples line, footer block, outbound links on the main page | Parked by the owner (FRD section 3); not built |
| E5-S2-1 | Each page: own title, H1, description, canonical, Open Graph, share image | Checked per page; share images are 1200 by 630 |
| E5-S2-2 | Header reaches all pages and Contact | Same seven links on every page, current page marked; "Menu" button on phones works by keyboard; header and footer identical on all pages |
| E5-S2-3 | About: founder text word for word, ProfilePage | Owner texts, boilerplate, photo, LinkedIn link, ProfilePage pointing at the Person |
| E5-S2-4 | Southwest Florida sentence once, no city pages | Counted on `/advisory`; city addresses return 404; the offers heading stays on one line from 640px |
| E5-S2-5 | *Retired by CR-3* | The product page it checked is gone; CR2-3 holds the same rule for AsBuild, E2-S2-1 for the main page |
| E5-S2-6 | The pictures fit, swap and follow the theme | The four pictures (main-page two-check ring, `/asbuild` ring, `/aschecked` twelve areas, `/playbook` moon path) fit the screen and swap to their phone drawing under 720px (under 1024px for the `/aschecked` and `/playbook` pictures, V1); in both themes every word on the picture's background passes 4.5:1; the moon path's moons and arrows lie on one line |
| E5-S2-7 | *Retired by CR-3* | The roles table and picture it compared are gone |
| E5-S2-8 | Owner texts word for word | On every page where they appear; "inside global banks" replaced by "with global banks" (owner, 27 Oct 2026) |
| E5-S3-1 | robots.txt as in 14.5 | Every named crawler allowed, nothing disallowed, sitemap line last; Content Signals `search=yes, ai-input=yes, ai-train=no` (owner, 5 Nov 2026) |
| E5-S3-2 | Sitemap: one URL per page with `lastmod` | Exactly the six addresses, in the header's order, each with a date |
| E5-S3-3 | IndexNow key file | Served from the site root with the key |
| E5-S4-1 | Indexing checked after 14 days | By the owner after publishing (README) |

Recorded exceptions (owner, 27 Oct 2026, accepting the build plan):
- Labels inside the pictures may be smaller than 16 px; each picture's text alternative carries the same words, and the phone drawings keep every word at 13 px or more (CR-2 C, CR3-9).
- The title tags of `/advisory`, `/asbuild`, `/aschecked` and `/playbook` are longer than 70 characters; search results show the start of them.

## One look across all pages (owner, 28 Oct 2026)

| Check | What it compares | How |
| --- | --- | --- |
| Consistency | Every kind of element looks the same on every page: headings, labels, introductions, body and secondary text, steps, lists, tables, buttons, arrow links, the contact band, header links | Computed font, size, weight, line height, letter spacing, case and colour, compared across all pages at 1440, 1024 and 390 px, light and dark |
| Consistency | Spacing | Section and opening padding, label-to-heading and heading-to-content gaps |
| Consistency | Layout | Hairlines run the width of their section (or column, in a paired section); every two-column layout starts its right-hand column on the same line; text beside a heading (an opening's introduction, a section's text) starts level with it |

Intended difference the check allows: the main page opens with the emblem, the other pages with text. CR-6 S2 (C1):
the main page's opening is a navy band, so its headline and its primary button are compared with every other page's
for shape only (font, size, weight, line height, spacing, case) and keep the band's colours, and the opening's
sentence (18px on phones) is a kind of its own.

## CR-2: AsBuild (13 Nov 2026)

From section 8 of the Notion page "Website change request CR-2" and the owner's decisions of 13 Nov 2026 recorded at its
top and in [`docs/cr-2-build-plan.md`](docs/cr-2-build-plan.md). `/asbuild` also runs every check above that runs on each page (CR2-5).

| Code | Criterion (short) | How it is checked |
| --- | --- | --- |
| CR2-1 | The other pages were unchanged except the header link | Checked once against `main` when built (CR-2 build plan, section 4) |
| CR2-2 | *Replaced by CR3-2* | Seven header links |
| CR2-3 | Links to the repository; no version, no install command; claim words only in the "does not do" line | Pattern search of `/asbuild` and the main page's AsBuild section |
| CR2-4 | Orbit text alternative and steps in the same order | Desktop and phone drawing: description, four steps and the drawn stops in order |
| CR2-6 | No "prove its work" wording | Phrase search of the AsBuild text |
| CR2-7 | Only what exists today | No "in development", "at release", "when it is out", "hear when"; the setup line as the README has it (CR-3); status lines word for word |
| CR2-8 | GitHub links go where they say | Exact addresses checked, both demos and their four pull requests (CR-3); each link opened by hand when built (build plans) |
| CR2-9 | Claude Code only; the two kinds of project | No other agent named; Python with pytest and React with Vite named, no other language or framework (CR-3) |
| CR2-10 | Main page order | Sections: mission, picture, AsBuild, AsChecked, playbook, our own work, advisory, contact (CR-3) |
| M1 | The receipt under the verdicts table | Word for word as AsBuild writes it, placed under the table |
| C | The orbit is readable at 360px | Under 720px the phone drawing shows; every word in it at 13px or more |
| N2 | The main page covers the tools | Mission, meta and share descriptions and contact text word for word (CR-3); the headline unchanged |

Recorded exceptions (owner, 13 Nov 2026):
- "No certification claim" (E2-S3-1) leaves out one sentence on `/asbuild`: "It does not make code bug-free, secure or compliant.", which names the words to deny them. CR-3 adds no second exception.
- Labels in the desktop orbit may be smaller than 16px, as for the CR-1 diagrams; the phone drawing and the steps carry the same words.

## 14 Nov 2026: the 404 page

| Change | How it is checked |
| --- | --- |
| A branded 404 page | Status 404 at any address and depth; styled from the site root; header, a way home, `noindex`; accessibility scan in both themes at 320px; not in the sitemap; the publish step ties its root-relative stylesheet to the release |

## CR-3: AsChecked and the playbook (22 Nov 2026)

From section 12 of "Website change request CR-3" (22 Nov 2026) and the owner's decisions recorded in
[`docs/cr-3-build-plan.md`](docs/cr-3-build-plan.md). `/aschecked` and `/playbook` run every check above that runs on each page.

| Code | Criterion (short) | How it is checked |
| --- | --- | --- |
| CR3-1 | The removed product leaves no trace | Every published file (pages, head tags, crawl files, alt text, structured data, file names) searched; its old address and share image return 404 |
| CR3-2 | Seven header links in order, each opening its page | Link texts and addresses on every page, with and without scripts; every address returns 200 |
| CR3-3 | AsChecked text names its limits only to deny them | On `/aschecked`, the main page's section and the hand-review offer: audit, certificate, security scan and safe only in the "What AsChecked is not" list and the offer's limits line; certified, compliant and secure nowhere; no "verifies", "proves", "guarantees" or "certifies" with AsChecked as subject; the owner's sentences as they now stand, word for word: T1, T2 (as shortened by R1), T3, T4, H1, H2, M2 and R2 (which replaced M1, which replaced T5) |
| CR3-4 | AsChecked is released and its links open | Every AsChecked link is the repository, its README or one of its two docs pages; the release tag, the README's first line and each link opened by hand on the merge day (build plan) |
| CR3-5 | AsBuild names both kinds of project and both demos; nothing planned without a user | Read as `/asbuild` and the main page's AsBuild section together (CR-3 section 4 asks the main page for the two kinds of project only): CR2-8, CR2-9; "complete as it stands" sentence; the line pointing to AsChecked for a whole project |
| CR3-6 | The playbook claims no standing it does not have | "latest", "best practice", "industry standard", "endorsed" only in "What this page does not claim" (one recorded exception: the cited article title "Best practices for Claude Code"); no "certified"; nine rules in three groups, numbered 01 to 09; one "Where the rules come from" paragraph after the rules says they come from our own projects and other sources, and cites each of the three articles once with its title, publisher and date (opened by hand when built) and names every rule but 7 (owner, 27 Nov 2026; it replaced a line under each rule); rule 7 is "Ours"; the rules matched against the three skills when built (build plan) |
| CR3-7 | Old wording gone | No "two Claude Code plugins", "make AI prove its work", "three offers", "early access" or "the team works" on any page |
| CR3-8 | Every outside link opens | The site's off-site links are exactly the reviewed list. Each was opened by hand on 22 Nov 2026: all open except the two AsChecked `docs/` pages, which exist only once its release merges; all are opened again on the merge day (build plan) |
| CR3-9 | The three new pictures' text alternatives match their drawings | The items in the same order in the text alternative and in both drawings (the moon path's three drawn phase titles are not in its text alternative: owner, P4; the main-page ring's text alternative is CR-3's wording and names the four stops: owner, M3); the two drawings carry the same words apart from three recorded shortenings and one phone heading (M3); every word in the phone drawings at 13px or more at 360px, and at 1023px where `/aschecked` and `/playbook` still show them (V1); fit and dark theme as E5-S2-6 |
| CR3-10 | The existing checks pass | `npm run check` on the pull request |
| CR-3 late wording | The owner's changes of 22 Nov 2026 | "Your project checks" heading and "What your project promises" first on the `/aschecked` ring; no caption under the `/playbook` picture |

## CR-5: the three skills in full on /playbook (3 Dec 2026)

From the owner's PDF "The Hevelius playbook: three skills for building with AI agents" (skill text as updated on
3 December 2026) and the decisions in [`docs/cr-5-build-plan.md`](docs/cr-5-build-plan.md). The words come from
[`docs/cr-5-sources/`](docs/cr-5-sources/); `tools/make-playbook-skills.mjs` writes the section. The checks are in
`tests/cr5-playbook.spec.mjs`.

| Code | Criterion (short) | How it is checked |
| --- | --- | --- |
| CR5-1 | "How they work together" and "The nine rules and where each one lives" follow "The skills", word for word | Section order; the three steps, the nine rows and the note equal `pdf-overview.json` |
| CR5-2 | One closed dropdown per skill holds the PDF's content for it, the whole skill word for word | Three dropdowns, closed, in order; summary, intro, "When it is loaded", "Length", "What it covers" equal `pdf-overview.json`; the whole-skill text equal to its `SKILL.md`, word for word (more than 1,900 words each); one list per numbered section and 1.13's paragraph inside item 13 |
| CR5-3 | The dropdowns work by keyboard and with scripts off | Enter opens and closes each; a click opens one with scripts off |
| CR5-4 | The agreed words; the old promises gone | Eyebrow "Three skills for Claude Code"; the owner's "Get them" sentence; "Skill text as updated on 5 December 2026." (owner WF-1B; it was 3 December 2026); no "to be published", "before then" or "follows this page" |
| CR5-5 | Each Length figure is true | Within 1% of its source file's word count |
| CR5-6 | The section is the generator's output | The generator run on a copy of the page changes nothing |
| CR5-7 | With every dropdown open the page fits, reads and keeps the word rules | The 15 sizes and three 200% text sizes with no sideways scroll; accessibility scan in both themes; no claim words ("certified", "compliant", "secure", "latest", "best practice", "industry standard", "endorse") and no wiring words ("connects", "syncs", "feeds", "pipeline", "integrates") in the opened text |
| C11 (changed, H1-A) | Commands only on the prompt pages | On `/playbook` the dropdowns are opened and only the quoted skill text is left out (owner, 3 Dec 2026) |

The lede, description, share description and structured data keep "three skills that an agent loads at the start of
every session" (owner, M3, 3 Dec 2026).

## CR-6: the redesign and the technical pages (4 Dec 2026)

The design is the owner-approved mock-up (docs/cr-6-build-plan.md, docs/cr-6-decisions.md); the words and values are in
docs/cr-6-redesign-spec.md. Checks are in tests/cr6.spec.mjs unless named otherwise. Each story adds its rows.

| Id | Requirement | How it is checked |
| --- | --- | --- |
| CR6-1 (S2, C1) | Homepage: the primary button's bottom edge is inside the first screen at 1024 x 768 and 375 x 812 | Button position at 1024 x 768, 375 x 812, 1440 x 900 and 390 x 844 |
| CR6-2 (S2, C1) | Homepage opening: the headline, the sentence (sentence case), "Get in touch" and "See the tools", then the emblem; no capitals and no monospace; the emblem has width, height and alt text, loads first and is not lazy; a navy band in the light scheme, the page ground with a line under it in the dark; from 1024px text in 7 of 12 parts and the emblem 320 to 360px, below one column with the emblem 200 to 240px after the buttons | Order, styles and attributes of the opening; band and button colours and the focus ring in both schemes; layout at 320 to 1920px; sentence 20px, 18px on phones |
| CR6-4 (S3, C3) | Homepage: the opening, Advisory (with the founder card: photo, name line, the founder paragraph from /about word for word, links to /advisory, /about and the contact band), the tools section ("Free tools", three cards, each one link to its tool page, and "How the three fit" to /tools), our own work (the AsBuild sentence in the owner's words, decision D4), the playbook, then the contact band; the ring (decision R) and the two paths gone; no discs or legend; the Advisory heading inside the second screen at 1024 x 768; the page at most 3,916px tall at 1024 wide (decision A1; 3,921px since S6, in light and in dark since the release walkthrough: the rows below) | Section order; the cards' words, links and layout, with scripts on and off; the founder card's photo (240 x 300 file shown at 120 x 150, 96 x 120 on phones under 480px, lazy), the paragraph's column with text up to 200%, words, links and layout from 320 to 1440px; the Advisory heading's place; the page height; no ring styles left |
| CR6-5 (S4, C4) | Every link to the contact band reads "Get in touch" (the header's button stays "Contact"); every band heading is "Get in touch"; every band has the same sentence ("Write to us about AsBuild, AsChecked, AsRecorded or advisory work. Tell us about your team and what you want to achieve. We reply by email.", decision D3), the 404 page keeping its own | Each page and the 404 page, and a search of the site's files |
| CR6-6 (S4, C5 item 1) | "once public" is on no page; the four lines link to the reviewed guides in docs/cr-4-sources/ on GitHub (decision D8), opening in a new tab and saying so; every link inside the saved copies in docs/cr-4-sources/ (the three guides and the copies they link to) leads to a file beside it or to a public tool repository (decision S4-1A) | The files, the links' addresses, names and targets on /tools and the three prompt pages; the guides' own links |
| C5 sweep (S4) | /aschecked's 39-runs tile names its test; /asbuild shows 71 of 73 once; the footer says GitHub Pages logs IP addresses; the company line unchanged (D9); the homepage title "Hevelius AI Group: AI advisory and verification tools"; /about's description says 15+ years; the three tool pages' breadcrumb data (for search engines) is Home, Tools, the tool; one MIT licence address. Item 10 needed no change (the AsChecked repository no longer says "In development") | tests/cr6.spec.mjs, "CR6-6 and the correctness sweep" |
| CR6-3 (S1, C2) | Header on every page: Home, Advisory, Tools, Playbook, About, then Contact as a button at the right end; "Main" gone from the header's links, the logo name, the breadcrumb data and the 404 page (the navigation's name for screen readers stays "Main", as spec C2's markup has it); at 375 x 812 the header is 110px tall or less; on phones the five links share one row and Contact sits beside the logo (decision H); keyboard order Home to Contact; every link works with scripts off | Item texts and addresses on all pages and the 404 page; header height at 375; rows and positions at 320 to 430; one row from 1024; Tab order at 375 and 1280; links clicked with scripts off |
| C6 (S5) | Section rhythm: every section in main on every page has clamp(4rem, 8vw, 6rem) above and below (64 to 96px); the space above each section's heading is at least twice the space below it; the homepage's grounds alternate (navy opening, Advisory raised, Tools on the page ground, our own work raised, the playbook on the page ground, the navy contact band), with the founder card on the page ground inside the raised Advisory section; no gradients and no shadows on sections | Padding and heading gaps on every page and the 404 page at 1440, 1024 and 390px; grounds in both schemes; computed backgrounds and shadows; axe in both schemes (tests/site.spec.mjs) |
| C7 (S5; decisions D6, W) | Every h3 and card title is Montserrat 600, 24px on 30px (7vw on screens narrower than 343px); the line under each skill name on /playbook stays IBM Plex Sans 400, 20px; /advisory's title spans the container in three lines or fewer at 1024 and 1440px, the introduction under it; labels stay IBM Plex Mono 500 (D6: C7 item 1 not applied); no line-length limit: at 1440px no paragraph, list item, heading or introduction is held to a width but by the boxes the mock-up keeps (/playbook's numbered list and each skill's opened text, 48rem; the quotes on /about, 40rem; /about's facts, 48rem; /advisory's quote went with S6), and the homepage's "our own work" takes the two-column layout (W-B: C7 item 2 not applied) | Computed type on every page at 1440, 1024 and 390px; the title's lines and the introduction's place; computed max-width; the two-column layout's positions |
| C8 (S6; decisions D2, D3, Q, A3) | /advisory: "What happens after you write" in three steps on the raised ground ("We reply by email and arrange a first call.", D3); "Questions people ask": the five approved questions and answers (Q) in plain HTML, no FAQ markup, an open answer's link never covering its question's row; the founder paragraph keeps its first sentence and "More about Christopher"; no price and no durations (D2); "15+ years" (A3). C8 item 1 (who it is for) left out: no answer, the spec's default | tests/cr6.spec.mjs, "S6: /advisory and /about" |
| C9 (S6) | /about's title: "About Christopher Zaczek and Hevelius AI Group \| Hevelius AI Group"; career years left out (the spec's default) | tests/cr6.spec.mjs |
| C10 (S6) | Every page's footer opens with one row of links: Home, Advisory, Tools, Playbook, About, Contact, GitHub (github.com/hevelius-ai) and LinkedIn (the company page), the last two in a new tab and saying so; 16px; one row at 1280px, on screen at 320px. Both outside addresses opened 4 Dec 2026: 200 | Names, addresses, targets, place and size on every page and the 404 page |
| C11 (S6; decision D5) | No booking link and nothing from a booking provider | A search of the site's files |
| C13 (S6; decision N-B) | Every link to another website, on every page, opens a new tab and says "(opens in a new tab)" to screen readers (a visually hidden note, or the end of its label); the homepage's three links under "our own work" have their own words ("AsBuild's known issues", "The notes", "The first record") | Every outside link's target, rel and name on every page |
| CR6-9 (S7, spec 6.1) | Every command block (`pre.cmd`: four on /asbuild-prompt, one on /asrecorded-prompt) has one "Copy" button right above it, named "Copy: " and the command's label, 44px tall, that puts the exact command on the clipboard and says "Copied." (a link to a command lands on its button), or selects it and says "Selected. Copy it with your keyboard." when the clipboard refuses; the prompts keep their own "Copy prompt"; with scripts off every command is on the page in full, in a box the keyboard can reach and scroll, and there is no button. CR-4 parking item 14 (a copy button for commands) is done | tests/cr6.spec.mjs, "S7"; clipboard read back in Chromium |
| CR6-7 (S7, two-pill form until S8 to S10) | Each tool family's two pages show the family's pills in order (the tool, its prompt), the current page marked; S8 to S10 each add "Technical detail" with its page | tests/cr6.spec.mjs |
| CR6-8, /asbuild-technical (S8, spec 6.2 T-AB) | A new page: title "AsBuild: technical detail \| Hevelius AI Group", one h1, the lede naming version 0.4.2, the fact panel's eight rows ("Posts" in the repository's terms: one check and one receipt, mockup-facts AB6), the quickstart (four commands as the README at v0.4.2 has them, with /reload-plugins), the parts, how a change travels, the verdict rules, what is protected, the security model, supported projects, what AsBuild does not prove, the evidence (the by-area table as the reviewed source has it; no "$151.70", decision F1), and the status with both demos; canonical, share image (1200 x 630), breadcrumb data (for search engines; no trail is shown on the page) Home, Tools, AsBuild, the page; sitemap entry; README row; in every site-wide check | tests/cr6.spec.mjs, "S8: /asbuild-technical"; every check that reads all pages |
| T-AB overview (S8, spec 6.2 items 1 to 6; decisions A2, QS) | /asbuild: the type sentence right after the introduction; the quickstart after the evidence (QS), with its Copy button; the real receipt from asbuild-demo pull request #3 with a link to it; the glossary strip; three evidence tiles (57 of 73 alone, 71 of 73 with the prompt, 29 of 29) linked to the full results; no "bad-build PROVENs" on the site; section S9 is one line and a link to the technical page, and the jump list's Details goes there; every word in the ring 16px or more from 375px wide (A2 and owner S8-1A; below 375px the phone drawing's smallest words are 13.5 to 16px; the ring from 1024px, the phone drawing below); the quickstart's heading has no time claim (owner S8-2B) | tests/cr6.spec.mjs, "S8: /asbuild" |
| CR6-7 (S8) | The AsBuild family (/asbuild, /asbuild-prompt, /asbuild-technical) shows three pills in order, the current page marked; the other two families keep two until S9 and S10 | tests/cr6.spec.mjs |
| CR6-10 (S8) | Every page, the new one too, weighs 400 KB or less with everything it loads; axe finds nothing on the new page in either scheme (the site-wide scan) | tests/cr6.spec.mjs; tests/site.spec.mjs |
| CR-4 copy for /asbuild (changed by spec 6.1 and 6.2) | The three tiles in their new words; section S9's rows off; the receipt's lines as the real receipt sets them; the type sentence, glossary, receipt link, quickstart line and technical-page line added (525 entries) | docs/cr-6-copy-changes.json; tests/cr4-build.spec.mjs C3, C5 |
| CR-2 M1, CR2-3, CR2-7, CR2-8, CR2-9, CR3-3, CR3-5 (changed with spec 6.1 and 6.2, not named by the spec; owner's decision in the S8 pull request) | The AsBuild text is the overview and its technical page: the details moved there in v0.4.2's words; the version is named only on the technical page and the install commands only in a quickstart; the real receipt and its link; the overview's links (the install-steps link left with the details) and the technical page's (both demos); the kinds of project in the technical page's table, Next.js and Jest only in its "Not yet" row | tests/site.spec.mjs |
| CR3-8 and CR4-7 (changed with spec 6.2, not named by the spec; owner's decision in the S8 pull request) | The reviewed list of outside links loses the install-steps link and gains the real receipt's (opened 4 Dec 2026: 200) | tests/site.spec.mjs |
| E5-S2-6 (changed with decision A2, not named by the spec; owner's decision in the S8 pull request) | AsBuild's ring shows from 1024px (was 720px); below it the phone drawing | tests/site.spec.mjs |
| Consistency, one look (changed with spec 6.2, not named by the spec; owner's decision in the S8 pull request) | The tool pages' type sentence and glossary strip are kinds of their own, apart from body text | tests/site.spec.mjs |
| CR-4 C11 (changed with spec 6.1 and 6.2 item 2, not named by the spec; owner's decision in the S8 pull request) | Shell commands only on the prompt pages (it was "commands"): a tool's quickstart shows its install commands, Claude Code's slash commands; a tool page whose details section points to its technical page links GitHub there | tests/cr4-build.spec.mjs |
| CR-6 checks of S3, S5 and S7 (changed with spec 6.2; listed in the S8 pull request) | Decision R's list of removed styles no longer names .link-row (used again on the technical page); S5's kept boxes add the technical page's numbered steps (48rem, as the mock-up); the command blocks are also on /asbuild and /asbuild-technical, each with its Copy button; the two-pill form holds for AsChecked and AsRecorded; a multi-line command is compared line by line (Windows clipboards use their own line ends) | tests/cr6.spec.mjs |
| CR6-8, /aschecked-technical (S9, spec 6.3 T-AC; decisions F3, Facts) | A new page: title "AsChecked: technical detail \| Hevelius AI Group", one h1, the lede, the fact panel's eight rows (the cost among them), the parts, six ways into an agent, the nine steps, the hard limits and where they stop, the report template and its rules, the four tests as how-we-tested.md and CR4-AC have them (row 4 in CR4-AC line 88's words, its date cell empty: owner S9-2B), the limits of the tests, the sources linked, and how the method is kept honest starting at "A test suite checks the method text itself" (F3); every word of those sections held as built (review S9 M3); the first two tests named "in plan mode", as how-we-tested.md says (review S9 M2, decision Facts); canonical, share image, breadcrumb data (for search engines), sitemap entry, README row; in every site-wide check | tests/cr6.spec.mjs, "S9: /aschecked-technical" |
| T-AC overview (S9, spec 6.3 items 1 to 6; decisions A2, QS) | /aschecked: the type sentence right after the introduction; the glossary strip; the quickstart after the evidence (QS): three steps and the README's install message at v1.0.0 word for word, with its Copy button; section S9 as one line and a link to the technical page, the jump list's Details there; the quickstart's heading has no time claim (owner S9-1B); kept: the twelve-area drawing (every word 16px or more from 375px, A2), "What AsChecked is not", the hand review. Item 3 (a real published finding) has none to show (mockup-facts P16): the illustration stays, as in the mock-up | tests/cr6.spec.mjs, "S9: /aschecked" |
| CR6-7 (S9) | The AsChecked family shows three pills on its three pages; AsRecorded keeps two until S10 | tests/cr6.spec.mjs |
| CR-4 copy for /aschecked (changed by spec 6.1 and 6.3) | Section S9's three rows off; the type sentence, pill, glossary, three quick steps and the technical-page line added (529 entries) | docs/cr-6-copy-changes.json; tests/cr4-build.spec.mjs C3 |
| CR3-3 (changed with spec 6.1 and 6.3, not named by the spec; owner's decision in the S9 pull request) | Which tools AsChecked runs in, and the link to what was tried in each, moved to the technical page's routes, in v1.0.0's words | tests/site.spec.mjs |
| E2-S3-1 and CR-4 C6 (changed with spec 6.3, not named by the spec; owner's decision in the S9 pull request) | Two rules of AsChecked's report name "secure" and "compliant" only to deny them ("None: no \"safe\", \"secure\", \"robust\" or \"compliant\", and no strengths section"; "Fixed: the review cannot confirm anything is secure"); they are set aside like AsBuild's own denial | tests/site.spec.mjs, tests/cr4-build.spec.mjs |
| CR-6 checks of S5, S7 and S8 (changed with spec 6.3; listed in the S9 pull request) | /aschecked's quick steps kept at 48rem, as the mock-up; its quickstart's command block with its Copy button; the two-pill form holds for AsRecorded only | tests/cr6.spec.mjs |
| CR6-8, /asrecorded-technical (S10, spec 6.4 T-AR; decisions F2, Facts) | A new page: title "AsRecorded: technical detail \| Hevelius AI Group", one h1, the lede naming version 0.1.0, the fact panel's nine rows (Time in the site's earlier words, "About 12 minutes on the first record": owner S10-2B), how to run it (the settings file, the command, the rule file), what it reads, the columns, the six patterns, the three files, what the record cannot show word for word, how it keeps its promises (the checksums as the record has them), the evidence (the counts as the record has them; the re-derivation at row level, its seed beside the record; every pull request let in by hand; no "five set questions", F2); every word of those sections held as built; canonical, share image, breadcrumb data (for search engines), sitemap entry, README row; in every site-wide check | tests/cr6.spec.mjs, "S10: /asrecorded-technical" |
| T-AR overview (S10, spec 6.4 items 1 to 6; decisions A2, D7, QS) | /asrecorded: the type sentence right after the introduction; the glossary strip; two real rows from the first record, the accounts named by their role, with a note (D7); "Automatic, no approval" reworded (item 5); the quickstart after the evidence: git clone, cd into its folder (the README's step 1, decision Facts), then the run command, with its Copy button and the line under it; its heading has no time claim (owner S10-1B); section S9 as one line and a link to the technical page, the jump list's Details there; kept: the pattern table, "What a record cannot show"; the ring with every word 16px or more from 375px (A2), shown from 1024px | tests/cr6.spec.mjs, "S10: /asrecorded" |
| CR6-7 (S10) | The AsRecorded family shows three pills on its three pages; S7's two-pill form is retired: each family's three pills are checked in S8, S9 and S10 | tests/cr6.spec.mjs |
| CR-4 copy for /asrecorded (changed by spec 6.1 and 6.4; D7) | Section S9's texts, the old receipt line and the old pattern line off; the type sentence, pill, glossary, the reworded lines, the rows note, the quickstart heading (owner S10-1B), the quickstart line and the technical-page line added; the old Needs row off (review S10 L3) (530 entries) | docs/cr-6-copy-changes.json; tests/cr4-build.spec.mjs C3 |
| CR-4 C5 (changed with spec 6.4 item 3, not named by the spec; owner's decision in the S10 pull request) | The record's two rows are copied from the published record and held whole by the S10 check, so the figures check sets them aside | tests/cr4-build.spec.mjs |
| CR-4 C11 (changed with spec 6.4 item 2, not named by the spec; owner's decision in the S10 pull request) | Shell commands only on the prompt pages and in a tool's quickstart (AsRecorded's is `git clone` and `python -m asrecorded run`) | tests/cr4-build.spec.mjs |
| CR3-8 and CR4-7 (changed with spec 6.4, not named by the spec; owner's decision in the S10 pull request) | The reviewed list of outside links gains the record's two changes on GitHub (asbuild's commit b5c7b26 and pull request #1, each opened: 200) | tests/site.spec.mjs |
| E5-S2-6 (changed with decision A2, not named by the spec; owner's decision in the S10 pull request) | AsRecorded's ring shows from 1024px (was 720px), as AsBuild's | tests/site.spec.mjs |
| CR-6 checks of S5, S7 and S9 (changed with spec 6.4; listed in the S10 pull request) | S5's ground check: a card or tile on a raised section stands on the page ground (the technical page's evidence tiles are the first); S5's kept boxes add the technical page's quote (40rem, as the mock-up); the command blocks also on /asrecorded (1) and /asrecorded-technical (3), each with its Copy button; S7's two-pill form retired; a table cell is read without its screen-reader note | tests/cr6.spec.mjs |
| CR6-4, the homepage's height in both colour schemes (release walkthrough F1, both walkers; changed with C1's dark line; listed in the walkthrough pull request) | At most 3,921px at 1024px wide in light and in dark: the limit is proved for each scheme the page has, not only for light | tests/cr6.spec.mjs |
| CR6-2, the dark scheme's line under the opening (release walkthrough F1; listed in the walkthrough pull request) | In the dark scheme the opening has a 1px line under it: a border (C6: no shadows) drawn above the next section, which starts under it by 1px, so the next section starts where it does in light (review of the walkthrough fixes, M1) | tests/cr6.spec.mjs |
| CR-5 sources, the build-loop skill (owner, 5 Dec 2026: its latest text on /playbook; WF-1B) | /playbook shows engineering-build-loop as the owner's latest SKILL.md (sha256 495a57e1...): "Prove the outcome, not a list of forms", the premortem's added case and "A new form of the same gap"; its Length line "about 2,160 words" (CR5-5: 2,164 counted); the date line "Skill text as updated on 5 December 2026." (owner WF-1B). A program holds the page equal to the copy (CR5-2, CR5-6) and each copy to its recorded sha256 (CR5-8, new); that the build-loop hash is the owner's latest SKILL.md was compared by hand on 5 Dec 2026 | tests/cr5-playbook.spec.mjs |
| C6, no gradients and no shadows (review of the walkthrough fixes, M1 and round 2 M1; owner WF-2A; listed in the walkthrough pull request) | The check proves the promise itself (owner WF-2A): every ground in main (each child of main: the sections, the opening, any band), its inner column and their content, on every page, in light and in dark, and it sees at least two grounds a page (it read the sections in light only) | tests/cr6.spec.mjs |
| E1-S2-1 (changed with C10, not named by the spec; owner's decision in the S6 pull request) | With scripts off, the header's Contact link reaches the contact band (the footer's row has one too) | tests/site.spec.mjs |
| Section 6, keyboard order (changed with C8, not named by the spec; owner's decision in the S6 pull request) | A link inside a closed question takes no focus until its question opens | tests/site.spec.mjs |
| E5-S2-8 (changed with C8 item 4, not named by the spec; owner's decision in the S6 pull request) | /advisory keeps the founder paragraph's first sentence; /about has it whole | tests/site.spec.mjs |
| E5-S2-1 (changed with C9, not named by the spec; owner's decision in the S6 pull request) | /about's title in the other pages' pattern | tests/site.spec.mjs |
| E5-S2-4 (changed with decisions A3 and Q, not named by the spec; owner's decision in the S6 pull request) | /advisory says "15+ years"; the Southwest Florida sentence is in the introduction and in the approved answer to "Where do you work?", nowhere else (it was "once") | tests/site.spec.mjs |
| CR3-8 and CR4-7 (changed with C10, not named by the spec; owner's decision in the S6 pull request) | The reviewed list of outside links gains github.com/hevelius-ai and the LinkedIn company page | tests/site.spec.mjs |
| CR-4 C3, C5, the same-words link check, CR3-3 and CR3-6 (changed with C13, not named by the spec; owner's decision in the S6 pull request) | The page's words are read without the screen-reader note "(opens in a new tab)", which is not copy | tests/cr4-build.spec.mjs, tests/site.spec.mjs |
| CR2-8 and CR-4 C8 (D6 on /tools) (changed with C13, not named by the spec; owner's decision in the S6 pull request) | The links they read end with the screen-reader note | tests/site.spec.mjs, tests/cr4-build.spec.mjs |
| CR6-4, the homepage's height (changed with C10, not named by the spec; owner's decision in the S6 pull request) | At most 3,921px at 1024px wide: the approved mock-up's own height with the footer's row; decision A1 accepted 3,916px, measured before the row | tests/cr6.spec.mjs |
| CR6-5, both checks (each page, and the search of the site's files) (changed with C10; listed in the S6 pull request) | The footer's row has one "Contact" link to the band, as the header has | tests/cr6.spec.mjs |
| S5's W-B check (changed with C8 item 4; listed in the S6 pull request) | /advisory's quote is gone, so the boxes the mock-up keeps narrower are /playbook's two and /about's three | tests/cr6.spec.mjs |
| CR3-2 (changed by C2) | The header links in the new order | NAV_TEXT and NAV_ITEMS in tests/site.spec.mjs, ITEMS in tests/cr4-build.spec.mjs |
| E2-S1-1, E2-S1-2, E3-S1-1 (changed by C1) | The opening's sentence is the old eyebrow's words; the buttons are "Get in touch" and "See the tools"; the image is the emblem ("Hevelius emblem"), after the headline and its sentence on a small phone | tests/site.spec.mjs |
| CR-4 copy (changed by C1) | The opening's buttons are "Get in touch · See the tools" (field main.M1.buttons), applied over the CR-4 copy by docs/cr-6-copy-changes.json | tests/cr4-build.spec.mjs C3, tests/cr4-copy.json |
| N2 and CR4-5 (changed with C1, not named by the spec; owner's decision in the S2 pull request) | The mission and the bridge line are on the main page (until S3 moves them to the tools section), no longer inside the opening | tests/site.spec.mjs |
| CR-4 C8 (changed with C1, not named by the spec; owner's decision in the S2 pull request) | The emblem is centred in the right-hand column from 1024px and at the left of the content below; it was "its right edge lines up with the content's" | tests/cr4-build.spec.mjs |
| CR-4 copy (changed by C3) | The homepage's approved texts: 30 off (the ring, the two paths, the bridge line, the old cards and legend), 8 new (the founder card, the tools section), one link changed ("Start with a conversation" to "Get in touch"), the AsBuild sentence in the owner's words; tests/cr4-copy.json has 525 entries | docs/cr-6-copy-changes.json; tests/cr4-build.spec.mjs C3 and C5 |
| CR-4 C2 order and CR2-10 (changed with C3, not named by the spec; owner's decision in the S3 pull request) | The homepage's sections: M1, MADV, MTOOLS, M5, M6, then the contact band | tests/cr4-build.spec.mjs C2, tests/site.spec.mjs CR2-10 |
| CR-4 C8, the main page's ring (removed with decision R; owner's decision in the S3 pull request) | The ring's check went with the ring; the main page keeps the layout check on phones, and /asrecorded's ring check stays | tests/cr4-build.spec.mjs |
| Section 12 and E5-S2-8 (changed with C3 and decision P-A, not named by the spec; owner's decision in the S3 pull request) | The founder paragraph is on the main page once, in the founder card; it was "not on the main page" | tests/site.spec.mjs |
| CR-4 C4 (renamed with C3, not named by the spec; owner's decision in the S3 pull request) | The main page has three offers and not CR-3's tool section ("The three tools", "Start where it worries you most."); it was titled "the main page has no tool cards", which S3 reverses | tests/cr4-build.spec.mjs |
| CR-6 S2's interim check (changed by C3; listed for the owner in the S3 pull request) | The old introduction is gone from under the opening; it was "still on the page until S3 moves it" | tests/cr6.spec.mjs |
| N2 and CR4-5 (changed with C3, not named by the spec; owner's decision in the S3 pull request) | The mission opens the tools section; the bridge line is gone and the three tool cards name the tools | tests/site.spec.mjs |
| CR-4 copy (changed by C5, the tool overviews and the homepage) | AsBuild's S5 tile off; the AsChecked tile and the homepage title in their new words; tests/cr4-copy.json has 522 entries | docs/cr-6-copy-changes.json; tests/cr4-build.spec.mjs C3 and C5 |
| CR-4 copy, /tools and the three prompt pages (changed with C5 item 1, not named by the spec; owner's decision in the S4 pull request) | The four guide lines (hub.T8.links, bprompt.P4.other, cprompt.P4.other, rprompt.P4.other) in their new words: links to the reviewed guides, no "(once public)" | docs/cr-6-copy-changes.json; tests/cr4-build.spec.mjs C3 |
| CR-4 C7 (changed with C5 item 1, not named by the spec; owner's decision in the S4 pull request) | The guides are links to their reviewed copies and no "(once public)" is left; it was "plain text, never links" | tests/cr4-build.spec.mjs |
| E5-S1-1 (changed with C5 item 6, not named by the spec; owner's decision in the S4 pull request) | The homepage title is "Hevelius AI Group: AI advisory and verification tools" | tests/site.spec.mjs |
| CR-4 About and Advisory check (changed with C4, not named by the spec; owner's decision in the S4 pull request) | /about's band has the common sentence naming the three tools and advisory work | tests/site.spec.mjs |
| CR3-8 and CR4-7 (changed with C5 item 1, not named by the spec; owner's decision in the S4 pull request) | The reviewed list of outside links gains the three guides in docs/cr-4-sources/ | tests/site.spec.mjs |
| Consistency (changed by C1) | The navy opening's headline and primary button keep every page's shape in the band's colours; its sentence is its own kind | tests/site.spec.mjs, Consistency: one look across all pages |
| Consistency (changed, owner 4 Dec 2026) | The Contact button in the header is its own kind of element ("header button"), the same on every page; the other header links stay one kind | tests/site.spec.mjs, Consistency: one look across all pages |
