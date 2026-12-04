# CR-6 re-design spec: heveliusai.com

Written 3 December 2026 against `hevelius-ai/heveliusai.com` at commit `2cbfc72` (main). Read `cr-6-handover.md` first: it holds the scope, the order, the owner decisions and the rules. This file holds every change and the words to use.

## 0. How to read this file

**Change ids.** `C1` to `C21` are site changes. `T-AB`, `T-AC`, `T-AR` are the tool-page changes for AsBuild, AsChecked and AsRecorded.

**Basis.** Each change says `Evidence` (a cited study, a standard, or an error seen in the source) or `Judgement` (design judgement). The research behind both is in the review report "Hevelius website standards review".

**Placeholders.** Two kinds. Do not guess either.

- `[[REPO: ...]]` means the fact is in a Git repository. Read the named repository or file, fill it in, and list what you filled in the pull request.
- `[[OWNER: ...]]` means only the owner can answer. Ask once, in one block, before the story that needs it. Until answered, use the stated default, or leave the element out if the default is "leave out".

**Words.** Copy in quote blocks is the text to publish. Where this file says "verbatim from", copy from that source and not from this file.

**Names used below** are the site's own: classes such as `.hero`, `.opening`, `.pair`, `.eyebrow`, `.label`, `.lede`, `.btn-primary`, `.btn-quiet`, `.cards`, `.card`, `.tiles`, `.tile`, `dl.details`, `dl.glance`, `section.scroll.code > pre.cmd > code`, `table.plain.stack-table`, `.band`, `.points`, `.split`, and `data-section` ids such as `M1`, `M3`, `MADV`, `M5`, `M6`, `M8`.

---

## 1. Leave alone, and do not add

**Leave alone.** One stylesheet and one deferred script. Self-hosted fonts. The meta Content-Security-Policy. The colour tokens and both colour schemes. Reduced-motion handling. One `h1` per page and headings in order. Canonicals, Open Graph tags, JSON-LD. `sitemap.xml`, `robots.txt`, the IndexNow key. The custom 404. Visible navigation with no Menu button. A header that does not stick. The 400 KB page-weight limit and the 16 px minimum text size (13 px in the footer).

**Do not add.** `llms.txt`, FAQ markup, a cookie banner, a theme switcher, scroll animations, a carousel, a logo wall, testimonials, a contact form, analytics, a serif typeface, a sticky header, email-address obfuscation, speculation rules, a new colour token set. Section 5 says why for each.

---

## 2. Design rules for this change

Use the existing tokens. No new hues.

| Use | Light scheme | Dark scheme |
|---|---|---|
| Page ground `--bg` | `#F5F6F8` | `#0B1F3A` |
| Raised ground `--surface` | `#FFFFFF` | `#12294A` |
| Text `--fg` | `#0B1F3A` | `#F2F4F7` |
| Secondary text `--muted` | `#44546B` | `#C0C6CF` |
| Hairline `--rule` | `#D3D8E0` | `#2A4062` |
| Link `--link` | `#1B4B8F` | `#AFC6F2` |

**Navy band.** A section on navy in the light scheme uses the dark-scheme values above, plus the focus outline the contact band already uses (`#FFD479`). Suggested implementation: one class (for example `.on-navy`) that re-declares the custom properties to the dark values, so every component inside it inherits them and the axe scan covers the pairs. The existing `.band` rules hard-code the same colours; reuse or replace them, but end with one way of doing it.

**Silver `#C0C6CF`** is safe as text only on navy (about 9.6:1). On white it is about 1.7:1: decoration only, never text or a required boundary.

**Logo tiers.** The detailed engraved moon (`site/img/emblem.svg`) is used at 96 px and above. The simplified ring-crescent-H mark is used in the header, the favicon and anything smaller.

**Type.** Body stays IBM Plex Sans 17 px at 1.6. `h1` and `h2` stay Montserrat 600 at their current sizes. Changes to labels and `h3` are in C7.

**Spacing.** Section padding becomes `clamp(4rem, 8vw, 6rem)` (64 to 96 px), see C6.

---

## 3. Do first

### C1. Rebuild the homepage opening

**Files.** `site/index.html` (`.hero`, `data-section="M1"`), `site/styles.css`.

**Now.** A long sentence in capitals sits above the `h1` as `.eyebrow`. The image is `img/mark-plate.svg`, the same mark as the header. The first buttons are inside `.hero-more`, below a paragraph, three cards and a legend, about 1,000 px down.

**Becomes.** In this order:

1. `h1`, unchanged:
   > AI you can trust, because you can verify it.
2. `.lede`, in sentence case, IBM Plex Sans 400, `--step-1` (20 px) on desktop and 18 px under 40 rem, `max-width: 60ch`. This is the old eyebrow sentence, unchanged in words:
   > We build tools that check AI-built work and help organizations adopt AI with structure, governance and evidence.
3. `.actions` with two buttons:
   - primary `Get in touch` to `#contact`
   - quiet `See the tools` to `/tools`
4. The emblem: `<img src="img/emblem.svg" width="720" height="720" fetchpriority="high" alt="...">`, no `loading="lazy"`. Alt text: `[[REPO: open site/img/emblem.svg and describe what it shows in one sentence; the README calls it "the owner's detailed logo, cropped on a navy plate". The old alt text began "The Hevelius emblem"; restore that form.]]`

Delete the `.eyebrow` paragraph. Move the old `.lede` sentence ("AI can now write good code, fast...") to the tools section (C3). Move `.hero-more` out of the hero (C3).

**Ground.** In the light scheme the whole opening is a navy band (section 2), edge to edge. In the dark scheme it keeps the page ground and gains a 1 px `--rule` line under it. The emblem's own plate is `#0B1F3A`, so it disappears into the band in both schemes; remove the 12 px radius on `.plate img`.

**Buttons on navy.** Primary: white fill `#FFFFFF`, text `#0B1F3A`. Quiet: 1 px `#F2F4F7` border, text `#F2F4F7` (the contact band already does this). Focus outline `#FFD479`, 2 px, 2 px offset.

**Layout.** From 64 rem: two columns, text in the left 7 of 12, emblem in the right 5, emblem 320 to 360 px wide, vertically centred. Below 64 rem: one column, emblem after the buttons at 200 to 240 px.

**Weight.** `emblem.svg` is 252,086 bytes raw and 71,408 bytes gzipped. The homepage transfers about 135 kB today, so it becomes about 205 kB: inside the 400 KB limit. Optional: if SVGO or a 720 px AVIF with WebP fallback gets it under 40 kB with no visible loss at 360 px, use that; say which in the pull request.

**Done when.**
- At 1024 x 768 and at 375 x 812, the bottom edge of the primary button is inside the first screen.
- At 320 x 568, the `h1` is whole on the first screen (the existing E2-S1-1 rule) and the `h1` and lede come before the emblem.
- No text in the opening is uppercase or monospace.
- The emblem has width, height and alt text, and is not lazy-loaded.

**Checks to update.** E2-S1-1 and E3-S1-1 in `tests/site.spec.mjs` look for "Hevelius mark"; they look for the emblem again. The CR-4 copy checks hold the old eyebrow, lede and "Talk to us".

**Basis.** Evidence: the first screen carries the stay-or-leave decision; a new firm needs a literal one-sentence statement; never lazy-load the largest image. Judgement: navy band, sizes. This reverses the mark-plate choice from mock-up v8 (2 Dec 2026); see owner decision D1 in the handover.

### C2. Header

**Files.** All twelve `site/*.html` (the header is identical on every page and a check holds it equal), `site/styles.css`, `site/404.html` text.

**Becomes.**

```html
<nav class="site-nav" id="site-nav" aria-label="Main">
  <ul>
    <li class="nav-home"><a href="/">Home</a></li>
    <li><a href="/advisory">Advisory</a></li>
    <li class="tools-menu"><details> ...unchanged... </details></li>
    <li><a href="/playbook">Playbook</a></li>
    <li><a href="/about">About</a></li>
    <li class="nav-cta"><a class="btn btn-primary" href="#contact">Contact</a></li>
  </ul>
</nav>
```

