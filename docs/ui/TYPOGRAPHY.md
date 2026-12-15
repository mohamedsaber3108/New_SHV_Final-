# Typography

## Typefaces

| Role | Latin | Arabic | Tailwind |
|---|---|---|---|
| Display (h1 to h3, logo word) | Space Grotesk 400 to 700 | IBM Plex Sans Arabic 400 to 700 | `font-display` |
| Body, forms, buttons | Inter 300 to 600 | IBM Plex Sans Arabic | `font-body` |
| Eyebrows, step numbers, small codes | JetBrains Mono | IBM Plex Sans Arabic | `font-mono` |

Each stack lists the Latin font first and IBM Plex Sans Arabic second (`tailwind.config.ts`). The browser picks per character, so a line such as "Cohort 01 — الذكاء الاصطناعي" uses Space Grotesk for the Latin part and Plex for the Arabic part.

### Why these

- Space Grotesk and Inter were already the brand's fonts. Keeping them keeps the logo word and headings unchanged.
- Manrope, Plus Jakarta Sans and DM Sans were considered as a body font. Inter already covers the same ground (open shapes, many weights, good at small sizes), so changing it would add risk for no visible gain.
- IBM Plex Sans Arabic over Noto Sans Arabic: Plex has a similar geometric build to Space Grotesk and Inter, clear joins at small sizes, and four useful weights. Noto is a good fallback and is what many Android phones use by default.

### Loading

Google Fonts, one stylesheet, `display=swap`, loaded without blocking first paint (`media="print"` then `onload`). The Arabic files have their own `unicode-range`, so English-only visits never download them.

## Scale

| Use | Size | Line height |
|---|---|---|
| Home h1 | 38 px, 48 px (sm), 60 px (md), 64 px (lg) | 1.1 Latin, 1.35 Arabic |
| Page h1 (`PageHero`) | `text-4xl`, `md:text-6xl` | 1.1 Latin, 1.35 Arabic |
| Section h2 (`SectionHeader`) | `text-3xl`, `md:text-4xl` | tight Latin, 1.35 Arabic |
| Card h3 | `text-lg` or `text-xl` | default |
| Body | `text-base` (16 px), lead `md:text-lg` | 1.5 Latin, 1.7 Arabic |
| Small | `text-sm`, `text-xs` | |
| Eyebrow | 11 px mono, uppercase, `tracking-[0.3em]` | |

## Arabic rules (in `index.css`)

- **No letter-spacing.** Arabic letters join; spacing breaks words into pieces. Every `tracking-*` class and every `uppercase` element gets `letter-spacing: 0` under `:lang(ar)`.
- **More line height.** Body 1.7, headings 1.35, so dots and marks above and below letters are not clipped.
- **Mono becomes Plex.** There is no Arabic monospace that fits the brand, so mono text in Arabic uses Plex.
- Dates on Arabic pages use `Intl.DateTimeFormat("ar-EG")`, which writes Arabic-Indic digits (١٢). Other numbers in copy (step numbers, counters) use Western digits (12).
