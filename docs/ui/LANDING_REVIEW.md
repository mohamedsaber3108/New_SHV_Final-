# Landing page review (2026-12-14)

Reviewed: https://shv.usamif.com/ at commit `bf1ddec`, in a browser, Arabic and English, 1280 px and 390 px, dark and light.
Labels: OBSERVED = seen or measured; INFERRED = reasoned from code.

## Findings and fixes

| # | Finding | Type | Fix in this change |
|---|---|---|---|
| 1 | Vendor band was one heading, one button and a dot-separated line. The four services read as a footnote. | OBSERVED | Four service cards with icons and one-line bodies (`VendorBand`). |
| 2 | Network band was a heading and a button with half the band empty. | OBSERVED | Animated hub picture: SHV in the middle, vendors, partners, sub-distributors and startups around it (`NetworkHub`). |
| 3 | How-it-works cards had a plain number circle. No sense of a path. | OBSERVED | Icon per step, `01 02 03` labels, a line joining the steps on desktop, hover lift. |
| 4 | Hero had no supporting detail under the CTAs. | OBSERVED | Three chips: Programs, Implementation, Cohorts. Describes the offer, not a claim. |
| 5 | Hero background was flat black behind the text half. | OBSERVED | Slow warm aurora glow (`.hero-aurora`). |
| 6 | Hero headline waited 0.3 s before the first word moved. | INFERRED from code | First word starts at 0.05 s. |
| 7 | Final "first cohort is forming" block looked like a normal section, so the page had no clear ending. | OBSERVED | Framed card with its own glow. |
| 8 | Buttons and cards gave no feedback on hover or press. | OBSERVED | `btn-press` and `card-lift` utilities. |
| 9 | Anchor links such as `/vendors#contact` could land under the fixed navbar. | INFERRED | `scroll-margin-top: 5rem` on every element with an id. |
| 10 | Cookie banner covers part of the hero on first visit. | OBSERVED | Not changed. It disappears after one click. |

Kept on purpose:
- No stats, logos or numbers until they are confirmed in the admin. The stats bar stays hidden while empty.
- Inner page heroes (`PageHero`) stay static so they read fast.

## Measured after the change

Lighthouse 13.7.0, local `vite preview`, same machine for both builds, mobile preset with 4x CPU slow-down.

| Build | Perf (mobile) | Perf (desktop) | Accessibility | Best practices | SEO | CLS |
|---|---|---|---|---|---|---|
| Live `bf1ddec` | 88 to 89 | not run | not run | not run | not run | not run |
| This change | 87 to 88 | 98 | 100 | 96 | 92 | 0 |

The mobile score is within one point of the live build. Correction (later the same day): both of these numbers measured the intro screen as the largest paint, not the page content. See `quality/PERFORMANCE.md`. The main cost on mobile is the JavaScript bundle before first paint (FCP 2.7 s in both builds), not the new animations.

Tests: 110 passed (one new test for the vendor cards, hub labels and hero chips). TypeScript clean. ESLint 0 errors.

## Next ideas (not done)

- Server-side render or pre-render the home page to cut mobile FCP.
- Real partner logos and stats once confirmed (admin: Stats, Partners).
- Short video or product shots for the vendor band.
