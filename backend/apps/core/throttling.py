"""Per-IP throttles for public POST endpoints (authenticated users are throttled too)."""
from rest_framework.throttling import SimpleRateThrottle


class IPRateThrottle(SimpleRateThrottle):
    def get_cache_key(self, request, view):
        return self.cache_format % {"scope": self.scope, "ident": self.get_ident(request)}


class LeadsThrottle(IPRateThrottle):
    scope = "leads"


class ApplicationsThrottle(IPRateThrottle):
    scope = "applications"
