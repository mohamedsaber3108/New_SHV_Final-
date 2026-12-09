# Legacy claims: owner must confirm

The old site hard-coded the claims below. None is shown today. Each lives in a data file with
`verified: false` or `status: "unconfirmed"`. To publish one, confirm it is true, then set the flag.

| Claim | Data file | Flag to change |
|---|---|---|
| 24+ portfolio companies, 12 countries, 4 ecosystems, $50M+ value | `content/data/stats.json` (`portfolio_companies`, `countries_reached`, `active_ecosystems`, `value_created`) | `verified: true` |
| 24 named portfolio companies (NeuralCart, FinFlow, ... with ARR, raised, team size) | `content/data/portfolio.json` | per company `verified: true` |
| USAM, RAISE Summit, Flowly relationships (investment arm / official partner) | `content/data/ecosystem.json` | `status: "active"` |
| Team: John Carter, Sarah Al-Hassan, Marcus Webb, Layla Ibrahim and their bios | `content/data/team.json` | per person `verified: true` |
| Timeline 2021-2025 (first 6 companies, 10 countries, USAM/RAISE partnership, Flowly) | `content/data/timeline.json` | per item `verified: true` |
| Dashboard: "Cohort 2 Q2 2025", "$550K+ package", "5-10 business days", news items, resource links | `content/data/dashboard.json` | per item `verified: true` |
| Startup submit screen: "be in touch within 5 business days" | removed from the code | add back only if it is a real commitment |

Not in a data file, in unused legacy components (not routed, still in the repo):
`ProgramsPage.tsx` ("Cloud Credits up to $500K", package builder, cohort schedule, countdown),
`sections/ProgramsSection.tsx` (same), `sections/WhatWeDoSection.tsx` ("We invest differently ..."),
`sections/EcosystemSection.tsx` (USAM, RAISE, Flowly text), `EcosystemPage.tsx`.

Also decide: `content/data/stats.json` keys `vendor_programs`, `startups_activated`, `countries`, `activation_rate`
(value null) and `content/data/programs.json` (all `status: "target"`, so the Gateway shows categories only).
