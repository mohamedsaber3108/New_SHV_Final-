---
inclusion: always
---
# Structure

```
frontend/src/
  pages/            # one file per route (HomePage, GatewayPage, CohortsPage, VendorsPage, NetworkPage, SolutionsPage, GamesPage, ...)
  components/
    sections/       # page sections (reuse across pages)
    gateway/        # new: ProgramCard, TrackTable, HowItWorks
    network/        # new: PartnerTypeCard, AdvisorBenefits
    games/          # new: GamesTeaser
    ui/             # shadcn primitives (do not edit unless needed)
  i18n/             # new: en.json, ar.json, provider, useT hook
  services/         # API clients (react-query)
  data/             # static fallbacks copied from content/data/*.json
backend/apps/
  gateway/          # new app: Vendor, Program, Offering, Partner, Cohort, Enrollment, DealRegistration, Lead
  applications/     # existing: extend Application
content/            # source copy and seed data from SHV (read-only reference for implementation)
```
