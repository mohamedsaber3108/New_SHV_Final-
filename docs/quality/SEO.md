# SEO

| Item | Where | Notes |
|---|---|---|
| Title and description per page, per language | `components/SEO.tsx`, keys `<page>.seo.*` | A test checks every page has a unique title and description in both languages |
| Canonical | `SEO.tsx` | Current origin plus current route. There is no static canonical in `index.html` any more, because the first one wins and it pointed every page at Home. |
| `noindex` | `SEO noindex` | 404, sign-in, sign-up |
| Open Graph and Twitter | `SEO.tsx` and static tags in `index.html` | `og-image.png` 1200 x 630. Static tags matter: link-preview bots do not run JavaScript. |
| `og:locale` | `SEO.tsx` | `en_US` or `ar_AR` |
| Structured data | `index.html` | `Organization` JSON-LD |
| Sitemap | `public/sitemap.xml` | Public routes only. Update it when a page is added. |
| Robots | `public/robots.txt` | Allows all, points to the sitemap |
| Language | `<html lang dir>` | Set before first paint |

Lighthouse SEO: 100 on Home (was 92).

## Limits of a single-page app

- Unknown URLs return HTTP 200 with the 404 page. The `noindex` tag keeps them out of results.
- Content is rendered by JavaScript. Google renders it; some other crawlers and all link-preview bots see only `index.html`. Pre-rendering the public pages would fix both (see `quality/PERFORMANCE.md`).
- English and Arabic share one URL, so `hreflang` cannot be used. Separate `/ar/` URLs would allow it later.
