"""
pytest fixtures and factory_boy setup.
All tests share these fixtures via conftest auto-discovery.
"""
import pytest
from rest_framework.test import APIClient
from rest_framework_simplejwt.tokens import RefreshToken


# ── Factories ──────────────────────────────────────────────────────────────────

@pytest.fixture
def api_client():
    return APIClient()


@pytest.fixture
def make_user(db):
    """Factory for creating users."""
    from django.contrib.auth import get_user_model
    User = get_user_model()

    def _make(
        email="test@gmail.com",
        password="TestPass123!",
        first_name="Test",
        last_name="User",
        role="founder",
        is_active=True,
        is_staff=False,
        **kwargs,
    ):
        user = User.objects.create_user(
            email=email,
            password=password,
            first_name=first_name,
            last_name=last_name,
            role=role,
            is_active=is_active,
            is_staff=is_staff,
            **kwargs,
        )
        return user

    return _make


@pytest.fixture
def make_admin(make_user):
    def _make(email="admin@gmail.com", password="Admin1234!", **kwargs):
        return make_user(email=email, password=password, is_staff=True, is_superuser=True, **kwargs)
    return _make


@pytest.fixture
def user(make_user):
    return make_user()


@pytest.fixture
def admin_user(make_admin):
    return make_admin()


@pytest.fixture
def auth_client(user):
    """APIClient authenticated as a regular user via JWT Bearer token."""
    client = APIClient()
    refresh = RefreshToken.for_user(user)
    client.credentials(HTTP_AUTHORIZATION=f"Bearer {str(refresh.access_token)}")
    return client, user


@pytest.fixture
def admin_client(admin_user):
    """APIClient authenticated as a staff/superuser."""
    client = APIClient()
    refresh = RefreshToken.for_user(admin_user)
    client.credentials(HTTP_AUTHORIZATION=f"Bearer {str(refresh.access_token)}")
    return client, admin_user


@pytest.fixture
def make_application(db):
    """Factory for creating Application instances."""
    from apps.applications.models import Application

    def _make(user=None, **kwargs):
        defaults = dict(
            startup_name="TestStartup",
            one_liner="We do amazing things.",
            sector="AI",
            stage="Seed",
            hq_country="🇪🇬 Egypt",
            problem_statement="Big problem exists.",
            solution="Our product solves it.",
            business_model="SaaS",
            founder1_name="Founder One",
            founder1_role="CEO",
            team_size=3,
            looking_for=["cloud", "network"],
            status=Application.STATUS_SUBMITTED,
        )
        defaults.update(kwargs)
        return Application.objects.create(user=user, **defaults)

    return _make


@pytest.fixture
def make_event(db):
    """Factory for creating Event instances."""
    import datetime
    from apps.events.models import Event

    def _make(**kwargs):
        defaults = dict(
            title="Test Event",
            date=datetime.date(2025, 6, 1),
            location="Virtual",
            description="A great test event.",
            tags=["Test"],
            is_published=True,
        )
        defaults.update(kwargs)
        return Event.objects.create(**defaults)

    return _make
