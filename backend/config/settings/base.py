"""
Base settings — shared across all environments.
Secrets must come from environment variables (via python-decouple).
"""
import os
from datetime import timedelta
from pathlib import Path

from decouple import Csv, config
from django.urls import reverse_lazy

# ── Paths ──────────────────────────────────────────────────────────────────────
BASE_DIR = Path(__file__).resolve().parent.parent.parent


# ── Security ───────────────────────────────────────────────────────────────────
SECRET_KEY = config("SECRET_KEY", default="dev-secret-change-in-production")
ALLOWED_HOSTS = config("ALLOWED_HOSTS", default="localhost,127.0.0.1", cast=Csv())


# ── Application ────────────────────────────────────────────────────────────────
INSTALLED_APPS = [
    # django-unfold MUST come before django.contrib.admin
    "unfold",
    "unfold.contrib.filters",
    "unfold.contrib.forms",
    "unfold.contrib.inlines",
    # Django built-ins
    "django.contrib.admin",
    "django.contrib.auth",
    "django.contrib.contenttypes",
    "django.contrib.sessions",
    "django.contrib.messages",
    "django.contrib.staticfiles",
    "django.contrib.sites",
    # Third-party
    "rest_framework",
    "rest_framework_simplejwt",
    "rest_framework_simplejwt.token_blacklist",
    "corsheaders",
    "drf_spectacular",
    "django_filters",
    "allauth",
    "allauth.account",
    "allauth.socialaccount",
    "allauth.socialaccount.providers.google",
    # Project apps
    "apps.core",
    "apps.accounts",
    "apps.applications",
    "apps.events",
    "apps.gateway",
    "apps.cms",
]

MIDDLEWARE = [
    "corsheaders.middleware.CorsMiddleware",
    "django.middleware.security.SecurityMiddleware",
    "whitenoise.middleware.WhiteNoiseMiddleware",
    "django.contrib.sessions.middleware.SessionMiddleware",
    "django.middleware.common.CommonMiddleware",
    "django.middleware.csrf.CsrfViewMiddleware",
    "django.contrib.auth.middleware.AuthenticationMiddleware",
    "django.contrib.messages.middleware.MessageMiddleware",
    "django.middleware.clickjacking.XFrameOptionsMiddleware",
    "allauth.account.middleware.AccountMiddleware",
]

ROOT_URLCONF = "config.urls"

TEMPLATES = [
    {
        "BACKEND": "django.template.backends.django.DjangoTemplates",
        "DIRS": [BASE_DIR / "templates"],
        "APP_DIRS": True,
        "OPTIONS": {
            "context_processors": [
                "django.template.context_processors.debug",
                "django.template.context_processors.request",
                "django.contrib.auth.context_processors.auth",
                "django.contrib.messages.context_processors.messages",
            ],
        },
    },
]

WSGI_APPLICATION = "config.wsgi.application"


# ── Auth ───────────────────────────────────────────────────────────────────────
AUTH_USER_MODEL = "accounts.User"

AUTHENTICATION_BACKENDS = [
    "django.contrib.auth.backends.ModelBackend",
    "allauth.account.auth_backends.AuthenticationBackend",
]

SITE_ID = 1

# django-allauth
ACCOUNT_EMAIL_VERIFICATION = "none"
ACCOUNT_LOGIN_METHODS = {"email"}
ACCOUNT_SIGNUP_FIELDS = ["email*", "password1*", "password2*"]
ACCOUNT_UNIQUE_EMAIL = True

SOCIALACCOUNT_PROVIDERS = {
    "google": {
        "SCOPE": ["profile", "email"],
        "AUTH_PARAMS": {"access_type": "online"},
    }
}

AUTH_PASSWORD_VALIDATORS = [
    {"NAME": "django.contrib.auth.password_validation.UserAttributeSimilarityValidator"},
    {"NAME": "django.contrib.auth.password_validation.MinimumLengthValidator"},
    {"NAME": "django.contrib.auth.password_validation.CommonPasswordValidator"},
    {"NAME": "django.contrib.auth.password_validation.NumericPasswordValidator"},
]


# ── Email ──────────────────────────────────────────────────────────────────────
# Console backend by default so a missing SMTP config never breaks form submission.
EMAIL_BACKEND = config("EMAIL_BACKEND", default="django.core.mail.backends.console.EmailBackend")
DEFAULT_FROM_EMAIL = config("DEFAULT_FROM_EMAIL", default="noreply@starthubventures.com")
EMAIL_HOST = config("EMAIL_HOST", default="localhost")
EMAIL_PORT = config("EMAIL_PORT", default=25, cast=int)
EMAIL_HOST_USER = config("EMAIL_HOST_USER", default="")
EMAIL_HOST_PASSWORD = config("EMAIL_HOST_PASSWORD", default="")
EMAIL_USE_TLS = config("EMAIL_USE_TLS", default=False, cast=bool)
# Seconds. A slow SMTP server must not hold a form request open.
EMAIL_TIMEOUT = config("EMAIL_TIMEOUT", default=10, cast=int)


