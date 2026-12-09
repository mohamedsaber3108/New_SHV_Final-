---
inclusion: always
---
# Tech stack (existing — do not replace)

- Frontend: React 18 + TypeScript + Vite + Tailwind + shadcn/ui (`frontend/src/components/ui`), react-router-dom v6, @tanstack/react-query, react-hook-form + zod, framer-motion, three.
- Backend: Django 5 + DRF 3.15, simplejwt, allauth, drf-spectacular, django-unfold admin. Apps in `backend/apps/` (accounts, applications, events, core). `TimeStampedModel` in `apps/core/models.py`.
- DB: PostgreSQL 16 (SQLite in dev). Deploy: EC2 + Gunicorn + Nginx (`deploy/`).

Engineering rules:
- Minimal, reviewable changes. Keep existing design tokens in `frontend/src/index.css` (dark default, orange `--primary 27 87% 54%`).
- Every new model gets a migration, admin registration, serializer, viewset, URL, OpenAPI schema, and tests in `backend/tests/`.
- Every new page: lazy-loaded route in `App.tsx`, SEO component, loading skeleton, error boundary, mobile-first, keyboard accessible, WCAG 2.1 AA contrast.
- i18n: English + Arabic. Externalize all user-facing strings. Arabic uses `dir="rtl"`. Use logical CSS (Tailwind `ms-/me-/ps-/pe-/start-/end-`), never `ml-/mr-/left-/right-` for layout. Flip directional icons in RTL.
- Forms: react-hook-form + zod on the client, DRF serializer validation on the server, rate-limited public POST endpoints, honeypot field for spam.
- No secrets in code. Respect `.env.example`.
