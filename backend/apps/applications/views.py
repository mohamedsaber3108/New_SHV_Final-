"""Views for the applications app."""
import logging

from drf_spectacular.utils import extend_schema
from rest_framework import permissions, status
from rest_framework.response import Response
from rest_framework.views import APIView

from apps.core.throttling import ApplicationsThrottle
from apps.gateway.emails import send_confirmation

from .models import Application
from .serializers import ApplicationSerializer, ApplicationStatusUpdateSerializer

logger = logging.getLogger(__name__)


@extend_schema(tags=["Applications"])
class ApplicationSubmitView(APIView):
    """
    POST /api/v1/applications/
    Submit a startup application. Works for both authenticated users
    and anonymous visitors.
    """
    permission_classes = [permissions.AllowAny]
    throttle_classes = [ApplicationsThrottle]  # 20/hour/IP

    def post(self, request):
        # Honeypot: humans leave `hp` empty. Answer bots with a normal 201 and store nothing.
        if request.data.get("hp"):
            return Response(
                {"success": True, "data": None, "message": "Application submitted successfully.", "errors": None},
                status=status.HTTP_201_CREATED,
            )
        from apps.cms.models import SiteSettings

        if SiteSettings.load().applications_paused:
            return Response(
                {"success": False, "data": None, "message": "Applications are paused.", "errors": {"detail": ["paused"]}},
                status=status.HTTP_503_SERVICE_UNAVAILABLE,
            )
        serializer = ApplicationSerializer(data=request.data, context={"request": request})
        serializer.is_valid(raise_exception=True)
        user = request.user if request.user.is_authenticated else None
        application = serializer.save(user=user)
        to = (user.email if user else "") or application.contact_email
        if to:
            send_confirmation(
                to=to,
                name=application.founder1_name or application.startup_name,
                kind="startup",
                lang=request.data.get("language", "en"),
            )
        return Response(
            {
                "success": True,
                "data": ApplicationSerializer(application).data,
                "message": "Application submitted successfully.",
                "errors": None,
            },
            status=status.HTTP_201_CREATED,
        )


@extend_schema(tags=["Applications"])
class MyApplicationView(APIView):
    """
    GET /api/v1/applications/mine/
    Return the authenticated user's most recent application.
    """
    permission_classes = [permissions.IsAuthenticated]

    def get(self, request):
        application = (
            Application.objects
            .filter(user=request.user)
            .select_related("user")
            .prefetch_related("status_changes")
            .order_by("-created_at")
            .first()
        )
        if not application:
            return Response(
                {"success": False, "data": None, "message": "No application found.", "errors": None},
                status=status.HTTP_404_NOT_FOUND,
            )
        return Response(
            {"success": True, "data": ApplicationSerializer(application).data, "message": "", "errors": None}
        )


@extend_schema(tags=["Applications"])
class ApplicationStatusView(APIView):
    """
    PATCH /api/v1/applications/<uuid>/status/
    Admin-only: update application status + notes.
    """
    permission_classes = [permissions.IsAdminUser]

    def patch(self, request, uuid):
        try:
            application = Application.objects.get(uuid=uuid)
        except Application.DoesNotExist:
            return Response(
                {"success": False, "data": None, "message": "Application not found.", "errors": None},
                status=status.HTTP_404_NOT_FOUND,
            )
        serializer = ApplicationStatusUpdateSerializer(application, data=request.data, partial=True)
        serializer.is_valid(raise_exception=True)
        application._changed_by = request.user
        serializer.save()
        return Response(
            {
                "success": True,
                "data": ApplicationSerializer(application).data,
                "message": "Status updated.",
                "errors": None,
            }
        )
