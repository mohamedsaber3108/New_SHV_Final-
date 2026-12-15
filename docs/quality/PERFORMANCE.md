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

## Build-time pre-render (2026-12-15)

`npm run build` now runs `vite build` and then `scripts/prerender.mjs`. No browser is used; it is Node only.

How it works:
1. The script builds `src/entry-server.tsx` with `vite build --ssr` into `dist-ssr/` (deleted afterwards).
2. For each route it calls `render(url)`: `react-dom/server` renders the real app (`StaticRouter`, English, no API calls: queries show their loading state) and react-helmet-async returns that page's `<title>`, description, canonical and Open Graph tags.
3. It writes the result into the built `index.html` template: `dist/index.html` for `/`, `dist/<route>/index.html` for the others (`/gateway /cohorts /vendors /network /solutions /games /about /portfolio /insights /events /apply /terms /privacy`). The root element carries `data-prerendered="<route>"`.
4. It always writes `dist/spa.html`, the untouched SPA shell, first. Unknown routes (login, dashboard, 404) use it.
5. If anything fails, it logs `[prerender] WARNING ...`, leaves the normal SPA output in place, and the build still succeeds. Pages are written only after all routes rendered.

In the browser (`src/main.tsx`):
- English visitors on a pre-rendered route with no query string: the page chunk is loaded first, then `hydrateRoot` attaches to the existing HTML.
- Arabic visitors, reduced-motion visitors, other routes, or URLs with a query string: a small script in `index.html` removes the pre-rendered markup before paint, and `createRoot` renders from scratch as before. No flash of English for Arabic readers.
- While hydrating, `PageTransition` skips its fade-in (`src/lib/hydration.ts`), otherwise it would hide the pre-rendered page.

Pages that wait for API data (portfolio, insights, events) pre-render their empty shell with their own head tags. Their content still appears when the data arrives.

SSR guards added outside the owned files: `components/ThemeToggle.tsx` (starts dark, reads the saved theme after mount; the `light` class on `<html>` is still set before paint by `index.html`), `components/PageTransition.tsx` (no initial fade while hydrating), `components/sections/HomeBands.tsx` (waitlist form placeholder until mounted).

### nginx

`deploy/nginx.conf` already had `try_files $uri $uri/ /index.html`, so `/gateway` was already served from `dist/gateway/index.html` through `$uri/` (an internal redirect, no 301). The only change: the fallback is now `/spa.html` so unknown routes do not receive the pre-rendered home page. The build always writes `spa.html`; deploy the whole `dist/` folder. Not tested against a real nginx (none on the build host); a Node server with the same try_files rules was used.

### Before and after (Lighthouse 12, mobile preset, simulated slow 4G, same static server with gzip, 3 runs; host was busy, so runs vary)

| Run | Before: perf / FCP / LCP / TBT | After: perf / FCP / LCP / TBT |
|---|---|---|
| Mobile 1 | 82 / 2.5 s / 3.7 s / 220 ms | 81 / 3.6 s / 3.6 s / 130 ms |
| Mobile 2 | 69 / 2.5 s / 4.3 s / 510 ms | 83 / 2.7 s / 2.7 s / 360 ms |
| Mobile 3 | 64 / 2.5 s / 4.4 s / 690 ms | 79 / 3.6 s / 3.6 s / 170 ms |
| Desktop | 93 / 0.5 s / 1.3 s / 140 ms | 98 / 0.7 s / 0.7 s / 110 ms |

Reading: median mobile LCP 4.3 s to 3.6 s (best run 2.7 s), median score 69 to 81. LCP now equals FCP: the hero paragraph is in the HTML. FCP itself did not improve (the old spinner counted as first paint at 2.5 s); it is bound by the render-blocking stylesheet. CLS went from 0 to 0.036 (headline reflows when the web font arrives); still "good" (under 0.1). An earlier run on a different static server without gzip was much worse, so compare only runs from the same server.

Hydration was checked in Chromium for all 14 routes (English, Arabic, saved light theme): no hydration errors. One known race: if an API response lands before the page boundary finishes hydrating, React re-renders that boundary on the client (output stays correct, one console message).

## Biggest remaining costs

| Cost | Size (gzip) | Idea |
|---|---|---|
| `vendor-react` | 70 kB | Unavoidable with React 18 |
| Main `index` chunk | 85 kB | Split rarely used shell parts (toasts, offline banner, cookie banner) into lazy chunks |
| `vendor-motion` (framer-motion) | 42 kB | Use `LazyMotion` with `domAnimation` and the `m` component |
| `vendor-data` (axios, react-query) | 33 kB | Swap axios for `fetch` in public calls |
| Google Fonts | 4 files, about 120 kB on first visit | Self-host, subset, preload the two Latin files |

**Next steps:** inline the critical CSS (FCP is now bound by the 15 kB gzip stylesheet plus connection setup on the simulated 4G link) and self-host the fonts (the headline reflows when Space Grotesk arrives, CLS 0.036).

## How to measure

```
npm run build
npx vite preview --host 127.0.0.1 --port 4173
npx lighthouse http://127.0.0.1:4173/ --only-categories=performance
```

Run three times and report the range; mobile scores move by 5 or more between runs.

## Final numbers on the merged `shv/finish` head (2026-12-15)

Same method (local `vite preview` of the production build with pre-render, Lighthouse 13.7.0, 3 mobile runs, 1 desktop). Includes self-hosted fonts and the hydration fix.

| Run | Perf | FCP | LCP | TBT | CLS |
|---|---|---|---|---|---|
| Mobile 1 | 87 | 3.1 s | 3.1 s | 90 ms | 0.001 |
| Mobile 2 | 85 | 2.9 s | 2.9 s | 260 ms | 0.036 |
| Mobile 3 | 87 | 3.1 s | 3.1 s | 80 ms | 0.001 |
| Desktop | 98 | 0.6 s | 0.6 s | 100 ms | 0 |

Accessibility 100, best practices 96, SEO 100.

## Inline CSS on pre-rendered pages (2026-12-15)

`scripts/prerender.mjs` puts the app stylesheet inside a `<style>` tag in each pre-rendered page, so the content paints without waiting for the CSS file. `spa.html` (sign-in, dashboard, 404) keeps the normal cached `<link>`. Cost: each pre-rendered HTML is about 23 kB gzip instead of about 2 kB.

Interleaved A/B, same build, same moment, 3 mobile runs each (host load 13 to 21, so absolute numbers are noisy; the comparison is fair):

| Run | Inline: perf / FCP | Link: perf / FCP |
|---|---|---|
| 1 | 87 / 3.0 s | 81 / 3.4 s |
| 2 | 88 / 3.0 s | 73 / 3.4 s |
| 3 | 76 / 3.4 s | 62 / 3.6 s |

## LazyMotion (2026-12-15)

All motion components now use `m.*` inside one `<LazyMotion features={domAnimation}>` (in `AppProviders`, `src/App.tsx`). The navbar's active line is a CSS transition instead of a `layoutId` animation, because layout animation needs the larger feature set.

| Chunk | Before (gzip) | After (gzip) |
|---|---|---|
| `vendor-motion` | 41.3 kB | 28.0 kB |

Lighthouse could not be measured cleanly for this change: the host load average was 13 to 21 on 8 cores from other work. Mobile runs gave 75, 84 and 86 (LCP 2.9 to 3.4 s), in line with the previous numbers. The byte saving is exact.
