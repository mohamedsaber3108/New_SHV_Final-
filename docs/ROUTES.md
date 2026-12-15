# Route inventory

Source: `frontend/src/App.tsx`, `frontend/src/components/navItems.ts`, `frontend/src/pages/DashboardPage.tsx`.

## Public pages

| Path | Page file | In menu | Purpose | Indexed |
|---|---|---|---|---|
| `/` | `pages/HomePage.tsx` | Logo | Positioning, how it works, vendor services, cohorts and waitlist, network, Games teaser, portfolio or first-cohort note | Yes |
| `/gateway` | `pages/GatewayPage.tsx` | Main | What startups get, programs (from the API), three tracks, eligibility, guarantees | Yes |
| `/cohorts` | `pages/CohortsPage.tsx` | Main | Cohort format, current and upcoming cohorts, waitlist, FAQ | Yes |
| `/vendors` | `pages/VendorsPage.tsx` | Main | Offer for global tech companies, contact form (`#contact`) | Yes |
| `/network` | `pages/NetworkPage.tsx` | Main | Partner types, how referrals flow, join form (`#apply`) | Yes |
| `/solutions` | `pages/SolutionsPage.tsx` | Main | Implementation services | Yes |
| `/portfolio` | `pages/PortfolioPage.tsx` | More | Published companies, or the first-cohort note | Yes |
| `/games` | `pages/GamesPage.tsx` | More (switch) | SHV Games, interest form (`#interest`) | Yes |
| `/about` | `pages/AboutPage.tsx` | More | Mission, model, team and timeline (published items only) | Yes |
| `/insights` | `pages/InsightsPage.tsx` | More (switch) | Articles list | Yes |
| `/insights/:slug` | `InsightDetail` in `pages/InsightsPage.tsx` | | One article | Yes |
| `/events` | `pages/EventsPage.tsx` | More (switch) | Upcoming and past events | Yes |
| `/invest` | `pages/InvestPage.tsx` | More (switch, off by default) | Investor note | Yes |
| `/apply` | `pages/ApplyPage.tsx` | Apply button | Four forms by `?type=`: `startup` (default, 5 steps), `vendor`, `partner`, `games`. `cohort` and `track` pre-fill the startup form. | Yes |
| `/terms`, `/privacy` | `pages/LegalPage.tsx` | Footer | Legal (placeholder text) | No, until real text exists |
| `/login` | `pages/LoginPage.tsx` | User icon | Sign in (email or Google) | No |
| `/signup` | `pages/SignupPage.tsx` | | Create account | No |
| `/reset-password` | `pages/ResetPasswordPage.tsx` | Sign-in link (flag) | Ask for a reset link; with `?uid&token` from the email, set a new password | No |
| `*` | `pages/NotFound.tsx` | | 404 with links home | No |

"Switch" means the page can be hidden from the menu in Admin, Site settings.

## Redirects

| From | To |
|---|---|
| `/ecosystem` | `/network` |
| `/programs` | `/cohorts` |

## Signed-in area

`/dashboard/*`, behind `ProtectedRoute`:

| Path | Component |
|---|---|
| `/dashboard` | `DashboardOverview` |
| `/dashboard/application` | `DashboardApplication` (latest application and its status) |
| `/dashboard/portfolio` | `DashboardPortfolio` |
| `/dashboard/events` | `DashboardEvents` |
| `/dashboard/messages` | `DashboardMessages` |
| `/dashboard/settings` | `DashboardSettings` |
| `/dashboard/*` (anything else) | Redirects to `/dashboard` |
| `/dashboard/programs` | `DashboardStartup` (only when `VITE_FEATURE_DASHBOARD_V2=true`) |

## Feature flags

Set in `frontend/.env` before `npm run build`. Off unless the value is exactly `true`.

| Variable | Turns on |
|---|---|
| `VITE_FEATURE_DASHBOARD_V2` | Dashboard programs page |
| `VITE_FEATURE_PASSWORD_RESET` | "Forgot password?" link on sign-in. Turn on once the backend sends real email. |
| `VITE_FEATURE_GOOGLE_AUTH` | "Continue with Google" on sign-up. Set `GOOGLE_CLIENT_ID` and `GOOGLE_CLIENT_SECRET` in the backend first. |

## Served by Django, not the app

| Path | What |
|---|---|
| `/api/v1/...` | REST API, see `API.md` |
| `/api/docs/`, `/api/redoc/`, `/api/schema/` | API documentation |
| `/shv-admin-panel/` | Admin (path set by `ADMIN_URL`) |
| `/accounts/...` | Google sign-in (allauth) |
| `/health/` | Health check |

## Static files in `frontend/public`

`robots.txt`, `sitemap.xml`, `fonts/` (self-hosted fonts), `og-image.png` (1200 x 630), `favicon.svg`, `favicon.ico`, `apple-touch-icon.png`, `icon-512.png`.

When you add a public page, add it to `sitemap.xml`.
