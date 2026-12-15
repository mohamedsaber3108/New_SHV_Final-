# Deploy SHV to shv.usamif.com

Copy-paste, in order. Run on the server as root. Do not run the old `deploy/deploy.sh`: it pulls the old repo.

Server: Ubuntu EC2, IP `13.63.56.36`, app in `/var/www/shv`, service `shv-gunicorn`, nginx site `/etc/nginx/sites-available/shv`.

Order: merge -> SSH -> backup -> pull + install + build (frontend) -> install + migrations + static + restart (backend) -> nginx -> verify.

## Env vars

No new variable is required for this release. Optional ones, in `/var/www/shv/backend/.env` (restart gunicorn after editing):

| Variable | Default | Effect |
|---|---|---|
| `API_DOCS_PUBLIC` | `True` | `False` makes `/api/docs/`, `/api/redoc/`, `/api/schema/` staff-only |
| `EMAIL_HOST`, `EMAIL_PORT`, `EMAIL_HOST_USER`, `EMAIL_HOST_PASSWORD`, `DEFAULT_FROM_EMAIL` | placeholder | Real email (password reset, lead confirmations) |
| `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET` | empty | Google sign-in |

Frontend flags, in `/var/www/shv/frontend/.env`, read at `npm run build`:

| Variable | Turn on when |
|---|---|
| `VITE_FEATURE_PASSWORD_RESET=true` | Real SMTP works |
| `VITE_FEATURE_GOOGLE_AUTH=true` | Google keys are set |

This release has **backend changes and 2 migrations** (`events/0003`, `applications/0003`). Both are safe: one changes a default only, the other adds a table and writes one "submitted" row per existing application. No existing data is changed or removed.

**1. Already done:** [PR #8](https://github.com/mohamedsaber3108/New_SHV_Final-/pull/8) and the audit-fix PR are merged into `main` in `mohamedsaber3108/New_SHV_Final-`. The server deploys from `main` of that repo (git remote `final`, local branch `live`).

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

## Rollback

Use this if the new release breaks the site. The live version before this release is `30051c9`.

Run as root. First reverse the two migrations while the new code is still checked out (the old code does not know about the status history table):

```
cd /var/www/shv/backend && source venv/bin/activate && python manage.py migrate --noinput applications 0002 && python manage.py migrate --noinput events 0002
```

Then put the old code back, rebuild and restart:

```
cd /var/www/shv && git checkout -q -B live 30051c9 && cd frontend && npm ci --no-audit --no-fund && npm run build && systemctl restart shv-gunicorn && systemctl is-active shv-gunicorn
```

To roll back the nginx line: restore the `.bak` file from step 6 and run `nginx -t && systemctl reload nginx`.

If data was lost, restore the step 3 backup (this replaces current data):

```
cd /var/www/shv/backend && source venv/bin/activate && python manage.py loaddata /root/shv-backups/db-YYYY-MM-DD-HHMM.json
```

Verify: the same command as step 7. After a rollback, `/gateway` answers 301 again (the old build), which is expected.

**Set by hand (unchanged):** AWS security group open only on 80 and 443 (22 for SSH from your IP); DNS for `shv.usamif.co`; SMTP values in backend `.env`.

## Must be done by hand

- Unpublish the 4 seeded events in the admin (Events), unless they are real.
- DNS: A record `shv.usamif.co` -> `13.63.56.36`, then `certbot --nginx -d shv.usamif.com -d shv.usamif.co`.
- SMTP account values in backend `.env`, then rebuild the frontend with `VITE_FEATURE_PASSWORD_RESET=true`.
- Real Terms and Privacy text (pages stay `noindex` until then).
- AWS security group: inbound 80 and 443 open; 22 only from your IP.
