"""Views for the accounts app — auth + user profile."""
import logging

from django.contrib.auth import get_user_model
from django.contrib.auth.tokens import default_token_generator
from django.utils.encoding import force_bytes, force_str
from django.utils.http import urlsafe_base64_decode, urlsafe_base64_encode
from drf_spectacular.utils import extend_schema
from rest_framework import generics, permissions, status
from rest_framework.parsers import FormParser, MultiPartParser
from rest_framework.response import Response
from rest_framework.throttling import AnonRateThrottle
from rest_framework.views import APIView
from rest_framework_simplejwt.exceptions import TokenError
from rest_framework_simplejwt.tokens import RefreshToken
from rest_framework_simplejwt.views import TokenObtainPairView

from .serializers import (
    AvatarUploadSerializer,
    ChangePasswordSerializer,
    CustomTokenObtainPairSerializer,
    PasswordResetConfirmSerializer,
    PasswordResetRequestSerializer,
    RegisterSerializer,
    UserProfileSerializer,
    UserUpdateSerializer,
)

User = get_user_model()
logger = logging.getLogger(__name__)


class AuthThrottle(AnonRateThrottle):
    scope = "auth"


# ── Register ───────────────────────────────────────────────────────────────────

@extend_schema(tags=["Auth"])
class RegisterView(generics.CreateAPIView):
    """
    POST /api/v1/auth/register/
    Create a new user account.
    """
    serializer_class = RegisterSerializer
    permission_classes = [permissions.AllowAny]
    throttle_classes = [AuthThrottle]

    def create(self, request, *args, **kwargs):
        serializer = self.get_serializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        user = serializer.save()
        tokens = RefreshToken.for_user(user)
        return Response(
            {
                "success": True,
                "data": {
                    "user": UserProfileSerializer(user, context={"request": request}).data,
                    "access": str(tokens.access_token),
                    "refresh": str(tokens),
                },
                "message": "Account created successfully.",
                "errors": None,
            },
            status=status.HTTP_201_CREATED,
        )


# ── Login ──────────────────────────────────────────────────────────────────────

@extend_schema(tags=["Auth"])
class LoginView(TokenObtainPairView):
    """
    POST /api/v1/auth/login/
    Authenticate with email + password. Returns JWT access + refresh tokens.
    Response is wrapped in the standard { success, data, message, errors } envelope.
    """
    serializer_class = CustomTokenObtainPairSerializer
    throttle_classes = [AuthThrottle]

    def post(self, request, *args, **kwargs):
        serializer = self.get_serializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        return Response(
            {
                "success": True,
                "data": serializer.validated_data,
                "message": "Login successful.",
                "errors": None,
            },
            status=status.HTTP_200_OK,
        )


# ── Logout ─────────────────────────────────────────────────────────────────────

@extend_schema(tags=["Auth"])
class LogoutView(APIView):
    """
    POST /api/v1/auth/logout/
    Blacklist the refresh token to invalidate the session.
    """
    permission_classes = [permissions.IsAuthenticated]

    def post(self, request):
        try:
            refresh_token = request.data.get("refresh")
            if not refresh_token:
                return Response(
                    {"success": False, "data": None, "message": "Refresh token required.", "errors": None},
                    status=status.HTTP_400_BAD_REQUEST,
                )
            token = RefreshToken(refresh_token)
            token.blacklist()
            return Response(
                {"success": True, "data": None, "message": "Logged out successfully.", "errors": None},
                status=status.HTTP_200_OK,
            )
        except TokenError as e:
            return Response(
                {"success": False, "data": None, "message": str(e), "errors": None},
                status=status.HTTP_400_BAD_REQUEST,
            )


# ── Password Reset ─────────────────────────────────────────────────────────────

