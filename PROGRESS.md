# SHV progress

## Morning summary (2026-12-15)

**Done overnight** ([PR #8](https://github.com/mohamedsaber3108/New_SHV_Final-/pull/8) merged into `main` as `9acaeb9`, not deployed yet):
- `/gateway` and the other pre-rendered pages can answer 200 with no redirect (needs one nginx line, below).
- Fixed an intermittent React hydration error on pre-rendered pages. 0 errors in 3 x 56 page loads.
- New events start unpublished.
- Application status history with real dates: backend log, admin table, API field, dated dashboard timeline.
- All tap targets are at least 24 px on mobile.
- `API_DOCS_PUBLIC` switch to make the API docs staff-only.

**Checks on the final head:** frontend tsc clean, ESLint 0 errors (20 warnings), Vitest 25 files / 156 tests passed, build OK with 14 pre-rendered pages; backend 150 tests passed, no missing migrations.

**Audit on 2026-12-15 (fresh run on this head):** 34 browser page loads (17 routes x EN/AR, including sign-in, sign-up and reset): 0 axe violations, 0 page errors, 0 overflow, 0 small tap targets at 390 px. The audit found and fixed three real issues (task 28 below). A separate Lighthouse run was not repeated on this head; earlier numbers are in `docs/quality/PERFORMANCE.md`.

**Blocked (needs you):** see "Needs from me". Nothing in the code is blocked.

**What you do:** follow `DEPLOY.md` (same commands as the end of this file). `main` already includes everything.

Updated: 2026-12-15 (overnight run). Live on https://shv.usamif.com: `30051c9` (checked: fonts.css 200, pre-rendered pages served).

Branches: features on `shv/<topic>`, merged into the integration branch `shv/overnight` after build + lint + tests. `shv/overnight` goes to `main` through one PR that the owner merges. Nothing is pushed to `main` directly.

## Overall: 100% of code tasks (29 of 29). Owner items are listed under "Needs from me".

## Checklist

### Earlier work (merged to main, live)

| # | Task | Status |
|---|---|---|
| 1 | Gateway relaunch spec, tasks 1 to 13 (47 sub-tasks, `.kiro/specs/shv-gateway-relaunch/tasks.md`) | ✅ |
| 2 | Remove fake content; admin controls the site | ✅ |
| 3 | First deploy to the server | ✅ |
| 4 | Animated SHV logo and favicon set | ✅ |
| 5 | Landing page polish and motion system | ✅ |
| 6 | Docs and guides (`docs/`) | ✅ |
| 7 | Full site audit (`docs/SHV_COMPLETE_DISCOVERY_AND_AUDIT.md`) | ✅ |
| 8 | SEO: per-page canonical, sitemap, social image, noindex | ✅ |
| 9 | Accessibility: 0 axe violations on all routes | ✅ |
| 10 | Arabic typography and RTL | ✅ |
| 11 | SHV cursor | ✅ |
| 12 | Startup application form | ✅ |
| 13 | Pre-rendered public pages | ✅ |
| 14 | Self-hosted fonts | ✅ |
| 15 | Sign-in and sign-up redesign | ✅ |
| 16 | Password reset page (link behind a flag) | ✅ |
| 17 | Dashboard redesign and status timeline | ✅ |
| 18 | Content pages: loading, empty, error states | ✅ |
| 19 | LazyMotion (13 kB less JavaScript) | ✅ |
| 20 | Inline CSS on pre-rendered pages | ✅ |

### Overnight run

| # | Task | Status |
|---|---|---|
| 21 | This progress file | ✅ |
| 22 | Pre-rendered routes answer without a 301 redirect (live `/gateway` redirects to `/gateway/`, which disagrees with the canonical URL). Also fixed: the first page now hydrates with no React errors (was an intermittent #421 on `/cohorts`; 0 errors in 3 x 56 page loads after) | ✅ |
| 23 | New events start unpublished, like every other content type (migration `events/0003`, default only, existing rows untouched; backend tests 142 passed) | ✅ |
| 24 | Application status history with dates: model + migration `applications/0003` (backfills only the true "submitted" date), admin inline, API `status_history`, dated dashboard timeline. Backend 148 passed, migration rehearsed forward and back on a scratch DB | ✅ |
| 25 | Remaining touch targets under 24 px (lead form checkboxes, "See cohorts" link). Now 0 at 390 px | ✅ |
| 26 | Switch to hide the API docs: `API_DOCS_PUBLIC=False` makes `/api/docs/`, `/api/redoc/`, `/api/schema/` staff-only (403 for others, tested in a fresh process). Default public | ✅ |
| 27 | `DEPLOY.md` with the full deploy order (owner request via chat-3) | ✅ |
| 28 | Independent audit fixes: skip link moved inside the navigation landmark, Portfolio keeps its h1 while loading, scroll-rise no longer fades text (contrast) | ✅ |
| 29 | Build warning cleanup: `EndFirstPass` uses `useEffect` (no `useLayoutEffect` server warnings); hydration and axe checks rerun clean | ✅ |

## Needs from me

| What | Where it is used | What to send or do |
|---|---|---|
| Unpublish the 4 seeded events (RAISE Summit 2025, SHV Portfolio Day, Cohort 2 Kick-Off, Ecosystem Partner Day), or confirm they are real | `/events` | Admin, Events, untick "Is published" |
| nginx security headers, `http2 on;`, fallback to `spa.html` | Live server | Steps in `docs/guides/DEPLOY_UPDATE.md` |
| DNS record for `shv.usamif.co` | Second domain | A record to `13.63.56.36`, then `certbot --nginx -d shv.usamif.com -d shv.usamif.co` |
| SMTP account (host, port, user, app password, from address) | Password reset, lead confirmation emails | Put in `/var/www/shv/backend/.env`: `EMAIL_HOST`, `EMAIL_PORT`, `EMAIL_HOST_USER`, `EMAIL_HOST_PASSWORD`, `DEFAULT_FROM_EMAIL`. Then build the frontend with `VITE_FEATURE_PASSWORD_RESET=true` |
| Real Terms and Privacy text | `/terms`, `/privacy` (noindex until then) | Send the text |
| Google OAuth keys (optional) | "Continue with Google" | `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET` in backend `.env`, then build with `VITE_FEATURE_GOOGLE_AUTH=true` |

## Decisions I made

- Integration branch `shv/overnight`; the PR to `main` is left open for the owner.
- Fixed the 301 by also writing `dist/<route>.html`. Nothing changes until nginx gets `$uri.html` in `try_files`; until then the site works exactly as now.
- New events default to unpublished. Existing events keep their current value (no data change).
- Status history is recorded from now on. Older applications show only the dates the database already has (submitted, last updated). No dates are invented.
- API docs stay public by default, so nothing changes on deploy. Setting `API_DOCS_PUBLIC=False` hides them from everyone except staff.

## Deploy commands

This release has **backend changes and 2 migrations** (`events/0003`, `applications/0003`). Both are safe: one changes a default only, the other adds a table and writes one "submitted" row per existing application. No existing data is changed or removed.

**1. Already done:** PR #8 is merged into `main` (`9acaeb9`).

**2. SSH in** (or EC2 Instance Connect), then become root:

```
ssh -i ~/path/to/your-key.pem ubuntu@13.63.56.36
sudo -i
```

**3. Back up the database first:**

```
mkdir -p /root/shv-backups && cd /var/www/shv/backend && source venv/bin/activate && python manage.py dumpdata --natural-foreign --exclude contenttypes --exclude auth.permission -o /root/shv-backups/db-$(date +%F-%H%M).json && ls -la /root/shv-backups | tail -2
```

**4. Pull and build the frontend:**

```
cd /var/www/shv && git fetch -q final main && git checkout -q -B live final/main && cd frontend && npm ci --no-audit --no-fund && npm run build && git -C /var/www/shv log --oneline -1
```

Expect `[prerender] wrote 14 pages`. The last line is the merge commit of the PR.

**5. Backend: install, migrate, static, restart:**

```
cd /var/www/shv/backend && source venv/bin/activate && pip install -q -r requirements/production.txt && python manage.py migrate --noinput && python manage.py collectstatic --noinput -v0 && systemctl restart shv-gunicorn && systemctl is-active shv-gunicorn
```

The last line must say `active`. No new env vars are required. Optional: add `API_DOCS_PUBLIC=False` to `/var/www/shv/backend/.env` before the restart to hide the API docs.

**6. nginx: no redirect on pre-rendered pages** (once). Back up, then edit:

```
cp /etc/nginx/sites-available/shv /root/shv-backups/nginx-shv-$(date +%F-%H%M).bak && nano /etc/nginx/sites-available/shv
```

In `location /`, make the `try_files` line exactly:

```
try_files $uri $uri.html $uri/ /spa.html;
```

While the file is open, also do the security headers and `http2 on;` from `docs/guides/DEPLOY_UPDATE.md`. Then:

```
nginx -t && systemctl reload nginx
```

Undo: copy the `.bak` file back and run `nginx -t && systemctl reload nginx`.

**7. Verify:**

```
curl -s -o /dev/null -w "gateway %{http_code}\n" https://shv.usamif.com/gateway; curl -s https://shv.usamif.com/health/; echo; curl -s -o /dev/null -w "schema %{http_code}\n" https://shv.usamif.com/api/schema/
```

Expect `gateway 200` (301 means step 6 is not done yet), `{"status": "ok", "db": true}`, and `schema 200` (or 403 if you set `API_DOCS_PUBLIC=False`).

Undo the whole release: `cd /var/www/shv && git checkout -q -B live <previous commit>`, rebuild the frontend (step 4 from `cd frontend`), then `python manage.py migrate applications 0002 && python manage.py migrate events 0002` and restart gunicorn. The backup from step 3 restores data if ever needed.

**Set by hand (unchanged):** AWS security group open only on 80 and 443 (22 for SSH from your IP); DNS for `shv.usamif.co`; SMTP values in backend `.env`.
