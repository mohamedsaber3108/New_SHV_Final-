# SHV progress

Updated: 2026-12-15 (overnight run). Live on https://shv.usamif.com: `30051c9` (checked: fonts.css 200, pre-rendered pages served).

Branches: features on `shv/<topic>`, merged into the integration branch `shv/overnight` after build + lint + tests. `shv/overnight` goes to `main` through one PR that the owner merges. Nothing is pushed to `main` directly.

## Overall: 100% of code tasks (26 of 26) tasks done; owner items listed separately)

## Checklist

### Earlier work (merged to main, live)

| # | Task | Status |
|---|---|---|
| 1 | Gateway relaunch spec, tasks 1 to 13 (47 sub-tasks, `.kiro/specs/shv-gateway-relaunch/tasks.md`) | ✅ |
| 2 | Remove fake content; admin controls the site | ✅ |
| 3 | First deploy to the server | ✅ |
| 4 | Animated SHV logo and favicon set | ✅ |
| 5 | Landing page polish and motion system | ✅ |
| 6 | Docs and guides (`docs/`) | ✅ |
| 7 | Full site audit (`docs/SHV_COMPLETE_DISCOVERY_AND_AUDIT.md`) | ✅ |
| 8 | SEO: per-page canonical, sitemap, social image, noindex | ✅ |
| 9 | Accessibility: 0 axe violations on all routes | ✅ |
| 10 | Arabic typography and RTL | ✅ |
| 11 | SHV cursor | ✅ |
| 12 | Startup application form | ✅ |
| 13 | Pre-rendered public pages | ✅ |
| 14 | Self-hosted fonts | ✅ |
| 15 | Sign-in and sign-up redesign | ✅ |
| 16 | Password reset page (link behind a flag) | ✅ |
| 17 | Dashboard redesign and status timeline | ✅ |
| 18 | Content pages: loading, empty, error states | ✅ |
| 19 | LazyMotion (13 kB less JavaScript) | ✅ |
| 20 | Inline CSS on pre-rendered pages | ✅ |

### Overnight run

| # | Task | Status |
|---|---|---|
| 21 | This progress file | ✅ |
| 22 | Pre-rendered routes answer without a 301 redirect (live `/gateway` redirects to `/gateway/`, which disagrees with the canonical URL). Also fixed: the first page now hydrates with no React errors (was an intermittent #421 on `/cohorts`; 0 errors in 3 x 56 page loads after) | ✅ |
| 23 | New events start unpublished, like every other content type (migration `events/0003`, default only, existing rows untouched; backend tests 142 passed) | ✅ |
| 24 | Application status history with dates: model + migration `applications/0003` (backfills only the true "submitted" date), admin inline, API `status_history`, dated dashboard timeline. Backend 148 passed, migration rehearsed forward and back on a scratch DB | ✅ |
| 25 | Remaining touch targets under 24 px (lead form checkboxes, "See cohorts" link). Now 0 at 390 px | ✅ |
| 26 | Switch to hide the API docs: `API_DOCS_PUBLIC=False` makes `/api/docs/`, `/api/redoc/`, `/api/schema/` staff-only (403 for others, tested in a fresh process). Default public | ✅ |

## Needs from me

| What | Where it is used | What to send or do |
|---|---|---|
| Unpublish the 4 seeded events (RAISE Summit 2025, SHV Portfolio Day, Cohort 2 Kick-Off, Ecosystem Partner Day), or confirm they are real | `/events` | Admin, Events, untick "Is published" |
| nginx security headers, `http2 on;`, fallback to `spa.html` | Live server | Steps in `docs/guides/DEPLOY_UPDATE.md` |
| DNS record for `shv.usamif.co` | Second domain | A record to `13.63.56.36`, then `certbot --nginx -d shv.usamif.com -d shv.usamif.co` |
| SMTP account (host, port, user, app password, from address) | Password reset, lead confirmation emails | Put in `/var/www/shv/backend/.env`: `EMAIL_HOST`, `EMAIL_PORT`, `EMAIL_HOST_USER`, `EMAIL_HOST_PASSWORD`, `DEFAULT_FROM_EMAIL`. Then build the frontend with `VITE_FEATURE_PASSWORD_RESET=true` |
| Real Terms and Privacy text | `/terms`, `/privacy` (noindex until then) | Send the text |
| Google OAuth keys (optional) | "Continue with Google" | `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET` in backend `.env`, then build with `VITE_FEATURE_GOOGLE_AUTH=true` |

## Decisions I made

- Integration branch `shv/overnight`; the PR to `main` is left open for the owner.
- Fixed the 301 by also writing `dist/<route>.html`. Nothing changes until nginx gets `$uri.html` in `try_files`; until then the site works exactly as now.
- New events default to unpublished. Existing events keep their current value (no data change).
- Status history is recorded from now on. Older applications show only the dates the database already has (submitted, last updated). No dates are invented.
- API docs stay public by default, so nothing changes on deploy. Setting `API_DOCS_PUBLIC=False` hides them from everyone except staff.

## Deploy commands

See the end of this file once the overnight run finishes.
