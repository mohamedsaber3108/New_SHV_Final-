#!/bin/bash
# ============================================================
# deploy/deploy.sh
# One-command deploy — pull latest code, migrate, restart.
# Run from the server as root or sudo:
#   bash /var/www/shv/deploy/deploy.sh
# ============================================================
set -euo pipefail

APP_DIR="/var/www/shv"
BACKEND="${APP_DIR}/backend"
FRONTEND="${APP_DIR}/frontend"

echo "═══════════════════════════════════════════"
echo "  SHV Deploy — $(date '+%Y-%m-%d %H:%M:%S')"
echo "═══════════════════════════════════════════"

# ── 1. Pull latest code ─────────────────────────────────────
echo "→ Pulling latest code..."
cd "${APP_DIR}"
git pull origin main

# ── 2. Backend ──────────────────────────────────────────────
echo "→ Installing Python dependencies..."
cd "${BACKEND}"
source venv/bin/activate
pip install -r requirements/production.txt -q

echo "→ Running migrations..."
DJANGO_SETTINGS_MODULE=config.settings.production python manage.py migrate --noinput

echo "→ Collecting static files..."
DJANGO_SETTINGS_MODULE=config.settings.production python manage.py collectstatic --noinput

# ── 3. Frontend build ───────────────────────────────────────
if [ -d "${FRONTEND}" ]; then
  echo "→ Building React frontend..."
  cd "${FRONTEND}"
  npm ci --silent
  npm run build
  mkdir -p /var/www/shv/frontend/dist
  echo "  ↳ Frontend built to ${FRONTEND}/dist"
fi

# ── 4. Restart services ─────────────────────────────────────
echo "→ Restarting Gunicorn..."
systemctl restart shv-gunicorn

echo "→ Reloading Nginx..."
nginx -t && systemctl reload nginx

echo ""
echo "✅ Deploy complete — $(date '+%H:%M:%S')"
