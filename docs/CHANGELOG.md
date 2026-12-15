# Changelog

## 2026-12-15: Finish pass (`shv/finish`)

Frontend and docs. No migration, no backend change, no new dependency.

- Build-time pre-render of 14 public pages; English visitors hydrate, Arabic and reduced-motion visitors render fresh. Mobile Lighthouse 85 to 87, LCP about 3 s (was about 4.1 s). Hydration error 421 on Home fixed.
- Self-hosted fonts.
- Sign-in and sign-up redesign; new password reset page (link hidden until email works).
- Dashboard: honest status timeline, loading, empty and error states, mobile tabs, accessible settings.
- Content pages: loading, empty and error states, Insights reading time and JSON-LD, Events calendar file, new 404.
- Content API failures show errors with retry instead of empty lists.
- Legal pages `noindex` while placeholder. Arabic apply track names.
- Docs: `guides/AUTH.md`, `guides/DASHBOARD.md`, `ui/PAGES.md`; updated audit, routes, typography, performance, testing, deploy.

## 2026-12-14: Site-wide transformation (`shv/transform`)

Frontend only. No migration, no backend change, no new runtime dependency.

**Search and sharing**
- Fixed: every page reported Home as its canonical URL.
- Added `sitemap.xml`, `Sitemap:` in robots, 1200 x 630 social image, `noindex` on 404, sign-in and sign-up.

**Accessibility** (axe: 105 violations to 0)
- Startup form: linked labels, error linking, focus to first error and to each new step, labelled listbox for country, labelled progress bar.
- Language button name matches its visible text. Underlined in-text links. Skip link. Decorative layers hidden from assistive tech. Larger footer touch targets.

**Arabic**
- IBM Plex Sans Arabic in every font stack. No letter-spacing and taller lines for Arabic.
- Translated Gateway track names, startup sectors and option labels.
- Language, direction and theme applied before first paint (also fixes light mode on phones).

**Cursor**
- New SHV cursor: dot plus diamond, with link, button, card, drag, text, disabled, busy and pressed states. Desktop mouse only; native caret in text fields; off for touch, high contrast; no lag with reduced motion.

**Interface**
- Inner page headers: warm glow and SHV diamond outline. Cards share hover lift and CSS scroll entry.
- Footer call to action on every page. Sliding navbar active line. Mobile menu grouped, animated, with a full-width Apply button.
- Apply page: "what to expect" facts. Success screen with next steps. Draft note. Brand colors replace old cyan and purple leftovers.
- Dashboard: loading failures show an error and retry instead of "no application".
- Sign-up: the unfinished "Continue with Google" button (which showed a developer alert) is hidden behind `VITE_FEATURE_GOOGLE_AUTH`, and its text is translated.

**Speed**
- Removed the 1.5 s blocking intro. Static SHV mark paints with the HTML.
- Waitlist form and its form library load after first paint. Particle count scales with screen; still frame for reduced motion. Shorter route transitions.

**Docs**
- New: `SHV_COMPLETE_DISCOVERY_AND_AUDIT.md`, `ROUTES.md`, `API.md`, `ui/BRAND.md`, `ui/TYPOGRAPHY.md`, `ui/CURSOR.md`, `guides/LOCALIZATION.md`, `guides/APPLICATION_FLOWS.md`, `quality/ACCESSIBILITY.md`, `quality/SEO.md`, `quality/PERFORMANCE.md`, `quality/TESTING.md`, this changelog.
- Updated: `ui/DESIGN_SYSTEM.md`, `ui/MOTION.md`, `ui/LANDING_REVIEW.md`, `guides/DEPLOY_UPDATE.md` (security headers, HTTP/2, second domain).

## 2026-12-14: Landing polish (PR #3, `90cded8`)

Vendor service cards, network hub, step icons, hero chips and glow, shared Reveal, card-lift and btn-press, first docs set.

## 2026-12-14: Animated logo (PR #2, `bf1ddec`)

Animated SHV mark and favicon set; canonical domain shv.usamif.com.

## Gateway relaunch (PR #1, `cfe2e1c`)

Gateway, Cohorts, Vendors, Network, Solutions and Games pages; leads endpoint; CMS and admin; English and Arabic.
