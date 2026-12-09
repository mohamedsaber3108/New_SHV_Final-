"""Views for the events app."""
from django_filters.rest_framework import DjangoFilterBackend
from drf_spectacular.utils import extend_schema
from rest_framework import filters, permissions
from rest_framework.generics import ListAPIView, RetrieveAPIView

from apps.core.pagination import StandardPagination
from apps.core.throttling import PublicReadThrottle

from .models import Event
from .serializers import EventSerializer


@extend_schema(tags=["Events"])
class EventListView(ListAPIView):
    """
    GET /api/v1/events/
    List all published events. Supports ordering by date.
    """
    serializer_class = EventSerializer
    permission_classes = [permissions.AllowAny]
    throttle_classes = [PublicReadThrottle]
    pagination_class = StandardPagination
    filter_backends = [DjangoFilterBackend, filters.OrderingFilter]
    filterset_fields = ["is_published"]
    ordering_fields = ["date", "created_at"]
    ordering = ["date"]

    def get_queryset(self):
        return Event.objects.filter(is_published=True)


@extend_schema(tags=["Events"])
class EventDetailView(RetrieveAPIView):
    """
    GET /api/v1/events/<uuid>/
    Retrieve a single published event.
    """
    serializer_class = EventSerializer
    permission_classes = [permissions.AllowAny]
    throttle_classes = [PublicReadThrottle]
    lookup_field = "uuid"

    def get_queryset(self):
        return Event.objects.filter(is_published=True)
