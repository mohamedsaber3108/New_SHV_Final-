import datetime

import pytest
from django.core import mail

from apps.gateway.models import (
    Cohort,
    EcosystemEntry,
    Lead,
    Offering,
    Program,
    Stat,
    Vendor,
)


def results(resp):
    assert resp.status_code == 200
    body = resp.json()
    assert body["success"] is True
    return body["data"]["results"]


@pytest.fixture
def vendor(db):
    return Vendor.objects.create(name="Acme Cloud", status="active")


@pytest.mark.django_db
class TestProgramsAPI:
    def test_only_active_by_default(self, api_client, vendor):
        Program.objects.create(key="a", vendor=vendor, name="A", status="active", pillars=["tech"])
        Program.objects.create(key="b", vendor=vendor, name="B", status="target", pillars=["tech"])
        names = [p["name"] for p in results(api_client.get("/api/v1/programs/"))]
        assert names == ["A"]

    def test_non_active_status_filter_returns_nothing(self, api_client, vendor):
        Program.objects.create(key="b", vendor=vendor, name="B", status="target")
        assert results(api_client.get("/api/v1/programs/?status=target")) == []

    def test_pillar_filter(self, api_client, vendor):
        Program.objects.create(key="t", vendor=vendor, name="T", status="active", pillars=["tech"])
        Program.objects.create(key="g", vendor=vendor, name="G", status="active", pillars=["games"])
        Program.objects.create(key="tg", vendor=vendor, name="TG", status="active", pillars=["tech", "games"])
        tech = sorted(p["name"] for p in results(api_client.get("/api/v1/programs/?status=active&pillar=tech")))
        assert tech == ["T", "TG"]


@pytest.mark.django_db
class TestOfferingsStatsEcosystem:
    def test_offerings_list(self, api_client):
        Offering.objects.create(slug="crm", label="CRM", type="program")
        data = results(api_client.get("/api/v1/offerings/"))
        assert data == [{"id": "crm", "label": "CRM", "type": "program"}]

    def test_stats_only_verified_nonzero(self, api_client):
        Stat.objects.create(key="a", label="A", value=5, verified=True)
        Stat.objects.create(key="b", label="B", value=5, verified=False)
        Stat.objects.create(key="c", label="C", value=None, verified=True)
        Stat.objects.create(key="d", label="D", value=0, verified=True)
        assert [s["key"] for s in results(api_client.get("/api/v1/stats/"))] == ["a"]

    def test_ecosystem_active_only(self, api_client):
        EcosystemEntry.objects.create(name="Real", status="active")
        EcosystemEntry.objects.create(name="Maybe", status="unconfirmed")
        assert [e["name"] for e in results(api_client.get("/api/v1/ecosystem/"))] == ["Real"]


@pytest.mark.django_db
class TestCohortsAPI:
    def test_idea_hidden_draft_upcoming_open_computed(self, api_client):
        today = datetime.date.today()
        Cohort.objects.create(key="i", name="Idea", status="idea")
        Cohort.objects.create(key="d", name="Draft", status="draft")
        Cohort.objects.create(
            key="o", name="Open", status="scheduled",
            apply_open=today - datetime.timedelta(days=1), apply_close=today + datetime.timedelta(days=1),
        )
        Cohort.objects.create(key="p", name="Past", status="scheduled", ends_on=today - datetime.timedelta(days=2))
        by_key = {c["id"]: c for c in results(api_client.get("/api/v1/cohorts/"))}
        assert set(by_key) == {"d", "o", "p"}
        assert by_key["d"]["status"] == "upcoming" and by_key["d"]["dates_tba"] is True
        assert by_key["o"]["status"] == "open" and by_key["o"]["applications_open"] is True
        assert by_key["p"]["status"] == "past"

    def test_status_filter(self, api_client):
        Cohort.objects.create(key="d", name="Draft", status="draft")
        assert len(results(api_client.get("/api/v1/cohorts/?status=upcoming"))) == 1
        assert results(api_client.get("/api/v1/cohorts/?status=open")) == []


VENDOR = {
    "type": "vendor", "name": "Sara", "email": "sara@acme.test", "company": "Acme",
    "website": "https://acme.test", "product_category": "cloud",
    "has_startup_program": False, "mena_presence": True, "interest": "channel",
}
PARTNER = {
    "type": "partner", "name": "Omar", "email": "omar@p.test", "company": "P Co", "country": "Egypt",
    "locally_registered": True, "partner_type": "advisor", "team_size": 4, "certifications": ["aws"],
}
GAMES = {
    "type": "games", "name": "Lina", "email": "lina@g.test", "company": "Studio", "country": "Jordan",
    "team_size": 6, "engine": "Unreal", "interest": "gateway",
}
WAITLIST = {"type": "waitlist", "name": "Ali", "email": "ali@w.test", "cohort": "c01"}


