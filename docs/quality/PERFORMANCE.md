# Performance

## Measured (2026-12-14)

Lighthouse 13.7.0, local `vite preview` of the production build, same machine. Mobile = Lighthouse default (simulated slow 4G, 4x CPU slow-down).

| Build | Mobile perf | FCP | LCP | TBT | CLS | Desktop perf |
|---|---|---|---|---|---|---|
| Live before (`90cded8`) | 88 to 89 | 2.7 s | 2.9 s * | 170 to 210 ms | 0 | 98 |
| This change | 76 to 82 | 2.3 s | 4.0 to 4.3 s | 170 to 290 ms | 0 | 96 to 98 |

\* The old largest paint was the intro screen ("SHV" in large letters), which is then removed from the page; Lighthouse lists no element for it. That intro also held the whole site back for 1.5 s. The new number is the real hero paragraph. So the old score measured the splash, not the content.

Accessibility 100, best practices 96, SEO 100 on both.

## What was done

- Removed the blocking intro (1 s plus 0.5 s fade on every first visit).
- Static SHV mark in `index.html` paints with the HTML; React replaces it.
- Saved theme and language applied before paint (no repaint, no direction flip).
- Hero paragraph visible at first paint; only a soft rise, no fade from zero.
- The waitlist form and its form library (37 kB gzip) load after first paint.
- Particle background: count scales with screen area; one still frame for reduced motion.
- Shorter route transitions (0.22 s).
- Cursor work only while the mouse moves; desktop only.
- Scroll reveals on inner pages are CSS scroll timelines: no JavaScript.
- Three.js globe stays lazy and desktop-only (796 kB, never loaded on phones).

Tried and dropped: painting the real headline from `index.html` before the app loads. It did not change the simulated LCP and caused layout shift (CLS 0.29 in one run).

## Biggest remaining costs

| Cost | Size (gzip) | Idea |
|---|---|---|
| `vendor-react` | 70 kB | Unavoidable with React 18 |
| Main `index` chunk | 85 kB | Split rarely used shell parts (toasts, offline banner, cookie banner) into lazy chunks |
| `vendor-motion` (framer-motion) | 42 kB | Use `LazyMotion` with `domAnimation` and the `m` component |
| `vendor-data` (axios, react-query) | 33 kB | Swap axios for `fetch` in public calls |
| Google Fonts | 4 files, about 120 kB on first visit | Self-host, subset, preload the two Latin files |

**Highest value next step:** pre-render the public pages to static HTML at build time (for example `vite-plugin-ssg` style or a small Playwright script that saves each route's HTML into `dist`). The hero then paints with the HTML, which fixes mobile LCP and helps crawlers.

## How to measure

```
npm run build
npx vite preview --host 127.0.0.1 --port 4173
npx lighthouse http://127.0.0.1:4173/ --only-categories=performance
```

Run three times and report the range; mobile scores move by 5 or more between runs.
