import datetime

import pytest

from apps.gateway.models import Cohort, Enrollment, ImplementationMilestone, Program, Vendor

URL = "/api/v1/dashboard/startup/"


@pytest.mark.django_db
class TestStartupDashboard:
    def test_requires_login(self, api_client):
        assert api_client.get(URL).status_code == 401

    def test_empty_when_user_has_not_applied(self, auth_client):
        client, _ = auth_client
        resp = client.get(URL)
        assert resp.status_code == 200
        assert resp.json()["data"] is None

    def test_returns_programs_milestones_and_cohort(self, auth_client, make_application):
        client, user = auth_client
        cohort = Cohort.objects.create(key="c01", name="Cohort 01", theme="AI", status="draft")
        app = make_application(user=user, cohort=cohort, track="paid")
        vendor = Vendor.objects.create(name="Acme", status="active")
        done = Program.objects.create(key="a", vendor=vendor, name="Acme Startups", status="active")
        waiting = Program.objects.create(key="b", vendor=vendor, name="Acme Pro", status="active")
        Enrollment.objects.create(application=app, program=done, activated_on=datetime.date(2027, 1, 5))
        Enrollment.objects.create(application=app, program=waiting)
        ImplementationMilestone.objects.create(application=app, title="Kickoff", status="done", order=1)
        ImplementationMilestone.objects.create(application=app, title="Agent live", status="todo", order=2)

        data = client.get(URL).json()["data"]
        assert data["application"] == {"startup_name": "TestStartup", "status": "submitted", "track": "paid"}
        assert data["cohort"]["id"] == "c01" and data["cohort"]["dates_tba"] is True
        statuses = {p["name"]: p["status"] for p in data["programs"]}
        assert statuses == {"Acme Startups": "activated", "Acme Pro": "pending"}
        assert [m["title"] for m in data["milestones"]] == ["Kickoff", "Agent live"]

    def test_only_own_data(self, auth_client, make_application, make_user):
        client, _ = auth_client
        other = make_user(email="other@gmail.com")
        app = make_application(user=other, startup_name="Other Co")
        ImplementationMilestone.objects.create(application=app, title="Secret")
        assert client.get(URL).json()["data"] is None

    def test_hidden_idea_cohort_is_not_shown(self, auth_client, make_application):
        client, user = auth_client
        cohort = Cohort.objects.create(key="g01", name="Games 01", status="idea")
        make_application(user=user, cohort=cohort)
        assert client.get(URL).json()["data"]["cohort"] is None
