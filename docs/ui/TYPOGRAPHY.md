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

Self-hosted in `frontend/public/fonts/` (copies of the Google Fonts files, SIL Open Font License), described by `public/fonts/fonts.css`. Subsets: latin, latin-ext, arabic. Inter and Space Grotesk are variable fonts, so one file covers every weight. The two Latin files the first screen needs are preloaded in `index.html`; the stylesheet loads without blocking paint (`media="print"` then `onload`), `font-display: swap`. Each file has a `unicode-range`, so English-only visits never download the Arabic files and Arabic-only text never downloads Latin ones it does not use.

No request goes to Google, so no visitor IP is shared with a third party and no extra connection is opened.

File names are not hashed. If a font file is replaced, give it a new name so browsers do not keep the cached copy (nginx caches `/fonts/` for a year).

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
