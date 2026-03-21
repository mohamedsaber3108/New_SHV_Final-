"""
Custom DRF exception handler — returns clean JSON on every error.
"""
import logging

from django.core.exceptions import PermissionDenied, ValidationError
from django.http import Http404
from rest_framework import status
from rest_framework.response import Response
from rest_framework.views import exception_handler

logger = logging.getLogger(__name__)


def custom_exception_handler(exc, context):
    """
    Extend DRF's default exception handler to catch Django exceptions
    and return a consistent JSON envelope on all errors.
    """
    # Convert Django core exceptions to DRF equivalents
    if isinstance(exc, Http404):
        from rest_framework.exceptions import NotFound
        exc = NotFound()
    elif isinstance(exc, PermissionDenied):
        from rest_framework.exceptions import PermissionDenied as DRFPermissionDenied
        exc = DRFPermissionDenied()

    # Let DRF handle the rest
    response = exception_handler(exc, context)

    if response is not None:
        # Normalise to our envelope
        detail = response.data.get("detail", response.data) if isinstance(response.data, dict) else response.data
        response.data = {
            "success": False,
            "data": None,
            "message": str(detail) if not isinstance(detail, (dict, list)) else "Validation error",
            "errors": response.data,
        }
        return response

    # Unhandled exception — 500
    logger.exception("Unhandled exception in view: %s", exc)
    return Response(
        {
            "success": False,
            "data": None,
            "message": "Internal server error.",
            "errors": None,
        },
        status=status.HTTP_500_INTERNAL_SERVER_ERROR,
    )
