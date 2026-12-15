# SHV complete discovery and audit

Date: 2026-12-14. Branch: `shv/transform` (from `final/main` at `90cded8`).

Status labels used below:

- **IMPLEMENTED**: changed in code on this branch.
- **TESTED**: covered by an automated test or checked in a real browser run (Playwright, axe, Lighthouse).
- **DEPLOYED**: live on https://shv.usamif.com. Nothing in this change is deployed until the owner runs the update block in `guides/DEPLOY_UPDATE.md`.
- **PENDING**: needs the owner, the server, or a later change.
- **N/A**: checked and nothing to do.

## 1. How the audit was done

| Method | Scope | Evidence |
|---|---|---|
| Live crawl (Playwright 1.x, Chromium) | 19 public routes x English and Arabic x 1280, 768, 390 px = 114 page loads | Console and page errors, failed requests, horizontal overflow, h1 count, untranslated text in Arabic, small touch targets, canonical URL |
| axe-core 4.14.1 | Same routes, 1280 and 390 px | Violations by rule |
| Lighthouse 13.7.0 | Home, mobile and desktop presets, local `vite preview` | Scores and Web Vitals |
| Code read | `frontend/src` (pages, components, i18n, services), `backend/apps/*/urls.py`, `deploy/` | File references below |
| HTTP probes | Both domains, robots, sitemap, API, headers | `curl` results below |

Routes and the API are listed in `ROUTES.md` and `API.md`.

## 2. Domains

| Domain | Finding | Status |
|---|---|---|
| shv.usamif.com | Serves the site. `http://` redirects to `https://` (301). | N/A |
| shv.usamif.co | No DNS record. The name does not resolve, so nothing is served. | PENDING (owner: add a DNS record pointing at the server, then add it to nginx `server_name` and the TLS certificate, and redirect it to shv.usamif.com) |
| www.shv.usamif.com | Does not resolve. | PENDING (optional, same steps) |

## 3. Findings and fixes

### 3.1 Search and sharing

| # | Finding | Why it matters | Fix | Status |
|---|---|---|---|---|
| S1 | Every page reported the same canonical URL (`https://shv.usamif.com/`). A static canonical in `index.html` came before the per-page one. | Search engines could treat every page as a copy of Home. | Removed the static tag; `SEO.tsx` now defaults the canonical to the current route. | IMPLEMENTED, TESTED (unit test and crawl: each route reports its own canonical) |
| S2 | `/sitemap.xml` returned the app's HTML. | Search engines had no sitemap. | Added `frontend/public/sitemap.xml` and a `Sitemap:` line in `robots.txt`. | IMPLEMENTED, TESTED (preview returns 200 XML) |
| S3 | Social preview used the 512 px square icon. | Link previews on LinkedIn, X and WhatsApp looked empty. | New 1200 x 630 `og-image.png` with the SHV mark and headline. `og:image` width and height set. | IMPLEMENTED |
| S4 | Unknown URLs return HTTP 200 with the 404 page (single-page app). | Search engines may index error pages. | The 404, sign-in and sign-up pages now send `noindex, follow`. | IMPLEMENTED, TESTED |
| S5 | Lighthouse SEO was 92. | | Now 100 (mobile and desktop). | TESTED |

### 3.2 Accessibility

| # | Finding (axe rule or check) | Fix | Status |
|---|---|---|---|
| A1 | `select-name` (critical) on the startup form: labels were not linked to their fields. | Every field now has a linked label (`htmlFor`), `aria-invalid` and `aria-describedby` for errors; founder fields have screen-reader labels; the country picker is a labelled listbox with options. | IMPLEMENTED, TESTED |
| A2 | `label-content-name-mismatch` on the language button: its name did not include the visible "EN" or "ع". | The visible letters now start the accessible name. | IMPLEMENTED, TESTED |
| A3 | `link-in-text-block` on sign-in and sign-up: links inside sentences were only shown by color. | Links are underlined. | IMPLEMENTED, TESTED |
| A4 | `color-contrast` on the step numbers on Home. | Full-strength brand color. | IMPLEMENTED, TESTED |
| A5 | `region` on every page: decorative canvases sat outside landmarks. | Background layers are `aria-hidden`. | IMPLEMENTED, TESTED |
| A6 | No skip link. | "Skip to content" link, first in tab order, jumps to `<main id="main">`. | IMPLEMENTED |
| A7 | 15 to 20 touch targets under 24 px per page on mobile (footer links, legal links). | Footer links have padding; social and legal links are larger. Now 0 to 5 per page (remaining are inline links and checkboxes on sign-up). | IMPLEMENTED, TESTED |
| A8 | Form step changes did not move focus. | Focus moves to the new step's title; on a validation error, focus moves to the first field that needs attention; errors use `role="alert"`; the progress bar is a labelled `progressbar`. | IMPLEMENTED, TESTED (form test) |
| A9 | Old cursor hid the text caret in inputs. | New cursor shows the native caret in all text fields. | IMPLEMENTED, TESTED |

