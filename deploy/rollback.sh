#!/bin/bash
# ============================================================
# deploy/rollback.sh
# Roll back to a previous git commit.
# Usage: bash rollback.sh          (shows last 10 commits)
#        bash rollback.sh <sha>    (rolls back to that commit)
# ============================================================
set -euo pipefail

APP_DIR="/var/www/shv"
BACKEND="${APP_DIR}/backend"
TARGET="${1:-}"

cd "${APP_DIR}"

if [ -z "$TARGET" ]; then
  echo "Last 10 commits:"
  git log --oneline -10
  echo ""
  echo "Usage: bash rollback.sh <commit-sha>"
  exit 0
fi

echo "→ Rolling back to: ${TARGET}"
git checkout "${TARGET}"

echo "→ Re-running migrations (if needed)..."
cd "${BACKEND}"
source venv/bin/activate
DJANGO_SETTINGS_MODULE=config.settings.production python manage.py migrate --noinput

echo "→ Collecting static..."
DJANGO_SETTINGS_MODULE=config.settings.production python manage.py collectstatic --noinput

echo "→ Restarting services..."
systemctl restart shv-gunicorn
nginx -t && systemctl reload nginx

echo "✅ Rolled back to ${TARGET}"
echo "   To return to main: git checkout main && bash deploy/deploy.sh"
