# Deploy plan: SHV Gateway Relaunch (branch `shv/gateway-relaunch`)

Status: **not deployed**. Run only after the owner replies "deploy approved" and the PR is merged to `main`.
Server layout assumed from `deploy/`: app in `/var/www/shv`, venv in `/var/www/shv/backend/venv`,
service `shv-gunicorn`, nginx in front, Postgres on the same host.

## 0. What changes

| Area | Change |
|---|---|
| Migrations | `accounts 0002` (no SQL), `gateway 0001-0003`, `cms 0001`, `applications 0002`, `events 0002`. All additive: new tables, new nullable/default columns. No drops, no renames. |
| New command | `python manage.py seed_gateway` (safe to re-run; never overwrites status/verified/value) |
| Python deps | `requests`, `PyJWT`, `cryptography` pinned; `django-allauth[socialaccount]` |
| Frontend | new pages, i18n, admin-driven content. Build reads `VITE_API_URL` and `VITE_FEATURE_DASHBOARD_V2` |
| nginx | `deploy/nginx.conf` fixed: `^~` on `/accounts/`, `/static/`, `/media/`, admin path. Without it the admin sub-pages, admin CSS and uploaded logos 404. |

## 1. Env vars

`backend/.env` (names only, never paste values in chat):

| Name | Needed | Note |
|---|---|---|
| `SECRET_KEY`, `ALLOWED_HOSTS`, `DB_NAME`, `DB_USER`, `DB_PASSWORD`, `DB_HOST`, `DB_PORT`, `CORS_ALLOWED_ORIGINS`, `ADMIN_URL` | existing | unchanged |
| `EMAIL_HOST`, `EMAIL_PORT`, `EMAIL_HOST_USER`, `EMAIL_HOST_PASSWORD`, `DEFAULT_FROM_EMAIL` | **required** | `config/settings/production.py` has no default for `EMAIL_HOST_USER` / `EMAIL_HOST_PASSWORD`: gunicorn will not start without them |
| `EMAIL_TIMEOUT` | optional | default 10 s |
| `NUM_PROXIES` | optional | default 1 (nginx only). Set 2 if a load balancer or CDN is in front of nginx |
| `MEDIA_ROOT` | **set to** `/var/www/shv/media` | nginx serves `/media/` from there; default is `backend/media` |

`frontend/.env.production` (read at build time):

```
VITE_API_URL=https://starthubventures.com/api/v1
VITE_FEATURE_DASHBOARD_V2=false
```

## 2. Pre-flight (on the server)

- `node -v` is 18 or newer (Vite 5).
- Disk: at least 2 GB free (`df -h /var/www`).
- Note the live commit for rollback: `git -C /var/www/shv rev-parse --short HEAD`.

## 3. Deploy block (paste in one SSH session)

The block backs up first and stops by itself (prints STOP) if any step fails. It never closes the session.

```bash
DOMAIN=starthubventures.com
APP=/var/www/shv
BK=$HOME/shv-backups/$(date +%Y%m%d-%H%M%S)
mkdir -p "$BK"
OLD_SHA=$(git -C $APP rev-parse --short HEAD); echo "$OLD_SHA" > "$BK/OLD_SHA"; echo "Live before deploy: $OLD_SHA"
set -a; . $APP/backend/.env; set +a
if sudo -u postgres pg_dump -Fc "$DB_NAME" > "$BK/db.dump" && [ -s "$BK/db.dump" ] \
   && tar --exclude=shv/frontend/node_modules --exclude=shv/backend/venv -czf "$BK/code.tgz" -C /var/www shv \
   && cp $APP/backend/.env "$BK/backend.env" \
   && sudo cp /etc/nginx/sites-available/shv "$BK/nginx-shv.conf"; then
  echo "BACKUP OK in $BK"
  if sudo bash $APP/deploy/deploy.sh; then
    cd $APP/backend && . venv/bin/activate
    if DJANGO_SETTINGS_MODULE=config.settings.production python manage.py seed_gateway \
       && DJANGO_SETTINGS_MODULE=config.settings.production python manage.py showmigrations gateway cms applications events accounts | grep -c "\[ \]" | grep -qx 0; then
      echo "DEPLOY OK: $(git -C $APP rev-parse --short HEAD). Now apply the nginx change (step 4) and run the smoke tests (step 5)."
    else
      echo "STOP: seed or migrations failed. Run the rollback block (step 6)."
    fi
  else
    echo "STOP: deploy.sh failed. Run the rollback block (step 6)."
  fi
else
  echo "STOP: backup failed. Nothing was changed."
fi
```

You should see: `BACKUP OK`, deploy.sh output ending in `Deploy complete`, then `DEPLOY OK: <new sha>`.

