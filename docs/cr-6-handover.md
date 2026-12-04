# CR-6 handover: heveliusai.com re-design and tool-page depth

For the Claude Code session that builds this change. Written 3 December 2026.

Two files travel together:

- `cr-6-handover.md` (this file): scope, what "done" means, owner decisions, rules, the stories and their order.
- `cr-6-redesign-spec.md`: every change, with the values and the words to publish.

Both sit in the handover folder `Desktop\Hevelius\handover\cr6-2026-12-03\`, with the source material in its `sources\` folder. First step of the build: copy the two files into `docs/` of `hevelius-ai/heveliusai.com`, beside the earlier build plans.

## 1. What this change is

A design and content review of the live site found that the technical base is strong and should not be touched. What needs work:

1. **The first screen.** No button, the plainest description of the company set in capitals and monospace, the header mark repeated as the main picture, and the paid offer about 2,600 px down.
2. **The tool pages.** Too abstract for a non-technical reader and too thin for an engineer: no commands, no tables, no mechanism.

CR-6 fixes both. It adds three pages (one technical page per tool) and changes the shared header, footer and homepage.

## 2. What "done" means

1. On the homepage, a visitor sees what the company does and a button inside the first screen, at 1024 x 768 and at 375 x 812, and the Advisory heading starts inside the second screen.
2. Each tool has an overview with a real output and a copyable quickstart, and a "Technical detail" page with its parts, rules, protections, limits and evidence, reached from the pill row.
3. `npm run check` is green, every page stays under 400 KB, and every sentence on the site is true on the day of the merge.

Budget and hard stop: `[[OWNER: agent hours, owner hours, calendar, and the hard stop for CR-6.]]`

## 3. Source material

| What | Where |
|---|---|
| The spec | `docs/cr-6-redesign-spec.md` |
| The review report behind it | `sources\Hevelius website standards review.md` in the handover folder: the reasoning and the citations. Section 4 below corrects five of its points. |
| The owner's product documents, 3 Dec 2026 | In `sources\` of the handover folder: `AsBuild-product-description.pdf` (v0.4.2), `AsChecked_what_it_is_and_how_it_works.pdf` (v1.0.0), `AsRecorded-overview.pdf` (v0.1.0), `Hevelius_Playbook_Three_Skills.pdf`. Read them from there. The site repository is public: `[[OWNER: may these four PDFs be copied into docs/cr-6-sources/ of the public repository? Default: no, they stay in the handover folder.]]` |
| The logo board | `sources\hevelius-logo-board.png`: which logo form goes where |
| Reviewed prompt and results texts | `docs/cr-4-sources/` in this repository |
| The tools themselves | `hevelius-ai/asbuild` (tag v0.4.2), `hevelius-ai/aschecked` (tag v1.0.0), `hevelius-ai/asrecorded` (tag v0.1.0) |

Where a product document and a repository disagree, the repository on `main` wins. Report the difference; do not pick silently.

## 4. Corrections to the review

The review was written from the rendered site and a first audit. Reading the source afterwards changed five points. The spec already reflects them.

1. **Releases.** The review said `/asbuild` claims releases with no tags. `hevelius-ai/asbuild` has tags v0.4.0, v0.4.1 and v0.4.2. Nothing to fix.
2. **"13 sample apps".** Not a contradiction with "24 sample apps": two different tests. The fix is a label, not a correction (spec C5 item 2).
3. **"once public".** The guides were deliberately not added to the product repositories. The fix is a link to the reviewed copies in this repository, unless the owner decides to publish them elsewhere (spec C5 item 1).
4. **The emblem.** `site/img/emblem.svg` is the owner's detailed logo on a navy plate (README). It is 71 kB gzipped, so it fits the page-weight limit as it is.
5. **Site rules the review did not know.** Text is at least 16 px (13 px in the footer). A check holds every kind of element equal across pages. So the review's "14 px labels" and "monospace labels on tool pages only" are replaced in the spec by one site-wide choice (C7, decision D6).

## 5. Owner decisions

Ask these once, in one block, before the first story. Each has a default so nothing waits.

| Id | Question | Recommendation | Default if unanswered |
|---|---|---|---|
| D1 | The homepage opening shows the simplified mark on a navy plate (mock-up v8, accepted 2 Dec 2026). Replace it with the detailed emblem on a navy band? | Yes. The logo board reserves the detailed logo for the opening section, and the mark already sits in the header 40 px above. | Yes, as the spec says. This handover is the owner's request for it. |
| D2 | `/advisory`: add a price, a "from" figure or durations? The 26 Oct 2026 decision was no durations, no page counts, no fixed price. | Keep that decision for now; add only "who it is for" and "what happens after you write". | No price, no durations. |
| D3 | The reply time to state in the contact band. | State one only if it will be kept, for example "one business day". | Keep "We reply by email." |
| D4 | What "PROVEN at all 16 heads of its four builds" means, so it can be said in plain words. | Reword. | Leave the sentence as it is. |
| D5 | Add a "Book a 30-minute call" link, and to which address? | Yes, as a plain link to the provider's own page. | Leave out. |
| D6 | Change `.label` and `.eyebrow` on every page from IBM Plex Mono to IBM Plex Sans 600, uppercase? | Yes. Monospace labels on Advisory and About give a developer-docs voice to the paid offer. | Leave labels as they are. |
| D7 | The sample rows from the first record name two GitHub accounts. Show them? | Yes; the record is public. | Show them as the public record does. |
| D8 | Publish the three prompt-results documents in the product repositories, or link to the copies in this repository? | Link to the copies here. | Link to the copies here. |
| D9 | Footer company line: add "Naples"? | Yes, it matches the Advisory title. | Leave as it is. |

Smaller owner inputs are marked `[[OWNER: ...]]` in the spec: the "who it is for" line, the first-call wording, career years on `/about`, and whether to offer a product PDF as a download.

## 6. Rules that hold throughout

**The site.**
- Static HTML and CSS in `site/`. No framework, no build step a visitor depends on, no backend.
- Nothing loads from another origin. The meta Content-Security-Policy stays as it is (`default-src 'self'`, `connect-src 'none'`, `form-action 'none'`).
- No cookies and no analytics.
- Every page at most 400 KB downloaded. Text at least 16 px, 13 px in the footer. WCAG 2.2 AA.
- Header and footer are identical on every page; a check holds them equal. Change all twelve files together, and the three new ones.
- Every page works fully with scripts off.
- No Menu button, no sticky header, no theme switcher.

**The words.**
- Strictly factual. No invented testimonials, clients, metrics or claims.
- Do not rephrase the founder text. It is worded so that it does not imply employment in the United States. Employer names stay exactly as written ("Credit Suisse", "Royal Bank of Scotland", no successor names).
- Methods are described as familiarity, never as certifications.
- Plain words. Define a working term where it first appears.
- No everyday analogies from the product documents (kitchen, house inspector, front desk) on the site.
- Diagrams stay brand pictures, not flowcharts.

**The checks.**
- Approved copy is held by checks: `docs/cr-4-copy/` feeds `tests/cr4-copy.json` through `npm run copy`, and the CR-4 and site checks assert texts and sections. Where the spec changes approved copy or structure, update the copy source and the check in the same pull request, and list each changed check in the pull request with the spec item that asked for it.
- This handover is the owner's approval for the check changes the spec names (spec section 7). Any other check change is an owner decision.
- `/playbook`'s skills section is written by `tools/make-playbook-skills.mjs`. This change does not touch it.

**Placeholders.**
- `[[REPO: ...]]`: read the named repository or file, fill it in, and list what you filled in the pull request, with the commit or tag you read.
- `[[OWNER: ...]]`: ask once; use the default until answered.
- Never guess a number, a command or a quotation. If the repository does not hold it, leave the element out and say so.

**Not in this change.** The list in spec section 5 (contact form, analytics, proxy or new host, serif typeface, `llms.txt`, FAQ markup, sticky header and the rest). Anything else that comes up goes on the parking list.

## 7. Stories, in order

One pull request per story. Each story is done when its "Done when" lines in the spec hold and `npm run check` is green.

| # | Story | Spec items | Depends on |
|---|---|---|---|
| S1 | Header on all pages: "Home", new order, Contact button, compact phone layout | C2 | none |
| S2 | Homepage opening: navy band, emblem, lede, two buttons | C1 | D1, S1 |
| S3 | Homepage order and content: Advisory second with founder strip, compact Tools section with linked cards, `#fit` moved to `/tools`, `#paths` removed | C3 | D4, S2 |
| S4 | One contact label and reply time; correctness sweep | C4, C5 | D3, D8, D9 |
| S5 | Section rhythm and type tidy, site-wide | C6, C7 | D6, S3 |
| S6 | `/advisory`, `/about`, footer links, booking link, link hygiene | C8, C9, C10, C11, C13 | D2, D5 |
| S7 | Copy button for command blocks; third pill on the three tool families | Spec 6.1 | none |
| S8 | AsBuild: overview changes and `/asbuild-technical` | T-AB | S7 |
| S9 | AsChecked: overview changes and `/aschecked-technical` | T-AC | S8 as the template |
| S10 | AsRecorded: overview changes and `/asrecorded-technical` | T-AR | D7, S8 as the template |
| S11 | Outside the site: one-line links in the tool READMEs | C12 | separate repositories |
| S12 | Optional small files and the written design rules | C14, C15 | owner's yes |

S1 to S4 are the "do first" group: the largest effect on a visitor for the least work. If the budget runs short, ship S1 to S4 and S8, and park the rest.

**For every new page** (S8 to S10): shared header and footer, canonical, Open Graph tags, a share image from `npm run images`, breadcrumb data at the same depth as its siblings, a `sitemap.xml` entry with `lastmod`, a row in the README's "What is where" table, and a `CR-6` section in `REQUIREMENTS.md` mapping each item to its check.

**After each merge:** follow `docs/publish-checklist.md`, update `lastmod` for every page whose text changed, and view the live page on a phone and a desktop in both colour schemes.

## 8. What to hand back

- For each story: the pull request, the checks changed and why, the placeholders filled and from which commit or tag, and anything found that is not fixed.
- At the end: measured homepage height at 1024 px wide, measured header height at 375 px, page weight per page, and one line per owner decision saying what was built.
- Anything untrue or out of date that you find on the way, even outside this scope: report it; do not fix it silently.
