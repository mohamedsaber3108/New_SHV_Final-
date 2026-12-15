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

`npm run build` now also pre-renders 14 public pages (`scripts/prerender.mjs`) into `dist/<route>/index.html` and writes `dist/spa.html`. If pre-rendering fails, the build prints `[prerender] WARNING` and still produces the normal site, so a deploy never breaks because of it. Always deploy the whole `dist/` folder.

Recommended once (server): make nginx fall back to `spa.html` instead of `index.html`, so unknown paths (sign-in, dashboard, 404) do not download the pre-rendered home HTML first. In `/etc/nginx/sites-available/shv`, in `location /`, change the `try_files` line to `try_files $uri $uri.html $uri/ /spa.html;`. `$uri.html` serves `/gateway` from `dist/gateway.html` with a plain 200 (without it nginx answers 301 to `/gateway/`, which disagrees with the canonical URL), then run `nginx -t && systemctl reload nginx`. The site works without this change too: a small script drops the wrong pre-rendered markup before paint.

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

## Security headers (server fix, do once)

On 2026-12-14 the live HTML had none of the security headers that `deploy/nginx.conf` sets. In nginx, any `add_header` inside a `location` block drops all `add_header` lines from the `server` block, so each location that sets its own header must repeat them.

1. Back up the site file and look at it:

```
cp /etc/nginx/sites-available/shv /root/shv-backups/nginx-shv-$(date +%F-%H%M).bak && grep -n "add_header\|location\|listen" /etc/nginx/sites-available/shv
```

2. Create a shared snippet:

```
printf '%s\n' 'add_header X-Frame-Options "DENY" always;' 'add_header X-Content-Type-Options "nosniff" always;' 'add_header Referrer-Policy "strict-origin-when-cross-origin" always;' 'add_header Strict-Transport-Security "max-age=31536000; includeSubDomains" always;' 'add_header Permissions-Policy "geolocation=(), microphone=(), camera=()" always;' > /etc/nginx/snippets/shv-security-headers.conf
```

3. Edit `/etc/nginx/sites-available/shv`: add `include snippets/shv-security-headers.conf;` inside the `server { listen 443 ... }` block, and again inside every `location` block that has its own `add_header`. To turn on HTTP/2, add `http2 on;` inside the same `server` block (the server runs nginx 1.28, which uses this form).

4. Test, then reload. Reload only if the test passes:

```
nginx -t && systemctl reload nginx && curl -sI https://shv.usamif.com/ | grep -i "x-frame\|strict-transport\|x-content"
```

Undo: copy the backup from step 1 back to `/etc/nginx/sites-available/shv`, then run `nginx -t && systemctl reload nginx`.

## shv.usamif.co

The name has no DNS record today. To serve it: add an A record for `shv.usamif.co` pointing to the server's IP, add the name to `server_name` in the nginx site, extend the certificate (`certbot --nginx -d shv.usamif.com -d shv.usamif.co`), and redirect it to `https://shv.usamif.com` so there is one canonical domain.
