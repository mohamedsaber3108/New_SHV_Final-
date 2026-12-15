# SHV docs

Start here: [SHV_COMPLETE_DISCOVERY_AND_AUDIT.md](SHV_COMPLETE_DISCOVERY_AND_AUDIT.md) (what was found, what was fixed, what is pending) and [CHANGELOG.md](CHANGELOG.md).

| Area | Doc |
|---|---|
| Routes and pages | [ROUTES.md](ROUTES.md) |
| API | [API.md](API.md) |
| Brand and logo | [ui/BRAND.md](ui/BRAND.md) |
| Design system and components | [ui/DESIGN_SYSTEM.md](ui/DESIGN_SYSTEM.md) |
| Typography (Latin and Arabic) | [ui/TYPOGRAPHY.md](ui/TYPOGRAPHY.md) |
| Motion | [ui/MOTION.md](ui/MOTION.md) |
| Cursor | [ui/CURSOR.md](ui/CURSOR.md) |
| Landing review (first pass) | [ui/LANDING_REVIEW.md](ui/LANDING_REVIEW.md) |
| Localization and RTL | [guides/LOCALIZATION.md](guides/LOCALIZATION.md) |
| Application workflows | [guides/APPLICATION_FLOWS.md](guides/APPLICATION_FLOWS.md) |
| Sign-in, sign-up, password reset | [guides/AUTH.md](guides/AUTH.md) |
| Dashboard | [guides/DASHBOARD.md](guides/DASHBOARD.md) |
| Content pages | [ui/PAGES.md](ui/PAGES.md) |
| Admin guide (English, Arabic) | [guides/ADMIN_GUIDE.md](guides/ADMIN_GUIDE.md), [guides/ADMIN_GUIDE.ar.md](guides/ADMIN_GUIDE.ar.md) |
| Development | [guides/DEVELOPMENT.md](guides/DEVELOPMENT.md) |
| Deployment, rollback, server fixes | [guides/DEPLOY_UPDATE.md](guides/DEPLOY_UPDATE.md) |
| Accessibility | [quality/ACCESSIBILITY.md](quality/ACCESSIBILITY.md) |
| SEO | [quality/SEO.md](quality/SEO.md) |
| Performance | [quality/PERFORMANCE.md](quality/PERFORMANCE.md) |
| Testing | [quality/TESTING.md](quality/TESTING.md) |

Older planning docs live in `/content` (positioning, sitemap, models) and `/deploy` (first deploy plan).

## Libraries

No new runtime library was added. Everything uses what the app already ships:

| Need | Library in `frontend/package.json` |
|---|---|
| Entry, layout and gesture animation | `framer-motion` |
| Scroll-linked card entries | CSS scroll timelines (no library) |
| Icons | `lucide-react` |
| Utility CSS and keyframes | `tailwindcss`, `tailwindcss-animate` |
| 3D globe in the hero | `three`, `@react-three/fiber`, `@react-three/drei` (lazy, desktop only) |
| UI primitives | `@radix-ui/*` through `src/components/ui` (shadcn) |
| Forms | `react-hook-form`, `zod` |

Why GSAP, Lottie, Rive and the copy-in effect libraries were not added: [ui/MOTION.md](ui/MOTION.md#libraries-considered).

Adding a library: follow the 7-day rule in [guides/DEVELOPMENT.md](guides/DEVELOPMENT.md#adding-a-dependency).
