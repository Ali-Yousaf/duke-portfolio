# Dukeelabs Portfolio

A 4-page, framework-free portfolio (HTML5 / CSS3 / vanilla JS) for **dukeelabs.com**.

## Structure

```
/
├── index.html          Home / About
├── projects.html        Filterable project grid + detail modal
├── project-detail.html  Standalone case-study page (Class C RV example)
├── game-jams.html       Game jam timeline + stats
├── journal.html         Dev Journal — Article Card grid, search + category filters
├── article.html         Dev Journal — dedicated Article Page (renders ?slug=...)
├── css/
│   ├── style.css         Tokens, reset, typography, header/footer, hero
│   ├── components.css    Cards, grids, modal, stats, journal, devlogs, forms
│   └── responsive.css    Mobile-first breakpoints
├── js/
│   ├── articles-data.js  SINGLE REGISTRY for every article + its devlogs
│   ├── journal.js        Renders the featured slot + card grid on journal.html
│   ├── article.js        Renders one article's devlogs on article.html
│   ├── main.js           Scroll reveal, modal, journal search, footer year
│   ├── navigation.js     Mobile menu + active-link highlighting
│   ├── filters.js        Projects category filtering
│   └── darkmode.js       Theme toggle (persisted to localStorage)
├── assets/
│   ├── images/  (empty — drop screenshots here)
│   ├── icons/   favicon.svg
│   └── fonts/   (empty — Google Fonts are loaded via CDN by default)
├── sitemap.xml
└── robots.txt
```

## Replacing placeholder content

- **Screenshots**: every `.thumb-placeholder` block is a stand-in. Replace the
  `<div class="thumb-placeholder">...</div>` with `<img src="assets/images/your-file.jpg" alt="...">`
  inside the same `.thumb` wrapper. Add `loading="lazy"` to any image below the fold.
- **Project cards** live in `projects.html` — duplicate a `<article class="card">`
  block and its matching `<template id="tpl-...">` for the modal detail view.
- **Game jam cards** live in `game-jams.html` — duplicate a `.jam-card` block.
- **Dev Journal articles** are data-driven — see "Dev Journal" below instead
  of editing `journal.html` or `article.html` directly.
- **Links**: swap every `href="#"` (Live Demo / GitHub / Play / Source) with
  the real URL. Social links are in the `<footer>` of every page.
- **Stats**: the hero counters (`index.html`) and the stats strip
  (`game-jams.html`) are hand-written numbers — update them as your project
  count grows.

## Dev Journal (Article Cards → Article Pages)

`journal.html` and `article.html` are both templates — they render themselves
from one file: **`js/articles-data.js`**. That file is the only place you
ever need to touch.

- Each **Article** in the registry becomes an Article Card on `journal.html`
  and a dedicated page at `article.html?slug=your-slug`.
- Each Article holds a `devlogs` array. Every devlog is rendered inside the
  Article Page, sorted chronologically by its `date` field.
- Devlog content is plain HTML — write it directly in the registry (`html:`
  a template string) or point at a separate `.html` fragment file (`file:`
  a path) if you'd rather keep it out of the JS file. Either way it's a
  manually authored HTML fragment, no Markdown or build step involved.

**To add a new Article:** open `js/articles-data.js`, copy the block marked
`EXAMPLE — ADD A BRAND NEW ARTICLE`, fill in your content, and paste it into
the `ARTICLES` array. It appears on `journal.html` and becomes viewable
automatically — nothing else to edit.

**To add a Devlog to an existing Article:** find that article's `devlogs`
array in `js/articles-data.js`, copy the block marked
`EXAMPLE — ADD A NEW DEVLOG TO AN EXISTING ARTICLE`, fill it in, and add it
to the array. It's inserted in the right chronological position automatically
based on its `date`.

The previous Markdown + `devlogs/*.md` + `tools/build-devlog-index.js`
pipeline has been removed in favor of this single-file registry, since it
required a Node build step and a local server (via `fetch`) that conflicted
with this project's "open `index.html` directly, no build step" design.

## Theming

Colors, type, radii, and motion timing are all CSS custom properties in
`css/style.css` under `:root` (light) and `html[data-theme="dark"]` (dark).
Change the accent color in one place (`--accent`, `--accent-strong`,
`--accent-soft`) to re-skin the whole site.

## Notes

- No build step — open `index.html` directly, or serve the folder with any
  static file server.
- Fonts (Space Grotesk / Inter / JetBrains Mono) load from Google Fonts via
  a `@import` in `style.css`. For fully offline/self-hosted fonts, download
  the `.woff2` files into `assets/fonts/` and swap the `@import` for
  `@font-face` rules.
- Dark mode preference is stored in `localStorage` under `dukeelabs-theme`
  and applied before first paint (inline script in each page's `<head>`) to
  avoid a flash of the wrong theme.
