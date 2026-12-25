# isaacbroyles.com

Source for <https://www.isaacbroyles.com>, a personal blog built with
[Jekyll](https://jekyllrb.com/) and hosted on GitHub Pages. The theme is a
vendored copy of [Hydeout](https://github.com/fongandrew/hydeout), so theme
changes are made directly in `_layouts/`, `_includes/`, and `_sass/hydeout/`.

## Setup

You need Ruby (the version in `.ruby-version`) with Bundler, and Node.js with
npm for the linter and Lighthouse.

```sh
bundle install   # Jekyll and plugins, pinned by Gemfile.lock
npm install      # markdownlint and Lighthouse CI, pinned by package-lock.json
```

## Serve locally

```sh
bundle exec jekyll serve            # http://localhost:4000
bundle exec jekyll serve --drafts   # also render the posts in _drafts/
```

Restart the server after changing `_config.yml` or `_plugins/`.

## Write a post

1. Create a draft. This writes `_drafts/<slug>.md`:

   ```sh
   bin/new-post "Post Title"
   ```

2. Fill in the front matter (`title`, `description`, `categories`, `tags`,
   `image`) and write the post. The text above `<!--more-->` is the excerpt
   shown on the index.
3. Preview it with `bundle exec jekyll serve --drafts`.
4. Publish it by moving the file to `_posts/YYYY-MM-DD-<slug>.md`.

Drafts are left out of the built site, but they are visible in this public
repository once pushed.

Also worth knowing:

- Add each new category to `_data/categories.yml` so it gets a link.
- Put images in `assets/images/`. Without an `image`, social previews use the
  default card.
- `toc: true` adds a table of contents, `series: <name>` links the parts of a
  series, and `affiliate: true` shows the affiliate disclosure.
- Write external links as plain Markdown. A plugin makes them open in a new tab.
- Add resources to the [Japanese learning curriculum](https://www.isaacbroyles.com/japanese-learning-curriculum/)
  in `_data/japanese_curriculum.yml`. The map redraws itself to fit.
- Wrap literal Liquid syntax, such as `${{ }}`, in
  `{% raw %}...{% endraw %}`.

## Checks

Pull requests run these in `.github/workflows/ci.yml`:

```sh
JEKYLL_ENV=production bundle exec jekyll build
bundle exec htmlproofer ./_site --disable-external --no-enforce-https
npm run lint:md
npm run lhci   # audits _site, so build first
```

`npm run lhci` needs Chrome (set `CHROME_PATH` if it isn't found). It audits the
home page, one post, and the About page three times each on mobile, and asserts
on the median using the thresholds in `lighthouserc.json`:

| Check | Threshold | On failure |
| --- | --- | --- |
| Performance | at least 0.9 | error |
| Best Practices | at least 0.95 | error |
| SEO | at least 0.95 | error |
| Accessibility | 1 | warning |
| Largest Contentful Paint | at most 2500 ms | error |
| Cumulative Layout Shift | at most 0.1 | error |
| Total Blocking Time | at most 200 ms | error |
| Total size per page | at most 500 KB | warning |
| Image size per page | at most 300 KB | warning |

If the CI job is flaky, raise `numberOfRuns` to 5 before loosening a threshold.

External links aren't checked on pull requests. `.github/workflows/link-check.yml`
checks them every Monday (or on demand from the Actions tab) and opens an issue if
any fail.

## Deploy

Pushing to `master` runs `.github/workflows/pages.yml`, which builds the site
with `JEKYLL_ENV=production` (this turns on analytics) and deploys it to GitHub
Pages. The repository's Pages source must be set to "GitHub Actions". The custom
domain comes from `CNAME`.

## Roadmap

Planned work is tracked in [docs/roadmap.md](docs/roadmap.md).

## License

See [LICENSE.md](LICENSE.md).
