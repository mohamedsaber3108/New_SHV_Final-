# Design: SHV Gateway Relaunch

## Overview
Content-driven relaunch on the existing stack. New Django app `gateway` provides data; React pages consume it via react-query with static JSON fallbacks from `frontend/src/data/` (copied from `content/data/`) so pages render even if the API is down.

## Architecture
```
content/data/*.json ──seed_gateway──► PostgreSQL (gateway_*)
                                        │
                     DRF viewsets ◄─────┘   /api/v1/programs|offerings|cohorts|stats|ecosystem|leads
                                        │
React pages ◄── services/gateway.ts (react-query, 5 min stale) ◄── fallback: src/data/*.json
```

## Backend
- App `backend/apps/gateway/` with models per `content/02_backend_models.md`, plus:
  - `Lead(type: vendor|partner|games, payload JSONField, email, name, company, country, status: new|contacted|qualified|closed, source_path)`.
  - `Stat(key, label, value: Decimal|null, verified: bool)`.
- Serializers: read serializers expose only public fields; `LeadCreateSerializer` validates per type with explicit field schemas.
- Views: `ReadOnlyModelViewSet` for public data with `?status=&pillar=` filters (programs default to `status=active`); `LeadCreateView` with `AnonRateThrottle` scope `leads` = `10/hour`.
- Admin: unfold admin for all models; list filters on status, type, country; CSV export action for Leads.
- Emails: reuse `templates/emails/` pattern; add `lead_received.html` (EN/AR).
- Application changes: migration adding fields (R8.1) and M2M `offerings`; keep `looking_for` for backward compatibility (deprecated, read-only in admin).

## Frontend
- Routes added in `App.tsx`: `/gateway`, `/cohorts`, `/vendors`, `/network`, `/solutions`, `/games`; redirects `/programs → /cohorts`, `/ecosystem → /network`.
- i18n: lightweight provider in `src/i18n/` (no new heavy dependency required; `i18next` acceptable). `useT(key)`; `<html dir>` updated on change; Tailwind logical utilities.
- Components (new): `HowItWorks`, `ProgramGrid`/`ProgramCard`, `TrackTable`, `CohortList`, `ModelCards` (vendors), `PartnerTypeTable`, `TSDFlow` (3-step diagram, SVG, RTL-aware), `GamesTeaser`, `LeadForm` (one component, schema per type), `StatsBar` (refactor existing `hero/StatsBar.tsx` to data-driven).
- Apply page: tabs Startup / Vendor / Partner / Games driven by `?type=`.
- Visual: keep current dark cinematic theme and orange primary; reduce decorative effects on content-heavy pages (CustomCursor/Particles only on Home hero). Cards: surface tokens, 1px border, no gradients on body text.

## Error handling
- API failure → fallback JSON + non-blocking toast in dev only.
- Form errors → inline field messages (i18n), focus first invalid field.

## Testing
- Backend: pytest for models, seed idempotency, filters, throttling, lead validation per type.
- Frontend: vitest + Testing Library for LeadForm schemas, i18n dir switch, StatsBar hiding unverified stats.

## Rollout
1. Backend app + seed (no UI change). 2. i18n scaffolding. 3. New pages behind nav. 4. Home/About rewrite. 5. Apply tabs. 6. Redirects. 7. QA + Lighthouse.