Result: axe reports 0 violations on all 114 page loads after the change. Before: 105 violations, 33 distinct rule and page pairs.

### 3.3 Arabic and right to left

| # | Finding | Fix | Status |
|---|---|---|---|
| R1 | Arabic text used whatever system font the device had. | IBM Plex Sans Arabic added to every font stack after the Latin font, so mixed lines use the right font for each script. | IMPLEMENTED, TESTED (screenshots) |
| R2 | Letter-spacing on eyebrows and uppercase labels pulled Arabic letters apart. | Letter-spacing is zero for Arabic. Arabic headings get a taller line height so dots are not clipped. | IMPLEMENTED, TESTED (screenshots) |
| R3 | Gateway track names showed "Gateway", "Paid", "Portfolio" in Arabic. | Translated. | IMPLEMENTED, TESTED (crawl) |
| R4 | Startup form sectors and option lists were English only in Arabic. | Labels translated; stored values stay English so the API and admin do not change. | IMPLEMENTED, TESTED |
| R5 | First load could show English layout, then flip to Arabic. Light-mode users saw a dark flash. | A small script in `index.html` applies the saved language, direction and theme before first paint. | IMPLEMENTED |
| R6 | On phones the saved light theme was not applied until the menu was opened (the toggle lives in the closed menu). | Fixed by R5. | IMPLEMENTED |
| R7 | Event titles and descriptions on `/events` are English only. They come from the database. | Owner can fill the Arabic fields in the admin. | PENDING (content) |

### 3.4 Content and honesty

| # | Finding | Status |
|---|---|---|
| C1 | `/events` shows four events from an old seed (created 2026-03-21): "SHV Portfolio Day" (Cohort 1 showcase, April 2025), "RAISE Summit 2025" (Dubai), "Cohort 2 Kick-Off" and "Ecosystem Partner Day". They imply past cohorts and partnerships that the rest of the site does not claim. | PENDING (owner: untick "Is published" on these four events in the admin, unless they are real) |
| C2 | Events are published by default when created (`Event.is_published` default true), unlike every other content type. | PENDING (recommend changing the default in a backend migration; not changed here to keep this a frontend-only release) |
| C3 | Stats, portfolio, team and articles only show confirmed items. | N/A (already correct) |
| C4 | The dashboard showed "no application yet" when loading failed. That told a founder their application did not exist. | IMPLEMENTED: a 404 shows the empty state; any other failure shows an error with a retry button. |

### 3.5 Speed

| # | Finding | Fix | Status |
|---|---|---|---|
| P1 | A 1 s intro screen blocked the whole app on every first visit, plus a 0.5 s fade. | Removed. A static SHV mark in `index.html` paints at once and is replaced when the app mounts. First paint on mobile: 2.7 s before, 2.3 s after (Lighthouse, simulated). | IMPLEMENTED, TESTED |
| P2 | The particle background ran 120 particles with an O(n squared) link pass on every frame, on phones too, and ignored reduced motion. | Particle count scales with screen area (36 on a phone). Reduced motion draws one still frame. | IMPLEMENTED |
| P3 | The waitlist form pulled the form library (37 kB gzip) into the first Home render. | Loaded after first paint, with a same-size placeholder. | IMPLEMENTED, TESTED |
| P4 | Route changes waited 0.3 s exit plus 0.5 s entry. | 0.22 s, and none with reduced motion. | IMPLEMENTED |
| P5 | The old cursor re-scanned the whole page and re-attached listeners on every DOM change. | New cursor uses one set of window listeners and only animates while moving. | IMPLEMENTED |
| P6 | Mobile Lighthouse performance: the old build scored 88 to 89, but its largest-paint element was the intro screen, which is removed from the page (Lighthouse lists no element for it). The real headline was never measured. The new build scores 76 to 82 with the real hero paragraph as the largest paint (about 4.1 s simulated on slow 4G). Desktop: 96 to 98. | PENDING: the next step is pre-rendering Home to static HTML at build time, see `quality/PERFORMANCE.md`. A quick experiment that painted the headline from `index.html` was tried and dropped: it did not move the simulated paint time and added layout shift. |

