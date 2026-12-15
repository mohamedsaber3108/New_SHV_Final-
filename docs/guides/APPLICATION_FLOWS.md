# Application workflows

All forms live on `/apply`, one tab each. Links can open a tab directly: `/apply?type=startup|vendor|partner|games`.

## Startup application (5 steps)

File: `frontend/src/components/apply/StartupApplication.tsx`. API: `POST /api/v1/applications/`.

| Step | Fields (required in bold) |
|---|---|
| 1 Company | **Startup name**, **one-liner** (150 chars), website, founded year, **stage**, **sector**, **HQ country** |
| 2 Problem | **Problem** (500), **solution** (500), target market, **business model**, revenue model |
| 3 Team | **Founder 1 name and role**, LinkedIn, founder 2, **contact email** (only when signed out), team size, background, key advisor |
| 4 Traction | Revenue range, users, milestone, **offerings** (when the catalogue has any), track, tools in use, AI use case, languages, how you heard, anything else |
| 5 Review | Summary with "Edit" per section, and a **confirmation checkbox** |

Behaviour:

- **Draft**: every change is saved to `localStorage["shv_apply_draft"]` on this device. It is cleared after a successful send. The page says so.
- **Pre-fill**: `?cohort=c01` and `?track=gateway|paid|portfolio` fill those fields.
- **Validation** runs on "Next". Errors appear under each field (`role="alert"`), the field gets `aria-invalid`, and focus moves to the first one.
- **Step change**: the form scrolls to its top and focus moves to the step title. The progress bar reports "step n of 5".
- **Send**: the button shows a spinner and `aria-busy`. Success is shown only after the API confirms. On failure a toast shows the server message (or a general one) and the answers stay.
- **After success**: links to "Track your application" (signed in, goes to `/dashboard/application`) or "Create an account to track it", and to Cohorts.
- **Paused**: when Admin, Site settings, "Applications paused" is on, the tab shows a notice and the waitlist form instead.
- **Spam**: a hidden honeypot field `hp`; the server drops sends that fill it.

## Vendor, partner, games and waitlist forms

File: `frontend/src/components/forms/LeadForm.tsx`, field lists in `leadSchemas.ts` (zod). API: `POST /api/v1/leads/` with `type`.

The waitlist form is the same component with `type="waitlist"` and a hidden `cohort`. It appears on Home, Cohorts and the paused startup tab.

## Tracking an application

`/dashboard/application` shows the latest application and its status as stored by the team: submitted, under review, interview, accepted, declined, with the date of each stage from the status history (`guides/DASHBOARD.md`). Status and dates are never guessed in the frontend.

| API answer | Screen |
|---|---|
| 200 | Application and status |
| 404 | "No application yet" with an Apply button |
| Anything else | "We could not load your application" with Try again |

## Not built yet

- File uploads (pitch deck). The backend has no upload field for applications, so the form does not offer one.
