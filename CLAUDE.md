# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Overview

Personal blog/site (<https://www.isaacbroyles.com>) built with Jekyll and hosted on GitHub Pages. The theme is a vendored copy of **Hydeout** (layouts in `_layouts/`, partials in `_includes/`, styles in `_sass/hydeout/`), so theme changes are made directly in this repo rather than via a gem. Pushing to `master` runs `.github/workflows/pages.yml`, which builds with `bundle exec jekyll build` (Ruby from `.ruby-version`, gems from `Gemfile.lock`) and deploys via GitHub Actions (Pages source must be set to "GitHub Actions").

## Commands

```sh
bundle install                 # install Jekyll + plugins (versions pinned by the committed Gemfile.lock)
bundle exec jekyll serve       # local dev server at http://localhost:4000, output in _site/
bundle exec jekyll serve --drafts   # also render the posts in _drafts/
npm run photos:process -- <input.jpg> <id>   # web variants of a photo in assets/photos/<id>/
bin/new-post "Post Title"      # new draft in _drafts/ with the standard front matter
bundle exec jekyll build       # one-off build
JEKYLL_ENV=production bundle exec jekyll build   # build with analytics enabled
JEKYLL_ENV=production bundle exec jekyll build && npm run lhci   # Lighthouse scores per URL, then asserts thresholds (lighthouserc.json)
```

`npm run lhci` audits `_site` (run after a production build; set `CHROME_PATH` if Chrome isn't found). `lighthouserc.json` collects 3 mobile runs for `/index.html`, `/2018/07/15/model-mapper.html`, and `/about.html`, and asserts on the median. Errors: Performance ≥ 0.9, Best Practices ≥ 0.95, SEO ≥ 0.95, LCP ≤ 2500 ms, CLS ≤ 0.1, TBT ≤ 200 ms. Warnings: Accessibility = 1 (the `color-contrast` audit still fails), total size ≤ 500 KB and image size ≤ 300 KB per page. Raise `numberOfRuns` to 5 before loosening a threshold if the CI `lighthouse` job gets flaky; the job runs on PRs only and never gates deploys.

`.github/workflows/link-check.yml` checks external links on `master` every Monday (or by manual dispatch) and opens a "Weekly external link check failed" issue, or comments on the open one. It runs html-proofer through `scripts/check-links.rb`, which repairs badly encoded pages that would otherwise crash it. Add sites that reject bots to its `--ignore-urls` or `--ignore-status-codes`.

Workflow actions are pinned to full commit SHAs with the release in a trailing comment (`uses: owner/action@<sha> # vX.Y.Z`); pin new ones the same way. Dependabot updates both.

There are no tests. `.github/workflows/ci.yml` runs on pull requests: it builds the site, runs html-proofer on `_site` (internal links and images only; `bundle exec htmlproofer ./_site --disable-external --no-enforce-https` locally), and lints Markdown with `npm run lint:md` (markdownlint-cli2, pinned in `package.json`, rules from `.markdownlint.json` with MD002 and MD013/line-length disabled). html-proofer is in the Gemfile's `:test` group. Run `npm install` once to get the linter; a Claude Code `PostToolUse` hook (`.claude/hooks/markdownlint.sh`, wired in `.claude/settings.json`) lints each Markdown file after Claude edits it and reports errors back.

The Gemfile uses Jekyll 4.3 with explicitly listed plugins (not the `github-pages` gem). Plugins are declared in the Gemfile's `:jekyll_plugins` group and enabled under `plugins:` in `_config.yml`; keep the two in sync.

## Claude Code plugin

The project uses the `git-workflow` plugin (the `git-workflow:github-flow` skill) from the `ai-sdlc` marketplace, declared in `.claude/settings.json` via `extraKnownMarketplaces` and `enabledPlugins`. Claude Code prompts to install it when the folder is trusted; to install manually, run `/plugin marketplace add isaacbroyles/ai-sdlc` then `/plugin install git-workflow@ai-sdlc`.

## Roadmap tasks

`docs/roadmap.md` lists enhancement tasks by ID (e.g. T1.4, T2.2b), each scoped to one PR. When asked to do a roadmap task, always use the `git-workflow:github-flow` skill end to end: branch from the latest `master`, implement, commit, push, open a PR, wait for CI, merge, and clean up.

- Name the branch after the task's title in kebab-case (e.g. `clean-up-content`, `add-missing-category-pages`).
- Put the task ID in the commit subject and PR title, e.g. `Add missing category pages for video-games and gamedev (T1.3)`.
- In the same PR, check off the task (`- [ ]` → `- [x]`) in `docs/roadmap.md`; for **Split** tasks, check off only the sub-task done, and the parent once all sub-tasks are done.
- Respect stated prerequisites (e.g. "after T3.1"); if one isn't done, say so before starting.
- Before opening the PR, run the CI checks locally where possible (`bundle exec jekyll build`, html-proofer, `npm run lint:md`) and confirm the task's "Done when" criteria.
- Once CI passes, merge with a merge commit (`gh pr merge --merge --delete-branch`) without asking for confirmation. Still stop if a review is required or checks fail.

## Content conventions

- Posts live in `_posts/YYYY-MM-DD-slug.md`. `layout: post`, `excerpt_separator: <!--more-->`, and the author come from `defaults`/`author` in `_config.yml`. Front matter typically includes `title`, `date`, `last_modified_at`, `categories`, `tags`, and often an explicit `permalink` (e.g. `/art-links`). Place `<!--more-->` after the intro to control the excerpt on the paginated index (`paginate: 5`).
- Start a post with `bin/new-post "Post Title"`, which writes `_drafts/<slug>.md`. Drafts are left out of normal and production builds (but are visible in this public repo once pushed). To publish, fill in the front matter and move the file to `_posts/YYYY-MM-DD-<slug>.md`.
- Posts containing literal Liquid syntax (e.g. GitHub Actions `${{ }}` expressions) must wrap it in `{% raw %}...{% endraw %}`; a missing `endraw` breaks the build.
- Add `toc: true` to a post's front matter for a table of contents (h2/h3, via `_plugins/table_of_contents.rb`); it is inserted after `<!--more-->` so excerpts stay clean.
- Categories: pages are generated by `jekyll-archives` (`/category/<slug>/`, `_layouts/archive.html`). The sidebar and post-meta links use the curated list in `_data/categories.yml`; add an entry there (slug matching the post's `categories` value) for each new category.
- Tag pages (`/tag/<tag>/`) are generated by `jekyll-archives` (tags and categories, configured under `jekyll-archives:` in `_config.yml`) using `_layouts/archive.html`.
- The sidebar's primary links (Home, Blog, Art, Photos, Projects, Now, Uses, About) come from `_data/nav.yml`; curated categories not marked `primary: true` in `_data/categories.yml` are listed below them. Sidebar social icons are the entries in `_data/social.yml` with `sidebar: true`; every entry is listed on the About page and in the SEO `sameAs` data.
- Write external links as plain Markdown: `_plugins/external_links.rb` adds `target="_blank"` and `rel="noopener"` at build time to any link leaving `url`'s host (`www.` ignored), so don't add `{:target}` by hand. Set `NEW_TAB = false` there to keep links in the same tab. Set `affiliate: true` in the front matter of a post with affiliate links to show the disclosure from `_includes/affiliate-note.html`. The same plugin adds `rel="sponsored"` to `amzn.to`, `prf.hn`, and tagged `amazon.com` links (add new affiliate networks to `AFFILIATE_HOSTS` there).
- Cards on `/projects/` come from `_data/projects.yml` (fields are documented at the top of the file).
- The Steam cards on `/now/` come from `_data/steam.json`, which `scripts/steam-recent.mjs` writes at deploy time (never committed). To keep a game off the site, add its app ID to `HIDDEN` in that script.
- Photos synced from Instagram (roadmap Phase 9) are the `_photos` collection, published at `/photos/<filename>/`, with images in `assets/photos/<id>/`. `/photos/`, `/photos/photography/`, and `/art/` share the grid in `_includes/photo-grid.html`. The front matter is documented in `docs/photos.md`.
- Images go in `assets/images/`; the default social/SEO image is set via `defaults` in `_config.yml`.

## Site wiring

- `_config.yml` holds site metadata, social links, SEO/Twitter config, and the Google Analytics 4 ID. GA (gtag, `google_analytics_ga`) is only emitted when `jekyll.environment == 'production'` (see `_includes/google-analytics.html`), which the Pages workflow sets via `JEKYLL_ENV: production`.
- `privacy.md` (`/privacy/`) describes the data the site sends to third parties; update it when adding or changing analytics, fonts, embeds, comments, or other third-party requests.
- Site customization hooks: `_includes/custom-head.html`, `custom-foot.html`, `custom-nav-links.html`, `custom-icon-links.html`.
- `last_modified_at` comes from git history via `jekyll-last-modified-at`, so both workflows check out with `fetch-depth: 0`. A hand-written `last_modified_at` in front matter overrides it.
- `.well-known/` is explicitly included in the build via `include:` in `_config.yml` (Keybase verification); `CNAME` sets the custom domain.
