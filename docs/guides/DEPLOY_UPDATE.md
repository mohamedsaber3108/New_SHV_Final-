# Updating shv.usamif.com

The server deploys from `mohamedsaber3108/New_SHV_Final-`, branch `main`.
On the server that repo is the git remote `final`, checked out as the local branch `live`.

Server: Ubuntu, app in `/var/www/shv`, service `shv-gunicorn`, nginx site `shv`.

Do not run the old `deploy/deploy.sh`. It pulls `origin main`, which is the old code.

## Frontend-only change

Run as root:

```
cd /var/www/shv && git fetch -q final main && git checkout -q -B live final/main && cd frontend && npm ci --no-audit --no-fund && npm run build && git -C /var/www/shv log --oneline -1
```

The last line must show the merged commit. Nginx serves the new `frontend/dist` at once. No restart is needed.

## Change that touches the backend

Run as root, after the frontend block above:

```
cd /var/www/shv/backend && source venv/bin/activate && pip install -q -r requirements/production.txt && python manage.py migrate --noinput && python manage.py collectstatic --noinput && systemctl restart shv-gunicorn && systemctl is-active shv-gunicorn
```

The last line must say `active`.

## Check

```
curl -s -o /dev/null -w "%{http_code}\n" https://shv.usamif.com/
```

Must print `200`. Then open the site and press Ctrl+F5.

## Roll back

Go back to the commit before the update, then rebuild:

```
cd /var/www/shv && git log --oneline -5
```

Pick the previous commit id from that list, then:

```
cd /var/www/shv && git checkout -q -B live PREVIOUS_ID && cd frontend && npm ci --no-audit --no-fund && npm run build
```

Replace `PREVIOUS_ID` with the id. Backend rollbacks that undo a migration need the developer.

Database backups from earlier deploys are in `/root/shv-backups/`.
