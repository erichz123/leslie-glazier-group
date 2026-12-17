# Leslie Glazier Group website

Static site built with [Astro](https://astro.build). No WordPress, database or jQuery.

    npm install
    npm run dev       # local development
    npm run build     # outputs dist/, upload to any static host
    npm run preview   # serve the built site
    npm run check     # after a build: verify links, images and original URLs

- `src/lib/site.ts`: phone, email, offices, menus, privacy policy link
- `src/data/*.json`: properties, posts, neighborhoods, vendors, page copy
- `src/pages`, `src/components`: templates. `src/styles`: design
- `public/media`: optimized images. `public/_redirects`: 301s for Netlify / Cloudflare Pages

## Contact form
Copy `.env.example` to `.env` and set `PUBLIC_FORM_ENDPOINT` (Formspree, Basin, or your own function), then rebuild.
Until it is set, the form opens the visitor's email app instead.

## Source material
`_source/` (not in git) holds the captured original: API data, HTML, theme, full-size images, screenshots.
`npm run original` serves it at http://localhost:4400 for comparison.
To regenerate data: `scripts/extract.mjs`, then `scripts/fill-covers.mjs`.
