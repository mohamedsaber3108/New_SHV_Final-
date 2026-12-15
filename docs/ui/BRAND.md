# Brand

## The SHV mark

A diamond outline (the ring) around a smaller solid diamond (the core), filled with the brand gradient `#F0A23B` to `#D9512B`, top left to bottom right.

| File | Use |
|---|---|
| `frontend/src/components/ShvMark.tsx` | In the app (navbar, footer, sign-in, network hub). Prop `size` in px. |
| `frontend/public/favicon.svg` | Browser tab (animates in browsers that support SVG animation) |
| `frontend/public/favicon.ico` | Fallback, 16 to 256 px |
| `frontend/public/apple-touch-icon.png` | iOS home screen, 180 px |
| `frontend/public/icon-512.png` | App icon, 512 px |
| `frontend/public/og-image.png` | Link previews, 1200 x 630 |
| `index.html` boot shell | First paint before the app loads |

Motion: the ring turns once every 12 s and the core pulses every 2.4 s. On link hover the ring speeds up to 3 s. Both stop with reduced motion.

Rules:
- Keep the proportions: core is about half the ring's width; ring stroke is about 8% of the size.
- Do not recolor, stretch, add shadows, or put the mark on a busy photo.
- Minimum size: 16 px.
- The word "SHV" next to the mark is Space Grotesk Bold. "Start Hub Ventures" is the full name; it always stays in English, also on Arabic pages (`dir="ltr"` on the lockup).

The same diamond shape is reused on purpose: in the cursor, the page header decoration, the network hub centre and the boot shell. It is the brand's one graphic idea.

## Color

Brand orange `hsl(27 87% 54%)` (dark) and `hsl(27 87% 46%)` (light), red-orange `hsl(12 72% 48%)` for the second glow. Near-black `#0A0A0A` and warm off-white `#FAF8F5`. All tokens: `DESIGN_SYSTEM.md`.

## Voice

Plain and specific. Say what SHV does, not how big it is. No numbers, logos or partner names on the site until they are confirmed in the admin. Arabic copy is Egyptian Arabic, short and direct.

## Social preview

`og-image.png` shows the mark, "SHV", "Start Hub Ventures", the English headline and the domain on the dark background with the warm glow. Regenerate it if the headline changes: the source HTML is in `docs/ui/og-image.html`.
