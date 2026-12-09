from django.urls import path

from .views import (
    ArticleDetailView,
    ArticleListView,
    PortfolioListView,
    SiteSettingsView,
    TeamListView,
    TimelineListView,
)

urlpatterns = [
    path("portfolio/", PortfolioListView.as_view(), name="portfolio-list"),
    path("team/", TeamListView.as_view(), name="team-list"),
    path("timeline/", TimelineListView.as_view(), name="timeline-list"),
    path("insights/", ArticleListView.as_view(), name="article-list"),
    path("insights/<slug:slug>/", ArticleDetailView.as_view(), name="article-detail"),
    path("site/", SiteSettingsView.as_view(), name="site-settings"),
]
