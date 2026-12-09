"""Public read serializers for the gateway app. Only public fields are exposed."""
from rest_framework import serializers

from .models import Cohort, EcosystemEntry, Offering, Program, Stat


class ProgramSerializer(serializers.ModelSerializer):
    id = serializers.CharField(source="key", read_only=True)
    vendor = serializers.CharField(source="vendor.name", read_only=True)

    class Meta:
        model = Program
        fields = [
            "id",
            "name",
            "vendor",
            "pillars",
            "category",
            "public_benefit",
            "eligibility",
            "shv_role",
            "status",
        ]


class OfferingSerializer(serializers.ModelSerializer):
    id = serializers.CharField(source="slug", read_only=True)

    class Meta:
        model = Offering
        fields = ["id", "label", "type"]


class CohortSerializer(serializers.ModelSerializer):
    id = serializers.CharField(source="key", read_only=True)
    status = serializers.SerializerMethodField()
    applications_open = serializers.SerializerMethodField()
    dates_tba = serializers.BooleanField(read_only=True)

    class Meta:
        model = Cohort
        fields = [
            "id",
            "name",
            "theme",
            "pillar",
            "size_target",
            "weeks",
            "starts_on",
            "ends_on",
            "apply_open",
            "apply_close",
            "status",
            "applications_open",
            "dates_tba",
        ]

    def get_status(self, obj) -> str:
        return obj.public_status()

    def get_applications_open(self, obj) -> bool:
        return obj.applications_open()


class StatSerializer(serializers.ModelSerializer):
    class Meta:
        model = Stat
        fields = ["key", "label", "value", "suffix"]


class EcosystemEntrySerializer(serializers.ModelSerializer):
    logo = serializers.SerializerMethodField()

    class Meta:
        model = EcosystemEntry
        fields = ["name", "type", "logo", "url"]

    def get_logo(self, obj) -> str:
        if not obj.logo:
            return ""
        request = self.context.get("request")
        return request.build_absolute_uri(obj.logo.url) if request else obj.logo.url