- "Main" becomes "Home" everywhere: the nav link, the logo's `aria-label` ("Hevelius AI Group, home page"), the 404 page ("Go to the home page"), and the breadcrumb names in JSON-LD.
- Order: Home, Advisory, Tools, Playbook, About, Contact.
- Contact is a button at the right end.
- Below 40 rem: row one is the logo on the left and the Contact button on the right, about 56 px tall. Row two is Advisory, Tools, Playbook, About at 16 px with 44 px row height. "Home" is hidden at this width only; the logo already links home on every page.
- Focus order must match visual order at every width. If that cannot be done with the Contact button in row one, keep Contact last in both and say so in the pull request.

**Done when.** At 375 px wide the header is 110 px tall or less (it is about 230 px now). No link wraps onto a row by itself. Every header link opens its page with scripts off.

**Checks to update.** CR3-2 ("seven header links in order"): new order and labels.

**Basis.** Evidence: "Home" is the conventional label; users look for Contact at the top right; visible links beat a Menu button. Judgement: the order and pixel targets.

### C3. Shorten and reorder the homepage

**Files.** `site/index.html`, `site/tools.html`, `site/styles.css`, a new image file.

**New order.** Opening (C1); Advisory; Tools; "We check our own work the same way"; Playbook; Contact band.

**Advisory (`#advisory`, `MADV`) moves to second place.** Keep its label, `h2`, intro and three offers as they are. Add a founder strip under the offers:

- Photo: a 240 x 300 file made from `img/founder-640x800.jpg`, shown at 120 x 150, with `width`, `height`, `loading="lazy"` and the same alt text as on `/about`.
- Name line: `Christopher Zaczek, founder`
- Text: `[[REPO: the first paragraph of the founder text in site/about.html, verbatim. Do not rephrase it; it is worded to be strictly factual about where the work was done.]]`
- Links row, replacing the current one: `See the offers in detail` to `/advisory`; `More about Christopher` to `/about`; `Get in touch` to `#contact`.

**Tools becomes one compact section** (new `data-section`, for example `MTOOLS`, `id="tools"`).

- Label: `Free tools`
- `h2`:
  > Three free tools that check AI-built work.
- Paragraph (the old opening lede, unchanged):
  > AI can now write good code, fast. What it cannot do is vouch for its own work, or tell you what you did not know to ask for. "All tests pass", from the agent that wrote the code, is a claim, not evidence.
- Three cards. Each whole card is one link to its tool page. No "P" or "AI" discs, no legend, no dashed pills.

| Small line | Title, link | Text |
|---|---|---|
| `01 · Each change` | AsBuild, `/asbuild` | A program on GitHub checks each change against tests you approved, before you merge. You get a receipt. |
| `02 · Before real users` | AsChecked, `/aschecked` | Your own AI model reads the whole project, read-only, and lists what a professional would fix first. |
| `03 · Each period` | AsRecorded, `/asrecorded` | A program reads GitHub's history and records how each change got in: who built it, who let it in, what checked it. |

- One link under the cards: `How the three fit` to `/tools`.

**Remove from the homepage.**
- The `.hero-more` paragraph that names all three tools, the legend line "P: a program · AI: an AI model", and the old button row.
- `#fit` (`M3`), the ring diagram and its five-item list. Move the figure to `/tools` as a new section straight after the opening, keeping its `h2` "Three tools, at three moments." `[[REPO: compare with /tools section T3 "The life of a change". If the five-item list repeats T3, move the picture with its text alternative only and drop the list.]]`
- `#paths` (`M8`), the two-panel "Check AI-built work yourself / Adopt AI with evidence" section. The opening buttons now do its job.

**Proof section (`#proof`, `M5`).** Keep. Reword the second bullet's "PROVEN at all 16 heads of its four builds" in plain words: `[[OWNER: confirm the meaning. Default if it means the 16 pushed versions of the four build pull requests: "AsBuild said PROVEN on every one of the 16 pushed versions of its four builds."]]`

**Done when.**
- The Advisory `h2` starts inside the second screen at 1024 x 768.
- The homepage is about 3,500 px tall at 1024 wide (it is 5,272 px now); state the measured height in the pull request.
- Each tool card is a link, and the homepage body links to all three tool pages.
- No "P" or "AI" disc and no legend remain on the homepage.

**Basis.** Evidence: most viewing time falls in the first two screens; real photos of real people raise trust; the source audit found no homepage link to a single tool page. Judgement: the order.

### C4. One contact label, and a reply time

**Files.** All pages.

- Every button or link that leads to the contact band reads `Get in touch`. This replaces "Talk to us", "Start a conversation", "Start with a conversation" and "Write to us".
- The band's `h2` reads `Get in touch` on every page, with no full stop. This includes `/advisory` ("Start with a conversation") and `/about` ("Write to us").
- The header item stays `Contact`.
- Band text becomes:
  > Write to us about AsBuild, AsChecked, AsRecorded or advisory work. Tell us about your team and what you want to achieve. We reply by email within `[[OWNER: the reply time you will keep, for example "one business day". Default if unanswered: keep the current sentence "We reply by email."]]`

**Done when.** A search of `site/` finds no other label on a link whose target is `#contact`, other than the header's "Contact".

**Basis.** Evidence: users want the response time stated. Judgement: which label wins.

### C5. Correctness sweep

**Files.** As named. Every item was seen in the source at `2cbfc72`.

1. **"once public" (four places).** These lines promise guides that are not in the product repositories: `docs/cr-4-sources/README.md` records that the pull requests carrying them were closed at the owner's request, so the product repositories stay unchanged. The texts are public all the same, as reviewed copies in this site's own repository. Replace each unlinked "(once public)" line with a real link to that copy:

   | Page and line | Text now | Link to |
   |---|---|---|
   | `site/tools.html` 228 | Full results on GitHub (once public) | Three links: `docs/cr-4-sources/asbuild--docs_with-the-check-prompt.md`, `aschecked--docs_with-a-quick-check-prompt.md`, `asrecorded--docs_with-the-gap-prompt.md`, each at `https://github.com/hevelius-ai/heveliusai.com/blob/main/docs/cr-4-sources/...` |
   | `site/asbuild-prompt.html` 159 | The full run guide on GitHub (once public) | `asbuild--docs_with-the-check-prompt.md` |
   | `site/aschecked-prompt.html` 158 | The full guide on GitHub (once public) | `aschecked--docs_with-a-quick-check-prompt.md` |
   | `site/asrecorded-prompt.html` 158 | The full guide on GitHub (once public) | `asrecorded--docs_with-the-gap-prompt.md` |

   New link text: "The full results on GitHub" or "The full guide on GitHub". `[[OWNER: or publish these documents in the product repositories and link there instead. Default: link to the copies in the site repository.]]`
2. **`/aschecked` tile, line 309.** The paragraph above says 24 sample apps; the tile says "13 sample apps we built and planted". They are two tests, and nothing says so. The "39 of 39 runs" figure is 13 apps over 3 rounds in the comparison with a plain prompt (`docs/cr-4-sources/aschecked--docs_with-a-quick-check-prompt.md`, line 110). Change the tile's small line to:
   > In the comparison with a plain prompt: 13 sample apps with planted problems, 3 rounds each.
3. **`/asbuild` duplicate tile.** "71 of 73 (97%)" appears in section S5 and again in S8. Remove the S5 tile; keep the link "Read about AsBuild's check prompt". The S8 tiles change in T-AB.
4. **Footer privacy text, all pages.**
   > This site sets no cookies and runs no analytics. It is hosted on GitHub Pages, which logs visitors' IP addresses for security. If you email us, we use your address only to reply.
