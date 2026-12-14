# SHV Gateway Relaunch: deploy guide (server)

What goes live: the new site (Gateway, Cohorts, Vendors, Network, Solutions, Games, About, Apply with 4 forms,
Portfolio, Insights, Events), Arabic on every page, the admin dashboard that controls the site content,
and the lead and application emails.

This guide was rehearsed on a copy of the live layout: `main` (e244111) with old data in PostgreSQL, then
deploy, rollback and deploy again. All migrations, the seed, `check --deploy`, the frontend build, every API page,
`POST /leads` (201), `POST /applications` (201) and admin static files (200) passed.

You need: the file `shv-gateway-relaunch.patch`, SSH access, and about 15 minutes.

## 0. Before you start (once)

1. Copy the patch to the server, from your computer:

```bash
scp shv-gateway-relaunch.patch ubuntu@YOUR_SERVER:~/
```

2. On the server, open `/var/www/shv/backend/.env` and add these names with your values (never paste them in chat):
   - `EMAIL_HOST`, `EMAIL_PORT`, `EMAIL_HOST_USER`, `EMAIL_HOST_PASSWORD`, `DEFAULT_FROM_EMAIL` (required: gunicorn does not start without `EMAIL_HOST_USER` and `EMAIL_HOST_PASSWORD`)
   - `MEDIA_ROOT=/var/www/shv/media`
   - `NUM_PROXIES=1` (use 2 if a load balancer or CDN sits in front of nginx)

3. Check who owns the app folder: `stat -c %U /var/www/shv`.
   If it prints `root`, run `sudo -i`, then `cp /home/ubuntu/shv-gateway-relaunch.patch /root/`, and paste every block below in that root shell.

4. Node must be 18 or newer: `node -v`.

5. If your domain is not `starthubventures.com`, run `DOMAIN=your-domain.com` first, in the same shell.

## Block 1: deploy

Backs up the database, the code and the settings first. Prints STOP and changes nothing more on any failure. Does not close your session.

```bash
APP=${APP:-/var/www/shv}
PATCH=${PATCH:-$HOME/shv-gateway-relaunch.patch}
DOMAIN=${DOMAIN:-starthubventures.com}
BASE=e244111
BK=$HOME/shv-backups/$(date +%Y%m%d-%H%M%S)
mkdir -p "$BK"
OLD_SHA=$(git -C $APP rev-parse --short HEAD); echo "$OLD_SHA" > "$BK/OLD_SHA"; echo "Live before deploy: $OLD_SHA"
set -a; . $APP/backend/.env; set +a
if [ ! -s "$PATCH" ]; then echo "STOP: patch file not found at $PATCH"
elif [ -n "$(git -C $APP status --porcelain --untracked-files=no)" ]; then echo "STOP: $APP has uncommitted changes. Run: git -C $APP status"
elif ! git -C $APP cat-file -e "$BASE^{commit}" 2>/dev/null && ! git -C $APP fetch -q origin main; then echo "STOP: cannot get commit $BASE (git fetch failed)"
elif ! git -C $APP merge-base --is-ancestor HEAD "$BASE"; then echo "STOP: live code $OLD_SHA has commits that are not in $BASE. Tell the developer before going on."
elif [ -z "$EMAIL_HOST_USER" ] || [ -z "$EMAIL_HOST_PASSWORD" ]; then echo "STOP: add EMAIL_HOST_USER and EMAIL_HOST_PASSWORD to $APP/backend/.env first"
elif ! sudo -u postgres pg_dump -Fc "$DB_NAME" > "$BK/db.dump" || [ ! -s "$BK/db.dump" ]; then echo "STOP: database backup failed, nothing changed"
elif ! tar --exclude=shv/frontend/node_modules --exclude=shv/backend/venv -czf "$BK/code.tgz" -C "$(dirname $APP)" "$(basename $APP)"; then echo "STOP: code backup failed, nothing changed"
else
  cp $APP/backend/.env "$BK/backend.env"; sudo cp /etc/nginx/sites-available/shv "$BK/nginx-shv.conf" 2>/dev/null
  echo "BACKUP OK in $BK"
  cd $APP
  if git checkout -q -B shv/gateway-relaunch "$BASE" && git apply --index "$PATCH" && git -c user.name="SHV deploy" -c user.email="deploy@$DOMAIN" commit -qm "SHV gateway relaunch (patch from shv/gateway-relaunch)"; then
    echo "CODE OK: $(git rev-parse --short HEAD)"
    printf 'VITE_API_URL=https://%s/api/v1\nVITE_FEATURE_DASHBOARD_V2=false\n' "$DOMAIN" > $APP/frontend/.env.production
    sudo mkdir -p "${MEDIA_ROOT:-$APP/media}" && sudo chown -R www-data:www-data "${MEDIA_ROOT:-$APP/media}"
    cd $APP/backend && . venv/bin/activate
    export DJANGO_SETTINGS_MODULE=config.settings.production
    if pip install -q -r requirements/production.txt \
       && python manage.py migrate --noinput \
       && python manage.py seed_gateway \
       && python manage.py collectstatic --noinput -v0 \
       && python manage.py check --deploy --fail-level ERROR; then
      echo "BACKEND OK"
      cd $APP/frontend
      if { npm ci --no-audit --no-fund || npm ci --no-audit --no-fund; } && npm run build; then
        sudo systemctl restart shv-gunicorn
        sleep 4
        if curl -sf https://$DOMAIN/health/ > /dev/null; then echo "DEPLOY OK: $(git -C $APP rev-parse --short HEAD). Now run block 2 (nginx) and block 3 (checks)."
        else echo "STOP: health check failed. Look at: sudo journalctl -u shv-gunicorn -n 50. Then run block 4 (rollback)."; fi
      else echo "STOP: frontend build failed. Run block 4 (rollback)."; fi
    else echo "STOP: backend step failed (see the error above). Run block 4 (rollback)."; fi
  else echo "STOP: patch did not apply. Nothing deployed. Run: git -C $APP checkout -q $OLD_SHA"; fi
fi
```

