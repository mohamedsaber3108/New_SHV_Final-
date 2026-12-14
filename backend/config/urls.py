"""Root URL configuration."""
from decouple import config
from django.conf import settings
from django.conf.urls.static import static
from django.contrib import admin
from django.http import JsonResponse
from django.urls import include, path
from drf_spectacular.views import (
    SpectacularAPIView,
    SpectacularRedocView,
    SpectacularSwaggerView,
)


def health_check(request):
    """Simple health check — pings the DB."""
    from django.db import connection

    try:
        connection.ensure_connection()
        db_ok = True
    except Exception:
        db_ok = False
    status = 200 if db_ok else 503
    return JsonResponse({"status": "ok" if db_ok else "error", "db": db_ok}, status=status)


ADMIN_URL = getattr(settings, "ADMIN_URL", "admin/")


def after_login(request):
    """Django's default LOGIN_REDIRECT_URL (/accounts/profile/) has no page. Staff go to the admin dashboard."""
    from django.shortcuts import redirect

    return redirect("admin:index" if request.user.is_staff else "/")

urlpatterns = [
    # Health
    path("health/", health_check),
    # Django Admin (secret URL from ENV)
    path(ADMIN_URL, admin.site.urls),
    # API v1
    path("api/v1/", include("apps.accounts.urls")),
    path("api/v1/", include("apps.applications.urls")),
    path("api/v1/", include("apps.events.urls")),
    path("api/v1/", include("apps.gateway.urls")),
    path("api/v1/", include("apps.cms.urls")),
    # API docs
    path("api/schema/", SpectacularAPIView.as_view(), name="schema"),
    path("api/docs/", SpectacularSwaggerView.as_view(url_name="schema"), name="swagger-ui"),
    path("api/redoc/", SpectacularRedocView.as_view(url_name="schema"), name="redoc"),
    path("accounts/profile/", after_login, name="after-login"),
    # django-allauth (social auth)
    path("accounts/", include("allauth.urls")),
]

if settings.DEBUG:
    urlpatterns += static(settings.MEDIA_URL, document_root=settings.MEDIA_ROOT)
