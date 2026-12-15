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
| Boot mark | `index.html` | SHV ring turns until the app mounts | 1.6 s loop |
| Hero words | `hero/HeroContent.tsx` | Each word rises and fades in | 0.05 s start, 0.05 s per word |
| Hero sub | `hero/HeroContent.tsx` | Soft 12 px rise, fully visible from first paint (it is the largest text) | 0.15 s |
| Hero CTAs, pillar chips | `hero/HeroContent.tsx` | Rise and fade | 0.25 s, 0.45 s |
| Magnetic CTA | `hero/HeroContent.tsx` | Button follows the pointer up to 15 px | Spring |
| Hero aurora | `.hero-aurora` | Two warm radial glows drift | 18 s, alternate |
| Globe | `hero/HeroGlobe.tsx` | Slow turn, desktop only, lazy loaded | Continuous |
| Reveal | `motion/Reveal.tsx` | Fade and rise 18 px when it enters the view (Home) | 0.5 s, stagger 0.08 to 0.1 s |
| Scroll rise | `.scroll-rise` | CSS scroll timeline: cards rise 24 px as they enter (inner pages). No JavaScript; browsers without support show the card as is. | Tied to scroll |
| Page header glow | `PageHero.tsx` | `.hero-aurora` plus a faint SHV diamond outline | 18 s |
| Nav active line | `Navbar.tsx` | Slides to the active item (`layoutId`) | Spring |
| Mobile menu items | `Navbar.tsx` | Slide in from the reading side, 0.04 s apart | 0.25 s |
| Cursor | `CustomCursor.tsx` | Diamond eases to the dot and changes with the element under it. See `CURSOR.md`. | Per frame while moving |
| Card lift | `.card-lift` | Rises 4 px, warm border and shadow on hover | 0.3 s |
| Button press | `.btn-press` | Glow on hover, scale to 0.97 on press | 0.15 s |
| Stats counter | `hero/StatsBar.tsx` | Counts up from 0 when seen | 1.2 s |
| Network hub | `.hub-flow`, `.hub-node` | A light runs from SHV to each side, the label glows when it lands | 2.4 s loop, 0.6 s offset |
| SHV mark | `.shv-mark-ring`, `.shv-mark-core` | Ring turns, core pulses; ring speeds up on link hover | 12 s and 2.4 s |
| Page change | `PageTransition.tsx` | Fade and 8 px rise between routes; none with reduced motion | 0.22 s |
| Form steps | `StartupApplication.tsx` | Slide between steps; progress bar fills | 0.3 s, 0.4 s |

Easing for entries: `[0.22, 1, 0.36, 1]` (fast out, soft land).

## Adding an animation

- Scroll entry: on inner pages add `scroll-rise` (CSS only). On Home, wrap in `<Reveal>` (`as="li"` inside lists) with `delay={i * 0.08}` for a stagger.
- Hover: add `card-lift` to cards and `btn-press` to buttons.
- New CSS keyframes: add them to the utilities layer in `index.css`, then add the class to the reduced-motion block.
- Test it with reduced motion on (Chrome DevTools, Rendering panel, "Emulate CSS prefers-reduced-motion").

## Screenshot tip

`html { scroll-behavior: smooth }` makes scripted `scrollTo` calls slow. In Playwright, scroll with `{ behavior: "instant" }` before a full-page shot, or reveals below the fold will not have fired yet.

## Libraries considered

| Library | Decision |
|---|---|
| Motion (framer-motion) | Used. Already in the app; covers entries, layout animation and gestures. |
| CSS scroll timelines | Used for inner-page card entries: zero JavaScript. |
| GSAP and ScrollTrigger | Not added. Nothing on the site needs timeline scrubbing that Motion and CSS cannot do; it would add about 25 to 45 kB. |
| Lottie, Rive | Not added. No designed animation files exist yet; the brand motion is the SVG mark. |
| React Bits, Magic UI, Aceternity | Used as reference only. Their effects are copy-in components; the ones that fit (glow, hub, magnetic button) are built here with the brand tokens. |
