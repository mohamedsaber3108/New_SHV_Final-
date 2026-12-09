"""Public gateway endpoints (read-only) and lead capture."""
from drf_spectacular.utils import OpenApiParameter, extend_schema
from rest_framework import permissions
from rest_framework.generics import ListAPIView

from apps.core.pagination import StandardPagination

from .models import Cohort, EcosystemEntry, Offering, Program, Stat
from .serializers import (
    CohortSerializer,
    EcosystemEntrySerializer,
    OfferingSerializer,
    ProgramSerializer,
    StatSerializer,
)


class PublicListView(ListAPIView):
    permission_classes = [permissions.AllowAny]
    # No JWT: a stale token on a public page must not turn into a 401.
    authentication_classes = []
    pagination_class = StandardPagination
    filter_backends = []


@extend_schema(
    tags=["Gateway"],
    parameters=[
        OpenApiParameter("status", str, description="Only 'active' is public; anything else returns an empty list."),
        OpenApiParameter("pillar", str, description="tech | games"),
    ],
)
class ProgramListView(PublicListView):
    """GET /api/v1/programs/ — active vendor programs only."""

    serializer_class = ProgramSerializer

    def get_queryset(self):
        qs = Program.objects.select_related("vendor").filter(status="active")
        status_param = self.request.query_params.get("status", "active")
        if status_param != "active":
            return qs.none()
        pillar = self.request.query_params.get("pillar")
        if pillar:
            qs = [p for p in qs if pillar in (p.pillars or [])]
        return qs


@extend_schema(tags=["Gateway"])
class OfferingListView(PublicListView):
    """GET /api/v1/offerings/ — options for the startup application."""

    serializer_class = OfferingSerializer
    queryset = Offering.objects.all()


@extend_schema(
    tags=["Gateway"],
    parameters=[
        OpenApiParameter("status", str, description="open | upcoming | past"),
        OpenApiParameter("pillar", str, description="tech | games"),
    ],
)
class CohortListView(PublicListView):
    """GET /api/v1/cohorts/ — public cohorts with a status computed from dates."""

    serializer_class = CohortSerializer

    def get_queryset(self):
        params = self.request.query_params
        qs = Cohort.objects.exclude(status=Cohort.Status.IDEA)
        if params.get("pillar"):
            qs = qs.filter(pillar=params["pillar"])
        cohorts = list(qs)
        wanted = params.get("status")
        if wanted:
            cohorts = [c for c in cohorts if c.public_status() == wanted]
        return cohorts


@extend_schema(tags=["Gateway"])
class StatListView(PublicListView):
    """GET /api/v1/stats/ — verified, non-zero stats only."""

    serializer_class = StatSerializer

    def get_queryset(self):
        return Stat.objects.filter(verified=True, value__isnull=False).exclude(value=0)


@extend_schema(tags=["Gateway"])
class EcosystemListView(PublicListView):
    """GET /api/v1/ecosystem/ — entries with status 'active' only."""

    serializer_class = EcosystemEntrySerializer

    def get_queryset(self):
        return EcosystemEntry.objects.filter(status=EcosystemEntry.Status.ACTIVE)


# ── Lead capture ───────────────────────────────────────────────────────────────
from rest_framework import status  # noqa: E402
from rest_framework.response import Response  # noqa: E402
from rest_framework.views import APIView  # noqa: E402

from apps.core.throttling import LeadsThrottle  # noqa: E402

from .emails import send_confirmation  # noqa: E402
from .serializers import LeadCreateSerializer  # noqa: E402


@extend_schema(tags=["Gateway"], request=LeadCreateSerializer, responses={201: None})
class LeadCreateView(APIView):
    """
    POST /api/v1/leads/
    Public, throttled (10/hour/IP). `type` is vendor | partner | games | waitlist.
    A filled honeypot field (`hp`) is answered with a normal 201 but nothing is stored.
    """

    permission_classes = [permissions.AllowAny]
    authentication_classes = []
    throttle_classes = [LeadsThrottle]

    def post(self, request):
        serializer = LeadCreateSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        if serializer.validated_data.get("hp"):
            return Response(
                {"success": True, "data": None, "message": "Received.", "errors": None},
                status=status.HTTP_201_CREATED,
            )
        lead = serializer.save()
        send_confirmation(to=lead.email, name=lead.name, kind=lead.type, lang=lead.language)
        return Response(
            {"success": True, "data": {"uuid": str(lead.uuid)}, "message": "Received.", "errors": None},
            status=status.HTTP_201_CREATED,
        )