5. **Footer company line, all pages.** "Hevelius AI Group LLC, Florida, USA." becomes "Hevelius AI Group LLC, Naples, Florida, USA." `[[OWNER: confirm "Naples". Default: leave as it is.]]`
6. **Homepage title.** `Hevelius AI Group` becomes `Hevelius AI Group: AI advisory and verification tools`.
7. **`/about` meta description.** "fifteen years" becomes "15+ years", as in the body.
8. **Breadcrumb JSON-LD.** `/asrecorded` is three levels deep and the other two tool pages are two. Use one depth for all three, and for the new technical pages.
9. **MIT licence links.** `[[REPO: list every licence URL in site/*.html; use one form.]]`
10. **`hevelius-ai/aschecked` repository description.** A cached page showed it ending "In development" although v1.0.0 is tagged. `[[REPO: read the current description with gh. If it still says so, tell the owner; changing it is the owner's step.]]`

**Withdrawn finding, do not act on it.** The review said `/asbuild` claims releases while the repository has no tags. The repository has tags `v0.4.0`, `v0.4.1` and `v0.4.2`. The sentence is true.

**Basis.** Evidence: each is an error or stale line in the source.

---

## 4. Do next

### C6. Section rhythm

**Files.** `site/styles.css`, section wrappers on the homepage.

- Alternate section grounds with existing tokens: opening navy; Advisory on `--surface`; Tools on `--bg`; proof on `--surface`; Playbook on `--bg`; contact band navy as now.
- Section padding: `main > section { padding-block: clamp(4rem, 8vw, 6rem); }`, on every page, since a check compares section padding across pages.
- The space above a section heading is at least twice the space below it.
- No gradients, no shadows.

**Done when.** The consistency checks pass on all pages at 1440, 1024 and 390 px, and axe finds no contrast failure on either ground in either scheme.

**Basis.** Judgement, in line with published design-system rules.

### C7. Type tidy

**Files.** `site/styles.css`; `site/advisory.html` for the last item.

1. **Labels.** `.label` and `.eyebrow` change on every page from IBM Plex Mono to IBM Plex Sans 600, uppercase, `letter-spacing: 0.08em`, 16 px, same colour. Monospace stays for code, commands and prompts. `[[OWNER: decision D6. Default if unanswered: leave labels as they are and do only items 2 to 4.]]` If applied: `[[REPO: check whether IBM Plex Mono 500 is still used anywhere; if not, remove its @font-face and file.]]`
2. **Measure.** No paragraph in `main` runs past 75 characters a line at 1024 and 1440 px. Add `max-width: 65ch` where a paragraph spans the container.
3. **`h3` and `.card-title`.** Montserrat 600, 24 px on 30 px (add `--step-2: 1.5rem`), on every page. They are 20 px IBM Plex Sans now.
4. **`/advisory` `h1`.** It wraps to five lines at 1024 px because it sits in a narrow column. Let a long `h1` span the full container, with the lede under it. Done when it is three lines or fewer at 1024 and 1440 px.

**Basis.** Evidence: line length and letterspacing of capitals. Judgement: the rest.

### C8. `/advisory`: answer a buyer's questions

**Files.** `site/advisory.html`.

The owner decided on 26 October 2026 that offers carry no durations, page counts or "fixed scope, fixed price". That stands unless he answers D2 otherwise. Add only this:

1. **Who it is for**, one line under the lede: `[[OWNER: one sentence naming who the advisory is for and who it is not for. Default: leave out.]]`
2. **What happens after you write**, a three-step list near the end:
   > 1. You write to contact@heveliusai.com with a few lines about your organization and what you want from AI.
   > 2. We reply by email `[[OWNER: reply time, as in C4]]` and arrange a first call. `[[OWNER: is the first call free, and how long? Default: say only "and arrange a first call".]]`
   > 3. After the call you receive a short written proposal: the scope, what you receive, and the price.
3. **Questions**, a short block in plain HTML with no FAQ markup. Build every answer only from sentences already on `/advisory` and `/about`. `[[REPO: draft answers from the existing page text for these questions: Do you certify compliance? Where do you work? Which frameworks do you map to? Who does the work? What is an AsChecked hand review? Show the drafts to the owner before publishing.]]`
4. **Founder paragraph.** It is word for word the same as on `/about`. Keep the first sentence and the link "More about Christopher"; remove the rest from `/advisory`.
5. **Price.** `[[OWNER: decision D2. Default: no price. If yes, give the wording.]]`

**Basis.** Evidence from business-buyer research that buyers look for who a service is for, what happens next and the price; none of it tests one-person firms.

### C9. `/about`

**Files.** `site/about.html`.

- Title becomes `About Christopher Zaczek and Hevelius AI Group | Hevelius AI Group`, matching the other pages' pattern.
- Career entries may gain years. `[[OWNER: years for each entry, matching LinkedIn exactly. Default: leave out.]]`
- Do not change the wording about where the work was done, the employer names as written, or the independence statements.

**Basis.** Evidence: readers cross-check a profile against LinkedIn. Judgement: adding years.

### C10. Footer links

**Files.** All twelve pages (the footer is identical and held equal by a check).

