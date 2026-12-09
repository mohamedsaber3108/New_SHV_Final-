"""
Test settings — in-memory SQLite, fast password hashing, no email.
"""
from .base import *  # noqa: F403, F401

DEBUG = True

DATABASES = {
    "default": {
        "ENGINE": "django.db.backends.sqlite3",
        "NAME": ":memory:",
    }
}

EMAIL_BACKEND = "django.core.mail.backends.locmem.EmailBackend"

PASSWORD_HASHERS = [
    "django.contrib.auth.hashers.MD5PasswordHasher",
]

# Disable throttling during tests
REST_FRAMEWORK = {
    **REST_FRAMEWORK,  # noqa: F405
    "DEFAULT_THROTTLE_CLASSES": [],
    # Scoped throttles (auth, leads, applications) need a rate; make them generous
    # here. Throttle tests override these rates explicitly.
    "DEFAULT_THROTTLE_RATES": {
        "auth": "1000/minute",
        "leads": "1000/hour",
        "applications": "1000/hour",
        "public_read": "100000/hour",
    },
}