You should see: `BACKUP OK`, `CODE OK`, 7 lines `Applying ... OK`, `Seeded: programs=8 ...`, `BACKEND OK`, Vite `built in`, then `DEPLOY OK`.

## Block 2: nginx (once)

Makes 4 changes to `/etc/nginx/sites-available/shv`, keeps a copy of the old file, tests it, and puts the old file back if the test fails.
Without it, admin pages after the first one, admin styles and uploaded logos give 404.

```bash
CONF=${CONF:-/etc/nginx/sites-available/shv}
ENVF=${ENVF:-/var/www/shv/backend/.env}
ADMIN=$(grep -E '^ADMIN_URL=' "$ENVF" | cut -d= -f2- | tr -d "\"' /")
if [ ! -f "$CONF" ]; then echo "STOP: $CONF not found. Check: ls /etc/nginx/sites-available/"
elif [ -z "$ADMIN" ]; then echo "STOP: ADMIN_URL is empty in backend/.env"
else
  sudo cp "$CONF" "$CONF.bak-$(date +%Y%m%d-%H%M%S)"
  sudo sed -i -E \
    -e 's#location[[:space:]]+/accounts/[[:space:]]*\{#location ^~ /accounts/ {#' \
    -e 's#location[[:space:]]+/static/[[:space:]]*\{#location ^~ /static/ {#' \
    -e 's#location[[:space:]]+/media/[[:space:]]*\{#location ^~ /media/ {#' \
    -e 's#location[[:space:]]+~[[:space:]]+\^/\[a-z0-9\\-\]\+/\$[[:space:]]*\{#location ^~ /'"$ADMIN"'/ {#' \
    "$CONF"
  echo "--- the 4 lines now read:"; grep -nE 'location \^~ /(accounts|static|media|'"$ADMIN"')/' "$CONF"
  if sudo nginx -t; then sudo systemctl reload nginx && echo "NGINX OK"
  else LAST=$(ls -t "$CONF".bak-* | head -1); sudo cp "$LAST" "$CONF"; echo "STOP: nginx test failed, old file restored from $LAST"; fi
fi
```

You should see the 4 changed lines, then `NGINX OK`.

## Block 3: checks

```bash
DOMAIN=${DOMAIN:-starthubventures.com}
for p in / /gateway /cohorts /vendors /network /solutions /portfolio /games /about /apply /insights /events /terms /login /api/docs/ /health/; do
  printf "%-12s %s\n" "$p" "$(curl -s -o /dev/null -w '%{http_code}' https://$DOMAIN$p)"; done
for e in programs offerings cohorts stats ecosystem portfolio team timeline insights events site; do
  printf "%-10s %s\n" "$e" "$(curl -s -o /dev/null -w '%{http_code}' https://$DOMAIN/api/v1/$e/)"; done
curl -s -X POST https://$DOMAIN/api/v1/leads/ -H 'Content-Type: application/json' \
  -d '{"type":"waitlist","name":"Smoke Test","email":"smoke-test@starthubventures.com"}' -o /dev/null -w 'leads -> %{http_code}\n'
curl -s -X POST https://$DOMAIN/api/v1/applications/ -H 'Content-Type: application/json' \
  -d '{"startup_name":"Smoke Test","contact_email":"smoke-test@starthubventures.com","offerings":["cloud-credits"]}' -o /dev/null -w 'applications -> %{http_code}\n'
```

