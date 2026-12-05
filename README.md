# heveliusai.com

Live at https://heveliusai.com. The build that is live shows in each page's stylesheet address: `styles.css?v=` and
the first eight characters of the commit on `main`.

The public website of Hevelius AI Group LLC: fourteen static pages, plain HTML and CSS, no framework,
and no build step a visitor depends on. The requirements are locked in the Notion page
"Hevelius website: proposal and requirements"; [`REQUIREMENTS.md`](REQUIREMENTS.md) maps each story to its check.

## What is where

| Path | What it is |
| --- | --- |
| `site/` | Everything that is published, and nothing else. |
| `site/index.html` | The main page and all its text. |
| `site/tools.html`, `site/asbuild.html`, `site/aschecked.html`, `site/asrecorded.html`, `site/playbook.html`, `site/advisory.html`, `site/about.html` | The pages served as `/tools` (how the three tools fit), `/asbuild`, `/aschecked`, `/asrecorded`, `/playbook`, `/advisory` and `/about`. The header and footer are the same on every page (a check holds them equal). |
| `site/asbuild-prompt.html`, `site/aschecked-prompt.html`, `site/asrecorded-prompt.html` | Each tool's tested prompt, shown byte for byte as in `docs/cr-4-sources/`, with how to run it. |
| `site/asbuild-technical.html` | `/asbuild-technical`: how AsBuild is built, its verdict rules, what it protects, its security model and the full test results, for version 0.4.2 (CR-6). |
| `site/aschecked-technical.html` | `/aschecked-technical`: AsChecked's parts, the six ways into an agent, the nine steps, the hard limits, the report and the four tests, for version 1.0.0 (CR-6). |
| `site/asrecorded-technical.html` | `/asrecorded-technical`: how to run AsRecorded, what it reads and writes, the six patterns, its promises and the evidence, for version 0.1.0 (CR-6). |
| `site/404.html` | The page GitHub Pages shows for an address that does not exist (status 404). It is served at any address, so it names its files from the site root (`/styles.css`); it is left out of the sitemap and search. |
| `site/styles.css` | Colors, type and layout. Colors are tokens at the top; dark follows the system. |
| `site/site.js` | The copy-address, copy-prompt and copy-command buttons, closing the header's Tools menu on Escape or an outside click, and the keyboard stops of the scrolling boxes. Every page works fully without it. |
| `site/fonts/` | Montserrat, IBM Plex Sans and IBM Plex Mono (Latin, WOFF2), with their open-font licences. |
| `site/img/` | The emblem (the owner's detailed logo, cropped on a navy plate), the simplified mark on its navy plate (`mark-plate.svg`; no page has used it since CR-6 S2, when the emblem became the main page's opening again), icons, the founder's photo (`founder-640x800.jpg`, and `founder-240x300.jpg` for the homepage's founder card, made from it by `npm run images`) and one share image per page. |
| `site/robots.txt`, `site/sitemap.xml`, `site/<key>.txt` | Crawl files and the IndexNow key (CR-1, section 14 of the Notion page). Update `lastmod` in the sitemap when a page's text changes. |
| `tests/` | Automated checks, run on every pull request. `tests/cr4-copy.json` is made from `docs/cr-4-copy/` by `npm run copy`; a check holds the two equal. |
| `tools/` | Local server, font copy, image generation, the copy data for the checks, and `make-playbook-skills.mjs`, which writes `/playbook`'s section "How they work together" (the three skills in full) from `docs/cr-5-sources/`. Not published. |

## Changing the text

Open the page's file in `site/` on GitHub, click the pencil, edit the words between the tags, and choose
"Create a new branch and start a pull request". The checks run on the pull request; merge it when they are green.

One exception: `/playbook`'s section "How they work together", with the three skills in full, is written by a program.
Change its words in `docs/cr-5-sources/` (a skill's `.md` file, or `pdf-overview.json` for the overview text), then run
`node tools/make-playbook-skills.mjs`; a check fails if the page and those files differ.

## Running the checks locally

Needs Node 22.

```sh
npm ci
npx playwright install chromium
npm run check    # HTML validation and every Playwright check
npm run serve    # preview at http://localhost:4173/
```

`npm run fonts` re-copies the fonts from the npm packages; `npm run images` re-renders the icons and the share images.

## Before going live

1. Move the code to the Hevelius repository with GitHub's "Transfer ownership", make it public,
   and set Settings → Pages → Source to "GitHub Actions". The `deploy` job in `.github/workflows/site.yml`
   then publishes `site/` on every merge to `main`.
2. Set the custom domain `heveliusai.com` in Settings → Pages and tick "Enforce HTTPS".
3. At Porkbun, list the Google Workspace mail records (MX, SPF, DKIM, DMARC) first, then point the apex
   (A records 185.199.108.153, 185.199.109.153, 185.199.110.153, 185.199.111.153) and `www` (CNAME to the
   Pages host) to GitHub Pages. Leave the mail records untouched and check them afterwards.
4. Confirm the live emblem arrives compressed (`content-encoding: gzip` on `/img/emblem.svg`), run a
   link-preview check on the address, and send a test email to contact@heveliusai.com.
5. Owner's manual pass: one real iPhone and one real Android phone, portrait and landscape, light and dark;
   keyboard only on desktop; 200% zoom; a screen reader over the headings, the pictures and the verdicts table.

## Publishing a change

A merge to `main` publishes, so a change is built on its own branch and merged by the owner once every check is green
and every sentence is true on the day. The steps after a merge are in [`docs/publish-checklist.md`](docs/publish-checklist.md);
each change's build plan is in `docs/`.
