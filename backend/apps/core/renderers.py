"""
Custom DRF renderer — every API response has the envelope:
    { "success": bool, "data": any, "message": str, "errors": any }
"""
from rest_framework.renderers import JSONRenderer


class CustomJSONRenderer(JSONRenderer):
    """Wrap every response in a consistent JSON envelope."""

    def render(self, data, accepted_media_type=None, renderer_context=None):
        if renderer_context is None:
            return super().render(data, accepted_media_type, renderer_context)

        response = renderer_context.get("response")
        status_code = response.status_code if response else 200
        success = status_code < 400

        # If the response already has our envelope shape, pass through
        if isinstance(data, dict) and "success" in data and "data" in data:
            return super().render(data, accepted_media_type, renderer_context)

        # Error responses — DRF typically returns {"detail": "..."} or field errors
        if not success:
            envelope = {
                "success": False,
                "data": None,
                "message": self._extract_message(data),
                "errors": data,
            }
        else:
            envelope = {
                "success": True,
                "data": data,
                "message": "",
                "errors": None,
            }

        return super().render(envelope, accepted_media_type, renderer_context)

    @staticmethod
    def _extract_message(data):
        if isinstance(data, dict):
            if "detail" in data:
                return str(data["detail"])
            # Return first field error message
            for key, val in data.items():
                if isinstance(val, list) and val:
                    return f"{key}: {val[0]}"
                if isinstance(val, str):
                    return f"{key}: {val}"
        if isinstance(data, list) and data:
            return str(data[0])
        return "An error occurred."
