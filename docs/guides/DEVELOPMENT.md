# Development guide

## Run it locally

Backend (from `backend/`):

```
python3.12 -m venv venv
source venv/bin/activate
pip install -r requirements/development.txt
cp .env.example .env
python manage.py migrate
python manage.py runserver
```

Frontend (from `frontend/`):

```
cp .env.example .env
npm ci
npm run dev
```

The frontend calls the API at `VITE_API_URL` (default `http://localhost:8000/api/v1`).

## Checks before every PR

Run from `frontend/`, all must pass:

```
npx tsc --noEmit -p tsconfig.app.json
npm run lint
npm test
npm run build
```

Backend, from `backend/`:

```
pytest
```

For any change to layout or shared markup, run the full frontend test suite, not only the file you touched.

## Adding a string

1. Add the key to `frontend/src/i18n/en.json` and the same key to `frontend/src/i18n/ar.json`.
2. Use it with `const t = useT(); t("home.section.key")`.
3. `arabicCoverage.test.tsx` fails if an English key has no Arabic twin.
4. Arabic copy is Egyptian Arabic, short and plain. Brand and product names stay in English.

Values are strings only. Use nested keys, not arrays.

## Adding a home section

1. Build it from `Section`, `SectionHeader` and `CtaLink` (see `components/sections/HomeBands.tsx`).
2. Alternate the band tone: `base`, then `surface`.
3. Wrap cards in `Reveal` and give them `card-lift`. See `docs/ui/MOTION.md`.
4. Add a test in `pages/HomePage.test.tsx`.
5. Check it in Arabic and on a 390 px wide screen.

## Adding a page

1. Create `pages/NamePage.tsx` with `SEO` and one `PageHero` (the only h1).
2. Register the lazy route in `App.tsx` and, if it belongs in the menu, in `components/navItems.ts`.
3. Add SEO strings under `seo` in both language files.

## Adding a dependency

- Use only a version published at least 7 days ago, and outside any security advisory range.
- After adding it: `npm audit --omit=dev` must report 0, and `npm test` must pass.
- Commit `package.json` and `package-lock.json` together. The server runs `npm ci`, which fails if they disagree.
- Prefer what is already installed (see `docs/README.md`).

## Branches and PRs

- Work on a feature branch. Never push to `main` directly.
- Open the PR on `mohamedsaber3108/New_SHV_Final-`, which is the repo the server deploys from.
- Put the real check results in the PR body.
