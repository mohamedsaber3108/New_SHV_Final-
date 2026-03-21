"""Integration tests — user profile, applications, events."""
import pytest


@pytest.mark.django_db
class TestMeEndpoint:
    def test_get_profile(self, auth_client):
        client, user = auth_client
        resp = client.get("/api/v1/users/me/")
        assert resp.status_code == 200
        body = resp.json()
        assert body["success"] is True
        assert body["data"]["email"] == user.email

    def test_patch_profile(self, auth_client):
        client, user = auth_client
        resp = client.patch("/api/v1/users/me/", {
            "first_name": "Updated",
            "role": "investor",
        }, format="json")
        assert resp.status_code == 200
        assert resp.json()["data"]["first_name"] == "Updated"
        assert resp.json()["data"]["role"] == "investor"

    def test_patch_invalid_role(self, auth_client):
        client, _ = auth_client
        resp = client.patch("/api/v1/users/me/", {"role": "hacker"}, format="json")
        assert resp.status_code == 400

    def test_delete_soft_deletes(self, auth_client):
        client, user = auth_client
        resp = client.delete("/api/v1/users/me/")
        assert resp.status_code == 200
        user.refresh_from_db()
        assert user.is_deleted is True
        assert user.is_active is False

    def test_change_password_success(self, make_user):
        from rest_framework.test import APIClient
        from rest_framework_simplejwt.tokens import RefreshToken
        user = make_user(password="OldPass123!")
        client = APIClient()
        refresh = RefreshToken.for_user(user)
        client.credentials(HTTP_AUTHORIZATION=f"Bearer {str(refresh.access_token)}")
        resp = client.post("/api/v1/users/me/change-password/", {
            "current_password": "OldPass123!",
            "new_password": "NewPass456!",
        }, format="json")
        assert resp.status_code == 200

    def test_change_password_wrong_current(self, auth_client):
        client, _ = auth_client
        resp = client.post("/api/v1/users/me/change-password/", {
            "current_password": "WrongCurrent!",
            "new_password": "NewPass456!",
        }, format="json")
        assert resp.status_code == 400


@pytest.mark.django_db
class TestApplicationsAPI:
    def test_submit_application_anonymous(self, api_client):
        resp = api_client.post("/api/v1/applications/", {
            "startup_name": "AnonStartup",
            "one_liner": "We build for the future.",
            "sector": "AI",
            "stage": "Seed",
            "hq_country": "🇪🇬 Egypt",
            "problem_statement": "Hard problem.",
            "solution": "Our solution.",
            "business_model": "SaaS",
            "founder1_name": "Jane",
            "founder1_role": "CEO",
            "team_size": 2,
            "looking_for": ["cloud"],
        }, format="json")
        assert resp.status_code == 201
        assert resp.json()["success"] is True
        assert resp.json()["data"]["startup_name"] == "AnonStartup"

    def test_submit_application_authenticated(self, auth_client):
        client, user = auth_client
        resp = client.post("/api/v1/applications/", {
            "startup_name": "AuthStartup",
            "one_liner": "We do things.",
            "sector": "SaaS",
            "stage": "Pre-Seed",
            "hq_country": "🇦🇪 UAE",
            "problem_statement": "Problem.",
            "solution": "Solution.",
            "business_model": "B2B",
            "founder1_name": "Bob",
            "founder1_role": "CTO",
            "team_size": 4,
            "looking_for": ["network", "cash"],
        }, format="json")
        assert resp.status_code == 201
        data = resp.json()["data"]
        assert data["startup_name"] == "AuthStartup"
        # Verify stored with user
        from apps.applications.models import Application
        app = Application.objects.get(uuid=data["uuid"])
        assert app.user == user

    def test_submit_missing_required_fields(self, api_client):
        resp = api_client.post("/api/v1/applications/", {
            "one_liner": "No name provided.",
        }, format="json")
        assert resp.status_code == 400

    def test_submit_empty_looking_for(self, api_client):
        resp = api_client.post("/api/v1/applications/", {
            "startup_name": "X",
            "looking_for": [],
        }, format="json")
        assert resp.status_code == 400

    def test_my_application_not_found(self, auth_client):
        client, _ = auth_client
        resp = client.get("/api/v1/applications/mine/")
        assert resp.status_code == 404

    def test_my_application_found(self, auth_client, make_application):
        client, user = auth_client
        make_application(user=user, startup_name="MyApp")
        resp = client.get("/api/v1/applications/mine/")
        assert resp.status_code == 200
        assert resp.json()["data"]["startup_name"] == "MyApp"

    def test_my_application_requires_auth(self, api_client):
        resp = api_client.get("/api/v1/applications/mine/")
        assert resp.status_code == 401

    def test_status_update_admin_only(self, auth_client, make_application):
        client, user = auth_client
        app = make_application(user=user)
        resp = client.patch(
            f"/api/v1/applications/{app.uuid}/status/",
            {"status": "under_review"},
            format="json",
        )
        assert resp.status_code == 403

    def test_status_update_by_admin(self, admin_client, make_application):
        client, admin = admin_client
        app = make_application()
        resp = client.patch(
            f"/api/v1/applications/{app.uuid}/status/",
            {"status": "accepted", "admin_notes": "Strong team."},
            format="json",
        )
        assert resp.status_code == 200
        assert resp.json()["data"]["status"] == "accepted"


@pytest.mark.django_db
class TestEventsAPI:
    def test_list_events_public(self, api_client, make_event):
        make_event(title="Event A")
        make_event(title="Event B")
        resp = api_client.get("/api/v1/events/")
        assert resp.status_code == 200
        assert len(resp.json()["data"]["results"]) == 2

    def test_unpublished_not_shown(self, api_client, make_event):
        make_event(title="Public", is_published=True)
        make_event(title="Hidden", is_published=False)
        resp = api_client.get("/api/v1/events/")
        titles = [e["title"] for e in resp.json()["data"]["results"]]
        assert "Public" in titles
        assert "Hidden" not in titles

    def test_event_detail(self, api_client, make_event):
        event = make_event(title="Detail Test")
        resp = api_client.get(f"/api/v1/events/{event.uuid}/")
        assert resp.status_code == 200
        assert resp.json()["data"]["title"] == "Detail Test"

    def test_event_detail_404(self, api_client):
        import uuid
        resp = api_client.get(f"/api/v1/events/{uuid.uuid4()}/")
        assert resp.status_code == 404


@pytest.mark.django_db
class TestHealthCheck:
    def test_health_ok(self, api_client):
        resp = api_client.get("/health/")
        assert resp.status_code == 200
        assert resp.json()["status"] == "ok"
