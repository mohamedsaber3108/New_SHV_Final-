# Accessibility

Target: WCAG 2.2 AA.

## Current result

axe-core 4.14.1 on 19 routes x English and Arabic x 1280 and 390 px: **0 violations** (2026-12-14, local build of `shv/transform`). Lighthouse accessibility: 100 (Home, mobile and desktop).

## What is in place

| Area | How |
|---|---|
| Skip link | First focusable element, "Skip to content", targets `<main id="main">` (`Layout.tsx`) |
| Landmarks | One `nav` with a label, one `main`, one `footer`. Decorative backgrounds are `aria-hidden`. |
| Headings | One h1 per page, sections h2, cards h3 |
| Focus | Visible ring on every link, button and field (`focus-visible:ring-2 ring-ring`) |
| Forms | Linked labels, `aria-invalid`, `aria-describedby` to the error, `role="alert"` errors, focus to first error, focus to the new step title |
| Custom controls | Sector and offering chips are toggle buttons (`aria-pressed`) in labelled groups; the country picker is a labelled button plus `listbox` with `option`s and closes on Escape |
| Menus and dialogs | Radix primitives: focus trap, Escape, focus return |
| Motion | Everything respects `prefers-reduced-motion`. See `ui/MOTION.md`. |
| Cursor | Never hides the text caret; off for touch and high contrast. See `ui/CURSOR.md`. |
| Language | `<html lang dir>` follows the chosen language; the language button's name starts with its visible text |
| Touch targets | Footer and legal links have padding to reach 24 px or more |
| Links in text | Underlined, not color only |

## How to check

```
cd frontend && npm test
```

For a full scan, use the crawl script described in `quality/TESTING.md`.

## Known gaps

- None for touch targets: every control is at least 24 px (checked at 390 px on Home, Vendors, Sign-up, Sign-in, Apply; the skip link is hidden until focused).
- Event content in Arabic depends on the admin filling the Arabic fields.
