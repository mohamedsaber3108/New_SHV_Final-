#!/bin/bash
# ============================================================
# deploy/ec2-setup.sh
# Full idempotent bootstrap for Ubuntu 22.04 LTS (t2.micro)
# Run once after SSH into a fresh EC2 instance:
#   bash ec2-setup.sh
# ============================================================
set -euo pipefail

# ── Config — edit these before running ──────────────────────
APP_DIR="/var/www/shv"
REPO_URL="https://github.com/YOUR_ORG/shv.git"   # ← set your repo
DB_NAME="shv"
DB_USER="shv_user"
# DB_PASSWORD set via environment or prompted
PYTHON="python3.12"
# ────────────────────────────────────────────────────────────

echo "═══════════════════════════════════════════"
echo "  SHV EC2 Bootstrap"
echo "═══════════════════════════════════════════"

# ── 1. System packages ──────────────────────────────────────
echo "→ Updating system..."
apt-get update -qq && apt-get upgrade -y -qq

echo "→ Installing dependencies..."
apt-get install -y -qq \
  python3.12 python3.12-venv python3.12-dev python3-pip \
  git nginx postgresql postgresql-contrib \
  certbot python3-certbot-nginx \
  build-essential libpq-dev curl ufw

# ── 2. Firewall ─────────────────────────────────────────────
echo "→ Configuring UFW..."
ufw allow 22/tcp
ufw allow 80/tcp
ufw allow 443/tcp
ufw --force enable

# ── 3. PostgreSQL ───────────────────────────────────────────
echo "→ Configuring PostgreSQL..."
systemctl enable postgresql
systemctl start postgresql

# Create DB + user idempotently
sudo -u postgres psql -tc "SELECT 1 FROM pg_database WHERE datname='${DB_NAME}'" | grep -q 1 || \
  sudo -u postgres psql -c "CREATE DATABASE ${DB_NAME};"

sudo -u postgres psql -tc "SELECT 1 FROM pg_roles WHERE rolname='${DB_USER}'" | grep -q 1 || \
  sudo -u postgres psql -c "CREATE USER ${DB_USER} WITH PASSWORD '${DB_PASSWORD:-changeme}';"

sudo -u postgres psql -c "GRANT ALL PRIVILEGES ON DATABASE ${DB_NAME} TO ${DB_USER};"

# ── 4. App directory ────────────────────────────────────────
echo "→ Setting up app directory..."
mkdir -p "${APP_DIR}/media" "${APP_DIR}/staticfiles" "${APP_DIR}/logs"

if [ -d "${APP_DIR}/.git" ]; then
  echo "  ↳ Repo already cloned, pulling latest..."
  cd "${APP_DIR}" && git pull origin main
else
  echo "  ↳ Cloning repo..."
  git clone "${REPO_URL}" "${APP_DIR}"
fi

# ── 5. Python virtual environment ──────────────────────────
echo "→ Setting up Python venv..."
cd "${APP_DIR}/backend"

if [ ! -d "venv" ]; then
  ${PYTHON} -m venv venv
fi

source venv/bin/activate
pip install --upgrade pip -q
pip install -r requirements/production.txt -q

# ── 6. Django setup ─────────────────────────────────────────
echo "→ Running Django setup..."
# .env must exist — copy .env.example and fill in values first
if [ ! -f ".env" ]; then
  echo "  ⚠ WARNING: .env not found. Copying .env.example — fill in values!"
  cp .env.example .env
fi

export DJANGO_SETTINGS_MODULE=config.settings.production

python manage.py migrate --noinput
python manage.py collectstatic --noinput
python manage.py seed

# ── 7. Gunicorn systemd service ─────────────────────────────
echo "→ Installing Gunicorn systemd service..."
cp "${APP_DIR}/deploy/gunicorn.service" /etc/systemd/system/shv-gunicorn.service
systemctl daemon-reload
systemctl enable shv-gunicorn
systemctl restart shv-gunicorn

# ── 8. Nginx ────────────────────────────────────────────────
echo "→ Configuring Nginx..."
cp "${APP_DIR}/deploy/nginx.conf" /etc/nginx/sites-available/shv
ln -sf /etc/nginx/sites-available/shv /etc/nginx/sites-enabled/shv
rm -f /etc/nginx/sites-enabled/default
nginx -t && systemctl reload nginx

# ── 9. File permissions ─────────────────────────────────────
chown -R www-data:www-data "${APP_DIR}/media" "${APP_DIR}/staticfiles"
chmod -R 755 "${APP_DIR}/media"

echo ""
echo "═══════════════════════════════════════════"
echo "  ✅ Bootstrap complete!"
echo "  Next: run deploy/ssl-setup.sh once DNS is pointing to this server."
echo "═══════════════════════════════════════════"