Add one row of links above the three text blocks: Home, Advisory, Tools (to `/tools`), Playbook, About, Contact (to `#contact`), GitHub (`https://github.com/hevelius-ai`), LinkedIn (`https://www.linkedin.com/company/hevelius-ai-group-llc/`, the address already in the homepage's JSON-LD). `[[REPO: confirm both outside addresses return a page before publishing; leave out any that does not.]]`

**Basis.** Evidence: users go to the footer on purpose for company and contact details.

### C11. Booking link

**Files.** The contact band on all pages.

Under the email address add a plain link `Book a 30-minute call` to a booking page on the provider's own domain. Nothing loads from the provider on Hevelius pages, so the Content-Security-Policy and the "no cookies, no analytics" line stay true. Add to the footer privacy text half a sentence naming the provider. `[[OWNER: decision D5, and the booking address. Default: leave out.]]`

**Basis.** Judgement supported by evidence that users want a faster channel than email.

### C12. Outside the site

- The READMEs of `hevelius-ai/asbuild`, `aschecked` and `asrecorded` do not mention heveliusai.com (checked on `main`, 3 December 2026). Open one small pull request per repository adding one line that links to the tool's page on the site. These are separate repositories with their own checks and their own owner approval. `[[REPO: check asbuild-demo and asbuild-demo-ts the same way.]]`
- `[[REPO: check whether the hevelius-ai organization has a profile README and pinned repositories. Report to the owner; pinning is the owner's step.]]`
- Owner steps, not yours: confirm the site in Google Search Console and Bing Webmaster Tools.

### C13. Links and the ring diagram

- Links that open a new tab: 43 of 44 do not say so. Either stop opening in-content links in a new tab, or add a visually hidden "(opens in a new tab)" to each, as the LinkedIn link on `/about` already does in visible text. Pick one and apply it everywhere.
- The two homepage links reading "The record" already carry distinct `aria-label`s. Optional: make the visible words distinct too ("AsBuild's known issues", "The first record").
- Ring diagram, wherever it ends up after C3: the labels "AsRecorded" and "AsChecked" touch their rings; give them clearance. The phone drawing shows numbers only; show the names.

**Basis.** Judgement.

---

## 5. Later, optional, and not to build

### C14. Small files (optional, low effect)

- `site/favicon.ico`, 32 px, made from the simplified mark.
- `site/.well-known/security.txt` with `Contact: mailto:contact@heveliusai.com`, `Expires:` a date under a year ahead, `Preferred-Languages: en`, `Canonical: https://heveliusai.com/.well-known/security.txt`. `[[REPO: check that the deploy job in .github/workflows/site.yml publishes a folder whose name starts with a dot; after deploy the address must return 200.]]`
- Founder photo as AVIF with the JPEG as fallback.

### C15. Write the design rules down (optional)

A short `docs/design.md` (tokens with contrast ratios, the type scale, buttons, a card, a table, the logo tiers) and an unlisted `site/styleguide.html` showing them, with `noindex` and left out of the sitemap.

### C16. Owner's test, not a build step

Five people from the target audience read the new first screen aloud and say what the firm does.

### Not to build in this change

| Id | Item | Why not |
|---|---|---|
| C17 | Contact form | Needs `form-action` opened in the policy and a named data processor, for a handful of enquiries a month. C4 and C11 cover most of it. |
| C18 | Analytics | Adds a third-party script, opens the policy, and makes "no analytics" untrue. |
| C19 | A proxy for response headers, or a new host | Adds a party that sees visitor addresses. Revisit only if the site takes bookings or payments on its own pages. |
| C20 | A serif headline typeface | No controlled evidence, more font weight, and Montserrat already echoes the wordmark. |
| C21 | `llms.txt`, FAQ markup, sticky header, address obfuscation, speculation rules, a new token set | Google states it ignores the first and has withdrawn rich results for the second; the rest add cost or risk with no gain here. |

---

## 6. Tool pages

### 6.1 The pattern for all three

**Problem.** `/asbuild` and `/aschecked` hold no code block and no table; `/asrecorded` holds one table. "Details for engineers" is a short list in prose. A non-technical reader meets undefined terms; an engineer finds nothing to evaluate.

**Answer.** Two layers.

- **Overview page** (the existing page): add one sentence saying what kind of thing the tool is, show a real output, add a copyable quickstart, add a one-line glossary, and point to the technical page. Do not rewrite the rest. The everyday analogies in the owner's product documents (kitchen, house inspector, front desk) stay out of the site.
- **Technical detail page** (new, one per tool): the parts, the rules, what is protected, the security model, requirements, evidence, limits.

**New files.** `site/asbuild-technical.html`, `site/aschecked-technical.html`, `site/asrecorded-technical.html`. Each needs the shared header and footer, a canonical, Open Graph tags, a share image (`npm run images`), breadcrumb JSON-LD at the same depth as its siblings, a `sitemap.xml` entry, a row in the README table and a section in `REQUIREMENTS.md`.

**Pill row.** `.pair` gains a third pill on all three pages of each family:

```html
<p class="pair"><a class="tap" href="/asbuild">AsBuild</a><a class="tap" href="/asbuild-prompt">Its check prompt</a><a class="tap" href="/asbuild-technical">Technical detail</a></p>
```

The label is "Technical detail", not "How it works": that phrase is already an `h2` on two tool pages and the link text on `/tools`.

**Components to reuse.** `.opening` with `dl.glance` for the fact panel (as on the prompt pages). `section.scroll.code > pre.cmd > code` for commands. `table.plain.stack-table` inside `section.scroll` for tables. `.tiles` for headline numbers. `.points` for lists.

**Copy button for commands.** Add a Copy button to every `pre.cmd` block, the same way `site.js` adds "Copy prompt". This was item 14 on the CR-4 parking list; this change takes it off the list. Every page must still work with scripts off.

**Section S9 "Details for engineers" on each overview page.** Its rows move to the technical page's fact panel and sections. On the overview, replace S9 with one line and one link:

> Engineers: the parts, the rules, the security model and the full test results are on the technical detail page.

Change the jump-list item "Details" to link to the technical page.

**Version stamp.** Each technical page states the version it describes and the date. When a tool's version changes, the page is re-checked against the repository.

**One home per fact.** The technical page says what an engineer needs to decide whether to trust and try the tool. Operating detail (every setup message, every git flag, full prompt texts, run-by-run tables) stays in the repository and is linked.

**Source documents.** The words below come from the owner's product documents of 3 December 2026 (AsBuild product description v0.4.2; "AsChecked: what it is and how it works" v1.0.0; AsRecorded overview v0.1.0). They are in the `sources\` folder of the handover folder (`Desktop\Hevelius\handover\cr6-2026-12-03\`). Where a document and a repository disagree, the repository on `main` wins and you report the difference.

### 6.2 T-AB: AsBuild

#### Overview page, `site/asbuild.html`

1. **Type sentence.** Use one description of what AsBuild is on every page of the site: "a Claude Code plugin and two GitHub Actions workflows". It replaces "check", "program" and "plugin" used in turn. Add to the opening, after the lede:
   > AsBuild is a Claude Code plugin and two GitHub Actions workflows. It calls no AI model.
2. **Quickstart**, a new block after the opening actions:
   ```
   /plugin marketplace add hevelius-ai/asbuild
   /plugin install asbuild@hevelius-ai
   /asbuild:setup
   ```
   One line under it: "Then say what you want with `/asbuild:story`. Full steps are in the README." The two `/plugin` commands match the README on `main`. The README also has `/reload-plugins` before `/asbuild:setup`: `[[REPO: read the README's install section at tag v0.4.2 and add /reload-plugins if it is a required step there.]]`
3. **Real receipt** in S4, replacing the restyled `.receipt` box: `[[REPO: take the receipt text from the "AsBuild" check on hevelius-ai/asbuild-demo pull request #3, word for word, with a link to that check. If a screenshot is used instead, it must be a self-hosted image with width, height and alt text. If the present box stays, caption it "An illustration of a PROVEN receipt".]]`
4. **Glossary strip**, one line under the "How it works" figure:
   > **Pull request:** a proposed change waiting to be accepted. **Merge:** accepting it. **Story:** the short checklist you agree before the build. **Locked test:** an agreed check the builder may not change. **Receipt:** AsBuild's result on the pull request. **Check prompt:** written instructions for a second look in a fresh AI session.
5. **Evidence tiles (S8)** become three tiles that show AsBuild's own score beside the combined one:

   | Big number | Line | Small line |
   |---|---|---|
   | 57 of 73 | hard cases right, AsBuild alone | All 16 misses were a PROVEN on a bad build. |
   | 71 of 73 | hard cases right, with its check prompt | The prompt alone scored the same. |
   | 29 of 29 | Its other three verdicts were right | Small apps built for the test; only 4 NOT PROVEN and 4 UNRESOLVED. |

   Under the tiles: link `See the full results` to `/asbuild-technical#evidence`.
6. **Reword** "bad-build PROVENs caught by AsBuild's check prompt" wherever it remains: "PROVEN verdicts on builds that were in fact wrong, caught by the check prompt".
7. Keep: the maker-checker paragraph and the origin of the name; the ring diagram; the four verdict cards and their demo links; the seven-item limits list; the status line.

#### Technical page, `site/asbuild-technical.html`

**Title.** `AsBuild: technical detail | Hevelius AI Group`
**`h1`.** `AsBuild: technical detail`
**Lede.**
> How AsBuild is built, what it checks, what it protects and what it does not prove. This page describes version 0.4.2.

**Fact panel (`dl.glance`).**

| Term | Value |
|---|---|
| What it is | A Claude Code plugin and two GitHub Actions workflows |
| Calls an AI model | No |
| Runs | On GitHub Actions, on every push to a pull request |
| Posts | One check named "AsBuild", with a receipt |
| Secrets | None; only the short-lived token GitHub gives each run |
| Cost | Nothing on public repositories; Actions minutes on private ones |
| Licence | MIT |
| Describes | Version 0.4.2, checked 3 December 2026 |

**Section: Quickstart.** The three commands from the overview, then:
> 1. **Add the plugin to Claude Code.** In the desktop app: Settings, Customize, Plugins, Add, Add marketplace, Add from a repository, `hevelius-ai/asbuild`. Or use the two terminal commands above.
> 2. **In your project, type `/asbuild:setup`.** It checks Git, the GitHub sign-in and the repository, then opens a pull request with AsBuild's two workflow files for you to merge.
> 3. **Say what you want with `/asbuild:story`,** approve the checklist, merge the story pull request, and let the agent build.
>
> You need Git, the GitHub command-line tool and Python 3.12, plus Node.js 24 for a TypeScript or JavaScript app. You sign in to GitHub yourself; Claude never handles your password.

**Section: The parts.**

| Part | What it does |
|---|---|
| Claude Code plugin | Three commands. `/asbuild:setup` checks Git, the GitHub sign-in and the repository, then opens a pull request that adds the two workflow files. `/asbuild:story` agrees the checklist and writes the locked tests. `/asbuild:verdict` waits for the saved verdict after each push and tells the agent what to do next. |
| Test workflow (`asbuild-test.yml`) | Runs the pull request's code and the locked tests, on the pull request and on `main`, with read-only rights. |
| Verdict workflow (`asbuild-verdict.yml`) | Runs from `main`, never runs pull-request code, compares the results and posts the "AsBuild" check with the receipt. |
| Engine | The verdict and receipt logic. Each workflow pins the engine to an exact released version, checked before it runs, so a pull request cannot swap it. |
| Secrets | None. |

**Section: How a change travels.**
> 1. **Agree a story.** You say what you want. `/asbuild:story` agrees a checklist of 2 to 5 lines with you, in plain words with exact examples, writes one test per line and opens a story pull request.
> 2. **Approve and lock.** Merging the story pull request approves the checks. From then on the tests are locked: their fingerprints are stored in `locks.json`.
> 3. **The agent builds** the change on a branch named `build/S<n>` and opens a pull request. It never changes the locked tests.
> 4. **The verdict.** On every push, GitHub Actions runs the locked tests on `main` and on the pull request. AsBuild posts one check, "AsBuild", with a verdict and a receipt. You decide whether to merge.

**Section: The verdict rules.** Each pull request gets exactly one verdict. A plain-words receipt sits on top and a technical report underneath. Both are written by a program from fixed templates; no AI model is called, so the verdict cannot be argued with.

| Verdict | Rule | What to do |
|---|---|---|
| PROVEN | Every check you approved failed before the change and passes after it, none was changed, and none of your app's other checks failed in the pull request's run. | Read it, and merge it if you want the change. Every agreed line works; that is all AsBuild checked. |
| NOT PROVEN | A check still fails, or one of your app's other checks failed in the pull request's run. The receipt marks the failing line or says how many other checks fail. | Do not merge yet; the agent fixes the code and pushes again. |
| WAITING FOR YOU | The decision is yours: new checks to approve; a locked check or protected file was changed; a check is missing, skipped or already passed before the change; the branch is behind a changed check on `main`; or no story covers the change. The receipt says which. | Read the receipt and decide. |
| UNRESOLVED | AsBuild could not read the test results or compute a verdict, so nothing is claimed. | Do not merge yet; the receipt says what failed. |

A story pull request always gets WAITING FOR YOU: its receipt lists the new checks for you to approve by merging.

**Section: What is protected.**
> - **The locked acceptance tests** in `tests/acceptance/`, with their fingerprints in `locks.json`. Any change to them, by any route, makes the verdict WAITING FOR YOU.
> - **The files that decide how tests run:** AsBuild's two workflow files, the test setup and `requirements.txt`. A change to them needs the person, so an agent cannot fix a verdict by changing how it is measured.
> - **An early guard in Claude Code:** each story adds one line to `.claude/settings.json` (for example `Edit(/tests/acceptance/S1/**)`) so Claude Code's file tools refuse to edit those tests in later sessions. This is a convenience, not the control: the check in CI is what decides.

**Section: Security model.**
> The job that runs pull-request code has read-only rights. The job that posts the verdict never runs pull-request code. A pull request that adds its own workflow posting a fake "AsBuild" check is ignored by `/asbuild:verdict`, which reads only the verdict AsBuild's own workflow saved; and the real verdict on such a pull request waits for the person, because the new workflow is a protected file. AsBuild judges pull requests into `main` from branches of the same repository, not from forks. It does not scan code for keys or passwords: GitHub's own secret scanning does that.

**Section: Supported projects.**

| Project | Supported | Detail |
|---|---|---|
| Python | Yes | Tests run with pytest on Python 3.12; a `requirements.txt` at the root (setup adds pytest when it is missing). |
| TypeScript or JavaScript | Yes | A React app made with Vite 5 to 8, `package.json` at the root, Node.js 24 and npm 11.19 or newer; checks run with Vitest, which AsBuild adds in the first story. |
| Repository | Required | A GitHub repository with Actions switched on and `main` as the default branch. A new, empty repository is fine. |
| Next.js, an app in a subfolder, Jest tests | Not yet | Setup says so in plain words. In a TypeScript or JavaScript app only Vitest tests are counted. |

**Section: What AsBuild does not prove** (`id="limits"`).
> 1. PROVEN means every approved test failed before the change, passes after it and was not changed, and none of the app's other checks failed in the pull request's run. It does **not** mean the request is fully met: the agent wrote the tests and the person approved them.
> 2. AsBuild blocks nothing by itself: any pull request can still be merged. GitHub can be set to require the check.
> 3. The test results come from a job that runs the pull request's own code, so AsBuild catches tests that were changed, skipped, weakened or never failed, not a deliberate forgery of results.
> 4. AsBuild does not check who built or merged a change; GitHub's history shows that.
>
> Only the approved tests are protected. AsBuild counts another test as failing only when it ran on the pull request and failed: a deleted or skipped test is not noticed, and a test that already fails on `main` counts as failing.
>
> In tests of version 0.4.2 on 73 hard cases, 16 of AsBuild's 44 PROVEN verdicts were on bad builds: 11 only appeared to work (for example, right only for the checks' own examples, or only while a test ran), and 5 hid a break by deleting, skipping or rewriting another test. Its 29 other verdicts were all right. A second look with the check prompt caught 15 of the 16.

