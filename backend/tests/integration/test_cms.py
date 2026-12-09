import pytest
from django.test import Client

from apps.cms.models import Article, PortfolioCompany, SiteSettings, TeamMember, TimelineEntry
from apps.gateway.models import Lead


def results(resp):
    assert resp.status_code == 200, resp.content
    return resp.json()["data"]["results"]


@pytest.mark.django_db
class TestPublicContent:
    @pytest.mark.parametrize(
        "url,model,kwargs",
        [
            ("/api/v1/portfolio/", PortfolioCompany, {"name": "Acme"}),
            ("/api/v1/team/", TeamMember, {"name": "Mona", "role": "CEO"}),
            ("/api/v1/timeline/", TimelineEntry, {"year": "2026", "title": "Launch"}),
            ("/api/v1/insights/", Article, {"slug": "a", "title": "Hello"}),
        ],
    )
    def test_only_published_rows_are_public(self, api_client, url, model, kwargs):
        model.objects.create(**kwargs, is_published=False)
        assert results(api_client.get(url)) == []
        model.objects.update(is_published=True)
        assert len(results(api_client.get(url))) == 1

    def test_article_detail_hides_unpublished(self, api_client):
        Article.objects.create(slug="draft", title="Draft")
        assert api_client.get("/api/v1/insights/draft/").status_code == 404
        Article.objects.filter(slug="draft").update(is_published=True)
        body = api_client.get("/api/v1/insights/draft/").json()["data"]
        assert body["title"] == "Draft" and "body" in body

    def test_publishing_an_article_sets_published_at(self):
        a = Article.objects.create(slug="x", title="X", is_published=True)
        assert a.published_at is not None

    def test_site_settings_singleton_and_defaults(self, api_client):
        data = api_client.get("/api/v1/site/").json()["data"]
        assert data["show_games"] is True and data["applications_paused"] is False
        SiteSettings(contact_email="a@b.test").save()
        assert SiteSettings.objects.count() == 1
        assert api_client.get("/api/v1/site/").json()["data"]["contact_email"] == "a@b.test"

    def test_paused_applications_are_refused(self, api_client):
        s = SiteSettings.load()
        s.applications_paused = True
        s.save()
        resp = api_client.post("/api/v1/applications/", {"startup_name": "X", "contact_email": "x@x.test"}, format="json")
        assert resp.status_code == 503


@pytest.mark.django_db
class TestAdminDashboard:
    @pytest.fixture
    def staff(self, admin_user):
        c = Client()
        c.force_login(admin_user)
        return c

    def test_dashboard_renders_with_numbers(self, staff):
        Lead.objects.create(type="vendor", name="Sara", email="s@a.test", company="Acme")
        PortfolioCompany.objects.create(name="Hidden Co")
        resp = staff.get("/admin/")
        assert resp.status_code == 200
        html = resp.content.decode()
        assert "What the public site shows" in html
        assert "Sara (Acme)" in html
        assert "1 to review" in html

    @pytest.mark.parametrize(
        "path",
        [
            "/admin/cms/portfoliocompany/", "/admin/cms/teammember/", "/admin/cms/timelineentry/",
            "/admin/cms/article/", "/admin/gateway/lead/", "/admin/gateway/program/", "/admin/gateway/cohort/",
            "/admin/gateway/stat/", "/admin/gateway/ecosystementry/", "/admin/gateway/implementationmilestone/",
            "/admin/events/event/", "/admin/applications/application/",
        ],
    )
    def test_every_admin_list_opens(self, staff, path):
        assert staff.get(path).status_code == 200

    def test_site_settings_list_jumps_to_the_single_row(self, staff):
        resp = staff.get("/admin/cms/sitesettings/")
        assert resp.status_code == 302 and "/change/" in resp["Location"]
        assert staff.get(resp["Location"]).status_code == 200

    def test_publish_action(self, staff):
        c = PortfolioCompany.objects.create(name="Acme")
        staff.post("/admin/cms/portfoliocompany/", {"action": "publish", "_selected_action": [c.pk]})
        c.refresh_from_db()
        assert c.is_published is True

    def test_dashboard_needs_staff(self, client):
        assert client.get("/admin/").status_code == 302


@pytest.mark.django_db
def test_admin_login_lands_on_the_dashboard(admin_user):
    c = Client()
    resp = c.post("/admin/login/", {"username": admin_user.email, "password": "Admin1234!"}, follow=True)
    assert resp.redirect_chain[-1][0] == "/admin/"
    assert "What the public site shows" in resp.content.decode()
