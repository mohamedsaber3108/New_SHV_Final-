"""Unit tests — serializer validation."""
import pytest
from rest_framework.test import APIRequestFactory

from apps.accounts.serializers import (
    ChangePasswordSerializer,
    RegisterSerializer,
    UserUpdateSerializer,
)
from apps.applications.serializers import ApplicationSerializer


@pytest.mark.django_db
class TestRegisterSerializer:
    def test_valid_data(self):
        data = {"email": "new@gmail.com", "password": "Secure123!", "full_name": "New User"}
        s = RegisterSerializer(data=data)
        assert s.is_valid(), s.errors

    def test_missing_email(self):
        s = RegisterSerializer(data={"password": "Secure123!"})
        assert not s.is_valid()
        assert "email" in s.errors

    def test_missing_password(self):
        s = RegisterSerializer(data={"email": "x@gmail.com"})
        assert not s.is_valid()
        assert "password" in s.errors

    def test_short_password(self):
        s = RegisterSerializer(data={"email": "x@gmail.com", "password": "12"})
        assert not s.is_valid()
        assert "password" in s.errors

    @pytest.mark.django_db
    def test_duplicate_email(self, make_user):
        make_user(email="taken@gmail.com")
        s = RegisterSerializer(data={"email": "taken@gmail.com", "password": "Secure123!"})
        assert not s.is_valid()
        assert "email" in s.errors

    def test_creates_user_with_full_name(self):
        data = {"email": "split@gmail.com", "password": "Secure123!", "full_name": "Alice Smith"}
        s = RegisterSerializer(data=data)
        s.is_valid()
        user = s.save()
        assert user.first_name == "Alice"
        assert user.last_name == "Smith"


@pytest.mark.django_db
class TestUserUpdateSerializer:
    def test_valid_role(self, make_user):
        user = make_user()
        s = UserUpdateSerializer(user, data={"role": "investor"}, partial=True)
        assert s.is_valid(), s.errors

    def test_invalid_role(self, make_user):
        user = make_user()
        s = UserUpdateSerializer(user, data={"role": "hacker"}, partial=True)
        assert not s.is_valid()
        assert "role" in s.errors


@pytest.mark.django_db
class TestChangePasswordSerializer:
    def test_wrong_current_password(self, make_user):
        user = make_user(password="Correct123!")
        factory = APIRequestFactory()
        request = factory.post("/")
        request.user = user
        s = ChangePasswordSerializer(
            data={"current_password": "Wrong!", "new_password": "New1234!"},
            context={"request": request},
        )
        assert not s.is_valid()
        assert "current_password" in s.errors

    def test_correct_current_password(self, make_user):
        user = make_user(password="Correct123!")
        factory = APIRequestFactory()
        request = factory.post("/")
        request.user = user
        s = ChangePasswordSerializer(
            data={"current_password": "Correct123!", "new_password": "New1234!"},
            context={"request": request},
        )
        assert s.is_valid(), s.errors


@pytest.mark.django_db
class TestApplicationSerializer:
    def test_valid_application(self):
        data = {
            "startup_name": "Acme",
            "one_liner": "We build cool things.",
            "sector": "AI",
            "stage": "Seed",
            "hq_country": "🇪🇬 Egypt",
            "problem_statement": "A real problem.",
            "solution": "Our solution.",
            "business_model": "SaaS",
            "founder1_name": "Jane",
            "founder1_role": "CEO",
            "team_size": 3,
            "looking_for": ["cloud", "network"],
        }
        s = ApplicationSerializer(data=data)
        assert s.is_valid(), s.errors

    def test_missing_startup_name(self):
        s = ApplicationSerializer(data={"looking_for": ["cloud"]})
        assert not s.is_valid()
        assert "startup_name" in s.errors

    def test_looking_for_is_ignored_on_input(self):
        s = ApplicationSerializer(data={"startup_name": "Acme", "looking_for": ["invalid_option"]})
        assert s.is_valid(), s.errors
        assert "looking_for" not in s.validated_data

    def test_offerings_required_when_catalog_exists(self):
        from apps.gateway.models import Offering

        Offering.objects.create(slug="crm", label="CRM")
        s = ApplicationSerializer(data={"startup_name": "Acme"})
        assert not s.is_valid()
        assert "offerings" in s.errors
