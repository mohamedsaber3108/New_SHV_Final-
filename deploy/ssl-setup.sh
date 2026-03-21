#!/bin/bash
# ============================================================
# deploy/ssl-setup.sh
# Install Let's Encrypt SSL via Certbot.
# Run AFTER ec2-setup.sh and AFTER your DNS A record is live.
# Usage: bash ssl-setup.sh YOUR_DOMAIN admin@gmail.com
# ============================================================
set -euo pipefail

DOMAIN="${1:-}"
EMAIL="${2:-admin@gmail.com}"

if [ -z "$DOMAIN" ]; then
  echo "Usage: bash ssl-setup.sh <domain> <email>"
  echo "Example: bash ssl-setup.sh starthubventures.com admin@gmail.com"
  exit 1
fi

echo "→ Installing Certbot..."
apt-get install -y certbot python3-certbot-nginx -q

echo "→ Obtaining SSL certificate for ${DOMAIN}..."
certbot --nginx \
  -d "${DOMAIN}" \
  -d "www.${DOMAIN}" \
  --non-interactive \
  --agree-tos \
  --email "${EMAIL}" \
  --redirect

echo "→ Testing certificate renewal..."
certbot renew --dry-run

echo "→ Setting up auto-renewal cron..."
(crontab -l 2>/dev/null; echo "0 3 * * * certbot renew --quiet && systemctl reload nginx") | sort -u | crontab -

echo ""
echo "✅ SSL configured for https://${DOMAIN}"
echo "   Auto-renewal runs daily at 3 AM."
