# Start Hub Ventures — Full Stack MVP

A production-ready platform for the Start Hub Ventures ecosystem.
**React frontend · Django REST API · PostgreSQL · JWT auth · AWS EC2**

---

## Stack

| Layer | Technology |
|---|---|
| Frontend | React 18 + TypeScript + Vite + Tailwind CSS |
| Backend | Django 5 + Django REST Framework 3.15 |
| Auth | JWT (simplejwt) + django-allauth (Google OAuth) |
| Database | PostgreSQL 16 (SQLite for local dev) |
| API Docs | drf-spectacular → Swagger UI at `/api/docs/` |
| Admin | Django Admin + django-unfold |
| Server | Gunicorn + Nginx + Let's Encrypt SSL |
| Deploy | AWS EC2 Ubuntu 22.04 |

---

## Local Setup

### Prerequisites
- Python 3.12
- Node.js 18+
- Git

### 1 — Clone

```bash
git clone https://github.com/YOUR_ORG/shv.git
cd shv
```

### 2 — Backend

```bash
cd backend

# Create virtual environment
python3.12 -m venv venv
source venv/bin/activate       # Windows: venv\Scripts\activate

# Install dependencies
pip install -r requirements/development.txt

# Configure environment
cp .env.example .env
# Edit .env — the defaults work for SQLite local dev without any changes

# Run migrations
python manage.py migrate

# Seed database (creates admin@gmail.com + demo data)
python manage.py seed

# Start dev server
python manage.py runserver
```

Backend runs at: **http://localhost:8000**
Swagger UI: **http://localhost:8000/api/docs/**
Admin panel: **http://localhost:8000/admin/**

**Default credentials (seeded):**
| Account | Email | Password |
|---|---|---|
| Admin | `admin@gmail.com` | `Admin1234!` |
| Demo Founder | `founder@gmail.com` | `Demo1234!` |

### 3 — Frontend

```bash
cd frontend

# Install dependencies
npm install

# Configure API URL
cp .env.example .env
# Default VITE_API_URL=http://localhost:8000/api/v1 works out of the box

# Start dev server
npm run dev
```

Frontend runs at: **http://localhost:5173**

---

## Environment Variables

### Backend (`backend/.env`)

```env
SECRET_KEY=your-very-long-random-secret-key
DEBUG=False
ALLOWED_HOSTS=yourdomain.com,www.yourdomain.com
ADMIN_URL=your-secret-admin-path/   # hides /admin/ in production

# Database (leave blank for SQLite in dev)
DB_ENGINE=django.db.backends.postgresql
DB_NAME=shv
DB_USER=shv_user
DB_PASSWORD=your-db-password
DB_HOST=localhost
DB_PORT=5432

# Frontend (for CORS + password reset links)
FRONTEND_URL=https://yourdomain.com
CORS_ALLOWED_ORIGINS=https://yourdomain.com

# Google OAuth (optional — configure in Google Cloud Console)
GOOGLE_CLIENT_ID=
GOOGLE_CLIENT_SECRET=

# Email (Gmail app password for MVP)
EMAIL_HOST=smtp.gmail.com
EMAIL_PORT=587
EMAIL_HOST_USER=your-gmail@gmail.com
EMAIL_HOST_PASSWORD=your-app-password
DEFAULT_FROM_EMAIL=noreply@starthubventures.com

# Media
MEDIA_ROOT=/var/www/shv/media
MAX_UPLOAD_SIZE_MB=10
```

### Frontend (`frontend/.env`)

```env
VITE_API_URL=http://localhost:8000/api/v1
```

---

## API Reference

All routes are prefixed with `/api/v1/`.
Protected routes require: `Authorization: Bearer <access_token>`

### Auth
| Method | Endpoint | Auth | Description |
|---|---|---|---|
| POST | `/auth/register/` | ❌ | Create account → returns JWT pair |
| POST | `/auth/login/` | ❌ | Login → returns JWT pair + user |
| POST | `/auth/logout/` | ✅ | Blacklist refresh token |
| POST | `/auth/token/refresh/` | ❌ | Rotate access token |
| POST | `/auth/password/reset/` | ❌ | Send reset email |
| POST | `/auth/password/reset/confirm/` | ❌ | Confirm reset with uid+token |

### User
| Method | Endpoint | Auth | Description |
|---|---|---|---|
| GET | `/users/me/` | ✅ | Get current user |
| PATCH | `/users/me/` | ✅ | Update profile |
| DELETE | `/users/me/` | ✅ | Soft-delete account |
| POST | `/users/me/avatar/` | ✅ | Upload avatar |
| POST | `/users/me/change-password/` | ✅ | Change password |

