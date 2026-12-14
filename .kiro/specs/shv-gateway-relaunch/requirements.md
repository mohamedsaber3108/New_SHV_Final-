# Requirements: SHV Gateway Relaunch

## Introduction
Reposition the SHV website and platform from a "perks + accelerator" site to the **gateway for global technology into MENA & Africa's startups**: Gateway (startup program operator), Partner Network (TSD model), Solutions, Cohorts, Portfolio, plus a "coming 2027" SHV Games pillar. Source copy lives in `content/`. Follow `.kiro/steering/*`.

## Requirements

### R1 — Information architecture and navigation
**User story:** As a visitor, I want a clear navigation that tells me what SHV does for my type of organization, so that I reach the right page in one click.
**Acceptance criteria**
1. WHEN the site loads THEN the navbar SHALL show: Gateway, Cohorts, Vendors, Network, Solutions, Portfolio, Games, About, and an Apply button.
2. WHEN a user visits `/programs` or `/ecosystem` THEN the system SHALL redirect (client-side) to `/cohorts` and `/network` respectively.
3. WHEN the viewport is < 768px THEN the navbar SHALL collapse into an accessible sheet menu with focus trap and Escape to close.
4. The footer SHALL list the same sections plus legal links and language switcher.

### R2 — Home page
**User story:** As a startup, vendor or partner, I want the home page to state the value for me within 5 seconds.
**Acceptance criteria**
1. The hero SHALL use the headline and sub from `content/pages/home.md` with two CTAs: "Apply as a startup" → `/apply?type=startup`, "Partner as a vendor" → `/vendors#contact`.
2. The stats bar SHALL render only stats from `/api/v1/stats/` (or `content/data/stats.json`) where `verified === true` and `value` is not null; if none, the bar SHALL not render.
3. The page SHALL include sections: How it works (3 steps), For vendors band, Cohorts band (next cohort from API), Network band, SHV Games teaser, Portfolio (existing component).
4. Old copy "We invest differently: credits, consulting, programs, SaaS tools, and cash" SHALL be removed.

### R3 — Gateway page (`/gateway`)
1. The page SHALL list programs from `GET /api/v1/programs/?status=active&pillar=tech`; WHEN the list is empty THEN it SHALL show "Programs announced soon" and the apply CTA.
2. The page SHALL show the 3 tracks (Gateway / Paid / Portfolio) from `cohorts.json.tracks` in a responsive table/cards.
3. The page SHALL show the startup guarantees (data ownership, price lock, no lock-in, SLA).

### R4 — Cohorts page (`/cohorts`)
1. The page SHALL list cohorts from `GET /api/v1/cohorts/` grouped by status (open, upcoming, past).
2. WHEN a cohort has `apply_open <= today <= apply_close` THEN it SHALL show "Applications open" and link to `/apply?type=startup&cohort=<id>`.
3. The existing FAQ component SHALL be reused with copy from `content/pages/cohorts.md` and `faq.md`.

### R5 — Vendors page (`/vendors`)
1. The page SHALL present the 3 models (Program Operator, Channel/TSD, Regional Distributor) and Cohort Partner from `content/pages/vendors.md`.
2. The page SHALL include a vendor contact form (R8.2) anchored at `#contact`.

### R6 — Network page (`/network`)
1. The page SHALL explain the TSD model in 3 steps and the 4 partner types with "you do / you earn".
2. The page SHALL include the partner application form (R8.3).

### R7 — Solutions, Games, About pages
1. `/solutions` SHALL render `content/pages/solutions.md` with a CTA to `/apply?type=startup&track=paid`.
2. `/games` SHALL render a "Coming 2027" page with two CTAs that open the games interest form (R8.4).
3. `/about` SHALL replace the current AboutModel content with the Gateway → Implementation → Cohorts → Portfolio model; ecosystem logos SHALL render only from `ecosystem.json` entries with `status: "active"`.

### R8 — Forms and lead capture
1. Startup application (existing `/apply`) SHALL add fields: `track`, `cohort` (optional), `tools_in_use[]`, `ai_use_case`, `languages_needed[]`; `looking_for` SHALL be replaced by a multi-select of Offerings from `GET /api/v1/offerings/`.
2. Vendor form fields: company, website, product category, has startup program (bool + url), MENA presence (bool), interest (operator / channel / distributor / cohort partner), contact name, email, role, message.
3. Partner form fields: company, country, locally registered (bool), type (advisor / implementation / country / ecosystem), team size, certifications[], contact, email, message.
4. Games interest form fields: studio name, country, team size, engine, interest (gateway / studio services / cohort), contact, email.
5. WHEN any form is submitted THEN the backend SHALL validate, store it as a `Lead` (types: vendor, partner, games) or `Application` (startup), send a confirmation email, and return 201; invalid input SHALL return 400 with field errors shown inline.
6. Public POST endpoints SHALL be throttled (e.g. 10/hour/IP) and include a honeypot field.

### R9 — Backend domain model (new app `gateway`)
1. Models: Vendor, Program, Offering, Partner, Cohort, Enrollment, DealRegistration, Lead, Stat (see `content/02_backend_models.md`).
2. Read endpoints (public): programs (filter status, pillar), offerings, cohorts, stats (verified only), ecosystem (active only).
3. Write endpoints (public, throttled): leads. Admin-only: everything else via Django admin (unfold).
4. A management command `seed_gateway` SHALL load `content/data/*.json` idempotently.
5. All endpoints SHALL appear in `/api/docs/`.

### R10 — Internationalization (EN/AR, RTL)
1. The site SHALL support `en` and `ar`; language is chosen by switcher, persisted in localStorage, and reflected in `<html lang dir>`.
2. Arabic SHALL render RTL with logical properties; no horizontal layout defects on Home, Gateway, Cohorts, Apply at 375px and 1440px.
3. All strings on navbar, footer, Home hero, Gateway, Cohorts and Apply forms SHALL come from `i18n/en.json` and `i18n/ar.json`.

### R11 — Dashboard (phase 2, behind flag)
1. Startup dashboard SHALL show enrolled programs, activation status, implementation milestones, and cohort info.
2. Feature flag `VITE_FEATURE_DASHBOARD_V2` SHALL hide it by default.

### R12 — Quality
1. Lighthouse (mobile) ≥ 90 for Performance, Accessibility, Best Practices, SEO on Home and Gateway.
2. Each new page has an SEO component with unique title/description (EN/AR).
3. Backend tests for every new endpoint; frontend tests (vitest) for forms validation and i18n direction switch.
4. No regressions: existing tests pass; existing routes `/portfolio`, `/events`, `/insights`, `/invest`, `/login`, `/signup`, `/dashboard` still work.