@pytest.mark.django_db
class TestLeadCreate:
    @pytest.mark.parametrize("body", [VENDOR, PARTNER, GAMES, WAITLIST])
    def test_each_type_creates_lead_and_sends_email(self, api_client, body):
        resp = api_client.post("/api/v1/leads/", body, format="json")
        assert resp.status_code == 201, resp.json()
        assert resp.json()["success"] is True
        lead = Lead.objects.get()
        assert lead.type == body["type"] and lead.email == body["email"]
        assert len(mail.outbox) == 1 and mail.outbox[0].to == [body["email"]]

    def test_payload_holds_type_specific_fields(self, api_client):
        api_client.post("/api/v1/leads/", PARTNER, format="json")
        lead = Lead.objects.get()
        assert lead.company == "P Co" and lead.country == "Egypt"
        assert lead.payload["partner_type"] == "advisor" and lead.payload["team_size"] == 4
        assert "company" not in lead.payload

    def test_arabic_confirmation(self, api_client):
        api_client.post("/api/v1/leads/", {**WAITLIST, "language": "ar"}, format="json")
        assert "استلمنا" in mail.outbox[0].subject

    @pytest.mark.parametrize(
        "body,field",
        [
            ({**VENDOR, "interest": "bogus"}, "interest"),
            ({**VENDOR, "email": "nope"}, "email"),
            ({**PARTNER, "partner_type": "reseller"}, "partner_type"),
            ({**GAMES, "team_size": 0}, "team_size"),
            ({**VENDOR, "has_startup_program": True}, "startup_program_url"),
            ({"type": "vendor", "name": "x", "email": "a@b.test"}, "website"),
            ({"type": "other", "name": "x", "email": "a@b.test"}, "type"),
        ],
    )
    def test_invalid_input_returns_400_with_field_errors(self, api_client, body, field):
        resp = api_client.post("/api/v1/leads/", body, format="json")
        assert resp.status_code == 400
        assert field in resp.json()["errors"]
        assert Lead.objects.count() == 0

    def test_honeypot_returns_201_but_stores_nothing(self, api_client):
        resp = api_client.post("/api/v1/leads/", {**WAITLIST, "hp": "http://spam.test"}, format="json")
        assert resp.status_code == 201
        assert Lead.objects.count() == 0 and mail.outbox == []

    def test_email_failure_does_not_fail_request(self, api_client, settings):
        settings.EMAIL_BACKEND = "tests.integration.test_gateway_api.BrokenBackend"
        resp = api_client.post("/api/v1/leads/", WAITLIST, format="json")
        assert resp.status_code == 201 and Lead.objects.count() == 1

    def test_throttled_after_ten_per_hour(self, api_client, monkeypatch):
        from django.core.cache import cache
        from rest_framework.throttling import SimpleRateThrottle

        cache.clear()
        # DRF reads rates from a class attribute; patch it for this test only.
        monkeypatch.setattr(
            SimpleRateThrottle, "THROTTLE_RATES", {**SimpleRateThrottle.THROTTLE_RATES, "leads": "10/hour"}
        )
        codes = [api_client.post("/api/v1/leads/", WAITLIST, format="json").status_code for _ in range(11)]
        assert codes[:10] == [201] * 10 and codes[10] == 429
        cache.clear()


from django.core.mail.backends.base import BaseEmailBackend  # noqa: E402


class BrokenBackend(BaseEmailBackend):
    def send_messages(self, email_messages):
        raise RuntimeError("smtp down")


@pytest.mark.django_db
class TestThrottleBehindNginx:
    """deploy/nginx.conf appends the client IP to X-Forwarded-For. Each visitor needs their own bucket."""

    def test_two_visitors_behind_one_proxy_do_not_share_the_lead_limit(self, api_client, monkeypatch, settings):
        from django.core.cache import cache
        from rest_framework.throttling import SimpleRateThrottle

        cache.clear()
        settings.REST_FRAMEWORK = {**settings.REST_FRAMEWORK, "NUM_PROXIES": 1}
        monkeypatch.setattr(SimpleRateThrottle, "THROTTLE_RATES", {**SimpleRateThrottle.THROTTLE_RATES, "leads": "2/hour"})
        post = lambda ip: api_client.post(  # noqa: E731
            "/api/v1/leads/", WAITLIST, format="json", REMOTE_ADDR="127.0.0.1", HTTP_X_FORWARDED_FOR=ip
        ).status_code
        assert [post("203.0.113.1") for _ in range(3)] == [201, 201, 429]
        assert post("203.0.113.2") == 201
        cache.clear()

    def test_public_reads_use_their_own_generous_limit(self, api_client):
        from apps.core.throttling import PublicReadThrottle
        from apps.gateway.views import CohortListView, ProgramListView
        from apps.cms.views import PortfolioListView
        from apps.events.views import EventListView

        for view in (ProgramListView, CohortListView, PortfolioListView, EventListView):
            assert view.throttle_classes == [PublicReadThrottle]
