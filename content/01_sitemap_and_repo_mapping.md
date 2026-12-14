# Sitemap + mapping to the current repo (USAM24/New_SHV)

| New page | Route | Current file in repo | Action |
|---|---|---|---|
| Home | `/` | `frontend/src/pages/HomePage.tsx` + `components/hero/*`, `components/sections/*` | Rewrite copy & sections |
| Gateway | `/gateway` | — | New page |
| Cohorts | `/cohorts` | `frontend/src/pages/ProgramsPage.tsx` | Rename + rewrite (keep FAQ component) |
| For Vendors | `/vendors` | `frontend/src/pages/EcosystemPage.tsx` (partner form) | Split: vendors part here |
| Network | `/network` | `EcosystemPage.tsx` (regions + partner types) | Split: partners part here |
| Solutions | `/solutions` | — | New page |
| Portfolio | `/portfolio` | `PortfolioPage.tsx`, `components/portfolio/*` | Keep, link to cohorts |
| SHV Games | `/games` | — | New "Coming 2027" page |
| About | `/about` | `AboutPage.tsx`, `components/about/*` | Update copy; replace AboutModel |
| Apply | `/apply` | `ApplyPage.tsx` | Add tabs: Startup / Vendor / Partner / Games |
| Invest | `/invest` | `InvestPage.tsx` | Keep or merge into About |
| Events, Insights | `/events`, `/insights` | existing | Keep |
| Dashboard | `/dashboard` | `DashboardPage.tsx` | Phase 2: startup dashboard (programs, implementation status); vendor dashboard (reports) |

Navbar (`components/Navbar.tsx`): Gateway · Cohorts · Vendors · Network · Solutions · Portfolio · Games · About · [Apply]

Content to remove/rewrite: "We invest differently: cloud credits, consulting, programs, SaaS tools, and cash" (perks positioning). Ecosystem claims (USAM, RAISE, Flowly, "12+ countries") must be confirmed as current before reuse.
