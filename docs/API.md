# API integrations

Base URL: `VITE_API_URL` (production: `https://shv.usamif.com/api/v1`). Every response has the shape `{ success, data, message, errors }`. Lists are paginated: `data.results`.

Clients live in `frontend/src/services/`:

| File | Used for |
|---|---|
| `api.ts` | Signed-in calls (axios with JWT, refresh on 401): auth, users, applications |
| `gateway.ts` | Public gateway data and lead forms, with static fallbacks so pages render if the API is down |
| `content.ts` | Public CMS data (portfolio, team, timeline, insights, events, site settings) |

All public queries use TanStack Query with a 5 minute stale time.

## Endpoints

| Method and path | Auth | Used by |
|---|---|---|
| `POST auth/register/` | No | Sign up |
| `POST auth/login/` | No | Sign in |
| `POST auth/logout/` | Yes | Sign out |
| `POST auth/token/refresh/` | Refresh token | `api.ts` interceptor |
| `POST auth/password/reset/`, `.../confirm/` | No | Password reset |
| `GET, PATCH users/me/` | Yes | Dashboard settings |
| `POST users/me/avatar/` | Yes | Dashboard settings |
| `POST users/me/change-password/` | Yes | Dashboard settings |
| `POST applications/` | Optional | Startup form. Without sign-in, `contact_email` is required. `hp` is a honeypot. |
| `GET applications/mine/` | Yes | Dashboard. **404 means no application yet**; the dashboard treats any other error as a failure and offers a retry. Includes `status_history: [{status, changed_at}]`. |
| `PATCH applications/<uuid>/status/` | Staff | Admin tooling |
| `GET programs/`, `offerings/`, `cohorts/`, `stats/`, `ecosystem/` | No | Gateway, Cohorts, Home, Network |
| `POST leads/` | No | Vendor, partner, games and waitlist forms (`type` field) |
| `GET dashboard/startup/` | Yes | Dashboard v2 (feature flag) |
| `GET portfolio/`, `team/`, `timeline/`, `insights/`, `insights/<slug>/`, `events/`, `events/<uuid>/`, `site/` | No | Content pages, menu switches, announcement bar |

## Rules the frontend follows

- A form shows success only after the API answers with success. On failure it shows the server's message, or a general one.
- Stats show only when `verified` and non-zero (`visibleStats` in `StatsBar.tsx`).
- Option values sent to the API stay in English (sector, stage, model, revenue range). Only the labels are translated.
