from datetime import date, timedelta

import pytest

from apps.gateway.models import Cohort, Stat

TODAY = date(2027, 3, 1)


def cohort(**kw):
    return Cohort(key="x", name="X", **kw)


def test_idea_cohort_is_hidden():
    assert cohort(status=Cohort.Status.IDEA).public_status(TODAY) is None


def test_draft_cohort_is_upcoming_with_dates_tba():
    c = cohort(status=Cohort.Status.DRAFT)
    assert c.public_status(TODAY) == "upcoming"
    assert c.dates_tba is True


def test_scheduled_cohort_open_inside_window():
    c = cohort(
        status=Cohort.Status.SCHEDULED,
        apply_open=TODAY - timedelta(days=1),
        apply_close=TODAY + timedelta(days=1),
        starts_on=TODAY + timedelta(days=30),
    )
    assert c.public_status(TODAY) == "open"
    assert c.applications_open(TODAY) is True


def test_scheduled_cohort_upcoming_before_window_and_past_after_end():
    upcoming = cohort(status=Cohort.Status.SCHEDULED, apply_open=TODAY + timedelta(days=5))
    assert upcoming.public_status(TODAY) == "upcoming"
    past = cohort(status=Cohort.Status.SCHEDULED, ends_on=TODAY - timedelta(days=1))
    assert past.public_status(TODAY) == "past"


def test_stat_public_needs_verified_and_nonzero():
    assert Stat(key="a", label="a", value=5, verified=True).is_public
    assert not Stat(key="a", label="a", value=5, verified=False).is_public
    assert not Stat(key="a", label="a", value=None, verified=True).is_public
    assert not Stat(key="a", label="a", value=0, verified=True).is_public


@pytest.mark.django_db
def test_partner_and_vendor_accept_new_choices():
    from apps.gateway.models import Partner, Vendor

    Partner.objects.create(name="P", type="advisor")
    Vendor.objects.create(name="V", relationship="channel")
