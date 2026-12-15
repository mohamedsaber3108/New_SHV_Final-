# Dashboard (`/dashboard/*`)

Signed-in area. Page: `frontend/src/pages/DashboardPage.tsx`. Panels: `frontend/src/components/dashboard/`.

## Layout

- `DashboardSidebar` is one `<aside>` with one `<nav aria-label>`. From `md` it is a side column (collapsible, 64 or 240 px, `aria-expanded` on the toggle, labels stay in the DOM as `sr-only` when collapsed). Below `md` the same nav becomes a horizontal tab strip above the content (scrolls sideways, sign-out is the last item), so it works at 390 px.
- The active link has `aria-current="page"`. Every control has a visible `focus-visible` ring and a 44 px minimum height. Logical classes only (`start-*`, `ms/me`), forward chevrons flip with `rtl:-scale-x-100`.
- No framer-motion in the dashboard. Width changes use a CSS transition with `motion-reduce:transition-none`; skeletons use `motion-reduce:animate-none`.

## Panels and their states

Shared blocks live in `DashboardStates.tsx` (`PanelLoading`, `PanelError`, `PanelEmpty`, and the `btnPrimary` / `btnOutline` classes).

| Panel | Data | Loading | Empty | Error |
| --- | --- | --- | --- | --- |
| Overview | `GET /applications/mine/` | skeleton, `role=status` `aria-busy` | no application, Apply link | retry card, `role=alert` |
| My application | same query (shared cache key `["dashboard","application"]`) | same | same | same |
| Events | `eventsApi.list(1)` | same | "No upcoming events yet" | retry card with events wording |
| Programs (flag `dashboardV2`) | `GET /dashboard/startup/` | same | invite to apply | retry card |
| Portfolio | none (no endpoint) | n/a | "Coming soon" | n/a |
| Messages | none (no endpoint) | n/a | "No messages yet" | n/a |
| Settings | `AuthContext` user, `PATCH /users/me/`, avatar, password, delete | busy buttons (`aria-busy`) | n/a | inline message per form |

Rule: **404 from `/applications/mine/` means "no application yet" (empty). Any other failure is an error with retry.** A failed request never renders the empty state. Portfolio and Messages have no backend, so they are static empty or "coming soon" panels and say so in code.

Settings feedback is inline, under each form, and appears only after the real API call settles: `role="status"` for success, `role="alert"` for failure. The password field shows a linked error (`aria-invalid`, `aria-describedby`, focus moves to the field) for the client-side length check. A failed account deletion shows an error; it is never reported as "request sent".

## Application status timeline (`StatusTimeline.tsx`)

Used on Overview and My application. An ordered list (`<ol aria-label>`), the current item has `aria-current="step"`, and each stage has a visually hidden "current stage / completed / not reached yet" suffix so colour is not the only signal.

- Statuses (backend `Application.STATUS_CHOICES`): `submitted`, `under_review`, `interview`, `accepted`, `declined`.
- Normal path: Submitted, Under review, Interview, Accepted. Stages before the current one are complete, later ones are "not reached yet". Accepted is shown complete.
- `declined` is final. The backend does not record how far the application got, so the list is only Submitted and Declined, and no middle stage is claimed. The hint is kindly worded and invites a later re-application.
- Dates: only two exist. `created_at` is shown under "Submitted". `updated_at` is shown once, as "Last updated {date}", never attached to a stage, because it also changes when admin notes are edited. If a field is missing or unparseable, no date is shown. Nothing is estimated.
- Hints are static copy per status (`dash.timeline.hint.*`). They promise no timing.

## What the backend provides

`GET /api/v1/applications/mine/` (`MyApplicationView`, 404 when the user has none) returns the application serialized by `ApplicationSerializer`:

- `status` (read-only for the applicant; admins change it through `PATCH /applications/<uuid>/status/` with `status` and `admin_notes`)
- `admin_notes` (read-only, shown as "Notes from the SHV team")
- `created_at`, `updated_at`, `uuid`
- the form fields (startup, problem, team, traction, `track`, `offerings`, and so on)

There is **no status history**: no per-stage timestamps, no history table, no `reviewed_at` or `decided_at`. Only the current `status` is stored.

## What a dated history would need (backend, not built)

1. A model such as `ApplicationStatusEvent(application, from_status, to_status, created_at, changed_by)`, written in `ApplicationStatusUpdateSerializer.update` (or a `post_save` guard that fires only when `status` changes).
2. A read-only `status_history: [{status, at}]` field on `ApplicationSerializer` (the applicant should not see `changed_by`).
3. Then `StatusTimeline` takes an optional `history` prop and prints `at` under each stage that has an entry. Stages without an entry stay undated. The `declined` branch could then show the real earlier stages.
4. Optional: an email or in-app message on change; the Messages panel needs its own endpoint first.

## Known gaps

- `apply.track.*` in `ar.json` is English ("Paid", "Gateway", "Portfolio"). The dashboard now uses its own `dash.track.*` keys. The `apply` namespace belongs to another owner and should be fixed there.
- Unknown paths under `/dashboard/` render an empty main area (no catch-all route in `DashboardPage`).
- Tests: `DashboardApplication.test.tsx` (timeline per status, declined, dates, loading, 404 vs error plus retry, Arabic), `DashboardArabic.test.tsx`, `DashboardStartup.test.tsx`.

## Status history (added 2026-12-15)

The backend now logs every status an application enters in `ApplicationStatusChange` (`backend/apps/applications/models.py`, table `shv_application_status_changes`): status, date, and which staff user changed it.

- Logged automatically on create, on any `save()` that changes `status`, on the admin form, on the admin bulk actions (they now save row by row through `Application.set_status`), and on `PATCH /applications/<uuid>/status/`.
- `GET /applications/mine/` returns `status_history: [{status, changed_at}]`. Who made the change is staff-only and not returned.
- Existing applications got one true entry when the migration ran: "submitted" at their `created_at`. Their later stages have no date, because none was ever stored, so none is shown.
- The timeline shows a date under each reached stage that has one. A declined application shows the middle stages the history proves, then Declined.
- Admin: each application page has a read-only "Status history" table.

Do not change status with `queryset.update(status=...)`: it skips the log. Use `application.set_status(new, by=request.user)`.
