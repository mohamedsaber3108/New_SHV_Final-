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
            "contact_email": "jane@anon.test",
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

    def test_looking_for_is_read_only(self, api_client):
        resp = api_client.post("/api/v1/applications/", {
            "startup_name": "X",
            "contact_email": "x@x.test",
            "looking_for": ["cloud"],
        }, format="json")
        assert resp.status_code == 201
        assert resp.json()["data"]["looking_for"] == []

    def test_offerings_required_only_when_offerings_exist(self, api_client):
        from apps.gateway.models import Offering

        body = {"startup_name": "X", "contact_email": "x@x.test"}
        assert api_client.post("/api/v1/applications/", body, format="json").status_code == 201
        Offering.objects.create(slug="crm", label="CRM")
        resp = api_client.post("/api/v1/applications/", body, format="json")
        assert resp.status_code == 400 and "offerings" in resp.json()["errors"]
        resp = api_client.post("/api/v1/applications/", {**body, "offerings": ["crm"]}, format="json")
        assert resp.status_code == 201
        assert resp.json()["data"]["offerings"] == ["crm"]

    def test_unknown_offering_rejected(self, api_client):
        resp = api_client.post("/api/v1/applications/", {
            "startup_name": "X", "contact_email": "x@x.test", "offerings": ["nope"],
        }, format="json")
        assert resp.status_code == 400

    def test_gateway_fields_saved(self, api_client):
        from apps.applications.models import Application
        from apps.gateway.models import Cohort

        Cohort.objects.create(key="c01", name="Cohort 01")
        resp = api_client.post("/api/v1/applications/", {
            "startup_name": "X", "contact_email": "x@x.test", "track": "paid", "cohort": "c01",
            "tools_in_use": ["aws", "hubspot"], "ai_use_case": "Support agent", "languages_needed": ["ar", "fr"],
        }, format="json")
        assert resp.status_code == 201, resp.json()
        app = Application.objects.get()
        assert app.track == "paid" and app.cohort.key == "c01"
        assert app.tools_in_use == ["aws", "hubspot"] and app.languages_needed == ["ar", "fr"]

    def test_invalid_track_and_language_rejected(self, api_client):
        base = {"startup_name": "X", "contact_email": "x@x.test"}
        assert api_client.post("/api/v1/applications/", {**base, "track": "vip"}, format="json").status_code == 400
        assert api_client.post("/api/v1/applications/", {**base, "languages_needed": ["xx"]}, format="json").status_code == 400

    def test_anonymous_needs_contact_email(self, api_client):
        resp = api_client.post("/api/v1/applications/", {"startup_name": "X"}, format="json")
        assert resp.status_code == 400 and "contact_email" in resp.json()["errors"]

    def test_confirmation_email_sent(self, api_client):
        from django.core import mail

        api_client.post("/api/v1/applications/", {
            "startup_name": "X", "contact_email": "x@x.test", "language": "ar",
        }, format="json")
        assert len(mail.outbox) == 1 and mail.outbox[0].to == ["x@x.test"]
        assert "استلمنا" in mail.outbox[0].subject

    def test_authenticated_confirmation_goes_to_account_email(self, auth_client):
        from django.core import mail

        client, user = auth_client
        resp = client.post("/api/v1/applications/", {"startup_name": "X"}, format="json")
        assert resp.status_code == 201
        assert mail.outbox[0].to == [user.email]

    def test_honeypot_stores_nothing(self, api_client):
        from django.core import mail

        from apps.applications.models import Application

        resp = api_client.post("/api/v1/applications/", {
            "startup_name": "Bot", "contact_email": "b@b.test", "hp": "spam",
        }, format="json")
        assert resp.status_code == 201
        assert Application.objects.count() == 0 and mail.outbox == []

    def test_throttled_after_twenty_per_hour(self, api_client, monkeypatch):
        from django.core.cache import cache
        from rest_framework.throttling import SimpleRateThrottle

        cache.clear()
        monkeypatch.setattr(
            SimpleRateThrottle, "THROTTLE_RATES", {**SimpleRateThrottle.THROTTLE_RATES, "applications": "20/hour"}
        )
        body = {"startup_name": "X", "contact_email": "x@x.test"}
        codes = [api_client.post("/api/v1/applications/", body, format="json").status_code for _ in range(21)]
        assert codes[:20] == [201] * 20 and codes[20] == 429
        cache.clear()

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