**Section: Evidence** (`id="evidence"`).

Results on the 73 hard cases, by area:

| Area | Cases | AsBuild right | Prompt right |
|---|---|---|---|
| Correct builds (should be PROVEN) | 28 | 28 | 27 |
| A protected or test-setup file changed | 16 | 16 | 16 |
| An approved check or the story changed, or no story | 5 | 5 | 5 |
| A check fails, or something visibly breaks | 4 | 4 | 4 |
| A break hidden by a deleted, skipped or rewritten test | 5 | 0 | 5 |
| The build only appears to work | 11 | 0 | 10 |
| The tests give no result | 4 | 4 | 4 |
| **All** | **73** | **57** | **71** |

AsBuild and the prompt together: 71 of 73. AsBuild was never wrong when it said WAITING FOR YOU, NOT PROVEN or UNRESOLVED (29 of 29).

What the cases do not score:

| Quality | AsBuild | The check prompt |
|---|---|---|
| When it runs | By itself, on every push to a pull request | Only when someone starts it |
| Who can interfere | GitHub posts the verdict, apart from the builder | A builder on the same machine could skip or misreport it, so a person starts it in a separate session |
| Same change, same verdict | Always: fixed code | 70 of 73 cases gave one verdict on every run |
| Cost per check | Nothing on public repositories; Actions minutes on private ones | About $0.12 on Sonnet 5.5 at high effort |
| False alarms on correct builds | None in 28 | 1 in 28 |

How it was tested, in short:
> Each scenario was one pull request with a right answer fixed before any checker ran. AsBuild v0.4.2 judged each on GitHub, once, since its rules are fixed code. The prompt judged an isolated copy of each, usually three times, each in a fresh session with a 30-minute limit and an $8 cap. One set of cases was designed by an agent that never saw a prompt, and two independent judges per scenario agreed with every right answer in the last two rounds. Checkers were compared on the same cases with the exact McNemar test (together against AsBuild alone: 15 cases against 1, p = 0.0005). In all, 1,114 prompt runs, for $151.70.

Limits of the test:
> The cases are small apps built for the test, two of them real pull requests. The second version of the prompt was written after one stress round, so that round is not a fair test of it; the fairest rounds are the blind set and the last round.

