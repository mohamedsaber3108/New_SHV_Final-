"""
Development settings — DEBUG=True, SQLite for quick local start.
Override DB_* env vars in .env to use PostgreSQL locally.
"""
from .base import *  # noqa: F403, F401
from decouple import config

DEBUG = True

# SQLite for fast local development — override with DB_NAME etc. for Postgres
DB_ENGINE = config("DB_ENGINE", default="django.db.backends.sqlite3")
if DB_ENGINE == "django.db.backends.sqlite3":
    DATABASES = {
        "default": {
            "ENGINE": "django.db.backends.sqlite3",
            "NAME": BASE_DIR / "db.sqlite3",  # noqa: F405
        }
    }
else:
    DATABASES = {
        "default": {
            "ENGINE": DB_ENGINE,
            "NAME": config("DB_NAME", default="shv"),
            "USER": config("DB_USER", default="postgres"),
            "PASSWORD": config("DB_PASSWORD", default=""),
            "HOST": config("DB_HOST", default="localhost"),
            "PORT": config("DB_PORT", default="5432"),
            "CONN_MAX_AGE": 600,
        }
    }

# Relaxed CORS for development
CORS_ALLOW_ALL_ORIGINS = True

# Email — print to console so no SMTP needed locally
EMAIL_BACKEND = "django.core.mail.backends.console.EmailBackend"
DEFAULT_FROM_EMAIL = "noreply@starthubventures.com"

# Faster password hashing in dev/tests
PASSWORD_HASHERS = [
    "django.contrib.auth.hashers.MD5PasswordHasher",
]
