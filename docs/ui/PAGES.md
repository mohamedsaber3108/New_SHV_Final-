# Content pages

Shared building blocks: `PageHero` (the one h1), `Section`, `SectionHeader`, and `components/sections/DataStates.tsx`:

- `CardsSkeleton`: `role="status"`, `aria-busy`, an sr-only "Loading" label, pulse off under reduced motion.
- `ErrorState`: `role="alert"`, one line and a "Try again" button wired to TanStack Query `refetch`.
- `EmptyState`: one line and one next action.

Rules used on every page: `card-lift` only on clickable cards, `scroll-rise` for card entry, `btn-press` and a focus ring on controls, logical (RTL-safe) classes, design tokens only. No text, numbers, logos or people are added: everything comes from the API or existing copy.

## Known limit: failed requests

`frontend/src/services/content.ts` (not owned by this change) catches every request error in `list()` and returns `[]`, and `article()` returns `null`. The pages read `isError` and show the error state, and the tests prove it by rejecting the query function. But in production the error state only appears once `list()` rethrows. Suggested change in `content.ts`: remove the `try/catch` in `list` and in `contentApi.article` return `null` only for a 404 and rethrow other errors. Home's `PortfolioSection` also uses `usePortfolio`, so it should handle `isError` at the same time.

## About (`/about`)
- Purpose: why SHV exists and the model. Data: static copy (`about.*`), `useStats`, `useEcosystem` (gateway API, with static fallback), `useTeam`, `useTimeline`.
- States: Team and Timeline show a skeleton while loading, an error with retry if the call fails, and nothing when empty (nothing is published yet). Stats and Ecosystem render only verified, active entries.
- Changed: the hero is now `PageHero` (the single h1); non-clickable cards lost `card-lift`; LinkedIn link got a focus ring and a 24px target.

## Portfolio (`/portfolio`)
- Purpose: published companies. Data: `usePortfolio`. Sector filter appears only when more than one sector exists in the data.
- States: skeleton, error with retry (hero stays), empty = the first-cohort note with Apply and Cohorts links (unchanged).
- Changed: loading and error states; filter chips got focus ring and `btn-press`; cards lost `card-lift` (not clickable).

## Insights (`/insights`, `/insights/:slug`)
- Data: `useArticles`, `useArticle`. Fields used: title, excerpt, category, author, cover, published_at, body (and Arabic twins). The API has no tags, so no tag chips.
- List: card with category chip, author, date (`Intl`, `ar-EG` in Arabic) and reading time. Reading time is words / 200 from the body and only shown when the list response includes a body.
- Empty: the existing line plus a Cohorts link. Loading: skeleton. Error: alert with retry.
- Detail: 70ch reading column at 1.8 line height, back link (flips in RTL), an `Article` JSON-LD script through Helmet with headline, description, image, datePublished, author, articleSection, inLanguage and mainEntityOfPage (each only when the field exists). Body: blank line = paragraph, a single line starting with `## ` = h2, a block of lines starting with `- ` = list. Nothing else is interpreted. A missing article is noindex.

## Events (`/events`)
- Data: `useEvents`. Upcoming (soonest first) and past (latest first) are split by the real date (UTC).
- Cards: date, location, description, real tags as chips, external register link (`rel="noopener noreferrer"`), and "Add to calendar" on upcoming events. It downloads an all-day `.ics` built from the real fields (`lib/ics.ts`; the API has a date but no time).
- States: skeleton, error with retry, empty (existing waitlist line plus a Cohorts link), past section only when there are past events.

## Invest (`/invest`)
- Hero with the existing copy and one CTA to the partner form. Unchanged: there is no data and no list. Not in the menu unless "Show Invest" is on.

## Legal (`/terms`, `/privacy`)
- Placeholder: the existing "This page is being prepared" text is kept; no legal wording was written. Added links to the other legal page and Home. No table of contents, because there are no sections. When the approved text exists, render it in `LegalPage.tsx` and build the table of contents from its headings.
- The placeholder pages are still indexable; consider `noindex` until the text is published.

## Not found (`*`)
- On-brand 404 on tokens (aurora, primary), one h1, `noindex` kept, links to Home, Gateway, Cohorts and Apply. The old random cyan particles are gone.