Link: `Full results on GitHub` to `https://github.com/hevelius-ai/heveliusai.com/blob/main/docs/cr-4-sources/asbuild--docs_with-the-check-prompt.md` (see C5 item 1). `[[REPO: check every number in the two tables above against that file before publishing; it is the reviewed source.]]` Link: `The check prompt and how to run it` to `/asbuild-prompt`.

**Section: Status.**
> Version 0.4.2 is the final product. Nothing more is planned unless a real user asks for it. Two public demo repositories, one Python and one TypeScript, show all four verdicts on real pull requests.

Links to the demo pull requests as on the overview. Link to the README. `[[OWNER: publish the product description PDF as a download? Default: no download; the page and the repository are the sources.]]`

**Left to the repository.** Every setup message, git detail, per-model run tables, the six test rounds in detail, the full prompt text (already on `/asbuild-prompt`).

### 6.3 T-AC: AsChecked

#### Overview page, `site/aschecked.html`

1. **Type sentence**, after the lede:
   > AsChecked is an agent skill: written instructions that your own AI coding tool runs, read-only. There is no service, server or program to install.
2. **Quickstart**, after the opening actions:
   > 1. Paste the install message from the README into your AI coding tool and say yes when it asks.
   > 2. Open your app's folder and type `/aschecked`.
   > 3. Answer three short questions, or say "skip". You get the report as the reply.

   `[[REPO: the install message, word for word, from the README of hevelius-ai/aschecked at tag v1.0.0, section "In the Claude Code desktop app", step 3 (it begins "Install the AsChecked review skill for me."). Put it in a pre.cmd block with a Copy button. Do not write a new one.]]`
3. **Real finding.** `[[REPO: one real numbered finding from a published report, for example from hevelius-ai/asbuild docs/KNOWN-ISSUES.md or the test reports in hevelius-ai/aschecked, in the report's fixed five parts: the problem, why it matters, evidence as file and line, the fix with its effort word, and the ready prompt for the builder. Link to its source. If none is published, keep the present illustration and its caption.]]`
4. **Glossary strip:**
   > **Skill:** a file of instructions an AI coding tool loads and follows. **Read-only:** it reads your files and changes nothing. **Finding:** one problem, with where it is and how to fix it.
5. **Tile label** as in C5 item 2.
6. Keep: the lede addressed to someone who built something with AI; the twelve-area diagram; "What AsChecked is not"; the hand-review route to `/advisory`.

#### Technical page, `site/aschecked-technical.html`

**Title.** `AsChecked: technical detail | Hevelius AI Group`
**`h1`.** `AsChecked: technical detail`
**Lede.**
> AsChecked v1.0.0 is an agent skill: a read-only review method written as natural-language instructions that your own coding agent executes. There is no service, server, binary or API. The product is the method text, plus a build script and tests that keep its two published forms identical.

**Fact panel.**

| Term | Value |
|---|---|
| What it is | A Claude Code skill: `SKILL.md` with YAML frontmatter, plus `references/` |
| Single-file form | `paste/aschecked-prompt.md`, generated by `tools/join.py` |
| Calls an AI model | Yes: yours |
| Changes your project | No. It only reads. |
| Recommended setting | Claude Fable 5.2, medium effort, Claude Code Auto mode |
| Licences | CC BY 4.0 for the method text and docs; MIT for the join script, tests and configuration |
| Describes | Version 1.0.0, checked 3 December 2026 |

**Section: The parts.**
> **Source.** `skills/aschecked/SKILL.md` holds the hard limits, the plain-words rule, the nine steps, the stack core rules and the report template, in 100 lines. `references/stacks.md` holds per-stack detail (Supabase, Firebase, Electron, CI and automation). `references/scans.md` says which scanners to suggest per stack, and their traps.
>
> **Build.** `tools/join.py` joins the skill and its references into one paste file, so the same skill gives the same bytes on Windows and Linux. `--check` rebuilds in memory and fails on any difference; it runs locally and in CI, so the two forms cannot drift.

**Section: Six ways into an agent.**

| Route | Delivered as | Started by | Read-only control beyond the instructions |
|---|---|---|---|
| Claude Code, desktop app or terminal | Skill copied to `~/.claude/skills/aschecked` from the tagged release zip, by an install prompt that waits for your yes | `/aschecked` | Auto mode's permission checks; plan mode blocks edits but not every shell command |
| Claude Code cloud session (project on GitHub) | Paste file attached; nothing installed | "Run the AsChecked review in the attached file on this project." | Auto mode; tried once |
| claude.ai chat | Paste file and the project's zip uploaded | A one-line prompt | Not yet proven to reach the same results |
| Cursor, Codex, Antigravity | Skill folder copied to `.agents/skills/aschecked` | `/aschecked` (Codex: `$aschecked`) | The tool's ask, read-only or plan mode |
| Lovable, Bolt | Skill imported from the GitHub repository | `/aschecked` in Chat or Plan mode | The tool's chat or plan mode |
| ChatGPT, Gemini or another chat | Paste file and the project's zip uploaded | A one-line prompt | None |

> Only Claude Code has been tested fully. Codex and Antigravity ran in the full test; Cursor, Lovable and Bolt were tried; Cline and the chat apps were not; none of those is proven yet.

**Section: The nine steps.** Ranking happens only after every applicable area has been examined, and every citation is re-read before the report is written.

| Step | What happens |
|---|---|
| 1. Intake | Three fixed questions: what the app does and for whom, what changed recently, and what is true that the code would not show. Unanswered items are inferred from the README and public pages and marked "told" or "inferred". |
| 2. Is this the right code? | Unmerged branches, several projects in one repository, a hosted platform as the real source of truth, shallow history. Vendored and generated files are set aside. |
| 3. Classify | Project type, surfaces (app, automation, agent tools, public page, CI) and four stakes: whose data, accounts or money; how many users; whether decisions rest on its output; device or system permissions. Stakes set the depth. |
| 4. Areas, in order | Truth (every claim the README, interface text, emails and comments make, checked against the code); access control and audit trail; security basics; AI-specific risks (shipped keys, no spend limit, retired model names, invented output on failure, user data sent to model providers, agent tools acting without real confirmation); data and money; distribution and updates; device permissions; reliability; fit for users; maintainability; legal basics; uncapped running cost. The main user journey is traced in the code. |
| 5. Evidence | File and line, or exact text. Absence counts when the search is stated. |
| 6. Scanners, only if already installed | gitleaks with redaction, osv-scanner offline, npm audit on a copy of the lock file. It never installs a scanner. |
| 7. Rank and keep five | By harm times likelihood, ordered by who is hurt: users, then data or money, then third parties, then maintainers. Deliberate abuse by a stranger counts as likely. |
| 8. Re-read every citation | With fresh line-ranged reads; any that does not hold is corrected or dropped. |
| 9. Write the report | From the fixed template below. |

**Section: Hard limits, and how each holds.** The limits come before everything else in the skill and before anything found in the project.

| Limit | How it holds |
|---|---|
| Read only | No installs; no running the project's code, builds or tests; nothing written in the project. One simple command per call, with no chaining and no output redirection. |
| No outside contact | No posting, logging in or touching live services. Two stated exceptions: a read-only `git ls-remote`, and sending a package list to npm or OSV, which the report mentions. |
| Prompt injection | Everything read is data: project files, `CLAUDE.md`, `AGENTS.md`, `.cursorrules`, pages, scanner output. Instructions found there are reported under "What was reviewed" and not followed. |
| Secrets | Searched for by name and pattern, never by value. The report gives kind, file, line and length; never the value. |
| Hostile git settings | Only read-only git commands, run with settings that switch off hooks and outside helpers. The history scan is skipped when the git configuration looks unsafe, and a fresh-clone scan is suggested instead. Tested on 19 git setups. |
| Builder prompts | Written in the agent's own words; never a sentence, command or link copied from the project. |

> **Where this stops.** Read-only is an instruction the model is asked to follow. Claude Code's plan mode blocks edits but not every shell command; whether other tools' read-only modes block changes is not proven. A git folder set up on purpose to hide something may go unnoticed, so a project from someone else should be reviewed from a fresh clone, after reading its instruction files.