### 3.6 Production server

| # | Finding | Status |
|---|---|---|
| H1 | The live site sends no security headers on HTML (`X-Frame-Options`, `X-Content-Type-Options`, `Referrer-Policy`, `Strict-Transport-Security`, `Permissions-Policy`). `deploy/nginx.conf` in the repo has them, so the server's copy differs. In nginx, an `add_header` inside a `location` block drops the server-level ones. | PENDING (server: steps in `guides/DEPLOY_UPDATE.md`, section "Security headers") |
| H2 | The API documentation (`/api/docs/`, `/api/redoc/`, `/api/schema/`) is public. | PENDING (decision: keep public or limit to staff) |
| H3 | Served over HTTP/1.1. HTTP/2 would cut connection overhead for the many small chunks. | PENDING (server: add `http2 on;` to the HTTPS server block, see `guides/DEPLOY_UPDATE.md`) |
| H4 | Assets are served gzip with a one-year immutable cache. | N/A (correct) |

### 3.7 Interface and interaction

| # | Finding | Fix | Status |
|---|---|---|---|
| U1 | The cursor was a dot and a circle that hid the native cursor everywhere, including text fields, and did not respect reduced motion. | New SHV cursor: a precise dot and a small diamond (the logo's shape) with states for link, button, card, drag, text, disabled and busy. Desktop mouse only. See `ui/CURSOR.md`. | IMPLEMENTED, TESTED |
| U2 | Inner pages had a flat header and flat cards. | Page headers get the warm glow and a faint SHV diamond. Cards across Gateway, Cohorts, Vendors, Network, Solutions, Games, About, Portfolio, Events and Insights share hover lift and a CSS-only scroll entry. | IMPLEMENTED, TESTED (screenshots) |
| U3 | No call to action at the end of inner pages. | Footer starts with a "Ready to build with SHV?" card with the startup and vendor actions, on every page. | IMPLEMENTED |
| U4 | The navbar's active line jumped between items. | The line slides to the active item. | IMPLEMENTED |
| U5 | The mobile menu was one flat list with no Apply button. | Main and secondary sections are separated, items slide in, and a full-width Apply button sits at the end. | IMPLEMENTED, TESTED (screenshot) |
| U6 | The apply page did not say what to expect. | Three short facts above the tabs: five steps, the startup form saves on the device, the reply comes by email. | IMPLEMENTED |
| U7 | After sending an application there was no next step. | Success screen links to "Track your application" (signed in) or "Create an account" and to Cohorts. | IMPLEMENTED |
| U8 | Startup form leftovers from an old cyan and purple theme (glows, confetti). | Brand orange. | IMPLEMENTED |
| U9 | Step buttons and Back had no type and could submit a parent form. | `type="button"` on all. | IMPLEMENTED |

### 3.8 Checked with nothing to fix

- No JavaScript errors on any route (114 loads).
- No horizontal overflow at 1280, 768 or 390 px, either language.
- Exactly one h1 on every page.
- Images all have `alt`.
- Applications are only shown as sent after the API confirms; failures show the server's message in a toast.

## 4. Opportunities not done in this change

Ranked by value for SHV. None needs new claims.

1. **Pre-render Home and the main public pages at build time** (static HTML per route). Fixes the mobile paint time and lets crawlers read content without JavaScript.
2. **Self-host fonts** with only the weights in use and `preload` for the two Latin files. Saves a third-party connection.
3. **Program detail pages** (`/gateway/:program`) once programs are published in the admin. Today the programs list is empty, so a detail page would have nothing to show.
4. **Application status timeline in the dashboard** using the existing status values (submitted, under review, interview, accepted, declined) and the dates the backend stores.
5. **Arabic event content** and an "Arabic missing" marker in the admin list views.
6. **Search across Insights** once there are enough articles to need it.
7. **Error reporting** (for example Sentry) so failed form sends are visible to the team.

## 5. Owner actions

| Action | Where |
|---|---|
| Unpublish the four seeded events, or confirm they are real | Admin, Events |
| Add DNS for shv.usamif.co (and www if wanted) | Domain registrar |
| Restore security headers on the server | `guides/DEPLOY_UPDATE.md` |
| Decide if API docs stay public | Tell the developer |
| Deploy this change | `guides/DEPLOY_UPDATE.md`, frontend-only block |
