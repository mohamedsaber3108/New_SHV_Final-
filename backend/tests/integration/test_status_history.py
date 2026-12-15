"""Application status history: every status change is logged with its date and shown to the founder."""
import pytest
from django.contrib.admin.sites import AdminSite
from django.test import RequestFactory

from apps.applications.admin import ApplicationAdmin
from apps.applications.models import Application, ApplicationStatusChange


@pytest.mark.django_db
class TestStatusHistory:
    def test_new_application_logs_submitted(self, make_application):
        app = make_application()
        assert list(app.status_changes.values_list("status", flat=True)) == ["submitted"]

    def test_saving_without_a_status_change_logs_nothing(self, make_application):
        app = make_application()
        app.admin_notes = "looked at it"
        app.save()
        app = Application.objects.get(pk=app.pk)
        app.startup_name = "Renamed"
        app.save()
        assert app.status_changes.count() == 1

    def test_set_status_logs_each_change_and_who_did_it(self, make_application, admin_user):
        app = make_application()
        assert app.set_status(Application.STATUS_UNDER_REVIEW, by=admin_user) is True
        assert app.set_status(Application.STATUS_UNDER_REVIEW, by=admin_user) is False
        app = Application.objects.get(pk=app.pk)
        app.status = Application.STATUS_INTERVIEW
        app.save()
        changes = list(app.status_changes.all())
        assert [c.status for c in changes] == ["submitted", "under_review", "interview"]
        assert changes[1].changed_by == admin_user
        assert changes[0].changed_at <= changes[1].changed_at <= changes[2].changed_at

    def test_api_status_update_is_logged(self, admin_client, make_application):
        client, admin_user = admin_client
        app = make_application()
        res = client.patch(f"/api/v1/applications/{app.uuid}/status/", {"status": "accepted"}, format="json")
        assert res.status_code == 200
        assert [h["status"] for h in res.data["data"]["status_history"]] == ["submitted", "accepted"]
        assert app.status_changes.last().changed_by == admin_user

    def test_admin_bulk_action_logs_every_row(self, make_application, admin_user):
        a, b = make_application(), make_application(startup_name="Other")
        b.set_status(Application.STATUS_DECLINED)
        admin = ApplicationAdmin(Application, AdminSite())
        request = RequestFactory().post("/")
        request.user = admin_user
        admin.message_user = lambda *args, **kwargs: None
        admin.mark_declined(request, Application.objects.filter(pk__in=[a.pk, b.pk]))
        assert [c.status for c in a.status_changes.all()] == ["submitted", "declined"]
        # b was already declined: no duplicate entry.
        assert [c.status for c in b.status_changes.all()] == ["submitted", "declined"]

    def test_founder_sees_dated_history_but_not_who_changed_it(self, auth_client, make_application):
        client, user = auth_client
        app = make_application(user=user)
        app.set_status(Application.STATUS_UNDER_REVIEW)
        res = client.get("/api/v1/applications/mine/")
        assert res.status_code == 200
        history = res.data["data"]["status_history"]
        assert [h["status"] for h in history] == ["submitted", "under_review"]
        assert all(set(h) == {"status", "changed_at"} for h in history)
        assert ApplicationStatusChange.objects.filter(application=app).count() == 2