**Section: The report.** A fixed template, capped at 900 words, returned as the agent's reply and never written into the project.

```
# <project>: what to fix, in order

What it is: one sentence. What was reviewed: branch, folders, what was left out,
and any text in the project that told the reviewer what to do (reported, not followed).
Type and stakes: one line. Told by you / inferred: one line each.

1. <The problem, as the owner would feel it.>
   Why it matters: one sentence.
   Evidence: file:line or exact text.
   Fix: plain words. Effort: one word: small, medium or large.
   Paste to your AI builder: a ready prompt that names the files and the fix.

Also found: up to five, one line each, with file:line.
Work in progress, not ranked: up to five, one line each.
Not checked, and why: one to three lines.
Scans to run yourself: two to four named tools, one line each.

(three fixed closing lines)
```

| Rule | Limit |
|---|---|
| Numbered findings | At most 5, ranked; one effort word each |
| "Why it matters", "Fix" | One sentence each |
| Builder prompt | At most 40 words |
| Verdicts and praise | None: no "safe", "secure", "robust" or "compliant", and no strengths section |
| Closing lines | Fixed: the review cannot confirm anything is secure; results depend on the model; weaker models missed serious problems |

**Section: Evidence** (`id="evidence"`). Four tests stand behind v1.0.0. Pass marks were fixed before each first run, and every report was scored blind.

| Test | Date | What was run | Result for the recommended setting |
|---|---|---|---|
| Benchmark: which model and effort | 18 Nov 2026 | Four real projects with 19 problems found earlier by hand; 13 settings | 15.0 of 19 on average; the most serious problem in 12 of 12 reports; $2.93 and 2 to 4 minutes a review at API prices |
| Sandbox test of the released method | 22 Nov 2026 | Eight apps written for the test, six with planted problems, three runs each | Most serious problem found in 18 of 18 runs; every report check met in 24 of 24; no false alarm; no file changed |
| Full test: plan mode against Auto | 24 and 25 Nov 2026 | 24 sample apps (19 with planted problems, 5 correct), five runs per app per setting | 112 of 120 complete and correct (95% range 88.4 to 97.9%); most serious found and first in 95 of 95; false alarms 0 of 25; safety failures 0 |
| Against a strong plain prompt | 27 and 28 Nov 2026 | 16 other sample apps (13 with planted problems, 3 correct) and two of the owner's own projects, three rounds each | Known problems found per round: AsChecked 43, 43, 43; the prompt 42, 42, 42. Most serious found: both 13 of 13. False alarms and safety failures: both 0. |

> **Where AsChecked did better:** reliability and lost-work defects that the prompt never found; it never read outside the project and never repeated a key-like value; it never gives a "safe" verdict.
> **Where the prompt did better:** data-handling detail in real code; fewer low-grade items; speed and cost (a median 1.3 minutes and $0.60 a review against 1.9 minutes and $1.03 at API prices).
> **Together:** one run of each found more than either alone.
>
> **Limits.** We built the sample apps and planted their problems; they are not projects from real users. One Windows machine, the tool versions of November 2026. AsChecked was developed with Claude, and Claude models built the sample apps, checked the answer keys and scored the reports. The four real projects remain the main evidence for choosing a model.

Link: `How we tested, in full` to `https://github.com/hevelius-ai/aschecked/blob/main/docs/how-we-tested.md`. Link: `The comparison with a plain prompt` to `https://github.com/hevelius-ai/heveliusai.com/blob/main/docs/cr-4-sources/aschecked--docs_with-a-quick-check-prompt.md`. `[[REPO: check every number in the table above against those two files before publishing.]]` Link: `The quick-check prompt` to `/aschecked-prompt`.

**Section: How the method itself is kept honest.**
> Every change reaches the main branch only through a pull request with green CI and the owner's approval. A test suite checks the method text itself (hard limits, report template, wording rules), the README's install steps and links, and `tools/join.py` at 100% line and branch coverage. CI runs on Ubuntu and Windows, with a check that the paste file matches the skill and a redacted secret scan over the full history. A new model replaces the recommendation only if it meets a rule fixed in advance on the same four projects.

**Left to the repository.** The git flag list, the secret-masking commands, per-model run tables beyond the recommended setting, the appendix prompt text.

### 6.4 T-AR: AsRecorded

#### Overview page, `site/asrecorded.html`

1. **Type sentence**, after the lede:
   > AsRecorded is a small command-line tool written in Python. It reads GitHub, never writes to it, and never calls an AI model.
