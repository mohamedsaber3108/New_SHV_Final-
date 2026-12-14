# SHV docs

| Doc | For | What it covers |
|---|---|---|
| [ui/DESIGN_SYSTEM.md](ui/DESIGN_SYSTEM.md) | Developers, designers | Colors, type, spacing, cards, buttons, the SHV mark |
| [ui/MOTION.md](ui/MOTION.md) | Developers | Every animation, its timing, and the reduced-motion rule |
| [ui/LANDING_REVIEW.md](ui/LANDING_REVIEW.md) | Owner, developers | Review of the live landing page and what changed |
| [guides/ADMIN_GUIDE.md](guides/ADMIN_GUIDE.md) | Owner, content team | How to change site content from the admin (English) |
| [guides/ADMIN_GUIDE.ar.md](guides/ADMIN_GUIDE.ar.md) | Owner, content team | The same guide in Arabic |
| [guides/DEVELOPMENT.md](guides/DEVELOPMENT.md) | Developers | Local setup, checks before a PR, adding a string, adding a page |
| [guides/DEPLOY_UPDATE.md](guides/DEPLOY_UPDATE.md) | Server operator | Updating shv.usamif.com from the `final` repo, and rollback |

Older planning docs live in `/content` (positioning, sitemap, models) and `/deploy` (first deploy plan).

## Libraries

No new runtime library was added for the UI work. Everything uses what the app already ships:

| Need | Library already in `frontend/package.json` |
|---|---|
| Scroll and entry animation | `framer-motion` |
| Icons | `lucide-react` |
| Utility CSS and keyframes | `tailwindcss`, `tailwindcss-animate` |
| 3D globe in the hero | `three`, `@react-three/fiber`, `@react-three/drei` (lazy, desktop only) |
| UI primitives (dialogs, menus, tabs) | `@radix-ui/*` through `src/components/ui` |

Adding a library: follow the 7-day rule in [guides/DEVELOPMENT.md](guides/DEVELOPMENT.md#adding-a-dependency).
