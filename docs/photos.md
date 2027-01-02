# Photos collection

Each Instagram post has one file in the `_photos` collection, published at `/photos/<filename>/` with `layout: photo` (set by `defaults` in `_config.yml`). The plan is in Phase 9 of [roadmap.md](roadmap.md).

## Files

- Post: `_photos/YYYY-MM-DD-<shortcode>.md`
- Images: `assets/photos/<id>/`, one folder per image, where `<id>` matches `images[].id`. Each folder holds `480`, `960`, and `1440` variants as `.webp` and `.jpg`, never upscaled

## Processing images

```sh
npm run photos:process -- <input.jpg> <id>
```

`scripts/photos/process.mjs` writes the six files to `assets/photos/<id>/` and prints the largest variant's `{"width":…,"height":…}` for the front matter. A source narrower than 960 or 1440 still gets all six files, at its own width. It applies the EXIF rotation and drops all metadata, including GPS, except `Artist` and `Copyright`. The image library writes those as ASCII, so `©` becomes `(C)` and accents are lost.

## Front matter

```yaml
title: "First line of caption"
date: 2026-12-01T18:04:00-06:00
account: photos
instagram_id: "1789…"
instagram_url: https://www.instagram.com/p/<shortcode>/
media_type: CAROUSEL_ALBUM
images:
  - id: "1789…"
    width: 1080
    height: 1350
    alt: ""
tags: [landscape, film]
```

| Field | Meaning |
| --- | --- |
| `title` | First line of the caption. Editable in the sync PR. |
| `date` | When the post was published on Instagram, with a UTC offset. |
| `account` | `photos` (`@isaacbroyles`) or `art` (`@isaacbroyles.art`). |
| `instagram_id` | Instagram's ID for the post, as a string. The sync skips IDs that already exist. |
| `instagram_url` | Permalink to the post on Instagram. |
| `media_type` | `IMAGE`, `VIDEO`, or `CAROUSEL_ALBUM`. A video stores only its cover image. |
| `images` | One entry per image, in post order. |
| `images[].id` | Folder name under `assets/photos/`. |
| `images[].width`, `images[].height` | Pixel size of the largest variant, used to prevent layout shift. |
| `images[].alt` | Instagram's `alt_text` if present; otherwise fill it in during PR review. |
| `tags` | Taken from the caption's hashtags. |

The body is the caption with the hashtags removed.

## Page layout

`_layouts/photo.html` renders each image with `_includes/photo-picture.html`, then the caption, date, Instagram link, and tags, marked up as an [h-entry](https://microformats.org/wiki/h-entry). Tag pages are built from blog posts only, so a tag links to `/tag/<tag>/` only when a post uses it.

## Gallery pages

`_includes/photo-grid.html` renders the filter tabs and a grid of square thumbnails, newest first. The thumbnail is the first image of each post, using only its 480px variant.

| URL | File | Shows |
| --- | --- | --- |
| `/photos/` | `photos/index.html` | Everything |
| `/photos/photography/` | `photos/photography.html` | `account: photos` |
| `/art/` | `art.html` | `account: art`, plus a link to the art blog posts |

## Sample entry

`_photos/2020-06-06-sample.md` is a hand-written placeholder with one image in `assets/photos/sample/`, made by `process.mjs` from a PC build photo. It sets `sitemap: false`, and the backfill (T9.8) deletes it.