# ── REST Framework ─────────────────────────────────────────────────────────────
REST_FRAMEWORK = {
    "DEFAULT_AUTHENTICATION_CLASSES": (
        "rest_framework_simplejwt.authentication.JWTAuthentication",
    ),
    "DEFAULT_PERMISSION_CLASSES": (
        "rest_framework.permissions.IsAuthenticated",
    ),
    "DEFAULT_RENDERER_CLASSES": (
        "apps.core.renderers.CustomJSONRenderer",
    ),
    "DEFAULT_PAGINATION_CLASS": "apps.core.pagination.StandardPagination",
    "PAGE_SIZE": 20,
    "DEFAULT_FILTER_BACKENDS": [
        "django_filters.rest_framework.DjangoFilterBackend",
        "rest_framework.filters.OrderingFilter",
        "rest_framework.filters.SearchFilter",
    ],
    "DEFAULT_SCHEMA_CLASS": "drf_spectacular.openapi.AutoSchema",
    "EXCEPTION_HANDLER": "apps.core.exceptions.custom_exception_handler",
    "DEFAULT_THROTTLE_CLASSES": [
        "rest_framework.throttling.AnonRateThrottle",
        "rest_framework.throttling.UserRateThrottle",
    ],
    "DEFAULT_THROTTLE_RATES": {
        "anon": "100/hour",
        "user": "1000/hour",
        "auth": "10/minute",
        "public_read": "2000/hour",
        "leads": "10/hour",
        "applications": "20/hour",
    },
}


# ── JWT ────────────────────────────────────────────────────────────────────────
SIMPLE_JWT = {
    "ACCESS_TOKEN_LIFETIME": timedelta(minutes=15),
    "REFRESH_TOKEN_LIFETIME": timedelta(days=7),
    "ROTATE_REFRESH_TOKENS": True,
    "BLACKLIST_AFTER_ROTATION": True,
    "UPDATE_LAST_LOGIN": True,
    "AUTH_HEADER_TYPES": ("Bearer",),
    "AUTH_TOKEN_CLASSES": ("rest_framework_simplejwt.tokens.AccessToken",),
}


# ── DRF Spectacular (Swagger) ──────────────────────────────────────────────────
# API docs (/api/docs/, /api/redoc/, /api/schema/). Public by default (unchanged behaviour).
# API_DOCS_PUBLIC=False: only signed-in staff (admin session or staff JWT) can open them.
API_DOCS_PUBLIC = config("API_DOCS_PUBLIC", default=True, cast=bool)
SPECTACULAR_SETTINGS = {
    "TITLE": "Start Hub Ventures API",
    "DESCRIPTION": "Backend API for the Start Hub Ventures platform.",
    "VERSION": "1.0.0",
    "SERVE_INCLUDE_SCHEMA": False,
    "COMPONENT_SPLIT_REQUEST": True,
    "SERVE_PERMISSIONS": ["rest_framework.permissions.AllowAny"]
    if API_DOCS_PUBLIC
    else ["rest_framework.permissions.IsAdminUser"],
    "SERVE_AUTHENTICATION": [
        "rest_framework.authentication.SessionAuthentication",
        "rest_framework_simplejwt.authentication.JWTAuthentication",
    ],
}


# ── CORS ───────────────────────────────────────────────────────────────────────
CORS_ALLOW_CREDENTIALS = True
CORS_ALLOWED_ORIGINS = config(
    "CORS_ALLOWED_ORIGINS",
    default="http://localhost:5173,http://127.0.0.1:5173",
    cast=Csv(),
)


# ── Internationalisation ───────────────────────────────────────────────────────
LANGUAGE_CODE = "en-us"
TIME_ZONE = "UTC"
USE_I18N = True
USE_TZ = True


# ── Static & Media ─────────────────────────────────────────────────────────────
STATIC_URL = "/static/"
STATIC_ROOT = BASE_DIR / "staticfiles"
STATICFILES_DIRS = [BASE_DIR / "static"]
STATICFILES_STORAGE = "whitenoise.storage.CompressedManifestStaticFilesStorage"

MEDIA_URL = "/media/"
MEDIA_ROOT = config("MEDIA_ROOT", default=str(BASE_DIR / "media"))

MAX_UPLOAD_SIZE_MB = config("MAX_UPLOAD_SIZE_MB", default=10, cast=int)
DATA_UPLOAD_MAX_MEMORY_SIZE = MAX_UPLOAD_SIZE_MB * 1024 * 1024
FILE_UPLOAD_MAX_MEMORY_SIZE = DATA_UPLOAD_MAX_MEMORY_SIZE

DEFAULT_AUTO_FIELD = "django.db.models.BigAutoField"


