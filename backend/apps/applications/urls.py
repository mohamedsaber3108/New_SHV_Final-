"""URL patterns for the applications app."""
from django.urls import path

from .views import ApplicationStatusView, ApplicationSubmitView, MyApplicationView

urlpatterns = [
    path("applications/", ApplicationSubmitView.as_view(), name="application-submit"),
    path("applications/mine/", MyApplicationView.as_view(), name="application-mine"),
    path("applications/<uuid:uuid>/status/", ApplicationStatusView.as_view(), name="application-status"),
]