The nginx site file name `shv` is assumed; check with `ls /etc/nginx/sites-available/`.

## 4. nginx update (once)

Open `/etc/nginx/sites-available/shv` and apply the same changes as the new `deploy/nginx.conf`
(`^~` on `/accounts/`, `/static/`, `/media/`, replace the admin regex by `location ^~ /<ADMIN_URL>/`,
add `X-Real-IP` and `X-Forwarded-For` on those blocks). Then:

```bash
if sudo nginx -t; then sudo systemctl reload nginx && echo "NGINX OK"; else echo "STOP: nginx config error, file not reloaded"; fi
```

## 5. Smoke tests

```bash
DOMAIN=starthubventures.com
for p in / /gateway /cohorts /vendors /network /solutions /portfolio /games /about /apply /insights /events /terms /api/docs/ /health/; do
  printf "%-12s %s\n" "$p" "$(curl -s -o /dev/null -w '%{http_code}' https://$DOMAIN$p)"; done
for e in programs offerings cohorts stats ecosystem portfolio team timeline insights events site; do
  printf "%-10s %s\n" "$e" "$(curl -s -o /dev/null -w '%{http_code}' https://$DOMAIN/api/v1/$e/)"; done
curl -s -X POST https://$DOMAIN/api/v1/leads/ -H 'Content-Type: application/json' \
  -d '{"type":"waitlist","name":"Smoke Test","email":"smoke-test@starthubventures.com"}' -w '\nleads -> %{http_code}\n'
curl -s -X POST https://$DOMAIN/api/v1/applications/ -H 'Content-Type: application/json' \
  -d '{"startup_name":"Smoke Test","contact_email":"smoke-test@starthubventures.com","offerings":["cloud-credits"]}' -w '\napplications -> %{http_code}\n'
```

You should see: every page and endpoint `200`, `leads -> 201`, `applications -> 201`.
Afterwards delete the two "Smoke Test" rows in the admin (Leads, Startup applications).

In a browser (phone and desktop):

- [ ] Home: new headline, no stats bar, cohort band with waitlist, games teaser, "Our first cohort is forming"
- [ ] Gateway: 5 categories, "Programs announced soon", 3 tracks, "Terms apply" link
- [ ] Cohorts: Cohort 01 and 02 as Upcoming, "dates to be announced", waitlist form
- [ ] Apply: Startup, Vendor, Partner, Games tabs each open their form; `?type=vendor` opens Vendor
- [ ] `/programs` goes to `/cohorts`, `/ecosystem` goes to `/network`
- [ ] Language switch: Arabic turns the page right-to-left; reload keeps Arabic
- [ ] `/api/docs/` shows Gateway and Content sections
- [ ] Admin `https://starthubventures.com/<ADMIN_URL>/`: dashboard loads, lists open, styles load
- [ ] Confirmation email arrives for the smoke-test lead

## 6. Rollback

Migrations are additive, so the old code runs on the new database. Code rollback is enough in most cases.

```bash
APP=/var/www/shv
BK=$(ls -d $HOME/shv-backups/* | tail -1); OLD_SHA=$(cat "$BK/OLD_SHA"); echo "Rolling back to $OLD_SHA from $BK"
if sudo bash $APP/deploy/rollback.sh "$OLD_SHA"; then
  sudo cp "$BK/nginx-shv.conf" /etc/nginx/sites-available/shv
  if sudo nginx -t; then sudo systemctl reload nginx; echo "ROLLBACK OK: code $OLD_SHA, nginx restored"; else echo "STOP: nginx restore failed"; fi
else
  echo "STOP: rollback.sh failed"
fi
```

Database restore is needed only if data went wrong (it drops data written after the backup):

```bash
BK=$(ls -d $HOME/shv-backups/* | tail -1); set -a; . /var/www/shv/backend/.env; set +a
sudo systemctl stop shv-gunicorn
if sudo -u postgres pg_restore --clean --if-exists -d "$DB_NAME" "$BK/db.dump"; then echo "DB RESTORED"; else echo "STOP: restore reported errors, check before starting"; fi
sudo systemctl start shv-gunicorn
```

## 7. After deploy

- Create your own admin user (`python manage.py createsuperuser`) and delete or change `admin@gmail.com` if `manage.py seed` was ever run on this server (it sets a known password).
- In the admin: confirm programs, stats and ecosystem logos you want public (Dashboard > "What the public site shows").
- `VITE_FEATURE_DASHBOARD_V2` stays `false`.

## Known open items

- Migrations were tested on SQLite (forward, reverse, forward) only. Postgres was not available on the build host.
- `npm audit --omit=dev`: react-router 6 and zod 3 advisories need major upgrades (not done).
- Vendors, Network, Solutions, Games, About and Home bands are English-first (Phase B).