# ── Admin URL ──────────────────────────────────────────────────────────────────
ADMIN_URL = config("ADMIN_URL", default="admin/")


# ── django-unfold theme ────────────────────────────────────────────────────────
UNFOLD = {
    "SITE_TITLE": "Start Hub Ventures Admin",
    "SITE_HEADER": "SHV Admin",
    "SITE_URL": "/",
    "SITE_ICON": None,
    "STYLES": [],
    "SCRIPTS": [],
    "COLORS": {
        "primary": {
            "50":  "255 247 237",
            "100": "255 237 213",
            "200": "254 215 170",
            "300": "253 186 116",
            "400": "251 146 60",
            "500": "232 146 42",
            "600": "194 111 28",
            "700": "154 80 20",
            "800": "124 61 16",
            "900": "103 50 14",
            "950": "55 25 5",
        },
    },
    "DASHBOARD_CALLBACK": "apps.cms.dashboard.dashboard_callback",
    "SIDEBAR": {
        "show_search": True,
        "show_all_applications": True,
        "navigation": [
            {
                "title": "Overview",
                "items": [
                    {"title": "Dashboard", "icon": "dashboard", "link": reverse_lazy("admin:index")},
                    {"title": "Site settings", "icon": "tune", "link": reverse_lazy("admin:cms_sitesettings_changelist")},
                ],
            },
            {
                "title": "Inbox",
                "items": [
                    {"title": "Startup applications", "icon": "inbox", "link": reverse_lazy("admin:applications_application_changelist")},
                    {"title": "Leads (vendors, partners, games, waitlist)", "icon": "contact_mail", "link": reverse_lazy("admin:gateway_lead_changelist")},
                ],
            },
            {
                "title": "Gateway",
                "items": [
                    {"title": "Programs", "icon": "apps", "link": reverse_lazy("admin:gateway_program_changelist")},
                    {"title": "Vendors", "icon": "domain", "link": reverse_lazy("admin:gateway_vendor_changelist")},
                    {"title": "Offerings (apply form options)", "icon": "checklist", "link": reverse_lazy("admin:gateway_offering_changelist")},
                    {"title": "Cohorts", "icon": "groups", "link": reverse_lazy("admin:gateway_cohort_changelist")},
                    {"title": "Enrollments", "icon": "how_to_reg", "link": reverse_lazy("admin:gateway_enrollment_changelist")},
                    {"title": "Implementation milestones", "icon": "flag", "link": reverse_lazy("admin:gateway_implementationmilestone_changelist")},
                ],
            },
            {
                "title": "Partner network",
                "items": [
                    {"title": "Partners", "icon": "handshake", "link": reverse_lazy("admin:gateway_partner_changelist")},
                    {"title": "Deal registrations", "icon": "receipt_long", "link": reverse_lazy("admin:gateway_dealregistration_changelist")},
                ],
            },
            {
                "title": "Site content",
                "items": [
                    {"title": "Stats bar", "icon": "bar_chart", "link": reverse_lazy("admin:gateway_stat_changelist")},
                    {"title": "Ecosystem logos", "icon": "hub", "link": reverse_lazy("admin:gateway_ecosystementry_changelist")},
                    {"title": "Portfolio companies", "icon": "rocket_launch", "link": reverse_lazy("admin:cms_portfoliocompany_changelist")},
                    {"title": "Team", "icon": "badge", "link": reverse_lazy("admin:cms_teammember_changelist")},
                    {"title": "Timeline", "icon": "timeline", "link": reverse_lazy("admin:cms_timelineentry_changelist")},
                    {"title": "Insights", "icon": "article", "link": reverse_lazy("admin:cms_article_changelist")},
                    {"title": "Events", "icon": "event", "link": reverse_lazy("admin:events_event_changelist")},
                ],
            },
            {
                "title": "Users",
                "items": [
                    {"title": "Users", "icon": "person", "link": reverse_lazy("admin:accounts_user_changelist")},
                ],
            },
        ],
    },
    "TABS": [],
}


# ── Logging ────────────────────────────────────────────────────────────────────
LOGGING = {
    "version": 1,
    "disable_existing_loggers": False,
    "formatters": {
        "verbose": {
            "format": "[{asctime}] {levelname} {name} {message}",
            "style": "{",
        },
        "simple": {
            "format": "{levelname} {message}",
            "style": "{",
        },
    },
    "handlers": {
        "console": {
            "class": "logging.StreamHandler",
            "formatter": "verbose",
        },
    },
    "root": {
        "handlers": ["console"],
        "level": "INFO",
    },
    "loggers": {
        "django": {
            "handlers": ["console"],
            "level": "WARNING",
            "propagate": False,
        },
        "apps": {
            "handlers": ["console"],
            "level": "DEBUG",
            "propagate": False,
        },
    },
}


# ── Frontend URL ───────────────────────────────────────────────────────────────
FRONTEND_URL = config("FRONTEND_URL", default="http://localhost:5173")
