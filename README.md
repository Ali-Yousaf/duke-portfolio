# Dukeelabs Portfolio

A 4-page, framework-free portfolio (HTML5 / CSS3 / vanilla JS) for **dukeelabs.com**.

## Structure

```
/
├── index.html          Home / About
├── projects.html        Filterable project grid + detail modal
├── project-detail.html  Standalone case-study page (Class C RV example)
├── game-jams.html       Game jam timeline + stats
├── journal.html         Dev Journal listing, search + category filters
├── article.html         Single article template
├── css/
│   ├── style.css         Tokens, reset, typography, header/footer, hero
│   ├── components.css    Cards, grids, modal, stats, journal, forms
│   └── responsive.css    Mobile-first breakpoints
├── js/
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
- **Journal articles** live in `journal.html` — duplicate an `.article-card`
  link block, and duplicate `article.html` per real article (rename the file
  and update the link's `href`).
- **Links**: swap every `href="#"` (Live Demo / GitHub / Play / Source) with
  the real URL. Social links are in the `<footer>` of every page.
- **Stats**: the hero counters (`index.html`) and the stats strip
  (`game-jams.html`) are hand-written numbers — update them as your project
  count grows.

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