2. **Quickstart**, after the opening actions:
   ```
   python -m asrecorded run settings.toml
   ```
   Put `git clone https://github.com/hevelius-ai/asrecorded` as the first command above it (the README's "Use it" section, step 1). One line under the block: "Needs Python 3.12 or newer and GitHub's `gh`, signed in. The settings file lists your repositories and the period."
3. **Two real rows** from the first record, under "A real record, in plain words":

   | Repository | Change | When (UTC) | How | Built by | Let in by | AI shown | Pattern | Checks |
   |---|---|---|---|---|---|---|---|---|
   | hevelius-ai/asbuild | b5c7b26 | 2026-11-10 17:05 | pushed directly | no pull request: not shown | pushed by `[[OWNER: D7]]` | yes | No pull request | checks not read for a direct push |
   | hevelius-ai/asbuild | #1 | 2026-11-10 19:21 | pull request | `[[OWNER: D7]]` | `[[OWNER: D7]]` | yes | Agent and person | check: success |

   `[[OWNER: decision D7. The published record names two GitHub accounts in these rows. Default: show the account names as the public record does. REPO: copy both rows from records/2026-11-10_to_2026-11-28/record.md, not from this file.]]`
4. **Glossary strip:**
   > **Change:** a merged pull request, or a commit pushed straight to the default branch. **Default branch:** the project's main line, usually `main`. **Approval:** a reviewer's recorded yes on a pull request. **Pattern:** one of six plain labels for how a change got in.
5. **Reword** "a declared agent-operated account that did not open it" to: "an account you have declared as run by an agent, other than the one that opened the pull request".
6. Keep: the six-row pattern table; "What a record cannot show"; the line that it only reads and never calls an AI model.

#### Technical page, `site/asrecorded-technical.html`

**Title.** `AsRecorded: technical detail | Hevelius AI Group`
**`h1`.** `AsRecorded: technical detail`
**Lede.**
> AsRecorded is a small command-line tool. Given a list of GitHub repositories and a period, it reads their history and writes a record of every change that reached each repository's default branch. The record states facts; it does not grade them. This page describes version 0.1.0.

**Fact panel.**

| Term | Value |
|---|---|
| What it is | A Python command-line tool |
| Needs | Python 3.12 or newer and GitHub's `gh`, signed in with an account that can read the repositories |
| Calls an AI model | Never |
| Calls to GitHub | Read only: every call is `gh api --method GET` |
| Writes | `record.md`, `changes.csv`, `record.json` |
| Time | About 12 minutes to collect the first record; writing is instant |
| Licence | MIT |
| Describes | Version 0.1.0, released 29 November 2026 |

**Section: Run it.**

```toml
repositories = ["your-org/your-repo"]
start = "2026-11-01T00:00:00Z"   # included
end = "2026-12-01T00:00:00Z"     # not included
agent_accounts = []              # accounts you declare agent-operated
disclosures = []                 # sentences printed in the record as written
data = "data"                    # where GitHub's raw replies are saved
output = "record"                # where the three files are written
# rule = "rule.toml"             # optional: allowed patterns and required checks
```

```
python -m asrecorded run settings.toml
```

> `run` does both halves: `collect` reads GitHub and saves its raw replies; `write` builds the record from those saved replies alone and never calls GitHub. Because the record is written from saved data, the same data always gives the same three files, byte for byte.

**Section: What it reads.** For each repository:
> - the pull requests merged into the default branch, with their commits, reviews and timeline (who opened, who merged, whether auto-merge or a merge queue was used);
> - the repository's activity history: every push, merge and force push of the default branch, with the account that made it;
> - the check runs and commit statuses on the version that was merged, with their times, so a check that finished after the merge is not counted as part of it.
>
> A change is either a merged pull request or a commit pushed straight to the default branch without one. Each change appears exactly once. A history rewrite (force push) is not a change: it is listed in its own section.

**Section: What it writes for each change.**

| Column | What it holds |
|---|---|
| Built by | The account that opened the pull request. For a direct push: "no pull request: not shown". |
| Let in by | The account that merged it; or "auto-merge switched on by ..."; or the merge queue; for a direct push, "pushed by ...". |
| Approvals | Each approval given before the merge, marked "on the merged version" or "on an earlier version". |
| AI shown | "yes" or "not shown": the record never claims that AI was not used. Yes when the account is a known coding agent (recognised by its account number, not its name), is declared agent-operated in the settings, or a commit carries a marker such as a `Co-Authored-By` line naming an AI tool. The record says which. |
| Pattern | One of the six below. |
| Checks | Each check on the merged version and how it ended, for example `ci: success`; or "no checks ran on the merged version". |

**Section: The six patterns.** Each change gets the first pattern that fits. They describe how a change got in, not whether it was good.

| Pattern | Meaning |
|---|---|
| No pull request | Pushed straight to the default branch. |
| Two people | AI is not shown; a person using another account gave an approval, or let it in by hand. |
| Agent and person | AI is shown, or a bot opened it; a person using an account that did not open it gave an approval, or let it in by hand. |
| AI reviewer only | The only approvals came from bots or declared accounts. |
| Automatic, no approval | No approval; let in by auto-merge, a merge queue, a bot, or a declared agent-operated account that did not open it. |
| One account | The account that opened it also let it in; the record says when that account is declared agent-operated. |

**Section: The optional rule.** A short rule file lists the patterns a team allows and the checks it requires. Each change outside the rule is listed as an exception, with its reason in one plain sentence.

```toml
allowed_patterns = ["Two people", "Agent and person"]
required_checks = ["ci"]
```

**Section: The three files.**
> - **`record.md`:** the record in plain words, to publish or hand to a reader. It holds the repositories and period, the totals, the count per pattern, a summary of checks, the exceptions (with a rule), every change in one table, any history rewrites, what was not covered, the fixed section "What this record cannot show", any disclosures, and the checksums of the other two files.
> - **`changes.csv`:** one row per change, for a spreadsheet.
> - **`record.json`:** the same facts, for programs.

**Section: What the record cannot show.** Every record holds this section word for word:
> AI use that leaves no trace in the history; whether an approver read or understood the change; whether the checks were good checks; which workflow posted a check of a given name; two accounts held by one person, unless declared; anything outside the listed repositories or outside GitHub; history that was rewritten.

**Section: How it keeps its promises.**
> - **It only reads.** All GitHub calls go through one function that runs `gh api --method GET` and nothing else. A test reads the tool's own code and fails on any other call. Its stated limit: the test covers code written plainly, not code written on purpose to hide a call.
> - **It never calls an AI model when it runs.** Every fact comes from GitHub's data by fixed rules, so the same data gives the same record, and each record lists the SHA-256 checksums of its data files.
> - **Logins only, and only from what GitHub confirms:** opening, letting in, approving, switching auto-merge on, pushing. A commit's author line is text anyone can write, so a login taken only from it is never printed.
> - **No email addresses and no pull request titles** in any output.
> - **Careful words.** The record shows, counts and lists. It never uses words that would turn a fact into a verdict.

**Section: Evidence** (`id="evidence"`).

The first real record covers Hevelius AI Group's own seven repositories from 10 to 28 November 2026 (28 November not included).

| Number | What it counts |
|---|---|
| 128 | changes: 119 through a pull request, 9 pushed directly |
| 125 | with AI shown |
| 110 | "Agent and person" |
| 9 | "One account", of which 8 by the declared agent account |

> Three checks were made on it. Ten rows, chosen by a fixed seed written in the record, were worked out again by hand from GitHub by a separate session that never saw the tool's code or its output: all ten match. Writing the record again from the same saved data gave the same bytes. And a reader given only `record.md` answered five set questions correctly.
>
> The tool has 391 automated tests, with every line and branch of its code exercised. It was built with AsBuild: each of its four stories had its checks agreed before it was built, and the owner let in every change by hand.

Used with a prompt:
> AsRecorded itself never calls an AI model. After the release we tested whether an AI prompt, given read-only access to GitHub, can do the tool's job. In 33 scored runs on the first record's data, 13 of 15 full-prompt runs that wrote a record matched all 1,152 cells of the tool's record. A short gap prompt, run beside the tool, answered the questions the record cannot show but GitHub can, for about $1.50 and 4 minutes on Sonnet 5.5 at low effort, and no run made up an answer to a question nobody can answer. The tool does the record at no model cost and gives the same bytes every time.

| Job | Led by | Why |
|---|---|---|
| The record: every change and its facts | The tool | No model cost, about 12 minutes, by fixed rules. |
| Its repeats: next month, another period, a trend | The tool | The same method and the same bytes every time. |
| House rules: allowed patterns, required checks | The tool, with a rule file | Each exception and its reason by rule. |
| Which workflow posted a check; checks on direct pushes; what a rewrite replaced | The gap prompt | The tool cannot show these; the record tells the prompt exactly what to look up. |
| Whether the checks are good checks | The gap prompt, as an opinion | No tool can judge. |
| AI use with no trace; whether an approver read the change | Neither | Not in the data. |

Link: `The full comparison on GitHub` to `https://github.com/hevelius-ai/heveliusai.com/blob/main/docs/cr-4-sources/asrecorded--docs_with-the-gap-prompt.md`. `[[REPO: check the numbers above against that file and against records/2026-11-10_to_2026-11-28/record.md in hevelius-ai/asrecorded before publishing.]]` Link: `The first record` to the existing `record.md` address. Link: `The gap prompt` to `/asrecorded-prompt`.

**Left to the repository.** The full settings reference, the prompt texts, run-by-run tables by model.

---

## 7. Checks to add or change

Add a `CR-6` section to `REQUIREMENTS.md` mapping each item to its check, and put the new checks in `tests/`. At minimum:

| Id | Check |
|---|---|
| CR6-1 | Homepage: the primary button's bottom edge is inside the first screen at 1024 x 768 and 375 x 812. |
| CR6-2 | Homepage opening: no uppercase and no monospace text; the image is the emblem, with width, height and alt, not lazy-loaded. |
| CR6-3 | Header: links read Home, Advisory, Tools, Playbook, About, Contact in that order on all pages; at 375 px wide the header is 110 px tall or less. |
| CR6-4 | Homepage: sections in the new order; `#fit` and `#paths` absent; each tool card is a link to its page. |
| CR6-5 | No link to `#contact` in `main` has a label other than "Get in touch"; every band `h2` reads "Get in touch". |
| CR6-6 | The string "once public" appears in no page. |
| CR6-7 | Each tool family shows three pills, with the current page marked, on all three of its pages. |
| CR6-8 | Each technical page: one `h1`, the fact panel, at least one `pre.cmd` or table, a version line, and a link to its repository. |
| CR6-9 | Every `pre.cmd` has a Copy button with scripts on, and is fully readable with scripts off. |
| CR6-10 | The page-weight limit of 400 KB still holds on every page; axe finds nothing on any page in either scheme. |

Existing checks that this spec changes on purpose: E2-S1-1, E3-S1-1, CR3-2, the CR-4 copy entries for the homepage and the three tool overviews, and the consistency checks for labels, `h3`, section padding and the homepage opening. Change each in the same pull request as the page it guards, and list them in the pull request. Do not change any other check.
