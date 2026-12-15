# SHV design system

Source of truth: `frontend/src/index.css` (tokens and utilities) and `frontend/tailwind.config.ts` (Tailwind names).
Always use the tokens. Never write a raw hex color in a component, except the two brand gradient stops in the SHV mark.

## Color tokens

| Token (Tailwind) | Dark | Light | Use |
|---|---|---|---|
| `background` | `#0A0A0A` | `#FAF8F5` | Page |
| `surface` | 8% gray | warm 95% | Alternate section band (`<Section tone="surface">`) |
| `card` | 7% gray | white | Cards, forms |
| `foreground` | warm 95% | warm 12% | Headings, body |
| `text-secondary` | warm 58% | warm 42% | Supporting text |
| `primary` | orange `hsl(27 87% 54%)` | `hsl(27 87% 46%)` | CTAs, eyebrows, icons, focus ring |
| `secondary` | red-orange `hsl(12 72% 48%)` | `hsl(12 72% 40%)` | Second glow color only |
| `border` | warm 50% at 10% | warm 40% at 10% | All borders |

Brand gradient (logo, `.text-gradient`): `#F0A23B` to `#D9512B`.

Theme: dark is default. Light is the `.light` class on `<html>`, set by `ThemeToggle`.

## Type

| Role | Font | Classes |
|---|---|---|
| Display (h1, h2, h3) | Space Grotesk, then IBM Plex Sans Arabic | `font-display font-bold` |
| Body | Inter, then IBM Plex Sans Arabic | `font-body` |
| Eyebrow, numbers, small labels | JetBrains Mono, then IBM Plex Sans Arabic | `font-mono text-[11px] uppercase tracking-[0.3em] text-primary/80` |

Full rules, including Arabic: `TYPOGRAPHY.md`.

Sizes: hero h1 `text-[38px]` to `lg:text-[64px]`; page h1 `text-4xl md:text-6xl` (`PageHero`); section h2 `text-3xl md:text-4xl` (`SectionHeader`); card h3 `text-lg` or `text-xl`.

One h1 per page. Sections use h2. Cards use h3.

## Layout

- Container: `container mx-auto px-6`, max 1400 px.
- Section rhythm: `py-16 md:py-24`, from `<Section>`.
- Alternate bands: base, surface, base, surface. This gives the page visible chapters.
- Grids: 1 column on mobile, 2 at `sm`, 3 or 4 at `md`/`lg`. Gaps of `gap-4` (cards) or `gap-6` (steps).

## Components

| Piece | File | Notes |
|---|---|---|
| Section | `components/sections/Section.tsx` | Spacing and band tone |
| Section header | `components/sections/SectionHeader.tsx` | Eyebrow, h2, optional subtitle |
| Page hero | `components/sections/PageHero.tsx` | The h1 of inner pages. No animation on purpose. |
| CTA link | `CtaLink` in `PageHero.tsx` | `primary` (filled) or `outline`. Has `btn-press`. |
| Reveal | `components/motion/Reveal.tsx` | Scroll entry animation. See MOTION.md. |
| Steps | `components/gateway/HowItWorks.tsx` | Icon, number, title, body. Joined by a line on desktop. |
| Network hub | `components/sections/NetworkHub.tsx` | Decorative picture. Screen readers get a list. |
| SHV mark | `components/ShvMark.tsx` | Animated logo. Use `size` prop. See `BRAND.md`. |
| Cursor | `components/CustomCursor.tsx` | Desktop mouse only. See `CURSOR.md`. |
| Footer CTA | `components/Footer.tsx` | Startup and vendor actions on every page |
| Skip link | `components/Layout.tsx` | First focusable element |
| Form fields | `TextInput`, `TextArea`, `SelectDropdown`, `SearchableDropdown` in `apply/StartupApplication.tsx` | Pass `label`, `required`, `error`; linking is automatic |
| UI primitives | `components/ui/*` (shadcn on Radix) | Dialog, sheet, dropdown, tabs, accordion, toast, tooltip |

### Cards

`rounded-2xl border border-border bg-card p-5` (or `p-6`) plus `card-lift` for hover and `scroll-rise` for the scroll entry on inner pages.
Icon chip inside a card: `h-10 w-10 rounded-lg bg-primary/10 text-primary`.

### Buttons

- Primary: `rounded-lg bg-primary px-6 py-3 text-sm font-medium text-primary-foreground btn-press`.
- Outline: `rounded-lg border border-primary/40 px-6 py-3 text-sm text-primary hover:bg-primary/10 btn-press`.
- Every link and button keeps the focus ring: `focus-visible:ring-2 focus-visible:ring-ring`.

## Right to left (Arabic)

- `<html dir="rtl">` is set by the i18n provider. Use logical classes: `ms-`, `me-`, `ps-`, `pe-`, `border-e`, `start-`, `end-`.
- Flip direction icons with `rtl:-scale-x-100` (see `Arrow` in `HomeBands.tsx`).
- Absolute art (globe, hub) is decorative and may stay unflipped. Its text labels are HTML, so they keep Arabic shaping.

## Content rule

Show nothing that is not confirmed. Stats show only when `verified` and non-zero. Portfolio, team and articles show only when `is_published` is ticked in the admin. No logos of partners without written OK.
