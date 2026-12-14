# Motion

## Rules

1. Motion explains something: an entry, a link between parts, a state change. No motion just to fill space.
2. Every animation stops for visitors with "reduce motion" turned on. Framer pieces use `useReducedMotion()`. CSS pieces are listed in the reduced-motion block at the end of the utilities layer in `frontend/src/index.css`.
3. Animate only `opacity` and `transform`. They are cheap and do not move the layout.
4. Content must never depend on an animation to be readable. Scroll reveals run `once`.
5. Keep page-load motion under 1.5 s in total.

## Catalogue

| Name | Where | How | Time |
|---|---|---|---|
| Hero words | `hero/HeroContent.tsx` | Each word rises and fades in | 0.3 s start, 0.06 s per word |
| Hero sub, CTAs, pillar chips | `hero/HeroContent.tsx` | Fade and rise | 0.9 s, 1.1 s, 1.35 s |
| Magnetic CTA | `hero/HeroContent.tsx` | Button follows the pointer up to 15 px | Spring |
| Hero aurora | `.hero-aurora` | Two warm radial glows drift | 18 s, alternate |
| Globe | `hero/HeroGlobe.tsx` | Slow turn, desktop only, lazy loaded | Continuous |
| Reveal | `motion/Reveal.tsx` | Fade and rise 18 px when it enters the view | 0.5 s, stagger 0.08 to 0.1 s |
| Card lift | `.card-lift` | Rises 4 px, warm border and shadow on hover | 0.3 s |
| Button press | `.btn-press` | Glow on hover, scale to 0.97 on press | 0.15 s |
| Stats counter | `hero/StatsBar.tsx` | Counts up from 0 when seen | 1.2 s |
| Network hub | `.hub-flow`, `.hub-node` | A light runs from SHV to each side, the label glows when it lands | 2.4 s loop, 0.6 s offset |
| SHV mark | `.shv-mark-ring`, `.shv-mark-core` | Ring turns, core pulses; ring speeds up on link hover | 12 s and 2.4 s |
| Page change | `PageTransition.tsx` | Fade between routes | Short |

Easing for entries: `[0.22, 1, 0.36, 1]` (fast out, soft land).

## Adding an animation

- Scroll entry: wrap the element in `<Reveal>` (`as="li"` inside lists). Pass `delay={i * 0.08}` for a stagger.
- Hover: add `card-lift` to cards and `btn-press` to buttons.
- New CSS keyframes: add them to the utilities layer in `index.css`, then add the class to the reduced-motion block.
- Test it with reduced motion on (Chrome DevTools, Rendering panel, "Emulate CSS prefers-reduced-motion").

## Screenshot tip

`html { scroll-behavior: smooth }` makes scripted `scrollTo` calls slow. In Playwright, scroll with `{ behavior: "instant" }` before a full-page shot, or reveals below the fold will not have fired yet.
