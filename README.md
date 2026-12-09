# Al Aslak Al Fidiyah website (React + Framer Motion redesign)

Carpentry, wood flooring, sanitary and electrical fittings, Al Twar, Dubai.

## Run and build

```
npm install
npm run dev      # local preview
npm run build    # production files in dist/
```

Netlify builds it with `npm run build` and publishes `dist/` (see `netlify.toml`).

## How it is put together

- `src/sections/` — every part of the page as React components. They were generated from the old
  `index.html` by `scripts/convert.mjs`, so all English and Arabic text, links and photos are word for word the same.
  Edit text here.
- `public/legacy.js` — the original page behaviour (one guard added so the "How it works" scroller
  doesn't throw while a sub-page is open): hero slides, scroll stories, design grid and filters,
  Collections / Gallery / Carpentry / Services pages, English/Arabic switch, light/dark mode, lightbox, enquiry form,
  area search, WhatsApp messages. React starts it once the page is on screen.
- `src/motion.js`, `src/App.jsx` — the new Framer Motion scroll effects: hero parallax and fade, sections and cards
  sliding in, heading drift, catalog tilt, scroll progress bar, shrinking glass header. Turned off automatically for
  visitors who ask their phone for reduced motion.
- `src/Marquee.jsx` — the moving band of categories under the hero.
- `src/theme.css` — the new look, layered over the original styles (which stay in `index.html`).
- `index.html` — original `<head>` (SEO tags, Google Analytics, fonts).
- `scripts/prerender.mjs` — runs at the end of `npm run build` and writes the whole page into `dist/index.html`,
  so Google/Bing read the full text (as with the old site) and Netlify Forms still finds the enquiry form.
- `public/` — photos, fonts, catalog PDFs, `contact.vcf`, `robots.txt`, `sitemap.xml`, `_headers`.

Note: `scripts/convert.mjs` overwrites `src/sections/`. Only run it again if you want to re-import the old page.
