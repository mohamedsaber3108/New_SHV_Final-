# Testing

## Automated (in the repo)

From `frontend/`:

| Command | What |
|---|---|
| `npx tsc --noEmit -p tsconfig.app.json` | Types |
| `npm run lint` | ESLint (0 errors required; warnings are tracked) |
| `npm test` | Vitest + Testing Library, 25 files, 154 tests |
| `npm run build` | Production build |

From `backend/`: `pytest`.

Key test files:

| File | Covers |
|---|---|
| `pages/HomePage.test.tsx` | Hero, no old claims, stats only when verified, cohort band and waitlist, vendor cards, hub labels, Games switch, Arabic |
| `pages/ApplyPage.test.tsx` | Tabs, deep links, full 5-step startup flow and the payload, Arabic |
| `components/forms/LeadForm.test.tsx` | Lead forms and validation |
| `i18n/arabicCoverage.test.tsx` | No English-only text on Arabic pages |
| `components/SEO.test.tsx` | Titles, descriptions, locale, canonical per route, social image, noindex |
| `components/CustomCursor.test.tsx` | Cursor states; off without a fine pointer |
| `components/Navbar.test.tsx` | Menu, active state, sheet |
| `routes.test.tsx` | Every route renders |
| `pages/LoginPage.test.tsx`, `SignupPage.test.tsx`, `ResetPasswordPage.test.tsx` | Linked labels, focus to first error, server error alert, password toggle, reset request and confirm, Arabic |
| `components/dashboard/DashboardApplication.test.tsx` | Timeline stage per status, error vs empty, Arabic |
| `pages/PagesStates.test.tsx` | Loading, empty and error states on content pages, JSON-LD, calendar file, 404 |
| `components/ThemeToggle.test.tsx` | Theme read after mount (pre-render safe) |

## Browser checks used for this release

These ran against a local production build and against the live site (read-only). The scripts are not in the repo; their method:

1. **Crawl**: Playwright opens each public route in English and Arabic at 1280, 768 and 390 px, scrolls to the bottom, and records page errors, failed requests, horizontal overflow, h1 count, English-only text on Arabic pages, touch targets under 24 px, canonical URL, and a full-page screenshot.
2. **axe-core** injected into each page at 1280 and 390 px.
3. **Lighthouse** on Home, mobile and desktop, three runs.
4. **Hydration**: every pre-rendered route is loaded twice in English and Arabic; any React hydration error (418, 421, 423, 425) fails the check.
5. **Cursor**: Playwright moves the mouse over a heading, a link, a button and an input and reads `data-state`; a touch context checks the cursor is absent.

Results for this release: `SHV_COMPLETE_DISCOVERY_AND_AUDIT.md` and `quality/PERFORMANCE.md`.

Tip: `html { scroll-behavior: smooth }` slows scripted scrolling. Use `window.scrollTo({ top, behavior: "instant" })` in Playwright before full-page screenshots.
