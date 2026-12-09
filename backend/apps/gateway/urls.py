"""URL patterns for the gateway app."""
from django.urls import path

from .views import (
    LeadCreateView,
    CohortListView,
    EcosystemListView,
    OfferingListView,
    ProgramListView,
    StartupDashboardView,
    StatListView,
)

urlpatterns = [
    path("programs/", ProgramListView.as_view(), name="program-list"),
    path("offerings/", OfferingListView.as_view(), name="offering-list"),
    path("cohorts/", CohortListView.as_view(), name="cohort-list"),
    path("stats/", StatListView.as_view(), name="stat-list"),
    path("ecosystem/", EcosystemListView.as_view(), name="ecosystem-list"),
    path("leads/", LeadCreateView.as_view(), name="lead-create"),
    path("dashboard/startup/", StartupDashboardView.as_view(), name="startup-dashboard"),
]
