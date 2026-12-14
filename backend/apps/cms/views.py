"""Public, read-only content endpoints. Only rows with is_published=True are returned."""
from drf_spectacular.utils import extend_schema
from rest_framework import permissions
from rest_framework.generics import ListAPIView, RetrieveAPIView
from rest_framework.response import Response
from rest_framework.views import APIView

from apps.core.pagination import StandardPagination
from apps.core.throttling import PublicReadThrottle

from .models import Article, PortfolioCompany, SiteSettings, TeamMember, TimelineEntry
from .serializers import (
    ArticleDetailSerializer,
    ArticleListSerializer,
    PortfolioCompanySerializer,
    SiteSettingsSerializer,
    TeamMemberSerializer,
    TimelineEntrySerializer,
)


class _Public:
    permission_classes = [permissions.AllowAny]
    authentication_classes = []
    throttle_classes = [PublicReadThrottle]
    filter_backends = []


class _PublicList(_Public, ListAPIView):
    pagination_class = StandardPagination
    model = None

    def get_queryset(self):
        return self.model.objects.filter(is_published=True)


@extend_schema(tags=["Content"])
class PortfolioListView(_PublicList):
    """GET /api/v1/portfolio/ — published portfolio companies."""

    serializer_class = PortfolioCompanySerializer
    model = PortfolioCompany

    def get_queryset(self):
        return super().get_queryset().select_related("cohort")


@extend_schema(tags=["Content"])
class TeamListView(_PublicList):
    """GET /api/v1/team/ — published team members."""

    serializer_class = TeamMemberSerializer
    model = TeamMember


@extend_schema(tags=["Content"])
class TimelineListView(_PublicList):
    """GET /api/v1/timeline/ — published timeline entries."""

    serializer_class = TimelineEntrySerializer
    model = TimelineEntry


@extend_schema(tags=["Content"])
class ArticleListView(_PublicList):
    """GET /api/v1/insights/ — published articles, newest first."""

    serializer_class = ArticleListSerializer
    model = Article


@extend_schema(tags=["Content"])
class ArticleDetailView(_Public, RetrieveAPIView):
    """GET /api/v1/insights/<slug>/ — one published article."""

    serializer_class = ArticleDetailSerializer
    lookup_field = "slug"

    def get_queryset(self):
        return Article.objects.filter(is_published=True)


@extend_schema(tags=["Content"], responses=SiteSettingsSerializer)
class SiteSettingsView(_Public, APIView):
    """GET /api/v1/site/ — contact details, social links, announcement and page switches."""

    def get(self, request):
        return Response(SiteSettingsSerializer(SiteSettings.load()).data)
