# Site Roadmap

Enhancement plan for isaacbroyles.com. Each task is scoped to one PR and one working session; tasks marked **Split** list sub-tasks to do separately. This folder is excluded from the Jekyll build (`exclude:` in `_config.yml`).

## Current state

The build is in good shape: Jekyll 4.4.1 with Dart Sass (`@use` modules), Actions-based deploys, CI with html-proofer and markdownlint, grouped Dependabot, and social links in one data file. Most remaining work is front end and content.

Findings:

- **Dead theme code.** `sidebar-icon-links.html` renders GitHub and Download links from `site.github.repo` and `site.version`, neither of which is set (`jekyll-github-metadata` isn't installed). `sidebar-nav-links.html` checks `sidebar_home_link` and `sidebar_blog_link`, also unset.
- **Missing category pages.** `video-games` and `gamedev` are used by posts but have no page in `category/`, so they show as plain text and never appear in the sidebar.
- **Tags lead nowhere.** `post-tags.html` renders plain text; the tags layout was removed.
- **Related Posts is misleading.** Without `lsi`, `site.related_posts` just returns the most recent posts.
- **Dated head markup.** `maximum-scale=1` blocks pinch-zoom (WCAG 1.4.4); `X-UA-Compatible` is obsolete; the RSS `<link>` ignores `baseurl`; Google Fonts uses the old `css?family=` API without `display=swap` or preconnect; only `favicon.ico` exists (no SVG icon, apple-touch-icon, manifest, or `theme-color`).
- **No dark mode.** Colors are Sass compile-time variables, so they can't switch at runtime.
- **Accessibility gaps.** Links only underline on hover, muted text (`#767676` on white) barely passes contrast, and there's no skip link or visible `:focus-visible` style.
- **Inconsistent link targets.** CLAUDE.md says external links open in a new tab, but only about 6 links do (hand-written `{:target="_blank"}`).
- **Content hygiene.** The Unity post's filename date (2020-07-04) doesn't match its front-matter `date` (2021-07-31); `2018-07-29-cool-stuff-this.week.md` has a stray dot; `about.md` is from 2018; the 404 page has no links back; most posts lack `description` and `image`, so social previews fall back to `Profile.jpg` with a `summary` card.
- **Images.** JPGs are 330–400 KB each, with no `loading="lazy"`, width/height, or WebP/AVIF.
- **Social links.** 11 icons, including two Instagram accounts and Facebook; the Twitter icon and label are dated; no Mastodon or Bluesky.

## Phase 1: Quick wins

- [x] **T1.1 Fix the `<head>`** (`_includes/head.html`, `font-includes.html`, `favicons.html`)
  - Remove `X-UA-Compatible` and `maximum-scale=1`; use `<meta charset="utf-8">`.
  - Add `{{ site.baseurl }}` to the RSS link, or drop it since `{% feed_meta %}` from jekyll-feed already emits it.
  - Switch to the Fonts v2 URL with `&display=swap` and add `preconnect` to `fonts.gstatic.com`.
  - Add `<meta name="theme-color">`.
  - Done when: build passes and Lighthouse has no "viewport blocks zoom" warning.
- [x] **T1.2 Remove dead theme code**
  - Delete the GitHub, Download, and version blocks in `sidebar-icon-links.html` and `sidebar.html`.
  - Delete the `sidebar_home_link`/`sidebar_blog_link` branches, or set them on purpose.
  - Remove unused SVGs (e.g. `download.svg`).
- [x] **T1.3 Add missing category pages**
  - Add `category/video-games.md` and `category/gamedev.md`.
  - Optional: a build-time check (`_plugins` hook or CI script) that warns when a category has no page.
- [x] **T1.4 Clean up content** (after T3.1)
  - Rename the `cool-stuff-this.week` file. The slug comes from the filename, so the URL changes; add `redirect_from` or a `permalink` to keep the old URL.
  - Reconcile the Unity post's dates: keep the original date, treat 2021 as `last_modified_at`.
  - Update `about.md`.
- [x] **T1.5 Make the 404 page useful**
  - Links to home, recent posts, and the archive (T2.4); use `layout: page`. The archive link is deferred until T2.4 lands.
- [x] **T1.6 Add `.editorconfig`**
  - Two-space indentation, LF line endings, final newline.

## Phase 2: Information architecture and blog features

- [x] **T2.1 Real "Related Posts"**
  - In `related_posts.html`, score posts by shared tags and categories in Liquid, falling back to recent posts. (Alternative: hide the section when nothing shares a tag.)
- [x] **T2.2 Tag pages with `jekyll-archives`** (**Split**)
  - [x] (a) Add the plugin and config for tags only, with an archive layout.
  - [x] (b) Migrate categories to it and delete `category/*.md`, keeping the sidebar wiring in `category-links.html` working off `site.categories` with a curated list in `_config.yml` or `_data`.
  - [x] (c) Link tags in `post-tags.html`.
- [x] **T2.3 Reading time and better post meta**
  - "N min read" in `post-meta.html` via `number_of_words | divided_by: 200`.
  - Show "Updated DATE" when `last_modified_at` differs from `date`, in a `<time datetime>` element.
- [x] **T2.4 Archive page** (`/archive/`)
  - All posts grouped by year, `sidebar_link: true`. Also link it from the 404 page (deferred from T1.5).
- [x] **T2.5 Heading anchors**
  - Linkable h2/h3 with a hover `#`, using kramdown `auto_ids` plus a small include or `_plugins` hook. No JavaScript.
- [x] **T2.6 Optional table of contents**
  - kramdown `{:toc}` behind front matter `toc: true`; useful for the Model Mapper and Unity posts.
- [x] **T2.7 Post series navigation**
  - Front matter `series: <name>` plus an include listing the other parts with prev/next links (SFF PC Build, GatsbyJS).
- [x] **T2.8 Previous/next post links** at the bottom of `post.html` (`page.previous` / `page.next`).

## Phase 3: Plugins

| Plugin | Why | Priority |
| --- | --- | --- |
| `jekyll-archives` | Tag and category pages (T2.2) | High |
| `jekyll-redirect-from` | Keep old URLs on renames and permalink changes (T1.4) | High |
| `jekyll-last-modified-at` | `last_modified_at` from git history; needs `fetch-depth: 0` in `actions/checkout` | Medium |
| `jekyll-include-cache` | Caches heavy includes like `post-meta`'s O(n²) lookup; skip unless builds get slow | Low |
| `jekyll-paginate-v2` | Only if you want paginated tag/category pages | Low |
| `jekyll_picture_tag` | Responsive images; heavy (libvips on CI), see T5.2 for a lighter route | Optional |

For each plugin: add it to the Gemfile `:jekyll_plugins` group and `_config.yml` `plugins:`, run `bundle lock --add-platform` if needed, and update CLAUDE.md.

- [x] **T3.1 Add `jekyll-redirect-from`** (prerequisite for T1.4).
- [x] **T3.2 Add `jekyll-last-modified-at`** and set `fetch-depth: 0` in both workflows; remove hand-written `last_modified_at` values or keep them as overrides.

## Phase 4: Look and feel

Goals: dark mode, better reading typography, accessible links, and a stronger homepage identity, done incrementally without replacing Hydeout.

- [x] **T4.1 Colors as CSS custom properties** (no visual change)
  - Keep Sass variables for breakpoints and spacing; emit `:root { --body-bg; --body-color; --heading-color; --link-color; --border-color; --muted; --code-bg; ... }` and use them in `_base`, `_type`, `_layout`, `_posts`, `_code`, `_pagination`, `_message`.
  - Done when: screenshots before and after are identical.
- [x] **T4.2 Dark mode**
  - `@media (prefers-color-scheme: dark)` redefining the properties, plus `color-scheme: light dark`.
  - Dark Rouge theme for `_syntax.scss` under the media query (e.g. from `rougify style github.dark`).
  - Optional T4.2b: manual toggle via `data-theme` on `<html>` and a small inline script with `localStorage`.
- [x] **T4.3 Reading typography**
  - `max-width: 70ch` content measure, body `line-height: 1.65`, fluid type scale with `clamp()`, slightly tighter heading letter-spacing.
  - Consider a self-hosted variable WOFF2 reading face (Source Serif 4, Literata, or Inter) in `assets/fonts/`; self-host Abril Fatface too and drop Google Fonts.
- [x] **T4.4 Accessibility**
  - Underline body links (`text-underline-offset: .2em`), add a `:focus-visible` outline.
  - Skip link in `default.html` ("Skip to content" to `#main`).
  - Raise `$gray-4` contrast to at least 4.6:1.
  - `aria-label` on sidebar `<nav>` landmarks; `prefers-reduced-motion` for button transitions.
  - Done when: Lighthouse Accessibility is 100 and axe reports no violations on home, post, and 404.
- [x] **T4.5 Homepage hero**
  - Short intro, avatar (`isaac_broyles_portrait_bw.jpg`, shown as a 200px circle; use it instead of `isaac_broyles_bw.png`), and calls to action (Blog, Art) above the post list.
- [x] **T4.6 Post cards on the index**
  - Title, date, reading time, tags, excerpt, optional `page.image` thumbnail; whole card clickable.
- [x] **T4.7 Sidebar refresh**
  - Trim social icons to the 5–6 you use; move the rest to About or `/links`.
  - Update or drop Twitter; add Mastodon/Bluesky if used (`rel="me"` already supported).
  - Group nav as Home / Blog (archive) / Art / About.
- [x] **T4.8 Code blocks**
  - Copy button (small vanilla JS in `custom-foot.html`), language label from `language-*`, `overflow-x: auto`, larger code font on mobile.
- [x] **T4.9 Print stylesheet**
  - `@media print` hiding the sidebar and printing link URLs.

## Phase 5: Performance and media

- [x] **T5.1 Image hygiene**
  - Recompress the IMG_*.jpg files to around 1600px wide at roughly 150 KB; add WebP/AVIF; add `loading="lazy" decoding="async"` and width/height.
- [ ] **T5.2 Lightweight responsive images** (**Split**)
  - [x] (a) `_includes/figure.html` taking `src`, `alt`, `caption`, `width`, outputting `<figure><picture>` with WebP and JPG sources.
  - [ ] (b) `npm run images` script using `sharp` to generate variants into `assets/images/...`. Covered by T9.3's `scripts/photos/process.mjs`; point this script at it rather than writing a second one.
  - [x] (c) Migrate the two posts that use images. (Only the SFF PC Build part 2 post has inline images; the others use front-matter `image` only.)
- [x] **T5.3 Compressed CSS** via `sass: style: compressed` in `_config.yml`.
- [x] **T5.4 Lighthouse CI** (**Split**; do after T4.4, and ideally T5.1)
  - Why it fits: the site is static, so `_site` can be audited with no server of our own (`staticDistDir`). Three runs on three URLs take about 1–2 minutes, and it runs as its own parallel job in `ci.yml`, so it doesn't lengthen the Jekyll build or the deploy workflow. Scores map to numeric assertions, so pass/fail is well defined.
  - Scope: PR checks only. Don't gate `pages.yml` deploys on it, because a flaky perf score shouldn't block publishing.
  - [x] (a) Config and local run
    - `npm i -D @lhci/cli` (pin the version) and add `"lhci": "lhci autorun"` to `package.json` scripts.
    - Add `lighthouserc.json`: `collect.staticDistDir: "./_site"`, `numberOfRuns: 3` (the median is used), and `url` for `/index.html`, one post (pick a text-heavy one), and `/about/index.html`. Skip `404.html`: its HTTP 404 status trips `is-crawlable` and `http-status-code`.
    - Use mobile emulation (the Lighthouse default); it is the stricter profile.
    - Run `JEKYLL_ENV=production bundle exec jekyll build && npm run lhci` locally and record baseline scores in this file.
    - Done when: the command runs locally and prints per-URL scores.
    - Implemented as `lhci collect` plus `scripts/lhci-scores.mjs` (median per URL), not `lhci autorun`, which applies default assertions before (b) defines them. Part (b) adds `lhci assert`.
    - Baseline (2026-12-12, mobile, median of 3, `/about.html` instead of `/about/index.html` and `/2018/07/15/model-mapper.html` as the post):

      | URL | Perf | A11y | Best Practices | SEO | LCP (ms) |
      | --- | --- | --- | --- | --- | --- |
      | `/index.html` | 99 | 90 | 96 | 100 | 1671 |
      | `/2018/07/15/model-mapper.html` | 100 | 96 | 96 | 100 | 1444 |
      | `/about.html` | 100 | 93 | 96 | 100 | 1403 |

    - Accessibility is below 100 (the `color-contrast` audit fails), so T5.4(b) keeps Accessibility at `warn` until that is fixed.
  - [x] (b) Assertions (pass/fail criteria)
    - Category scores, as `error`: Accessibility = 1 (set to `warn` until T4.4 lands), Best Practices ≥ 0.95, SEO ≥ 0.95, Performance ≥ 0.9. Ratchet Performance to 0.95 once T5.1 is done.
    - Metric audits, as `error`, because they are less noisy than the composite score: `largest-contentful-paint` ≤ 2500 ms, `cumulative-layout-shift` ≤ 0.1, `total-blocking-time` ≤ 200 ms.
    - Budget: `resource-summary:total:size` ≤ 500 KB per page and `resource-summary:image:size` ≤ 300 KB (needs T5.1; start at `warn`).
    - Turn off audits that only measure the CI static server, not the site: `uses-text-compression`, `uses-long-cache-ttl`, `uses-http2`. GitHub Pages already serves gzip/brotli and cache headers.
    - Leave out `is-on-https`/`redirects-http`, which don't apply on localhost.
    - Done when: a deliberate regression (e.g. removing an `<img alt>`) fails the command with a clear message, and the baseline passes.
    - Implemented in `lighthouserc.json` (`assert` block, median of runs); `npm run lhci` now ends with `lhci assert`. Accessibility stays `warn` (the `color-contrast` audit still fails), and the image budget warns (the home page is about 388 KB of images). Verified with a `noindex` meta tag, which fails the SEO assertion. The old `uses-*` audits are replaced by insight audits in current Lighthouse, so both names are turned off.
  - [x] (c) CI job
    - Add a `lighthouse` job to `ci.yml` (needs Ruby and Node setup, `JEKYLL_ENV=production` build, then `npm run lhci`), and cache the npm install. It runs in parallel with the other jobs.
    - Set `upload.target: temporary-public-storage` to get report links in the logs, or upload `.lighthouseci/` as an artifact instead if you'd rather not publish reports.
    - Add a step timeout (`timeout-minutes: 10`) so a hung Chrome can't stall PRs.
    - Done when: a PR shows the job in about 2 minutes or less, and a failing assertion fails the check.
    - Implemented as a `lighthouse` job in `ci.yml` that uploads `.lighthouseci/` as an artifact (no public storage).
  - [x] (d) Stability and upkeep
    - Google Fonts is fetched over the network during the audit, which adds variance. Once T4.3 self-hosts fonts, tighten the thresholds.
    - If the job is flaky, raise `numberOfRuns` to 5 before loosening any threshold.
    - Document the thresholds and how to run `npm run lhci` in CLAUDE.md (Commands) and the README (T7.4).
    - Done in CLAUDE.md (Commands); the README part moves to T7.4, which should copy that paragraph. Fonts are still loaded from Google Fonts (T4.3's self-hosting was optional and not done), so thresholds are unchanged; three local runs per URL gave identical scores (2026-12-16), so `numberOfRuns` stays at 3.

## Phase 6: SEO and social sharing

- [x] **T6.1 Front-matter descriptions** on every post (the excerpt is often "This is all the cool stuff I found this week.").
- [x] **T6.2 Large preview images**
  - `twitter.card: summary_large_image`, an `image` per post, and a branded 1200×630 default OG image replacing `Profile.jpg`.
  - Done: `_config.yml` sets the large card, and `assets/images/default-card.jpg` (1200×630) is the default `image`. The three posts with their own picture set `image` in front matter; text-only posts use the default card, and verified in the built `<meta>` tags.
  - Optional (**Split**): auto-generated per-post OG images with `satori` or `sharp` in CI.
    - [ ] (a) Template.
    - [ ] (b) Script.
    - [ ] (c) CI step.
- [x] **T6.3 Feed improvements**
  - Tag feeds (`feed: tags: true`), a posts limit, and a visible "Subscribe via RSS" link in the post footer.
- [x] **T6.4 JSON-LD Person**
  - Make sure `author` has `name`, `url`, and `image`; `social.links` is already wired via `_plugins/social_links.rb`.
  - Done: `author.image` is set in `_config.yml`. `jekyll-seo-tag` doesn't emit it, so `_includes/custom-head.html` adds a Person JSON-LD block (name, url, image, `sameAs` from `social.links`) on the home and About pages.
- [ ] **T6.5 Webmaster verification**
  - Confirm the Google and Bing meta tags are still needed; remove them if verified via DNS.

## Phase 7: Repo, tooling, and authoring

- [x] **T7.1 Consistent external links**
  - A `_plugins/external_links.rb` `:post_render` hook adding `target="_blank" rel="noopener"` to links outside `site.url` (or `jekyll-target-blank`); remove inline `{:target}` attributes; update CLAUDE.md.
  - Decide whether you want new tabs at all; the hook makes it a one-line switch.
- [x] **T7.2 Affiliate disclosure include**
  - `_includes/affiliate-note.html` behind front matter `affiliate: true`; `rel="sponsored"` on affiliate domains (`amzn.to`, `prf.hn`) via the T7.1 hook.
- [x] **T7.3 Drafts and post scaffolding**
  - `_drafts/` with `jekyll serve --drafts`; a `bin/new-post "Title"` script writing standard front matter (`title`, `description`, `categories`, `tags`, `image`, `<!--more-->`).
- [x] **T7.4 README.md** covering setup, `serve`, writing a post, and deploys.
- [x] **T7.5 Weekly external link check**
  - Scheduled workflow running html-proofer with external links, opening an issue on failure.
  - Implemented in `.github/workflows/link-check.yml`: Mondays and on manual dispatch. Later failures comment on the open issue instead of opening another. It skips the site's own absolute URLs and the font `preconnect` hosts, and ignores 403, 429, and 999 (bot blocking).
- [x] **T7.6 Pin Actions to SHAs** (Dependabot keeps them current).
  - Every `uses:` in `.github/workflows/` names a full commit SHA with the release version in a trailing comment, which Dependabot's `github-actions` updates rewrite together.
- [x] **T7.7 Privacy-friendly analytics**
  - Consider Plausible, GoatCounter, or Cloudflare Web Analytics instead of GA4; if keeping GA4, add a `/privacy` page.
  - Kept GA4 (switching needs a new account) and added `/privacy/` (`privacy.md`), linked from the sidebar footer and the curriculum page.
- [x] **T7.8 Declare the Claude Code plugin marketplace**
  - Add `extraKnownMarketplaces` for `ai-sdlc` (`isaacbroyles/ai-sdlc`) to `.claude/settings.json`, so the `git-workflow@ai-sdlc` entry in `enabledPlugins` resolves on a fresh clone.
  - Document the manual install in CLAUDE.md for anyone who dismisses the prompt.

## Phase 8: Beyond the blog

- [x] **T8.1 Projects page** (`/projects/`) (**Split**)
  - [x] (a) `_data/projects.yml` (or a `_projects` collection) and card layout.
    - `/projects/` (`projects.html`) renders `_data/projects.yml` through `_includes/project-card.html`, seeded with one entry for this site. (b) adds the rest and the `_data/nav.yml` link.
  - [x] (b) Content.
    - Three cards for public work (the Japanese curriculum, ai-sdlc, and this site), and a Projects link in the sidebar.
- [ ] ~~**T8.2 Art gallery** (`/art/`)~~ Replaced by Phase 9: `/art/` becomes a filtered view of the `_photos` collection (T9.4), with the lightbox in T9.5 and content from the Instagram sync (T9.8).
- [x] **T8.3 `/now` page.**
  - Steam cards come from `scripts/steam-recent.mjs`, which `pages.yml` runs on every deploy and once a day. It needs the `STEAM_API_KEY` and `STEAM_PROFILE` repo secrets; without them the page leaves the cards out.
- [x] **T8.4 `/uses` page**, linking the PC build posts.
- [ ] **T8.5 Notes/TIL collection** (`_notes`) for short-form posts like "Cool Stuff This Week", so long-form articles stand out.
- [ ] **T8.6 Comments (optional)** via giscus in `post.html` behind `comments: true`.

## Phase 9: Photos syndicated from Instagram

Goal: every Instagram post (`@isaacbroyles` photos and `@isaacbroyles.art` art, both in `_data/social.yml`) also gets a permanent copy on the site. This is PESOS (publish elsewhere, syndicate to your own site). A daily GitHub Action pulls new posts through the Instagram API, saves web-sized images to the repo, writes one file per post into a `_photos` collection, and opens a PR for review. Merging deploys.

Approach and constraints:

- **Source:** the Instagram API with Instagram Login (`graph.instagram.com`). The old Basic Display API was shut down in December 2024. Embeds and scraping are ruled out: embeds aren't a copy, and scraping breaks Instagram's terms. The data export is only for backfill.
- **Images:** `media_url` links expire, so always download, never hotlink. The API returns Instagram's recompressed copy (about 1080px); T9.10 lets a full-resolution original replace it. Strip GPS EXIF and keep Artist and Copyright.
- **Video and Reels:** store the cover image and link to Instagram. Don't commit MP4s.
- **Repo size:** commit only the web variants (about 150–300 KB each). Consider Git LFS only if the repo nears 1 GB.
- **PRs from the sync:** PRs opened with `GITHUB_TOKEN` don't trigger `ci.yml`, so the sync uses the `SYNC_BOT_TOKEN` secret.
- **Build without a token:** T9.1–T9.6 need no Instagram access. Build and test them against a fixture JSON first.

Manual prerequisites (Isaac, not Claude):

- **P1** Make each synced account a Creator or Business account.
- **P2** Create a Meta developer app with the "Instagram API with Instagram Login" product. Generate a long-lived token per account (scope `instagram_business_basic`) and save them as repo secrets `INSTAGRAM_TOKEN_PHOTOS` and `INSTAGRAM_TOKEN_ART`.
- **P3** Create a fine-grained PAT or GitHub App with `contents`, `pull-requests`, and `secrets: write` on this repo, saved as `SYNC_BOT_TOKEN`.
- **P4** (Optional, for T9.10) Keep full-resolution exports of posted photos.

Front matter for one post, `_photos/YYYY-MM-DD-<shortcode>.md`:

```yaml
title: "First line of caption"   # editable in the sync PR
date: 2026-12-01T18:04:00-06:00
account: photos                  # photos | art
instagram_id: "1789…"
instagram_url: https://www.instagram.com/p/<shortcode>/
media_type: CAROUSEL_ALBUM       # IMAGE | VIDEO | CAROUSEL_ALBUM
images:
  - id: "1789…"                  # folder under assets/photos/
    width: 1080
    height: 1350
    alt: ""                      # API alt_text if present, else filled in the PR
tags: [landscape, film]          # from hashtags
```

The body is the caption with hashtags removed.

- [x] **T9.0 Add Phase 9 to the roadmap.**
- [x] **T9.1 `_photos` collection and schema**
  - `_config.yml`: `collections: photos: output: true, permalink: /photos/:name/`, plus a `defaults` entry with `layout: photo`.
  - Document the front matter above in `docs/photos.md`. Add one hand-written sample entry under `_photos/` with an image in `assets/photos/sample/`; T9.8 deletes it.
  - Done when: `bundle exec jekyll build` outputs `/photos/<sample>/index.html`.
- [x] **T9.2 Photo page layout** (`_layouts/photo.html`, `_includes/photo-picture.html`, `_sass/hydeout/_photos.scss`)
  - Loop over `page.images` and render `<picture>` with WebP and JPG `srcset` (480, 960, 1440 widths), with `width`, `height`, and `alt`. Every image after the first gets `loading="lazy" decoding="async"`, as in `_layouts/index.html`.
  - Show the caption, a `<time>` date, tag links, and an "Also on Instagram" link with `class="u-syndication"`. Mark the page up as an h-entry with u-photo.
  - `photo-picture.html` is reused by the grid, the lightbox, and posts (covers T5.2(a)).
  - Done when: the sample page renders in light and dark mode and html-proofer passes.
- [x] **T9.3 Image processing script** (`scripts/photos/process.mjs`, `package.json`)
  - `node scripts/photos/process.mjs <input.jpg> <id>` uses `sharp` (pinned) to write `assets/photos/<id>/{480,960,1440}.{webp,jpg}`, never upscaling. It strips GPS EXIF, keeps Artist and Copyright, and prints `{width,height}` as JSON.
  - Export the function for T9.6(c). Add `npm run photos:process`.
  - Done when: the sample produces six files, each under 300 KB.
- [x] **T9.4 `/photos/` gallery** (`photos/index.html`, `_data/nav.yml`; after T9.2)
  - A responsive CSS grid of square thumbnails, newest first, using `photo-picture.html` at 480px and linking to each photo page.
  - Filter tabs (All / Photos / Art) from `account`. `/art/` is the same page pre-filtered to art; point the "Art" nav entry there and add "Photos".
  - Done when: the grid renders with no layout shift (every image has width and height).
  - The tabs are links to static pages (`/photos/`, `/photos/photography/`, `/art/`), so filtering needs no JavaScript. `/art/` also links to the art blog posts, and is otherwise empty until T9.8.
- [ ] **T9.5 Lightbox** (`assets/js/lightbox.js`, no dependencies; after T9.4)
  - A native `<dialog>` that opens from a grid click, with arrow keys, swipe, and Esc. Without JS, links go to the photo page.
  - Done when: it works at desktop and mobile widths, and focus returns to the thumbnail on close.
- [ ] **T9.6 Sync script** (`scripts/instagram/`) (**Split**)
  - [ ] (a) **Fetch and normalize.** `fetch.mjs` pages through `GET /me/media?fields=id,caption,media_type,media_url,thumbnail_url,permalink,timestamp,alt_text,children{id,media_type,media_url,thumbnail_url,alt_text}` and returns plain objects. `--fixture test/fixtures/instagram-media.json` reads a file instead of the API. No file writes. Done when: fixture mode prints IMAGE, VIDEO, and CAROUSEL posts.
  - [ ] (b) **Caption parsing.** `caption.mjs` takes the title from the first line (at most 70 characters, falling back to "Photo, DATE"), turns hashtags into `tags`, strips them from the body, and builds a slug. Add `node --test` tests.
  - [ ] (c) **Write posts** (after T9.3, (a), and (b)). `sync.mjs` skips any `instagram_id` already in `_photos/`, downloads each image (the cover for VIDEO), runs T9.3's processor, and writes `_photos/*.md` with the `yaml` package. Flags: `--account photos|art`, `--all`, `--since`. Done when: a fixture run produces entries that build, and a second run changes nothing.
- [ ] **T9.7 Scheduled sync workflow** (`.github/workflows/instagram-sync.yml`; after T9.6 and P1–P3)
  - Runs daily and on `workflow_dispatch`, with a matrix over the accounts. It runs `sync.mjs --account <account>` and opens or updates one PR on branch `instagram-sync` with `peter-evans/create-pull-request` (pinned) and `SYNC_BOT_TOKEN`. The PR body lists new posts and flags empty `alt`.
  - Opens an issue on failure, such as an expired token.
  - Done when: a manual dispatch opens a PR that passes CI.
- [ ] **T9.8 Backfill** (after T9.7)
  - Run the sync locally with `--all` for each account, delete the T9.1 sample, and open the PR. Split it by year if the diff is too large to review.
  - Done when: every existing Instagram post is on the site.
- [ ] **T9.9 Token refresh workflow** (`.github/workflows/instagram-token-refresh.yml`)
  - Runs monthly and on `workflow_dispatch`. It calls `GET /refresh_access_token?grant_type=ig_refresh_token` for each token and saves the result with `gh secret set` using `SYNC_BOT_TOKEN`. Tokens never appear in logs; it opens an issue on failure.
  - Done when: a manual dispatch rotates the secrets and the next sync still works.
- [ ] **T9.10 Full-resolution originals** (optional)
  - If `photo-originals/<instagram_id>.jpg` exists (gitignored, or LFS), the sync and a new `npm run photos:reprocess <id>` use it instead of the Instagram copy and add a 2048px variant.
  - Done when: a reprocessed post is visibly sharper, and only `width` and `height` change in its Markdown.
- [ ] **T9.11 Feeds, SEO, and licensing**
  - Add `photos` to jekyll-feed (`feed: collections: photos`) and check the sitemap. Set each photo page's `image` to its 1440 JPG for social cards. Add JSON-LD `ImageObject` with `creator`, `copyrightNotice`, and `license`, and a license line in the footer.
  - Done when: the feed validates and a card preview shows the photo.
- [ ] **T9.12 Latest photos on the homepage.** The six newest thumbnails in `_layouts/index.html`, linking to `/photos/`.
- [ ] **T9.13 Docs.** CLAUDE.md (photos collection, sync workflow, secrets, adding alt text) and the README (T7.4).

Later: POSSE, where a `_photos` entry is written on the site first and a workflow posts it to Instagram via the Content Publishing API (`instagram_business_content_publish`). The same front matter works; `instagram_id` is filled in after publishing.

## Suggested order

1. Phase 1 (T1.1–T1.6), with T3.1 before T1.4.
2. T4.1 → T4.2 → T4.4: color tokens, dark mode, accessibility.
3. T4.3, T4.5, T4.7: typography, hero, sidebar.
4. Phase 2, including T2.2's plugin work.
5. Phase 5 and T5.4 to lock in the gains.
6. Phase 6.
7. Phase 7, in any order.
8. Phase 8, at your own pace.
9. Phase 9: T9.1 → T9.2 and T9.3 → T9.4 → T9.5; T9.6(a) and (b), then (c) → T9.7 → T9.8 → T9.9. T9.10–T9.13 any time after T9.8.
