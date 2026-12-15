"""Unit tests — model behaviour."""
import datetime

import pytest


@pytest.mark.django_db
class TestUserModel:
    def test_create_user_email_required(self):
        from django.contrib.auth import get_user_model
        User = get_user_model()
        with pytest.raises(ValueError):
            User.objects.create_user(email="", password="pass")

    def test_create_user_sets_fields(self, make_user):
        user = make_user(email="alice@gmail.com", first_name="Alice", last_name="Smith")
        assert user.email == "alice@gmail.com"
        assert user.full_name == "Alice Smith"
        assert user.is_active is True
        assert user.is_deleted is False

    def test_full_name_fallback_to_email(self, make_user):
        user = make_user(email="noname@gmail.com", first_name="", last_name="")
        assert user.full_name == "noname@gmail.com"

    def test_soft_delete(self, make_user):
        user = make_user()
        user.soft_delete()
        user.refresh_from_db()
        assert user.is_deleted is True
        assert user.is_active is False
        assert user.deleted_at is not None

    def test_superuser_flags(self, make_admin):
        admin = make_admin()
        assert admin.is_staff is True
        assert admin.is_superuser is True

    def test_password_not_stored_plain(self, make_user):
        user = make_user(password="PlainText!")
        assert user.password != "PlainText!"

    def test_role_choices(self, make_user):
        from django.contrib.auth import get_user_model
        User = get_user_model()
        for role in ["founder", "investor", "ecosystem_partner", "other"]:
            user = make_user(email=f"{role}@gmail.com", role=role)
            assert user.role == role

    def test_uuid_auto_generated(self, make_user):
        user = make_user()
        assert user.uuid is not None


@pytest.mark.django_db
class TestApplicationModel:
    def test_create_application(self, make_application):
        app = make_application()
        assert app.startup_name == "TestStartup"
        assert app.status == "submitted"

    def test_application_str(self, make_application):
        app = make_application(startup_name="Acme Inc")
        assert "Acme Inc" in str(app)
        assert "submitted" in str(app)

    def test_application_uuid_unique(self, make_application):
        a1 = make_application(startup_name="A")
        a2 = make_application(startup_name="B")
        assert a1.uuid != a2.uuid

    def test_application_user_nullable(self, make_application):
        app = make_application(user=None)
        assert app.user is None

    def test_looking_for_is_list(self, make_application):
        app = make_application(looking_for=["cloud", "cash"])
        assert isinstance(app.looking_for, list)
        assert "cloud" in app.looking_for


@pytest.mark.django_db
class TestEventModel:
    def test_create_event(self, make_event):
        event = make_event(title="RAISE Summit")
        assert event.title == "RAISE Summit"
        assert event.is_published is True

    def test_event_str(self, make_event):
        event = make_event(title="Test Event", date=datetime.date(2025, 5, 1))
        assert "Test Event" in str(event)

    def test_unpublished_event(self, make_event):
        event = make_event(is_published=False)
        assert event.is_published is False


@pytest.mark.django_db
def test_new_event_starts_unpublished():
    import datetime
    from apps.events.models import Event

    event = Event.objects.create(title="Draft", date=datetime.date(2027, 1, 1))
    assert event.is_published is False