@extend_schema(tags=["Auth"])
class PasswordResetRequestView(APIView):
    """
    POST /api/v1/auth/password/reset/
    Send password reset email.
    """
    permission_classes = [permissions.AllowAny]
    throttle_classes = [AuthThrottle]

    def post(self, request):
        serializer = PasswordResetRequestSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        email = serializer.validated_data["email"].lower()
        try:
            user = User.objects.get(email=email, is_deleted=False)
            uid = urlsafe_base64_encode(force_bytes(user.pk))
            token = default_token_generator.make_token(user)
            from django.conf import settings
            reset_url = f"{settings.FRONTEND_URL}/reset-password?uid={uid}&token={token}"
            # Email sending — console backend in dev, SMTP in prod
            from django.core.mail import send_mail
            send_mail(
                subject="Reset your SHV password",
                message=f"Click the link below to reset your password:\n\n{reset_url}",
                from_email=settings.DEFAULT_FROM_EMAIL,
                recipient_list=[user.email],
                fail_silently=True,
            )
        except User.DoesNotExist:
            pass  # Don't reveal whether email exists
        return Response(
            {"success": True, "data": None, "message": "If that email exists, a reset link has been sent.", "errors": None},
            status=status.HTTP_200_OK,
        )


@extend_schema(tags=["Auth"])
class PasswordResetConfirmView(APIView):
    """
    POST /api/v1/auth/password/reset/confirm/
    Confirm password reset with uid + token.
    """
    permission_classes = [permissions.AllowAny]

    def post(self, request):
        serializer = PasswordResetConfirmSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        try:
            uid = force_str(urlsafe_base64_decode(serializer.validated_data["uid"]))
            user = User.objects.get(pk=uid)
        except (TypeError, ValueError, User.DoesNotExist):
            return Response(
                {"success": False, "data": None, "message": "Invalid reset link.", "errors": None},
                status=status.HTTP_400_BAD_REQUEST,
            )
        if not default_token_generator.check_token(user, serializer.validated_data["token"]):
            return Response(
                {"success": False, "data": None, "message": "Reset link is invalid or expired.", "errors": None},
                status=status.HTTP_400_BAD_REQUEST,
            )
        user.set_password(serializer.validated_data["new_password"])
        user.save(update_fields=["password"])
        return Response(
            {"success": True, "data": None, "message": "Password reset successfully.", "errors": None},
            status=status.HTTP_200_OK,
        )


# ── User Profile ───────────────────────────────────────────────────────────────

@extend_schema(tags=["User"])
class MeView(APIView):
    """
    GET  /api/v1/users/me/  — Get current user profile
    PATCH /api/v1/users/me/ — Update profile fields
    DELETE /api/v1/users/me/ — Soft-delete account
    """
    permission_classes = [permissions.IsAuthenticated]

    def get(self, request):
        serializer = UserProfileSerializer(request.user, context={"request": request})
        return Response(
            {"success": True, "data": serializer.data, "message": "", "errors": None}
        )

    def patch(self, request):
        serializer = UserUpdateSerializer(request.user, data=request.data, partial=True)
        serializer.is_valid(raise_exception=True)
        serializer.save()
        return Response(
            {
                "success": True,
                "data": UserProfileSerializer(request.user, context={"request": request}).data,
                "message": "Profile updated.",
                "errors": None,
            }
        )

    def delete(self, request):
        request.user.soft_delete()
        return Response(
            {"success": True, "data": None, "message": "Account deleted.", "errors": None},
            status=status.HTTP_200_OK,
        )


@extend_schema(tags=["User"])
class AvatarUploadView(APIView):
    """POST /api/v1/users/me/avatar/ — Upload or replace avatar."""
    permission_classes = [permissions.IsAuthenticated]
    parser_classes = [MultiPartParser, FormParser]

    def post(self, request):
        serializer = AvatarUploadSerializer(
            request.user, data=request.data, partial=True
        )
        serializer.is_valid(raise_exception=True)
        serializer.save()
        return Response(
            {
                "success": True,
                "data": UserProfileSerializer(request.user, context={"request": request}).data,
                "message": "Avatar updated.",
                "errors": None,
            }
        )


@extend_schema(tags=["User"])
class ChangePasswordView(APIView):
    """POST /api/v1/users/me/change-password/ — Change password (verify current first)."""
    permission_classes = [permissions.IsAuthenticated]

    def post(self, request):
        serializer = ChangePasswordSerializer(data=request.data, context={"request": request})
        serializer.is_valid(raise_exception=True)
        request.user.set_password(serializer.validated_data["new_password"])
        request.user.save(update_fields=["password"])
        return Response(
            {"success": True, "data": None, "message": "Password changed successfully.", "errors": None}
        )
