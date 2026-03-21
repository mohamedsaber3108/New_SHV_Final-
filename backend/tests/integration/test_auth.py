"""Integration tests — auth endpoints."""
import pytest
from django.urls import reverse


@pytest.mark.django_db
class TestRegister:
    def test_register_success(self, api_client):
        resp = api_client.post("/api/v1/auth/register/", {
            "email": "new@gmail.com",
            "password": "Secure123!",
            "full_name": "New User",
        })
        assert resp.status_code == 201
        body = resp.json()
        assert body["success"] is True
        assert "access" in body["data"]
        assert "refresh" in body["data"]
        assert body["data"]["user"]["email"] == "new@gmail.com"

    def test_register_duplicate_email(self, api_client, make_user):
        make_user(email="dup@gmail.com")
        resp = api_client.post("/api/v1/auth/register/", {
            "email": "dup@gmail.com",
            "password": "Secure123!",
        })
        assert resp.status_code == 400
        assert resp.json()["success"] is False

    def test_register_missing_password(self, api_client):
        resp = api_client.post("/api/v1/auth/register/", {"email": "x@gmail.com"})
        assert resp.status_code == 400


@pytest.mark.django_db
class TestLogin:
    def test_login_success(self, api_client, make_user):
        make_user(email="login@gmail.com", password="Pass1234!")
        resp = api_client.post("/api/v1/auth/login/", {
            "email": "login@gmail.com",
            "password": "Pass1234!",
        })
        assert resp.status_code == 200
        body = resp.json()
        # Login is now wrapped in the standard envelope
        assert body["success"] is True
        assert "access" in body["data"]
        assert "refresh" in body["data"]
        assert "user" in body["data"]

    def test_login_wrong_password(self, api_client, make_user):
        make_user(email="login2@gmail.com", password="CorrectPass!")
        resp = api_client.post("/api/v1/auth/login/", {
            "email": "login2@gmail.com",
            "password": "WrongPass!",
        })
        assert resp.status_code == 401

    def test_login_nonexistent_user(self, api_client):
        resp = api_client.post("/api/v1/auth/login/", {
            "email": "ghost@gmail.com",
            "password": "anything",
        })
        assert resp.status_code == 401


@pytest.mark.django_db
class TestLogout:
    def test_logout_success(self, auth_client):
        client, user = auth_client
        # Get a refresh token
        resp = client.post("/api/v1/auth/login/", {
            "email": user.email,
            "password": "TestPass123!",
        })
        # Can't easily re-login with hashed pw in test, so test endpoint requires token
        refresh = str(__import__("rest_framework_simplejwt.tokens", fromlist=["RefreshToken"]).RefreshToken.for_user(user))
        resp = client.post("/api/v1/auth/logout/", {"refresh": refresh})
        assert resp.status_code == 200

    def test_logout_unauthenticated(self, api_client):
        resp = api_client.post("/api/v1/auth/logout/", {"refresh": "fake"})
        assert resp.status_code == 401

    def test_logout_missing_refresh(self, auth_client):
        client, _ = auth_client
        resp = client.post("/api/v1/auth/logout/", {})
        assert resp.status_code == 400


@pytest.mark.django_db
class TestTokenRefresh:
    def test_refresh_token(self, make_user):
        from rest_framework_simplejwt.tokens import RefreshToken
        from rest_framework.test import APIClient
        user = make_user()
        refresh = RefreshToken.for_user(user)
        client = APIClient()
        resp = client.post("/api/v1/auth/token/refresh/", {"refresh": str(refresh)})
        assert resp.status_code == 200
        body = resp.json()
        # Token refresh goes through CustomJSONRenderer — check both shapes
        # (simplejwt returns unwrapped, renderer wraps it)
        assert "access" in body or "access" in body.get("data", {})


@pytest.mark.django_db
class TestPasswordReset:
    def test_reset_request_always_200(self, api_client):
        """Always returns 200 regardless of whether email exists — no enumeration."""
        resp = api_client.post("/api/v1/auth/password/reset/", {"email": "ghost@gmail.com"})
        assert resp.status_code == 200
        assert resp.json()["success"] is True

    def test_reset_request_existing_email(self, api_client, make_user):
        make_user(email="real@gmail.com")
        resp = api_client.post("/api/v1/auth/password/reset/", {"email": "real@gmail.com"})
        assert resp.status_code == 200

    def test_reset_confirm_invalid_uid(self, api_client):
        resp = api_client.post("/api/v1/auth/password/reset/confirm/", {
            "uid": "invalid",
            "token": "invalid",
            "new_password": "NewPass123!",
        })
        assert resp.status_code == 400


@pytest.mark.django_db
class TestJWTGuards:
    def test_protected_route_no_token(self, api_client):
        resp = api_client.get("/api/v1/users/me/")
        assert resp.status_code == 401

    def test_protected_route_bad_token(self, api_client):
        api_client.credentials(HTTP_AUTHORIZATION="Bearer notavalidtoken")
        resp = api_client.get("/api/v1/users/me/")
        assert resp.status_code == 401

    def test_protected_route_valid_token(self, auth_client):
        client, _ = auth_client
        resp = client.get("/api/v1/users/me/")
        assert resp.status_code == 200