You should see: every line `200`, `leads -> 201`, `applications -> 201`.

In the browser, on a phone and a computer:
- [ ] Home: new headline, cohort waitlist, games teaser, "Our first cohort is forming"
- [ ] Gateway: 5 program areas, "Programs announced soon", 3 tracks
- [ ] Cohorts: Cohort 01 and 02 upcoming, dates to be announced
- [ ] Apply: Startup, Vendor, Partner and Games tabs each open their form
- [ ] `/programs` opens Cohorts, `/ecosystem` opens Network
- [ ] Language button: Arabic turns every page right-to-left, and stays after a reload
- [ ] Admin at `https://your-domain/<ADMIN_URL>/`: dashboard, lists and styles load
- [ ] The smoke-test confirmation email arrives. Then delete the two "Smoke Test" rows in the admin (Leads, Startup applications).

## Block 4: rollback (only if something failed)

Puts back the old code and the old frontend files from the backup, and the old nginx file.
The new database tables stay; the old code does not use them. Rehearsed: works.

```bash
APP=${APP:-/var/www/shv}
BK=$(ls -d $HOME/shv-backups/* | tail -1); OLD_SHA=$(cat "$BK/OLD_SHA"); echo "Rolling back to $OLD_SHA using backup $BK"
cd $APP
if git checkout -q -f "$OLD_SHA"; then
  rm -f $APP/frontend/.env.production
  cd $APP/backend && . venv/bin/activate
  pip install -q -r requirements/production.txt
  DJANGO_SETTINGS_MODULE=config.settings.production python manage.py collectstatic --noinput -v0
  # Put back the exact frontend files that were live before (from the backup), no rebuild needed.
  TMPR=$(mktemp -d)
  if tar -xzf "$BK/code.tgz" -C "$TMPR" "$(basename $APP)/frontend/dist" 2>/dev/null; then
    rm -rf $APP/frontend/dist && cp -a "$TMPR/$(basename $APP)/frontend/dist" $APP/frontend/dist && echo "frontend restored from backup"
  else echo "WARNING: backup has no frontend/dist; rebuild it: cd $APP/frontend && npm install && npm run build"; fi
  rm -rf "$TMPR"
  sudo systemctl restart shv-gunicorn
  if [ -f "$BK/nginx-shv.conf" ]; then sudo cp "$BK/nginx-shv.conf" /etc/nginx/sites-available/shv && sudo nginx -t && sudo systemctl reload nginx; fi
  echo "ROLLBACK OK: code is $OLD_SHA. The new tables stay in the database; the old code does not use them."
else
  echo "STOP: git checkout failed"
fi
```

## Block 5: database restore (only if data went wrong)

It removes everything written after the backup.

```bash
BK=$(ls -d $HOME/shv-backups/* | tail -1); set -a; . /var/www/shv/backend/.env; set +a
sudo systemctl stop shv-gunicorn
if sudo -u postgres pg_restore --clean --if-exists -d "$DB_NAME" "$BK/db.dump"; then echo "DB RESTORED"; else echo "STOP: restore reported errors, check before starting"; fi
sudo systemctl start shv-gunicorn
```

## Block 6: after deploy (once)

Make your own admin account, then lock the old demo accounts. Their passwords (`Admin1234!`, `Demo1234!`) are public in the repo.

```bash
cd /var/www/shv/backend && . venv/bin/activate && export DJANGO_SETTINGS_MODULE=config.settings.production
python manage.py createsuperuser
python manage.py shell -c "from django.contrib.auth import get_user_model as g; n=g().objects.filter(email__in=['admin@gmail.com','founder@gmail.com']).update(is_active=False, is_staff=False, is_superuser=False); print(n, 'demo accounts locked')"
```

Then in the admin:
- Dashboard > "What the public site shows": publish only what is true (programs, stats, logos, portfolio, team).
- Site settings: contact email, social links, announcement bar, which pages show.
- The demo data from the old seed (4 sample events, the NeuralCart application) is not shown publicly until you publish it. Delete it in Events and Startup applications if you do not need it.

## Later

- The server is now on a local branch `shv/gateway-relaunch`. `deploy/deploy.sh` pulls `main`, so do not run it until this branch is merged on GitHub. After the merge: `git -C /var/www/shv checkout -q main && git -C /var/www/shv pull -q origin main`, then `deploy.sh` works again.
- `VITE_FEATURE_DASHBOARD_V2` stays `false` (phase 2).