### Applications
| Method | Endpoint | Auth | Description |
|---|---|---|---|
| POST | `/applications/` | ❌ | Submit application (anon or auth) |
| GET | `/applications/mine/` | ✅ | Get my application |
| PATCH | `/applications/<uuid>/status/` | 🔒 Admin | Update status |

### Events
| Method | Endpoint | Auth | Description |
|---|---|---|---|
| GET | `/events/` | ❌ | List published events |
| GET | `/events/<uuid>/` | ❌ | Event detail |

### System
| Endpoint | Description |
|---|---|
| `GET /health/` | DB health check |
| `GET /api/docs/` | Swagger UI |
| `GET /api/redoc/` | ReDoc |

---

## Running Tests

```bash
cd backend
source venv/bin/activate
pip install -r requirements/test.txt
pytest
```

Run with coverage:
```bash
pytest --cov=apps --cov-report=term-missing
```

---

## AWS Deployment

### Prerequisites
- EC2 instance: Ubuntu 22.04 LTS, t2.micro (or t3.small for better perf)
- Domain name with A record pointing to EC2's public IP
- GitHub repo with your code

### Step 1 — SSH into EC2

```bash
ssh -i your-key.pem ubuntu@YOUR_EC2_IP
```

### Step 2 — Bootstrap server

```bash
# Download and run the setup script
sudo bash -c "$(curl -fsSL https://raw.githubusercontent.com/YOUR_ORG/shv/main/deploy/ec2-setup.sh)"
```

Or manually:
```bash
git clone https://github.com/YOUR_ORG/shv.git /var/www/shv
cd /var/www/shv
sudo bash deploy/ec2-setup.sh
```

### Step 3 — Configure environment

```bash
cp /var/www/shv/backend/.env.example /var/www/shv/backend/.env
nano /var/www/shv/backend/.env   # fill in all values
```

Update `deploy/nginx.conf` — replace `YOUR_DOMAIN` with your actual domain.

### Step 4 — Deploy

```bash
sudo bash /var/www/shv/deploy/deploy.sh
```

### Step 5 — SSL

```bash
# DNS must already be pointing to this server
sudo bash /var/www/shv/deploy/ssl-setup.sh yourdomain.com admin@gmail.com
```

### Step 6 — Verify

```
https://yourdomain.com          → React frontend
https://yourdomain.com/api/docs/ → Swagger UI
https://yourdomain.com/health/   → {"status": "ok"}
```

---

## Google OAuth Setup (Optional)

1. Go to [Google Cloud Console](https://console.cloud.google.com)
2. Create a project → Enable "Google+ API"
3. OAuth 2.0 credentials → Web application
4. Authorized redirect URIs:
   - `https://yourdomain.com/accounts/google/login/callback/`
5. Copy Client ID + Secret to `backend/.env`
6. In Django Admin → Sites → set domain to `yourdomain.com`
7. In Django Admin → Social Applications → add Google with your credentials

---

## Project Structure

```
shv/
├── backend/
│   ├── apps/
│   │   ├── accounts/        # Auth, User model, profile APIs
│   │   ├── applications/    # Startup application form + API
│   │   ├── core/            # TimeStampedModel, renderer, pagination
│   │   └── events/          # Events listing API
│   ├── config/
│   │   ├── settings/        # base / development / production / test
│   │   ├── urls.py
│   │   └── wsgi.py
│   ├── templates/emails/    # Welcome + password reset HTML emails
│   ├── tests/               # pytest — unit + integration
│   ├── requirements/        # base / dev / prod / test
│   ├── manage.py
│   └── .env.example
├── frontend/
│   ├── src/
│   │   ├── services/api.ts  # Axios + JWT interceptors
│   │   ├── contexts/        # AuthContext (JWT-based)
│   │   ├── pages/           # All route pages
│   │   └── components/      # UI components + dashboard
│   └── .env.example
├── deploy/
│   ├── ec2-setup.sh         # Full server bootstrap
│   ├── nginx.conf           # Reverse proxy + SSL
│   ├── gunicorn.service     # Systemd unit
│   ├── ssl-setup.sh         # Certbot
│   ├── deploy.sh            # One-command deploy
│   └── rollback.sh          # One-command rollback
└── README.md
```

---

## Post-MVP Roadmap (Out of Scope — Noted)

| Feature | Notes |
|---|---|
| S3 file storage | Add `django-storages` + change `DEFAULT_FILE_STORAGE` |
| AWS SES email | Change `EMAIL_BACKEND` to `django_ses.SESBackend` |
| Celery task queue | Add `celery` + `redis` for async email/tasks |
| Additional OAuth providers | Add to `allauth.socialaccount.providers` |
| Portfolio Tracker dashboard | Backend model + API ready to add |
| Messages / inbox | Backend ready for direct messages model |
| Staging environment | Add `config/settings/staging.py` |
